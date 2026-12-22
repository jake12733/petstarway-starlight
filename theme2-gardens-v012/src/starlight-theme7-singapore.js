// 테마 7 · 싱가포르 명소 정원 (2026-12-13, 테마6 '명소 성곽 지도' 형식을 따름)
// 태현님 요청: 테마6에 이어 싱가포르 테마 제작. 같은 크기 · 같은 동선(입구 → 광장 · 안내데스크 · 추억 공방 → 해자 다리 → 정문 → 봉안당)에 싱가포르 명소를 모아 넣음.
// 안쪽: 흰 세 아치 문 · 샵하우스 거리(입구 · 안내데스크 · 추억 공방) → 해자 다리 → 시계탑 정문 → 마리나 베이 세 타워(= 별빛 봉안당, 570칸)
//       서쪽: 슈퍼트리 숲 · 연꽃 미술관(연못) / 동쪽: 두리안 극장 · 대관람차 / 북쪽: 구름 숲 폭포 돔 · 난초 정자 → 마리나 베이 산책로
//       봉안당 = 세 타워 + 배 모양 하늘 정원(마리나 베이풍, 로고 없음) · 북동쪽 별빛 유산 박물관 · 바다 건너 도심 스카이라인. 시간: 열대의 밤 (반딧불 · 야자수 · 따뜻한 가로등)
// 실제 상표 · 로고 · 글자 그림 없음 (머라이언 등 상표 캐릭터 제외). 좌표: x 동쪽, y 위, z 남쪽(+z = 입구 쪽). 단위 m.
// 걷기 · 카메라 · 봉안당 실내 · 안내데스크 지도 보기 · 자리 이동은 테마6과 같은 코드.
import { makeVisitor, measuredCharacter } from './actors.js?v=20261211ap1';
import { createMemorialHalls, HALL_RE } from './memorial-halls.js?v=20261222q1'; // (2026-12-21) 명소 건물 7곳 안 별빛 추모관 · 칸 10,080개
import { MEMORIAL_HALLS } from './memorial-halls-data.js?v=20261222mh6';
import { createThemeMinimap } from './theme-minimap.js?v=20261222mm1'; // (2026-12-22) 오른쪽 아래 미니맵: 추모관 7곳 · 명소
import { createSingaporeExperiences, SG_EXP_MAP, singaporeExpBlocks } from './singapore-exp.js?v=20261222s1'; // (2026-12-22) 추모관 사이사이 체험: 베이 소원 구슬 · 난초 이름 붙이기 · 중추절 등 회랑 (719S)
import { createSingaporeLandmarkExperiences, SG_LM_EXP_MAP } from './singapore-landmark-exp.js?v=20261222mh6'; // (2026-12-22) 추모관 없는 명소 4곳 체험: 머라이언 공원 기념 액자 벽 · 클락 키 종이배 선착장 · 이중나선 다리 불빛 메시지 · 센토사 별 찾는 망원경 (U8A1)
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { Water } from '../vendor/jsm/objects/Water.js';
import { KEEP_ITEMS, KEEP_FLOOR_NAMES, KEEP_TXT, KEEP_AR, artistName, yearText } from './starlight-theme6-gallery.js?v=20261212g1';

export const SINGAPORE = {
  ver: 'v2-island',
  bounds: { x0: -104.2, x1: 104.2, z0: -125.4, z1: 108.4 },
  square: { x0: -26, x1: 26, z0: 54, z1: 106 },
  desk: { x: -17, z: 80, ry: -Math.PI / 2 },
  shop: { x: 17, z: 80, ry: Math.PI / 2 },
  burner: { x: 0, z: 80, r: 5.6 },
  pav: { w: 9, d: 6.4, base: 0.35 },
  wallH: 7, half: 2.6, para: 0.6,
  fort: { half: 15, wall: 1.2, inner: 13.8, door: 1.8, h1: 10, ceil: 7.9 },
  hall: { x: -50, z: 10, y: 4.8 },
  spawn: { x: 0, z: 114 },
};
const NICHE = { cw: 1.3, ch: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, D: 0.26, bayGap: 0.44 };
// 2026-12-14 연꽃 만다라 배치: 가운데 둥근 연꽃 연못에서 휘어진 꽃잎 벽 8장이 퍼지고, 꽃잎 사이 8개 정원(남쪽 = 입구 길) · 서/북/동 정원 끝에 육각 별빛 등탑
const LOTUS = { r0: 4.6, r1: 13.0, h: 0.6, H: 4.15, pitch: 1.33, tower: 10.2, Rt: 1.15 };
// 정원 방향 (각도 = atan2(z, x), 도 · 남쪽 +z = 문) · 자리 키는 예전과 같음 (W/N/E/S/I · 열 번호 그대로)
const GARDENS = [{ k: 'E', a: 0, tower: true, bays: [1, 2] }, { k: 'S', a: 90, bays: [1, 2] }, { k: 'W', a: 180, tower: true, bays: [1, 2] }, { k: 'N', a: 270, tower: true, bays: [1, 2] }, { k: 'I', a: 225, bays: [1, 2] }, { k: 'I', a: 135, bays: [3, 4] }, { k: 'I', a: 315, bays: [5, 6] }, { k: 'I', a: 45, bays: [7, 8] }];
const ALTAR = { x: 0, z: 0, r: 2.1 };
// 천수각 위층 모양 [가로, 세로, 높이] (2~6층 · 바깥 모양과 전시관 방 크기가 같은 값을 씀)
const KEEP_TIERS = [[25, 25, 5.4], [21, 21, 5.0], [17, 17, 4.8], [13.5, 13.5, 4.6], [10.5, 9, 4.4]];

const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const langIdx = () => { try { const i = LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
const TXT = {
  fort: ["마리나 베이 별빛 봉안당", "Marina Bay Starlight Columbarium", "マリーナベイ 星明かりの納骨堂", "滨海湾星光灵骨堂", "濱海灣星光靈骨堂", "Columbario Estelar de Marina Bay", "Columbarium étoilé de Marina Bay", "Sternenlicht-Kolumbarium Marina Bay", "Nhà lưu tro Ánh sao Marina Bay"],
  desk: ['안내데스크', 'Info Desk', '案内デスク', '服务台', '服務台', 'Información', 'Accueil', 'Info-Schalter', 'Quầy thông tin'],
  shop: ['추억 공방', 'Memory Workshop', '思い出工房', '回忆工坊', '回憶工坊', 'Taller de recuerdos', 'Atelier souvenirs', 'Erinnerungswerkstatt', 'Xưởng kỷ niệm'],
  deskStaff: ['안내 직원', 'Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Guide', 'Begleiter', 'Nhân viên'],
  shopStaff: ['공방 직원', 'Workshop staff', '工房スタッフ', '工坊人员', '工坊人員', 'Personal del taller', 'Artisan', 'Werkstatt-Team', 'Nhân viên xưởng'],
};
const FAC_BTN = {
  wheel: ['🎡 관람차 타기', '🎡 Ride the Ferris Wheel', '🎡 観覧車に乗る', '🎡 乘坐摩天轮', '🎡 搭乘摩天輪', '🎡 Subir a la noria', '🎡 Monter dans la grande roue', '🎡 Riesenrad fahren', '🎡 Đi vòng quay'],
  wheelOff: ['🎡 관람차에서 내리기', '🎡 Get Off', '🎡 観覧車を降りる', '🎡 下摩天轮', '🎡 離開摩天輪', '🎡 Bajar de la noria', '🎡 Descendre', '🎡 Aussteigen', '🎡 Xuống vòng quay'],
  shop: ['🧸 장난감 만들기', '🧸 Make a Toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear juguete', '🧸 Créer un jouet', '🧸 Spielzeug bauen', '🧸 Làm đồ chơi'],
  deskIn: ['🚪 안내데스크 들어가기', '🚪 Enter the Info Desk', '🚪 案内デスクに入る', '🚪 进入服务台', '🚪 進入服務台', '🚪 Entrar a Información', '🚪 Entrer à l’accueil', '🚪 Zum Info-Schalter', '🚪 Vào quầy thông tin'],
  shopIn: ['🚪 추억 공방 들어가기', '🚪 Enter the Memory Workshop', '🚪 思い出工房に入る', '🚪 进入回忆工坊', '🚪 進入回憶工坊', '🚪 Entrar al taller', '🚪 Entrer dans l’atelier', '🚪 In die Werkstatt', '🚪 Vào xưởng kỷ niệm'],
  desk: ['💁 안내 받기', '💁 Get Help', '💁 案内を受ける', '💁 咨询服务', '💁 諮詢服務', '💁 Pedir ayuda', '💁 Demander de l’aide', '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
};
const MSG = {
  wheelOn: ['🎡 관람차 캡슐에 탔어요. 화면을 끌어 둘러볼 수 있고, 내리기를 누를 때까지 계속 돌아요.', '🎡 You boarded a capsule. Drag to look around; it keeps turning until you tap Get Off.', '🎡 観覧車のカプセルに乗りました。ドラッグで見回せます。「降りる」を押すまで回り続けます。', '🎡 已登上摩天轮观景舱。拖动画面即可环顾四周，按“下摩天轮”之前会一直转动。', '🎡 已搭上摩天輪觀景艙。拖曳畫面即可環顧四周，按「離開摩天輪」之前會一直轉動。', '🎡 Subiste a una cápsula. Arrastra para mirar alrededor; seguirá girando hasta que pulses Bajar.', '🎡 Vous êtes dans une cabine. Faites glisser pour regarder autour ; elle tourne jusqu’à ce que vous descendiez.', '🎡 Du sitzt in einer Kabine. Ziehen zum Umschauen – sie dreht sich, bis du Aussteigen tippst.', '🎡 Bạn đã lên cabin. Kéo màn hình để nhìn xung quanh; vòng quay sẽ quay đến khi bạn bấm Xuống.'],
  wheelOff: ['🎡 관람차에서 내렸어요.', '🎡 You got off the Ferris wheel.', '🎡 観覧車を降りました。', '🎡 已走下摩天轮。', '🎡 已離開摩天輪。', '🎡 Bajaste de la noria.', '🎡 Vous êtes descendu de la grande roue.', '🎡 Du bist aus dem Riesenrad ausgestiegen.', '🎡 Bạn đã xuống vòng quay.'],
  burner: ['🔥 향로: 아이에게 마음을 담아 향을 올리는 곳이에요.', '🔥 Incense burner: offer incense and your thoughts to your pet.', '🔥 香炉:子に想いを込めてお香を上げる場所です。', '🔥 香炉：为毛孩子献上心意和香火的地方。', '🔥 香爐：為毛孩子獻上心意和香火的地方。', '🔥 Incensario: ofrece incienso y tus pensamientos a tu peque.', '🔥 Brûle-parfum : offrez de l’encens et vos pensées à votre compagnon.', '🔥 Räuchergefäß: Räucherwerk und Gedanken für dein Tier.', '🔥 Lư hương: nơi dâng hương và gửi lòng thương nhớ đến bé.'],
  star: ["🌸 별빛 프랜지파니: 별이 된 아이들을 기억하며 일 년 내내 하얀 꽃을 피우는 나무예요. 아래 연꽃 연못은 아이들이 건너간 고요한 바다를 뜻하고, 위의 둥근 유리 천창으로 진짜 밤하늘이 보여요.","🌸 Starlight frangipani: a tree that blooms white all year in memory of our star pets. The lotus pond below stands for the calm sea they crossed, and the round glass skylight above shows the real night sky.","🌸 星明かりのプルメリア:星になった子たちを想い、一年中白い花を咲かせる木です。下の蓮の池は子たちが渡った静かな海を表し、上の丸いガラスの天窓から本物の夜空が見えます。","🌸 星光鸡蛋花：为纪念化作星星的孩子们，一年四季开着白花的树。下方的莲花池象征孩子们渡过的宁静大海，抬头透过圆形玻璃天窗可以看到真正的夜空。","🌸 星光雞蛋花：為紀念化作星星的孩子們，一年四季開著白花的樹。下方的蓮花池象徵孩子們渡過的寧靜大海，抬頭透過圓形玻璃天窗可以看到真正的夜空。","🌸 Frangipani estelar: un árbol que florece en blanco todo el año en memoria de nuestras mascotas estrella. El estanque de lotos simboliza el mar sereno que cruzaron, y por el tragaluz redondo de cristal se ve el cielo nocturno real.","🌸 Frangipanier étoilé : un arbre qui fleurit en blanc toute l’année en mémoire de nos compagnons devenus étoiles. L’étang de lotus symbolise la mer paisible qu’ils ont traversée, et la verrière ronde laisse voir le vrai ciel nocturne.","🌸 Sternenlicht-Frangipani: ein Baum, der das ganze Jahr weiß blüht – in Erinnerung an unsere Sternentiere. Der Lotusteich steht für das stille Meer, das sie überquert haben, und durch das runde Glasoberlicht sieht man den echten Nachthimmel.","🌸 Cây sứ ánh sao: cây nở hoa trắng quanh năm để tưởng nhớ những bé đã hóa thành sao. Hồ sen bên dưới tượng trưng cho biển lặng các bé đã vượt qua, và qua giếng trời kính tròn phía trên có thể ngắm bầu trời đêm thật."],
  incense: ["🙏 선향을 피웠어요. 연기가 아이에게 마음을 전해 줄 거예요.","🙏 Incense lit. Let the smoke carry your heart to your pet.","🙏 お線香をあげました。煙が子に想いを届けてくれます。","🙏 已点上线香，让轻烟把心意带给毛孩子。","🙏 已點上線香，讓輕煙把心意帶給毛孩子。","🙏 Incienso encendido. Que el humo lleve tu cariño a tu mascota.","🙏 Encens allumé. Que la fumée porte votre tendresse à votre compagnon.","🙏 Räucherstäbchen angezündet. Möge der Rauch deine Gedanken zu deinem Tier tragen.","🙏 Đã thắp nhang. Làn khói sẽ gửi tấm lòng bạn đến bé."],
  orin: ["🔔 띵… 맑은 종소리가 조용히 퍼져요.", "🔔 Ding… a clear bell tone softly spreads.", "🔔 チーン…澄んだ鐘の音が静かに広がります。", "🔔 叮…清脆的钟声静静地回荡。", "🔔 叮…清脆的鐘聲靜靜地迴盪。", "🔔 Din… el sonido claro de la campana se extiende suavemente.", "🔔 Ding… le son clair de la cloche se répand doucement.", "🔔 Ding… ein klarer Glockenton breitet sich sanft aus.", "🔔 Keng… tiếng chuông trong trẻo lan nhẹ."],
  offer: ["💐 헌화대: 꽃 · 맑은 물 · 아이가 좋아하던 간식을 올려 두는 곳이에요.","💐 Offering stand: flowers, fresh water and your pet’s favorite treats.","💐 献花台:花・きれいな水・子が好きだったおやつを供える場所です。","💐 献花台：摆放鲜花、清水和毛孩子爱吃的零食。","💐 獻花台：擺放鮮花、清水和毛孩子愛吃的零食。","💐 Ofrenda: flores, agua fresca y los premios favoritos de tu mascota.","💐 Offrandes : fleurs, eau fraîche et friandises préférées de votre compagnon.","💐 Opfergaben: Blumen, frisches Wasser und die Lieblingsleckerlis deines Tiers.","💐 Bàn dâng hoa: hoa, nước sạch và món ăn vặt bé yêu thích."],
  tsukubai: ["💧 쓰쿠바이: 들어가기 전에 손을 씻고 마음을 가다듬는 돌 물그릇이에요.","💧 Tsukubai: a stone basin to rinse your hands and calm your heart before entering.","💧 つくばい:入る前に手を清め、心を整える石の手水鉢です。","💧 蹲踞：进去前洗手、静心的石水钵。","💧 蹲踞：進去前洗手、靜心的石水缽。","💧 Tsukubai: una pila de piedra para lavarse las manos y serenarse antes de entrar.","💧 Tsukubai : une vasque de pierre pour se laver les mains et s’apaiser avant d’entrer.","💧 Tsukubai: ein Steinbecken, um vor dem Eintreten die Hände zu waschen und zur Ruhe zu kommen.","💧 Tsukubai: chậu đá để rửa tay và tĩnh tâm trước khi vào."],
  niche: [(n) => `🏮 ${n.label} (${n.id}) · 빈 자리`, (n) => `🏮 ${n.labelEn} (${n.id}) · Available`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空き`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Frei`, (n) => `🏮 ${n.labelEn} (${n.id}) · Còn trống`],
  showHint: ['🧸 공방에서 장난감을 만들면 이 유리 진열장에 전시돼요.', '🧸 Toys you make in the workshop are displayed in these glass cases.', '🧸 工房で作ったおもちゃはこのガラスケースに展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜里。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃裡。', '🧸 Los juguetes que hagas en el taller se exhiben en estas vitrinas.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Vitrinen ausgestellt.', '🧸 Đồ chơi làm ở xưởng sẽ được trưng bày trong tủ kính này.'],
  deer: ['🦌 사슴: 공원에서 쉬고 있는 사슴이에요. 살며시 다가가 보세요.', '🦌 Deer: resting in the park. Approach gently.', '🦌 鹿:公園で休んでいる鹿です。そっと近づいてみて。', '🦌 鹿：在公园里休息的小鹿，轻轻靠近吧。', '🦌 鹿：在公園裡休息的小鹿，輕輕靠近吧。', '🦌 Ciervo: descansa en el parque. Acércate con calma.', '🦌 Cerf : il se repose dans le parc. Approchez doucement.', '🦌 Hirsch: ruht im Park. Nähere dich sanft.', '🦌 Hươu: đang nghỉ trong công viên. Hãy nhẹ nhàng lại gần.'],
};
const WALL_KO = { W: '서쪽 꽃잎 정원', N: '북쪽 꽃잎 정원', E: '동쪽 꽃잎 정원', S: '입구 꽃잎길', I: '모퉁이 꽃잎 정원' };
const CORNER_KO = ['북서', '남서', '북동', '남동'], CORNER_EN = ['Northwest', 'Southwest', 'Northeast', 'Southeast'];
const bayKo = (w, b) => (w === 'I' ? `${CORNER_KO[Math.ceil(b / 2) - 1]} 정원 · ${b % 2 ? '왼쪽' : '오른쪽'} 꽃잎벽` : b === 3 ? '별빛 등탑' : `${b === 1 ? '왼쪽' : '오른쪽'} 꽃잎벽`);
const bayEn = (w, b) => (w === 'I' ? `${CORNER_EN[Math.ceil(b / 2) - 1]} garden · ${b % 2 ? 'left' : 'right'} petal wall` : b === 3 ? 'Starlight lantern tower' : `${b === 1 ? 'Left' : 'Right'} petal wall`);
const WALL_EN = { W: 'West petal garden', N: 'North petal garden', E: 'East petal garden', S: 'Entrance petal path', I: 'Corner petal gardens' };

// 명소 이름판 (9개 언어)
const TXT2 = {
  jetty: ["물빛 선착장", "Waterfront Jetty", "水辺の桟橋", "水岸码头", "水岸碼頭", "Muelle del paseo", "Embarcadère", "Uferanleger", "Bến tàu ven nước"],
  plaza: ["샵하우스 광장", "Shophouse Crescent", "ショップハウス広場", "店屋广场", "店屋廣場", "Plaza de shophouses", "Place des shophouses", "Shophouse-Platz", "Quảng trường nhà phố"],
  lagoon: ["라군 산책로 · 빛의 분수", "Lagoon Promenade · Fountain of Light", "ラグーン遊歩道・光の噴水", "泻湖步道 · 光之喷泉", "潟湖步道 · 光之噴泉", "Paseo de la laguna · Fuente de luz", "Promenade du lagon · Fontaine de lumière", "Lagunenpromenade · Lichtbrunnen", "Đường dạo đầm phá · Đài phun ánh sáng"],
  bridge: ["이중나선 다리", "Double Helix Bridge", "二重らせんの橋", "双螺旋桥", "雙螺旋橋", "Puente de doble hélice", "Pont à double hélice", "Doppelhelix-Brücke", "Cầu xoắn kép"],
  orchid: ["난초 정원", "Orchid Garden", "蘭の庭園", "兰花园", "蘭花園", "Jardín de orquídeas", "Jardin des orchidées", "Orchideengarten", "Vườn lan"],
  hotel: ["세 타워 호텔 · 하늘 정원", "Three-Tower Hotel · Sky Garden", "3棟タワーのホテル・空中庭園", "三塔酒店 · 空中花园", "三塔飯店 · 空中花園", "Hotel de tres torres · Jardín en el cielo", "Hôtel aux trois tours · Jardin suspendu", "Drei-Türme-Hotel · Himmelsgarten", "Khách sạn ba tòa tháp · Vườn trên không"],
  kaminarimon: ["아치 문 · 샵하우스 거리", "Arch Gate · Shophouse Street", "アーチ門・ショップハウス通り", "拱门 · 店屋街", "拱門 · 店屋街", "Puerta de arcos · Calle de shophouses", "Porte à arcades · Rue des shophouses", "Bogentor · Shophouse-Straße", "Cổng vòm · Phố nhà phố"],
  otemon: ["시계탑 정문", "Clock Tower Gate", "時計塔の正門", "钟楼正门", "鐘樓正門", "Puerta de la Torre del Reloj", "Porte de la tour de l’horloge", "Uhrturm-Tor", "Cổng Tháp đồng hồ"],
  castle: ["마리나 베이 세 타워", "Marina Bay Three Towers", "マリーナベイの三つのタワー", "滨海湾三塔", "濱海灣三塔", "Tres torres de Marina Bay", "Trois tours de Marina Bay", "Drei Türme von Marina Bay", "Ba tòa tháp Marina Bay"],
  pagoda: ["슈퍼트리 숲", "Supertree Grove", "スーパーツリーの森", "超级树林", "超級樹林", "Bosque de superárboles", "Bosquet des super-arbres", "Supertree-Hain", "Rừng Siêu cây"],
  kinkaku: ["연꽃 미술관", "Lotus Art Museum", "蓮の花の美術館", "莲花美术馆", "蓮花美術館", "Museo de arte Loto", "Musée d’art du Lotus", "Lotus-Kunstmuseum", "Bảo tàng nghệ thuật Hoa sen"],
  torii: ["대관람차", "Observation Wheel", "大観覧車", "摩天轮", "摩天輪", "Noria panorámica", "Grande roue", "Riesenrad", "Vòng quay ngắm cảnh"],
  daibutsu: ["두리안 극장", "Durian Theatre Domes", "ドリアン劇場", "榴莲剧院", "榴槤劇院", "Teatro Durián", "Théâtre Durian", "Durian-Theater", "Nhà hát Sầu riêng"],
  onsen: ["구름 숲 폭포 돔", "Cloud Forest Waterfall Dome", "雲の森の滝ドーム", "云雾森林瀑布穹顶", "雲霧森林瀑布穹頂", "Cúpula del bosque nuboso", "Dôme de la forêt des nuages", "Nebelwald-Wasserfallkuppel", "Mái vòm thác Rừng mây"],
  seaside: ["마리나 베이 산책로", "Marina Bay Promenade", "マリーナベイの遊歩道", "滨海湾步道", "濱海灣步道", "Paseo de Marina Bay", "Promenade de Marina Bay", "Marina-Bay-Promenade", "Đường dạo Vịnh Marina"],
  // 2026-12-13 싱가포르 실제 명소 축소판
  merlion: ["머라이언 공원","Merlion Park","マーライオン公園","鱼尾狮公园","魚尾獅公園","Parque del Merlión","Parc du Merlion","Merlion-Park","Công viên Sư tử biển"],
  jewel: ["실내 폭포 숲 돔","Indoor Waterfall Forest Dome","屋内滝の森ドーム","室内瀑布森林穹顶","室內瀑布森林穹頂","Cúpula del bosque y la cascada","Dôme forêt et cascade","Wasserfall-Waldkuppel","Mái vòm rừng và thác nước"],
  sentosa: ["센토사 섬 · 케이블카","Sentosa Island · Cable Car","セントーサ島・ケーブルカー","圣淘沙岛 · 缆车","聖淘沙島 · 纜車","Isla Sentosa · Teleférico","Île de Sentosa · Téléphérique","Insel Sentosa · Seilbahn","Đảo Sentosa · Cáp treo"],
  quay: ["클락 키 강변","Clarke Quay Riverside","クラーク・キーの川辺","克拉码头河畔","克拉碼頭河畔","Ribera de Clarke Quay","Quais de Clarke Quay","Clarke-Quay-Ufer","Bờ sông Clarke Quay"],
  raffles: ["하얀 콜로니얼 호텔","White Colonial Hotel","白いコロニアルホテル","白色殖民地风格酒店","白色殖民地風格酒店","Hotel colonial blanco","Hôtel colonial blanc","Weißes Kolonialhotel","Khách sạn thuộc địa trắng"],
  temple: ["차이나타운 불교 사원","Chinatown Buddhist Temple","チャイナタウンの仏教寺院","牛车水佛寺","牛車水佛寺","Templo budista de Chinatown","Temple bouddhiste de Chinatown","Buddhistischer Tempel in Chinatown","Chùa Phật giáo Chinatown"],
  mosque: ["캄퐁 글램 모스크","Kampong Glam Mosque","カンポン・グラムのモスク","甘榜格南清真寺","甘榜格南清真寺","Mezquita de Kampong Glam","Mosquée de Kampong Glam","Moschee in Kampong Glam","Thánh đường Kampong Glam"],
  haji: ["하지 레인 벽화 골목","Haji Lane Mural Alley","ハジ・レーンの壁画路地","哈芝巷壁画小巷","哈芝巷壁畫小巷","Callejón de murales Haji Lane","Ruelle des fresques Haji Lane","Haji Lane mit Wandbildern","Hẻm bích họa Haji Lane"],
};
const INFO = {
  jetty: ["⛴️ 물빛 선착장: 수상 택시를 타고 섬 정원에 도착하는 곳이에요. 데크 끝에서 바다 건너 도시 불빛을 바라볼 수 있어요.", "⛴️ Waterfront Jetty: where the water taxi brings you to the island garden. From the end of the deck you can watch the city lights across the sea.", "⛴️ 水辺の桟橋:水上タクシーで島の庭園に到着する場所です。デッキの先から海の向こうの街明かりを眺められます。", "⛴️ 水岸码头：乘水上的士抵达海岛花园的地方。站在栈道尽头可以眺望海对面的城市灯火。", "⛴️ 水岸碼頭：搭水上計程車抵達海島花園的地方。站在棧道盡頭可以眺望海對面的城市燈火。", "⛴️ Muelle del paseo: aquí te deja el taxi acuático en el jardín de la isla. Desde el final del muelle se ven las luces de la ciudad al otro lado del mar.", "⛴️ Embarcadère : le bateau-taxi vous dépose ici, dans le jardin de l’île. Au bout du ponton, on voit les lumières de la ville de l’autre côté de la mer.", "⛴️ Uferanleger: Hier bringt dich das Wassertaxi in den Inselgarten. Vom Ende des Stegs siehst du die Lichter der Stadt jenseits des Meeres.", "⛴️ Bến tàu ven nước: nơi taxi nước đưa bạn đến khu vườn trên đảo. Từ cuối cầu tàu có thể ngắm ánh đèn thành phố bên kia biển."],
  plaza: ["⛲ 샵하우스 광장: 파스텔빛 2층 상가가 반달 모양으로 둘러싼 둥근 광장이에요. 가운데 분수 양옆에 안내데스크와 추억 공방이 있어요.", "⛲ Shophouse Crescent: a round plaza wrapped by two crescents of pastel two-storey shophouses. The guide desk and memory workshop stand on either side of the fountain.", "⛲ ショップハウス広場:パステル色の2階建て商店が半月形に囲む円い広場です。中央の噴水の両側に案内デスクと思い出工房があります。", "⛲ 店屋广场：粉彩色两层店屋以半月形环绕的圆形广场。中央喷泉两侧是服务台和回忆工坊。", "⛲ 店屋廣場：粉彩色兩層店屋以半月形環繞的圓形廣場。中央噴泉兩側是服務台和回憶工坊。", "⛲ Plaza de shophouses: una plaza redonda rodeada por dos medialunas de shophouses pastel de dos plantas. La recepción y el taller de recuerdos están a ambos lados de la fuente.", "⛲ Place des shophouses : une place ronde entourée de deux croissants de shophouses pastel à deux étages. L’accueil et l’atelier des souvenirs se trouvent de part et d’autre de la fontaine.", "⛲ Shophouse-Platz: ein runder Platz, umrahmt von zwei Halbmonden pastellfarbener zweistöckiger Shophouses. Infoschalter und Erinnerungswerkstatt stehen zu beiden Seiten des Brunnens.", "⛲ Quảng trường nhà phố: quảng trường tròn được bao quanh bởi hai dãy nhà phố hai tầng màu pastel hình bán nguyệt. Quầy hướng dẫn và xưởng kỷ niệm nằm hai bên đài phun nước."],
  lagoon: ["🌊 라군 · 빛의 분수: 바다로 열린 라군 한가운데서 밤마다 물줄기와 빛 기둥이 색을 바꾸며 춤춰요. 라군을 한 바퀴 도는 산책로를 따라 명소들이 이어져요.", "🌊 Lagoon · Fountain of Light: every night, water jets and beams of light change color and dance in the middle of the lagoon that opens to the sea. The landmarks line the promenade that circles it.", "🌊 ラグーン・光の噴水:海に開いたラグーンの真ん中で、毎晩水柱と光の柱が色を変えながら踊ります。ラグーンを一周する遊歩道に沿って名所が続きます。", "🌊 泻湖 · 光之喷泉：每晚，在通向大海的泻湖中央，水柱和光柱变换着颜色起舞。名胜沿着环绕泻湖的步道依次分布。", "🌊 潟湖 · 光之噴泉：每晚，在通向大海的潟湖中央，水柱和光柱變換著顏色起舞。名勝沿著環繞潟湖的步道依次分布。", "🌊 Laguna · Fuente de luz: cada noche, chorros de agua y haces de luz cambian de color y bailan en el centro de la laguna abierta al mar. Los lugares emblemáticos bordean el paseo que la rodea.", "🌊 Lagon · Fontaine de lumière : chaque nuit, jets d’eau et faisceaux lumineux changent de couleur et dansent au milieu du lagon ouvert sur la mer. Les sites jalonnent la promenade qui en fait le tour.", "🌊 Lagune · Lichtbrunnen: Jede Nacht tanzen Wasserfontänen und Lichtsäulen in wechselnden Farben mitten in der zum Meer offenen Lagune. Die Sehenswürdigkeiten liegen entlang der Promenade rundherum.", "🌊 Đầm phá · Đài phun ánh sáng: mỗi đêm, các cột nước và cột sáng đổi màu nhảy múa giữa đầm phá thông ra biển. Các danh thắng nối tiếp nhau dọc đường dạo quanh đầm."],
  bridge: ["🌉 이중나선 다리: 두 줄의 흰 강철 나선이 서로 감기며 라군 입구를 건너요. 다리 위에서 라군 너머 마리나 베이 봉안당의 세 타워와 도심 야경이 한눈에 보여요.","🌉 Double Helix Bridge: two white steel spirals wind around each other across the lagoon mouth. From the bridge you can see the three towers of the Marina Bay Columbarium beyond the lagoon and the city lights.","🌉 二重らせんの橋:2本の白い鋼のらせんが絡み合いながらラグーンの入口を渡ります。橋の上からラグーンの向こうのマリーナベイの納骨堂の3本のタワーと街の夜景が一望できます。","🌉 双螺旋桥：两条白色钢螺旋相互缠绕，横跨泻湖入口。站在桥上可以一览泻湖对面滨海湾灵骨堂的三座塔楼和城市夜景。","🌉 雙螺旋橋：兩條白色鋼螺旋相互纏繞，橫跨潟湖入口。站在橋上可以一覽潟湖對面濱海灣靈骨堂的三座塔樓和城市夜景。","🌉 Puente de doble hélice: dos espirales de acero blanco se entrelazan sobre la boca de la laguna. Desde el puente se ven las tres torres del Columbario de Marina Bay, al otro lado de la laguna, y las luces de la ciudad.","🌉 Pont à double hélice : deux spirales d’acier blanc s’enroulent l’une autour de l’autre au-dessus de l’entrée du lagon. Depuis le pont, on voit les trois tours du columbarium de Marina Bay, de l’autre côté du lagon, et les lumières de la ville.","🌉 Doppelhelix-Brücke: Zwei weiße Stahlspiralen winden sich über die Lagunenmündung. Von der Brücke siehst du die drei Türme des Kolumbariums Marina Bay jenseits der Lagune und die Lichter der Stadt.","🌉 Cầu xoắn kép: hai vòng xoắn thép trắng quấn vào nhau bắc qua cửa đầm phá. Từ trên cầu có thể ngắm ba tòa tháp của Nhà lưu tro Marina Bay bên kia đầm phá và ánh đèn thành phố."],
  orchid: ["🌸 난초 정원: 유리 정자 둘레로 사계절 피는 난초 꽃밭과 꽃 아치가 이어져요. 별이 된 아이들을 위해 꽃 한 송이를 마음에 담아 가세요.", "🌸 Orchid Garden: beds of orchids that bloom all year and flower arches surround a glass gazebo. Take a flower to heart for our star pets.", "🌸 蘭の庭園:ガラスの東屋のまわりに、一年中咲く蘭の花壇と花のアーチが続きます。星になった子たちのために、花をひとつ心に留めていってください。", "🌸 兰花园：玻璃凉亭四周是四季盛开的兰花花坛和花拱门。为化作星星的毛孩子，把一朵花放在心里吧。", "🌸 蘭花園：玻璃涼亭四周是四季盛開的蘭花花壇和花拱門。為化作星星的毛孩子，把一朵花放在心裡吧。", "🌸 Jardín de orquídeas: parterres de orquídeas que florecen todo el año y arcos de flores rodean un cenador de cristal. Llévate una flor en el corazón por nuestras mascotas estrella.", "🌸 Jardin des orchidées : des massifs d’orchidées fleuris toute l’année et des arches fleuries entourent un kiosque de verre. Gardez une fleur dans votre cœur pour nos compagnons devenus étoiles.", "🌸 Orchideengarten: Ganzjährig blühende Orchideenbeete und Blumenbögen umgeben einen gläsernen Pavillon. Nimm eine Blume im Herzen mit für unsere Sternentiere.", "🌸 Vườn lan: những luống lan nở quanh năm và cổng hoa bao quanh chòi kính. Hãy giữ một bông hoa trong tim dành cho các bé đã thành sao."],
  kaminarimon: ["🏛️ 아치 문 · 샵하우스 거리: 흰 세 아치 문을 지나면 파스텔빛 2층 상가가 늘어선 거리가 나와요. 1층 처마 밑 다섯 자 길로 걸어 보세요.", "🏛️ Arch Gate · Shophouse Street: past the white triple-arch gate, pastel two-storey shophouses line the street. Walk the covered five-foot way under their eaves.", "🏛️ アーチ門・ショップハウス通り:白い三連アーチの門をくぐると、パステル色の2階建て商店が並ぶ通りに出ます。1階の軒下の歩廊を歩いてみてください。", "🏛️ 拱门 · 店屋街：穿过白色三拱门，便是一排粉彩色的两层店屋。可以沿着骑楼下的五脚基走走。", "🏛️ 拱門 · 店屋街：穿過白色三拱門，便是一排粉彩色的兩層店屋。可以沿著騎樓下的五腳基走走。", "🏛️ Puerta de arcos · Calle de shophouses: tras la puerta blanca de tres arcos, la calle está flanqueada por shophouses de dos plantas en tonos pastel. Pasea por el soportal cubierto.", "🏛️ Porte à arcades · Rue des shophouses : après la porte blanche à trois arches, des shophouses pastel à deux étages bordent la rue. Promenez-vous sous la galerie couverte.", "🏛️ Bogentor · Shophouse-Straße: Hinter dem weißen Dreibogentor säumen pastellfarbene zweistöckige Shophouses die Straße. Geh unter den überdachten Arkaden entlang.", "🏛️ Cổng vòm · Phố nhà phố: qua cổng ba vòm màu trắng là dãy nhà phố hai tầng màu pastel. Hãy dạo dưới hành lang có mái che."],
  otemon: ["🕰️ 시계탑 정문: 흰 기둥과 붉은 기와지붕의 식민지풍 건물 가운데 시계탑이 솟아 있어요. 아치 통로를 지나 가든 안뜰로 들어가요.", "🕰️ Clock Tower Gate: a clock tower rises from a colonial-style building with white pilasters and a red tile roof. Pass through the arch into the garden court.", "🕰️ 時計塔の正門:白い柱と赤い瓦屋根のコロニアル様式の建物の中央に時計塔がそびえます。アーチの通路を抜けて庭園の中庭へ入ります。", "🕰️ 钟楼正门：白色壁柱、红瓦屋顶的殖民地风格建筑中央耸立着钟楼。穿过拱形通道进入花园庭院。", "🕰️ 鐘樓正門：白色壁柱、紅瓦屋頂的殖民地風格建築中央聳立著鐘樓。穿過拱形通道進入花園庭院。", "🕰️ Puerta de la Torre del Reloj: una torre del reloj se alza sobre un edificio colonial de pilastras blancas y tejado rojo. Cruza el arco hacia el patio del jardín.", "🕰️ Porte de la tour de l’horloge : une tour de l’horloge s’élève au centre d’un bâtiment colonial aux pilastres blancs et au toit de tuiles rouges. Passez l’arche pour entrer dans la cour du jardin.", "🕰️ Uhrturm-Tor: Aus einem Kolonialbau mit weißen Pilastern und rotem Ziegeldach ragt ein Uhrturm. Durch den Bogen geht es in den Gartenhof.", "🕰️ Cổng Tháp đồng hồ: tháp đồng hồ vươn lên giữa tòa nhà kiểu thuộc địa với cột trắng và mái ngói đỏ. Đi qua lối vòm để vào sân vườn."],
  hall: ["🌺 마리나 베이 별빛 봉안당: 세 개의 타워 위에 배 모양 하늘 정원이 얹힌 건물이에요. 아래층 안에 570개의 자리가 있고, 실내는 크림 대리석 바닥과 페라나칸 타일, 난초 무늬 벽으로 꾸몄어요. 돌 계단을 올라 정면 문으로 들어가 보세요.","🌺 Marina Bay Starlight Columbarium: three towers topped by a ship-shaped sky garden. The lower hall holds 570 places, finished with cream marble floors, Peranakan tiles and orchid-patterned walls. Climb the stone steps and enter by the front door.","🌺 マリーナベイ 星明かりの納骨堂:3本のタワーの上に船の形の空中庭園がのった建物です。下の階に570の場所があり、室内はクリーム色の大理石の床、プラナカンタイル、蘭模様の壁で飾られています。石段を上がり正面の扉から入ってみてください。","🌺 滨海湾星光灵骨堂：三座塔楼顶上架着船形空中花园。下层大厅设有570个位置，室内铺着奶油色大理石地面、娘惹花砖和兰花纹墙面。登上石阶，从正门进入吧。","🌺 濱海灣星光靈骨堂：三座塔樓頂上架著船形空中花園。下層大廳設有570個位置，室內鋪著奶油色大理石地面、娘惹花磚和蘭花紋牆面。登上石階，從正門進入吧。","🌺 Columbario Estelar de Marina Bay: tres torres coronadas por un jardín en el cielo con forma de barco. La sala inferior tiene 570 lugares, con suelos de mármol crema, azulejos peranakan y paredes con orquídeas. Sube la escalinata y entra por la puerta principal.","🌺 Columbarium étoilé de Marina Bay : trois tours coiffées d’un jardin suspendu en forme de navire. La salle du bas compte 570 places, avec sols en marbre crème, carreaux peranakan et murs à motifs d’orchidées. Montez les marches et entrez par la porte principale.","🌺 Sternenlicht-Kolumbarium Marina Bay: drei Türme, gekrönt von einem schiffsförmigen Himmelsgarten. Die untere Halle bietet 570 Plätze – mit cremefarbenem Marmor, Peranakan-Fliesen und Orchideenwänden. Steig die Steinstufen hinauf und tritt durch die Vordertür ein.","🌺 Nhà lưu tro Ánh sao Marina Bay: ba tòa tháp đỡ khu vườn trên không hình con thuyền. Sảnh dưới có 570 chỗ, lát đá cẩm thạch màu kem, gạch Peranakan và tường họa tiết hoa lan. Hãy bước lên bậc đá và vào cửa chính."],
  pagoda: ["🌳 슈퍼트리 숲: 덩굴 식물로 덮인 거대한 철골 나무들이 밤마다 빛으로 물들어요. 나무 사이 공중 산책로도 보여요.", "🌳 Supertree Grove: giant steel trees clad in climbing plants glow with color every night. You can see a skywalk between them.", "🌳 スーパーツリーの森:つる植物に覆われた巨大な鉄骨の木々が毎晩光に染まります。木々の間の空中遊歩道も見えます。", "🌳 超级树林：覆盖着攀缘植物的巨大钢结构树每晚被灯光点亮，树间还有空中步道。", "🌳 超級樹林：覆蓋著攀緣植物的巨大鋼結構樹每晚被燈光點亮，樹間還有空中步道。", "🌳 Bosque de superárboles: árboles gigantes de acero cubiertos de trepadoras se iluminan cada noche. Entre ellos hay una pasarela aérea.", "🌳 Bosquet des super-arbres : des arbres géants d’acier couverts de plantes grimpantes s’illuminent chaque nuit. Une passerelle aérienne les relie.", "🌳 Supertree-Hain: riesige, mit Kletterpflanzen bewachsene Stahlbäume leuchten jede Nacht in Farben. Dazwischen verläuft ein Himmelsweg.", "🌳 Rừng Siêu cây: những cây thép khổng lồ phủ đầy dây leo rực sáng sắc màu mỗi đêm. Giữa các cây có cầu đi bộ trên không."],
  kinkaku: ["🪷 연꽃 미술관: 연못 위로 하얀 꽃잎 열 장이 피어오른 모양의 미술관이에요. 밤에는 꽃잎 끝마다 불이 밝혀져요.", "🪷 Lotus Art Museum: a museum shaped like ten white petals opening above the pond, each petal tip lit at night.", "🪷 蓮の花の美術館:池の上に白い花びら10枚が開いたような形の美術館です。夜は花びらの先ごとに明かりが灯ります。", "🪷 莲花美术馆：形似十片白色花瓣在池塘上绽放的美术馆，夜里每片花瓣尖端都会亮灯。", "🪷 蓮花美術館：形似十片白色花瓣在池塘上綻放的美術館，夜裡每片花瓣尖端都會亮燈。", "🪷 Museo de arte Loto: un museo con forma de diez pétalos blancos abriéndose sobre el estanque; cada punta se ilumina de noche.", "🪷 Musée d’art du Lotus : un musée en forme de dix pétales blancs qui s’ouvrent au-dessus de l’étang ; chaque pointe s’illumine la nuit.", "🪷 Lotus-Kunstmuseum: ein Museum in Form von zehn weißen Blütenblättern über dem Teich, deren Spitzen nachts leuchten.", "🪷 Bảo tàng nghệ thuật Hoa sen: bảo tàng có hình mười cánh hoa trắng nở trên mặt hồ, mỗi đầu cánh đều sáng đèn về đêm."],
  torii: ["🎡 대관람차: 유리 객실 28개가 천천히 돌며 정원과 바다, 도심 야경을 보여 줘요.", "🎡 Observation Wheel: 28 glass capsules turn slowly, showing the gardens, the sea and the city lights.", "🎡 大観覧車:28のガラスのゴンドラがゆっくり回り、庭園と海、街の夜景を見せてくれます。", "🎡 摩天轮：28个玻璃座舱缓缓转动，可以看到花园、大海和城市夜景。", "🎡 摩天輪：28個玻璃座艙緩緩轉動，可以看到花園、大海和城市夜景。", "🎡 Noria panorámica: 28 cápsulas de cristal giran despacio mostrando los jardines, el mar y las luces de la ciudad.", "🎡 Grande roue : 28 capsules de verre tournent lentement et dévoilent les jardins, la mer et les lumières de la ville.", "🎡 Riesenrad: 28 Glaskabinen drehen sich langsam und zeigen Gärten, Meer und Stadtlichter.", "🎡 Vòng quay ngắm cảnh: 28 cabin kính quay chậm, ngắm vườn, biển và ánh đèn thành phố."],
  daibutsu: ["🎭 두리안 극장: 뾰족한 차양 수백 개로 덮인 두 개의 둥근 지붕 공연장이에요. 열대 과일 두리안을 닮았어요.", "🎭 Durian Theatre Domes: two rounded halls covered with hundreds of spiky sunshades, shaped like the tropical durian fruit.", "🎭 ドリアン劇場:数百のとがった日よけに覆われた2つの丸屋根の劇場です。熱帯の果物ドリアンに似ています。", "🎭 榴莲剧院：两座圆顶剧场覆盖着数百片尖形遮阳板，形似热带水果榴莲。", "🎭 榴槤劇院：兩座圓頂劇場覆蓋著數百片尖形遮陽板，形似熱帶水果榴槤。", "🎭 Teatro Durián: dos salas con cúpula cubiertas de cientos de parasoles puntiagudos, como la fruta tropical durián.", "🎭 Théâtre Durian : deux salles en dôme couvertes de centaines de pare-soleil pointus, comme le fruit tropical durian.", "🎭 Durian-Theater: zwei Kuppelsäle mit Hunderten spitzer Sonnenblenden, geformt wie die Tropenfrucht Durian.", "🎭 Nhà hát Sầu riêng: hai nhà hát mái vòm phủ hàng trăm tấm che nắng nhọn, giống quả sầu riêng nhiệt đới."],
  onsen: ["☁️ 구름 숲 폭포 돔: 유리 돔 안 이끼 낀 산에서 폭포가 쏟아지고 물안개가 피어올라요.", "☁️ Cloud Forest Waterfall Dome: inside the glass dome, a waterfall pours from a mossy mountain and mist rises.", "☁️ 雲の森の滝ドーム:ガラスドームの中で、苔むした山から滝が流れ落ち、霧が立ちのぼります。", "☁️ 云雾森林瀑布穹顶：玻璃穹顶内，瀑布从长满苔藓的山上倾泻而下，水雾升腾。", "☁️ 雲霧森林瀑布穹頂：玻璃穹頂內，瀑布從長滿苔蘚的山上傾瀉而下，水霧升騰。", "☁️ Cúpula del bosque nuboso: dentro de la cúpula de cristal, una cascada cae desde una montaña cubierta de musgo y se eleva la neblina.", "☁️ Dôme de la forêt des nuages : sous le dôme de verre, une cascade tombe d’une montagne moussue et la brume s’élève.", "☁️ Nebelwald-Wasserfallkuppel: In der Glaskuppel stürzt ein Wasserfall von einem moosbedeckten Berg, Nebel steigt auf.", "☁️ Mái vòm thác Rừng mây: trong mái vòm kính, thác nước đổ xuống từ ngọn núi phủ rêu và hơi sương bốc lên."],
  seaside: ["🌃 마리나 베이 산책로: 바다 건너 세 동의 타워 위에 배 모양 하늘 정원이 얹힌 호텔과 도심 스카이라인이 빛나요.", "🌃 Marina Bay Promenade: across the water, a hotel of three towers topped by a ship-shaped sky garden glows beside the city skyline.", "🌃 マリーナベイの遊歩道:海の向こうに、3棟のタワーの上に船の形の空中庭園をのせたホテルと街のスカイラインが輝きます。", "🌃 滨海湾步道：海对面，三座塔楼顶上架着船形空中花园的酒店与城市天际线交相辉映。", "🌃 濱海灣步道：海對面，三座塔樓頂上架著船形空中花園的飯店與城市天際線交相輝映。", "🌃 Paseo de Marina Bay: al otro lado del agua brillan un hotel de tres torres coronado por un jardín en forma de barco y el perfil de la ciudad.", "🌃 Promenade de Marina Bay : de l’autre côté de l’eau brillent un hôtel de trois tours coiffé d’un jardin suspendu en forme de navire et la ligne d’horizon de la ville.", "🌃 Marina-Bay-Promenade: Jenseits des Wassers leuchten ein Hotel aus drei Türmen mit schiffsförmigem Himmelsgarten und die Skyline der Stadt.", "🌃 Đường dạo Vịnh Marina: bên kia mặt nước là khách sạn ba tòa tháp với khu vườn trên cao hình con tàu và đường chân trời thành phố rực sáng."],
  merlion: ["🦁 머라이언 공원: 사자 머리에 물고기 몸을 한 분수상이 바다를 향해 물을 뿜는 싱가포르의 대표 사진 명소예요. 산책로에서 바다 건너 세 타워 호텔과 함께 보여요.","🦁 Merlion Park: A fountain statue with a lion’s head and a fish’s body spouts water into the sea, Singapore’s classic photo spot. From the promenade you can see it with the three-tower hotel across the bay.","🦁 マーライオン公園:獅子の頭に魚の体をした像が海へ水を噴き出す、シンガポール定番の写真スポットです。遊歩道から湾の向こうの三本タワーのホテルと一緒に見えます。","🦁 鱼尾狮公园：狮头鱼身的雕像向大海喷水，是新加坡最具代表性的拍照地点。从步道可以同时看到海湾对面的三塔酒店。","🦁 魚尾獅公園：獅頭魚身的雕像向大海噴水，是新加坡最具代表性的拍照地點。從步道可以同時看到海灣對面的三塔酒店。","🦁 Parque del Merlión: Una estatua-fuente con cabeza de león y cuerpo de pez lanza agua al mar: la foto clásica de Singapur. Desde el paseo se ve junto al hotel de tres torres al otro lado de la bahía.","🦁 Parc du Merlion : Une statue-fontaine à tête de lion et corps de poisson crache de l’eau vers la mer : la photo incontournable de Singapour. Depuis la promenade, on la voit avec l’hôtel aux trois tours de l’autre côté de la baie.","🦁 Merlion-Park: Eine Brunnenfigur mit Löwenkopf und Fischkörper speit Wasser ins Meer – das klassische Fotomotiv Singapurs. Von der Promenade aus siehst du sie zusammen mit dem Drei-Türme-Hotel jenseits der Bucht.","🦁 Công viên Sư tử biển: Tượng đài phun nước đầu sư tử, thân cá phun nước ra biển – điểm chụp ảnh kinh điển của Singapore. Từ đường dạo có thể thấy tượng cùng khách sạn ba tòa tháp bên kia vịnh."],
  jewel: ["💧 실내 폭포 숲 돔: 도넛 모양 유리 돔 가운데 구멍에서 거대한 실내 폭포가 쏟아지고, 둘레엔 계단식 숲이 펼쳐져요. 밤에는 폭포 빛깔이 천천히 바뀌어요.","💧 Indoor Waterfall Forest Dome: A huge indoor waterfall pours through the opening of a doughnut-shaped glass dome, surrounded by terraced forest. At night the waterfall slowly changes colour.","💧 屋内滝の森ドーム:ドーナツ形のガラスドームの穴から巨大な屋内滝が流れ落ち、周りには段々の森が広がります。夜は滝の色がゆっくり変わります。","💧 室内瀑布森林穹顶：巨大的室内瀑布从甜甜圈形玻璃穹顶的开口倾泻而下，四周是梯田般的森林。夜晚瀑布的颜色会慢慢变化。","💧 室內瀑布森林穹頂：巨大的室內瀑布從甜甜圈形玻璃穹頂的開口傾瀉而下，四周是梯田般的森林。夜晚瀑布的顏色會慢慢變化。","💧 Cúpula del bosque y la cascada: Una enorme cascada interior cae por la abertura de una cúpula de cristal en forma de dónut, rodeada de bosque en terrazas. De noche, la cascada cambia de color lentamente.","💧 Dôme forêt et cascade : Une immense cascade intérieure jaillit de l’ouverture d’un dôme de verre en forme de beignet, entourée d’une forêt en terrasses. La nuit, sa couleur change lentement.","💧 Wasserfall-Waldkuppel: Ein riesiger Indoor-Wasserfall stürzt durch die Öffnung einer donutförmigen Glaskuppel, umgeben von terrassiertem Wald. Nachts wechselt er langsam die Farbe.","💧 Mái vòm rừng và thác nước: Thác nước trong nhà khổng lồ đổ xuống từ lỗ tròn của mái vòm kính hình bánh donut, xung quanh là rừng bậc thang. Ban đêm, màu thác nước thay đổi chậm rãi."],
  sentosa: ["🚡 센토사 섬 · 케이블카: 바다 건너 남쪽 휴양 섬까지 케이블카가 오가요. 섬에는 모래 해변과 야자수, 파라솔, 천천히 도는 지구본 조형물이 있어요.","🚡 Sentosa Island · Cable Car: Cable cars travel across the sea to the resort island in the south, with its sandy beach, palm trees, parasols and a slowly turning globe sculpture.","🚡 セントーサ島・ケーブルカー:海を越えて南のリゾート島までケーブルカーが行き来します。島には砂浜とヤシの木、パラソル、ゆっくり回る地球儀のオブジェがあります。","🚡 圣淘沙岛 · 缆车：缆车往返于海对面的南部度假岛。岛上有沙滩、棕榈树、遮阳伞，还有缓缓转动的地球仪雕塑。","🚡 聖淘沙島 · 纜車：纜車往返於海對面的南部度假島。島上有沙灘、棕櫚樹、遮陽傘，還有緩緩轉動的地球儀雕塑。","🚡 Isla Sentosa · Teleférico: Los teleféricos cruzan el mar hasta la isla turística del sur, con playa de arena, palmeras, sombrillas y una escultura de globo terráqueo que gira despacio.","🚡 Île de Sentosa · Téléphérique : Des téléphériques traversent la mer jusqu’à l’île de loisirs du sud : plage de sable, palmiers, parasols et une sculpture de globe qui tourne lentement.","🚡 Insel Sentosa · Seilbahn: Seilbahnkabinen schweben übers Meer zur Ferieninsel im Süden – mit Sandstrand, Palmen, Sonnenschirmen und einer langsam drehenden Globus-Skulptur.","🚡 Đảo Sentosa · Cáp treo: Cáp treo đi qua biển đến đảo nghỉ dưỡng phía nam, nơi có bãi cát, hàng dừa, ô che nắng và tác phẩm quả địa cầu xoay chậm."],
  quay: ["🛶 클락 키 강변: 알록달록한 옛 상점가가 물가에 늘어선 강변이에요. 꽃잎 모양 차양 아래 테이블이 놓여 있고, 물가엔 나무 범보트가 매여 있어요.","🛶 Clarke Quay Riverside: A riverside lined with colourful old shophouses. Tables sit under petal-shaped canopies, and wooden bumboats are moored at the water’s edge.","🛶 クラーク・キーの川辺:カラフルな昔の商店が水辺に並ぶ川辺です。花びら形の天蓋の下にテーブルが置かれ、水辺には木のバムボートが繋がれています。","🛶 克拉码头河畔：色彩缤纷的老店屋沿水岸排列。花瓣形雨棚下摆着餐桌，岸边系着木制驳船。","🛶 克拉碼頭河畔：色彩繽紛的老店屋沿水岸排列。花瓣形雨棚下擺著餐桌，岸邊繫著木製駁船。","🛶 Ribera de Clarke Quay: Una ribera con antiguas shophouses de colores. Hay mesas bajo toldos en forma de pétalo y botes de madera amarrados en la orilla.","🛶 Quais de Clarke Quay : Des quais bordés de vieilles shophouses colorées. Des tables sont installées sous des auvents en forme de pétales, et des bumboats en bois sont amarrés au bord de l’eau.","🛶 Clarke-Quay-Ufer: Ein Ufer mit bunten alten Shophouses. Unter blütenförmigen Schirmdächern stehen Tische, am Wasser liegen hölzerne Bumboats.","🛶 Bờ sông Clarke Quay: Bờ sông với dãy nhà phố cổ đầy màu sắc. Bàn ăn đặt dưới mái che hình cánh hoa, thuyền gỗ neo ở mép nước."],
  raffles: ["🏨 하얀 콜로니얼 호텔: 식민지 시대 양식의 하얀 3층 호텔이에요. 붉은 기와지붕과 아치 베란다, 기둥이 선 현관과 분수 앞뜰이 있어요.","🏨 White Colonial Hotel: A white three-storey hotel in colonial style, with a red-tiled roof, arched verandas, a columned porch and a fountain forecourt.","🏨 白いコロニアルホテル:植民地時代様式の白い3階建てホテルです。赤い瓦屋根とアーチのベランダ、柱の並ぶ玄関、噴水のある前庭があります。","🏨 白色殖民地风格酒店：殖民地时期风格的白色三层酒店，有红瓦屋顶、拱形回廊、立柱门廊和喷泉前庭。","🏨 白色殖民地風格酒店：殖民地時期風格的白色三層酒店，有紅瓦屋頂、拱形迴廊、立柱門廊和噴泉前庭。","🏨 Hotel colonial blanco: Un hotel blanco de tres plantas de estilo colonial, con tejado de teja roja, galerías con arcos, pórtico con columnas y patio con fuente.","🏨 Hôtel colonial blanc : Un hôtel blanc de trois étages de style colonial : toit de tuiles rouges, vérandas à arcades, porche à colonnes et cour avec fontaine.","🏨 Weißes Kolonialhotel: Ein weißes dreistöckiges Hotel im Kolonialstil mit rotem Ziegeldach, Bogenveranden, Säulenportal und Brunnenhof.","🏨 Khách sạn thuộc địa trắng: Khách sạn trắng ba tầng kiểu thuộc địa, mái ngói đỏ, hiên vòm, sảnh cột và sân trước có đài phun nước."],
  temple: ["🛕 차이나타운 불교 사원: 붉은 기둥과 겹지붕이 웅장한 차이나타운의 불교 사원이에요. 처마 아래 붉은 등이 줄지어 밝혀져 있어요.","🛕 Chinatown Buddhist Temple: A grand Buddhist temple of Chinatown with red columns and layered roofs. Red lanterns glow in a row under the eaves.","🛕 チャイナタウンの仏教寺院:赤い柱と重なる屋根が壮大なチャイナタウンの仏教寺院です。軒下に赤い提灯が並んで灯っています。","🛕 牛车水佛寺：牛车水的佛寺，红柱与重檐气势恢宏，檐下一排红灯笼亮着。","🛕 牛車水佛寺：牛車水的佛寺，紅柱與重簷氣勢恢宏，簷下一排紅燈籠亮著。","🛕 Templo budista de Chinatown: Un gran templo budista de Chinatown con columnas rojas y tejados escalonados. Bajo los aleros brillan farolillos rojos.","🛕 Temple bouddhiste de Chinatown : Un grand temple bouddhiste de Chinatown aux colonnes rouges et toits superposés. Des lanternes rouges brillent sous l’avant-toit.","🛕 Buddhistischer Tempel in Chinatown: Ein prächtiger buddhistischer Tempel in Chinatown mit roten Säulen und gestaffelten Dächern. Unter der Traufe leuchten rote Laternen.","🛕 Chùa Phật giáo Chinatown: Ngôi chùa Phật giáo hoành tráng ở Chinatown với cột đỏ và mái nhiều tầng. Đèn lồng đỏ sáng thành hàng dưới mái hiên."],
  mosque: ["🕌 캄퐁 글램 모스크: 황금빛 양파 돔과 네 개의 첨탑이 있는 캄퐁 글램의 모스크예요. 바로 뒤 하지 레인 골목엔 벽화 가득한 상점이 늘어서 있어요.","🕌 Kampong Glam Mosque: A Kampong Glam mosque with a golden onion dome and four minarets. Right behind it, Haji Lane is lined with mural-covered shops.","🕌 カンポン・グラムのモスク:黄金の玉ねぎ形ドームと4本のミナレットがあるカンポン・グラムのモスクです。すぐ裏のハジ・レーンには壁画いっぱいの店が並びます。","🕌 甘榜格南清真寺：甘榜格南的清真寺，有金色洋葱顶和四座宣礼塔。后方的哈芝巷两旁是满墙壁画的小店。","🕌 甘榜格南清真寺：甘榜格南的清真寺，有金色洋蔥頂和四座宣禮塔。後方的哈芝巷兩旁是滿牆壁畫的小店。","🕌 Mezquita de Kampong Glam: Una mezquita de Kampong Glam con cúpula dorada de bulbo y cuatro minaretes. Justo detrás, Haji Lane está llena de tiendas cubiertas de murales.","🕌 Mosquée de Kampong Glam : Une mosquée de Kampong Glam au dôme doré en bulbe et aux quatre minarets. Juste derrière, Haji Lane aligne des boutiques couvertes de fresques.","🕌 Moschee in Kampong Glam: Eine Moschee in Kampong Glam mit goldener Zwiebelkuppel und vier Minaretten. Direkt dahinter reihen sich in der Haji Lane bemalte Läden.","🕌 Thánh đường Kampong Glam: Thánh đường ở Kampong Glam với mái vòm củ hành vàng và bốn tháp. Ngay phía sau, phố Haji Lane có những cửa hàng phủ đầy bích họa."],
  haji: ["🎨 하지 레인 벽화 골목: 좁은 골목 양쪽 벽이 화려한 벽화로 가득한 하지 레인이에요. 골목 위로 전구 줄이 걸려 있어요.","🎨 Haji Lane Mural Alley: Haji Lane, a narrow alley whose walls are covered in bright murals, with strings of lights overhead.","🎨 ハジ・レーンの壁画路地:細い路地の両側の壁が鮮やかな壁画で埋め尽くされたハジ・レーンです。路地の上には電球のひもが渡されています。","🎨 哈芝巷壁画小巷：哈芝巷，狭窄小巷两侧墙面布满鲜艳壁画，头顶挂着串串灯泡。","🎨 哈芝巷壁畫小巷：哈芝巷，狹窄小巷兩側牆面布滿鮮豔壁畫，頭頂掛著串串燈泡。","🎨 Callejón de murales Haji Lane: Haji Lane, un callejón estrecho con paredes llenas de murales vivos y guirnaldas de luces en lo alto.","🎨 Ruelle des fresques Haji Lane : Haji Lane, une ruelle étroite aux murs couverts de fresques vives, avec des guirlandes lumineuses au-dessus.","🎨 Haji Lane mit Wandbildern: Die Haji Lane – eine schmale Gasse mit leuchtenden Wandbildern und Lichterketten darüber.","🎨 Hẻm bích họa Haji Lane: Haji Lane – con hẻm hẹp với hai bên tường phủ bích họa rực rỡ và dây đèn treo phía trên."],
};
// ---- 별빛 유산 박물관 전시 이름 · 설명 (9개 언어, 2026-12-13) ----
// 그림 9점 = 모두 퍼블릭 도메인 원작(위키미디어 공용, 출처 assets/theme7/museum/CREDITS.md) · 유물 9점 = 코드로 만든 재현품
const MUS_NAMES = {
  museum: ['별빛 유산 박물관', 'Starlight Heritage Museum', '星明かりの遺産博物館', '星光遗产博物馆', '星光遺產博物館', 'Museo del Patrimonio Estelar', 'Musée du patrimoine étoilé', 'Sternenlicht-Kulturerbe-Museum', 'Bảo tàng Di sản Ánh sao'],
  roadstead: ['정부 언덕에서 본 시내와 정박지', 'The Town and the Roadstead from Government Hill', 'ガバメント・ヒルから見た町と停泊地', '从政府山眺望市镇与锚地', '從政府山眺望市鎮與錨地', 'La ciudad y la rada desde Government Hill', 'La ville et la rade depuis Government Hill', 'Stadt und Reede vom Government Hill', 'Thị trấn và bến tàu nhìn từ đồi Government'],
  telokayer: ['텔록 아이어 시장', 'Telok Ayer Market', 'テロック・アヤ・マーケット', '直落亚逸巴刹', '直落亞逸巴剎', 'Mercado de Telok Ayer', 'Marché de Telok Ayer', 'Telok-Ayer-Markt', 'Chợ Telok Ayer'],
  lighthouse: ['호스버그 등대', 'Horsburgh Lighthouse', 'ホースバーグ灯台', '霍士堡灯塔', '霍士堡燈塔', 'Faro Horsburgh', 'Phare Horsburgh', 'Horsburgh-Leuchtturm', 'Hải đăng Horsburgh'],
  cairnhill: ['케언힐, 싱가포르', 'Cairnhill, Singapore', 'ケアンヒル、シンガポール', '新加坡凯恩希尔', '新加坡凱恩希爾', 'Cairnhill, Singapur', 'Cairnhill, Singapour', 'Cairnhill, Singapur', 'Cairnhill, Singapore'],
  merapi: ['밤에 분화하는 므라피 화산', 'Merapi, Eruption by Night', 'メラピ山 夜の噴火', '默拉皮火山夜间喷发', '默拉皮火山夜間噴發', 'Merapi, erupción nocturna', 'Le Merapi, éruption de nuit', 'Merapi, Ausbruch bei Nacht', 'Núi lửa Merapi phun trào ban đêm'],
  tapir: ['말라카의 맥', 'Tapir of Malacca', 'マラッカのバク', '马六甲貘', '馬六甲貘', 'Tapir de Malaca', 'Tapir de Malacca', 'Tapir von Malakka', 'Heo vòi Malacca'],
  kingfisher: ['물총새와 열매 나무', 'Kingfisher and Fruiting Tree', 'カワセミと実のなる木', '翠鸟与果树', '翠鳥與果樹', 'Martín pescador y árbol frutal', 'Martin-pêcheur et arbre fruitier', 'Eisvogel und Fruchtbaum', 'Chim bói cá và cây trái'],
  durian: ['두리안과 작은 새', 'Durian and Small Bird', 'ドリアンと小鳥', '榴莲与小鸟', '榴槤與小鳥', 'Durián y pajarito', 'Durian et petit oiseau', 'Durian und kleiner Vogel', 'Sầu riêng và chú chim nhỏ'],
  mangosteen: ['망고스틴과 새', 'Mangosteen and Bird', 'マンゴスチンと鳥', '山竹与鸟', '山竹與鳥', 'Mangostán y pájaro', 'Mangoustan et oiseau', 'Mangostan und Vogel', 'Măng cụt và chim'],
  junk: ['옛 무역 범선(정크선) 모형', 'Model of a Trading Junk', '交易船(ジャンク船)の模型', '古代贸易帆船（中式帆船）模型', '古代貿易帆船（中式帆船）模型', 'Maqueta de junco mercante', 'Maquette de jonque marchande', 'Modell einer Handelsdschunke', 'Mô hình thuyền buồm buôn (thuyền mành)'],
  porcelain: ['청화백자 항아리', 'Blue-and-White Porcelain Jar', '青花磁器の壺', '青花瓷罐', '青花瓷罐', 'Tinaja de porcelana azul y blanca', 'Jarre en porcelaine bleu et blanc', 'Blau-weißes Porzellangefäß', 'Hũ sứ hoa lam'],
  kamcheng: ['페라나칸 뚜껑 항아리 (깜쳉)', 'Peranakan Lidded Jar (Kamcheng)', 'プラナカンの蓋付き壺(カムチェン)', '娘惹有盖瓷罐（甘庄）', '娘惹有蓋瓷罐（甘庄）', 'Tarro peranakan con tapa (kamcheng)', 'Pot couvert peranakan (kamcheng)', 'Peranakan-Deckelgefäß (Kamcheng)', 'Hũ có nắp Peranakan (kamcheng)'],
  drum: ['청동 북', 'Bronze Drum', '青銅の太鼓', '青铜鼓', '青銅鼓', 'Tambor de bronce', 'Tambour de bronze', 'Bronzetrommel', 'Trống đồng'],
  gold: ['금 팔찌와 귀걸이', 'Gold Armlet and Earrings', '金の腕輪と耳飾り', '金臂钏与耳环', '金臂釧與耳環', 'Brazalete y pendientes de oro', 'Brassard et boucles d’oreilles en or', 'Goldener Armreif und Ohrringe', 'Vòng tay và hoa tai bằng vàng'],
  keris: ['크리스 단검', 'Keris Dagger', 'クリス短剣', '格里斯短剑', '格里斯短劍', 'Daga kris', 'Poignard kriss', 'Keris-Dolch', 'Dao găm Keris'],
  puppet: ['와양 쿨릿 그림자 인형', 'Wayang Kulit Shadow Puppet', 'ワヤン・クリの影絵人形', '皮影戏偶（瓦扬库利特）', '皮影戲偶（瓦揚庫利特）', 'Títere de sombras wayang kulit', 'Marionnette d’ombre wayang kulit', 'Wayang-Kulit-Schattenfigur', 'Rối bóng Wayang Kulit'],
  stone: ['싱가포르 스톤 (비문 바위 조각)', 'Singapore Stone (Inscribed Fragment)', 'シンガポール・ストーン(碑文の岩片)', '新加坡石（铭文残片）', '新加坡石（銘文殘片）', 'Piedra de Singapur (fragmento inscrito)', 'Pierre de Singapour (fragment gravé)', 'Singapur-Stein (beschriftetes Fragment)', 'Đá Singapore (mảnh có khắc chữ)'],
  batik: ['바틱 천', 'Batik Cloth', 'バティックの布', '蜡染布', '蠟染布', 'Tela batik', 'Tissu batik', 'Batiktuch', 'Vải batik'],
};
const MUS_BY = { roadstead: 'Charles Dyce · 1842–47', telokayer: 'John Turnbull Thomson · 1847', lighthouse: 'John Turnbull Thomson · 1851', cairnhill: 'Charles Andrew Dyce · 1842', merapi: 'Raden Saleh · 1865', tapir: 'William Farquhar Collection · 1819–23', kingfisher: 'William Farquhar Collection · 1819–23', durian: 'William Farquhar Collection · 1819–23', mangosteen: 'William Farquhar Collection · 1819–23' };
const MUS_REPLICA = ['재현품', 'Replica', '複製', '复制品', '複製品', 'Réplica', 'Réplique', 'Nachbildung', 'Bản phục dựng'];
const MUS_EMOJI = { museum: '🏛️', junk: '⛵', porcelain: '🏺', kamcheng: '🏺', drum: '🥁', gold: '💍', keris: '🗡️', puppet: '🎭', stone: '🪨', batik: '🧵' };
const MUS_FARQ = [
  '윌리엄 파커 컬렉션(1819–1823)의 박물화예요. 싱가포르의 첫 영국 주재관이 이름 모를 중국인 화가들에게 맡겨 말레이반도의 동식물을 그리게 했어요.',
  'A natural-history drawing from the William Farquhar Collection (1819–1823), made by unnamed Chinese artists for Singapore’s first British Resident to record the plants and animals of the Malay Peninsula.',
  'ウィリアム・ファークワー・コレクション(1819–1823)の博物画です。シンガポール初代イギリス駐在官が、名も知れぬ中国人画家たちにマレー半島の動植物を描かせました。',
  '威廉·法夸尔博物画收藏（1819–1823）中的作品。新加坡首任英国驻扎官请佚名的中国画师描绘马来半岛的动植物。',
  '威廉·法夸爾博物畫收藏（1819–1823）中的作品。新加坡首任英國駐紮官請佚名的中國畫師描繪馬來半島的動植物。',
  'Dibujo de historia natural de la Colección William Farquhar (1819–1823), encargado por el primer Residente británico de Singapur a artistas chinos anónimos para retratar la flora y fauna de la península malaya.',
  'Dessin d’histoire naturelle de la collection William Farquhar (1819–1823), commandé par le premier Résident britannique de Singapour à des artistes chinois anonymes pour représenter la faune et la flore de la péninsule malaise.',
  'Naturkundliche Zeichnung aus der William Farquhar Collection (1819–1823): Singapurs erster britischer Resident ließ unbekannte chinesische Künstler Pflanzen und Tiere der Malaiischen Halbinsel malen.',
  'Tranh vạn vật học trong Bộ sưu tập William Farquhar (1819–1823): viên Thống sứ Anh đầu tiên của Singapore nhờ các họa sĩ Trung Hoa vô danh vẽ lại động thực vật bán đảo Mã Lai.',
];
const MUS_DESC = {
  museum: [
    '하얀 기둥 현관과 스테인드글라스 돔이 있는 박물관이에요. 싱가포르와 동남아의 옛 그림 9점(모두 저작권이 끝난 작품)과 유물 재현품 9점을 전시해요. 그림과 유리 진열장을 누르면 설명이 나와요.',
    'A museum with a white columned portico and a stained-glass dome. It shows 9 historic paintings of Singapore and Southeast Asia (all public-domain works) and 9 replica artefacts. Tap a painting or display case for details.',
    '白い列柱の玄関とステンドグラスのドームがある博物館です。シンガポールと東南アジアの昔の絵画9点(いずれもパブリックドメインの作品)と、遺物の複製9点を展示しています。絵や展示ケースを押すと説明が出ます。',
    '拥有白色柱廊门厅和彩绘玻璃穹顶的博物馆。展出9幅新加坡与东南亚的历史画作（均为公有领域作品）和9件文物复制品。点击画作或展柜即可查看介绍。',
    '擁有白色柱廊門廳和彩繪玻璃穹頂的博物館。展出9幅新加坡與東南亞的歷史畫作（均為公有領域作品）和9件文物複製品。點擊畫作或展櫃即可查看介紹。',
    'Un museo con pórtico de columnas blancas y cúpula de vitrales. Expone 9 pinturas históricas de Singapur y el Sudeste Asiático (todas de dominio público) y 9 réplicas de objetos. Toca una pintura o vitrina para ver la descripción.',
    'Un musée au portique à colonnes blanches et au dôme en vitrail. Il présente 9 peintures anciennes de Singapour et d’Asie du Sud-Est (toutes dans le domaine public) et 9 répliques d’objets. Touchez un tableau ou une vitrine pour en savoir plus.',
    'Ein Museum mit weißem Säulenportikus und Buntglaskuppel. Gezeigt werden 9 historische Gemälde aus Singapur und Südostasien (alle gemeinfrei) und 9 Nachbildungen von Fundstücken. Tippe auf ein Bild oder eine Vitrine für Details.',
    'Bảo tàng có hiên cột trắng và mái vòm kính màu. Trưng bày 9 bức tranh xưa về Singapore và Đông Nam Á (đều thuộc phạm vi công cộng) cùng 9 hiện vật phục dựng. Chạm vào tranh hoặc tủ kính để xem giới thiệu.',
  ],
  roadstead: [
    '찰스 다이스가 1840년대에 그린 수채화예요. 지금의 포트 캐닝 언덕에서 내려다본 초기 싱가포르 시내와 항구의 배들이 담겨 있어요.',
    'A watercolour by Charles Dyce from the 1840s, showing early Singapore town and ships in the harbour, seen from today’s Fort Canning Hill.',
    'チャールズ・ダイスが1840年代に描いた水彩画です。現在のフォート・カニングの丘から見下ろした初期のシンガポールの町と港の船が描かれています。',
    '查尔斯·戴斯于1840年代创作的水彩画，描绘了从今天的福康宁山俯瞰早期新加坡市镇和港口船只的景象。',
    '查爾斯·戴斯於1840年代創作的水彩畫，描繪了從今天的福康寧山俯瞰早期新加坡市鎮和港口船隻的景象。',
    'Acuarela de Charles Dyce de la década de 1840: la ciudad temprana de Singapur y los barcos del puerto vistos desde la actual colina de Fort Canning.',
    'Aquarelle de Charles Dyce des années 1840 : la jeune ville de Singapour et les navires du port, vus depuis l’actuelle colline de Fort Canning.',
    'Aquarell von Charles Dyce aus den 1840er-Jahren: die frühe Stadt Singapur und Schiffe im Hafen, gesehen vom heutigen Fort Canning Hill.',
    'Tranh màu nước của Charles Dyce vào thập niên 1840, vẽ thị trấn Singapore thuở đầu và tàu thuyền trong cảng, nhìn từ đồi Fort Canning ngày nay.',
  ],
  telokayer: [
    '존 터벌 톰슨이 1847년에 그린 그림이에요. 배들이 물건을 내리던 바닷가의 붐비는 텔록 아이어 시장 풍경이에요.',
    'Painted by John Turnbull Thomson in 1847: the busy waterfront market at Telok Ayer, where boats unloaded goods.',
    'ジョン・ターンブル・トムソンが1847年に描いた作品です。船が荷を下ろしていた海辺のにぎやかなテロック・アヤ市場の様子です。',
    '约翰·特恩布尔·汤姆森1847年的作品，描绘了船只卸货、热闹非凡的海边直落亚逸市场。',
    '約翰·特恩布爾·湯姆森1847年的作品，描繪了船隻卸貨、熱鬧非凡的海邊直落亞逸市場。',
    'Pintado por John Turnbull Thomson en 1847: el animado mercado costero de Telok Ayer, donde los barcos descargaban mercancías.',
    'Peint par John Turnbull Thomson en 1847 : l’animé marché du front de mer de Telok Ayer, où les bateaux déchargeaient leurs marchandises.',
    '1847 von John Turnbull Thomson gemalt: der belebte Markt am Ufer von Telok Ayer, wo Boote ihre Waren entluden.',
    'John Turnbull Thomson vẽ năm 1847: khu chợ ven biển Telok Ayer nhộn nhịp, nơi thuyền bè dỡ hàng.',
  ],
  lighthouse: [
    '1851년 싱가포르 해협 동쪽 입구의 바위섬에 세워진 등대예요. 그림을 그린 톰슨이 직접 설계했어요.',
    'The lighthouse completed in 1851 on a rocky islet at the eastern entrance of the Singapore Strait, designed by the painter, Thomson, himself.',
    '1851年、シンガポール海峡の東の入口にある岩の小島に建てられた灯台です。描いたトムソン自身が設計しました。',
    '1851年建成于新加坡海峡东口岩礁小岛上的灯塔，由画家汤姆森亲自设计。',
    '1851年建成於新加坡海峽東口岩礁小島上的燈塔，由畫家湯姆森親自設計。',
    'El faro terminado en 1851 en un islote rocoso de la entrada oriental del estrecho de Singapur, diseñado por el propio pintor, Thomson.',
    'Le phare achevé en 1851 sur un îlot rocheux à l’entrée est du détroit de Singapour, conçu par le peintre lui-même, Thomson.',
    'Der 1851 fertiggestellte Leuchtturm auf einer Felsinsel am Osteingang der Straße von Singapur – vom Maler Thomson selbst entworfen.',
    'Ngọn hải đăng hoàn thành năm 1851 trên một hòn đảo đá ở lối vào phía đông eo biển Singapore, do chính họa sĩ Thomson thiết kế.',
  ],
  cairnhill: [
    '찰스 앤드루 다이스가 1842년에 그린 수채화예요. 도시가 커지기 전, 푸른 언덕 위 집과 숲이 고요하게 펼쳐져 있어요.',
    'A watercolour by Charles Andrew Dyce, 1842: a house on a green hill among trees, long before the city grew around it.',
    'チャールズ・アンドリュー・ダイスが1842年に描いた水彩画です。街が広がる前の、緑の丘の上の家と森が静かに描かれています。',
    '查尔斯·安德鲁·戴斯1842年的水彩画：城市扩张之前，绿色山丘上的房屋与树林一片宁静。',
    '查爾斯·安德魯·戴斯1842年的水彩畫：城市擴張之前，綠色山丘上的房屋與樹林一片寧靜。',
    'Acuarela de Charles Andrew Dyce, 1842: una casa sobre una colina verde entre árboles, mucho antes de que creciera la ciudad.',
    'Aquarelle de Charles Andrew Dyce, 1842 : une maison sur une colline verdoyante parmi les arbres, bien avant que la ville ne s’étende.',
    'Aquarell von Charles Andrew Dyce, 1842: ein Haus auf einem grünen Hügel zwischen Bäumen, lange bevor die Stadt heranwuchs.',
    'Tranh màu nước của Charles Andrew Dyce năm 1842: ngôi nhà trên đồi xanh giữa rừng cây, rất lâu trước khi thành phố mọc lên.',
  ],
  merapi: [
    '근대 동남아 회화의 선구자 라덴 살레가 1865년에 그린 그림이에요. 자바섬의 화산이 밤하늘을 붉게 물들여요.',
    'Painted in 1865 by Raden Saleh, a pioneer of modern Southeast Asian painting: a Javanese volcano lighting up the night sky.',
    '近代東南アジア絵画の先駆者ラデン・サレーが1865年に描いた作品です。ジャワ島の火山が夜空を赤く染めています。',
    '近代东南亚绘画先驱拉登·萨勒1865年的作品：爪哇岛的火山把夜空染得通红。',
    '近代東南亞繪畫先驅拉登·薩勒1865年的作品：爪哇島的火山把夜空染得通紅。',
    'Pintado en 1865 por Raden Saleh, pionero de la pintura moderna del Sudeste Asiático: un volcán de Java ilumina el cielo nocturno.',
    'Peint en 1865 par Raden Saleh, pionnier de la peinture moderne d’Asie du Sud-Est : un volcan de Java embrase le ciel nocturne.',
    '1865 von Raden Saleh gemalt, einem Wegbereiter der modernen südostasiatischen Malerei: ein Vulkan auf Java erhellt den Nachthimmel.',
    'Raden Saleh, người tiên phong của hội họa hiện đại Đông Nam Á, vẽ năm 1865: núi lửa trên đảo Java nhuộm đỏ bầu trời đêm.',
  ],
  tapir: ['흑백 무늬가 또렷한 말레이맥이에요.', 'This one shows the black-and-white Malayan tapir.', '白黒模様がくっきりしたマレーバクです。', '这一幅画的是黑白分明的马来貘。', '這一幅畫的是黑白分明的馬來貘。', 'Esta muestra al tapir malayo blanco y negro.', 'Celui-ci montre le tapir de Malaisie noir et blanc.', 'Hier: der schwarz-weiße Schabrackentapir.', 'Bức này vẽ loài heo vòi Mã Lai hai màu đen trắng.'],
  kingfisher: ['열매 달린 나뭇가지에 앉은 물총새예요.', 'This one shows a kingfisher perched on a fruiting branch.', '実のなる枝にとまるカワセミです。', '这一幅画的是停在结果枝头的翠鸟。', '這一幅畫的是停在結果枝頭的翠鳥。', 'Esta muestra un martín pescador posado en una rama con frutos.', 'Celui-ci montre un martin-pêcheur perché sur une branche fruitière.', 'Hier: ein Eisvogel auf einem fruchttragenden Zweig.', 'Bức này vẽ chim bói cá đậu trên cành cây trĩu quả.'],
  durian: ['‘과일의 왕’ 두리안과 작은 새를 함께 그렸어요.', 'This one shows the durian, the “king of fruits”, with a small bird.', '「果物の王様」ドリアンと小鳥が描かれています。', '这一幅画的是“水果之王”榴莲和一只小鸟。', '這一幅畫的是「水果之王」榴槤和一隻小鳥。', 'Esta muestra el durián, el «rey de las frutas», con un pajarito.', 'Celui-ci montre le durian, « roi des fruits », avec un petit oiseau.', 'Hier: die Durian, der „König der Früchte“, mit einem kleinen Vogel.', 'Bức này vẽ sầu riêng – “vua trái cây” – cùng một chú chim nhỏ.'],
  mangosteen: ['‘과일의 여왕’ 망고스틴과 새를 그렸어요.', 'This one shows the mangosteen, the “queen of fruits”, with a bird.', '「果物の女王」マンゴスチンと鳥が描かれています。', '这一幅画的是“水果之后”山竹和一只鸟。', '這一幅畫的是「水果之后」山竹和一隻鳥。', 'Esta muestra el mangostán, la «reina de las frutas», con un pájaro.', 'Celui-ci montre le mangoustan, « reine des fruits », avec un oiseau.', 'Hier: die Mangostane, die „Königin der Früchte“, mit einem Vogel.', 'Bức này vẽ măng cụt – “nữ hoàng trái cây” – cùng một chú chim.'],
  junk: [
    '붉은 대나무 살 돛을 단 중국식 무역 범선의 모형이에요. 19세기 싱가포르 항구는 이런 배들로 붐볐어요.',
    'A model of a Chinese trading junk with red battened sails. In the 1800s Singapore’s harbour was crowded with ships like this.',
    '赤い竹の帆桁付きの帆を張った中国式交易船の模型です。19世紀のシンガポールの港はこうした船でにぎわっていました。',
    '挂着红色竹骨帆的中式贸易帆船模型。19世纪的新加坡港口满是这样的船。',
    '掛著紅色竹骨帆的中式貿易帆船模型。19世紀的新加坡港口滿是這樣的船。',
    'Maqueta de un junco mercante chino con velas rojas de listones. En el siglo XIX el puerto de Singapur rebosaba de barcos así.',
    'Maquette d’une jonque marchande chinoise aux voiles rouges lattées. Au XIXe siècle, le port de Singapour regorgeait de tels navires.',
    'Modell einer chinesischen Handelsdschunke mit roten Lattensegeln. Im 19. Jahrhundert drängten sich solche Schiffe im Hafen von Singapur.',
    'Mô hình thuyền buồm buôn kiểu Trung Hoa với cánh buồm đỏ có nẹp tre. Thế kỷ 19, cảng Singapore tấp nập những con thuyền như thế.',
  ],
  porcelain: [
    '흰 바탕에 푸른 꽃무늬를 그린 도자기 재현품이에요. 바닷길 무역을 타고 동남아 곳곳으로 퍼졌어요.',
    'A replica of blue-and-white porcelain painted with flowers. Such wares spread across Southeast Asia through maritime trade.',
    '白地に青い花模様を描いた磁器の複製です。海の交易に乗って東南アジア各地に広まりました。',
    '白底蓝花的瓷器复制品。这类瓷器随着海上贸易传遍东南亚各地。',
    '白底藍花的瓷器複製品。這類瓷器隨著海上貿易傳遍東南亞各地。',
    'Réplica de porcelana azul y blanca con flores. Estas piezas llegaron a todo el Sudeste Asiático gracias al comercio marítimo.',
    'Réplique d’une porcelaine bleu et blanc ornée de fleurs. Ces pièces se sont répandues en Asie du Sud-Est grâce au commerce maritime.',
    'Nachbildung von blau-weißem Porzellan mit Blumenmotiven. Solche Waren gelangten über den Seehandel in ganz Südostasien.',
    'Bản phục dựng đồ sứ hoa lam vẽ hoa xanh trên nền trắng. Loại đồ sứ này theo đường biển lan khắp Đông Nam Á.',
  ],
  kamcheng: [
    '분홍과 초록 법랑으로 꽃과 봉황을 그린 페라나칸 가정의 뚜껑 항아리 재현품이에요. 결혼식 같은 큰 날에 꺼내 썼어요.',
    'A replica of a Peranakan lidded jar in pink and green enamels with flowers and phoenixes, brought out for big days such as weddings.',
    'ピンクと緑のエナメルで花と鳳凰を描いた、プラナカン家庭の蓋付き壺の複製です。婚礼など特別な日に使われました。',
    '粉色与绿色珐琅绘有花卉和凤凰的娘惹有盖瓷罐复制品，在婚礼等重要日子使用。',
    '粉色與綠色琺瑯繪有花卉和鳳凰的娘惹有蓋瓷罐複製品，在婚禮等重要日子使用。',
    'Réplica de un tarro peranakan con tapa, esmaltado en rosa y verde con flores y fénix; se usaba en días especiales como las bodas.',
    'Réplique d’un pot couvert peranakan aux émaux rose et vert, orné de fleurs et de phénix, sorti pour les grands jours comme les mariages.',
    'Nachbildung eines Peranakan-Deckelgefäßes mit rosa und grünen Emails, Blumen und Phönixen – für große Tage wie Hochzeiten.',
    'Bản phục dựng hũ có nắp của gia đình Peranakan, men hồng và xanh vẽ hoa và phượng hoàng, dùng trong những ngày trọng đại như đám cưới.',
  ],
  drum: [
    '윗면에 별 무늬와 동심원이 새겨진 동남아 청동 북의 재현품이에요. 의식과 축제 때 울렸어요.',
    'A replica of a Southeast Asian bronze drum with a star and rings cast on its top, sounded at rituals and festivals.',
    '上面に星の文様と同心円が刻まれた東南アジアの青銅鼓の複製です。儀式や祭りで鳴らされました。',
    '顶面铸有太阳纹和同心圆的东南亚青铜鼓复制品，在祭祀和节庆时敲响。',
    '頂面鑄有太陽紋和同心圓的東南亞青銅鼓複製品，在祭祀和節慶時敲響。',
    'Réplica de un tambor de bronce del Sudeste Asiático con una estrella y anillos en la parte superior; sonaba en rituales y fiestas.',
    'Réplique d’un tambour de bronze d’Asie du Sud-Est, orné d’une étoile et de cercles sur le dessus, joué lors des rites et des fêtes.',
    'Nachbildung einer südostasiatischen Bronzetrommel mit Stern und Ringen auf der Oberseite, geschlagen bei Ritualen und Festen.',
    'Bản phục dựng trống đồng Đông Nam Á có hình ngôi sao và vòng tròn đồng tâm trên mặt, được đánh trong nghi lễ và lễ hội.',
  ],
  gold: [
    '포트 캐닝 언덕에서 발견된 14세기 금 장신구를 본떠 만든 팔찌와 귀걸이 재현품이에요.',
    'Replicas of an armlet and earrings modelled on 14th-century gold ornaments found on Fort Canning Hill.',
    'フォート・カニングの丘で見つかった14世紀の金の装身具をもとにした腕輪と耳飾りの複製です。',
    '仿照福康宁山出土的14世纪金饰制作的臂钏与耳环复制品。',
    '仿照福康寧山出土的14世紀金飾製作的臂釧與耳環複製品。',
    'Réplicas de un brazalete y pendientes inspirados en joyas de oro del siglo XIV halladas en la colina de Fort Canning.',
    'Répliques d’un brassard et de boucles d’oreilles inspirés de bijoux en or du XIVe siècle trouvés sur la colline de Fort Canning.',
    'Nachbildungen eines Armreifs und von Ohrringen nach Goldschmuck aus dem 14. Jahrhundert, der auf dem Fort Canning Hill gefunden wurde.',
    'Bản phục dựng vòng tay và hoa tai theo mẫu trang sức vàng thế kỷ 14 tìm thấy trên đồi Fort Canning.',
  ],
  keris: [
    '물결 모양 칼날이 특징인 말레이 세계의 전통 단검 재현품이에요. 무기이자 집안의 보물로 여겨졌어요.',
    'A replica of the traditional wavy-bladed dagger of the Malay world, both a weapon and a family heirloom.',
    '波打つ刃が特徴のマレー世界の伝統的な短剣の複製です。武器であり、家宝でもありました。',
    '马来世界传统波浪刃短剑的复制品，既是武器，也是传家宝。',
    '馬來世界傳統波浪刃短劍的複製品，既是武器，也是傳家寶。',
    'Réplica de la daga tradicional de hoja ondulada del mundo malayo: arma y a la vez reliquia familiar.',
    'Réplique du poignard traditionnel à lame ondulée du monde malais, à la fois arme et trésor de famille.',
    'Nachbildung des traditionellen Dolchs mit gewellter Klinge aus der malaiischen Welt – Waffe und Familienerbstück zugleich.',
    'Bản phục dựng dao găm truyền thống lưỡi lượn sóng của thế giới Mã Lai – vừa là vũ khí vừa là bảo vật gia truyền.',
  ],
  puppet: [
    '가죽을 섬세하게 뚫고 색을 입혀 만든 그림자 인형 재현품이에요. 등불 앞에서 옛이야기를 들려줬어요.',
    'A replica of a shadow puppet cut from finely pierced, painted leather, used to tell old tales in front of a lamp.',
    '細かく透かし彫りし彩色した革の影絵人形の複製です。灯りの前で昔話を語りました。',
    '用精细镂空并上色的皮革制成的皮影戏偶复制品，人们在灯前用它讲述古老的故事。',
    '用精細鏤空並上色的皮革製成的皮影戲偶複製品，人們在燈前用它講述古老的故事。',
    'Réplica de un títere de sombras de cuero calado y pintado, con el que se contaban viejas historias frente a una lámpara.',
    'Réplique d’une marionnette d’ombre en cuir finement ajouré et peint, qui servait à conter de vieilles histoires devant une lampe.',
    'Nachbildung einer Schattenfigur aus fein durchbrochenem, bemaltem Leder, mit der vor einer Lampe alte Geschichten erzählt wurden.',
    'Bản phục dựng con rối bóng làm từ da chạm thủng tinh xảo và tô màu, dùng để kể chuyện xưa trước ngọn đèn.',
  ],
  stone: [
    '강어귀에 있던 큰 비문 바위의 조각을 본뜬 복제품이에요. 바위는 1843년에 부서졌고, 글자는 아직 아무도 다 읽지 못했어요.',
    'A replica of a fragment of the great inscribed rock that once stood at the river mouth. The rock was blasted in 1843, and its script has never been fully deciphered.',
    'かつて河口にあった大きな岩の碑文の破片を模した複製です。岩は1843年に爆破され、文字はいまだ解読しきれていません。',
    '仿照曾立于河口的巨大铭文岩石残片制作的复制品。岩石于1843年被炸毁，上面的文字至今无人能完全解读。',
    '仿照曾立於河口的巨大銘文岩石殘片製作的複製品。岩石於1843年被炸毀，上面的文字至今無人能完全解讀。',
    'Réplica de un fragmento de la gran roca inscrita que se alzaba en la desembocadura del río. Fue volada en 1843 y su escritura nunca se ha descifrado por completo.',
    'Réplique d’un fragment du grand rocher gravé qui se dressait à l’embouchure du fleuve. Il fut dynamité en 1843 et son écriture n’a jamais été entièrement déchiffrée.',
    'Nachbildung eines Bruchstücks des großen beschrifteten Felsens an der Flussmündung. Er wurde 1843 gesprengt; seine Schrift ist bis heute nicht ganz entziffert.',
    'Bản sao một mảnh của tảng đá lớn có khắc chữ từng nằm ở cửa sông. Tảng đá bị phá năm 1843 và đến nay chưa ai giải mã hết dòng chữ.',
  ],
  batik: [
    '밀랍으로 무늬를 막고 물들이기를 되풀이해 만든 천의 재현품이에요. 쪽빛과 갈색의 옛 무늬를 살렸어요.',
    'A replica of cloth made by repeatedly blocking patterns with wax and dyeing, in traditional indigo and brown motifs.',
    'ろうで模様を防ぎながら染めを繰り返して作る布の複製です。藍と茶の伝統的な文様を再現しました。',
    '用蜡封住图案、反复染色制成的布料复制品，再现了靛蓝与褐色的传统纹样。',
    '用蠟封住圖案、反覆染色製成的布料複製品，再現了靛藍與褐色的傳統紋樣。',
    'Réplica de una tela hecha cubriendo motivos con cera y tiñendo una y otra vez, con dibujos tradicionales en añil y marrón.',
    'Réplique d’un tissu obtenu en protégeant les motifs à la cire et en teignant plusieurs fois, aux motifs traditionnels indigo et brun.',
    'Nachbildung eines Tuchs, bei dem Muster mit Wachs abgedeckt und immer wieder gefärbt werden – in traditionellem Indigo und Braun.',
    'Bản phục dựng tấm vải làm bằng cách phủ sáp giữ họa tiết rồi nhuộm nhiều lần, với hoa văn truyền thống màu chàm và nâu.',
  ],
};
{
  const SEP = (i) => (i === 2 ? ':' : i === 3 || i === 4 ? '：' : i === 6 ? ' : ' : ': ');
  for (const k of Object.keys(MUS_DESC)) {
    const art = !!MUS_BY[k], key = k === 'museum' ? 'museum' : (art ? 'art_' : 'mu_') + k, em = art ? '🖼️' : MUS_EMOJI[k];
    INFO[key] = MUS_NAMES[k].map((n, i) => `${em} ${n}${SEP(i)}${['tapir', 'kingfisher', 'durian', 'mangosteen'].includes(k) ? MUS_FARQ[i] + ' ' : ''}${MUS_DESC[k][i]}${art ? ` (${MUS_BY[k]})` : ''}`);
  }
  TXT2.museum = MUS_NAMES.museum;
}


INFO.hotel = INFO.seaside;
// 텔레포트 장소 (테마6이 켜져 있을 때 goSpot). look = 바라볼 점 [x, z]
export const SINGAPORE_SPOTS = [
  { id: 'entry', label: '⛴️ 물빛 선착장 · 입구', x: 0, z: 114, look: [0, 80] },
  { id: 'desk', label: '💁 안내데스크', x: -11.2, z: 80, look: [-17, 80] }, // 2026-12-15: 안내 받기 버튼이 바로 뜨는 자리
  { id: 'shop', label: '🧸 추억 공방', x: 11.2, z: 80, look: [17, 80] },
  { id: 'plaza', label: '⛲ 샵하우스 광장', x: 0, z: 98, look: [0, 74] },
  { id: 'castle', label: '🌺 마리나 베이 봉안당 앞', x: -50, z: 52, look: [-50, 10] },
  { id: 'ossuary', label: '🕯️ 마리나 베이 봉안당 (실내)', fort: 'in' },
  { id: 'lagoon', label: '🌊 라군 산책로 · 빛의 분수', x: 0, z: -3, look: [0, -36] },
  { id: 'pagoda', label: '🌳 슈퍼트리 숲', x: 36, z: 52, look: [54, 24] },
  { id: 'kinkaku', label: '🪷 연꽃 미술관', x: 24, z: 6, look: [36, -6] },
  { id: 'torii', label: '🎡 대관람차', x: 56.6, z: -40, look: [70, -40], pv: [68, -14] }, // (2026-12-15 점검 수정) 사원 향로 앞 → 관람차 승강장 서쪽 계단 앞 (타기 버튼이 바로 뜨는 자리)
  { id: 'onsen', label: '☁️ 구름 숲 폭포 돔', x: -60, z: -18, look: [-76, -30] },
  { id: 'daibutsu', label: '🎭 두리안 극장', x: -24, z: -70, look: [-42, -87] },
  { id: 'bridge', label: '🌉 이중나선 다리', x: 0, z: -84, look: [-50, 10] },
  { id: 'orchid', label: '🌸 난초 정원', x: 30, z: -70, look: [40, -86] },
  // 2026-12-13 싱가포르 실제 명소 축소판
  { id: 'merlion', label: '🦁 머라이언 공원', x: 66, z: -95, look: [72, -103] },
  { id: 'jewel', label: '💧 실내 폭포 숲 돔', x: 42, z: 58, look: [60, 70] },
  { id: 'sentosa', label: '🚡 센토사 섬 · 케이블카', x: 74, z: 46, look: [144, 86] },
  { id: 'quay', label: '🛶 클락 키 강변', x: -50, z: 91, look: [-50, 78] },
  { id: 'raffles', label: '🏨 하얀 콜로니얼 호텔', x: -54.5, z: 57, look: [-76, 53], pv: [-49, 58] }, // (2026-12-15) 호텔 앞마당 끝 (장소 이름이 호텔로 뜨게)
  { id: 'temple', label: '🛕 차이나타운 불교 사원', x: 61, z: -15, look: [80, -15] },
  { id: 'mosque', label: '🕌 캄퐁 글램 모스크 · 하지 레인', x: -45, z: -60, look: [-66, -56] },
  { id: 'museum', label: '🏛️ 별빛 유산 박물관', x: 45, z: -63, look: [64, -66] },
  { id: 'ship', label: '🛳️ 별빛 크루즈 (실내)', x: 0, z: 133.5, look: [-8, 141.5] },
];

export function createSingaporeGarden({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '7층', nickname = null, onFacility = () => {}, onSeat = () => false }) {
  const C = SINGAPORE, FT = C.fort;
  let built = false, active = false, scene, camera, visitor = null, sun = null, hemi = null, prevR = null, saved = null, playerTag = null;
  let disposed = false; const DOM_ADDED = [], RTS = []; // (2026-12-15 H4 메모리 정리) dispose() 가 지울 스타일 · 렌더 타깃
  let mapReady = false, holdRender = false, terrainErr = null;
  const player = { x: C.spawn.x, y: 0, z: C.spawn.z };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const R = 0.32;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; LM.itemError = (u) => { lmDone++; console.warn('[theme7] load fail', u); }; }
  const texUrl5 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/tex/${f}?v=2`;
  const texUrl3 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  const jpUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme6/${f}?v=2`;
  const pickables = [];
  let MH = null, MINI = null, SX = null, sxT0 = null, LMX = null; // 별빛 추모관 7곳 (memorial-halls.js) · 미니맵 · 체험 묶음 (singapore-exp.js) · 명소 체험 4곳 (singapore-landmark-exp.js)
  const rnd = (() => { let s = 20261211; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const LANG_REDRAW = [];

  // ---------- 땅 높이 (성곽 = 평지, 서 · 남 언덕, 동쪽 = 도시 평지, 북쪽 = 바다, 먼 산맥은 바다 쪽을 비움) ----------
  const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm2 = (x, z) => { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * vnoise(x, z); x = x * 2.03 + 17.1; z = z * 2.03 + 9.3; a *= 0.5; } return s; };
  const smooth = (arr, rad) => { const n = arr.length, out = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let k = -rad; k <= rad; k++) { const j = Math.max(0, Math.min(n - 1, i + k)); const wk = 1 - Math.abs(k) / (rad + 1); s += arr[j] * wk; w += wk; } out[i] = s / w; } return out; };
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const MT = { r0: 900, near: 600, r1: 3300 };
  const mR0 = (z) => MT.near + (MT.r0 - MT.near) * sstep(-40, -260, z);
  const RIVER = { z0: -246, z1: -126.2 };
  function mountH(x, z) {
    const r = Math.hypot(x, z), r0 = mR0(z); if (r < r0) return -0.5;
    const k = z < 0 ? Math.abs(x) / -z : 9, side = sstep(1.15, 1.9, k);
    if (side <= 0) return -8;
    const n = fbm2(x / 520 + 3.1, z / 520 - 1.7), n2 = fbm2(x / 150 + 5, z / 150 - 3);
    const rise = sstep(r0, r0 + 520, r), fall = 1 - 0.3 * sstep(2300, MT.r1, r);
    const ridge = 1 - Math.abs(n * 2 - 1), rg2 = 1 - Math.abs(fbm2(x / 210 - 7.3, z / 210 + 2.9) * 2 - 1);
    // 알프스처럼 뾰족한 능선: 큰 능선 위에 날카로운 작은 능선을 얹음
    return -8 + side * (7.5 + rise * fall * (40 + 300 * Math.pow(ridge, 2.6) + 150 * Math.pow(rg2, 3) * (0.35 + ridge) + 60 * n2));
  }
  // 성곽 바로 바깥 언덕 띠 (서 · 남). 동쪽은 도시라 평지, 북쪽 바다 쪽으로 낮아짐
  const HILL = { x: 118, z1: 122, d0: 46, d1: 300 };
  const hillD = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - HILL.x), Math.max(0, z - HILL.z1));
  function hillH(x, z) {
    if (z < -150) return 0;
    const d = hillD(x, z); if (d <= HILL.d0 || d >= HILL.d1) return 0;
    const east = 1.15; // 동쪽(옛 도시 자리)도 설산 언덕
    const t = (d - HILL.d0) / (HILL.d1 - HILL.d0), n = fbm2(x / 90 + 2.3, z / 90 - 4.1), n2 = fbm2(x / 28 - 1, z / 28 + 7);
    const rg = 1 - Math.abs(fbm2(x / 62 + 9.1, z / 62 - 2.3) * 2 - 1), n3 = fbm2(x / 19 + 4.4, z / 19 + 1.9);
    return east * Math.pow(Math.sin(Math.PI * t), 1.5) * (30 + 70 * n + 14 * n2 + 22 * rg * rg * rg + 6 * (n3 - 0.5)) * sstep(-140, -96, z);
  }
  function groundAt(x, z) { if (Math.hypot(x, z) >= mR0(z)) return mountH(x, z); if (z < RIVER.z1) return -2.2; return hillH(x, z); }
  function makePath(raw, step, passes = 4) {
    let p = []; for (let i = 0; i < raw.length; i += 2) p.push([raw[i], raw[i + 1]]);
    for (let k = 0; k < passes; k++) { const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) q.push([(p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4]); q.push(p[p.length - 1]); p = q; }
    const xs = [p[0][0]], zs = [p[0][1]]; let carry = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], az = p[i - 1][1], bx = p[i][0], bz = p[i][1], L = Math.hypot(bx - ax, bz - az);
      let t = step - carry; while (t <= L) { xs.push(ax + (bx - ax) * t / L); zs.push(az + (bz - az) * t / L); t += step; }
      carry = L - (t - step);
    }
    const n = xs.length, X = new Float32Array(xs), Z = new Float32Array(zs), TX = new Float32Array(n), TZ = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2); const dx = X[b] - X[a], dz = Z[b] - Z[a], L = Math.hypot(dx, dz) || 1; TX[i] = dx / L; TZ[i] = dz / L; }
    const grid = new Map(), CELL = 8, key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
    for (let i = 0; i < n; i++) { const k = key(X[i], Z[i]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
    const P = { n, step, X, Z, TX, TZ, len: (n - 1) * step, W: new Float32Array(n), G: new Float32Array(n) };
    P.nearest = (x, z) => {
      let best = -1, bd = 1e9; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = grid.get((cx + a) * 100003 + cz + b); if (L) for (const i of L) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } } }
      if (best < 0) return null;
      const dx = x - X[best], dz = z - Z[best];
      const along = Math.max(-step * 0.5, Math.min(step * 0.5, dx * TX[best] + dz * TZ[best]));
      return { i: best, s: best * step + along, u: dx * -TZ[best] + dz * TX[best] };
    };
    P.at = (arr, s) => { const f = Math.max(0, Math.min(n - 1.0001, s / step)), i = Math.floor(f), t = f - i; return arr[i] * (1 - t) + arr[i + 1] * t; };
    P.idx = (x, z) => { let best = 0, bd = 1e18; for (let i = 0; i < n; i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } } return best; };
    P.idxX = (x) => { for (let i = 0; i < n; i++) if (X[i] >= x) return i; return n - 1; };
    return P;
  }
  const LAY = { towers: [], PY: 0, FY: C.hall.y, FX: C.hall.x, FZ: C.hall.z, fYaw: 0, fc: 1, fs: 0, treeCount: 0 };
  const fLocal = (x, z) => { const dx = x - LAY.FX, dz = z - LAY.FZ; return [dx * LAY.fc - dz * LAY.fs, dx * LAY.fs + dz * LAY.fc]; };
  const fWorld = (lx, lz) => [LAY.FX + lx * LAY.fc + lz * LAY.fs, LAY.FZ - lx * LAY.fs + lz * LAY.fc];
  const SQ = C.square;
  const inSquare = (x, z, pad = 0) => x > SQ.x0 - pad && x < SQ.x1 + pad && z > SQ.z0 - pad && z < SQ.z1 + pad;
  const inPlaza = inSquare;
  // ---------- 충돌 · 바닥 목록 ----------
  // OBS: [x0, x1, z0, z1, top, bottom] 축 정렬 상자 (걸어서 못 지나감, 카메라는 bottom~top 높이에서 막힘)
  // CIRC: [x, z, r, top, bottom] 원기둥
  // FLOORS: { k: 'rect' | 'circle' | 'rampZ' | 'rampX' | 'archX' | 'archZ', ... , y } 올라설 수 있는 바닥 (가장 높은 것)
  // WATER: 물 (다리 PASS 위에서만 지나감), PASS: 다리 바닥 (물 막힘을 없앰)
  const OBS = [], CIRC = [], FLOORS = [], WATER = [], PASS = [];
  const BEDS = []; // (2026-12-15 점검 수정) 둥근 띠 화단(난초 정원 · 정자 둘레) 충돌: { X, Z, EZ, r0, r1, y, inc[], bb }
  const obs = (x0, x1, z0, z1, top = 30, bottom = -50) => OBS.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1), top, bottom]);
  const circ = (x, z, r, top = 30, bottom = -50) => CIRC.push([x, z, r, top, bottom]);
  function inPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; }
  function addWater(w) { if (w.pts) { const xs = w.pts.map((p) => p[0]), zs = w.pts.map((p) => p[1]); w.bb = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; } else w.bb = [w.x0, w.x1, w.z0, w.z1]; WATER.push(w); return w; }
  function inWater(x, z, pad = 0) {
    for (const w of WATER) {
      if (x < w.bb[0] - pad || x > w.bb[1] + pad || z < w.bb[2] - pad || z > w.bb[3] + pad) continue;
      if (w.isl && w.isl.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir - pad)) continue;
      if (!w.pts || inPoly(x, z, w.pts)) return w;
    }
    return null;
  }
  // 물가 다각형: 타원 + 흔들림
  function shorePoly(cx, cz, rx, rz, n = 72, wob = 0.12, seed = 1) { const P = []; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, f = 1 + wob * (Math.sin(a * 3 + seed) * 0.6 + Math.sin(a * 7 + seed * 2.3) * 0.4); P.push([cx + Math.cos(a) * rx * f, cz + Math.sin(a) * rz * f]); } return P; }
  // ---------- 도형 만들기 도우미 ----------
  // 면마다 법선을 직접 넣는 단순한 빌더. uv는 세계 좌표(m)를 uvS로 나눈 값 (벽은 가로 = 벽 방향, 세로 = 높이)
  const GBS = [];
  class GB {
    constructor(uvS = 2.4) { this.p = []; this.n = []; this.u = []; this.s = uvS; GBS.push(this); }
    tri3(a, b, c, nh, ua, ub, uc) {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      const L = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / L, n[1] / L, n[2] / L];
      if (nh && n[0] * nh[0] + n[1] * nh[1] + n[2] * nh[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n = [-n[0], -n[1], -n[2]]; }
      const uv = (p) => this.uvOf(p, n);
      for (const [p, t] of [[a, ua], [b, ub], [c, uc]]) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); const q = t || uv(p); this.u.push(q[0], q[1]); }
    }
    uvOf(p, n) { const s = this.s; if (Math.abs(n[1]) > 0.7) return [p[0] / s, p[2] / s]; const tx = -n[2], tz = n[0], L = Math.hypot(tx, tz) || 1; return [(p[0] * tx + p[2] * tz) / L / s, p[1] / s]; }
    quad(a, b, c, d, nh, uvs) { this.tri3(a, b, c, nh, uvs?.[0], uvs?.[1], uvs?.[2]); this.tri3(a, c, d, nh, uvs?.[0], uvs?.[2], uvs?.[3]); }
    // 방향 있는 상자: c = 가운데 아래쪽(y = 바닥), t = 앞 방향(수평 단위), w = t 방향 길이, d = 옆 방향 길이, h = 높이
    box(c, t, w, d, h, y0 = c[1]) {
      const nx = -t[1], nz = t[0], hw = w / 2, hd = d / 2, y1 = y0 + h;
      const P = (a, b, y) => [c[0] + t[0] * a + nx * b, y, c[2] + t[1] * a + nz * b];
      const A = P(-hw, -hd, y0), B = P(hw, -hd, y0), Cc = P(hw, hd, y0), D = P(-hw, hd, y0), A1 = P(-hw, -hd, y1), B1 = P(hw, -hd, y1), C1 = P(hw, hd, y1), D1 = P(-hw, hd, y1);
      this.quad(A1, B1, C1, D1, [0, 1, 0]); this.quad(A, B, Cc, D, [0, -1, 0]);
      this.quad(A, B, B1, A1, [-nx, 0, -nz]); this.quad(D, Cc, C1, D1, [nx, 0, nz]);
      this.quad(A, D, D1, A1, [-t[0], 0, -t[1]]); this.quad(B, Cc, C1, B1, [t[0], 0, t[1]]);
    }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.computeBoundingSphere(); return g; }
    get empty() { return !this.p.length; }
    // 둥근 기둥(부드러운 법선): 가운데 (x, z), 아래 반지름 r0 → 위 r1, 높이 h, 바닥 y0, 윗뚜껑 cap
    cyl(x, z, r0, r1, h, y0, seg = 10, cap = true) {
      const k = (r0 - r1) / h, nl = Math.hypot(1, k), y1 = y0 + h, P = this.p, N = this.n, U = this.u;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * 6.2832, a1 = ((i + 1) / seg) * 6.2832, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const b0 = [x + c0 * r0, y0, z + s0 * r0, c0, s0, i / seg, y0], b1 = [x + c1 * r0, y0, z + s1 * r0, c1, s1, (i + 1) / seg, y0], t0 = [x + c0 * r1, y1, z + s0 * r1, c0, s0, i / seg, y1], t1 = [x + c1 * r1, y1, z + s1 * r1, c1, s1, (i + 1) / seg, y1];
        for (const v of [b0, t0, b1, b1, t0, t1]) { P.push(v[0], v[1], v[2]); N.push(v[3] / nl, k / nl, v[4] / nl); U.push(v[5], v[6]); }
        if (cap && r1 > 0) for (const v of [[x, y1, z], [t1[0], y1, t1[2]], [t0[0], y1, t0[2]]]) { P.push(v[0], v[1], v[2]); N.push(0, 1, 0); U.push(v[0], v[2]); }
      }
    }
  }
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g0 = c.getContext('2d');
    draw(g0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    t.userData.redraw = () => { g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.clearRect(0, 0, w, h); draw(g0, w, h); t.needsUpdate = true; };
    return t;
  };
  const loadTex = (url, rep = 1, srgb = true) => { const t = new T.TextureLoader(LM).load(url); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const pbr = (name, rep = 1, opt = {}) => new T.MeshStandardMaterial({ map: loadTex(texUrl5(name + '-color.jpg'), rep), normalMap: loadTex(texUrl5(name + '-normal.jpg'), rep, false), roughnessMap: loadTex(texUrl5(name + '-rough.jpg'), rep, false), roughness: 1, metalness: 0, ...opt });

  const M = {};
  function materials() {
    M.stone = pbr('gw-wall', 1, { color: 0xfff8f0, normalScale: new T.Vector2(0.9, 0.9) });
    M.stoneDark = pbr('gw-wall', 1, { color: 0xb3aaa0 });
    M.floor = pbr('gw-floor', 1, { color: 0xfff6ec });
    M.roof = pbr('gw-roof', 1, { color: 0x6f7378, side: T.DoubleSide });
    M.red = new T.MeshStandardMaterial({ color: 0x9e2a1e, roughness: 0.55, metalness: 0.05 });
    M.redDark = new T.MeshStandardMaterial({ color: 0x5a1a14, roughness: 0.7 });
    M.gold = new T.MeshStandardMaterial({ color: 0xd9a84a, roughness: 0.32, metalness: 0.85, emissive: 0x3a2404, emissiveIntensity: 0.4 });
    M.wood = new T.MeshStandardMaterial({ color: 0x4a2c1c, roughness: 0.65 });
    M.green = new T.MeshStandardMaterial({ color: 0x1f5a4c, roughness: 0.6 });
    M.bronze = new T.MeshStandardMaterial({ color: 0x6e5a36, roughness: 0.42, metalness: 0.8 });
    // 광장 바닥: 성벽 위 박석과 같은 판석 (조금 밝게)
    M.plazaFloor = pbr('gw-floor', 1, { color: 0xfff2e4 });
    M.lantern = new T.MeshStandardMaterial({ color: 0xd8321e, emissive: 0xff4a1c, emissiveIntensity: 1.25, roughness: 0.6 });
    M.cloth = new T.MeshStandardMaterial({ color: 0xc8281c, roughness: 0.8, side: T.DoubleSide });
    M.clothY = new T.MeshStandardMaterial({ color: 0xe0a62a, roughness: 0.8, side: T.DoubleSide });
    M.glass = new T.MeshStandardMaterial({ color: 0xdfeefa, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false });
    M.hit = new T.MeshBasicMaterial({ visible: false });
  }
  // ---------- v2 재질: 유약 기와(노랑 · 파랑 · 초록) · 붉은 회벽 · 대리석 · 화강암 판석 · 단청 · 흙 · 물 ----------
  function tileTex(c0, c1, c2) {
    // 기와 골 8줄 × 기와 단 6줄 (반짝이는 유약 느낌: 골마다 밝은 띠)
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = c1; g.fillRect(0, 0, w, h);
      const n = 5, cw = w / n;
      for (let i = 0; i < n; i++) { const gr = g.createLinearGradient(i * cw, 0, (i + 1) * cw, 0); gr.addColorStop(0, c2); gr.addColorStop(0.3, c0); gr.addColorStop(0.55, c0); gr.addColorStop(0.62, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(i * cw + 1, 0, cw - 2, h); }
      for (let k = 0; k < 4; k++) { const y = (k + 1) * h / 4; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y - 4, w, 4); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, y, w, 2); }
    });
  }
  function noiseTex(base, spots, n = 900, size = 256, rx = 1, ry = 1) {
    return canvasTex(size, size, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < n; k++) { g.fillStyle = spots[k % spots.length]; const s = 1 + Math.random() * 3; g.fillRect(Math.random() * w, Math.random() * h, s, s); } }, rx, ry);
  }
  function graniteTex() {
    // 밝은 회색 화강암 판석 4×4 (줄눈 · 판마다 조금씩 다른 색)
    return canvasTex(512, 512, (g, w, h) => {
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 196 + Math.floor(Math.random() * 22); g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(i * s, j * s, s, s); for (let k = 0; k < 260; k++) { const c = Math.random() < 0.5 ? 'rgba(90,86,80,.25)' : 'rgba(255,255,255,.25)'; g.fillStyle = c; g.fillRect(i * s + Math.random() * s, j * s + Math.random() * s, 2, 2); } }
      g.strokeStyle = 'rgba(70,64,58,.55)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
    });
  }
  function dancheongTex() {
    // 처마 밑 채색 띠 (청록 · 파랑 · 금 · 붉은 무늬, 글자 없음)
    return canvasTex(512, 64, (g, w, h) => {
      g.fillStyle = '#1d5f66'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2b4f9a'; g.fillRect(0, h * 0.2, w, h * 0.6);
      g.fillStyle = '#d9a84a'; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4);
      for (let x = 0; x < w; x += 64) { g.fillStyle = '#e8c27a'; g.beginPath(); g.ellipse(x + 32, h / 2, 22, 13, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#b8321e'; g.beginPath(); g.arc(x + 32, h / 2, 7, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#7fd0b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, h * 0.2); g.lineTo(x + 10, h / 2); g.lineTo(x, h * 0.8); g.stroke(); }
    }, 1, 1);
  }
  function latticeTex2() {
    // 붉은 창살문 (안쪽 등불빛)
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#ffd08a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8a2216'; g.lineWidth = 7;
      for (let k = -8; k <= 16; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + h, h); g.stroke(); g.beginPath(); g.moveTo(k * 32, h); g.lineTo(k * 32 + h, 0); g.stroke(); }
      g.lineWidth = 20; g.strokeRect(0, 0, w, h); g.fillStyle = '#8a2216'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#d9a84a'; g.fillRect(w * 0.1, h * 0.7, w * 0.8, 4);
    });
  }
  function earthTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#8a6a4c'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${90 + Math.random() * 40},${64 + Math.random() * 30},${40 + Math.random() * 20},.35)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 14, 2 + Math.random() * 6, Math.random() * 3, 0, Math.PI * 2); g.fill(); }
      for (let k = 0; k < 500; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(60,40,26,.35)' : 'rgba(200,170,130,.25)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
  }
  function materials2() {
    const tY = tileTex('#f2c14a', '#a8741c', '#7a4f10'), tB = tileTex('#4f86d8', '#1f3f86', '#142a5a'), tG = tileTex('#4fae7a', '#1f6a46', '#123f2a');
    M.roofY = new T.MeshStandardMaterial({ map: tY, roughness: 0.32, metalness: 0.15, side: T.DoubleSide, emissive: 0x2a1a00, emissiveIntensity: 0.25 });
    M.roofB = new T.MeshStandardMaterial({ map: tB, roughness: 0.3, metalness: 0.15, side: T.DoubleSide, emissive: 0x06102a, emissiveIntensity: 0.3 });
    M.roofG = new T.MeshStandardMaterial({ map: tG, roughness: 0.32, metalness: 0.15, side: T.DoubleSide });
    M.tileY = new T.MeshStandardMaterial({ map: tY, roughness: 0.35, metalness: 0.1 });
    M.tileB = new T.MeshStandardMaterial({ map: tB, roughness: 0.35, metalness: 0.1 });
    M.plaster = new T.MeshStandardMaterial({ map: noiseTex('#8c271c', ['#7a1f16', '#9e3326', '#6a1a12'], 1400, 256, 1, 1), roughness: 0.9 });
    M.marble = new T.MeshStandardMaterial({ map: noiseTex('#d6cfc3', ['#c6beb1', '#e2dcd2', '#bdb5a8'], 900, 256, 1, 1), roughness: 0.5 });
    M.granite = new T.MeshStandardMaterial({ map: graniteTex(), roughness: 0.75 });
    M.dancheong = new T.MeshStandardMaterial({ map: dancheongTex(), roughness: 0.6, emissive: 0x0a1416, emissiveIntensity: 0.4 });
    M.lattice2 = new T.MeshStandardMaterial({ map: latticeTex2(), emissive: 0xffffff, roughness: 0.7 }); M.lattice2.emissiveMap = M.lattice2.map; M.lattice2.emissiveIntensity = 0.55;
    M.earth = new T.MeshStandardMaterial({ map: earthTex(), roughness: 1 });
    M.terra = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true });
    M.water = new T.MeshStandardMaterial({ color: 0x03090c, roughness: 0.04, metalness: 0, envMapIntensity: 1.7 });
    {
      const wn = loadTex(texUrl3('waternormals.jpg'), 1, false);
      M.water.customProgramCacheKey = () => 't5-water';
      M.water.onBeforeCompile = (s) => {
        s.uniforms.tWN = { value: wn }; s.uniforms.wT = WT;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tWN;uniform float wT;varying vec3 vWP;')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            {
              float wd=length(vWP-cameraPosition);
              vec2 uA=vWP.xz/9.+vec2(wT*.018,wT*.011),uB=vWP.xz/3.7+vec2(-wT*.014,wT*.021),uC=vWP.xz/1.3+vec2(wT*.03,-wT*.02);
              vec3 nA=texture2D(tWN,uA).rgb*2.-1.,nB=texture2D(tWN,uB).rgb*2.-1.,nC=texture2D(tWN,uC).rgb*2.-1.;
              float k=mix(.2,.05,smoothstep(15.,220.,wd));
              vec2 dn=(nA.xy+nB.xy*.8+nC.xy*.35)*k;
              vec3 nw=normalize(vec3(dn.x,1.,dn.y));
              normal=normalize((viewMatrix*vec4(nw,0.)).xyz);
            }`);
      };
    }
    M.basin = new T.MeshStandardMaterial({ color: 0x1c2a2c, roughness: 1 });
    M.city = cityMat();
    M.cityGround = new T.MeshStandardMaterial({ color: 0x4c4744, roughness: 1 });
    M.pearl = new T.MeshStandardMaterial({ color: 0xc8508a, metalness: 0.55, roughness: 0.22, emissive: 0x8a1c4a, emissiveIntensity: 0.75 });
    M.concrete = new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.6, metalness: 0.1 });
    M.iron = new T.MeshStandardMaterial({ color: 0x22262a, roughness: 0.5, metalness: 0.6 });
    M.rock = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
  }
  // 도시 건물: 창문 불빛을 셰이더로 (건물마다 다른 켜짐 무늬), 인스턴스 색 = 외벽 색
  function cityMat() {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.25 });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP;varying vec3 vCN;varying float vSeed;')
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          { vec4 wq = vec4(transformed, 1.0); vec3 n0 = objectNormal;
          #ifdef USE_INSTANCING
            wq = instanceMatrix * wq; n0 = mat3(instanceMatrix) * n0; vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          #else
            vSeed = 0.37;
          #endif
          vCP = (modelMatrix * wq).xyz; vCN = normalize(mat3(modelMatrix) * n0); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP;varying vec3 vCN;varying float vSeed;\nfloat cwH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 n = normalize(vCN); float side = 1.0 - step(0.5, abs(n.y));
            vec2 tg = normalize(vec2(-n.z, n.x) + 1e-5); float u = dot(vCP.xz, tg), v = vCP.y;
            float fl = floor(v / 3.4), cl = floor(u / 2.3);
            vec2 f = vec2(fract(u / 2.3), fract(v / 3.4));
            float win = step(0.16, f.x) * step(f.x, 0.84) * step(0.22, f.y) * step(f.y, 0.8) * side * step(4.0, v);
            float r = cwH(vec2(fl * 1.7 + vSeed * 91.0, cl * 3.1 + vSeed * 37.0));
            float lit = step(0.5 + 0.25 * vSeed, r) * win;
            vec3 wc = mix(vec3(1.0, 0.74, 0.45), vec3(0.78, 0.88, 1.0), step(0.78, cwH(vec2(cl + vSeed * 13.0, fl))));
            totalEmissiveRadiance += wc * lit * (0.75 + 0.55 * cwH(vec2(fl, cl + 7.0)));
            diffuseColor.rgb *= mix(1.0, 0.4, win * (1.0 - lit)); }`);
    };
    return m;
  }
  // ---------- 하늘 · 빛 ----------
  // 하늘 (2026-12-12 태현님 요청: 밤 → 눈이 많이 내리는 흐린 아침, 조금 어두운 감성): 잿빛 구름 하늘 · 구름 뒤 흐린 해 · 별 · 달 없음
  const MOON_DIR = new T.Vector3(0.42, 0.66, 0.62).normalize();
  const SUN_DIR = MOON_DIR;
  const FOG = 0x1c1828; // 열대 밤 (지평선 도시 빛과 비슷한 색)
  const SKY_LAT = 1.35 * Math.PI / 180, STAR_PH0 = 2.2; // 2026-12-14: 싱가포르 위도(북위 1.35°) 하늘
  let moonMesh = null;
  function skyTex(file) { const tx = new T.TextureLoader(LM).load(`${assetBase}theme5/${file}?v=1`); tx.colorSpace = T.SRGBColorSpace; return tx; }
  // 2026-12-14 태현님 요청: 실사 밤하늘 (NASA Deep Star Maps 2020 별 지도 · 은하수) + NASA LROC 달 + 별똥별
  // 별 지도 샘플링은 바깥 하늘과 봉안당 둥근 천창이 같이 씀
  const STARMAP_GLSL = `uniform sampler2D stars,pole;uniform float cA,sA,ph,gain,capR;
    vec3 starmap(vec3 d){vec3 c=vec3(d.x,d.y*cA-d.z*sA,d.y*sA+d.z*cA);float cp=cos(ph),sp=sin(ph);c=vec3(c.x*cp-c.z*sp,c.y,c.x*sp+c.z*cp);
      vec2 uv=vec2(atan(c.z,c.x)*.1591549+.5,asin(clamp(c.y,-1.,1.))*.3183099+.5);vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
      vec3 st=max(textureGrad(stars,uv,gx,gy).rgb-vec3(.006),0.)*gain;
      float pw=smoothstep(cos(capR*.94),cos(capR*.8),abs(c.y));
      if(pw>0.&&c.y>0.){float cl0=acos(clamp(c.y,-1.,1.));float az=atan(c.z,c.x);vec2 pu=.5+cl0/capR*.5*vec2(cos(az),sin(az));st=mix(st,max(texture2D(pole,pu).rgb-vec3(.006),0.)*gain,pw);}
      return st;}`;
  let SKY_U = null;
  function skyUniforms() {
    if (SKY_U) return SKY_U;
    const lowRes = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || Math.min(screen.width || 9999, screen.height || 9999) < 700;
    const st = skyTex(lowRes ? 'night-sky-2k.jpg' : 'night-sky-4k.jpg'); st.generateMipmaps = true; st.minFilter = T.LinearMipmapLinearFilter; st.magFilter = T.LinearFilter; st.wrapS = T.RepeatWrapping; st.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
    const pc = skyTex('night-sky-pole.jpg'); pc.anisotropy = st.anisotropy;
    SKY_U = { moonDir: { value: MOON_DIR }, time: { value: 0 }, stars: { value: st }, pole: { value: pc }, capR: { value: 32 * Math.PI / 180 }, cA: { value: Math.sin(SKY_LAT) }, sA: { value: Math.cos(SKY_LAT) }, ph: { value: STAR_PH0 }, gain: { value: lowRes ? 2.3 : 2.0 }, boost: { value: 1 } };
    return SKY_U;
  }
  function sky() {
    const U = skyUniforms();
    const geo = new T.SphereGeometry(3400, 48, 24);
    const mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
      vertexShader: 'varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform vec3 moonDir;uniform float time,boost;varying vec3 vDir;${STARMAP_GLSL}
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
        void main(){vec3 d=normalize(vDir);float h=d.y;
          // 열대 도시 밤: 천정은 깊은 남색, 지평선은 도시 불빛이 번진 주황 · 자주
          vec3 zen=vec3(.006,.01,.03),mid=vec3(.018,.028,.07),hor=vec3(.2,.12,.1);
          vec3 col=mix(hor,mid,smoothstep(0.,.22,h));col=mix(col,zen,smoothstep(.18,.8,h));
          col+=vec3(.12,.05,.03)*exp(-max(h,0.)*14.);
          float md=max(dot(d,moonDir),0.);
          // 대기 산란: 달 둘레 은빛 무리
          col+=vec3(.55,.62,.8)*(pow(md,300.)*.16+pow(md,30.)*.07+pow(md,4.)*.025);
          // 별 (달 근처 · 지평선 근처는 빛 때문에 덜 보임)
          vec3 st=starmap(d);float vis=smoothstep(.02,.32,h)*(1.-.75*pow(md,10.));
          // 실사 구름: 2층 · 달빛 테두리 · 천천히 흘러감
          vec2 q=d.xz/(max(h,0.)+.1)*1.2;
          float n1=fbm(q*.8+vec2(time*.004,time*.0015));float n2=fbm(q*2.6+vec2(time*.009,-time*.003)+n1*1.4);
          float dens=smoothstep(.5,.92,n1*.75+n2*.42)*smoothstep(.03,.14,h)*(1.-smoothstep(.55,.9,h)*.6);
          float thin=smoothstep(.62,.95,n1*.85+n2*.25)*smoothstep(.06,.4,h)*.5;
          float cl=clamp(dens+thin*(1.-dens),0.,1.);
          float edge=dens*(1.-smoothstep(.3,.95,n2))*pow(md,6.);
          vec3 cc=mix(vec3(.035,.04,.06),vec3(.13,.1,.11),exp(-max(h,0.)*6.))+vec3(.42,.46,.56)*pow(md,5.)*.9+vec3(.6,.66,.8)*edge*.9;
          col+=st*vis*(1.-cl*.92);
          col=mix(col,cc,cl*.8);
          if(h<0.)col=mix(hor*.85,vec3(.03,.02,.03),clamp(-h*5.,0.,1.));
          gl_FragColor=vec4(col*boost,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 't5-sky'; scene.add(m);
    // 실사 달: NASA LROC 컬러 지도 + 해 방향 빛(살짝 이지러진 차오르는 달) + 가장자리 어두움 + 지구빛 + 은빛 무리
    { const mt = skyTex('moon-lroc-1k.jpg'); mt.anisotropy = 4;
      const phase = 0.5, up = new T.Vector3(0, 1, 0), perp = new T.Vector3().crossVectors(MOON_DIR, up).normalize();
      const sunW = MOON_DIR.clone().multiplyScalar(-Math.cos(phase)).addScaledVector(perp, Math.sin(phase)).normalize();
      const mm = new T.Mesh(new T.SphereGeometry(78, 64, 32), new T.ShaderMaterial({ fog: false, depthWrite: false,
        uniforms: { map: { value: mt }, sunW: { value: sunW } },
        vertexShader: 'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 wp=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}',
        fragmentShader: `uniform sampler2D map;uniform vec3 sunW;varying vec2 vUv;varying vec3 vN,vV;
          void main(){vec3 a=texture2D(map,vUv).rgb;a=pow(a,vec3(1.15))*1.25;
            float l=dot(normalize(vN),sunW);float lit=smoothstep(-.05,.18,l)*(.55+.45*clamp(l,0.,1.));
            float mu=clamp(dot(normalize(vN),vV),0.,1.);float limb=.62+.38*pow(mu,.45);
            vec3 c=a*vec3(1.,.97,.9)*lit*limb*1.45+a*vec3(.05,.06,.09)*(1.-lit);
            gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` }));
      mm.name = 't5-moon'; mm.renderOrder = -9; mm.frustumCulled = false; scene.add(mm); moonMesh = mm;
      const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x7f90c0, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.55 })); halo.scale.set(560, 560, 1); halo.renderOrder = -8; mm.add(halo);
      const halo2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xbfcbe8, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.35 })); halo2.scale.set(220, 220, 1); halo2.renderOrder = -8; mm.add(halo2); }
    meteorsInit();
    return m;
  }
  // 별똥별: 몇 초마다 하늘 높은 곳에서 빛 꼬리를 끌며 떨어짐 (가끔 밝은 화구)
  const METEORS = []; let meteorNext = 2.5, meteorLast = 0, mHeadTex = null;
  const meteorHeadTex = () => (mHeadTex ||= canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(235,242,255,.85)'); gr.addColorStop(0.45, 'rgba(170,190,255,.25)'); gr.addColorStop(1, 'rgba(150,170,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  function meteorsInit() {
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'attribute float aT;varying float vT;varying float vS;attribute float aS;void main(){vT=aT;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float op;uniform vec3 col;varying float vT;varying float vS;void main(){float k=1.-abs(vS);float a=pow(vT,1.8)*(k*k*.6+smoothstep(.55,1.,k)*1.4)*op;gl_FragColor=vec4(col*a*2.6+vec3(1.)*pow(vT,10.)*a*1.5,a);}',
      uniforms: { op: { value: 0 }, col: { value: new T.Color(0.85, 0.9, 1) } } });
    for (let k = 0; k < 3; k++) {
      const g = new T.BufferGeometry(); const N = 12; // 꼬리를 따라 6마디 × 2
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
      const at = new Float32Array(N), as = new Float32Array(N); for (let i = 0; i < 6; i++) { at[i * 2] = at[i * 2 + 1] = i / 5; as[i * 2] = -1; as[i * 2 + 1] = 1; }
      g.setAttribute('aT', new T.BufferAttribute(at, 1)); g.setAttribute('aS', new T.BufferAttribute(as, 1));
      const idx = []; for (let i = 0; i < 5; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
      const m = new T.Mesh(g, mat.clone()); m.frustumCulled = false; m.renderOrder = -7; m.visible = false; m.name = 't7-meteor'; scene.add(m);
      const hd = new T.Sprite(new T.SpriteMaterial({ map: meteorHeadTex(), color: 0xdfe8ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); hd.renderOrder = -7; hd.visible = false; hd.frustumCulled = false; scene.add(hd);
      METEORS.push({ m, hd, t0: -1, dur: 1, a: new T.Vector3(), b: new T.Vector3(), len: 0.1, w: 1 });
    }
  }
  const mtA = new T.Vector3(), mtB = new T.Vector3(), mtS = new T.Vector3(), mtV = new T.Vector3();
  function meteorsTick(t) {
    if (!METEORS.length || !camera) return;
    const dt = Math.min(0.1, Math.max(0, t - meteorLast)); meteorLast = t; meteorNext -= dt;
    if (meteorNext <= 0) {
      const M0 = METEORS.find((q) => q.t0 < 0);
      if (M0) { // 하늘 높이 30~70°, 아무 방향에서 · 아래쪽으로 비스듬히
        const az = Math.random() * Math.PI * 2, el = (30 + Math.random() * 40) * Math.PI / 180, ce = Math.cos(el);
        M0.a.set(Math.cos(az) * ce, Math.sin(el), Math.sin(az) * ce);
        const da = (Math.random() - 0.5) * 1.6, drop = 0.6 + Math.random() * 0.7; mtV.set(Math.cos(az + Math.PI / 2 + da), -drop, Math.sin(az + Math.PI / 2 + da)).normalize();
        const big = Math.random() < 0.15, L = (big ? 0.42 : 0.24) + Math.random() * 0.16;
        M0.b.copy(M0.a).addScaledVector(mtV, L).normalize(); M0.dur = (big ? 1.5 : 0.7) + Math.random() * 0.6; M0.len = big ? 0.6 : 0.5; M0.w = big ? 30 : 16; M0.t0 = t;
        M0.m.material.uniforms.col.value.setRGB(big ? 1 : 0.85, big ? 0.88 : 0.92, big ? 0.7 : 1);
      }
      meteorNext = 4 + Math.random() * 9;
    }
    const R = 2600;
    for (const q of METEORS) {
      if (q.t0 < 0) continue;
      const u = (t - q.t0) / q.dur; if (u >= 1) { q.t0 = -1; q.m.visible = false; q.hd.visible = false; continue; }
      const head = Math.min(1, u * 1.15), tail = Math.max(0, head - q.len);
      const pa = q.m.geometry.attributes.position;
      for (let i = 0; i < 6; i++) { const f = tail + (head - tail) * (i / 5); mtA.lerpVectors(q.a, q.b, f).normalize();
        mtB.lerpVectors(q.a, q.b, Math.min(1, f + 0.01)).normalize().sub(mtA); mtS.crossVectors(mtB, mtA).normalize().multiplyScalar(q.w * (0.35 + 0.65 * (i / 5)));
        mtA.multiplyScalar(R).add(camera.position); pa.setXYZ(i * 2, mtA.x - mtS.x, mtA.y - mtS.y, mtA.z - mtS.z); pa.setXYZ(i * 2 + 1, mtA.x + mtS.x, mtA.y + mtS.y, mtA.z + mtS.z); }
      pa.needsUpdate = true; q.m.visible = true;
      const op = Math.min(1, u * 6) * (1 - Math.pow(u, 3)); q.m.material.uniforms.op.value = op;
      q.hd.position.set(pa.getX(10) + pa.getX(11), pa.getY(10) + pa.getY(11), pa.getZ(10) + pa.getZ(11)).multiplyScalar(0.5); q.hd.scale.setScalar(q.w * 4.5); q.hd.material.opacity = op * 0.9; q.hd.material.color.copy(q.m.material.uniforms.col.value); q.hd.visible = true;
    }
  }
  function skyFollow(t) {
    if (skyMesh) { skyMesh.material.uniforms.time.value = t; skyMesh.material.uniforms.ph.value = STAR_PH0 + t * 0.0004; }
    if (LAY.skyWin) LAY.skyWin.time.value = t;
    meteorsTick(t);
    if (moonMesh && camera) { moonMesh.position.copy(camera.position).addScaledVector(MOON_DIR, 3000); moonMesh.lookAt(camera.position); moonMesh.rotateY(-Math.PI / 2); }
  }

  // ---------- 지형 메쉬 ----------
  // 가까운 땅: 잔디 · 바위 질감을 경사에 따라 섞음 (세계 좌표 uv), 숲 색은 정점 색. 먼 산: 정점 색만
  let terrainMat = null;
  const WT = { value: 0 };
  const NOISE_GLSL = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
float crown(vec2 p){vec2 i=floor(p),f=fract(p);float m=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 c=o+vec2(h21(i+o),h21(i+o+7.1))*.8+.1;float r=.5+.4*h21(i+o+3.3);m=min(m,length(f-c)/r);}return 1.-clamp(m,0.,1.);}
`;
  // 산: 숲(나무 수관 무늬) · 풀밭 · 흙 · 바위(가파른 곳)를 섞고, 수관 · 바위 굴곡을 빛에 반영
  const hillMats = {};
  function hillMaterial(far) {
    if (hillMats[far ? 1 : 0]) return hillMats[far ? 1 : 0];
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    const g = loadTex(texUrl3('grass-color.jpg'), 1), d = loadTex(texUrl3('dirt-color.jpg'), 1), r = loadTex(texUrl5('gw-rock-color.jpg'), 1);
    mat.customProgramCacheKey = () => 't5-hill-' + (far ? 1 : 0);
    mat.onBeforeCompile = (s) => {
      s.uniforms.tG = { value: g }; s.uniforms.tD = { value: d }; s.uniforms.tR = { value: r };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG;uniform sampler2D tD;uniform sampler2D tR;varying vec3 vWP;varying vec3 vWN;' + NOISE_GLSL)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float hDist=length(vWP-cameraPosition);
          float hNear=1.-smoothstep(60.,320.,hDist);
          float hSlope=1.-clamp(vWN.y,0.,1.);
          float hMac=fb(vWP.xz/110.);
          float hRock=smoothstep(.34,.56,hSlope+(fb(vWP.xz/16.)-.5)*.42+(hMac-.5)*.18);
          float hForest=smoothstep(.36,.58,fb(vWP.xz/46.+3.)+(.5-hSlope)*.25)*(1.-hRock);
          float hCr=crown(vWP.xz/${far ? '9.0' : '3.4'});
          float hCr2=crown(vWP.xz/${far ? '23.0' : '7.9'}+11.);
          float hCan=max(hCr,hCr2*.85);
          vec3 forestC=mix(vec3(.018,.034,.016),mix(vec3(.06,.1,.035),vec3(.085,.11,.04),hMac),hCan)*(.75+.5*fb(vWP.xz/13.));
          vec3 rockTex=texture2D(tR,vec2(vWP.x+vWP.z,vWP.y)/10.).rgb;
          vec3 rockC=mix(vec3(.2,.19,.17),rockTex*vec3(.62,.6,.58),hNear*.8)*(.45+.95*fb(vWP.xz/5.+vec2(0.,vWP.y/3.)));
          vec3 grassC=mix(vec3(.08,.1,.04),texture2D(tG,vWP.xz/6.).rgb*vec3(.55,.6,.42),hNear);
          vec3 dirtC=mix(vec3(.12,.1,.07),texture2D(tD,vWP.xz/8.).rgb*.7,hNear);
          vec3 hCol=mix(grassC,dirtC,smoothstep(.55,.82,fb(vWP.xz/22.+5.))*.6);
          hCol=mix(hCol,forestC,hForest);
          hCol=mix(hCol,rockC,hRock);
          float sNz=fb(vWP.xz/26.+7.);
          float sFlat=1.-smoothstep(.42,.7,hSlope+(sNz-.5)*.3);
          float sLine=${far ? '125.' : '46.'}+(fb(vWP.xz/70.+2.)-.5)*${far ? '90.' : '34.'};
          float sHigh=smoothstep(sLine-6.,sLine+14.,vWP.y);
          float sCov=sFlat*mix(.88*smoothstep(-3.,1.,vWP.y)*(1.-hForest*.3),1.,sHigh);
          sCov=max(sCov,smoothstep(sLine+60.,sLine+190.,vWP.y)*(1.-hRock*.6));
          sCov*=1.-smoothstep(.5,.85,hSlope+(fb(vWP.xz/9.+vec2(vWP.y/14.,0.))-.5)*.5)*.85;
          vec3 snowC=vec3(.8,.84,.92)*(.8+.3*fb(vWP.xz/6.+vec2(3.,1.)));
          hCol=mix(hCol,snowC,0.*clamp(sCov*(1.-hForest*hCan*.4),0.,1.)); // 테마7: 열대라 눈 없음
          hCol*=mix(.55,1.,smoothstep(-8.,40.,vWP.y));
          diffuseColor.rgb=hCol*1.15;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {
            float hb=(hForest*hCan*${far ? '2.2' : '0.4'}+hRock*(rockTex.g*2.2+fb(vWP.xz/4.+vec2(0.,vWP.y/2.))*1.2));
            vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition);vec3 vN=normal;
            vec3 R1=cross(sY,vN),R2=cross(vN,sX);float fD=dot(sX,R1)*faceDirection;
            vec3 vG=sign(fD)*(dFdx(hb)*R1+dFdy(hb)*R2);
            normal=normalize(mix(vN,normalize(abs(fD)*vN-vG),${far ? '0.8' : '0.9*(1.-smoothstep(150.,600.,hDist))'}));
          }`);
    };
    return (hillMats[far ? 1 : 0] = mat);
  }
  function terrainMaterial(detail) {
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    if (!detail) return mat;
    const g = loadTex(texUrl3('grass-color.jpg'), 1), r = loadTex(texUrl5('gw-rock-color.jpg'), 1);
    mat.onBeforeCompile = (s) => {
      s.uniforms.tG = { value: g }; s.uniforms.tR = { value: r };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG;uniform sampler2D tR;varying vec3 vWP;varying vec3 vWN;' + NOISE_GLSL)
        .replace('#include <color_fragment>', `#include <color_fragment>
          float slope=1.-clamp(vWN.y,0.,1.);
          vec3 gC=texture2D(tG,vWP.xz/5.).rgb*.5+texture2D(tG,vWP.xz/23.).rgb*.5;
          vec3 rC=texture2D(tR,vec2(vWP.x+vWP.z,vWP.y)/7.).rgb;
          float dist=length(vWP-cameraPosition);float fade=1.-smoothstep(80.,260.,dist);
          vec3 tex=mix(gC*1.6,rC*1.25,smoothstep(.42,.62,slope));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*tex*1.25,fade*.85);
          float sN=fb(vWP.xz/11.)*.6+fb(vWP.xz/2.7+4.)*.4;
          float sC=smoothstep(.27,.4,sN)*(1.-smoothstep(.55,.75,slope));
          vec3 snowG=vec3(.8,.84,.92)*(.84+.22*fb(vWP.xz/1.2))+vec3(.06,.05,.03)*(1.-smoothstep(.36,.5,sN));
          diffuseColor.rgb=mix(diffuseColor.rgb,snowG,sC*0.);`); // 테마7: 열대라 눈 없음
    };
    return mat;
  }
  function terrainColor(h, ny, x, z) {
    // 숲(진녹색) → 풀밭(밝은 녹색) → 바위(회갈색). 노을빛이라 살짝 따뜻하게
    const n1 = Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.011 - z * 0.023) * 0.5;
    const forest = [0.16, 0.27, 0.13], meadow = [0.33, 0.42, 0.18], rock = [0.43, 0.39, 0.33], valley = [0.11, 0.2, 0.12];
    const slope = 1 - ny, t = Math.max(0, Math.min(1, (slope - 0.45) / 0.25));
    const m = Math.max(0, Math.min(1, 0.5 + n1 * 0.6)), lv = Math.max(0, Math.min(1, (h + 60) / 90));
    const base = forest.map((v, k) => v * (1 - m * 0.45) + meadow[k] * m * 0.45);
    const v2 = base.map((v, k) => valley[k] * (1 - lv) + v * lv);
    return v2.map((v, k) => v * (1 - t) + rock[k] * t);
  }
  // ---------- 지붕 (처마 끝이 들린 중국식 우진각 지붕) ----------
  // w × d = 처마 끝 바깥 크기, h = 용마루 높이, ridge = 용마루 길이(기본 w-d), tMax < 1 이면 아래 처마만(겹처마 아랫단)
  function roofGeo(w, d, h, opt = {}) {
    const rl = opt.ridge ?? Math.max(0, w - d), lift = (opt.lift ?? Math.min(w, d) * 0.07) * 0.25, tMax = opt.tMax ?? 1, seg = opt.seg ?? 8, segU = 12;
    const pos = [], uv = [], idx = [];
    const slopes = [
      { e0: [-w / 2, d / 2], e1: [w / 2, d / 2], r0: [-rl / 2, 0], r1: [rl / 2, 0] },
      { e0: [w / 2, -d / 2], e1: [-w / 2, -d / 2], r0: [rl / 2, 0], r1: [-rl / 2, 0] },
      { e0: [w / 2, d / 2], e1: [w / 2, -d / 2], r0: [rl / 2, 0], r1: [rl / 2, 0] },
      { e0: [-w / 2, -d / 2], e1: [-w / 2, d / 2], r0: [-rl / 2, 0], r1: [-rl / 2, 0] },
    ];
    for (const S of slopes) {
      const base = pos.length / 3;
      for (let a = 0; a <= seg; a++) {
        const t = (a / seg) * tMax;
        for (let b = 0; b <= segU; b++) {
          const u = b / segU, ex = S.e0[0] + (S.e1[0] - S.e0[0]) * u, ez = S.e0[1] + (S.e1[1] - S.e0[1]) * u, rx = S.r0[0] + (S.r1[0] - S.r0[0]) * u, rz = S.r0[1] + (S.r1[1] - S.r0[1]) * u;
          const x = ex + (rx - ex) * t, z = ez + (rz - ez) * t, edge = Math.pow(Math.abs(u - 0.5) * 2, 3);
          const y = h * Math.pow(t, 1.65) + lift * edge * Math.pow(1 - t, 2);
          pos.push(x, y, z); uv.push(Math.hypot(S.e1[0] - S.e0[0], S.e1[1] - S.e0[1]) * u / 2.2, t * Math.hypot(h, d / 2) / 2.2);
        }
      }
      for (let a = 0; a < seg; a++) for (let b = 0; b < segU; b++) { const p = base + a * (segU + 1) + b, q = p + segU + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g.toNonIndexed();
  }
  // 처마 두께: 지붕 바깥 테두리(t = 0) 선을 따라 아래로 내려오는 띠 (roofGeo와 같은 식) → 지붕이 종이처럼 얇아 보이지 않게 (2026-12-11)
  function eaveGeo(w, d, opt = {}, th = 0.5, y0 = 0) {
    const lift = (opt.lift ?? Math.min(w, d) * 0.07) * 0.25, segU = 16, P = [], N = [], U = [];
    const E = [[[-w / 2, d / 2], [w / 2, d / 2]], [[w / 2, -d / 2], [-w / 2, -d / 2]], [[w / 2, d / 2], [w / 2, -d / 2]], [[-w / 2, -d / 2], [-w / 2, d / 2]]];
    for (const [a, b] of E) {
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      let nx = dz / L, nz = -dx / L;
      if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
      const pt = (u) => [a[0] + dx * u, y0 + lift * Math.pow(Math.abs(u - 0.5) * 2, 3), a[1] + dz * u];
      for (let k = 0; k < segU; k++) {
        const p = pt(k / segU), q = pt((k + 1) / segU), u0 = (L * k) / segU / 2, u1 = (L * (k + 1)) / segU / 2;
        const v = [[p[0], p[1], p[2], u0, 0.5], [q[0], q[1], q[2], u1, 0.5], [q[0], q[1] - th, q[2], u1, 0], [p[0], p[1] - th, p[2], u0, 0]];
        for (const i of [0, 3, 1, 1, 3, 2]) { P.push(v[i][0], v[i][1], v[i][2]); N.push(nx, 0, nz); U.push(v[i][3], v[i][4]); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    return g;
  }
  // 두꺼운 처마 지붕 = 기와 지붕 + 처마 앞 띠 + 처마 밑면 (+ 선택: 처마 끝 금선)
  function roofT(list, w, d, h, opt, x, y, z, ry, mat, th, soff, gold) {
    list.push({ geo: roofGeo(w, d, h, opt), x, y, z, ry, mat });
    list.push({ geo: eaveGeo(w, d, opt, th), x, y, z, ry, mat: soff });
    list.push({ geo: roofGeo(w, d, h, opt), x, y: y - th, z, ry, mat: soff });
    if (gold) list.push({ geo: eaveGeo(w + 0.04, d + 0.04, opt, 0.1, 0.03), x, y, z, ry, mat: gold });
  }
  // 가라하후 (곡선 박공): 가운데가 둥글게 솟고 양끝이 살짝 들린 작은 지붕 + 흰 박공 면 + 금 테. 앞 = +z
  function karaHafu(list, x, y, z, w, dp, h, WB, GBd) {
    const n = 24, zf = dp / 2, zb = -dp / 2;
    const prof = (u) => { const a = Math.abs(u); return h * (0.5 + 0.5 * Math.cos(Math.PI * a)) + 0.18 * h * Math.pow(Math.max(0, a - 0.8) / 0.2, 2); };
    const P = [], U = [];
    for (let i = 0; i < n; i++) {
      const u0 = -1 + (2 * i) / n, u1 = -1 + (2 * (i + 1)) / n, x0 = (u0 * w) / 2, x1 = (u1 * w) / 2, y0 = prof(u0), y1 = prof(u1);
      const v = [[x0, y0, zf], [x1, y1, zf], [x1, y1, zb], [x0, y0, zb]];
      for (const k of [0, 1, 2, 0, 2, 3]) { P.push(v[k][0], v[k][1], v[k][2]); U.push((v[k][0] + w / 2) / 1.1, (v[k][2] + zf) / 1.1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    list.push({ geo: g, x, y, z, ry: 0, mat: 'roofK' });
    const fz = z + zf - 0.35, ff = z + zf + 0.01;
    for (let i = 0; i < n; i++) {
      const u0 = -1 + (2 * i) / n, u1 = -1 + (2 * (i + 1)) / n, xa = x + (u0 * w) / 2, xb = x + (u1 * w) / 2, ya = y + prof(u0), yb = y + prof(u1);
      WB.tri3([x, y - 0.6, fz], [x + u0 * w * 0.47, y + prof(u0) * 0.94 - 0.05, fz], [x + u1 * w * 0.47, y + prof(u1) * 0.94 - 0.05, fz], [0, 0, 1]);
      WB.quad([xa, ya, ff], [xb, yb, ff], [xb, yb - 0.42, ff], [xa, ya - 0.42, ff], [0, 0, 1]);
      GBd.quad([xa, ya + 0.02, ff + 0.02], [xb, yb + 0.02, ff + 0.02], [xb, yb - 0.1, ff + 0.02], [xa, ya - 0.1, ff + 0.02], [0, 0, 1]);
    }
    { const zB = z + zb + 0.3; WB.box([x, 0, (fz + zB) / 2], [1, 0], w * 0.84, fz - zB, 1.05, y - 1.0); }
    GBd.box([x, 0, fz + 0.04], [1, 0], 0.7, 0.1, 0.55, y + h * 0.4);
  }

  // ---------- 성벽 ----------
  // P 길의 i0~i1 구간. 몸통(돌) · 여장(성가퀴) · 바닥(벽돌, 가파른 곳은 계단)을 따로 모아 재질별로 한 번에 그림
  const stoneB = new GB(2.4), floorB = new GB(1.6), redB = new GB(1.2), goldB = new GB(1), roofParts = [], darkB = new GB(2.4);
  const stoneB0 = stoneB, floorB0 = floorB, gwStoneB = new GB(2.4), gwFloorB = new GB(1.6);
  const lanternPts = [], glowPts = [], bulbPts = [];
  function buildWall(P, i0, i1, opt = {}) {
    const stoneB = opt.gw ? gwStoneB : stoneB0, floorB = opt.gw ? gwFloorB : floorB0;
    const half = opt.half ?? C.half, t = C.para, ph = 1.15, mh = 0.62, step = P.step, TCL = 4.1, bat = 0.07;
    const tws = opt.towers || [];
    const towerAt = (s, pad = 0) => tws.find((q) => Math.abs(s - q.s) < (q.cl ?? TCL) + pad);
    // 길 방향(보간) · 길에서 u만큼 옆 점 · 성벽 위 높이 — 몸통 · 여장 · 바닥이 모두 같은 함수를 써서 굽은 곳에서도 어긋나지 않게
    const tan = (s) => { const f = Math.max(0, Math.min(P.n - 1.0001, s / step)), i = Math.floor(f), k = f - i; const x = P.TX[i] * (1 - k) + P.TX[i + 1] * k, z = P.TZ[i] * (1 - k) + P.TZ[i + 1] * k, L = Math.hypot(x, z) || 1; return [x / L, z / L]; };
    const pt = (s, u) => { const [tx, tz] = tan(s); return [P.at(P.X, s) - tz * u, P.at(P.Z, s) + tx * u]; };
    const wy = (s) => P.at(P.W, s);
    const gAt = (s, sg) => { const [ox, oz] = pt(s, sg * (half + t)); return Math.min(groundAt(ox, oz), groundAt(P.at(P.X, s), P.at(P.Z, s))) - 2.5; };
    // 구간: 망루 가운데에서 4.1m 안쪽만 빼고 그림 → 성벽 끝이 망루 벽 두께 안으로 들어가 틈이 안 생김
    const segs = [];
    for (let i = i0; i < i1; i++) {
      let parts = [[i * step, (i + 1) * step]];
      for (const q of tws) { const lo = q.s - (q.cl ?? TCL), hi = q.s + (q.cl ?? TCL), nx = []; for (const [a, b] of parts) { if (b <= lo || a >= hi) { nx.push([a, b]); continue; } if (a < lo) nx.push([a, lo]); if (b > hi) nx.push([hi, b]); } parts = nx; }
      for (const p of parts) if (p[1] - p[0] > 0.02) segs.push(p);
    }
    // 구간 끝 마감: 몸통 단면(땅 ~ 바닥) + 양쪽 여장 단면. 걷는 길(가운데)은 막지 않음
    const cap = (s, dir) => {
      const [tx, tz] = tan(s), y = wy(s), nrm = [tx * dir, 0, tz * dir], uo = half + t;
      const gL = gAt(s, -1), gR = gAt(s, 1);
      const A = pt(s, -(uo + bat * (y - gL) * 0.3)), B = pt(s, uo + bat * (y - gR) * 0.3), Ao = pt(s, -uo), Bo = pt(s, uo), Ai = pt(s, -half), Bi = pt(s, half);
      stoneB.quad([A[0], gL, A[1]], [B[0], gR, B[1]], [Bo[0], y - 0.02, Bo[1]], [Ao[0], y - 0.02, Ao[1]], nrm);
      stoneB.quad([Ao[0], y - 0.04, Ao[1]], [Ai[0], y - 0.04, Ai[1]], [Ai[0], y + ph, Ai[1]], [Ao[0], y + ph, Ao[1]], nrm);
      stoneB.quad([Bi[0], y - 0.04, Bi[1]], [Bo[0], y - 0.04, Bo[1]], [Bo[0], y + ph, Bo[1]], [Bi[0], y + ph, Bi[1]], nrm);
    };
    let prevB = null;
    for (const [a, b] of segs) {
      if (prevB == null || Math.abs(a - prevB) > 0.01) { if (prevB != null) cap(prevB, 1); cap(a, -1); }
      const ya = wy(a), yb = wy(b), [tx, tz] = tan((a + b) / 2);
      for (const sg of [-1, 1]) {
        const ui = sg * half, uo = sg * (half + t), ga = gAt(a, sg), gb = gAt(b, sg);
        const Ai = pt(a, ui), Bi = pt(b, ui), Ao = pt(a, uo), Bo = pt(b, uo), Ao2 = pt(a, uo + sg * bat * (ya - ga) * 0.3), Bo2 = pt(b, uo + sg * bat * (yb - gb) * 0.3);
        const out = [-tz * sg, 0, tx * sg];
        stoneB.quad([Ao[0], ya + ph, Ao[1]], [Bo[0], yb + ph, Bo[1]], [Bo2[0], gb, Bo2[1]], [Ao2[0], ga, Ao2[1]], out);
        stoneB.quad([Ai[0], ya + ph, Ai[1]], [Bi[0], yb + ph, Bi[1]], [Bo[0], yb + ph, Bo[1]], [Ao[0], ya + ph, Ao[1]], [0, 1, 0]);
        stoneB.quad([Ai[0], ya - 0.25, Ai[1]], [Bi[0], yb - 0.25, Bi[1]], [Bi[0], yb + ph, Bi[1]], [Ai[0], ya + ph, Ai[1]], [-out[0], 0, -out[2]]);
      }
      prevB = b;
    }
    if (prevB != null) cap(prevB, 1);
    // 여장 위 성가퀴 (2m마다). 비탈에서는 아래쪽 끝까지 내려 붙여서 떠 보이지 않게
    const sA = i0 * step, sB = i1 * step;
    if (opt.merlons !== false) for (let s = sA + 1; s < sB - 0.6; s += 2.0) {
      if (towerAt(s, 0.75)) continue;
      const ya = wy(s - 0.58), yb = wy(s + 0.58), y0 = Math.min(ya, yb), y1 = Math.max(ya, yb), tg = tan(s);
      for (const sg of [-1, 1]) { const [x, z] = pt(s, sg * (half + t / 2)); stoneB.box([x, 0, z], tg, 1.15, t, y1 - y0 + mh + 0.02, y0 + ph - 0.02); }
    }
    // 바닥: 기울기가 크면 계단 (단 높이 0.2m 이하). 여장 안쪽 면 밑으로 살짝 들어가게(0.02m)
    if (opt.deck !== false) {
      const pieces = [];
      for (const [a0, b0] of segs) {
        const y0 = wy(a0), dy = wy(b0) - y0, len = b0 - a0, k = Math.abs(dy) / len < 0.09 ? 0 : Math.max(1, Math.ceil(Math.abs(dy) / 0.2));
        if (!k) pieces.push({ a: a0, b: b0, ya: y0, yb: y0 + dy });
        else for (let q = 0; q < k; q++) { const y = y0 + dy * (q + 0.5) / k; pieces.push({ a: a0 + len * q / k, b: a0 + len * (q + 1) / k, ya: y, yb: y }); }
      }
      const hw = half + 0.02;
      let prev = null;
      for (const pc of pieces) {
        const A0 = pt(pc.a, -hw), A1 = pt(pc.a, hw), B0 = pt(pc.b, -hw), B1 = pt(pc.b, hw);
        floorB.quad([A0[0], pc.ya, A0[1]], [A1[0], pc.ya, A1[1]], [B1[0], pc.yb, B1[1]], [B0[0], pc.yb, B0[1]], [0, 1, 0], [[0, pc.a / 1.6], [hw * 2 / 1.6, pc.a / 1.6], [hw * 2 / 1.6, pc.b / 1.6], [0, pc.b / 1.6]]);
        if (prev && Math.abs(prev.yb - pc.ya) > 0.01 && Math.abs(prev.b - pc.a) < 0.01) {
          const lo = Math.min(prev.yb, pc.ya), hi = Math.max(prev.yb, pc.ya), [tx, tz] = tan(pc.a), fw = (pc.ya > prev.yb ? -1 : 1);
          stoneB.quad([A0[0], lo, A0[1]], [A1[0], lo, A1[1]], [A1[0], hi, A1[1]], [A0[0], hi, A0[1]], [tx * fw, 0, tz * fw]);
        }
        prev = pc;
      }
    }
    // 등불: 안쪽 여장 위, 양쪽 번갈아
    if (opt.lanterns) for (let s = sA + 4, k = 0; s < sB - 2; s += opt.lanterns, k++) {
      if (towerAt(s, 2.2)) continue;
      const [tx, tz] = tan(s), sg = k % 2 ? 1 : -1, [x, z] = pt(s, sg * (half + 0.12)), y = wy(s) + ph;
      if (opt.lanternMesh) { lanternPts.push({ x, y: y + 1.35, z, s: 0.75 }); goldB.box([x, 0, z], [tx, tz], 0.08, 0.08, 1.75, y); goldB.box([x - tz * -sg * 0.25, 0, z + tx * -sg * 0.25], [-tz * -sg, tx * -sg], 0.6, 0.06, 0.06, y + 1.7); }
      glowPts.push(x - tz * -sg * (opt.lanternMesh ? 0.45 : 0), y + (opt.lanternMesh ? 1.3 : 0.9), z + tx * -sg * (opt.lanternMesh ? 0.45 : 0));
    }
  }
  // 망루 자리 성벽 높이를 평평하게 (망루 바닥 · 문턱과 맞추기)
  function flattenTower(P, s, rr = 5.4) {
    const ic = Math.max(0, Math.min(P.n - 1, Math.round(s / P.step))), y = P.W[ic], r = Math.ceil((rr + 4.1) / P.step);
    for (let k = -r; k <= r; k++) { const j = ic + k; if (j < 0 || j >= P.n) continue; const d = Math.abs(k) * P.step, a = d <= rr ? 1 : Math.max(0, 1 - (d - rr) / 4); P.W[j] = P.W[j] * (1 - a) + y * a; }
  }
  // 망루: 성벽 위 9×9m 돌 망루. 길 방향으로 아치 문이 뚫려 있어 지나갈 수 있음, 지붕 위엔 성가퀴 + (몇 개는) 작은 누각
  function buildTower(P, tw, opt = {}) {
    const stoneB = opt.gw ? gwStoneB : stoneB0, floorB = opt.gw ? gwFloorB : floorB0;
    const i = Math.min(P.n - 1, Math.round(tw.s / P.step)), c = [P.X[i], 0, P.Z[i]], tg = [P.TX[i], P.TZ[i]], nx = -tg[1], nz = tg[0];
    const y = opt.y ?? P.W[i], Lh = opt.big ? 6.6 : 4.5, Wh = opt.big ? 6.6 : 4.5, H1 = opt.big ? 5.8 : 4.6, top = y + (opt.big ? 6.6 : 5.2);
    let g = 1e9; for (const a of [-1, 1]) for (const b of [-1, 1]) g = Math.min(g, groundAt(c[0] + tg[0] * Lh * a + nx * Wh * b, c[2] + tg[1] * Lh * a + nz * Wh * b)); g -= 3;
    const P2 = (a, b) => [c[0] + tg[0] * a + nx * b, c[2] + tg[1] * a + nz * b];
    const wt = 0.8;
    // 옆벽 2개
    for (const sg of [-1, 1]) { const [x, z] = P2(0, sg * (Wh - wt / 2)); stoneB.box([x, 0, z], tg, Lh * 2, wt, top - g, g); }
    // 앞뒤 벽: 아치 문(폭 3.2, 높이 3.9) 양옆 + 문 위
    const aw = 1.6, ah = 3.9;
    for (const sa of [-1, 1]) {
      const a = sa * (Lh - wt / 2);
      for (const sb of [-1, 1]) { const bw = Wh - aw - wt, [x, z] = P2(a, sb * (aw + bw / 2)); stoneB.box([x, 0, z], tg, wt, bw, top - g, g); }
      { const [x, z] = P2(a, 0); stoneB.box([x, 0, z], tg, wt, aw * 2, y - 0.03 - g, g); stoneB.box([x, 0, z], tg, wt, aw * 2, top - (y + ah), y + ah); }
      // 아치 곡선 (반원을 작은 상자 조각으로)
      for (let k = 0; k < 8; k++) { const bx = -aw + (k + 0.5) * aw / 4, hc = y + ah - aw + Math.sqrt(Math.max(0, aw * aw - bx * bx)), [x, z] = P2(a, bx); stoneB.box([x, 0, z], tg, wt + 0.02, aw / 4 + 0.01, (y + ah) - hc + 0.02, hc); }
      { const [x, z] = P2(sa * (Lh + 0.02), 0); goldB.box([x, 0, z], tg, 0.05, aw * 2 + 0.3, 0.12, y + ah + 0.05); lanternPts.push({ x: x + tg[0] * sa * 0.35, y: y + ah - 0.55, z: z + tg[1] * sa * 0.35, s: 0.9 }); glowPts.push(x + tg[0] * sa * 0.35, y + ah - 0.6, z + tg[1] * sa * 0.35); }
    }
    // 천장 · 지붕 바닥
    { const [x, z] = P2(0, 0); stoneB.box([x, 0, z], tg, Lh * 2, Wh * 2, top - (y + H1), y + H1); floorB.box([x, 0, z], tg, Lh * 2 - wt * 2, Wh * 2 - wt * 2, 0.06, y - 0.05); }
    // 지붕 위 성가퀴
    for (let a = -Lh + 0.7; a <= Lh - 0.6; a += 1.9) for (const sb of [-1, 1]) { const [x, z] = P2(a, sb * (Wh - 0.3)); stoneB.box([x, 0, z], tg, 1.1, 0.6, 1.6, top); }
    for (let b = -Wh + 2.6; b <= Wh - 2.5; b += 1.9) for (const sa of [-1, 1]) { const [x, z] = P2(sa * (Lh - 0.3), b); stoneB.box([x, 0, z], tg, 0.6, 1.1, 1.6, top); }
    { const [x, z] = P2(0, 0); stoneB.box([x, 0, z], tg, Lh * 2 + 0.3, Wh * 2 + 0.3, 0.3, top - 0.3); }
    // 작은 누각
    if (opt.pavilion) {
      const ph = 2.6, pw = 2.4;
      for (const a of [-1, 1]) for (const b of [-1, 1]) { const [x, z] = P2(a * pw, b * pw); redB.box([x, 0, z], tg, 0.28, 0.28, ph, top); }
      const [x, z] = P2(0, 0); goldB.box([x, 0, z], tg, pw * 2 + 0.5, pw * 2 + 0.5, 0.22, top + ph - 0.1);
      roofParts.push({ geo: roofGeo(pw * 2 + 2.6, pw * 2 + 2.6, 2.1, { ridge: 0.6, lift: 0.55 }), x, y: top + ph + 0.1, z, ry: Math.atan2(tg[0], tg[1]) });
      lanternPts.push({ x: x + nx * (pw + 0.6), y: top + ph - 0.5, z: z + nz * (pw + 0.6), s: 0.7 }, { x: x - nx * (pw + 0.6), y: top + ph - 0.5, z: z - nz * (pw + 0.6), s: 0.7 });
    }
    if (opt.flag) flags.push({ x: c[0] + nx * (Wh - 0.4) + tg[0] * (Lh - 0.4), y: top + 1.6, z: c[2] + nz * (Wh - 0.4) + tg[1] * (Lh - 0.4), ry: Math.atan2(tg[0], tg[1]) });
    tw.top = top; tw.y = y;
  }
  const flags = [];
  // ---------- 관문 광장 ----------
  const pavB = new GB(2.1), plazaRects = [], plazaCircles = [], pavRects = [];
  const curbB = new GB(1.0); // 길 · 광장 가장자리 화강암 연석 (2026-12-17 도로 마감)
  const staffList = [];
  function plaqueTex(textArr, opt = {}) {
    return canvasTex(opt.w || 1024, opt.h || 256, (g, w, h) => {
      const txt = textArr[langIdx()] || textArr[0];
      g.fillStyle = opt.bg || '#2a1a3e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#e2b45a'; g.lineWidth = h * 0.06; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
      g.strokeStyle = 'rgba(226,180,90,.55)'; g.lineWidth = h * 0.02; g.strokeRect(h * 0.14, h * 0.14, w - h * 0.28, h - h * 0.28);
      let fs = h * 0.42; g.font = `800 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(txt).width > w * 0.84 && fs > 18) { fs -= 2; g.font = `800 ${fs}px "Pretendard", system-ui, sans-serif`; }
      g.fillStyle = '#f6d58a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,120,.6)'; g.shadowBlur = h * 0.06; g.fillText(txt, w / 2, h / 2 + h * 0.02);
    });
  }
  function plaque(parent, textArr, x, y, z, ry, w, opt = {}) {
    const tx = plaqueTex(textArr, opt); LANG_REDRAW.push(tx.userData.redraw);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * (opt.h || 256) / (opt.w || 1024)), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6 }));
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  }
  // 나무 병풍 그림 (노을 산 + 성벽, 글자 없음)
  // 안내데스크 뒤 그림: 눈 덮인 산과 소나무 (중국 테마의 만리장성 · 붉은 해 그림과 겹치지 않게)
  function screenTex() {
    return canvasTex(1024, 512, (g, w, h) => {
      const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#c9ced6'); sk.addColorStop(0.6, '#e4e6ea'); sk.addColorStop(1, '#eeeeee'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      const ridge = (y0, amp, col, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 - Math.abs(Math.sin(x * 0.005 + seed)) * amp - Math.sin(x * 0.019 + seed * 2) * amp * 0.2); g.lineTo(w, h); g.fill(); };
      ridge(h * 0.6, h * 0.24, 'rgba(150,160,176,.6)', 1); ridge(h * 0.72, h * 0.18, 'rgba(206,212,220,.95)', 2.5); ridge(h * 0.88, h * 0.12, 'rgba(236,238,242,1)', 4);
      for (let x = 30; x < w; x += 46 + (x * 7) % 30) { const y = h * (0.86 + ((x * 13) % 9) / 100), s = 18 + (x % 5) * 4; g.fillStyle = '#3c4a44'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - s * (1.4 - k * 0.35)); g.lineTo(x - s * (0.35 + k * 0.12), y - s * (0.5 - k * 0.3)); g.lineTo(x + s * (0.35 + k * 0.12), y - s * (0.5 - k * 0.3)); g.fill(); } }
      g.strokeStyle = '#4a3a2a'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    });
  }
  const woodB = new GB(1.4), marbleB = new GB(1.6), plasterB = new GB(2.2), granB = new GB(4.8), earthB = new GB(2.4), tileYB = new GB(1.1), tileBB = new GB(1.1), dancB = new GB(4), latB = new GB(2.2), ironB = new GB(1), concB = new GB(3);
  const showSlots = [];
  let burnerMesh = null;
  const pavInfo = {}, pavShells = {};
  // 정자(안내데스크 · 추억 공방). ry = 돌림 (앞 = 지역 -z). 지역 좌표 → 세계 좌표 L()
  function pavilion(cx, cz, kind, ry = 0) {
    const Y = 0, pw = C.pav.w, pd = C.pav.d, b = C.pav.base, G = new T.Group(); G.position.set(cx, Y, cz); G.rotation.y = ry; scene.add(G);
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const L = (lx, lz) => [cx + lx * cs + lz * sn, cz - lx * sn + lz * cs];
    const tX = [cs, -sn], tZ = [sn, cs];
    const bx = (B, lx, lz, t, w, d, h, y0) => { const [x, z] = L(lx, lz); B.box([x, 0, z], t, w, d, h, y0); };
    const rectL = (a0, a1, b0, b1) => { const p = [L(a0, b0), L(a1, b0), L(a0, b1), L(a1, b1)]; return [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))]; };
    const obsL = (a0, a1, b0, b1, top, bottom) => { const r = rectL(a0, a1, b0, b1); obs(r[0], r[1], r[2], r[3], top, bottom); };
    pavInfo[kind] = { cx, cz, ry, L, toLocal: (x, z) => { const dx = x - cx, dz = z - cz; return [dx * cs - dz * sn, dx * sn + dz * cs]; } };
    bx(stoneB, 0, 0, tX, pw + 0.6, pd + 0.6, b, Y);
    bx(pavB, 0, 0, tX, pw + 0.4, pd + 0.4, 0.02, Y + b);
    { const r = rectL(-pw / 2 - 0.3, pw / 2 + 0.3, -pd / 2 - 0.3, pd / 2 + 0.3); FLOORS.push({ k: 'rect', x0: r[0], x1: r[1], z0: r[2], z1: r[3], y: b }); }
    // (2026-12-13 태현님 요청) 테마7 안내데스크 · 추억 공방: 붉은 기둥 정자 → 주변 샵하우스와 같은 페라나칸 · 식민지풍 파빌리온
    // 흰 회벽 기둥(받침 · 주두) + 파스텔 아치 아케이드 + 흰 아치 테 · 쐐기돌 + 페라나칸 타일(바닥 · 기단 · 처마 밑 띠) + 흰 코니스 2단
    // + 앞 곡선 박공(간판 · 금 별 메달) + 낮은 테라코타 지붕 + 안쪽 펜던트 등 · 기둥 등 · 앞 화분(부겐빌레아)
    // 안내데스크 = 민트 · 앞 3칸 + 옆 2칸 열린 아치, 추억 공방 = 분홍 · 앞 3칸 열린 아치 + 옆 · 뒤는 창 달린 벽(안쪽 진열장)
    const ch = 3.6, top = Y + b + ch, YS = 2.25, PH = 0.275;
    const colX = [-pw / 2 + 0.3, -pw / 6, pw / 6, pw / 2 - 0.3], colZ = [-pd / 2 + 0.3, pd / 2 - 0.3];
    const PS = { red: new GB(1.2), gold: new GB(1), danc: new GB(4), dark: new GB(2.4), roofs: [], circ: [] }; pavShells[kind] = PS;
    const lw = new GB(1.6), lp = new GB(1.6), lt = new GB(1), lg = new GB(1), ls = new GB(1.4), lu = new GB(1);
    for (const q of [lw, lp, lt, lg, ls, lu]) { const i = GBS.indexOf(q); if (i >= 0) GBS.splice(i, 1); }
    const isDesk = kind === 'desk', pastel = isDesk ? 0x9fd6c2 : 0xf2b8c6, shopIdx = isDesk ? 0 : 1;
    const lbox = (B, x, z, w, d, h, y0) => B.box([x, 0, z], [1, 0], w, d, h, y0);
    const zbox = (B, x, z, w, d, h, y0) => B.box([x, 0, z], [0, 1], w, d, h, y0);
    // 바닥 타일 · 기단 타일 띠
    { const x0 = -pw / 2 - 0.2, x1 = pw / 2 + 0.2, z0 = -pd / 2 - 0.2, z1 = pd / 2 + 0.2, y = b + 0.032, s = 0.8;
      lt.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], [[0, 0], [(x1 - x0) / s, 0], [(x1 - x0) / s, (z1 - z0) / s], [0, (z1 - z0) / s]]);
      const ex = (pw + 0.6) / 2 + 0.008, ez = (pd + 0.6) / 2 + 0.008, y0 = 0.05, y1 = b - 0.05, v = (y1 - y0) / 0.3;
      lt.quad([-ex, y0, -ez], [ex, y0, -ez], [ex, y1, -ez], [-ex, y1, -ez], [0, 0, -1], [[0, 0], [2 * ex / 0.3, 0], [2 * ex / 0.3, v], [0, v]]);
      lt.quad([-ex, y0, ez], [ex, y0, ez], [ex, y1, ez], [-ex, y1, ez], [0, 0, 1], [[0, 0], [2 * ex / 0.3, 0], [2 * ex / 0.3, v], [0, v]]);
      for (const s2 of [-1, 1]) lt.quad([s2 * ex, y0, -ez], [s2 * ex, y0, ez], [s2 * ex, y1, ez], [s2 * ex, y1, -ez], [s2, 0, 0], [[0, 0], [2 * ez / 0.3, 0], [2 * ez / 0.3, v], [0, v]]); }
    // 기둥 (받침 · 몸 · 아치 받는 주두 · 위 띠)
    const piers = [];
    for (const x of colX) piers.push([x, colZ[0]]);
    piers.push([colX[0], colZ[1]], [colX[3], colZ[1]]); // 뒤 가운데 기둥은 없음 (안쪽 화면 · 진열장과 겹침 방지)
    if (isDesk) piers.push([colX[0], 0], [colX[3], 0]); // 옆 아치 가운데 기둥 (공방은 옆이 벽 + 진열장)
    for (const [x, z] of piers) {
      lbox(ls, x, z, 0.8, 0.8, 0.34, b); lbox(lw, x, z, 0.7, 0.7, 0.08, b + 0.34);
      lbox(lw, x, z, 2 * PH, 2 * PH, ch, b); lbox(lw, x, z, 0.72, 0.72, 0.16, b + YS - 0.16); lbox(lg, x, z, 0.74, 0.74, 0.035, b + YS - 0.2);
      const [wx, wz] = L(x, z); circ(wx, wz, 0.36, top + 0.4); PS.circ.push(CIRC[CIRC.length - 1]);
    }
    // 아치 아케이드: 면 가운데 O, 면 방향 t, 바깥 n, 기둥 위치 us
    const arcade = (O, t, n, us, th = 0.4) => {
      const P = (u, y, w) => [O[0] + t[0] * u + n[0] * w, b + y, O[1] + t[1] * u + n[1] * w];
      const nO = [n[0], 0, n[1]], nI = [-n[0], 0, -n[1]], N = 18;
      for (let i = 0; i < us.length - 1; i++) {
        const ua = us[i] + PH, ub = us[i + 1] - PH, r = (ub - ua) / 2, uc = (ua + ub) / 2, r2 = r + 0.17;
        const arc = (a, rr) => [uc - Math.cos(a) * rr, YS + Math.sin(a) * rr];
        for (let k = 0; k < N; k++) {
          const a0 = (Math.PI * k) / N, a1 = (Math.PI * (k + 1)) / N, am = (a0 + a1) / 2, p0 = arc(a0, r), p1 = arc(a1, r), q0 = arc(a0, r2), q1 = arc(a1, r2);
          for (const [w, nh] of [[th / 2, nO], [-th / 2, nI]]) lp.quad(P(p0[0], p0[1], w), P(p1[0], p1[1], w), P(p1[0], ch, w), P(p0[0], ch, w), nh);
          const inN = [t[0] * Math.cos(am), -Math.sin(am), t[1] * Math.cos(am)], outN = [-inN[0], -inN[1], -inN[2]];
          lw.quad(P(p0[0], p0[1], -th / 2 - 0.05), P(p1[0], p1[1], -th / 2 - 0.05), P(p1[0], p1[1], th / 2 + 0.05), P(p0[0], p0[1], th / 2 + 0.05), inN);
          for (const [w0, w1, nh] of [[th / 2, th / 2 + 0.05, nO], [-th / 2, -th / 2 - 0.05, nI]]) {
            lw.quad(P(p0[0], p0[1], w1), P(p1[0], p1[1], w1), P(q1[0], Math.min(q1[1], ch), w1), P(q0[0], Math.min(q0[1], ch), w1), nh);
            if (q0[1] < ch && q1[1] < ch) lw.quad(P(q0[0], q0[1], w0), P(q1[0], q1[1], w0), P(q1[0], q1[1], w1), P(q0[0], q0[1], w1), outN);
          }
        }
        // 쐐기돌 (흰색 + 금 테)
        const kc = P(uc, 0, th / 2 + 0.02), ky = YS + r - 0.1;
        lw.box([kc[0], 0, kc[2]], t, 0.34, 0.2, Math.min(0.46, ch - ky), b + ky);
      }
    };
    const fz = colZ[0], bz = colZ[1], sx = colX[3];
    arcade([0, fz], [1, 0], [0, -1], colX);
    if (isDesk) for (const s of [-1, 1]) arcade([s * sx, 0], [0, 1], [s, 0], [colZ[0], 0, colZ[1]]);
    // 막힌 벽: 바깥 = 샵하우스 2층 정면 그림(아치 창 · 덧문), 안 = 파스텔 회벽
    const wall = (O, t, n, u0, u1, w0, w1) => {
      const P = (u, y, w) => [O[0] + t[0] * u + n[0] * w, b + y, O[1] + t[1] * u + n[1] * w], L2 = u1 - u0, ur = L2 / 4.2;
      lu.quad(P(u0, 0, w1), P(u1, 0, w1), P(u1, ch, w1), P(u0, ch, w1), [n[0], 0, n[1]], [[0, 0], [ur, 0], [ur, 1], [0, 1]]);
      lp.quad(P(u1, 0, w0), P(u0, 0, w0), P(u0, ch, w0), P(u1, ch, w0), [-n[0], 0, -n[1]]);
      lw.box([O[0] + n[0] * (w0 + w1) / 2 + t[0] * (u0 + u1) / 2, 0, O[1] + n[1] * (w0 + w1) / 2 + t[1] * (u0 + u1) / 2], t, L2, w1 - w0 + 0.12, 0.3, b);
    };
    { const u0 = colX[0] + PH, u1 = colX[3] - PH;
      wall([0, pd / 2], [1, 0], [0, 1], u0, u1, -0.24, -0.1); obsL(u0, u1, pd / 2 - 0.26, pd / 2 - 0.08, top + 0.5); }
    if (!isDesk) for (const s of [-1, 1]) { const u0 = colZ[0] + PH, u1 = colZ[1] - PH; wall([s * pw / 2, 0], [0, 1], [s, 0], u0, u1, -0.44, -0.2); obsL(s * (pw / 2 - 0.46), s * (pw / 2 - 0.18), u0, u1, top + 0.5); }
    // 엔타블러처: 흰 보 → 타일 띠 → 흰 코니스 2단 (모서리 겹침 없게 앞뒤가 옆을 덮음)
    const ring = (B, y, h, dep) => { const ex = pw - 0.6 + dep, ez = pd - 0.6 - dep; for (const z of colZ) lbox(B, 0, z, ex, dep, h, y); for (const x of [colX[0], colX[3]]) zbox(B, x, 0, ez, dep, h, y); };
    const yA = b + ch, yF = yA + 0.36, yC = yF + 0.3, yTop = yC + 0.3;
    ring(lw, yA, 0.36, 0.66); ring(lp, yF, 0.3, 0.58); ring(lw, yC, 0.16, 1.05); ring(lw, yC + 0.16, 0.14, 1.3);
    { const ex = (pw - 0.6 + 0.58) / 2 + 0.006, ez = (pd - 0.6 + 0.58) / 2 + 0.006, y0 = yF + 0.02, y1 = yF + 0.28, v = 1;
      lt.quad([-ex, y0, -ez], [ex, y0, -ez], [ex, y1, -ez], [-ex, y1, -ez], [0, 0, -1], [[0, 0], [2 * ex / 0.26, 0], [2 * ex / 0.26, v], [0, v]]);
      lt.quad([-ex, y0, ez], [ex, y0, ez], [ex, y1, ez], [-ex, y1, ez], [0, 0, 1], [[0, 0], [2 * ex / 0.26, 0], [2 * ex / 0.26, v], [0, v]]);
      for (const s of [-1, 1]) lt.quad([s * ex, y0, -ez], [s * ex, y0, ez], [s * ex, y1, ez], [s * ex, y1, -ez], [s, 0, 0], [[0, 0], [2 * ez / 0.26, 0], [2 * ez / 0.26, v], [0, v]]);
      for (const [a, c] of [[0.012, 0.02], [0.27, 0.02]]) { for (const z of [-ez - 0.004, ez + 0.004]) lbox(lg, 0, z, 2 * ex + 0.01, 0.012, c, yF + a); for (const x of [-ex - 0.004, ex + 0.004]) zbox(lg, x, 0, 2 * ez + 0.01, 0.012, c, yF + a); } }
    // 천장 (안쪽, 흰 판) + 펜던트 등
    lw.quad([-pw / 2 + 0.3, yA - 0.01, pd / 2 - 0.3], [pw / 2 - 0.3, yA - 0.01, pd / 2 - 0.3], [pw / 2 - 0.3, yA - 0.01, -pd / 2 + 0.3], [-pw / 2 + 0.3, yA - 0.01, -pd / 2 + 0.3], [0, -1, 0]);
    for (const x of [-2.2, 2.2]) { lbox(lg, x, -0.9, 0.03, 0.03, 0.62, yA - 0.62); lbox(lg, x, -0.9, 0.34, 0.34, 0.04, yA - 0.05); const [wx, wz] = L(x, -0.9); LAMPS.push([wx, yA - 0.78, wz, 0.2]); glowPts.push(wx, yA - 0.78, wz); }
    // 앞 기둥 벽등
    for (const x of [colX[0], colX[3]]) { lbox(lg, x, fz - PH - 0.08, 0.14, 0.16, 0.34, b + 1.9); const [wx, wz] = L(x, fz - PH - 0.24); LAMPS.push([wx, b + 2.3, wz, 0.13]); glowPts.push(wx, b + 2.3, wz); }
    // 지붕 (낮은 테라코타 모임지붕) · 지붕 아래 막기
    PS.roofs.push({ geo: roofGeo(pw + 1.5, pd + 1.5, 2.1, { ridge: pw - pd + 0.6, lift: 0.12 }), x: cx, y: yTop - 0.02, z: cz, ry, mat: 'roofK' });
    // (2026-12-15 마감 점검) 처마 끝 흰 띠 + 처마 밑판: 얇은 기와 한 장 밑(검은 띠)이 보이던 것 정리
    { const ew = pw + 1.5, ed = pd + 1.5, fh = 0.17, fy = yTop - 0.02 - fh - 0.004; for (const s of [-1, 1]) { lbox(lw, 0, s * (ed / 2 - 0.05), ew, 0.1, fh, fy); zbox(lw, s * (ew / 2 - 0.05), 0, ed - 0.2, 0.1, fh, fy); } }
    PS.roofs.push({ geo: roofGeo(pw + 1.5, pd + 1.5, 2.1, { ridge: pw - pd + 0.6, lift: 0.12 }), x: cx, y: yTop - 0.17, z: cz, ry, mat: 'soffitW' });
    obsL(-pw / 2 - 0.9, pw / 2 + 0.9, -pd / 2 - 0.9, pd / 2 + 0.9, 1e9, top - 0.2);
    // 앞 곡선 박공 (흰 테두리 + 파스텔 안판) · 간판 · 금 별 메달 · 앞 화분 2개 — 재질이 준비된 뒤(sgFinish 전 finishBuilders)에 만듦
    const gz = fz - 0.33 + 0.02, GW = 2.55;
    const gShape = (k, w) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w, 0.5 * k); s.quadraticCurveTo(-w, 0.95 * k, -w * 0.66, 0.98 * k); s.quadraticCurveTo(-w * 0.5, 1.0 * k, -w * 0.47, 1.3 * k);
      s.absarc(0, 1.3 * k, w * 0.47, Math.PI, 0, true); s.quadraticCurveTo(w * 0.5, 1.0 * k, w * 0.66, 0.98 * k); s.quadraticCurveTo(w, 0.95 * k, w, 0.5 * k); s.lineTo(w, 0); s.lineTo(-w, 0); return s; };
    PS.plaque = plaque(G, TXT[kind], 0, yTop + 0.6, gz - 0.05, Math.PI, 2.5, { w: 1024, h: 300, bg: isDesk ? '#1f5a52' : '#7a2e45' });
    PS.loc = [[lw, () => M.plaster, 't7-pav-white'], [lp, () => { const m = M.plaster.clone(); m.color.setHex(pastel); return m; }, 't7-pav-pastel'], [lt, () => M.tileSG, 't7-pav-tile'], [lg, () => M.gold, 't7-pav-gold'], [ls, () => M.stoneDark, 't7-pav-stone'], [lu, () => M.shopU[shopIdx], 't7-pav-facade']];
    PS.post = () => {
      const pm = M.plaster.clone(); pm.color.setHex(pastel);
      const ge = new T.ExtrudeGeometry(gShape(1, GW), { depth: 0.3, bevelEnabled: false, curveSegments: 16 }); const gm = new T.Mesh(ge, M.plaster); gm.position.set(0, yTop - 0.02, gz); gm.castShadow = true; gm.name = 't7-pav-gable'; G.add(gm);
      const gi = new T.ShapeGeometry(gShape(0.86, GW * 0.84), 16); gi.rotateY(Math.PI); const gp = new T.Mesh(gi, pm); gp.position.set(0, yTop + 0.06, gz - 0.012); G.add(gp);
      const rim = new T.Mesh(new T.TorusGeometry(0.34, 0.05, 8, 32), M.gold); rim.position.set(0, yTop + 1.27, gz - 0.06); G.add(rim);
      const st = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 0.11 : 0.26; k ? st.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : st.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const sm = new T.Mesh(new T.ShapeGeometry(st), new T.MeshStandardMaterial({ color: 0xffd36a, emissive: 0xc98a1a, emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.6 })); sm.rotation.y = Math.PI; sm.position.set(0, yTop + 1.27, gz - 0.07); G.add(sm);
      // 화분 (청화 유약 항아리 + 부겐빌레아)
      const pot = new T.LatheGeometry([[0.0, 0], [0.32, 0], [0.42, 0.12], [0.5, 0.42], [0.46, 0.7], [0.36, 0.82], [0.4, 0.88], [0.36, 0.9]].map(([x, y]) => new T.Vector2(x, y)), 24);
      const potM = new T.MeshStandardMaterial({ color: 0x2f62b0, roughness: 0.22, metalness: 0.1 });
      for (const s of [-1, 1]) {
        const px = s * (pw / 2 + 0.05), pz = -pd / 2 - 0.85, pg = new T.Group(); pg.position.set(px, 0, pz); G.add(pg);
        const pmh = new T.Mesh(pot, potM); pmh.castShadow = true; pg.add(pmh);
        const [wx, wz] = L(px, pz); circ(wx, wz, 0.55, 2.2);
        FLORA.push({ k: 'pot', zone: 'plaza', x: wx, z: wz, y: Y + 0.84, r: 0.37 }); // (2026-12-17) 공 모양 잎 · 꽃 대신 실사 부겐빌레아 (sgFlora)
      }
    };
    PS.G = G;
    const hitBox = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); G.add(m); pickables.push({ mesh: m, kind }); };
    const staff = (color, x, z, lab) => {
      try { const st = measuredCharacter(1.65 * 0.9, color); G.add(st.g); st.place(x, b, z); st.update?.(0, 0, 0, 0); G.updateMatrixWorld(true); st.anchorFeet?.(Y + b); st.g.rotation.y = Math.PI; st.g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); staffList.push(st); } catch (e) { console.warn('[theme7] staff', e); }
    };
    // (2026-12-13 태현님 요청) 직원 · 카운터 · 진열장은 실내(ROOMS)로 옮기고, 열린 아치는 유리 프렌치 도어(따뜻한 실내빛)로 막고 앞 가운데 아치는 문
    { const glowT = canvasTex(256, 384, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(0.55, '#ffc978'); gr.addColorStop(1, '#e89a52'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(120,70,30,.35)'; for (let k = 0; k < 3; k++) g.fillRect(w * (0.15 + k * 0.3), h * 0.55, w * 0.12, h * 0.45);
        g.strokeStyle = '#f7f2e8'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); for (let k = 1; k < 6; k++) { g.moveTo(0, (h * k) / 6); g.lineTo(w, (h * k) / 6); } for (const x of [w / 4, w * 3 / 4]) { g.moveTo(x, 0); g.lineTo(x, h); } g.stroke();
        g.lineWidth = 16; g.strokeRect(0, 0, w, h); });
      const doorT = canvasTex(256, 384, (g, w, h) => {
        g.fillStyle = '#4a2010'; g.fillRect(0, 0, w, h);
        for (const x0 of [0, w / 2]) { g.fillStyle = '#5e2a15'; g.fillRect(x0 + 10, 10, w / 2 - 20, h - 20); g.fillStyle = '#ffd08a'; g.fillRect(x0 + 24, 24, w / 2 - 48, h * 0.55); g.strokeStyle = '#4a2010'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + w / 4, 24); g.lineTo(x0 + w / 4, 24 + h * 0.55); for (const y of [0.2, 0.38]) { g.moveTo(x0 + 24, h * y + 24); g.lineTo(x0 + w / 2 - 24, h * y + 24); } g.stroke(); g.fillStyle = '#3c180b'; g.fillRect(x0 + 24, h * 0.66, w / 2 - 48, h * 0.28); }
        g.fillStyle = '#d9b24e'; g.fillRect(w / 2 - 16, h * 0.6, 8, 34); g.fillRect(w / 2 + 8, h * 0.6, 8, 34); });
      const doorE = canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#c58a46'; for (const x0 of [0, w / 2]) g.fillRect(x0 + 24, 24, w / 2 - 48, h * 0.55); });
      const glowM = new T.MeshStandardMaterial({ map: glowT, emissiveMap: glowT, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.25 });
      const doorM = new T.MeshStandardMaterial({ map: doorT, emissiveMap: doorE, emissive: 0xffffff, emissiveIntensity: 0.8, roughness: 0.5 });
      const fanM = new T.MeshStandardMaterial({ map: glowT, emissiveMap: glowT, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.25 });
      const fill = (O, t, n, us, doorIdx = -1) => {
        for (let i = 0; i < us.length - 1; i++) {
          const ua = us[i] + PH, ub = us[i + 1] - PH, r = (ub - ua) / 2, uc = (ua + ub) / 2, w = 0.02;
          const at = (u, y) => [O[0] + t[0] * u + n[0] * w, b + y, O[1] + t[1] * u + n[1] * w];
          const quad = (m, u0, u1, y0, y1) => { const g = new T.BufferGeometry(), p = [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)]; g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const me = new T.Mesh(g, m); me.material.side = T.DoubleSide; G.add(me); return me; };
          quad(i === doorIdx ? doorM : glowM, ua, ub, 0, YS);
          // 아치 위 반원 (부채꼴 채광창)
          { const N = 16, pos = [], uv = [], idx = []; const c = at(uc, YS); pos.push(...c); uv.push(0.5, 0);
            for (let k = 0; k <= N; k++) { const a = (Math.PI * k) / N, p = at(uc - Math.cos(a) * r, YS + Math.sin(a) * r); pos.push(...p); uv.push(0.5 - Math.cos(a) * 0.5, Math.sin(a)); if (k) idx.push(0, k, k + 1); }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); fanM.side = T.DoubleSide; G.add(new T.Mesh(g, fanM)); }
          // 흰 문틀 · 문 위 가로대
          const fr = (u0, u1, y0, y1) => { const [x0, , z0] = at(u0, 0), [x1, , z1] = at(u1, 0); const len = Math.hypot(x1 - x0, z1 - z0) || 0.08; lbox(lw, (x0 + x1) / 2, (z0 + z1) / 2, t[0] ? len : 0.1, t[0] ? 0.1 : len, y1 - y0, b + y0); };
          fr(uc - 0.04, uc + 0.04, 0, YS); fr(ua, ub, YS - 0.04, YS + 0.04);
        }
      };
      const fz2 = colZ[0];
      fill([0, fz2], [1, 0], [0, -1], colX, 1);
      if (isDesk) for (const s of [-1, 1]) fill([s * colX[3], 0], [0, 1], [s, 0], [colZ[0], 0, colZ[1]]);
      // 문 앞 깔개 + 문 위 금 등
      { const [x, z] = L(0, fz2 - 0.7); LAMPS.push([x, b + 2.9, z, 0.16]); glowPts.push(x, b + 2.9, z); }
    }
    obsL(-pw / 2 + 0.05, pw / 2 - 0.05, -pd / 2 + 0.05, pd / 2 - 0.05, top + 0.5);
    { const m = new T.Mesh(new T.BoxGeometry(pw, 3.2, pd), M.hit); m.position.set(0, b + 1.6, 0); G.add(m); pickables.push({ mesh: m, kind }); }
    return G;
  }
  // ================= v2 세계: 공통 도우미 =================
  const TICKS = [], HOLES = [], bigPines = [], treeLists = { pine: [], broad: [], cypress: [], willow: [], small: [] };
  // 대리석 난간: (ax,az)→(bx,bz), 바닥 높이 y (또는 함수 yAt(t))
  function balustrade(ax, az, bx, bz, y, opt = {}) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.2) return;
    const tx = (bx - ax) / L, tz = (bz - az) / L, step = opt.step || 1.7, ph = opt.h || 1.0, B = opt.B || marbleB;
    const yAt = typeof y === 'function' ? y : () => y;
    const n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; B.box([x, 0, z], [tx, tz], 0.24, 0.24, ph + 0.12, yAt(t)); B.box([x, 0, z], [tx, tz], 0.3, 0.3, 0.12, yAt(t) + ph + 0.06); }
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, xa = ax + (bx - ax) * t0, za = az + (bz - az) * t0, xb = ax + (bx - ax) * t1, zb = az + (bz - az) * t1, ya = yAt(t0), yb = yAt(t1);
      const nx = -tz * 0.07, nz = tx * 0.07;
      for (const [h0, h1] of [[ph - 0.16, ph], [0.0, 0.16]]) {
        B.quad([xa + nx, ya + h0, za + nz], [xb + nx, yb + h0, zb + nz], [xb + nx, yb + h1, zb + nz], [xa + nx, ya + h1, za + nz], [-tz, 0, tx]);
        B.quad([xa - nx, ya + h0, za - nz], [xb - nx, yb + h0, zb - nz], [xb - nx, yb + h1, zb - nz], [xa - nx, ya + h1, za - nz], [tz, 0, -tx]);
        B.quad([xa - nx, ya + h1, za - nz], [xb - nx, yb + h1, zb - nz], [xb + nx, yb + h1, zb + nz], [xa + nx, ya + h1, za + nz], [0, 1, 0]);
      }
      // 난간 판 (가운데 얇은 판)
      B.quad([xa, ya + 0.16, za], [xb, yb + 0.16, zb], [xb, yb + ph - 0.16, zb], [xa, ya + ph - 0.16, za], [-tz, 0, tx]);
      B.quad([xa, ya + 0.16, za], [xa, ya + ph - 0.16, za], [xb, yb + ph - 0.16, zb], [xb, yb + 0.16, zb], [tz, 0, -tx]);
    }
  }
  // 둥근 난간 (gaps = [[각도, 반폭(rad)]])
  function balRing(cx, cz, r, y, gaps = [], opt = {}) {
    const n = Math.max(12, Math.round((Math.PI * 2 * r) / 1.7));
    const inGap = (a) => gaps.some(([g, w]) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < w);
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2; if (inGap(a0) || inGap(a1)) continue;
      balustrade(cx + Math.cos(a0) * r, cz + Math.sin(a0) * r, cx + Math.cos(a1) * r, cz + Math.sin(a1) * r, y, { step: 9, ...opt });
    }
  }
  // 둥근 지붕 (천단 · 정자): 오목한 곡선을 돌린 것, seg = 8 이면 팔각
  function roundRoof(r, h, opt = {}) {
    const seg = opt.seg ?? 40, n = 12, pts = [], drop = opt.drop ?? r * 0.05;
    pts.push(new T.Vector2(r + 0.05, -drop));
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new T.Vector2(Math.max(0.02, r * (1 - t)), h * Math.pow(t, 1.55))); }
    const g = new T.LatheGeometry(pts, seg), uv = g.attributes.uv, circ = Math.PI * 2 * r, sl = Math.hypot(r, h);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * circ / 2.2, uv.getY(i) * sl / 2.2);
    return g;
  }
  const meshAdd = (geo, mat, x, y, z, parent = scene, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  // 중국식 전각: 기둥 둘레 · 회벽 + 창살 · 단청 띠 · 지붕(겹처마 가능)
  function hall(cx, cz, w, d, ch, y0, o = {}) {
    const t0 = [1, 0], bay = o.bay || 3.4, nx = Math.max(1, Math.round(w / bay)), nz = Math.max(1, Math.round(d / bay)), mat = o.mat || 'roofY', cr = o.colR || 0.26;
    for (let i = 0; i <= nx; i++) for (const z of [cz - d / 2, cz + d / 2]) redB.box([cx - w / 2 + (i * w) / nx, 0, z], t0, cr * 2, cr * 2, ch, y0);
    for (let j = 1; j < nz; j++) for (const x of [cx - w / 2, cx + w / 2]) redB.box([x, 0, cz - d / 2 + (j * d) / nz], t0, cr * 2, cr * 2, ch, y0);
    if (!o.open) {
      const iw = w - (o.inset ?? 1.6), id = d - (o.inset ?? 1.6);
      plasterB.box([cx, 0, cz], t0, iw, id, ch - 0.2, y0);
      const y1 = y0 + 0.5, y2 = y0 + ch - 0.9;
      for (const s of [-1, 1]) { const z = cz + s * (id / 2 + 0.02); latB.quad([cx - iw / 2 + 0.3, y1, z], [cx + iw / 2 - 0.3, y1, z], [cx + iw / 2 - 0.3, y2, z], [cx - iw / 2 + 0.3, y2, z], [0, 0, s]); }
      if (o.latSides) for (const s of [-1, 1]) { const x = cx + s * (iw / 2 + 0.02); latB.quad([x, y1, cz - id / 2 + 0.3], [x, y1, cz + id / 2 - 0.3], [x, y2, cz + id / 2 - 0.3], [x, y2, cz - id / 2 + 0.3], [s, 0, 0]); }
    }
    for (const s of [-1, 1]) { dancB.box([cx, 0, cz + s * d / 2], t0, w + 0.7, 0.62, 0.7, y0 + ch - 0.7); dancB.box([cx + s * w / 2, 0, cz], [0, 1], d + 0.7, 0.62, 0.7, y0 + ch - 0.7); }
    darkB.box([cx, 0, cz], t0, w + 0.9, d + 0.9, 0.3, y0 + ch);
    const over = o.over ?? 2.4, top = y0 + ch + 0.3;
    if (o.double) {
      roofParts.push({ geo: roofGeo(w + over * 2, d + over * 2, o.h1 || 3.2, { tMax: 0.44, lift: o.lift || 1.2 }), x: cx, y: top, z: cz, mat });
      const dw = w * 0.78, dd = d * 0.72, dh = o.dh || 2.6;
      plasterB.box([cx, 0, cz], t0, dw, dd, dh, top + 0.4);
      for (const s of [-1, 1]) { const z = cz + s * (dd / 2 + 0.02); latB.quad([cx - dw / 2 + 0.3, top + 0.7, z], [cx + dw / 2 - 0.3, top + 0.7, z], [cx + dw / 2 - 0.3, top + dh - 0.4, z], [cx - dw / 2 + 0.3, top + dh - 0.4, z], [0, 0, s]); }
      for (const s of [-1, 1]) dancB.box([cx, 0, cz + s * dd / 2], t0, dw + 0.4, 0.5, 0.5, top + dh - 0.1);
      const uw = dw + over * 1.6, ud = dd + over * 1.6, uh = o.h2 || Math.min(uw, ud) * 0.42;
      roofParts.push({ geo: roofGeo(uw, ud, uh, { ridge: o.ridge ?? Math.max(0, uw - ud) * 0.9, lift: (o.lift || 1.2) * 0.9 }), x: cx, y: top + dh + 0.3, z: cz, mat });
      if (o.ridgeDeco !== false) ridgeDeco(cx, cz, o.ridge ?? Math.max(0, uw - ud) * 0.9, top + dh + 0.3 + uh, mat, 0);
      return top + dh + 0.3 + uh;
    }
    const rw = w + over * 2, rd = d + over * 2, rh = o.h || Math.min(rw, rd) * 0.36;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge: o.ridge ?? Math.max(0, rw - rd) * 0.9, lift: o.lift || 0.9 }), x: cx, y: top, z: cz, mat });
    if (o.ridgeDeco) ridgeDeco(cx, cz, o.ridge ?? Math.max(0, rw - rd) * 0.9, top + rh, mat, 0);
    return top + rh;
  }
  // 용마루 + 양 끝 치미
  function ridgeDeco(cx, cz, len, y, mat, ry) {
    const B = mat === 'roofB' ? tileBB : tileYB, t = [Math.cos(ry), -Math.sin(ry)];
    B.box([cx, 0, cz], t, Math.max(0.6, len), 0.55, 0.55, y - 0.25);
    for (const s of [-1, 1]) { const x = cx + t[0] * s * len / 2, z = cz + t[1] * s * len / 2; B.box([x, 0, z], t, 0.7, 0.6, 1.5, y - 0.1); B.box([x - t[0] * s * 0.3, 0, z - t[1] * s * 0.3], t, 0.5, 0.5, 0.6, y + 1.3); }
  }
  // 팔각/둥근 정자
  function roundPavilion(x, z, r, ch, y0, o = {}) {
    const n = o.n || 8, t0 = [1, 0];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; redB.box([x + Math.cos(a) * r, 0, z + Math.sin(a) * r], t0, 0.34, 0.34, ch, y0); circ(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.24, y0 + ch); }
    const band = new T.Mesh(new T.CylinderGeometry(r + 0.15, r + 0.15, 0.55, n, 1, true), danMat(n * 2)); band.position.set(x, y0 + ch - 0.3, z); band.rotation.y = Math.PI / n; scene.add(band);
    marbleB.box([x, 0, z], t0, r * 2 + 1.4, r * 2 + 1.4, 0.3, y0 - 0.3);
    const g = roundRoof(r + (o.over || 1.4), o.h || r * 0.9, { seg: n }); const m = meshAdd(g, M[o.mat || 'roofG'], x, y0 + ch, z); m.rotation.y = Math.PI / n;
    const fin = meshAdd(new T.SphereGeometry(0.32, 10, 8), M.gold, x, y0 + ch + (o.h || r * 0.9) + 0.2, z); void fin;
  }
  let danCache = {};
  function danMat(rep) { if (danCache[rep]) return danCache[rep]; const t = M.dancheong.map.clone(); t.needsUpdate = true; t.repeat.set(rep, 1); return (danCache[rep] = new T.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0x0a1416, emissiveIntensity: 0.4, side: T.DoubleSide })); }
  // 물: 수면 · 바닥 · 둑벽 · 둘레 돌 띠 (pts = 다각형, isl = [[x,z,r]] 섬)
  function waterBody(pts, o = {}) {
    const lvl = o.y ?? -0.45, depth = o.depth ?? 1.5, rim = o.rim ?? 2.2;
    const shp = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
    for (const [ix, iz, ir] of o.isl || []) { const h = new T.Path(); h.absarc(ix, -iz, ir, 0, Math.PI * 2, true); shp.holes.push(h); }
    const wg = new T.ShapeGeometry(shp, 24); wg.rotateX(-Math.PI / 2);
    const wm = meshAdd(wg, M.water, 0, lvl, 0, scene, false); wm.name = 't5-water';
    const bg = new T.ShapeGeometry(new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))), 12); bg.rotateX(-Math.PI / 2); meshAdd(bg, M.basin, 0, lvl - depth, 0, scene, false);
    let area = 0; for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; area += x0 * z1 - x1 * z0; }
    const sgn = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length], L = Math.hypot(x1 - x0, z1 - z0) || 1, tx = (x1 - x0) / L, tz = (z1 - z0) / L;
      const ox = tz * sgn, oz = -tx * sgn;
      stoneB.quad([x0, lvl - depth, z0], [x1, lvl - depth, z1], [x1, 0.04, z1], [x0, 0.04, z0], [-ox, 0, -oz]);
      const [p0, p1] = [pts[(i - 1 + pts.length) % pts.length], pts[(i + 2) % pts.length]];
      const ext = 0.15; void p0; void p1;
      (o.rimB || granB).quad([x0 - tx * ext, 0.035, z0 - tz * ext], [x1 + tx * ext, 0.035, z1 + tz * ext], [x1 + tx * ext + ox * rim, 0.035, z1 + tz * ext + oz * rim], [x0 - tx * ext + ox * rim, 0.035, z0 - tz * ext + oz * rim], [0, 1, 0]);
      if (o.curb !== false) marbleB.box([(x0 + x1) / 2 + ox * 0.18, 0, (z0 + z1) / 2 + oz * 0.18], [tx, tz], L + 0.05, 0.36, 0.28, 0.0);
    }
    for (const [ix, iz, ir] of o.isl || []) {
      const cg = new T.CylinderGeometry(ir, ir, depth + 0.5, 40, 1, true); const cm = meshAdd(cg, M.stone, ix, lvl - depth + (depth + 0.5) / 2, iz, scene, false); void cm;
      const top = new T.CircleGeometry(ir, 40); top.rotateX(-Math.PI / 2); meshAdd(top, terrainMat || (terrainMat = terrainMaterial(true)), ix, 0.0, iz, scene, false).geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(top.attributes.position.count).fill(0).flatMap(() => [0.36, 0.46, 0.22]), 3));
      const rg = new T.RingGeometry(ir - 1.3, ir + 0.05, 40); rg.rotateX(-Math.PI / 2); const uv = rg.attributes.uv, ps = rg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 4.8, ps.getZ(i) / 4.8); meshAdd(rg, M.granite, ix, 0.04, iz, scene, false);
    }
    return addWater({ pts, isl: o.isl, y: lvl });
  }
  // 이름판 기둥 + 누르면 설명
  // 안내 표지판: 일본식 고찰(高札) 모양 (2026-12-11 태현님 요청: 중국 테마 붉은 · 금 간판과 다르게)
  // 비바람에 바랜 삼나무 기둥 2개 + 돌 받침, 맨나무 판(나뭇결 · 판 이음매)에 먹색 붓글씨체 글자, 검은 나무 테, 위에 작은 기와 지붕
  let signMats = null;
  // 나무 수관이 들어오면 안 되는 곳 [x0, x1, z0, z1, 높이] (표지판 등)
  const TREE_BLOCK = [];
  function signMatsGet() {
    if (signMats) return signMats;
    const grain = (g, w, h, base, dark, n) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const y = Math.random() * h, a = 0.05 + Math.random() * 0.12; g.strokeStyle = 'rgba(' + dark + ',' + a + ')'; g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.012 + i) * 3 + (Math.random() - 0.5) * 2); g.stroke(); } };
    const postTex = canvasTex(256, 256, (g, w, h) => grain(g, w, h, '#5b4535', '30,20,12', 70));
    signMats = { post: new T.MeshStandardMaterial({ map: postTex, roughness: 0.85, metalness: 0 }) };
    return signMats;
  }
  function signBoardTex(textArr) {
    return canvasTex(1024, 300, (g, w, h) => {
      const txt = textArr[langIdx()] || textArr[0];
      let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#d7bc93'); bg.addColorStop(0.5, '#c9aa7c'); bg.addColorStop(1, '#bb9a6c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      // 나뭇결 (가로) + 옹이 2개
      for (let i = 0; i < 90; i++) { const y = r() * h, a = 0.04 + r() * 0.1; g.strokeStyle = 'rgba(90,60,30,' + a + ')'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * 0.01 + i * 1.7) * 4 * r() + Math.sin(x * 0.003 + i) * 3); g.stroke(); }
      for (const [kx, ky] of [[w * 0.12, h * 0.7], [w * 0.86, h * 0.28]]) { for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(100,62,30,' + (0.22 - k * 0.03) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, 8 + k * 7, 4 + k * 3, 0, 0, Math.PI * 2); g.stroke(); } }
      // 판 이음매 2줄
      for (const y of [h / 3, (2 * h) / 3]) { g.fillStyle = 'rgba(60,38,20,.35)'; g.fillRect(0, y - 1.5, w, 3); g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(0, y + 1.5, w, 2); }
      // 비바람에 바랜 가장자리
      const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(50,30,15,.38)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      // 먹 글씨 (붓글씨 느낌 명조체)
      const fam = '"Nanum Myeongjo", "Noto Serif KR", "Noto Serif JP", "Batang", "Yu Mincho", serif';
      let fs = h * 0.46; g.font = '800 ' + fs + 'px ' + fam; while (g.measureText(txt).width > w * 0.86 && fs > 18) { fs -= 2; g.font = '800 ' + fs + 'px ' + fam; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(20,14,10,.18)'; g.fillText(txt, w / 2 + 2, h / 2 + 4);
      g.fillStyle = '#1c140e'; g.fillText(txt, w / 2, h / 2 + 2);
    });
  }
  function signPost(x, z, ry, key) {
    for (const { door: [dx, dz, dry] } of MEMORIAL_HALLS.SG) { const c = Math.cos(dry), s = Math.sin(dry), u = (x - dx) * c - (z - dz) * s, w = (x - dx) * s + (z - dz) * c; if (Math.abs(u) < 5.5 && w > -2 && w < 7) { const du = (u < 0 ? -5.5 : 5.5) - u; x += c * du; z -= s * du; } } // (2026-12-22) 추모관 금빛 대문 앞이면 간판을 옆으로 비킴 (두리안 극장 · 슈퍼트리 숲 간판이 문 기둥과 겹치던 것)
    if (XF.on) { XF.signs.push([x, z, ry, key]); return; }
    const SM = signMatsGet(), t = [Math.cos(ry), -Math.sin(ry)], BW = 2.6, BH = BW * 300 / 1024, BY = 2.05;
    const G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ry; G.name = 't6-sign'; scene.add(G);
    // 기둥 · 테 · 가로대 (지역 좌표, 한 덩어리)
    const parts = [], bx = (w, h, d, px, py, pz) => { const b = new T.BoxGeometry(w, h, d); b.translate(px, py, pz); parts.push(b.index ? b.toNonIndexed() : b); };
    for (const s of [-1, 1]) { bx(0.17, 2.95, 0.17, s * (BW / 2 + 0.16), 1.475, 0); bx(0.2, 0.05, 0.2, s * (BW / 2 + 0.16), 2.97, 0); }
    bx(BW + 0.12, 0.08, 0.16, 0, BY + BH / 2 + 0.04, 0); bx(BW + 0.12, 0.08, 0.16, 0, BY - BH / 2 - 0.04, 0);
    bx(BW + 0.7, 0.1, 0.2, 0, 2.78, 0); bx(BW + 0.32, 0.09, 0.12, 0, 1.25, 0);
    const wm = new T.Mesh(mergeSimple(parts), SM.post); wm.castShadow = true; wm.receiveShadow = true; G.add(wm);
    // 판 (앞뒤로 글자)
    const tx = signBoardTex(TXT2[key]); LANG_REDRAW.push(tx.userData.redraw); tx.anisotropy = 8;
    const bm = new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.85 });
    const bd = new T.Mesh(new T.BoxGeometry(BW, BH, 0.06), [SM.post, SM.post, SM.post, SM.post, bm, bm]); bd.position.y = BY; G.add(bd);
    // 작은 기와 지붕 + 용마루
    roofParts.push({ geo: roofGeo(BW + 1.0, 0.95, 0.34, { lift: 0.1, seg: 3 }), x, y: 2.84, z, ry, mat: 'roofK' });
    { const rd = new T.Mesh(new T.BoxGeometry(BW + 0.1, 0.09, 0.12), M.black); rd.position.y = 3.2; G.add(rd); }
    // 돌 받침
    for (const s of [-1, 1]) stoneB.box([x + t[0] * s * (BW / 2 + 0.16), 0, z + t[1] * s * (BW / 2 + 0.16)], t, 0.36, 0.36, 0.22, 0);
    pickables.push({ mesh: bd, kind: 'info', key });
    { const hx = BW / 2 + 0.35, hz = 0.45, c = Math.abs(Math.cos(ry)), sN = Math.abs(Math.sin(ry)), ex = hx * c + hz * sN, ez = hx * sN + hz * c; TREE_BLOCK.push([x - ex, x + ex, z - ez, z + ez, 3.4]); }
    circ(x - t[0] * (BW / 2 + 0.16), z - t[1] * (BW / 2 + 0.16), 0.22, 3); circ(x + t[0] * (BW / 2 + 0.16), z + t[1] * (BW / 2 + 0.16), 0.22, 3);
  }
  function infoBox(key, x, y, z, w, h, d) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); scene.add(m); pickables.push({ mesh: m, kind: 'info', key }); }
  // ================= 일본: 재질 · 도우미 =================
  const ishiB = new GB(3.2), blackB = new GB(1.4), verB = new GB(1.2), gravelB = new GB(3), goldLB = new GB(1), kawaraB = new GB(1.1), winB = new GB(1), woodLB = new GB(1.4), bronzeB = new GB(1), bambooB = new GB(1);
  const towerRB = new GB(4), towerWB = new GB(4);
  const fBlack = new GB(1.4), fKawara = new GB(1.1), fWin = new GB(1);
  // 지붕 아래(전각 안)에는 눈 · 꽃잎이 보이지 않게: [x0, x1, z0, z1, 지붕 높이]
  const ROOF_HIDE = [];
  const roofHid = (x, y, z) => { for (const r of ROOF_HIDE) if (x > r[0] && x < r[1] && z > r[2] && z < r[3] && y < r[4]) return true; return false; };
  const NOTREE = [], SAKURA = [], SAKURA_FAR = [], FIR_NEAR = [], DEER = [], BAMBOO = [];
  const XF = { on: false, signs: [] };
  const rockLumps = [], rockParts = { p: [], c: [] }, karstPeaks = [];
  const flowerPts = [];
  const FLORA = [], _fpX = [], _fpCloud = [], _fpArch = []; // (2026-12-17 화단 실사화) 화단 목록 · 예전 점 꽃 자리(난수 순서 유지용)
  // 이시가키(돌 성벽) 질감: 크기가 다른 돌을 줄줄이 쌓은 모양 (가로로 이어짐)
  function ishigakiTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#2e2b27'; g.fillRect(0, 0, w, h);
      let y = 0; const rows = [];
      while (y < h) { let rh = 30 + Math.random() * 34; if (h - (y + rh) < 30) rh = h - y; rows.push([y, rh]); y += rh; }
      for (const [y0, rh] of rows) {
        let x = -Math.random() * 60;
        while (x < w) {
          const sw = 46 + Math.random() * 82, l = 38 + Math.random() * 24, s = 5 + Math.random() * 12, hu = 26 + Math.random() * 16;
          const J = Array.from({ length: 8 }, () => (Math.random() - 0.5) * 7);
          for (const ox of [0, -w, w]) {
            const xa = x + ox; if (xa > w || xa + sw < 0) continue;
            const gr = g.createLinearGradient(0, y0, 0, y0 + rh); gr.addColorStop(0, `hsl(${hu},${s}%,${l + 9}%)`); gr.addColorStop(1, `hsl(${hu},${s}%,${l - 10}%)`);
            g.fillStyle = gr; g.beginPath(); g.moveTo(xa + 3 + J[0], y0 + 3 + J[1]); g.lineTo(xa + sw - 3 + J[2], y0 + 3 + J[3]); g.lineTo(xa + sw - 3 + J[4], y0 + rh - 3 + J[5]); g.lineTo(xa + 3 + J[6], y0 + rh - 3 + J[7]); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.stroke();
          }
          x += sw;
        }
      }
      for (let k = 0; k < 9000; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
  }
  // 성 창문 (검은 창틀 + 세로 살 + 안쪽 따뜻한 불빛)
  function jwinTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#1b1917'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 14, 0, h - 14); gr.addColorStop(0, '#f0b464'); gr.addColorStop(1, '#a8642a'); g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 28);
      g.fillStyle = '#1b1917'; for (let k = 1; k < 6; k++) g.fillRect(14 + k * (w - 28) / 6 - 3, 14, 6, h - 28);
    });
  }
  // ================= 일본 건물 고급 재질 (2026-12-12 태현님 요청: 일본 건물 전체 퀄리티를 고급스럽게) =================
  //   이부시 기와(은빛 둥근 기와 + 돌출감 + 살짝 쌓인 눈) · 회벽 흙손 결 · 검은 판자벽(시타미이타) · 금박 칸 · 옻칠 주홍 · 나뭇결 · 이시가키 돌출감
  const LX = (() => { const P = new Float32Array(65536); for (let i = 0; i < P.length; i++) P[i] = Math.random(); const at = (a, b, per) => P[(((b % per) + per) % per) * 256 + (((a % per) + per) % per)];
    const vn = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), u0 = x - xi, v0 = y - yi, u = u0 * u0 * (3 - 2 * u0), v = v0 * v0 * (3 - 2 * v0); return (at(xi, yi, per) * (1 - u) + at(xi + 1, yi, per) * u) * (1 - v) + (at(xi, yi + 1, per) * (1 - u) + at(xi + 1, yi + 1, per) * u) * v; };
    const fbm = (x, y, per, oct = 4) => { let a = 0, s = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { a += vn(x * f, y * f, per * f) * s; n += s; s *= 0.5; f *= 2; } return a / n; };
    return { fbm }; })();
  function lxTex(W, H, fill, srgb = true) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const id = g.createImageData(W, H); const Hm = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = fill(x, y); const i = (y * W + x) * 4; id.data[i] = r[0]; id.data[i + 1] = r[1]; id.data[i + 2] = r[2]; id.data[i + 3] = 255; Hm[y * W + x] = r[3] || 0; }
    g.putImageData(id, 0, 0); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.userData.H = Hm; t.userData.W = W; t.userData.Hh = H; return t;
  }
  function lxNrm(Hm, W, H, str = 2.5) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const id = g.createImageData(W, H), d = id.data;
    const at = (x, y) => Hm[((y + H) % H) * W + ((x + W) % W)];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * str, dy = (at(x, y + 1) - at(x, y - 1)) * str, L = Math.hypot(dx, dy, 1), i = (y * W + x) * 4; d[i] = (-dx / L * 0.5 + 0.5) * 255; d[i + 1] = (dy / L * 0.5 + 0.5) * 255; d[i + 2] = (1 / L * 0.5 + 0.5) * 255; d[i + 3] = 255; }
    g.putImageData(id, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
  }
  function lxNrmCanvas(cv, str = 3) { const g = cv.getContext('2d'), W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, Hm = new Float32Array(W * H); for (let i = 0; i < W * H; i++) Hm[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; return lxNrm(Hm, W, H, str); }
  // 이부시 기와: 둥근 수키와 7줄 × 기와 단 8줄 (2.2m 반복) · 은빛 광택
  function kawaraLux() {
    const W = 512, NC = 7, NR = 8, tone = Array.from({ length: NC * NR }, () => 0.86 + Math.random() * 0.24);
    return lxTex(W, W, (x, y) => {
      const cx = (x / W) * NC, cy = (y / W) * NR, ci = Math.floor(cx), ri = Math.floor(cy), fx = cx - ci, fy = cy - ri;
      const rx = (fx - 0.5) / 0.2, rib = Math.abs(rx) < 1 ? Math.sqrt(1 - rx * rx) : 0;
      const q = Math.abs(rx) < 1 ? 0 : Math.min(1, (Math.abs(fx - 0.5) - 0.2) / 0.3), pan = -0.16 * q * q;
      const h = rib * 0.8 + pan + fy * 0.24, n = LX.fbm(x / 24, y / 24, 21, 3);
      let v = (0.36 + 0.2 * rib + 0.14 * fy + (n - 0.5) * 0.14) * tone[ri * NC + ci];
      if (fy < 0.07) v *= 0.55 + fy * 5; // 위 기와가 덮는 그림자
      if (rib > 0) v += Math.pow(Math.max(0, 1 - Math.abs(rx + 0.3) * 2.0), 3) * 0.28; // 수키와 윗면 은빛 반사
      return [v * 200, v * 208, v * 222, h];
    });
  }
  // 회벽: 아주 옅은 흙손 결 + 미세한 얼룩
  function plasterLux() {
    return lxTex(512, 512, (x, y) => { const n = LX.fbm(x / 64, y / 64, 8, 4), s = LX.fbm(x / 90, y / 7, 6, 3), v = 0.94 + (n - 0.5) * 0.07 + (s - 0.5) * 0.04; return [v * 242, v * 238, v * 230, n * 0.35 + s * 0.25]; });
  }
  // 검은 판자벽 (가로 판자 겹침 + 세로 누름대 2줄, 1.4m 반복)
  function itabariLux() {
    const W = 256;
    return lxTex(W, W, (x, y) => {
      const fy = ((y / W) * 6) % 1, bat = Math.abs(((x / W) * 2) % 1 - 0.5) < 0.035, g = LX.fbm(x / 40, y / 3, 6, 3);
      let v = 0.13 + fy * 0.05 + (g - 0.5) * 0.05; if (fy > 0.93) v *= 0.55; let h = fy * 0.35;
      if (bat) { v = 0.17 + (g - 0.5) * 0.04; h = 0.7; }
      return [v * 255, v * 238, v * 222, h];
    });
  }
  // 금박: 작은 금박 칸 8×8 (조금씩 다른 빛) + 가는 이음매
  function goldLeafLux() {
    const W = 256, N = 8, tone = Array.from({ length: N * N }, () => 0.9 + Math.random() * 0.16);
    return lxTex(W, W, (x, y) => { const cx = (x / W) * N, cy = (y / W) * N, fx = cx % 1, fy = cy % 1, seam = fx < 0.025 || fy < 0.025, wr = LX.fbm(x / 10, y / 10, 26, 2); let v = tone[Math.floor(cy) * N + Math.floor(cx)] + (wr - 0.5) * 0.08; if (seam) v *= 0.84; return [Math.min(255, v * 255), Math.min(255, v * 246), Math.min(255, v * 228), wr * 0.4 + (seam ? -0.2 : 0)]; });
  }
  // 옻칠 · 나뭇결 (색은 원래 재질 색을 그대로 쓰고 결만 얹음)
  function lacquerLux() { return lxTex(256, 256, (x, y) => { const n = LX.fbm(x / 50, y / 50, 5, 4), v = 0.93 + (n - 0.5) * 0.12; return [v * 255, v * 255, v * 255, n * 0.25]; }); }
  function grainLux() { return lxTex(256, 256, (x, y) => { const g = LX.fbm(x / 5, y / 90, 51, 4), r = Math.sin((x / 256) * Math.PI * 18 + g * 9) * 0.5 + 0.5, v = 0.78 + r * 0.16 + (g - 0.5) * 0.18; return [v * 255, v * 246, v * 236, r * 0.4 + g * 0.3]; }); }
  // 지붕 윗면에만 살짝 쌓인 눈 (위를 향한 면 · 얼룩덜룩하게)
  function snowDust(m) { void m; }
  function snowDustOld(mat, amt = 0.7, rib = 1) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uSnowAmt = { value: amt }; sh.uniforms.uSnowRib = { value: rib };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP; varying vec3 vSnN;').replace('#include <project_vertex>', '#include <project_vertex>\nvSnP = (modelMatrix * vec4(transformed, 1.0)).xyz; vSnN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP; varying vec3 vSnN; uniform float uSnowAmt; uniform float uSnowRib;\nfloat snH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nfloat snN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(snH(i), snH(i + vec2(1, 0)), f.x), mix(snH(i + vec2(0, 1)), snH(i + vec2(1, 1)), f.x), f.y); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat snUp = smoothstep(0.42, 0.86, abs(vSnN.y) * step(0.0, vSnN.y));\nfloat snV = snN(vSnP.xz * 1.7) * 0.5 + snN(vSnP.xz * 5.3) * 0.3 + snN(vSnP.xz * 13.0) * 0.2;\nfloat snC = snUp * (0.62 + 0.38 * smoothstep(0.3, 0.72, snV)) * uSnowAmt;\n#ifdef USE_MAP\nfloat snRib = 1.0 - smoothstep(0.1, 0.19, abs(fract(vMapUv.x * 7.0) - 0.5)); snC *= 1.0 - 0.85 * snRib * uSnowRib;\n#endif\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.92, 0.96), snC);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.85, snC);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, snC);');
    };
    mat.customProgramCacheKey = () => 'snowdust' + amt + '_' + rib;
  }
  // 성 창 (검은 옻칠 창틀 + 가는 금테 + 살 + 안쪽 장지 불빛, 2026-12-12 고급화)
  function jwinLux() {
    const W = 256;
    return lxTex(W, W, (x, y) => {
      const fx = x / W, fy = y / W, fr = 0.1, gl = 0.125;
      const inF = fx < fr || fx > 1 - fr || fy < fr || fy > 1 - fr;
      if (inF) { const e = Math.min(fx, 1 - fx, fy, 1 - fy), hl = fy < 0.04 ? 1.4 : 1; const v = (0.09 + e * 0.25) * hl; return [v * 255, v * 236, v * 220, 0.8]; }
      if (fx < gl || fx > 1 - gl || fy < gl || fy > 1 - gl) return [236, 186, 84, 0.6];
      const bx = ((fx - gl) / (1 - 2 * gl)) * 6, bf = bx % 1;
      if (bf < 0.16 || bf > 0.94) { const v = bf < 0.05 ? 0.3 : 0.12; return [v * 255, v * 230, v * 205, 0.5]; }
      const t = (fy - gl) / (1 - 2 * gl), sh = t < 0.22 ? 0.55 + t * 2 : 1, n = LX.fbm(x / 9, y / 9, 28, 2);
      const r = (240 - t * 70) * sh * (0.95 + n * 0.1), g = (176 - t * 70) * sh * (0.95 + n * 0.1), b = (96 - t * 50) * sh;
      return [r, g, b, 0];
    });
  }
  function luxJP() {
    try {
      { const t = kawaraLux(); const m = M.roofK; m.map = t; m.normalMap = lxNrm(t.userData.H, 512, 512, 6); m.normalScale = new T.Vector2(1.1, 1.1); m.color.set(0xffffff); m.roughness = 0.36; m.metalness = 0.34; m.envMapIntensity = 1.15; m.emissive.set(0x0a0c10); m.emissiveIntensity = 0.3; snowDust(m, 0.55); m.needsUpdate = true; }
      if (M.roofS) { snowDust(M.roofS, 0.45, 0); M.roofS.needsUpdate = true; }
      { const t = plasterLux(); M.plaster.map = t; M.plaster.normalMap = lxNrm(t.userData.H, 512, 512, 1.6); M.plaster.normalScale = new T.Vector2(0.5, 0.5); M.plaster.roughness = 0.8; M.plaster.needsUpdate = true; if (M.soffitW) { M.soffitW.map = t; M.soffitW.needsUpdate = true; } }
      { const t = itabariLux(); M.black.map = t; M.black.normalMap = lxNrm(t.userData.H, 256, 256, 5); M.black.color.set(0xffffff); M.black.roughness = 0.42; M.black.metalness = 0.05; M.black.envMapIntensity = 0.9; M.black.needsUpdate = true; }
      { const t = goldLeafLux(); for (const m of [M.goldLeaf]) { m.map = t; m.normalMap = lxNrm(t.userData.H, 256, 256, 1.2); m.normalScale = new T.Vector2(0.35, 0.35); m.roughness = 0.2; m.metalness = 0.95; m.envMapIntensity = 1.35; m.needsUpdate = true; } }
      { const t = lacquerLux(); for (const m of [M.ver, M.verLit]) { m.map = t; m.roughness = 0.34; m.envMapIntensity = 1.1; m.needsUpdate = true; } M.gold.roughness = 0.24; M.gold.envMapIntensity = 1.3; M.goldD && (M.goldD.roughness = 0.24); }
      { const t = grainLux(); for (const m of [M.wood, M.woodL, M.soffitD]) { if (!m) continue; m.map = t; m.normalMap = lxNrm(t.userData.H, 256, 256, 2.2); m.normalScale = new T.Vector2(0.45, 0.45); m.needsUpdate = true; } }
      { const t = jwinLux(); M.jwin.map = t; M.jwin.emissiveMap = t; M.jwin.emissiveIntensity = 0.62; M.jwin.roughness = 0.4; M.jwin.needsUpdate = true; }
      { const cv = M.ishi.map && M.ishi.map.image; if (cv && cv.getContext) { M.ishi.normalMap = lxNrmCanvas(cv, 4); M.ishi.normalScale = new T.Vector2(1.2, 1.2); M.ishi.needsUpdate = true; } }
    } catch (e) { console.warn('[theme7] lux materials', e); }
  }
  // 지붕 네 귀: 금 귀장식 + 큰 지붕에는 풍탁(바람 종)
  function roofLux(list, GBd, BBd) {
    for (const r of list) {
      if ((r.mat && r.mat !== 'roofK') || !r.geo) continue;
      const pa = r.geo.attributes.position; let best = -1, bx = 0, by = 0, bz = 0;
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), s = Math.abs(x) + Math.abs(z); if (s > best) { best = s; bx = Math.abs(x); bz = Math.abs(z); by = pa.getY(i); } }
      if (Math.min(bx, bz) < 1.6) continue;
      const cs = Math.cos(r.ry || 0), sn = Math.sin(r.ry || 0), big = Math.min(bx, bz) > 2.6;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const lx = a * bx, lz = b * bz, ox = lx * cs + lz * sn, oz = -lx * sn + lz * cs, L = Math.hypot(ox, oz) || 1, dx = ox / L, dz = oz / L, wx = r.x + ox, wz = r.z + oz, wy = r.y + by;
        GBd.box([wx - dx * 0.12, 0, wz - dz * 0.12], [dx, dz], 0.55, 0.3, 0.2, wy - 0.16);
        if (big && BBd && r.bell) { const hx = wx - dx * 0.35, hz = wz - dz * 0.35; BBd.box([hx, 0, hz], [dx, dz], 0.05, 0.05, 0.5, wy - 0.62); BBd.box([hx, 0, hz], [dx, dz], 0.24, 0.24, 0.36, wy - 0.98); GBd.box([hx, 0, hz], [dx, dz], 0.08, 0.3, 0.18, wy - 1.2); }
      }
    }
  }
  function materialsJP() {
    M.roofK = new T.MeshStandardMaterial({ map: tileTex('#8c949e', '#4b5159', '#2b2f35'), roughness: 0.42, metalness: 0.12, side: T.DoubleSide, emissive: 0x0b0d12, emissiveIntensity: 0.35 });
    M.roofS = new T.MeshStandardMaterial({ map: tileTex('#7a5a44', '#43301f', '#2a1c12'), roughness: 0.8, side: T.DoubleSide });
    M.plaster = new T.MeshStandardMaterial({ map: noiseTex('#ece7dc', ['#e2ddd2', '#f4f1ea', '#d8d2c6'], 1400, 256, 1, 1), roughness: 0.88, emissive: 0x2c2822, emissiveIntensity: 0.4 });
    M.black = new T.MeshStandardMaterial({ color: 0x23201d, roughness: 0.62 });
    M.ver = new T.MeshStandardMaterial({ color: 0xcf3b1c, roughness: 0.5, emissive: 0x3a0a04, emissiveIntensity: 0.5 });
    M.verLit = new T.MeshStandardMaterial({ color: 0xd8401c, roughness: 0.45, emissive: 0xb02a0c, emissiveIntensity: 0.85 });
    M.goldLeaf = new T.MeshStandardMaterial({ color: 0xf2c552, roughness: 0.22, metalness: 0.92, emissive: 0x7a5410, emissiveIntensity: 0.55 });
    M.ishi = new T.MeshStandardMaterial({ map: ishigakiTex(), roughness: 0.95, emissive: 0x17140f, emissiveIntensity: 0.45 });
    M.gravel = new T.MeshStandardMaterial({ map: noiseTex('#a9a59b', ['#94908a', '#bdb9ae', '#7f7b74', '#cac6bb'], 5000, 256, 1, 1), roughness: 1 });
    M.woodL = new T.MeshStandardMaterial({ color: 0x6b4a30, roughness: 0.7 });
    M.jwin = new T.MeshStandardMaterial({ map: jwinTex(), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.55 }); M.jwin.emissiveMap = M.jwin.map;
    { const t = shojiTex(); M.lattice2 = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffd8a0, emissiveIntensity: 0.6, roughness: 0.8 }); }
    M.onsen = new T.MeshStandardMaterial({ color: 0x5c9c9a, roughness: 0.12, emissive: 0x123a3a, emissiveIntensity: 0.7, transparent: true, opacity: 0.92 });
    M.dancheong = new T.MeshStandardMaterial({ color: 0x3a2a20, roughness: 0.7 });
    M.bamboo = new T.MeshStandardMaterial({ color: 0x8aa860, roughness: 0.6 });
    M.neon = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: true });
    M.towerR = new T.MeshStandardMaterial({ color: 0xd8401c, roughness: 0.5, emissive: 0x6a1806, emissiveIntensity: 0.9 });
    M.towerW = new T.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.5, emissive: 0x4a4038, emissiveIntensity: 0.7 });
    M.stoneR = M.stoneDark;
    // 두꺼운 처마용 (양면): 흰 처마 밑(천수각) · 나무 처마 밑(금각사) · 처마 끝 금선
    M.soffitW = M.plaster.clone(); M.soffitW.side = T.DoubleSide; M.soffitW.color.setRGB(0.8, 0.79, 0.77); M.soffitW.emissiveIntensity = 0.22;
    M.soffitD = new T.MeshStandardMaterial({ color: 0x4a3322, roughness: 0.75, side: T.DoubleSide, emissive: 0x120a05, emissiveIntensity: 0.4 });
    M.goldD = M.gold.clone(); M.goldD.side = T.DoubleSide;
    M.roofG = M.roofK; M.roofY = M.roofK; M.roofB = M.roofK; M.tileY = M.roofK; M.tileB = M.roofK;
    M.cityGround.color.setHex(0x8e9bb0); // 눈 덮인 평지
    luxJP();
  }
  // 돌 성벽 덩어리: 위는 평평, 바깥 면은 아래로 갈수록 휘며 넓어짐 (부채 모양 경사). sides = 경사를 줄 면 (W=-x, E=+x, N=-z, S=+z)
  function ishiMass(x0, x1, z0, z1, h, o = {}) {
    const B = o.B || ishiB, bat = o.bat ?? h * 0.3, y0 = o.y0 ?? -0.4, base = o.base ?? 0, yt = base + h, sd = o.sides || { W: 1, E: 1, N: 1, S: 1 };
    const NL = 5, lv = [];
    for (let k = 0; k <= NL; k++) { const t = k / NL, off = bat * Math.pow(1 - t, 1.8), y = y0 + (yt - y0) * t; lv.push({ y, x0: x0 - (sd.W ? off : 0), x1: x1 + (sd.E ? off : 0), z0: z0 - (sd.N ? off : 0), z1: z1 + (sd.S ? off : 0) }); }
    for (let k = 0; k < NL; k++) {
      const a = lv[k], b = lv[k + 1];
      B.quad([a.x0, a.y, a.z0], [a.x0, a.y, a.z1], [b.x0, b.y, b.z1], [b.x0, b.y, b.z0], [-1, 0.3, 0]);
      B.quad([a.x1, a.y, a.z0], [a.x1, a.y, a.z1], [b.x1, b.y, b.z1], [b.x1, b.y, b.z0], [1, 0.3, 0]);
      B.quad([a.x0, a.y, a.z0], [a.x1, a.y, a.z0], [b.x1, b.y, b.z0], [b.x0, b.y, b.z0], [0, 0.3, -1]);
      B.quad([a.x0, a.y, a.z1], [a.x1, a.y, a.z1], [b.x1, b.y, b.z1], [b.x0, b.y, b.z1], [0, 0.3, 1]);
    }
    (o.topB || B).quad([x0, yt, z0], [x1, yt, z0], [x1, yt, z1], [x0, yt, z1], [0, 1, 0]);
    if (o.obs !== false) obs(x0 - (sd.W ? bat : 0), x1 + (sd.E ? bat : 0), z0 - (sd.N ? bat : 0), z1 + (sd.S ? bat : 0), o.top ?? yt + 40, o.bottom ?? -50);
    return yt;
  }
  // 기와 덮개 (담장 위)
  function yellowCoping(ax, az, bx, bz, y, mat = 'roofK', d = 1.8, h = 0.7) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.5) return;
    roofParts.push({ geo: roofGeo(L + d * 0.5, d, h, { ridge: L, lift: 0.08, seg: 3 }), x: (ax + bx) / 2, y, z: (az + bz) / 2, ry: Math.atan2(-(bz - az), bx - ax), mat });
  }
  // 흰 토담 (위에 기와)
  function dobei(ax, az, bx, bz, y0, h = 2.0, th = 0.6) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return; const tx = (bx - ax) / L, tz = (bz - az) / L;
    plasterB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, th, h, y0);
    yellowCoping(ax, az, bx, bz, y0 + h, 'roofK', th + 0.9, 0.45);
  }
  // 박공 (삼각 지붕 끝, 흰 면 + 기와 두 면): ry = 바라보는 방향 (0 = +z)
  function hafu(x, y, z, ry, w, h, dp = 1.2, B = kawaraB, WB = plasterB, GBd = goldB) {
    const cs = Math.cos(ry), sn = Math.sin(ry);
    const P = (u, v, f) => [x + u * cs + f * sn, y + v, z - u * sn + f * cs];
    const ov = 0.35, f0 = 0.25, fb = -dp;
    WB.tri3(P(-w / 2 + 0.3, 0.05, f0 - 0.12), P(0, h - 0.35, f0 - 0.12), P(w / 2 - 0.3, 0.05, f0 - 0.12), [sn, 0, cs]);
    WB.quad(P(-w / 2 + 0.3, 0.05, f0 - 0.12), P(w / 2 - 0.3, 0.05, f0 - 0.12), P(w / 2 - 0.3, 0.05, fb), P(-w / 2 + 0.3, 0.05, fb), [0, -1, 0]);
    for (const s of [-1, 1]) {
      const nh = [s * h * cs, w / 2 + ov, -s * h * sn];
      B.quad(P(s * (w / 2 + ov), -0.25, f0 + 0.3), P(0, h, f0 + 0.3), P(0, h, fb), P(s * (w / 2 + ov), -0.25, fb), nh);
      B.quad(P(s * (w / 2 + ov), -0.25, f0 + 0.3), P(0, h, f0 + 0.3), P(0, h - 0.18, f0 + 0.3), P(s * (w / 2 + ov), -0.43, f0 + 0.3), [sn, 0, cs]);
    }
    // 게교(박공 금장식) + 박공 가장자리 금선 (2026-12-12 고급화)
    { const k = Math.max(0.7, Math.min(1.8, w / 7)), tt = [cs, -sn], c = P(0, h - 0.6, f0 + 0.28);
      GBd.box([c[0], 0, c[2]], tt, 0.62 * k, 0.1, 0.42 * k, c[1] - 0.1 * k);
      for (const s of [-1, 1]) { const c3 = P(s * 0.3 * k, h - 0.6 - 0.32 * k, f0 + 0.27); GBd.box([c3[0], 0, c3[2]], tt, 0.34 * k, 0.09, 0.3 * k, c3[1]); }
      const c2 = P(0, h - 0.6 - 0.48 * k, f0 + 0.27); GBd.box([c2[0], 0, c2[2]], tt, 0.3 * k, 0.09, 0.36 * k, c2[1]);
      for (const s of [-1, 1]) { const c5 = P(s * 0.62 * k, h - 0.6 - 0.05 * k, f0 + 0.27); GBd.box([c5[0], 0, c5[2]], tt, 0.16 * k, 0.08, 0.16 * k, c5[1]); }
      for (const s of [-1, 1]) { const e = s * (w / 2 + ov) * 0.97; GBd.quad(P(e, -0.35, f0 + 0.315), P(0, h - 0.1, f0 + 0.315), P(0, h - 0.16, f0 + 0.315), P(e, -0.41, f0 + 0.315), [sn, 0, cs]); }
    }
  }
  // 샤치호코 (지붕 끝 금빛 물고기 장식): 머리는 아래, 꼬리는 위
  function shachi(x, y, z, s, ry = 0, parent = scene) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
    const b = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), M.gold); b.scale.set(0.42, 1, 0.5); b.position.set(0, 0.55, 0); b.rotation.x = 0.35; g.add(b);
    const tl = new T.Mesh(new T.ConeGeometry(0.34, 0.7, 6), M.gold); tl.position.set(0, 1.45, -0.28); tl.rotation.x = -0.9; g.add(tl);
    const fin = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 0.5), M.gold); fin.position.set(0, 1.0, -0.15); g.add(fin);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  // 벽면 창 줄: axis 'x' = z 고정 면(가로로 늘어섬), 'z' = x 고정 면
  function winRow(B, cx, cz, axis, sign, len, y, n, ww = 0.9, wh = 0.8) {
    const U = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let k = 0; k < n; k++) {
      const off = -len / 2 + (k + 0.5) * len / n;
      if (axis === 'x') { const x = cx + off; B.quad([x - ww / 2, y, cz], [x + ww / 2, y, cz], [x + ww / 2, y + wh, cz], [x - ww / 2, y + wh, cz], [0, 0, sign], U); }
      else { const z = cz + off; B.quad([cx, y, z - ww / 2], [cx, y, z + ww / 2], [cx, y + wh, z + ww / 2], [cx, y + wh, z - ww / 2], [sign, 0, 0], U); }
    }
  }
  // 망루 (흰 회벽 층 + 층마다 처마 + 꼭대기 팔작지붕)
  function yagura(x, z, floors, y0, o = {}) {
    const t0 = [1, 0], WB = o.WB || plasterB, BB = o.BB || blackB, NB = o.NB || winB, RP = o.RP || roofParts, KB = o.KB || kawaraB, DB = o.DB || darkB;
    let y = y0, top = y0;
    floors.forEach(([fw, fd, fh], i) => {
      WB.box([x, 0, z], t0, fw, fd, fh, y);
      if (i === 0 && o.band !== false) BB.box([x, 0, z], t0, fw + 0.08, fd + 0.08, Math.min(1.5, fh * 0.34), y);
      const wy = y + fh * 0.5, nW = Math.max(1, Math.round(fw / 2.8)), nD = Math.max(1, Math.round(fd / 2.8));
      for (const s of [-1, 1]) { winRow(NB, x, z + s * (fd / 2 + 0.03), 'x', s, fw - 1, wy, nW); winRow(NB, x + s * (fw / 2 + 0.03), z, 'z', s, fd - 1, wy, nD); }
      const last = i === floors.length - 1, ov = o.over ?? 1.4;
      if (!last) { RP.push({ geo: roofGeo(fw + ov * 2, fd + ov * 2, Math.min(fw, fd) * 0.3, { tMax: 0.45, lift: 0.5 }), x, y: y + fh, z, mat: 'roofK' }); y += fh; return; }
      const rw = fw + ov * 2, rd = fd + ov * 2, along = rw >= rd, rh = Math.min(rw, rd) * 0.42, ridge = Math.abs(rw - rd) + Math.max(rw, rd) * 0.22;
      DB.box([x, 0, z], t0, fw + 0.3, fd + 0.3, 0.2, y + fh);
      const ry0 = y + fh + 0.2;
      RP.push({ geo: roofGeo(along ? rw : rd, along ? rd : rw, rh, { ridge, lift: 0.6 }), x, y: ry0, z, ry: along ? 0 : Math.PI / 2, mat: 'roofK' });
      for (const s of [-1, 1]) {
        if (along) hafu(x + s * (ridge / 2 + 0.25), ry0 + rh * 0.42, z, s * Math.PI / 2, rd * 0.42, rh * 0.56, 0.6, KB, WB, o.GD || goldB);
        else hafu(x, ry0 + rh * 0.42, z + s * (ridge / 2 + 0.25), s > 0 ? 0 : Math.PI, rw * 0.42, rh * 0.56, 0.6, KB, WB, o.GD || goldB);
      }
      DB.box([x, 0, z], along ? [1, 0] : [0, 1], ridge + 0.5, 0.4, 0.4, ry0 + rh - 0.2);
      if (o.shachi) for (const s of [-1, 1]) shachi(x + (along ? s * (ridge / 2 + 0.2) : 0), ry0 + rh + 0.1, z + (along ? 0 : s * (ridge / 2 + 0.2)), o.shachi, along ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : (s > 0 ? 0 : Math.PI), o.parent || scene);
      top = ry0 + rh;
    });
    if (o.obs !== false) { const [fw, fd] = floors[0]; obs(x - fw / 2 - 0.2, x + fw / 2 + 0.2, z - fd / 2 - 0.2, z + fd / 2 + 0.2, top + 3, y0 - 0.3); }
    return top;
  }
  // 일본식 전각 (앞 = +z): 나무 기둥 · 흰 벽 · 앞 장지문 · 팔작지붕
  function jhall(cx, cz, w, d, ch, y0, o = {}) {
    const t0 = [1, 0], bay = o.bay || 3.2, nx = Math.max(1, Math.round(w / bay)), nz = Math.max(1, Math.round(d / bay)), colB = o.colB || woodB, mat = o.mat || 'roofK';
    if (o.base !== false && y0 > 0.01) stoneB.box([cx, 0, cz], t0, w + 1.2, d + 1.2, y0, 0);
    for (let i = 0; i <= nx; i++) for (const z of [cz - d / 2, cz + d / 2]) { const x = cx - w / 2 + (i * w) / nx; colB.box([x, 0, z], t0, 0.34, 0.34, ch, y0); if (o.circ !== false) circ(x, z, 0.26, y0 + ch); }
    for (let j = 1; j < nz; j++) for (const x of [cx - w / 2, cx + w / 2]) { const z = cz - d / 2 + (j * d) / nz; colB.box([x, 0, z], t0, 0.34, 0.34, ch, y0); if (o.circ !== false) circ(x, z, 0.26, y0 + ch); }
    if (!o.open) {
      const iw = w - 0.3, id = d - 0.3;
      plasterB.box([cx, 0, cz - id / 2 + 0.1], t0, iw, 0.18, ch, y0);
      for (const s of [-1, 1]) plasterB.box([cx + s * (iw / 2 - 0.1), 0, cz], [0, 1], id, 0.18, ch, y0);
      plasterB.box([cx, 0, cz + id / 2 - 0.2], t0, iw, 0.12, ch, y0);
      latB.quad([cx - iw / 2 + 0.1, y0 + 0.15, cz + id / 2 - 0.12], [cx + iw / 2 - 0.1, y0 + 0.15, cz + id / 2 - 0.12], [cx + iw / 2 - 0.1, y0 + ch - 0.45, cz + id / 2 - 0.12], [cx - iw / 2 + 0.1, y0 + ch - 0.45, cz + id / 2 - 0.12], [0, 0, 1]);
      if (o.obs !== false) obs(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, y0 + ch + 6, y0 - 1);
    }
    for (const s of [-1, 1]) { colB.box([cx, 0, cz + (s * d) / 2], t0, w + 0.4, 0.3, 0.45, y0 + ch - 0.45); colB.box([cx + (s * w) / 2, 0, cz], [0, 1], d + 0.4, 0.3, 0.45, y0 + ch - 0.45); }
    darkB.box([cx, 0, cz], t0, w + 0.6, d + 0.6, 0.25, y0 + ch);
    const over = o.over ?? 1.8, top = y0 + ch + 0.25, rw = w + over * 2, rd = d + over * 2, rh = o.h || Math.min(rw, rd) * 0.42, ridge = o.ridge ?? Math.max(0, rw - rd) + rw * 0.25;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge, lift: o.lift ?? 0.6 }), x: cx, y: top, z: cz, mat });
    if (o.gable !== false) for (const s of [-1, 1]) hafu(cx + s * (ridge / 2 + 0.3), top + rh * 0.42, cz, (s * Math.PI) / 2, rd * 0.42, rh * 0.56, 0.6);
    darkB.box([cx, 0, cz], t0, ridge + 0.4, 0.42, 0.42, top + rh - 0.2);
    return top + rh;
  }
  // 석등 (기단 · 기둥 · 받침 · 불집 · 갓 · 보주)
  // 석등: 코드 모양은 따로 모아 두고(SL), Tripo 석등 모델(torou.glb)이 오면 숨기고 모델로 바꿈 (stoneLanternModels)
  const SL = { B: null, roofs: [], list: [] };
  function stoneLantern(x, z, s = 1, y0 = 0) { sgLamp(x, z, s, y0); }
  // 굵은 각기둥 (두 점 사이): 탑 철골 · 사선 부재
  function beam(B, a, b, r) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1, dn = d.map((v) => v / L);
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], nz = (p) => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return p.map((v) => v / l); };
    const u = nz(Math.abs(dn[1]) < 0.9 ? cr(dn, [0, 1, 0]) : cr(dn, [1, 0, 0])), v = cr(dn, u);
    const P = (p, su, sv) => [p[0] + (u[0] * su + v[0] * sv) * r, p[1] + (u[1] * su + v[1] * sv) * r, p[2] + (u[2] * su + v[2] * sv) * r];
    const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let k = 0; k < 4; k++) { const c0 = cs[k], c1 = cs[(k + 1) % 4], m = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2]; B.quad(P(a, ...c0), P(a, ...c1), P(b, ...c1), P(b, ...c0), [u[0] * m[0] + v[0] * m[1], u[1] * m[0] + v[1] * m[1], u[2] * m[0] + v[2] * m[1]]); }
  }

  // ================= 나카미세 거리 (광장) · 가미나리몬 · 향로 =================
  const KMN = { z: 95.5, w: 12, d: 5.2, H: 6.6, pass: 2.3 };
  function bigLanternMat() {
    const tx = canvasTex(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#8a1408'); gr.addColorStop(0.5, '#e0381a'); gr.addColorStop(1, '#8a1408'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(60,8,4,.55)'; g.lineWidth = 3; for (let y = 12; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    });
    tx.wrapS = T.RepeatWrapping; tx.repeat.set(3, 1);
    return new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.7 });
  }
  function kaminarimon() {
    const { z, w, d, H, pass } = KMN, t0 = [1, 0], z0 = z - d / 2, z1 = z + d / 2;
    stoneB.box([0, 0, z], t0, w + 0.6, d + 0.6, 0.25, 0);
    FLOORS.push({ k: 'rect', x0: -w / 2 - 0.3, x1: w / 2 + 0.3, z0: z0 - 0.3, z1: z1 + 0.3, y: 0.25 });
    const cx = [-w / 2 + 0.3, -pass - 0.2, pass + 0.2, w / 2 - 0.3], cz = [z0 + 0.3, z, z1 - 0.3];
    for (const x of cx) for (const zz of cz) { verB.box([x, 0, zz], t0, 0.46, 0.46, H, 0.25); blackB.box([x, 0, zz], t0, 0.58, 0.58, 0.35, 0.25); circ(x, zz, 0.34, H + 0.5); }
    // 기둥 금장식 (아래 · 위 금 띠) · 2026-12-12 고급화
    for (const x of cx) for (const zz of cz) { goldB.box([x, 0, zz], t0, 0.54, 0.54, 0.12, 0.6); goldB.box([x, 0, zz], t0, 0.52, 0.52, 0.1, H - 0.78); goldB.box([x, 0, zz], t0, 0.5, 0.5, 0.06, H - 1.0); }
    for (const s of [-1, 1]) {
      const xa = s * (pass + 0.2), xb = s * (w / 2 - 0.3), xc = (xa + xb) / 2, L = Math.abs(xb - xa);
      verB.box([xc, 0, z], t0, L, 0.22, H - 0.6, 0.25);
      for (const zf of [z0 + 0.3, z1 - 0.3]) {
        verB.box([xc, 0, zf], t0, L, 0.24, 0.5, 0.25); verB.box([xc, 0, zf], t0, L, 0.24, 0.45, H - 0.45);
        const n = Math.round(L / 0.28); for (let k = 1; k < n; k++) blackB.box([Math.min(xa, xb) + (k * L) / n, 0, zf], t0, 0.06, 0.06, H - 1.2, 0.75);
      }
      obs(Math.min(xa, xb), Math.max(xa, xb), z0 + 0.1, z1 - 0.1, H + 6);
    }
    for (const zf of [z0 + 0.3, z1 - 0.3]) verB.box([0, 0, zf], t0, w, 0.36, 0.6, H - 0.3);
    darkB.box([0, 0, z], t0, w + 0.8, d + 0.8, 0.3, H + 0.3);
    // 처마 밑 공포(두 줄 받침) · 끝에 금 마구리
    for (const zf of [z0 - 0.2, z1 + 0.2]) { const n = Math.round(w / 0.62); for (let k = 0; k <= n; k++) { const xx = -w / 2 - 0.2 + (k * (w + 0.4)) / n; darkB.box([xx, 0, zf], t0, 0.24, 0.5, 0.26, H + 0.06); darkB.box([xx, 0, zf + (zf > z ? 0.25 : -0.25)], t0, 0.22, 0.4, 0.22, H + 0.6); goldB.box([xx, 0, zf + (zf > z ? 0.46 : -0.46)], t0, 0.24, 0.04, 0.22, H + 0.6); } }
    for (const s of [-1, 1]) { const n = Math.round(d / 0.62); for (let k = 0; k <= n; k++) darkB.box([s * (w / 2 + 0.2), 0, z0 - 0.2 + (k * (d + 0.4)) / n], t0, 0.5, 0.24, 0.26, H + 0.06); }
    const rw = w + 4.4, rd = d + 4.0, rh = 3.8, ridge = w * 0.55, ry0 = H + 0.6;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge, lift: 0.9 }), x: 0, y: ry0, z, mat: 'roofK' });
    for (const s of [-1, 1]) hafu(s * (ridge / 2 + 0.4), ry0 + rh * 0.42, z, (s * Math.PI) / 2, rd * 0.42, rh * 0.56, 0.6);
    darkB.box([0, 0, z], t0, ridge + 0.6, 0.5, 0.5, ry0 + rh - 0.25);
    for (const s of [-1, 1]) { darkB.box([s * (ridge / 2 + 0.3), 0, z], t0, 0.5, 0.6, 0.9, ry0 + rh - 0.3); goldB.box([s * (ridge / 2 + 0.3), 0, z], t0, 0.56, 0.66, 0.12, ry0 + rh + 0.55); }
    // 커다란 붉은 제등 (글자 없음)
    const lg = new T.CylinderGeometry(1.25, 1.25, 3.0, 28, 8, true), lp = lg.attributes.position;
    for (let i = 0; i < lp.count; i++) { const k = 0.8 + 0.2 * Math.sin(Math.PI * (lp.getY(i) / 3 + 0.5)); lp.setX(i, lp.getX(i) * k); lp.setZ(i, lp.getZ(i) * k); }
    lg.computeVertexNormals();
    const lm = meshAdd(lg, bigLanternMat(), 0, H - 2.0, z); lm.name = 't5-big-lantern';
    for (const dy of [-1.55, 1.55]) meshAdd(new T.CylinderGeometry(1.05, 1.05, 0.22, 24), M.black, 0, H - 2.0 + dy, z);
    goldB.box([0, 0, z], t0, 0.08, 0.08, 0.5, H - 0.45);
    glowPts.push(0, H - 2.0, z + 1.3, 0, H - 2.0, z - 1.3, 0, H - 2.6, z + 1.2);
    plaque({ add: (m) => scene.add(m) }, TXT2.kaminarimon, 0, H - 0.05, z1 - 0.1, 0, 4.4, { w: 1024, h: 240, bg: '#2a1210' });
    infoBox('kaminarimon', 0, H / 2 + 2, z, w, H + 4, d);
    for (const s of [-1, 1]) { lanternPts.push({ x: s * 4.2, y: H - 0.9, z: z1 + 0.4, s: 0.9 }); glowPts.push(s * 4.2, H - 0.95, z1 + 0.4); }
  }
  // 나카미세 상점가 v2 (2026-12-11 태현님 요청: 가게 건물 퀄리티 전체 상향)
  // 가게 하나 = 나무 기둥 · 보 뼈대 + 아래 판자벽(고시이타) + 위 흰 회벽 + 불 켜진 장지 칸막이 · 장지창(안 · 밖)
  //  + 처마(서까래 끝 · 처마널 · 용마루 기와) + 판자 천장 + 붉은 천 깐 판매대(앞면 살) + 3단 진열대
  //  + 가게마다 다른 물건(화과자 · 우산과 부채 · 다루마와 인형 · 풍경 · 옷감 · 작은 등과 찻통) + 무늬 3폭 노렌(바람에 살랑). 글자 · 상표 없음
  const norenMats = {};
  function norenMat(col, pat, mon) {
    const key = col + pat + mon; if (norenMats[key]) return norenMats[key];
    const tx = canvasTex(384, 128, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(0,0,0,' + (0.04 + 0.05 * (0.5 + 0.5 * Math.sin(x * 0.19))) + ')'; g.fillRect(x, 0, 6, h); }
      const faint = 'rgba(255,246,230,.2)', ink = 'rgba(255,248,236,.9)';
      g.strokeStyle = faint; g.fillStyle = faint; g.lineWidth = 2;
      if (pat === 'wave') { for (let row = 0; row < 5; row++) for (let x = -24; x < w + 24; x += 24) for (let r = 4; r <= 12; r += 4) { g.beginPath(); g.arc(x + (row % 2) * 12, h - row * 8, r, Math.PI, 2 * Math.PI); g.stroke(); } }
      else if (pat === 'kikko' || pat === 'asanoha') {
        const S = 18; g.lineWidth = 1.5;
        for (let r = 0, y = 0; y < h + S; r++, y += S * 0.87) for (let x = -S; x < w + S; x += S) { const ox = x + (r % 2) * S / 2; g.beginPath(); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 + Math.PI / 6; g.lineTo(ox + Math.cos(an) * S * 0.55, y + Math.sin(an) * S * 0.55); } g.closePath(); g.stroke(); if (pat === 'asanoha') { for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 + Math.PI / 6; g.beginPath(); g.moveTo(ox, y); g.lineTo(ox + Math.cos(an) * S * 0.55, y + Math.sin(an) * S * 0.55); g.stroke(); } } }
      }
      else if (pat === 'stripe') { for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 8, h); }
      else if (pat === 'plum') { for (let k = 0; k < 22; k++) { const x = (k * 0.381 % 1) * w, y = 20 + (k * 0.617 % 1) * (h - 26); for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, 0, 7); g.fill(); } } }
      g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, w, h * 0.13);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, h - 6, w, 6);
      // 가운데 문장(가문 문양 느낌, 글자 없음): 0 벚꽃 · 1 겹고리 · 2 거북등 · 3 부채
      const cx = w / 2, cy = h * 0.56, R = h * 0.27;
      g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      if (mon === 0) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; g.beginPath(); g.ellipse(cx + Math.cos(a) * R * 0.42, cy + Math.sin(a) * R * 0.42, R * 0.36, R * 0.25, a, 0, 7); g.fill(); } g.fillStyle = col; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, 7); g.fill(); }
      else if (mon === 1) { g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R * 0.55, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.18, 0, 7); g.fill(); }
      else if (mon === 2) { g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3; g.lineTo(cx + Math.cos(an) * R * 0.7, cy + Math.sin(an) * R * 0.7); } g.closePath(); g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.22, 0, 7); g.fill(); }
      else { g.beginPath(); g.moveTo(cx, cy + R * 0.55); g.arc(cx, cy + R * 0.55, R * 0.95, Math.PI * 1.15, Math.PI * 1.85); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 2; for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.15 + 0.7 * i / 6); g.beginPath(); g.moveTo(cx, cy + R * 0.55); g.lineTo(cx + Math.cos(a) * R * 0.95, cy + R * 0.55 + Math.sin(a) * R * 0.95); g.stroke(); } }
      // 세 폭 사이 틈 그림자
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(w / 3 - 1, 0, 2, h); g.fillRect((2 * w) / 3 - 1, 0, 2, h);
    });
    return (norenMats[key] = new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.92, emissive: 0x3a2414, emissiveIntensity: 0.3 }));
  }
  const norenGeos = {};
  function norenGeo(pw, k) {
    const key = pw.toFixed(3) + ':' + k; if (norenGeos[key]) return norenGeos[key];
    const g = new T.PlaneGeometry(pw, 0.92, 1, 3); g.translate(0, -0.46, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (k + uv.getX(i)) / 3);
    return (norenGeos[key] = g);
  }
  // 가게 뼈대는 따로 모아 NKG 그룹에 (Tripo 가게 모델이 오면 숨김). 재질은 materialsJP 뒤 finishBuilders에서 붙임
  const NKG = new T.Group(); NKG.name = 't6-nakamise-proc';
  const nW = new GB(1.4), nWL = new GB(1.4), nP = new GB(2.2), nK = new GB(1.1), nBl = new GB(1.4), nS = new GB(2.4), nR = new GB(1.2), nLat = new GB(2.2), nBam = new GB(1);
  const NK_SHOPS = [], nkLan = [], nkGlow = [];
  function nakamiseFinish() {
    const add = (b, mat, shadow = true) => { if (b.empty) return; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; NKG.add(m); };
    add(nW, M.wood); add(nWL, M.woodL); add(nP, M.plaster); add(nK, M.roofK); add(nBl, M.black); add(nS, M.stone, false); add(nR, M.red, false); add(nLat, M.lattice2, false); add(nBam, M.bamboo, false);
    lanternMeshes(nkLan, NKG); glowPoints(nkGlow, 2.0, NKG, 't6-nakamise-glow');
    scene.add(NKG);
  }
  function nakamise() {
    const t0 = [1, 0], tz = [0, 1], D = 3.6, H = 3.0, RISE = 0.93, segs = [[52, 76], [84, 92]];
    const cols = ['#7a1f1a', '#1f3a6a', '#2f4a2a', '#6a3a1a', '#3a2a4a', '#8a5a1a'];
    const pats = ['plum', 'wave', 'kikko', 'stripe', 'asanoha', 'wave'];
    const IN = {}, put = (k, x, y, z, sx, sy, sz, rx, ry, rz, col) => (IN[k] ||= []).push([x, y, z, sx, sy, sz, rx, ry, rz, col]);
    const norenPanels = [];
    let ci = 0;
    for (const s of [-1, 1]) for (const [za, zb] of segs) {
      const n = Math.round((zb - za) / 4), sl = (zb - za) / n, xi = s * 5.6, xo = s * (5.6 + D), xc = (xi + xo) / 2, L = zb - za, zm = (za + zb) / 2;
      const xw = xo - s * 0.1, bi = xo - s * 0.2, X = (d) => xi + s * d;
      // 지붕 밑면 높이: 처마 끝(앞 0.9m 밖) H-0.05 → 뒤(0.3m 밖) H+1.0
      const x1 = xi - s * 0.9, RUN = D + 1.2, yRoof = (x) => H - 0.05 + 1.05 * (s * (x - x1)) / RUN;
      // 1) 뒷벽: 판자벽 + 회벽 + 기둥 · 꿰뚫이보(누키)
      nW.box([xw, 0, zm], tz, L, 0.24, 1.0, 0);
      nP.box([xw, 0, zm], tz, L, 0.2, H + RISE - 1.0, 1.0);
      nW.box([xw, 0, zm], tz, L, 0.26, 0.14, 2.1); nW.box([xw, 0, zm], tz, L, 0.26, 0.14, H - 0.12); nW.box([xw, 0, zm], tz, L, 0.27, 0.12, H + RISE - 0.14);
      // 2) 마루 · 천장
      nWL.box([(xi + bi) / 2, 0, zm], t0, D - 0.2, L - 0.1, 0.1, 0);
      nWL.quad([xi, H - 0.01, za], [bi, H - 0.01, za], [bi, H - 0.01, zb], [xi, H - 0.01, zb], [0, -1, 0]);
      // 3) 앞 처마보 · 노렌 대
      nW.box([xi, 0, zm], tz, L + 0.2, 0.26, 0.24, H - 0.24);
      nBam.box([xi - s * 0.17, 0, zm], tz, L - 0.1, 0.05, 0.05, H - 0.27);
      // 4) 지붕: 기와면 + 처마널 + 서까래 끝 + 용마루 + 뒤 처마널
      nK.quad([xo + s * 0.3, H + 1.0, za - 0.3], [xo + s * 0.3, H + 1.0, zb + 0.3], [x1, H - 0.05, zb + 0.3], [x1, H - 0.05, za - 0.3], [-s * 0.3, 1, 0]);
      nW.box([x1, 0, zm], tz, L + 0.62, 0.07, 0.2, H - 0.24);
      nW.box([xo + s * 0.3, 0, zm], tz, L + 0.62, 0.07, 0.24, H + 0.78);
      nK.box([xo + s * 0.22, 0, zm], tz, L + 0.6, 0.32, 0.16, H + 0.95);
      for (let z = za - 0.15; z <= zb + 0.15; z += 0.42) nW.box([xi - s * 0.44, 0, z], t0, 0.88, 0.08, 0.08, H - 0.2);
      // 5) 양 끝 벽: 판자벽 + 회벽 + 박공 삼각 + 기둥 · 보 + 바깥 장지창
      for (const [zE, out] of [[za + 0.1, -1], [zb - 0.1, 1]]) {
        nW.box([(xi + xo) / 2, 0, zE], t0, D, 0.24, 1.0, 0);
        nP.box([(xi + xo) / 2, 0, zE], t0, D - 0.05, 0.2, H - 1.0, 1.0);
        for (const sd of [-1, 1]) nP.quad([xi, H, zE + sd * 0.1], [xo, H, zE + sd * 0.1], [xo, H + RISE, zE + sd * 0.1], [xi, yRoof(xi) - 0.02, zE + sd * 0.1], [0, 0, sd]);
        nW.box([(xi + xo) / 2, 0, zE], t0, D, 0.26, 0.14, 2.1); nW.box([(xi + xo) / 2, 0, zE], t0, D, 0.26, 0.16, H - 0.16);
        nW.box([xc, 0, zE], t0, 0.2, 0.26, H, 0);
        const zf = zE + out * 0.135;
        nLat.quad([xc - 1.1, 1.25, zf], [xc - 0.15, 1.25, zf], [xc - 0.15, 1.95, zf], [xc - 1.1, 1.95, zf], [0, 0, out], [[0, 0], [1, 0], [1, 0.5], [0, 0.5]]);
        nLat.quad([xc + 0.15, 1.25, zf], [xc + 1.1, 1.25, zf], [xc + 1.1, 1.95, zf], [xc + 0.15, 1.95, zf], [0, 0, out], [[0, 0], [1, 0], [1, 0.5], [0, 0.5]]);
      }
      // 6) 앞 기둥(옻칠 검정) + 주춧돌
      for (let k = 0; k <= n; k++) { const z = Math.min(zb - 0.12, Math.max(za + 0.12, za + k * sl)); nBl.box([xi, 0, z], t0, 0.22, 0.22, H - 0.24, 0); nS.box([xi, 0, z], t0, 0.34, 0.34, 0.12, 0); }
      for (let k = 0; k <= n; k++) { const z = Math.min(zb - 0.12, Math.max(za + 0.12, za + k * sl)); nW.box([xw, 0, z], t0, 0.24, 0.26, H + RISE, 0); }
      for (let k = 0; k < n; k++) {
        const z0 = za + k * sl, zc = z0 + sl / 2, type = ci % 6;
        NK_SHOPS.push({ s, xi, xo, z0, zc, sl, D, H, ci });
        // 칸막이: 아래 판자 + 위 불 켜진 장지 + 보
        if (k > 0) {
          const dc = (xi + bi) / 2, dl = Math.abs(bi - xi);
          nW.box([dc, 0, z0], t0, dl, 0.12, 0.9, 0);
          nLat.box([dc + s * 0.05, 0, z0], t0, dl - 0.4, 0.06, H - 1.15, 0.9);
          nW.box([dc, 0, z0], t0, dl, 0.14, 0.12, 0.88); nW.box([dc, 0, z0], t0, dl, 0.14, 0.2, H - 0.24);
        }
        // 뒷벽 장지창 (안 · 밖) + 창틀
        for (const [xx, nn] of [[bi - s * 0.035, -s], [xo + s * 0.035, s]]) nLat.quad([xx, 1.25, zc - 0.75], [xx, 1.25, zc + 0.75], [xx, 1.98, zc + 0.75], [xx, 1.98, zc - 0.75], [nn, 0, 0], [[0, 0], [1, 0], [1, 0.5], [0, 0.5]]);
        // 판매대: 몸통 + 앞면 세로살 + 붉은 천(히모센)
        const cX = X(0.45), cl = sl - 0.7;
        nW.box([cX, 0, zc], tz, cl, 0.55, 0.8, 0);
        for (let z = zc - cl / 2 + 0.12; z < zc + cl / 2 - 0.05; z += 0.2) nWL.box([cX - s * 0.29, 0, z], t0, 0.04, 0.07, 0.66, 0.07);
        nR.box([cX, 0, zc], tz, cl + 0.1, 0.68, 0.035, 0.8);
        // 3단 진열대
        const tierX = (q) => bi - s * (0.175 + 0.35 * (2 - q)), tierY = (q) => 0.5 + 0.35 * q;
        for (let q = 0; q < 3; q++) nWL.box([tierX(q), 0, zc], tz, sl - 0.8, 0.35, tierY(q), 0);
        const along = (m, w, f) => { for (let i = 0; i < m; i++) f(zc + (i - (m - 1) / 2) * (w / Math.max(1, m - 1 || 1)), i); };
        const cy = 0.835, face = -s * Math.PI / 2;
        if (type === 0) {
          // 화과자 가게: 옻칠 쟁반 위 화과자 + 진열대 위 포장 상자
          along(3, cl - 0.9, (z, i) => { put('cyl', cX, cy, z, 0.36, 0.03, 0.36, 0, 0, 0, 0x1a1410); for (let j = 0; j < 4; j++) put('sph', cX + Math.cos(j * 1.57 + 0.6) * 0.08, cy + 0.06, z + Math.sin(j * 1.57 + 0.6) * 0.08, 0.1, 0.075, 0.1, 0, 0, 0, [0xf6c6cf, 0xf4efe6, 0x9cc48a, 0x8a5a3a][(i + j) % 4]); });
          for (let q = 0; q < 3; q++) along(4, sl - 1.3, (z, i) => put('box', tierX(q), tierY(q), z, 0.26, 0.13 + (i % 2) * 0.05, 0.22, 0, 0.1 * (i - 1.5), 0, [0xb8322a, 0xe8dcc0, 0x2a4a7a, 0xd8a83a, 0x6a2a4a][(i + q) % 5]));
        } else if (type === 1) {
          // 우산 · 부채 가게: 펼친 종이우산 + 판매대 위 부채
          along(3, sl - 1.4, (z, i) => { const r = 0.42, tx = tierX(2) - s * 0.1; put('cone', tx, tierY(2) + 0.35, z, r * 2, 0.24, r * 2, 0, 0, s * 0.85, [0xc4281c, 0x23406e, 0xe8d8b0][i % 3]); put('cyl', tx, tierY(2), z, 0.02, 0.62, 0.02, 0, 0, s * 0.85, 0x4a2c1c); });
          along(5, cl - 0.4, (z, i) => put('fan', cX - s * 0.05, cy + 0.04, z, 0.42, 0.42, 1, 0, face, 0, [0xd84a3a, 0x2a5a8a, 0xe8b84a, 0x4a7a4a, 0xf0e0c8][i % 5]));
          for (let q = 0; q < 2; q++) along(5, sl - 1.3, (z, i) => put('fan', tierX(q), tierY(q) + 0.01, z, 0.36, 0.36, 1, 0, face, 0, [0xf0e0c8, 0xc4281c, 0x2a5a8a, 0xe8b84a][(i + q) % 4]));
        } else if (type === 2) {
          // 다루마 · 인형 가게: 단마다 다루마(흰 얼굴), 판매대 위 고케시 인형
          for (let q = 0; q < 3; q++) along(4 - (q === 2 ? 1 : 0), sl - 1.3, (z, i) => { const r = 0.1 + ((i + q) % 3) * 0.035, x = tierX(q); put('sph', x, tierY(q) + r, z, r * 2, r * 2.2, r * 2, 0, 0, 0, (i + q) % 5 === 3 ? 0xf2efe8 : 0xc4241a); put('sph', x - s * r * 0.62, tierY(q) + r * 1.15, z, r * 0.5, r * 1.0, r * 1.05, 0, 0, 0, 0xf6efe0); });
          along(6, cl - 0.4, (z, i) => { put('cyl', cX, cy, z, 0.1, 0.2, 0.1, 0, 0, 0, [0xc4281c, 0x2a5a8a, 0xe8b84a, 0x3a7a4a][i % 4]); put('sph', cX, cy + 0.25, z, 0.12, 0.12, 0.12, 0, 0, 0, 0xf1dcc0); put('sph', cX + s * 0.012, cy + 0.27, z, 0.125, 0.1, 0.125, 0, 0, 0, 0x1a1410); });
        } else if (type === 3) {
          // 풍경 가게: 처마 밑에 유리 풍경 + 종이 띠, 판매대 위 유리 그릇
          for (let z = z0 + 0.95; z < z0 + sl - 0.3; z += 0.42) { const fx = xi - s * 0.28; put('cyl', fx, H - 0.62, z, 0.008, 0.4, 0.008, 0, 0, 0, 0xe8e0d0); put('glass', fx, H - 0.68, z, 0.15, 0.13, 0.15, 0, 0, 0, [0xbfe6ff, 0xffd0e0, 0xd8ffd0, 0xfff0b0][Math.round(z * 2.4) % 4]); put('box', fx, H - 0.95, z, 0.006, 0.2, 0.05, 0, 0, 0, [0xc4281c, 0x2a5a8a, 0xe8b84a, 0xf0e8d8][Math.round(z * 2.4) % 4]); }
          along(5, cl - 0.4, (z, i) => put('glass', cX, cy + 0.07, z, 0.2, -0.14, 0.2, 0, 0, 0, [0xbfe6ff, 0xd8ffd0, 0xffd0e0][i % 3]));
          for (let q = 0; q < 3; q++) along(4, sl - 1.3, (z, i) => put('glass', tierX(q), tierY(q) + 0.09, z, 0.17, -0.12, 0.17, 0, 0, 0, [0xbfe6ff, 0xffd0e0, 0xd8ffd0, 0xfff0b0][(i + q) % 4]));
        } else if (type === 4) {
          // 옷감 가게: 진열대에 둘둘 만 옷감, 판매대에 개어 쌓은 천
          for (let q = 0; q < 3; q++) along(5, sl - 1.2, (z, i) => put('cyl', tierX(q), tierY(q) + 0.08, z - 0.22, 0.16, 0.44, 0.16, Math.PI / 2, 0, 0, [0x7a1f3a, 0x1f3a6a, 0xd8a83a, 0x2f5a3a, 0xe8dcc8, 0x6a3a8a][(i * 2 + q) % 6]));
          along(4, cl - 0.5, (z, i) => { for (let j = 0; j < 3; j++) put('box', cX, cy + j * 0.055, z, 0.34, 0.05, 0.3, 0, 0.05 * (j - 1), 0, [0xb8322a, 0xe8dcc0, 0x2a4a7a, 0xd8a83a, 0x4a7a5a][(i + j) % 5]); });
        } else {
          // 공예 가게: 단에 작은 종이등, 판매대에 찻통
          for (let q = 0; q < 3; q++) along(3, sl - 1.4, (z) => nkLan.push({ x: tierX(q), y: tierY(q) + 0.13, z, s: 0.32 }));
          along(6, cl - 0.4, (z, i) => { put('cyl', cX, cy, z, 0.14, 0.17, 0.14, 0, 0, 0, [0x2f5a3a, 0x1a1410, 0xc8a040, 0x8a2a1a][i % 4]); put('cyl', cX, cy + 0.17, z, 0.145, 0.03, 0.145, 0, 0, 0, 0x2a2420); });
        }
        // 노렌 3폭 (바람에 살랑)
        const pw = (sl - 0.4) / 3 - 0.03, mat = norenMat(cols[ci % cols.length], pats[ci % pats.length], ci % 4);
        for (let q = 0; q < 3; q++) {
          const piv = new T.Group(); piv.position.set(xi - s * 0.17, H - 0.25, z0 + 0.2 + (q + 0.5) * (sl - 0.4) / 3); piv.rotation.y = -s * Math.PI / 2; NKG.add(piv);
          const m = new T.Mesh(norenGeo(pw, q), mat); m.castShadow = false; piv.add(m); norenPanels.push({ m, ph: rnd() * 6.28 });
        }
        nkLan.push({ x: xi - s * 0.36, y: H - 0.5, z: z0 + 0.45, s: 0.55 }); nkGlow.push(xi - s * 0.36, H - 0.55, z0 + 0.45);
        ci++;
      }
      obs(Math.min(xi, xo) - 0.05, Math.max(xi, xo) + 0.05, za, zb, H + 1.5);
    }
    // 물건: 모양별 인스턴스 한 번씩 (가게 16칸 전체)
    const G6 = { sph: new T.SphereGeometry(0.5, 14, 10), cyl: new T.CylinderGeometry(0.5, 0.5, 1, 14).translate(0, 0.5, 0), box: new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), cone: new T.ConeGeometry(0.5, 1, 18, 1, true).translate(0, 0.5, 0), fan: new T.CircleGeometry(0.5, 14, 0, Math.PI), glass: new T.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.55) };
    const mG = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, emissive: 0x2a1a0e, emissiveIntensity: 0.5 });
    const mD = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, side: T.DoubleSide, emissive: 0x2a1a0e, emissiveIntensity: 0.5 });
    const mGl = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.72, side: T.DoubleSide, emissive: 0x6a8a9a, emissiveIntensity: 0.55, depthWrite: false });
    const MK = { sph: mG, cyl: mG, box: mG, cone: mD, fan: mD, glass: mGl };
    const m4 = new T.Matrix4(), qq = new T.Quaternion(), vv = new T.Vector3(), ss = new T.Vector3(), ee = new T.Euler(), cc = new T.Color();
    for (const [k, arr] of Object.entries(IN)) {
      const im = new T.InstancedMesh(G6[k], MK[k], arr.length); im.name = 't6-nakamise-' + k;
      arr.forEach(([x, y, z, sx, sy, sz, rx, ry, rz, col], i) => { vv.set(x, y, z); ss.set(sx, Math.abs(sy), sz); qq.setFromEuler(ee.set(rx, ry, rz)); if (sy < 0) { qq.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI)); } m4.compose(vv, qq, ss); im.setMatrixAt(i, m4); im.setColorAt(i, cc.setHex(col)); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; NKG.add(im);
    }
    TICKS.push((t) => { for (const p of norenPanels) p.m.rotation.x = 0.05 * Math.sin(t * 1.1 + p.ph) + 0.025 * Math.sin(t * 2.3 + p.ph * 1.7); });
  }
  // Tripo 가게 모델 2종 (2026-12-11 태현님 요청 "tripo로 작업해서 넣어줘"): A 화과자 가게 · B 우산과 부채 가게.
  // 모델 앞(열린 쪽) = +Z, 용마루 = X축. 16칸에 A · B 번갈아 세우고, 모델이 오면 코드로 만든 가게(NKG)는 숨김. 못 불러오면 NKG가 그대로 보임
  // 석등 Tripo 모델 (2026-12-11 태현님 요청: 석등 퀄리티 상향). 불창 가운데 = 높이의 0.665 → 코드 석등 불빛 높이(1.82s)에 맞춤
  // 불창 안에는 주황빛 작은 상자(빛나는 재질)를 넣어 창으로 불빛이 보이게
  function stoneLanternModels() {
    if (!SL.list.length) return;
    jpModel('torou.glb').then((m) => {
      if (!m) return;
      const H = 1.82 / 0.665, g = normGeo(m, H), mt = m.material; mt.roughness = 0.9; mt.metalness = 0; mt.color = new T.Color(0xbdb8ae);
      if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.12; }
      const n = SL.list.length, im = new T.InstancedMesh(g, mt, n), fire = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.26, 0.2), new T.MeshBasicMaterial({ color: 0xffa04a }), n);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
      SL.list.forEach(([x, z, s, y0], i) => {
        q.setFromAxisAngle(up, 0); v.set(x, y0, z); sc.set(s * 1.12, s, s * 1.12); m4.compose(v, q, sc); im.setMatrixAt(i, m4);
        v.set(x, y0 + 1.82 * s, z); sc.set(s, s, s); m4.compose(v, q, sc); fire.setMatrixAt(i, m4);
      });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't6-stonelantern'; scene.add(im);
      fire.instanceMatrix.needsUpdate = true; fire.computeBoundingSphere(); fire.name = 't6-stonelantern-fire'; scene.add(fire);
      SL.modelOk = true; if (SL.group) SL.group.visible = false;
      renderer.shadowMap.needsUpdate = true;
    });
  }
  // 안내데스크 · 추억 공방 정자: Tripo 모델 (2026-12-11 태현님 요청, 서로 다른 디자인)
  // pavdesk = 히노키 기둥 · 쇼지 벽 · 회색 기와 팔작지붕 찻집풍, pavshop = 교토 마치야풍 공방(검은 격자 · 흰 회벽 · 눈 덮인 맞배지붕)
  // 모델 앞(열린 쪽) = 모델 +Z, 바닥 높이 · 앞 처마 높이는 너비 1 기준으로 잼. 모델이 오면 코드 기둥 · 지붕은 숨김
  const PAV_MODEL = { desk: { f: 'pavdesk.glb', floor: 0.0553, eave: 0.462, midPosts: true }, shop: { f: 'pavshop.glb', floor: 0.0738, eave: 0.502, midPosts: false } };
  function pavModels() {
    for (const [kind, P] of Object.entries(PAV_MODEL)) {
      const PS = pavShells[kind]; if (!PS || !PS.G) continue;
      jpModel(P.f).then((m) => {
        if (!m) return;
        const g = m.geometry.clone(); g.computeBoundingBox(); const bb = g.boundingBox; g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
        const sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z, kx = (C.pav.w + 0.6) / sx, kz = (C.pav.d + 0.6) / sz, ky = (kx + kz) / 2;
        const b = C.pav.base, yoff = b + 0.08 - P.floor * ky;
        const mt = m.material; mt.roughness = 0.82; mt.metalness = 0; if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.28; } mt.side = T.DoubleSide; mt.polygonOffset = true; mt.polygonOffsetFactor = -1; mt.polygonOffsetUnits = -2;
        const mesh = new T.Mesh(g, mt); mesh.scale.set(kx, ky, kz); mesh.position.set(0, yoff, 0); mesh.rotation.y = Math.PI; mesh.castShadow = true; mesh.receiveShadow = true; mesh.name = 't6-pav-' + kind;
        PS.G.add(mesh);
        PS.modelOk = true; if (PS.group) PS.group.visible = false;
        // 간판은 앞 처마 바로 아래로
        if (PS.plaque) PS.plaque.position.y = Math.max(PS.plaque.position.y, yoff + P.eave * ky - 0.5);
        // 가운데 앞기둥이 없는 모델이면 보이지 않는 기둥 충돌을 없앰
        if (!P.midPosts) for (const c of PS.circ) { const [lx] = pavInfo[kind].toLocal(c[0], c[1]); if (Math.abs(lx) < C.pav.w / 2 - 1) c[2] = 0; }
        renderer.shadowMap.needsUpdate = true;
      });
    }
  }
  function nakamiseModels() {
    if (!NK_SHOPS.length) return;
    Promise.all([jpModel('nakamisea.glb'), jpModel('nakamiseb.glb')]).then(([a, b]) => {
      const src = [a, b].filter(Boolean); if (!src.length) return;
      const sets = src.map((m) => {
        const g = m.geometry.clone(); g.computeBoundingBox(); const bb = g.boundingBox; g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.computeBoundingBox();
        const mt = m.material; mt.roughness = 0.8; mt.metalness = 0; if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.3; } mt.side = T.DoubleSide;
        const B = g.boundingBox; return { g, mt, sx: B.max.x - B.min.x, sz: B.max.z - B.min.z, list: [] };
      });
      NK_SHOPS.forEach((p, i) => sets[i % sets.length].list.push(p));
      const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
      for (const S of sets) {
        if (!S.list.length) continue;
        const im = new T.InstancedMesh(S.g, S.mt, S.list.length); im.name = 't6-nakamise-shop'; im.castShadow = true; im.receiveShadow = true;
        S.list.forEach((p, j) => {
          const kx = (p.sl - 0.06) / S.sx, kz = (p.D + 0.3) / S.sz, ky = Math.min(kx, kz * 1.15);
          v.set((p.xi + p.xo) / 2 - p.s * 0.15, 0, p.zc); q.setFromAxisAngle(up, -p.s * Math.PI / 2); sc.set(kx, ky, kz); m4.compose(v, q, sc); im.setMatrixAt(j, m4);
        });
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im);
      }
      NKG.visible = false; NK_STATE.model = 'ok';
      renderer.shadowMap.needsUpdate = true;
    });
  }
  const NK_STATE = { model: 'loading' };
  // 광장 가운데 청동 향로(조코로). 2026-12-11 태현님 요청: Tripo로 퀄리티 높여 교체(jokoro.glb). 모델이 오면 코드 향로는 숨김(못 불러오면 그대로).
  // 그릇에서 향 연기가 천천히 피어오름(스프라이트 12장)
  const JOKORO_H = 4.4, JOKORO_BOWL = 0.52;
  let smokeTexC = null;
  const smokeTex = () => smokeTexC || (smokeTexC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(235,232,228,.85)'); gr.addColorStop(0.45, 'rgba(220,218,215,.35)'); gr.addColorStop(1, 'rgba(210,210,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
  // 향로 안 불 (2026-12-11 태현님 요청: 실제로 타는 듯 따뜻하게)
  // 숯불 바닥(갈라진 틈이 숨 쉬듯 빛남) + 카메라를 향하는 불꽃 5다발(노이즈 셰이더) + 위로 튀는 불티 46개 + 광장 점광원을 불 위치로 옮겨 일렁이게
  const FIRE_GLSL = 'float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*fn(p);p*=2.03;a*=.5;}return v;}';
  function jokoroFire(G, ashY, R) {
    const fireU = { uT: { value: 0 } };
    // 숯불 바닥
    const coal = new T.Mesh(new T.CircleGeometry(R, 40), new T.ShaderMaterial({ uniforms: fireU, transparent: true, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uT; varying vec2 vUv; ' + FIRE_GLSL + ' void main(){ float r = length(vUv - .5) * 2.; float n = fb(vUv * 9.); float c = fb(vUv * 24. + vec2(uT * .05, -uT * .03)); float cr = (1. - smoothstep(.012, .06, abs(c - .5))) * .85 + smoothstep(.64, .8, c) * .55 + smoothstep(.55, .9, fb(vUv * 60. + uT * .2)) * .35; float pu = .7 + .3 * sin(uT * 2.1 + n * 14.); vec3 base = mix(vec3(.05, .03, .02), vec3(.32, .07, .02), n); vec3 col = base + vec3(1., .42, .08) * cr * pu * 1.7 + vec3(1., .3, .05) * (1. - r) * .55 * pu; gl_FragColor = vec4(col, smoothstep(1., .86, r)); }' }));
    coal.rotation.x = -Math.PI / 2; coal.position.y = ashY + 0.02; coal.renderOrder = 4; G.add(coal);
    // 불꽃 다발
    const flameMat = (seed) => new T.ShaderMaterial({ uniforms: { uT: fireU.uT, uSeed: { value: seed } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uT; uniform float uSeed; varying vec2 vUv; ' + FIRE_GLSL + ' void main(){ float y = vUv.y; vec2 q = vec2(vUv.x * 3. + uSeed * 7.1, y * 2.3 - uT * (1.5 + uSeed * .4)); float n = fb(q + vec2(0., fb(q * 1.7 + uT * .35) * .7)); float x = (vUv.x - .5) * 2. + (n - .5) * .7 * y; float sh = 1. - smoothstep(0., 1., abs(x) / max(.05, 1.02 - y * .92)); float body = sh * smoothstep(1., .12, y + (n - .5) * .5) * smoothstep(0., .07, y); float ht = body * (.55 + .9 * n); vec3 col = mix(vec3(.85, .16, .02), vec3(1., .52, .08), smoothstep(.18, .55, ht)); col = mix(col, vec3(1., .9, .62), smoothstep(.62, 1., ht)); float a = smoothstep(.07, .42, ht); gl_FragColor = vec4(col * a * 1.5, a); }' });
    const flames = [];
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4, r = i ? R * 0.42 : 0, w = i ? 0.6 + (i % 2) * 0.15 : 0.95, h = i ? 0.75 + (i % 3) * 0.18 : 1.25;
      const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
      const f = new T.Mesh(g, flameMat(i * 0.37 + 0.1)); f.position.set(Math.cos(a) * r, ashY, Math.sin(a) * r); f.renderOrder = 7; G.add(f); flames.push(f);
    }
    // 불티
    const NE = 46, ep = new Float32Array(NE * 3), E = [];
    for (let i = 0; i < NE; i++) E.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: rnd() * 2.5, age: 99 });
    const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(ep, 3));
    const em = new T.Points(eg, new T.PointsMaterial({ map: glowTex(), size: 0.11, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffa050, toneMapped: false }));
    em.frustumCulled = false; em.renderOrder = 8; G.add(em);
    // 불 위 따뜻한 빛무리
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xff9a50, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.55 })); halo.position.y = ashY + 0.55; halo.scale.set(3.2, 2.4, 1); halo.renderOrder = 5; G.add(halo);
    const wp = new T.Vector3(); let lastT = 0, lit = false;
    TICKS.push((t) => {
      const dt = Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
      if ((player.x - G.position.x) ** 2 + (player.z - G.position.z) ** 2 > 4900) return;
      fireU.uT.value = t;
      if (camera) for (const f of flames) { f.getWorldPosition(wp); f.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z); }
      for (let i = 0; i < NE; i++) {
        const e = E[i]; e.age += dt;
        if (e.age > e.life) { const a = rnd() * 6.283, r = rnd() * R * 0.6; e.x = Math.cos(a) * r; e.z = Math.sin(a) * r; e.y = ashY + 0.1; e.vx = (rnd() - 0.5) * 0.5; e.vz = (rnd() - 0.5) * 0.5; e.vy = 0.8 + rnd() * 1.3; e.life = 1 + rnd() * 1.8; e.age = 0; }
        e.vx += Math.sin(t * 3 + i) * 0.6 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.vy *= 0.995;
        const k = e.age / e.life; ep[i * 3] = e.x; ep[i * 3 + 1] = k < 0.97 ? e.y : -99; ep[i * 3 + 2] = e.z;
      }
      eg.attributes.position.needsUpdate = true;
      const fl = 0.82 + 0.1 * Math.sin(t * 11.3) + 0.06 * Math.sin(t * 23.7 + 1.3) + 0.05 * Math.sin(t * 5.1);
      halo.material.opacity = 0.45 * fl; halo.scale.set(3.0 * fl + 0.3, 2.3 * fl + 0.2, 1);
      const L = lights.plaza; if (L) { if (!lit) { L.position.set(G.position.x, ashY + 0.9, G.position.z); L.color.setHex(0xff9a4a); lit = true; } L.intensity = 38 * fl; }
    });
  }
  function jokoro() {
    const bx = C.burner.x, bz = C.burner.z, G = new T.Group(); G.position.set(bx, 0, bz); scene.add(G);
    // 둘레 돌 테: 곧은 돌 28개를 둥글게 놓아 모서리가 삐져나오던 것을 → 매끈한 둥근 띠(72칸)로 (2026-12-11 태현님 요청)
    // 바깥 반지름을 벽돌 길 폭(±3.2m) 안으로 → 회색 돌판 위로 삐져나오지 않게 (2026-12-11 태현님 요청)
    { const N = 72, r0 = 2.84, r1 = 3.08, h = 0.12, P = (r, a, y) => [bx + Math.cos(a) * r, y, bz + Math.sin(a) * r];
      for (let k = 0; k < N; k++) { const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
        stoneB.quad(P(r0, a0, h), P(r1, a0, h), P(r1, a1, h), P(r0, a1, h), [0, 1, 0]);
        stoneB.quad(P(r1, a0, 0), P(r1, a1, 0), P(r1, a1, h), P(r1, a0, h), [Math.cos(am), 0, Math.sin(am)]);
        stoneB.quad(P(r0, a0, 0), P(r0, a1, 0), P(r0, a1, h), P(r0, a0, h), [-Math.cos(am), 0, -Math.sin(am)]); } }
    const base = new T.Mesh(new T.CylinderGeometry(1.5, 1.65, 0.5, 8), M.stoneDark); base.position.y = 0.25; G.add(base);
    const prof = [[0, 0], [0.5, 0], [0.95, 0.15], [1.15, 0.55], [1.1, 0.75], [1.22, 0.8], [0, 0.8]].map(([x, y]) => new T.Vector2(x, y));
    const bowl = new T.Mesh(new T.LatheGeometry(prof, 24), M.bronze); bowl.position.y = 0.72; G.add(bowl);
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3, f = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), M.bronze); f.position.set(Math.cos(a) * 0.6, 0.62, Math.sin(a) * 0.6); G.add(f); }
    for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.5, 6), M.bronze); p.position.set(x, 2.25, z); G.add(p); }
    const rf = new T.Mesh(roofGeo(2.6, 2.6, 0.85, { ridge: 0, lift: 0.28 }), M.bronze); rf.position.y = 3.0; G.add(rf);
    const fin = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), M.gold); fin.position.y = 3.95; G.add(fin);
    glowPts.push(bx, 1.7, bz);
    G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    burnerMesh = G; pickables.push({ mesh: G, kind: 'burner' }); circ(bx, bz, C.burner.r, 4);
    const puffs = [];
    for (let i = 0; i < 12; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, opacity: 0, fog: true })); sp.renderOrder = 6; G.add(sp); puffs.push({ sp, ph: i / 12 + rnd() * 0.05, dx: (rnd() - 0.5) * 0.5, dz: (rnd() - 0.5) * 0.5 }); }
    let smokeY = [1.45, 3.4];
    TICKS.push((t) => { if ((player.x - bx) ** 2 + (player.z - bz) ** 2 > 3600) return; for (const p of puffs) { const k = (t * 0.09 + p.ph) % 1, y = smokeY[0] + k * (smokeY[1] - smokeY[0]); p.sp.position.set(p.dx * (0.4 + k) + Math.sin(t * 0.4 + p.ph * 9) * 0.25 * k, y, p.dz * (0.4 + k)); const s = 0.35 + k * 1.3; p.sp.scale.set(s, s * 1.25, 1); p.sp.material.opacity = Math.sin(k * Math.PI) ** 1.5 * 0.16; } });
    jpModel('jokoro.glb').then((m) => {
      if (!m) return;
      const g = normGeo(m, JOKORO_H), mt = m.material; mt.metalness = 0.45; mt.roughness = 0.5; mt.color.setRGB(0.74, 0.72, 0.62); if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.22; }
      for (const c of G.children) if (!c.isSprite) c.visible = false;
      const st = new T.Mesh(g, mt); st.castShadow = true; st.receiveShadow = true; st.name = 't6-jokoro'; G.add(st);
      g.computeBoundingBox(); smokeY = [g.boundingBox.max.y * 0.6, g.boundingBox.max.y * 0.78];
      // 재 바닥 높이 = 가운데(반지름 0.35m 안) 점 중 지붕 아래 가장 높은 곳, 불 반지름 = 그릇 테 안쪽
      { const p = g.attributes.position; let ash = 0, rim = 0; const Hm = g.boundingBox.max.y; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 0.35 && y < Hm * 0.62 && y > Hm * 0.3) ash = Math.max(ash, y); } for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > ash && y < ash + Hm * 0.08) rim = Math.max(rim, Math.hypot(p.getX(i), p.getZ(i))); } jokoroFire(G, ash || Hm * JOKORO_BOWL, Math.max(0.6, (rim || 1.1) * 0.86)); }
      renderer.shadowMap.needsUpdate = true;
    });
  }
  function square() {
    const t0 = [1, 0];
    granB.quad([SQ.x0, 0.02, SQ.z0], [SQ.x1, 0.02, SQ.z0], [SQ.x1, 0.02, SQ.z1], [SQ.x0, 0.02, SQ.z1], [0, 1, 0]);
    // 가운데 벽돌 길: 돌판(0.02)보다 확실히 위(0.05) + 앞당김 → 멀리서도 처음부터 끝까지 깔려 보이게 (전엔 1cm 차이라 가까이 갈 때만 보였음)
    pavB.quad([-3.2, 0.05, SQ.z0], [3.2, 0.05, SQ.z0], [3.2, 0.05, SQ.z1], [-3.2, 0.05, SQ.z1], [0, 1, 0]);
    const curb = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L; darkB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, 0.35, 0.14, 0); };
    curb(SQ.x0, SQ.z1, SQ.x1, SQ.z1); curb(SQ.x0, SQ.z0 + 0.2, SQ.x0, 60); curb(SQ.x0, 92, SQ.x0, SQ.z1); curb(SQ.x1, SQ.z0 + 0.2, SQ.x1, 60); curb(SQ.x1, 92, SQ.x1, SQ.z1);
    jokoro();
    for (const s of [-1, 1]) { stoneLantern(s * 3.9, 49.5, 1.15); stoneLantern(s * 8.2, 100.8, 1.1); }
    // 벚나무 화분
    for (const [x, z] of [[-15, 66], [15, 66], [-15, 93], [15, 93]]) {
      const fr = 2.6, ring = meshAdd(new T.CylinderGeometry(fr + 0.3, fr + 0.4, 0.5, 32), M.stoneDark, x, 0.25, z);
      meshAdd(new T.CylinderGeometry(fr, fr, 0.05, 32), new T.MeshStandardMaterial({ color: 0x3a3424, roughness: 1 }), x, 0.52, z, scene, false); void ring;
      PALMS.push([x, 0.55, z, 1.15]); circ(x, z, fr + 0.4, 0.6);
    }
    // 가로등 (광장 양옆) + 전구 줄
    for (let z = 58; z <= 100; z += 10.5) for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) { ironB.box([x, 0, z], t0, 0.2, 0.2, 5.0, 0); ironB.box([x, 0, z], t0, 0.36, 0.36, 0.5, 0); LAMPS.push([x, 5.25, z, 0.3]); glowPts.push(x, 5.25, z); circ(x, z, 0.22, 5.4); }
    for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) for (let z = 58; z < 100; z += 10.5) for (let q = 1; q < 10; q++) { const t = q / 10; bulbPts.push(x, 4.85 - Math.sin(t * Math.PI) * 0.7, z + 10.5 * t); }
    for (const [x, z] of [[-24, 70.5], [-24, 89.5], [24, 70.5], [24, 89.5]]) {
      stoneB.box([x, 0, z], t0, 1.7, 1.7, 0.62, 0); darkB.box([x, 0, z], t0, 1.45, 1.45, 0.02, 0.61);
      bigPines.push([x, 0.62, z, 1.05]); obs(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0.7);
    }
    pavilion(C.desk.x, C.desk.z, 'desk', C.desk.ry);
    pavilion(C.shop.x, C.shop.z, 'shop', C.shop.ry);
    sgArchGate();
    sgShophouses();
    signPost(-11, 100.6, 0, 'kaminarimon');
  }

  // ================= 오테몬 (이시가키 + 와타리야구라 + 열린 검은 문) =================
  const TAM = { z0: 24, z1: 40, H: 7, x1: 25 };
  function otemon() {
    const t0 = [1, 0], { z0, z1, H, x1 } = TAM, zc = (z0 + z1) / 2, P = 3.6, bat = 1.6;
    for (const s of [-1, 1]) {
      const xa = s * P, xb = s * x1;
      ishiMass(Math.min(xa, xb), Math.max(xa, xb), z0 + bat, z1 - bat, H, { bat, sides: { W: s < 0, E: s > 0, N: 1, S: 1 }, obs: false });
      obs(Math.min(xa, xb) - (s < 0 ? bat : 0), Math.max(xa, xb) + (s > 0 ? bat : 0), z0, z1, H + 30);
    }
    granB.quad([-P, 0.025, z0], [P, 0.025, z0], [P, 0.025, z1], [-P, 0.025, z1], [0, 1, 0]);
    darkB.box([0, 0, zc], t0, P * 2, z1 - z0 - bat * 2, 0.4, H - 0.4);
    for (const zz of [z0 + bat + 0.2, z1 - bat - 0.2]) woodB.box([0, 0, zz], t0, P * 2, 0.5, 0.7, H - 1.0);
    for (const s of [-1, 1]) {
      woodB.box([s * (P - 0.25), 0, z1 - bat - 0.2], t0, 0.5, 0.5, H - 1.0, 0);
      blackB.box([s * (P - 0.15), 0, z1 - bat - 2.0], [0, 1], 3.3, 0.2, 5.3, 0);
      for (let k = 0; k < 5; k++) for (let q = 0; q < 4; q++) ironB.box([s * (P - 0.28), 0, z1 - bat - 3.3 + q * 0.85], [0, 1], 0.1, 0.06, 0.1, 0.8 + k * 1.0);
    }
    obs(-P, P, z0, z1, H + 30, H - 0.6);
    const yw = x1 * 2 - 6, yd = z1 - z0 - 5, yh = 4.6, y0 = H;
    plasterB.box([0, 0, zc], t0, yw, yd, yh, y0); blackB.box([0, 0, zc], t0, yw + 0.08, yd + 0.08, 1.5, y0);
    for (const s of [-1, 1]) winRow(winB, 0, zc + s * (yd / 2 + 0.04), 'x', s, yw - 2, y0 + 2.2, 12, 1.0, 1.0);
    for (const s of [-1, 1]) winRow(winB, s * (yw / 2 + 0.04), zc, 'z', s, yd - 2, y0 + 2.2, 3, 1.0, 1.0);
    darkB.box([0, 0, zc], t0, yw + 0.4, yd + 0.4, 0.25, y0 + yh);
    const rw = yw + 4.4, rd = yd + 4.4, rh = 4.4, ridge = rw - rd + 2, ry0 = y0 + yh + 0.2;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge, lift: 1.0 }), x: 0, y: ry0, z: zc, mat: 'roofK' });
    for (const s of [-1, 1]) hafu(s * (ridge / 2 + 0.5), ry0 + rh * 0.42, zc, (s * Math.PI) / 2, rd * 0.42, rh * 0.56, 0.8);
    hafu(0, ry0 + 0.7, zc + yd / 2 + 1.1, 0, 7, 2.6, 2.2);
    darkB.box([0, 0, zc], t0, ridge + 0.6, 0.55, 0.55, ry0 + rh - 0.25);
    for (const s of [-1, 1]) shachi(s * (ridge / 2 + 0.3), ry0 + rh + 0.05, zc, 0.85, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    plaque({ add: (m) => scene.add(m) }, TXT2.otemon, 0, H - 0.75, z1 - bat + 0.06, 0, 5.0, { w: 1024, h: 240, bg: '#1c1a18' });
    for (const s of [-1, 1]) { lanternPts.push({ x: s * (P + 1.4), y: 4.0, z: z1 + 0.3, s: 1.1 }); glowPts.push(s * (P + 1.4), 3.95, z1 + 0.4); }
    infoBox('otemon', 0, H + 5, zc, x1 * 2, 10, z1 - z0);
    for (let xx = -24; xx <= 24; xx += 4) glowPts.push(xx, 0.6, z1 + 2.0);
  }
  // ================= 해자 + 나무 다리 (가운데 하나만, 2026-12-11 태현님 요청) =================
  const MOAT = { x0: -39.5, x1: 39.5, z0: 42, z1: 46.4 };
  const BRIDGES = [[0, 3.4]];
  function moat() {
    const m = MOAT, lvl = -0.55, dep = 1.6;
    HOLES.push(m);
    const wg = new T.PlaneGeometry(m.x1 - m.x0, m.z1 - m.z0); wg.rotateX(-Math.PI / 2); meshAdd(wg, M.water, 0, lvl, (m.z0 + m.z1) / 2, scene, false);
    const bg = wg.clone(); meshAdd(bg, M.basin, 0, lvl - dep, (m.z0 + m.z1) / 2, scene, false);
    ishiB.quad([m.x0, lvl - dep, m.z0], [m.x1, lvl - dep, m.z0], [m.x1, 0.03, m.z0], [m.x0, 0.03, m.z0], [0, 0, 1]);
    ishiB.quad([m.x0, lvl - dep, m.z1], [m.x1, lvl - dep, m.z1], [m.x1, 0.03, m.z1], [m.x0, 0.03, m.z1], [0, 0, -1]);
    ishiB.quad([m.x0, lvl - dep, m.z0], [m.x0, lvl - dep, m.z1], [m.x0, 0.03, m.z1], [m.x0, 0.03, m.z0], [1, 0, 0]);
    ishiB.quad([m.x1, lvl - dep, m.z0], [m.x1, lvl - dep, m.z1], [m.x1, 0.03, m.z1], [m.x1, 0.03, m.z0], [-1, 0, 0]);
    addWater({ x0: m.x0, x1: m.x1, z0: m.z0, z1: m.z1 });
    granB.quad([m.x0 - 0.5, 0.025, 40], [m.x1 + 0.5, 0.025, 40], [m.x1 + 0.5, 0.025, m.z0], [m.x0 - 0.5, 0.025, m.z0], [0, 1, 0]);
    for (const zb of [m.z0 - 0.2, m.z1 + 0.2]) {
      let x = m.x0; const gaps = BRIDGES.map(([bx, hw]) => [bx - hw - 0.3, bx + hw + 0.3]).sort((a, b) => a[0] - b[0]);
      for (const [g0, g1] of gaps) { balustrade(x, zb, g0, zb, 0, { h: 0.9, B: plasterB, step: 2.2 }); x = g1; } balustrade(x, zb, m.x1, zb, 0, { h: 0.9, B: plasterB, step: 2.2 });
    }
    for (const [bx, hw] of BRIDGES) {
      const za = m.z0 - 1.8, zb = m.z1 + 1.8, hh = hw > 3 ? 0.9 : 0.7, n = 16;
      const yAt = (t) => hh * Math.sin(Math.PI * t);
      for (let i = 0; i < n; i++) {
        const t0b = i / n, t1b = (i + 1) / n, zA = za + (zb - za) * t0b, zB = za + (zb - za) * t1b, yA = yAt(t0b), yB = yAt(t1b);
        granB.quad([bx - hw, yA + 0.04, zA], [bx + hw, yA + 0.04, zA], [bx + hw, yB + 0.04, zB], [bx - hw, yB + 0.04, zB], [0, 1, 0]);
        for (const s of [-1, 1]) woodB.quad([bx + s * hw, yA - 0.5, zA], [bx + s * hw, yB - 0.5, zB], [bx + s * hw, yB + 0.04, zB], [bx + s * hw, yA + 0.04, zA], [s, 0, 0]);
      }
      for (const s of [-1, 1]) {
        balustrade(bx + s * (hw - 0.15), za, bx + s * (hw - 0.15), zb, (t) => yAt(t) + 0.04, { h: 0.85, step: 1.6, B: plasterB });
        for (const zz of [za, zb]) meshAdd(new T.SphereGeometry(0.2, 8, 6), M.bronze, bx + s * (hw - 0.15), (zz === za ? 0 : 0) + 1.1, zz);
        obs(bx + s * hw - 0.2, bx + s * hw + 0.2, za, zb, 3, -10);
      }
      for (const zz of [(m.z0 + m.z1) / 2 - 1, (m.z0 + m.z1) / 2 + 1]) for (const s of [-1, 1]) woodB.box([bx + s * (hw - 0.4), 0, zz], [1, 0], 0.3, 0.3, 0.6, lvl - 0.3);
      FLOORS.push({ k: 'archZ', x0: bx - hw, x1: bx + hw, z0: za, z1: zb, h: hh });
      PASS.push([bx - hw, bx + hw, za, zb]);
    }
  }

  // ================= 성 안뜰 (니노마루) 담: 낮은 이시가키 + 흰 토담 + 모서리 망루 + 북문 =================
  const FC = { x: 34, z0: -100, z1: 24, th: 2.4, H: 4.4, sideGate: [-14, -6], northGate: 3.5 };
  function ninomaru() {
    const t0 = [1, 0], th = FC.th, BH = 2.2, h = th / 2;
    const wall = (x0, x1, z0, z1) => {
      if (x1 - x0 < 0.3 || z1 - z0 < 0.3) return;
      ishiMass(x0, x1, z0, z1, BH, { bat: 0.45, obs: false });
      const vert = x1 - x0 < z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (vert) dobei(cx, z0, cx, z1, BH); else dobei(x0, cz, x1, cz, BH);
      obs(x0 - 0.45, x1 + 0.45, z0 - 0.45, z1 + 0.45, BH + 2.6);
    };
    const [g0, g1] = FC.sideGate, NG = FC.northGate;
    for (const s of [-1, 1]) { const x = s * FC.x; wall(x - h, x + h, g1, FC.z1 - 4); wall(x - h, x + h, FC.z0 + 4, g0); }
    wall(-FC.x + 4, -NG - 6, FC.z0 - h, FC.z0 + h); wall(NG + 6, FC.x - 4, FC.z0 - h, FC.z0 + h);
    // 옆문 (닫힌 검은 고라이몬)
    for (const s of [-1, 1]) {
      const x = s * FC.x, zc = (g0 + g1) / 2, L = g1 - g0;
      for (const e of [g0, g1]) { blackB.box([x, 0, e], t0, 0.6, 0.6, 4.6, 0); circ(x, e, 0.45, 5); }
      blackB.box([x, 0, zc], [0, 1], L, 0.3, 4.0, 0); for (let k = 0; k < 4; k++) for (let q = -3; q <= 3; q++) ironB.box([x - s * 0.17, 0, zc + q * 1.0], [0, 1], 0.12, 0.06, 0.12, 0.8 + k * 0.9);
      blackB.box([x, 0, zc], [0, 1], L + 1.2, 0.5, 0.4, 4.3);
      roofParts.push({ geo: roofGeo(L + 2.4, 2.4, 1.2, { ridge: L, lift: 0.3 }), x, y: 4.7, z: zc, ry: Math.PI / 2, mat: 'roofK' });
      obs(x - 0.6, x + 0.6, g0, g1, 8);
    }
    // 북문: 이시가키 문기둥 + 위 망루, 열린 통로 (바닷가로)
    {
      const z = FC.z0, PH = 5.0;
      for (const s of [-1, 1]) { const xa = s * NG, xb = s * (NG + 6); ishiMass(Math.min(xa, xb), Math.max(xa, xb), z - h - 0.6, z + h + 0.6, PH, { bat: 0.7, sides: { W: s < 0, E: s > 0, N: 1, S: 1 }, obs: false }); obs(Math.min(xa, xb) - 0.7, Math.max(xa, xb) + 0.7, z - h - 1.3, z + h + 1.3, PH + 12); }
      yagura(0, z, [[2 * (NG + 6) - 0.6, th + 2.6, 3.6]], PH, { obs: false });
      darkB.box([0, 0, z], t0, NG * 2, th + 2.4, 0.3, PH - 0.3);
      obs(-NG, NG, z - h - 1.3, z + h + 1.3, PH + 10, PH - 0.5);
      granB.quad([-NG, 0.025, z - 2.4], [NG, 0.025, z - 2.4], [NG, 0.025, z + 2.4], [-NG, 0.025, z + 2.4], [0, 1, 0]);
    }
    // 모서리 망루 (2층)
    for (const sx of [-1, 1]) for (const z of [FC.z0, FC.z1]) {
      const x = sx * FC.x;
      ishiMass(x - 3.6, x + 3.6, z - 3.6, z + 3.6, 3.6, { bat: 0.9, obs: false }); obs(x - 4.5, x + 4.5, z - 4.5, z + 4.5, 16);
      yagura(x, z, [[6.0, 6.0, 3.0], [4.4, 4.4, 2.6]], 3.6, { obs: false });
    }
    // 가운데 길 (오테몬 → 천수각 계단) + 석등 줄
    pavB.quad([-2.4, 0.035, -28.7], [2.4, 0.035, -28.7], [2.4, 0.035, FC.z1], [-2.4, 0.035, FC.z1], [0, 1, 0]);
    for (let z = 18; z >= -22; z -= 10) for (const s of [-1, 1]) stoneLantern(s * 6.5, z, 1.1);
    // 뒤뜰: 작은 찻집 + 바위
    jhall(0, -93.5, 6.2, 4.2, 2.6, 0.35, { mat: 'roofS', bay: 2.1, over: 1.2 });
    for (const [x, z, r] of [[-6.5, -95, 1.1], [6.8, -94, 0.9], [-4.5, -90, 0.6], [5, -90.5, 0.7]]) { rockLumps.push([x, z, r]); circ(x, z, r * 1.1, r * 2); }
  }
  // ================= 명소 (성 안뜰 안) =================
  // 3D 모델 하나 불러오기 (첫 메쉬)
  const jpModels = {};
  function jpModel(f) {
    return jpModels[f] || (jpModels[f] = new Promise((res) => new GLTFLoader(LM).load(jpUrl(f), (g) => { let m = null; g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); res(m); }, undefined, (e) => { console.warn('[theme7] model', f, e); res(null); })));
  }
  // 모델 모양을 바닥 가운데 기준 · 높이 hgt 로 맞춘 복사본
  function normGeo(m, hgt) { const g = m.geometry.clone(); g.computeBoundingBox(); const b = g.boundingBox, k = hgt / Math.max(1e-3, b.max.y - b.min.y); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(k, k, k); g.computeBoundingSphere(); return g; }
  let mistMat = null;
  function mistAt(x, y, z0, s, op) {
    if (!mistMat) { const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, 'rgba(255,240,236,.16)'); gr.addColorStop(1, 'rgba(255,240,236,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; mistMat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 1, fog: true, color: 0xffe6e0 }); }
    const m = new T.Mesh(new T.PlaneGeometry(s, s), mistMat.clone()); m.material.opacity = op; m.rotation.x = -Math.PI / 2; m.position.set(x, z0, y); m.renderOrder = 3; scene.add(m);
    const ph = x * 0.1; TICKS.push((t) => { m.rotation.z = t * 0.01 + ph; });
  }
  // 정원(풀밭)으로 남길 곳 (자갈을 안 깜)
  const GARDEN5 = [[-33.4, -18.8, -81, -36], [18.8, 33.4, -81, -31.5], [8.6, 33.4, -30.2, 23.4], [-33.4, -8.6, -23, 21.4], [-33.4, -7.5, -99.4, -84], [7.5, 33.4, -99.4, -84]];
  // 명소별 구역 (이름 표시 · 반딧불)
  const ZN5 = { pagoda: [-33.5, -18.8, -81, -36], torii: [18.8, 33.5, -81, -31.5], daibutsu: [8.5, 33.5, -31, 23.5], kinkaku: [-33.5, -8.5, -23, 21.5], onsen: [-33.5, 33.5, -100, -84] };

  // ---- 오층탑 ----
  function pagoda(x, z) {
    const t0 = [1, 0];
    ishiMass(x - 4.6, x + 4.6, z - 4.6, z + 4.6, 1.0, { bat: 0.35, obs: false, topB: stoneB });
    FLOORS.push({ k: 'rect', x0: x - 4.6, x1: x + 4.6, z0: z - 4.6, z1: z + 4.6, y: 1.0 });
    FLOORS.push({ k: 'rampZ', x0: x - 1.2, x1: x + 1.2, z0: z + 4.6, z1: z + 6.6, y0: 1.0, y1: 0 });
    for (let k = 0; k < 4; k++) stoneB.box([x, 0, z + 4.6 + (k + 0.5) * 0.5], t0, 2.4, 0.5, 1.0 - k * 0.25, 0);
    obs(x - 4.95, x - 1.3, z + 4.6, z + 5.0, 1.2, -1); obs(x + 1.3, x + 4.95, z + 4.6, z + 5.0, 1.2, -1);
    let y = 1.0;
    for (let k = 0; k < 5; k++) {
      const bw = 5.6 - k * 0.55, bh = k ? 2.1 : 2.7, last = k === 4;
      plasterB.box([x, 0, z], t0, bw - 0.4, bw - 0.4, bh, y);
      for (const a of [-1, 0, 1]) for (const b of [-1, 1]) { verB.box([x + a * (bw / 2 - 0.15), 0, z + b * (bw / 2 - 0.15)], t0, 0.26, 0.26, bh, y); verB.box([x + b * (bw / 2 - 0.15), 0, z + a * (bw / 2 - 0.15)], t0, 0.26, 0.26, bh, y); }
      for (const s of [-1, 1]) { verB.box([x, 0, z + s * (bw / 2 - 0.1)], t0, bw, 0.22, 0.32, y + bh - 0.32); verB.box([x + s * (bw / 2 - 0.1), 0, z], [0, 1], bw, 0.22, 0.32, y + bh - 0.32); }
      // 처마 밑 공포 줄 (탑 층마다) · 2026-12-12 고급화
      { const n = Math.max(4, Math.round(bw / 0.48)); for (let q = 0; q <= n; q++) { const a = -bw / 2 + (q * bw) / n; for (const s of [-1, 1]) { darkB.box([x + a, 0, z + s * (bw / 2 + 0.16)], t0, 0.2, 0.34, 0.24, y + bh - 0.04); darkB.box([x + s * (bw / 2 + 0.16), 0, z + a], t0, 0.34, 0.2, 0.24, y + bh - 0.04); darkB.box([x + a, 0, z + s * (bw / 2 + 0.42)], t0, 0.18, 0.26, 0.2, y + bh + 0.18); darkB.box([x + s * (bw / 2 + 0.42), 0, z + a], t0, 0.26, 0.18, 0.2, y + bh + 0.18); } } }
      if (!k) { verB.box([x, 0, z + bw / 2 - 0.16], t0, 1.5, 0.12, 2.0, y); goldB.box([x, 0, z + bw / 2 - 0.08], t0, 0.08, 0.06, 1.9, y + 0.05); lanternPts.push({ x: x - 1.5, y: y + 2.1, z: z + bw / 2 + 0.6, s: 0.6 }, { x: x + 1.5, y: y + 2.1, z: z + bw / 2 + 0.6, s: 0.6 }); glowPts.push(x - 1.5, y + 2.1, z + bw / 2 + 0.6, x + 1.5, y + 2.1, z + bw / 2 + 0.6); }
      else for (const s of [-1, 1]) { woodB.box([x, 0, z + s * (bw / 2 + 0.25)], t0, bw + 0.6, 0.08, 0.5, y); woodB.box([x + s * (bw / 2 + 0.25), 0, z], [0, 1], bw + 0.6, 0.08, 0.5, y); }
      const rw = bw + 3.2;
      roofParts.push({ geo: roofGeo(rw, rw, last ? 2.4 : 1.25, { ridge: 0, lift: 0.75, tMax: last ? 1 : 0.62 }), x, y: y + bh, z, mat: 'roofK', bell: true });
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) glowPts.push(x + (a * rw) / 2, y + bh + 0.55, z + (b * rw) / 2);
      y = last ? y + bh + 2.3 : y + bh + 0.48;
    }
    meshAdd(new T.CylinderGeometry(0.5, 0.65, 0.5, 8), M.bronze, x, y + 0.25, z);
    meshAdd(new T.CylinderGeometry(0.15, 0.2, 8.2, 10), M.bronze, x, y + 4.1, z);
    for (let r = 0; r < 9; r++) meshAdd(new T.TorusGeometry(0.44 - r * 0.012, 0.07, 6, 16), M.bronze, x, y + 1.3 + r * 0.5, z).rotation.x = Math.PI / 2;
    meshAdd(new T.ConeGeometry(0.42, 1.0, 8), M.gold, x, y + 7.4, z); meshAdd(new T.SphereGeometry(0.28, 10, 8), M.gold, x, y + 8.45, z);
    obs(x - 3.0, x + 3.0, z - 3.0, z + 3.0, y + 9, 0.9);
    for (const s of [-1, 1]) stoneLantern(x + s * 2.6, z + 8.6, 1.0);
    // 표지판: 동쪽 담(이시가키)에 반쯤 묻혀 있던 것을 탑 마당 입구 왼쪽(담 밖)으로 (2026-12-11 태현님 요청)
    signPost(x - 3.6, z + 21.0, 0, 'pagoda'); infoBox('pagoda', x, 12, z, 7, 24, 7);
    for (const [dx, dz] of [[-5.5, 6], [5.6, 6.5], [-5.8, -5], [5.8, -5.5]]) treeLists.pine.push([x + dx, 0, z + dz, 0.85]);
    SAKURA.push([x - 4.2, 0, z + 12.5, 0.9, 'sakura'], [x + 4.4, 0, z + 12.8, 0.85, 'sakura'], [x, 0, z - 9.5, 1.0, 'shidare']);
  }
  // ---- 금각사 (연못 북쪽 끝 금빛 누각) ----
  function kinkaku() {
    const pts = shorePoly(-21, 1, 9.6, 10.6, 64, 0.1, 3);
    waterBody(pts, { rim: 1.2, depth: 1.2, isl: [[-16.2, 5.5, 1.5], [-25.4, 7.2, 1.1], [-19.5, 9.4, 0.8]], curb: false, rimB: stoneB });
    for (const [x, z, s] of [[-16.2, 5.5, 0.55], [-25.4, 7.2, 0.45], [-19.5, 9.4, 0.32]]) bigPines.push([x, 0, z, s]);
    // 2026-12-11 웅장하게 (태현님 요청): 약 1.4배 · 1층 툇마루(기둥이 벽 밖) · 2 · 3층 금박 + 둘레 금 난간 · 깊고 두꺼운 처마 + 서까래 끝 · 큰 봉황
    const x = -21, d1 = 10.4, z = -6.9 - d1 / 2, t0 = [1, 0], w1 = 14, h1 = 4.0;
    stoneB.box([x, 0, z], t0, w1 + 2.2, d1 + 2.2, 0.95, -0.8);
    woodLB.box([x, 0, z], t0, w1 + 0.8, d1 + 0.8, 0.2, 0.15);
    // 서까래 끝: 벽에서 처마 쪽으로 0.5m 간격 나무 각재
    const rafters = (w, d, y, ov) => {
      for (const [ax, az, L, alongX] of [[0, d / 2, w, 1], [0, -d / 2, w, 1], [w / 2, 0, d, 0], [-w / 2, 0, d, 0]]) {
        const n = Math.round(L / 0.5);
        for (let k = 0; k <= n; k++) { const o = -L / 2 + (k * L) / n; if (alongX) woodLB.box([x + o, 0, z + az + (Math.sign(az) * ov) / 2], [0, 1], ov, 0.13, 0.15, y); else woodLB.box([x + ax + (Math.sign(ax) * ov) / 2, 0, z + o], [1, 0], ov, 0.13, 0.15, y); }
      }
    };
    // 둘레 툇마루 + 금 난간
    const bal = (bw, bd, by) => {
      woodLB.box([x, 0, z], t0, bw, bd, 0.16, by);
      const nn = (L) => Math.max(2, Math.round(L / 1.1));
      for (const s of [-1, 1]) {
        for (const [yy, hh] of [[by + 1.0, 0.1], [by + 0.55, 0.07]]) { goldLB.box([x, 0, z + (s * bd) / 2], t0, bw, 0.1, hh, yy); goldLB.box([x + (s * bw) / 2, 0, z], [0, 1], bd, 0.1, hh, yy); }
        for (let k = 0; k <= nn(bw); k++) goldLB.box([x - bw / 2 + (k * bw) / nn(bw), 0, z + (s * bd) / 2], t0, 0.13, 0.13, 0.95, by + 0.16);
        for (let k = 1; k < nn(bd); k++) goldLB.box([x + (s * bw) / 2, 0, z - bd / 2 + (k * bd) / nn(bd)], t0, 0.13, 0.13, 0.95, by + 0.16);
      }
    };
    // 1층: 기둥 7 x 5 · 머리 보 · 안쪽 벽(장지문)
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) woodLB.box([x - w1 / 2 + (i * w1) / 6, 0, z + (s * d1) / 2], t0, 0.34, 0.34, h1, 0.35);
    for (let j = 1; j < 4; j++) for (const s of [-1, 1]) woodLB.box([x + (s * w1) / 2, 0, z - d1 / 2 + (j * d1) / 4], t0, 0.34, 0.34, h1, 0.35);
    for (const s of [-1, 1]) { woodLB.box([x, 0, z + (s * d1) / 2], t0, w1 + 0.4, 0.3, 0.42, h1 - 0.1); woodLB.box([x + (s * w1) / 2, 0, z], [0, 1], d1 + 0.4, 0.3, 0.42, h1 - 0.1); }
    const iw = w1 - 2.4, id = d1 - 2.4;
    plasterB.box([x, 0, z], t0, iw, id - 0.12, h1 - 0.2, 0.35);
    latB.quad([x - iw / 2, 0.45, z + id / 2], [x + iw / 2, 0.45, z + id / 2], [x + iw / 2, h1 - 0.1, z + id / 2], [x - iw / 2, h1 - 0.1, z + id / 2], [0, 0, 1]);
    for (const s of [-1, 1]) latB.quad([x + s * (iw / 2 + 0.01), 0.45, z - id / 2 + 0.2], [x + s * (iw / 2 + 0.01), 0.45, z + id / 2 - 0.2], [x + s * (iw / 2 + 0.01), h1 - 0.1, z + id / 2 - 0.2], [x + s * (iw / 2 + 0.01), h1 - 0.1, z - id / 2 + 0.2], [s, 0, 0]);
    darkB.box([x, 0, z], t0, w1 + 0.5, d1 + 0.5, 0.22, h1 + 0.3);
    const ex1 = 2.7, ey1 = h1 + 0.5;
    roofT(roofParts, w1 + ex1 * 2, d1 + ex1 * 2, 2.0, { tMax: 0.42, lift: 1.0 }, x, ey1, z, 0, 'roofS', 0.38, 'soffitD');
    rafters(w1 + 0.5, d1 + 0.5, ey1 - 0.6, ex1 - 0.55);
    // 2층 (금박): 둘레 툇마루 · 금 난간 · 위아래 검은 띠 · 창
    const y2 = ey1 + 0.42, w2 = 12.4, d2 = 9.0, h2 = 3.6;
    goldLB.box([x, 0, z], t0, w2, d2, h2, y2);
    bal(w2 + 1.8, d2 + 1.8, y2);
    blackB.box([x, 0, z], t0, w2 + 0.1, d2 + 0.1, 0.24, y2 + h2 - 0.45);
    blackB.box([x, 0, z], t0, w2 + 0.1, d2 + 0.1, 0.18, y2 + 0.16);
    for (const s of [-1, 1]) { winRow(winB, x, z + s * (d2 / 2 + 0.03), 'x', s, w2 - 1.6, y2 + 1.1, 5, 1.3, 1.5); winRow(winB, x + s * (w2 / 2 + 0.03), z, 'z', s, d2 - 1.6, y2 + 1.1, 3, 1.3, 1.5); }
    const ex2 = 2.5, ey2 = y2 + h2 + 0.15;
    roofT(roofParts, w2 + ex2 * 2, d2 + ex2 * 2, 1.9, { tMax: 0.55, lift: 1.0 }, x, ey2, z, 0, 'roofS', 0.36, 'soffitD');
    rafters(w2 + 0.3, d2 + 0.3, ey2 - 0.58, ex2 - 0.55);
    // 3층 (금박): 둘레 난간 · 창 · 큰 사모지붕 + 봉황
    const y3 = ey2 + 0.62, w3 = 7.6, h3 = 3.3;
    goldLB.box([x, 0, z], t0, w3, w3, h3, y3);
    bal(w3 + 1.6, w3 + 1.6, y3);
    blackB.box([x, 0, z], t0, w3 + 0.1, w3 + 0.1, 0.22, y3 + h3 - 0.42);
    for (const s of [-1, 1]) { winRow(winB, x, z + s * (w3 / 2 + 0.03), 'x', s, w3 - 1.6, y3 + 0.9, 2, 1.2, 1.6); winRow(winB, x + s * (w3 / 2 + 0.03), z, 'z', s, w3 - 1.6, y3 + 0.9, 2, 1.2, 1.6); }
    const ry3 = y3 + h3 + 0.15, ex3 = 2.9, rh3 = 3.9;
    roofT(roofParts, w3 + ex3 * 2, w3 + ex3 * 2, rh3, { ridge: 0, lift: 1.3 }, x, ry3, z, 0, 'roofS', 0.4, 'soffitD');
    rafters(w3 + 0.3, w3 + 0.3, ry3 - 0.62, ex3 - 0.55);
    { // 봉황 (1.7배) + 받침
      const G = new T.Group(); G.position.set(x, ry3 + rh3 - 0.05, z); G.scale.setScalar(1.7); scene.add(G);
      const ped = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 0.25, 8), M.goldLeaf); ped.position.y = 0.0; G.add(ped);
      const b = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), M.goldLeaf); b.scale.set(1, 0.9, 1.6); b.position.y = 0.45; G.add(b);
      for (const s of [-1, 1]) { const wg = new T.Mesh(new T.BoxGeometry(0.9, 0.06, 0.4), M.goldLeaf); wg.position.set(s * 0.5, 0.6, -0.05); wg.rotation.z = s * 0.5; G.add(wg); }
      const tl = new T.Mesh(new T.ConeGeometry(0.16, 0.9, 6), M.goldLeaf); tl.position.set(0, 0.6, -0.6); tl.rotation.x = -1.1; G.add(tl);
      const st = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.3, 6), M.goldLeaf); st.position.y = 0.12; G.add(st);
    }
    for (const gx of [-4.5, 0, 4.5]) glowPts.push(x + gx, 1.8, z + d1 / 2 + 0.6);
    obs(x - w1 / 2 - 1.1, x + w1 / 2 + 1.1, z - d1 / 2 - 1.1, z + d1 / 2 + 1.1, 24, -2);
    for (const [rx, rz, r] of [[-12.8, -3.5, 0.9], [-29.5, -2.5, 1.0], [-28.5, 9.5, 0.8], [-13.5, 10.5, 0.7], [-22.5, 4.5, 0.6]]) { rockLumps.push([rx, rz, r]); if (!inWater(rx, rz)) circ(rx, rz, r * 1.1, r * 2); }
    for (const [px, pz, s] of [[-30.8, -6, 0.9], [-11.2, -1, 0.85], [-31, 10, 0.8], [-11.5, 13, 0.75]]) bigPines.push([px, 0, pz, s]);
    SAKURA.push([-31, 0, -19.5, 0.9, 'sakura'], [-11.5, 0, -19, 0.9, 'sakura'], [-31.5, 0, 18, 0.85, 'shidare']);
    signPost(-29, 17, 0, 'kinkaku'); infoBox('kinkaku', x, 8.5, z, 15, 18, 12);
  }
  // ---- 천 개의 도리이 (구불구불한 주홍 문 터널) + 작은 신사 ----
  function foxStatue(x, z, ry, y0) {
    const G = new T.Group(); G.position.set(x, y0, z); G.rotation.y = ry; scene.add(G);
    const ped = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), M.stoneDark); ped.position.y = 0.45; G.add(ped);
    const body = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), M.marble); body.scale.set(0.8, 1.25, 1); body.position.y = 1.25; G.add(body);
    const head = new T.Mesh(new T.ConeGeometry(0.2, 0.5, 8), M.marble); head.rotation.x = Math.PI / 2; head.position.set(0, 1.72, 0.18); G.add(head);
    for (const s of [-1, 1]) { const ear = new T.Mesh(new T.ConeGeometry(0.07, 0.22, 4), M.marble); ear.position.set(s * 0.11, 1.92, 0.02); G.add(ear); }
    const tail = new T.Mesh(new T.ConeGeometry(0.14, 0.7, 6), M.marble); tail.position.set(0, 1.4, -0.38); tail.rotation.x = -0.6; G.add(tail);
    const bib = new T.Mesh(new T.ConeGeometry(0.24, 0.2, 8, 1, true), M.ver); bib.position.set(0, 1.5, 0.05); G.add(bib);
    G.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    circ(x, z, 0.6, y0 + 2);
    // Tripo 여우상(돌 받침 포함, 붉은 턱받이). 오면 단순 여우상은 숨김. 오른쪽 상은 좌우 반전 (2026-12-11 태현님 요청)
    jpModel('kitsune.glb').then((m) => {
      if (!m) return;
      const g = normGeo(m, FOX_H), mt = m.material; mt.roughness = 0.85; mt.metalness = 0; mt.side = T.DoubleSide;
      if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.18; }
      for (const o of [...G.children]) o.visible = false;
      mt.color = new T.Color(0xc4beb4);
      // 모델은 몸이 -X, 고개는 +Z 쪽으로 45° 돌아 있음 → 몸이 앞(+z)을 보게 돌리고, 오른쪽 상은 고개가 안쪽을 보게 반전
      const fm = new T.Mesh(g, mt); fm.rotation.y = FOX_FWD; fm.scale.set(1.2, 1, ry < 0 ? -1.2 : 1.2); fm.castShadow = true; fm.receiveShadow = true; fm.name = 't6-kitsune'; G.add(fm);
      renderer.shadowMap.needsUpdate = true;
    });
  }
  const FOX_H = 2.2, FOX_FWD = Math.PI / 2;
  function senbon() {
    const t0 = [1, 0], z0 = -36.5, z1 = -73.5, step = 0.9, n = Math.round((z0 - z1) / step);
    const px = (z) => 26 + 1.6 * Math.sin((z - z0) / 6.5);
    for (let k = 0; k < n; k++) { const za = z0 - k * step, zb = za - step, xa = px(za), xb = px(zb); gravelB.quad([xa - 1.35, 0.03, za], [xa + 1.35, 0.03, za], [xb + 1.35, 0.03, zb], [xb - 1.35, 0.03, zb], [0, 1, 0]); }
    for (let k = 0; k <= n; k++) {
      const z = z0 - k * step, x = px(z), d = (px(z + 0.05) - px(z - 0.05)) / 0.1, nL = Math.hypot(1, d), ux = 1 / nL, uz = -d / nL, tA = [ux, uz];
      const h = 3.1 + (k % 9 === 0 ? 0.4 : 0), half = 1.3;
      for (const s of [-1, 1]) { const qx = x + ux * half * s, qz = z + uz * half * s; verB.box([qx, 0, qz], tA, 0.24, 0.24, h, 0); blackB.box([qx, 0, qz], tA, 0.3, 0.3, 0.32, 0); circ(qx, qz, 0.17, h + 0.3); }
      verB.box([x, 0, z], tA, half * 2 + 0.5, 0.2, 0.22, h - 0.62);
      verB.box([x, 0, z], tA, half * 2 + 0.9, 0.26, 0.22, h - 0.05);
      blackB.box([x, 0, z], tA, half * 2 + 1.15, 0.3, 0.16, h + 0.17);
      if (k % 7 === 3) for (const s of [-1, 1]) { const lx = x + ux * (half + 0.8) * s, lz = z + uz * (half + 0.8) * s; woodB.box([lx, 0, lz], tA, 0.12, 0.12, 1.1, 0); lanternPts.push({ x: lx, y: 1.25, z: lz, s: 0.5 }); glowPts.push(lx, 1.25, lz); circ(lx, lz, 0.25, 1.6); }
      if (k % 3 === 0) for (const s of [-1, 1]) { const dd = 3.8 + rnd() * 2.6; treeLists[rnd() < 0.6 ? 'cypress' : 'broad'].push([x + ux * dd * s, 0, z + uz * dd * s, 0.75 + rnd() * 0.3]); }
    }
    const sz = z1 - 4.4, sx = px(z1);
    stoneB.box([sx, 0, sz], t0, 6.4, 5.2, 0.4, 0); FLOORS.push({ k: 'rect', x0: sx - 3.2, x1: sx + 3.2, z0: sz - 2.6, z1: sz + 2.6, y: 0.4 });
    jhall(sx, sz - 0.8, 3.6, 2.6, 2.3, 0.4, { colB: verB, mat: 'roofK', base: false, bay: 1.8, over: 1.0, ridge: 2.2 });
    woodB.box([sx, 0, sz + 1.2], t0, 1.4, 0.7, 0.8, 0.4); obs(sx - 0.75, sx + 0.75, sz + 0.8, sz + 1.6, 1.4, 0);
    for (const s of [-1, 1]) { foxStatue(sx + s * 2.2, sz + 1.8, s * -0.35, 0.4); stoneLantern(sx + s * 2.6, sz + 3.6, 0.95); }
    lanternPts.push({ x: sx - 1.2, y: 2.4, z: sz + 0.7, s: 0.6 }, { x: sx + 1.2, y: 2.4, z: sz + 0.7, s: 0.6 }); glowPts.push(sx - 1.2, 2.4, sz + 0.7, sx + 1.2, 2.4, sz + 0.7);
    signPost(px(z0) + 4.2, z0 + 2.4, 0, 'torii'); infoBox('torii', 26, 2, -55, 5, 4, 38);
  }
  // 대불 앞 촛대 (2026-12-11 태현님 요청: 촛불 2개 퀄리티 상향)
  // 청동 촛대(돌림 모양: 넓은 받침 · 마디 있는 가는 기둥 · 촛농 받이 접시) + 붉은 일본 초(와로소쿠, 위가 넓음) + 촛농 흘러내린 자국
  // + 심지 + 카메라를 향해 일렁이는 불꽃(속은 희고 노랑 · 가장자리 주황 · 밑동은 푸름) + 작은 빛무리
  const candleU = { uT: { value: 0 } };
  function candleStand(x, y0, z, seed) {
    const G = new T.Group(); G.position.set(x, y0, z); G.name = 't6-candle'; scene.add(G);
    const prof = [[0, 0], [0.44, 0], [0.46, 0.03], [0.42, 0.07], [0.3, 0.12], [0.2, 0.2], [0.12, 0.3], [0.075, 0.36], [0.07, 0.5], [0.11, 0.54], [0.11, 0.58], [0.065, 0.62], [0.055, 0.95], [0.1, 0.99], [0.1, 1.03], [0.06, 1.07], [0.06, 1.12], [0.29, 1.178], [0.33, 1.2], [0.3, 1.212], [0.07, 1.19], [0.05, 1.22], [0, 1.22]].map(([r, h]) => new T.Vector2(r, h));
    const bz2 = candleStand.mat || (candleStand.mat = Object.assign(M.bronze.clone(), { side: T.DoubleSide, metalness: 0.45, roughness: 0.5 }));
    const st = new T.Mesh(new T.LatheGeometry(prof, 32), bz2); st.castShadow = true; st.receiveShadow = true; G.add(st);
    // 초: 아래 0.055 → 위 0.08로 넓어지는 붉은 초, 윗면은 살짝 오목 · 녹은 촛농이 옆으로 흐름
    const wax = new T.MeshStandardMaterial({ color: 0xc0301f, roughness: 0.45, metalness: 0, emissive: 0x5a1008, emissiveIntensity: 0.6 });
    const CH = 0.46, cy = 1.2;
    const cp = [[0, 0], [0.055, 0], [0.065, CH * 0.5], [0.08, CH], [0.072, CH + 0.012], [0.04, CH - 0.01], [0, CH - 0.015]].map(([r, h]) => new T.Vector2(r, h));
    const cd = new T.Mesh(new T.LatheGeometry(cp, 24), wax); cd.position.y = cy; cd.castShadow = true; G.add(cd);
    const R2 = treeRng(Math.round(seed * 9999) + 7);
    for (let k = 0; k < 4; k++) { const a = R2() * 6.28, L = 0.06 + R2() * 0.12, dg = new T.CapsuleGeometry(0.012, L, 3, 6); const dm = new T.Mesh(dg, wax); dm.position.set(Math.cos(a) * 0.077, cy + CH - L / 2 - 0.005, Math.sin(a) * 0.077); G.add(dm); }
    const wk = new T.Mesh(new T.CylinderGeometry(0.006, 0.008, 0.05, 5), new T.MeshBasicMaterial({ color: 0x1a120c })); wk.position.y = cy + CH + 0.01; G.add(wk);
    // 불꽃
    const fg = new T.PlaneGeometry(0.16, 0.34); fg.translate(0, 0.15, 0);
    const fm = new T.ShaderMaterial({ uniforms: { uT: candleU.uT, uSeed: { value: seed } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false,
      vertexShader: 'uniform float uT; uniform float uSeed; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float fl = sin(uT * 7.3 + uSeed * 20.) * .5 + sin(uT * 13.1 + uSeed * 9.) * .3 + sin(uT * 2.3 + uSeed) * .4; p.x += fl * .012 * uv.y * uv.y; p.y *= 1. + fl * .06; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'varying vec2 vUv; void main(){ float y = vUv.y; float x = (vUv.x - .5) * 2.; float w = .95 * sqrt(max(0., y / .35)) * (1. - smoothstep(.3, 1., y)) + .001; w = y < .35 ? .95 * pow(y / .35, .55) : .95 * pow(1. - (y - .35) / .65, .85); float d = abs(x) / max(.02, w); float body = 1. - smoothstep(.55, 1., d); float core = (1. - smoothstep(0., .55, d)) * smoothstep(.12, .3, y) * (1. - smoothstep(.45, .8, y)); vec3 col = mix(vec3(1., .45, .08), vec3(1., .78, .3), body); col = mix(col, vec3(1., .97, .85), core); float blue = (1. - smoothstep(.05, .2, y)) * body; col = mix(col, vec3(.25, .4, 1.), blue * .7); float a = body * (1. - smoothstep(.88, 1., y)); a *= mix(1., .55, blue); gl_FragColor = vec4(col * a * 1.6, a); }' });
    const fl = new T.Mesh(fg, fm); fl.position.y = cy + CH + 0.02; fl.renderOrder = 7; G.add(fl);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xffa860, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.45, toneMapped: false })); halo.position.y = cy + CH + 0.17; halo.scale.set(0.9, 0.9, 1); halo.renderOrder = 6; G.add(halo);
    const halo2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xff8a40, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.18, toneMapped: false })); halo2.position.y = cy + CH + 0.15; halo2.scale.set(2.6, 2.6, 1); halo2.renderOrder = 6; G.add(halo2);
    const wp = new T.Vector3();
    TICKS.push((t) => {
      if ((player.x - x) ** 2 + (player.z - z) ** 2 > 3600) return;
      candleU.uT.value = t;
      if (camera) { fl.getWorldPosition(wp); fl.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z); }
      const k = 0.9 + Math.sin(t * 9.1 + seed * 30) * 0.05 + Math.sin(t * 3.7 + seed * 11) * 0.06; halo.material.opacity = 0.42 * k; halo2.material.opacity = 0.18 * k;
    });
  }
  // ---- 대불전 + 사슴 공원 ----
  function daibutsu() {
    const t0 = [1, 0], cx = 21, cz = -19.5, w = 19, d = 12, ch = 9, b = 0.6, P = 1.4;
    ishiMass(cx - w / 2 - P, cx + w / 2 + P, cz - d / 2 - P, cz + d / 2 + P, b, { bat: 0.2, obs: false, topB: stoneB });
    FLOORS.push({ k: 'rect', x0: cx - w / 2 - P, x1: cx + w / 2 + P, z0: cz - d / 2 - P, z1: cz + d / 2 + P, y: b });
    FLOORS.push({ k: 'rampZ', x0: cx - 3, x1: cx + 3, z0: cz + d / 2 + P, z1: cz + d / 2 + P + 2.2, y0: b, y1: 0 });
    for (let k = 0; k < 3; k++) stoneB.box([cx, 0, cz + d / 2 + P + (k + 0.5) * 0.72], t0, 6, 0.72, b * (1 - k / 3), 0);
    obs(cx - w / 2 - P - 0.3, cx - 3.1, cz + d / 2 + P, cz + d / 2 + P + 0.3, b + 0.6, -1); obs(cx + 3.1, cx + w / 2 + P + 0.3, cz + d / 2 + P, cz + d / 2 + P + 0.3, b + 0.6, -1);
    const nx = 6, colX = (i) => cx - w / 2 + (i * w) / nx;
    // 앞쪽 가운데 기둥은 없음: 문 안 대불이 바로 보이게 (2026-12-11 태현님 요청)
    for (let i = 0; i <= nx; i++) for (const z of [cz - d / 2, cz + d / 2]) { if (i === nx / 2 && z > cz) continue; woodB.box([colX(i), 0, z], t0, 0.6, 0.6, ch, b); circ(colX(i), z, 0.4, b + ch); }
    for (const zz of [cz - d / 6, cz + d / 6]) for (const s of [-1, 1]) { woodB.box([cx + (s * w) / 2, 0, zz], t0, 0.6, 0.6, ch, b); circ(cx + (s * w) / 2, zz, 0.4, b + ch); }
    plasterB.box([cx, 0, cz - d / 2 + 0.15], t0, w, 0.2, ch, b); obs(cx - w / 2, cx + w / 2, cz - d / 2 - 0.2, cz - d / 2 + 0.5, b + ch + 1, b - 1);
    for (const s of [-1, 1]) { plasterB.box([cx + s * (w / 2 - 0.15), 0, cz], [0, 1], d - 0.04, 0.2, ch, b); obs(cx + s * (w / 2 - 0.15) - 0.35, cx + s * (w / 2 - 0.15) + 0.35, cz - d / 2, cz + d / 2, b + ch + 1, b - 1); }
    woodB.box([cx, 0, cz - d / 2 + 0.37], t0, w - 0.42, 0.1, 1.2, b); for (const s of [-1, 1]) woodB.box([cx + s * (w / 2 - 0.37), 0, cz], [0, 1], d - 0.42, 0.1, 1.2, b);
    const openW = (2 * w) / nx;
    for (const s of [-1, 1]) {
      const xa = cx + (s * openW) / 2, xb = cx + (s * w) / 2, xc = (xa + xb) / 2, L = Math.abs(xb - xa), zf = cz + d / 2;
      latB.quad([xa, b + 0.2, zf - 0.08], [xb, b + 0.2, zf - 0.08], [xb, b + ch - 2.2, zf - 0.08], [xa, b + ch - 2.2, zf - 0.08], [0, 0, 1]);
      plasterB.box([xc, 0, zf - 0.3], t0, L, 0.12, ch - 2.4, b + 0.2);
      plasterB.box([xc, 0, zf - 0.15], t0, L, 0.28, 2.2, b + ch - 2.2);
      obs(Math.min(xa, xb), Math.max(xa, xb), zf - 0.45, zf + 0.2, b + ch + 1, b - 1);
    }
    plasterB.box([cx, 0, cz + d / 2 - 0.15], t0, openW, 0.28, 1.4, b + ch - 1.4);
    // 천장: 대불 위는 한 단 높인 우물천장 (대불 광배가 천장에 잘리지 않게, 2026-12-11 태현님 요청)
    {
      const ox = 4.6, oz = 3.4, zc = cz - 1.2, Y0 = b + ch, Y1 = Y0 + 1.1, zf = cz + d / 2, zb = cz - d / 2;
      darkB.box([cx, 0, (zc + oz + zf) / 2], t0, w, zf - zc - oz, 0.3, Y0);
      darkB.box([cx, 0, (zb + zc - oz) / 2], t0, w, zc - oz - zb, 0.3, Y0);
      for (const s of [-1, 1]) darkB.box([cx + s * (ox + w / 2) / 2, 0, zc], t0, w / 2 - ox, oz * 2, 0.3, Y0);
      // 안쪽을 향한 벽 4면 + 위 판
      const xa = cx - ox, xb = cx + ox, za = zc - oz, zb2 = zc + oz;
      const Yw = Y0 + 0.3;
      woodB.quad([xa, Yw, za], [xb, Yw, za], [xb, Y1, za], [xa, Y1, za], [0, 0, 1]);
      woodB.quad([xa, Yw, zb2], [xb, Yw, zb2], [xb, Y1, zb2], [xa, Y1, zb2], [0, 0, -1]);
      woodB.quad([xa, Yw, za], [xa, Yw, zb2], [xa, Y1, zb2], [xa, Y1, za], [1, 0, 0]);
      woodB.quad([xb, Yw, za], [xb, Yw, zb2], [xb, Y1, zb2], [xb, Y1, za], [-1, 0, 0]);
      goldLB.quad([xa, Y1, za], [xb, Y1, za], [xb, Y1, zb2], [xa, Y1, zb2], [0, -1, 0]);
      // 격자 살 + 금색 테
      for (let k = 1; k < 6; k++) woodB.box([xa + (k * (xb - xa)) / 6, 0, zc], t0, 0.16, oz * 2, 0.22, Y1 - 0.22);
      for (let k = 1; k < 4; k++) woodB.box([cx, 0, za + (k * (zb2 - za)) / 4], t0, ox * 2, 0.16, 0.22, Y1 - 0.22);
      for (const s of [-1, 1]) { goldB.box([cx, 0, zc + s * (oz - 0.06)], t0, ox * 2, 0.12, 0.12, Y0 + 0.02); goldB.box([cx + s * (ox - 0.06), 0, zc], t0, 0.12, oz * 2, 0.12, Y0 + 0.02); }
      // 우물천장 둘레 경사 판 (안에서 보이는 단 차이를 부드럽게)
      for (const s of [-1, 1]) { woodB.box([cx, 0, zc + s * (oz - 0.25)], t0, ox * 2, 0.5, 0.16, Y0 + 0.55); woodB.box([cx + s * (ox - 0.25), 0, zc], t0, 0.5, oz * 2, 0.16, Y0 + 0.55); }
    }
    roofParts.push({ geo: roofGeo(w + 5, d + 5, 2.6, { tMax: 0.45, lift: 0.9 }), x: cx, y: b + ch + 0.3, z: cz, mat: 'roofK', bell: true });
    const uy = b + ch + 1.2, uw = w - 3, ud = d - 2.4, uh = 4;
    plasterB.box([cx, 0, cz], t0, uw, ud, uh, uy);
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) woodB.box([cx - uw / 2 + (i * uw) / 6, 0, cz + (s * ud) / 2], t0, 0.4, 0.4, uh, uy);
    winRow(winB, cx, cz + ud / 2 + 0.03, 'x', 1, uw - 2, uy + 1.3, 6, 1.4, 1.3);
    darkB.box([cx, 0, cz], t0, uw + 0.6, ud + 0.6, 0.3, uy + uh);
    const rw = uw + 7, rd = ud + 6.5, rh = 6.4, ridge = rw - rd + 2, ry0 = uy + uh + 0.3;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge, lift: 1.3 }), x: cx, y: ry0, z: cz, mat: 'roofK', bell: true });
    darkB.box([cx, 0, cz], t0, ridge + 0.6, 0.6, 0.6, ry0 + rh - 0.3);
    // 금 치미 (용마루 양 끝, 안쪽으로 휜 지느러미 모양 · 2026-12-12 고급화)
    for (const s of [-1, 1]) { const ex = cx + s * (ridge / 2 + 0.15); goldB.box([ex, 0, cz], t0, 0.8, 0.7, 0.9, ry0 + rh - 0.2); for (let k = 0; k < 14; k++) { const t = k / 13; goldB.box([ex - s * (0.05 + t * t * 0.95), 0, cz], t0, 0.66 - t * 0.34, 0.6 - t * 0.22, 0.3, ry0 + rh + 0.6 + k * 0.17); } for (let k = 0; k < 6; k++) goldB.box([ex - s * (0.36 + k * 0.05), 0, cz], t0, 0.06, 0.64, 1.5 - k * 0.16, ry0 + rh + 0.6); }
    // 대불 (Tripo 자체 제작 모델) + 연꽃 받침
    const bx = cx, bz = cz - 1.8, by = b;
    meshAdd(new T.CylinderGeometry(3.0, 3.3, 1.0, 28), M.bronze, bx, by + 0.5, bz);
    circ(bx, bz, 3.5, by + 9, by - 0.5);
    const ph = meshAdd(new T.SphereGeometry(2.2, 16, 12), M.bronze, bx, by + 3.6, bz); ph.scale.set(1.2, 1.25, 0.9);
    jpModel('buddha.glb').then((m) => {
      if (!m) return;
      const g = normGeo(m, 8.4), mt = m.material; mt.roughness = 0.5; mt.metalness = 0.3; mt.envMapIntensity = 1.4;
      if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffd9a8); mt.emissiveIntensity = 0.85; }
      const bm = new T.Mesh(g, mt); bm.position.set(bx, by + 1.0, bz); bm.castShadow = true; bm.receiveShadow = true; bm.name = 't5-buddha'; scene.add(bm);
      ph.parent?.remove(ph); renderer.shadowMap.needsUpdate = true;
    });
    for (const s of [-1, 1]) candleStand(bx + s * 2.2, by, bz + 4.2, s > 0 ? 0.7 : 0.2);
    // 앞 청동 팔각 등 (문 정면을 가리지 않게 오른쪽 옆으로)
    { const lx = cx + 5.2, lz = cz + d / 2 + P + 3.2; stoneB.box([lx, 0, lz], t0, 1.6, 1.6, 0.5, 0); meshAdd(new T.CylinderGeometry(0.22, 0.26, 1.6, 8), M.bronze, lx, 1.3, lz); meshAdd(new T.CylinderGeometry(0.75, 0.75, 1.0, 8), M.bronze, lx, 2.6, lz); meshAdd(new T.ConeGeometry(1.15, 0.8, 8), M.bronze, lx, 3.5, lz); meshAdd(new T.SphereGeometry(0.2, 8, 6), M.gold, lx, 4.0, lz); glowPts.push(lx, 2.6, lz); circ(lx, lz, 1.0, 4.2); }
    signPost(cx - 9, cz + d / 2 + P + 5, 0, 'daibutsu'); infoBox('daibutsu', cx, 8, cz, w, 16, d);
    NOTREE.push([cx - w / 2 - 3, cx + w / 2 + 3, cz - d / 2 - 3, cz + d / 2 + 9]);
    ROOF_HIDE.push([cx - w / 2 - 2.5, cx + w / 2 + 2.5, cz - d / 2 - 2.5, cz + d / 2 + 2.5, b + ch + 0.4]);
    // 사슴 (서 있는 · 누운)
    for (const [x, z, ry, t] of [[12.5, -3, 0.6, 'st'], [15, 2, -1.2, 'lie'], [18.2, 6.5, 2.2, 'st'], [24.5, 3.5, -2.6, 'lie'], [28.8, -2.5, 1.4, 'st'], [30.5, 8, -0.4, 'st'], [13.5, 12.5, 2.9, 'lie'], [21.5, 14.5, 0.3, 'st'], [27.5, 16.5, -1.9, 'lie'], [16.5, 19, 1.0, 'st'], [31, 20.5, 2.4, 'lie'], [11, 7.5, -2.2, 'st']]) DEER.push([x, z, ry, t]);
    for (const [x, z] of [[11.2, -8.5], [31.5, -8.6], [11.5, 21.5], [31.8, 13]]) SAKURA.push([x, 0, z, 0.95, 'sakura']);
    for (const [x, z] of [[20.5, 9.5], [26, 11]]) treeLists.broad.push([x, 0, z, 1.0]);
    for (let z = -6; z <= 20; z += 6.5) for (const x of [9.6, 32.4]) stoneLantern(x, z, 0.85);
  }
  // ---- 대나무숲 · 노천 온천 (천수각 뒤뜰) ----
  function steamAt(x, z, rx, rz, n = 14) {
    const tx = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
    const list = [];
    for (let i = 0; i < n; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0, color: 0xeaf2f2, fog: true })); sp.renderOrder = 4; scene.add(sp); list.push({ sp, x: x + (rnd() - 0.5) * rx * 1.5, z: z + (rnd() - 0.5) * rz * 1.5, ph: rnd() }); }
    TICKS.push((t) => { for (const s of list) { const k = (t * 0.12 + s.ph) % 1; s.sp.position.set(s.x + Math.sin(t * 0.3 + s.ph * 6) * 0.3, -0.2 + k * 3.2, s.z); const sc = 1.2 + k * 2.6; s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = 0.3 * Math.sin(Math.PI * k); } });
  }
  function onsenBamboo() {
    const t0 = [1, 0], ox = -20.5, oz = -91.6;
    const pts = shorePoly(ox, oz, 6.0, 3.9, 40, 0.16, 4);
    const w = waterBody(pts, { rim: 0.9, depth: 0.9, curb: false, rimB: stoneB, y: -0.25 }); w.onsen = true;
    { const wm = scene.children.filter((o) => o.name === 't5-water').pop(); if (wm) { wm.material = M.onsen; wm.name = 't5-onsen'; } }
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.5) continue; const f = 1 + 0.16 * (Math.sin(a * 3 + 4) * 0.6 + Math.sin(a * 7 + 9.2) * 0.4), x = ox + Math.cos(a) * 6.0 * f * 1.08, z = oz + Math.sin(a) * 3.9 * f * 1.12, r = 0.5 + rnd() * 0.45; rockLumps.push([x, z, r]); circ(x, z, r, r * 2); }
    steamAt(ox, oz, 6, 3.6, 16);
    // 대나무 울타리 (뒤 · 서쪽)
    for (let x = -33; x <= -9; x += 0.16) bambooB.box([x, 0, -98.6], t0, 0.11, 0.11, 1.9 + Math.sin(x * 7) * 0.05, 0);
    for (let z = -98.6; z <= -86; z += 0.16) bambooB.box([-32.6, 0, z], t0, 0.11, 0.11, 1.9, 0);
    for (const y of [0.5, 1.5]) { woodB.box([-21, 0, -98.45], t0, 24, 0.08, 0.08, y); woodB.box([-32.45, 0, -92.3], [0, 1], 12.6, 0.08, 0.08, y); }
    obs(-33.2, -8.8, -99.2, -98.2, 2.4); obs(-33.2, -32, -99.2, -85.6, 2.4);
    jhall(-28.6, -95.4, 4.0, 3.0, 2.4, 0.3, { mat: 'roofS', bay: 2.0, over: 1.0 });
    for (const [x, z] of [[-13.5, -87.2], [-27, -87.4]]) stoneLantern(x, z, 0.9);
    for (let k = 0; k < 6; k++) woodLB.box([-12.6 - k * 0.9, 0, -88.2 - k * 0.15], t0, 0.7, 1.2, 0.1, 0);
    // 대나무숲 (동쪽 뒤뜰 산책로 + 온천 둘레)
    const pathX = (z) => 20 + 3.0 * Math.sin((z + 84) / 4.5);
    for (let z = -84.6; z > -99; z -= 0.75) { const x = pathX(z); stoneB.box([x + (rnd() - 0.5) * 0.3, 0, z], [1, 0], 0.9, 0.6, 0.08, 0); if (Math.round(z * 4) % 12 === 0) { lanternPts.push({ x: x + 1.5, y: 0.8, z, s: 0.45 }); glowPts.push(x + 1.5, 0.8, z); woodB.box([x + 1.5, 0, z], [1, 0], 0.08, 0.08, 0.65, 0); } }
    for (let k = 0; k < 4200 && BAMBOO.length < 780; k++) {
      const east = rnd() < 0.62, x = east ? 8.2 + rnd() * 25.3 : -33.4 + rnd() * 25.2, z = -99.0 + rnd() * 13.8;
      if (east && Math.abs(x - pathX(z)) < 1.5) continue;
      if (!east) {
        if (Math.hypot((x - ox) / 7.8, (z - oz) / 5.6) < 1) continue;
        if (z > -89 && x > -28.5 && x < -11) continue;
        if (x > -31 && x < -26 && z < -93) continue;
        if (Math.hypot(x + 11, z + 88) < 3) continue;
        if (z < -98.2 || x < -32.2) continue;
      }
      if (BAMBOO.some((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 0.36)) continue;
      BAMBOO.push([x, z, 7 + rnd() * 5, 0.8 + rnd() * 0.5]); circ(x, z, 0.12, 12);
    }
    NOTREE.push([-34, -7, -100, -84], [7, 34, -100, -84]);
    signPost(-12.2, -85.4, 0, 'onsen'); infoBox('onsen', ox, 2, oz, 13, 4, 9);
  }
  function bambooMesh() {
    if (!BAMBOO.length) return;
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    const sway = (m, amp) => { m.customProgramCacheKey = () => 'bamboo-' + amp; m.onBeforeCompile = (s) => { s.uniforms.tW = treeWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.13;\n#else\nfloat ph=0.;\n#endif\nfloat sw=${amp};transformed.x+=sin(tW*1.1+ph)*sw;transformed.z+=cos(tW*.9+ph)*sw*.6;`); }; return m; };
    const cg = new T.CylinderGeometry(0.075, 0.095, 1, 6, 6, true); cg.translate(0, 0.5, 0);
    const cm = sway(new T.MeshStandardMaterial({ color: 0x86a85a, roughness: 0.55, emissive: 0x0e1608, emissiveIntensity: 0.5 }), 'position.y*position.y*.5');
    const im = new T.InstancedMesh(cg, cm, BAMBOO.length);
    BAMBOO.forEach(([x, z, h, s], i) => { e.set((rnd() - 0.5) * 0.06, rnd() * 6, (rnd() - 0.5) * 0.06); q.setFromEuler(e); v.set(x, 0, z); sc.set(s, h, s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-bamboo'; scene.add(im);
    const parts = [], col = [];
    for (const [ax, ay, az, r, c] of [[0, 0, 0, 0.9, [0.3, 0.46, 0.18]], [0.5, -0.6, 0.2, 0.7, [0.34, 0.5, 0.2]], [-0.45, -0.9, -0.25, 0.75, [0.27, 0.42, 0.16]], [0.1, -1.6, 0.3, 0.6, [0.32, 0.48, 0.19]]]) { const g = new T.IcosahedronGeometry(r, 0); g.scale(1.2, 0.45, 1.2); g.translate(ax, ay, az); const ng = g.toNonIndexed(); parts.push(ng); for (let i = 0; i < ng.attributes.position.count; i++) col.push(...c); }
    const lg = mergeSimple(parts); lg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const lm = sway(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }), '.5');
    const il = new T.InstancedMesh(lg, lm, BAMBOO.length);
    BAMBOO.forEach(([x, z, h, s], i) => { e.set(0, rnd() * 6, 0); q.setFromEuler(e); v.set(x, h * 0.98, z); sc.setScalar(s * 0.72); m4.compose(v, q, sc); il.setMatrixAt(i, m4); });
    il.instanceMatrix.needsUpdate = true; il.computeBoundingSphere(); il.castShadow = true; il.name = 't5-bamboo-leaf'; scene.add(il);
  }
  // ---- 벚나무: 자리 잡기(나무 심기 전) · 만들기(모델이 오면 가까운 것은 모델) ----
  function sakuraPlace(freeAt) {
    for (const s of SAKURA) circ(s[0], s[2], 0.35, 3, -50);
    for (let k = 0, made = 0; k < 2600 && made < 78; k++) {
      const side = rnd() < 0.5 ? -1 : 1, x = side * (40 + rnd() * 61), z = -100 + rnd() * 204;
      if (!freeAt(x, z, 3.4)) continue;
      if (SAKURA.some((q) => (q[0] - x) ** 2 + (q[2] - z) ** 2 < 36)) continue;
      SAKURA.push([x, 0, z, 0.9 + rnd() * 0.35, rnd() < 0.22 ? 'shidare' : 'sakura']); circ(x, z, 0.35, 3, -50); made++;
    }
  }
  // 벚꽃 카드 (멀리 있는 벚나무: 엇갈린 판 3장)
  let sakuraCardCache = null;
  function sakuraCard() {
    if (sakuraCardCache) return sakuraCardCache;
    const tx = canvasTex(256, 256, (cg, w, h) => {
      cg.clearRect(0, 0, w, h);
      cg.strokeStyle = '#4a3028'; cg.lineCap = 'round';
      cg.lineWidth = 14; cg.beginPath(); cg.moveTo(128, 256); cg.quadraticCurveTo(122, 190, 130, 140); cg.stroke();
      cg.lineWidth = 7; for (const [x2, y2] of [[70, 110], [190, 105], [100, 80], [160, 75], [128, 60]]) { cg.beginPath(); cg.moveTo(128, 160); cg.quadraticCurveTo((128 + x2) / 2, 140, x2, y2); cg.stroke(); }
      let sd = 7; const r2 = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const pinks = ['#f6bfd0', '#ffd6e3', '#efa6bf', '#fbe4ec', '#f3b2c8', '#e996b2'];
      for (let i = 0; i < 520; i++) {
        const a = r2() * Math.PI * 2, rr = Math.sqrt(r2()), x = 128 + Math.cos(a) * rr * 118, y = 100 + Math.sin(a) * rr * 78;
        cg.fillStyle = pinks[Math.floor(r2() * pinks.length)]; cg.globalAlpha = 0.75 + r2() * 0.25;
        cg.beginPath(); cg.arc(x, y + (y > 100 ? 0 : 0), 4 + r2() * 9, 0, Math.PI * 2); cg.fill();
      }
      cg.globalAlpha = 1;
    });
    tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 4;
    const cw = 7.6, ch = 7.2, P = [], U = [], N = [], I = [];
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = Math.cos(a) * cw / 2, az = Math.sin(a) * cw / 2, b = P.length / 3; P.push(-ax, 0, -az, ax, 0, az, ax, ch, az, -ax, ch, -az); U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let j = 0; j < 4; j++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setIndex(I);
    const mat = new T.MeshStandardMaterial({ map: tx, alphaTest: 0.4, side: T.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.22 });
    return (sakuraCardCache = { geo, mat });
  }
  // ---------- 실사풍 나무 (2026-12-11 태현님 요청: 나무 전체를 선명하고 실사로) ----------
  // 벚나무 · 수양벚나무 · 눈 덮인 전나무를 코드로 지음: 줄기 · 가지 = 벚나무 껍질 사진(Poly Haven CC0), 꽃 · 솔잎 = 사진 카드(Tripo 이미지)
  // 가까운 나무 = 이 3D 나무, 먼 나무 = 같은 나무를 시작할 때 한 번 찍어 둔 사진 카드(임포스터, 판 3장 교차)
  const TV = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    nrm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  function treeRng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function geoBuf() { return { P: [], N: [], U: [], I: [] }; }
  function geoOf(B) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(B.U, 2)); g.setIndex(B.I); g.computeBoundingBox(); g.computeBoundingSphere(); return g; }
  // 굽은 가지: 점 목록을 따라 n각 관
  function tubeB(B, pts, r0, r1, n) {
    const { add, sub, mul, cross, nrm } = TV; let len = 0; const b0 = B.P.length / 3;
    for (let k = 0; k < pts.length; k++) {
      const d = nrm(sub(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(k - 1, 0)])), a = nrm(cross(d, Math.abs(d[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])), b = cross(d, a);
      if (k) len += Math.hypot(...sub(pts[k], pts[k - 1]));
      const r = r0 + (r1 - r0) * (k / (pts.length - 1));
      for (let j = 0; j <= n; j++) { const t = (j / n) * Math.PI * 2, o = add(mul(a, Math.cos(t)), mul(b, Math.sin(t))); B.P.push(...add(pts[k], mul(o, r))); B.N.push(...o); B.U.push(j / n, len / (2.4 * Math.max(r0, 0.08))); }
    }
    for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < n; j++) { const a = b0 + k * (n + 1) + j, c = a + n + 1; B.I.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  // 사진 카드 한 장: 가운데 c, 가로 ax · 세로 ay(단위), 크기 w × h, 빛 계산용 법선 n, uv 범위
  function cardB(B, c, ax, ay, w, h, n, u0, v0, u1, v1) {
    const { add, mul } = TV, b = B.P.length / 3, X = mul(ax, w / 2), Y = mul(ay, h / 2);
    for (const [sx, sy, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) { B.P.push(...add(add(c, mul(X, sx)), mul(Y, sy))); B.N.push(...n); B.U.push(u, v); }
    B.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  // 꽃송이: 바깥을 보는 카드 + 직각으로 엇갈린 카드 (어느 쪽에서 봐도 납작하지 않게)
  function blossomB(B, R, p, ctr, size, half) {
    const { sub, cross, nrm, add, mul } = TV, no = nrm(add(nrm(sub(p, ctr)), [(R() - 0.5) * 0.6, 0.25, (R() - 0.5) * 0.6]));
    let ax = nrm(cross([0, 1, 0], no)); if (!isFinite(ax[0])) ax = [1, 0, 0];
    const t = (R() - 0.5) * 1.2, ay0 = cross(no, ax); ax = nrm(add(mul(ax, Math.cos(t)), mul(ay0, Math.sin(t)))); const ay = cross(no, ax);
    const u0 = half ? 0.5 : 0, u1 = half ? 1 : 0.5, sn = nrm(add(sub(p, ctr), [0, 0.6, 0]));
    cardB(B, p, ax, ay, size, size, sn, u0 + 0.06, 0.08, u1 - 0.06, 0.94);
    cardB(B, p, no, ay, size * 0.85, size * 0.85, sn, u0 + 0.06, 0.08, u1 - 0.06, 0.94);
  }
  function sakuraTree(weep) {
    const { add, mul, nrm } = TV, R = treeRng(weep ? 9187 : 4431), W = geoBuf(), F = geoBuf();
    const grow = (p0, d0, len, seg, bend) => { const pts = [p0]; let p = p0, d = d0; for (let k = 0; k < seg; k++) { d = nrm(add(add(d, [(R() - 0.5) * 0.35, 0, (R() - 0.5) * 0.35]), bend(k))); p = add(p, mul(d, len / seg)); pts.push(p); } return pts; };
    const trunkH = weep ? 2.5 : 1.9, trunk = grow([0, -0.1, 0], [0.05, 1, 0], trunkH, 3, () => [0, 0.1, 0]);
    tubeB(W, trunk, 0.34, 0.24, 9);
    const top = trunk[trunk.length - 1], ctr = weep ? [0, 3.4, 0] : [0, 4.4, 0], NL = weep ? 5 : 5;
    for (let i = 0; i < NL; i++) {
      const a = (i / NL) * Math.PI * 2 + R() * 0.6, sp = weep ? 0.55 : 0.95 + R() * 0.2;
      const limb = grow(i === 0 ? trunk[2] : top, nrm([Math.cos(a) * sp, 1, Math.sin(a) * sp]), weep ? 2.3 : 2.9, 4, () => [0, weep ? 0.08 : -0.03, 0]);
      tubeB(W, limb, 0.21, 0.09, 7);
      for (const t of [0.5, 0.75, 1]) {
        const p0 = limb[Math.round(t * (limb.length - 1))], out = nrm([Math.cos(a + (R() - 0.5) * 1.4), weep ? 0.5 : 0.55 + R() * 0.4, Math.sin(a + (R() - 0.5) * 1.4)]);
        if (!weep) {
          const sec = grow(p0, out, 1.6 + R() * 0.6, 3, () => [0, 0.02, 0]); tubeB(W, sec, 0.075, 0.03, 5);
          for (const q of sec.slice(1)) blossomB(F, R, add(q, [(R() - 0.5) * 0.4, 0.15, (R() - 0.5) * 0.4]), ctr, 1.35 + R() * 0.5, R() < 0.4);
          for (let k = 0; k < 3; k++) {
            const tw = grow(sec[1 + (k % 2)], nrm(add(out, [(R() - 0.5) * 1.2, 0.3, (R() - 0.5) * 1.2])), 0.9 + R() * 0.4, 2, () => [0, 0, 0]); tubeB(W, tw, 0.03, 0.014, 4);
            blossomB(F, R, tw[2], ctr, 1.3 + R() * 0.5, R() < 0.4);
          }
        } else {
          // 수양벚: 위로 뻗다가 아치를 그리며 땅 가까이까지 늘어지는 가는 가지, 가지를 따라 꽃 카드
          for (let k = 0; k < 2; k++) {
            const o2 = nrm(add(out, [(R() - 0.5) * 0.8, 0.2, (R() - 0.5) * 0.8])), st = [p0]; let p = p0, d = o2;
            for (let s = 0; s < 8 && p[1] > 0.9; s++) { d = nrm(add(d, [0, -0.38, 0])); p = add(p, mul(d, 0.62)); st.push(p); }
            tubeB(W, st, 0.035, 0.012, 4);
            for (let s = 1; s < st.length; s++) {
              const tg = nrm(TV.sub(st[s], st[s - 1])), side = nrm(TV.cross(tg, [0, 1, 0])), nn = nrm(TV.cross(side, tg)), sn = nrm(add(TV.sub(st[s], ctr), [0, 0.4, 0]));
              cardB(F, st[s], tg, isFinite(side[0]) ? side : [1, 0, 0], 1.05, 0.7, sn, 0.53, 0.2, 0.97, 0.8);
              cardB(F, st[s], tg, isFinite(nn[0]) ? nn : [0, 0, 1], 0.95, 0.6, sn, 0.53, 0.2, 0.97, 0.8);
            }
          }
          blossomB(F, R, add(p0, [0, 0.3, 0]), ctr, 1.2, false);
        }
      }
    }
    // 수관 속 채움 (하늘이 숭숭 비치지 않게)
    for (let k = 0; k < (weep ? 8 : 30); k++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * (weep ? 1.4 : 3.0), yy = ctr[1] + 0.2 + (R() - 0.35) * (weep ? 1.4 : 2.0) * (1 - 0.4 * r / 3); blossomB(F, R, [Math.cos(a) * r, yy, Math.sin(a) * r], [0, ctr[1] - 1.5, 0], 1.7 + R() * 0.6, R() < 0.3); }
    return [geoOf(W), geoOf(F)];
  }
  function firTree() {
    const { nrm } = TV, R = treeRng(2741), W = geoBuf(), F = geoBuf(), H = 5.6, RB = 2.0;
    tubeB(W, [[0, -0.1, 0], [0, H * 0.5, 0], [0, H - 1.3, 0]], 0.2, 0.04, 6);
    const NL = 19;
    for (let i = 0; i < NL; i++) {
      const t = i / NL, y = 0.75 + t * (H - 1.5), L = RB * Math.pow(1 - t, 0.9) * (0.9 + R() * 0.2) + 0.3, nb = i < 6 ? 9 : i < 13 ? 7 : 5, ph = R() * 6.28;
      for (let b = 0; b < nb; b++) {
        const a = ph + (b / nb) * Math.PI * 2 + (R() - 0.5) * 0.4, ca = Math.cos(a), sa = Math.sin(a), sd = [-sa, 0, ca], w = L * 1.15;
        const d1 = 0.12 + R() * 0.1, d2 = 0.32 + R() * 0.15 + (1 - t) * 0.12, base = B0 => B0;
        const c0 = [ca * 0.05, y, sa * 0.05], c1 = [ca * L * 0.5, y - L * 0.5 * Math.tan(d1), sa * L * 0.5], c2 = [ca * L, y - L * 0.5 * Math.tan(d1) - L * 0.5 * Math.tan(d2), sa * L];
        const n = nrm([ca * 0.45, 1, sa * 0.45]), bi = F.P.length / 3;
        for (const [c, v] of [[c0, 0.02], [c1, 0.5], [c2, 0.97]]) { F.P.push(c[0] - sd[0] * w / 2, c[1], c[2] - sd[2] * w / 2, c[0] + sd[0] * w / 2, c[1], c[2] + sd[2] * w / 2); F.N.push(...n, ...n); F.U.push(0, v, 1, v); }
        for (let k = 0; k < 2; k++) { const q = bi + k * 2; F.I.push(q, q + 1, q + 3, q, q + 3, q + 2); }
      }
    }
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = [Math.cos(a), 0, Math.sin(a)], n = nrm([Math.cos(a + 1.57), 0.5, Math.sin(a + 1.57)]); cardB(F, [0, H - 0.45, 0], ax, [0, 1, 0], 0.75, 1.0, n, 0, 0, 1, 1); }
    return [geoOf(W), geoOf(F)];
  }
  function treeTex(f) { return new Promise((res) => { const t = new T.TextureLoader(LM).load(jpUrl(f), () => res(t), undefined, () => res(null)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; }); }
  function swayMat(m, key, amp) {
    m.customProgramCacheKey = () => 'tree6-' + key;
    m.onBeforeCompile = (s) => { s.uniforms.tW = treeWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.07;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(0.,position.y-1.6)*' + amp + ';transformed.x+=sin(tW*1.3+ph)*sw;transformed.z+=cos(tW*1.1+ph)*sw*.6;'); };
    return m;
  }
  // 임포스터: 나무를 정면에서 직교 카메라로 찍어 투명 배경 텍스처로 (아침 조명 = 장면 조명과 같은 값)
  function bakeImpostor(parts, bg, size = 512) {
    const sc = new T.Scene(), bb = new T.Box3();
    for (const [g, m] of parts) { sc.add(new T.Mesh(g, m)); g.computeBoundingBox(); bb.union(g.boundingBox); }
    sc.add(new T.HemisphereLight(0xc8d0dc, 0x4a4640, 1.2)); const dl = new T.DirectionalLight(0xeef2f8, 0.55); dl.position.set(0.4, 1, 1); sc.add(dl);
    const hw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 * 1.04, h = (bb.max.y - Math.max(0, bb.min.y)) * 1.02, cy = Math.max(0, bb.min.y) + h / 2;
    const cam = new T.OrthographicCamera(-hw, hw, h / 2, -h / 2, 0.1, 100); cam.position.set(0, cy, 50); cam.lookAt(0, cy, 0);
    const W = Math.round(size * Math.min(2, (2 * hw) / h) / 4) * 4, rt = new T.WebGLRenderTarget(W, size, { samples: 4 }); RTS.push(rt);
    rt.texture.colorSpace = T.SRGBColorSpace; rt.texture.generateMipmaps = true; rt.texture.minFilter = T.LinearMipmapLinearFilter; rt.texture.anisotropy = 4;
    const pRT = renderer.getRenderTarget(), pC = renderer.getClearColor(new T.Color()), pA = renderer.getClearAlpha(), pTM = renderer.toneMapping;
    renderer.setRenderTarget(rt); renderer.setClearColor(bg, 0); renderer.clear(); renderer.render(sc, cam);
    renderer.setRenderTarget(pRT); renderer.setClearColor(pC, pA);
    const P = [], U = [], N = [], I = [];
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = Math.cos(a) * hw, az = Math.sin(a) * hw, b = P.length / 3, y0 = Math.max(0, bb.min.y); P.push(-ax, y0, -az, ax, y0, az, ax, y0 + h, az, -ax, y0 + h, -az); U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let j = 0; j < 4; j++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setIndex(I); geo.computeBoundingSphere();
    return { geo, mat: new T.MeshBasicMaterial({ map: rt.texture, alphaTest: 0.5, side: T.DoubleSide }), rt };
  }
  // 거리별 바꿔 그리기: 가까운 cap 그루 = 3D (hi 여러 메시가 같은 순번), 나머지 = 임포스터 카드
  function treeLod(name, mats, cols, his, card, nearR, cap) {
    const n = mats.length, dd = new Float32Array(n), hiOn = new Uint8Array(n), NEAR = nearR * nearR;
    const relod = () => {
      const cand = [];
      for (let i = 0; i < n; i++) { const e = mats[i].elements; dd[i] = (e[12] - player.x) ** 2 + (e[14] - player.z) ** 2; hiOn[i] = 0; if (dd[i] < NEAR) cand.push(i); }
      if (cand.length > cap) cand.sort((a, b) => dd[a] - dd[b]);
      for (let k = 0; k < Math.min(cap, cand.length); k++) hiOn[cand[k]] = 1;
      let nh = 0, nc = 0; const ca = card.instanceMatrix.array, cc = card.instanceColor && card.instanceColor.array;
      for (let i = 0; i < n; i++) {
        if (hiOn[i]) { for (const h of his) { mats[i].toArray(h.instanceMatrix.array, nh * 16); if (h.instanceColor && cols) h.instanceColor.array.set(cols.subarray(i * 3, i * 3 + 3), nh * 3); } nh++; }
        else { mats[i].toArray(ca, nc * 16); if (cc && cols) cc.set(cols.subarray(i * 3, i * 3 + 3), nc * 3); nc++; }
      }
      for (const h of his) { h.count = nh; h.instanceMatrix.needsUpdate = true; if (h.instanceColor) h.instanceColor.needsUpdate = true; }
      card.count = nc; card.instanceMatrix.needsUpdate = true; if (card.instanceColor) card.instanceColor.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true; LAY.treeLod = LAY.treeLod || {}; LAY.treeLod[name] = [nh, nc];
    };
    let lastK = '';
    LODF.push(() => { const k = Math.round(player.x / 3) + ',' + Math.round(player.z / 3); if (k === lastK) return; lastK = k; relod(); });
    relod();
  }
  function treeKind(name, list, parts, bg, nearR, cap, tint) {
    if (!list.length) return;
    const n = list.length, cols = new Float32Array(n * 3), c = new T.Color();
    const mats = list.map((m, i) => { tint(c); c.toArray(cols, i * 3); return m; });
    const his = parts.map(([g, m]) => { const h = new T.InstancedMesh(g, m, n); h.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); h.count = 0; h.castShadow = true; h.receiveShadow = true; h.frustumCulled = false; h.name = 't6-tree-' + name; scene.add(h); return h; });
    // 줄기 충돌 (2026-12-14 태현님 요청: 나무 · 야자를 통과하지 않게)
    for (const m of mats) { const e = m.elements, s = Math.hypot(e[0], e[1], e[2]); circ(e[12], e[14], Math.max(0.2, (name === 'palm' ? 0.3 : 0.34) * s), e[13] + 7 * s, e[13] - 1); }
    if (CG.size) gridBuild(); // 나무를 늦게(텍스처 로드 뒤) 심는 경우 충돌 격자 다시 만듦
    const imp = bakeImpostor(parts, bg);
    const card = new T.InstancedMesh(imp.geo, imp.mat, n); card.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); card.frustumCulled = false; card.name = 't6-tree-' + name + '-card'; scene.add(card);
    treeLod(name, mats, cols, his, card, nearR, cap);
  }
  // 나무가 건물 · 성벽 · 표지판에 파고들지 않게 (2026-12-11 태현님 요청)
  // 수관 반지름(나무 모양에서 잰 값 × 크기)이 장애물(건물 · 담 상자, 큰 원, 표지판)과 겹치면 크기를 85 · 70 · 55%로 줄여 보고, 그래도 겹치면 그 나무는 뺌
  function treeClear(list, rad, hb, ht) {
    const big = OBS.filter((o) => !o.nt && o[4] - Math.max(o[5], -1) > 1.4), bigC = CIRC.filter((c) => c[2] >= 0.9 && c[3] > 1.4);
    const out = []; let shr = 0, drop = 0, mv = 0;
    const test = (x, y, z, s) => {
      let hit = null;
      for (const k of [1, 0.85, 0.7, 0.55]) {
        const R = rad * s * k + 0.25, yb = y + hb * s * k, yt = y + ht * s * k; hit = null;
        // 높은 장애물은 처마 · 담 지붕이 밖으로 나와 있으니 더 띄움 (건물 2m, 얇은 담 0.6m)
        for (const o of big) { if (o[4] <= yb || o[5] >= yt) continue; const dx = Math.max(o[0] - x, 0, x - o[1]), dz = Math.max(o[2] - z, 0, z - o[3]), RR = R + (o[4] > yb + 2 ? (Math.min(o[1] - o[0], o[3] - o[2]) > 2.5 ? 2.0 : 0.6) : 0); if (dx * dx + dz * dz < RR * RR) { hit = { o, nx: Math.min(Math.max(x, o[0]), o[1]), nz: Math.min(Math.max(z, o[2]), o[3]) }; break; } }
        if (!hit) for (const c of bigC) { if (c[3] <= yb || c[4] >= yt) continue; if ((c[0] - x) ** 2 + (c[1] - z) ** 2 < (R + c[2]) ** 2) { hit = { o: c, nx: c[0], nz: c[1] }; break; } }
        if (!hit) for (const b of TREE_BLOCK) { if (b[4] <= yb - y) continue; const dx = Math.max(b[0] - x, 0, x - b[1]), dz = Math.max(b[2] - z, 0, z - b[3]); if (dx * dx + dz * dz < R * R) { hit = { o: b, nx: Math.min(Math.max(x, b[0]), b[1]), nz: Math.min(Math.max(z, b[2]), b[3]) }; break; } }
        if (!hit) return { k };
      }
      return { k: 0, hit };
    };
    const moveCirc = (x, z, x2, z2) => { for (const c of CIRC) if (c[2] < 0.9 && Math.abs(c[0] - x) < 0.01 && Math.abs(c[1] - z) < 0.01) { c[0] = x2; c[1] = z2; } };
    for (const t of list) {
      const [x, y, z, s] = t; let r = test(x, y, z, s), px = x, pz = z;
      // 안 되면 부딪힌 장애물 반대쪽으로 1 · 2 · 3m 옮겨 다시 시도
      if (!r.k && r.hit) {
        let dx = x - r.hit.nx, dz = z - r.hit.nz, L = Math.hypot(dx, dz);
        if (L > 0.05) { dx /= L; dz /= L; for (const d of [1, 2, 3]) { const nx = x + dx * d, nz = z + dz * d; if (HOLES.some((h) => h && h.x0 != null && nx > h.x0 - 1 && nx < h.x1 + 1 && nz > h.z0 - 1 && nz < h.z1 + 1)) continue; const r2 = test(x + dx * d, y, z + dz * d, s); if (r2.k) { r = r2; px = x + dx * d; pz = z + dz * d; mv++; moveCirc(x, z, px, pz); break; } } }
      }
      if (!r.k) { drop++; (LAY.treeDrop ||= []).push([+x.toFixed(1), +z.toFixed(1), +s.toFixed(2)]); for (let i = CIRC.length - 1; i >= 0; i--) { const c = CIRC[i]; if (c[2] < 0.9 && Math.abs(c[0] - x) < 0.01 && Math.abs(c[1] - z) < 0.01) CIRC.splice(i, 1); } continue; }
      const t2 = t.slice(); t2[0] = px; t2[2] = pz; t2[3] = s * r.k; if (r.k < 1) shr++; out.push(t2);
    }
    return { out, shr, drop, mv };
  }
  function sakuraBuild() {
    const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    const FAR_CH = [], FAR_FIR = [];
    for (const t of SAKURA_FAR) (t[1] >= 1 || rnd() < 0.5 ? FAR_FIR : FAR_CH).push(t);
    {
      const TG = { sakura: sakuraTree(false), shidare: sakuraTree(true), fir: firTree() }; sakuraBuild.geos = TG;
      const radOf = (g) => { g.computeBoundingBox(); const b = g.boundingBox; return Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * 0.82; };
      const rS = radOf(TG.sakura[1]), rW = radOf(TG.shidare[1]), rF = radOf(TG.fir[1]);
      const st = {};
      const fix = (arr, name, r, hb, ht, mul = 1) => { const res = treeClear(arr.map((t) => { const t2 = t.slice(); t2[3] = t[3] * mul; return t2; }), r, hb, ht); st[name] = [arr.length, res.shr, res.drop, res.mv]; arr.length = 0; for (const t of res.out) { t[3] /= mul; arr.push(t); } };
      const sak = SAKURA.filter((t) => t[4] !== 'shidare'), shi = SAKURA.filter((t) => t[4] === 'shidare');
      fix(sak, 'sakura', rS, 2.2, 6.8); fix(shi, 'shidare', rW, 1.0, 6.2); fix(FIR_NEAR, 'fir', rF, 0.7, 5.6, 1.05); fix(FAR_FIR, 'firFar', rF, 0.7, 5.6, 1.0); fix(FAR_CH, 'cherryFar', rS, 2.2, 6.8, 0.95);
      SAKURA.length = 0; SAKURA.push(...sak, ...shi); LAY.treeClear = st;
    }
    const M4 = (x, y, z, sx, sy, sz) => { e.set(0, rnd() * 6.283, 0); q.setFromEuler(e); v.set(x, y, z); sc.set(sx, sy, sz); return new T.Matrix4().compose(v, q, sc); };
    const firM = [], sakM = { sakura: [], shidare: [] };
    for (const [x, y, z, s] of FIR_NEAR) { const k = s * 1.05; firM.push(M4(x, y, z, k * (0.85 + rnd() * 0.3), k * (0.9 + rnd() * 0.35), k)); }
    for (const [x, y, z, s] of FAR_FIR) { const k = s * (y >= 1 ? 1.6 : 1.0); firM.push(M4(x, y, z, k * (0.85 + rnd() * 0.3), k * (0.9 + rnd() * 0.4), k)); }
    for (const [x, y, z, s, t] of SAKURA) sakM[t === 'shidare' ? 'shidare' : 'sakura'].push(M4(x, y, z, s, s * (0.9 + rnd() * 0.2), s));
    for (const [x, y, z, s] of FAR_CH) { const k = s * 0.95; sakM.sakura.push(M4(x, y, z, k, k * (0.85 + rnd() * 0.3), k)); }
    LAY.firs = [FIR_NEAR.length, FAR_FIR.length]; LAY.cherryFar = FAR_CH.length;
    const gN = Math.min(SAKURA.length, LAY.sakuraGlowN || SAKURA.length);
    const gp = glowPoints(SAKURA.slice(0, gN).flatMap(([x, y, z, s]) => [x, y + 4.0 * s, z]), 6, scene, 't5-sakura-glow'); if (gp) { gp.material.color.setHex(0xff8fb8); gp.material.opacity = 0.35; }
    Promise.all([treeTex('bark-sakura.jpg'), treeTex('sakura-atlas.webp'), treeTex('fir-snow.webp')]).then(([bark, blos, fir]) => {
      if (bark) { bark.wrapS = bark.wrapT = T.RepeatWrapping; }
      const barkM = new T.MeshStandardMaterial({ map: bark, color: 0x8a7a78, roughness: 0.95, metalness: 0 });
      const blosM = swayMat(new T.MeshStandardMaterial({ map: blos, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.8, metalness: 0, emissive: 0xffffff, emissiveMap: blos, emissiveIntensity: 0.2 }), 'blos', '.018');
      const firM2 = swayMat(new T.MeshStandardMaterial({ map: fir, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.9, metalness: 0, emissive: 0xffffff, emissiveMap: fir, emissiveIntensity: 0.1 }), 'fir', '.012');
      const TG = sakuraBuild.geos, [sw, sf] = TG.sakura, [ww, wf] = TG.shidare, [fw, ff] = TG.fir;
      const tintS = (c) => { const h = rnd(); c.setRGB(0.92 + h * 0.08, 0.9 + h * 0.08, 0.93 + h * 0.07); }, tintF = (c) => { const h = 0.86 + rnd() * 0.16; c.setRGB(h, h, h); };
      treeKind('sakura', sakM.sakura, [[sw, barkM], [sf, blosM]], 0xe8c4d0, 62, 110, tintS);
      treeKind('shidare', sakM.shidare, [[ww, barkM], [wf, blosM]], 0xe8c4d0, 62, 50, tintS);
      treeKind('fir', firM, [[fw, barkM], [ff, firM2]], 0xc8d0d8, 55, 160, tintF);
      LAY.treeTris = [sw, sf, ww, wf, fw, ff].map((g) => g.index.count / 3);
    });
  }
  function deerLoad() {
    if (!DEER.length) return;
    for (const [x, z] of DEER) circ(x, z, 0.6, 1.6);
    Promise.all([jpModel('deer.glb'), jpModel('deerlie.glb')]).then(([a, b]) => {
      const geos = {};
      for (const [x, z, ry, t] of DEER) {
        const src = t === 'lie' ? b : a; if (!src) continue;
        const g = geos[t] || (geos[t] = normGeo(src, t === 'lie' ? 0.85 : 1.45));
        src.material.roughness = 0.85; src.material.metalness = 0;
        const m = new T.Mesh(g, src.material); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; m.name = 't5-deer'; scene.add(m);
        LODS.push({ o: m, x, z, r: 70 }); pickables.push({ mesh: m, kind: 'deer' });
      }
      renderer.shadowMap.needsUpdate = true;
    });
  }
  // 성 안뜰 바닥: 0.5m 칸으로 나눠 자갈을 깔고, 연못 · 정원 · 해자 자리는 비움 (정원은 아래 풀밭이 보임)
  function fcFloor() {
    const st = 0.5, x0 = -FC.x + FC.th / 2, x1 = FC.x - FC.th / 2, z0 = FC.z0, z1 = FC.z1, nx = Math.ceil((x1 - x0) / st - 1e-6), nz = Math.ceil((z1 - z0) / st - 1e-6);
    const open = (x, z) => !HOLES.some((h) => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) && !inWater(x, z) && !GARDEN5.some((g) => x > g[0] && x < g[1] && z > g[2] && z < g[3]);
    for (let j = 0; j < nz; j++) {
      const za = z0 + j * st, zb = Math.min(z1, za + st); let run = -1;
      for (let i = 0; i <= nx; i++) {
        const xa = x0 + i * st, ok = i < nx && open(Math.min(x1, xa + st / 2), (za + zb) / 2);
        if (ok && run < 0) run = i;
        if (!ok && run >= 0) { const ra = x0 + run * st, rb = Math.min(x1, xa); gravelB.quad([ra, 0.02, za], [rb, 0.02, za], [rb, 0.02, zb], [ra, 0.02, zb], [0, 1, 0]); run = -1; }
      }
    }
  }
  // ================= 바깥: 바깥 성벽(이시가키 + 흰 담 + 망루) · 바깥 해자 · 동쪽 도시와 전파탑 · 북쪽 바다 · 후지산 =================
  const WO = C.half + C.para; // 3.2
  const PER_X = C.bounds.x1 + WO, PER_Z1 = C.bounds.z1 + WO, PER_Z0 = C.bounds.z0 + 1.4;
  const DECOR = [];
  const GWFX = { tick: null };
  const OM = { w: 13, bat: 2.2 };
  const RIV = { z0: -246, z1: -126.2 };
  const OMX = PER_X + WO + OM.bat, OMZ = PER_Z1 + WO + OM.bat;
  const HOLE_C = { x0: -OMX - OM.w, x1: OMX + OM.w, z0: RIV.z1, z1: OMZ + OM.w };
  function perimeter() {
    const H = C.wallH, bi = C.bounds.x1, bz = C.bounds.z1, t0 = [1, 0], y0 = -2.6;
    ishiMass(-PER_X - WO, -bi, PER_Z0, PER_Z1 + WO, H, { bat: OM.bat, sides: { W: 1, E: 0, N: 0, S: 1 }, obs: false, y0 });
    ishiMass(bi, PER_X + WO, PER_Z0, PER_Z1 + WO, H, { bat: OM.bat, sides: { W: 0, E: 1, N: 0, S: 1 }, obs: false, y0 });
    ishiMass(-bi, bi, bz, PER_Z1 + WO, H, { bat: OM.bat, sides: { W: 0, E: 0, N: 0, S: 1 }, obs: false, y0 });
    obs(-PER_X - WO - 1, -bi, PER_Z0 - 6, PER_Z1 + WO, H + 2); obs(bi, PER_X + WO + 1, PER_Z0 - 6, PER_Z1 + WO, H + 2);
    obs(-PER_X - WO, PER_X + WO, bz, PER_Z1 + WO + 1, H + 2);
    // 바깥 가장자리 흰 토담
    dobei(-PER_X - WO + 0.5, PER_Z0, -PER_X - WO + 0.5, PER_Z1 + WO - 0.5, H, 1.9, 0.7);
    dobei(PER_X + WO - 0.5, PER_Z0, PER_X + WO - 0.5, PER_Z1 + WO - 0.5, H, 1.9, 0.7);
    dobei(-PER_X - WO + 0.5, PER_Z1 + WO - 0.5, PER_X + WO - 0.5, PER_Z1 + WO - 0.5, H, 1.9, 0.7);
    // 성벽 위 불빛 줄 (안쪽 가장자리)
    const gl = [];
    for (let z = PER_Z0 + 4; z < bz; z += 7) for (const s of [-1, 1]) gl.push(s * (bi + 0.5), H + 0.9, z);
    for (let x = -bi; x <= bi; x += 7) gl.push(x, H + 0.9, bz + 0.5);
    LAY.gwGlow = gl;
    // 망루
    const tw = [];
    for (const s of [-1, 1]) {
      tw.push(yagura(s * PER_X, PER_Z1, [[11, 11, 4.2], [8.4, 8.4, 3.6], [6.2, 6.2, 3.2]], H, { shachi: 0.55, obs: false }));
      tw.push(yagura(s * PER_X, PER_Z0 + 5, [[8, 8, 3.6], [5.8, 5.8, 3.0]], H, { obs: false }));
      for (const z of [-62, -4, 52]) tw.push(yagura(s * PER_X, z, [[6, 16, 3.6]], H, { obs: false }));
      tw.push(yagura(s * 56, PER_Z1, [[16, 6, 3.6]], H, { obs: false }));
    }
    LAY.towers = tw;
    // 남쪽 대문 (닫힘)
    yagura(0, PER_Z1, [[24, 9, 4.6]], H, { shachi: 0.7, obs: false });
    { const fz = bz + 0.12; darkB.box([0, 0, fz + 0.3], t0, 8.4, 0.5, 6.6, 0); blackB.box([0, 0, fz], t0, 6.6, 0.3, 5.8, 0);
      for (let k = 0; k < 6; k++) for (let q = 0; q < 8; q++) ironB.box([-2.8 + q * 0.8, 0, fz - 0.17], t0, 0.12, 0.06, 0.12, 0.6 + k * 0.85);
      blackB.box([0, 0, fz], t0, 0.08, 0.32, 5.8, 0);
      for (const s of [-1, 1]) { lanternPts.push({ x: s * 4.6, y: 4.4, z: fz - 0.5, s: 1.1 }); glowPts.push(s * 4.6, 4.35, fz - 0.6); } }
    // 바깥 해자 (서 · 남 · 동): 바다와 이어짐
    const lvl = -1.0, strips = [[-OMX - OM.w, -OMX, RIV.z1, OMZ + OM.w], [OMX, OMX + OM.w, RIV.z1, OMZ + OM.w], [-OMX, OMX, OMZ, OMZ + OM.w]];
    for (const [x0, x1, z0, z1] of strips) {
      const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const m = meshAdd(g, M.water, (x0 + x1) / 2, lvl, (z0 + z1) / 2, scene, false); m.name = 't5-omoat';
      HOLES.push({ x0, x1, z0, z1 });
    }
    concB.quad([-OMX - OM.w, -2.6, RIV.z1], [-OMX - OM.w, -2.6, OMZ + OM.w], [-OMX - OM.w, -0.05, OMZ + OM.w], [-OMX - OM.w, -0.05, RIV.z1], [1, 0, 0]);
    concB.quad([OMX + OM.w, -2.6, RIV.z1], [OMX + OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -0.05, OMZ + OM.w], [OMX + OM.w, -0.05, RIV.z1], [-1, 0, 0]);
    concB.quad([-OMX - OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -0.05, OMZ + OM.w], [-OMX - OM.w, -0.05, OMZ + OM.w], [0, 0, -1]);
  }
  // ---- 동쪽 도시 (창문 불빛 셰이더 + 글자 없는 네온 간판) ----
  const TWR = { x: 236, z: 26 };
  function city() {
    const list = [], q = new T.Quaternion(), m4 = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    const STEP = 30, PAL = [0x8a8e96, 0x9a948a, 0x6e7a88, 0xb0a898, 0x7d8a8e, 0xa49482, 0x5c6672, 0xc0b8aa];
    for (let gx = 135; gx <= 930; gx += STEP) for (let gz = -110; gz <= 930; gz += STEP) {
      const x = gx + (rnd() - 0.5) * 10, z = gz + (rnd() - 0.5) * 10, r = Math.hypot(x, z);
      if (r > 930 || x < HOLE_C.x1 + 42 || hillH(x, z) > 0.5) continue;
      if (Math.hypot(x - TWR.x, z - TWR.z) < 30) continue;
      if (Math.abs((gx - 135) % 120) < 1 || Math.abs((gz + 110) % 120) < 1) continue;
      const near = x < 460 && z < 360;
      const h = near ? 26 + rnd() * 80 + (rnd() < 0.28 ? 60 + rnd() * 130 : 0) : 18 + rnd() * 60;
      const w = 12 + rnd() * 12, d = 12 + rnd() * 12;
      list.push([x, z, w, d, h, PAL[Math.floor(rnd() * PAL.length)]]);
      if (rnd() < 0.3 && h > 40) list.push([x, z, w * 0.62, d * 0.62, h + 8 + rnd() * 26, PAL[Math.floor(rnd() * PAL.length)]]);
    }
    const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
    const im = new T.InstancedMesh(geo, M.city, list.length);
    list.forEach(([x, z, w, d, h, col], i) => { v.set(x, -0.1, z); s.set(w, h, d); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setHex(col); im.setColorAt(i, c); });
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.name = 't5-city'; scene.add(im);
    // 네온 간판 (성 쪽 서쪽 면 · 글자 없음)
    const NEON = [0xff3a8c, 0x2ee6ff, 0xffd23a, 0xff7a2a, 0x7aff5a, 0xb46aff, 0xff4a4a];
    const signs = [];
    for (const [x, z, w, d, h] of list) {
      if (x > 560 || h < 22) continue;
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) { const vert = rnd() < 0.65, sw = vert ? 2 + rnd() * 2 : d * (0.5 + rnd() * 0.35), sh = vert ? 6 + rnd() * 12 : 1.6 + rnd() * 1.4; const sy = 5 + rnd() * Math.max(1, h - sh - 8); signs.push([x - w / 2 - 0.2, sy + sh / 2, z + (rnd() - 0.5) * (d - sw - 1), sw, sh, NEON[Math.floor(rnd() * NEON.length)]]); }
      if (rnd() < 0.35) signs.push([x, h + 3, z - d / 2 - 0.2, w * 0.7, 3.2, NEON[Math.floor(rnd() * NEON.length)], 1]);
    }
    if (signs.length) {
      const pg = new T.PlaneGeometry(1, 1), nm = new T.InstancedMesh(pg, M.neon, signs.length), e = new T.Euler();
      signs.forEach(([x, y, z, w, h, col, south], i) => { q.setFromEuler(e.set(0, south ? Math.PI : -Math.PI / 2, 0)); v.set(x, y, z); s.set(w, h, 1); m4.compose(v, q, s); nm.setMatrixAt(i, m4); c.setHex(col).multiplyScalar(1.35); nm.setColorAt(i, c); });
      nm.instanceMatrix.needsUpdate = true; nm.instanceColor.needsUpdate = true; nm.computeBoundingSphere(); nm.name = 't5-neon'; scene.add(nm);
      const gp = glowPoints(signs.flatMap(([x, y, z]) => [x - 1.2, y, z]), 14, scene, 't5-neon-glow'); if (gp) { gp.material.color.setHex(0xff7ab8); gp.material.opacity = 0.45; }
    }
    const red = []; for (const [x, z, , , h] of list) if (h > 70) red.push(x, h + 1.5, z);
    const p = glowPoints(red, 9, scene, 't5-city-red'); if (p) p.material.color.setHex(0xff5a4a);
    LAY.cityCount = list.length; LAY.neon = signs.length;
  }
  // ---- 전파탑 (붉은 · 흰 띠 철골 탑, 상표 없는 일반 모양) ----
  function tower() {
    const { x, z } = TWR, HT2 = 200, half = (y) => 15 * Math.pow(1 - y / 255, 1.7) + 1.3, bands = 14;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let b = 0; b < bands; b++) {
      const ya = (b / bands) * HT2, yb = ((b + 1) / bands) * HT2, B = b % 2 ? towerWB : towerRB, ha = half(ya), hb = half(yb);
      for (const [sx, sz] of corners) beam(B, [x + sx * ha, ya, z + sz * ha], [x + sx * hb, yb, z + sz * hb], 0.55 * (1 - ya / 300));
      for (let k = 0; k < 4; k++) {
        const [ax, az] = corners[k], [bx2, bz2] = corners[(k + 1) % 4];
        beam(B, [x + ax * ha, ya, z + az * ha], [x + bx2 * hb, yb, z + bz2 * hb], 0.18);
        beam(B, [x + bx2 * ha, ya, z + bz2 * ha], [x + ax * hb, yb, z + az * hb], 0.18);
        beam(B, [x + ax * hb, yb, z + az * hb], [x + bx2 * hb, yb, z + bz2 * hb], 0.2);
      }
    }
    const deckTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#20242c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { g.fillStyle = k % 4 === 3 ? '#3a4050' : '#ffe0a0'; g.fillRect(k * 16 + 2, 16, 12, 30); } });
    const deckM = new T.MeshStandardMaterial({ map: deckTex, emissiveMap: deckTex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.5 });
    for (const [y, r, hh] of [[96, half(96) + 2.4, 9], [156, half(156) + 1.6, 6]]) { meshAdd(new T.CylinderGeometry(r, r, hh, 8), deckM, x, y + hh / 2, z, scene, false).rotation.y = Math.PI / 8; meshAdd(new T.CylinderGeometry(r + 0.6, r + 0.6, 0.6, 8), M.towerW, x, y + hh + 0.3, z, scene, false); }
    for (let k = 0; k < 5; k++) meshAdd(new T.CylinderGeometry(0.9 - k * 0.15, 1.05 - k * 0.15, 10, 8), k % 2 ? M.towerW : M.towerR, x, HT2 + 5 + k * 10, z, scene, false);
    const gl = []; for (let y = 6; y < HT2; y += 8) for (const [sx, sz] of corners) { const hh = half(y); gl.push(x + sx * (hh + 0.8), y, z + sz * (hh + 0.8)); }
    const p = glowPoints(gl, 7, scene, 't5-tower-glow'); if (p) p.material.color.setHex(0xffa24a);
    const r2 = glowPoints([x, HT2 + 52, z, x, 160, z, x, 110, z], 10, scene, 't5-tower-red'); if (r2) r2.material.color.setHex(0xff4a3a);
    LAY.tower = [x, z];
  }
  // ---- 후지산 (북서쪽 바다 건너, 눈 덮인 꼭대기) ----
  function fuji() {
    const X = -1080, Z = -2050, R = 1250, H = 640, N = 22, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N, y = H * t * 0.985; pts.push(new T.Vector2(Math.max(14, R * Math.pow(1 - t * 0.985, 1.75) + 40 * (1 - t)), y)); }
    const g = new T.LatheGeometry(pts.reverse(), 96), p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      const rib = Math.sin(a * 23) * 0.5 + Math.sin(a * 57 + 1.3) * 0.3, k = 1 + rib * 0.035 * (y / H);
      p.setX(i, x * k); p.setZ(i, z * k);
      const snowLine = H * (0.6 + 0.08 * Math.sin(a * 11) + 0.05 * rib), snow = y > snowLine ? Math.min(1, (y - snowLine) / 30 + 0.55 + rib * 0.3) : 0;
      const base = [0.12, 0.14, 0.2], sn = [0.62, 0.68, 0.8], f = Math.max(0, Math.min(1, snow));
      col.push(base[0] * (1 - f) + sn[0] * f, base[1] * (1 - f) + sn[1] * f, base[2] * (1 - f) + sn[2] * f); void r;
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, fog: false, emissive: 0x6a7280, emissiveIntensity: 0.35, transparent: true, opacity: 0.28, depthWrite: false }));
    m.position.set(X, -3, Z); m.name = 't5-fuji'; m.renderOrder = -2; scene.add(m);
  }
  // ---- 땅: 도시 바닥 · 바다 · 언덕 · 먼 산 ----
  function grounds() {
    const sh = new T.Shape([new T.Vector2(-1000, -RIV.z1), new T.Vector2(1000, -RIV.z1), new T.Vector2(1000, -1000), new T.Vector2(-1000, -1000)]);
    const hp = new T.Path([new T.Vector2(HOLE_C.x0, -HOLE_C.z0), new T.Vector2(HOLE_C.x0, -HOLE_C.z1), new T.Vector2(HOLE_C.x1, -HOLE_C.z1), new T.Vector2(HOLE_C.x1, -HOLE_C.z0)]); sh.holes.push(hp);
    const g1 = new T.ShapeGeometry(sh); g1.rotateX(-Math.PI / 2); meshAdd(g1, M.cityGround, 0, -0.1, 0, scene, false).name = 't5-ground-city';
    // 바다 (수평선까지)
    const depth = 3600 + RIV.z1, wg = new T.PlaneGeometry(7200, depth); wg.rotateX(-Math.PI / 2); const wm = meshAdd(wg, M.water, 0, -1.3, RIV.z1 - depth / 2, scene, false); wm.name = 't5-sea';
    for (const [a, b] of [[-1000, HOLE_C.x0], [HOLE_C.x1, 1000]]) concB.quad([a, -2.4, RIV.z1], [b, -2.4, RIV.z1], [b, -0.1, RIV.z1], [a, -0.1, RIV.z1], [0, 0, -1]);
    {
      const st = 4, x0 = -440, x1 = 440, z0 = -150, z1 = 440, nx = (x1 - x0) / st, nz = (z1 - z0) / st, hpos = [], hh = [], hi = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = hillH(x, z); hh.push(h); hpos.push(x, h > 0.05 ? h : 0.02, z); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c2 = a + nx + 1, d = c2 + 1; if (Math.max(hh[a], hh[b], hh[c2], hh[d]) <= 0.05) continue; hi.push(a, c2, b, b, c2, d); }
      const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hpos, 3)); hg.setIndex(hi); hg.computeVertexNormals();
      const hn = hg.attributes.normal.array, hcol = []; for (let k = 0; k < hpos.length / 3; k++) { const tc = terrainColor(hpos[k * 3 + 1] * 0.8, hn[k * 3 + 1], hpos[k * 3], hpos[k * 3 + 2]); hcol.push(tc[0] * 0.6, tc[1] * 0.58, tc[2] * 0.68); }
      hg.setAttribute('color', new T.Float32BufferAttribute(hcol, 3));
      const hm = new T.Mesh(hg, hillMaterial(false)); hm.receiveShadow = true; hm.name = 't5-hills'; scene.add(hm);
    }
    const N = 160, S = 6800 / N, pos = [], col = [], idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -3400 + i * S, z = -3400 + j * S, r = Math.hypot(x, z); pos.push(x, r < mR0(z) + 40 ? -6 : mountH(x, z), z); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c2 = a + N + 1, d = c2 + 1; const x = -3400 + (i + 0.5) * S, z = -3400 + (j + 0.5) * S; if (Math.hypot(x, z) < mR0(z) - 20) continue; if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c2 * 3 + 1], pos[d * 3 + 1]) < -1.4) continue; idx.push(a, c2, b, b, c2, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nr = g.attributes.normal.array; for (let k = 0; k < pos.length / 3; k++) { const cc = terrainColor(pos[k * 3 + 1] - 60, nr[k * 3 + 1], pos[k * 3], pos[k * 3 + 2]); col.push(cc[0] * 0.5, cc[1] * 0.5, cc[2] * 0.6); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const fm = new T.Mesh(g, hillMaterial(true)); fm.name = 't5-mountains'; scene.add(fm);
  }
  // ---- 바닷가 산책로 (북쪽) + 흰 창고 · 소나무 · 바다 위 도리이 ----
  function kura(x, z, w, d, h) {
    const t0 = [1, 0];
    stoneB.box([x, 0, z], t0, w + 0.4, d + 0.4, 0.5, 0); plasterB.box([x, 0, z], t0, w, d, h, 0.5);
    blackB.box([x, 0, z], t0, w + 0.06, d + 0.06, 1.6, 0.5);
    for (const s of [-1, 1]) winRow(winB, x, z + s * (d / 2 + 0.04), 'x', s, w - 2, h * 0.62, Math.max(1, Math.round(w / 4)), 0.8, 0.8);
    blackB.box([x, 0, z + d / 2 + 0.05], t0, 1.6, 0.1, 2.2, 0.5);
    const rw = w + 1.4, rd = d + 1.6, rh = 2.2;
    roofParts.push({ geo: roofGeo(rw, rd, rh, { ridge: rw - 0.2, lift: 0.25 }), x, y: h + 0.5, z, mat: 'roofK' });
    for (const s of [-1, 1]) plasterB.tri3([x + s * (w / 2), h + 0.5, z - d / 2], [x + s * (w / 2), h + 0.5 + rh * 0.92, z], [x + s * (w / 2), h + 0.5, z + d / 2], [s, 0, 0]);
    darkB.box([x, 0, z], t0, rw, 0.4, 0.35, h + 0.5 + rh - 0.2);
    obs(x - w / 2 - 0.3, x + w / 2 + 0.3, z - d / 2 - 0.3, z + d / 2 + 0.3, h + 4);
  }
  function floatingTorii(x, z) {
    const H = 16, span = 11, G = new T.Group(); G.position.set(x, -1.3, z); G.name = 't5-umi-torii'; scene.add(G);
    const add = (geo, mat, px, py, pz) => { const m = new T.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = true; G.add(m); return m; };
    for (const s of [-1, 1]) {
      add(new T.CylinderGeometry(0.85, 1.0, H, 20), M.verLit, (s * span) / 2, H / 2, 0);
      for (const zz of [-2.6, 2.6]) add(new T.CylinderGeometry(0.42, 0.48, H * 0.55, 12), M.verLit, (s * span) / 2, H * 0.275, zz);
      for (const y of [3.2, H * 0.52]) add(new T.BoxGeometry(0.4, 0.4, 5.6), M.verLit, (s * span) / 2, y, 0);
      add(new T.CylinderGeometry(1.15, 1.15, 0.8, 16), M.black, (s * span) / 2, 0.4, 0);
    }
    add(new T.BoxGeometry(span + 3.6, 0.9, 0.7), M.verLit, 0, H - 3.4, 0);
    add(new T.BoxGeometry(0.8, 2.3, 0.6), M.verLit, 0, H - 1.9, 0);
    add(new T.BoxGeometry(1.5, 1.8, 0.2), M.black, 0, H - 1.95, 0.42);
    add(new T.BoxGeometry(span + 5.4, 0.9, 1.0), M.verLit, 0, H - 0.25, 0);
    { const L = span + 8.4, sh = new T.Shape(), N = 24, yb = (u) => 0.75 * Math.pow(Math.abs(u) / (L / 2), 3.5);
      sh.moveTo(-L / 2, yb(-L / 2)); for (let i = 1; i <= N; i++) { const u = -L / 2 + (i / N) * L; sh.lineTo(u, yb(u)); }
      for (let i = N; i >= 0; i--) { const u = -L / 2 + (i / N) * L; sh.lineTo(u, yb(u) + 0.85); } sh.closePath();
      const kg = new T.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false }); kg.translate(0, 0, -0.7); add(kg, M.black, 0, H + 0.2, 0); }
    const gl = []; for (const s of [-1, 1]) for (let y = 1; y < H; y += 2.2) gl.push(x + (s * span) / 2, y - 1.3, z + 1.2); for (let u = -7; u <= 7; u += 1.4) gl.push(x + u, H - 1.3 + 0.9, z + 0.9);
    const p = glowPoints(gl, 4.2, scene, 't5-umi-glow'); if (p) p.material.color.setHex(0xffa060);
    infoBox('seaside', x, 7, z, 15, 18, 7);
  }
  function seaside() {
    const z0 = C.bounds.z0, zq = RIV.z1, t0 = [1, 0];
    granB.quad([-PER_X, 0.024, -106], [PER_X, 0.024, -106], [PER_X, 0.024, zq], [-PER_X, 0.024, zq], [0, 1, 0]);
    stoneB.quad([HOLE_C.x0, -2.4, zq], [HOLE_C.x1, -2.4, zq], [HOLE_C.x1, 0.03, zq], [HOLE_C.x0, 0.03, zq], [0, 0, -1]);
    for (let x = -PER_X + 1; x <= PER_X - 1; x += 2.4) woodB.box([x, 0, z0 - 0.4], t0, 0.14, 0.14, 1.05, 0);
    woodB.box([0, 0, z0 - 0.4], t0, PER_X * 2 - 2, 0.14, 0.12, 0.98); woodB.box([0, 0, z0 - 0.4], t0, PER_X * 2 - 2, 0.08, 0.08, 0.5);
    for (let x = -96; x <= 96; x += 16) if (Math.abs(x) > 6) stoneLantern(x, z0 + 1.0, 0.95);
    for (let x = -88; x <= 88; x += 16) { woodB.box([x, 0, z0 + 3.2], t0, 2.2, 0.55, 0.08, 0.45); woodB.box([x, 0, z0 + 3.45], t0, 2.2, 0.08, 0.5, 0.5); ironB.box([x - 0.9, 0, z0 + 3.2], t0, 0.08, 0.5, 0.45, 0); ironB.box([x + 0.9, 0, z0 + 3.2], t0, 0.08, 0.5, 0.45, 0); obs(x - 1.15, x + 1.15, z0 + 2.9, z0 + 3.5, 1.0); }
    for (const x of [-70, -59, -48]) kura(x, -110.5, 8.5, 6.2, 5.6);
    for (const x of [49, 60]) kura(x, -110.5, 8.5, 6.2, 5.6);
    for (let x = -100; x <= 100; x += 12) if (Math.abs(x) > 8 && !(x > -76 && x < -42) && !(x > 43 && x < 66)) bigPines.push([x, 0, -107.8, 0.95]);
    floatingTorii(24, -176);
    signPost(-14, -110, 0, 'seaside');
  }
  function compoundGround() {
    const x0 = HOLE_C.x0, x1 = HOLE_C.x1, z0 = RIV.z1, z1 = HOLE_C.z1, st = 2, nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st);
    const pos = [], col = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (i * (x1 - x0)) / nx, z = z0 + (j * (z1 - z0)) / nz; pos.push(x, 0, z); const n = 0.5 + 0.5 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(x * 0.05 - z * 0.09); col.push(0.3 + n * 0.06, 0.4 + n * 0.06, 0.18 + n * 0.03); }
    const holeAt = (x, z) => HOLES.some((h) => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) || !!inWater(x, z);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const xa = x0 + (i * (x1 - x0)) / nx, za = z0 + (j * (z1 - z0)) / nz, xb = xa + (x1 - x0) / nx, zb = za + (z1 - z0) / nz;
      const nh = [holeAt((xa + xb) / 2, (za + zb) / 2), holeAt(xa, za), holeAt(xb, za), holeAt(xa, zb), holeAt(xb, zb)].filter(Boolean).length;
      if (nh === 5) continue;
      if (nh) {
        const sub = 8, dx = (xb - xa) / sub, dz = (zb - za) / sub;
        for (let q2 = 0; q2 < sub; q2++) for (let p2 = 0; p2 < sub; p2++) { const sx = xa + p2 * dx, sz = za + q2 * dz; if (holeAt(sx + dx / 2, sz + dz / 2)) continue; const base = pos.length / 3; for (const [vx, vz] of [[sx, sz], [sx + dx, sz], [sx, sz + dz], [sx + dx, sz + dz]]) { pos.push(vx, 0, vz); const n = 0.5 + 0.5 * Math.sin(vx * 0.11 + vz * 0.07) * Math.sin(vx * 0.05 - vz * 0.09); col.push(0.3 + n * 0.06, 0.4 + n * 0.06, 0.18 + n * 0.03); } idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3); }
        continue;
      }
      const a = j * (nx + 1) + i, b = a + 1, c2 = a + nx + 1, d = c2 + 1; idx.push(a, c2, b, b, c2, d);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, terrainMat || (terrainMat = terrainMaterial(true))); m.receiveShadow = true; m.name = 't5-ground'; scene.add(m);
  }
  function liningTex() {
    // 실내 벽: 아래 짙은 나무 판 · 칸 뒤 짙은 판 · 나게시 · 위 = 뒤에서 빛이 비치는 쇼지(창호지) 판 · 맨 위 나무 살
    return canvasTex(256, 1024, (g, w, h) => {
      const yAt = (m) => h - (m / 7.9) * h;
      g.fillStyle = '#2a211b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#211a16'; g.fillRect(0, yAt(4.25), w, h - yAt(4.25));
      g.fillStyle = '#1a1512'; g.fillRect(0, yAt(0.45), w, h - yAt(0.45));
      g.fillStyle = '#6e5038'; g.fillRect(0, yAt(4.55), w, yAt(4.25) - yAt(4.55));
      const p0 = yAt(7.05), p1 = yAt(4.62);
      const gr = g.createLinearGradient(0, p0, 0, p1); gr.addColorStop(0, '#f4e6cc'); gr.addColorStop(0.5, '#fff3de'); gr.addColorStop(1, '#f0dfc2'); g.fillStyle = gr; g.fillRect(0, p0, w, p1 - p0);
      g.strokeStyle = '#5a4030'; g.lineWidth = 3;
      for (let k = 1; k < 6; k++) { const x = (k * w) / 6; g.beginPath(); g.moveTo(x, p0); g.lineTo(x, p1); g.stroke(); }
      for (let k = 1; k < 9; k++) { const y = p0 + (k * (p1 - p0)) / 9; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, 10, h); g.fillRect(w / 2 - 5, p0, 10, p1 - p0);
      g.fillStyle = '#4a3424'; g.fillRect(0, p0 - 10, w, 10); g.fillRect(0, p1, w, 10);
    }, 1, 1);
  }
  function cofferTex() {
    // 천장: 짙은 나무 살 사이로 은은하게 빛나는 와시(일본 종이) 판
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#2e231a'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = i * s, y = j * s, cx = x + s / 2, cy = y + s / 2, gr = g.createRadialGradient(cx, cy, 4, cx, cy, s * 0.62); gr.addColorStop(0, '#fff4e2'); gr.addColorStop(1, '#e2cfae');
        g.fillStyle = gr; g.fillRect(x + 8, y + 8, s - 16, s - 16);
        g.strokeStyle = 'rgba(110,80,52,.45)'; g.lineWidth = 1.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 8 + (k * (s - 16)) / 4, y + 8); g.lineTo(x + 8 + (k * (s - 16)) / 4, y + s - 8); g.stroke(); g.beginPath(); g.moveTo(x + 8, y + 8 + (k * (s - 16)) / 4); g.lineTo(x + s - 8, y + 8 + (k * (s - 16)) / 4); g.stroke(); }
      }
    }, 3, 3);
  }
  function shojiTex() {
    return canvasTex(128, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#f0dfc2'); gr.addColorStop(0.5, '#fff5e4'); gr.addColorStop(1, '#f0dfc2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5a4030'; g.lineWidth = 4; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo((k * w) / 3, 0); g.lineTo((k * w) / 3, h); g.stroke(); } for (let k = 1; k < 16; k++) { g.beginPath(); g.moveTo(0, (k * h) / 16); g.lineTo(w, (k * h) / 16); g.stroke(); }
      g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h); g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    }, 1, 1);
  }
  function floorTex() {
    // 짙게 윤이 나는 나무 마루
    return canvasTex(256, 512, (g, w, h) => {
      for (let k = 0; k < 8; k++) { const c = ['#3a2a20', '#33251c', '#3e2d22', '#30231a'][k % 4]; g.fillStyle = c; g.fillRect((k * w) / 8, 0, w / 8, h); }
      g.strokeStyle = 'rgba(20,14,10,.8)'; g.lineWidth = 2; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo((k * w) / 8, 0); g.lineTo((k * w) / 8, h); g.stroke(); }
      for (let k = 0; k < 8; k++) { const y = ((k * 137) % 512); g.beginPath(); g.moveTo((k * w) / 8, y); g.lineTo(((k + 1) * w) / 8, y); g.stroke(); }
      g.strokeStyle = 'rgba(90,64,44,.25)'; g.lineWidth = 1; for (let y = 3; y < h; y += 7) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 2, w * 0.6, y - 2, w, y + 1); g.stroke(); }
    }, 1, 1);
  }
  function tatamiTex() {
    // 다다미 4장 반 깔기(바람개비 모양) 2.7m 한 판: 골풀 결 + 짙은 남색 테두리(헤리)
    return canvasTex(512, 512, (g, w, h) => {
      const k = w / 2.7;
      const mat = (x, y, mw, mh, heri) => {
        const X = x * k, Y = y * k, W = mw * k, H = mh * k, along = mw > mh;
        const gr = g.createLinearGradient(X, Y, X + W, Y + H); gr.addColorStop(0, '#c9c07c'); gr.addColorStop(1, '#bdb36c'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
        g.strokeStyle = 'rgba(120,112,52,.35)'; g.lineWidth = 1;
        if (along) for (let q = X + 3; q < X + W; q += 4) { g.beginPath(); g.moveTo(q, Y); g.lineTo(q, Y + H); g.stroke(); }
        else for (let q = Y + 3; q < Y + H; q += 4) { g.beginPath(); g.moveTo(X, q); g.lineTo(X + W, q); g.stroke(); }
        if (heri) { g.fillStyle = '#26304a'; if (along) { g.fillRect(X, Y, W, 7); g.fillRect(X, Y + H - 7, W, 7); } else { g.fillRect(X, Y, 7, H); g.fillRect(X + W - 7, Y, 7, H); } }
        g.strokeStyle = 'rgba(60,52,24,.55)'; g.lineWidth = 1.5; g.strokeRect(X + 0.5, Y + 0.5, W - 1, H - 1);
      };
      mat(0, 0, 1.8, 0.9, true); mat(1.8, 0, 0.9, 1.8, true); mat(0.9, 1.8, 1.8, 0.9, true); mat(0, 0.9, 0.9, 1.8, true); mat(0.9, 0.9, 0.9, 0.9, false);
    }, 1, 1);
  }
  // 움푹 들어간 봉안함 칸 (테마4와 같은 모양): 앞 금테 + 안쪽 벽 + 뒤판 그림. 뒤(z 0) = 벽에 붙는 면
  function cubbyGeo(w, h, D, t, back = 0.02) {
    const pos = [[], [], []], nor = [[], [], []], uv = [[], [], []];
    const quad = (gi, a, b, c, d, n) => {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      let v = [a, b, c, d], tu = [[0, 0], [1, 0], [1, 1], [0, 1]];
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) { v = [a, d, c, b]; tu = [tu[0], tu[3], tu[2], tu[1]]; }
      for (const k of [0, 1, 2, 0, 2, 3]) { pos[gi].push(...v[k]); nor[gi].push(...n); uv[gi].push(...tu[k]); }
    };
    const W = w / 2, H2 = h / 2, iw = W - t, ih = H2 - t;
    quad(0, [-W, ih, D], [W, ih, D], [W, H2, D], [-W, H2, D], [0, 0, 1]);
    quad(0, [-W, -H2, D], [W, -H2, D], [W, -ih, D], [-W, -ih, D], [0, 0, 1]);
    quad(0, [-W, -ih, D], [-iw, -ih, D], [-iw, ih, D], [-W, ih, D], [0, 0, 1]);
    quad(0, [iw, -ih, D], [W, -ih, D], [W, ih, D], [iw, ih, D], [0, 0, 1]);
    quad(0, [-W, H2, 0], [W, H2, 0], [W, H2, D], [-W, H2, D], [0, 1, 0]);
    quad(0, [-W, -H2, 0], [W, -H2, 0], [W, -H2, D], [-W, -H2, D], [0, -1, 0]);
    quad(0, [-W, -H2, 0], [-W, H2, 0], [-W, H2, D], [-W, -H2, D], [-1, 0, 0]);
    quad(0, [W, -H2, 0], [W, H2, 0], [W, H2, D], [W, -H2, D], [1, 0, 0]);
    quad(1, [-iw, ih, back], [iw, ih, back], [iw, ih, D], [-iw, ih, D], [0, -1, 0]);
    quad(1, [-iw, -ih, back], [iw, -ih, back], [iw, -ih, D], [-iw, -ih, D], [0, 1, 0]);
    quad(1, [-iw, -ih, back], [-iw, ih, back], [-iw, ih, D], [-iw, -ih, D], [1, 0, 0]);
    quad(1, [iw, -ih, back], [iw, ih, back], [iw, ih, D], [iw, -ih, D], [-1, 0, 0]);
    quad(2, [-iw, -ih, back], [iw, -ih, back], [iw, ih, back], [-iw, ih, back], [0, 0, 1]);
    const g = new T.BufferGeometry(), P = [], N = [], UV = []; let start = 0;
    for (let i = 0; i < 3; i++) { P.push(...pos[i]); N.push(...nor[i]); UV.push(...uv[i]); const cnt = pos[i].length / 3; g.addGroup(start, cnt, i); start += cnt; }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
    g.computeBoundingSphere(); g.userData.inner = [iw, ih]; return g;
  }
  function paw(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); g.fill(); for (const [dx, dy] of [[-0.42, -0.2], [-0.15, -0.45], [0.15, -0.45], [0.42, -0.2]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); } }
  function cubbyMaterials() {
    // 루리덴처럼 어두운 칸 안에서 유리 실루엣이 빛나게: 짙은 나무 칸 · 어두운 안쪽 · 뒤판 후광 + 작은 사진 + 검은 옻칠 이름패(이하이)
    const inner = canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c2f3a'); gr.addColorStop(1, '#0f1015'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    inner.wrapS = inner.wrapT = T.ClampToEdgeWrapping;
    const back = canvasTex(512, 232, (g, w, h) => {
      g.fillStyle = '#12141b'; g.fillRect(0, 0, w, h);
      const cx = w * 0.52, cy = h * 0.4;
      const lg = g.createRadialGradient(cx, cy, 4, cx, cy, h * 0.75); lg.addColorStop(0, 'rgba(190,215,255,.55)'); lg.addColorStop(1, 'rgba(190,215,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(210,228,255,.45)'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, h * 0.26, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(210,228,255,.18)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, h * 0.34, 0, Math.PI * 2); g.stroke();
      const fw = h * 0.34, fh = fw * 1.25, fx = w * 0.07, fy = h * 0.3;
      g.fillStyle = '#060607'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#26304a'; g.fillRect(fx + fw * 0.1, fy + fw * 0.1, fw * 0.8, fh - fw * 0.2); paw(g, fx + fw / 2, fy + fh / 2, fw * 0.28, 'rgba(235,240,255,.85)');
      const px = w * 0.82, pw = w * 0.07, ph = h * 0.62, py = h * 0.24;
      g.fillStyle = '#0a0809'; g.fillRect(px, py, pw, ph); g.fillStyle = '#0a0809'; g.fillRect(px - pw * 0.25, py + ph, pw * 1.5, h * 0.07); g.fillRect(px - pw * 0.12, py - h * 0.05, pw * 1.24, h * 0.06);
      g.strokeStyle = 'rgba(200,170,110,.8)'; g.lineWidth = 1.5; g.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
      g.fillStyle = 'rgba(214,184,120,.85)'; for (let k = 0; k < 4; k++) g.fillRect(px + pw / 2 - 3, py + ph * 0.14 + k * ph * 0.19, 6, ph * 0.12);
      g.fillStyle = '#1e1813'; g.fillRect(0, h * 0.94, w, h * 0.06);
    });
    back.wrapS = back.wrapT = T.ClampToEdgeWrapping;
    const grain = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3a2c22'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,86,56,.3)'; g.lineWidth = 1; for (let k = 0; k < 18; k++) { const y = (k * h) / 18 + Math.sin(k) * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.7, y - 3, w, y); g.stroke(); } });
    const frame = new T.MeshStandardMaterial({ map: grain, roughness: 0.4, metalness: 0.05 });
    const wall = new T.MeshStandardMaterial({ map: inner, emissiveMap: inner, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.85 });
    const bk = new T.MeshStandardMaterial({ map: back, emissiveMap: back, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.8 });
    return { mats: [frame, wall, bk], urn: null, knob: frame };
  }
  // 유리 펫 실루엣 (앉은 고양이 · 강아지) + 작은 받침: 루리덴의 유리 불상 대신
  function petGlassGeo(kind) {
    const ell = (cx, cy, rx, ry, rot = 0) => { const sh = new T.Shape(); sh.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, rot); return sh; };
    const tri = (p) => { const sh = new T.Shape(); sh.moveTo(p[0][0], p[0][1]); sh.lineTo(p[1][0], p[1][1]); sh.lineTo(p[2][0], p[2][1]); sh.closePath(); return sh; };
    const shapes = [ell(0, 0.12, 0.1, 0.125), ell(0, 0.29, 0.085, 0.078)];
    if (kind === 'cat') shapes.push(tri([[-0.08, 0.3], [-0.064, 0.395], [-0.018, 0.352]]), tri([[0.08, 0.3], [0.064, 0.395], [0.018, 0.352]]), ell(0.105, 0.03, 0.07, 0.024, 0.3));
    else shapes.push(ell(-0.085, 0.272, 0.03, 0.066, 0.35), ell(0.085, 0.272, 0.03, 0.066, -0.35), ell(0, 0.252, 0.042, 0.032), ell(0.112, 0.075, 0.024, 0.06, -0.5));
    const parts = shapes.map((sh) => new T.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 1, curveSegments: 4 }).translate(0, 0.045, -0.025));
    const ped = new T.CylinderGeometry(0.12, 0.135, 0.045, 10, 1, true).translate(0, 0.0225, 0); ped.userData.ped = true; parts.push(ped);
    const P = [], N = [], C = [];
    for (const p of parts) {
      const g = p.index ? p.toNonIndexed() : p, pa = g.attributes.position.array, na = g.attributes.normal.array;
      for (let i = 0; i < pa.length; i += 3) {
        P.push(pa[i], pa[i + 1], pa[i + 2]); N.push(na[i], na[i + 1], na[i + 2]);
        const b = p.userData.ped ? 0.42 : Math.min(1, 0.62 + 0.22 * Math.max(0, na[i + 2]) + 0.3 * ((pa[i + 1] - 0.045) / 0.4));
        C.push(b, b, b);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeBoundingSphere(); return g;
  }
  // 보자기(유골함 덮개)로 싼 상자 + 위 매듭
  function urnBoxGeo() {
    const parts = [new T.BoxGeometry(0.7, 0.66, 0.6).translate(0, 0.33, 0), new T.SphereGeometry(0.11, 8, 6).scale(1, 0.8, 1).translate(0, 0.72, 0), new T.SphereGeometry(0.08, 6, 5).scale(1.6, 0.6, 0.8).translate(-0.13, 0.7, 0.02), new T.SphereGeometry(0.08, 6, 5).scale(1.6, 0.6, 0.8).translate(0.13, 0.7, 0.02)];
    let n = 0; for (const p of parts) n += p.index.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const p of parts) { const ia = p.index.array, pa = p.attributes.position.array, na = p.attributes.normal.array; for (let i = 0; i < ia.length; i++) { const v = ia[i]; P.set(pa.subarray(v * 3, v * 3 + 3), o * 3); N.set(na.subarray(v * 3, v * 3 + 3), o * 3); o++; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.computeBoundingSphere(); return g;
  }
  const URN_PROFILE = [[0, 0], [0.3, 0], [0.33, 0.05], [0.25, 0.12], [0.37, 0.33], [0.41, 0.55], [0.33, 0.75], [0.19, 0.84], [0.22, 0.9], [0, 0.93]];
  // ================= 자금성 정전 = 별빛 봉안당 (태화전 느낌: 3단 대리석 기단 · 붉은 벽 · 창살 · 겹처마 노란 지붕) =================
  // 지역 좌표(lx, lz): 문 = +z (남쪽, 천안문 쪽). 실내(570칸 · 제단 · 봉안장)는 v1 요새와 같은 크기 · 같은 번호.
  let FG = null, nicheMesh = null, selMarker = null, starMesh = null, fortInfo = null, glowSel = null;
  const GLASS = [], BURNERS = [], ORINS = [];
  const NICHES = [], fortRects = [], fortCircles = [];
  const fStone = new GB(2.4), fFloor = new GB(1.6), fRed = new GB(1.2), fGold = new GB(1), fWood = new GB(1.4), fDark = new GB(2.4), fPlaster = new GB(2.2), fMarble = new GB(1.6), fDanc = new GB(4), fLat = new GB(2.2), fRoofs = [], fLanterns = [], fGlow = [], iLanterns = [];
  const iHin = new GB(1.2), iDark = new GB(1.2), iKey = new GB(1.6);
  const HT = { top: C.hall.y, bat: 3.0, hx: 18.8, zb: 18.8, zf: 21.3, stairW: 3.6, stairL: 12 };
  // 천수각 돌 기단 (이시가키): 위는 자갈 마당, 앞 가운데 돌계단
  // 2026-12-14 태현님 요청: 봉안당 기단 · 계단을 남색 + 금색으로 고급스럽게 (돌담 · 시멘트 느낌 없앰)
  // 기단 = 금맥 든 남색 대리석 수직 벽 + 금 띠 · 금 기둥선 + 밑 화단(생울타리 · 위로 비추는 등) / 계단 = 남색 대리석 디딤 + 금 모서리 + 디딤 아래 빛 줄 + 금 난간
  const navyB = new GB(2.4), ledB = new GB(1), gtB = new GB(1);
  function navyMarbleTex() {
    return canvasTex(512, 512, (g, w, h) => {
      const q = sgRng(731); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0d1a38'); gr.addColorStop(0.5, '#13254d'); gr.addColorStop(1, '#0b1630'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 60; k++) { const x = q() * w, y = q() * h, r = 20 + q() * 70, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${40 + q() * 30},${70 + q() * 40},${130 + q() * 50},.22)`); c.addColorStop(1, 'rgba(30,60,120,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
      const vein = (col, lw, n, len) => { for (let k = 0; k < n; k++) { let x = q() * w, y = q() * h, a = q() * Math.PI * 2; g.strokeStyle = col; g.lineWidth = lw * (0.5 + q()); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < len; j++) { a += (q() - 0.5) * 0.9; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y); } g.stroke(); } };
      vein('rgba(170,190,230,.18)', 1.2, 26, 16); vein('rgba(214,170,80,.75)', 1.6, 9, 22); vein('rgba(240,200,110,.5)', 0.8, 14, 12);
    }, 1, 1);
  }
  function hallTerrace() {
    const X = LAY.FX, Z = LAY.FZ, t0 = [1, 0], tz = [0, 1], top = HT.top, sw = HT.stairW, L = HT.stairL, b = HT.bat;
    const x0 = X - HT.hx, x1 = X + HT.hx, z0 = Z - HT.zb, z1 = Z + HT.zf, cz = (z0 + z1) / 2;
    // 위 마당: 크림 대리석 + 가장자리 금 선
    marbleB.quad([x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1], [0, 1, 0]);
    FLOORS.push({ k: 'rect', x0, x1, z0, z1, y: top });
    obs(x0 - b, x0, z0 - b, z1 + b, top + 2.2, -1); obs(x1, x1 + b, z0 - b, z1 + b, top + 2.2, -1); obs(x0, x1, z0 - b, z0, top + 2.2, -1);
    obs(x0, X - sw - 0.3, z1, z1 + b, top + 2.2, -1); obs(X + sw + 0.3, x1, z1, z1 + b, top + 2.2, -1);
    // 수직 남색 벽 (바깥면 = 기단 경계) + 금 띠 2줄 + 금 기둥선 + 위 금 갓
    const T0 = 0.6, yb = -0.4, H = top - yb;
    const wall = (ax, az, bx, bz, nx, nz) => { // a→b 를 따라, 바깥 법선 (nx, nz)
      const Lw = Math.hypot(bx - ax, bz - az); if (Lw < 0.2) return; const dx = (bx - ax) / Lw, dz = (bz - az) / Lw, cx = (ax + bx) / 2 - nx * T0 / 2, czz = (az + bz) / 2 - nz * T0 / 2;
      navyB.box([cx, 0, czz], [dx, dz], Lw, T0, H - 0.03, yb); // (2026-12-16) 위 마당 대리석과 같은 높이 겹침(깜빡임) 없앰
      const fx = (ax + bx) / 2 + nx * 0.03, fz = (az + bz) / 2 + nz * 0.03;
      for (const y of [0.55, top - 0.75]) gtB.box([fx, 0, fz], [dx, dz], Lw, 0.07, 0.09, y);
      gtB.box([(ax + bx) / 2 + nx * 0.06, 0, (az + bz) / 2 + nz * 0.06], [dx, dz], Lw + 0.14, 0.16, 0.12, top - 0.06);
      const np = Math.max(1, Math.round(Lw / 4.6));
      for (let k = 0; k <= np; k++) { const u = -Lw / 2 + (k * Lw) / np, px = (ax + bx) / 2 + dx * u + nx * 0.04, pz = (az + bz) / 2 + dz * u + nz * 0.04;
        gtB.box([px, 0, pz], [dx, dz], 0.2, 0.08, top - 1.4, 0.64); gtB.box([px, 0, pz], [dx, dz], 0.42, 0.1, 0.42, 0.1);
        glowPts.push(px + nx * 0.9, 0.75, pz + nz * 0.9); }
    };
    wall(x0, z0, x0, z1, -1, 0); wall(x1, z0, x1, z1, 1, 0); wall(x0, z0, x1, z0, 0, -1);
    wall(x0, z1, X - sw - 0.3, z1, 0, 1); wall(X + sw + 0.3, z1, x1, z1, 0, 1);
    // 벽 밑 화단 (b 너비): 남색 테두리 + 금 테 · 깎은 생울타리 · 바닥 빛 줄
    const bed = (bx0, bx1, bz0, bz1, alongX, ov) => { const cx = (bx0 + bx1) / 2, czz = (bz0 + bz1) / 2, Lb = alongX ? bx1 - bx0 : bz1 - bz0, Wb = alongX ? bz1 - bz0 : bx1 - bx0, d = alongX ? t0 : tz;
      navyB.box([cx, 0, czz], d, Lb, Wb, 0.45, -0.2); gtB.box([cx, 0, czz], d, Lb + 0.02, Wb + 0.02, 0.04, 0.25);
      hedgeB.box([cx, 0, czz], d, Math.max(0.5, Lb - 0.7), Math.max(0.4, Wb - 0.9), 0.85, 0.29);
      const hw = Wb / 2; if (hw > 0.5) FLORA.push({ k: 'rect', zone: 'hall', mix: 'hall', cx, cz: czz, d, L: Lb - 0.24, y: 0.3, strips: [ov > 0 ? [hw - 0.43, hw - 0.08] : [-(hw - 0.08), -(hw - 0.43)]] }); }; // (2026-12-17) 생울타리 앞 꽃 띠
    bed(x0 - b, x0, z0 - b, z1 + b, false, 1); bed(x1, x1 + b, z0 - b, z1 + b, false, -1); bed(x0, x1, z0 - b, z0, true, -1);
    bed(x0, X - sw - 0.3, z1, z1 + b, true, 1); bed(X + sw + 0.3, x1, z1, z1 + b, true, 1);
    // 계단: 남색 대리석 디딤 · 금 모서리 · 디딤 아래 빛 줄 / 옆벽 남색 + 금 갓 / 금 난간
    const n = Math.round(top / 0.2), sd = L / n, SW = sw * 2 - 0.4;
    for (let k = 0; k < n; k++) { const za = z1 + L * k / n, h = top * (1 - k / n), fz = za + sd;
      navyB.box([X, 0, za + sd / 2], t0, SW, sd + 0.02, h, 0);
      gtB.box([X, 0, fz - 0.035], t0, SW, 0.07, 0.035, h - 0.012);
      ledB.box([X, 0, fz + 0.006], t0, SW - 0.2, 0.012, 0.03, h - 0.075);
      for (const s of [-1, 1]) { navyB.box([X + s * sw, 0, za + sd / 2], t0, 0.6, sd + 0.02, h + 0.8, 0); } }
    for (const s of [-1, 1]) {
      obs(X + s * sw - 0.3, X + s * sw + 0.3, z1, z1 + L, top + 1.2, -10);
      beam(gtB, [X + s * (sw + 0.31), top + 0.8, z1], [X + s * (sw + 0.31), 0.8, z1 + L], 0.035);
      const rx = X + s * (sw - 0.12), ry = (z) => top * (1 - (z - z1) / L) + 0.8 + 0.62;
      beam(gtB, [rx, ry(z1) , z1 - 0.3], [rx, ry(z1 + L) , z1 + L], 0.045);
      for (let z = z1 + 0.25; z <= z1 + L; z += 1.0) { const y0 = top * (1 - Math.floor(((z - z1) / L) * n) / n) + 0.8; gtB.box([rx, 0, z], t0, 0.05, 0.05, ry(z) - y0, y0); }
      // 계단 아래 남색 기둥 + 금 갓 + 빛 구슬
      const px = X + s * (sw + 1.2), pz = z1 + L - 0.7; navyB.box([px, 0, pz], t0, 1.2, 1.2, 1.1, 0); gtB.box([px, 0, pz], t0, 1.32, 1.32, 0.08, 1.1); gtB.box([px, 0, pz], t0, 0.5, 0.5, 0.2, 1.18); LAMPS.push([px, 1.62, pz, 0.3]); glowPts.push(px, 1.62, pz); obs(px - 0.66, px + 0.66, pz - 0.66, pz + 0.66, 1.4);
    }
    FLOORS.push({ k: 'rampZ', x0: X - sw + 0.2, x1: X + sw - 0.2, z0: z1, z1: z1 + L, y0: top, y1: 0, st: n });
    // 위 마당 둘레 낮은 남색 난간벽 + 금 갓 (붉은 기와 없앰)
    const wh = 1.0, e = 0.35;
    const lowWall = (ax, az, bx, bz) => { const Lw = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / Lw, tzz = (bz - az) / Lw; navyB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tzz], Lw, 0.45, wh, top); gtB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tzz], Lw + 0.1, 0.58, 0.08, top + wh); ledB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tzz], Lw, 0.5, 0.02, top + wh - 0.06); };
    lowWall(x0 + e, z0 + e, x1 - e, z0 + e); lowWall(x0 + e, z0 + e, x0 + e, z1 - e); lowWall(x1 - e, z0 + e, x1 - e, z1 - e); lowWall(x0 + e, z1 - e, X - sw, z1 - e); lowWall(X + sw, z1 - e, x1 - e, z1 - e);
    for (const s of [-1, 1]) { stoneLantern(X + s * 6.5, z1 - 2.6, 1.15, top); PALMS.push([X + s * 13.5, top, z1 - 2.8, 1.0]); }
    for (let k = 0; k < 14; k++) glowPts.push(X - HT.hx - b + 0.6 + (k * (2 * HT.hx + 2 * b - 1.2)) / 13, 0.5, z1 + b + 0.6);
  }
  function fortress() {
    const F = FT, Y = LAY.FY, h1 = F.h1, I = F.inner, hf = F.half, t0 = [1, 0];
    hallTerrace();
    FG = new T.Group(); FG.name = 't5-fortress'; FG.position.set(LAY.FX, Y, LAY.FZ); FG.rotation.y = LAY.fYaw; scene.add(FG); FG.updateMatrixWorld(true);
    const g = -Y;
    // ---- 바깥: 포디움(유리 벽) 위 세 타워 + 배 모양 스카이파크 (2026-12-13 마리나 베이풍) ----
    const dw = F.door, dh = 4.6; void dh;
    sgDomeShell(F, Y);
    // 실내 천장 판 + 우물반자
    { const S = I * 2 * 2.3 / 12 + 0.12, hh = h1 - F.ceil; // 천창 자리 비움 (2026-12-13)
      fDark.box([0, 0, (I + S) / 2], t0, I * 2, I - S, hh, F.ceil); fDark.box([0, 0, -(I + S) / 2], t0, I * 2, I - S, hh, F.ceil);
      fDark.box([(I + S) / 2, 0, 0], t0, I - S, 2 * S, hh, F.ceil); fDark.box([-(I + S) / 2, 0, 0], t0, I - S, 2 * S, hh, F.ceil); }
    fFloor.box([0, 0, 0], t0, I * 2, I * 2, 0.02, -0.01);
    M.hinoki ||= new T.MeshStandardMaterial({ color: 0xc8a272, roughness: 0.58, emissive: 0x24180c, emissiveIntensity: 0.25 });
    M.sumi ||= new T.MeshStandardMaterial({ color: 0x2a211b, roughness: 0.38, metalness: 0.05 });
    M.keyaki ||= new T.MeshStandardMaterial({ color: 0x7a5234, roughness: 0.6 });
    M.chochin ||= new T.MeshStandardMaterial({ color: 0xfff4e2, emissive: 0xffdcaa, emissiveIntensity: 1.05, roughness: 0.8 });
    // 싱가포르식 실내 재질 (2026-12-13): 상아 칠 · 짙은 티크 · 황동 · 호박빛 유리등
    M.sgIvory = new T.MeshStandardMaterial({ color: 0xf3ece0, roughness: 0.35, metalness: 0.05, emissive: 0x2a2418, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    M.sgTeakD = new T.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.42, metalness: 0.05 });
    M.sgBrassK = new T.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 0.85, emissive: 0x3a2a08, emissiveIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 });
    M.sgLamp = new T.MeshStandardMaterial({ color: 0xffe9c2, emissive: 0xffc77a, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.1 });
    { const tt = sgMandalaFloorTex(I); tt.anisotropy = 8; const tm = new T.Mesh(new T.PlaneGeometry(I * 2, I * 2), new T.MeshStandardMaterial({ map: tt, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); tm.rotation.x = -Math.PI / 2; tm.position.y = 0.03; tm.receiveShadow = true; tm.name = 't6-floor'; FG.add(tm); }
    // 참배 소품: 향로(선향 · 연기) · 오린(종) · 헌화대(꽃 · 물 · 간식)
    M.brass ||= new T.MeshStandardMaterial({ color: 0xb8954e, roughness: 0.28, metalness: 0.85 });
    const smokeTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(235,235,240,.9)'); gr.addColorStop(1, 'rgba(235,235,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const burnerSet = (x, z, y) => {
      const prof = [[0, 0], [0.42, 0.02], [0.52, 0.16], [0.56, 0.42], [0.52, 0.64], [0.6, 0.68], [0, 0.7]].map(([a, b]) => new T.Vector2(a * 0.3, b * 0.3));
      const pot = new T.Mesh(new T.LatheGeometry(prof, 18), M.bronze); pot.position.set(x, y, z); FG.add(pot);
      const ash = new T.Mesh(new T.CircleGeometry(0.16, 14), new T.MeshStandardMaterial({ color: 0xbdb6aa, roughness: 1 })); ash.rotation.x = -Math.PI / 2; ash.position.set(x, y + 0.2, z); FG.add(ash);
      const sticks = new T.Group(); sticks.visible = false; sticks.position.set(x, y + 0.2, z); FG.add(sticks);
      const stM = new T.MeshStandardMaterial({ color: 0x5a6b3a, roughness: 0.9 }), tipM = new T.MeshBasicMaterial({ color: 0xff7a2a });
      for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.07; const st = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.24, 4), stM); st.position.set(a, 0.12, (k - 1) * 0.02); st.rotation.z = -a * 1.2; sticks.add(st); const tp = new T.Mesh(new T.SphereGeometry(0.012, 6, 4), tipM); tp.position.set(a * 1.15, 0.24, (k - 1) * 0.02); sticks.add(tp); }
      const NP = 46, pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NP * 3), 3));
      const smoke = new T.Points(pg, new T.PointsMaterial({ map: smokeTex, size: 0.22, transparent: true, opacity: 0, depthWrite: false, color: 0xe8e8ee })); smoke.visible = false; smoke.frustumCulled = false; smoke.position.set(x, y + 0.44, z); FG.add(smoke);
      const b = { pot, sticks, smoke, NP, ph: Array.from({ length: NP }, (_, i) => i / NP + Math.random() * 0.02), req: false, start: -1 }; BURNERS.push(b);
      pickables.push({ mesh: pot, kind: 'incense', ref: b });
    };
    const orinSet = (x, z, y) => {
      const cu = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.05, 12), new T.MeshStandardMaterial({ color: 0x6a1f2a, roughness: 0.9 })); cu.position.set(x, y + 0.025, z); FG.add(cu);
      const prof = [[0.04, 0], [0.095, 0.01], [0.115, 0.05], [0.112, 0.09], [0.104, 0.092], [0.105, 0.052], [0.088, 0.018], [0.03, 0.012]].map(([a, b]) => new T.Vector2(a, b));
      const bowl = new T.Mesh(new T.LatheGeometry(prof, 22), M.brass); bowl.position.set(x, y + 0.05, z); FG.add(bowl);
      const bai = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.2, 5), M.sumi); bai.rotation.z = Math.PI / 2; bai.position.set(x + 0.02, y + 0.01, z + 0.17); FG.add(bai);
      const ring = new T.Mesh(new T.TorusGeometry(0.11, 0.006, 4, 32), new T.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = Math.PI / 2; ring.position.set(x, y + 0.15, z); FG.add(ring);
      const o = { bowl, ring, req: false, start: -1 }; ORINS.push(o);
      pickables.push({ mesh: bowl, kind: 'orin', ref: o }, { mesh: cu, kind: 'orin', ref: o });
    };
    const offerSet = (x, z, y, ry) => {
      const g2 = new T.Group(); g2.position.set(x, y, z); g2.rotation.y = ry; FG.add(g2);
      const tray = new T.Mesh(new T.BoxGeometry(0.34, 0.03, 0.22), M.sumi); tray.position.y = 0.015; g2.add(tray);
      const vase = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.16, 10), new T.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.35 })); vase.position.set(-0.1, 0.11, 0); g2.add(vase);
      const flM = [new T.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.8 }), new T.MeshStandardMaterial({ color: 0xf2c6d4, roughness: 0.8 }), new T.MeshStandardMaterial({ color: 0xc9b6e4, roughness: 0.8 })], stem = new T.MeshStandardMaterial({ color: 0x4a6a3a });
      for (let k = 0; k < 5; k++) { const a = k * 1.3, h0 = 0.27 + (k % 2) * 0.05; const st = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 0.14, 3), stem); st.position.set(-0.1 + Math.cos(a) * 0.015, h0 - 0.06, Math.sin(a) * 0.015); g2.add(st); const fl = new T.Mesh(new T.IcosahedronGeometry(0.03, 0), flM[k % 3]); fl.position.set(-0.1 + Math.cos(a) * 0.035, h0, Math.sin(a) * 0.035); g2.add(fl); }
      const cup = new T.Mesh(new T.CylinderGeometry(0.028, 0.024, 0.05, 10), new T.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.3 })); cup.position.set(0.02, 0.055, 0.03); g2.add(cup);
      const wtr = new T.Mesh(new T.CircleGeometry(0.024, 10), new T.MeshStandardMaterial({ color: 0x9fc4d8, roughness: 0.05, metalness: 0.2 })); wtr.rotation.x = -Math.PI / 2; wtr.position.set(0.02, 0.078, 0.03); g2.add(wtr);
      const dish = new T.Mesh(new T.CylinderGeometry(0.06, 0.045, 0.02, 12), new T.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.4 })); dish.position.set(0.11, 0.04, -0.01); g2.add(dish);
      const kib = new T.MeshStandardMaterial({ color: 0x9a6236, roughness: 0.8 }); for (let k = 0; k < 9; k++) { const kb = new T.Mesh(new T.DodecahedronGeometry(0.011, 0), kib); kb.position.set(0.11 + Math.cos(k * 2.4) * 0.03 * (k % 3) / 2, 0.056 + (k > 6 ? 0.01 : 0), -0.01 + Math.sin(k * 2.4) * 0.03 * (k % 3) / 2); g2.add(kb); }
      pickables.push({ mesh: g2, kind: 'offer' });
    };
    // 다다미 참배석: 다다미 2.7m 판(바람개비 깔기) + 방석 2 + 낮은 상(향로 · 오린 · 헌화대)
    const worship = (cx, cz, fx, fz) => {
      const tt = sgInMatTex(); tt.repeat.set(1, 1);
      iDark.box([cx, 0, cz], t0, 2.84, 2.84, 0.06, 0);
      const tm = new T.Mesh(new T.PlaneGeometry(2.7, 2.7), new T.MeshStandardMaterial({ map: tt, roughness: 0.92 })); tm.rotation.x = -Math.PI / 2; tm.position.set(cx, 0.065, cz); tm.receiveShadow = true; FG.add(tm);
      const px = -fz, pz = fx, tx = cx + fx * 0.78, tz = cz + fz * 0.78;
      iDark.box([tx, 0, tz], [px, pz], 1.3, 0.46, 0.34, 0.06);
      burnerSet(tx, tz, 0.4); orinSet(tx + px * 0.42, tz + pz * 0.42, 0.4); offerSet(tx - px * 0.42, tz - pz * 0.42, 0.4, Math.atan2(fx, fz) + Math.PI);
      fortCircles.push([tx, tz, 0.55]);
      const cushM = new T.MeshStandardMaterial({ color: 0x1f7a78, roughness: 0.92 });
      for (const sd of [-0.42, 0.42]) { const c = new T.Mesh(new T.BoxGeometry(0.6, 0.09, 0.64), cushM); c.position.set(cx - fx * 0.35 + px * sd, 0.11, cz - fz * 0.35 + pz * sd); c.rotation.y = Math.atan2(fx, fz); FG.add(c); }
    };
    void worship; // 2026-12-14: 다다미 참배석 대신 등탑 앞 둥근 참배 자리 (아래 연꽃 만다라)
    // 테마7: 위층 전시관 없음 (keepBuild 안 부름)
    { const ct = sgInCeilTex(), Rh = I * 2 * 2.3 / 12;
      // 천장 판 (가운데 둥근 천창 구멍)
      const sh = new T.Shape(); sh.moveTo(-I, -I); sh.lineTo(I, -I); sh.lineTo(I, I); sh.lineTo(-I, I); sh.closePath(); const hp = new T.Path(); hp.absarc(0, 0, Rh, 0, Math.PI * 2, true); sh.holes.push(hp);
      const cg = new T.ShapeGeometry(sh, 72), cu = cg.attributes.uv, cp = cg.attributes.position; for (let i = 0; i < cu.count; i++) cu.setXY(i, (cp.getX(i) + I) / (2 * I), (cp.getY(i) + I) / (2 * I));
      const c = new T.Mesh(cg, new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffead0, emissiveIntensity: 0.42, roughness: 0.85 })); c.rotation.x = Math.PI / 2; c.position.y = F.ceil - 0.02; FG.add(c);
      // 빛 우물 (상아 벽 + 금 띠) · 위에 하늘 유리
      const wH = 1.5, wt = canvasTex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#efe7d8'); gr.addColorStop(1, '#b9c3d6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a24a'; g.fillRect(0, h - 10, w, 6); g.fillRect(0, 4, w, 4); g.strokeStyle = 'rgba(201,162,74,.55)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, h - 16); g.stroke(); } }); wt.repeat.set(6, 1);
      const well = new T.Mesh(new T.CylinderGeometry(Rh, Rh, wH, 72, 1, true), new T.MeshStandardMaterial({ map: wt, emissiveMap: wt, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.7, side: T.BackSide })); well.position.y = F.ceil + wH / 2 - 0.02; FG.add(well);
      const skyU = skyUniforms(); // 바깥 하늘과 같은 NASA 별 지도
      const skyM = new T.ShaderMaterial({ uniforms: skyU, clipping: true, side: T.DoubleSide,
        vertexShader: '#include <common>\n#include <clipping_planes_pars_vertex>\nvarying vec3 vWP;void main(){vec4 wp=modelMatrix*vec4(position,1.);vWP=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}',
        fragmentShader: `#include <common>
          #include <clipping_planes_pars_fragment>
          uniform vec3 moonDir;uniform float time;varying vec3 vWP;${STARMAP_GLSL}
          float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
          float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
          float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
          void main(){
            #include <clipping_planes_fragment>
            vec3 d=normalize(vWP-cameraPosition);float h=max(d.y,0.02);
            vec3 zen=vec3(.012,.02,.055),mid=vec3(.03,.045,.11),hor=vec3(.2,.13,.2);
            vec3 col=mix(hor,mid,smoothstep(0.,.25,h));col=mix(col,zen,smoothstep(.2,.85,h));
            float md=max(dot(d,moonDir),0.);col+=vec3(.16,.14,.11)*pow(md,8.)+vec3(.06,.055,.045)*pow(md,2.)+vec3(1.,.97,.9)*smoothstep(.9994,.9997,md);
            vec2 q=d.xz/(h+.2)*1.1+vec2(time*.006,time*.002);float n=fbm(q)*.75+fbm(q*2.7)*.35;
            col*=mix(1.,.65,smoothstep(.45,.95,n)*smoothstep(.02,.2,h));
            col+=starmap(d)*1.2*smoothstep(.1,.45,h)*(1.-smoothstep(.5,.9,n));
            col=col*1.35+vec3(.012,.018,.03);
            gl_FragColor=vec4(col,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }` });
      const sky = new T.Mesh(new T.CircleGeometry(Rh + 0.02, 72), skyM); sky.rotation.x = Math.PI / 2; sky.position.y = F.ceil + wH - 0.03; sky.name = 't7-skylight-sky'; FG.add(sky);
      LAY.skyWin = skyU;
      // 유리 살 (황동 고리 2개 + 살 12개) · 유리 반사막
      const brass = M.sgBrassK || new T.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 });
      for (const [rr, yy, tt] of [[Rh, F.ceil + wH - 0.08, 0.07], [Rh * 0.52, F.ceil + wH - 0.1, 0.045], [Rh * 0.16, F.ceil + wH - 0.1, 0.05], [Rh + 0.05, F.ceil - 0.02, 0.09]]) { const tg = new T.TorusGeometry(rr, tt, 8, 72); tg.rotateX(Math.PI / 2); const m = new T.Mesh(tg, brass); m.position.y = yy; FG.add(m); }
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, b = new T.Mesh(new T.BoxGeometry(Rh * 0.84, 0.05, 0.06), brass); b.position.set(Math.cos(a) * Rh * 0.58, F.ceil + wH - 0.1, Math.sin(a) * Rh * 0.58); b.rotation.y = -a; FG.add(b); }
      const gl = new T.Mesh(new T.CircleGeometry(Rh, 72), new T.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.6, depthWrite: false, side: T.DoubleSide })); gl.rotation.x = Math.PI / 2; gl.position.y = F.ceil + wH - 0.12; FG.add(gl);
      // 달빛이 천창으로 내려옴 (은은한 푸른 빛)
      const ml = new T.SpotLight(0xb8c8ff, 6, 14, 0.55, 0.8, 1.2); ml.position.set(0, F.ceil + wH, 0); ml.target.position.set(0, 0, 0); FG.add(ml); FG.add(ml.target);
    }
    // 실내 벽 마감
    {
      const lt = sgInWallTex();
      const panel = (cx, cz, ry, len) => { const tx = lt.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.2)), 1); const m = new T.Mesh(new T.PlaneGeometry(len, F.ceil), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffe6c4, emissiveIntensity: 0.42, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.position.set(cx, F.ceil / 2, cz); m.rotation.y = ry; FG.add(m); m.receiveShadow = true; };
      panel(0, -I + 0.02, 0, I * 2); panel(-I + 0.02, 0, Math.PI / 2, I * 2); panel(I - 0.02, 0, -Math.PI / 2, I * 2); // 유리 외벽과 1cm → 2cm (2026-12-16 깜빡임)
      for (const s of [-1, 1]) panel(s * (dw + I) / 2, I - 0.02, Math.PI, I - dw);
      { const sk = [], bx = (w, d, x, z) => sk.push(new T.BoxGeometry(w, 0.14, d).translate(x, 0.07, z)); bx(I * 2, 0.05, 0, -I + 0.045); bx(0.05, I * 2, -I + 0.045, 0); bx(0.05, I * 2, I - 0.045, 0); for (const s of [-1, 1]) bx(I - dw, 0.05, s * (dw + I) / 2, I - 0.045);
        const skm = new T.Mesh(mergeSimple(sk), M.sgTeakD); skm.name = 't7-hall-skirting'; FG.add(skm); } // (2026-12-17 마감) 벽-바닥 걸레받이 (티크)
      // 벽 = 칸 없이 비움 · 별빛 아치 창 11개 (황동 틀 + 별 유리 + 연꽃 선)
      const at = canvasTex(256, 512, (g, w, h) => {
        const arch = (m) => { g.beginPath(); g.moveTo(m, h - m); g.lineTo(m, w / 2); g.arc(w / 2, w / 2, w / 2 - m, Math.PI, 0); g.lineTo(w - m, h - m); g.closePath(); };
        g.clearRect(0, 0, w, h); arch(4); g.fillStyle = '#c9a24a'; g.fill();
        arch(16); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1636'); gr.addColorStop(0.7, '#1d2c5c'); gr.addColorStop(1, '#3a3a6a'); g.fillStyle = gr; g.fill();
        g.save(); arch(16); g.clip(); const q = sgRng(91); for (let k = 0; k < 90; k++) { const x = q() * w, y = q() * h * 0.8, r = q() < 0.12 ? 2.2 : 1.1; g.fillStyle = `rgba(255,250,235,${0.5 + q() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = 'rgba(201,162,74,.85)'; g.lineWidth = 3; for (const x of [w / 3, (2 * w) / 3]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, h); g.stroke(); } for (const y of [h * 0.45, h * 0.7]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.strokeStyle = 'rgba(255,214,226,.9)'; g.lineWidth = 3; const cx = w / 2, by = h * 0.92; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx, by); g.quadraticCurveTo(cx + k * 34 - 6, by - 60 + Math.abs(k) * 14, cx + k * 22, by - 92 + Math.abs(k) * 26); g.quadraticCurveTo(cx + k * 6 + 6, by - 46, cx, by); g.stroke(); }
        g.restore(); arch(16); g.strokeStyle = '#8a6a2a'; g.lineWidth = 3; g.stroke();
      });
      const AW = 2.5, AH = 5.0, ag = [];
      for (const [x, z, ry] of [[0, -I + 0.05, 0], [-8.6, -I + 0.05, 0], [8.6, -I + 0.05, 0], [-I + 0.05, 0, Math.PI / 2], [-I + 0.05, -8.6, Math.PI / 2], [-I + 0.05, 8.6, Math.PI / 2], [I - 0.05, 0, -Math.PI / 2], [I - 0.05, -8.6, -Math.PI / 2], [I - 0.05, 8.6, -Math.PI / 2], [-8.6, I - 0.05, Math.PI], [8.6, I - 0.05, Math.PI]]) { const p = new T.PlaneGeometry(AW, AH); p.rotateY(ry); p.translate(x, 1.4 + AH / 2, z); ag.push(p.toNonIndexed()); }
      const am = new T.Mesh(mergeUV(ag), new T.MeshStandardMaterial({ map: at, emissiveMap: at, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.3, metalness: 0.2, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); am.name = 't7-star-arches'; FG.add(am);
    }
    // 기둥 4개 → 와시(창호지)로 감싼 빛 기둥: 칸을 가리던 검은 기둥 대신 은은한 빛
    // 네 모퉁이: 티크 화분 + 큰 열대 잎 (예전 빛 기둥 자리)
    { const pots = [], lf = new T.Shape(); lf.moveTo(0, 0); lf.bezierCurveTo(0.2, 0.25, 0.22, 1.1, 0, 1.6); lf.bezierCurveTo(-0.22, 1.1, -0.2, 0.25, 0, 0); const lg = new T.ShapeGeometry(lf, 8); lg.rotateX(-Math.PI / 2);
      const lu = lg.attributes.uv, lpp = lg.attributes.position; for (let i = 0; i < lu.count; i++) lu.setXY(i, lpp.getX(i) / 0.46 + 0.5, -lpp.getZ(i) / 1.6);
      const ltx = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#1f5a2a'); gr.addColorStop(1, '#3f8a3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#a6cf86'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(166,207,134,.6)'; for (let y = 10; y < h; y += 10) { g.beginPath(); g.moveTo(w / 2, y + 7); g.lineTo(2, y); g.moveTo(w / 2, y + 7); g.lineTo(w - 2, y); g.stroke(); } });
      const CN = [[-11.3, -11.3], [11.3, -11.3], [-11.3, 11.3], [11.3, 11.3]], NL = 14, lv = new T.InstancedMesh(lg, new T.MeshStandardMaterial({ map: ltx, side: T.DoubleSide, roughness: 0.55, emissive: 0x0c1a08, emissiveIntensity: 0.5 }), CN.length * NL);
      const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v4 = new T.Vector3(), s4 = new T.Vector3(); let li = 0;
      for (const [x, z] of CN) { const pg = new T.CylinderGeometry(0.62, 0.48, 0.8, 20); pg.translate(x, 0.4, z); pots.push(pg); fortCircles.push([x, z, 0.75]);
        const soil = new T.Mesh(new T.CircleGeometry(0.58, 20), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.set(x, 0.76, z); FG.add(soil);
        for (let k = 0; k < NL; k++) { const up = k < 5; e4.set(up ? 1.1 + (k % 3) * 0.13 : 0.42 + (k % 4) * 0.13, k * 2.39, 0, 'YXZ'); q4.setFromEuler(e4); v4.set(x, 0.78, z); s4.setScalar(up ? 1.25 + (k % 2) * 0.2 : 0.95 + (k % 3) * 0.1); m4.compose(v4, q4, s4); lv.setMatrixAt(li++, m4); } }
      lv.instanceMatrix.needsUpdate = true; lv.computeBoundingSphere(); lv.name = 't7-corner-plants'; FG.add(lv);
      const pm = new T.Mesh(mergeSimple(pots), M.sgTeakD); pm.name = 't7-corner-pots'; FG.add(pm);
      for (const [x, z] of CN) { const tg = new T.TorusGeometry(0.62, 0.035, 6, 32); tg.rotateX(Math.PI / 2); const r = new T.Mesh(tg, M.sgBrassK); r.position.set(x, 0.8, z); FG.add(r); } }
    // 문짝 (안쪽으로 활짝) + 금 못
    for (const s of [-1, 1]) { iHin.box([s * (dw + 0.9), 0, I - 0.12], t0, 1.8, 0.12, dh - 0.3, 0); for (let k = 0; k < 3; k++) iDark.box([s * (dw + 0.9), 0, I - 0.19], t0, 1.8, 0.03, 0.06, 0.9 + k * 1.3); iDark.box([s * (dw + 0.9), 0, I - 0.19], t0, 0.06, 0.03, dh - 0.4, 0.05); }
    // ---- 실내: 봉안 칸 570개 (2026-12-14 연꽃 만다라: 휘어진 꽃잎 벽 8장 × 양면 + 육각 별빛 등탑 3기) ----
    const nb = NICHE, LO = LOTUS, list = [];
    const PL = LO.r1 - LO.r0, PR = (PL * PL / 4 + LO.h * LO.h) / (2 * LO.h), rad = (a) => (a * Math.PI) / 180;
    const sv = (u) => Math.max(0, Math.sqrt(Math.max(0, PR * PR - (u - PL / 2) ** 2)) - (PR - LO.h));
    // 한 면(6칸) → 연못을 등지고 볼 때가 아니라 칸을 마주 볼 때 왼쪽부터 1~6번
    const pushFace = (wall, bay, pts, keep) => {
      if (!keep) { let ax = 0, az = 0; for (const p of pts) { ax += p.nx; az += p.nz; } const Lx = -az, Lz = ax; pts.sort((a, b) => (b.x * Lx + b.z * Lz) - (a.x * Lx + a.z * Lz)); }
      pts.forEach((p, k) => { const col = (bay - 1) * 6 + k + 1; for (let r = 1; r <= nb.rows; r++) list.push({ wall, col, row: r, lx: p.x, lz: p.z, fx: p.nx, fz: p.nz, y: nb.y0 + (r - 1) * nb.rp, tower: p.tower || null }); });
    };
    const petalFace = (phi, s) => { const a = rad(phi), dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, out = [];
      for (let k = 0; k < 6; k++) { const g = ((k - 2.5) * LO.pitch) / PR, u = PL / 2 + PR * Math.sin(g), v = s * (-(PR - LO.h) + PR * Math.cos(g)), nu = Math.sin(g), nv = s * Math.cos(g);
        out.push({ x: dx * (LO.r0 + u) + px * v, z: dz * (LO.r0 + u) + pz * v, nx: dx * nu + px * nv, nz: dz * nu + pz * nv }); }
      return out; };
    const towerFace = (th) => { const a = rad(th), cx = Math.cos(a) * LO.tower, cz = Math.sin(a) * LO.tower, out = []; for (let k = 0; k < 6; k++) { const b = a + Math.PI + (k * Math.PI) / 3; out.push({ x: cx + Math.cos(b) * LO.Rt, z: cz + Math.sin(b) * LO.Rt, nx: Math.cos(b), nz: Math.sin(b), tower: [cx, cz] }); } return out; };
    // 정원 = 왼쪽 꽃잎(θ-22.5° 꽃잎의 바깥쪽 면) · 오른쪽 꽃잎(θ+22.5°) · (서/북/동) 끝의 등탑. 왼쪽 · 오른쪽 = 연못에서 정원 쪽을 볼 때
    for (const G of GARDENS) { pushFace(G.k, G.bays[0], petalFace(G.a - 22.5, 1)); pushFace(G.k, G.bays[1], petalFace(G.a + 22.5, -1)); if (G.tower) pushFace(G.k, 3, towerFace(G.a), true); }
    // 꽃잎 벽 (상아 몸통 · 티크 받침 · 연분홍 연꽃 갓 · 황동 띠 · 양끝 기둥과 연꽃 등)
    M.sgPetal ||= new T.MeshStandardMaterial({ color: 0xf0e6d6, roughness: 0.45, metalness: 0.03, emissive: 0x2a2418, emissiveIntensity: 0.22 });
    M.sgLotusCap ||= new T.MeshStandardMaterial({ color: 0xeac4bd, roughness: 0.4, metalness: 0.08, emissive: 0x3a1a18, emissiveIntensity: 0.28 });
    M.sgBrass3 ||= new T.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.3, metalness: 0.85, emissive: 0x3a2a08, emissiveIntensity: 0.4 });
    const lens = (phi, e, n = 24) => { const a = rad(phi), dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, L2 = PL + 2 * e, h2 = LO.h + e, R2 = (L2 * L2 / 4 + h2 * h2) / (2 * h2), pts = [];
      const at = (t, s) => { const u = t * L2 - e, v = s * Math.max(0, Math.sqrt(Math.max(0, R2 * R2 - (t * L2 - L2 / 2) ** 2)) - (R2 - h2)); return new T.Vector2(dx * (LO.r0 + u) + px * v, -(dz * (LO.r0 + u) + pz * v)); };
      for (let i = 0; i <= n; i++) pts.push(at(i / n, 1)); for (let i = n - 1; i >= 1; i--) pts.push(at(i / n, -1)); return pts; };
    const prism = (pts, y0, hh) => new T.ExtrudeGeometry(new T.Shape(pts), { depth: hh, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    const gCore = [], gCap = [], gBase = [], gBr = [], gLamp = [];
    for (let k = 0; k < 8; k++) {
      const phi = 22.5 + k * 45, a = rad(phi), dx = Math.cos(a), dz = Math.sin(a);
      gCore.push(prism(lens(phi, 0), 0, LO.H)); gBase.push(prism(lens(phi, 0.3), 0, 0.3)); gCap.push(prism(lens(phi, 0.36), LO.H, 0.14)); gBr.push(prism(lens(phi, 0.38), LO.H - 0.03, 0.05), prism(lens(phi, 0.03), LO.H - 0.42, 0.06));
      for (const u of [-0.12, PL + 0.12]) { const x = dx * (LO.r0 + u), z = dz * (LO.r0 + u); gBase.push(new T.CylinderGeometry(0.15, 0.18, LO.H + 0.3, 12).translate(x, (LO.H + 0.3) / 2, z)); gBr.push(new T.CylinderGeometry(0.2, 0.2, 0.06, 12).translate(x, LO.H + 0.33, z), new T.CylinderGeometry(0.19, 0.19, 0.05, 12).translate(x, 0.32, z)); gLamp.push(new T.SphereGeometry(0.17, 12, 8).scale(1, 1.25, 1).translate(x, LO.H + 0.58, z)); fGlow.push(x, LO.H + 0.58, z); fortCircles.push([x, z, 0.24]); }
      for (let u = 0.25; u < PL; u += 0.45) fortCircles.push([dx * (LO.r0 + u), dz * (LO.r0 + u), sv(u) + nb.D + 0.06]);
    }
    // 육각 별빛 등탑 (서 · 북 · 동 정원 끝): 6면 × 5단 = 30칸 · 위에 황동 연꽃 봉오리 + 빛나는 유리 구슬
    const shrine = (th) => { const a = rad(th), fx = Math.cos(a), fz = Math.sin(a), px = -fz, pz = fx, tx = fx * 7.7, tz = fz * 7.7, mx = fx * 7.25, mz = fz * 7.25;
      const rug = new T.Mesh(new T.CircleGeometry(1.2, 40), new T.MeshStandardMaterial({ map: sgInMatTex(), roughness: 0.92 })); rug.rotation.x = -Math.PI / 2; rug.position.set(mx, 0.045, mz); rug.receiveShadow = true; FG.add(rug);
      gBr.push(new T.TorusGeometry(1.2, 0.035, 6, 48).rotateX(Math.PI / 2).translate(mx, 0.05, mz));
      iDark.box([tx, 0, tz], [px, pz], 1.3, 0.46, 0.4, 0);
      burnerSet(tx, tz, 0.4); orinSet(tx + px * 0.42, tz + pz * 0.42, 0.4); offerSet(tx - px * 0.42, tz - pz * 0.42, 0.4, Math.atan2(fx, fz) + Math.PI);
      fortCircles.push([tx, tz, 0.6]);
      const cushM = new T.MeshStandardMaterial({ color: 0x1f7a78, roughness: 0.92 });
      for (const sd of [-0.42, 0.42]) { const c = new T.Mesh(new T.BoxGeometry(0.6, 0.09, 0.64), cushM); c.position.set(fx * 6.95 + px * sd, 0.1, fz * 6.95 + pz * sd); c.rotation.y = Math.atan2(fx, fz); FG.add(c); } };
    for (const G of GARDENS) if (G.tower) {
      const a = rad(G.a), cx = Math.cos(a) * LO.tower, cz = Math.sin(a) * LO.tower, Rc = LO.Rt / Math.cos(Math.PI / 6), rot = -(a + Math.PI - Math.PI / 3);
      const hex = (r, y0, hh) => new T.CylinderGeometry(r, r, hh, 6).rotateY(rot).translate(cx, y0 + hh / 2, cz);
      gCore.push(hex(Rc, 0, LO.H)); gBase.push(hex(Rc + 0.3, 0, 0.3)); gCap.push(hex(Rc + 0.4, LO.H, 0.14)); gBr.push(hex(Rc + 0.42, LO.H - 0.03, 0.05), hex(Rc + 0.03, LO.H - 0.42, 0.06));
      const bud = [[0, 0], [0.8, 0], [0.86, 0.1], [0.7, 0.42], [0.46, 0.76], [0.22, 1.02], [0.1, 1.2], [0.12, 1.26], [0, 1.3]].map(([x, y]) => new T.Vector2(x, y));
      gBr.push(new T.LatheGeometry(bud, 18).translate(cx, LO.H + 0.14, cz), new T.ConeGeometry(0.05, 0.5, 8).translate(cx, LO.H + 2.18, cz));
      gLamp.push(new T.SphereGeometry(0.3, 16, 12).translate(cx, LO.H + 1.72, cz)); fGlow.push(cx, LO.H + 1.72, cz);
      fortCircles.push([cx, cz, LO.Rt + nb.D + 0.1]);
      shrine(G.a);
    }
    { const add = (gs, m, name) => { const o = new T.Mesh(mergeSimple(gs), m); o.name = name; o.castShadow = o.receiveShadow = true; FG.add(o); return o; };
      add(gCore, M.sgPetal, 't7-lotus-petals'); add(gBase, M.sgTeakD, 't7-lotus-base'); add(gCap, M.sgLotusCap, 't7-lotus-caps'); add(gBr, M.sgBrass3, 't7-lotus-brass'); add(gLamp, M.sgLamp, 't7-lotus-lamps').castShadow = false; }
    const geo = cubbyGeo(nb.cw, nb.ch, nb.D, 0.05), CM = cubbyMaterials();
    nicheMesh = new T.InstancedMesh(geo, CM.mats, list.length); nicheMesh.name = 't5-niches';
    const gMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), gCat = [], gDog = [];
    for (const n of list) ((n.col + n.row) % 2 ? gDog : gCat).push(n);
    const gcM = new T.InstancedMesh(petGlassGeo('cat'), gMat, gCat.length), gdM = new T.InstancedMesh(petGlassGeo('dog'), gMat, gDog.length); gcM.name = 't6-glass-cat'; gdM.name = 't6-glass-dog';
    GLASS.push({ m: gcM, list: gCat }, { m: gdM, list: gDog });
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), uS = new T.Vector3(0.42, 0.42, 0.42), off = new T.Vector3();
    const bayOf = (n) => (n.wall === 'I' ? Math.floor((n.col - 1) / 6) + 1 : n.wall === 'S' ? Math.floor((n.col - 1) / 6) + 1 : Math.floor((n.col - 1) / 6) + 1);
    list.forEach((n, i) => {
      n.ry = Math.atan2(n.fx, n.fz); e.set(0, n.ry, 0); q.setFromEuler(e);
      m4.compose(new T.Vector3(n.lx, n.y, n.lz), q, one); nicheMesh.setMatrixAt(i, m4);
      off.set(0.03, -geo.userData.inner[1] + 0.005, nb.D * 0.5).applyQuaternion(q).add(new T.Vector3(n.lx, n.y, n.lz)); n.gpos = off.clone(); n.gq = q.clone();
      n.bay = bayOf(n); n.c = (n.col - 1) % 6 + 1; n.inst = i;
      n.id = `SG-${n.wall}-${String(n.col).padStart(2, '0')}-${n.row}`;
      n.label = `마리나 베이 별빛 봉안당 ${WALL_KO[n.wall]} · ${bayKo(n.wall, n.bay)} · ${n.c}번 ${n.row}단`;
      n.labelEn = `Marina Bay Starlight Columbarium · ${WALL_EN[n.wall]} · ${bayEn(n.wall, n.bay)} · No.${n.c} · Row ${n.row}`;
      NICHES.push(n);
    });
    for (const G of GLASS) { G.list.forEach((n, k) => { m4.compose(n.gpos, n.gq, one); G.m.setMatrixAt(k, m4); }); G.m.instanceMatrix.needsUpdate = true; G.m.computeBoundingSphere(); FG.add(G.m); LODS.push({ o: G.m, x: LAY.FX, z: LAY.FZ, r: 40, k1: 1 }); }
    glassPaint(0);
    nicheMesh.instanceMatrix.needsUpdate = true; nicheMesh.computeBoundingSphere(); nicheMesh.receiveShadow = true; FG.add(nicheMesh);
    LODS.push({ o: nicheMesh, x: LAY.FX, z: LAY.FZ, r: 48, k1: 1 });
    // 유리 실루엣 빛: 푸른빛 · 연보랏빛이 벽을 따라 천천히 물결치고, 고른 칸만 따뜻한 금빛으로
    { let last = -1; TICKS.push((t) => { if (!insideNow || t - last < 0.08) return; last = t; glassPaint(t); }); }
    pickables.push({ mesh: nicheMesh, kind: 'niche' });
    selMarker = new T.Mesh(new T.BoxGeometry(nb.cw + 0.08, nb.ch + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.2, depthWrite: false })); selMarker.visible = false; FG.add(selMarker);
    // 가운데 (2026-12-13 싱가포르식): 연꽃 연못 + 별빛 프랜지파니(플루메리아) 나무 · 앞에 분향 상과 방석 · 문에서 이어지는 티크 마루 길
    {
      const gx0 = -2.6, gx1 = 2.6, gz0 = -2.6, gz1 = 2.6, gw = gx1 - gx0, gd = gz1 - gz0, gcx = (gx0 + gx1) / 2, gcz = (gz0 + gz1) / 2;
      const rocks = [[-1.45, -1.35, 0.5], [1.45, 1.3, 0.38], [1.25, -1.6, 0.3], [-1.45, 1.5, 0.26]];
      const sand = canvasTex(512, 512, (g, w, h) => {
        const px = (x) => ((x - gx0) / gw) * w, pz = (z) => ((z - gz0) / gd) * h, q = sgRng(512);
        { const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#2f7f86'); gr.addColorStop(1, '#14454f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
        g.strokeStyle = 'rgba(190,240,240,.22)'; g.lineWidth = 1.5; for (let k = 0; k < 26; k++) { const x = q() * w, y = q() * h; for (let j = 1; j < 4; j++) { g.beginPath(); g.ellipse(x, y, j * 9, j * 6, 0, 0, Math.PI * 2); g.stroke(); } }
        for (const [rx, rz, rr] of rocks) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(px(rx), pz(rz), ((rr + 0.18 + k * 0.14) / gw) * w, 0, Math.PI * 2); g.stroke(); }
        for (let k = 0; k < 22; k++) { const x = q() * w, y = q() * h, r = 14 + q() * 14, a = q() * 6.28; if (rocks.some(([rx, rz, rr]) => Math.hypot(x - px(rx), y - pz(rz)) < (rr + 0.3) / gw * w)) continue; g.fillStyle = q() < 0.5 ? '#3f8a3a' : '#4f9a44'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a + 0.35, a + 6.0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,60,20,.5)'; g.lineWidth = 1; for (let s = 0; s < 6; s++) { const b = a + 0.6 + s * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * r * 0.9, y + Math.sin(b) * r * 0.9); g.stroke(); }
          if (k % 3 === 0) { g.fillStyle = '#f7c6d9'; for (let p = 0; p < 8; p++) { const b = p * 0.785; g.beginPath(); g.ellipse(x + Math.cos(b) * 7, y + Math.sin(b) * 7, 7, 3.4, b, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f2d36a'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill(); } }
        g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); g.stroke();
      });
      const sm = new T.Mesh(new T.CircleGeometry(gw / 2, 72), new T.MeshStandardMaterial({ map: sand, roughness: 0.12, metalness: 0.1, emissiveMap: sand, emissive: 0xffffff, emissiveIntensity: 0.32 })); sm.rotation.x = -Math.PI / 2; sm.position.set(gcx, 0.2, gcz); sm.receiveShadow = true; sm.name = 't6-karesansui'; FG.add(sm);
      pickables.push({ mesh: sm, kind: 'star' });
      // 둥근 연못 테 (티크 + 황동 고리): 위 둥근 천창과 같은 원
      { const R0 = gw / 2, rimO = new T.Mesh(new T.CylinderGeometry(R0 + 0.2, R0 + 0.22, 0.28, 72, 1, true), M.sgTeakD), rimI = new T.Mesh(new T.CylinderGeometry(R0 + 0.01, R0 + 0.01, 0.28, 72, 1, true), new T.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.6, side: T.BackSide })), rimT = new T.Mesh(new T.RingGeometry(R0, R0 + 0.21, 72), M.sgTeakD);
        rimO.position.set(gcx, 0.14, gcz); rimI.position.set(gcx, 0.14, gcz); rimT.rotation.x = -Math.PI / 2; rimT.position.set(gcx, 0.281, gcz); FG.add(rimO, rimI, rimT);
        const bt = new T.TorusGeometry(R0 + 0.2, 0.03, 6, 72); bt.rotateX(Math.PI / 2); const br = new T.Mesh(bt, M.sgBrassK); br.position.set(gcx, 0.285, gcz); FG.add(br); }
      const rg = new T.DodecahedronGeometry(1, 0);
      for (const [rx, rz, rr] of rocks) { const r = new T.Mesh(rg, M.stoneDark); r.scale.set(rr * 1.1, rr * 0.5, rr * 0.95); r.rotation.y = rx * 2.1; r.position.set(rx, 0.2 + rr * 0.3, rz); r.castShadow = true; FG.add(r); }
      // 별빛 프랜지파니(플루메리아) 나무 (코드로 만든 나무): 굵은 줄기 → 활처럼 휜 가지 → 가지 끝 꽃송이
      {
        const TX = 0.1, TZ = -0.2, Y0 = 0.2, tr = (() => { let q = 77; return () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296); })();
        const bark = new GB(1.2), P = [], TIPS = [];
        const TRK = [], curve = (pts, r0, r1) => { for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], ra = r0 + (r1 - r0) * (k / (pts.length - 1)), rb = r0 + (r1 - r0) * ((k + 1) / (pts.length - 1)), d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); const g = new T.CylinderGeometry(rb, ra, L, 10, 1, true); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate(a[0], a[1], a[2]); TRK.push(g); const s = new T.SphereGeometry(rb, 10, 6); s.translate(b[0], b[1], b[2]); TRK.push(s); } };
        const trunk = [[TX, Y0, TZ], [TX + 0.12, Y0 + 0.9, TZ + 0.05], [TX - 0.05, Y0 + 1.8, TZ - 0.08], [TX + 0.05, Y0 + 2.5, TZ]];
        curve(trunk, 0.26, 0.17);
        const top = trunk[trunk.length - 1];
        for (let k = 0; k < 6; k++) {
          const ang = k * (Math.PI * 2 / 6) + tr() * 0.5, R = 1.7 + tr() * 0.6, up = 1.2 + tr() * 0.6, ca = Math.cos(ang), sa = Math.sin(ang);
          const pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, rr = R * t, yy = top[1] + Math.sin(t * Math.PI * 0.85) * up - t * t * 0.4; pts.push([top[0] + ca * rr, yy, top[2] + sa * rr]); }
          curve(pts, 0.12, 0.035); TIPS.push(pts[6], pts[4]);
          // 가지 위 꽃 무더기 + 늘어진 꽃 줄기
          for (let j = 1; j <= 6; j++) {
            const p = pts[j];
            for (let c = 0; c < 6; c++) P.push([p[0] + (tr() - 0.5) * 0.55, p[1] + (tr() - 0.3) * 0.35, p[2] + (tr() - 0.5) * 0.55, 0.11 + tr() * 0.07]);
            const nStr = tr() < 0.4 ? 1 : 0;
            for (let q = 0; q < nStr; q++) {
              let x = p[0] + (tr() - 0.5) * 0.5, z = p[2] + (tr() - 0.5) * 0.5, y = p[1] - 0.05; const len = Math.min(y - (Y0 + 0.75), 0.3 + tr() * 0.5);
              const dx = (x - TX) * 0.03, dz = (z - TZ) * 0.03;
              for (let d = 0; d < len; d += 0.13 + tr() * 0.05) { P.push([x + Math.sin(d * 2.3 + q) * 0.03, y - d, z + Math.cos(d * 2.1 + q) * 0.03, (0.085 + tr() * 0.05) * (1 - (d / len) * 0.45)]); x += dx; z += dz; }
            }
          }
        }
        // 꼭대기 꽃 지붕
        for (let c = 0; c < 70; c++) { const a2 = tr() * 6.283, r2 = tr() * 1.3; P.push([top[0] + Math.cos(a2) * r2, top[1] + 0.6 + tr() * 0.9 - r2 * 0.25, top[2] + Math.sin(a2) * r2, 0.13 + tr() * 0.08]); }
        const bm = new T.Mesh(mergeSimple(TRK), new T.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.8, emissive: 0x120a06, emissiveIntensity: 0.4 })); bm.castShadow = true; bm.name = 't6-sakura-bark'; FG.add(bm);
        { const gi = GBS.indexOf(bark); if (gi >= 0) GBS.splice(gi, 1); }
        const bg = (() => { // 프랜지파니 꽃: 바람개비처럼 겹친 꽃잎 5장 · 가운데 노랑
          const gs = []; for (let k = 0; k < 5; k++) { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.35, 0.12, 0.62, 0.42, 0.42, 0.78); s.bezierCurveTo(0.25, 1.0, -0.12, 0.86, -0.06, 0.5); s.bezierCurveTo(-0.04, 0.3, -0.06, 0.12, 0, 0); const g = new T.ShapeGeometry(s, 6); g.rotateX(-Math.PI / 2 + 0.42); g.rotateY(k * Math.PI * 2 / 5); gs.push(g); }
          const m = mergeSimple(gs), p = m.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const d = Math.min(1, Math.hypot(p.getX(i), p.getZ(i)) / 0.55); col[i * 3] = 1; col[i * 3 + 1] = 0.82 + 0.18 * d; col[i * 3 + 2] = 0.35 + 0.65 * d; } m.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return m; })();
        const blos = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide, roughness: 0.6, emissive: 0xffe2b0, emissiveIntensity: 0.22 }), P.length);
        const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v4 = new T.Vector3(), s4 = new T.Vector3(), c4 = new T.Color();
        const PINK = [0xffffff, 0xfff6dc, 0xffe27a, 0xfffaf0, 0xf9c8d4, 0xfff0b8];
        P.forEach(([x, y, z, r], i) => { e4.set((tr() - 0.5) * 1.3, tr() * 6.28, (tr() - 0.5) * 1.3); q4.setFromEuler(e4); v4.set(x, y, z); s4.setScalar(r * 1.35); m4.compose(v4, q4, s4); blos.setMatrixAt(i, m4); blos.setColorAt(i, c4.setHex(PINK[i % PINK.length])); });
        blos.instanceMatrix.needsUpdate = true; blos.instanceColor.needsUpdate = true; blos.computeBoundingSphere(); blos.castShadow = true; blos.name = 't6-memorial-sakura'; FG.add(blos);
        pickables.push({ mesh: blos, kind: 'star' });
        // 가지 끝 긴 잎 (프랜지파니 잎: 길쭉하고 끝이 뾰족 · 위로 모여 퍼짐)
        { const ls = new T.Shape(); ls.moveTo(0, 0); ls.bezierCurveTo(0.12, 0.2, 0.13, 0.7, 0, 1); ls.bezierCurveTo(-0.13, 0.7, -0.12, 0.2, 0, 0); const lg = new T.ShapeGeometry(ls, 6); lg.rotateX(-Math.PI / 2);
          const lt = canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#2f6a2e'); gr.addColorStop(1, '#4f8f3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#9cc47a'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke(); g.lineWidth = 1; for (let y = 12; y < h; y += 12) { g.beginPath(); g.moveTo(w / 2, y + 8); g.lineTo(4, y); g.moveTo(w / 2, y + 8); g.lineTo(w - 4, y); g.stroke(); } });
          const lu = lg.attributes.uv, lpp = lg.attributes.position; for (let i = 0; i < lu.count; i++) lu.setXY(i, lpp.getX(i) / 0.3 + 0.5, -lpp.getZ(i));
          const NL = TIPS.length * 7, lv = new T.InstancedMesh(lg, new T.MeshStandardMaterial({ map: lt, side: T.DoubleSide, roughness: 0.55, emissive: 0x0c1a08, emissiveIntensity: 0.5 }), NL);
          let li = 0; for (const tp of TIPS) for (let k = 0; k < 7; k++) { e4.set(0.35 + tr() * 0.5, k * 0.9 + tr() * 0.4, 0, 'YXZ'); q4.setFromEuler(e4); v4.set(tp[0], tp[1] + 0.05, tp[2]); s4.setScalar(0.45 + tr() * 0.25); m4.compose(v4, q4, s4); lv.setMatrixAt(li++, m4); }
          lv.instanceMatrix.needsUpdate = true; lv.computeBoundingSphere(); lv.castShadow = true; lv.name = 't6-memorial-leaves'; FG.add(lv); }
        // 모래 위 떨어진 꽃잎
        const pg = new T.CircleGeometry(1, 5); pg.rotateX(-Math.PI / 2);
        const pet = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: 0xfff6dc, roughness: 0.9, emissive: 0xffd98a, emissiveIntensity: 0.2 }), 160);
        for (let i = 0; i < 160; i++) { const a3 = tr() * 6.283, r3 = 0.4 + Math.sqrt(tr()) * 2.0; e4.set(0, tr() * 6.28, 0); q4.setFromEuler(e4); { let fx3 = TX + Math.cos(a3) * r3, fz3 = TZ + Math.sin(a3) * r3; const k3 = Math.min(1, 2.4 / (Math.hypot(fx3, fz3) || 1)); v4.set(fx3 * k3, 0.215, fz3 * k3); } s4.setScalar(0.035 + tr() * 0.025); m4.compose(v4, q4, s4); pet.setMatrixAt(i, m4); }
        pet.instanceMatrix.needsUpdate = true; pet.computeBoundingSphere(); FG.add(pet);
      }
      // 나무 밑 은은한 빛 · 떨어진 꽃잎 빛
      for (const [x, y, z] of [[0, 2.4, -0.3], [-1.2, 1.4, 0.4], [1.1, 1.6, -1.0], [0.6, 3.4, 0]]) fGlow.push(x, y, z);
      fortCircles.push([gcx, gcz, gw / 2 + 0.3]);
      // 분향 상 (검은 옻칠 낮은 상) + 작은 청동 향로 + 방석 2개
      iDark.box([0, 0, gz1 + 0.6], t0, 1.5, 0.55, 0.42, 0);
      burnerSet(0, gz1 + 0.6, 0.42); orinSet(0.5, gz1 + 0.6, 0.42); offerSet(-0.5, gz1 + 0.6, 0.42, Math.PI);
      fortRects.push([-0.8, 0.8, gz1 + 0.3, gz1 + 0.9]);
      const cush = new T.MeshStandardMaterial({ color: 0x1f7a78, roughness: 0.92 });
      for (const sx of [-0.55, 0.55]) { const c = new T.Mesh(new T.BoxGeometry(0.62, 0.1, 0.66), cush); c.position.set(sx, 0.06, gz1 + 1.3); FG.add(c); }
      // 문 → 정원 나무 마루 길
      const plank = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#b88f60'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#c29a6a' : '#ae855a'; g.fillRect((k * w) / 4 + 1, 0, w / 4 - 2, h); } g.strokeStyle = 'rgba(90,60,32,.3)'; g.lineWidth = 1; for (let y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); } g.fillStyle = 'rgba(60,40,20,.6)'; for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 2); }, 1, 3);
      const L0 = gz1 + 2.0, Lp = I - L0;
      const pm = new T.Mesh(new T.PlaneGeometry(2.2, Lp), new T.MeshStandardMaterial({ map: plank, roughness: 0.55 })); pm.rotation.x = -Math.PI / 2; pm.position.set(0, 0.045, L0 + Lp / 2); pm.receiveShadow = true; FG.add(pm);
      for (const sx of [-1.14, 1.14]) iDark.box([sx, 0, L0 + Lp / 2], [0, 1], Lp, 0.08, 0.06, 0);
    }
    // 매다는 흰 종이 등(초친) 8개 + 가는 검은 줄
    for (const x of [-8, 0, 8]) for (const z of [-8, 0, 8]) { if (!x && !z) continue; iLanterns.push({ x, y: 6.1, z, s: 1.25, sy: 1.45 }); fGlow.push(x, 6.05, z); iDark.box([x, 0, z], t0, 0.03, 0.03, F.ceil - 6.75, 6.75); }
    // 테마7: 종이학 줄 · 쓰쿠바이 없음
    // 바닥 가장자리 작은 행등(안돈)
    // (2026-12-14) 바닥 행등 없음: 꽃잎 벽 양끝 연꽃 등이 대신 밝힘
    fortInfo = { g };
  }
  const fFlags = [];
  // ---------- 등불 · 빛 번짐 · 깃발 ----------
  function lanternGeo() {
    const body = new T.SphereGeometry(0.3, 10, 7); body.scale(1, 0.82, 1);
    const top = new T.CylinderGeometry(0.13, 0.15, 0.08, 6); top.translate(0, 0.27, 0);
    const bot = new T.CylinderGeometry(0.15, 0.12, 0.07, 6); bot.translate(0, -0.27, 0);
    const tas = new T.CylinderGeometry(0.02, 0.05, 0.28, 4); tas.translate(0, -0.44, 0);
    return { body, caps: [top, bot, tas] };
  }
  function mergeUV(geos) { // 위치 · 법선 · uv 합치기 (인덱스 없는 도형)
    let n = 0; for (const g of geos) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
    for (const g of geos) { P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(Nn, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2)); out.computeBoundingSphere(); return out;
  }
  function mergeSimple(geos) {
    let n = 0; for (const g of geos) n += (g.index ? g.index.count : g.attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); return out;
  }
  const gCol = new T.Color(), gA = new T.Color(0.36, 0.62, 1.0), gB = new T.Color(0.62, 0.48, 1.0), gW = new T.Color(1.0, 0.8, 0.45);
  function glassPaint(t) {
    for (const G of GLASS) {
      G.list.forEach((n, k) => {
        if (n === glowSel) { const p = 0.85 + 0.15 * Math.sin(t * 3); gCol.copy(gW).multiplyScalar(p); }
        else { const w = 0.5 + 0.5 * Math.sin(t * 0.07 + n.lx * 0.05 + n.lz * 0.03), b = 0.62 + 0.3 * Math.sin(t * 0.45 - n.lx * 0.14 - n.lz * 0.11 - n.y * 0.7); gCol.copy(gA).lerp(gB, w).multiplyScalar(b); }
        G.m.setColorAt(k, gCol);
      });
      G.m.instanceColor.needsUpdate = true;
    }
  }
  let orinAC = null;
  function playOrin() {
    if (window.__petstarwayMuted) return;
    try {
      orinAC ||= new (window.AudioContext || window.webkitAudioContext)(); if (orinAC.state === 'suspended') orinAC.resume();
      const t0 = orinAC.currentTime + 0.01, master = orinAC.createGain(); master.gain.value = 0.2; master.connect(orinAC.destination);
      for (const [r, a, d] of [[1, 1, 6.5], [1.0035, 0.55, 6.2], [2.71, 0.42, 3.4], [5.17, 0.2, 1.7], [8.6, 0.09, 0.9]]) {
        const o = orinAC.createOscillator(), g = orinAC.createGain(); o.type = 'sine'; o.frequency.value = 880 * r;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(a, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + 0.05);
      }
    } catch (e) { /* 소리 못 냄 */ }
  }
  TICKS.push((t) => {
    for (const b of BURNERS) {
      if (b.req) { b.req = false; b.start = t; b.sticks.visible = true; b.smoke.visible = true; }
      if (b.start < 0) continue;
      const age = t - b.start; if (age > 75) { b.start = -1; b.sticks.visible = false; b.smoke.visible = false; continue; }
      b.smoke.material.opacity = 0.3 * Math.min(1, age / 2) * Math.min(1, (75 - age) / 8);
      const pa = b.smoke.geometry.attributes.position;
      for (let i = 0; i < b.NP; i++) { const life = (t * 0.22 + b.ph[i]) % 1, h = life * 1.5; pa.setXYZ(i, Math.sin(life * 7 + i) * 0.05 * (0.3 + life * 2.5) + Math.sin(t * 0.6) * life * 0.12, h, Math.cos(life * 5 + i * 1.7) * 0.04 * (0.3 + life * 2)); }
      pa.needsUpdate = true; b.smoke.material.size = 0.16 + 0.06 * Math.sin(t);
    }
    for (const o of ORINS) {
      if (o.req) { o.req = false; o.start = t; }
      if (o.start < 0) continue;
      const age = t - o.start; if (age > 2.2) { o.start = -1; o.ring.material.opacity = 0; continue; }
      const k = age / 2.2; o.ring.scale.setScalar(1 + k * 5); o.ring.material.opacity = 0.55 * (1 - k); o.bowl.rotation.z = Math.sin(age * 40) * 0.02 * (1 - k);
    }
  });
  function lanternMeshes(list, parent, bodyMat = M.lantern, capMat = M.gold) {
    if (!list.length) return;
    const L = lanternGeo(), capG = mergeSimple(L.caps);
    const a = new T.InstancedMesh(L.body, bodyMat, list.length), b = new T.InstancedMesh(capG, capMat, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.set(p.s || 1, (p.s || 1) * (p.sy || 1), p.s || 1); m4.compose(v, q, s); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
    for (const m of [a, b]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); parent.add(m); }
  }
  let glowTexC = null;
  const glowTex = () => glowTexC || (glowTexC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,160,1)'); gr.addColorStop(0.25, 'rgba(255,170,90,.55)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
  function glowPoints(arr, size, parent, name) {
    if (!arr.length) return null;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
    const p = new T.Points(g, new T.PointsMaterial({ map: glowTex(), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffc890, fog: true, opacity: 0.6 }));
    p.name = name; p.renderOrder = 5; parent.add(p); return p;
  }
  const flagMeshes = [];
  function flagMesh(f, parent, local) {
    const banner = !!f.banner, w = banner ? 0.62 : 1.5, h = banner ? 2.0 : 1.0;
    const geo = new T.PlaneGeometry(w, h, banner ? 2 : 8, banner ? 6 : 3);
    if (banner) geo.translate(0, -h / 2, 0); else geo.translate(w / 2, -h / 2, 0);
    const tx = canvasTex(128, banner ? 384 : 96, (g, W, H) => {
      // 일본 노보리 깃발: 쪽빛 · 흰 천에 물결 줄무늬 (중국 테마의 빨강 · 노랑 원무늬 깃발과 겹치지 않게, 문장 없음)
      const nb = f.yellow ? ['#f1ede4', '#2a3d63'] : ['#2a3d63', '#f1ede4'];
      g.fillStyle = banner ? nb[0] : '#c4281c'; g.fillRect(0, 0, W, H);
      g.fillStyle = banner ? nb[1] : '#e8b44a'; g.fillRect(0, 0, W, H * 0.06); g.fillRect(0, H * 0.94, W, H * 0.06);
      if (banner) { g.fillRect(0, 0, W * 0.12, H); g.strokeStyle = nb[1]; g.lineWidth = 7; for (let k = 0; k < 4; k++) { const y0 = H * (0.2 + k * 0.17); g.beginPath(); for (let x = W * 0.12; x <= W; x += 4) { const y = y0 + Math.sin(x * 0.11 + k) * 6; if (x <= W * 0.12) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }
      else { g.fillStyle = '#f2c45a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(W - 2, H * (0.1 + k * 0.2)); g.lineTo(W - 18, H * (0.2 + k * 0.2)); g.lineTo(W - 2, H * (0.3 + k * 0.2)); g.fill(); } }
    });
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.85 }));
    m.position.set(f.x + (banner ? 0.0 : 0), f.y, f.z); m.rotation.y = f.ry || 0;
    m.userData.base = geo.attributes.position.array.slice(); m.userData.banner = banner; m.userData.ph = (f.x * 0.37 + f.z * 0.11) % 6;
    parent.add(m); flagMeshes.push(m); void local;
  }
  function waveFlags(t) {
    for (const m of flagMeshes) {
      const p = m.geometry.attributes.position, b = m.userData.base, ph = m.userData.ph;
      for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const k = m.userData.banner ? -y * 0.12 : x * 0.35; p.array[i * 3 + 2] = Math.sin(t * 3 + ph + (m.userData.banner ? y * 1.6 : x * 2.4)) * k; }
      p.needsUpdate = true;
    }
  }

  // ---------- 나무 · 바위 ----------
  function pineGeo() {
    // 중국 산 소나무 느낌: 가는 줄기 + 납작한 잎 덩어리 층 (정점 색)
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.12, 0.22, 3.4, 6); tr.translate(0, 1.7, 0); add(tr, [0.32, 0.22, 0.16]);
    for (let k = 0; k < 4; k++) { const r = 1.5 - k * 0.3, c = new T.ConeGeometry(r, 1.6, 8); c.translate(0, 2.4 + k * 0.95, 0); add(c, [0.12 + k * 0.02, 0.26 + k * 0.03, 0.14]); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function broadGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.14, 0.24, 2.4, 6); tr.translate(0, 1.2, 0); add(tr, [0.3, 0.22, 0.15]);
    for (const [x, y, z, r, c] of [[0, 3.0, 0, 1.55, [0.22, 0.38, 0.15]], [0.8, 2.6, 0.3, 1.05, [0.26, 0.42, 0.17]], [-0.7, 2.7, -0.3, 1.1, [0.2, 0.34, 0.14]], [0.1, 3.8, 0.2, 0.95, [0.28, 0.45, 0.18]]]) { const s = new T.IcosahedronGeometry(r, 0); s.scale(1, 0.8, 1); s.translate(x, y, z); add(s, c); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  const treeWind = { value: 0 };
  function treeMat() {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    m.onBeforeCompile = (s) => { s.uniforms.tW = treeWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.07;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(0.,position.y-1.5)*.025;transformed.x+=sin(tW*1.3+ph)*sw;transformed.z+=cos(tW*1.1+ph)*sw*.6;'); };
    return m;
  }
  // ---------- 이름표 ----------
  function nameSprite(text) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    sp.scale.set(1.45, 0.36, 1); sp.position.set(0, 2.02, 0); sp.renderOrder = 15;
    sp.userData.setText = (t) => {
      if (typeof t === 'function') { sp.userData.textFn = t; t = t(); } else sp.userData.textFn = null;
      sp.userData.text = t;
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(48, 18, 14, 0.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 10, 228, 44, 22) : ctx.rect(14, 10, 228, 44); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 214, 150, 0.7)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff3e0'; ctx.font = '600 21px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33, 220);
      tx.needsUpdate = true;
    };
    sp.userData.setText(text);
    LANG_REDRAW.push(() => sp.userData.setText(sp.userData.textFn || sp.userData.text));
    return sp;
  }
  // ---------- 나무 (소나무 · 활엽수 · 측백 · 버드나무 · 작은 나무) ----------
  function cypressGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.1, 0.18, 1.4, 6); tr.translate(0, 0.7, 0); add(tr, [0.3, 0.2, 0.14]);
    for (let k = 0; k < 3; k++) { const c = new T.ConeGeometry(0.95 - k * 0.22, 2.6, 7); c.translate(0, 2.0 + k * 1.35, 0); add(c, [0.1 + k * 0.015, 0.22 + k * 0.02, 0.13]); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function willowGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.16, 0.28, 2.8, 6); tr.translate(0, 1.4, 0); add(tr, [0.3, 0.22, 0.15]);
    const cr = new T.IcosahedronGeometry(1.7, 0); cr.scale(1.15, 0.6, 1.15); cr.translate(0, 3.3, 0); add(cr, [0.42, 0.55, 0.2]);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, r = 1.25 + (k % 2) * 0.35, c = new T.ConeGeometry(0.42, 2.6, 5); c.rotateX(Math.PI); c.translate(Math.cos(a) * r, 2.1, Math.sin(a) * r); add(c, [0.46 + (k % 3) * 0.03, 0.6, 0.22]); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function lowTreeGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.14, 0.22, 2.4, 5, 1, true); tr.translate(0, 1.2, 0); add(tr, [0.3, 0.22, 0.15]);
    const s = new T.IcosahedronGeometry(1.7, 0); s.scale(1, 0.85, 1); s.translate(0, 3.2, 0); add(s, [0.22, 0.38, 0.15]);
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  // 멀면 숨기는 것 (병마용 · 봉안당 실내). 안내데스크 지도 보기 중에는 항상 보임
  const LODS = []; let lodN = 0;
  const LODF = [];
  // (2026-12-15 점검 수정 · 스폰 시점 무거움) 작은 물체는 화면에서 몇 픽셀도 안 될 만큼 멀면 그리지 않음.
  // 레이어 0 → 1 로 옮겨 본 화면 · 바다 반사 · 그림자에서 빠짐 (visible 은 다른 코드가 쓰므로 건드리지 않음). 기준: 거리 > max(28m, 반지름 × 180) ≈ 지름 6px 아래.
  // 누르는 물체(pickables · 실내 버튼) · 내 캐릭터는 제외, 안내데스크 지도 보기 중에는 모두 보임.
  const CULL = { list: [], small: [], n: 0 }, cullSph = new T.Sphere();
  function cullScan() {
    const skip = new Set(); for (const p of pickables) p.mesh?.traverse?.((o) => skip.add(o)); for (const m of roomHits) skip.add(m); visitor?.g?.traverse((o) => skip.add(o));
    const list = [], small = [];
    scene.updateMatrixWorld();
    scene.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isSprite) || o.isInstancedMesh || o.frustumCulled === false || !o.geometry || skip.has(o)) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); cullSph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
      if (!(cullSph.radius <= 6)) return; list.push(o); if (cullSph.radius < 0.9 && o.isMesh) small.push(o); });
    CULL.list = list; CULL.small = small;
  }
  function cullTick() {
    if (!mapReady || !camera || disposed) return;
    if ((CULL.n++ % 240) === 0) cullScan();
    const all = !!ov, cp = camera.position;
    for (const o of CULL.list) { let m = 1; if (!all) { cullSph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (cullSph.center.distanceTo(cp) > Math.max(28, cullSph.radius * 180)) m = 2; } if (o.layers.mask !== m) o.layers.mask = m; }
  }
  function lodTick() { if (++lodN % 8) return; for (const f of LODF) f(); cullTick(); for (const q of LODS) { const v = !!ov || (Math.hypot(player.x - q.x, player.z - q.z) < q.r && !(q.k1 && keepFl)); if (q.o.visible !== v) q.o.visible = v; } }
  let treeIMs = [];
  function trees() {
    const B = C.bounds;
    // 길 · 포장된 곳 (나무 안 심음)
    const PAVE = []; // 테마7: 포장 · 섬 밖은 sgPaved / onIsland 로 거름
    for (const sp of SINGAPORE_SPOTS) if (sp.x != null) { const [px, pz] = sp.pv || [sp.x, sp.z]; PAVE.push([px - 7, px + 7, pz - 7, pz + 7]); } // (2026-12-15) 옮긴 순간이동 자리는 예전 좌표(pv)로: 나무 배치 그대로 (새 자리 둘레 7m 안에는 원래 나무 없음 확인)
    const paved = (x, z, p) => PAVE.some((q) => x > q[0] - p && x < q[1] + p && z > q[2] - p && z < q[3] + p);
    const freeAt = (x, z, p) => {
      if (!onIsland(x, z, p + 7) || sgPaved(x, z, p)) return false;
      if (paved(x, z, p)) return false;
      if (NOTREE.some((q) => x > q[0] - p && x < q[1] + p && z > q[2] - p && z < q[3] + p)) return false;
      for (const o of OBS) if (!o.nt && o[5] < 2 && x > o[0] - p && x < o[1] + p && z > o[2] - p && z < o[3] + p) return false;
      for (const c of CIRC) if (c[4] < 2 && Math.hypot(x - c[0], z - c[1]) < c[2] + p) return false;
      for (const f of FLOORS) if (!f.nt && floorY(f, x, z, p + (f.tp || 0)) != null) return false; // (2026-12-15) 고친 바닥은 예전 크기로 검사 (나무 배치 그대로)
      for (const [dx, dz] of [[0, 0], [p, 0], [-p, 0], [0, p], [0, -p]]) if (inWater(x + dx, z + dz)) return false;
      if (HOLES.some((h) => x > h.x0 - p && x < h.x1 + p && z > h.z0 - p && z < h.z1 + p)) return false;
      return true;
    };
    const L = treeLists; L.outer = [];
    // 성벽 안쪽 둘레 (측백 · 소나무 줄)
    for (let k = 0; k < 900; k++) {
      const side = Math.floor(rnd() * 3), d = 2.5 + rnd() * 5;
      const [x, z] = side === 0 ? [B.x0 + d, B.z0 + 20 + rnd() * (B.z1 - B.z0 - 20)] : side === 1 ? [B.x1 - d, B.z0 + 20 + rnd() * (B.z1 - B.z0 - 20)] : [B.x0 + rnd() * (B.x1 - B.x0), B.z1 - d];
      if (!freeAt(x, z, 2.2)) continue;
      (rnd() < 0.55 ? L.cypress : L.pine).push([x, 0, z, 0.9 + rnd() * 0.5]);
    }
    // 남서 정원 · 병마용 둘레 · 자금성 뒤뜰 · 이화원 언덕 · 계림 물가 · 빈 잔디
    for (let k = 0; k < 820; k++) {
      const x = B.x0 + 2 + rnd() * (B.x1 - B.x0 - 4), z = B.z0 + 2 + rnd() * (B.z1 - B.z0 - 4);
      if (x > -FC.x - 2 && x < FC.x + 2 && z > -84 && z < -40 && Math.abs(x) < 18) continue;
      if (x > -FC.x - 2 && x < FC.x + 2 && z > FC.z0 && z < -86) { if (rnd() < 0.5 && freeAt(x, z, 2.4)) L.pine.push([x, 0, z, 0.85 + rnd() * 0.3]); continue; }
      if (!freeAt(x, z, 2.6)) continue;
      const n = Math.sin(x * 0.07) + Math.sin(z * 0.06 + 1.3);
      (x > 40 && z > -5 ? (rnd() < 0.6 ? L.small : L.broad) : n > 0.3 ? L.pine : L.broad).push([x, 0, z, 0.75 + rnd() * 0.45]);
    }
    // 성벽 바깥 녹지 띠
    for (let k = 0; k < 700; k++) {
      const side = Math.floor(rnd() * 3), d = 9 + rnd() * 22;
      const [x, z] = side === 0 ? [-PER_X - WO - d, RIV.z1 + 8 + rnd() * (PER_Z1 + 40 - RIV.z1)] : side === 1 ? [PER_X + WO + d, RIV.z1 + 8 + rnd() * (PER_Z1 + 40 - RIV.z1)] : [-PER_X - 40 + rnd() * (PER_X * 2 + 80), PER_Z1 + WO + d];
      L.outer.push([x, -0.1, z, 1.0 + rnd() * 0.8]);
    }
    { const gw = LAY.gwPath; for (let k = 0, made = 0; k < 9000 && made < 1500; k++) {
      const x = -425 + rnd() * 850, z = -135 + rnd() * 565, h = hillH(x, z);
      if (h < 3 || fbm2(x / 55 + 9, z / 55 - 2) < 0.43) continue;
      if (gw) { const q = gw.nearest(x, z); if (q && Math.abs(q.u) < 9) continue; }
      L.outer.push([x, h - 0.5, z, 1.1 + rnd() * 0.9]); made++;
    } }
    L.outer.length = 0; // 테마7: 섬 밖은 바다라 바깥 숲 없음
    sakuraPlace(freeAt);
    for (const b of bigPines) L.pine.push([b[0], b[1], b[2], b[3] * 0.85]);
    // 테마7 나무: 소나무 · 측백 자리 = 야자수, 활엽수 · 버드나무 · 작은 나무 = 열대 활엽수(모델), 바깥 녹지 = 활엽수
    for (const [x, y, z, sc] of L.pine) PALMS.push([x, y, z, sc * 1.05]);
    for (const [x, y, z, sc] of L.cypress) PALMS.push([x, y, z, sc * 0.95]);
    for (const t of SAKURA) PALMS.push([t[0], t[1], t[2], t[3] * 1.1]);
    L.pine.length = 0; L.cypress.length = 0; SAKURA.length = 0;
    for (const t of L.willow) L.broad.push(t); L.willow.length = 0;
    const mat = treeMat(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    let total = 0;
    for (const [list, geo, hue] of [[L.pine, pineGeo(), 0.27], [L.broad, broadGeo(), 0.25], [L.cypress, cypressGeo(), 0.3], [L.willow, willowGeo(), 0.2], [L.small, broadGeo(), 0.26], [L.outer, lowTreeGeo(), 0.25]]) {
      if (!list.length) continue;
      const im = new T.InstancedMesh(geo, mat, list.length);
      list.forEach(([x, y, z, sc], i) => { const k = list === L.small ? 0.55 : 1; e.set(0, rnd() * 6.28, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sc * k, sc * k * (0.85 + rnd() * 0.4), sc * k); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setHSL(hue + rnd() * 0.05, 0.35 + rnd() * 0.2, 0.75 + rnd() * 0.35); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = list !== L.outer; im.receiveShadow = list !== L.outer; im.name = list === L.outer ? 't5-trees-far' : 't5-trees'; scene.add(im); treeIMs.push(im); total += list.length;
    }
    // 바위 (정원 장식)
    { const rg = new T.DodecahedronGeometry(1, 0); const pos = rg.attributes.position; for (let i = 0; i < pos.count; i++) { pos.setY(i, pos.getY(i) * 0.7); pos.setX(i, pos.getX(i) * (1 + Math.sin(i) * 0.15)); } rg.computeVertexNormals();
      const rm = new T.MeshStandardMaterial({ map: loadTex(texUrl5('gw-rock-color.jpg'), 1), color: 0xb8b0a2, roughness: 0.95, flatShading: true });
      const im = new T.InstancedMesh(rg, rm, rockLumps.length); im.name = 't5-rocks-old'; rockLumps.forEach(([x, z, sc], i) => { e.set(rnd() * 0.4, rnd() * 6, rnd() * 0.3); q.setFromEuler(e); v.set(x, sc * 0.35, z); s.set(sc * 1.2, sc * 1.3, sc); m4.compose(v, q, s); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; scene.add(im); }
    // 계림 돌기둥 (정점 색 한 덩어리)
    if (rockParts.p.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rockParts.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rockParts.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, M.rock); m.castShadow = true; m.receiveShadow = true; m.name = 't5-karst'; scene.add(m); }
    // ---- 새 나무 · 바위: 모델 파일이 오면 단순 나무/바위를 바꿔 끼움 ----
    {
      const VH = { pine: 6.0, sch: 5.0, cyp: 6.2, willow: 4.6 };
      const CARD = { pine: [0, 0.25, 1.1643, 1.1643], willow: [0.25, 0.5, 1.03, 1.03], sch: [0.5, 0.75, 1.1001, 1.1001], cyp: [0.75, 0.875, 0.515, 1.03] };
      const VE = { pine: [], sch: [], cyp: [], willow: [] };
      const addE = (list, t, k, far) => { for (const [x, y, z, sc] of list) { const sx = sc * k * VH[t]; VE[t].push([x, y, z, sx, sx * (0.9 + rnd() * 0.25), rnd() * 6.283, rnd(), far]); } };
      addE(L.pine, 'pine', 1, false); addE(L.broad, 'sch', 1, false); addE(L.cypress, 'cyp', 1, false); addE(L.willow, 'willow', 1, false); addE(L.small, 'sch', 0.55, false);
      for (const o of L.outer) addE([o], 'sch', 1, true);
      // 바람 시계: 늘 유효한 숫자 (프레임 시간 값이 비는 경우가 있어 따로 둠)
      const vegWind = { get value() { return (performance.now() * 0.001) % 3600; } };
      const windify = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.tW = vegWind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.07;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(0.,position.y-.25)*.025;transformed.x+=sin(tW*1.3+ph)*sw;transformed.z+=cos(tW*1.1+ph)*sw*.6;'); }; m.customProgramCacheKey = () => 'veg-wind'; return m; };
      const cardGeo = (t) => { const [u0, u1, cw, ch] = CARD[t], P = [], U = [], N = [], I = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = Math.cos(a) * cw / 2, az = Math.sin(a) * cw / 2, b = P.length / 3; P.push(-ax, 0, -az, ax, 0, az, ax, ch, az, -ax, ch, -az); U.push(u0, 0, u1, 0, u1, 1, u0, 1); for (let j = 0; j < 4; j++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
      const vegUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/${f}?v=1`;
      const cardTex = new T.TextureLoader(LM).load(vegUrl('veg-cards-v2.webp')); cardTex.colorSpace = T.SRGBColorSpace; cardTex.anisotropy = 4;
      new GLTFLoader(LM).load(vegUrl('veg-v2.glb'), (g) => {
        const PM = {}; g.scene.traverse((o) => { if (o.isMesh) PM[o.name] = o; });
        if (!PM.pine || !PM.cyp || !PM.sch || !PM.willow) { console.warn('[theme7] veg parts missing'); return; }
        // 나무
        for (const im of treeIMs) scene.remove(im);
        treeIMs = [];
        const cardMat = windify(new T.MeshStandardMaterial({ map: cardTex, alphaTest: 0.45, side: T.DoubleSide, roughness: 1, metalness: 0 }));
        const sets = [];
        for (const t of Object.keys(VE)) {
          const arr = VE[t]; if (!arr.length) continue;
          const nNear = arr.filter((a) => !a[7]).length;
          const mats = new Float32Array(arr.length * 16), cols = new Float32Array(arr.length * 3), cols2 = new Float32Array(arr.length * 3);
          arr.forEach(([x, y, z, sx, sy, ry, h], i) => { e.set(0, ry, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sx, sy, sx); m4.compose(v, q, s); m4.toArray(mats, i * 16); const tt = 0.9 + h * 0.18; c.setRGB(tt * (0.94 + h * 0.08), tt, tt * (0.9 + (1 - h) * 0.1)); c.toArray(cols, i * 3); c.multiplyScalar(0.72); c.toArray(cols2, i * 3); });
          const hm = PM[t].material; hm.roughness = 0.92; hm.metalness = 0; windify(hm);
          const hi = new T.InstancedMesh(PM[t].geometry, hm, Math.max(1, nNear)); hi.instanceColor = new T.InstancedBufferAttribute(new Float32Array(Math.max(1, nNear) * 3), 3); hi.castShadow = true; hi.receiveShadow = true; hi.name = 't5-trees'; hi.frustumCulled = false; scene.add(hi);
          const cd = new T.InstancedMesh(cardGeo(t), cardMat, arr.length); cd.instanceColor = new T.InstancedBufferAttribute(new Float32Array(arr.length * 3), 3); cd.castShadow = false; cd.receiveShadow = false; cd.name = 't5-trees-card'; cd.frustumCulled = false; scene.add(cd);
          treeIMs.push(hi, cd); sets.push({ arr, mats, cols, cols2, hi, cd });
        }
        const NEAR = 20 * 20;
        const relod = () => {
          for (const S6 of sets) {
            let nh = 0, nc = 0; const ha = S6.hi.instanceMatrix.array, ca = S6.cd.instanceMatrix.array, hc = S6.hi.instanceColor.array, cc = S6.cd.instanceColor.array;
            for (let i = 0; i < S6.arr.length; i++) { const it = S6.arr[i], dx = it[0] - player.x, dz = it[2] - player.z; if (!it[7] && dx * dx + dz * dz < NEAR) { ha.set(S6.mats.subarray(i * 16, i * 16 + 16), nh * 16); hc.set(S6.cols.subarray(i * 3, i * 3 + 3), nh * 3); nh++; } else { ca.set(S6.mats.subarray(i * 16, i * 16 + 16), nc * 16); cc.set(S6.cols2.subarray(i * 3, i * 3 + 3), nc * 3); nc++; } }
            S6.hi.count = nh; S6.cd.count = nc;
            for (const im of [S6.hi, S6.cd]) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
          }
          renderer.shadowMap.needsUpdate = true;
        };
        let lastK = '';
        LODF.push(() => { const k = Math.round(player.x / 2) + ',' + Math.round(player.z / 2); if (k === lastK) return; lastK = k; relod(); });
        relod();
        // 계림 · 장가계 봉우리
        if (PM.zhj && PM.gl && karstPeaks.length) {
          const oldK = scene.getObjectByName('t5-karst'); if (oldK) scene.remove(oldK);
          for (const [t, list] of [['zhj', karstPeaks.filter((p) => !p[4])], ['gl', karstPeaks.filter((p) => p[4])]]) {
            if (!list.length) continue;
            const src = PM[t]; src.geometry.computeBoundingBox(); const bb = src.geometry.boundingBox, wm = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z);
            src.material.roughness = 0.95; src.material.metalness = 0;
            const im = new T.InstancedMesh(src.geometry, src.material, list.length);
            list.forEach(([x, z, R, H, gl, base], i) => { const sxz = (2 * R * (gl ? 1.05 : 1.2)) / wm; e.set(0, rnd() * 6.283, 0); q.setFromEuler(e); v.set(x, base, z); s.set(sxz, gl ? H * 0.82 : H + R * 0.3, sxz); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
            im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-karst-' + t; scene.add(im);
          }
        }
        // 정원 바위: 일본 정원석 (낮은 바위만, 중국 테마의 태호석은 쓰지 않음)
        if (PM.taihu && PM.bld && rockLumps.length) {
          const oldR = scene.getObjectByName('t5-rocks-old'); if (oldR) scene.remove(oldR);
          const rk = { taihu: [], bld: [] }; rockLumps.forEach((r) => rk.bld.push(r));
          for (const t of ['taihu', 'bld']) {
            const list = rk[t]; if (!list.length) continue;
            const src = PM[t]; src.material.roughness = 0.95; src.material.metalness = 0;
            const im = new T.InstancedMesh(src.geometry, src.material, list.length);
            list.forEach(([x, z, r], i) => { const sc = t === 'taihu' ? r * 2.3 : r * (0.9 + (i % 3) * 0.2); e.set(0, rnd() * 6.283, 0); q.setFromEuler(e); v.set(x, -0.05, z); s.set(sc, sc * (0.55 + (i % 2) * 0.2), sc); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
            im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-rocks-' + t; scene.add(im);
          }
        }
        renderer.shadowMap.needsUpdate = true;
      }, undefined, (err) => console.warn('[theme7] veg model', err));
    }
    // 화단 꽃
    if (flowerPts.length) { const fp = [], fc = []; for (let i = 0; i < flowerPts.length; i += 4) { fp.push(flowerPts[i], flowerPts[i + 1], flowerPts[i + 2]); const red = flowerPts[i + 3]; fc.push(red ? 0.95 : 1.0, red ? 0.25 : 0.78, red ? 0.2 : 0.2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); const p = new T.Points(g, new T.PointsMaterial({ size: 0.22, vertexColors: true, sizeAttenuation: true })); p.name = 't5-flowers'; scene.add(p); }
    LAY.treeCount = total + SAKURA.length + SAKURA_FAR.length + FIR_NEAR.length; LAY.sakuraFar = SAKURA_FAR.length; LAY.rockCount = rockLumps.length;
  }
  // 먼 산 골짜기 안개
  function mist() {
    const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,236,230,.14)'); gr.addColorStop(1, 'rgba(255,236,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.18, fog: true, color: 0x4a4a80 });
    for (const [x, y, z, s] of [[0, 40, -1300, 1100], [1250, 50, 200, 1000], [-1250, 45, 300, 1000], [-700, 35, -1100, 900], [800, 40, 1100, 1000], [-600, 30, 1150, 900]]) { const m = new T.Mesh(new T.PlaneGeometry(s, s), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3; scene.add(m); }
  }

  function finishBuilders() {
    try { roofLux(roofParts, goldB, bronzeB); roofLux(fRoofs, fGold, null); } catch (e) { console.warn('[theme7] roof lux', e); }
    // 깜빡임(z-fighting) 방지: 벽 · 바닥에 거의 붙은 얇은 면 재질은 깊이를 살짝 앞으로 당김 (2026-12-11)
    for (const [mk, f, un] of [['jwin', -1, -4], ['lattice2', -1, -4], ['black', -1, -3], ['keyaki', -1, -3], ['hinoki', -1, -2], ['granite', -1, -2], ['goldLeaf', -1, -2], ['dancheong', -1, -3]]) { const m = M[mk]; if (!m) continue; m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = un; }
    const add = (b, mat, parent = scene, shadow = true, name = '') => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = name; parent.add(m); return m; };
    add(stoneB, M.stone, scene, true, 't5-wall-stone'); add(floorB, M.floor, scene, false, 't5-wall-deck'); add(redB, M.red); add(goldB, M.gold, scene, false); add(darkB, M.stoneDark); M.plazaFloor.polygonOffset = true; M.plazaFloor.polygonOffsetFactor = -2; M.plazaFloor.polygonOffsetUnits = -6; add(pavB, M.plazaFloor, scene, false, 't5-plaza-floor');
    { const cm = new T.MeshStandardMaterial({ map: M.granite.map, color: 0xb9b2a6, roughness: 0.82 }); cm.polygonOffset = true; cm.polygonOffsetFactor = -2; cm.polygonOffsetUnits = -6; M.sgCurb = cm; add(curbB, cm, scene, false, 't7-curb'); } // 연석: 포장과 같은 깊이 당김 → 멀리서도 포장에 안 묻힘
    add(woodB, M.wood);
    add(marbleB, M.marble, scene, true, 't5-marble'); add(plasterB, M.plaster, scene, true, 't5-plaster'); add(granB, M.granite, scene, false, 't5-granite'); add(earthB, M.earth, scene, true, 't5-earth');
    nakamiseFinish();
    add(tileYB, M.tileY); add(tileBB, M.tileB); add(dancB, M.dancheong, scene, false); add(latB, M.lattice2, scene, false); add(ironB, M.iron); add(concB, M.concrete, scene, false, 't5-concrete');
    add(gwStoneB, M.stone, scene, false); add(gwFloorB, M.floor, scene, false);
    { const nt = navyMarbleTex(); M.sgNavy ||= new T.MeshStandardMaterial({ map: nt, emissiveMap: nt, emissive: 0x9fb4ff, emissiveIntensity: 0.24, roughness: 0.22, metalness: 0.18, envMapIntensity: 1.1, color: 0xe6ecff }); }
    M.sgGold ||= new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.28, metalness: 0.9, emissive: 0x9a6c1c, emissiveIntensity: 0.42 });
    M.sgLed ||= new T.MeshBasicMaterial({ color: 0xffd58f });
    add(navyB, M.sgNavy, scene, true, 't7-navy-stone'); add(ledB, M.sgLed, scene, false, 't7-gold-led'); add(gtB, M.sgGold, scene, false, 't7-gold-trim');
    add(ishiB, M.ishi, scene, true, 't5-ishigaki'); add(blackB, M.black); add(verB, M.ver); add(gravelB, M.gravel, scene, false, 't5-gravel'); add(goldLB, M.goldLeaf); add(kawaraB, M.roofK); add(winB, M.jwin, scene, false); add(woodLB, M.woodL); add(bronzeB, M.bronze); add(bambooB, M.bamboo);
    
    add(fStone, M.stone, FG, true, 't5-fort-stone'); add(fFloor, M.floor, FG, false); add(fRed, M.red, FG); add(fGold, M.gold, FG, false); add(fWood, M.wood, FG); add(fDark, M.stoneDark, FG);
    add(fPlaster, M.plaster, FG, true, 't5-hall-wall'); add(fMarble, M.marble, FG); add(fDanc, M.dancheong, FG, false); add(fLat, M.lattice2, FG, false);
    add(fBlack, M.black, FG); add(fKawara, M.roofK, FG); add(fWin, M.jwin, FG, false);
    const roofOf = (list, parent) => {
      const groups = {}; for (const r of list) (groups[r.mat || 'roof'] ||= []).push(r);
      for (const [mk, arr] of Object.entries(groups)) {
        const P = [], N = [], U = [];
        for (const r of arr) { const g = r.geo.clone(); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(r.x, r.y, r.z), new T.Quaternion().setFromEuler(new T.Euler(0, r.ry || 0, 0)), new T.Vector3(1, 1, 1))); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); }
        const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        const m = new T.Mesh(bg, M[mk] || M.roof); m.castShadow = true; m.receiveShadow = true; m.name = 't5-roof-' + mk; parent.add(m);
      }
    };
    roofOf(roofParts, scene); roofOf(fRoofs, FG);
    if (SL.B) { const SG = new T.Group(); SG.name = 't6-stonelantern-proc'; scene.add(SG); add(SL.B, M.stone, SG); roofOf(SL.roofs, SG); SL.group = SG; if (SL.modelOk) SG.visible = false; }
    for (const [k, PS] of Object.entries(pavShells)) { const SG = new T.Group(); SG.name = 't6-pav-shell-' + k; scene.add(SG); add(PS.red, M.plaster, SG); add(PS.gold, M.gold, SG, false); add(PS.danc, M.copper || M.dancheong, SG, false); add(PS.dark, M.stoneDark, SG); roofOf(PS.roofs, SG); PS.group = SG; if (PS.modelOk) SG.visible = false; if (PS.loc) for (const [bb, mf, nm] of PS.loc) add(bb, mf(), PS.G, true, nm); if (PS.post) { try { PS.post(); } catch (e) { console.warn('[theme7] pav post', e); } } }
    lanternMeshes(lanternPts, scene); lanternMeshes(fLanterns, FG); lanternMeshes(iLanterns, FG, M.sgLamp || M.chochin, M.sgBrassK || M.sumi);
    add(iHin, M.sgIvory || M.hinoki, FG, true, 't6-in-hinoki'); add(iDark, M.sgTeakD || M.sumi, FG, true, 't6-in-sumi'); add(iKey, M.sgBrassK || M.keyaki, FG, true, 't6-in-keyaki');
    glowPts.length && glowPoints(glowPts, 2.2, scene, 't5-glow'); if (LAY.gwGlow) glowPoints(LAY.gwGlow, 3.2, scene, 't5-gw-glow'); glowPoints(bulbPts, 0.55, scene, 't5-bulbs'); glowPoints(fGlow, 2.4, FG, 't5-fort-glow');
    for (const f of flags) flagMesh(f, scene); for (const f of fFlags) flagMesh(f, FG);
  }
  // ---------- 밤 분위기 (움직이는 것들): 벚꽃잎 · 배 · 연꽃 · 반딧불 · 도시 탐조등 · 바다 불빛 ----------
  const AMB = { petals: null, P: [], snow: null, S: [], boats: [], flies: null, F: [], beams: [], n: 0 };
  function ambient() {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), e = new T.Euler(), c = new T.Color();
    // 1) 벚꽃잎: 캐릭터 둘레에서 흩날림
    {
      const N = 0, pos = new Float32Array([0, -999, 0]);
      for (let i = 0; i < N; i++) { const p = { x: player.x + (rnd() - 0.5) * 60, y: player.y + rnd() * 14, z: player.z + (rnd() - 0.5) * 60, sp: 0.35 + rnd() * 0.5, ph: rnd() * 6.28 }; AMB.P.push(p); pos.set([p.x, p.y, p.z], i * 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const tx = canvasTex(32, 32, (cg, w, h) => { cg.clearRect(0, 0, w, h); cg.fillStyle = '#ffd8e6'; cg.beginPath(); cg.ellipse(w / 2, h / 2, w * 0.42, h * 0.24, 0.6, 0, Math.PI * 2); cg.fill(); });
      tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
      AMB.petals = new T.Points(g, new T.PointsMaterial({ map: tx, size: 0.2, sizeAttenuation: true, transparent: true, depthWrite: false, alphaTest: 0.15, color: 0xffd0e0, fog: true }));
      AMB.petals.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_PointSize=min(gl_PointSize,9.);'); };
      AMB.petals.frustumCulled = false; AMB.petals.name = 't5-petals'; scene.add(AMB.petals);
    }
    // 1-2) 눈: 많이 내리는 아침 눈 (바람에 비스듬히, 휴대폰은 개수 절반 정도)
    {
      const N = 0, pos = new Float32Array([0, -999, 0]);
      for (let i = 0; i < N; i++) { const p = { x: player.x + (rnd() - 0.5) * 70, y: player.y - 1 + rnd() * 24, z: player.z + (rnd() - 0.5) * 70, sp: 0.55 + rnd() * 0.6, ph: rnd() * 6.28 }; AMB.S.push(p); pos.set([p.x, p.y, p.z], i * 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const tx = canvasTex(32, 32, (cg, w, h) => { cg.clearRect(0, 0, w, h); const gr = cg.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, w, h); });
      tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
      AMB.snow = new T.Points(g, new T.PointsMaterial({ map: tx, size: 0.24, sizeAttenuation: true, transparent: true, depthWrite: false, color: 0xf4f7ff, opacity: 0.95, fog: true }));
      AMB.snow.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_PointSize=min(gl_PointSize,9.);'); };
      AMB.snow.frustumCulled = false; AMB.snow.name = 't5-snow'; scene.add(AMB.snow);
    }
    // 2) 배: 불 켠 놀잇배가 바다를 천천히 오감
    {
      const hullM = new T.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.7 });
      const winT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#2a2018'; g.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { g.fillStyle = k % 5 === 3 ? '#3a3028' : '#ffd88e'; g.fillRect(k * 16 + 3, 18, 10, 26); } });
      const cabM = new T.MeshStandardMaterial({ map: winT, emissiveMap: winT, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.5 });
      const roofM = new T.MeshStandardMaterial({ color: 0x2a2e34, roughness: 0.5, emissive: 0x0a0c10, emissiveIntensity: 0.4 });
      for (const [z, dir, L, x0, sp] of [[-150, 1, 22, -500, 4.5], [-200, -1, 18, 300, 3.6], [-240, 1, 26, 100, 3.0], [-290, -1, 20, -250, 4.0], [-330, 1, 16, 600, 5.0]]) {
        const g = new T.Group(); g.name = 't5-boat';
        meshAdd(new T.BoxGeometry(L, 1.6, L * 0.24), hullM, 0, 0, 0, g, false);
        meshAdd(new T.BoxGeometry(L * 0.62, 2.0, L * 0.17), cabM, -L * 0.04, 1.8, 0, g, false);
        const rf = meshAdd(roofGeo(L * 0.72, L * 0.26, 1.0, { ridge: L * 0.5, lift: 0.2 }), roofM, -L * 0.04, 2.8, 0, g, false); void rf;
        const gl = []; for (let k = 0; k <= 12; k++) { const x = -L * 0.45 + (k / 12) * L * 0.9, y = 3.2 + Math.sin((k / 12) * Math.PI) * 1.2; gl.push(x, y, L * 0.13, x, y, -L * 0.13); }
        const p = glowPoints(gl, 2.2, g, 't5-boat-lights'); if (p) p.material.color.setHex(0xff9a50);
        g.position.set(x0, -0.95, z); g.rotation.y = dir > 0 ? 0 : Math.PI; scene.add(g);
        AMB.boats.push({ g, dir, sp, ph: rnd() * 6.28 });
      }
    }
    // 3) 연잎 · 연꽃 (금각사 연못)
    {
      const pads = [], flowers = [];
      for (const w of WATER) {
        if (!w.pts || w.y == null || w.onsen) continue;
        const [x0, x1, z0, z1] = w.bb, area = (x1 - x0) * (z1 - z0), want = Math.min(90, Math.round(area / 12));
        for (let k = 0, made = 0; k < want * 8 && made < want; k++) {
          const cx = x0 + rnd() * (x1 - x0), cz = z0 + rnd() * (z1 - z0);
          if (fbm2(cx / 9 + 3, cz / 9 - 5) < 0.5) continue;
          if (inWater(cx, cz, 1.2) !== w) continue;
          pads.push([cx, w.y + 0.03, cz, 0.5 + rnd() * 0.5, rnd() * 6.28]); made++;
          if (rnd() < 0.15) flowers.push([cx + 0.15, w.y + 0.03, cz - 0.1, 0.8 + rnd() * 0.4]);
        }
      }
      if (pads.length) {
        const pg = new T.CircleGeometry(1, 14, 0.35, Math.PI * 2 - 0.35); pg.rotateX(-Math.PI / 2);
        const im = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: 0x2f6a34, roughness: 0.7, side: T.DoubleSide }), pads.length); im.name = 't5-lotus-pads';
        pads.forEach(([x, y, z, r, a], i) => { v.set(x, y, z); q.setFromEuler(e.set(0, a, 0)); s.set(r, 1, r); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setHSL(0.3 + rnd() * 0.04, 0.45, 0.22 + rnd() * 0.08); im.setColorAt(i, c); });
        im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; scene.add(im);
      }
      if (flowers.length) {
        const fg = new T.ConeGeometry(0.22, 0.34, 7, 1, true); fg.translate(0, 0.17, 0); fg.rotateX(Math.PI); fg.translate(0, 0.34, 0);
        const im = new T.InstancedMesh(fg, new T.MeshStandardMaterial({ color: 0xf6b4cc, roughness: 0.5, emissive: 0x6a2a40, emissiveIntensity: 0.55, side: T.DoubleSide }), flowers.length); im.name = 't5-lotus-flowers';
        flowers.forEach(([x, y, z, k], i) => { v.set(x, y, z); q.identity(); s.set(k, k, k); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im);
      }
      LAY.lotus = pads.length; LAY.lotusFlowers = flowers.length;
    }
    // 4) 반딧불: 정원 · 숲 위
    {
      const pts = [];
      for (let k = 0, made = 0; k < 6000 && made < 300; k++) {
        const x = -100 + rnd() * 200, z = -120 + rnd() * 220, zn = zoneAt(x, z);
        if (!['lawn', 'pagoda', 'torii', 'kinkaku', 'onsen', 'daibutsu', 'orchid', 'front'].includes(zn)) continue;
        const f = { x, z, y: 0.6 + rnd() * 2.2, a: rnd() * 6.28, b: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 };
        AMB.F.push(f); pts.push(x, f.y, z); made++;
      }
      if (pts.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); AMB.flies = new T.Points(g, new T.PointsMaterial({ map: glowTex(), size: 0.55, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xd8ff8a, opacity: 0.85, fog: true })); AMB.flies.frustumCulled = false; AMB.flies.name = 't7-fireflies'; scene.add(AMB.flies); } // 테마7 열대의 밤: 반딧불
    }
  }
  // 6) 바다에 비친 불빛 (산책로 등 · 바다 위 도리이)
  function riverGlints() {
    const N = 120, geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
      uniforms: { time: { value: 0 } },
      vertexShader: 'attribute vec3 gCol;attribute float gSeed;varying vec2 vUv;varying vec3 vC;varying float vS;void main(){vUv=uv;vC=gCol;vS=gSeed;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float time;varying vec2 vUv;varying vec3 vC;varying float vS;void main(){float x=abs(vUv.x-.5)*2.;float y=vUv.y;float rip=.55+.45*sin(y*46.+time*(1.6+vS)+vS*20.)*sin(y*13.-time*.9+vS*7.);float a=(1.-x*x)*smoothstep(0.,.25,y)*smoothstep(1.,.55,y)*rip*.55;gl_FragColor=vec4(vC*a,a);}' });
    const im = new T.InstancedMesh(geo, mat, N); im.name = 't5-river-glints'; im.frustumCulled = false;
    const col = new Float32Array(N * 3), seed = new Float32Array(N), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    for (let i = 0; i < N; i++) {
      const torii = i < 14, x = torii ? 24 + (i % 2 ? 1 : -1) * 5.5 + (rnd() - 0.5) * 1.2 : -400 + rnd() * 800, w = torii ? 1.6 + rnd() : 1.5 + rnd() * 3, L = torii ? 26 + rnd() * 14 : 16 + rnd() * 36;
      const z = torii ? -176 + 2 + L * 0.5 : RIV.z1 - L * 0.5 - rnd() * 6;
      v.set(x, -1.24, z); s.set(w, 1, L); m4.compose(v, q, s); im.setMatrixAt(i, m4);
      col.set(torii ? [1, 0.42, 0.18] : rnd() < 0.7 ? [1, 0.72, 0.42] : [0.62, 0.78, 1], i * 3); seed[i] = rnd();
    }
    geo.setAttribute('gCol', new T.InstancedBufferAttribute(col, 3)); geo.setAttribute('gSeed', new T.InstancedBufferAttribute(seed, 1));
    im.instanceMatrix.needsUpdate = true; im.renderOrder = 2; scene.add(im); AMB.glints = im;
  }
  function ambientTick(t, dt) {
    AMB.n++;
    if (AMB.petals) {
      AMB.petals.visible = !insideNow;
      if (AMB.n % 2 === 0 && !insideNow) {
        const pa = AMB.petals.geometry.attributes.position, d2 = dt * 2, cx = player.x, cz = player.z, cy = player.y;
        AMB.P.forEach((p, i) => {
          p.y -= p.sp * d2 * 0.55; p.x += (0.35 + Math.sin(t * 0.7 + p.ph) * 0.45) * d2; p.z += Math.cos(t * 0.5 + p.ph) * 0.3 * d2;
          if (p.y < cy - 0.5) p.y = cy + 9 + rnd() * 5;
          if (p.x - cx > 30) p.x -= 60; else if (p.x - cx < -30) p.x += 60;
          if (p.z - cz > 30) p.z -= 60; else if (p.z - cz < -30) p.z += 60;
          if (p.y - cy > 16) p.y = cy + rnd() * 12;
          pa.setXYZ(i, p.x + Math.sin(t * 1.3 + p.ph) * 0.2, roofHid(p.x, p.y, p.z) ? -999 : p.y, p.z);
        });
        pa.needsUpdate = true;
      }
    }
    if (AMB.snow) {
      AMB.snow.visible = !insideNow;
      if (AMB.n % 2 === 1 && !insideNow) {
        const sa = AMB.snow.geometry.attributes.position, d2 = dt * 2, cx = player.x, cz = player.z, cy = player.y;
        AMB.S.forEach((p, i) => {
          p.y -= p.sp * d2 * 1.05; p.x += (0.6 + Math.sin(t * 0.4 + p.ph) * 0.35) * d2; p.z += Math.cos(t * 0.33 + p.ph) * 0.22 * d2;
          if (p.y < cy - 1) { p.y = cy + 16 + rnd() * 7; p.x = cx + (rnd() - 0.5) * 70; p.z = cz + (rnd() - 0.5) * 70; }
          if (p.x - cx > 35) p.x -= 70; else if (p.x - cx < -35) p.x += 70;
          if (p.z - cz > 35) p.z -= 70; else if (p.z - cz < -35) p.z += 70;
          if (p.y - cy > 26) p.y = cy + rnd() * 20;
          sa.setXYZ(i, p.x + Math.sin(t * 0.9 + p.ph) * 0.12, roofHid(p.x, p.y, p.z) ? -999 : p.y, p.z);
        });
        sa.needsUpdate = true;
      }
    }
    for (const b of AMB.boats) { b.g.position.x += b.dir * b.sp * dt; if (b.g.position.x > 820) b.g.position.x = -820; if (b.g.position.x < -820) b.g.position.x = 820; b.g.position.y = -0.95 + Math.sin(t * 0.9 + b.ph) * 0.06; b.g.rotation.z = Math.sin(t * 0.7 + b.ph) * 0.012; }
    if (AMB.flies && AMB.n % 3 === 0) {
      const fp = AMB.flies.geometry.attributes.position;
      AMB.F.forEach((f, i) => fp.setXYZ(i, f.x + Math.sin(t * f.sp + f.a) * 1.4, f.y + Math.sin(t * f.sp * 1.7 + f.b) * 0.5, f.z + Math.cos(t * f.sp * 0.8 + f.b) * 1.4));
      fp.needsUpdate = true;
    }
    if (AMB.glints) AMB.glints.material.uniforms.time.value = t;
    for (const f of TICKS) f(t, dt);
    WT.value = t; if (AMB.water) for (const w of AMB.water) w.material.uniforms.time.value = t * 0.5;
    for (const bm of AMB.beams) { bm.piv.rotation.set(0.42 + Math.sin(t * 0.13 + bm.ph) * 0.18, t * 0.11 + bm.ph, 0, 'YXZ'); }
  }
  // 이화원 호수: 평면 반사 수면 (폰은 해상도 절반 · 2프레임에 1번)
  function lakeReflect() {
    let best = null, ba = 0;
    for (const o of scene.children) { if (!o.isMesh || o.name !== 't5-water') continue; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, a = (b.max.x - b.min.x) * (b.max.z - b.min.z) * o.scale.x * o.scale.z; if (a > ba) { ba = a; best = o; } }
    if (!best) return;
    best.updateMatrixWorld(true);
    const g = best.geometry.clone().applyMatrix4(best.matrixWorld); g.computeBoundingBox(); const y = (g.boundingBox.min.y + g.boundingBox.max.y) / 2;
    g.translate(0, -y, 0); g.rotateX(Math.PI / 2);
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, res = mob ? 384 : 768;
    const wn = new T.TextureLoader(LM).load(texUrl3('waternormals.jpg')); wn.wrapS = wn.wrapT = T.RepeatWrapping;
    const sd = sun ? sun.position.clone().sub(sun.target.position).normalize() : new T.Vector3(0.48, 0.62, 0.62).normalize();
    const w = new Water(g, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: sd, sunColor: 0xdfe5ee, waterColor: 0x0c2a33, distortionScale: 0.95, fog: !!scene.fog, alpha: 1.0 });
    w.material.uniforms.size.value = 1.5; w.material.uniforms.sunColor.value.setHex(0xfff0d0);
    w.material.fragmentShader = w.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.1;')
      .replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( vec3( 0.008, 0.024, 0.03 ) + reflectionSample * vec3( 0.84, 0.92, 0.96 ) + reflectionSample * specularLight + specularLight * vec3( 0.55, 0.5, 0.4 ) )')
      .replace('( sunColor * diffuseLight * 0.3 + scatter )', '( sunColor * diffuseLight * 0.06 + scatter * 0.6 )');
    w.rotation.x = -Math.PI / 2; w.position.y = y; w.name = 't5-lake';
    // 반사 장면에선 호수에 비치지 않는 무거운 것(병마용 · 계림 봉우리 · 바위 · 땅 · 산 · 만리장성)을 잠시 숨김
    const skipRe = /^(t5-(rocks|ground|hills|mountains|earth|granite|concrete|city|neon|tower|river|bamboo|deer|sakura|fuji|sea|omoat|petals|snow)|t6-tree)/;
    let skipList = [], skipN = 0;
    const ob0 = w.onBeforeRender;
    w.onBeforeRender = function (...a) {
      if (skipN-- <= 0) { skipList = []; scene.traverse((o) => { if (o !== w && skipRe.test(o.name || '')) skipList.push(o); }); skipN = 90; }
      const hid = []; for (const o of skipList) if (o.visible) { o.visible = false; hid.push(o); }
      for (const o of CULL.small) if (o.visible) { o.visible = false; hid.push(o); } // (2026-12-15) 반지름 0.9m 아래 작은 물체는 일렁이는 반사에서 빼고 그림 (보이는 차이 없음, 그리기 횟수 줄임)
      try { ob0.apply(this, a); } finally { for (const o of hid) o.visible = true; }
    };
    if (mob) { const ob = w.onBeforeRender; let f = 0; w.onBeforeRender = function (...a) { if ((f++ & 1) === 0) ob.apply(this, a); }; }
    best.parent.remove(best); scene.add(w);
    (AMB.water ||= []).push(w); LAY.lake = true;
  }
  // =====================================================================================
  // 테마7 싱가포르 명소 정원 (2026-12-13) · 싱가포르 전용 건물 · 재질 (모두 코드로 만듦, 실제 상표 · 로고 · 글자 없음)
  // =====================================================================================
  const PALMS = [], LAMPS = [], SGT = { wheel: null, pods: null, podAng: [], canopies: [], falls: [], rimPts: null };
  const hedgeB = new GB(2.0), steelB = new GB(1.0), fGlassW = new GB(3.0), fSteel = new GB(1.0), arcB = new GB(1.0), tileFB = new GB(1.0);
  const shopUB = [0, 1, 2, 3, 4, 5].map(() => new GB(1)), shopGB = [0, 1, 2].map(() => new GB(1));
  const SG_PASTEL = ['#9fd6c2', '#f2b8c6', '#f4d98a', '#a9c8ec', '#f6c49a', '#c9b6e6'];
  const sgRng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

  // ---------- 재질 ----------
  function colWinTex() {
    return canvasTex(128, 192, (g, w, h) => {
      g.fillStyle = '#f1ede4'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 20, 0, h - 10); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#e2a052'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(14, h - 10); g.lineTo(14, 56); g.arc(w / 2, 56, w / 2 - 14, Math.PI, 0); g.lineTo(w - 14, h - 10); g.closePath(); g.fill();
      g.strokeStyle = '#f6f3ec'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2, h - 10); g.stroke();
      g.lineWidth = 3; for (const y of [56, 98, 140]) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); }
      g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(14, h - 10); g.lineTo(14, 56); g.arc(w / 2, 56, w / 2 - 14, Math.PI, 0); g.lineTo(w - 14, h - 10); g.stroke();
    });
  }
  function ashlarTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#9a968e'; g.fillRect(0, 0, w, h);
      const r = sgRng(91); let y = 0, row = 0;
      while (y < h) { const bh = 52 + Math.floor(r() * 20); let x = (row % 2) * -60; while (x < w) { const bw = 110 + Math.floor(r() * 70), v = 150 + Math.floor(r() * 40); g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6); for (let k = 0; k < 40; k++) { const q = v - 25 + Math.floor(r() * 50); g.fillStyle = `rgba(${q},${q},${q - 6},.35)`; g.fillRect(x + 3 + r() * (bw - 8), y + 3 + r() * (bh - 8), 2 + r() * 4, 2 + r() * 3); } x += bw; } y += bh; row++; }
    });
  }
  function hedgeTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#24451f'; g.fillRect(0, 0, w, h); const r = sgRng(7);
      for (let k = 0; k < 1400; k++) { const x = r() * w, y = r() * h, s = 2 + r() * 5, c = 40 + Math.floor(r() * 70); g.fillStyle = `rgb(${Math.floor(c * 0.55)},${c + 30},${Math.floor(c * 0.4)})`; g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 6.3); g.fill(); }
    });
  }
  function tileTexSG() {
    // 페라나칸 바닥 타일 (꽃무늬 · 글자 없음)
    return canvasTex(128, 128, (g, w, h) => {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const x = i * 64, y = j * 64; g.fillStyle = '#f3efe4'; g.fillRect(x, y, 64, 64);
        g.fillStyle = '#2f7a8a'; g.beginPath(); g.moveTo(x + 32, y + 4); g.lineTo(x + 60, y + 32); g.lineTo(x + 32, y + 60); g.lineTo(x + 4, y + 32); g.closePath(); g.fill();
        g.fillStyle = '#e8a0b4'; for (const [dx, dy] of [[0, -12], [12, 0], [0, 12], [-12, 0]]) { g.beginPath(); g.arc(x + 32 + dx, y + 32 + dy, 7, 0, 6.3); g.fill(); }
        g.fillStyle = '#f4d070'; g.beginPath(); g.arc(x + 32, y + 32, 5, 0, 6.3); g.fill();
        g.fillStyle = '#6aa86a'; for (const [dx, dy] of [[4, 4], [60, 4], [4, 60], [60, 60]]) { g.beginPath(); g.arc(x + dx, y + dy, 6, 0, 6.3); g.fill(); }
        g.strokeStyle = 'rgba(80,70,60,.35)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, 63, 63);
      }
    });
  }
  // 샵하우스 2층 정면 (창 2 · 덧문 · 기둥 · 장식 띠) · 밤 창불은 emissive 그림
  function shopUpperTex(col, seed) {
    const r = sgRng(seed), lit = [r() < 0.7, r() < 0.6], SH = ['#2f6b5a', '#3a5f86', '#7a3f3a', '#4f6a3a'][seed % 4];
    const paint = (g, w, h, em) => {
      g.fillStyle = em ? '#000' : col; g.fillRect(0, 0, w, h);
      if (!em) {
        g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h); g.fillRect(0, 0, w, 22);
        g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 4; x < w; x += 10) g.fillRect(x, 16, 5, 5);
        g.fillStyle = '#fbf8f0'; g.fillRect(0, h - 30, w, 6);
        for (let k = 0; k < 16; k++) { const x = k * 16; g.fillStyle = k % 2 ? '#2f7a8a' : '#e9a3b6'; g.fillRect(x + 1, h - 22, 14, 14); g.fillStyle = '#f4d070'; g.fillRect(x + 6, h - 17, 4, 4); }
      }
      [[58, 0], [154, 1]].forEach(([x0, i]) => {
        const ww = 44, y0 = 62, y1 = 176;
        if (!em) { g.fillStyle = SH; for (const sx of [x0 - 20, x0 + ww + 2]) { g.fillRect(sx, y0 - 4, 18, y1 - y0 + 4); g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = y0; y < y1; y += 6) g.fillRect(sx + 2, y, 14, 2); g.fillStyle = SH; } }
        g.fillStyle = em ? (lit[i] ? '#ffc778' : '#000') : (lit[i] ? '#ffd994' : '#33404c');
        g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.arc(x0 + ww / 2, y0, ww / 2, Math.PI, 0); g.lineTo(x0 + ww, y1); g.closePath(); g.fill();
        if (!em) { g.strokeStyle = '#fbf8f0'; g.lineWidth = 4; g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + ww / 2, y0 - ww / 2); g.lineTo(x0 + ww / 2, y1); g.moveTo(x0, y0); g.lineTo(x0 + ww, y0); g.moveTo(x0, 120); g.lineTo(x0 + ww, 120); g.stroke(); g.fillStyle = '#fbf8f0'; g.fillRect(x0 - 6, y1, ww + 12, 6); g.fillStyle = '#3a3a3a'; for (let x = x0; x < x0 + ww; x += 6) g.fillRect(x, y1 - 18, 2, 18); g.fillRect(x0, y1 - 19, ww, 2); }
      });
    };
    return [canvasTex(256, 220, (g, w, h) => paint(g, w, h, false)), canvasTex(256, 220, (g, w, h) => paint(g, w, h, true))];
  }
  function shopGroundTex(seed) {
    const r = sgRng(seed + 40), wall = ['#efe6d2', '#f3e0d8', '#e4efe6'][seed % 3], door = ['#4a2a18', '#24403a', '#5a2a24'][seed % 3];
    const paint = (g, w, h, em) => {
      g.fillStyle = em ? '#000' : wall; g.fillRect(0, 0, w, h);
      if (!em) { g.fillStyle = '#2a1a10'; g.fillRect(58, 22, 140, 34); g.strokeStyle = '#d8b25a'; g.lineWidth = 3; g.strokeRect(62, 26, 132, 26); }
      g.fillStyle = em ? '#ffb86a' : '#ffd08c'; g.fillRect(96, 64, 64, 18);
      if (!em) { g.fillStyle = door; g.fillRect(96, 84, 64, 146); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.strokeRect(100, 90, 26, 60); g.strokeRect(130, 90, 26, 60); g.strokeRect(100, 156, 26, 66); g.strokeRect(130, 156, 26, 66); g.fillStyle = '#d8b25a'; g.fillRect(124, 150, 3, 10); g.fillRect(130, 150, 3, 10); }
      for (const x0 of [20, 184]) {
        const on = r() < 0.8;
        g.fillStyle = em ? (on ? '#ffbf70' : '#000') : (on ? '#ffd9a0' : '#3a4048'); g.fillRect(x0, 92, 52, 80);
        if (!em) { g.fillStyle = 'rgba(90,60,30,.55)'; for (let k = 0; k < 3; k++) g.fillRect(x0 + 4 + k * 16, 140 - r() * 22, 12, 30); g.strokeStyle = '#fbf8f0'; g.lineWidth = 3; g.strokeRect(x0, 92, 52, 80); g.beginPath(); g.moveTo(x0 + 26, 92); g.lineTo(x0 + 26, 172); g.stroke(); g.fillStyle = '#7a6a5a'; g.fillRect(x0 - 4, 172, 60, 8); }
      }
      if (!em) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h - 14, w, 14); }
    };
    return [canvasTex(256, 230, (g, w, h) => paint(g, w, h, false)), canvasTex(256, 230, (g, w, h) => paint(g, w, h, true))];
  }
  function clockTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(128, 128, 124, 0, 6.3); g.fill();
      g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 118, 0, 6.3); g.stroke();
      for (let k = 0; k < 60; k++) { const a = (k / 60) * 6.283, L = k % 5 ? 8 : 20; g.lineWidth = k % 5 ? 2 : 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); g.lineTo(128 + Math.cos(a) * (108 - L), 128 + Math.sin(a) * (108 - L)); g.stroke(); }
      g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 52, 128 - 30); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 18, 128 - 82); g.stroke();
      g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(128, 128, 8, 0, 6.3); g.fill();
    });
  }
  function hotelWinTex() {
    return canvasTex(256, 512, (g, w, h) => {
      g.fillStyle = '#1a2230'; g.fillRect(0, 0, w, h); const r = sgRng(5);
      for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const on = r() < 0.55; g.fillStyle = on ? (r() < 0.8 ? '#ffd9a0' : '#cfe6ff') : '#2a3446'; g.fillRect(x + 1, y + 2, 6, 5); }
      g.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
    });
  }
  function vgardenTex() {
    // 슈퍼트리 줄기: 철골 격자 + 덩굴 식물 + 꽃
    return canvasTex(256, 512, (g, w, h) => {
      g.fillStyle = '#1c2b1c'; g.fillRect(0, 0, w, h); const r = sgRng(33);
      for (let k = 0; k < 2600; k++) { const x = r() * w, y = r() * h, s = 2 + r() * 6, c = 50 + Math.floor(r() * 90); g.fillStyle = `rgb(${Math.floor(c * 0.45)},${c},${Math.floor(c * 0.35)})`; g.beginPath(); g.ellipse(x, y, s, s * 0.55, r() * 3, 0, 6.3); g.fill(); }
      for (let k = 0; k < 260; k++) { const x = r() * w, y = r() * h; g.fillStyle = ['#e86ab8', '#b77ce8', '#ffd166', '#ff8a8a', '#ffffff'][k % 5]; g.beginPath(); g.arc(x, y, 2 + r() * 2.5, 0, 6.3); g.fill(); }
      g.strokeStyle = 'rgba(70,40,60,.8)'; g.lineWidth = 4; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    });
  }
  function canopyTex() {
    return canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = '#2a1830'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 32; k++) { const x = (k / 32) * w; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x, 0, 3, h); }
      for (let y = 10; y < h; y += 28) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, y, w, 3); }
      const r = sgRng(12); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.6})`; g.fillRect(r() * w, r() * h, 2, 2); }
    });
  }
  function frondTex() {
    // 깃꼴 잎 (2026-12-13 고급화): 가는 작은 잎이 잎자루를 따라 비스듬히 · 안쪽 연두 → 끝 짙은 초록 · 끝이 조금 마른 잎
    return canvasTex(128, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h); const r = sgRng(818), cx = w / 2;
      for (let y = 10; y < h - 6; y += 4.2) {
        const t = y / h, L = (cx - 3) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.03 + 0.03)), 0.55);
        for (const s of [-1, 1]) {
          if (r() < 0.06) continue;
          const len = L * (0.82 + r() * 0.18), dy = 16 + r() * 8, x1 = cx + s * len, y1 = y + dy, wd = 2.2 + r() * 0.8;
          const gr = g.createLinearGradient(cx, y, x1, y1); const dry = r() < 0.08;
          gr.addColorStop(0, '#9cc25a'); gr.addColorStop(0.45, dry ? '#8a8a3a' : '#4f8a34'); gr.addColorStop(1, dry ? '#a08a4a' : '#2f5e22');
          g.fillStyle = gr; g.beginPath(); g.moveTo(cx, y - wd * 0.3); g.quadraticCurveTo(cx + s * len * 0.5, y + dy * 0.2 - wd, x1, y1); g.quadraticCurveTo(cx + s * len * 0.5, y + dy * 0.2 + wd, cx, y + wd); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(210,235,160,.35)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(cx, y); g.quadraticCurveTo(cx + s * len * 0.5, y + dy * 0.2, x1, y1); g.stroke();
        }
      }
      const mg = g.createLinearGradient(0, 0, 0, h); mg.addColorStop(0, '#c8d890'); mg.addColorStop(1, '#6a8a3a'); g.fillStyle = mg; g.fillRect(cx - 2, 0, 4, h);
    }, 1, 1);
  }
  function palmBarkTex() {
    // 야자 줄기: 잎이 떨어진 자국 고리 + 세로 섬유 + 색 얼룩
    return canvasTex(128, 256, (g, w, h) => {
      const r = sgRng(919); g.fillStyle = '#7a6c58'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 500; k++) { g.fillStyle = r() < 0.5 ? 'rgba(60,48,36,.18)' : 'rgba(170,158,136,.16)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 3 + r() * 8); }
      for (let y = 0; y < h; y += 14) { const o = r() * 4; g.fillStyle = 'rgba(40,30,20,.6)'; g.beginPath(); g.moveTo(0, y + o); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + o + Math.sin(x * 0.2 + y) * 2); g.lineTo(w, y + o + 3); g.lineTo(0, y + o + 3); g.fill(); g.fillStyle = 'rgba(210,198,172,.22)'; g.fillRect(0, y + o + 3, w, 2); }
    });
  }
  function materialsSG() {
    // 지붕: 붉은 점토 기와 (샵하우스 · 식민지풍 건물) · 눈 없음
    { const m = M.roofK; m.map = tileTex('#d9804e', '#a0482a', '#5e2412'); m.normalMap = null; m.roughness = 0.62; m.metalness = 0.02; m.envMapIntensity = 0.6; m.emissive.set(0x1c0a04); m.emissiveIntensity = 0.35; m.color.set(0xffffff); m.needsUpdate = true; }
    if (M.roofS) { M.roofS.map = M.roofK.map; M.roofS.needsUpdate = true; }
    M.black.map = null; M.black.normalMap = null; M.black.color.set(0x24382f); M.black.roughness = 0.5; M.black.needsUpdate = true;
    { const t = colWinTex(); M.jwin.map = t; M.jwin.emissiveMap = t; M.jwin.emissiveIntensity = 0.7; M.jwin.needsUpdate = true; }
    { const t = ashlarTex(); M.ishi.map = t; M.ishi.normalMap = lxNrmCanvas(t.image, 2.5); M.ishi.normalScale = new T.Vector2(0.8, 0.8); M.ishi.emissive.set(0x141414); M.ishi.needsUpdate = true; }
    M.red.color.set(0xf3efe6); M.red.map = null; M.red.emissive && M.red.emissive.set(0x1a1814); M.red.needsUpdate = true;
    M.cityGround.color.setHex(0x2c2f33);
    M.hedge = new T.MeshStandardMaterial({ map: hedgeTex(), roughness: 0.95, color: 0xb8d8a8, emissive: 0x08140a, emissiveIntensity: 0.6 });
    M.steelW = new T.MeshStandardMaterial({ color: 0xe9edf0, roughness: 0.32, metalness: 0.55, emissive: 0x1a1e24, emissiveIntensity: 0.5 });
    M.wallGlass = new T.MeshStandardMaterial({ color: 0x2b4a56, roughness: 0.06, metalness: 0.85, envMapIntensity: 1.5, emissive: 0x4a3820, emissiveIntensity: 0.55 });
    M.domeGlass = new T.MeshStandardMaterial({ color: 0xa8d8ee, roughness: 0.04, metalness: 0.6, envMapIntensity: 1.8, emissive: 0x24366a, emissiveIntensity: 0.55, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
    M.lampGlobe = new T.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffd49a, emissiveIntensity: 1.5, roughness: 0.4 });
    M.copper = new T.MeshStandardMaterial({ color: 0x5a9c88, roughness: 0.45, metalness: 0.55, emissive: 0x0a1a16, emissiveIntensity: 0.6 });
    M.alu = new T.MeshStandardMaterial({ color: 0xd6dae0, roughness: 0.38, metalness: 0.45, envMapIntensity: 1.0, emissive: 0x3a4250, emissiveIntensity: 0.45 });
    M.tileSG = new T.MeshStandardMaterial({ map: tileTexSG(), roughness: 0.4, metalness: 0.05 });
    M.shopU = SG_PASTEL.map((c, i) => { const [a, e] = shopUpperTex(c, i + 3); return new T.MeshStandardMaterial({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.78 }); });
    M.shopG = [0, 1, 2].map((i) => { const [a, e] = shopGroundTex(i); return new T.MeshStandardMaterial({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.7 }); });
    for (const m of [M.tileSG, M.hedge]) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -3; }
  }

  // ---------- 가로등 (석등 대신: 검은 쇠 기둥 + 흰 유리구 2개) ----------
  const SG_LAMP_SEG = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 8 : 12;
  function sgLamp(x, z, s = 1, y0 = 0, two = true) {
    // 주철 공원 가로등: 둥근 받침(발 테·몸통·허리 테) + 가늘어지는 기둥 + 고리 장식 + 유리구 받침 컵
    const t0 = [1, 0], H = 3.6 * s, C = (r0, r1, h, yb, n = SG_LAMP_SEG) => ironB.cyl(x, z, r0 * s, r1 * s, h * s, y0 + yb * s, n);
    C(0.3, 0.3, 0.07, 0); C(0.25, 0.17, 0.38, 0.07); C(0.2, 0.2, 0.06, 0.45); C(0.12, 0.09, 0.12, 0.51);
    C(0.085, 0.06, H / s - 0.63, 0.63); C(0.1, 0.1, 0.05, 1.6); C(0.1, 0.1, 0.05, H / s - 0.6);
    if (two) { const ya = y0 + H + 0.1 * s; ironB.box([x, 0, z], t0, 1.1 * s, 0.07 * s, 0.07 * s, ya); C(0.11, 0.04, 0.22, H / s + 0.12, 8); ironB.box([x, 0, z], t0, 0.6 * s, 0.035 * s, 0.035 * s, ya - 0.28 * s);
      for (const d of [-0.5, 0.5]) { ironB.cyl(x + d * s, z, 0.15 * s, 0.035 * s, 0.09 * s, y0 + H + 0.11 * s, 8); ironB.cyl(x + d * s, z, 0.03 * s, 0.1 * s, 0.07 * s, y0 + H - 0.28 * s, 8); LAMPS.push([x + d * s, y0 + H - 0.05 * s, z, 0.2 * s]); glowPts.push(x + d * s, y0 + H - 0.05 * s, z); } }
    else { C(0.06, 0.13, 0.1, H / s + 0.02, 8); LAMPS.push([x, y0 + H + 0.35 * s, z, 0.24 * s]); glowPts.push(x, y0 + H + 0.35 * s, z); C(0.09, 0.02, 0.14, H / s + 0.56, 8); }
    circ(x, z, 0.32 * s, y0 + H + 0.6, y0 - 0.5);
  }

  // ---------- 입구 아치 문 (가미나리몬 자리): 식민지풍 흰 세 아치 문 + 박공 + 시계 ----------
  function sgArchGate() {
    const { z } = KMN, t0 = [1, 0], d = 3.2, H = 6.2, P = 2.3, z0 = z - d / 2, z1 = z + d / 2;
    stoneB.box([0, 0, z], t0, 14.2, d + 0.8, 0.22, 0);
    const piers = [[-6.6, -5.0], [-3.3, -P], [P, 3.3], [5.0, 6.6]];
    for (const [a, b] of piers) {
      const cx = (a + b) / 2, w = b - a;
      stoneB.box([cx, 0, z], t0, w + 0.2, d + 0.2, 0.9, 0); plasterB.box([cx, 0, z], t0, w, d, H, 0.2);
      for (const zf of [z0 - 0.05, z1 + 0.05]) { plasterB.box([cx, 0, zf], t0, w * 0.55, 0.22, H - 0.6, 0.9); plasterB.box([cx, 0, zf], t0, w * 0.75, 0.3, 0.3, H - 0.8); }
      obs(a, b, z0 - 0.2, z1 + 0.2, H + 8);
    }
    // 아치 (가운데 큰 아치 · 양옆 작은 아치)
    const arch = (xa, xb, ys) => { const r = (xb - xa) / 2, cx = (xa + xb) / 2, n = 12; for (let k = 0; k < n; k++) { const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n); for (const zf of [z0 - 0.02, z1 + 0.02]) beam(plasterB, [cx - Math.cos(a0) * r, ys + Math.sin(a0) * r, zf], [cx - Math.cos(a1) * r, ys + Math.sin(a1) * r, zf], 0.16); }
      for (const zf of [z0, z1]) { const sd = zf < z ? -1 : 1; for (let k = 0; k < n; k++) { const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n), xa0 = cx - Math.cos(a0) * r, xa1 = cx - Math.cos(a1) * r; plasterB.quad([xa0, ys + Math.sin(a0) * r, zf], [xa1, ys + Math.sin(a1) * r, zf], [xa1, H + 0.2, zf], [xa0, H + 0.2, zf], [0, 0, sd]); } } };
    arch(-P, P, H - P - 0.3); arch(-5.0, -3.3, H - 1.4); arch(3.3, 5.0, H - 1.4);
    plasterB.box([0, 0, z], t0, 13.6, d + 0.4, 0.5, H + 0.2); plasterB.box([0, 0, z], t0, 14.2, d + 0.9, 0.28, H + 0.7);
    for (let x = -6.6; x <= 6.6; x += 0.45) plasterB.box([x, 0, z1 + 0.42], t0, 0.18, 0.12, 0.16, H + 0.52);
    // 위 난간 + 박공
    balustrade(-6.6, z1 + 0.2, -3.6, z1 + 0.2, H + 0.98, { h: 0.8, B: plasterB, step: 0.6 }); balustrade(3.6, z1 + 0.2, 6.6, z1 + 0.2, H + 0.98, { h: 0.8, B: plasterB, step: 0.6 });
    balustrade(-6.6, z0 - 0.2, -3.6, z0 - 0.2, H + 0.98, { h: 0.8, B: plasterB, step: 0.6 }); balustrade(3.6, z0 - 0.2, 6.6, z0 - 0.2, H + 0.98, { h: 0.8, B: plasterB, step: 0.6 });
    const py = H + 0.98, pw = 3.6, ph = 2.4;
    plasterB.box([0, 0, z], t0, pw * 2, d, 1.0, py);
    for (const [zf, sd] of [[z1 + 0.1, 1], [z0 - 0.1, -1]]) { plasterB.tri3([-pw, py + 1.0, zf], [pw, py + 1.0, zf], [0, py + 1.0 + ph, zf], [0, 0, sd]); }
    for (const s of [-1, 1]) kawaraB.quad([s * (pw + 0.3), py + 0.95, z0 - 0.3], [s * (pw + 0.3), py + 0.95, z1 + 0.3], [0, py + 1.05 + ph, z1 + 0.3], [0, py + 1.05 + ph, z0 - 0.3], [s * 0.6, 1, 0]);
    // 시계 (숫자 없는 눈금 시계)
    const ct = clockTex(), cm = new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xfff0d0, emissiveIntensity: 0.55, roughness: 0.5 });
    for (const [zf, ry] of [[z1 + 0.16, 0], [z0 - 0.16, Math.PI]]) { const c = new T.Mesh(new T.CircleGeometry(0.85, 40), cm); c.position.set(0, py + 1.85, zf); c.rotation.y = ry; scene.add(c); const rim = new T.Mesh(new T.TorusGeometry(0.88, 0.07, 6, 40), M.gold); rim.position.copy(c.position); rim.rotation.y = ry; scene.add(rim); }
    // 모서리 항아리 장식 + 문 등
    for (const s of [-1, 1]) for (const zz of [z0, z1]) { const u = new T.Mesh(new T.SphereGeometry(0.28, 12, 8), M.red); u.position.set(s * 6.3, H + 2.1, zz); scene.add(u); }
    for (const s of [-1, 1]) { sgLamp(s * 7.8, z1 + 1.2, 1.0); sgLamp(s * 7.8, z0 - 1.2, 1.0); }
    for (let x = -6; x <= 6; x += 1.5) glowPts.push(x, 0.3, z1 + 1.0);
    infoBox('kaminarimon', 0, 4, z, 14, 9, d + 1);
  }

  // ---------- 샵하우스 거리 (나카미세 자리): 2층 파스텔 상가 + 다섯 자 길 아케이드 ----------
  // (2026-12-15 마감 점검) 박공 방화벽: 지붕 경사를 따라 올라가는 오각 벽 (네모 벽이 지붕 위로 삐죽 나오던 것 · 계단진 박공 끝 정리)
  // axis 'z' = 벽면이 z = c 평면(옆으로 x 따라 단면), 'x' = 벽면이 x = c 평면(z 따라 단면). p0 → pr(용마루) → p1
  function gableParapet(B, axis, c, p0, pr, p1, yBase, yEave, yRidge, th = 0.3) {
    const P = (u, y, w) => (axis === 'z' ? [u, y, c + w] : [c + w, y, u]), nW = (s) => (axis === 'z' ? [0, 0, s] : [s, 0, 0]), nU = (s) => (axis === 'z' ? [s, 0, 0] : [0, 0, s]);
    for (const w of [-th / 2, th / 2]) { const n = nW(Math.sign(w)); const A = P(p0, yBase, w), Bq = P(p0, yEave, w), Cq = P(pr, yRidge, w), Dq = P(p1, yEave, w), Eq = P(p1, yBase, w); B.tri3(A, Bq, Cq, n); B.tri3(A, Cq, Dq, n); B.tri3(A, Dq, Eq, n); }
    B.quad(P(p0, yEave, -th / 2), P(pr, yRidge, -th / 2), P(pr, yRidge, th / 2), P(p0, yEave, th / 2), [0, 1, 0]);
    B.quad(P(pr, yRidge, -th / 2), P(p1, yEave, -th / 2), P(p1, yEave, th / 2), P(pr, yRidge, th / 2), [0, 1, 0]);
    B.quad(P(p0, yBase, -th / 2), P(p0, yEave, -th / 2), P(p0, yEave, th / 2), P(p0, yBase, th / 2), nU(Math.sign(p0 - pr)));
    B.quad(P(p1, yBase, -th / 2), P(p1, yEave, -th / 2), P(p1, yEave, th / 2), P(p1, yBase, th / 2), nU(Math.sign(p1 - pr)));
  }
  function sgShophouses() {
    const tz = [0, 1], segs = [[52, 76], [84, 92]], D = 3.6, A = 1.5, H1 = 3.6, H2 = 7.0, U4 = [[0, 0], [1, 0], [1, 1], [0, 1]];
    let ci = 0;
    for (const s of [-1, 1]) for (const [za, zb] of segs) {
      const xi = s * 5.6, xs = s * (5.6 + A), xo = s * (5.6 + D), n = Math.round((zb - za) / 4), uw = (zb - za) / n, zm = (za + zb) / 2, L = zb - za, nf = [-s, 0, 0];
      // 다섯 자 길 바닥 타일 · 천장
      tileFB.quad([xi, 0.04, za], [xs, 0.04, za], [xs, 0.04, zb], [xi, 0.04, zb], [0, 1, 0], [[0, 0], [A / 0.8, 0], [A / 0.8, L / 0.8], [0, L / 0.8]]);
      plasterB.quad([xi, H1 - 0.02, za], [xs, H1 - 0.02, za], [xs, H1 - 0.02, zb], [xi, H1 - 0.02, zb], [0, -1, 0]);
      for (let k = 0; k < n; k++) {
        const z0 = za + k * uw, z1 = z0 + uw, q = ci++ % 6;
        const ua = s < 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : U4;
        // 1층 가게 벽 (안쪽으로 들어감) · 2층 정면
        shopGB[q % 3].quad(s < 0 ? [xs, 0, z1] : [xs, 0, z0], s < 0 ? [xs, 0, z0] : [xs, 0, z1], s < 0 ? [xs, H1, z0] : [xs, H1, z1], s < 0 ? [xs, H1, z1] : [xs, H1, z0], nf, ua);
        shopUB[q].quad(s < 0 ? [xi, H1, z1] : [xi, H1, z0], s < 0 ? [xi, H1, z0] : [xi, H1, z1], s < 0 ? [xi, H2, z0] : [xi, H2, z1], s < 0 ? [xi, H2, z1] : [xi, H2, z0], nf, ua);
        // 가게 사이 칸막이 벽 + 지붕 위 방화벽
        plasterB.box([(xs + xo) / 2, 0, z0], [1, 0], D - A, 0.24, H1, 0);
        gableParapet(plasterB, 'z', z0, s * 5.22, s * (5.6 + D * 0.55), s * (5.6 + D + 0.26), H2 - 0.05, H2 + 0.36, H2 + 1.59);
      }
      gableParapet(plasterB, 'z', zb, s * 5.22, s * (5.6 + D * 0.55), s * (5.6 + D + 0.26), H2 - 0.05, H2 + 0.36, H2 + 1.59);
      plasterB.box([(xs + xo) / 2, 0, zb], [1, 0], D - A, 0.24, H1, 0);
      // 기둥 (아케이드) · 2층 바닥 보 · 처마 돌림띠
      for (let k = 0; k <= n; k++) { const zc = za + k * uw; stoneB.box([s * 5.82, 0, zc], [1, 0], 0.5, 0.5, 0.35, 0); plasterB.box([s * 5.82, 0, zc], [1, 0], 0.38, 0.38, H1, 0); plasterB.box([s * 5.82, 0, zc], [1, 0], 0.5, 0.5, 0.18, H1 - 0.3); circ(s * 5.82, zc, 0.26, H1 + 0.4); }
      plasterB.box([s * 5.7, 0, zm], tz, L + 0.2, 0.36, 0.34, H1 - 0.1);
      plasterB.box([s * 5.5, 0, zm], tz, L + 0.3, 0.5, 0.22, H2 - 0.2); plasterB.box([s * 5.45, 0, zm], tz, L + 0.4, 0.6, 0.12, H2 + 0.02);
      // 지붕 (앞 · 뒤 경사) + 박공 끝
      const yr = H2 + 1.35, xr = s * (5.6 + D * 0.55);
      kawaraB.quad([s * 5.3, H2 + 0.12, za - 0.12], [s * 5.3, H2 + 0.12, zb + 0.12], [xr, yr, zb + 0.12], [xr, yr, za - 0.12], [-s * 0.5, 1, 0]);
      kawaraB.quad([xr, yr, za - 0.12], [xr, yr, zb + 0.12], [s * (5.6 + D + 0.3), H2 + 0.12, zb + 0.12], [s * (5.6 + D + 0.3), H2 + 0.12, za - 0.12], [s * 0.5, 1, 0]);
      plasterB.box([s * (5.6 + D + 0.17), 0, zm], tz, L + 0.24, 0.26, 0.24, H2 - 0.12); // 뒤 처마 막이 (얇은 기와 밑이 보이던 것)
      for (const zE of [za, zb]) plasterB.tri3([xi, H2, zE], [xo, H2, zE], [xr, yr - 0.05, zE], [0, 0, zE === za ? -1 : 1]);
      // 뒷벽 · 옆벽 + 창
      plasterB.box([xo - s * 0.1, 0, zm], tz, L, 0.2, H2, 0);
      for (const zE of [za, zb]) plasterB.box([(xi + xo) / 2, 0, zE], [1, 0], D, 0.2, H2 - H1, H1);
      winRow(winB, xo + s * 0.02, zm, 'z', s, L - 1.6, 1.2, n, 0.9, 1.5); winRow(winB, xo + s * 0.02, zm, 'z', s, L - 1.6, 4.4, n * 2, 0.75, 1.6);
      obs(Math.min(xs, xo) - 0.05, Math.max(xs, xo) + 0.05, za - 0.15, zb + 0.15, H2 + 4);
      for (let z = za + 2; z < zb; z += 4) { LAMPS.push([s * 6.35, H1 - 0.35, z, 0.16]); glowPts.push(s * 6.35, H1 - 0.4, z); }
    }
    for (const [za, zb] of segs) for (let z = za + 1; z < zb; z += 2.4) for (const s of [-1, 1]) glowPts.push(s * 5.2, 0.25, z);
  }

  // ---------- 시계탑 정문 (오테몬 자리): 흰 식민지풍 2층 건물 + 가운데 아치 통로 + 시계탑 ----------
  function sgClockGate() {
    const t0 = [1, 0], { z0, z1, x1 } = TAM, P = 3.6, za = z0 + 1.6, zb = z1 - 1.6, zc = (za + zb) / 2, d = zb - za, H = 12;
    for (const s of [-1, 1]) {
      const xa = s * P, xb = s * x1, cx = (xa + xb) / 2, w = Math.abs(xb - xa);
      stoneB.box([cx, 0, zc], t0, w, d + 0.3, 1.1, 0); plasterB.box([cx, 0, zc], t0, w, d, H - 1.1, 1.1);
      plasterB.box([cx, 0, zc], t0, w + 0.3, d + 0.5, 0.35, 6.3); plasterB.box([cx, 0, zc], t0, w + 0.5, d + 0.9, 0.55, H - 0.2);
      const nb = Math.round(w / 3.0), bw = w / nb;
      for (let k = 0; k <= nb; k++) { const x = Math.min(xa, xb) + k * bw; for (const zf of [za - 0.12, zb + 0.12]) { plasterB.box([x, 0, zf], t0, 0.62, 0.3, H - 1.6, 1.1); plasterB.box([x, 0, zf], t0, 0.8, 0.4, 0.3, H - 0.75); } }
      for (const [zf, sd] of [[zb + 0.04, 1], [za - 0.04, -1]]) { winRow(winB, cx, zf, 'x', sd, w - bw, 2.0, nb, 1.4, 2.8); winRow(winB, cx, zf, 'x', sd, w - bw, 7.5, nb, 1.3, 2.7); }
      for (const xf of [xb + s * 0.04]) { winRow(winB, xf, zc, 'z', s, d - 2.4, 2.0, 3, 1.4, 2.8); winRow(winB, xf, zc, 'z', s, d - 2.4, 7.5, 3, 1.3, 2.7); }
      roofParts.push({ geo: roofGeo(w + 1.4, d + 1.6, 3.4, { ridge: w - d + 0.6, lift: 0 }), x: cx, y: H + 0.3, z: zc, mat: 'roofK' });
      obs(Math.min(xa, xb), Math.max(xa, xb), za - 0.5, zb + 0.5, H + 40);
    }
    // 통로 천장 + 아치
    darkB.box([0, 0, zc], t0, P * 2, d, 0.4, 6.2); granB.quad([-P, 0.03, z0], [P, 0.03, z0], [P, 0.03, z1], [-P, 0.03, z1], [0, 1, 0]);
    for (const [zf, sd] of [[zb + 0.05, 1], [za - 0.05, -1]]) {
      const r = P, ys = 6.6 - r, n = 14;
      for (let k = 0; k < n; k++) { const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n); beam(plasterB, [-Math.cos(a0) * r, ys + Math.sin(a0) * r + 0.05, zf], [-Math.cos(a1) * r, ys + Math.sin(a1) * r + 0.05, zf], 0.2); plasterB.quad([-Math.cos(a0) * r, ys + Math.sin(a0) * r, zf], [-Math.cos(a1) * r, ys + Math.sin(a1) * r, zf], [-Math.cos(a1) * r, 6.6, zf], [-Math.cos(a0) * r, 6.6, zf], [0, 0, sd]); }
    }
    obs(-P, P, za - 0.5, zb + 0.5, H + 40, 6.0);
    // 가운데 시계탑
    const tw = 9.2, td = d - 1.6, ty0 = 6.6, ty1 = 21;
    plasterB.box([0, 0, zc], t0, tw, td, ty1 - ty0, ty0);
    for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) plasterB.box([a * (tw / 2), 0, zc + b2 * (td / 2)], t0, 0.9, 0.9, ty1 - ty0 + 0.4, ty0);
    plasterB.box([0, 0, zc], t0, tw + 0.8, td + 0.8, 0.5, H - 0.2); plasterB.box([0, 0, zc], t0, tw + 0.9, td + 0.9, 0.6, ty1 - 0.2);
    for (const [zf, sd] of [[zc + td / 2 + 0.04, 1], [zc - td / 2 - 0.04, -1]]) winRow(winB, 0, zf, 'x', sd, tw - 3, 13.2, 2, 1.2, 2.4);
    const ct = clockTex(), cm = new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xfff0d0, emissiveIntensity: 0.6, roughness: 0.5 });
    for (const [px, pz, ry] of [[0, zc + td / 2 + 0.06, 0], [0, zc - td / 2 - 0.06, Math.PI], [tw / 2 + 0.06, zc, Math.PI / 2], [-tw / 2 - 0.06, zc, -Math.PI / 2]]) { const c = new T.Mesh(new T.CircleGeometry(1.7, 48), cm); c.position.set(px, 18.0, pz); c.rotation.y = ry; scene.add(c); const rim = new T.Mesh(new T.TorusGeometry(1.75, 0.12, 6, 48), M.gold); rim.position.copy(c.position); rim.rotation.y = ry; scene.add(rim); }
    // 팔각 종루 + 구리 돔 + 첨탑
    const by = ty1 + 0.4, R8 = 3.1, ch = 3.4;
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, ch, 10), M.red); c.position.set(Math.cos(a) * R8, by + ch / 2, zc + Math.sin(a) * R8); scene.add(c); }
    { const b = new T.Mesh(new T.CylinderGeometry(R8 + 0.5, R8 + 0.5, 0.5, 8), M.red); b.position.set(0, by + ch + 0.25, zc); b.rotation.y = Math.PI / 8; scene.add(b); const fl = new T.Mesh(new T.CylinderGeometry(R8 + 0.3, R8 + 0.3, 0.3, 8), M.red); fl.position.set(0, by + 0.1, zc); fl.rotation.y = Math.PI / 8; scene.add(fl);
      const dm = new T.Mesh(new T.SphereGeometry(R8 + 0.1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.copper); dm.scale.y = 1.15; dm.position.set(0, by + ch + 0.5, zc); dm.castShadow = true; scene.add(dm);
      const lt = new T.Mesh(new T.CylinderGeometry(0.55, 0.7, 1.6, 8), M.red); lt.position.set(0, by + ch + 0.5 + (R8 + 0.1) * 1.15 + 0.6, zc); scene.add(lt);
      const sp = new T.Mesh(new T.ConeGeometry(0.4, 2.6, 8), M.copper); sp.position.set(0, lt.position.y + 2.0, zc); scene.add(sp);
      const lamp = new T.Mesh(new T.CylinderGeometry(R8 - 0.4, R8 - 0.4, ch - 0.4, 16), new T.MeshBasicMaterial({ color: 0xffd9a0 })); lamp.position.set(0, by + ch / 2, zc); scene.add(lamp);
      LAY.sgTowerTop = sp.position.y + 1.3; }
    plaque({ add: (m) => scene.add(m) }, TXT2.otemon, 0, 8.4, zc + td / 2 + 0.08, 0, 5.4, { w: 1024, h: 240, bg: '#1d3a34' });
    for (const s of [-1, 1]) { sgLamp(s * (P + 1.6), zb + 1.6, 1.05); sgLamp(s * (P + 1.6), za - 1.6, 1.05); }
    for (let x = -24; x <= 24; x += 2) glowPts.push(x, 0.5, zb + 1.2);
    for (let x = -24; x <= 24; x += 3) glowPts.push(x, H + 0.9, zb + 0.6);
    infoBox('otemon', 0, H + 5, zc, x1 * 2, 12, d);
  }

  // ---------- 가든 울타리 (성 안뜰 담 자리): 화강암 기단 + 생울타리 + 흰 기둥 · 쇠 대문 ----------
  function sgFence() {
    const t0 = [1, 0], th = FC.th, BH = 2.2, h = th / 2;
    const wall = (x0, x1, z0, z1) => {
      if (x1 - x0 < 0.3 || z1 - z0 < 0.3) return;
      const vert = x1 - x0 < z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = vert ? z1 - z0 : x1 - x0, t = vert ? [0, 1] : t0;
      stoneB.box([cx, 0, cz], t, L, 1.5, 0.6, 0); hedgeB.box([cx, 0, cz], t, L - 0.2, 1.2, 1.7, 0.6);
      const n = Math.max(1, Math.round(L / 6));
      for (let k = 0; k <= n; k++) { const u = -L / 2 + (k * L) / n, x = vert ? cx : cx + u, z = vert ? cz + u : cz; plasterB.box([x, 0, z], t0, 0.7, 0.7, 2.7, 0); plasterB.box([x, 0, z], t0, 0.9, 0.9, 0.2, 2.7); if (k % 2 === 0) { LAMPS.push([x, 3.12, z, 0.17]); glowPts.push(x, 3.12, z); } }
      obs(x0 - 0.45, x1 + 0.45, z0 - 0.45, z1 + 0.45, BH + 2.6);
    };
    const [g0, g1] = FC.sideGate, NG = FC.northGate;
    for (const s of [-1, 1]) { const x = s * FC.x; wall(x - h, x + h, g1 + 0.6, FC.z1 + 1.0); wall(x - h, x + h, FC.z0 + 0.8, g0 - 0.6); wall(Math.min(s * TAM.x1, s * (FC.x - 0.8)), Math.max(s * TAM.x1, s * (FC.x - 0.8)), FC.z1 + 1.0 - h, FC.z1 + 1.0 + h); }
    wall(-FC.x + 0.8, -NG - 1.4, FC.z0 - h, FC.z0 + h); wall(NG + 1.4, FC.x - 0.8, FC.z0 - h, FC.z0 + h);
    // 옆문: 흰 문기둥 + 닫힌 쇠창살 대문
    for (const s of [-1, 1]) {
      const x = s * FC.x, zc = (g0 + g1) / 2, L = g1 - g0;
      for (const e of [g0 - 0.3, g1 + 0.3]) { plasterB.box([x, 0, e], t0, 1.0, 1.0, 3.4, 0); plasterB.box([x, 0, e], t0, 1.2, 1.2, 0.25, 3.4); LAMPS.push([x, 3.95, e, 0.24]); glowPts.push(x, 3.95, e); circ(x, e, 0.7, 5); }
      for (let zz = g0 + 0.15; zz < g1; zz += 0.22) ironB.box([x, 0, zz], t0, 0.05, 0.05, 2.6 + 0.35 * Math.sin(((zz - g0) / L) * Math.PI), 0.1);
      for (const y of [0.3, 1.4, 2.5]) ironB.box([x, 0, zc], [0, 1], L, 0.07, 0.07, y);
      obs(x - 0.6, x + 0.6, g0, g1, 8);
    }
    // 북문: 큰 흰 문기둥 2 + 쇠 아치 (열린 통로, 바닷가로)
    {
      const z = FC.z0;
      for (const s of [-1, 1]) { const x = s * (NG + 0.7); stoneB.box([x, 0, z], t0, 1.7, 1.7, 0.5, 0); plasterB.box([x, 0, z], t0, 1.4, 1.4, 4.3, 0.5); plasterB.box([x, 0, z], t0, 1.7, 1.7, 0.3, 4.8); LAMPS.push([x, 5.45, z, 0.3]); glowPts.push(x, 5.45, z); obs(x - 0.85, x + 0.85, z - 0.85, z + 0.85, 12); }
      const n = 12; for (let k = 0; k < n; k++) { const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n); beam(ironB, [-Math.cos(a0) * NG, 4.8 + Math.sin(a0) * 1.4, z], [-Math.cos(a1) * NG, 4.8 + Math.sin(a1) * 1.4, z], 0.07); }
      granB.quad([-NG, 0.025, z - 2.4], [NG, 0.025, z - 2.4], [NG, 0.025, z + 2.4], [-NG, 0.025, z + 2.4], [0, 1, 0]);
    }
    // 모서리 흰 기둥 + 항아리
    for (const sx of [-1, 1]) for (const z of [FC.z0, FC.z1 + 1.0]) { const x = sx * FC.x; stoneB.box([x, 0, z], t0, 2.0, 2.0, 0.6, 0); plasterB.box([x, 0, z], t0, 1.6, 1.6, 3.2, 0.6); plasterB.box([x, 0, z], t0, 1.9, 1.9, 0.25, 3.8); const u = new T.Mesh(new T.SphereGeometry(0.45, 14, 10), M.red); u.position.set(x, 4.45, z); u.scale.y = 1.2; scene.add(u); obs(x - 1.1, x + 1.1, z - 1.1, z + 1.1, 8); }
    // 가운데 길 + 가로등 줄
    pavB.quad([-2.4, 0.035, -28.7], [2.4, 0.035, -28.7], [2.4, 0.035, FC.z1], [-2.4, 0.035, FC.z1], [0, 1, 0]);
    for (let z = 18; z >= -22; z -= 10) for (const s of [-1, 1]) sgLamp(s * 6.5, z, 1.0);
    // 뒤뜰: 난초 정자 (팔각 흰 정자 + 유리 돔) + 바위
    sgGazebo(0, -93.5, 2.9);
    for (const [x, z, r] of [[-6.5, -95, 1.1], [6.8, -94, 0.9], [-4.5, -90, 0.6], [5, -90.5, 0.7]]) { rockLumps.push([x, z, r]); circ(x, z, r * 1.1, r * 2); }
  }
  function sgGazebo(x, z, R) {
    const t0 = [1, 0], ch = 3.2;
    meshAdd(new T.CylinderGeometry(R + 0.6, R + 0.8, 0.4, 8), M.stone, x, 0.2, z).rotation.y = Math.PI / 8;
    FLOORS.push({ k: 'circle', x, z, r: (R + 0.6) * Math.cos(Math.PI / 8) + 0.06, y: 0.4, tp: (R + 0.6) * (1 - Math.cos(Math.PI / 8)) - 0.06 }); // (2026-12-15 점검 수정) 팔각 단의 안쪽 반지름: 가장자리(꼭짓점 사이)에서 40cm 떠 있던 것
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const cx = x + Math.cos(a) * R, cz = z + Math.sin(a) * R; plasterB.box([cx, 0, cz], t0, 0.28, 0.28, ch, 0.4); circ(cx, cz, 0.2, ch + 1); }
    const ring = new T.Mesh(new T.TorusGeometry(R, 0.18, 6, 8), M.steelW); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 8; ring.position.set(x, ch + 0.45, z); scene.add(ring);
    const dm = new T.Mesh(new T.SphereGeometry(R + 0.2, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.domeGlass); dm.position.set(x, ch + 0.5, z); dm.scale.y = 0.75; scene.add(dm);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, pts = []; for (let j = 0; j <= 8; j++) { const th = (j / 8) * (Math.PI / 2); pts.push(new T.Vector3(x + Math.cos(a) * Math.sin(th) * (R + 0.22), ch + 0.5 + Math.cos(th) * (R + 0.22) * 0.75, z + Math.sin(a) * Math.sin(th) * (R + 0.22))); } const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, 0.06, 5), M.steelW); scene.add(tb); }
    FLORA.push({ k: 'bands', zone: 'orchid', X: x, Z: z, y: 0.06, bands: [[R + 1.1, R + 1.85, 'gaz', 1, 1]] }); // (2026-12-17) 정자 둘레 꽃 띠 (sgFlora)
    for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = R + 0.9 + rnd() * 1.4; _fpX.push(x + Math.cos(a) * r, 0.35, z + Math.sin(a) * r, rnd() < 0.5 ? 1 : 0); }
    glowPts.push(x, ch - 0.3, z);
  }

  // ---------- 마리나 베이 세 타워 바깥 (천수각 바깥 자리) · 지역 좌표(FG) ----------
  function sgDomeShell(F, Y) {
    const t0 = [1, 0], hf = F.half, I = F.inner, h1 = F.h1, dw = F.door, dh = 4.6;
    fGlassW.box([0, 0, -(hf + I) / 2], t0, hf * 2, hf - I, h1, 0); fGlassW.box([-(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0); fGlassW.box([(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0);
    const zf = (hf + I) / 2;
    for (const s of [-1, 1]) fGlassW.box([(s * (dw + (hf - dw))) / 2, 0, zf], t0, hf - dw, hf - I, h1, 0);
    fGlassW.box([0, 0, zf], t0, dw * 2, hf - I, h1 - dh, dh);
    // 기단 (화강암) · 멀리언 · 가로대 · 윗 테
    for (const [cx, cz, t, L] of [[0, -hf - 0.2, t0, hf * 2 + 0.8], [-hf - 0.2, 0, [0, 1], hf * 2 + 0.8], [hf - 0.2 + 0.4, 0, [0, 1], hf * 2 + 0.8]]) fStone.box([cx, 0, cz], t, L, 0.5, 0.8, 0);
    for (const s of [-1, 1]) fStone.box([s * (dw + 0.3 + (hf - dw) / 2), 0, hf + 0.2], t0, hf - dw - 0.2, 0.5, 0.8, 0);
    const faces = [[[1, 0], 0, hf + 0.08], [[1, 0], 0, -hf - 0.08], [[0, 1], hf + 0.08, 0], [[0, 1], -hf - 0.08, 0]];
    for (const [t, ox, oz] of faces) {
      for (let u = -hf; u <= hf + 0.01; u += 1.5) { const x = t[0] ? u : ox, z = t[0] ? oz : u; if (oz > hf && Math.abs(u) < dw + 0.2) continue; fSteel.box([x, 0, z], t, 0.14, 0.22, h1 - 0.8, 0.8); }
      for (const y of [0.8, 3.4, 6.0, 8.6]) { if (oz > hf) { for (const s of [-1, 1]) fSteel.box([s * (dw + (hf - dw) / 2), 0, oz], t, hf - dw, 0.24, 0.12, y); if (y > dh) fSteel.box([0, 0, oz], t, dw * 2, 0.24, 0.12, y); continue; } fSteel.box([ox, 0, oz], t, hf * 2, 0.24, 0.12, y); }
    }
    for (const [t, ox, oz] of faces) fSteel.box([ox, 0, oz], t, hf * 2 + 0.4, 0.5, 0.5, h1 - 0.3);
    fSteel.box([0, 0, hf + 0.1], t0, dw * 2 + 0.6, 0.3, 0.3, dh); for (const s of [-1, 1]) fSteel.box([s * (dw + 0.15), 0, hf + 0.1], t0, 0.3, 0.3, dh, 0);
    // 현관 유리 차양 (흰 기둥 2)
    for (const s of [-1, 1]) { fSteel.box([s * 2.8, 0, hf + 2.6], t0, 0.3, 0.3, 4.9, 0); circ(LAY.FX + s * 2.8, LAY.FZ + hf + 2.6, 0.3, Y + 6, Y - 0.5); }
    fSteel.box([0, 0, hf + 1.4], t0, 6.6, 3.0, 0.22, 4.9);
    { const cg = new T.Mesh(new T.BoxGeometry(6.2, 0.06, 2.8), M.domeGlass); cg.position.set(0, 5.16, hf + 1.4); FG.add(cg); }
    // 지붕 정원 (포디움 위) + 세 타워 · 하늘 정원 (마리나 베이풍, 2026-12-13)
    { const rf = new T.Mesh(new T.PlaneGeometry(hf * 2, hf * 2), M.hedge); rf.rotation.x = -Math.PI / 2; rf.position.y = h1 + 0.03; FG.add(rf); }
    for (let a = -hf + 1; a <= hf - 1; a += 2.5) for (const [x, z] of [[a, hf - 0.4], [a, -hf + 0.4], [hf - 0.4, a], [-hf + 0.4, a]]) fGlow.push(x, h1 + 0.35, z);
    const mbsTop = sgMBS(F, Y);
    // 바닥 조명 · 현관 등
    for (let a = -hf; a <= hf; a += 3) for (const [x, z] of [[a, hf + 1.2], [a, -hf - 1.2], [hf + 1.2, a], [-hf - 1.2, a]]) if (!(z > hf && Math.abs(x) < 3.6)) fGlow.push(x, 0.5, z);
    for (const s of [-1, 1]) fGlow.push(s * 2.8, 4.7, hf + 2.6);
    LAY.keepTop = Y + mbsTop + 1;
  }

  // ---------- 슈퍼트리 숲 (오층탑 자리) ----------
  function supertree(x, z, H, R, hue) {
    meshAdd(new T.CylinderGeometry(2.5, 2.8, 0.7, 28), M.stone, x, 0.35, z); circ(x, z, 2.8, H, -1);
    FLORA.push({ k: 'ring', zone: 'grove', mix: 'grove' + (FLORA.filter((f) => f.zone === 'grove').length % 3), x, z, y: 0.715, r0: 1.78, r1: 2.36, s0: 1.55, s1: 2.46 }); // (2026-12-17) 받침 위 잔디 원판 대신 실사 화단 (sgFlora)
    const prof = [[1.7, 0.6], [1.25, 1.8], [0.95, H * 0.3], [0.85, H * 0.55], [1.0, H * 0.72], [R * 0.28, H - 1.4], [R * 0.3, H - 1.0]].map(([r, y]) => new T.Vector2(r, y));
    const vt = vgardenTex(); vt.repeat.set(3, Math.max(2, Math.round(H / 6)));
    const trunk = new T.Mesh(new T.LatheGeometry(prof, 24), new T.MeshStandardMaterial({ map: vt, roughness: 0.9, emissive: 0x200818, emissiveIntensity: 0.6 })); trunk.position.set(x, 0, z); trunk.castShadow = true; trunk.name = 't7-supertree'; scene.add(trunk);
    // 철골 갈비 (줄기를 감싸고 위로 퍼짐)
    const ribs = [];
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, pts = []; for (let j = 0; j <= 12; j++) { const t = j / 12, y = 0.6 + t * (H - 1.6), base = 0.95 + 0.75 * Math.pow(1 - Math.min(1, t * 3), 2) + (t > 0.65 ? Math.pow((t - 0.65) / 0.35, 1.6) * (R - 1.0) : 0), tw = a + t * 0.9; pts.push(new T.Vector3(Math.cos(tw) * (base + 0.12), y, Math.sin(tw) * (base + 0.12))); } ribs.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.07, 4)); }
    const canopy = [[0.3, 1.0], [0.55, 0.45], [0.8, 0.15], [1.0, 0]].map(([f, dy]) => new T.Vector2(R * f, H - dy));
    for (const [f, dy] of [[0.55, 0.45], [0.8, 0.15], [1.0, 0]]) { const tg = new T.TorusGeometry(R * f, f === 1 ? 0.14 : 0.08, 5, 48); tg.rotateX(Math.PI / 2); tg.translate(0, H - dy, 0); ribs.push(tg); }
    const rm = new T.Mesh(mergeSimple(ribs), new T.MeshStandardMaterial({ color: 0x3a2a40, roughness: 0.5, metalness: 0.5, emissive: 0x2a0a2a, emissiveIntensity: 0.7 })); rm.position.set(x, 0, z); scene.add(rm);
    const ctx = canopyTex(); ctx.repeat.set(2, 1);
    const cm = new T.MeshStandardMaterial({ map: ctx, emissiveMap: ctx, emissive: new T.Color().setHSL(hue, 0.85, 0.55), emissiveIntensity: 1.1, side: T.DoubleSide, roughness: 0.6, transparent: true, opacity: 0.92 });
    const cn = new T.Mesh(new T.LatheGeometry(canopy, 48), cm); cn.position.set(x, 0, z); cn.name = 't7-canopy'; scene.add(cn);
    SGT.canopies.push({ m: cm, hue, ph: rnd() * 6.28 });
    const gl = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; gl.push(x + Math.cos(a) * R, H + 0.1, z + Math.sin(a) * R); } for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; gl.push(x + Math.cos(a) * 1.3, 0.9, z + Math.sin(a) * 1.3); }
    const p = glowPoints(gl, 1.8, scene, 't7-st-glow'); if (p) p.material.color.setHSL(hue, 0.8, 0.7);
    for (let k = 0; k < 40; k++) { const a = rnd() * 6.283, r = 1.6 + rnd() * 0.8; _fpX.push(x + Math.cos(a) * r, 0.78, z + Math.sin(a) * r, rnd() < 0.5 ? 1 : 0); }
  }
  function sgSupertrees() {
    const GX = SGL.grove.x, GZ = SGL.grove.z, T5 = [[0, 0, 22, 6.4, 0.86], [10, -12, 17, 5.2, 0.76], [12, 10, 15, 4.6, 0.92], [-4, 14, 13, 4.2, 0.7], [20, -2, 12, 4.0, 0.62], [2, -18, 13, 4.2, 0.55], [-6, -8, 11, 3.6, 0.95]];
    for (const [x, z, H, R, hue] of T5) supertree(GX + x, GZ + z, H, R, hue);
    // (2026-12-13) 야자 잎이 슈퍼트리 · 공중 산책로에 파고들지 않게 비워 둘 자리
    LAY.keepOut = LAY.keepOut || []; for (const [x, z, , R] of T5) LAY.keepOut.push([GX + x, GZ + z, R]);
    // 공중 산책로 (가장 큰 두 나무 사이 · 장식)
    for (const [a, b] of [[[GX, GZ], [GX + 10, GZ - 12]], [[GX, GZ], [GX + 12, GZ + 10]]]) { const y = 11.5, n = 10;
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, sag = (t) => Math.sin(t * Math.PI) * -0.5; const pa = [a[0] + (b[0] - a[0]) * t0, y + sag(t0), a[1] + (b[1] - a[1]) * t0], pb = [a[0] + (b[0] - a[0]) * t1, y + sag(t1), a[1] + (b[1] - a[1]) * t1]; beam(steelB, pa, pb, 0.55); LAY.keepOut.push([pa[0], pa[2], 1.4]); for (const s of [-1, 1]) beam(steelB, [pa[0] + s * 0.75, pa[1] + 1.1, pa[2]], [pb[0] + s * 0.75, pb[1] + 1.1, pb[2]], 0.04); glowPts.push(pa[0], pa[1] - 0.4, pa[2]); } }
    signPost(GX - 14, GZ + 20, 0, 'pagoda');
    infoBox('pagoda', GX + 6, 10, GZ, 34, 22, 36);
  }

  // ---------- 연꽃 미술관 (금각사 자리, 연못 위) ----------
  // 2026-12-14 태현님 요청: 실사급으로 — 두께 있는 매끈한 꽃잎 껍질(흰 섬유유리 패널 · 이음선 · 끝으로 갈수록 오므라듦) + 아래에서 비추는 따뜻한 빛
  //   + 흰 화강암 받침 · 금 띠 + 둘레 반사 연못(물결 셰이더) + 꽃잎마다 바닥 조명 · 끝 빛 + 가운데 유리 원통(불빛 창)
  function sgLotus() {
    const X = SGL.lotus.x, Z = SGL.lotus.z;
    const panelT = canvasTex(512, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#e9e4da'); gr.addColorStop(0.5, '#f6f3ec'); gr.addColorStop(1, '#fbfaf6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const q = sgRng(907); for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${q() < 0.5 ? '255,255,255' : '190,184,172'},${0.04 + q() * 0.06})`; g.fillRect(q() * w, q() * h, 1 + q() * 3, 1 + q() * 3); }
      g.strokeStyle = 'rgba(150,142,128,.55)'; g.lineWidth = 2; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(150,142,128,.35)'; g.lineWidth = 1.5; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.fillStyle = 'rgba(120,112,100,.5)'; for (let y = 32; y < h; y += 64) for (let x = 64; x < w; x += 128) g.fillRect(x - 1.5, y - 1.5, 3, 3);
    });
    panelT.wrapS = panelT.wrapT = T.ClampToEdgeWrapping;
    // 아래 → 위로 옅어지는 따뜻한 바닥 조명 (emissive)
    const glowT = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#ffc888'); gr.addColorStop(0.18, '#c98a52'); gr.addColorStop(0.5, '#3a2a1c'); gr.addColorStop(0.85, '#1a1612'); gr.addColorStop(1, '#3a3026'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const pm = new T.MeshPhysicalMaterial({ map: panelT, color: 0xffffff, roughness: 0.3, metalness: 0.0, clearcoat: 0.7, clearcoatRoughness: 0.22, emissive: 0xffffff, emissiveMap: glowT, emissiveIntensity: 0.9, side: T.DoubleSide });
    // 꽃잎 10장: 두께 있는 껍질 (앞면 · 뒷면 · 옆 테두리), u = 길이 방향(아래 0 → 끝 1), v = 폭
    const N = 10, NU = 30, NV = 16, r = sgRng(23), P = [], UV = [], I = [];
    const tips = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + 0.2, Hh = 8.6 + 4.6 * Math.pow(Math.sin(i * 0.9 + 0.6), 2), ca = Math.cos(a), sa = Math.sin(a), lean = 3.0 + r() * 1.5;
      const at = (t, s) => { // 꽃잎 위 점 (가운데 면)
        const w = 2.7 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * t)), 0.7) * (1 - 0.45 * Math.pow(t, 1.6));
        const out = 2.3 + lean * Math.pow(t, 1.45) - 0.9 * Math.pow(Math.max(0, t - 0.82) / 0.18, 2) * 0.6; // 끝은 살짝 안으로 오므림
        const cup = -1.0 * s * s * (0.25 + 0.9 * t) * (1 - 0.3 * t);
        const y = 1.0 + Hh * (t + 0.06 * Math.sin(Math.PI * t));
        const rad = out + cup;
        return [X + ca * rad - sa * s * w, y, Z + sa * rad + ca * s * w];
      };
      const thick = (t) => 0.22 * (1 - 0.8 * t) + 0.03;
      const grid = []; for (let u = 0; u <= NU; u++) { const row = []; for (let v = 0; v <= NV; v++) row.push(at(u / NU, (v / NV) * 2 - 1)); grid.push(row); }
      // 각 점의 법선 (u · v 방향 차이의 외적)
      const nrm = (u, v) => { const A = grid[Math.min(NU, u + 1)][v], B = grid[Math.max(0, u - 1)][v], C = grid[u][Math.min(NV, v + 1)], D = grid[u][Math.max(0, v - 1)]; const du = [A[0] - B[0], A[1] - B[1], A[2] - B[2]], dv = [C[0] - D[0], C[1] - D[1], C[2] - D[2]]; const n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; const l = Math.hypot(...n) || 1; return n.map((x) => x / l); };
      const b0 = P.length / 3;
      for (const side of [1, -1]) for (let u = 0; u <= NU; u++) for (let v = 0; v <= NV; v++) { const p = grid[u][v], n = nrm(u, v), h = thick(u / NU) * 0.5 * side; P.push(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h); UV.push(v / NV, u / NU); }
      const L = (NU + 1) * (NV + 1), id = (s, u, v) => b0 + s * L + u * (NV + 1) + v;
      for (let u = 0; u < NU; u++) for (let v = 0; v < NV; v++) { I.push(id(0, u, v), id(0, u + 1, v), id(0, u, v + 1), id(0, u, v + 1), id(0, u + 1, v), id(0, u + 1, v + 1)); I.push(id(1, u, v), id(1, u, v + 1), id(1, u + 1, v), id(1, u, v + 1), id(1, u + 1, v + 1), id(1, u + 1, v)); }
      // 옆 테두리 (양쪽 가장자리 + 끝)
      for (let u = 0; u < NU; u++) for (const v of [0, NV]) I.push(id(0, u, v), id(1, u, v), id(0, u + 1, v), id(0, u + 1, v), id(1, u, v), id(1, u + 1, v));
      for (let v = 0; v < NV; v++) I.push(id(0, NU, v), id(1, NU, v), id(0, NU, v + 1), id(0, NU, v + 1), id(1, NU, v), id(1, NU, v + 1));
      const tp = grid[NU][NV >> 1]; tips.push(tp);
      // 바닥 조명 (꽃잎 밑) · 끝 빛
      const [bx, , bz] = grid[0][NV >> 1]; glowPts.push(bx + ca * 0.6, 1.15, bz + sa * 0.6); glowPts.push(tp[0], tp[1] + 0.25, tp[2]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new T.Mesh(g, pm); m.castShadow = true; m.receiveShadow = true; m.name = 't7-lotus'; scene.add(m);
    // 받침: 흰 화강암 원반 2단 + 금 띠 + 아래 빛 줄
    const granite = new T.MeshStandardMaterial({ map: M.marble?.map || null, color: 0xece6da, roughness: 0.35, metalness: 0.05, emissive: 0x2a2620, emissiveIntensity: 0.35 });
    const gold = new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.25, metalness: 0.9, emissive: 0x8a5c14, emissiveIntensity: 0.55 });
    meshAdd(new T.CylinderGeometry(3.6, 3.9, 1.0, 64), granite, X, 0.5, Z); meshAdd(new T.CylinderGeometry(3.1, 3.2, 0.25, 64), granite, X, 1.1, Z);
    { const tg = new T.TorusGeometry(3.62, 0.05, 6, 96); tg.rotateX(Math.PI / 2); meshAdd(tg, gold, X, 0.98, Z, scene, false); const t2 = new T.TorusGeometry(3.88, 0.035, 6, 96); t2.rotateX(Math.PI / 2); meshAdd(t2, new T.MeshBasicMaterial({ color: 0xffd49a }), X, 0.12, Z, scene, false); }
    // 가운데 유리 원통 (불빛 창) + 금 테
    { const cyl = meshAdd(new T.CylinderGeometry(2.0, 2.0, 2.6, 40, 1, true), new T.MeshStandardMaterial({ color: 0x1b2a33, roughness: 0.08, metalness: 0.6, emissive: 0xffd8a0, emissiveIntensity: 0.55, transparent: true, opacity: 0.85, side: T.DoubleSide }), X, 2.5, Z); cyl.name = 't7-lotus-core';
      for (const y of [1.22, 3.8]) { const tg = new T.TorusGeometry(2.02, 0.06, 6, 64); tg.rotateX(Math.PI / 2); meshAdd(tg, gold, X, y, Z, scene, false); }
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; meshAdd(new T.BoxGeometry(0.06, 2.6, 0.06), gold, X + Math.cos(a) * 2.03, 2.5, Z + Math.sin(a) * 2.03, scene, false); } }
    // 둘레 반사 연못 (물결 셰이더) + 화강암 테두리
    { const pg = new T.RingGeometry(3.9, 7.4, 96); pg.rotateX(-Math.PI / 2); const pool = meshAdd(pg, sgPondMat({ deep: 0x03161c, bot: 0x1e2824, depth: 0.8, abs: 2.0, lum: 0.05, scale: 1.4, amp: 0.05, caus: 0.4 }), X, 0.16, Z, scene, false); pool.name = 't7-lotus-pool'; pool.receiveShadow = true;
      const rg = new T.TorusGeometry(7.55, 0.22, 8, 120); rg.rotateX(Math.PI / 2); meshAdd(rg, granite, X, 0.2, Z);
      const rb = new T.CylinderGeometry(7.75, 7.8, 0.3, 120, 1, true); meshAdd(rb, granite, X, 0.05, Z, scene, false); }
    circ(X, Z, 7.8, 16, -2);
    for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; glowPts.push(X + Math.cos(a) * 7.55, 0.5, Z + Math.sin(a) * 7.55); }
    infoBox('kinkaku', X, 6, Z, 16, 14, 16);
  }


  // ---------- 대관람차 (2026-12-14 태현님 요청: 고급 디자인 + 테마2처럼 가까이 가서 타기) ----------
  // 진주빛 흰 강철 삼각 트러스 테 + 금 띠 · 케이블 바퀴살 + 빛 · 금 허브(별) / 테 바깥에 단 유리 캡슐 28개(늘 수평, 금 테 · 남색 바닥 · 의자 · 천장 등)
  // 남색 대리석 승강장(금 테두리 · 금 난간 · 게이트 · 가로등), 앞뒤 A자 다리(금 고리), 탈 때는 캡슐 안 1인칭 (끌어서 둘러보기)
  function sgFlyer() {
    const CX = SGL.wheel.x, CZ = SGL.wheel.z, R = 14, HY = 18, NP = 28, CR = 1.25, CL = 2.6, CO = 1.7, RO = R + CO, PY = 0.9;
    const pearl = M.steelW;
    const goldW = new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.25, metalness: 0.9, emissive: 0x8a5c14, emissiveIntensity: 0.55 });
    const tube = (arr, a, b, r, seg = 6, r2 = r) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() || 1e-3; const g = new T.CylinderGeometry(r2, r, L, seg, 1, true); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); g.translate(a[0], a[1], a[2]); arr.push(g); };
    const W = new T.Group(); W.position.set(CX, HY, CZ); W.name = 't7-wheel'; scene.add(W);
    // --- 도는 바퀴: 삼각 트러스 테 (앞뒤 바깥 고리 + 안쪽 고리 + 가로대 · 지그재그 사선)
    const wp = [], wg = [], RI = R - 1.2, NT = 84;
    for (const zz of [-0.9, 0.9]) { const tg = new T.TorusGeometry(R, 0.2, 8, 168); tg.translate(0, 0, zz); wp.push(tg); }
    wp.push(new T.TorusGeometry(RI, 0.17, 8, 168));
    for (let k = 0; k < NT; k++) {
      const a = (k / NT) * Math.PI * 2, a2 = ((k + 0.5) / NT) * Math.PI * 2, a3 = ((k + 1) / NT) * Math.PI * 2;
      const O = (ang, zz) => [Math.cos(ang) * R, Math.sin(ang) * R, zz], I = (ang) => [Math.cos(ang) * RI, Math.sin(ang) * RI, 0];
      tube(wp, O(a, -0.9), O(a, 0.9), 0.06, 5);
      for (const zz of [-0.9, 0.9]) { tube(wp, O(a, zz), I(a2), 0.05, 4); tube(wp, I(a2), O(a3, zz), 0.05, 4); }
      if (k % 3 === 0) for (const zz of [-0.9, 0.9]) { const s = new T.CylinderGeometry(0.3, 0.3, 0.22, 10); s.rotateX(Math.PI / 2); s.translate(Math.cos(a) * R, Math.sin(a) * R, zz); wg.push(s); }
    }
    { const t1 = new T.TorusGeometry(R + 0.24, 0.07, 6, 168); wg.push(t1); const t2 = new T.TorusGeometry(RI - 0.2, 0.06, 6, 168); wg.push(t2); }
    // 케이블 바퀴살 (허브 앞뒤 테에서 안쪽 고리로, 엇갈려 감)
    const NS = 32, FL = 1.75, FZ = 1.75;
    for (const zz of [-FZ, FZ]) for (let k = 0; k < NS; k++) { const a = (k / NS) * Math.PI * 2, b = a + (zz > 0 ? 0.12 : -0.12); tube(wp, [Math.cos(b) * FL, Math.sin(b) * FL, zz], [Math.cos(a) * RI, Math.sin(a) * RI, 0], 0.035, 4); }
    // 허브: 진주 원통 + 금 테두리 원반 · 금 뚜껑 · 별
    { const h = new T.CylinderGeometry(1.5, 1.5, 3.4, 24); h.rotateX(Math.PI / 2); wp.push(h);
      for (const zz of [-FZ, FZ]) { const f = new T.CylinderGeometry(2.0, 2.0, 0.16, 32); f.rotateX(Math.PI / 2); f.translate(0, 0, zz); wg.push(f); const c = new T.CylinderGeometry(0.9, 1.1, 0.5, 24); c.rotateX(Math.PI / 2); c.translate(0, 0, zz * 1.14); wg.push(c); } }
    const wm = new T.Mesh(mergeSimple(wp), pearl); wm.castShadow = true; wm.name = 't7-wheel-truss'; W.add(wm);
    const wgm = new T.Mesh(mergeSimple(wg), goldW); wgm.name = 't7-wheel-gold'; W.add(wgm);
    { const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 0.42 : 1.0; if (k) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const sg = new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 });
      const sm = new T.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc860, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.3 });
      for (const s of [-1, 1]) { const m = new T.Mesh(sg, sm); m.position.z = s * (FZ * 1.14 + 0.28); if (s < 0) m.rotation.y = Math.PI; m.name = 't7-wheel-star'; W.add(m); } }
    // 빛: 테 두 줄 + 바퀴살 별빛
    { const rim = []; for (let k = 0; k < 140; k++) { const a = (k / 140) * Math.PI * 2; for (const zz of [-1.0, 1.0]) rim.push(Math.cos(a) * (R + 0.05), Math.sin(a) * (R + 0.05), zz); }
      SGT.rimPts = glowPoints(rim, 0.85, W, 't7-wheel-leds'); if (SGT.rimPts) SGT.rimPts.material.color.setHex(0x9fd8ff);
      const sp = []; for (const zz of [-FZ, FZ]) for (let k = 0; k < NS; k += 2) { const a = (k / NS) * Math.PI * 2, b = a + (zz > 0 ? 0.12 : -0.12); for (let q = 1; q <= 5; q++) { const u = q / 6; sp.push(Math.cos(b) * FL * (1 - u) + Math.cos(a) * RI * u, Math.sin(b) * FL * (1 - u) + Math.sin(a) * RI * u, zz * (1 - u)); } }
      SGT.spokePts = glowPoints(sp, 0.5, W, 't7-wheel-spoke-leds'); if (SGT.spokePts) { SGT.spokePts.material.color.setHex(0xffe0a8); SGT.spokePts.material.opacity = 0.75; } }
    // --- 캡슐 (늘 수평, 인스턴스): 유리 · 금 테 · 남색 바닥/의자 · 천장 등 · 테에 거는 받침
    const IM = (geo, mat, name, order) => { const m = new T.InstancedMesh(geo, mat, NP); m.name = name; m.frustumCulled = false; if (order) m.renderOrder = order; scene.add(m); return m; };
    const glassG = new T.CapsuleGeometry(CR, CL, 6, 24); glassG.rotateX(Math.PI / 2);
    const glassM = new T.MeshStandardMaterial({ color: 0xd6f1ff, roughness: 0.05, metalness: 0.85, emissive: 0x3d6f96, emissiveIntensity: 0.32, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide });
    const fr = []; { const t0 = new T.TorusGeometry(CR + 0.1, 0.09, 8, 40); fr.push(t0); for (const zz of [-CL / 2, CL / 2]) { const t = new T.TorusGeometry(CR + 0.015, 0.045, 6, 40); t.translate(0, 0, zz); fr.push(t); }
      const kb = new T.BoxGeometry(0.3, 0.1, CL + 0.8); kb.translate(0, -CR - 0.02, 0); fr.push(kb); const tb = new T.BoxGeometry(0.16, 0.08, CL + 0.4); tb.translate(0, CR + 0.01, 0); fr.push(tb); }
    const inG = []; { const fl = new T.CylinderGeometry(1, 1, 0.06, 28); fl.scale(0.78, 1, 2.0); fl.translate(0, -0.95, 0); inG.push(fl); const bn = new T.BoxGeometry(0.42, 0.4, 1.7); bn.translate(0, -0.72, 0); inG.push(bn); }
    const lgG = new T.BoxGeometry(0.46, 0.03, 2.2); lgG.translate(0, 1.12, 0);
    const brG = []; for (const zz of [-0.9, 0.9]) { const c = new T.CylinderGeometry(0.11, 0.14, CO - CR + 0.2, 8); c.translate(0, (CO - CR + 0.2) / 2 - 0.1, zz); brG.push(c); }
    SGT.pods = IM(glassG, glassM, 't7-pods', 6);
    SGT.podParts = [IM(mergeSimple(fr), goldW, 't7-pod-frame'), IM(mergeSimple(inG), new T.MeshStandardMaterial({ color: 0x1b2c5a, roughness: 0.8, emissive: 0x0d1838, emissiveIntensity: 0.7 }), 't7-pod-inside'), IM(lgG, new T.MeshBasicMaterial({ color: 0xffe2b0 }), 't7-pod-light')];
    SGT.podBr = IM(mergeSimple(brG), pearl, 't7-pod-mount');
    SGT.podAng.length = 0; for (let k = 0; k < NP; k++) SGT.podAng.push((k / NP) * Math.PI * 2 - Math.PI / 2);
    SGT.wAng = 0; SGT.wT = null;
    const podPos = (k, out = new T.Vector3()) => { const a = SGT.podAng[k] + SGT.wAng; return out.set(CX + Math.cos(a) * RO, HY + Math.sin(a) * RO, CZ); };
    // 탄 캡슐 안쪽 꾸밈 (탈 때만 보임): 금 손잡이 고리 · 벨벳 방석 · 천장 금 별
    const cabin = new T.Group(); cabin.name = 't7-wheel-cabin'; cabin.visible = false; scene.add(cabin);
    { const hr = new T.TorusGeometry(1, 0.03, 6, 48); hr.rotateX(Math.PI / 2); hr.scale(0.7, 1, 1.78); const hm = new T.Mesh(hr, goldW); hm.position.y = -0.2; cabin.add(hm);
      const cu = new T.Mesh(new T.BoxGeometry(0.46, 0.07, 1.74), new T.MeshStandardMaterial({ color: 0x23356e, roughness: 0.95, emissive: 0x101c40, emissiveIntensity: 0.6 })); cu.position.y = -0.49; cabin.add(cu);
      for (const zz of [-0.8, 0.8]) { const p = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 1.0, 6), goldW); p.position.set(0, -0.45, zz * 1.6); cabin.add(p); } }
    SGT.wheel = { W, CX, CZ, R, HY, RO, NP, PY, podPos, cabin };
    // --- 받침: 앞뒤 A자 다리 (진주 흰 관 + 금 고리) · 축 · 받침돌
    const st = [], sg2 = [];
    { const ax = new T.CylinderGeometry(0.6, 0.6, 6.2, 18); ax.rotateX(Math.PI / 2); ax.translate(CX, HY, CZ); st.push(ax); }
    for (const zs of [-1, 1]) {
      const top = [CX, HY, CZ + zs * 2.9];
      for (const s of [-1, 1]) { const ft = [CX + s * 6, 0.8, CZ + zs * 5.4]; tube(st, ft, top, 0.36, 12, 0.55);
        const cl = new T.CylinderGeometry(0.72, 0.72, 0.4, 16); cl.translate(ft[0], 1.0, ft[2]); sg2.push(cl);
        navyB.box([ft[0], 0, ft[2]], [1, 0], 1.7, 1.7, 0.8, 0); gtB.box([ft[0], 0, ft[2]], [1, 0], 1.84, 1.84, 0.08, 0.8); circ(ft[0], ft[2], 1.0, 3); }
      for (const y of [6.5, 11.5]) { const u = (y - 0.8) / (HY - 0.8), xs = 6 * (1 - u), zz = CZ + zs * (5.4 + (2.9 - 5.4) * u); tube(st, [CX - xs, y, zz], [CX + xs, y, zz], 0.2, 8); const g = new T.CylinderGeometry(0.3, 0.3, 0.3, 12); g.rotateZ(Math.PI / 2); g.translate(CX, y, zz); sg2.push(g); }
      const bh = new T.CylinderGeometry(1.05, 1.05, 0.7, 20); bh.rotateX(Math.PI / 2); bh.translate(CX, HY, CZ + zs * 2.9); sg2.push(bh);
    }
    { const m = new T.Mesh(mergeSimple(st), pearl); m.castShadow = true; m.name = 't7-wheel-legs'; scene.add(m); const g = new T.Mesh(mergeSimple(sg2), goldW); g.name = 't7-wheel-legs-gold'; scene.add(g); }
    // --- 승강장: 남색 대리석 단 + 금 테두리 · 탈 자리 빛 줄 · 금 난간 · 서쪽 계단 + 게이트 · 가로등
    const PX0 = CX - 10, PX1 = CX + 10, PZ = 3.6;
    navyB.box([CX, 0, CZ], [1, 0], PX1 - PX0, PZ * 2, PY, 0);
    for (const s of [-1, 1]) { gtB.box([CX, 0, CZ + s * (PZ - 0.04)], [1, 0], PX1 - PX0 + 0.1, 0.1, 0.06, PY - 0.03); gtB.box([CX + s * 10, 0, CZ], [1, 0], 0.1, PZ * 2, 0.06, PY - 0.03); }
    for (const s of [-1, 1]) { gtB.box([CX, 0, CZ + s * (PZ - 0.55)], [1, 0], PX1 - PX0 - 1.1, 0.08, 0.012, PY); gtB.box([CX + s * 9.45, 0, CZ], [1, 0], 0.08, PZ * 2 - 1.1, 0.012, PY); }
    for (const s of [-1, 1]) ledB.box([CX, 0, CZ + s * 2.75], [1, 0], 7, 0.06, 0.012, PY); // 캡슐이 서는 자리 표시
    ledB.box([CX, 0, CZ + PZ + 0.005], [1, 0], PX1 - PX0, 0.02, 0.04, PY - 0.2); ledB.box([CX, 0, CZ - PZ - 0.005], [1, 0], PX1 - PX0, 0.02, 0.04, PY - 0.2);
    FLOORS.push({ k: 'rect', x0: PX0, x1: PX1, z0: CZ - PZ, z1: CZ + PZ, y: PY });
    // 서쪽 계단 4칸
    { const n = 4, run = 0.45, rise = PY / n, xs = PX0 - n * run, sw = 2.4;
      for (let k = 0; k < n; k++) { const xa = xs + k * run, h = (k + 1) * rise; navyB.box([(xa + PX0) / 2, 0, CZ], [1, 0], PX0 - xa, sw * 2, h, 0); gtB.box([xa + 0.035, 0, CZ], [1, 0], 0.07, sw * 2, 0.035, h - 0.012); ledB.box([xa - 0.004, 0, CZ], [1, 0], 0.012, sw * 2 - 0.2, 0.03, h - 0.075); }
      FLOORS.push({ k: 'rampX', x0: xs, x1: PX0, z0: CZ - sw, z1: CZ + sw, y0: 0, y1: PY, st: n, sc: 1 });
      for (const s of [-1, 1]) { navyB.box([(xs + PX0) / 2, 0, CZ + s * (sw + 0.3)], [1, 0], PX0 - xs, 0.6, PY + 0.4, 0); gtB.box([(xs + PX0) / 2, 0, CZ + s * (sw + 0.3)], [1, 0], PX0 - xs + 0.04, 0.64, 0.05, PY + 0.4); obs(xs, PX0, CZ + s * (sw + 0.3) - 0.3, CZ + s * (sw + 0.3) + 0.3, PY + 1); } }
    // 금 난간 (북 · 남 · 동, 서쪽은 계단 자리 비움)
    { const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), np = Math.max(1, Math.round(L / 1.25)), dx = (bx - ax) / L, dz = (bz - az) / L;
        for (const y of [PY + 0.55, PY + 1.02]) beam(gtB, [ax, y, az], [bx, y, bz], y > PY + 1 ? 0.045 : 0.025);
        for (let k = 0; k <= np; k++) { const x = ax + (bx - ax) * k / np, z = az + (bz - az) * k / np; gtB.box([x, 0, z], [dx, dz], 0.06, 0.06, 1.02, PY); }
        obs(Math.min(ax, bx) - 0.12, Math.max(ax, bx) + 0.12, Math.min(az, bz) - 0.12, Math.max(az, bz) + 0.12, PY + 1.2); };
      const e = 0.2; rail(PX0 + e, CZ - PZ + e, PX1 - e, CZ - PZ + e); rail(PX0 + e, CZ + PZ - e, PX1 - e, CZ + PZ - e); rail(PX1 - e, CZ - PZ + e, PX1 - e, CZ + PZ - e);
      rail(PX0 + e, CZ - PZ + e, PX0 + e, CZ - 2.75); rail(PX0 + e, CZ + 2.75, PX0 + e, CZ + PZ - e); }
    // 게이트 (서쪽 계단 위): 남색 기둥 + 금 갓 · 금 아치 보 · 별 (캡슐 지나는 높이보다 낮게)
    { const gx = PX0 + 0.6, gh = 2.85;
      for (const s of [-1, 1]) { navyB.box([gx, 0, CZ + s * 2.95], [1, 0], 0.55, 0.55, gh, PY); gtB.box([gx, 0, CZ + s * 2.95], [1, 0], 0.68, 0.68, 0.1, PY + gh); gtB.box([gx, 0, CZ + s * 2.95], [1, 0], 0.68, 0.68, 0.12, PY); glowPts.push(gx, PY + gh + 0.35, CZ + s * 2.95); obs(gx - 0.3, gx + 0.3, CZ + s * 2.95 - 0.3, CZ + s * 2.95 + 0.3, PY + gh); }
      gtB.box([gx, 0, CZ], [0, 1], 6.45, 0.22, 0.22, PY + gh - 0.32); navyB.box([gx, 0, CZ], [0, 1], 6.2, 0.18, 0.4, PY + gh - 0.75);
      for (let k = 0; k < 9; k++) glowPts.push(gx - 0.15, PY + gh - 0.55, CZ - 2.4 + k * 0.6);
      const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 0.16 : 0.38; if (k) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const st2 = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), new T.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc860, emissiveIntensity: 1.3, metalness: 0.6, roughness: 0.3 }));
      st2.position.set(gx - 0.13, PY + gh - 0.55, CZ); st2.rotation.y = -Math.PI / 2; st2.name = 't7-wheel-gate-star'; scene.add(st2); }
    // 가로등 (승강장 네 귀퉁이): 금 기둥 + 빛 구슬
    { const gl = []; for (const x of [PX0 + 0.7, PX1 - 0.7]) for (const s of [-1, 1]) { const z = CZ + s * (PZ - 0.7);
        gtB.box([x, 0, z], [1, 0], 0.12, 0.12, 2.5, PY); gtB.box([x, 0, z], [1, 0], 0.36, 0.36, 0.14, PY); const g = new T.SphereGeometry(0.24, 14, 10); g.translate(x, PY + 2.72, z); gl.push(g); glowPts.push(x, PY + 2.72, z); obs(x - 0.15, x + 0.15, z - 0.15, z + 0.15, PY + 2.8); }
      const m = new T.Mesh(mergeSimple(gl), new T.MeshBasicMaterial({ color: 0xfff1d6 })); m.name = 't7-wheel-lamps'; scene.add(m); }
    lmKeep(PX0 - 3, PX1 + 1, CZ - 7, CZ + 7);
    TICKS.push((t) => {
      const dt = SGT.wT == null ? 0 : Math.min(0.1, Math.max(0, t - SGT.wT)); SGT.wT = t;
      SGT.wAng += dt * (SGT.ride ? (Math.PI * 2) / 60 : 0.035); W.rotation.z = SGT.wAng;
      const m4 = new T.Matrix4(), v = new T.Vector3(), q0 = new T.Quaternion(), q = new T.Quaternion(), sc = new T.Vector3(1, 1, 1), zA = new T.Vector3(0, 0, 1);
      for (let k = 0; k < NP; k++) { podPos(k, v); m4.compose(v, q0, sc); SGT.pods.setMatrixAt(k, m4); for (const p of SGT.podParts) p.setMatrixAt(k, m4);
        const a = SGT.podAng[k] + SGT.wAng; q.setFromAxisAngle(zA, a - Math.PI / 2); v.set(CX + Math.cos(a) * (R + 0.1), HY + Math.sin(a) * (R + 0.1), CZ); m4.compose(v, q, sc); SGT.podBr.setMatrixAt(k, m4); }
      SGT.pods.instanceMatrix.needsUpdate = true; SGT.podBr.instanceMatrix.needsUpdate = true; for (const p of SGT.podParts) p.instanceMatrix.needsUpdate = true;
      if (SGT.ride) { podPos(SGT.ride.k, cabin.position); cabin.visible = true; }
      if (SGT.rimPts) SGT.rimPts.material.color.setHSL((t * 0.03) % 1, 0.7, 0.72);
      if (SGT.spokePts) SGT.spokePts.material.opacity = 0.55 + 0.25 * Math.sin(t * 1.3);
    });
    signPost(PX0 - 4.5, CZ + 3.4, 0, 'torii');
    infoBox('torii', CX, HY, CZ, 34, 36, 8);
  }

  // ---------- 두리안 극장 (대불전 자리): 뾰족 차양으로 덮인 두 돔 ----------
  function durianDome(X, Z, r, sz, ry) {
    const G = new T.Group(); G.position.set(X, 0, Z); G.rotation.y = ry; scene.add(G);
    meshAdd(new T.CylinderGeometry(r + 0.6, r + 0.8, 0.5, 40), M.stone, 0, 0.25, 0, G).scale.z = sz;
    const band = new T.Mesh(new T.CylinderGeometry(r, r, 1.4, 48, 1, true), new T.MeshStandardMaterial({ color: 0xffd08c, emissive: 0xffb060, emissiveIntensity: 1.0, side: T.DoubleSide })); band.scale.z = sz; band.position.y = 1.2; G.add(band);
    const sy = 0.82, dm = new T.Mesh(new T.SphereGeometry(r, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5c626c, roughness: 0.35, metalness: 0.4, emissive: 0xffc890, emissiveIntensity: 0.14 })); dm.scale.set(1, sy, sz); dm.position.y = 1.9; G.add(dm);
    const cone = new T.ConeGeometry(0.26, 0.5, 3); cone.translate(0, 0.25, 0); cone.scale(1, 1, 0.55); // 얇은 삼각 차양
    const list = [], up = new T.Vector3(0, 1, 0);
    for (let th = 0.07; th < Math.PI / 2 - 0.04; th += 0.78 / r) { const ring = Math.max(1, Math.round((2 * Math.PI * r * Math.sin(th)) / 0.78)); for (let k = 0; k < ring; k++) { const ph = (k / ring) * Math.PI * 2 + th * 3; const px = r * Math.sin(th) * Math.cos(ph), py = r * Math.cos(th) * sy, pz = r * Math.sin(th) * Math.sin(ph) * sz; const n = new T.Vector3(px / (r * r), py / (r * r * sy * sy), pz / (r * r * sz * sz)).normalize(); list.push([px, py + 1.9, pz, n]); } }
    const im = new T.InstancedMesh(cone, M.alu, list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1);
    list.forEach(([x, y, z, n], i) => { q.setFromUnitVectors(up, n); v.set(x, y, z); m4.compose(v, q, sc); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.name = 't7-durian-fins'; G.add(im);
    const cs = Math.cos(ry), sn = Math.sin(ry);
    for (const u of [-0.55, 0, 0.55]) { const lz = u * r * sz, wx = X + lz * sn, wz = Z + lz * cs; circ(wx, wz, r * 0.95, r + 3, -1); }
    for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, lx = Math.cos(a) * (r + 1.1), lz = Math.sin(a) * (r + 1.1) * sz; glowPts.push(X + lx * cs + lz * sn, 0.6, Z - lx * sn + lz * cs); }
    return list.length;
  }
  function sgTheatre() {
    LAY.durianFins = SGL.durian.reduce((n, [x, z, r, sz, ry]) => n + durianDome(x, z, r, sz, ry), 0);
    signPost(-30, -74, 0, 'daibutsu');
    infoBox('daibutsu', -36, 6, -90, 34, 12, 30);
  }

  // ---------- 구름 숲 폭포 돔 (대나무숲 온천 자리) ----------
  function sgCloudForest() {
    const X = SGL.cloud.x, Z = SGL.cloud.z, R = SGL.cloud.R, SY = 1.3;
    meshAdd(new T.CylinderGeometry(R + 0.5, R + 0.7, 0.5, 40), M.stone, X, 0.25, Z); circ(X, Z, R + 0.6, 16, -1);
    const d = new T.Mesh(new T.SphereGeometry(R, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.domeGlass); d.scale.y = SY; d.position.set(X, 0.5, Z); d.renderOrder = 2; scene.add(d);
    const ribs = []; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, pts = []; for (let j = 0; j <= 12; j++) { const th = (j / 12) * (Math.PI / 2); pts.push(new T.Vector3(Math.cos(a) * Math.sin(th) * (R + 0.04), 0.5 + Math.cos(th) * (R + 0.04) * SY, Math.sin(a) * Math.sin(th) * (R + 0.04))); } ribs.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.08, 4)); }
    for (const f of [0.35, 0.65, 0.88]) { const th = f * (Math.PI / 2), tg = new T.TorusGeometry(Math.sin(th) * (R + 0.04), 0.07, 4, 56); tg.rotateX(Math.PI / 2); tg.translate(0, 0.5 + Math.cos(th) * (R + 0.04) * SY, 0); ribs.push(tg); }
    const rm = new T.Mesh(mergeSimple(ribs), M.steelW); rm.position.set(X, 0, Z); scene.add(rm);
    // 안: 이끼 산 + 폭포 + 물웅덩이
    const mg = new T.ConeGeometry(4.0, 8.2, 16, 8), pa = mg.attributes.position, r = sgRng(61), col = [];
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), k = 1 + (r() - 0.5) * 0.35 * (y < 4 ? 1 : 0.6); pa.setX(i, pa.getX(i) * k); pa.setZ(i, pa.getZ(i) * k); const g2 = 0.28 + r() * 0.25; col.push(0.12 + r() * 0.08, g2, 0.1 + r() * 0.06); }
    mg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); mg.computeVertexNormals();
    const mt = new T.Mesh(mg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, emissive: 0x0a2010, emissiveIntensity: 0.6 })); mt.position.set(X - 0.6, 0.5 + 4.1, Z - 0.4); scene.add(mt);
    const wt = canvasTex(64, 256, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); for (let k = 0; k < 140; k++) { const x = Math.random() * w; g.fillStyle = `rgba(230,245,255,${0.25 + Math.random() * 0.6})`; g.fillRect(x, Math.random() * h, 1 + Math.random() * 3, 18 + Math.random() * 40); } }); wt.wrapS = wt.wrapT = T.RepeatWrapping;
    const wm = new T.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, opacity: 0.85, color: 0xdff2ff, side: T.DoubleSide });
    const fall = new T.Mesh(new T.PlaneGeometry(1.5, 7.2), wm); fall.position.set(X + 1.85, 0.5 + 3.7, Z + 0.2); fall.rotation.y = Math.PI / 2 - 0.25; fall.rotation.x = -0.18; scene.add(fall);
    SGT.falls.push(wt);
    const pool = new T.Mesh(new T.CircleGeometry(2.4, 32), new T.MeshStandardMaterial({ color: 0x1a4a5a, roughness: 0.05, metalness: 0.3, emissive: 0x0a3040, emissiveIntensity: 0.8 })); pool.rotation.x = -Math.PI / 2; pool.position.set(X + 3.4, 0.56, Z + 0.6); scene.add(pool);
    const mist = []; for (let k = 0; k < 40; k++) mist.push(X + 3.4 + (rnd() - 0.5) * 3, 0.8 + rnd() * 2.5, Z + 0.6 + (rnd() - 0.5) * 3);
    const mp = glowPoints(mist, 1.6, scene, 't7-cloud-mist'); if (mp) { mp.material.color.setHex(0xcfe8ff); mp.material.opacity = 0.35; }
    for (let k = 0; k < 220; k++) { const a = rnd() * 6.283, h = rnd() * 7.5, rr = 4.0 * (1 - h / 8.4) + 0.15; _fpCloud.push(X - 0.6 + Math.cos(a) * rr, 0.6 + h, Z - 0.4 + Math.sin(a) * rr, rnd() < 0.5 ? 1 : 0); }
    FLORA.push({ k: 'pts', zone: 'cloud', sp: 'epi', pts: _fpCloud, cx: X - 0.6, cz: Z - 0.4 }); // (2026-12-17) 산 착생 식물 (sgFlora)
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; glowPts.push(X + Math.cos(a) * (R + 0.9), 0.55, Z + Math.sin(a) * (R + 0.9)); }
    signPost(X + R + 4, Z + R + 2, 0, 'onsen');
    infoBox('onsen', X, 5, Z, R * 2, 10, R * 2);
  }

  // ---------- 마리나 베이 (바다 위 도리이 자리): 세 타워 호텔 + 하늘 정원 배 + 건너편 도심 스카이라인 ----------
  // ---------- 선착장 앞 거대한 크루즈선 (2026-12-13 태현님 요청: 선착장 앞에 거대한 배를 퀄리티 좋게) ----------
  // 선체 = 단면을 이어 붙인 곡면(뱃머리 경사 · 선미 판 · 둥근 바닥), 선체 그림 = 둥근 창 · 산책 갑판 창 · 금띠 · 배 이름(코드로 그림)
  // 위 = 객실 6층(발코니 창 · 불 켠 방), 층마다 흰 슬래브 + 하늘색 LED 줄, 함교(유리) · 함교 날개 · 굴뚝 · 돛대 · 레이더 · 구명정 · 수영장 · 물미끄럼틀 · 장식 전구 · 계류 밧줄
  // 휴대폰 부담: 선체 1메시 + 재질별로 묶은 메시 몇 개 · 그림자 없음 · 점광원 없음
  // ---------- 별빛 크루즈 승선 · 실내 (2026-12-14 태현님 요청: 배 안에 들어갈 수 있게 + 고급 실내) ----------
  // 선착장 끝 → 유리 승선교(오르막) → 옆구리 문 → 그랜드 아트리움(대리석 바닥 · 남색 비단 벽 · 금 기둥 · 샹들리에 · 그랜드 피아노 · 안내 데스크)
  // → 가운데 대계단 → 2층 선미 별빛 라운지(별 천장 · 바 · 소파 · 선미 파노라마 창). 좌표는 모두 세계 좌표 (배 가운데 z = 141.5)
  const SHIP_IN = { zc: 141.5, ZL: 131.1, ZR: 151.9, AX0: -20, AX1: 5.3, LX0: -61.4, Y0: 2.7, Y1: 5.8, YC: 8.6, SW: 2.4, SX: -11 };
  const SHIPW = [[-1.45, 1.45, 120.6, 132.8], [-21, 5.3, 131.1, 151.9], [-61.4, -19, 131.1, 151.9]];
  const inShip = (x, z, p = 0) => { for (const [x0, x1, z0, z1] of SHIPW) if (x > x0 + p && x < x1 - p && z > z0 + p && z < z1 - p) return true; return false; };
  function sgShipInterior() {
    const S = SHIP_IN, zc = S.zc, ZL = S.ZL, ZR = S.ZR, AX0 = S.AX0, AX1 = S.AX1, LX0 = S.LX0, Y0 = S.Y0, Y1 = S.Y1, YC = S.YC, SW = S.SW, SX = S.SX;
    const IG = new T.Group(); IG.name = 't7-ship-interior'; scene.add(IG);
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, Q = mob ? 0.5 : 1;
    const t0 = [1, 0], tz = [0, 1];
    const B = (s = 1) => lmGB(s);
    const addB = (b, mat, name) => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.name = name; IG.add(m); return m; };
    const mesh = (geo, mat, x, y, z, name) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.name = name || 't7-ship-in'; IG.add(m); return m; };
    // 빛 받는 실내 재질: 그림 자체가 은은하게 빛남 (점광원 없음)
    const lit = (map, k = 0.42, o = {}) => new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: k, roughness: 0.55, ...o });
    const goldM = new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.25, metalness: 0.9, emissive: 0x8a5c14, emissiveIntensity: 0.5 });
    CANDLES.G = IG; CANDLES.gold = goldM; // (2026-12-17) 초 실사화 (sgCandles)
    const navyV = new T.MeshStandardMaterial({ color: 0x1b2c5a, roughness: 0.85, emissive: 0x0d1838, emissiveIntensity: 0.6 }); // 남색 벨벳
    const walnut = new T.MeshStandardMaterial({ color: 0x5a3520, roughness: 0.45, emissive: 0x2a1408, emissiveIntensity: 0.55 });
    const cream = new T.MeshStandardMaterial({ color: 0xf1eadc, roughness: 0.5, emissive: 0x6a604c, emissiveIntensity: 0.6 });
    const marbleM = new T.MeshStandardMaterial({ map: M.marble.map, color: 0xf6f0e4, roughness: 0.3, emissive: 0x3a352c, emissiveIntensity: 0.5 });
    const glassM = new T.MeshStandardMaterial({ color: 0xbfe2ff, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
    const blackL = new T.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.15, metalness: 0.4, emissive: 0x050508, emissiveIntensity: 1 });
    const gB = B(1), navyB = B(1), walB = B(1), creamB = B(1), marB = B(2.4), glB = B(1), carpetB = B(1), blackB2 = B(1);
    // 벽 면 하나 (안쪽을 봄): a → b, 높이 y0 ~ y1, 그림 한 칸 = unit m, 세로는 yb ~ yt 를 0 ~ 1 로
    const wallQ = (bld, ax, az, bx, bz, y0, y1, nx, nz, unit, yb, yt, uo = 0) => { const L = Math.hypot(bx - ax, bz - az), u0 = uo / unit, u1 = (uo + L) / unit, v0 = (y0 - yb) / (yt - yb), v1 = (y1 - yb) / (yt - yb); bld.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [nx, 0, nz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); };
    // ===== 그림 =====
    // 아트리움 벽: 아래 호두나무 징두리 + 금 띠 · 위 남색 비단(다마스크) 판 + 금 테 · 금 기둥선 · 위 크림 코니스
    const atrWallT = canvasTex(512 * Q, 1024 * Q, (g, w, h) => {
      const py = (y) => h - (y / 5.9) * h, px = (x) => (x / 3) * w;
      g.fillStyle = '#f1eadc'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#4e2c18'; g.fillRect(0, py(1.15), w, h - py(1.15));
      g.strokeStyle = '#6e4428'; g.lineWidth = 3 * Q; for (const x of [0.25, 1.55]) g.strokeRect(px(x), py(1.0), px(1.2), py(0.15) - py(1.0));
      g.fillStyle = '#d8b46a'; g.fillRect(0, py(1.2), w, py(1.12) - py(1.2));
      const dm = g.createLinearGradient(0, py(5.0), 0, py(1.3)); dm.addColorStop(0, '#1a2c5c'); dm.addColorStop(1, '#13224a'); g.fillStyle = dm; g.fillRect(px(0.3), py(5.0), px(2.4), py(1.3) - py(5.0));
      g.globalAlpha = 0.16; g.fillStyle = '#c9a85a'; for (let y = 1.5; y < 4.9; y += 0.55) for (let x = 0.45; x < 2.7; x += 0.55) { const ox = ((Math.round(y / 0.55) % 2) * 0.27); g.beginPath(); const cx = px(x + ox), cy = py(y); g.moveTo(cx, cy - 10 * Q); g.lineTo(cx + 7 * Q, cy); g.lineTo(cx, cy + 10 * Q); g.lineTo(cx - 7 * Q, cy); g.fill(); } g.globalAlpha = 1;
      g.strokeStyle = '#d8b46a'; g.lineWidth = 5 * Q; g.strokeRect(px(0.3), py(5.0), px(2.4), py(1.3) - py(5.0)); g.lineWidth = 2 * Q; g.strokeRect(px(0.42), py(4.88), px(2.16), py(1.42) - py(4.88));
      g.fillStyle = '#e8d6a6'; g.fillRect(0, 0, px(0.18), h); g.fillRect(w - px(0.18), 0, px(0.18), h); g.fillStyle = '#d8b46a'; g.fillRect(px(0.05), py(5.2), px(0.08), py(1.2) - py(5.2)); g.fillRect(w - px(0.13), py(5.2), px(0.08), py(1.2) - py(5.2));
      g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, py(5.35)); g.fillStyle = '#d8b46a'; g.fillRect(0, py(5.38), w, 4 * Q); for (let x = 0; x < w; x += 12 * Q) g.fillRect(x, py(5.55), 6 * Q, 6 * Q);
    });
    const atrWallM = lit(atrWallT, 0.48);
    // 라운지 벽: 호두나무 판 + 밤바다 창 띠 (도시 불빛) + 금 창살
    const lngDraw = (emit) => (g, w, h) => {
      const py = (y) => h - (y / 2.8) * h, px = (x) => (x / 3) * w;
      g.fillStyle = emit ? '#000' : '#5a3520'; g.fillRect(0, 0, w, h);
      if (!emit) { g.strokeStyle = '#7a4a2a'; g.lineWidth = 3 * Q; g.strokeRect(px(0.2), py(0.85), px(2.6), py(0.12) - py(0.85)); }
      const sea = g.createLinearGradient(0, py(2.3), 0, py(1.0)); sea.addColorStop(0, emit ? '#1a2850' : '#0d1530'); sea.addColorStop(0.55, emit ? '#24366a' : '#16244a'); sea.addColorStop(0.6, emit ? '#0a1430' : '#08102a'); sea.addColorStop(1, emit ? '#132048' : '#0a1434');
      g.fillStyle = sea; g.fillRect(px(0.25), py(2.3), px(2.5), py(1.0) - py(2.3));
      const r = sgRng(5); for (let k = 0; k < 40; k++) { g.fillStyle = r() < 0.5 ? '#ffd9a0' : '#fff2d8'; const x = px(0.25 + r() * 2.5), y = py(1.62 + r() * 0.12); g.fillRect(x, y, 2 * Q, 2 * Q); g.globalAlpha = 0.35; g.fillRect(x, y + 4 * Q, 2 * Q, 10 * Q); g.globalAlpha = 1; }
      for (let k = 0; k < 18; k++) { g.fillStyle = '#ffffff'; g.fillRect(px(0.25 + r() * 2.5), py(2.0 + r() * 0.28), 1.5 * Q, 1.5 * Q); }
      g.fillStyle = emit ? '#3a2a0a' : '#d8b46a'; g.fillRect(px(0.2), py(2.35), px(2.6), 5 * Q); g.fillRect(px(0.2), py(1.0), px(2.6), 5 * Q); g.fillRect(px(1.47), py(2.3), px(0.06), py(1.0) - py(2.3)); g.fillRect(px(0.2), py(2.3), px(0.06), py(1.0) - py(2.3)); g.fillRect(px(2.74), py(2.3), px(0.06), py(1.0) - py(2.3));
      if (!emit) { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, py(2.55)); g.fillStyle = '#d8b46a'; g.fillRect(0, py(2.6), w, 4 * Q); }
    };
    const lngWallM = new T.MeshStandardMaterial({ map: canvasTex(512 * Q, 512 * Q, lngDraw(false)), emissiveMap: canvasTex(512 * Q, 512 * Q, lngDraw(true)), emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.5 });
    // 아트리움 바닥: 크림 대리석 타일 + 금 줄눈 + 남색 테두리 + 가운데 나침반 별 무늬
    const AW = AX1 - AX0, AD = ZR - ZL, MCX = (AX0 + AX1) / 2 + 2, MCZ = zc;
    const floorT = canvasTex(Math.round(2048 * Q), Math.round(2048 * Q * AD / AW), (g, w, h) => {
      const sx = w / AW, sz = h / AD, px = (x) => (x - AX0) * sx, pz = (z) => (z - ZL) * sz;
      g.fillStyle = '#eee6d6'; g.fillRect(0, 0, w, h);
      const r = sgRng(11); g.globalAlpha = 0.12; g.strokeStyle = '#9a8a74'; g.lineWidth = 1.2 * Q; for (let k = 0; k < 80; k++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 10; j++) { x += (r() - 0.5) * 60 * Q; y += (r() - 0.5) * 60 * Q; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1;
      g.strokeStyle = '#c9a35a'; g.lineWidth = 1.5 * Q; for (let x = AX0; x <= AX1; x += 1.25) { g.beginPath(); g.moveTo(px(x), 0); g.lineTo(px(x), h); g.stroke(); } for (let z = ZL; z <= ZR; z += 1.25) { g.beginPath(); g.moveTo(0, pz(z)); g.lineTo(w, pz(z)); g.stroke(); }
      g.strokeStyle = '#18264e'; g.lineWidth = 0.7 * sx; g.strokeRect(0.6 * sx, 0.6 * sz, w - 1.2 * sx, h - 1.2 * sz); g.strokeStyle = '#d8b46a'; g.lineWidth = 0.08 * sx; g.strokeRect(1.05 * sx, 1.05 * sz, w - 2.1 * sx, h - 2.1 * sz); g.strokeRect(0.2 * sx, 0.2 * sz, w - 0.4 * sx, h - 0.4 * sz);
      const cx = px(MCX), cy = pz(MCZ), R0 = 4.2 * sx;
      g.fillStyle = '#16244c'; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill(); g.strokeStyle = '#d8b46a'; g.lineWidth = 0.12 * sx; g.stroke();
      g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(cx, cy, R0 * 0.86, 0, 7); g.fill(); g.fillStyle = '#1b2c5a'; g.beginPath(); g.arc(cx, cy, R0 * 0.8, 0, 7); g.fill();
      const star = (n, ro, ri, col, rot = 0) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + (k * Math.PI) / n, rr = k % 2 ? ri : ro; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
      star(8, R0 * 0.78, R0 * 0.2, '#b8913f', Math.PI / 8); star(4, R0 * 0.78, R0 * 0.16, '#e8c475'); star(16, R0 * 0.34, R0 * 0.2, '#efe6d2'); g.fillStyle = '#d8b46a'; g.beginPath(); g.arc(cx, cy, R0 * 0.12, 0, 7); g.fill();
      g.strokeStyle = '#d8b46a'; g.lineWidth = 0.04 * sx; for (const k of [0.92, 0.95]) { g.beginPath(); g.arc(cx, cy, R0 * k, 0, 7); g.stroke(); }
      // 대계단 앞 남색 카펫 길
      g.fillStyle = '#1b2c5a'; g.fillRect(px(SX - 0.2), pz(zc - 1.5), px(MCX - R0 / sx - 0.2) - px(SX - 0.2), 3 * sz); g.fillStyle = '#d8b46a'; g.fillRect(px(SX - 0.2), pz(zc - 1.5), px(MCX - R0 / sx - 0.2) - px(SX - 0.2), 0.06 * sz); g.fillRect(px(SX - 0.2), pz(zc + 1.44), px(MCX - R0 / sx - 0.2) - px(SX - 0.2), 0.06 * sz);
    });
    floorT.wrapS = floorT.wrapT = T.ClampToEdgeWrapping;
    { const f = mesh(new T.PlaneGeometry(AW, AD).rotateX(-Math.PI / 2), lit(floorT, 0.42, { roughness: 0.22, metalness: 0.05 }), (AX0 + AX1) / 2, Y0 + 0.005, (ZL + ZR) / 2, 't7-ship-atrium-floor'); f.receiveShadow = false; }
    // 아트리움 천장: 크림 격자 우물천장 + 금 테 · 가운데 타원 빛 돔
    const ceilT = canvasTex(256 * Q, 256 * Q, (g, w, h) => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2d6bc'; g.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8); g.fillStyle = '#f6efe0'; g.fillRect(w * 0.18, h * 0.18, w * 0.64, h * 0.64); g.strokeStyle = '#d8b46a'; g.lineWidth = 3 * Q; g.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8); g.fillStyle = '#d8b46a'; g.beginPath(); g.arc(w / 2, h / 2, 6 * Q, 0, 7); g.fill(); });
    { const cb = B(3); cb.quad([AX0, YC, ZL], [AX1, YC, ZL], [AX1, YC, ZR], [AX0, YC, ZR], [0, -1, 0]); addB(cb, lit(ceilT, 0.5), 't7-ship-atrium-ceil'); }
    { const domeT = canvasTex(512 * Q, 512 * Q, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff4da'); gr.addColorStop(0.55, '#f6d9a0'); gr.addColorStop(0.9, '#d8a65a'); gr.addColorStop(1, '#7a5a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,110,40,.55)'; g.lineWidth = 3 * Q; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2); g.stroke(); } for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); g.arc(w / 2, h / 2, (w / 2) * k, 0, 7); g.stroke(); } });
      const d = mesh(new T.CircleGeometry(1, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ map: domeT }), MCX, YC - 0.01, MCZ, 't7-ship-dome'); d.scale.set(5.2, 1, 4.2);
      const ring = mesh(new T.TorusGeometry(1, 0.03, 6, 64).rotateX(Math.PI / 2), goldM, MCX, YC - 0.03, MCZ, 't7-ship-dome-ring'); ring.scale.set(5.3, 1, 4.3); }
    // 샹들리에: 금 고리 3단 + 크리스털 방울 빛
    { const cy = YC - 0.05, pts = [];
      mesh(new T.CylinderGeometry(0.05, 0.05, 1.3, 8), goldM, MCX, cy - 0.65, MCZ, 't7-ship-chand');
      for (const [r, y] of [[2.3, 7.35], [1.65, 6.95], [1.0, 6.6]]) { mesh(new T.TorusGeometry(r, 0.045, 6, 64).rotateX(Math.PI / 2), goldM, MCX, y, MCZ, 't7-ship-chand'); const n = Math.round(r * 16); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; for (let q = 0; q < 3; q++) pts.push(MCX + Math.cos(a) * r, y - 0.12 - q * 0.16, MCZ + Math.sin(a) * r); } for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; beam(gB, [MCX, cy - 0.4, MCZ], [MCX + Math.cos(a) * r, y, MCZ + Math.sin(a) * r], 0.02); } }
      mesh(new T.SphereGeometry(0.42, 20, 14), new T.MeshBasicMaterial({ color: 0xfff1d0 }), MCX, 6.25, MCZ, 't7-ship-chand-ball');
      const cp = glowPoints(pts, 0.42, IG, 't7-ship-crystals'); if (cp) { cp.material.color.setHex(0xfff4e0); cp.material.opacity = 0.95; }
      const cp2 = glowPoints([MCX, 6.9, MCZ, MCX, 7.4, MCZ], 4.5, IG, 't7-ship-chand-glow'); if (cp2) { cp2.material.color.setHex(0xffd9a0); cp2.material.opacity = 0.5; } }
    // ===== 벽 =====
    { const aw = B(1);
      wallQ(aw, AX0, ZL, -1.55, ZL, Y0, YC, 0, 1, 3, Y0, YC, 0); wallQ(aw, 1.55, ZL, AX1, ZL, Y0, YC, 0, 1, 3, Y0, YC, 1.55 - AX0); wallQ(aw, -1.55, ZL, 1.55, ZL, 4.75, YC, 0, 1, 3, Y0, YC, -1.55 - AX0);
      wallQ(aw, AX1, ZR, AX0, ZR, Y0, YC, 0, -1, 3, Y0, YC, 0);
      wallQ(aw, AX1, ZL, AX1, ZR, Y0, YC, -1, 0, 3, Y0, YC, 0);
      wallQ(aw, AX0, ZR, AX0, ZL, Y0, Y1 - 0.34, 1, 0, 3, Y0, YC, 0); // 발코니 아래 벽 (위 0.34m 는 크림 띠가 맡음: 같은 면 겹침 깜빡임 방지 2026-12-16)
      addB(aw, atrWallM, 't7-ship-atrium-wall');
      const lw = B(1);
      wallQ(lw, LX0, ZL, AX0, ZL, Y1, YC, 0, 1, 3, Y1, YC, 0); wallQ(lw, AX0, ZR, LX0, ZR, Y1, YC, 0, -1, 3, Y1, YC, 0);
      // 선미 파노라마 창 둘레 벽 (창 z 134 ~ 149, y 6.1 ~ 8.3)
      wallQ(lw, LX0, ZR, LX0, 149, Y1, YC, 1, 0, 3, Y1, YC, 0); wallQ(lw, LX0, 134, LX0, ZL, Y1, YC, 1, 0, 3, Y1, YC, 0);
      addB(lw, lngWallM, 't7-ship-lounge-wall');
      creamB.quad([LX0, Y1, 149], [LX0, Y1, 134], [LX0, 6.1, 134], [LX0, 6.1, 149], [1, 0, 0]); creamB.quad([LX0, 8.3, 149], [LX0, 8.3, 134], [LX0, YC, 134], [LX0, YC, 149], [1, 0, 0]);
      // 금 기둥선 · 굽도리 · 문틀
      for (const z of [ZL + 0.02, ZR - 0.02]) { gB.box([(AX0 + AX1) / 2, 0, z], t0, AW, 0.04, 0.12, Y0); gB.box([(LX0 + AX0) / 2, 0, z], t0, AX0 - LX0, 0.04, 0.08, Y1); }
      for (const s of [-1, 1]) { walB.box([s * 1.62, 0, ZL - 0.55], t0, 0.14, 1.2, 2.15, Y0); for (const ze of [ZL - 1.14, ZL + 0.03]) gB.box([s * 1.62, 0, ze], t0, 0.17, 0.04, 2.17, Y0); } // 문 안쪽 면: 호두나무 + 앞뒤 금 테 (2026-12-14, 통째 금색 → 깔끔하게)
      walB.box([0, 0, ZL - 0.55], t0, 3.38, 1.2, 0.14, 4.75); for (const ze of [ZL - 1.14, ZL + 0.03]) gB.box([0, 0, ze], t0, 3.42, 0.04, 0.16, 4.74); creamB.box([0, 0, ZL - 0.55], t0, 3.1, 1.1, 0.05, 4.7);
      marB.quad([-1.6, Y0 + 0.004, 130], [1.6, Y0 + 0.004, 130], [1.6, Y0 + 0.004, ZL], [-1.6, Y0 + 0.004, ZL], [0, 1, 0]); }
    // 라운지 바닥 (남색 카펫 + 금 별 무늬) · 별빛 천장
    const carpT = canvasTex(512 * Q, 512 * Q, (g, w, h) => { g.fillStyle = '#1a2a58'; g.fillRect(0, 0, w, h); { const r = sgRng(4); g.globalAlpha = 0.08; for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? '#000' : '#4a5a90'; g.fillRect(r() * w, r() * h, 2, 2); } g.globalAlpha = 1; } g.strokeStyle = 'rgba(216,180,106,.18)'; g.lineWidth = 1.5 * Q; g.beginPath(); for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; g.moveTo(w / 2 + Math.cos(a) * w * 0.16, h / 2 + Math.sin(a) * h * 0.16); g.lineTo(w / 2 + Math.cos(a + Math.PI / 4) * w * 0.32, h / 2 + Math.sin(a + Math.PI / 4) * h * 0.32); g.lineTo(w / 2 + Math.cos(a + Math.PI / 2) * w * 0.16, h / 2 + Math.sin(a + Math.PI / 2) * h * 0.16); } g.stroke(); const st = (cx, cy, r) => { g.fillStyle = '#c9a35a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.42 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill(); }; st(w / 2, h / 2, 12 * Q); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) st(w * x, h * y, 6 * Q); });
    { const cb = B(4); cb.quad([LX0, Y1, ZL], [AX0, Y1, ZL], [AX0, Y1, ZR], [LX0, Y1, ZR], [0, 1, 0]); addB(cb, lit(carpT, 0.6, { roughness: 0.95 }), 't7-ship-lounge-carpet'); }
    // 라운지 천장 가장자리 금빛 간접등 + 펜던트 조명 줄
    { const cv = B(1); for (const z of [ZL + 0.6, ZR - 0.6]) cv.box([(LX0 + AX0) / 2, 0, z], t0, AX0 - LX0 - 1, 0.08, 0.05, YC - 0.25); addB(cv, new T.MeshBasicMaterial({ color: 0xffcf7a }), 't7-ship-lounge-cove');
      const pend = []; for (let x = LX0 + 4; x < AX0 - 2; x += 4) for (const z of [zc - 4.2 + 2.1, zc + 2.1, zc - 2.1 - 2.1 + 6.3 - 4.2]) { pend.push([x, z]); }
      for (let x = LX0 + 4; x < AX0 - 2; x += 4.5) for (const dz of [-6.4, 0, 6.4]) { const z = zc + dz; mesh(new T.CylinderGeometry(0.008, 0.008, 1.2, 4), goldM, x, YC - 0.6, z, 't7-ship-pend'); LAMPS.push([x, YC - 1.25, z, 0.17]); } void pend; }
    const starCeil = canvasTex(512 * Q, 512 * Q, (g, w, h) => { g.fillStyle = '#0a1230'; g.fillRect(0, 0, w, h); const r = sgRng(23); for (let k = 0; k < 220; k++) { const a = r(); g.fillStyle = a < 0.15 ? '#ffe3a8' : '#ffffff'; g.globalAlpha = 0.4 + r() * 0.6; const s = (a < 0.08 ? 2.6 : 1.3) * Q; g.beginPath(); g.arc(r() * w, r() * h, s, 0, 7); g.fill(); } g.globalAlpha = 1; });
    { const cb = B(4); cb.quad([LX0, YC, ZL], [AX0, YC, ZL], [AX0, YC, ZR], [LX0, YC, ZR], [0, -1, 0]); addB(cb, new T.MeshBasicMaterial({ map: starCeil }), 't7-ship-lounge-stars'); }
    // 발코니 앞면 (금 띠) + 유리 난간 · 금 손잡이
    for (const s of [-1, 1]) { const za = zc + s * SW, zb = s < 0 ? ZL : ZR, zm = (za + zb) / 2, L = Math.abs(zb - za);
      gB.box([AX0 + 0.05, 0, zm], tz, L, 0.12, 0.3, Y1 - 0.32); creamB.box([AX0 - 0.05, 0, zm], tz, L, 0.1, 0.336, Y1 - 0.34); /* 윗면은 라운지 카펫보다 4mm 아래 */
      glB.box([AX0 + 0.08, 0, zm], tz, L, 0.03, 1.0, Y1); gB.box([AX0 + 0.08, 0, zm], tz, L, 0.08, 0.06, Y1 + 1.0);
      for (let z = Math.min(za, zb); z <= Math.max(za, zb) + 0.01; z += 1.5) gB.box([AX0 + 0.08, 0, z], t0, 0.06, 0.06, 1.0, Y1); }
    // ===== 대계단: 대리석 디딤 · 남색 카펫 · 금 디딤코 · 금 난간 · 기둥 등 =====
    { const n = 16, run = (SX - AX0) / n, rise = (Y1 - Y0) / n;
      for (let k = 0; k < n; k++) { const xa = SX - k * run, xb = xa - run, ht = Y0 + (k + 1) * rise, xm = (xa + xb) / 2;
        marB.box([xm, 0, zc], t0, run + 0.01, 2 * SW, ht - Y0, Y0);
        carpetB.box([xm - 0.02, 0, zc], t0, run, 2 * SW - 0.9, 0.02, ht);
        gB.box([xa - 0.03, 0, zc], t0, 0.06, 2 * SW - 0.88, 0.035, ht - 0.01);
        for (const s of [-1, 1]) navyB.box([xm, 0, zc + s * (SW + 0.03)], t0, run + 0.01, 0.08, ht - Y0 + 0.012, Y0); } // 옆판을 디딤보다 1.2cm 높게 (윗면 겹침 깜빡임 방지)
      for (const s of [-1, 1]) { const z = zc + s * (SW - 0.08);
        beam(gB, [SX + 0.3, Y0 + 1.0, z], [AX0, Y1 + 1.0, z], 0.05);
        for (let k = 0; k <= n; k += 1) { const x = SX - k * run, yb = Y0 + Math.min(n, k + 0.5) * rise; gB.box([x, 0, z], t0, 0.035, 0.035, Y0 + 1.0 + (Y1 - Y0) * (k / n) - yb + 0.02, yb); }
        navyB.box([SX + 0.3, 0, z], t0, 0.42, 0.42, 1.15, Y0); gB.box([SX + 0.3, 0, z], t0, 0.5, 0.5, 0.06, Y0 + 1.15); gB.box([SX + 0.3, 0, z], t0, 0.5, 0.5, 0.08, Y0);
        LAMPS.push([SX + 0.3, Y0 + 1.48, z, 0.24]); glowPts.push(SX + 0.3, Y0 + 1.48, z);
        navyB.box([AX0 + 0.25, 0, z], t0, 0.36, 0.36, 1.1, Y1); gB.box([AX0 + 0.25, 0, z], t0, 0.44, 0.44, 0.06, Y1 + 1.1); LAMPS.push([AX0 + 0.25, Y1 + 1.4, z, 0.2]); } }
    // 발코니 아래 벽: 별자리 그림 2판 (남색 · 금 선)
    { const muT = canvasTex(1024 * Q, 384 * Q, (g, w, h) => { g.fillStyle = '#101c40'; g.fillRect(0, 0, w, h); const r = sgRng(91); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(255,240,210,${0.3 + r() * 0.6})`; g.fillRect(r() * w, r() * h, 1.5 * Q, 1.5 * Q); } g.strokeStyle = '#d8b46a'; g.lineWidth = 1.6 * Q; for (let c = 0; c < 5; c++) { let x = w * (0.1 + c * 0.19) + r() * 30, y = h * (0.3 + r() * 0.4); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.3) * 70 * Q; y += (r() - 0.5) * 70 * Q; g.lineTo(x, y); } g.stroke(); } g.fillStyle = '#e8c475'; for (let k = 0; k < 26; k++) { g.beginPath(); g.arc(r() * w, r() * h, 3 * Q, 0, 7); g.fill(); } g.strokeStyle = '#d8b46a'; g.lineWidth = 6 * Q; g.strokeRect(4, 4, w - 8, h - 8); });
      const mm = new T.MeshBasicMaterial({ map: muT });
      for (const s of [-1, 1]) { const zm = zc + s * (SW + (ZR - zc - SW) / 2), L = (ZR - zc - SW) - 1.6; const p = mesh(new T.PlaneGeometry(L, 2.0), mm, AX0 + 0.03, Y0 + 1.55, zm, 't7-ship-mural'); p.rotation.y = Math.PI / 2; gB.box([AX0 + 0.04, 0, zm], tz, L + 0.2, 0.06, 0.1, Y0 + 0.5); gB.box([AX0 + 0.04, 0, zm], tz, L + 0.2, 0.06, 0.1, Y0 + 2.55); } }
    // ===== 기둥 (대리석 + 금 받침 · 머리) =====
    for (const x of [-16, -9.5, -3, 2.5]) for (const s of [-1, 1]) { const z = zc + s * 7.4;
      mesh(new T.CylinderGeometry(0.36, 0.36, YC - Y0 - 0.9, 20), marbleM, x, (Y0 + YC) / 2, z, 't7-ship-col');
      mesh(new T.CylinderGeometry(0.5, 0.52, 0.45, 20), goldM, x, Y0 + 0.225, z, 't7-ship-col-gold'); mesh(new T.CylinderGeometry(0.58, 0.4, 0.45, 20), goldM, x, YC - 0.225, z, 't7-ship-col-gold');
      mesh(new T.TorusGeometry(0.37, 0.03, 6, 24).rotateX(Math.PI / 2), goldM, x, Y0 + 2.2, z, 't7-ship-col-gold');
      circ(x, z, 0.55, YC, Y0 - 0.5); }
    // 벽 등 (촛대형)
    for (let x = AX0 + 1.5; x < AX1 - 0.5; x += 3) for (const [z, s] of [[ZL, 1], [ZR, -1]]) { if (Math.abs(x) < 2.2 && s > 0) continue; gB.box([x, 0, z + s * 0.08], t0, 0.16, 0.14, 0.42, 4.4); CANDLES.push({ k: 'sconce', x, y: 4.86, z: z + s * 0.28, wz: z, s }); } // (2026-12-17) 전구 공 · 빛 판 대신 실제 초 (sgCandles)
    for (let x = LX0 + 2; x < AX0 - 1; x += 3) for (const [z, s] of [[ZL, 1], [ZR, -1]]) { CANDLES.push({ k: 'sconce', x, y: 7.5, z: z + s * 0.2, wz: z, s, plate: 1 }); }
    // ===== 가운데: 남색 벨벳 둥근 소파 + 금 화분 · 꽃 =====
    { const ox = MCX, oz = MCZ;
      mesh(new T.CylinderGeometry(1.75, 1.8, 0.46, 40), navyV, ox, Y0 + 0.23, oz, 't7-ship-ottoman'); mesh(new T.TorusGeometry(1.78, 0.035, 6, 64).rotateX(Math.PI / 2), goldM, ox, Y0 + 0.05, oz, 't7-ship-ottoman');
      mesh(new T.CylinderGeometry(0.95, 1.0, 0.95, 32), navyV, ox, Y0 + 0.7, oz, 't7-ship-ottoman');
      // 가운데 조형: 금 받침 기둥 + 금 혼천의(세 고리) + 가운데 빛나는 별
      mesh(new T.CylinderGeometry(0.22, 0.4, 1.1, 24), goldM, ox, Y0 + 1.7, oz, 't7-ship-urn'); mesh(new T.CylinderGeometry(0.42, 0.42, 0.08, 24), goldM, ox, Y0 + 1.2, oz, 't7-ship-urn');
      { const ar = new T.Group(); ar.position.set(ox, Y0 + 3.05, oz); ar.name = 't7-ship-armillary'; IG.add(ar);
        for (const [rx, rz, rr] of [[Math.PI / 2, 0, 0.95], [0, 0, 0.95], [Math.PI / 2, 0.41, 0.8], [0.4, Math.PI / 2, 0.7]]) { const t = new T.Mesh(new T.TorusGeometry(rr, 0.035, 8, 64), goldM); t.rotation.set(rx, 0, rz); ar.add(t); }
        const ax = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 2.3, 8), goldM); ax.rotation.z = 0.41; ar.add(ax);
        const sg = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 0.16 : 0.4; if (k) sg.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sg.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        const st = new T.Mesh(new T.ExtrudeGeometry(sg, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 0, -0.06), new T.MeshBasicMaterial({ color: 0xffe2a0 })); ar.add(st);
        TICKS.push((t) => { if (!IG.visible) return; ar.rotation.y = t * 0.25; st.rotation.y = -t * 0.6; }); }
      { const fpp = glowPoints([ox, Y0 + 3.05, oz], 2.6, IG, 't7-ship-star-glow'); if (fpp) { fpp.material.color.setHex(0xffd890); fpp.material.opacity = 0.7; } }
      circ(ox, oz, 1.95, Y0 + 4.2, Y0 - 0.5); }
    // ===== 그랜드 피아노 (검은 칠 + 금 다리 끝) =====
    { const px = -1.2, pz = zc + 4.6, sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(1.5, 0); sh.lineTo(1.5, 0.35); sh.bezierCurveTo(1.5, 1.2, 0.9, 1.3, 0.75, 1.75); sh.bezierCurveTo(0.6, 2.3, 0.1, 2.3, 0, 2.0); sh.lineTo(0, 0);
      const bg = new T.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: false, curveSegments: 18 }); bg.rotateX(-Math.PI / 2); bg.translate(-0.75, 0, 1.0);
      const P = new T.Group(); P.position.set(px, Y0, pz); P.rotation.y = -Math.PI / 2 + 0.35; P.name = 't7-ship-piano'; IG.add(P);
      const body = new T.Mesh(bg, blackL); body.position.y = 0.66; P.add(body);
      const lid = new T.Mesh(new T.ShapeGeometry(sh, 18).rotateX(-Math.PI / 2).translate(-0.75, 0, 1.0), new T.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.15, metalness: 0.4, side: T.DoubleSide })); const lp = new T.Group(); lp.position.set(-0.75, 0.99, 0); P.add(lp); lid.position.x = 0.75; lp.add(lid); lp.rotation.z = 0.5;
      { const stk = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.75, 6), blackL); stk.position.set(0.55, 1.3, -0.1); stk.rotation.z = -0.15; P.add(stk); }
      for (const [x, z] of [[-0.6, 0.8], [0.6, 0.8], [0, -1.0]]) { const lg = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.66, 10), blackL); lg.position.set(x, 0.33, z); P.add(lg); const gc = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.06, 10), goldM); gc.position.set(x, 0.03, z); P.add(gc); }
      const keys = new T.Mesh(new T.BoxGeometry(1.4, 0.04, 0.22), new T.MeshStandardMaterial({ color: 0xf5f2ea, roughness: 0.3, emissive: 0x403c34, emissiveIntensity: 0.6 })); keys.position.set(0, 0.9, 1.1); P.add(keys);
      const bench = new T.Mesh(new T.BoxGeometry(0.95, 0.1, 0.38), navyV); bench.position.set(0, 0.5, 1.75); P.add(bench); for (const x of [-0.4, 0.4]) for (const z of [1.6, 1.9]) { const l = new T.Mesh(new T.BoxGeometry(0.05, 0.45, 0.05), blackL); l.position.set(x, 0.225, z); P.add(l); }
      circ(px, pz, 1.55, Y0 + 2, Y0 - 0.5); }
    // ===== 소파 쉼터 2곳 (남색 벨벳 소파 · 금 유리 탁자 · 깔개 · 스탠드) =====
    const rugT = canvasTex(256 * Q, 256 * Q, (g, w, h) => { g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b2c5a'; g.lineWidth = 10 * Q; g.strokeRect(10 * Q, 10 * Q, w - 20 * Q, h - 20 * Q); g.strokeStyle = '#c9a35a'; g.lineWidth = 3 * Q; g.strokeRect(24 * Q, 24 * Q, w - 48 * Q, h - 48 * Q); g.beginPath(); g.arc(w / 2, h / 2, w * 0.18, 0, 7); g.stroke(); }, 1, 1);
    const sofa = (x, z, ry, len = 2.4) => { const t = [Math.cos(ry), -Math.sin(ry)], n = [-t[1], t[0]];
      navyB.box([x, 0, z], t, len, 0.9, 0.42, Y0 + 0.06); navyB.box([x - n[0] * 0.38, 0, z - n[1] * 0.38], t, len, 0.18, 0.95, Y0 + 0.06);
      for (const s of [-1, 1]) navyB.box([x + t[0] * s * (len / 2 - 0.1), 0, z + t[1] * s * (len / 2 - 0.1)], t, 0.2, 0.9, 0.65, Y0 + 0.06);
      gB.box([x, 0, z], t, len + 0.04, 0.94, 0.06, Y0); };
    const lounge = (cx, cz, name) => { mesh(new T.PlaneGeometry(4.6, 3.6).rotateX(-Math.PI / 2), lit(rugT, 0.4, { roughness: 0.95 }), cx, Y0 + 0.012, cz, name + '-rug');
      sofa(cx, cz - 1.25, 0); sofa(cx, cz + 1.25, Math.PI);
      gB.box([cx, 0, cz], t0, 1.4, 0.8, 0.05, Y0 + 0.4); glB.box([cx, 0, cz], t0, 1.36, 0.76, 0.03, Y0 + 0.45); for (const [a, b] of [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]]) gB.box([cx + a, 0, cz + b], t0, 0.04, 0.04, 0.4, Y0);
      for (const s of [-1, 1]) { gB.box([cx + s * 1.75, 0, cz - 1.3], t0, 0.05, 0.05, 1.45, Y0); LAMPS.push([cx + s * 1.75, Y0 + 1.6, cz - 1.3, 0.2]); }
      obs(cx - 1.5, cx + 1.5, cz - 1.8, cz + 1.8, Y0 + 1.0, Y0 - 0.5); };
    lounge(-15, zc - 5.0, 't7-ship-lounge-a'); lounge(-15, zc + 5.0, 't7-ship-lounge-b');
    // ===== 안내 데스크 (호두나무 + 금 위판) · 뒤벽 금 이름판 =====
    { const R = 4.2, cx = AX1 + 2.0; for (let k = 0; k < 9; k++) { const a0 = Math.PI - 0.62 + (k * 1.24) / 9, a1 = a0 + 1.24 / 9, am = (a0 + a1) / 2, x = cx + Math.cos(am) * R, z = zc + Math.sin(am) * R, L = R * 1.24 / 9 + 0.05, t = [-Math.sin(am), Math.cos(am)];
        walB.box([x, 0, z], t, L, 0.6, 1.08, Y0); gB.box([x, 0, z], t, L, 0.7, 0.06, Y0 + 1.08); gB.box([x + Math.cos(am) * -0.31, 0, z + Math.sin(am) * -0.31], t, L, 0.02, 0.05, Y0 + 0.55); }
      obs(cx - R - 0.5, AX1, zc - 3, zc + 3, Y0 + 1.2, Y0 - 0.5);
      const sgT = canvasTex(1024 * Q, 256 * Q, (g, w, h) => { g.fillStyle = '#14224a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b46a'; g.lineWidth = 6 * Q; g.strokeRect(8 * Q, 8 * Q, w - 16 * Q, h - 16 * Q); g.fillStyle = '#e8c475'; g.font = `bold ${Math.round(96 * Q)}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PETSTARWAY', w / 2, h * 0.47); g.font = `${Math.round(30 * Q)}px Georgia, serif`; g.fillText('★  STARLIGHT CRUISE  ★', w / 2, h * 0.82); });
      const sg = mesh(new T.PlaneGeometry(6.4, 1.6), new T.MeshBasicMaterial({ map: sgT }), AX1 - 0.03, 5.3, zc, 't7-ship-sign'); sg.rotation.y = -Math.PI / 2;
      for (const s of [-1, 1]) { const m = mesh(new T.PlaneGeometry(1.6, 3.6), new T.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.05, metalness: 1, emissive: 0x2a3040, emissiveIntensity: 0.6 }), AX1 - 0.03, Y0 + 2.2, zc + s * 6.2, 't7-ship-mirror'); m.rotation.y = -Math.PI / 2; gB.box([AX1 - 0.05, 0, zc + s * 6.2], tz, 1.8, 0.06, 3.8, Y0 + 0.3); } }
    // 화분 (금 화분 + 둥근 나무) 네 모서리
    for (const [x, z] of [[AX1 - 1.0, ZL + 1.0], [AX1 - 1.0, ZR - 1.0], [AX0 + 1.0, ZL + 1.0], [AX0 + 1.0, ZR - 1.0]]) { mesh(new T.CylinderGeometry(0.42, 0.32, 0.7, 20), goldM, x, Y0 + 0.35, z, 't7-ship-pot'); const t = mesh(new T.IcosahedronGeometry(0.75, 1), M.hedge || cream, x, Y0 + 1.6, z, 't7-ship-tree'); t.scale.set(1, 1.35, 1); circ(x, z, 0.6, Y0 + 2.5, Y0 - 0.5); }
    // ===== 라운지: 바 · 술병 선반 · 의자 · 원탁 · 기둥 =====
    { const bx0 = -38, bx1 = -27, bz = ZL + 2.2;
      walB.box([(bx0 + bx1) / 2, 0, bz], t0, bx1 - bx0, 0.75, 1.05, Y1); gB.box([(bx0 + bx1) / 2, 0, bz], t0, bx1 - bx0 + 0.1, 0.9, 0.06, Y1 + 1.05); ledB_(bx0, bx1, bz);
      walB.box([(bx0 + bx1) / 2, 0, ZL + 0.25], t0, bx1 - bx0, 0.4, 2.6, Y1);
      const bot = [], r = sgRng(61); for (let k = 0; k < 3; k++) for (let x = bx0 + 0.4; x < bx1 - 0.3; x += 0.3) bot.push([x, Y1 + 1.05 + k * 0.5, ZL + 0.5, r()]);
      for (let k = 0; k < 3; k++) gB.box([(bx0 + bx1) / 2, 0, ZL + 0.5], t0, bx1 - bx0 - 0.2, 0.3, 0.03, Y1 + 1.02 + k * 0.5);
      const bg = new T.CylinderGeometry(0.045, 0.05, 0.3, 8), bim = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: 0xffffff }), bot.length), m4 = new T.Matrix4(), col = new T.Color();
      bot.forEach(([x, y, z, c], i) => { m4.makeTranslation(x, y + 0.15, z); bim.setMatrixAt(i, m4); col.setHSL(c < 0.4 ? 0.08 + c * 0.1 : c < 0.7 ? 0.3 + c * 0.1 : 0.6, 0.7, 0.55); bim.setColorAt(i, col); }); bim.name = 't7-ship-bottles'; IG.add(bim);
      for (let x = bx0 + 0.8; x < bx1 - 0.5; x += 1.25) { mesh(new T.CylinderGeometry(0.04, 0.04, 0.75, 8), goldM, x, Y1 + 0.375, bz + 0.85, 't7-ship-stool'); mesh(new T.CylinderGeometry(0.24, 0.22, 0.1, 16), navyV, x, Y1 + 0.78, bz + 0.85, 't7-ship-stool'); circ(x, bz + 0.85, 0.26, Y1 + 0.9, Y1 - 0.3); } // (2026-12-15 점검 수정) 바 의자 충돌
      obs(bx0, bx1, ZL, bz + 0.45, Y1 + 1.2, Y1 - 0.5); }
    function ledB_(x0, x1, z) { const l = B(1); l.box([(x0 + x1) / 2, 0, z + 0.39], t0, x1 - x0, 0.02, 0.03, Y1 + 0.95); addB(l, new T.MeshBasicMaterial({ color: 0xffd58f }), 't7-ship-bar-led'); }
    { const tables = []; for (const x of [-56, -51, -46, -41]) for (const z of [zc - 6.4, zc, zc + 6.4]) if (!(x === -56 && z === zc)) tables.push([x, z]);
      for (const [x, z] of tables) { mesh(new T.CylinderGeometry(0.55, 0.55, 0.04, 24), goldM, x, Y1 + 0.72, z, 't7-ship-table'); mesh(new T.CylinderGeometry(0.05, 0.2, 0.72, 10), goldM, x, Y1 + 0.36, z, 't7-ship-table'); CANDLES.push({ k: 'table', x, y: Y1 + 0.74, z }); // (2026-12-17) 떠 있던 빛 판 대신 유리 갓 테이블 초
        for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5, cx = x + Math.cos(a) * 1.05, cz = z + Math.sin(a) * 1.05, t = [Math.cos(a + Math.PI / 2), -Math.sin(a + Math.PI / 2)], n = [Math.cos(a), Math.sin(a)];
          creamB.box([cx, 0, cz], [-n[1], n[0]], 0.7, 0.7, 0.42, Y1 + 0.02); navyB.box([cx + n[0] * 0.3, 0, cz + n[1] * 0.3], [-n[1], n[0]], 0.72, 0.14, 0.9, Y1 + 0.02); void t; }
        circ(x, z, 1.5, Y1 + 1.2, Y1 - 0.5); }
      // 창가 둥근 무대 (금 별 무늬)
      const stT = canvasTex(512 * Q, 512 * Q, (g, w, h) => { g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#1b2c5a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.fillStyle = '#d8b46a'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, rr = k % 2 ? w * 0.12 : w * 0.42; g.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } g.fill(); });
      mesh(new T.CylinderGeometry(3.0, 3.05, 0.1, 48), lit(stT, 0.45), -56.5, Y1 + 0.05, zc, 't7-ship-stage');
      for (const x of [-44, -32]) for (const s of [-1, 1]) { const z = zc + s * 4.2; mesh(new T.CylinderGeometry(0.3, 0.3, YC - Y1 - 0.5, 16), goldM, x, (Y1 + YC) / 2, z, 't7-ship-lcol'); circ(x, z, 0.45, YC, Y1 - 0.5); } }
    // 선미 파노라마 창: 금 창살 + 투명 유리 (밖에서는 선미 판 위 밝은 유리가 보임)
    { for (let z = 134; z <= 149.01; z += 2.5) gB.box([LX0 - 0.05, 0, z], tz, 0.12, 0.14, 2.2, 6.1); gB.box([LX0 - 0.05, 0, 141.5], tz, 15.1, 0.16, 0.12, 8.3); gB.box([LX0 - 0.05, 0, 141.5], tz, 15.1, 0.16, 0.12, 6.0);
      const gp = mesh(new T.PlaneGeometry(15, 2.2), glassM, LX0 - 0.1, 7.2, 141.5, 't7-ship-pano-glass'); gp.rotation.y = Math.PI / 2; }
    // ===== 승선교: 선착장 끝 → 배 옆구리 문 (2026-12-14 태현님 요청 "배 들어가는 입구를 더 깔끔하게 · 퀄리티 높게") =====
    // 크루즈 터미널식 덮개 승선교: 티크 판 바닥 + 남색 금테 카펫 + 흰 걸레받이 · 흰 강철 기둥 + 유리 난간 + 황동 손잡이
    // + 흰 아치 늑재 위 둥근(배럴) 덮개(위 흰색 · 아래 남색 + 가운데 빛 줄) + 선착장 쪽 흰 아치 입구(금 닻 메달) + 배 쪽 둥근 금테 문
    { const z0 = 120.6, z1 = 130.0, y0 = 0.07, y1 = Y0, hw = 1.45, yAt = (z) => y0 + ((z - z0) / (z1 - z0)) * (y1 - y0);
      const LEN = Math.hypot(z1 - z0, y1 - y0), SN = (y1 - y0) / LEN, CS = (z1 - z0) / LEN; // 경사 방향 (z, y)
      const nUp = [0, CS, -SN]; // 바닥 면 법선
      const whiteM = new T.MeshStandardMaterial({ color: 0xf3f0e8, roughness: 0.38, metalness: 0.15, emissive: 0x4a4740, emissiveIntensity: 0.55 });
      const wB = B(1), whiteRib = B(1);
      // 바닥: 티크 판 (경사 따라 긴 판 · 판 이음 · 미끄럼 방지 홈)
      const teakT = canvasTex(256 * Q, 512 * Q, (g, w, h) => {
        g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h); const n = 8, pw = w / n;
        for (let i = 0; i < n; i++) { const c = 112 + ((i * 37) % 5) * 6; g.fillStyle = 'rgb(' + (c + 18) + ',' + (c - 24) + ',' + (c - 62) + ')'; g.fillRect(i * pw + 1, 0, pw - 2, h);
          for (let k = 0; k < 18; k++) { g.fillStyle = 'rgba(60,34,16,' + (0.05 + ((i * 7 + k) % 5) * 0.02) + ')'; g.fillRect(i * pw + 2 + ((k * 13) % (pw - 4)), 0, 1, h); }
          g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(i * pw + 1, ((i * 97) % 7) / 7 * h, pw - 2, 2); }
        g.fillStyle = 'rgba(30,18,8,.6)'; for (let i = 0; i <= n; i++) g.fillRect(i * pw - 1, 0, 2, h); });
      teakT.wrapS = teakT.wrapT = T.RepeatWrapping;
      const deck = B(1), vR = LEN / 2.2;
      deck.quad([-hw, y0, z0], [hw, y0, z0], [hw, y1, z1], [-hw, y1, z1], nUp, [[0, 0], [1, 0], [1, vR], [0, vR]]);
      deck.quad([-hw, y0 - 0.22, z0], [hw, y0 - 0.22, z0], [hw, y1 - 0.22, z1], [-hw, y1 - 0.22, z1], [0, -1, 0]);
      addB(deck, new T.MeshStandardMaterial({ map: teakT, color: 0xffffff, roughness: 0.55, emissive: 0x3a2412, emissiveIntensity: 0.55 }), 't7-ship-gangway-floor');
      // 가운데 카펫 (남색 + 금 테 두 줄 + 은은한 무늬), 바닥보다 1cm 위
      const runT = canvasTex(256 * Q, 512 * Q, (g, w, h) => {
        g.fillStyle = '#1b2c5a'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#d8b46a'; g.fillRect(w * 0.06, 0, w * 0.035, h); g.fillRect(w * 0.905, 0, w * 0.035, h);
        g.fillStyle = 'rgba(216,180,106,.55)'; g.fillRect(w * 0.13, 0, w * 0.012, h); g.fillRect(w * 0.858, 0, w * 0.012, h);
        g.fillStyle = 'rgba(216,180,106,.22)'; for (let y = h / 8; y < h; y += h / 4) { g.beginPath(); g.moveTo(w / 2, y - w * 0.16); g.lineTo(w * 0.66, y); g.lineTo(w / 2, y + w * 0.16); g.lineTo(w * 0.34, y); g.closePath(); g.fill(); } });
      runT.wrapS = runT.wrapT = T.RepeatWrapping;
      const run = B(1), rw = 0.72, lift = 0.012, vr = LEN / 1.6;
      run.quad([-rw, y0 + lift, z0 + 0.05], [rw, y0 + lift, z0 + 0.05], [rw, y1 + lift, z1], [-rw, y1 + lift, z1], nUp, [[0, 0], [1, 0], [1, vr], [0, vr]]);
      addB(run, new T.MeshStandardMaterial({ map: runT, color: 0xffffff, roughness: 0.9, emissive: 0x0d1838, emissiveIntensity: 0.45 }), 't7-ship-gangway-runner');
      // 미끄럼 방지 황동 줄 (카펫 양옆 바닥에만, 얇게)
      for (let z = z0 + 0.45; z < z1 - 0.2; z += 0.45) for (const s of [-1, 1]) gB.box([s * (rw + (hw - rw) / 2), 0, z], t0, hw - rw - 0.12, 0.022, 0.008, yAt(z) + 0.004);
      // 흰 걸레받이 (경사 따라)
      for (const s of [-1, 1]) { wB.quad([s * hw, y0 - 0.22, z0], [s * hw, y1 - 0.22, z1], [s * hw, y1 + 0.22, z1], [s * hw, y0 + 0.22, z0], [s, 0, 0]); wB.quad([s * (hw - 0.05), y0 + 0.22, z0], [s * (hw - 0.05), y1 + 0.22, z1], [s * (hw - 0.05), y1 - 0.02, z1], [s * (hw - 0.05), y0 - 0.02, z0], [-s, 0, 0]); wB.quad([s * (hw - 0.05), y0 + 0.22, z0], [s * hw, y0 + 0.22, z0], [s * hw, y1 + 0.22, z1], [s * (hw - 0.05), y1 + 0.22, z1], [0, 1, 0]); }
      // 기둥 6칸 (흰 강철) + 유리 난간 + 황동 둥근 손잡이 + 흰 아치 늑재
      const nB = 6, HR = 1.02, HT = 2.32, RISE = 0.42, NA = 12;
      const arcY = (u) => HT + RISE * (1 - u * u); // u = -1 ~ 1 (가로)
      const ribAt = (z) => { const y = yAt(z), pts = []; for (let i = 0; i <= NA; i++) { const u = -1 + (2 * i) / NA; pts.push([u * (hw + 0.12), y + arcY(u), z]); } for (let i = 0; i < NA; i++) beam(whiteRib, pts[i], pts[i + 1], 0.045); };
      for (let k = 0; k <= nB; k++) { const z = z0 + 0.12 + (k * (z1 - z0 - 0.24)) / nB, y = yAt(z);
        for (const s of [-1, 1]) { wB.box([s * hw, 0, z], t0, 0.09, 0.09, HT + 0.05, y - 0.22); gB.box([s * hw, 0, z], t0, 0.12, 0.12, 0.05, y + HR - 0.06); }
        ribAt(z); }
      for (const s of [-1, 1]) {
        glB.quad([s * (hw - 0.02), y0 + 0.24, z0], [s * (hw - 0.02), y1 + 0.24, z1], [s * (hw - 0.02), y1 + HR - 0.04, z1], [s * (hw - 0.02), y0 + HR - 0.04, z0], [s, 0, 0]);
        beam(gB, [s * (hw - 0.07), y0 + HR, z0 + 0.05], [s * (hw - 0.07), y1 + HR, z1 - 0.05], 0.032);
        beam(wB, [s * hw, y0 + HR + 0.02, z0], [s * hw, y1 + HR + 0.02, z1], 0.03); // 기둥 위 흰 보
        beam(wB, [s * (hw + 0.12), y0 + HT, z0 - 0.25], [s * (hw + 0.12), y1 + HT, z1], 0.05); // 덮개 아래 처마 보
      }
      // 둥근 덮개: 위 흰색 · 아래 남색, 가장자리 금 테
      { const top = B(1), und = B(1), za = z0 - 0.25, zb = z1, ya = yAt(za), yb = yAt(zb);
        for (let i = 0; i < NA; i++) { const u0 = -1 + (2 * i) / NA, u1 = -1 + (2 * (i + 1)) / NA, x0 = u0 * (hw + 0.2), x1 = u1 * (hw + 0.2), h0 = arcY(u0) + 0.04, h1 = arcY(u1) + 0.04, um = (u0 + u1) / 2, nx = 2 * RISE * um / (hw + 0.2), nn = Math.hypot(nx, 1);
          top.quad([x0, ya + h0, za], [x1, ya + h1, za], [x1, yb + h1, zb], [x0, yb + h0, zb], [nx / nn, 1 / nn, 0]);
          und.quad([x1, ya + h1 - 0.03, za], [x0, ya + h0 - 0.03, za], [x0, yb + h0 - 0.03, zb], [x1, yb + h1 - 0.03, zb], [-nx / nn, -1 / nn, 0]); }
        addB(top, whiteM, 't7-ship-gangway-roof'); addB(und, navyV, 't7-ship-gangway-roof-under');
        for (const s of [-1, 1]) beam(gB, [s * (hw + 0.2), ya + HT + 0.02, za], [s * (hw + 0.2), yb + HT + 0.02, zb], 0.028);
        // 덮개 앞 끝 테 (흰 아치 띠 + 금 줄)
        const fr = []; for (let i = 0; i <= NA; i++) { const u = -1 + (2 * i) / NA; fr.push([u * (hw + 0.2), ya + arcY(u) + 0.02, za]); } for (let i = 0; i < NA; i++) { beam(whiteRib, fr[i], fr[i + 1], 0.07); beam(gB, [fr[i][0], fr[i][1] + 0.08, fr[i][2] - 0.02], [fr[i + 1][0], fr[i + 1][1] + 0.08, fr[i + 1][2] - 0.02], 0.022); } }
      // 빛: 덮개 아래 가운데 빛 줄 + 걸레받이 발밑 등
      { const lp = []; for (let z = z0 + 0.3; z < z1; z += 0.75) lp.push(0, yAt(z) + HT + RISE - 0.06, z); const p = glowPoints(lp, 0.42, IG, 't7-ship-gangway-lights'); if (p) p.material.color.setHex(0xffe2b0);
        const fp = []; for (let k = 0; k < nB; k++) { const z = z0 + 0.12 + ((k + 0.5) * (z1 - z0 - 0.24)) / nB; for (const s of [-1, 1]) fp.push(s * (hw - 0.1), yAt(z) + 0.14, z); } const q = glowPoints(fp, 0.22, IG, 't7-ship-gangway-step'); if (q) q.material.color.setHex(0xffd9a0); }
      // 받침 기둥 (물 속까지 흰 원기둥 + 금 띠)
      for (const z of [125.2, 129.0]) for (const s of [-1, 1]) { beam(wB, [s * (hw - 0.35), -1.4, z], [s * (hw - 0.35), yAt(z) - 0.22, z], 0.13); gB.box([s * (hw - 0.35), 0, z], t0, 0.3, 0.3, 0.05, yAt(z) - 0.32); }
      // 선착장 쪽 입구: 흰 사각 기둥 2개(금 머리 · 받침) + 위 아치 판(남색 + 금 닻 · 별 메달)
      { const zp = z0 - 0.3, yp = yAt(z0);
        for (const s of [-1, 1]) { wB.box([s * (hw + 0.24), 0, zp], t0, 0.3, 0.3, HT + 0.3, yp - 0.05); gB.box([s * (hw + 0.24), 0, zp], t0, 0.36, 0.36, 0.08, yp - 0.05); gB.box([s * (hw + 0.24), 0, zp], t0, 0.36, 0.36, 0.06, yp + HT + 0.22); }
        const sh = new T.Shape(), W2 = hw + 0.39, Hb = HT + 0.28; sh.moveTo(-W2, 0); sh.lineTo(W2, 0); sh.lineTo(W2, 0.1); sh.quadraticCurveTo(W2 * 0.55, RISE + 0.62, 0, RISE + 0.66); sh.quadraticCurveTo(-W2 * 0.55, RISE + 0.62, -W2, 0.1); sh.lineTo(-W2, 0);
        const hole = new T.Path(); hole.moveTo(-hw - 0.08, 0.02); hole.lineTo(hw + 0.08, 0.02); hole.quadraticCurveTo(0, RISE + 0.18, -hw - 0.08, 0.02); sh.holes.push(hole);
        const ag = new T.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false, curveSegments: 18 }); const am = mesh(ag, whiteM, 0, yp + Hb, zp - 0.11, 't7-ship-gangway-portal'); am.castShadow = false;
        const pl = new T.Mesh(new T.CircleGeometry(0.27, 32), navyV); pl.position.set(0, yp + Hb + RISE + 0.22, zp - 0.125); pl.rotation.y = Math.PI; IG.add(pl);
        const ring = new T.Mesh(new T.TorusGeometry(0.28, 0.03, 8, 40), goldM); ring.position.copy(pl.position); IG.add(ring);
        const anc = new T.Shape(); // 금 닻
        anc.moveTo(-0.025, 0.16); anc.lineTo(0.025, 0.16); anc.lineTo(0.025, -0.08); anc.quadraticCurveTo(0.1, -0.08, 0.15, 0.0); anc.lineTo(0.17, -0.04); anc.quadraticCurveTo(0.12, -0.15, 0.0, -0.16); anc.quadraticCurveTo(-0.12, -0.15, -0.17, -0.04); anc.lineTo(-0.15, 0.0); anc.quadraticCurveTo(-0.1, -0.08, -0.025, -0.08); anc.lineTo(-0.025, 0.16);
        const am2 = new T.Mesh(new T.ShapeGeometry(anc), goldM); am2.position.set(0, pl.position.y - 0.01, zp - 0.13); am2.rotation.y = Math.PI; IG.add(am2);
        const bar = new T.Mesh(new T.BoxGeometry(0.2, 0.035, 0.01), goldM); bar.position.set(0, pl.position.y + 0.1, zp - 0.132); IG.add(bar);
        const top2 = new T.Mesh(new T.TorusGeometry(0.035, 0.012, 6, 16), goldM); top2.position.set(0, pl.position.y + 0.185, zp - 0.13); IG.add(top2);
        const lp2 = glowPoints([-hw - 0.24, yp + HT + 0.45, zp - 0.2, hw + 0.24, yp + HT + 0.45, zp - 0.2], 0.55, IG, 't7-ship-gangway-portal-lamp'); if (lp2) lp2.material.color.setHex(0xffe0a8); }
      // 배 옆구리 문: 흰 문틀(둥근 머리) + 금 테 + 양옆 벽등 + 위 별 빛 (예전 남색 차양 상자는 없앰)
      { const zd = 129.97, yb = Y0 - 0.06, DW = 1.62, DH = 2.35;
        const ds = new T.Shape(); ds.moveTo(-DW - 0.22, 0); ds.lineTo(DW + 0.22, 0); ds.lineTo(DW + 0.22, DH); ds.quadraticCurveTo(0, DH + 0.95, -DW - 0.22, DH); ds.lineTo(-DW - 0.22, 0);
        const dh = new T.Path(); dh.moveTo(-DW, 0.01); dh.lineTo(DW, 0.01); dh.lineTo(DW, DH); dh.quadraticCurveTo(0, DH + 0.7, -DW, DH); dh.lineTo(-DW, 0.01); ds.holes.push(dh);
        const dm = mesh(new T.ExtrudeGeometry(ds, { depth: 0.14, bevelEnabled: false, curveSegments: 20 }), whiteM, 0, yb, zd - 0.14, 't7-ship-door-frame'); dm.castShadow = false;
        const gl = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = -DW - 0.04 + t * 2 * (DW + 0.04), u = x / (DW + 0.04); gl.push([x, yb + DH + 0.02 + 0.36 * (1 - u * u), zd - 0.16]); }
        for (let i = 0; i < 16; i++) beam(gB, gl[i], gl[i + 1], 0.025);
        for (const s of [-1, 1]) { beam(gB, [s * (DW + 0.04), yb, zd - 0.16], [s * (DW + 0.04), yb + DH + 0.04, zd - 0.16], 0.025); gB.box([s * (DW + 0.6), 0, zd - 0.08], t0, 0.12, 0.1, 0.32, yb + 1.75); }
        const sl = glowPoints([-(DW + 0.6), yb + 2.15, zd - 0.2, DW + 0.6, yb + 2.15, zd - 0.2], 0.6, IG, 't7-ship-door-sconce'); if (sl) sl.material.color.setHex(0xffe0a8);
        const sp = glowPoints([0, yb + DH + 1.15, zd - 0.2], 1.0, IG, 't7-ship-door-star'); if (sp) sp.material.color.setHex(0xffe6a8); }
      addB(wB, whiteM, 't7-ship-gangway-white'); addB(whiteRib, whiteM, 't7-ship-gangway-ribs'); }
    addB(gB, goldM, 't7-ship-in-gold'); addB(navyB, navyV, 't7-ship-in-navy'); addB(walB, walnut, 't7-ship-in-walnut'); addB(creamB, cream, 't7-ship-in-cream'); addB(marB, marbleM, 't7-ship-in-marble');
    addB(glB, glassM, 't7-ship-in-glass'); addB(carpetB, navyV, 't7-ship-stair-carpet'); addB(blackB2, blackL, 't7-ship-in-black');
    for (const m of IG.children) { m.castShadow = false; m.receiveShadow = false; }
    // ===== 바닥 · 충돌 =====
    FLOORS.push({ k: 'rampZ', x0: -1.45, x1: 1.45, z0: 120.6, z1: 130.0, y0: 0.02, y1: Y0 });
    FLOORS.push({ k: 'rect', x0: -1.6, x1: 1.6, z0: 129.9, z1: ZL + 0.2, y: Y0 });
    FLOORS.push({ k: 'rect', x0: AX0 - 0.4, x1: AX1, z0: ZL, z1: ZR, y: Y0 });
    FLOORS.push({ k: 'rampX', x0: SX, x1: AX0, z0: zc - SW, z1: zc + SW, y0: Y0, y1: Y1, st: 16, sc: 1 });
    FLOORS.push({ k: 'rect', x0: LX0, x1: AX0, z0: ZL, z1: ZR, y: Y1 });
    obs(LX0 - 0.6, -1.55, ZL - 0.6, ZL, 9.8, 2.0); obs(1.55, AX1 + 0.6, ZL - 0.6, ZL, 9.8, 2.0);
    obs(-1.95, -1.5, 129.4, ZL, 9.8, 2.0); obs(1.5, 1.95, 129.4, ZL, 9.8, 2.0); obs(-1.6, 1.6, 129.4, ZL, 9.8, 4.75);
    obs(LX0 - 0.6, AX1 + 0.6, ZR, ZR + 0.6, 9.8, 2.0); obs(AX1, AX1 + 0.6, ZL, ZR, 9.8, 2.0); obs(LX0 - 0.6, LX0, ZL, ZR, 9.8, 5.0);
    obs(LX0 - 0.6, AX1 + 0.6, 129.4, ZR + 0.6, 9.9, YC + 0.05);
    obs(LX0, AX0 - 0.3, ZL, ZR, Y1 - 0.05, 3.5);
    obs(AX0 - 0.6, AX0, ZL, zc - SW, Y1 - 0.05, 2.0); obs(AX0 - 0.6, AX0, zc + SW, ZR, Y1 - 0.05, 2.0);
    obs(AX0 - 0.1, AX0 + 0.25, ZL, zc - SW, Y1 + 1.2, Y1 - 0.05); obs(AX0 - 0.1, AX0 + 0.25, zc + SW, ZR, Y1 + 1.2, Y1 - 0.05);
    for (const s of [-1, 1]) obs(AX0 - 0.2, SX + 0.55, zc + s * (SW + 0.02) - 0.08, zc + s * (SW + 0.02) + 0.08, 9.0, 2.0);
    // 가까울 때만 그림 (멀리서는 배 껍데기에 가려 안 보임)
    TICKS.push(() => { const p = camera.position; IG.visible = Math.hypot(p.x, p.z - 130) < 120 || (p.z > 117 && p.x > LX0 - 6 && p.x < AX1 + 8); }); // 2026-12-14: 들어갈 때만 뜨던 실내 → 멀리서부터 보이게
    LAY.shipIn = { ZL, ZR, AX0, AX1, LX0, Y0, Y1 };
  }
  function sgShip() {
    const R = sgRng(77131), X0 = -62, X1 = 62, LEN = X1 - X0, ZC = 141.5, B = 11.5, D = 7.5, HD = 9.2;
    const G = new T.Group(); G.name = 't7-ship'; const GY = -0.3; G.position.set(0, GY, ZC); scene.add(G);
    const VY0 = -8, VY1 = 12, vOf = (y) => (y - VY0) / (VY1 - VY0);
    const own = (b) => { const i = GBS.indexOf(b); if (i >= 0) GBS.splice(i, 1); return b; };
    const meshOf = (b, mat, name) => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.name = name; G.add(m); return m; };
    // --- 선체 그림: 창 자리를 먼저 정해 색 그림 · 발광 그림에 똑같이 그림
    const portH = [], upW = [];
    for (const y of [2.1, 3.9]) for (let m = 26; m < LEN - 26; m += 1.25) portH.push([m, y, R() < 0.58]);
    for (let m = 5; m < LEN - 5; m += 1.6) upW.push([m, 7.7, R() < 0.78]);
    const NAME = 'PETSTARWAY';
    const hullDraw = (emit) => (g, w, h) => {
      const sx = w / LEN, sy = h / (VY1 - VY0), px = (m) => m * sx, py = (y) => (1 - vOf(y)) * h;
      if (emit) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
      else {
        g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#132440'; g.fillRect(0, py(6.2), w, py(0.6) - py(6.2));
        g.fillStyle = '#f2efe8'; g.fillRect(0, py(0.6), w, py(0.15) - py(0.6));
        g.fillStyle = '#7c2024'; g.fillRect(0, py(0.15), w, h - py(0.15));
        g.fillStyle = '#d2ad5c'; g.fillRect(0, py(6.32), w, Math.max(2, 0.09 * sy)); g.fillRect(0, py(5.9), w, Math.max(1, 0.04 * sy));
        g.fillStyle = 'rgba(255,255,255,0.04)'; for (let m = 0; m < LEN; m += 6) g.fillRect(px(m), py(6.2), 1, py(0.6) - py(6.2));
        g.fillStyle = 'rgba(0,0,0,0.05)'; for (let m = 0; m < LEN; m += 6) g.fillRect(px(m), 0, 1, py(6.2));
        for (const m of [3.2, LEN - 3.2]) { g.fillStyle = '#0b1424'; g.beginPath(); g.ellipse(px(m), py(4.6), 0.9 * sx, 0.7 * sy, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#323c50'; g.beginPath(); g.ellipse(px(m), py(4.6), 0.55 * sx, 0.42 * sy, 0, 0, Math.PI * 2); g.fill(); }
      }
      for (const [m, y, lit] of portH) { g.fillStyle = emit ? (lit ? '#ffcf8f' : '#000') : (lit ? '#ffe1b0' : '#2a3a56'); g.beginPath(); g.ellipse(px(m), py(y), 0.24 * sx, 0.24 * sy, 0, 0, Math.PI * 2); g.fill(); if (!emit) { g.strokeStyle = '#b9bec8'; g.lineWidth = 1.2; g.stroke(); } }
      for (const [m, y, lit] of upW) { const ww = 0.95 * sx, hh = 0.75 * sy; g.fillStyle = emit ? (lit ? '#ffc98a' : '#000') : (lit ? '#ffe0ad' : '#24344e'); g.fillRect(px(m) - ww / 2, py(y) - hh / 2, ww, hh); }
      // 배 이름: 양 끝에 하나씩 (이쪽 면은 뱃머리 · 건너편 면은 배꼬리에서 바르게 읽힘). 가로 · 세로 m당 픽셀이 달라 글자 비율을 맞춤
      const k = sx / sy, fh = Math.round(1.7 * sy);
      g.save(); g.scale(k, 1); g.font = `bold ${fh}px Georgia, 'Times New Roman', serif`; g.textBaseline = 'alphabetic'; g.fillStyle = emit ? '#6a5326' : '#d8b46a';
      g.textAlign = 'left'; g.fillText(NAME, px(6.5) / k, py(3.3));
      g.textAlign = 'right'; g.fillText(NAME, px(LEN - 6.5) / k, py(3.3));
      g.restore();
    };
    const mobS = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, HW = mobS ? 2048 : 4096, HH = mobS ? 256 : 512; // 폰은 그림 크기 절반
    const hullMap = canvasTex(HW, HH, hullDraw(false)), hullEm = canvasTex(HW, HH, hullDraw(true));
    for (const t of [hullMap, hullEm]) { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; }
    const hullM = new T.MeshStandardMaterial({ map: hullMap, emissiveMap: hullEm, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.4, metalness: 0.12 });
    // --- 선체 곡면
    const NS = 80, NV = 16;
    const sheer = (s) => HD + 2.3 * Math.pow(Math.max(0, (s - 0.7) / 0.3), 2) + 0.4 * Math.pow(Math.max(0, (0.1 - s) / 0.1), 2);
    const halfB = (s) => (s > 0.6 ? B * Math.pow(Math.max(0, 1 - Math.pow((s - 0.6) / 0.4, 2)), 0.62) : s < 0.05 ? B * (0.92 + (0.08 * s) / 0.05) : B);
    const keelY = (s) => (s < 0.07 ? -D + ((0.07 - s) / 0.07) * 4.8 : -D);
    const rake = (s) => 15 * Math.pow(Math.max(0, (s - 0.6) / 0.4), 1.5);
    const vsh = (s) => Math.min(1, Math.max(0, (s - 0.5) / 0.5)) * 0.8;
    const hp = (i, j, side) => {
      const s = i / NS, t = j / NV, yd = sheer(s), yk = keelY(s), y = yd - t * (yd - yk);
      const bil = t < 0.72 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.72) / 0.28, 2)));
      return [X0 + s * LEN - rake(s) * t, y, side * halfB(s) * bil * (1 - vsh(s) * t)];
    };
    { const pos = [], uv = [], idx = [];
      for (const side of [-1, 1]) {
        const base = pos.length / 3;
        for (let i = 0; i <= NS; i++) for (let j = 0; j <= NV; j++) { const p = hp(i, j, side); pos.push(p[0], p[1], p[2]); uv.push(side < 0 ? (X1 - p[0]) / LEN : (p[0] - X0) / LEN, vOf(p[1])); }
        for (let i = 0; i < NS; i++) for (let j = 0; j < NV; j++) { if (side < 0 && (i === 39 || i === 40) && (j === 4 || j === 5)) continue; // 승선 문 (2026-12-14)
          const a = base + i * (NV + 1) + j, b = a + NV + 1, c = b + 1, d = a + 1; if (side < 0) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); }
      }
      // 선미 판 (평평한 꼬리): 그림의 창 없는 끝 줄(u≈0)을 써서 띠 색만 보이게
      const ring = []; for (let j = 0; j <= NV; j++) ring.push(hp(0, j, -1)); for (let j = NV - 1; j >= 0; j--) ring.push(hp(0, j, 1));
      const c = [0, 0, 0]; for (const p of ring) { c[0] += p[0] / ring.length; c[1] += p[1] / ring.length; c[2] += p[2] / ring.length; }
      const b0 = pos.length / 3; pos.push(c[0], c[1], c[2]); uv.push(0.001, vOf(c[1]));
      for (const p of ring) { pos.push(p[0], p[1], p[2]); uv.push(0.001, vOf(p[1])); }
      for (let k = 0; k < ring.length - 1; k++) idx.push(b0, b0 + 1 + k, b0 + 2 + k);
      idx.push(b0, b0 + ring.length, b0 + 1); // 위쪽(갑판 높이) 닫는 삼각형
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T.Mesh(g, hullM); m.name = 't7-ship-hull'; G.add(m);
      // 주갑판 (티크)
      const dp = [], di = [];
      for (let i = 0; i <= NS; i++) { const a = hp(i, 0, -1), b = hp(i, 0, 1); dp.push(a[0], a[1] + 0.01, a[2], b[0], b[1] + 0.01, b[2]); }
      for (let i = 0; i < NS; i++) { const a = i * 2; di.push(a, a + 1, a + 3, a, a + 3, a + 2); }
      const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); dg.setIndex(di); dg.computeVertexNormals();
      const dm = new T.Mesh(dg, new T.MeshStandardMaterial({ color: 0x9a7552, roughness: 0.8 })); dm.name = 't7-ship-deck'; G.add(dm);
    }
    // --- 객실 층 그림 (48m = 3m 방 16칸, 발코니 유리 난간 · 칸막이 · 불 켠 방)
    const LIT = []; for (let c = 0; c < 16; c++) LIT.push(R() < 0.62);
    const cabDraw = (emit) => (g, w, h) => {
      const sx = w / 48, sy = h / 2.9, Y = (y) => h - y * sy;
      g.fillStyle = emit ? '#000' : '#f4f2ed'; g.fillRect(0, 0, w, h);
      for (let c = 0; c < 16; c++) {
        const x = c * 3, lit = LIT[c];
        if (emit) { if (lit) { g.fillStyle = '#ffc684'; g.fillRect((x + 0.22) * sx, Y(2.55), 2.56 * sx, (2.55 - 1.22) * sy); g.fillStyle = '#7a5530'; g.fillRect((x + 0.22) * sx, Y(1.22), 2.56 * sx, (1.22 - 0.35) * sy); } continue; }
        const gr = g.createLinearGradient(0, Y(2.55), 0, Y(0.35)); if (lit) { gr.addColorStop(0, '#ffe3b4'); gr.addColorStop(1, '#e8b67a'); } else { gr.addColorStop(0, '#2c4466'); gr.addColorStop(1, '#162238'); }
        g.fillStyle = gr; g.fillRect((x + 0.22) * sx, Y(2.55), 2.56 * sx, (2.55 - 0.35) * sy);
        if (lit) { g.fillStyle = 'rgba(170,96,60,0.38)'; g.fillRect((x + 0.22) * sx, Y(2.55), 0.55 * sx, 2.2 * sy); g.fillRect((x + 2.23) * sx, Y(2.55), 0.55 * sx, 2.2 * sy); }
        else { g.fillStyle = 'rgba(160,190,220,0.18)'; g.beginPath(); g.moveTo((x + 0.5) * sx, Y(2.55)); g.lineTo((x + 1.3) * sx, Y(2.55)); g.lineTo((x + 0.6) * sx, Y(0.35)); g.lineTo((x + 0.22) * sx, Y(0.35)); g.fill(); }
        g.fillStyle = 'rgba(175,210,230,0.5)'; g.fillRect((x + 0.05) * sx, Y(1.15), 2.9 * sx, (1.15 - 0.12) * sy);
        g.fillStyle = '#ffffff'; g.fillRect((x + 0.05) * sx, Y(1.22), 2.9 * sx, 0.08 * sy);
        g.fillStyle = '#e4e1da'; g.fillRect((x - 0.09) * sx, 0, 0.18 * sx, h); g.fillRect(x * sx, Y(2.9), 3 * sx, 0.3 * sy);
      }
    };
    const cabMap = canvasTex(2048, 128, cabDraw(false)), cabEm = canvasTex(2048, 128, cabDraw(true));
    const cabMat = (off) => { const a = cabMap.clone(), b = cabEm.clone(); a.needsUpdate = b.needsUpdate = true; a.offset.x = b.offset.x = off; return new T.MeshStandardMaterial({ map: a, emissiveMap: b, emissive: 0xffffff, emissiveIntensity: 0.95, roughness: 0.45 }); };
    const whiteM = new T.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.5, emissive: 0x23252b, emissiveIntensity: 1 });
    const glassM = new T.MeshStandardMaterial({ color: 0x0d1a2b, roughness: 0.08, metalness: 0.7, emissive: 0x1d3c5c, emissiveIntensity: 0.7 });
    const ledM = new T.MeshBasicMaterial({ color: 0x86ecff, fog: true });
    // --- 객실 층 · 슬래브
    const DH = 2.9, SL = 0.3, NK = 6;
    const outline = (xa, xb, hw, rf, n = 16) => { const P = [[xa, -hw], [xb - rf, -hw]]; for (let k = 1; k < n; k++) { const a = -Math.PI / 2 + (k / n) * Math.PI; P.push([xb - rf + rf * Math.cos(a), hw * Math.sin(a)]); } P.push([xb - rf, hw], [xa, hw]); return P; };
    const offs = (P, d) => { const n = P.length, N = []; for (let i = 0; i < n; i++) { const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0) || 1; N.push([(z1 - z0) / L, -(x1 - x0) / L]); }
      return P.map(([x, z], i) => { const a = N[(i - 1 + n) % n], b = N[i]; let nx = a[0] + b[0], nz = a[1] + b[1]; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L; const c = Math.max(0.5, nx * b[0] + nz * b[1]); return [x + (nx * d) / c, z + (nz * d) / c]; }); };
    const walls = (bld, P, y0, y1, uvLen, pick) => { let acc = 0; const n = P.length;
      for (let i = 0; i < n; i++) { const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-4) continue; const bb = pick ? pick(i) : bld;
        const u0 = acc / uvLen, u1 = (acc + L) / uvLen; acc += L;
        bb.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [(z1 - z0) / L, 0, -(x1 - x0) / L], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]); } };
    const cap = (P, y, up, mat, name) => { const sh = new T.Shape(P.map(([x, z]) => new T.Vector2(x, up ? -z : z))); const g = new T.ShapeGeometry(sh, 2); g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); g.translate(0, y, 0); const m = new T.Mesh(g, mat); m.name = name; G.add(m); return m; };
    const slabB = own(new GB(4)), ledB = own(new GB(4)), glassB = own(new GB(4)), rimB = own(new GB(4));
    const DK = [];
    for (let k = 0; k < NK; k++) {
      const y0 = HD + k * (DH + SL), xa = X0 + 8 + k * 2.6, xb = X1 - 30 - k * 4.4, hw = B - 1.2 - k * 0.28, rf = hw * 0.78;
      const P = outline(xa, xb, hw, rf); DK.push({ y0, xa, xb, hw, rf, P });
      const cb = own(new GB(4)), arcFrom = 1, arcTo = P.length - 3; // 앞 둥근 면 = 1 ~ n-3 번 변
      walls(cb, P, y0, y0 + DH, 48, (i) => (k === 4 && i >= arcFrom && i <= arcTo ? glassB : cb));
      meshOf(cb, cabMat(R()), 't7-ship-cabins');
      const PS = offs(P, 0.45), ys = y0 + DH;
      walls(slabB, PS, ys, ys + SL, 10);
      cap(PS, ys, false, whiteM, 't7-ship-slab-under'); cap(PS, ys + SL, true, whiteM, 't7-ship-slab-top');
      walls(ledB, offs(P, 0.47), ys + 0.1, ys + 0.17, 10);
    }
    const yTop = HD + NK * (DH + SL), top = DK[NK - 1];
    // 맨 위 갑판 유리 바람막이 (투명)
    { const gw = own(new GB(4)); walls(gw, offs(top.P, 0.25), yTop, yTop + 1.15, 10); meshOf(gw, new T.MeshStandardMaterial({ color: 0xa8d8ea, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }), 't7-ship-windscreen'); walls(rimB, offs(top.P, 0.25), yTop + 1.15, yTop + 1.22, 10); }
    // 함교 날개 (4층 앞, 선체 폭 끝까지) + 창 띠
    { const d4 = DK[4], xw = d4.xb - d4.rf - 1.6, wy = d4.y0;
      slabB.box([xw, 0, 0], [0, 1], 2 * (B + 0.3), 2.6, DH, wy);
      glassB.box([xw, 0, 0], [0, 1], 2 * (B + 0.32), 2.64, 1.15, wy + 1.35);
      ledB.box([xw, 0, 0], [0, 1], 2 * (B + 0.34), 2.68, 0.07, wy + DH - 0.25); }
    // --- 구명정 (오렌지) + 지지대
    { const bx = [], gDav = own(new GB(3));
      for (let x = -34; x <= 24; x += 6.4) for (const s of [-1, 1]) { bx.push([x, HD + 1.55, s * (B - 1.2 + 1.25)]); for (const dx of [-1.7, 1.7]) { gDav.box([x + dx, 0, s * 10.45], [1, 0], 0.2, 0.2, 2.65, HD); gDav.box([x + dx, 0, s * 11.05], [0, 1], 1.4, 0.2, 0.18, HD + 2.65); } }
      const cg = new T.CapsuleGeometry(1.05, 3.6, 4, 12); cg.rotateZ(Math.PI / 2); cg.scale(1, 0.95, 0.9);
      const im = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ color: 0xff7a1c, roughness: 0.45, emissive: 0x3a1400, emissiveIntensity: 1 }), bx.length), m4 = new T.Matrix4();
      bx.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); im.setMatrixAt(i, m4); }); im.name = 't7-ship-lifeboats'; G.add(im);
      meshOf(gDav, new T.MeshStandardMaterial({ color: 0xb8bcc4, roughness: 0.5, metalness: 0.5 }), 't7-ship-davits'); }
    // --- 굴뚝 (흰 몸 · 청록 띠 · 검은 끝, 뒤로 살짝 누움)
    { const ft = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#16a59c'; g.fillRect(0, h * 0.14, w, h * 0.16); g.fillStyle = '#d2ad5c'; g.fillRect(0, h * 0.30, w, h * 0.02); g.fillRect(0, h * 0.12, w, h * 0.015); g.fillStyle = '#16181c'; g.fillRect(0, 0, w, h * 0.07); });
      ft.wrapT = T.ClampToEdgeWrapping; ft.needsUpdate = true;
      const fg = new T.CylinderGeometry(3.3, 4.2, 11, 32, 1, true); fg.scale(1.65, 1, 1);
      const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: ft, roughness: 0.45, side: T.DoubleSide })); f.position.set(-30, yTop + 5.2, 0); f.rotation.z = 0.12; f.name = 't7-ship-funnel'; G.add(f);
      const fc = new T.Mesh(new T.CircleGeometry(3.2, 32), new T.MeshBasicMaterial({ color: 0x0c0d10 })); fc.scale.set(1.62, 1, 1); fc.rotation.x = -Math.PI / 2; fc.position.set(0, 5.0, 0); f.add(fc);
      DK.funnelTop = [-30 - Math.sin(0.12) * 5.5, yTop + 5.2 + Math.cos(0.12) * 5.5]; }
    // --- 돛대 · 레이더 · 레이더 돔
    const MX = top.xb - top.rf - 3;
    { const mm = new T.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.45 });
      const ms = new T.Mesh(new T.CylinderGeometry(0.16, 0.32, 9.5, 12), mm); ms.position.set(MX, yTop + 4.75, 0); G.add(ms);
      const yd = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 4.4), mm); yd.position.set(MX, yTop + 7.2, 0); G.add(yd);
      const rd = new T.Mesh(new T.BoxGeometry(0.35, 0.22, 3.4), new T.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.5 })); rd.position.set(MX, yTop + 8.2, 0); G.add(rd);
      TICKS.push((t) => { rd.rotation.y = t * 1.4; });
      for (const s of [-1, 1]) { const dm = new T.Mesh(new T.SphereGeometry(0.95, 20, 14), mm); dm.position.set(MX - 4, yTop + 2.6, s * 3.2); G.add(dm); const pole = new T.Mesh(new T.CylinderGeometry(0.2, 0.25, 1.7, 10), mm); pole.position.set(MX - 4, yTop + 0.85, s * 3.2); G.add(pole); } }
    // --- 수영장 · 선베드 · 물미끄럼틀
    { const px0 = -17, px1 = -4, pz = 3.4;
      rimB.box([(px0 + px1) / 2, 0, -pz - 0.2], [1, 0], px1 - px0 + 0.8, 0.4, 0.5, yTop); rimB.box([(px0 + px1) / 2, 0, pz + 0.2], [1, 0], px1 - px0 + 0.8, 0.4, 0.5, yTop);
      rimB.box([px0 - 0.2, 0, 0], [0, 1], 2 * pz, 0.4, 0.5, yTop); rimB.box([px1 + 0.2, 0, 0], [0, 1], 2 * pz, 0.4, 0.5, yTop);
      const wtr = new T.Mesh(new T.PlaneGeometry(px1 - px0, 2 * pz), new T.MeshStandardMaterial({ color: 0x3cc2de, roughness: 0.08, metalness: 0.1, emissive: 0x1689b0, emissiveIntensity: 1.1 }));
      wtr.rotation.x = -Math.PI / 2; wtr.position.set((px0 + px1) / 2, yTop + 0.38, 0); wtr.name = 't7-ship-pool'; G.add(wtr);
      const lb = own(new GB(3)), lbB = own(new GB(3));
      for (let x = px0 + 0.6; x < px1; x += 1.6) for (const s of [-1, 1]) { lb.box([x, 0, s * (pz + 2.0)], [0, 1], 1.9, 0.68, 0.32, yTop); lbB.box([x, 0, s * (pz + 2.0 - 0.15)], [0, 1], 1.2, 0.62, 0.06, yTop + 0.33); }
      meshOf(lb, whiteM, 't7-ship-loungers'); meshOf(lbB, new T.MeshStandardMaterial({ color: 0x2f8fc8, roughness: 0.7 }), 't7-ship-cushions');
      // 물미끄럼틀: 굴뚝 앞 기둥을 감고 내려오는 노란 관
      const cx = -21, cz = -5.6, pts = []; for (let k = 0; k <= 120; k++) { const t = k / 120, a = t * Math.PI * 5.2; pts.push(new T.Vector3(cx + Math.cos(a) * 2.7, yTop + 9.4 - t * 8.6, cz + Math.sin(a) * 2.7)); }
      pts.push(new T.Vector3(cx + 4.5, yTop + 0.7, cz + 2.4));
      const sl = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 220, 0.5, 10, false), new T.MeshStandardMaterial({ color: 0xffc43d, roughness: 0.3, emissive: 0x3d2a00, emissiveIntensity: 1 })); sl.name = 't7-ship-slide'; G.add(sl);
      const po = new T.Mesh(new T.CylinderGeometry(0.38, 0.45, 10, 14), whiteM); po.position.set(cx, yTop + 5, cz); G.add(po);
      const pl = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 0.25, 20), whiteM); pl.position.set(cx, yTop + 9.6, cz); G.add(pl); }
    meshOf(slabB, whiteM, 't7-ship-slabs'); meshOf(rimB, whiteM, 't7-ship-rims'); meshOf(ledB, ledM, 't7-ship-led'); meshOf(glassB, glassM, 't7-ship-bridge-glass');

    // --- 뱃전 난간벽 (흰색, 높이 1.05m) · 선미 난간 · 뱃머리 계류 장치 · 뱃머리 기둥 불빛
    { const bw = own(new GB(4)), dkM = new T.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.6, metalness: 0.4 }), dk = own(new GB(2));
      for (const s of [-1, 1]) for (let i = 0; i < NS; i++) { const a = hp(i, 0, s), b = hp(i + 1, 0, s); bw.quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1] + 1.05, b[2]], [a[0], a[1] + 1.05, a[2]], [0, 0, s]); bw.quad([a[0], a[1] + 1.05, a[2]], [b[0], b[1] + 1.05, b[2]], [b[0], b[1] + 1.05, b[2] - s * 0.12], [a[0], a[1] + 1.05, a[2] - s * 0.12], [0, 1, 0]); }
      { const a = hp(0, 0, -1), b = hp(0, 0, 1); bw.quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1] + 1.05, b[2]], [a[0], a[1] + 1.05, a[2]], [-1, 0, 0]); }
      const bwm = meshOf(bw, new T.MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.5, emissive: 0x23252b, emissiveIntensity: 1, side: T.DoubleSide }), 't7-ship-bulwark');
      const xb = X1 - 9, yb = sheer((xb - X0) / LEN);
      for (const s of [-1, 1]) { dk.box([xb, 0, s * 2.4], [1, 0], 1.6, 1.3, 0.9, yb); dk.box([xb - 4, 0, s * 3.6], [1, 0], 0.5, 0.5, 0.7, sheer((xb - 4 - X0) / LEN)); dk.box([xb - 8, 0, s * 4.6], [1, 0], 0.5, 0.5, 0.7, sheer((xb - 8 - X0) / LEN)); }
      meshOf(dk, dkM, 't7-ship-winches');
      const jm = new T.Mesh(new T.CylinderGeometry(0.1, 0.16, 6, 8), whiteM); jm.position.set(X1 - 3.5, sheer((X1 - 3.5 - X0) / LEN) + 3, 0); G.add(jm);
      const bl = glowPoints([X1 - 3.5, sheer((X1 - 3.5 - X0) / LEN) + 6.1, 0, X0 + 1, sheer(0) + 1.4, 0], 1.6, G, 't7-ship-nav-lights'); if (bl) bl.material.color.setHex(0xffffff);
      const sideL = glowPoints([MX - 6, HD + 4 * (DH + SL) + 1.6, -(B + 0.4)], 1.2, G, 't7-ship-port-light'), sideR = glowPoints([MX - 6, HD + 4 * (DH + SL) + 1.6, B + 0.4], 1.2, G, 't7-ship-stbd-light');
      if (sideL) sideL.material.color.setHex(0xff3b3b); if (sideR) sideR.material.color.setHex(0x3bff6a); }
    // --- 장식 전구: 뱃머리 → 돛대 꼭대기 → 굴뚝 → 배꼬리 (두 색 번갈아) + 뱃전 따라 흰 불빛
    { const A = [], Bc = [], cat = (a, b, sag, step = 1.4) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(L / step)); for (let k = 0; k <= n; k++) { const t = k / n; (k % 2 ? A : Bc).push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t); } };
      const bow = [X1, sheer(1) + 0.6, 0], mt = [MX, yTop + 9.4, 0], fn = [DK.funnelTop[0], DK.funnelTop[1] + 0.4, 0], st = [X0 + 0.8, sheer(0) + 1.4, 0];
      cat(bow, mt, 1.6); cat(mt, fn, 1.2); cat(fn, st, 1.8);
      const p1 = glowPoints(A, 1.0, G, 't7-ship-dress-a'), p2 = glowPoints(Bc, 1.0, G, 't7-ship-dress-b'); if (p1) p1.material.color.setHex(0xfff1c8); if (p2) p2.material.color.setHex(0x9fe8ff);
      const E = []; for (let i = 0; i <= NS; i += 2) for (const s of [-1, 1]) { const p = hp(i, 0, s); E.push(p[0], p[1] + 0.25, p[2] * 1.002); }
      const p3 = glowPoints(E, 0.55, G, 't7-ship-rail-lights'); if (p3) p3.material.color.setHex(0xfff6e6); }
    // --- 계류 밧줄 (선착장 끝 난간 모서리 → 배 옆구리)
    { const j = SGL.jetty, ropeM = new T.MeshStandardMaterial({ color: 0xcdb48a, roughness: 0.9 });
      for (const s of [-1, 1]) {
        const xh = s * 17, sh = (xh - X0) / LEN, a = new T.Vector3(s * (j.x1 - 0.2), 1.05, j.z1 - 0.15), b = new T.Vector3(xh, sheer(sh) - 0.7 + GY, ZC - halfB(sh) + 0.05);
        const mid = new T.Vector3((a.x + b.x) / 2, Math.min(a.y, b.y) + 0.9, (a.z + b.z) / 2);
        const r = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([a, mid, b]), 40, 0.07, 6, false), ropeM); r.name = 't7-ship-rope'; scene.add(r);
      } }
    // --- 선미 꾸밈 (2026-12-14 태현님 요청: 배 뒤쪽): 선미 판 금 이름 · 라운지 파노라마 창 · 둥근 창 줄 · 층마다 유리 난간 테라스 · 선미 갑판 자쿠지 2개 · 둥근 소파 · 선베드 · 줄 전구
    { const gM = new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.25, metalness: 0.9, emissive: 0x8a5c14, emissiveIntensity: 0.55 }), gb = own(new GB(1)), glb = own(new GB(1)), wb = own(new GB(1)), nb = own(new GB(1)), hb = own(new GB(2));
      const xs = X0 - 0.04, tZ = [0, 1], tX = [1, 0];
      const winM = new T.MeshStandardMaterial({ color: 0x2a2116, roughness: 0.08, metalness: 0.4, emissive: 0xffc988, emissiveIntensity: 0.6 });
      const pw = new T.Mesh(new T.PlaneGeometry(15, 2.2), winM); pw.position.set(xs - 0.01, 7.5, 0); pw.rotation.y = -Math.PI / 2; pw.name = 't7-ship-stern-window'; G.add(pw);
      for (let z = -7.5; z <= 7.51; z += 2.5) gb.box([xs - 0.03, 0, z], tZ, 0.12, 0.08, 2.2, 6.4);
      for (const y of [6.26, 8.6]) gb.box([xs - 0.03, 0, 0], tZ, 15.3, 0.08, 0.14, y);
      gb.box([xs - 0.03, 0, 0], tZ, 16.5, 0.06, 0.08, 5.95); gb.box([xs - 0.03, 0, 0], tZ, 16.5, 0.06, 0.05, 5.75);
      const nmT = canvasTex(1024, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#e2bd6e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "bold 104px Georgia, 'Times New Roman', serif"; g.fillText('PETSTARWAY', w / 2, h * 0.4); g.font = '40px Georgia, serif'; g.fillText('★   SINGAPORE   ★', w / 2, h * 0.86); });
      nmT.wrapS = nmT.wrapT = T.ClampToEdgeWrapping;
      const nm = new T.Mesh(new T.PlaneGeometry(12.5, 2.35), new T.MeshBasicMaterial({ map: nmT, transparent: true, depthWrite: false })); nm.position.set(xs - 0.02, 4.0, 0); nm.rotation.y = -Math.PI / 2; nm.name = 't7-ship-stern-name'; G.add(nm);
      const ports = []; for (let z = -8.4; z <= 8.41; z += 1.4) { if (Math.abs(z) < 0.5) continue; ports.push(xs - 0.05, 2.2, z); } const pp = glowPoints(ports, 0.7, G, 't7-ship-stern-ports'); if (pp) pp.material.color.setHex(0xffd9a0);
      // 층마다 선미 쪽 유리 난간 테라스 + 금 손잡이 + 끝 화분 + 빛 줄
      const tl = [];
      for (let k = 0; k < NK - 1; k++) { const d = DK[k], y = HD + k * (DH + SL) + DH + SL, x = d.xa - 0.3, hw = d.hw * 0.86;
        glb.box([x, 0, 0], tZ, 2 * hw, 0.04, 1.0, y); gb.box([x, 0, 0], tZ, 2 * hw + 0.05, 0.08, 0.06, y + 1.0);
        for (const s of [-1, 1]) { hb.box([x + 0.6, 0, s * (hw - 0.5)], tX, 0.9, 0.9, 0.55, y); nb.box([x + 0.6, 0, s * (hw - 0.5)], tX, 1.0, 1.0, 0.35, y); }
        for (let z = -hw + 0.6; z <= hw - 0.6; z += 0.9) tl.push(x - 0.04, y + 1.08, z); }
      const tlp = glowPoints(tl, 0.42, G, 't7-ship-stern-terrace-lights'); if (tlp) tlp.material.color.setHex(0xffe6b0);
      // 선미 갑판: 자쿠지 2개 (흰 테 + 금 고리 + 물) · 가운데 둥근 남색 소파 · 선베드 4개
      const dy = (x) => sheer((x - X0) / LEN);
      for (const s of [-1, 1]) { const x = -58.4, z = s * 3.5, y = dy(x);
        const rim = new T.Mesh(new T.CylinderGeometry(1.55, 1.6, 0.7, 40), whiteM); rim.position.set(x, y + 0.35, z); G.add(rim);
        const gr = new T.Mesh(new T.TorusGeometry(1.56, 0.04, 6, 48).rotateX(Math.PI / 2), gM); gr.position.set(x, y + 0.7, z); G.add(gr);
        const w = new T.Mesh(new T.CircleGeometry(1.38, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x3cc2de, roughness: 0.08, emissive: 0x1689b0, emissiveIntensity: 1.1 })); w.position.set(x, y + 0.66, z); w.name = 't7-ship-pool'; G.add(w);
        const bub = []; const r = sgRng(30 + s); for (let k = 0; k < 26; k++) { const a = r() * 6.28, rr = r() * 1.2; bub.push(x + Math.cos(a) * rr, y + 0.7 + r() * 0.08, z + Math.sin(a) * rr); } const bp = glowPoints(bub, 0.22, G, 't7-ship-jacuzzi-bubbles'); if (bp) bp.material.color.setHex(0xe8fbff); }
      { const x = -59.2, y = dy(x); const so = new T.Mesh(new T.CylinderGeometry(1.25, 1.3, 0.45, 32), new T.MeshStandardMaterial({ color: 0x1b2c5a, roughness: 0.85, emissive: 0x0d1838, emissiveIntensity: 0.6 })); so.position.set(x, y + 0.23, 0); G.add(so); const sr = new T.Mesh(new T.TorusGeometry(1.28, 0.03, 6, 40).rotateX(Math.PI / 2), gM); sr.position.set(x, y + 0.46, 0); G.add(sr); }
      for (const s of [-1, 1]) for (const x of [-59.8, -56.8]) { const y = dy(x); wb.box([x, 0, s * 7.6], tX, 1.9, 0.68, 0.32, y); nb.box([x - 0.15, 0, s * 7.6], tX, 1.2, 0.62, 0.06, y + 0.33); }
      // 줄 전구: 1층 객실 뒤 모서리 → 선미 난간
      { const A = [], cat = (a, b, sag) => { const n = 14; for (let k = 0; k <= n; k++) { const t = k / n; A.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t); } };
        const d0 = DK[0], yt = HD + DH; for (const s of [-1, 0, 1]) cat([d0.xa, yt, s * d0.hw * 0.9], [X0 + 0.6, dy(X0 + 0.6) + 1.3, s * 8.5], 0.5);
        const sp = glowPoints(A, 0.5, G, 't7-ship-stern-string'); if (sp) sp.material.color.setHex(0xfff0c8); }
      meshOf(gb, gM, 't7-ship-stern-gold'); meshOf(glb, new T.MeshStandardMaterial({ color: 0xa8d8ea, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }), 't7-ship-stern-glass');
      meshOf(wb, whiteM, 't7-ship-stern-white'); meshOf(nb, new T.MeshStandardMaterial({ color: 0x1b2c5a, roughness: 0.8, emissive: 0x0d1838, emissiveIntensity: 0.6 }), 't7-ship-stern-navy'); meshOf(hb, M.hedge || whiteM, 't7-ship-stern-plants'); }
    try { sgShipInterior(); } catch (e) { console.warn('[theme7] ship interior', e); }
  }

  // ================= 싱가포르 실제 명소 축소판 추가 (2026-12-13 태현님 요청) =================
  // 머라이언 공원 · 실내 폭포 숲 돔(쥬얼풍) · 센토사 섬 + 케이블카 + 지구본 조형물 · 클락 키 강변 · 하얀 콜로니얼 호텔(래플스풍)
  // · 차이나타운 불교 사원(불아사풍) · 캄퐁 글램 황금 돔 모스크 + 하지 레인 벽화 골목
  // (마리나 베이 샌즈풍 세 타워 호텔 · 슈퍼트리 숲 · 구름 숲 돔 · 이중나선 다리 · 연꽃 미술관 · 대관람차는 이미 있음)
  const LMK = {
    merlion: { x: 72, z: -103, view: [66, -92] },
    jewel: { x: 60, z: 70, R: 12.5 },
    sentosa: { x: 150, z: 100, rx: 30, rz: 22 },
    car: { a: [82, 40], m: [110, 62], b: [144, 86] },
    quay: { x0: -66, x1: -36, zb: 74, zf: 82 },
    raffles: { x: -76, z: 53 }, // 2026-12-14 태현님 요청: 입구가 봉안당 계단 · 길(동쪽)에서 보이게 90° 돌림
    temple: { x: 80, z: -15 },
    mosque: { x: -66, z: -56 },
    haji: { x0: -74, x1: -56, z: -73 },
  };
  const lmFrame = (cx, cz, ry) => { const cs = Math.cos(ry), sn = Math.sin(ry); return { cx, cz, ry, L: (lx, lz) => [cx + lx * cs + lz * sn, cz - lx * sn + lz * cs], N: (n) => [n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs], tX: [cs, -sn], tZ: [sn, cs] }; };
  const lmBox = (F, B, lx, lz, w, d, h, y0, alongZ = false) => { const [x, z] = F.L(lx, lz); B.box([x, 0, z], alongZ ? F.tZ : F.tX, w, d, h, y0); };
  const lmQuad = (F, B, P, n, uv) => { const W = P.map(([lx, y, lz]) => { const [x, z] = F.L(lx, lz); return [x, y, z]; }); B.quad(W[0], W[1], W[2], W[3], F.N(n), uv); };
  const lmKeep = (x0, x1, z0, z1, top = 30) => { NOTREE.push([x0, x1, z0, z1]); LAY.keepOut = LAY.keepOut || []; LAY.keepOut.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0) / 2 + 1.5]); void top; };
  const lmMesh = (geo, mat, x, y, z, name, parent = scene, shadow = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.name = name || ''; m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const lmGB = (s = 1) => { const b = new GB(s); const i = GBS.indexOf(b); if (i >= 0) GBS.splice(i, 1); return b; };
  const lmAdd = (b, mat, name, parent = scene, shadow = true) => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.name = name; m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const lmStd = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  // 아치 창 그림 (색 · 발광 쌍): 뾰족 아치(모스크) / 둥근 아치(호텔 · 사원)
  const archWinTex = (wall, frame, pointed, lit = 0.75, seed = 5) => {
    const r = sgRng(seed), L = [];
    for (let k = 0; k < 8; k++) L.push(r() < lit);
    const draw = (emit) => (g, w, h) => {
      g.fillStyle = emit ? '#000' : wall; g.fillRect(0, 0, w, h);
      const cw = w / 8;
      for (let k = 0; k < 8; k++) {
        const x0 = k * cw + cw * 0.24, x1 = (k + 1) * cw - cw * 0.24, y0 = h * 0.2, y1 = h * 0.86, mx = (x0 + x1) / 2, rr = (x1 - x0) / 2;
        const path = () => { g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0 + rr); if (pointed) { g.quadraticCurveTo(x0, y0, mx, y0 - rr * 0.6); g.quadraticCurveTo(x1, y0, x1, y0 + rr); } else g.arc(mx, y0 + rr, rr, Math.PI, 0); g.lineTo(x1, y1); g.closePath(); };
        if (!emit) { g.save(); g.translate(0, 0); g.lineWidth = cw * 0.1; g.strokeStyle = frame; path(); g.stroke(); g.restore(); }
        path(); g.fillStyle = emit ? (L[k] ? '#ffcf8e' : '#000') : (L[k] ? '#ffe2b0' : '#22324a'); g.fill();
        if (!emit) { g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, y0); g.lineTo(mx, y1); g.moveTo(x0, (y0 + y1) / 2 + rr * 0.3); g.lineTo(x1, (y0 + y1) / 2 + rr * 0.3); g.stroke(); g.fillStyle = frame; g.fillRect(x0 - cw * 0.06, y1, x1 - x0 + cw * 0.12, h * 0.04); }
      }
    };
    const a = canvasTex(512, 128, draw(false)), e = canvasTex(512, 128, draw(true));
    return new T.MeshStandardMaterial({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.75 });
  };
  // 중국식 격자 창 (붉은 벽 · 금 테 · 따뜻한 불빛)
  const latWinTex = (seed) => { const r = sgRng(seed), L = []; for (let k = 0; k < 8; k++) L.push(r() < 0.85);
    const draw = (emit) => (g, w, h) => { g.fillStyle = emit ? '#000' : '#9e1f1f'; g.fillRect(0, 0, w, h); const cw = w / 8;
      for (let k = 0; k < 8; k++) { const x0 = k * cw + cw * 0.16, x1 = (k + 1) * cw - cw * 0.16, y0 = h * 0.14, y1 = h * 0.86;
        g.fillStyle = emit ? (L[k] ? '#ffb46a' : '#000') : (L[k] ? '#ffd39a' : '#2a1a14'); g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.strokeStyle = emit ? '#000' : '#5a1208'; g.lineWidth = 3; for (let q = 1; q < 4; q++) { const xx = x0 + ((x1 - x0) * q) / 4; g.beginPath(); g.moveTo(xx, y0); g.lineTo(xx, y1); g.stroke(); } for (let q = 1; q < 6; q++) { const yy = y0 + ((y1 - y0) * q) / 6; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
        if (!emit) { g.strokeStyle = '#d9a640'; g.lineWidth = 5; g.strokeRect(x0, y0, x1 - x0, y1 - y0); } } };
    const a = canvasTex(512, 128, draw(false)), e = canvasTex(512, 128, draw(true)); return new T.MeshStandardMaterial({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.7 }); };
  // 띠 모양 창 벽: F 좌표에서 (lx0..lx1, lz) 면, 창 칸 수 n (8칸 그림을 n칸으로 늘임)
  const winWall = (F, B, lx0, lx1, lz, nOut, y0, y1, n) => { const u = n / 8; lmQuad(F, B, [[lx0, y0, lz], [lx1, y0, lz], [lx1, y1, lz], [lx0, y1, lz]], nOut, nOut[2] > 0 || nOut[0] < 0 ? [[0, 0], [u, 0], [u, 1], [0, 1]] : [[u, 0], [0, 0], [0, 1], [u, 1]]); };
  const winWallZ = (F, B, lz0, lz1, lx, nOut, y0, y1, n) => { const u = n / 8; lmQuad(F, B, [[lx, y0, lz0], [lx, y0, lz1], [lx, y1, lz1], [lx, y1, lz0]], nOut, nOut[0] > 0 ? [[u, 0], [0, 0], [0, 1], [u, 1]] : [[0, 0], [u, 0], [u, 1], [0, 1]]); };

  // ---------- 1. 머라이언 공원: 바닷가 바위 위 사자 머리 · 물고기 몸 분수상 (입에서 바다로 물줄기) ----------
  function sgMerlion() {
    const P = LMK.merlion, G = new T.Group(); G.name = 't7-merlion'; G.position.set(P.x, 0, P.z); G.rotation.y = 0.12; scene.add(G);
    const S = 1.6;
    const scaleT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ebe5d8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,108,90,.45)'; g.lineWidth = 3; for (let y = 0; y < h + 32; y += 32) for (let x = (y / 32) % 2 ? -16 : 0; x < w + 32; x += 32) { g.beginPath(); g.arc(x, y, 16, 0, Math.PI); g.stroke(); } }, 3, 6);
    const stM = new T.MeshStandardMaterial({ map: scaleT, color: 0xf3efe6, roughness: 0.55, emissive: 0x2a2620, emissiveIntensity: 0.55 });
    const plainM = new T.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.5, emissive: 0x2a2620, emissiveIntensity: 0.55 });
    const darkM = new T.MeshStandardMaterial({ color: 0x1a1612, roughness: 0.6 });
    // 바위 (물에서 솟음)
    const rockM = new T.MeshStandardMaterial({ color: 0x4a4744, roughness: 0.95, flatShading: true });
    const R0 = sgRng(3311);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, rr = 2.2 + R0() * 1.2, s = 1.4 + R0() * 1.1; const m = lmMesh(new T.DodecahedronGeometry(s, 0), rockM, Math.cos(a) * rr, -0.6 + R0() * 0.5, Math.sin(a) * rr, 't7-merlion-rock', G); m.rotation.set(R0() * 3, R0() * 3, R0() * 3); m.scale.y = 0.7; }
    lmMesh(new T.CylinderGeometry(2.6, 3.0, 1.3, 28), rockM, 0, 0.1, 0, 't7-merlion-rock', G);
    // 물결 무늬 받침
    const waveT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#d9d3c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8c8574'; g.lineWidth = 4; for (let row = 0; row < 3; row++) { g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = 12 + row * 18 + Math.sin(x / 18 + row) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }, 4, 1);
    lmMesh(new T.CylinderGeometry(1.9, 2.1, 1.1, 32), new T.MeshStandardMaterial({ map: waveT, roughness: 0.7, emissive: 0x1e1c18, emissiveIntensity: 0.5 }), 0, 1.3, 0, 't7-merlion-base', G);
    const y0 = 1.85;
    // 물고기 몸: 가슴 → 뒤로 → 꼬리가 위로 말림 (고리 단면을 이어 붙임)
    const cv = new T.CatmullRomCurve3([[0.35, 0.35], [-0.2, 0.15], [-0.95, 0.2], [-1.55, 0.55], [-1.85, 1.15], [-1.7, 1.75], [-1.3, 2.05]].map(([x, y]) => new T.Vector3(x * S, y0 + y * S, 0)));
    const NS = 60, NR = 16, rad = (t) => S * (0.92 * Math.pow(1 - t, 0.9) + 0.06), pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS; i++) { const t = i / NS, p = cv.getPointAt(t), tg = cv.getTangentAt(t), nrm = new T.Vector3(-tg.y, tg.x, 0).normalize(), bz = new T.Vector3(0, 0, 1), r = rad(t);
      for (let j = 0; j <= NR; j++) { const a = (j / NR) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(p.x + nrm.x * c * r, p.y + nrm.y * c * r * (t < 0.15 ? 1.05 : 1), p.z + bz.z * s * r * 0.82); uv.push(j / NR, t * 3); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); lmMesh(g, stM, 0, 0, 0, 't7-merlion-body', G); }
    // 꼬리 지느러미 (부채꼴 두 장)
    { const tip = cv.getPointAt(1); for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.5 * S, 0.25 * S * s, 0.95 * S, 0.55 * S * s); sh.quadraticCurveTo(0.6 * S, 0.1 * S * s, 0.9 * S, -0.2 * S * s); sh.lineTo(0, 0); const g = new T.ShapeGeometry(sh, 8); const m = lmMesh(g, plainM, tip.x, tip.y, 0, 't7-merlion-fin', G); m.rotation.set(0, Math.PI / 2 * s * 0.25, 0.9 + s * 0.35); m.material = plainM; m.material.side = T.DoubleSide; } }
    // 가슴 지느러미
    for (const s of [-1, 1]) { const m = lmMesh(new T.ConeGeometry(0.32 * S, 0.9 * S, 12), plainM, 0.25 * S, y0 + 0.25 * S, s * 0.62 * S, 't7-merlion-fin', G); m.rotation.set(s * 1.1, 0, -0.9); m.scale.z = 0.35; }
    // 사자 머리: 머리 · 주둥이 · 코 · 벌린 입 · 눈 · 눈썹 · 갈기
    const hx = 0.55 * S, hy = y0 + 1.25 * S;
    { const m = lmMesh(new T.SphereGeometry(0.78 * S, 28, 20), plainM, hx, hy, 0, 't7-merlion-head', G); m.scale.set(1.05, 1, 0.9); }
    { const m = lmMesh(new T.SphereGeometry(0.42 * S, 20, 14), plainM, hx + 0.62 * S, hy - 0.2 * S, 0, 't7-merlion-head', G); m.scale.set(1.0, 0.75, 1.05); }
    lmMesh(new T.SphereGeometry(0.14 * S, 12, 10), darkM, hx + 1.02 * S, hy - 0.08 * S, 0, 't7-merlion-nose', G);
    { const m = lmMesh(new T.SphereGeometry(0.22 * S, 16, 10), darkM, hx + 0.88 * S, hy - 0.45 * S, 0, 't7-merlion-mouth', G); m.scale.set(0.7, 0.55, 1.2); }
    for (const s of [-1, 1]) { lmMesh(new T.SphereGeometry(0.085 * S, 10, 8), darkM, hx + 0.66 * S, hy + 0.2 * S, s * 0.3 * S, 't7-merlion-eye', G); const b = lmMesh(new T.BoxGeometry(0.34 * S, 0.07 * S, 0.12 * S), plainM, hx + 0.62 * S, hy + 0.33 * S, s * 0.3 * S, 't7-merlion-brow', G); b.rotation.x = s * 0.25; }
    { const R1 = sgRng(77); for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, rr = 0.82 * S; const m = lmMesh(new T.SphereGeometry(0.3 * S, 10, 8), plainM, hx - 0.18 * S + Math.cos(a) * 0.1 * S, hy + Math.sin(a) * rr * 0.98, Math.cos(a) * rr * 0.86 * (k % 2 ? 1 : 0.92) * (a > Math.PI / 2 && a < Math.PI * 1.5 ? 1 : 1), 't7-merlion-mane', G);
      m.position.z = Math.cos(a) * rr * 0.86; m.position.y = hy + Math.sin(a) * rr * 0.95; m.scale.set(0.9 + R1() * 0.3, 0.75, 0.75); }
      for (let k = 0; k < 7; k++) { const m = lmMesh(new T.SphereGeometry(0.34 * S, 10, 8), plainM, hx - (0.55 + k * 0.12) * S, hy - (0.1 + k * 0.16) * S, ((k % 3) - 1) * 0.35 * S, 't7-merlion-mane', G); m.scale.set(1, 0.8, 1.1); } }
    // 물줄기 (흐르는 무늬가 움직임) + 물보라
    const mx = hx + 0.98 * S, my = hy - 0.48 * S, pts = [];
    for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push(new T.Vector3(mx + t * 9, my + t * 1.4 - t * t * (my + 0.6 + 1.4), 0)); }
    const jt = canvasTex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { const a = 0.35 + 0.5 * Math.abs(Math.sin(y * 0.11)); g.fillStyle = `rgba(220,240,255,${a})`; g.fillRect(0, y, w, 3); } }, 1, 3);
    const jm = new T.MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false, opacity: 0.85, color: 0xd8f2ff, side: T.DoubleSide });
    const jet = lmMesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.12, 8, false), jm, 0, 0, 0, 't7-merlion-jet', G, false);
    jt.rotation = Math.PI / 2;
    const splash = []; for (let k = 0; k < 40; k++) { const a = R0() * 6.283, rr = R0() * 0.9; splash.push(mx + 9 + Math.cos(a) * rr, -0.6 + R0() * 0.6, Math.sin(a) * rr); }
    const sp = glowPoints(splash, 0.55, G, 't7-merlion-splash'); if (sp) sp.material.color.setHex(0xe8f6ff);
    TICKS.push((t) => { jt.offset.x = -t * 1.6; if (sp) sp.material.opacity = 0.45 + 0.2 * Math.sin(t * 7); });
    void jet;
    // 조명 (아래에서 비춤)
    const up = glowPoints([1.6, 1.9, 1.2, 1.6, 1.9, -1.2, -1.5, 1.9, 0], 2.6, G, 't7-merlion-uplight'); if (up) up.material.color.setHex(0xfff0d0);
    // 바라보는 자리: 산책로 바깥 쪽 작은 전망 데크 (난간)
    signPost(P.view[0] - 3, P.view[1] + 2.5, 0.55, 'merlion');
    infoBox('merlion', P.x, 4, P.z, 7, 8, 7);
  }

  // ---------- 2. 실내 폭포 숲 돔 (쥬얼풍): 도넛 유리 돔 + 가운데 구멍에서 쏟아지는 폭포 + 계단식 숲 ----------
  function sgJewel() {
    const J = LMK.jewel, R = J.R, H = 9.2, Ro = 2.4, G = new T.Group(); G.name = 't7-jewel'; G.position.set(J.x, 0, J.z); scene.add(G);
    const thM = Math.acos(Ro / R), yO = H * Math.sin(thM);
    // 유리 돔
    const prof = []; for (let k = 0; k <= 20; k++) { const th = (k / 20) * thM; prof.push(new T.Vector2(R * Math.cos(th), H * Math.sin(th))); }
    prof.push(new T.Vector2(Ro - 0.2, yO - 0.9), new T.Vector2(Ro - 0.35, yO - 1.4));
    const glass = new T.MeshStandardMaterial({ color: 0xa8dcf0, roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, emissive: 0x0c2433, emissiveIntensity: 0.6 });
    const dome = lmMesh(new T.LatheGeometry(prof, 64), glass, 0, 0, 0, 't7-jewel-glass', G, false); dome.renderOrder = 3;
    // 강철 격자 (두 방향 나선 → 마름모 격자) + 가로 띠
    { const L = [], NM = 36, NT = 18, P2 = (th, ph) => [R * Math.cos(th) * Math.cos(ph), H * Math.sin(th), R * Math.cos(th) * Math.sin(ph)];
      for (const dir of [-1, 1]) for (let m = 0; m < NM; m++) for (let k = 0; k < NT; k++) { const t0 = (k / NT) * thM, t1 = ((k + 1) / NT) * thM, p0 = (m / NM) * Math.PI * 2 + dir * t0 * 0.9, p1 = (m / NM) * Math.PI * 2 + dir * t1 * 0.9; L.push(...P2(t0, p0), ...P2(t1, p1)); }
      for (const th of [0.02, thM * 0.35, thM * 0.62, thM * 0.85, thM]) for (let m = 0; m < 72; m++) { const p0 = (m / 72) * Math.PI * 2, p1 = ((m + 1) / 72) * Math.PI * 2; L.push(...P2(th, p0), ...P2(th, p1)); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L, 3)); const ls = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xd8ecf6, transparent: true, opacity: 0.55, fog: true })); ls.name = 't7-jewel-grid'; G.add(ls); }
    // 바닥 띠 (흰 돌) + 입구 (남서쪽, 광장 쪽)
    lmMesh(new T.CylinderGeometry(R + 0.4, R + 0.6, 0.5, 64, 1, true), new T.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.6, side: T.DoubleSide }), 0, 0.25, 0, 't7-jewel-base', G);
    // 안쪽: 계단식 숲 (가운데로 내려가는 계곡) + 나무 + 웅덩이
    const tM = new T.MeshStandardMaterial({ color: 0x3f7d3c, roughness: 0.9, emissive: 0x0b1f0a, emissiveIntensity: 0.6 });
    tM.side = T.DoubleSide; lmMesh(new T.LatheGeometry([[R - 0.6, 0], [R - 0.6, 2.4], [R - 3.2, 2.4], [R - 3.2, 1.6], [R - 5.6, 1.6], [R - 5.6, 0.9], [R - 7.6, 0.9], [0.05, 0.9]].map(([r, y]) => new T.Vector2(r, y)), 64), tM, 0, 0, 0, 't7-jewel-terrace', G);
    const pool = lmMesh(new T.CircleGeometry(R - 7.6, 40), new T.MeshStandardMaterial({ color: 0x1f6f9a, roughness: 0.1, emissive: 0x0f4a6a, emissiveIntensity: 0.9 }), 0, 0.95, 0, 't7-jewel-pool', G, false); pool.rotation.x = -Math.PI / 2;
    { const R1 = sgRng(4512), lst = []; for (let k = 0; k < 90; k++) { const ring = k % 3, rr = [R - 1.8, R - 4.4, R - 6.6][ring] + (R1() - 0.5) * 1.4, a = R1() * Math.PI * 2, y = [2.4, 1.6, 0.9][ring]; lst.push([Math.cos(a) * rr, y, Math.sin(a) * rr, 0.6 + R1() * 0.9]); }
      const fern = (() => { const B = geoBuf(), R2 = treeRng(77); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + R2() * 0.4, ca = Math.cos(a), sa = Math.sin(a), sd = [-sa, 0, ca], L = 1.0 + R2() * 0.5, up = 0.7 + R2() * 0.5, seg = 7;
          for (const side of [-1, 1]) { const b0 = B.P.length / 3; for (let k = 0; k <= seg; k++) { const t = k / seg, w = 0.26 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.03 + 0.03)), 0.6), y = up * Math.sin(t * Math.PI * 0.6) - 0.8 * t * t; const c = [ca * L * t, y, sa * L * t], e = [c[0] + sd[0] * w * side, y - 0.08 * w, c[2] + sd[2] * w * side]; B.P.push(...c, ...e); B.N.push(0, 1, 0, 0, 1, 0); B.U.push(0.5, t, side > 0 ? 1 : 0, t); } for (let k = 0; k < seg; k++) { const q = b0 + k * 2; B.I.push(q, q + 1, q + 3, q, q + 3, q + 2); } } }
        return geoOf(B); })();
      const fm = new T.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.7, color: 0xc8f0b0, emissive: 0x10280c, emissiveIntensity: 0.8 });
      const im = new T.InstancedMesh(fern, fm, lst.length * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), c = new T.Color(), R4 = sgRng(4513);
      lst.forEach(([x, y, z, s], i) => { for (let j = 0; j < 2; j++) { e.set(0, R4() * 6.28, 0); q.setFromEuler(e); v.set(x + (R4() - 0.5) * 0.9 * j, y, z + (R4() - 0.5) * 0.9 * j); const k = s * (j ? 0.75 : 1.15); sc.set(k, k * (0.9 + R4() * 0.5), k); m4.compose(v, q, sc); im.setMatrixAt(i * 2 + j, m4); im.setColorAt(i * 2 + j, c.setHSL(0.28 + R4() * 0.08, 0.45, 0.45 + R4() * 0.2)); } });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.name = 't7-jewel-trees'; G.add(im); }
    // 폭포: 구멍에서 웅덩이로 떨어지는 물기둥 (무늬가 아래로 흐름 · 밤엔 빛 색이 천천히 바뀜)
    const wt = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = 0; x < w; x += 3) { const a = 0.25 + 0.6 * Math.abs(Math.sin(x * 0.37) * Math.cos(x * 0.11)); g.fillStyle = `rgba(230,245,255,${a})`; g.fillRect(x, 0, 2, h); } for (let k = 0; k < 120; k++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 10); } }, 4, 1);
    const wm = new T.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, side: T.DoubleSide, color: 0xbfe8ff, opacity: 0.9, blending: T.AdditiveBlending });
    const fall = lmMesh(new T.CylinderGeometry(Ro - 0.35, Ro * 0.75, yO - 1.4 - 0.95, 40, 1, true), wm, 0, (yO - 1.4 + 0.95) / 2, 0, 't7-jewel-fall', G, false); fall.renderOrder = 4;
    const mist = []; const R2 = sgRng(9); for (let k = 0; k < 70; k++) { const a = R2() * 6.283, rr = Ro * 0.7 + R2() * 2.2; mist.push(Math.cos(a) * rr, 1 + R2() * 2.2, Math.sin(a) * rr); }
    const mp = glowPoints(mist, 1.1, G, 't7-jewel-mist'); if (mp) mp.material.color.setHex(0xd6f2ff);
    const ring = lmMesh(new T.TorusGeometry(Ro - 0.1, 0.18, 8, 48), new T.MeshStandardMaterial({ color: 0xdfe8ee, metalness: 0.6, roughness: 0.3 }), 0, yO - 0.05, 0, 't7-jewel-oculus', G); ring.rotation.x = Math.PI / 2;
    const c0 = new T.Color();
    TICKS.push((t) => { wt.offset.y = t * 0.9; c0.setHSL((t * 0.03) % 1, 0.55, 0.78); wm.color.copy(c0); if (mp) mp.material.color.copy(c0); });
    // 숲 사이 불빛
    { const gl = []; const R3 = sgRng(21); for (let k = 0; k < 40; k++) { const a = R3() * 6.283, rr = 3 + R3() * (R - 4); gl.push(Math.cos(a) * rr, 2.6 + R3() * 1.4, Math.sin(a) * rr); } const p = glowPoints(gl, 0.9, G, 't7-jewel-lights'); if (p) p.material.color.setHex(0xfff0c8); }
    circ(J.x, J.z, R + 0.6, 30); lmKeep(J.x - R - 1, J.x + R + 1, J.z - R - 1, J.z + R + 1);
    pathSeg(28, 51.5, J.x - (R + 1.5) * 0.865, J.z - (R + 1.5) * 0.5, 4.0);
    { const dg = new T.Group(); dg.position.set(J.x - (R + 0.3) * 0.865, 0, J.z - (R + 0.3) * 0.5); dg.rotation.y = Math.atan2(-0.865, -0.5); dg.name = 't7-jewel-door'; scene.add(dg);
      const fr = new T.MeshStandardMaterial({ color: 0xeef2f4, roughness: 0.4, metalness: 0.4 }), gl2 = new T.MeshStandardMaterial({ color: 0x14202a, roughness: 0.05, metalness: 0.6, emissive: 0xffe2b0, emissiveIntensity: 0.22 });
      const add2 = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); dg.add(o); };
      add2(new T.BoxGeometry(4.2, 0.25, 2.4), fr, 0, 2.9, 0.4); for (const s of [-1, 1]) add2(new T.BoxGeometry(0.2, 2.9, 0.2), fr, s * 2.0, 1.45, 1.4); add2(new T.BoxGeometry(3.6, 2.6, 0.08), gl2, 0, 1.3, -0.4); add2(new T.BoxGeometry(0.06, 2.6, 0.1), fr, 0, 1.3, -0.35); glowPts.push(dg.position.x, 2.6, dg.position.z); }
    signPost(46, 58.2, 0.52, 'jewel');
    infoBox('jewel', J.x, 5, J.z, R * 1.6, 10, R * 1.6);
  }

  // ---------- 3. 센토사 섬: 바다 건너 작은 섬 (모래 해변 · 야자 · 파라솔 · 지구본 조형물) + 케이블카 ----------
  function sgSentosa() {
    const S = LMK.sentosa, G = new T.Group(); G.name = 't7-sentosa'; scene.add(G);
    // 섬 땅: 원판을 솟게 (가장자리 = 모래, 안쪽 = 풀) · 지구본 자리는 평평하게
    const gb = new T.CircleGeometry(1, 64, 0, Math.PI * 2); const segR = 14; const pos = [], col = [], idx = [];
    const hAt = (u, v) => { const d = Math.hypot(u, v); if (d > 1) return -1.6; const base = d < 0.82 ? 1.1 + 5.5 * Math.pow(Math.max(0, 1 - d / 0.82), 1.6) : 1.1 - (d - 0.82) / 0.18 * 2.4; const fx = (u + 0.55) ** 2 + (v + 0.45) ** 2; return fx < 0.06 ? Math.min(base, 1.6) : base; };
    const NX = 56, NZ = 44, c = new T.Color();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1, v = (j / NZ) * 2 - 1, d = Math.hypot(u, v); const y = hAt(u * 1.08, v * 1.08); pos.push(S.x + u * S.rx * 1.08, y, S.z + v * S.rz * 1.08); if (d * 1.08 > 0.8) c.setHex(0xe8d6a6); else c.setHex(0x3f7a3c).lerp(new T.Color(0x2f5d30), Math.min(1, y / 6)); col.push(c.r, c.g, c.b); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    void gb; void segR;
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); lmMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x121410, emissiveIntensity: 0.6 }), 0, 0, 0, 't7-sentosa-land', G); }
    const yAt = (x, z) => hAt(((x - S.x) / (S.rx * 1.08)) * 1.08, ((z - S.z) / (S.rz * 1.08)) * 1.08);
    // 리조트 빌라 자리: 야자를 심기 전에 정해서 빌라 벽 · 지붕을 뚫는 야자는 심지 않음 (2026-12-22 겹침 점검)
    const VIL = [[0.15, 0.2, 9, 6], [0.38, -0.05, 7, 5], [0.05, 0.45, 8, 5]];
    // 야자 · 파라솔 · 해변 불빛
    const R1 = sgRng(6620), um = [0xff6b6b, 0xffd166, 0x4ecdc4, 0xf78fb3, 0x6c8cff];
    for (let k = 0; k < 26; k++) { const a = R1() * Math.PI * 2, d = 0.25 + R1() * 0.5, x = S.x + Math.cos(a) * d * S.rx, z = S.z + Math.sin(a) * d * S.rz; if ((x - (S.x - 0.55 * S.rx)) ** 2 / (S.rx ** 2) + (z - (S.z - 0.45 * S.rz)) ** 2 / (S.rz ** 2) < 0.07) continue; if (VIL.some(([vx, vz, vw, vd]) => Math.abs(x - S.x - vx * S.rx) < vw / 2 + 1.5 && Math.abs(z - S.z - vz * S.rz) < vd / 2 + 1.5)) { R1(); continue; } PALMS.push([x, yAt(x, z) - 0.05, z, 0.85 + R1() * 0.35]); }
    const pole = new T.CylinderGeometry(0.05, 0.05, 2.2, 6), cone = new T.ConeGeometry(1.1, 0.55, 10);
    for (let k = 0; k < 12; k++) { const a = Math.PI * 0.15 + (k / 12) * Math.PI * 0.95, x = S.x + Math.cos(a) * S.rx * 0.88, z = S.z + Math.sin(a) * S.rz * 0.88, y = yAt(x, z);
      lmMesh(pole, lmStd(0xeeeeee), x, y + 1.1, z, 't7-sentosa-umbrella', G, false); lmMesh(cone, lmStd(um[k % um.length], { emissive: um[k % um.length], emissiveIntensity: 0.25 }), x, y + 2.3, z, 't7-sentosa-umbrella', G, false); }
    { const L = []; for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; L.push(S.x + Math.cos(a) * S.rx * 0.8, 1.4, S.z + Math.sin(a) * S.rz * 0.8); } const p = glowPoints(L, 1.3, G, 't7-sentosa-lights'); if (p) p.material.color.setHex(0xffe0a8); }
    // 리조트 지붕 몇 채 (언덕 위, 흰 벽 + 붉은 지붕)
    for (const [dx, dz, w, d] of VIL) { const x = S.x + dx * S.rx, z = S.z + dz * S.rz, y = yAt(x, z) - 0.3;
      const b = lmMesh(new T.BoxGeometry(w, 4.2, d), new T.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.7, emissive: 0x2a2620, emissiveIntensity: 0.5 }), x, y + 2.1, z, 't7-sentosa-villa', G);
      const rf = lmMesh(new T.ConeGeometry(Math.hypot(w, d) * 0.6, 2.2, 4), M.roofK, x, y + 5.3, z, 't7-sentosa-roof', G); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.25, 1, d / Math.hypot(w, d) * 1.25); void b;
      const wl = []; for (let k = 0; k < 6; k++) wl.push(x - w / 2 + 1 + k * (w - 2) / 5, y + 2.4, z - d / 2 - 0.05); const p = glowPoints(wl, 0.8, G, 't7-sentosa-win'); if (p) p.material.color.setHex(0xffd9a0); }
    // 지구본 조형물 (글자 · 로고 없음): 물 둥근 못 + 받침 + 도는 지구본 + 금 고리
    { const gx = S.x - 0.55 * S.rx, gz = S.z - 0.45 * S.rz, gy = yAt(gx, gz);
      lmMesh(new T.CylinderGeometry(4.2, 4.4, 0.5, 40), lmStd(0xd9d4ca), gx, gy + 0.25, gz, 't7-globe-base', G);
      const wtr = lmMesh(new T.CircleGeometry(3.8, 40), new T.MeshStandardMaterial({ color: 0x2b86b8, roughness: 0.1, emissive: 0x0e4b6e, emissiveIntensity: 1 }), gx, gy + 0.52, gz, 't7-globe-pool', G, false); wtr.rotation.x = -Math.PI / 2;
      lmMesh(new T.CylinderGeometry(0.5, 0.9, 1.6, 20), lmStd(0x8e959e, { metalness: 0.6, roughness: 0.3 }), gx, gy + 1.3, gz, 't7-globe-stand', G);
      const gt = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d8fe0'); gr.addColorStop(1, '#1d5fb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = sgRng(812); g.fillStyle = '#e9eef3';
        for (let k = 0; k < 9; k++) { const cx = r() * w, cy = h * (0.2 + r() * 0.6), rw = 30 + r() * 70, rh = 20 + r() * 45; g.beginPath(); for (let a = 0; a < 6.283; a += 0.35) { const q = 0.7 + r() * 0.5; g.lineTo(cx + Math.cos(a) * rw * q, cy + Math.sin(a) * rh * q); } g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; for (let k = 1; k < 12; k++) { g.beginPath(); g.moveTo((k * w) / 12, 0); g.lineTo((k * w) / 12, h); g.stroke(); } for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(0, (k * h) / 6); g.lineTo(w, (k * h) / 6); g.stroke(); } });
      const globe = lmMesh(new T.SphereGeometry(2.6, 40, 28), new T.MeshStandardMaterial({ map: gt, roughness: 0.35, metalness: 0.25, emissiveMap: gt, emissive: 0xffffff, emissiveIntensity: 0.35 }), gx, gy + 4.6, gz, 't7-globe', G);
      const rg = lmMesh(new T.TorusGeometry(3.25, 0.12, 8, 64), new T.MeshStandardMaterial({ color: 0xffd36a, metalness: 0.8, roughness: 0.25, emissive: 0x7a5410, emissiveIntensity: 0.6 }), gx, gy + 4.6, gz, 't7-globe-ring', G); rg.rotation.set(Math.PI / 2 - 0.4, 0, 0.3);
      TICKS.push((t) => { globe.rotation.y = t * 0.35; rg.rotation.z = 0.3 + t * 0.12; });
      const up = glowPoints([gx + 2.2, gy + 0.8, gz, gx - 2.2, gy + 0.8, gz, gx, gy + 0.8, gz + 2.2, gx, gy + 0.8, gz - 2.2], 2.4, G, 't7-globe-uplight'); if (up) up.material.color.setHex(0xbfe6ff); }
    // 케이블카: 본섬 정류장 탑 → 바다 위 탑 → 센토사 탑 (줄 2가닥, 곤돌라가 오감)
    const CA = LMK.car, towerH = [17, 22, 15], tops = [];
    const towerAt = ([x, z], h, k) => { const gy = k === 2 ? yAt(x, z) - 0.2 : k === 1 ? -1.2 : 0, top = gy + h;
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam(steelB, [x + a * 1.6, gy, z + b * 1.6], [x + a * 0.5, top, z + b * 0.5], 0.16);
      for (let y = gy + 2.5; y < top - 1; y += 3) { const f = 1 - (y - gy) / h, s = 0.5 + 1.1 * f; for (const [a, b, c2, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) beam(steelB, [x + a * s, y, z + b * s], [x + c2 * s, y, z + d * s], 0.07); }
      steelB.box([x, 0, z], [1, 0], 2.4, 3.6, 0.35, top); if (k === 1) stoneB.box([x, 0, z], [1, 0], 4.5, 4.5, 1.6, -1.2);
      if (k === 0) { plasterB.box([x, 0, z], [1, 0], 4.2, 4.2, 3.4, 0); kawaraB.box([x, 0, z], [1, 0], 5.0, 5.0, 0.3, 3.4); obs(x - 2.2, x + 2.2, z - 2.2, z + 2.2, top + 2); lmKeep(x - 4, x + 4, z - 4, z + 4); }
      glowPts.push(x, top + 0.5, z); tops.push([x, top, z]); };
    towerAt(CA.a, towerH[0], 0); towerAt(CA.m, towerH[1], 1); towerAt(CA.b, towerH[2], 2);
    const lineM = new T.LineBasicMaterial({ color: 0x2a2d33 }), paths = [[], []];
    for (const side of [-1, 1]) { const P = paths[side < 0 ? 0 : 1], L = [];
      for (let s = 0; s < 2; s++) { const a = tops[s], b = tops[s + 1], dx = b[0] - a[0], dz = b[2] - a[2], Ln = Math.hypot(dx, dz), ox = (-dz / Ln) * 1.0 * side, oz = (dx / Ln) * 1.0 * side;
        for (let k = 0; k <= 24; k++) { const t = k / 24; const p = [a[0] + dx * t + ox, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * Ln * 0.035 + 0.1, a[2] + dz * t + oz]; if (k || !s) P.push(p); } }
      for (let k = 0; k < P.length - 1; k++) L.push(...P[k], ...P[k + 1]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L, 3)); const ls = new T.LineSegments(g, lineM); ls.name = 't7-cable'; scene.add(ls); }
    // 곤돌라
    const cabG = new T.Group(); cabG.name = 't7-gondolas'; scene.add(cabG);
    const cabCols = [0xff6b6b, 0x4ecdc4, 0xffd166, 0xb388ff, 0x6c8cff, 0xf78fb3];
    const plen = (P) => { const acc = [0]; for (let k = 1; k < P.length; k++) acc.push(acc[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2])); return acc; };
    const ACC = paths.map(plen), cabs = [];
    for (let k = 0; k < 10; k++) { const g = new T.Group(); const body = new T.Mesh(new T.BoxGeometry(1.5, 1.3, 1.3), new T.MeshStandardMaterial({ color: cabCols[k % cabCols.length], roughness: 0.4, emissive: cabCols[k % cabCols.length], emissiveIntensity: 0.25 })); body.position.y = -1.6; g.add(body);
      const win = new T.Mesh(new T.BoxGeometry(1.52, 0.55, 1.32), new T.MeshStandardMaterial({ color: 0x1c2a3a, roughness: 0.1, metalness: 0.5, emissive: 0xffd9a0, emissiveIntensity: 0.35 })); win.position.y = -1.45; g.add(win);
      const arm = new T.Mesh(new T.BoxGeometry(0.08, 1.0, 0.08), new T.MeshStandardMaterial({ color: 0x3a3d44 })); arm.position.y = -0.5; g.add(arm); cabG.add(g); cabs.push({ g, side: k % 2, ph: Math.floor(k / 2) / 5 }); }
    const at = (side, f, out) => { const P = paths[side], A = ACC[side], L = A[A.length - 1], d = f * L; let i = 1; while (i < A.length - 1 && A[i] < d) i++; const t = (d - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]); for (let c3 = 0; c3 < 3; c3++) out[c3] = P[i - 1][c3] + (P[i][c3] - P[i - 1][c3]) * t; return out; };
    const tmp = [0, 0, 0];
    TICKS.push((t) => { for (const c of cabs) { let f = (t * 0.012 + c.ph) % 1; if (c.side) f = 1 - f; at(c.side, f, tmp); c.g.position.set(tmp[0], tmp[1], tmp[2]); c.g.rotation.y = Math.atan2(-(tops[2][2] - tops[0][2]), tops[2][0] - tops[0][0]); } });
    signPost(CA.a[0] - 4, CA.a[1] - 4.5, 0.6, 'sentosa');
    infoBox('sentosa', CA.a[0], 8, CA.a[1], 6, 16, 6);
  }

  // ---------- 4. 클락 키 강변: 알록달록 2층 상점가 + 강변 데크 + 꽃잎 차양 + 범보트 ----------
  function sgQuay() {
    const Q = LMK.quay, n = 6, uw = (Q.x1 - Q.x0) / n, A = 1.6, H1 = 3.7, H2 = 7.1, zf = Q.zf, zs = zf - A, zb = Q.zb, U4 = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let k = 0; k < n; k++) {
      const x0 = Q.x0 + k * uw, x1 = x0 + uw, q = (k * 2 + 1) % 6;
      shopGB[k % 3].quad([x0, 0, zs], [x1, 0, zs], [x1, H1, zs], [x0, H1, zs], [0, 0, 1], U4);
      shopUB[q].quad([x0, H1, zf], [x1, H1, zf], [x1, H2, zf], [x0, H2, zf], [0, 0, 1], U4);
      plasterB.box([x0, 0, (zb + zs + 0.1) / 2], [0, 1], zs - zb + 0.1, 0.24, H1, 0);
      gableParapet(plasterB, 'x', x0, zf + 0.26, zb + (zf - zb) * 0.45, zb - 0.26, H2 - 0.05, H2 + 0.36, H2 + 1.59);
    }
    plasterB.box([Q.x1, 0, (zb + zs + 0.1) / 2], [0, 1], zs - zb + 0.1, 0.24, H1, 0); gableParapet(plasterB, 'x', Q.x1, zf + 0.26, zb + (zf - zb) * 0.45, zb - 0.26, H2 - 0.05, H2 + 0.36, H2 + 1.59);
    tileFB.quad([Q.x0, 0.04, zs], [Q.x1, 0.04, zs], [Q.x1, 0.04, zf], [Q.x0, 0.04, zf], [0, 1, 0], [[0, 0], [(Q.x1 - Q.x0) / 0.8, 0], [(Q.x1 - Q.x0) / 0.8, A / 0.8], [0, A / 0.8]]);
    plasterB.quad([Q.x0, H1 - 0.02, zs], [Q.x1, H1 - 0.02, zs], [Q.x1, H1 - 0.02, zf], [Q.x0, H1 - 0.02, zf], [0, -1, 0]);
    for (let k = 0; k <= n; k++) { const x = Q.x0 + k * uw; stoneB.box([x, 0, zf - 0.2], [1, 0], 0.5, 0.5, 0.35, 0); plasterB.box([x, 0, zf - 0.2], [1, 0], 0.38, 0.38, H1, 0); circ(x, zf - 0.2, 0.26, H1 + 0.4); LAMPS.push([x + uw / 2, H1 - 0.35, zf - 0.55, 0.16]); }
    plasterB.box([(Q.x0 + Q.x1) / 2, 0, zf - 0.1], [1, 0], Q.x1 - Q.x0 + 0.2, 0.36, 0.34, H1 - 0.1); plasterB.box([(Q.x0 + Q.x1) / 2, 0, zf + 0.1], [1, 0], Q.x1 - Q.x0 + 0.3, 0.5, 0.22, H2 - 0.2);
    const yr = H2 + 1.35, zr = zb + (zf - zb) * 0.45;
    kawaraB.quad([Q.x0 - 0.12, H2 + 0.12, zf + 0.3], [Q.x1 + 0.12, H2 + 0.12, zf + 0.3], [Q.x1 + 0.12, yr, zr], [Q.x0 - 0.12, yr, zr], [0, 1, 0.5]);
    kawaraB.quad([Q.x0 - 0.12, yr, zr], [Q.x1 + 0.12, yr, zr], [Q.x1 + 0.12, H2 + 0.12, zb - 0.3], [Q.x0 - 0.12, H2 + 0.12, zb - 0.3], [0, 1, -0.5]);
    plasterB.box([(Q.x0 + Q.x1) / 2, 0, zb - 0.17], [1, 0], Q.x1 - Q.x0 + 0.24, 0.26, 0.24, H2 - 0.12); // 뒤 처마 막이
    for (const xE of [Q.x0, Q.x1]) { plasterB.tri3([xE, H2, zb], [xE, H2, zf], [xE, yr - 0.05, zr], [xE === Q.x0 ? -1 : 1, 0, 0]); plasterB.box([xE, 0, (zb + zf) / 2], [0, 1], zf - zb, 0.2, H2 - H1, H1); }
    plasterB.box([(Q.x0 + Q.x1) / 2, 0, zb + 0.1], [1, 0], Q.x1 - Q.x0, 0.2, H2, 0);
    winRow(winB, (Q.x0 + Q.x1) / 2, zb - 0.02, 'x', -1, Q.x1 - Q.x0 - 1.6, 1.2, n, 0.9, 1.5); winRow(winB, (Q.x0 + Q.x1) / 2, zb - 0.02, 'x', -1, Q.x1 - Q.x0 - 1.6, 4.4, n * 2, 0.75, 1.6);
    obs(Q.x0 - 0.1, Q.x1 + 0.1, zb - 0.1, zs + 0.05, H2 + 4); lmKeep(Q.x0 - 1, Q.x1 + 1, zb - 1.5, zf + 7);
    // 강변 데크 (나무) + 꽃잎 모양 차양(밤에 색이 바뀜) + 식탁
    const dz0 = zf + 0.6, dz1 = zf + 5.2;
    woodB.box([(Q.x0 + 4 + Q.x1) / 2, 0, (zf + 0.02 + dz1) / 2], [1, 0], Q.x1 - Q.x0 - 4, dz1 - zf - 0.02, 0.065, 0); // (2026-12-17 마감) 아케이드와 데크 사이 60cm 잔디 틈 · 종이처럼 얇던 데크 끝 → 두께 있는 데크를 아케이드 앞까지
    const bell = []; for (let k = 0; k <= 12; k++) { const t = k / 12; bell.push(new T.Vector2(0.15 + 2.3 * Math.sin(t * Math.PI / 2) * (1 - 0.15 * t), 4.6 - 1.6 * t + 0.6 * t * t)); }
    const bellG = new T.LatheGeometry(bell, 6), bellMs = [];
    const cols = [0xff9ad5, 0x9ad8ff, 0xffe08a, 0xb9a2ff];
    let bi = 0;
    for (let x = Q.x0 + 7; x < Q.x1 - 1; x += 7) { const z = (dz0 + dz1) / 2, m = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: T.DoubleSide, emissive: cols[bi % 4], emissiveIntensity: 0.9, depthWrite: false, roughness: 0.4 }); bellMs.push(m);
      lmMesh(bellG, m, x, 0, z, 't7-quay-bell', scene, false); ironB.box([x, 0, z], [1, 0], 0.16, 0.16, 4.7, 0); circ(x, z, 0.18, 5);
      for (const [dx, dz] of [[-1.3, -0.8], [1.3, 0.8], [1.2, -1.0], [-1.2, 1.0]]) { woodB.box([x + dx, 0, z + dz], [1, 0], 0.08, 0.08, 0.72, 0.06); woodB.box([x + dx, 0, z + dz], [1, 0], 0.75, 0.75, 0.05, 0.78); }
      glowPts.push(x, 3.4, z); bi++; }
    TICKS.push((t) => { bellMs.forEach((m, i) => m.emissive.setHSL((t * 0.04 + i * 0.22) % 1, 0.7, 0.62)); });
    // 범보트 (바다 쪽에 매어 둔 나무 배, 둥근 지붕 · 붉은 등)
    const hullM = new T.MeshStandardMaterial({ color: 0x7a3b22, roughness: 0.6 }), roofM = new T.MeshStandardMaterial({ color: 0x2f3a44, roughness: 0.7 }), eyeM = new T.MeshBasicMaterial({ color: 0xffffff });
    const boats = [];
    for (const [x, z, ry] of [[-58, 106.5, 0.08], [-47, 107.5, -0.05], [-36, 108.2, 0.12]]) { const g = new T.Group(); g.position.set(x, -0.95, z); g.rotation.y = ry; scene.add(g); g.name = 't7-bumboat';
      const hl = new T.Mesh(new T.CapsuleGeometry(1.1, 6.2, 4, 12), hullM); hl.rotation.z = Math.PI / 2; hl.scale.set(1, 1, 0.75); hl.position.y = 0.4; g.add(hl);
      const deck = new T.Mesh(new T.BoxGeometry(6.4, 0.12, 1.6), new T.MeshStandardMaterial({ color: 0xa8774a })); deck.position.y = 1.15; g.add(deck);
      const rf = new T.Mesh(new T.CylinderGeometry(1.0, 1.0, 4.6, 16, 1, true, 0, Math.PI), roofM); rf.rotation.set(0, 0, Math.PI / 2); rf.rotation.order = 'ZYX'; rf.position.y = 2.2; rf.scale.set(1, 1, 0.85); rf.material.side = T.DoubleSide; g.add(rf);
      for (const s of [-1, 1]) for (const px of [-2, 0, 2]) { const p = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.0, 6), hullM); p.position.set(px, 1.7, s * 0.7); g.add(p); }
      for (const s of [-1, 1]) { const e = new T.Mesh(new T.CircleGeometry(0.16, 12), eyeM); e.position.set(3.55, 0.75, s * 0.83); e.rotation.y = s * Math.PI / 2; g.add(e); }
      lanternPts.push({ x: x + 2.3 * Math.cos(ry), y: 1.5, z: z - 2.3 * Math.sin(ry), s: 0.32 }); boats.push(g); }
    TICKS.push((t) => boats.forEach((b, i) => { b.position.y = -0.95 + Math.sin(t * 0.9 + i * 1.7) * 0.08; b.rotation.x = Math.sin(t * 0.7 + i) * 0.02; }));
    signPost(Q.x1 + 2.5, zf + 2.0, 0, 'quay');
    infoBox('quay', (Q.x0 + Q.x1) / 2, 4, (zb + zf) / 2, Q.x1 - Q.x0, 8, zf - zb);
  }

  // ---------- 5. 하얀 콜로니얼 호텔 (래플스풍): 흰 3층 · 붉은 기와 모임지붕 · 베란다 아치 · 가운데 현관 포치 + 박공 ----------
  // ---------- 르네상스풍 3단 분수 (2026-12-14): 팔각 단 · 큰 아래 수반 · 가운데/위 수반에서 물 장막 · 금 물주둥이 4개 · 꼭대기 물 항아리 든 여인상 ----------
  function sgRenFountain(fx, fz) {
    const G = new T.Group(); G.position.set(fx, 0, fz); G.name = 't7-ren-fountain'; scene.add(G);
    const V2 = (r, y) => new T.Vector2(r, y);
    const marble = new T.MeshStandardMaterial({ map: M.marble.map, color: 0xf6f0e4, roughness: 0.38, metalness: 0.05, emissive: 0x2a2620, emissiveIntensity: 0.35 });
    const statueM = new T.MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.4, metalness: 0.02, emissive: 0x3a352c, emissiveIntensity: 0.45 });
    const gold = new T.MeshStandardMaterial({ color: 0xe8c475, roughness: 0.25, metalness: 0.92, emissive: 0x8a5c14, emissiveIntensity: 0.45 });
    const mk = (geo, mat, y = 0, name = 't7-ren-stone', sh = true) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = sh; m.receiveShadow = true; m.name = name; G.add(m); return m; };
    const lathe = (pts, seg = 48) => new T.LatheGeometry(pts.map(([r, y]) => V2(r, y)), seg);
    // 팔각 단 2단 + 금 테
    { const a = mk(new T.CylinderGeometry(4.0, 4.1, 0.14, 8), marble, 0.07); a.rotation.y = Math.PI / 8; const b = mk(new T.CylinderGeometry(3.7, 3.75, 0.14, 8), marble, 0.21); b.rotation.y = Math.PI / 8; const g = mk(new T.CylinderGeometry(3.72, 3.72, 0.03, 8), gold, 0.29, 't7-ren-gold', false); g.rotation.y = Math.PI / 8; }
    // 아래 큰 수반: 몰딩 있는 둥근 벽 (바깥 · 위 테 · 안쪽)
    mk(lathe([[3.05, 0.28], [3.32, 0.3], [3.38, 0.4], [3.3, 0.5], [3.3, 0.78], [3.42, 0.84], [3.46, 0.95], [3.36, 1.0], [3.12, 1.0], [3.06, 0.9], [3.04, 0.3]]), marble);
    mk(new T.TorusGeometry(3.43, 0.025, 6, 96).rotateX(Math.PI / 2), gold, 0.9, 't7-ren-gold', false);
    // 물 (실사 물 셰이더는 sgWaterUp 에서 입힘) + 물 밑 바닥
    mk(new T.CircleGeometry(3.06, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x14424c, roughness: 0.6 }), 0.31, 't7-ren-floor', false);
    mk(new T.CircleGeometry(3.06, 64).rotateX(-Math.PI / 2), M.water || marble, 0.82, 't7-raffles-water', false);
    // 가운데 기둥 (발루스터) + 금 물주둥이 4개 (아래 수반으로 포물선 물줄기)
    mk(lathe([[0.62, 0.3], [0.62, 0.45], [0.5, 0.55], [0.42, 0.8], [0.55, 1.1], [0.6, 1.3], [0.45, 1.5], [0.3, 1.75], [0.28, 1.95], [0.4, 2.05], [0, 2.05]], 32), marble);
    const flowTex = (seed, w = 128, h = 256, n = 90) => { const t = canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); const q = sgRng(seed); for (let x = 0; x < w; x += 2) { const a = 0.18 + 0.5 * Math.abs(Math.sin(x * 0.29 + q() * 2) * Math.cos(x * 0.083)); g.fillStyle = `rgba(225,242,255,${a})`; g.fillRect(x, 0, 2, h); } for (let k = 0; k < n; k++) { g.fillStyle = `rgba(255,255,255,${0.45 + q() * 0.5})`; g.fillRect(q() * w, q() * h, 1 + q() * 2, 6 + q() * 22); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const veilT = flowTex(41), veilT2 = flowTex(43), jetT = flowTex(47, 64, 64, 30);
    veilT.repeat.set(6, 1); veilT2.repeat.set(4, 1); jetT.repeat.set(1, 3);
    const wmat = (t, op) => new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, color: 0xcfeaff, opacity: op, blending: T.AdditiveBlending });
    const jetM = wmat(jetT, 0.7);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      const sp = mk(new T.SphereGeometry(0.13, 12, 8), gold, 1.22, 't7-ren-gold', false); sp.position.x = c * 0.6; sp.position.z = s * 0.6;
      const nz = mk(new T.CylinderGeometry(0.05, 0.08, 0.22, 10), gold, 1.2, 't7-ren-gold', false); nz.position.x = c * 0.74; nz.position.z = s * 0.74; nz.rotation.z = -c * Math.PI / 2.4; nz.rotation.x = s * Math.PI / 2.4;
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(c * 0.85, 1.2, s * 0.85), new T.Vector3(c * 1.9, 1.75, s * 1.9), new T.Vector3(c * 2.55, 0.82, s * 2.55));
      const j = mk(new T.TubeGeometry(curve, 20, 0.05, 6, false), jetM, 0, 't7-ren-jet', false); j.renderOrder = 5; }
    // 가운데 수반 + 물 + 물 장막
    mk(lathe([[0.3, 1.95], [0.9, 2.0], [1.5, 2.12], [1.8, 2.3], [1.9, 2.42], [1.84, 2.5], [1.7, 2.46], [1.0, 2.3], [0.3, 2.25]], 48), marble);
    mk(new T.TorusGeometry(1.88, 0.022, 6, 72).rotateX(Math.PI / 2), gold, 2.44, 't7-ren-gold', false);
    mk(new T.CircleGeometry(1.72, 48).rotateX(-Math.PI / 2), M.water || marble, 2.43, 't7-raffles-water2', false);
    { const v = mk(new T.CylinderGeometry(1.9, 2.25, 1.62, 64, 1, true), wmat(veilT, 0.36), 1.66, 't7-ren-veil', false); v.renderOrder = 5; }
    // 위 기둥 + 위 수반 + 물 장막
    mk(lathe([[0.36, 2.3], [0.36, 2.42], [0.24, 2.6], [0.2, 2.9], [0.3, 3.1], [0.18, 3.3], [0, 3.3]], 24), marble);
    mk(lathe([[0.18, 3.25], [0.6, 3.3], [0.95, 3.45], [1.06, 3.6], [1.0, 3.66], [0.9, 3.6], [0.5, 3.5], [0.18, 3.46]], 40), marble);
    mk(new T.TorusGeometry(1.05, 0.018, 6, 56).rotateX(Math.PI / 2), gold, 3.62, 't7-ren-gold', false);
    mk(new T.CircleGeometry(0.92, 40).rotateX(-Math.PI / 2), M.water || marble, 3.6, 't7-raffles-water2', false);
    { const v = mk(new T.CylinderGeometry(1.06, 1.3, 1.16, 48, 1, true), wmat(veilT2, 0.34), 3.04, 't7-ren-veil', false); v.renderOrder = 5; }
    // 여인상 받침 (금 고리)
    mk(lathe([[0.34, 3.5], [0.34, 3.66], [0.26, 3.75], [0.24, 4.05], [0.34, 4.12], [0.34, 4.2], [0, 4.2]], 24), marble);
    mk(new T.TorusGeometry(0.3, 0.03, 6, 32).rotateX(Math.PI / 2), gold, 4.08, 't7-ren-gold', false);
    // 여인상: 주름진 긴 옷 · 머리 · 오른팔로 어깨 위 물 항아리를 기울여 위 수반으로 물을 부음 (정해진 실존 조각 아님)
    { const S = new T.Group(); S.position.y = 4.2; S.rotation.y = Math.PI / 2; S.scale.setScalar(1.35); S.name = 't7-ren-statue'; G.add(S);
      const add = (geo, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, statueM); m.position.set(x, y, z); m.castShadow = true; m.name = 't7-ren-statue'; S.add(m); return m; };
      const folds = (geo, n, amp, y0, y1) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = Math.max(0, Math.min(1, (y1 - y) / (y1 - y0))), k = 1 + amp * w * (Math.sin(a * n) * 0.7 + Math.sin(a * n * 1.7 + 1.3) * 0.3); p.setXYZ(i, x * k, y, z * k); } geo.computeVertexNormals(); return geo; };
      const lat = (pts, seg) => new T.LatheGeometry(pts.map(([r, y]) => V2(r, y)), seg);
      const limb = (a, b, r0, r1) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), m = add(new T.CylinderGeometry(r1, r0, L, 10)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); add(new T.SphereGeometry(r1 * 1.05, 10, 8), ...b); return m; };
      add(folds(lat([[0.0, 0], [0.38, 0], [0.4, 0.05], [0.34, 0.3], [0.27, 0.6], [0.2, 0.86], [0.17, 0.95]], 48), 9, 0.12, 0, 0.9)); // 긴 치마 (주름)
      add(lat([[0.17, 0.93], [0.15, 1.0], [0.17, 1.1], [0.2, 1.2], [0.21, 1.28], [0.17, 1.36], [0.07, 1.4], [0.0, 1.41]], 32)); // 허리 · 가슴
      { const sh = add(new T.CapsuleGeometry(0.075, 0.32, 4, 10)); sh.rotation.z = Math.PI / 2; sh.position.y = 1.33; } // 어깨
      add(folds(lat([[0.0, 1.02], [0.2, 1.0], [0.23, 0.92], [0.18, 0.8], [0.0, 0.78]], 32), 7, 0.15, 0.78, 1.02)); // 허리 띠 주름
      add(new T.CylinderGeometry(0.045, 0.055, 0.12, 10), 0, 1.44, 0); // 목
      { const hd = add(new T.SphereGeometry(0.095, 18, 14), 0, 1.56, 0.0); hd.scale.set(0.92, 1.1, 0.98); }
      add(new T.SphereGeometry(0.06, 12, 10), 0, 1.62, -0.07); // 올린 머리
      { const hb = add(new T.TorusGeometry(0.085, 0.014, 6, 24), 0, 1.6, -0.005); hb.rotation.x = Math.PI / 2 - 0.35; } // 머리띠
      // 오른팔: 어깨 → 팔꿈치 → 손 (항아리 받침)
      limb([0.2, 1.34, 0], [0.34, 1.52, 0.02], 0.045, 0.04); limb([0.34, 1.52, 0.02], [0.27, 1.76, 0.02], 0.04, 0.035);
      // 왼팔: 옷자락 쥔 채 아래로
      limb([-0.2, 1.34, 0], [-0.27, 1.1, 0.05], 0.045, 0.04); limb([-0.27, 1.1, 0.05], [-0.22, 0.88, 0.1], 0.04, 0.035);
      { const dr = add(folds(lat([[0.0, 0.88], [0.05, 0.86], [0.07, 0.6], [0.09, 0.3], [0.0, 0.28]], 16), 5, 0.3, 0.28, 0.88), -0.22, 0, 0.11); dr.scale.set(1, 1, 0.7); } // 늘어진 옷자락
      // 물 항아리 (손 위, 바깥으로 기울어 물을 부음)
      const TH = -2.1, AX = 0.26, AY = 1.76, amph = add(lat([[0, 0], [0.07, 0.01], [0.14, 0.12], [0.13, 0.28], [0.06, 0.38], [0.045, 0.46], [0.07, 0.5]], 18), AX, AY, 0.02); amph.rotation.z = TH;
      const g1 = new T.Mesh(new T.TorusGeometry(0.135, 0.012, 6, 24).rotateX(Math.PI / 2), gold); g1.position.set(0, 0.2, 0); amph.add(g1);
      const mouth = new T.Vector3(AX - Math.sin(TH) * 0.5, AY + Math.cos(TH) * 0.5, 0.02);
      const curve = new T.QuadraticBezierCurve3(mouth, new T.Vector3(mouth.x + 0.22, mouth.y - 0.05, 0.02), new T.Vector3(0.6, -0.44, 0.02));
      const st = new T.Mesh(new T.TubeGeometry(curve, 16, 0.03, 6, false), jetM); st.renderOrder = 5; st.name = 't7-ren-jet'; S.add(st); }
    // 물보라 · 물 밑 빛
    const mist = []; const R2 = sgRng(77);
    for (let k = 0; k < 60; k++) { const a = R2() * 6.283, rr = 2.05 + R2() * 0.45; mist.push(Math.cos(a) * rr, 0.86 + R2() * 0.35, Math.sin(a) * rr); }
    for (let k = 0; k < 24; k++) { const a = R2() * 6.283, rr = 1.2 + R2() * 0.2; mist.push(Math.cos(a) * rr, 2.46 + R2() * 0.2, Math.sin(a) * rr); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; for (let q = 0; q < 6; q++) { const rr = 2.45 + R2() * 0.25; mist.push(Math.cos(a) * rr + (R2() - 0.5) * 0.2, 0.86 + R2() * 0.25, Math.sin(a) * rr + (R2() - 0.5) * 0.2); } }
    const mp = glowPoints(mist, 0.5, G, 't7-ren-mist'); if (mp) { mp.material.color.setHex(0xd8ecf6); mp.material.opacity = 0.35; }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; glowPts.push(fx + Math.cos(a) * 2.75, 0.7, fz + Math.sin(a) * 2.75); }
    glowPts.push(fx, 2.2, fz);
    TICKS.push((t) => { veilT.offset.y = (t * 0.55) % 1; veilT2.offset.y = (t * 0.6) % 1; jetT.offset.x = (-t * 1.4) % 1; if (mp) mp.material.opacity = 0.3 + 0.08 * Math.sin(t * 3.1); });
    circ(fx, fz, 3.55, 7);
  }
  function sgRaffles() {
    const P = LMK.raffles, F = lmFrame(P.x, P.z, -Math.PI / 2), W = 24, D = 12, FH = 3.5, NF = 3, HT = FH * NF;
    const wallM = archWinTex('#f3efe6', '#d8cfbe', false, 0.7, 31), wb = lmGB(1);
    // 몸채 (흰 회벽) + 층마다 돌림띠 + 아치 창 띠
    lmBox(F, plasterB, 0, 0, W, D, HT, 0);
    for (let f = 0; f < NF; f++) { const y0 = f * FH + 0.5, y1 = y0 + FH - 0.9; winWall(F, wb, -W / 2 + 0.4, W / 2 - 0.4, -D / 2 - 0.02, [0, 0, -1], y0, y1, 16); winWall(F, wb, -W / 2 + 0.4, W / 2 - 0.4, D / 2 + 0.02, [0, 0, 1], y0, y1, 16); winWallZ(F, wb, -D / 2 + 0.4, D / 2 - 0.4, -W / 2 - 0.02, [-1, 0, 0], y0, y1, 8); winWallZ(F, wb, -D / 2 + 0.4, D / 2 - 0.4, W / 2 + 0.02, [1, 0, 0], y0, y1, 8);
      lmBox(F, plasterB, 0, 0, W + 0.5, D + 0.5, 0.22, (f + 1) * FH - 0.2); }
    lmBox(F, stoneB, 0, 0, W + 0.8, D + 0.8, 0.5, 0);
    lmBox(F, plasterB, 0, 0, W + 1.1, D + 1.1, 0.4, HT);
    // 붉은 기와 모임지붕 + 지붕창
    roofParts.push({ geo: roofGeo(W + 2.2, D + 2.2, 4.2, { ridge: W - D, lift: 0.05 }), x: P.x, y: HT + 0.4, z: P.z, ry: F.ry, mat: 'roofRF' });
    // (2026-12-15 마감 점검) 처마 끝 흰 띠 + 처마 밑판
    { const ew = W + 2.2, ed = D + 2.2, fh = 0.24, fy = HT + 0.4 - fh - 0.004; for (const s of [-1, 1]) { lmBox(F, plasterB, 0, s * (ed / 2 - 0.06), ew, 0.12, fh, fy); lmBox(F, plasterB, s * (ew / 2 - 0.06), 0, 0.12, ed - 0.24, fh, fy); } }
    roofParts.push({ geo: roofGeo(W + 2.2, D + 2.2, 4.2, { ridge: W - D, lift: 0.05 }), x: P.x, y: HT + 0.17, z: P.z, ry: F.ry, mat: 'soffitW' });
    // 앞 베란다 (1층 흰 아치 기둥 줄)
    const vz = -D / 2 - 1.6;
    for (let k = 0; k <= 10; k++) { const lx = -W / 2 + 1 + k * (W - 2) / 10; lmBox(F, plasterB, lx, vz, 0.42, 0.42, FH, 0); lmBox(F, plasterB, lx, vz, 0.6, 0.6, 0.25, 0); const [x, z] = F.L(lx, vz); circ(x, z, 0.3, FH + 0.4); }
    lmBox(F, plasterB, 0, vz + 0.6, W - 1.6, 2.2, 0.35, FH - 0.35);
    lmBox(F, plasterB, 0, vz, W - 1.4, 0.3, 1.0, FH); // 2층 베란다 난간벽
    // 가운데 현관 포치: 기둥 4 + 삼각 박공 + 시계 · 문장 없음
    const pz = vz - 3.4, PW = 6.4;
    for (const lx of [-PW / 2, -PW / 6, PW / 6, PW / 2]) { lmBox(F, marbleB, lx, pz, 0.55, 0.55, FH + 0.6, 0); lmBox(F, plasterB, lx, pz, 0.75, 0.75, 0.3, FH + 0.6); const [x, z] = F.L(lx, pz); circ(x, z, 0.38, FH + 1.4); }
    lmBox(F, plasterB, 0, (pz - 0.4 + (-D / 2)) / 2, PW + 1.0, -D / 2 - (pz - 0.4), 0.5, FH + 0.9); // (2026-12-15) 포치 보를 본관 벽까지
    { const y0 = FH + 1.4, y1 = y0 + 2.2; lmQuad(F, plasterB, [[-PW / 2 - 0.5, y0, pz - 0.35], [PW / 2 + 0.5, y0, pz - 0.35], [0, y1, pz - 0.35], [0, y1, pz - 0.35]], [0, 0, -1]); const zB = -D / 2 - 0.02; // (2026-12-15) 포치 지붕을 본관 벽까지 이어 붙임 (지붕과 벽 사이 빈틈 · 떠 있는 지붕 정리)
      lmQuad(F, kawaraB, [[-PW / 2 - 0.7, y0, pz - 0.5], [0, y1 + 0.15, pz - 0.5], [0, y1 + 0.15, zB], [-PW / 2 - 0.7, y0, zB]], [-0.5, 1, 0]); lmQuad(F, kawaraB, [[0, y1 + 0.15, pz - 0.5], [PW / 2 + 0.7, y0, pz - 0.5], [PW / 2 + 0.7, y0, zB], [0, y1 + 0.15, zB]], [0.5, 1, 0]);
      // 박공 경사 코니스 (흰 띠) + 지붕 밑판 + 처마 끝 띠: 종이처럼 얇던 포치 지붕 끝 정리
      const th = 0.2;
      for (const s of [-1, 1]) { const xe = s * (PW / 2 + 0.7);
        lmQuad(F, plasterB, [[xe, y0, pz - 0.5], [0, y1 + 0.15, pz - 0.5], [0, y1 + 0.15 - th, pz - 0.5], [xe, y0 - th, pz - 0.5]], [0, 0, -1]);
        lmQuad(F, plasterB, [[xe, y0 - th, pz - 0.5], [0, y1 + 0.15 - th, pz - 0.5], [0, y1 + 0.15 - th, zB], [xe, y0 - th, zB]], [-s * 0.5, -1, 0]);
        lmQuad(F, plasterB, [[xe, y0, pz - 0.5], [xe, y0, zB], [xe, y0 - th, zB], [xe, y0 - th, pz - 0.5]], [s, 0, 0]); } }
    lmBox(F, granB, 0, pz - 0.6, PW + 1.6, 2.6, 0.18, 0);
    // 앞마당: 둥근 화단 + 분수 + 야자 줄
    // 2026-12-14 태현님 요청: 앞뜰 분수 = 르네상스풍 3단 대리석 분수 + 꼭대기 물 붓는 여인상 (코드로 만든 모형 · 실존 작품 복제 아님) + 실사 물
    sgRenFountain(...F.L(0, pz - 7.5));
    for (const s of [-1, 1]) for (const lz of [-4, 2]) { const [x, z] = F.L(s * (W / 2 + 2.6), lz); PALMS.push([x, 0, z, 1.0]); }
    for (let k = 0; k < 6; k++) { const [x, z] = F.L(-W / 2 + 2 + k * (W - 4) / 5, vz - 0.4); LAMPS.push([x, FH - 0.5, z, 0.18]); }
    lmAdd(wb, wallM, 't7-raffles-win');
    { const r = [F.L(-W / 2 - 0.4, -D / 2 - 0.4), F.L(W / 2 + 0.4, D / 2 + 0.4)]; obs(Math.min(r[0][0], r[1][0]), Math.max(r[0][0], r[1][0]), Math.min(r[0][1], r[1][1]), Math.max(r[0][1], r[1][1]), HT + 8); }
    { const r = [F.L(-W / 2 - 2, -D / 2 - 12), F.L(W / 2 + 2, D / 2 + 2)]; lmKeep(Math.min(r[0][0], r[1][0]), Math.max(r[0][0], r[1][0]), Math.min(r[0][1], r[1][1]), Math.max(r[0][1], r[1][1])); }
    { const [x, z] = F.L(0, pz - 2.4); pathSeg(x, z, x + 0.6, 45.6, 4.0); pathSeg(x + 0.6, 45.6, -50, 45.6, 4.0); }
    { const [x, z] = F.L(PW / 2 + 3, pz - 2.5); signPost(x, z, F.ry, 'raffles'); }
    infoBox('raffles', P.x, 6, P.z, D, HT + 4, W);
  }

  // ---------- 6. 차이나타운 불교 사원 (불아사풍): 돌 기단 · 붉은 기둥 · 2층 겹지붕(짙은 기와 + 금 용마루) ----------
  function sgTemple() {
    const P = LMK.temple, F = lmFrame(P.x, P.z, Math.PI / 2), W = 16, D = 13;
    const redM = latWinTex(47), wb = lmGB(1), rb = lmGB(1.2);
    lmBox(F, granB, 0, 0, W + 3, D + 3, 0.45, 0);
    lmBox(F, granB, 0, -D / 2 - 1.5 - 0.35, 6.4, 0.7, 0.22, 0);
    // (2026-12-15 점검 수정) 기단 바닥을 캐릭터 몸 반지름만큼 넓힘: 뒤쪽(x≈88) 가장자리에서 발이 기단 속에 묻혀 보이던 것 + 앞 디딤돌(0.22m) 바닥
    FLOORS.push({ k: 'rect', ...(() => { const a = F.L(-W / 2 - 1.5, -D / 2 - 1.5), b = F.L(W / 2 + 1.5, D / 2 + 1.5); return { x0: Math.min(a[0], b[0]) - 0.25, x1: Math.max(a[0], b[0]) + 0.25, z0: Math.min(a[1], b[1]) - 0.25, z1: Math.max(a[1], b[1]) + 0.25 }; })(), y: 0.45, tp: -0.25 }); // tp = 나무 심기 검사 때 예전 크기 그대로 (나무 배치 안 바뀌게)
    { const a = F.L(-3.2, -D / 2 - 1.5 - 0.7 - 0.2), b = F.L(3.2, -D / 2 - 1.5); FLOORS.push({ k: 'rect', x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]), y: 0.22, nt: 1 }); }
    const y0 = 0.45, H1 = 6.2;
    lmBox(F, rb, 0, 0.6, W - 2.4, D - 3.4, H1, y0);
    winWall(F, wb, -W / 2 + 1.4, W / 2 - 1.4, -4.22, [0, 0, -1], y0 + 1.4, y0 + 5.2, 8);
    winWallZ(F, wb, -D / 2 + 1.4, D / 2 - 0.6, -W / 2 + 1.18, [-1, 0, 0], y0 + 1.4, y0 + 5.2, 6); winWallZ(F, wb, -D / 2 + 1.4, D / 2 - 0.6, W / 2 - 1.18, [1, 0, 0], y0 + 1.4, y0 + 5.2, 6);
    // 앞 기둥 줄 (붉은 둥근 기둥 + 금 받침)
    for (let k = 0; k < 6; k++) { const lx = -W / 2 + 1.2 + k * (W - 2.4) / 5; const [x, z] = F.L(lx, -D / 2 + 0.2); lmMesh(new T.CylinderGeometry(0.3, 0.32, H1, 14), lmStd(0xa31f1f, { emissive: 0x2a0505, emissiveIntensity: 0.6 }), x, y0 + H1 / 2, z, 't7-temple-col'); goldB.box([x, 0, z], [1, 0], 0.75, 0.75, 0.2, y0); circ(x, z, 0.36, y0 + H1 + 1); }
    // 겹지붕: 아래(넓음) · 2층 몸 · 위 지붕
    const TR = [{ geo: roofGeo(W + 3.6, D + 2.4, 3.0, { ridge: W - D + 2, lift: 0.9 }), x: P.x, y: y0 + H1, z: P.z, ry: F.ry, mat: 'roofK', bell: true }];
    const y2 = y0 + H1 + 1.6, H2 = 4.4;
    lmBox(F, rb, 0, 0.4, W - 6, D - 5.4, H2 + 0.6, y2 - 1.0); // (2026-12-15) 아래 지붕에 묻히게 (지붕-벽 사이 틈 없앰)
    winWall(F, wb, -W / 2 + 3.2, W / 2 - 3.2, -3.42, [0, 0, -1], y2 + 0.4, y2 + 3.4, 5);
    TR.push({ geo: roofGeo(W - 1.8, D - 2.4, 3.4, { ridge: W - D - 1, lift: 1.1 }), x: F.L(0, 0.4)[0], y: y2 + H2 - 0.4, z: F.L(0, 0.4)[1], ry: F.ry, mat: 'roofK', bell: true });
    roofLux(TR, goldB, bronzeB); for (const r of TR) { r.mat = 'roofTP'; roofParts.push(r); }
    // (2026-12-15 마감 점검) 처마 끝 두께 띠 (금빛 도는 청동): 종이처럼 얇던 겹지붕 끝 정리
    for (const [w, d, h, o, y, x, z] of [[W + 3.6, D + 2.4, 3.0, { ridge: W - D + 2, lift: 0.9 }, y0 + H1, P.x, P.z], [W - 1.8, D - 2.4, 3.4, { ridge: W - D - 1, lift: 1.1 }, y2 + H2 - 0.4, F.L(0, 0.4)[0], F.L(0, 0.4)[1]]]) {
      roofParts.push({ geo: eaveGeo(w, d, o, 0.16), x, y, z, ry: F.ry, mat: 'soffitT' });
    }
    // 정문 (금 테 붉은 문) + 금 현판 + 돌사자 한 쌍
    { const db = lmGB(1); lmBox(F, db, 0, -4.3, 3.0, 0.12, 4.0, y0); lmAdd(db, new T.MeshStandardMaterial({ color: 0x6e1010, roughness: 0.5, emissive: 0x2a0404, emissiveIntensity: 0.6 }), 't7-temple-door');
      lmBox(F, goldB, 0, -4.33, 3.4, 0.1, 0.2, y0 + 4.0); for (const s of [-1, 1]) lmBox(F, goldB, s * 1.6, -4.33, 0.2, 0.1, 4.0, y0);
      const pq = lmGB(1); lmBox(F, pq, 0, -4.3, 3.6, 0.1, 1.0, y0 + 4.5); lmAdd(pq, new T.MeshStandardMaterial({ color: 0xd9a640, metalness: 0.7, roughness: 0.3, emissive: 0x5a3a08, emissiveIntensity: 0.7 }), 't7-temple-plaque');
      for (const s of [-1, 1]) { const [x, z] = F.L(s * 2.6, -D / 2 - 2.4); const g = new T.Group(); g.position.set(x, 0.45, z); g.rotation.y = F.ry + Math.PI; g.name = 't7-temple-lion'; scene.add(g); const sm = lmStd(0x9a958c, { roughness: 0.8 });
        const add3 = (geo, px, py, pz, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(geo, sm); o.position.set(px, py, pz); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); };
        add3(new T.BoxGeometry(0.9, 0.5, 0.9), 0, 0.25, 0); lmBox(F, granB, s * 2.6, -D / 2 - 2.4, 1.25, 1.0, 0.4, 0.05); /* (2026-12-17 마감) 돌사자가 앞마당 위 40cm 떠 있던 것 → 화강암 대좌 */ add3(new T.SphereGeometry(0.42, 12, 10), 0, 0.85, 0.1, 1, 1.1, 0.9); add3(new T.SphereGeometry(0.34, 12, 10), 0, 1.45, -0.05, 1.1, 1, 1); add3(new T.SphereGeometry(0.16, 10, 8), 0, 1.38, -0.36); circ(x, z, 0.6, 2.2); } }
    // 금 용마루 끝 장식 + 붉은 등 줄
    { const yt = y2 + H2 - 0.4 + 3.4; for (const s of [-1, 1]) { const [x, z] = F.L(s * (W - D - 1) / 2, 0.4); goldB.box([x, 0, z], F.tX, 0.4, 0.4, 1.2, yt - 0.2); } const [cx, cz] = F.L(0, 0.4); goldB.box([cx, 0, cz], F.tX, 0.7, 0.7, 0.9, yt - 0.1); glowPts.push(cx, yt + 1.0, cz); }
    for (let k = 0; k < 8; k++) { const [x, z] = F.L(-W / 2 + 1 + k * (W - 2) / 7, -D / 2 - 0.6); lanternPts.push({ x, y: y0 + H1 - 0.6, z, s: 0.38 }); glowPts.push(x, y0 + H1 - 0.6, z); }
    // 큰 향로 (앞마당)
    { const [x, z] = F.L(0, -D / 2 - 5.5); lmMesh(new T.CylinderGeometry(0.9, 0.7, 1.1, 16), lmStd(0x5a4632, { metalness: 0.6, roughness: 0.35 }), x, 0.8, z, 't7-temple-urn'); lmMesh(new T.CylinderGeometry(0.66, 0.8, 0.2, 16), lmStd(0x8f897e, { roughness: 0.8 }), x, 0.15, z, 't7-temple-urn-base'); /* (2026-12-17 마감) 향로가 20cm 떠 있던 것 → 돌 받침 */ lmMesh(new T.CylinderGeometry(1.05, 1.05, 0.12, 16), M.gold, x, 1.4, z, 't7-temple-urn'); circ(x, z, 1.0, 1.6); }
    lmAdd(wb, redM, 't7-temple-win'); lmAdd(rb, new T.MeshStandardMaterial({ color: 0x9a1d1d, roughness: 0.6, emissive: 0x2a0606, emissiveIntensity: 0.7 }), 't7-temple-red');
    { const a = F.L(-(W - 2.4) / 2 - 0.1, -4.3), b = F.L((W - 2.4) / 2 + 0.1, 5.5); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), 30);
      const c = F.L(-W / 2 - 1.5, -D / 2 - 1.5), d = F.L(W / 2 + 1.5, D / 2 + 1.5); lmKeep(Math.min(c[0], d[0]) - 1, Math.max(c[0], d[0]) + 1, Math.min(c[1], d[1]) - 1, Math.max(c[1], d[1]) + 1); const e = F.L(-8, -D / 2 - 7), f = F.L(8, -D / 2 - 1.5); lmKeep(Math.min(e[0], f[0]), Math.max(e[0], f[0]), Math.min(e[1], f[1]), Math.max(e[1], f[1])); }
    pathSeg(60, -30, 63.5, -15, 4.0); pathSeg(63.5, -15, 66, P.z, 4.0);
    { const [x, z] = F.L(0, -D / 2 - 1.95); pathSeg(66, P.z, x, z, 7.0); }
    sgPolyPave([[63.6, P.z - 2], [66.3, P.z - 3.5], [66.3, P.z + 3.5], [63.6, P.z + 2]], [[0, 1], [2, 3]]); // (2026-12-17 마감) 좁은 길 → 넓은 앞마당 계단형 꺾임 → 비스듬히 벌어지게 (연석도 비스듬히) // 앞마당 포장: 길 끝 ~ 사원 앞 계단 (2026-12-14 길 마감: 계단 앞 3m 풀밭 메움, 향로는 마당 가운데)
    { const [x, z] = F.L(4.6, -D / 2 - 4.2); signPost(x, z, F.ry + Math.PI, 'temple'); }
    infoBox('temple', P.x, 7, P.z, D, 14, W);
  }

  // ---------- 7. 캄퐁 글램: 황금 돔 모스크 (모래빛 벽 · 검은 띠 · 네 모퉁이 첨탑) + 하지 레인 벽화 골목 ----------
  // 2026-12-22 빌딩 고급화: 모스크 벽이 무늬 없는 단색이었음 → 회반죽 미장 얼룩 · 고운 입자 · 돌 줄눈(0.7m) + 같은 그림에서 만든 요철. 품질만 (상징 · 글씨 없음)
  function mosqueWallMat() {
    const r = sgRng(1222), t = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#ecdcb2'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 60; k++) { const x = r() * w, y = r() * h, s = 14 + r() * 40, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, r() < 0.5 ? 'rgba(120,95,55,.07)' : 'rgba(255,248,230,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
      for (let k = 0; k < 2200; k++) { const v = r() < 0.5 ? 'rgba(90,70,40,.1)' : 'rgba(255,250,235,.12)'; g.fillStyle = v; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
      g.fillStyle = 'rgba(110,90,60,.22)'; for (const y of [0, h / 2]) { g.fillRect(0, y, w, 2); for (let x = (y ? 64 : 0); x < w; x += 128) g.fillRect(x, y, 2, h / 2); }
    });
    return new T.MeshStandardMaterial({ map: t, normalMap: lxNrmCanvas(t.image, 1.6), normalScale: new T.Vector2(0.7, 0.7), roughness: 0.82, emissive: 0x2a2416, emissiveIntensity: 0.55 });
  }
  function sgMosque() {
    const P = LMK.mosque, F = lmFrame(P.x, P.z, -Math.PI / 2), W = 15, D = 14, H = 6.2;
    const sandM = archWinTex('#e6d3a6', '#b98d3e', true, 0.7, 63), wb = lmGB(1), sb = lmGB(1.4);
    lmBox(F, stoneB, 0, 0, W + 1.2, D + 1.2, 0.45, 0);
    lmBox(F, sb, 0, 0, W, D, H, 0.45);
    for (const [a, b, c2, d] of [[-W / 2 + 0.6, W / 2 - 0.6, -D / 2 - 0.03, 'x-'], [-W / 2 + 0.6, W / 2 - 0.6, D / 2 + 0.03, 'x+']]) { void d; winWall(F, wb, a, b, c2, [0, 0, c2 < 0 ? -1 : 1], 1.4, 5.4, 6); }
    for (const lx of [-W / 2 - 0.03, W / 2 + 0.03]) winWallZ(F, wb, -D / 2 + 0.6, D / 2 - 0.6, lx, [lx < 0 ? -1 : 1, 0, 0], 1.4, 5.4, 6);
    // 성벽 모양 난간 (톱니)
    for (let k = 0; k < 16; k++) { const t = -W / 2 + 0.47 + k * (W - 0.94) / 15; for (const lz of [-D / 2, D / 2]) lmBox(F, sb, t, lz, 0.5, 0.35, 0.7, H + 0.45); }
    for (let k = 0; k < 15; k++) { const t = -D / 2 + 0.47 + k * (D - 0.94) / 14; for (const lx of [-W / 2, W / 2]) lmBox(F, sb, lx, t, 0.35, 0.5, 0.7, H + 0.45, false); }
    lmBox(F, sb, 0, 0, W + 0.5, D + 0.5, 0.3, H + 0.3);
    // 가운데 팔각 받침 + 검은 띠 + 황금 양파 돔 + 초승달 꼭지
    const [cx, cz] = F.L(0, 0.5), dy = H + 0.6;
    lmMesh(new T.CylinderGeometry(4.0, 4.3, 2.6, 8), new T.MeshStandardMaterial({ color: 0xe8d6ab, roughness: 0.7, emissive: 0x2a2416, emissiveIntensity: 0.6 }), cx, dy + 1.3, cz, 't7-mosque-drum');
    lmMesh(new T.CylinderGeometry(4.05, 4.05, 0.9, 32), new T.MeshStandardMaterial({ color: 0x15120e, roughness: 0.3, metalness: 0.4 }), cx, dy + 3.0, cz, 't7-mosque-band');
    const onion = new T.SplineCurve([[4.0, 0], [4.45, 0.8], [4.6, 1.8], [4.4, 2.9], [3.8, 3.9], [2.8, 4.8], [1.6, 5.6], [0.6, 6.3], [0.06, 6.9]].map(([r, y]) => new T.Vector2(r, y + 3.45))).getPoints(32);
    const goldD = new T.MeshStandardMaterial({ color: 0xe3b23c, metalness: 0.85, roughness: 0.28, emissive: 0x6a4a0c, emissiveIntensity: 0.55 });
    lmMesh(new T.LatheGeometry(onion, 40), goldD, cx, dy, cz, 't7-mosque-dome');
    lmMesh(new T.CylinderGeometry(0.06, 0.1, 1.6, 8), goldD, cx, dy + 11.1, cz, 't7-mosque-finial');
    { const cr = new T.Mesh(new T.TorusGeometry(0.42, 0.09, 8, 24, Math.PI * 1.3), goldD); cr.position.set(cx, dy + 12.2, cz); cr.rotation.set(0, F.ry, Math.PI * 0.85); cr.name = 't7-mosque-crescent'; scene.add(cr); }
    // 네 모퉁이 첨탑 (가는 팔각 탑 + 작은 황금 돔)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [x, z] = F.L(a * (W / 2 + 0.2), b * (D / 2 + 0.2)); lmMesh(new T.CylinderGeometry(0.75, 0.9, 10.5, 8), new T.MeshStandardMaterial({ color: 0xece0bf, roughness: 0.7, emissive: 0x2a2416, emissiveIntensity: 0.6 }), x, 5.25, z, 't7-mosque-minaret'); lmMesh(new T.CylinderGeometry(1.0, 1.0, 0.3, 8), lmStd(0xd8c49a), x, 8.9, z, 't7-mosque-minaret');
      lmMesh(new T.SphereGeometry(0.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), goldD, x, 10.5, z, 't7-mosque-minidome'); lmMesh(new T.ConeGeometry(0.12, 1.0, 8), goldD, x, 11.8, z, 't7-mosque-minidome'); circ(x, z, 0.95, 12); glowPts.push(x, 9.4, z); }
    // 앞 현관 (뾰족 아치 3칸 + 초록 문)
    { const fz = -D / 2 - 1.4; for (const lx of [-3.3, -1.1, 1.1, 3.3]) { lmBox(F, sb, lx, fz, 0.5, 0.5, 4.2, 0.45); const [x, z] = F.L(lx, fz); circ(x, z, 0.32, 5); } lmBox(F, sb, 0, fz + 0.6, 7.6, 2.2, 0.6, 4.65); lmBox(F, sb, 0, fz, 7.4, 0.4, 1.0, 3.6); lmBox(F, goldB, 0, fz - 0.21, 7.4, 0.02, 0.08, 4.62);
      lmBox(F, stoneB, 0, -D / 2 - 1.3, 8.6, 1.4, 0.45, 0); { const a = F.L(-4.3, -D / 2 - 0.6), b = F.L(4.3, -D / 2 - 2.0); FLOORS.push({ k: 'rect', x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]), y: 0.45 }); } // (2026-12-17 마감) 현관 기둥이 기단 밖 45cm 떠 있던 것 → 현관 기단
      const dm = lmGB(1); lmBox(F, dm, 0, -D / 2 - 0.04, 2.4, 0.08, 3.4, 0.45); lmAdd(dm, new T.MeshStandardMaterial({ color: 0x1f5a3a, roughness: 0.5, emissive: 0x0a2416, emissiveIntensity: 0.6 }), 't7-mosque-door'); }
    lmAdd(wb, sandM, 't7-mosque-win'); lmAdd(sb, mosqueWallMat(), 't7-mosque-wall');
    const up = []; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; up.push(cx + Math.cos(a) * 4.5, dy + 3.6, cz + Math.sin(a) * 4.5); } const pu = glowPoints(up, 2.2, scene, 't7-mosque-uplight'); if (pu) pu.material.color.setHex(0xffe0a0);
    { const a = F.L(-W / 2 - 0.6, -D / 2 - 0.6), b = F.L(W / 2 + 0.6, D / 2 + 0.6); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), 30); lmKeep(Math.min(a[0], b[0]) - 2, Math.max(a[0], b[0]) + 5, Math.min(a[1], b[1]) - 2, Math.max(a[1], b[1]) + 2); }
    pathSeg(-41, -52, P.x + D / 2 + 1.6, P.z, 4.0);
    { const [x, z] = F.L(-5.5, -D / 2 - 3.5); signPost(x, z, F.ry + Math.PI, 'mosque'); }
    infoBox('mosque', P.x, 6, P.z, D, 12, W);
    // 하지 레인: 좁은 골목 양쪽 2층 상가 (벽화 · 색 덧문) + 골목 위 전구 줄
    const HJ = LMK.haji, z0 = HJ.z, lane = 3.6, dep = 5.0, n = 5, uw = (HJ.x1 - HJ.x0) / n, HH = 6.2;
    const mural = (seed) => { const r = sgRng(seed); const draw = (g, w, h) => { const bg = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'][Math.floor(r() * 6)]; g.fillStyle = bg; g.fillRect(0, 0, w, h);
        for (let k = 0; k < 14; k++) { g.fillStyle = ['#ffffff', '#073b4c', '#ff9f1c', '#2ec4b6', '#e71d36', '#fdfffc', '#8338ec'][Math.floor(r() * 7)]; g.globalAlpha = 0.85; const t = r(); g.beginPath(); if (t < 0.4) g.arc(r() * w, r() * h, 10 + r() * 50, 0, 6.283); else if (t < 0.7) { g.moveTo(r() * w, r() * h); for (let q = 0; q < 4; q++) g.lineTo(r() * w, r() * h); } else { g.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 18, r() * 3, 0, 6.283); } g.fill(); }
        g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 2; k++) { const x = w * (0.2 + k * 0.45); g.fillRect(x, h * 0.62, w * 0.2, h * 0.38); g.fillStyle = 'rgba(255,214,150,.9)'; g.fillRect(x + 4, h * 0.64, w * 0.2 - 8, h * 0.18); g.fillStyle = 'rgba(0,0,0,.25)'; }
        for (let k = 0; k < 2; k++) { const x = w * (0.18 + k * 0.45); g.fillStyle = '#ffe2b0'; g.fillRect(x, h * 0.12, w * 0.24, h * 0.3); g.strokeStyle = '#3a2a1a'; g.lineWidth = 3; g.strokeRect(x, h * 0.12, w * 0.24, h * 0.3); } };
      const a = canvasTex(256, 256, draw); return new T.MeshStandardMaterial({ map: a, roughness: 0.8, emissive: 0xffffff, emissiveMap: a, emissiveIntensity: 0.32 }); };
    const hb = [];
    for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
      const x0 = HJ.x0 + k * uw, x1 = x0 + uw, zf = z0 + side * lane / 2, zbk = zf + side * dep, b = lmGB(1); hb.push([b, mural(900 + k * 7 + (side + 1) * 31)]);
      b.quad(side < 0 ? [x1, 0, zf] : [x0, 0, zf], side < 0 ? [x0, 0, zf] : [x1, 0, zf], side < 0 ? [x0, HH, zf] : [x1, HH, zf], side < 0 ? [x1, HH, zf] : [x0, HH, zf], [0, 0, -side], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      plasterB.box([x0, 0, (zf + zbk) / 2 - side * 0.05], [0, 1], dep + 0.1, 0.25, HH, 0); gableParapet(plasterB, 'x', x0, zf - side * 0.56, zf + side * dep * 0.5, zbk + side * 0.26, HH - 0.05, HH + 0.34, HH + 1.54);
      kawaraB.quad([x0 - 0.1, HH + 0.1, zf - side * 0.6], [x1 + 0.1, HH + 0.1, zf - side * 0.6], [x1 + 0.1, HH + 1.3, zf + side * dep * 0.5], [x0 - 0.1, HH + 1.3, zf + side * dep * 0.5], [0, 1, -side * 0.5]);
      kawaraB.quad([x0 - 0.1, HH + 1.3, zf + side * dep * 0.5], [x1 + 0.1, HH + 1.3, zf + side * dep * 0.5], [x1 + 0.1, HH + 0.1, zbk + side * 0.3], [x0 - 0.1, HH + 0.1, zbk + side * 0.3], [0, 1, side * 0.5]);
      for (const xE of [x0, x1]) plasterB.tri3([xE, HH, zf], [xE, HH, zbk], [xE, HH + 1.25, zf + side * dep * 0.5], [xE === x0 ? -1 : 1, 0, 0]);
    }
    for (const side of [-1, 1]) { const zf = z0 + side * lane / 2, zbk = zf + side * dep; plasterB.box([HJ.x1, 0, (zf + zbk) / 2 - side * 0.05], [0, 1], dep + 0.1, 0.25, HH, 0); gableParapet(plasterB, 'x', HJ.x1, zf - side * 0.56, zf + side * dep * 0.5, zbk + side * 0.26, HH - 0.05, HH + 0.34, HH + 1.54); plasterB.box([(HJ.x0 + HJ.x1) / 2, 0, zbk], [1, 0], HJ.x1 - HJ.x0, 0.25, HH, 0); winRow(winB, (HJ.x0 + HJ.x1) / 2, zbk + side * 0.14, 'x', side, HJ.x1 - HJ.x0 - 1.4, 3.6, n * 2, 0.8, 1.4);
      obs(HJ.x0 - 0.15, HJ.x1 + 0.15, Math.min(zf, zbk) - 0.05, Math.max(zf, zbk) + 0.05, HH + 4); }
    hb.forEach(([b, m]) => lmAdd(b, m, 't7-haji-mural'));
    granB.quad([HJ.x0, 0.03, z0 - lane / 2], [HJ.x1, 0.03, z0 - lane / 2], [HJ.x1, 0.03, z0 + lane / 2], [HJ.x0, 0.03, z0 + lane / 2], [0, 1, 0]);
    { const L = []; for (let x = HJ.x0 + 1.5; x < HJ.x1; x += 3) for (let q = 0; q <= 8; q++) { const t = q / 8; L.push(x + (t - 0.5) * 0.8, 4.9 - Math.sin(t * Math.PI) * 0.6, z0 - lane / 2 + lane * t); } const p = glowPoints(L, 0.5, scene, 't7-haji-bulbs'); if (p) p.material.color.setHex(0xfff0b0); }
    lmKeep(HJ.x0 - 1, HJ.x1 + 1, z0 - lane / 2 - dep - 1, z0 + lane / 2 + dep + 1);
    pathSeg(HJ.x1 + 0.5, z0, -45, -63, 3.6);
    signPost(HJ.x1 + 2.6, z0 + 2.6, -Math.PI / 2, 'haji');
    infoBox('haji', (HJ.x0 + HJ.x1) / 2, 4, z0, HJ.x1 - HJ.x0, 8, lane + 2 * dep);
  }

  function sgLandmarks() {
    M.roofRF = M.roofK.clone(); // 지붕 금장식(roofLux) 안 붙게 다른 이름으로
    M.soffitT = new T.MeshStandardMaterial({ color: 0x2f4a3e, roughness: 0.5, metalness: 0.3, side: T.DoubleSide, emissive: 0x14261e, emissiveIntensity: 0.6 }); // (2026-12-15) 사원 처마 끝 띠 (기와와 같은 청록)
    M.roofTP = new T.MeshStandardMaterial({ map: tileTex('#5d7a6c', '#3a5247', '#203029'), roughness: 0.4, metalness: 0.15, side: T.DoubleSide, emissive: 0x14261e, emissiveIntensity: 0.55 });
    for (const [nm, fn] of [['merlion', sgMerlion], ['jewel', sgJewel], ['sentosa', sgSentosa], ['quay', sgQuay], ['raffles', sgRaffles], ['temple', sgTemple], ['mosque', sgMosque]]) { try { fn(); } catch (e) { console.warn('[theme7] landmark ' + nm, e); } }
  }

  // ================= 마리나 베이 별빛 봉안당 (2026-12-13 태현님 요청) =================
  // 마리나 베이 세 타워 자리 → 세 타워 + 배 모양 하늘 정원(마리나 베이풍 · 상표 · 로고 · 글자 없음). 1층(포디움) = 별빛 봉안당 570칸 그대로 (자리 번호 · 결제 동일).
  // 실내: 창호지 · 다다미(일본식) → 싱가포르식(크림 대리석 + 페라나칸 타일 바닥 · 금 테 우물천장 + 별빛 천창 · 수직 정원 기둥 · 청록 옻칠 벽 · 등나무 자리)
  const mbsFacadeMat = () => {
    const r = sgRng(71), lit = []; for (let k = 0; k < 40; k++) lit.push(r());
    const draw = (emit) => (g, w, h) => {
      g.fillStyle = emit ? '#000' : '#2b3644'; g.fillRect(0, 0, w, h);
      const fh = h / 5, cw = w / 8;
      for (let f = 0; f < 5; f++) for (let c = 0; c < 8; c++) {
        const v = lit[f * 8 + c], x = c * cw + 1.5, y = f * fh + fh * 0.18;
        if (emit) g.fillStyle = v < 0.62 ? (v < 0.2 ? '#ffd9a0' : '#fff1d8') : v < 0.8 ? '#3a4656' : '#000';
        else { const gr = g.createLinearGradient(0, y, 0, y + fh * 0.74); gr.addColorStop(0, v < 0.62 ? '#efe3c8' : '#40566c'); gr.addColorStop(1, v < 0.62 ? '#cdb790' : '#26364a'); g.fillStyle = gr; }
        g.fillRect(x, y, cw - 3, fh * 0.74);
      }
      if (!emit) { g.fillStyle = '#cfd4db'; for (let f = 0; f < 5; f++) g.fillRect(0, f * fh, w, fh * 0.15); g.fillStyle = 'rgba(225,230,236,.6)'; for (let c = 0; c <= 8; c++) g.fillRect(c * cw - 1, 0, 2, h); }
    };
    const a = canvasTex(256, 256, draw(false)), e = canvasTex(256, 256, draw(true));
    return new T.MeshStandardMaterial({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.22, metalness: 0.5 });
  };
  // 세 타워(앞다리가 아래로 휘어 벌어지는 모양) + 하늘 정원 · FG(봉안당) 지역 좌표, 포디움 지붕(h1) 위에 섬
  function sgMBS(F, Y) {
    const h1 = F.h1, W = 6.2, H = 34, xs = [-10, 0, 10], zB = -9.6, tB = 3.0, tF = 3.0, N = 15, NJ = 9, tj = NJ / N;
    const zFo = (t) => -2.2 + 6.4 * Math.pow(1 - t, 1.7), zFi = (t) => zFo(t) - tF, yy = (t) => h1 + t * H;
    const fac = lmGB(6), cap = lmGB(2), trim = lmGB(1);
    for (const cx of xs) {
      const x0 = cx - W / 2, x1 = cx + W / 2;
      fac.quad([x0, h1, zB], [x1, h1, zB], [x1, yy(1), zB], [x0, yy(1), zB], [0, 0, -1]);
      fac.quad([x0, h1, zB + tB], [x1, h1, zB + tB], [x1, yy(tj), zB + tB], [x0, yy(tj), zB + tB], [0, 0, 1]);
      for (const [sx, sn] of [[x0, -1], [x1, 1]]) fac.quad([sx, h1, zB], [sx, h1, zB + tB], [sx, yy(tj), zB + tB], [sx, yy(tj), zB], [sn, 0, 0]);
      fac.quad([x0, yy(tj), zB + tB], [x1, yy(tj), zB + tB], [x1, yy(tj), zFi(tj)], [x0, yy(tj), zFi(tj)], [0, -1, 0]);
      for (let k = 0; k < N; k++) {
        const ta = k / N, tb = (k + 1) / N, za = zFo(ta), zb = zFo(tb), ya = yy(ta), yb = yy(tb);
        fac.quad([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], [0, za - zb, yb - ya]);
        if (k < NJ) {
          const ia = zFi(ta), ib = zFi(tb);
          fac.quad([x0, ya, ia], [x1, ya, ia], [x1, yb, ib], [x0, yb, ib], [0, ib - ia, ya - yb]);
          for (const [sx, sn] of [[x0, -1], [x1, 1]]) fac.quad([sx, ya, ia], [sx, ya, za], [sx, yb, zb], [sx, yb, ib], [sn, 0, 0]);
        } else for (const [sx, sn] of [[x0, -1], [x1, 1]]) fac.quad([sx, ya, zB], [sx, ya, za], [sx, yb, zb], [sx, yb, zB], [sn, 0, 0]);
        if (k % 2 === 0) for (const sx of [x0, x1]) fGlow.push(sx, ya + 0.5, za + 0.08);
      }
      cap.quad([x0, yy(1), zB], [x1, yy(1), zB], [x1, yy(1), zFo(1)], [x0, yy(1), zFo(1)], [0, 1, 0]);
      trim.box([cx, 0, zB + tB / 2], [1, 0], W + 0.4, tB + 0.4, 0.4, h1);
      trim.box([cx, 0, zFi(0) + tF / 2], [1, 0], W + 0.4, tF + 0.6, 0.4, h1);
      for (const sx of [x0, x1]) trim.box([sx, 0, zB - 0.02], [1, 0], 0.22, 0.22, H, h1);
    }
    lmAdd(fac, mbsFacadeMat(), 't7-mbs-tower', FG);
    lmAdd(cap, lmStd(0xd9dde2, { roughness: 0.5 }), 't7-mbs-cap', FG);
    lmAdd(trim, lmStd(0xe9ecef, { roughness: 0.4, metalness: 0.3 }), 't7-mbs-trim', FG);
    // 하늘 정원 (배 모양 · 동쪽 끝은 타워 밖으로 길게 뻗은 전망대)
    const top = yy(1) + 1.6, SP = [[-15.8, -10.9], [15.5, -10.9], [25.8, -6.7], [25.8, -4.5], [15.5, -0.4], [-15.8, -0.4], [-17.4, -2.8], [-17.4, -8.5]];
    const sh = new T.Shape(); SP.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z))); sh.closePath();
    const dg = new T.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); dg.rotateX(Math.PI / 2); dg.translate(0, top, 0);
    lmMesh(dg, lmStd(0xe8ecf0, { roughness: 0.35, metalness: 0.35, emissive: 0x31404e, emissiveIntensity: 0.55 }), 0, 0, 0, 't7-mbs-skypark', FG);
    const deckT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#9c7a52'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 1; for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let k = 0; k < 24; k++) { const y = Math.floor(k / 3) * 8, x = ((k * 97) % w); g.fillRect(x, y, 1, 8); } }, 8, 2);
    lmMesh(new T.BoxGeometry(31, 0.05, 9.9), new T.MeshStandardMaterial({ map: deckT, roughness: 0.7 }), -0.2, top + 0.025, -5.65, 't7-mbs-deck', FG, false);
    lmMesh(new T.BoxGeometry(28, 0.1, 1.9), new T.MeshStandardMaterial({ color: 0x46d6ff, roughness: 0.05, metalness: 0.2, emissive: 0x1aa8e8, emissiveIntensity: 1.1 }), 0.5, top + 0.1, -1.6, 't7-mbs-pool', FG, false);
    const glassM = new T.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.3, depthWrite: false });
    const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), m = lmMesh(new T.BoxGeometry(L, 0.7, 0.05), glassM, (ax + bx) / 2, top + 0.35, (az + bz) / 2, 't7-mbs-rail', FG, false); m.rotation.y = -Math.atan2(bz - az, bx - ax); };
    for (let i = 0; i < SP.length; i++) { const a = SP[i], b = SP[(i + 1) % SP.length]; rail(a[0], a[1], b[0], b[1]); }
    // 하늘 정원 나무 · 카바나
    { const tr = sgRng(83), list = []; for (let x = -14; x <= 14; x += 2.2) for (const z of [-7.4, -4.6]) { if (tr() < 0.25) continue; list.push([x + (tr() - 0.5) * 0.8, z + (tr() - 0.5) * 0.6, 0.7 + tr() * 0.4]); }
      const tg = new T.CylinderGeometry(0.07, 0.11, 1.6, 6); tg.translate(0, 0.8, 0); const cg = new T.IcosahedronGeometry(0.72, 1);
      const tm = new T.InstancedMesh(tg, lmStd(0x5a4636, { roughness: 0.9 }), list.length), cm = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ color: 0x3f8a4c, roughness: 0.8, emissive: 0x12301a, emissiveIntensity: 0.6 }), list.length);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
      list.forEach(([x, z, k], i) => { v.set(x, top, z); s.set(k, k, k); m4.compose(v, q, s); tm.setMatrixAt(i, m4); v.set(x, top + 1.75 * k, z); s.set(k, k * 0.8, k); m4.compose(v, q, s); cm.setMatrixAt(i, m4); });
      for (const m of [tm, cm]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.name = 't7-mbs-trees'; FG.add(m); } }
    for (const [px, pw] of [[-11.5, 4.2], [8.5, 5.2]]) { lmMesh(new T.BoxGeometry(pw, 1.3, 2.4), new T.MeshStandardMaterial({ color: 0xf4f1ea, emissive: 0xffd39a, emissiveIntensity: 0.4, roughness: 0.4 }), px, top + 0.65, -9.1, 't7-mbs-cabana', FG); lmMesh(new T.BoxGeometry(pw + 0.6, 0.12, 2.9), lmStd(0xdfe3e8), px, top + 1.36, -9.1, 't7-mbs-cabana', FG); }
    // 하늘 정원 아래 · 가장자리 불빛 + 꼭대기 붉은 항공등
    for (let x = -15.4; x <= 25.4; x += 1.6) { const zt = x > 15.5 ? -0.4 - (x - 15.5) * (4.1 / 10.3) : -0.4, zb = x > 15.5 ? -10.9 + (x - 15.5) * (4.2 / 10.3) : -10.9; fGlow.push(x, top - 1.68, zt - 0.1, x, top - 1.68, zb + 0.1); }
    { const rp = glowPoints([25.6, top + 0.9, -5.6, -17.2, top + 0.9, -5.6, -10, top + 2.2, -9.1, 8.5, top + 2.2, -9.1], 1.6, FG, 't7-mbs-red'); if (rp) rp.material.color.setHex(0xff4a3a); }
    { const pp = glowPoints((() => { const a = []; for (let x = -13; x <= 14; x += 1.5) a.push(x, top + 0.25, -0.7); return a; })(), 0.5, FG, 't7-mbs-poolglow'); if (pp) pp.material.color.setHex(0x9fe8ff); }
    infoBox('hall', LAY.FX, Y + h1 + 22, LAY.FZ - 3, 30, 44, 14);
    return top;
  }
  // ---- 실내 무늬 (싱가포르식) ----
  // 2026-12-14 연꽃 만다라 바닥 (홀 전체 한 장): 크림 대리석 · 연못 둘레 청록 띠 · 꽃잎 끝 황동 원 · 정원 축마다 페라나칸 타일 길
  const sgMandalaFloorTex = (I) => canvasTex(2048, 2048, (g, w, h) => {
    const r = sgRng(97), S = w / (2 * I), X = (x) => w / 2 + x * S;
    g.fillStyle = '#efe6d7'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 160; k++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(150,132,110,' + (0.07 + r() * 0.12) + ')'; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 110; y += (r() - 0.3) * 80; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(110,96,80,.28)'; g.lineWidth = 2; for (let p = 0; p <= w; p += S * 1.15) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    const PAL = [['#2f8f8a', '#f2b8c6', '#f4dc8a', '#1d4f6e'], ['#d8668a', '#a9dccb', '#f4dc8a', '#1d4f6e']];
    const tile = (x, y, s, k) => { const P = PAL[k]; g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.fillStyle = '#fbf6ea'; g.fillRect(x, y, s, s);
      g.fillStyle = P[0]; for (const [a, b] of [[0, 0], [s, 0], [0, s], [s, s]]) { g.beginPath(); g.arc(x + a, y + b, s * 0.34, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P[1]; for (let i = 0; i < 4; i++) { const an = (i * Math.PI) / 2 + Math.PI / 4; g.beginPath(); g.ellipse(x + s / 2 + Math.cos(an) * s * 0.2, y + s / 2 + Math.sin(an) * s * 0.2, s * 0.18, s * 0.08, an, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P[2]; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.1, 0, Math.PI * 2); g.fill(); g.strokeStyle = P[3]; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1); g.restore(); };
    // 정원 축 타일 길 (남쪽 = 나무 마루 길이라 빼고)
    for (let k = 0; k < 8; k++) { if (k === 2) continue; const a = (k * Math.PI) / 4; g.save(); g.translate(X(0), X(0)); g.rotate(a); const tw = 1.0 * S, ts = tw / 3, r0 = 5.0 * S, r1 = (k % 2 ? 14.2 : 12.4) * S;
      g.fillStyle = '#1d4f6e'; g.fillRect(r0 - 6, -tw / 2 - 6, r1 - r0 + 12, tw + 12); g.fillStyle = '#c9a24a'; g.fillRect(r0 - 3, -tw / 2 - 3, r1 - r0 + 6, tw + 6);
      for (let i = 0; r0 + i * ts < r1 - 1; i++) for (let j = 0; j < 3; j++) tile(r0 + i * ts, -tw / 2 + j * ts, ts, (i + j) % 2);
      g.restore(); }
    // 연못 둘레 청록 띠 + 꽃잎 끝 황동 원 + 바깥 원
    const ring = (rr, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(X(0), X(0), rr * S, 0, Math.PI * 2); g.stroke(); };
    ring(3.25, 0.32 * S, '#1d4f6e'); ring(3.25, 0.2 * S, '#2f8f8a'); ring(3.48, 4, '#c9a24a'); ring(3.02, 4, '#c9a24a'); ring(4.45, 5, '#c9a24a'); ring(4.6, 2, 'rgba(201,162,74,.6)'); ring(13.2, 4, 'rgba(201,162,74,.7)');
    // 연못 둘레 작은 연꽃 무늬 16개
    for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8 + Math.PI / 16, cx = X(Math.cos(a) * 3.95), cy = X(Math.sin(a) * 3.95); g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 2); g.fillStyle = 'rgba(216,102,138,.55)'; for (let p = -2; p <= 2; p++) { g.save(); g.rotate(p * 0.42); g.beginPath(); g.ellipse(0, -10, 5, 12, 0, 0, Math.PI * 2); g.fill(); g.restore(); } g.restore(); }
  });
  const sgInFloorTex = () => canvasTex(1024, 1024, (g, w, h) => {
    const r = sgRng(91);
    g.fillStyle = '#eee5d6'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 70; k++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(150,132,110,' + (0.08 + r() * 0.12) + ')'; g.lineWidth = 0.8 + r() * 1.4; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 70; y += (r() - 0.3) * 50; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(110,96,80,.38)'; g.lineWidth = 2; for (let p = 0; p <= w; p += 128) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    const PAL = [['#2f8f8a', '#f2b8c6', '#f4dc8a', '#1d4f6e'], ['#d8668a', '#a9dccb', '#f4dc8a', '#1d4f6e']];
    const tile = (x, y, s, k) => {
      const P = PAL[k]; g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
      g.fillStyle = '#fbf6ea'; g.fillRect(x, y, s, s);
      g.fillStyle = P[0]; for (const [a, b] of [[0, 0], [s, 0], [0, s], [s, s]]) { g.beginPath(); g.moveTo(x + a, y + b); g.arc(x + a, y + b, s * 0.34, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P[1]; for (let i = 0; i < 4; i++) { const an = (i * Math.PI) / 2 + Math.PI / 4; g.beginPath(); g.ellipse(x + s / 2 + Math.cos(an) * s * 0.2, y + s / 2 + Math.sin(an) * s * 0.2, s * 0.18, s * 0.08, an, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P[2]; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.1, 0, Math.PI * 2); g.fill();
      g.strokeStyle = P[3]; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1); g.restore();
    };
    const s = 32, n = 8, x0 = 512 - 128, y0 = 512 - 128;
    g.fillStyle = '#1d4f6e'; g.fillRect(x0 - 10, y0 - 10, 276, 276); g.fillStyle = '#c9a24a'; g.fillRect(x0 - 5, y0 - 5, 266, 266);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) tile(x0 + i * s, y0 + j * s, s, i === 0 || j === 0 || i === n - 1 || j === n - 1 ? 1 : 0);
  });
  const sgInCeilTex = () => canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h);
    const n = 12, c = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * c, y = j * c, gr = g.createRadialGradient(x + c / 2, y + c / 2, 2, x + c / 2, y + c / 2, c * 0.6); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#e6dccb'); g.fillStyle = gr; g.fillRect(x + 6, y + 6, c - 12, c - 12); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(x + 10, y + 10, c - 20, c - 20); }
    g.fillStyle = '#d6ccb9'; for (let i = 0; i <= n; i++) { g.fillRect(i * c - 5, 0, 10, h); g.fillRect(0, i * c - 5, w, 10); }
    const R = c * 2.3, cx = w / 2, cy = h / 2;
    g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(cx, cy, R + 14, 0, Math.PI * 2); g.fill();
    const sky = g.createRadialGradient(cx, cy, 10, cx, cy, R); sky.addColorStop(0, '#34508c'); sky.addColorStop(1, '#101833'); g.fillStyle = sky; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    const r = sgRng(55); g.fillStyle = '#fff6dc'; for (let k = 0; k < 170; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * R * 0.97; g.globalAlpha = 0.4 + r() * 0.6; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.8 + r() * 1.8, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(232,204,128,.85)'; g.lineWidth = 4;
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a + 0.35) * R * 0.6, cy + Math.sin(a + 0.35) * R * 0.6, cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
    g.fillStyle = '#e8c870'; g.beginPath(); g.arc(cx, cy, R * 0.16, 0, Math.PI * 2); g.fill();
  });
  // 벽 (가로 2.2 m × 높이 7.9 m): 아래 = 청록 옻칠(칸 뒤), 가운데 = 페라나칸 타일 띠, 위 = 크림 회벽 + 금 난초 무늬
  const sgInWallTex = () => canvasTex(256, 920, (g, w, h) => {
    const m = h / 7.9, Y = (y) => h - y * m;
    g.fillStyle = '#f2ebdf'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1e3b3a'; g.fillRect(0, Y(4.35), w, h - Y(4.35));
    g.fillStyle = 'rgba(201,162,74,.5)'; for (let x = 0; x < w; x += 64) g.fillRect(x, Y(4.35), 2, h);
    g.fillStyle = '#4a3222'; g.fillRect(0, Y(0.14), w, h);
    const tn = 11, ts = w / tn, ty = Y(4.85);
    for (let row = 0; row < 2; row++) for (let i = 0; i < tn; i++) {
      const x = i * ts, y = ty + row * ts; g.fillStyle = '#fbf6ea'; g.fillRect(x, y, ts, ts);
      g.fillStyle = (i + row) % 2 ? '#2f8f8a' : '#d8668a'; g.beginPath(); g.arc(x + ts / 2, y + ts / 2, ts * 0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f4dc8a'; g.beginPath(); g.arc(x + ts / 2, y + ts / 2, ts * 0.11, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1d4f6e'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, ts - 1, ts - 1);
    }
    g.fillStyle = '#c9a24a'; g.fillRect(0, ty - 4, w, 3); g.fillRect(0, ty + ts * 2 + 1, w, 3);
    g.fillStyle = '#1f5f5c'; g.fillRect(0, 0, w, Y(7.62)); g.fillStyle = '#c9a24a'; g.fillRect(0, Y(7.62), w, 3);
    // 금 난초 가지 (가운데)
    const cx = w / 2, y0 = Y(5.25), y1 = Y(7.2);
    g.strokeStyle = 'rgba(190,150,70,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 30, y0); g.bezierCurveTo(cx - 10, (y0 + y1) / 2, cx + 30, (y0 + y1) / 2, cx + 18, y1 + 10); g.stroke();
    for (let k = 0; k < 5; k++) { const t = 0.2 + k * 0.17, fx = cx - 30 + t * 50 + Math.sin(k * 2.1) * 14, fy = y0 + (y1 - y0) * t; g.fillStyle = 'rgba(201,162,74,.78)'; for (let p = 0; p < 5; p++) { const a = (p * 2 * Math.PI) / 5 - Math.PI / 2; g.beginPath(); g.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 6, 3, a, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#b5486e'; g.beginPath(); g.arc(fx, fy, 2.4, 0, Math.PI * 2); g.fill(); }
    for (const x of [3, w - 5]) { g.fillStyle = 'rgba(201,162,74,.55)'; g.fillRect(x, Y(7.55), 2, Y(4.95) - Y(7.55)); }
  });
  // 기둥 = 수직 정원 (잎 · 보라 난초 · 금 테)
  const sgInColTex = () => canvasTex(64, 1024, (g, w, h) => {
    const r = sgRng(64);
    g.fillStyle = '#18321f'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 420; k++) { const x = r() * w, y = r() * h, s = 3 + r() * 7; g.fillStyle = ['#2f6b38', '#3f8a46', '#5aa857', '#24502b', '#78b86a'][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(x, y, s, s * 0.45, r() * 3.14, 0, Math.PI * 2); g.fill(); }
    for (let k = 0; k < 46; k++) { const x = 6 + r() * (w - 12), y = r() * h; g.fillStyle = r() < 0.6 ? '#c77ad6' : '#f3c1e0'; for (let p = 0; p < 5; p++) { const a = p * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.2, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(x, y, 1.3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); g.fillRect(0, 0, w, 14); g.fillRect(0, h - 22, w, 22);
  });
  // 참배 자리 = 등나무 엮음 + 청록 테
  const sgInMatTex = () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9a56a'; g.fillRect(0, 0, w, h);
    const s = 16;
    for (let i = 0; i < w / s; i++) for (let j = 0; j < h / s; j++) { const hz = (i + j) % 2, gr = hz ? g.createLinearGradient(i * s, 0, i * s + s, 0) : g.createLinearGradient(0, j * s, 0, j * s + s); gr.addColorStop(0, '#a9803f'); gr.addColorStop(0.5, '#e2c48a'); gr.addColorStop(1, '#a9803f'); g.fillStyle = gr; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); }
    g.strokeStyle = '#1f6f6a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.strokeRect(12, 12, w - 24, h - 24);
  });
  // ================= 별빛 유산 박물관 (2026-12-13 태현님 요청) =================
  // 흰 신고전 양식(기둥 현관 · 박공) + 가운데 원형 돔(안쪽 스테인드글라스). 실내: 그림 9점(퍼블릭 도메인 원작) · 유물 재현품 9점 · 가운데 범선 모형.
  // 그림 파일은 가까이 왔을 때만 불러옴 (폰 메모리 · 첫 로딩 부담 줄이기)
  const MUSL = { x: 64, z: -66, ry: Math.PI / 2, W: 26, D: 18, H: 6.4, y0: 0.5, door: 3.2, doorH: 3.9 };
  const MUS_ART = [['roadstead', 'B', 0, 3.6], ['telokayer', 'B', -8.2, 2.8], ['lighthouse', 'B', 8.2, 2.8], ['cairnhill', 'L', -5.2, 2.6], ['merapi', 'L', 5.2, 2.6], ['tapir', 'R', -5.2, 2.6], ['kingfisher', 'R', 0, 1.15], ['durian', 'R', 5.2, 1.5], ['mangosteen', 'F', -8, 1.45]];
  const MUS_AR = {"tapir":1.48,"durian":0.638,"telokayer":1.333,"roadstead":1.455,"cairnhill":1.403,"lighthouse":1.531,"merapi":1.559,"mangosteen":0.64,"kingfisher":0.648};
  let musLoadFn = null;
  const musLang = () => langIdx();
  const musPlaqueTex = (title, sub) => {
    const t = canvasTex(512, 184, (g, w, h) => {
      const li = musLang(), tt = title[li] || title[0], ss = typeof sub === 'string' ? sub : sub[li] || sub[0];
      g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8954e'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      const fam = '"Noto Sans KR", "Noto Sans JP", "Noto Sans SC", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      let fs = 50; g.font = '700 ' + fs + 'px ' + fam; while (g.measureText(tt).width > w * 0.9 && fs > 18) { fs -= 2; g.font = '700 ' + fs + 'px ' + fam; }
      g.fillStyle = '#2a2420'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tt, w / 2, h * 0.38);
      let f2 = 30; g.font = '500 ' + f2 + 'px ' + fam; while (g.measureText(ss).width > w * 0.9 && f2 > 14) { f2 -= 2; g.font = '500 ' + f2 + 'px ' + fam; }
      g.fillStyle = '#6a5a48'; g.fillText(ss, w / 2, h * 0.74);
    });
    LANG_REDRAW.push(t.userData.redraw); return t;
  };
  const musPlaque = (parent, title, sub, x, y, z, ry, w = 0.62) => { const m = new T.Mesh(new T.PlaneGeometry(w, w * 184 / 512), new T.MeshBasicMaterial({ map: musPlaqueTex(title, sub), toneMapped: false, color: 0xe8e2d6 })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; };
  // ---- 무늬 ----
  const musFloorTex = () => canvasTex(512, 512, (g, w, h) => {
    const r = sgRng(303), s = w / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#2e2c2f' : '#ece5d6'; g.fillRect(i * s, j * s, s, s); }
    for (let k = 0; k < 40; k++) { let x = r() * w, y = r() * h; g.strokeStyle = 'rgba(150,140,130,' + (0.08 + r() * 0.14) + ')'; g.lineWidth = 0.7 + r(); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 50; y += (r() - 0.4) * 40; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(120,100,70,.5)'; g.lineWidth = 2; for (let p = 0; p <= w; p += s) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  });
  const musWallTex = () => canvasTex(256, 548, (g, w, h) => {
    const m = h / MUSL.H, Y = (y) => h - y * m;
    g.fillStyle = '#264a4a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210,190,140,.12)'; g.lineWidth = 2; for (let x = 32; x < w; x += 64) for (let y = Y(5.6); y < Y(1.2); y += 64) { g.beginPath(); g.ellipse(x, y, 14, 22, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.stroke(); }
    g.fillStyle = '#4a3222'; g.fillRect(0, Y(1.0), w, h - Y(1.0)); g.strokeStyle = 'rgba(20,12,6,.6)'; g.lineWidth = 2; for (let x = 8; x < w; x += 64) g.strokeRect(x, Y(0.86), 48, Y(0.16) - Y(0.86));
    g.fillStyle = '#c9a24a'; g.fillRect(0, Y(1.06), w, 4); g.fillRect(0, Y(5.9), w, 3);
    g.fillStyle = '#efe7d8'; g.fillRect(0, 0, w, Y(5.95)); g.fillStyle = 'rgba(150,130,100,.5)'; g.fillRect(0, Y(6.15), w, 2);
  });
  const musCeilTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe8db'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.55); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#e2d8c6'); g.fillStyle = gr; g.fillRect(14, 14, w - 28, h - 28); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(22, 22, w - 44, h - 44); });
  const musStainTex = () => canvasTex(1024, 512, (g, w, h) => {
    const COL = ['#1f4fa8', '#e0a52c', '#2f8f5a', '#b8332e', '#6a3fa0', '#2a8fb8'], r = sgRng(808);
    g.fillStyle = '#10151f'; g.fillRect(0, 0, w, h);
    const rings = [0, 0.18, 0.4, 0.66, 0.86, 1], seg = 16;
    for (let ri = 0; ri < rings.length - 1; ri++) for (let s = 0; s < seg * (ri ? 2 : 1); s++) { const n = seg * (ri ? 2 : 1), x0 = (s / n) * w, x1 = ((s + 1) / n) * w, y0 = rings[ri] * h, y1 = rings[ri + 1] * h; g.fillStyle = ri === 0 ? '#ffd77a' : COL[Math.floor(r() * COL.length)]; g.globalAlpha = 0.75 + r() * 0.25; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.globalAlpha = 1; if (ri > 0 && ri < 4) { g.fillStyle = 'rgba(255,245,220,.5)'; g.beginPath(); g.arc((x0 + x1) / 2, (y0 + y1) / 2, Math.min(x1 - x0, y1 - y0) * 0.22, 0, Math.PI * 2); g.fill(); } }
    g.strokeStyle = '#0b0b0d'; g.lineWidth = 5; for (const y of rings) { g.beginPath(); g.moveTo(0, y * h); g.lineTo(w, y * h); g.stroke(); }
    for (let s = 0; s <= 32; s++) { const x = (s / 32) * w; g.beginPath(); g.moveTo(x, s % 2 ? rings[1] * h : 0); g.lineTo(x, h); g.stroke(); }
  });
  const musArchTex = (bg, glass, lit) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = glass; g.beginPath(); g.moveTo(w * 0.3, h * 0.88); g.lineTo(w * 0.3, h * 0.4); g.arc(w / 2, h * 0.4, w * 0.2, Math.PI, 0); g.lineTo(w * 0.7, h * 0.88); g.closePath(); g.fill(); if (lit) { g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h * 0.88); g.lineTo(w / 2, h * 0.22); g.moveTo(w * 0.3, h * 0.55); g.lineTo(w * 0.7, h * 0.55); g.stroke(); } }, 16, 1);
  // ---- 유물 무늬 ----
  const musBlueWhite = () => canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f3f5f7'; g.fillRect(0, 0, w, h); const B = '#1d3f8e';
    g.fillStyle = B; g.fillRect(0, 26, w, 5); g.fillRect(0, 214, w, 5);
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 31); g.lineTo(x + 16, 52); g.lineTo(x + 32, 31); g.fill(); }
    g.strokeStyle = B; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = 128 + Math.sin(x / w * Math.PI * 6) * 34; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    for (let k = 0; k < 6; k++) { const cx = (k + 0.5) * w / 6, cy = 128 + Math.sin((k + 0.5) / 6 * Math.PI * 6) * 34 + (k % 2 ? 30 : -30); g.fillStyle = B; for (let p = 0; p < 6; p++) { const a = p * Math.PI / 3; g.beginPath(); g.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 11, 6, a, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f3f5f7'; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5a7cc4'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 26, cy + 8, 10, 4, s * 0.6, 0, Math.PI * 2); g.fill(); } }
    for (let x = 0; x < w; x += 42) { g.strokeStyle = B; g.lineWidth = 2; g.strokeRect(x + 4, 224, 34, 28); g.beginPath(); g.moveTo(x + 21, 228); g.lineTo(x + 21, 250); g.stroke(); }
  });
  const musFamille = () => canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f3a8bf'; g.fillRect(0, 0, w, h); g.fillStyle = '#4fae96'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 40, w, 40);
    g.fillStyle = '#f7e08a'; g.fillRect(0, 34, w, 4); g.fillRect(0, h - 44, w, 4);
    for (let k = 0; k < 4; k++) { const cx = (k + 0.5) * w / 4, cy = 132; g.strokeStyle = '#3c2a6e'; g.lineWidth = 3; g.fillStyle = '#fff6e0'; g.beginPath(); g.ellipse(cx - 10, cy, 30, 14, -0.3, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = '#e95d5d'; g.beginPath(); for (let p = 0; p < 5; p++) g.lineTo(cx + 30 + Math.cos(p * 1.6) * 26, cy - 10 + Math.sin(p * 1.6) * 12); g.fill(); g.fillStyle = '#4fae96'; g.beginPath(); g.moveTo(cx - 40, cy); g.quadraticCurveTo(cx - 70, cy - 40, cx - 52, cy - 64); g.lineTo(cx - 40, cy - 6); g.fill(); }
    for (let k = 0; k < 8; k++) { const cx = (k + 0.25) * w / 8, cy = k % 2 ? 70 : 190; g.fillStyle = '#ffffff'; for (let p = 0; p < 5; p++) { const a = p * 1.2566; g.beginPath(); g.arc(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 7, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(cx, cy, 5, 0, Math.PI * 2); g.fill(); }
  });
  const musBronzeSide = () => canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#56664a'; g.fillRect(0, 0, w, h); const r = sgRng(4); for (let k = 0; k < 500; k++) { g.fillStyle = r() < 0.5 ? 'rgba(120,170,140,.25)' : 'rgba(60,50,30,.25)'; g.fillRect(r() * w, r() * h, 3, 3); } g.strokeStyle = 'rgba(200,170,100,.6)'; g.lineWidth = 2; for (const y of [18, 40, 88, 110]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x + 8, 60); g.lineTo(x + 16, 44); g.stroke(); g.beginPath(); g.arc(x + 8, 74, 5, 0, Math.PI * 2); g.stroke(); } });
  const musBronzeTop = () => canvasTex(256, 256, (g, w, h) => { const c = w / 2; g.fillStyle = '#5d6c4e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(210,180,110,.7)'; g.lineWidth = 2; for (let r = 30; r < 128; r += 14) { g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); } g.fillStyle = 'rgba(225,195,120,.85)'; g.beginPath(); for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, rr = k % 2 ? 10 : 30; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill(); for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; g.beginPath(); g.moveTo(c + Math.cos(a) * 72, c + Math.sin(a) * 72); g.lineTo(c + Math.cos(a + 0.12) * 84, c + Math.sin(a + 0.12) * 84); g.stroke(); } });
  const musBatikTex = () => canvasTex(256, 352, (g, w, h) => {
    g.fillStyle = '#efe3c8'; g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 0, w, h * 0.55); g.clip(); for (let k = -10; k < 20; k++) { const x = k * 28; g.fillStyle = k % 2 ? '#2b3a67' : '#7a4a2a'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 18 + h, h); g.lineTo(x + h, h); g.fill(); g.strokeStyle = '#efe3c8'; g.lineWidth = 2; for (let t = 10; t < h * 0.55; t += 16) { g.beginPath(); g.arc(x + 9 + t, t, 4, 0, Math.PI * 2); g.stroke(); } } g.restore();
    g.fillStyle = '#5a3a22'; g.fillRect(0, h * 0.55, w, 6);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const cx = 21 + i * 43, cy = h * 0.55 + 26 + j * 40; g.fillStyle = '#2b3a67'; g.fillRect(cx - 20, cy - 20, 40, 40); g.fillStyle = '#efe3c8'; for (let p = 0; p < 4; p++) { const a = p * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 10, 5, a, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#7a4a2a'; g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
  });
  const musPuppetTex = () => canvasTex(256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); const gold = '#d9a640', red = '#a8322a', blk = '#1d1410';
    g.fillStyle = blk; g.beginPath(); g.moveTo(128, 40); g.quadraticCurveTo(170, 50, 176, 92); g.lineTo(196, 104); g.lineTo(170, 112); g.quadraticCurveTo(150, 140, 128, 128); g.quadraticCurveTo(108, 110, 112, 70); g.closePath(); g.fill();
    g.fillStyle = gold; g.beginPath(); g.moveTo(104, 74); g.lineTo(118, 18); g.lineTo(132, 40); g.lineTo(146, 14); g.lineTo(150, 46); g.quadraticCurveTo(130, 60, 104, 74); g.fill();
    g.fillStyle = red; g.beginPath(); g.moveTo(112, 130); g.quadraticCurveTo(160, 140, 164, 230); g.lineTo(150, 330); g.lineTo(100, 330); g.lineTo(92, 230); g.quadraticCurveTo(96, 150, 112, 130); g.fill();
    g.fillStyle = gold; g.beginPath(); g.moveTo(88, 320); g.lineTo(170, 320); g.lineTo(186, 440); g.lineTo(150, 470); g.lineTo(110, 470); g.lineTo(72, 440); g.closePath(); g.fill();
    g.strokeStyle = blk; g.lineWidth = 3; for (let y = 340; y < 460; y += 16) { g.beginPath(); g.moveTo(84, y); g.lineTo(176, y); g.stroke(); }
    g.lineWidth = 7; g.strokeStyle = gold; g.beginPath(); g.moveTo(150, 150); g.quadraticCurveTo(210, 210, 224, 300); g.stroke(); g.beginPath(); g.moveTo(108, 150); g.quadraticCurveTo(60, 220, 40, 300); g.stroke();
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 60; k++) { const x = 100 + (k * 37) % 60, y = 150 + ((k * 53) % 170); g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#f5e6c0'; g.beginPath(); g.arc(150, 80, 4, 0, Math.PI * 2); g.fill();
  });
  const musHullTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a2e1c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(20,10,4,.6)'; g.lineWidth = 1.5; for (let y = 0; y < h; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } const Y = (v) => h - v * h; g.fillStyle = '#b8332e'; g.fillRect(0, Y(0.27), w, Y(0.2) - Y(0.27)); g.fillStyle = '#e8c45a'; g.fillRect(0, Y(0.28), w, 3); g.fillRect(0, Y(0.195), w, 3); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(166, Y(0.235), 7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(168, Y(0.235), 3.5, 0, Math.PI * 2); g.fill(); });
  const musSailTex = () => canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#b4472f'; g.fillRect(0, 0, w, h); const r = sgRng(12); for (let k = 0; k < 200; k++) { g.fillStyle = r() < 0.5 ? 'rgba(90,30,20,.2)' : 'rgba(230,140,100,.15)'; g.fillRect(r() * w, r() * h, 4, 2); } g.fillStyle = '#3a2416'; for (let y = 18; y < h; y += 26) g.fillRect(0, y, w, 4); });
  // ---- 진열장 하나 (받침 + 유리 + 황동 테 + 이름표) ----
  function musCase(MG, F, lx, lz, w, d, gh, key, build, faceRy = 0) {
    const { y0 } = MUSL, ph = 0.95;
    lmMesh(new T.BoxGeometry(w, ph, d), musMat.plinth, lx, y0 + ph / 2, lz, 't7-mus-plinth', MG);
    lmMesh(new T.BoxGeometry(w + 0.04, 0.12, d + 0.04), musMat.teak, lx, y0 + 0.06, lz, 't7-mus-plinth', MG);
    const it = new T.Group(); it.position.set(lx, y0 + ph, lz); it.name = 't7-mus-' + key; MG.add(it); build(it);
    const gl = lmMesh(new T.BoxGeometry(w - 0.04, gh, d - 0.04), musMat.glass, lx, y0 + ph + gh / 2, lz, 't7-mus-glass', MG, false); gl.renderOrder = 3;
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lmMesh(new T.BoxGeometry(0.03, gh, 0.03), musMat.brass, lx + ax * (w / 2 - 0.03), y0 + ph + gh / 2, lz + az * (d / 2 - 0.03), 't7-mus-frame', MG, false);
    lmMesh(new T.BoxGeometry(w, 0.05, d), musMat.brass, lx, y0 + ph + gh + 0.025, lz, 't7-mus-frame', MG, false);
    pickables.push({ mesh: gl, kind: 'info', key: 'mu_' + key });
    { const fz = Math.cos(faceRy), fx = Math.sin(faceRy); musPlaque(MG, MUS_NAMES[key], MUS_REPLICA, lx + fx * (Math.abs(fx) > 0.5 ? w / 2 + 0.006 : 0), y0 + ph - 0.2, lz + fz * (Math.abs(fz) > 0.5 ? d / 2 + 0.006 : 0), faceRy, 0.56); }
    const a = F.L(lx - w / 2 - 0.08, lz - d / 2 - 0.08), b = F.L(lx + w / 2 + 0.08, lz + d / 2 + 0.08); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y0 + ph + gh + 0.1);
    { const [x, z] = F.L(lx, lz); glowPts.push(x, y0 + ph + gh - 0.08, z); }
  }
  const musMat = {};
  function sgMuseum() {
    const { x: PX, z: PZ, ry, W, D, H, y0, door, doorH } = MUSL, F = lmFrame(PX, PZ, ry);
    const MG = new T.Group(); MG.position.set(PX, 0, PZ); MG.rotation.y = ry; MG.name = 't7-museum'; scene.add(MG);
    Object.assign(musMat, {
      plinth: lmStd(0xf2ece2, { roughness: 0.5, emissive: 0x2a261e, emissiveIntensity: 0.35 }), teak: lmStd(0x3e2a1c, { roughness: 0.45 }), brass: lmStd(0xc9a24a, { roughness: 0.3, metalness: 0.85, emissive: 0x3a2a08, emissiveIntensity: 0.5 }),
      glass: new T.MeshStandardMaterial({ color: 0xe2f4ff, transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.1, depthWrite: false }),
      gold: new T.MeshStandardMaterial({ color: 0xf0c050, roughness: 0.22, metalness: 1, emissive: 0x5a3c08, emissiveIntensity: 0.55 }), velvet: lmStd(0x5a1424, { roughness: 0.95 }),
    });
    const t = 0.5, roofY = y0 + H, roofTop = roofY + 0.5;
    // 기단 · 바닥 (현관까지)
    const zP = -D / 2 - 3.6; // 현관 앞 끝
    lmBox(F, granB, 0, (zP + D / 2 + 0.6) / 2, W + 1.2, D / 2 + 0.6 - zP, y0, 0);
    for (let k = 0; k < 3; k++) lmBox(F, granB, 0, zP - 0.25 - k * 0.5, 18.4, 0.5, (y0 * (3 - k)) / 4, 0);
    FLOORS.push({ k: 'rect', ...(() => { const a = F.L(-W / 2 - 0.6, zP), b = F.L(W / 2 + 0.6, D / 2 + 0.6); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]) }; })(), y: y0 });
    // 벽 (흰 회벽) · 문 구멍
    const wallTop = H + 0.65;
    const ringBox = (B, ow, od, th, h, y) => { lmBox(F, B, 0, -od / 2 + th / 2, ow, th, h, y); lmBox(F, B, 0, od / 2 - th / 2, ow, th, h, y); for (const s of [-1, 1]) lmBox(F, B, s * (ow / 2 - th / 2), 0, th, od - 2 * th, h, y); };
    lmBox(F, plasterB, 0, D / 2 - t / 2, W, t, wallTop, y0);
    for (const s of [-1, 1]) lmBox(F, plasterB, s * (W / 2 - t / 2), 0, t, D - 2 * t, wallTop, y0);
    for (const s of [-1, 1]) lmBox(F, plasterB, s * (door / 2 + (W / 2 - door / 2) / 2), -D / 2 + t / 2, W / 2 - door / 2, t, wallTop, y0);
    lmBox(F, plasterB, 0, -D / 2 + t / 2, door, t, wallTop - doorH, y0 + doorH);
    // 돌림띠 · 처마 · 난간(벽 위) · 모서리 기둥
    ringBox(plasterB, W + 0.5, D + 0.5, 0.6, 0.35, roofY);
    // 허리 돌림띠: 앞면은 문 자리를 비움 (2026-12-14 태현님 요청: 입구를 가로지르던 띠 없앰)
    { const ow = W + 0.3, od = D + 0.3, th = 0.4, h = 0.18, y = y0 + 1.2, gap = door / 2 + 0.42, seg = ow / 2 - gap;
      lmBox(F, plasterB, 0, od / 2 - th / 2, ow, th, h, y); for (const s of [-1, 1]) lmBox(F, plasterB, s * (ow / 2 - th / 2), 0, th, od - 2 * th, h, y);
      for (const s of [-1, 1]) lmBox(F, plasterB, s * (gap + seg / 2), -od / 2 + th / 2, seg, th, h, y); }
    ringBox(plasterB, W + 0.1, D + 0.1, 0.6, 0.12, y0 + wallTop + 0.62);
    for (let k = 0; k <= 64; k++) { const u = -W / 2 + 0.4 + k * (W - 0.8) / 64; for (const lz of [-D / 2 + 0.25, D / 2 - 0.25]) { if (lz < 0 && Math.abs(u) < 9.4) continue; lmBox(F, plasterB, u, lz, 0.12, 0.12, 0.62, y0 + wallTop); } }
    for (let k = 0; k <= 44; k++) { const u = -D / 2 + 0.4 + k * (D - 0.8) / 44; for (const lx of [-W / 2 + 0.25, W / 2 - 0.25]) lmBox(F, plasterB, lx, u, 0.12, 0.12, 0.62, y0 + wallTop); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lmBox(F, plasterB, sx * (W / 2 + 0.05), sz * (D / 2 + 0.05), 0.9, 0.9, wallTop + 0.75, y0);
    // 아치 창 (바깥만)
    const wb = lmGB(1), winM = archWinTex('#f3efe6', '#d8cfbe', false, 0.8, 61);
    winWall(F, wb, -W / 2 + 1.2, W / 2 - 1.2, D / 2 + 0.02, [0, 0, 1], y0 + 1.6, y0 + H - 0.8, 8);
    winWallZ(F, wb, -D / 2 + 1.2, D / 2 - 1.2, -W / 2 - 0.02, [-1, 0, 0], y0 + 1.6, y0 + H - 0.8, 5);
    winWallZ(F, wb, -D / 2 + 1.2, D / 2 - 1.2, W / 2 + 0.02, [1, 0, 0], y0 + 1.6, y0 + H - 0.8, 5);
    for (const s of [-1, 1]) winWall(F, wb, s > 0 ? 9.2 : -W / 2 + 1.2, s > 0 ? W / 2 - 1.2 : -9.2, -D / 2 - 0.02, [0, 0, -1], y0 + 1.6, y0 + H - 0.8, 2);
    lmAdd(wb, winM, 't7-mus-win');
    // 지붕 (가운데 돔 자리 비움)
    const hole = 4.75;
    { const Wi = W - 2 * t, Di = D - 2 * t; for (const s of [-1, 1]) lmBox(F, concB, 0, s * (Di / 2 + hole) / 2, Wi, Di / 2 - hole, 0.5, roofY); for (const s of [-1, 1]) lmBox(F, concB, s * (Wi / 2 + hole) / 2, 0, Wi / 2 - hole, hole * 2, 0.5, roofY); }
    { const sh = new T.Shape(); sh.moveTo(-hole, -hole); sh.lineTo(hole, -hole); sh.lineTo(hole, hole); sh.lineTo(-hole, hole); sh.closePath(); const hp = new T.Path(); hp.absarc(0, 0, 4.7, 0, Math.PI * 2, true); sh.holes.push(hp); const g2 = new T.ShapeGeometry(sh, 48); g2.rotateX(-Math.PI / 2); lmMesh(g2, M.concrete, 0, roofTop + 0.01, 0, 't7-mus-roofcap', MG, false); }
    // 돔: 바깥 드럼(아치 창) + 은빛 돔 + 갈빗대 + 꼭대기 랜턴
    const dH = 2.6, domeY = roofTop + dH;
    { const tx = musArchTex('#f1ece2', '#f6d9a0', true); tx.repeat.set(16, 1); const dm = lmMesh(new T.CylinderGeometry(4.75, 4.75, dH, 64, 1, true), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.6 }), 0, roofTop + dH / 2, 0, 't7-mus-drum', MG); void dm; }
    for (const [yy, rr] of [[roofTop + 0.1, 5.0], [domeY, 5.05]]) { const tg = new T.TorusGeometry(rr, 0.16, 6, 64); tg.rotateX(Math.PI / 2); lmMesh(tg, lmStd(0xf1ece2, { roughness: 0.5 }), 0, yy, 0, 't7-mus-ring', MG); }
    { const sg = new T.SphereGeometry(4.95, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2); sg.scale(1, 0.92, 1); lmMesh(sg, lmStd(0xd8dde2, { roughness: 0.32, metalness: 0.55, emissive: 0x2a3038, emissiveIntensity: 0.6 }), 0, domeY, 0, 't7-mus-dome', MG);
      const ribs = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, pts = []; for (let j = 0; j <= 12; j++) { const th = j / 12 * Math.PI / 2 * 0.86; pts.push(new T.Vector3(Math.cos(a) * Math.sin(th) * 5.0, domeY + Math.cos(th) * 5.0 * 0.92, Math.sin(a) * Math.sin(th) * 5.0)); } ribs.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.07, 5)); }
      lmMesh(mergeSimple(ribs), lmStd(0xf1ece2, { roughness: 0.4 }), 0, 0, 0, 't7-mus-ribs', MG);
      const lt = domeY + 4.6; lmMesh(new T.CylinderGeometry(0.9, 0.9, 1.3, 16), new T.MeshStandardMaterial({ color: 0xf1ece2, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 0.5 }), 0, lt + 0.65, 0, 't7-mus-lantern', MG);
      { const lg = new T.SphereGeometry(1.0, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2); lmMesh(lg, lmStd(0xd8dde2, { roughness: 0.32, metalness: 0.55 }), 0, lt + 1.3, 0, 't7-mus-lantern', MG); }
      lmMesh(new T.ConeGeometry(0.12, 1.1, 8), musMat.gold, 0, lt + 2.75, 0, 't7-mus-finial', MG); }
    // 현관: 기둥 6 + 엔타블러처 + 박공 + 금 별 장식
    const pz = -D / 2 - 2.9, PW = 17.6;
    for (const lx of [-7.5, -4.7, -1.9, 1.9, 4.7, 7.5]) { const [cx, cz] = F.L(lx, pz); const sh = lmMesh(new T.CylinderGeometry(0.33, 0.37, H - 0.25, 20), lmStd(0xf6f2ea, { roughness: 0.45, emissive: 0x2a2620, emissiveIntensity: 0.3 }), lx, y0 + 0.3 + (H - 0.25) / 2, pz, 't7-mus-col', MG); void sh; lmBox(F, marbleB, lx, pz, 0.92, 0.92, 0.3, y0); lmBox(F, marbleB, lx, pz, 0.9, 0.9, 0.32, y0 + H + 0.05); circ(cx, cz, 0.42, y0 + H + 1); }
    lmBox(F, plasterB, 0, -D / 2 - 1.8, PW + 0.8, 3.6, 1.0, y0 + H + 0.37);
    { const yb = y0 + H + 1.37, ya = yb + 2.4, zf = -D / 2 - 3.6; lmQuad(F, plasterB, [[-PW / 2 - 0.4, yb, zf], [PW / 2 + 0.4, yb, zf], [0, ya, zf], [0, ya, zf]], [0, 0, -1]); lmQuad(F, concB, [[-PW / 2 - 0.7, yb - 0.05, zf - 0.25], [0, ya + 0.18, zf - 0.25], [0, ya + 0.18, -D / 2 + 0.2], [-PW / 2 - 0.7, yb - 0.05, -D / 2 + 0.2]], [-0.3, 1, 0]); lmQuad(F, concB, [[0, ya + 0.18, zf - 0.25], [PW / 2 + 0.7, yb - 0.05, zf - 0.25], [PW / 2 + 0.7, yb - 0.05, -D / 2 + 0.2], [0, ya + 0.18, -D / 2 + 0.2]], [0.3, 1, 0]);
      const st = new T.Shape(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 0.26 : 0.62; k ? st.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } const sm = lmMesh(new T.ShapeGeometry(st), musMat.gold, 0, yb + 1.0, zf - 0.03, 't7-mus-star', MG); sm.rotation.y = Math.PI; }
    // 문틀 + 반원 채광창 (불빛)
    lmBox(F, marbleB, -door / 2 - 0.2, -D / 2 - 0.05, 0.4, 0.2, doorH, y0); lmBox(F, marbleB, door / 2 + 0.2, -D / 2 - 0.05, 0.4, 0.2, doorH, y0); lmBox(F, marbleB, 0, -D / 2 - 0.05, door + 0.8, 0.22, 0.3, y0 + doorH);
    { const fl = lmMesh(new T.CircleGeometry(door / 2, 24, 0, Math.PI), new T.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc070, emissiveIntensity: 0.9, roughness: 0.3 }), 0, y0 + doorH + 0.3, -D / 2 - 0.06, 't7-mus-fanlight', MG); fl.rotation.y = Math.PI; }
    for (const s of [-1, 1]) { const [x, z] = F.L(s * 3.3, -D / 2 - 0.9); LAMPS.push([x, y0 + 3.2, z, 0.2]); }
    for (let k = 0; k < 9; k++) { const [x, z] = F.L(-8 + k * 2, -D / 2 - 3.85); glowPts.push(x, y0 + 0.1, z); }
    // 충돌 · 나무 비움
    const obsL = (lx0, lx1, lz0, lz1, top) => { const a = F.L(lx0, lz0), b = F.L(lx1, lz1); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), top); };
    obsL(-W / 2, W / 2, D / 2 - t, D / 2, 12); obsL(-W / 2, -W / 2 + t, -D / 2, D / 2, 12); obsL(W / 2 - t, W / 2, -D / 2, D / 2, 12);
    obsL(-W / 2, -door / 2, -D / 2, -D / 2 + t, 12); obsL(door / 2, W / 2, -D / 2, -D / 2 + t, 12);
    { const a = F.L(-W / 2 - 2, -D / 2 - 7), b = F.L(W / 2 + 2, D / 2 + 2); lmKeep(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])); }
    // ---- 실내: 바닥 · 벽 · 천장(돔 구멍) · 안쪽 드럼 · 스테인드글라스 돔 ----
    { const ft = musFloorTex(); ft.repeat.set((W - 1) / 2.4, (D - 1) / 2.4); const fm = lmMesh(new T.PlaneGeometry(W - 1, D - 1), new T.MeshStandardMaterial({ map: ft, roughness: 0.2, metalness: 0.05, emissive: 0x1a1814, emissiveIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), 0, y0 + 0.035, 0, 't7-mus-floor', MG, false); fm.rotation.x = -Math.PI / 2; fm.receiveShadow = true; }
    { const ct = canvasTex(512, 512, (g, w, h) => { const c = w / 2; g.clearRect(0, 0, w, h); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(c, c, c - 4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1f3d3a'; g.beginPath(); g.arc(c, c, c - 18, 0, Math.PI * 2); g.fill(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? c * 0.55 : c * 0.9; g.fillStyle = k % 4 === 0 ? '#e8c870' : k % 2 ? '#efe5d0' : '#b8954e'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - 0.16) * rr * 0.32, c + Math.sin(a - 0.16) * rr * 0.32); g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); g.lineTo(c + Math.cos(a + 0.16) * rr * 0.32, c + Math.sin(a + 0.16) * rr * 0.32); g.closePath(); g.fill(); } });
      const cm = lmMesh(new T.CircleGeometry(3.4, 64), new T.MeshStandardMaterial({ map: ct, transparent: true, roughness: 0.25, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 0, y0 + 0.05, 0, 't7-mus-compass', MG, false); cm.rotation.x = -Math.PI / 2; }
    { const wt = musWallTex(); const wall = (len, x, z, wry) => { const tx = wt.clone(); tx.needsUpdate = true; tx.repeat.set(len / 3, 1); const m = lmMesh(new T.PlaneGeometry(len, H), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.85 }), x, y0 + H / 2, z, 't7-mus-wall', MG, false); m.rotation.y = wry; m.receiveShadow = true; };
      wall(W - 2 * t, 0, D / 2 - t - 0.025, Math.PI); wall(D - 2 * t, -W / 2 + t + 0.025, 0, Math.PI / 2); wall(D - 2 * t, W / 2 - t - 0.025, 0, -Math.PI / 2); // 바깥 회벽과 1cm → 2.5cm (2026-12-16 깜빡임)
      for (const s of [-1, 1]) wall(W / 2 - t - door / 2, s * (door / 2 + (W / 2 - t - door / 2) / 2), -D / 2 + t + 0.025, 0);
      { const lm = lmMesh(new T.PlaneGeometry(door, H - doorH), new T.MeshStandardMaterial({ color: 0xefe7d8, roughness: 0.8, emissive: 0x2a261e, emissiveIntensity: 0.4 }), 0, y0 + doorH + (H - doorH) / 2, -D / 2 + t + 0.025, 't7-mus-wall', MG, false); void lm; }
      for (const [x, z, a] of [[0, -D / 2 + t, 0], [0, D / 2 - t, Math.PI]]) void [x, z, a]; }
    { const ct = musCeilTex(); ct.repeat.set(W / 3, D / 3); const sh = new T.Shape(); sh.moveTo(-W / 2 + t, -D / 2 + t); sh.lineTo(W / 2 - t, -D / 2 + t); sh.lineTo(W / 2 - t, D / 2 - t); sh.lineTo(-W / 2 + t, D / 2 - t); sh.closePath(); const hp = new T.Path(); hp.absarc(0, 0, 4.2, 0, Math.PI * 2, true); sh.holes.push(hp);
      const cg = new T.ShapeGeometry(sh, 64); const uv = cg.attributes.uv, ps = cg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 3, ps.getY(i) / 3); cg.rotateX(Math.PI / 2);
      ct.repeat.set(1, 1); lmMesh(cg, new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.8, side: T.DoubleSide }), 0, roofY - 0.01, 0, 't7-mus-ceil', MG, false); }
    { const tx = musArchTex('#efe7d8', '#e8a24a', true); tx.repeat.set(16, 1); lmMesh(new T.CylinderGeometry(4.2, 4.2, domeY - roofY, 64, 1, true), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.7, side: T.BackSide }), 0, (roofY + domeY) / 2, 0, 't7-mus-drum-in', MG, false); }
    { const sg = new T.SphereGeometry(4.2, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2); sg.scale(1, 0.9, 1); const st = musStainTex(); lmMesh(sg, new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.5, side: T.BackSide }), 0, domeY, 0, 't7-mus-stained', MG, false); }
    { const tg = new T.TorusGeometry(4.25, 0.12, 6, 64); tg.rotateX(Math.PI / 2); lmMesh(tg, musMat.brass, 0, roofY - 0.05, 0, 't7-mus-ring', MG, false); }
    { const L = new T.PointLight(0xfff0d8, 34, 26, 1.6); L.position.set(0, y0 + H - 0.9, 0); MG.add(L); }
    // ---- 그림 9점 (액자 · 그림 불빛 · 이름표). 그림 파일은 가까이 오면 불러옴 ----
    const artMats = [];
    const wallAt = (wall, pos, inset) => { if (wall === 'B') return [pos, D / 2 - t - inset, Math.PI]; if (wall === 'F') return [pos, -D / 2 + t + inset, 0]; if (wall === 'L') return [-W / 2 + t + inset, pos, Math.PI / 2]; return [W / 2 - t - inset, pos, -Math.PI / 2]; };
    for (const [key, wall, pos, wd] of MUS_ART) {
      const ar = MUS_AR[key] || 1.4, ht = wd / ar, cy = y0 + 1.25 + Math.max(ht, 1.6) / 2 + 0.35;
      const [fx, fz, fry] = wallAt(wall, pos, 0.05), nx = Math.sin(fry), nz = Math.cos(fry);
      const fr = lmMesh(new T.BoxGeometry(wd + 0.26, ht + 0.26, 0.08), musMat.brass, fx, cy, fz, 't7-mus-frame', MG, false); fr.rotation.y = fry;
      const mat = new T.MeshBasicMaterial({ color: 0x6a6258 }); artMats.push([key, mat]);
      const pm = lmMesh(new T.PlaneGeometry(wd, ht), mat, fx + nx * 0.056, cy, fz + nz * 0.056, 't7-mus-art', MG, false); pm.rotation.y = fry;
      pickables.push({ mesh: pm, kind: 'info', key: 'art_' + key });
      const lt = lmMesh(new T.BoxGeometry(Math.min(0.9, wd * 0.4), 0.06, 0.16), musMat.brass, fx + nx * 0.12, cy + ht / 2 + 0.24, fz + nz * 0.12, 't7-mus-artlamp', MG, false); lt.rotation.y = fry;
      { const ax = fx + nx * 0.25, az = fz + nz * 0.25, [wx, wz] = F.L(ax, az); glowPts.push(wx, cy + ht / 2 + 0.16, wz); }
      { const tx = Math.cos(fry), tz = -Math.sin(fry), off = wd / 2 + 0.5; musPlaque(MG, MUS_NAMES[key], MUS_BY[key], fx + tx * off + nx * 0.03, cy - ht / 2 + 0.1, fz + tz * off + nz * 0.03, fry, 0.62); }
    }
    // 바틱 천 (왼쪽 벽 가운데)
    { const [fx, fz, fry] = wallAt('L', 0, 0.06), bt = musBatikTex(); const m = lmMesh(new T.PlaneGeometry(1.7, 2.34), new T.MeshStandardMaterial({ map: bt, roughness: 0.9, emissiveMap: bt, emissive: 0xffffff, emissiveIntensity: 0.28, side: T.DoubleSide }), fx + 0.02, y0 + 2.85, fz, 't7-mus-batik', MG, false); m.rotation.y = fry;
      const rod = lmMesh(new T.CylinderGeometry(0.035, 0.035, 2.0, 8), musMat.teak, fx + 0.05, y0 + 4.05, fz, 't7-mus-batik-rod', MG, false); rod.rotation.x = Math.PI / 2;
      pickables.push({ mesh: m, kind: 'info', key: 'mu_batik' }); musPlaque(MG, MUS_NAMES.batik, MUS_REPLICA, fx + 0.03, y0 + 1.35, fz + 1.35, fry, 0.56); }
    // ---- 유물 진열장 ----
    const bw = musBlueWhite(), fm = musFamille();
    musCase(MG, F, -8.6, -4.4, 1.0, 1.0, 0.95, 'porcelain', (g) => { const p = [[0, 0], [0.11, 0], [0.13, 0.02], [0.2, 0.12], [0.235, 0.24], [0.21, 0.36], [0.14, 0.44], [0.085, 0.49], [0.08, 0.55], [0.1, 0.57], [0.07, 0.58]].map(([a, b]) => new T.Vector2(a, b)); const j = new T.Mesh(new T.LatheGeometry(p, 40), new T.MeshStandardMaterial({ map: bw, roughness: 0.15, metalness: 0.05, emissiveMap: bw, emissive: 0xffffff, emissiveIntensity: 0.12 })); j.castShadow = true; g.add(j); }, Math.PI / 2);
    musCase(MG, F, -8.6, 0, 1.0, 1.0, 0.95, 'kamcheng', (g) => { const p = [[0, 0], [0.15, 0], [0.17, 0.02], [0.22, 0.1], [0.24, 0.2], [0.22, 0.29], [0.14, 0.33], [0.13, 0.35], [0, 0.35]].map(([a, b]) => new T.Vector2(a, b)); const pm = new T.MeshStandardMaterial({ map: fm, roughness: 0.18, emissiveMap: fm, emissive: 0xffffff, emissiveIntensity: 0.12 }); g.add(new T.Mesh(new T.LatheGeometry(p, 40), pm)); const l = [[0, 0.355], [0.15, 0.355], [0.16, 0.375], [0.12, 0.43], [0.05, 0.46], [0, 0.46]].map(([a, b]) => new T.Vector2(a, b)); g.add(new T.Mesh(new T.LatheGeometry(l, 40), pm)); const k = new T.Mesh(new T.SphereGeometry(0.045, 16, 12), musMat.gold); k.position.y = 0.49; k.scale.y = 1.3; g.add(k); }, Math.PI / 2);
    musCase(MG, F, -8.6, 4.4, 1.0, 1.0, 0.7, 'gold', (g) => { const c = new T.Mesh(new T.BoxGeometry(0.6, 0.06, 0.42), musMat.velvet); c.position.y = 0.03; g.add(c); const st = new T.Mesh(new T.BoxGeometry(0.04, 0.16, 0.06), musMat.velvet); st.position.set(0, 0.14, 0); g.add(st); const ar = new T.Mesh(new T.TorusGeometry(0.11, 0.016, 12, 48), musMat.gold); ar.position.y = 0.2; g.add(ar); const kp = new T.Mesh(new T.BoxGeometry(0.08, 0.07, 0.014), musMat.gold); kp.position.set(0, 0.31, 0.012); g.add(kp); for (const s of [-1, 1]) { const e = new T.Mesh(new T.TorusGeometry(0.035, 0.007, 8, 24), musMat.gold); e.rotation.x = Math.PI / 2; e.position.set(s * 0.2, 0.07, 0.08); g.add(e); const d = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), musMat.gold); d.position.set(s * 0.2, 0.075, 0.12); g.add(d); } }, Math.PI / 2);
    musCase(MG, F, 8.6, -4.4, 1.0, 1.0, 0.8, 'drum', (g) => { const dr = new T.Mesh(new T.CylinderGeometry(0.3, 0.33, 0.38, 40), [new T.MeshStandardMaterial({ map: musBronzeSide(), roughness: 0.45, metalness: 0.6 }), new T.MeshStandardMaterial({ map: musBronzeTop(), roughness: 0.4, metalness: 0.6 }), lmStd(0x3a4430)]); dr.position.y = 0.19; dr.castShadow = true; g.add(dr); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, f = new T.Mesh(new T.BoxGeometry(0.05, 0.035, 0.07), lmStd(0x5d6c4e, { metalness: 0.6, roughness: 0.4 })); f.position.set(Math.cos(a) * 0.25, 0.395, Math.sin(a) * 0.25); f.rotation.y = -a; g.add(f); } }, -Math.PI / 2);
    musCase(MG, F, 8.6, 0, 1.0, 1.0, 0.6, 'keris', (g) => { const c = new T.Mesh(new T.BoxGeometry(0.7, 0.05, 0.4), musMat.velvet); c.position.y = 0.025; g.add(c); const up = [], lo = [], n = 28, L = 0.4; for (let i = 0; i <= n; i++) { const tt = i / n, x = tt * L, wv = Math.sin(tt * Math.PI * 7) * 0.012 * (1 - tt * 0.3), hw = 0.028 * (1 - tt) + 0.003; up.push([x, wv + hw]); lo.push([x, wv - hw]); } const bs = new T.Shape(); up.forEach(([x, y], i) => (i ? bs.lineTo(x, y) : bs.moveTo(x, y))); lo.reverse().forEach(([x, y]) => bs.lineTo(x, y)); bs.closePath(); const bg = new T.ExtrudeGeometry(bs, { depth: 0.006, bevelEnabled: false }); bg.rotateX(-Math.PI / 2); const bl = new T.Mesh(bg, lmStd(0x7a7d82, { metalness: 0.85, roughness: 0.3 })); bl.position.set(-0.16, 0.055, 0.06); bl.rotation.y = 0.12; g.add(bl); const gd = new T.Mesh(new T.BoxGeometry(0.03, 0.014, 0.08), musMat.gold); gd.position.set(-0.17, 0.06, 0.06); g.add(gd); const hl = new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 0.11, 10), lmStd(0x5a3a22, { roughness: 0.5 })); hl.rotation.z = Math.PI / 2; hl.rotation.y = 0.35; hl.position.set(-0.235, 0.065, 0.075); g.add(hl); const sh = new T.Mesh(new T.BoxGeometry(0.42, 0.025, 0.04), lmStd(0x8a5a32, { roughness: 0.45 })); sh.position.set(0.02, 0.065, -0.1); g.add(sh); const wr = new T.Mesh(new T.BoxGeometry(0.18, 0.035, 0.05), lmStd(0x8a5a32, { roughness: 0.45 })); wr.position.set(-0.2, 0.07, -0.1); g.add(wr); }, -Math.PI / 2);
    musCase(MG, F, 8.6, 4.4, 1.0, 1.0, 1.25, 'puppet', (g) => { const pt = musPuppetTex(); const m = new T.Mesh(new T.PlaneGeometry(0.5, 1.0), new T.MeshStandardMaterial({ map: pt, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6, emissiveMap: pt, emissive: 0xffffff, emissiveIntensity: 0.2 })); m.position.y = 0.62; m.rotation.y = -Math.PI / 2; g.add(m); const s = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.16, 6), musMat.teak); s.position.y = 0.08; g.add(s); const b = new T.Mesh(new T.BoxGeometry(0.3, 0.04, 0.2), musMat.teak); b.position.y = 0.02; g.add(b); }, -Math.PI / 2);
    // 싱가포르 스톤 (낮은 돌 받침 · 유리 없음)
    { const g = new T.IcosahedronGeometry(0.55, 2), p = g.attributes.position, r = sgRng(1843); for (let i = 0; i < p.count; i++) { const k = 0.85 + Math.sin(p.getX(i) * 7 + p.getY(i) * 5) * 0.06 + Math.cos(p.getZ(i) * 9) * 0.05; p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * 0.62, p.getZ(i) * k * 0.7); } void r; g.computeVertexNormals();
      const tx = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#a98763'; c.fillRect(0, 0, w, h); const q = sgRng(7); for (let k = 0; k < 600; k++) { c.fillStyle = q() < 0.5 ? 'rgba(90,64,40,.25)' : 'rgba(220,190,150,.2)'; c.fillRect(q() * w, q() * h, 2, 2); } c.strokeStyle = 'rgba(60,40,24,.75)'; c.lineWidth = 2; for (let row = 0; row < 5; row++) for (let k = 0; k < 14; k++) { const x = 30 + k * 14, y = 34 + row * 16; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 + q() * 4, y - 6, x + 8, y + (q() - 0.5) * 6); c.stroke(); } });
      lmBox(F, granB, 0, 5.6, 1.8, 1.2, 0.55, y0);
      const sm = lmMesh(g, new T.MeshStandardMaterial({ map: tx, roughness: 0.95, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.12 }), 0, y0 + 0.55 + 0.3, 5.6, 't7-mus-stone', MG); sm.rotation.y = 0.3;
      pickables.push({ mesh: sm, kind: 'info', key: 'mu_stone' }); musPlaque(MG, MUS_NAMES.stone, MUS_REPLICA, 0, y0 + 0.3, 5.6 - 0.61, Math.PI, 0.56);
      const a = F.L(-0.95, 4.95), b = F.L(0.95, 6.25); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y0 + 1.2); }
    // 가운데: 범선 모형 (둥근 단 + 유리장)
    musCase(MG, F, 0, 0, 2.3, 1.2, 1.7, 'junk', (g) => {
      const hs = new T.Shape(); [[-0.82, 0.42], [-0.7, 0.12], [-0.4, 0.02], [0.4, 0.02], [0.7, 0.12], [0.86, 0.32], [0.6, 0.27], [-0.5, 0.27]].forEach(([x, y], i) => (i ? hs.lineTo(x, y) : hs.moveTo(x, y))); hs.closePath();
      const hg = new T.ExtrudeGeometry(hs, { depth: 0.44, bevelEnabled: false }); hg.translate(0, 0, -0.22); const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), f = 1 - 0.5 * Math.pow(x / 0.86, 2); hp.setZ(i, hp.getZ(i) * f); } hg.computeVertexNormals();
      const ht = musHullTex(); const hull = new T.Mesh(hg, new T.MeshStandardMaterial({ map: ht, roughness: 0.55 })); hull.position.y = 0.16; hull.castShadow = true; g.add(hull);
      const dk = new T.Mesh(new T.BoxGeometry(1.25, 0.02, 0.3), lmStd(0x9c7a52, { roughness: 0.6 })); dk.position.set(0.02, 0.43, 0); g.add(dk);
      const cs = new T.Mesh(new T.BoxGeometry(0.3, 0.14, 0.28), lmStd(0x5a3622, { roughness: 0.5 })); cs.position.set(-0.6, 0.62, 0); g.add(cs); const cr = new T.Mesh(new T.BoxGeometry(0.36, 0.03, 0.34), lmStd(0xb8332e)); cr.position.set(-0.6, 0.705, 0); g.add(cr);
      const st = musSailTex(), sailM = new T.MeshStandardMaterial({ map: st, side: T.DoubleSide, roughness: 0.8, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: 0.18 });
      for (const [mx, mh, sw, shh] of [[0.05, 1.18, 0.62, 0.9], [0.5, 0.86, 0.44, 0.62], [-0.48, 0.72, 0.36, 0.5]]) { const ms = new T.Mesh(new T.CylinderGeometry(0.012, 0.018, mh, 8), lmStd(0x6a4a2a)); ms.position.set(mx, 0.43 + mh / 2, 0); g.add(ms); const ss = new T.Shape(); ss.moveTo(-sw * 0.55, 0); ss.lineTo(sw * 0.45, 0); ss.lineTo(sw * 0.5, shh * 0.85); ss.quadraticCurveTo(sw * 0.1, shh * 1.05, -sw * 0.5, shh * 0.92); ss.closePath(); const sg2 = new T.ShapeGeometry(ss); const sp = sg2.attributes.position, su = sg2.attributes.uv; for (let i = 0; i < su.count; i++) su.setXY(i, (sp.getX(i) + sw * 0.55) / sw, sp.getY(i) / shh); const sl = new T.Mesh(sg2, sailM); sl.position.set(mx - sw * 0.05, 0.43 + mh - shh - 0.06, 0.02); g.add(sl); const fl = new T.Mesh(new T.ConeGeometry(0.025, 0.09, 3), lmStd(0xd0302a)); fl.rotation.z = -Math.PI / 2; fl.position.set(mx + 0.05, 0.43 + mh + 0.02, 0); g.add(fl); }
      const rd = new T.Mesh(new T.BoxGeometry(0.08, 0.2, 0.02), lmStd(0x4a2e1c)); rd.position.set(-0.86, 0.22, 0); g.add(rd);
      for (const x of [-0.4, 0.4]) { const cd = new T.Mesh(new T.BoxGeometry(0.06, 0.16, 0.46), musMat.teak); cd.position.set(x, 0.08, 0); g.add(cd); }
    }, Math.PI);
    // 벤치 2개 (그림 감상)
    for (const lx of [-4.6, 4.6]) { lmMesh(new T.BoxGeometry(2.2, 0.1, 0.6), musMat.teak, lx, y0 + 0.45, 4.6, 't7-mus-bench', MG); for (const s of [-1, 1]) lmMesh(new T.BoxGeometry(0.08, 0.4, 0.5), lmStd(0x1d1b1c), lx + s * 0.95, y0 + 0.2, 4.6, 't7-mus-bench', MG); const a = F.L(lx - 1.15, 4.25), b = F.L(lx + 1.15, 4.95); obs(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y0 + 0.6); }
    // 길 · 안내판 · 정보
    { const [x, z] = F.L(0, -D / 2 - 3.6 - 1.6); pathSeg(30, -57, x, z, 4.0); }
    { const [x, z] = F.L(6.5, -D / 2 - 6.2); signPost(x, z, ry, 'museum'); }
    infoBox('museum', PX, roofTop + 3, PZ, D, 7, W);
    // 그림 파일 (가까이 오면 한 번)
    const artLoad = (key, mat, n = 0) => new T.TextureLoader().load(`${assetBase}theme7/museum/sg-${key}.jpg?v=1`, (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; mat.map = tx; mat.color.setHex(0xf2eee6); mat.needsUpdate = true; }, undefined, () => { if (n < 3) setTimeout(() => artLoad(key, mat, n + 1), 8000 * (n + 1)); });
    musLoadFn = () => { for (const [key, mat] of artMats) artLoad(key, mat); };
    LAY.musLoad = () => { if (musLoadFn) { const f = musLoadFn; musLoadFn = null; f(); } };
  }
  function sgBayHotel() {
    const Z = SGL.hotel.z, OX = SGL.hotel.x, xs = [OX - 28, OX, OX + 28], HT = 72;
    const isl = new T.Mesh(new T.BoxGeometry(124, 3.2, 34), M.concrete); isl.position.set(OX, -1.4, Z); scene.add(isl);
    const wt = hotelWinTex(); const winM = (rx, ry) => { const t = wt.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.95, roughness: 0.25, metalness: 0.5 }); };
    const podM = winM(10, 1.2); const pod = new T.Mesh(new T.BoxGeometry(104, 9, 22), podM); pod.position.set(OX, 4.3, Z + 4); scene.add(pod);
    const legM = winM(1.6, 9);
    for (const x of xs) {
      const a = new T.Mesh(new T.BoxGeometry(9, HT, 13), legM); a.position.set(x - 5.2, HT / 2, Z); scene.add(a);
      const lean = 0.1, b = new T.Mesh(new T.BoxGeometry(9, HT / Math.cos(lean), 13), legM); b.position.set(x + 5.2 + Math.sin(lean) * HT / 2 - 0.4, HT / 2, Z); b.rotation.z = lean; scene.add(b);
      const core = new T.Mesh(new T.BoxGeometry(3.4, HT * 0.4, 12.6), new T.MeshStandardMaterial({ color: 0x222833, emissive: 0x6a8ab0, emissiveIntensity: 0.5 })); core.position.set(x + 0.6, HT - HT * 0.2, Z); scene.add(core);
    }
    // 하늘 정원 (배 모양 · 동쪽으로 길게 뻗음)
    const sh = new T.Shape(); sh.moveTo(-14, -7); sh.lineTo(66, -7); sh.lineTo(94, -1.2); sh.lineTo(94, 1.2); sh.lineTo(66, 7); sh.lineTo(-14, 7); sh.lineTo(-17, 4); sh.lineTo(-17, -4); sh.closePath();
    const dg = new T.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }); dg.rotateX(Math.PI / 2); dg.translate(0, HT + 3.6, 0);
    const deck = new T.Mesh(dg, new T.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.4, metalness: 0.3, emissive: 0x3a4a5a, emissiveIntensity: 0.6 })); deck.position.set(OX - 24, 0, Z); scene.add(deck);
    const pool = new T.Mesh(new T.BoxGeometry(66, 0.25, 2.2), new T.MeshStandardMaterial({ color: 0x3ad0ff, emissive: 0x20b8ff, emissiveIntensity: 1.3 })); pool.position.set(OX, HT + 3.75, Z + 5.4); scene.add(pool);
    const gl = []; for (let x = -16; x <= 92; x += 2.2) gl.push(x + OX - 24, HT + 0.4, Z + 7.2); for (let x = -16; x <= 92; x += 4.4) gl.push(x + OX - 24, HT + 4.0, Z - 6);
    const p = glowPoints(gl, 3.0, scene, 't7-skypark-glow'); if (p) p.material.color.setHex(0xbfe4ff);
    const tr = []; for (let x = -10; x <= 62; x += 3.6) tr.push(x + OX - 24, HT + 4.3, Z - 2 + (rnd() - 0.5) * 6);
    const tp = glowPoints(tr, 2.4, scene, 't7-skypark-trees'); if (tp) { tp.material.color.setHex(0x8be0a4); tp.material.opacity = 0.7; }
    const red = []; for (const x of xs) red.push(x, HT + 6.6, Z - 6); const rp = glowPoints(red, 4, scene, 't7-hotel-red'); if (rp) rp.material.color.setHex(0xff4a3a);
    infoBox('hotel', OX, 30, Z, 110, 70, 20);
  }
  // ---- 고급 도시 건물 (2026-12-13 태현님 요청): 유리 커튼월 · 금빛 핀 · 석재 클래식 3가지 외벽 + 각진 · 테이퍼 · 팔각 · 12각 타워, 셋백, 금빛 왕관 · 꼭대기 빛 띠 · 첨탑 ----
  function luxCityMat() {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.5 });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP;varying vec3 vCN;varying float vSeed;')
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          { vec4 wq = vec4(transformed, 1.0); vec3 n0 = objectNormal;
          #ifdef USE_INSTANCING
            wq = instanceMatrix * wq; { vec3 isc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); n0 = mat3(instanceMatrix) * (n0 / (isc * isc)); } vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
          #else
            vSeed = 0.37;
          #endif
          vCP = (modelMatrix * wq).xyz; vCN = normalize(mat3(modelMatrix) * n0); }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP;varying vec3 vCN;varying float vSeed;\nfloat lxH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 n = normalize(vCN); float side = 1.0 - step(0.5, abs(n.y));
            vec2 tg = normalize(vec2(-n.z, n.x) + 1e-5); float u = dot(vCP.xz, tg), v = vCP.y;
            float mode = floor(vSeed * 3.0);
            float cw = mode < 0.5 ? 1.6 : (mode < 1.5 ? 1.2 : 2.6), fh = 3.6;
            float fl = floor(v / fh), cl = floor(u / cw);
            vec2 f = vec2(fract(u / cw), fract(v / fh));
            float win = mode < 0.5 ? step(0.05, f.x) * step(f.x, 0.95) * step(0.1, f.y) * step(f.y, 0.94)
              : (mode < 1.5 ? step(0.22, f.x) * step(f.x, 0.78) * step(0.08, f.y) * step(f.y, 0.96) : step(0.2, f.x) * step(f.x, 0.8) * step(0.18, f.y) * step(f.y, 0.86));
            win *= side * step(5.0, v);
            float r = lxH(vec2(floor(fl / 4.0) * 1.3 + vSeed * 71.0, floor(cl / 3.0) * 2.7 + vSeed * 29.0)) * 0.6 + lxH(vec2(fl, cl + vSeed * 9.0)) * 0.4;
            float lit = step(0.56 + 0.16 * vSeed, r) * win;
            vec3 wc = mix(vec3(1.0, 0.80, 0.52), vec3(0.86, 0.92, 1.0), step(0.8, lxH(vec2(cl * 0.31 + vSeed, fl * 0.17))));
            totalEmissiveRadiance += wc * lit * (0.6 + 0.45 * lxH(vec2(fl, cl + 7.0)));
            float band = side * step(fract(v / (fh * 10.0)), 0.035) * step(8.0, v);
            float fin = (mode > 0.5 && mode < 1.5) ? side * step(fract(u / (cw * 4.0)), 0.07) : 0.0;
            totalEmissiveRadiance += vec3(1.0, 0.78, 0.42) * (band * 0.6 + fin * 0.32);
            float glass = win * (1.0 - lit);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.3 + vec3(0.03, 0.05, 0.09) * (0.6 + v / 300.0), glass * (mode < 1.5 ? 0.85 : 0.55)); }`);
    };
    return m;
  }
  function sgLuxCity(list0, tag) {
    const lr = sgRng(tag === 't7-skyline' ? 9101 : 9202);
    const flat = (g) => { const h = g.toNonIndexed(); h.computeVertexNormals(); return h; };
    const box = new T.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
    const tap = new T.CylinderGeometry(0.39, 0.5, 1, 4, 1); tap.rotateY(Math.PI / 4); tap.scale(Math.SQRT2, 1, Math.SQRT2); tap.translate(0, 0.5, 0);
    const oct = new T.CylinderGeometry(0.5, 0.5, 1, 8, 1); oct.rotateY(Math.PI / 8); oct.translate(0, 0.5, 0);
    const r12 = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1); r12.translate(0, 0.5, 0);
    const SH = [box, flat(tap), flat(oct), flat(r12)];
    const p4 = new T.ConeGeometry(0.5, 1, 4, 1); p4.rotateY(Math.PI / 4); p4.scale(Math.SQRT2, 1, Math.SQRT2); p4.translate(0, 0.5, 0);
    const p8 = new T.ConeGeometry(0.5, 1, 8, 1); p8.rotateY(Math.PI / 8); p8.translate(0, 0.5, 0);
    const dm = new T.SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2); dm.scale(1, 2, 1);
    const CRG = [flat(p4), flat(p8), flat(dm)], spG = new T.ConeGeometry(0.5, 1, 6, 1); spG.translate(0, 0.5, 0);
    const P = [[], [], [], []], BD = [[], [], [], []], CR = [[], [], []], SP = [], reds = [];
    const FAC = [0x1c2838, 0x22343c, 0x343a44, 0x5a4934, 0x8c7856, 0xcfc8bb, 0x2a2e36, 0x46525f, 0x6b5a48];
    const BANDC = [0xffd08a, 0xffd08a, 0xbfe4ff, 0xd9b8ff, 0x8ff0e0, 0xffe6b8];
    const CRC = [0xd9b56c, 0xd59a84, 0xc8ccd4, 0xe6c88a];
    const pick = (a) => a[Math.floor(lr() * a.length)];
    let px = NaN, pz = NaN;
    for (const [x, z, w0, d0, h] of list0) {
      if (x === px && z === pz) continue; px = x; pz = z;
      const r = lr(), sh = h < 40 ? (r < 0.72 ? 0 : 1) : r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.8 ? 2 : 3;
      const w = w0, d = sh === 0 ? d0 : w0, rot = sh === 0 && lr() < 0.25 ? (lr() - 0.5) * 0.7 : sh === 2 && lr() < 0.5 ? Math.PI / 8 : 0;
      const col = pick(FAC);
      const tiers = h > 70 && sh !== 1 && lr() < 0.6 ? [[0, 0.56, 1], [0.56, 0.84, 0.82], [0.84, 1, 0.64]] : [[0, 1, 1]];
      if (h > 60 && lr() < 0.45) P[0].push([x, 0, z, w * 1.4, Math.min(16, 5 + h * 0.08), d * 1.4, pick([0xcfc8bb, 0x8c7856, 0x343a44]), rot]);
      let topY = 0, tw = w, td = d;
      for (const [a, b, k] of tiers) { P[sh].push([x, h * a, z, w * k, h * (b - a), d * k, col, rot]); topY = h * b; tw = w * k * (sh === 1 ? 0.78 : 1); td = d * k * (sh === 1 ? 0.78 : 1); }
      let top = topY;
      if (h > 50) {
        BD[sh === 1 ? 0 : sh].push([x, topY - 1.6, z, tw * 1.04, 1.1, td * 1.04, pick(BANDC), rot]);
        if (tiers.length > 1) BD[sh === 1 ? 0 : sh].push([x, h * 0.84 - 0.8, z, w * 0.82 * 1.04, 0.8, d * 0.82 * 1.04, pick(BANDC), rot]);
        // 2026-12-14 태현님 요청: 지붕 위 금빛 뿔 · 돔 · 첨탑 · 빨간 불빛 없이 건물만 (난수는 그대로 써서 건물 배치는 안 바뀜)
        if (lr() < 0.5) { if (sh !== 3) lr(); pick(CRC); }
        if (h > 140 && lr() < 0.6) lr();
      }
      void top;
    }
    const q = new T.Quaternion(), e = new T.Euler(), m4 = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    const inst = (geo, mat, arr, name) => { if (!arr.length) return; const im = new T.InstancedMesh(geo, mat, arr.length); arr.forEach(([x, y, z, sx, sy, sz, col, ry], i) => { e.set(0, ry || 0, 0); q.setFromEuler(e); v.set(x, y - 0.3, z); s.set(sx, sy, sz); m4.compose(v, q, s); im.setMatrixAt(i, m4); im.setColorAt(i, c.setHex(col)); }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.name = name; scene.add(im); };
    M.luxCity ||= luxCityMat();
    M.luxBand ||= new T.MeshBasicMaterial({ color: 0xffffff });
    M.luxCrown ||= new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.8, roughness: 0.25, emissive: 0xffbe62, emissiveIntensity: 0.42, flatShading: true });
    M.luxSpire ||= new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.2, emissive: 0x30343a, emissiveIntensity: 0.6 });
    P.forEach((a, i) => inst(SH[i], M.luxCity, a, tag));
    BD.forEach((a, i) => inst(SH[i], M.luxBand, a, tag + '-band'));
    CR.forEach((a, i) => inst(CRG[i], M.luxCrown, a, tag + '-crown'));
    inst(spG, M.luxSpire, SP, tag + '-spire');
    return { reds, n: P.reduce((t, a) => t + a.length, 0) };
  }
  // ---- 연못 · 분수 · 수영장 물 (2026-12-18 태현님 요청: 물 그래픽 실사) ----
  //   밤 물 = 어둡고 깊은 청록~남색 몸 + 거울 같은 표면(프레넬: 비스듬히 볼수록 반사, 위에서 보면 바닥 비침)
  //   반사 = 광장에서 한 번 구운 환경맵(큐브 1회 캡처 → PMREM, 실시간 반사 카메라 없음) + 가로등 하이라이트(조명 반사)
  //   잔물결 = 노멀맵 2겹 느린 스크롤 · 분수 물줄기 떨어지는 곳 동심원 파문 + 거품 고리 · 얕은 바닥은 타일이 굴절돼 보이고 깊을수록 진해짐 · 바닥 코스틱
  //   자체 발광으로 밝게 빛나는 하늘색 없음 (수영장만 수중 조명이 바닥을 비춤)
  function sgPondMat(o = {}) {
    const wn = sgPondMat.wn || (sgPondMat.wn = loadTex(texUrl3('waternormals.jpg'), 1, false));
    const keep = !!o.map;
    const m = new T.MeshStandardMaterial({ color: keep ? 0xffffff : 0x010406, map: o.map || null, roughness: o.rough ?? 0.035, metalness: 0, envMapIntensity: o.env ?? 1.0, side: o.side ?? T.FrontSide });
    if (sgPondMat.env) m.envMap = sgPondMat.env;
    (sgPondMat.all ||= []).push(m);
    const C3 = (h) => new T.Color(h);
    const U = { tWN: { value: wn }, wT: WT,
      pDeep: { value: C3(o.deep ?? 0x020f14) }, pBot: { value: C3(o.bot ?? 0x2e3532) }, pUL: { value: C3(o.ul ?? 0x000000) },
      pP: { value: new T.Vector4(o.depth ?? 0.6, o.abs ?? 1.4, o.lum ?? 0.05, o.tile ?? 0) }, // 깊이 m · 흡수 · 바닥 밝기 · 타일 크기(0 = 돌바닥)
      pQ: { value: new T.Vector4(o.scale ?? 1, o.amp ?? 0.07, o.caus ?? 0.6, o.mask ? 1 : 0) }, // 물결 크기 · 물결 세기 · 코스틱 · 마스크
      pJet: { value: new T.Vector4(...(o.jet ? [o.jet.x, o.jet.z, o.jet.land, o.jet.noz] : [0, 0, 0, 0])) }, pJetN: { value: o.jet ? o.jet.n : 0 },
      pFall: { value: new T.Vector3(...(o.fall ? [o.fall.x, o.fall.z, o.fall.r] : [0, 0, 0])) } };
    m.userData.pondU = U;
    m.customProgramCacheKey = () => 't7-pond3';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tWN;uniform float wT,pJetN;uniform vec3 pDeep,pBot,pUL,pFall;uniform vec4 pP,pQ,pJet;varying vec3 vWP;')
        .replace('#include <normal_fragment_maps>', String.raw`#include <normal_fragment_maps>
          vec3 pN = vec3(0., 1., 0.); float pFoam = 0., pSpot = 0.;
          { vec2 p = vWP.xz * pQ.x;
            vec3 nA = texture2D(tWN, p / 4.1 + vec2(wT * .012, wT * .007)).rgb * 2. - 1., nB = texture2D(tWN, p / 1.9 + vec2(-wT * .009, wT * .014)).rgb * 2. - 1.;
            vec2 dn = (nA.xy + nB.xy * .6) * pQ.y;
            if (pJetN > .5) { vec2 q = vWP.xz - pJet.xy; float ang = atan(q.y, q.x), st = 6.2831853 / pJetN, a0 = floor(ang / st + .5) * st; vec2 u = vec2(cos(a0), sin(a0));
              for (int j = 0; j < 2; j++) { float rr = j == 0 ? pJet.z : pJet.w; vec2 d = q - u * rr; float L = length(d);
                float env = exp(-L * 2.4) * smoothstep(.02, .12, L); dn += d / (L + 1e-3) * sin(L * 16. - wT * 7.5 + float(j) * 1.7) * env * .16;
                float wob = texture2D(tWN, vWP.xz * 1.7 + vec2(wT * .4, -wT * .3)).b;
                pFoam += (1. - smoothstep(.05, .2 + .12 * wob, L)) * (j == 0 ? .8 : .3) + (1. - smoothstep(0., .1, abs(L - fract(wT * .9 + float(j) * .5) * .8))) * env * .35;
                if (j == 1) pSpot += exp(-L * L * 1.6); } }
            if (pFall.z > 0.) { float L = length(vWP.xz - pFall.xy) - pFall.z; float aL = abs(L); vec2 rd = normalize(vWP.xz - pFall.xy + 1e-4);
              dn += rd * sin(aL * 9. - wT * 6.) * exp(-aL * 1.1) * .2; float wob = texture2D(tWN, vWP.xz * .9 + vec2(wT * .25, wT * .2)).g;
              pFoam += (1. - smoothstep(.1, .9 + .6 * wob, aL)) * .9; }
            pFoam = clamp(pFoam, 0., 1.);
            pN = normalize(vec3(dn.x, 1., dn.y)); normal = normalize((viewMatrix * vec4(pN, 0.)).xyz); }`)
        .replace('#include <emissivemap_fragment>', String.raw`#include <emissivemap_fragment>
          { float wm = pQ.w > .5 ? clamp((diffuseColor.b - diffuseColor.g * .7) * 6., 0., 1.) : 1.;
            vec3 V = normalize(cameraPosition - vWP); float cv = clamp(dot(V, pN), 0., 1.), cs = max(cv, .22);
            float Fr = .02 + .98 * pow(1. - cv, 5.);
            float dep = pP.x, path = dep / cs;
            vec2 bp = vWP.xz - pN.xz * dep * 1.1 - V.xz / cs * dep * .3;
            float mott = texture2D(tWN, bp * .17).b;
            vec3 bot = pBot * (.75 + .5 * mott);
            if (pP.w > 0.) { vec2 fg = abs(fract(bp / pP.w) - .5); bot *= 1. - .32 * smoothstep(.43, .48, max(fg.x, fg.y)); }
            float c1 = texture2D(tWN, bp / 1.7 + vec2(wT * .03, wT * .018)).g, c2 = texture2D(tWN, bp / 1.15 - vec2(wT * .022, wT * .034)).b;
            float ca = pow(smoothstep(.3, 1., c1 * c2 * 2.3), 2.2);
            float vis = exp(-path * pP.y);
            vec3 lit = vec3(pP.z) + pUL * (.35 + .65 * pSpot) * (pJetN > .5 ? pSpot : 1.);
            vec3 floorC = bot * lit * (1. + ca * pQ.z * 2.2);
            vec3 body = pDeep * (.6 + .4 * vis) + pUL * .08 * (1. - vis);
            totalEmissiveRadiance += wm * (1. - Fr) * mix(body, floorC, vis);
            diffuseColor.rgb = mix(diffuseColor.rgb, pQ.w > .5 ? diffuseColor.rgb * .08 : diffuseColor.rgb, wm);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .82, .84), pFoam * .85 * wm);
            roughnessFactor = mix(roughnessFactor, .75, pFoam * wm);
            totalEmissiveRadiance += vec3(.05, .055, .06) * pFoam * wm; }`);
    };
    return m;
  }
  // 물 반사용 환경맵: 광장 분수 자리에서 큐브 카메라로 한 번만 찍어(128px) PMREM → 모든 연못 · 분수 · 수영장 재질에 씀
  function sgWaterEnv() {
    try {
      const P = SGL.plaza, rt = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType }), cam = new T.CubeCamera(0.4, 900, rt);
      cam.position.set(P.x, 1.1, P.z); scene.add(cam);
      const hid = []; scene.traverse((o) => { if ((o.isMesh || o.isPoints) && o.visible && (o.material?.userData?.pondU || /^t7-fountain|^t7-(merlion|jewel)-(splash|mist)/.test(o.name))) { o.visible = false; hid.push(o); } });
      const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      cam.update(renderer, scene);
      renderer.shadowMap.autoUpdate = au; for (const o of hid) o.visible = true; scene.remove(cam);
      const pm = new T.PMREMGenerator(renderer), env = pm.fromCubemap(rt.texture).texture; pm.dispose(); rt.dispose();
      sgPondMat.env = env; for (const m of sgPondMat.all || []) { m.envMap = env; m.needsUpdate = true; }
    } catch (e) { console.warn('[theme7] water env', e); }
  }
  function sgWaterUp() {
    const set = (name, o) => { let n = 0; scene.traverse((m) => { if (m.isMesh && m.name === name) { const old = m.material; m.material = sgPondMat({ ...o, map: o.keepMap ? old.map : null }); n++; } }); return n; };
    const wpos = (name) => { const f = scene.getObjectByName(name); if (!f) return null; const v = new T.Vector3(), s = new T.Vector3(); f.getWorldPosition(v); f.getWorldScale(s); return { v, s, f }; };
    const jf = wpos('t7-jewel-fall');
    const r = {
      jewel: set('t7-jewel-pool', { deep: 0x031a22, bot: 0x2a3234, depth: 1.1, abs: 1.0, lum: 0.05, tile: 0.5, ul: 0x6fb4c4, amp: 0.1, caus: 0.7, fall: jf ? { x: jf.v.x, z: jf.v.z, r: jf.f.geometry.parameters.radiusBottom * jf.s.x } : null }),
      globe: set('t7-globe-pool', { deep: 0x03141a, bot: 0x3a4244, depth: 0.6, abs: 1.2, lum: 0.06, tile: 0.3, ul: 0x4a7f8a, scale: 1.4 }),
      raffles: set('t7-raffles-water', { deep: 0x031015, bot: 0x5a564e, depth: 0.35, abs: 1.6, lum: 0.06, scale: 1.8, amp: 0.06 }), raffles2: set('t7-raffles-water2', { deep: 0x031015, bot: 0x5a564e, depth: 0.2, abs: 1.6, lum: 0.07, scale: 2.4, amp: 0.07 }),
      ship: set('t7-ship-pool', { deep: 0x032836, bot: 0x8fb8c2, depth: 1.4, abs: 0.55, lum: 0.07, tile: 0.25, ul: 0x58c8e0, scale: 1.0, amp: 0.05 }),
      mbs: set('t7-mbs-pool', { deep: 0x032836, bot: 0x8fb8c2, depth: 1.2, abs: 0.6, lum: 0.07, tile: 0.25, ul: 0x58c8e0, amp: 0.05 }),
      ossuary: set('t6-karesansui', { keepMap: true, mask: true, deep: 0x020d12, bot: 0x30383a, depth: 0.4, abs: 1.4, lum: 0.05, scale: 2.0 }),
    };
    // 광장 분수 수반: 얕은 슬레이트 타일 바닥 + 물줄기 12개 (노즐 반지름 3.6 · 떨어지는 곳 1.85) 파문 · 거품 · 노즐 아래 은은한 수중등
    let pl = 0; scene.traverse((m) => { if (m.isMesh && m.material === M.water && m.geometry.type === 'CylinderGeometry') { const v = new T.Vector3(); m.getWorldPosition(v); m.material = sgPondMat({ deep: 0x03202a, bot: 0x2a3a3e, depth: 0.45, abs: 1.25, lum: 0.045, tile: 0.22, ul: 0xd8c4a0, amp: 0.05, caus: 0.7, jet: { x: v.x, z: v.z, land: 1.85, noz: 3.6, n: 12 } }); pl++; } });
    // 수면 위에 얹혀 있던 하늘색 · 주황 빛 원판(만화 같은 발광)은 끄고, 수중등은 물 재질 안에서 바닥을 비춤
    scene.traverse((o) => { if (o.name === 't7-fountain-light') o.visible = false; if (o.name === 't7-fountain-glow' && o.material) { o.material.color.setHex(0xffe2b8); o.material.opacity = 0.16; } });
    r.plaza = pl; LAY.water2 = r;
    // 연꽃 못(바깥 링)도 같은 재질로 (어둡고 탁한 못)
    // 한 번만 환경맵 굽기 (장면이 다 그려진 뒤 몇 프레임 지나서)
    let fr = 0; TICKS.push(() => { if (fr < 0) return; if (++fr > 12) { fr = -1; sgWaterEnv(); } });
  }
  function sgSkyline() {
    const g0 = new T.PlaneGeometry(2600, 560); g0.rotateX(-Math.PI / 2); const gm = new T.Mesh(g0, M.cityGround); gm.position.set(0, -0.35, -600); gm.name = 't7-far-shore'; scene.add(gm);
    const list = [], q = new T.Quaternion(), m4 = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    const PAL = [0x6e7a88, 0x8a8e96, 0x5c6672, 0x7d8a8e, 0x4a5462, 0x9aa4b0, 0x3a4250];
    for (let gx = -900; gx <= 900; gx += 24) for (let gz = -340; gz >= -860; gz -= 26) {
      const x = gx + (rnd() - 0.5) * 9, z = gz + (rnd() - 0.5) * 9, cbd = Math.exp(-Math.pow((x + 60) / 260, 2)) * Math.exp(-Math.pow((z + 420) / 160, 2));
      if (rnd() < 0.25 - cbd * 0.2) continue;
      const h = 14 + rnd() * 40 + cbd * (90 + rnd() * 160) + (rnd() < 0.06 ? 60 + rnd() * 80 : 0);
      const w = 12 + rnd() * 14, d = 12 + rnd() * 14; list.push([x, z, w, d, h, PAL[Math.floor(rnd() * PAL.length)]]);
      if (h > 120 && rnd() < 0.5) list.push([x, z, w * 0.6, d * 0.6, h + 12 + rnd() * 30, PAL[Math.floor(rnd() * PAL.length)]]);
    }
    void [q, m4, v, s, c];
    const lux = sgLuxCity(list, 't7-skyline'), red = lux.reds;
    const p = red.length ? glowPoints(red, 9, scene, 't7-skyline-red') : null; if (p) p.material.color.setHex(0xff5a4a);
    LAY.skyline = list.length;
  }
  function sgBay() {
    const z0 = C.bounds.z0, zq = RIV.z1, t0 = [1, 0];
    granB.quad([-PER_X, 0.024, -106], [PER_X, 0.024, -106], [PER_X, 0.024, zq], [-PER_X, 0.024, zq], [0, 1, 0]);
    stoneB.quad([HOLE_C.x0, -2.4, zq], [HOLE_C.x1, -2.4, zq], [HOLE_C.x1, 0.03, zq], [HOLE_C.x0, 0.03, zq], [0, 0, -1]);
    for (let x = -PER_X + 1; x <= PER_X - 1; x += 2.4) ironB.box([x, 0, z0 - 0.4], t0, 0.08, 0.08, 1.05, 0);
    ironB.box([0, 0, z0 - 0.4], t0, PER_X * 2 - 2, 0.1, 0.08, 0.98); ironB.box([0, 0, z0 - 0.4], t0, PER_X * 2 - 2, 0.05, 0.05, 0.5);
    for (let x = -96; x <= 96; x += 12) if (Math.abs(x) > 6) sgLamp(x, z0 + 1.0, 1.0, 0, false);
    for (let x = -88; x <= 88; x += 16) { woodB.box([x, 0, z0 + 3.2], t0, 2.2, 0.55, 0.08, 0.45); woodB.box([x, 0, z0 + 3.45], t0, 2.2, 0.08, 0.5, 0.5); ironB.box([x - 0.9, 0, z0 + 3.2], t0, 0.08, 0.5, 0.45, 0); ironB.box([x + 0.9, 0, z0 + 3.2], t0, 0.08, 0.5, 0.45, 0); obs(x - 1.15, x + 1.15, z0 + 2.9, z0 + 3.5, 1.0); }
    for (const x of [-70, -59, -48]) kura(x, -110.5, 8.5, 6.2, 5.6);
    for (const x of [49, 60]) kura(x, -110.5, 8.5, 6.2, 5.6);
    for (let x = -100; x <= 100; x += 8) if (Math.abs(x) > 8 && !(x > -76 && x < -42) && !(x > 43 && x < 66)) PALMS.push([x, 0, -107.8, 1.05]);
    sgBayHotel(); sgSkyline();
    signPost(-14, -110, 0, 'seaside');
  }

  // ---------- 바깥 둘레 (돌 성벽 자리): 화강암 둑 + 생울타리 + 흰 기둥 · 가로등, 남쪽 쇠 대문 ----------
  function sgPerimeter() {
    const H = 3.4, bi = C.bounds.x1, bz = C.bounds.z1, t0 = [1, 0];
    const bank = (x0, x1, z0, z1) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, vert = Math.abs(x1 - x0) < Math.abs(z1 - z0), L = vert ? Math.abs(z1 - z0) : Math.abs(x1 - x0), W = vert ? Math.abs(x1 - x0) : Math.abs(z1 - z0), t = vert ? [0, 1] : t0;
      stoneB.box([cx, 0, cz], t, L, W, 3.6, -2.6); hedgeB.box([cx, 0, cz], t, L, W - 1.2, 2.4, 1.0);
      const n = Math.max(1, Math.round(L / 9)); for (let k = 0; k <= n; k++) { const u = -L / 2 + (k * L) / n, x = vert ? cx : cx + u, z = vert ? cz + u : cz; plasterB.box([x, 0, z], t0, 0.9, 0.9, 3.0, 1.0); plasterB.box([x, 0, z], t0, 1.1, 1.1, 0.24, 4.0); LAMPS.push([x, 4.5, z, 0.24]); glowPts.push(x, 4.5, z); } };
    bank(-bi, -PER_X - WO, PER_Z0, PER_Z1 + WO); bank(bi, PER_X + WO, PER_Z0, PER_Z1 + WO); bank(-bi, bi, bz, PER_Z1 + WO);
    obs(-PER_X - WO - 1, -bi, PER_Z0 - 6, PER_Z1 + WO, H + 4); obs(bi, PER_X + WO + 1, PER_Z0 - 6, PER_Z1 + WO, H + 4);
    obs(-PER_X - WO, PER_X + WO, bz, PER_Z1 + WO + 1, H + 4);
    LAY.towers = [];
    // 남쪽 대문 (닫힘): 흰 문기둥 + 쇠창살
    { const fz = bz + 0.3; for (const s of [-1, 1]) { plasterB.box([s * 4.0, 0, fz], t0, 1.4, 1.4, 5.2, 0); plasterB.box([s * 4.0, 0, fz], t0, 1.7, 1.7, 0.3, 5.2); LAMPS.push([s * 4.0, 5.85, fz, 0.32]); glowPts.push(s * 4.0, 5.85, fz); }
      for (let x = -3.2; x <= 3.2; x += 0.24) ironB.box([x, 0, fz], t0, 0.05, 0.05, 3.6 + 0.6 * Math.cos((x / 3.3) * Math.PI / 2), 0);
      for (const y of [0.4, 1.8, 3.2]) ironB.box([0, 0, fz], t0, 6.6, 0.08, 0.08, y); }
    // 바깥 운하 (서 · 남 · 동)
    const lvl = -1.0, strips = [[-OMX - OM.w, -OMX, RIV.z1, OMZ + OM.w], [OMX, OMX + OM.w, RIV.z1, OMZ + OM.w], [-OMX, OMX, OMZ, OMZ + OM.w]];
    for (const [x0, x1, z0, z1] of strips) { const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); const m = meshAdd(g, M.water, (x0 + x1) / 2, lvl, (z0 + z1) / 2, scene, false); m.name = 't5-omoat'; HOLES.push({ x0, x1, z0, z1 }); }
    concB.quad([-OMX - OM.w, -2.6, RIV.z1], [-OMX - OM.w, -2.6, OMZ + OM.w], [-OMX - OM.w, -0.05, OMZ + OM.w], [-OMX - OM.w, -0.05, RIV.z1], [1, 0, 0]);
    concB.quad([OMX + OM.w, -2.6, RIV.z1], [OMX + OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -0.05, OMZ + OM.w], [OMX + OM.w, -0.05, RIV.z1], [-1, 0, 0]);
    concB.quad([-OMX - OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -2.6, OMZ + OM.w], [OMX + OM.w, -0.05, OMZ + OM.w], [-OMX - OM.w, -0.05, OMZ + OM.w], [0, 0, -1]);
  }

  // ---------- 야자수 (코드로 만든 나무): 휜 줄기 + 깃꼴 잎 ----------
  function palmTree() {
    // 2026-12-13 고급화: 굵은 밑동 + 10각 휜 줄기 + 초록 새순 기둥 + 위 · 아래 두 겹 깃꼴 잎(아래 잎은 더 늘어짐) + 코코넛 송이
    const R = treeRng(4411), W = geoBuf(), F = geoBuf(), H = 8.6;
    tubeB(W, [[0, -0.1, 0], [0.04, 0.45, 0], [0.12, H * 0.3, 0.02], [0.28, H * 0.55, 0.05], [0.46, H * 0.8, 0.1], [0.62, H, 0.12]], 0.36, 0.15, 10);
    tubeB(W, [[0.62, H - 0.15, 0.12], [0.64, H + 0.45, 0.12], [0.65, H + 0.75, 0.12]], 0.2, 0.1, 10);
    const top = [0.64, H + 0.35, 0.12];
    const frond = (a, L, up, drop, wid, seg) => {
      const ca = Math.cos(a), sa = Math.sin(a), sd = [-sa, 0, ca], tw = (R() - 0.5) * 0.5;
      for (const side of [-1, 1]) {
        const b0 = F.P.length / 3;
        for (let k = 0; k <= seg; k++) {
          const t = k / seg, w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.03 + 0.03)), 0.55) * (1 - 0.25 * t), droop = up * Math.sin(t * Math.PI * 0.55) - drop * t * t;
          const c = [top[0] + ca * L * t, top[1] + droop, top[2] + sa * L * t], fold = (0.3 + 0.15 * t) * w, tws = side * tw * t;
          const e = [c[0] + sd[0] * w * side, c[1] - fold + tws, c[2] + sd[2] * w * side], n = TV.nrm([-ca * 0.2 + sd[0] * side * 0.45, 1, -sa * 0.2 + sd[2] * side * 0.45]);
          F.P.push(...c, ...e); F.N.push(...n, ...n); F.U.push(0.5, t, side > 0 ? 1 : 0, t);
        }
        for (let k = 0; k < seg; k++) { const q = b0 + k * 2; F.I.push(q, q + 1, q + 3, q, q + 3, q + 2); }
      }
    };
    for (let i = 0; i < 8; i++) frond((i / 8) * Math.PI * 2 + R() * 0.35, 3.2 + R() * 0.8, 1.2 + R() * 0.6, 1.9, 0.7, 9);
    for (let i = 0; i < 7; i++) frond(((i + 0.5) / 7) * Math.PI * 2 + R() * 0.35, 3.6 + R() * 0.9, 0.35 + R() * 0.4, 2.7, 0.72, 9);
    const nuts = []; for (let k = 0; k < 6; k++) { const a = k * 1.05 + R() * 0.4, g = new T.SphereGeometry(0.15 + R() * 0.03, 8, 6); g.scale(1, 1.12, 1); g.translate(top[0] + Math.cos(a) * 0.26, H + 0.05 - R() * 0.25, top[2] + Math.sin(a) * 0.26); nuts.push(g); }
    return [geoOf(W), geoOf(F), mergeSimple(nuts)];
  }
  function palmBuild() {
    const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    const [pw, pf, pn] = palmTree();
    const mhK = MEMORIAL_HALLS.SG.map(({ door: [dx, dz, ry] }) => [dx + Math.sin(ry) * 2, dz + Math.cos(ry) * 2, 3]); // (2026-12-22) 추모관 금빛 대문 앞에는 야자수 없음 (마리나 베이 문을 줄기가 뚫던 것)
    LAY.keepOut = (LAY.keepOut || []).concat(mhK);
    for (let i = CIRC.length - 1; i >= 0; i--) { const c = CIRC[i]; if (c[2] === 0.35 && c[3] === 3 && mhK.some(([kx, kz, kr]) => Math.hypot(c[0] - kx, c[1] - kz) < kr + 2)) CIRC.splice(i, 1); } // 빼는 나무의 줄기 충돌(circ 0.35)도 지움
    pf.computeBoundingBox(); const bb = pf.boundingBox, rP = Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z) * 0.8;
    if (LAY.keepOut) for (let i = PALMS.length - 1; i >= 0; i--) { const [x, , z] = PALMS[i]; if (LAY.keepOut.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + rP * 0.85)) PALMS.splice(i, 1); }
    { const res = treeClear(PALMS.map((t) => t.slice()), rP, 3.5, 9); LAY.palmClear = [PALMS.length, res.shr, res.drop, res.mv]; PALMS.length = 0; for (const t of res.out) PALMS.push(t); }
    const mats = PALMS.map(([x, y, z, s]) => { e.set(0, rnd() * 6.283, 0); q.setFromEuler(e); v.set(x, y, z); const k = s * (0.85 + rnd() * 0.3); sc.set(k, k * (0.85 + rnd() * 0.35), k); return new T.Matrix4().compose(v, q, sc); });
    const bt = palmBarkTex(); bt.repeat.set(1, 4);
    const barkM = new T.MeshStandardMaterial({ map: bt, roughness: 0.95 });
    const fM = swayMat(new T.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85, color: 0xd8f0c0, emissive: 0x0a1a08, emissiveIntensity: 0.6 }), 'palm', '.02');
    const tint = (c) => { const h = 0.85 + rnd() * 0.25; c.setRGB(h * 0.95, h, h * 0.9); };
    const nutM = new T.MeshStandardMaterial({ color: 0x6b6a2a, roughness: 0.6, emissive: 0x141404, emissiveIntensity: 0.5 });
    treeKind('palm', mats, [[pw, barkM], [pf, fM], [pn, nutM]], 0x2a4a2a, 70, 220, tint);
    LAY.palms = PALMS.length;
    // 야자 밑동 은은한 빛 (밤 정원 조명)
    const up = []; for (const [x, y, z] of PALMS) if (rnd() < 0.35) up.push(x + 0.3, y + 0.25, z + 0.3);
    const p = glowPoints(up, 1.2, scene, 't7-palm-uplight'); if (p) p.material.color.setHex(0xffe2a8);
  }

  // ---------- 마무리: 새 재질 덩어리 · 가로등 유리구 · 애니메이션 ----------
  // ---------- 화단 실사화 (2026-12-17 태현님 요청 "전체적인 화단 퀄리티 실사급으로") ----------
  // 꽃 · 잎 = 캔버스로 그린 아틀라스 1장(4×4칸, 휴대폰은 절반 크기) → 교차 카드(세 장 60°) InstancedMesh, 구역마다 1개
  //   꽃: 부겐빌레아(자홍 · 산호) · 호접란 · 덴드로비움 · 헬리코니아 · 익소라 · 히비스커스 (+ 봉오리 · 시든 꽃)
  //   잎: 크로톤 · 몬스테라 · 열대 넓은 잎 · 고사리 · 브로멜리아드 · 덮개 잎 · 난초 잎 · 칼라디움
  //   바람에 살짝 흔들림(정점) · 아랫잎 어둡게 · 꽃잎 은은한 빛 · 거리별 정리(작은 꽃 30m → 중간 잎 60m → 큰 잎 덩어리 110m), 그림자는 받기만
  // 흙 = 바크 멀칭 텍스처 1장(테두리보다 낮게, 멀리서는 잎 · 꽃 색 패치로 바뀜) · 테두리 = 화강암 연석 / 돌 화분 / 남색 기단 화단 금 테
  function sgFloraTex(S) {
    return canvasTex(S * 4, S * 4, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      const R = sgRng(4417), k = S / 256, rr = (a, b) => a + R() * (b - a), PI = Math.PI;
      const cell = (i, fn) => { g.save(); g.translate((i % 4) * S, Math.floor(i / 4) * S); g.scale(k, k); g.beginPath(); g.rect(3, 3, 250, 250); g.clip(); fn(); g.restore(); };
      const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
      // 잎 한 장: 밑동 (x, y) → 각도 a 방향, 길이 L · 폭 w, 색 c0 → c1, 잎맥
      const leaf = (x, y, a, L, w, c0, c1, vein = 'rgba(215,235,180,.4)', side = true) => {
        g.save(); g.translate(x, y); g.rotate(a);
        const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.22, -w, L * 0.72, -w * 0.95, L, 0); g.bezierCurveTo(L * 0.72, w * 0.95, L * 0.22, w, 0, 0); g.fill();
        g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(L * 0.1, -w * 0.15); g.bezierCurveTo(L * 0.3, -w * 0.8, L * 0.7, -w * 0.7, L * 0.95, -w * 0.05); g.lineTo(L * 0.1, -w * 0.15); g.fill();
        if (vein) { g.strokeStyle = vein; g.lineWidth = Math.max(0.8, w * 0.1); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.95, 0); g.stroke();
          if (side) { g.lineWidth = Math.max(0.5, w * 0.045); for (let t = 0.16; t < 0.86; t += 0.13) { g.beginPath(); g.moveTo(L * t, 0); g.quadraticCurveTo(L * (t + 0.05), -w * 0.4, L * (t + 0.12), -w * 0.7); g.moveTo(L * t, 0); g.quadraticCurveTo(L * (t + 0.05), w * 0.4, L * (t + 0.12), w * 0.7); g.stroke(); } } }
        g.restore(); };
      const stem = (c, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
      const inMound = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      // 0 · 1: 부겐빌레아 (얇은 가지 + 잎 + 세 장 꽃받침 송이 · 가운데 작은 흰 꽃)
      const bougain = (hue, lit) => {
        for (let b = 0; b < 8; b++) { const a = -PI / 2 + rr(-1.0, 1.0), L = rr(120, 215), x1 = 128 + Math.cos(a) * L, y1 = 256 + Math.sin(a) * L;
          stem('#5b3b25', 2.4, 128 + rr(-12, 12), 256, 128 + Math.cos(a) * L * 0.45 + rr(-25, 25), 256 + Math.sin(a) * L * 0.55, x1, y1);
          for (let q = 0; q < 4; q++) { const t = rr(0.25, 0.9); leaf(128 + (x1 - 128) * t, 256 + (y1 - 256) * t, a + rr(-1.3, 1.3), rr(16, 28), rr(6, 10), '#2c5a27', '#5f9140'); } }
        for (let c = 0; c < 44; c++) { let cx, cy; do { cx = rr(22, 234); cy = rr(14, 196); } while (!inMound(cx, cy, 128, 112, 108, 100));
          const base = rr(0, 2 * PI), L0 = lit + rr(-10, 8), s = rr(0.8, 1.2);
          for (let j = 0; j < 3; j++) { const a = base + j * 2.094 + rr(-0.2, 0.2); g.save(); g.translate(cx, cy); g.rotate(a); g.scale(s, s);
            const gr = g.createLinearGradient(0, 0, 0, -18); gr.addColorStop(0, hsl(hue, 80, L0 - 14)); gr.addColorStop(1, hsl(hue + 4, 92, L0 + 6)); g.fillStyle = gr;
            g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-12, -6, -11, -17, -3, -19); g.quadraticCurveTo(0, -16, 3, -19); g.bezierCurveTo(11, -17, 12, -6, 0, 0); g.fill();
            g.strokeStyle = hsl(hue, 70, L0 - 22, 0.55); g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -15); g.moveTo(0, -6); g.lineTo(-6, -13); g.moveTo(0, -6); g.lineTo(6, -13); g.stroke(); g.restore(); }
          g.fillStyle = '#f6efd8'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(cx + rr(-2, 2), cy + rr(-2, 2), 1.4, 0, 7); g.fill(); } } };
      cell(0, () => bougain(322, 52));
      cell(1, () => bougain(14, 60));
      // 2: 호접란 (굽은 꽃대 + 흰 꽃 · 분홍 입술 + 끝 봉오리)
      const moth = (x, y, s, rot, pet, lip) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
        const pg = (rx, ry) => { const gr = g.createRadialGradient(0, -ry * 0.4, 1, 0, -ry, ry * 1.3); gr.addColorStop(0, pet[0]); gr.addColorStop(1, pet[1]); return gr; };
        for (const a of [0, 2.3, -2.3]) { g.save(); g.rotate(a); g.fillStyle = pg(5, 12); g.beginPath(); g.ellipse(0, -11, 5.5, 11, 0, 0, 7); g.fill(); g.restore(); }
        for (const a of [-1.25, 1.25]) { g.save(); g.rotate(a); g.fillStyle = pg(11, 13); g.beginPath(); g.ellipse(0, -12, 11, 12.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,90,150,.25)'; g.lineWidth = 0.6; for (let v = -6; v <= 6; v += 3) { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(v, -12, v * 1.3, -22); g.stroke(); } g.restore(); }
        g.fillStyle = lip; g.beginPath(); g.ellipse(0, 6, 4.2, 6.5, 0, 0, 7); g.fill(); g.fillStyle = '#f2c24a'; g.beginPath(); g.arc(0, -1, 2.2, 0, 7); g.fill(); g.restore(); };
      cell(2, () => {
        for (const [x0, cx, cy, x1, y1] of [[120, 92, 70, 214, 86], [136, 168, 120, 52, 128]]) {
          stem('#3f5a2a', 2.6, x0, 256, cx, cy, x1, y1);
          for (let i = 0; i < 6; i++) { const t = 0.45 + i * 0.105, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * 256 + 2 * u * t * cy + t * t * y1;
            if (i < 4) moth(x, y + 10, 1.25 - i * 0.12, rr(-0.3, 0.3), ['#fffafc', '#f4d6e6'], '#c8327a');
            else { g.fillStyle = i === 4 ? '#e9d4c6' : '#a8b87a'; g.beginPath(); g.ellipse(x, y + 4, 5 - (i - 4) * 1.5, 7 - (i - 4) * 2, 0.5, 0, 7); g.fill(); } } } });
      // 3: 덴드로비움 (곧은 꽃대 · 보라 꽃 · 흰 목)
      cell(3, () => {
        for (const [x0, lean] of [[106, -0.25], [150, 0.22], [128, 0.02]]) { const x1 = x0 + Math.sin(lean) * 210, y1 = 256 - Math.cos(lean) * 210; stem('#4b6a30', 2.4, x0, 256, x0 + (x1 - x0) * 0.4, 150, x1, y1);
          for (let i = 0; i < 7; i++) { const t = 0.38 + i * 0.09, x = x0 + (x1 - x0) * t + (i % 2 ? 12 : -12), y = 256 + (y1 - 256) * t;
            g.save(); g.translate(x, y); g.rotate(rr(-0.4, 0.4)); const s = 1.05 - i * 0.07; g.scale(s, s);
            for (let p = 0; p < 5; p++) { g.save(); g.rotate(p * 1.2566); const gr = g.createLinearGradient(0, 0, 0, -16); gr.addColorStop(0, '#f6eaf6'); gr.addColorStop(0.35, '#b85ad0'); gr.addColorStop(1, '#7a2a9a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -9, 5, 9.5, 0, 0, 7); g.fill(); g.restore(); }
            g.fillStyle = '#5a1a72'; g.beginPath(); g.ellipse(0, 4, 4, 5, 0, 0, 7); g.fill(); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); g.restore(); } } });
      // 4: 헬리코니아 (긴 노 모양 잎 + 위로 선 붉은 꽃받침 · 노란 끝 · 초록 테)
      cell(4, () => {
        for (const [a, L] of [[-2.05, 200], [-1.15, 210], [-1.75, 230], [-1.4, 190]]) { leaf(128 + Math.cos(a) * 30, 256, a, L, 22, '#1f4d22', '#4f8a3a', 'rgba(230,220,120,.5)'); }
        for (const [x0, lean] of [[118, -0.08], [146, 0.12]]) { const top = 40 + rr(0, 20); stem('#3a5a22', 4, x0, 256, x0, 160, x0 + lean * 120, top);
          for (let i = 0; i < 6; i++) { const t = 0.42 + i * 0.1, x = x0 + lean * 120 * t, y = 256 + (top - 256) * t, s = i % 2 ? 1 : -1;
            g.save(); g.translate(x, y); g.rotate(s * (0.95 - i * 0.06)); g.scale(1 - i * 0.07, 1 - i * 0.07);
            const gr = g.createLinearGradient(0, 0, 0, -44); gr.addColorStop(0, '#9a1410'); gr.addColorStop(0.55, '#e0301e'); gr.addColorStop(0.85, '#f0b030'); gr.addColorStop(1, '#f6d24a'); g.fillStyle = gr;
            g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-16, -22, -2, -44); g.quadraticCurveTo(8, -20, 4, 0); g.fill(); g.strokeStyle = '#4a8a2a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-16, -22, -2, -44); g.stroke(); g.restore(); } } });
      // 5: 익소라 (짙은 윤기 잎 + 작은 네 잎 꽃이 모인 꽃송이)
      cell(5, () => {
        for (let i = 0; i < 26; i++) { const a = -PI / 2 + rr(-1.4, 1.4), d = rr(10, 120); leaf(128 + Math.cos(a) * d * 0.4, 256 - rr(0, 70), a + rr(-0.5, 0.5), rr(30, 46), rr(10, 14), '#163c1c', '#3c6e2e'); }
        for (const [hx, hy, hr] of [[86, 96, 30], [150, 70, 34], [190, 124, 26], [118, 148, 24], [60, 150, 20]]) {
          for (let i = 0; i < 46; i++) { const a = rr(0, 2 * PI), d = Math.sqrt(R()) * hr, x = hx + Math.cos(a) * d, y = hy + Math.sin(a) * d * 0.8, l = rr(40, 58);
            g.save(); g.translate(x, y); g.rotate(rr(0, PI)); g.fillStyle = hsl(rr(4, 16), 88, l); for (let p = 0; p < 4; p++) { g.rotate(PI / 2); g.beginPath(); g.ellipse(0, -3.2, 1.8, 3.2, 0, 0, 7); g.fill(); } g.fillStyle = hsl(40, 90, 70); g.beginPath(); g.arc(0, 0, 0.8, 0, 7); g.fill(); g.restore(); } } });
      // 6: 히비스커스 (큰 붉은 꽃 + 수술대 + 봉오리 + 잎)
      cell(6, () => {
        for (let i = 0; i < 12; i++) { const a = -PI / 2 + rr(-1.5, 1.5); leaf(128 + rr(-20, 20), 256 - rr(0, 90), a, rr(40, 60), rr(15, 20), '#1d4a20', '#48803a'); }
        const fx = 120, fy = 104; for (let p = 0; p < 5; p++) { g.save(); g.translate(fx, fy); g.rotate(p * 1.2566 + 0.3); const gr = g.createRadialGradient(0, 0, 2, 0, -24, 40); gr.addColorStop(0, '#5a0410'); gr.addColorStop(0.28, '#b8101e'); gr.addColorStop(0.8, '#e8243a'); gr.addColorStop(1, '#f45a6a'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -14, -30, -46, -4, -50); g.quadraticCurveTo(0, -46, 6, -50); g.bezierCurveTo(32, -44, 28, -12, 0, 0); g.fill(); g.strokeStyle = 'rgba(120,0,20,.3)'; g.lineWidth = 0.8; for (let v = -14; v <= 14; v += 5) { g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(v * 0.6, -26, v, -46); g.stroke(); } g.restore(); }
        stem('#d4602a', 3, fx, fy, fx + 22, fy - 18, fx + 40, fy - 40); g.fillStyle = '#f6c840'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(fx + 30 + rr(-6, 10), fy - 34 + rr(-8, 4), 1.8, 0, 7); g.fill(); }
        for (const [bx, by, a] of [[196, 70, 0.5], [54, 66, -0.6]]) { stem('#3a5a22', 2, bx - 20 * Math.sin(a), by + 60, bx, by + 30, bx, by); g.save(); g.translate(bx, by); g.rotate(a); g.fillStyle = '#5a8a32'; g.beginPath(); g.ellipse(0, 0, 6, 14, 0, 0, 7); g.fill(); g.fillStyle = '#d21e32'; g.beginPath(); g.ellipse(0, -10, 3.5, 6, 0, 0, 7); g.fill(); g.restore(); } });
      // 7: 봉오리 · 시든 꽃 · 떨어진 꽃잎 (꽃 사이 섞음)
      cell(7, () => {
        for (let i = 0; i < 6; i++) { const x0 = 40 + i * 34 + rr(-8, 8), top = rr(60, 170), xe = x0 + rr(-25, 25); stem('#4a5a2c', 1.8, x0, 256, (x0 + xe) / 2, (256 + top) / 2, xe, top);
          g.save(); g.translate(xe, top); g.rotate(rr(-0.5, 0.5));
          if (i % 3 === 0) { for (let p = 0; p < 4; p++) { g.save(); g.rotate(rr(-1.4, 1.4)); g.fillStyle = hsl(rr(10, 30), 40, rr(22, 34)); g.beginPath(); g.ellipse(0, 7, 4, 9, 0.4, 0, 7); g.fill(); g.restore(); } }
          else if (i % 3 === 1) { g.fillStyle = '#6e8f3a'; g.beginPath(); g.ellipse(0, 0, 5, 11, 0, 0, 7); g.fill(); g.fillStyle = hsl(330, 60, 55); g.beginPath(); g.ellipse(0, -7, 3, 5, 0, 0, 7); g.fill(); }
          else { g.fillStyle = hsl(320, 35, 40); for (let p = 0; p < 3; p++) { g.rotate(2.09); g.beginPath(); g.ellipse(0, -6, 4, 7, 0.3, 0, 7); g.fill(); } } g.restore(); }
        for (let i = 0; i < 10; i++) { g.fillStyle = hsl(rr(300, 340), 50, rr(35, 55)); g.beginPath(); g.ellipse(rr(20, 236), rr(236, 252), 4, 2, rr(0, 3), 0, 7); g.fill(); } });
      // 8: 크로톤 (길쭉한 잎 · 노랑/주황/빨강 잎맥과 무늬)
      cell(8, () => {
        for (let i = 0; i < 11; i++) { const a = -PI / 2 + (i / 10 - 0.5) * 2.4 + rr(-0.12, 0.12), L = rr(110, 175), w = rr(17, 24), x = 128 + rr(-8, 8), y = 256;
          const pal = [['#1f4a1e', '#3f7a2a', '#f2c23a'], ['#6a2a12', '#c8401e', '#f4b030'], ['#2a4a16', '#d4a020', '#f8e070'], ['#4a1a1a', '#a02030', '#f08040']][i % 4];
          leaf(x, y, a, L, w, pal[0], pal[1], pal[2]);
          g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pal[2]; for (let s = 0; s < 9; s++) { g.globalAlpha = 0.55; g.beginPath(); g.ellipse(rr(0.2, 0.85) * L, rr(-0.4, 0.4) * w, rr(2, 5), rr(1.5, 3), rr(0, 3), 0, 7); g.fill(); } g.globalAlpha = 1; g.restore(); } });
      // 9: 몬스테라 (갈라진 큰 잎 · 구멍)
      cell(9, () => {
        for (const [x, y, a, s] of [[70, 120, -0.5, 1.0], [176, 104, 0.45, 1.05], [124, 60, 0.05, 0.9]]) {
          stem('#2f5a26', 4, 128, 256, (128 + x) / 2, 200, x, y + 30);
          g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
          const gr = g.createRadialGradient(-10, -10, 5, 0, 0, 70); gr.addColorStop(0, '#3f8a42'); gr.addColorStop(1, '#174a22'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-62, 30, -66, -46, -6, -52); g.quadraticCurveTo(0, -46, 6, -52); g.bezierCurveTo(66, -46, 62, 30, 0, 34); g.fill();
          g.globalCompositeOperation = 'destination-out';
          for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const yy = -36 + j * 17; g.beginPath(); g.moveTo(sd * 70, yy - 4); g.lineTo(sd * 18, yy + 3); g.lineTo(sd * 70, yy + 4); g.fill(); g.beginPath(); g.ellipse(sd * 13, yy + 6, 2.5, 4.5, 0, 0, 7); g.fill(); }
          g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(190,220,150,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 32); g.lineTo(0, -48); g.stroke(); g.restore(); } });
      // 10: 열대 넓은 잎 (노 모양 · 찢어진 가장자리)
      cell(10, () => {
        for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i / 6 - 0.5) * 1.7 + rr(-0.1, 0.1), L = rr(160, 225), w = rr(22, 30), x = 128 + rr(-10, 10);
          leaf(x, 256, a, L, w, i % 2 ? '#1d4a20' : '#2a5e26', i % 2 ? '#4a8a36' : '#6aa244', 'rgba(230,230,150,.55)');
          g.save(); g.translate(x, 256); g.rotate(a); g.globalCompositeOperation = 'destination-out'; for (let t = 0; t < 3; t++) { const u = rr(0.35, 0.85) * L, sd = R() < 0.5 ? -1 : 1; g.beginPath(); g.moveTo(u, sd * w); g.lineTo(u + 3, sd * 2); g.lineTo(u + 6, sd * w); g.fill(); } g.globalCompositeOperation = 'source-over'; g.restore(); } });
      // 11: 고사리 (굽은 잎줄기 + 작은 잎 줄)
      cell(11, () => {
        for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i / 8 - 0.5) * 2.6, L = rr(130, 190), bend = rr(0.3, 0.6) * (a < -PI / 2 ? -1 : 1);
          const P = (t) => { const aa = a + bend * t * t; return [128 + Math.cos(a) * L * t * 0.6 + Math.cos(aa) * L * t * 0.4, 256 + Math.sin(a) * L * t * 0.6 + Math.sin(aa) * L * t * 0.4, aa]; };
          g.strokeStyle = '#3a5a24'; g.lineWidth = 1.6; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) { const [x, y] = P(t); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
          for (let t = 0.12; t < 1; t += 0.045) { const [x, y, aa] = P(t), ll = 20 * (1 - t) + 5; for (const sd of [-1, 1]) leaf(x, y, aa + sd * 1.15, ll, ll * 0.28, '#2f6a22', '#76ac40', null); } } });
      // 12: 브로멜리아드 (끈 모양 잎 방사 · 가운데 붉은빛)
      cell(12, () => {
        for (let i = 0; i < 16; i++) { const a = -PI / 2 + (i / 15 - 0.5) * 2.7 + rr(-0.06, 0.06), L = rr(80, 128) * (1 - Math.abs(i / 15 - 0.5) * 0.5);
          g.save(); g.translate(128, 252); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#b4183a'); gr.addColorStop(0.35, '#c8406a'); gr.addColorStop(0.5, '#3a7a2e'); gr.addColorStop(1, '#2a5a22'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(L * 0.6, -9, L, -1); g.quadraticCurveTo(L * 0.6, 7, 0, 5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(4, -2); g.lineTo(L * 0.9, -1); g.stroke(); g.restore(); } });
      // 13: 덮개 잎 덩어리 (작고 둥근 잎 · 아래 어둡게)
      cell(13, () => {
        for (let i = 0; i < 230; i++) { let x, y; do { x = rr(6, 250); y = rr(40, 254); } while (!inMound(x, y, 128, 200, 124, 160)); const sh = (y - 40) / 214;
          leaf(x, y, rr(-PI, 0), rr(12, 22), rr(5, 8), hsl(rr(95, 118), rr(35, 50), 14 + (1 - sh) * 14), hsl(rr(90, 112), rr(40, 55), 22 + (1 - sh) * 18), 'rgba(200,230,170,.25)', false); } });
      // 14: 난초 잎 (두껍고 넓은 잎, 낮게 퍼짐)
      cell(14, () => {
        for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i / 6 - 0.5) * 2.5, L = rr(78, 112); leaf(128 + rr(-6, 6), 252, a, L, rr(20, 27), '#1a4a22', '#3e7e36', 'rgba(200,230,160,.35)', false); } });
      // 15: 칼라디움 (하트 잎 · 분홍 가운데 · 흰 잎맥)
      cell(15, () => {
        for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i / 8 - 0.5) * 2.2, L = rr(80, 140), x = 128 + Math.cos(a) * L, y = 256 + Math.sin(a) * L;
          stem('#7a5a3a', 2, 128, 256, (128 + x) / 2 + rr(-10, 10), (256 + y) / 2, x, y);
          g.save(); g.translate(x, y); g.rotate(a + PI / 2 + rr(-0.4, 0.4)); const s = rr(0.8, 1.1); g.scale(s, s);
          const gr = g.createRadialGradient(0, -18, 3, 0, -18, 30); gr.addColorStop(0, '#f06a8a'); gr.addColorStop(0.55, '#d84a6a'); gr.addColorStop(0.8, '#4a8a3a'); gr.addColorStop(1, '#2a5a26'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, 4, -32, -30, 0, -44); g.bezierCurveTo(32, -30, 30, 4, 0, 0); g.fill();
          g.strokeStyle = 'rgba(255,240,240,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -40); for (const v of [-1, 1]) { g.moveTo(0, -10); g.quadraticCurveTo(v * 14, -14, v * 22, -24); g.moveTo(0, -20); g.quadraticCurveTo(v * 10, -26, v * 14, -36); } g.stroke(); g.restore(); } });
    });
  }
  // 바크 멀칭 (나무 조각 · 젖은 얼룩 · 마른 잎 · 흙 알갱이) — 이어 붙여도 이음매 없게 가장자리는 반대편에도 그림
  function sgMulchTex(S) {
    return canvasTex(S, S, (g, w, h) => {
      const R = sgRng(733), k = w / 512, rr = (a, b) => a + R() * (b - a);
      const wrap = (x, y, r, fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const X = x + dx, Y = y + dy; if (X < -r || X > w + r || Y < -r || Y > h + r) continue; fn(X, Y); } };
      g.fillStyle = '#2a1b11'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) { g.fillStyle = R() < 0.5 ? 'rgba(10,6,4,.5)' : 'rgba(90,70,50,.35)'; wrap(R() * w, R() * h, 2, (x, y) => g.fillRect(x, y, 1.4 * k, 1.4 * k)); }
      for (let i = 0; i < 2600; i++) { const L = rr(4, 15) * k, W2 = rr(1.6, 4) * k, a = rr(0, 6.283), c = R(), col = c < 0.3 ? '#4a301c' : c < 0.55 ? '#5c3b22' : c < 0.75 ? '#38251a' : c < 0.92 ? '#6e4a2c' : '#86643f';
        wrap(R() * w, R() * h, L, (x, y) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.fillRect(-L / 2, -W2 / 2, L, W2); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-L / 2, W2 / 2 - 0.8 * k, L, 0.8 * k); g.fillStyle = 'rgba(255,230,190,.12)'; g.fillRect(-L / 2, -W2 / 2, L, 0.7 * k); g.restore(); }); }
      for (let i = 0; i < 70; i++) { const L = rr(6, 13) * k, a = rr(0, 6.283), col = R() < 0.5 ? 'rgba(96,84,40,.8)' : 'rgba(70,46,26,.85)'; wrap(R() * w, R() * h, L, (x, y) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, L, L * 0.4, 0, 0, 7); g.fill(); g.restore(); }); }
      for (let i = 0; i < 16; i++) { const r = rr(30, 80) * k; wrap(R() * w, R() * h, r, (x, y) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(6,4,2,.45)'); gr.addColorStop(1, 'rgba(6,4,2,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
    });
  }
  // 종: c = 잎 칸, h = 높이(m), n = 포기당 잎 카드 수, f = 꽃 칸 · fh 꽃 높이 · fn 꽃 수, lod = 이 거리(m)부터 정리
  const FL_SP = {
    bougain: { c: 13, h: [0.38, 0.55], n: [1, 2], t: [1.15, 1.2, 0.9], f: [0], fh: [0.5, 0.78], fn: [2, 3], lod: 60 },
    bougainC: { c: 13, h: [0.38, 0.55], n: [1, 2], t: [1.15, 1.2, 0.9], f: [1], fh: [0.5, 0.78], fn: [2, 3], lod: 60 },
    orchidW: { c: 14, h: [0.2, 0.28], n: [1, 1], f: [2], fh: [0.48, 0.66], fn: [1, 2], lod: 34 },
    orchidP: { c: 14, h: [0.2, 0.28], n: [1, 1], f: [3], fh: [0.44, 0.62], fn: [1, 2], lod: 34 },
    helic: { c: 10, h: [0.95, 1.35], n: [1, 2], f: [4], fh: [0.85, 1.15], fn: [1, 2], lod: 110 },
    ixora: { c: 13, h: [0.34, 0.46], n: [1, 2], t: [0.75, 0.85, 0.7], f: [5], fh: [0.36, 0.48], fn: [1, 1], lod: 60 },
    hibis: { c: 13, h: [0.48, 0.62], n: [1, 1], f: [6], fh: [0.5, 0.64], fn: [1, 1], lod: 60 },
    croton: { c: 8, h: [0.5, 0.8], n: [1, 2], lod: 80 },
    monst: { c: 9, h: [0.7, 1.05], n: [1, 1], lod: 110 },
    tropL: { c: 10, h: [0.9, 1.35], n: [1, 1], lod: 110 },
    fern: { c: 11, h: [0.42, 0.7], n: [1, 1], lod: 60 },
    brom: { c: 12, h: [0.3, 0.46], n: [1, 1], lod: 45 },
    cover: { c: 13, h: [0.2, 0.32], n: [1, 1], lod: 45 },
    calad: { c: 15, h: [0.32, 0.5], n: [1, 1], lod: 45 },
  };
  // 화단 조합 (뒤 · 가운데 · 가장자리) — 화단마다 다르게
  const FL_MIX = {
    grove0: { back: ['helic', 'tropL', 'monst'], mid: ['brom', 'fern', 'orchidW'], edge: ['cover', 'brom'] },
    grove1: { back: ['monst', 'tropL'], mid: ['croton', 'orchidP', 'fern'], edge: ['calad', 'cover'] },
    grove2: { back: ['helic', 'monst'], mid: ['bougainC', 'brom', 'fern'], edge: ['cover', 'orchidW'] },
    plazaA: { back: ['croton', 'tropL'], mid: ['ixora', 'calad'], edge: ['cover', 'fern'] },
    plazaB: { back: ['monst', 'croton'], mid: ['bougain', 'brom'], edge: ['cover', 'calad'] },
    orchidA: { back: ['orchidW', 'orchidP', 'helic'], mid: ['orchidP', 'orchidW', 'croton', 'bougain'], edge: ['orchidW', 'cover', 'calad', 'brom'] },
    orchidB: { back: ['bougain', 'helic', 'orchidP'], mid: ['orchidW', 'ixora', 'orchidP'], edge: ['cover', 'orchidW', 'brom'] },
    gaz: { back: ['bougain', 'bougainC'], mid: ['orchidP', 'ixora'], edge: ['cover', 'orchidW'] },
    hall: { back: ['croton', 'orchidW', 'hibis'], mid: ['ixora', 'orchidP', 'calad'], edge: ['cover', 'brom'] },
  };
  const FLU = { uFT: { value: 0 } };
  function sgFlora() {
    if (!FLORA.length) return;
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, DEN = mob ? 0.5 : 1, R = sgRng(9127), rr = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length) % a.length];
    const Z = {}, zone = (n) => (Z[n] ||= []);
    const up = new T.Vector3(0, 1, 0), vT = new T.Vector3(), qT = new T.Quaternion(), qY = new T.Quaternion();
    // 카드 하나: 밑동 (x, y, z), 기울기 방향 (ox, oz) · 각 tilt, 크기 h (폭 = h × w), 칸, 색 배수, 빛, 거리
    const card = (L, x, y, z, h, w, cel, tint, glow, lod, ox = 0, oz = 0, tilt = 0) => {
      const tx = (R() - 0.5) * 0.24 + ox * tilt, tz = (R() - 0.5) * 0.24 + oz * tilt; vT.set(tx, 1, tz).normalize(); qT.setFromUnitVectors(up, vT); qY.setFromAxisAngle(up, R() * 6.283);
      L.push({ x, y, z, q: qT.clone().multiply(qY), h, w, cel, tint, glow, lod, ph: R() * 6.283 }); };
    const TONE = [[1, 1, 1], [0.84, 0.95, 0.8], [1.08, 1.06, 0.9]];
    // 포기 하나 (잎 카드 + 꽃 카드), edge < 0.15 면 가장자리 밖으로 늘어지게
    const plant = (L, sp, x, y, z, dep, ox, oz) => {
      const S = FL_SP[sp]; if (!S) return; const tone = pick(TONE), tl = S.t || [1, 1, 1], drape = dep < 0.15 ? rr(0.55, 0.9) : rr(0, 0.25);
      const nl = Math.round(rr(S.n[0], S.n[1] + 0.49));
      for (let i = 0; i < nl; i++) { const h = rr(S.h[0], S.h[1]); card(L, x + rr(-0.08, 0.08), y, z + rr(-0.08, 0.08), h, rr(0.95, 1.25), S.c, [tone[0] * tl[0], tone[1] * tl[1], tone[2] * tl[2]], 0.07, S.lod, ox, oz, drape); }
      if (S.f) { const nf = Math.round(rr(S.fn[0], S.fn[1] + 0.49));
        for (let i = 0; i < nf; i++) { const b = rr(0.86, 1.12), spent = R() < 0.1; card(L, x + rr(-0.12, 0.12), y, z + rr(-0.12, 0.12), spent ? rr(0.28, 0.4) : rr(S.fh[0], S.fh[1]), rr(0.8, 1.1), spent ? 7 : pick(S.f), [b, b, b], 0.2, 30, ox, oz, drape * 0.5 + rr(0, 0.15)); } } };
    // 띠(드리프트): 화단 길이 방향으로 1.4~3.2m 마다 같은 종끼리 뭉쳐 심기
    const drifts = (mix, len) => { const out = []; let s = 0; while (s < len + 0.01) { const l = rr(1.4, 3.2); out.push({ s0: s, s1: s + l, back: pick(mix.back), mid: pick(mix.mid), edge: pick(mix.edge) }); s += l; } return out; };
    const spAt = (D, s, dep) => { const d = D.find((q) => s >= q.s0 && s < q.s1) || D[D.length - 1]; return dep > 0.62 ? d.back : dep > 0.3 ? d.mid : d.edge; };
    // 흙 (바크 멀칭) · 멀리서 보일 색 패치
    const sP = [], sU = [], sC = [], sI = [];
    const sv = (x, y, z, c) => { sP.push(x, y, z); sU.push(x / 1.3, z / 1.3); sC.push(c[0], c[1], c[2]); return sP.length / 3 - 1; };
    const sq = (a, b, c, d) => sI.push(a, b, c, a, c, d);
    const PATCH = { grove: [0.07, 0.16, 0.05], plaza: [0.08, 0.15, 0.05], orchid: [0.1, 0.16, 0.08], hall: [0.07, 0.14, 0.05] };
    const ring = (x, z, y, r0, r1, c, n = 40) => { for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832; const A = sv(x + Math.cos(a0) * r0, y, z + Math.sin(a0) * r0, c), B = sv(x + Math.cos(a0) * r1, y, z + Math.sin(a0) * r1, c), C2 = sv(x + Math.cos(a1) * r1, y, z + Math.sin(a1) * r1, c), D = sv(x + Math.cos(a1) * r0, y, z + Math.sin(a1) * r0, c); sq(A, B, C2, D); } };
    // 화강암 연석 (난초 정원)
    const curb = new GB(0.8); { const i = GBS.indexOf(curb); if (i >= 0) GBS.splice(i, 1); }
    const curbSeg = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); if (L < 0.05) return; curb.box([(ax + bx) / 2, 0, (az + bz) / 2], [(bx - ax) / L, (bz - az) / L], L + 0.12, 0.13, 0.17, -0.03); };
    for (const b of FLORA) {
      const L = zone(b.zone), mix = FL_MIX[b.mix], pc = PATCH[b.zone] || PATCH.grove;
      if (b.k === 'ring') { // 둥근 화분 · 슈퍼트리 받침: back = 'in' 이면 안쪽(나무 쪽)이 뒤
        ring(b.x, b.z, b.y, b.s0 ?? b.r0, b.s1 ?? b.r1, pc);
        const len = 2 * Math.PI * b.r1, D = drifts(mix, len), n = Math.round(Math.PI * (b.r1 * b.r1 - b.r0 * b.r0) * 9 * DEN);
        for (let i = 0; i < n; i++) { const a = R() * 6.2832, r = Math.sqrt(rr(b.r0 * b.r0, b.r1 * b.r1)), x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r; const dep = Math.min(1, (b.r1 - r) / (b.r1 - b.r0) * 1.15);
          plant(L, spAt(D, a * b.r1, dep), x, b.y, z, dep, Math.cos(a), Math.sin(a)); }
      } else if (b.k === 'pot') { // 화분 부겐빌레아: 잎 덩어리 + 꽃받침이 분수처럼 퍼짐
        ring(b.x, b.z, b.y, 0, b.r, pc, 20);
        const nl = Math.round(11 * Math.max(0.6, DEN)), nf = Math.round(22 * Math.max(0.6, DEN));
        for (let i = 0; i < nl; i++) { const a = R() * 6.2832, r = rr(0, b.r * 0.6); card(L, b.x + Math.cos(a) * r, b.y, b.z + Math.sin(a) * r, rr(0.7, 0.98), rr(1.0, 1.25), 13, [1.12, 1.18, 0.88], 0.07, 80, Math.cos(a), Math.sin(a), rr(0.25, 0.85)); }
        for (let i = 0; i < nf; i++) { const a = R() * 6.2832, r = rr(0, b.r * 0.6), spent = R() < 0.08; card(L, b.x + Math.cos(a) * r, b.y + rr(0.05, 0.2), b.z + Math.sin(a) * r, spent ? 0.4 : rr(0.6, 0.9), rr(0.85, 1.1), spent ? 7 : (R() < 0.85 ? 0 : 1), [1, 1, 1], 0.22, 34, Math.cos(a), Math.sin(a), rr(0.3, 1.0)); }
      } else if (b.k === 'rect') { // 기단 밑 띠 화단 (생울타리 양옆 흙 띠)
        const [dx, dz] = b.d, nx = -dz, nz = dx, P = (u, v) => [b.cx + dx * u + nx * v, b.cz + dz * u + nz * v];
        for (const [v0, v1] of b.strips) { const A = P(-b.L / 2, v0), B = P(b.L / 2, v0), C2 = P(b.L / 2, v1), Dd = P(-b.L / 2, v1); sq(sv(A[0], b.y, A[1], pc), sv(B[0], b.y, B[1], pc), sv(C2[0], b.y, C2[1], pc), sv(Dd[0], b.y, Dd[1], pc));
          const D = drifts(mix, b.L), outer = Math.abs(v1) > Math.abs(v0) ? v1 : v0, inner = outer === v1 ? v0 : v1, sg = Math.sign(outer), n = Math.round(b.L * Math.abs(v1 - v0) * 13 * DEN);
          for (let i = 0; i < n; i++) { const u = rr(-b.L / 2 + 0.1, b.L / 2 - 0.1), v = rr(Math.min(v0, v1) + 0.06, Math.max(v0, v1) - 0.04), dep = Math.min(1, Math.abs(v - outer) / Math.abs(outer - inner) * 1.1), [x, z] = P(u, v);
            plant(L, spAt(D, u + b.L / 2, dep), x, b.y, z, dep, nx * sg, nz * sg); } }
      } else if (b.k === 'bands') { // 둥근 띠 화단 (난초 정원 · 정자 둘레): 길 · 섬 가장자리는 비움, 화강암 연석
        const NA = 120, y = b.y, ok = (x, z) => onIsland(x, z, 7) && !sgPaved(x, z, 0.35);
        b.bands.forEach(([r0, r1, mk, EZ, gap]) => {
          const Pp = (r, a) => [b.X + Math.cos(a) * r, b.Z + Math.sin(a) * r * EZ];
          const inc = []; for (let i = 0; i < NA; i++) { const a0 = (i / NA) * 6.2832, a1 = ((i + 1) / NA) * 6.2832, am = (a0 + a1) / 2; let good = true; for (const a of [a0, am, a1]) for (const r of [r0, (r0 + r1) / 2, r1]) { const [x, z] = Pp(r, a); if (!ok(x, z)) good = false; } inc.push(good); }
          if (gap) for (let i = 0; i < NA; i++) if ((i + 2) % 30 < 4) inc[i] = false; // 정자로 들어가는 틈 4곳
          BEDS.push({ X: b.X, Z: b.Z, EZ, r0, r1, y, inc, bb: [b.X - r1 - 1, b.X + r1 + 1, b.Z - r1 * EZ - 1, b.Z + r1 * EZ + 1] }); // (2026-12-15) 화단 충돌
          const bm = FL_MIX[mk], D = drifts(bm, 2 * Math.PI * r1), rm = (r0 + r1) / 2;
          for (let i = 0; i < NA; i++) { if (!inc[i]) continue; const a0 = (i / NA) * 6.2832, a1 = ((i + 1) / NA) * 6.2832;
            const p00 = Pp(r0, a0), p01 = Pp(r1, a0), p11 = Pp(r1, a1), p10 = Pp(r0, a1);
            sq(sv(p00[0], y, p00[1], pc), sv(p01[0], y, p01[1], pc), sv(p11[0], y, p11[1], pc), sv(p10[0], y, p10[1], pc));
            curbSeg(p00[0], p00[1], p10[0], p10[1]); curbSeg(p01[0], p01[1], p11[0], p11[1]);
            if (!inc[(i + NA - 1) % NA]) curbSeg(p00[0], p00[1], p01[0], p01[1]); if (!inc[(i + 1) % NA]) curbSeg(p10[0], p10[1], p11[0], p11[1]);
            const area = (r1 - r0) * rm * (a1 - a0) * EZ, n = Math.round(area * 6.5 * DEN + R() * 0.8);
            for (let q = 0; q < n; q++) { const a = rr(a0, a1), r = rr(r0 + 0.12, r1 - 0.12), [x, z] = Pp(r, a), dep = Math.min(1, (1 - Math.abs(r - rm) / ((r1 - r0) / 2)) * 1.15), so = r > rm ? 1 : -1;
              plant(L, spAt(D, a * r1, dep), x, y, z, dep, Math.cos(a) * so, Math.sin(a) * so); } } });
      } else if (b.k === 'pts') { // 꽃 아치 덩굴 · 구름 숲 산 착생 식물
        for (let i = 0; i < b.pts.length; i += 4) { if (DEN < 1 && (i / 4) % 2) continue; const x = b.pts[i], y = b.pts[i + 1], z = b.pts[i + 2], red = b.pts[i + 3];
          if (b.sp === 'vine') { const ox = rr(-1, 1), oz = rr(-1, 1); card(L, x, y - 0.12, z, rr(0.32, 0.5), rr(0.9, 1.2), red ? 0 : 1, [1, 1, 1], 0.22, 40, ox, oz, rr(0.3, 1.4)); if (i % 8 === 0) card(L, x, y - 0.15, z, rr(0.3, 0.45), 1.1, 13, [1.1, 1.15, 0.9], 0.07, 50, -ox, -oz, rr(0.3, 1.2)); }
          else { const ox = x - b.cx, oz = z - b.cz, l = Math.hypot(ox, oz) || 1, sp = pick(['fern', 'orchidP', 'orchidW', 'brom', 'fern', 'calad']), S = FL_SP[sp];
            card(L, x, y - 0.08, z, rr(0.34, 0.56), 1.1, S.c, pick(TONE), 0.08, 45, ox / l, oz / l, rr(0.5, 0.9)); if (S.f) card(L, x, y - 0.05, z, rr(0.36, 0.5), 0.9, pick(S.f), [1, 1, 1], 0.22, 30, ox / l, oz / l, rr(0.3, 0.7)); } }
      }
    }
    // 잎 · 꽃 재질 (아틀라스 1장, 알파 테스트, 양면 · 위를 향한 법선, 거리별 정리 · 바람)
    const atlas = sgFloraTex(mob ? 128 : 256); atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping; atlas.anisotropy = 4;
    const fm = new T.MeshStandardMaterial({ map: atlas, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.7, metalness: 0 });
    fm.onBeforeCompile = (sh) => {
      sh.uniforms.uFT = FLU.uFT;
      sh.vertexShader = 'attribute vec4 aTint;\nattribute vec3 aCfg;\nuniform float uFT;\nvarying vec4 vTint;\nvarying float vH;\n' + sh.vertexShader
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vMapUv = (vec2(mod(aCfg.x, 4.0), 3.0 - floor(aCfg.x / 4.0)) + clamp(uv, 0.006, 0.994)) * 0.25;\n  vTint = aTint; vH = uv.y;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  { vec4 ip = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float dc = distance(ip.xyz, cameraPosition); transformed *= 1.0 - smoothstep(aCfg.z * 0.8, aCfg.z, dc);\n    float sw = uv.y * uv.y; transformed.x += sin(uFT * 1.7 + aCfg.y) * 0.05 * sw; transformed.z += cos(uFT * 1.3 + aCfg.y * 1.7) * 0.04 * sw; }');
      sh.fragmentShader = 'varying vec4 vTint;\nvarying float vH;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= vTint.rgb * mix(0.42, 1.0, smoothstep(0.0, 0.55, vH));')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : -1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vTint.a;');
    };
    // 교차 카드 (세 장 60°), 법선은 위쪽으로 기울여 잎 덩어리처럼 부드럽게
    const cg = new T.BufferGeometry(); { const p = [], n = [], u = [], ix = []; for (let q = 0; q < 3; q++) { const a = (q * Math.PI) / 3, cx = Math.cos(a) * 0.5, cz = Math.sin(a) * 0.5, b0 = p.length / 3, nx = -Math.sin(a) * 0.35, nz = Math.cos(a) * 0.35, l = Math.hypot(nx, 1, nz);
      for (const [s, yy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(cx * s, yy, cz * s); n.push(nx / l, 1 / l, nz / l); u.push((s + 1) / 2, yy); } ix.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3); }
      cg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); cg.setIndex(ix); }
    const m4 = new T.Matrix4(), v3 = new T.Vector3(), s3 = new T.Vector3(); let total = 0;
    for (const [zn, L] of Object.entries(Z)) { if (!L.length) continue; const g2 = cg.clone(), tint = new Float32Array(L.length * 4), cfg = new Float32Array(L.length * 3);
      const im = new T.InstancedMesh(g2, fm, L.length);
      L.forEach((c, i) => { v3.set(c.x, c.y, c.z); s3.set(c.h * c.w, c.h, c.h * c.w); m4.compose(v3, c.q, s3); im.setMatrixAt(i, m4); tint.set([c.tint[0], c.tint[1], c.tint[2], c.glow], i * 4); cfg.set([c.cel, c.ph, c.lod], i * 3); });
      g2.setAttribute('aTint', new T.InstancedBufferAttribute(tint, 4)); g2.setAttribute('aCfg', new T.InstancedBufferAttribute(cfg, 3));
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true; im.name = 't7-flora-' + zn; scene.add(im); total += L.length; }
    // 흙 한 덩어리 (위 법선 · 감김 방향 맞춤) + 멀리서 색 패치
    if (sI.length) { for (let i = 0; i < sI.length; i += 3) { const a = sI[i] * 3, b2 = sI[i + 1] * 3, c = sI[i + 2] * 3; const ux = sP[b2] - sP[a], uz = sP[b2 + 2] - sP[a + 2], wx = sP[c] - sP[a], wz = sP[c + 2] - sP[a + 2]; if (uz * wx - ux * wz < 0) { const t = sI[i + 1]; sI[i + 1] = sI[i + 2]; sI[i + 2] = t; } }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sP, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(sU, 2)); sg.setAttribute('aPatch', new T.Float32BufferAttribute(sC, 3)); sg.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(sP.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); sg.setIndex(sI);
      const mt = sgMulchTex(mob ? 256 : 512); mt.anisotropy = 4;
      const smat = new T.MeshStandardMaterial({ map: mt, roughness: 0.96, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      smat.onBeforeCompile = (sh) => {
        sh.vertexShader = 'attribute vec3 aPatch;\nvarying vec3 vPatch;\nvarying float vFD;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vFD = -mvPosition.z; vPatch = aPatch;');
        sh.fragmentShader = 'varying vec3 vPatch;\nvarying float vFD;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  { float fd = smoothstep(28.0, 70.0, vFD); vec2 q = floor(vMapUv * 4.0); float hn = fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); vec3 fc = hn > 0.9 ? vec3(0.75, 0.08, 0.32) : hn > 0.84 ? vec3(0.8, 0.75, 0.78) : hn > 0.8 ? vec3(0.8, 0.22, 0.05) : vPatch * (0.75 + hn * 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, fc, fd * 0.85); }');
      };
      const sm = new T.Mesh(sg, smat); sm.receiveShadow = true; sm.castShadow = false; sm.name = 't7-flora-soil'; scene.add(sm); }
    if (!curb.empty) { const cm = new T.Mesh(curb.geo(), M.granite); cm.castShadow = false; cm.receiveShadow = true; cm.name = 't7-flora-curb'; scene.add(cm); }
    TICKS.push((t) => { FLU.uFT.value = t; });
    LAY.flora = total;
  }
  // ---------- 초 실사화 (2026-12-17 태현님 요청 "초 같은 경우는 전체적으로 퀄리티 올려줘") ----------
  // 배 로비 테이블 초(유리 갓 · 놋 받침) + 촛대형 벽등(놋 팔 · 촛농 받이 · 초). 둥근 빛 판 · 전구 공 대신:
  //   초 = 반투명 왁스(윗부분 불빛 비침) · 녹아 파인 윗면 · 흘러내린 촛농 줄 · 검게 그을린 심지, 키 · 굵기 · 색 개체마다 다름
  //   불꽃 = 눈물 모양(밑 푸른 띠 → 흰노랑 심 → 주황 → 위로 투명), 위아래 축 고정 빌보드, 셰이더 하나로 깜빡임 · 휘청 · 가끔 길게 늘어남
  //   빛 = 불꽃 둘레 아주 작은 은은한 빛 + 테이블 · 벽에 따뜻한 빛 웅덩이(같이 깜빡임). 새 점광원 없음, 시간 uniform 하나만 갱신
  //   그리기: 왁스 · 놋 받침 · 유리 · 불꽃 · 빛 웅덩이 = 5번 (전구 공 · 빛 판 점은 그만큼 줄어듦)
  const CANDLES = [];
  const CNU = { uT: { value: 0 } };
  const CN_FLICK = 'float cnFl(float t, float ph) { return 0.86 + 0.08 * sin(t * 7.3 + ph) + 0.05 * sin(t * 13.1 + ph * 1.7) + 0.04 * sin(t * 23.7 + ph * 3.1) - 0.1 * pow(max(0.0, sin(t * 0.9 + ph * 2.3)), 18.0); }\n';
  function sgCandles() {
    if (!CANDLES.length || !CANDLES.G) return;
    const G = CANDLES.G, mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, R = sgRng(5531), rr = (a, b) => a + R() * (b - a);
    const n = CANDLES.length, m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), col = new T.Color(), up = new T.Vector3(0, 1, 0);
    // 초 몸체 (단위 크기: 반지름 1, 높이 1) — 녹아 파인 윗면 · 고인 촛농 · 흘러내린 촛농 줄 3개 · 심지(색 = 검정, 끝은 붉게 탐)
    const RS = mob ? 8 : 14, prof = [[1, 0], [1, 0.2], [1, 0.4], [1, 0.6], [1, 0.75], [1, 0.86], [1, 0.93], [0.97, 0.975], [0.88, 0.995], [0.74, 0.975], [0.5, 0.95], [0.25, 0.94], [0, 0.938]];
    const drips = [[0.4, 0.55, 0.12], [2.5, 0.3, 0.09], [4.3, 0.72, 0.1]];
    const wP = [], wC = [], wE = [], wI = [];
    for (let j = 0; j < prof.length; j++) for (let i = 0; i <= RS; i++) { const a = (i / RS) * Math.PI * 2; let [r, y] = prof[j];
      if (j <= 6) for (const [da, len, w] of drips) { let d = Math.abs(a - da); d = Math.min(d, Math.PI * 2 - d); const along = y > 1 - len ? Math.min(1, (y - (1 - len)) / 0.12) : 0; r += 0.13 * Math.exp(-((d / w) ** 2)) * along; }
      wP.push(Math.cos(a) * r, y, Math.sin(a) * r); const top = j >= 7, pool = j >= 9, sh = top ? 0.97 : 1.0 - (1 - y) * 0.08; wC.push(sh, sh * (pool ? 0.95 : 0.985), sh * (pool ? 0.82 : 0.95)); wE.push(pool ? 1.0 : top ? 0.75 : Math.max(0, (y - 0.7) / 0.3) * 0.5); }
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < RS; i++) { const a = j * (RS + 1) + i, b = a + RS + 1; wI.push(a, b, a + 1, a + 1, b, b + 1); }
    { const b0 = wP.length / 3; for (const [y, e] of [[0.93, 0.2], [1.09, 0.9]]) for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; wP.push(Math.cos(a) * 0.07, y, Math.sin(a) * 0.07); wC.push(0.06, 0.05, 0.045); wE.push(e); }
      for (let i = 0; i < 4; i++) { const a = b0 + i, b = b0 + ((i + 1) % 4); wI.push(a, a + 4, b, b, a + 4, b + 4); } }
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wP, 3)); wg.setAttribute('color', new T.Float32BufferAttribute(wC, 3)); wg.setAttribute('aEm', new T.Float32BufferAttribute(wE, 1)); wg.setIndex(wI); wg.computeVertexNormals();
    const wm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0 });
    wm.onBeforeCompile = (sh) => { sh.uniforms.uT = CNU.uT;
      sh.vertexShader = 'attribute float aEm;\nuniform float uT;\nvarying float vEm;\n' + CN_FLICK + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float ph = fract(sin(dot(ip.xz, vec2(12.99, 78.23))) * 437.5) * 6.28; vEm = aEm * cnFl(uT, ph); transformed *= 1.0 - smoothstep(32.0, 38.0, distance(ip, cameraPosition)); }');
      sh.fragmentShader = 'varying float vEm;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.56, 0.22) * vEm * 1.4 + diffuseColor.rgb * vec3(1.0, 0.78, 0.55) * 0.2;'); };
    const wax = new T.InstancedMesh(wg, wm, n); wax.name = 't7-candle-wax'; wax.castShadow = false; wax.receiveShadow = false;
    // 불꽃 (자리 = 심지 끝) + 둘레 작은 빛: 사각형 두 장, aK 로 구분
    const fg = new T.BufferGeometry(); { const p = [], k = [], ix = []; for (const [K, w, y0, y1] of [[0, 0.5, 0, 1], [1, 3.2, -0.9, 2.1]]) { const b = p.length / 3; p.push(-w / 2, y0, 0, w / 2, y0, 0, w / 2, y1, 0, -w / 2, y1, 0); k.push(K, K, K, K); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      fg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); fg.setAttribute('aK', new T.Float32BufferAttribute(k, 1)); fg.setIndex(ix); }
    const fm = new T.ShaderMaterial({ uniforms: { uT: CNU.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      vertexShader: 'attribute float aK;\nuniform float uT;\nvarying vec2 vQ;\nvarying float vK;\nvarying float vB;\n' + CN_FLICK +
        'void main() { vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sc = length((modelMatrix * instanceMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);\n' +
        '  float ph = fract(sin(dot(ip.xz, vec2(12.99, 78.23))) * 437.5) * 6.28; float fl = cnFl(uT, ph); vB = fl;\n' +
        '  float hy = 1.0 + 0.1 * sin(uT * 8.1 + ph) + 0.05 * sin(uT * 19.0 + ph * 2.0) + 0.3 * pow(max(0.0, sin(uT * 0.53 + ph * 1.3)), 24.0);\n' +
        '  vec2 d = cameraPosition.xz - ip.xz; d = length(d) > 0.0001 ? normalize(d) : vec2(0.0, 1.0); vec3 rt = vec3(d.y, 0.0, -d.x);\n' +
        '  float y = position.y; vec3 p = position; if (aK < 0.5) { p.y = y * hy; p.x *= (2.0 - hy) * (1.0 + 0.06 * sin(uT * 11.0 + ph)); p.x += (0.07 * sin(uT * 4.3 + ph) + 0.04 * sin(uT * 9.7 + ph * 2.0)) * y * y; }\n' +
        '  vec3 wp = ip + (rt * p.x + vec3(0.0, p.y, 0.0)) * sc; vQ = vec2(position.x, position.y); vK = aK;\n' +
        '  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: 'varying vec2 vQ;\nvarying float vK;\nvarying float vB;\n' +
        'void main() { if (vK > 0.5) { vec2 c = vQ - vec2(0.0, 0.42); float g = exp(-dot(c, c) * 2.2) - 0.02; if (g <= 0.0) discard; gl_FragColor = vec4(vec3(1.0, 0.58, 0.24) * g * 0.16 * vB, 1.0); return; }\n' +
        '  float y = vQ.y; vec2 q = vec2(vQ.x, y - 0.3); if (q.y > 0.0) { q.y *= 0.46; q.x *= 1.0 + q.y * 2.6; } float dd = length(q) / 0.24; if (dd > 1.0) discard;\n' +
        '  float edge = smoothstep(1.0, 0.55, dd); float core = smoothstep(0.62, 0.12, length(vec2(q.x * 1.25, q.y * 1.5 + 0.02)) / 0.24);\n' +
        '  vec3 c = mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.74, 0.3), smoothstep(0.95, 0.4, dd)); c = mix(c, vec3(1.0, 0.97, 0.86), core);\n' +
        '  float blue = smoothstep(0.24, 0.06, y) * smoothstep(0.25, 0.75, dd); c = mix(c, vec3(0.22, 0.36, 1.0), blue * 0.75);\n' +
        '  float a = edge * (1.0 - smoothstep(0.62, 1.0, y)) * mix(1.0, 0.55, blue) * vB; gl_FragColor = vec4(c * a * 1.6, 1.0); }' });
    const flame = new T.InstancedMesh(fg, fm, n); flame.name = 't7-candle-flame'; flame.renderOrder = 8; flame.frustumCulled = false;
    // 빛 웅덩이 (테이블 위 · 벽면): 가산 방사형, 표면에서 살짝 띄우고 깊이 앞당김
    const pools = CANDLES.filter((c) => c.k === 'table' || !mob);
    const pm = new T.ShaderMaterial({ uniforms: { uT: CNU.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
      vertexShader: 'uniform float uT;\nvarying vec2 vU;\nvarying float vB;\n' + CN_FLICK + 'attribute vec3 aSrc;\nvoid main() { float ph = fract(sin(dot(aSrc.xz, vec2(12.99, 78.23))) * 437.5) * 6.28; vB = cnFl(uT, ph); vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU;\nvarying float vB;\nvoid main() { float r = dot(vU, vU); float g = exp(-r * 4.2) - exp(-4.2); if (g <= 0.0) discard; gl_FragColor = vec4(vec3(1.0, 0.6, 0.27) * g * 0.42 * vB, 1.0); }' });
    const pg = new T.PlaneGeometry(1, 1), src = new Float32Array(pools.length * 3);
    const pool = new T.InstancedMesh(pg, pm, Math.max(1, pools.length)); pool.name = 't7-candle-pool'; pool.renderOrder = 6; pool.count = pools.length;
    // 놋 받침 (테이블: 받침 접시 · 벽: 팔 · 촛농 받이 · 작은 벽판) 한 덩어리 + 유리 갓
    const hold = [], glassAt = [];
    const cyl = (r0, r1, h, x, y, z, seg = 16) => hold.push(new T.CylinderGeometry(r0, r1, h, Math.max(6, Math.round(seg * (mob ? 0.5 : 1))), 1, mob).translate(x, y + h / 2, z));
    CANDLES.forEach((c, i) => {
      const h = c.k === 'table' ? rr(0.075, 0.13) : rr(0.13, 0.2), r = c.k === 'table' ? rr(0.03, 0.038) : rr(0.019, 0.024), melt = rr(0.85, 1.12);
      const tint = [[1, 0.95, 0.84], [1, 0.92, 0.78], [0.99, 0.97, 0.92], [1, 0.9, 0.72]][Math.floor(R() * 4)];
      let by = c.y;
      if (c.k === 'table') { cyl(0.072, 0.078, 0.008, c.x, c.y + 0.001, c.z, 24); cyl(0.05, 0.05, 0.004, c.x, c.y + 0.009, c.z, 20); by = c.y + 0.013; glassAt.push([c.x, by + 0.002, c.z]); }
      else { const sz = c.s, wz = c.wz; if (c.plate) cyl(0.04, 0.04, 0.26, c.x, by - 0.3, wz + sz * 0.03, 12); // 벽판 (기둥 모양)
        const arm = new T.CylinderGeometry(0.009, 0.009, Math.abs(c.z - wz) - 0.02, mob ? 5 : 8, 1, true); arm.rotateX(Math.PI / 2); arm.translate(c.x, by - 0.07, (c.z + wz) / 2 + sz * 0.01); hold.push(arm);
        cyl(0.012, 0.016, 0.06, c.x, by - 0.07, c.z, 10); cyl(0.058, 0.03, 0.014, c.x, by - 0.016, c.z, 20); cyl(0.028, 0.028, 0.02, c.x, by - 0.004, c.z, 14); by += 0.014; }
      v.set(c.x, by, c.z); q.setFromAxisAngle(up, R() * 6.283); s.set(r, h * melt, r); m4.compose(v, q, s); wax.setMatrixAt(i, m4); col.setRGB(tint[0], tint[1], tint[2]); wax.setColorAt(i, col);
      const fy = by + h * melt * 1.0 + 0.004, fs = c.k === 'table' ? rr(0.038, 0.045) : rr(0.032, 0.04); v.set(c.x, fy, c.z); q.identity(); s.setScalar(fs); m4.compose(v, q, s); flame.setMatrixAt(i, m4);
      c.fy = fy; c.by = by; });
    pools.forEach((c, i) => { src[i * 3] = c.x; src[i * 3 + 1] = c.fy; src[i * 3 + 2] = c.z;
      if (c.k === 'table') { v.set(c.x, c.y + 0.003, c.z); q.setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2); s.set(0.98, 0.98, 1); }
      else { v.set(c.x, c.fy + 0.12, c.wz + c.s * 0.008); q.setFromAxisAngle(up, c.s > 0 ? 0 : Math.PI); s.set(0.9, 1.15, 1); }
      m4.compose(v, q, s); pool.setMatrixAt(i, m4); });
    pg.setAttribute('aSrc', new T.InstancedBufferAttribute(src, 3));
    for (const im of [wax, flame, pool]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); G.add(im); }
    if (hold.length) { const hm = new T.Mesh(mergeSimple(hold), CANDLES.gold || M.gold); hm.name = 't7-candle-brass'; hm.castShadow = false; G.add(hm); }
    if (glassAt.length) { // 유리 갓: 가장자리일수록 밝고(프레넬) 불꽃 높이에서 따뜻하게 비침 — 가산이라 정렬 걱정 없음
      const gg = new T.LatheGeometry([[0.05, 0], [0.058, 0.02], [0.066, 0.08], [0.064, 0.15], [0.056, 0.2], [0.058, 0.205]].map(([x, y]) => new T.Vector2(x, y)), mob ? 12 : 18);
      const gm = new T.ShaderMaterial({ uniforms: { uT: CNU.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false,
        vertexShader: 'uniform float uT;\nvarying vec3 vN;\nvarying vec3 vV;\nvarying float vY;\nvarying float vB;\n' + CN_FLICK + 'void main() { vec4 ip = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float ph = fract(sin(dot(ip.xz, vec2(12.99, 78.23))) * 437.5) * 6.28; vB = cnFl(uT, ph); vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); vY = position.y; gl_Position = projectionMatrix * viewMatrix * wp; }',
        fragmentShader: 'varying vec3 vN;\nvarying vec3 vV;\nvarying float vY;\nvarying float vB;\nvoid main() { float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.5); float warm = exp(-pow((vY - 0.13) / 0.06, 2.0)) * vB; vec3 c = vec3(0.55, 0.6, 0.66) * (0.05 + f * 0.5) + vec3(1.0, 0.6, 0.28) * warm * (0.12 + f * 0.35); c += vec3(0.9) * smoothstep(0.19, 0.205, vY) * 0.25; gl_FragColor = vec4(c, 1.0); }' });
      const gim = new T.InstancedMesh(gg, gm, glassAt.length); glassAt.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); gim.setMatrixAt(i, m4); }); gim.instanceMatrix.needsUpdate = true; gim.computeBoundingSphere(); gim.name = 't7-candle-glass'; gim.renderOrder = 7; G.add(gim); }
    TICKS.push((t) => { CNU.uT.value = t; });
    LAY.candles = n;
  }
  function sgFinish() {
    const add = (b, mat, parent = scene, shadow = true, name = '') => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = name; parent.add(m); return m; };
    add(hedgeB, M.hedge, scene, true, 't7-hedge'); add(steelB, M.steelW, scene, true, 't7-steel'); add(tileFB, M.tileSG, scene, false, 't7-tile');
    shopUB.forEach((b, i) => add(b, M.shopU[i], scene, false, 't7-shop-up')); shopGB.forEach((b, i) => add(b, M.shopG[i], scene, false, 't7-shop-gf'));
    add(fGlassW, M.wallGlass, FG, false, 't7-glass-wall'); add(fSteel, M.steelW, FG, true, 't7-dome-steel');
    if (LAMPS.length) { const g = new T.SphereGeometry(1, 12, 8), im = new T.InstancedMesh(g, M.lampGlobe, LAMPS.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(); LAMPS.forEach(([x, y, z, r], i) => { v.set(x, y, z); s.set(r, r, r); m4.compose(v, q, s); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.name = 't7-lamps'; scene.add(im); }
    TICKS.push((t) => {
      for (const c of SGT.canopies) c.m.emissive.setHSL((c.hue + Math.sin(t * 0.18 + c.ph) * 0.08 + 1) % 1, 0.85, 0.5 + 0.08 * Math.sin(t * 0.7 + c.ph));
      for (const f of SGT.falls) f.offset.y = (t * 0.9) % 1;
    });
  }

  // =====================================================================================
  // 테마7 v2 세계 (2026-12-13 태현님 요청: "싱가포르는 다른 곳이랑 디자인을 전체적으로 다르게")
  // 테마5 · 6의 "성벽 · 해자 · 정문 축 · 네모 안뜰" 구성을 쓰지 않음.
  // → 밤바다 위 둥근 섬 정원. 가운데에 바다로 열린 라군(만)이 있고, 라군을 한 바퀴 도는 산책로를 따라 명소가 흩어져 있음.
  //   남쪽 물빛 선착장으로 배를 타고 도착 → 반달 모양 샵하우스 광장(분수 · 안내데스크 · 추억 공방) → 야자수 길 → 라군.
  //   서쪽 = 마리나 베이 봉안당 + 구름 숲 돔(쌍둥이 온실), 동쪽 = 슈퍼트리 숲 · 연꽃 미술관 · 대관람차,
  //   북쪽 = 라군 입구를 건너는 이중나선 다리 + 두리안 극장 · 난초 정원, 바다 건너 = 세 타워 호텔 · 도심 야경.
  // =====================================================================================
  const SGL = {
    isl: { cz: -2, ax: 100, az: 108, n: 3.2 },
    jetty: { x0: -3.4, x1: 3.4, z0: 95, z1: 124 },
    lag: { x: 0, z: -36, rx: 34, rz: 26, ch: 12, prom: 6 },
    plaza: { x: 0, z: 80, Rf: 25 },
    cloud: { x: -76, z: -30, R: 8.6 },
    lotus: { x: 36, z: -6 },
    grove: { x: 52, z: 26 },
    wheel: { x: 70, z: -40 },
    durian: [[-44, -85, 7.2, 1.3, 0.5], [-24, -98, 4.8, 1.25, -0.3]],
    bridge: { z: -84, w: 4.6, x0: -15.5, x1: 15.5, h: 0.9 },
    orchid: { x: 40, z: -86 },
    hotel: { x: 74, z: -178 },
    show: { x: 0, z: -34 },
  };
  const islR = (x, z, p = 0) => { const I = SGL.isl; return Math.pow(Math.abs(x) / (I.ax - p), I.n) + Math.pow(Math.abs(z - I.cz) / (I.az - p), I.n); };
  const inJetty = (x, z, p = 0) => { const j = SGL.jetty; return x > j.x0 + p && x < j.x1 - p && z > j.z0 && z < j.z1 - p; };
  function onIsland(x, z, p = 0) { return islR(x, z, p) <= 1 || inJetty(x, z, p) || inShip(x, z, p); }
  // 섬 둘레 점 (s = 각도, d = 안쪽으로 들어온 거리)
  function islPt(s, d = 0) { const I = SGL.isl, c = Math.cos(s), sn = Math.sin(s); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / I.n) * (I.ax - d), I.cz + Math.sign(sn) * Math.pow(Math.abs(sn), 2 / I.n) * (I.az - d)]; }
  // 라군 둘레 점 (t = 각도, d = 바깥으로 나간 거리)
  const lagPt = (t, d = 0) => { const L = SGL.lag; return [L.x + Math.cos(t) * (L.rx + d), L.z + Math.sin(t) * (L.rz + d)]; };
  const LAG_T = (() => { const L = SGL.lag, c = L.ch / L.rx; return Math.acos(c); })(); // 오른쪽 위 수로 끝 각도 = -LAG_T, 왼쪽 위 = PI + LAG_T
  const lagE = (x, z, d = 0) => { const L = SGL.lag; return ((x - L.x) / (L.rx + d)) ** 2 + ((z - L.z) / (L.rz + d)) ** 2; };
  // 섬 둘레 각도: 수로 동쪽 끝 → 동 → 남 → 서 → 수로 서쪽 끝
  const ISL_S = (() => { const I = SGL.isl, c = Math.pow(SGL.lag.ch / I.ax, I.n / 2); return [-Math.acos(c), -Math.PI + Math.acos(c) + 2 * Math.PI]; })();
  // 섬 땅 다각형 (말굽 모양: 북쪽 가운데가 수로 · 라군으로 파여 있음)
  function islandPoly() {
    const P = [], [s0, s1] = ISL_S, N = 260;
    for (let k = 0; k <= N; k++) P.push(islPt(s0 + ((s1 - s0) * k) / N));
    const L = SGL.lag, zTop = P[P.length - 1][1];
    const zL = L.z - L.rz * Math.sin(LAG_T);
    for (let z = zTop + 4; z < zL - 1; z += 4) P.push([-L.ch, z]);
    const t0 = Math.PI + LAG_T, t1 = -LAG_T, M2 = 120;
    for (let k = 0; k <= M2; k++) P.push(lagPt(t0 + ((t1 - t0) * k) / M2));
    for (let z = zL - 4; z > zTop + 1; z -= 4) P.push([L.ch, z]);
    return P;
  }
  // 라군 + 수로 다각형 (물 막힘용)
  function lagoonPoly() {
    const L = SGL.lag, P = [], M2 = 120, zTop = SGL.isl.cz - SGL.isl.az - 12;
    P.push([L.ch, zTop]);
    for (let k = 0; k <= M2; k++) P.push(lagPt(-LAG_T + ((Math.PI + 2 * LAG_T) * k) / M2));
    P.push([-L.ch, zTop]);
    return P;
  }
  // 포장된 곳 (나무 안 심음)
  const SG_SEGS = [], SG_POLYS = []; // SG_POLYS: (2026-12-17 마감) 비스듬한 이음 포장 [{ pts, edges }]
  function sgPolyPave(pts, edges, y = 0.05) { SG_POLYS.push({ pts, edges, y }); for (let i = 1; i + 1 < pts.length; i++) pavB.tri3([pts[0][0], y, pts[0][1]], [pts[i][0], y, pts[i][1]], [pts[i + 1][0], y, pts[i + 1][1]], [0, 1, 0]); }
  const sgInPolyM = (x, z, p, m) => { if (!sgInPoly(x, z, p.pts)) return false; const q = p.pts; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (segDist(x, z, [a[0], a[1], b[0], b[1]]) < m) return false; } return true; };
  const segDist = (x, z, s) => { const [ax, az, bx, bz] = s, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  function sgPaved(x, z, p = 0) {
    const P = SGL.plaza;
    if (Math.hypot(x - P.x, z - P.z) < P.Rf + 5 + p) return true;
    if (islR(x, z, 6.5 + p) > 1) return true;
    if (lagE(x, z, SGL.lag.prom + 1 + p) < 1) return true;
    for (const s of SG_SEGS) if (segDist(x, z, s) < s[4] / 2 + 1 + p) return true;
    if (Math.abs(z - SGL.bridge.z) < 4 + p && Math.abs(x) < 22) return true;
    return false;
  }
  // 띠 모양 포장 (두 점 사이, 폭 w)
  // 길 마감 (2026-12-14 태현님 요청: 길끼리 만나는 곳 마감): 연석은 길을 다 깐 뒤 한 번에 —
  //   다른 길 포장 위로 지나가는 연석 토막은 빼고, 다른 길에 닿는 끝은 둥근 포장 + 바깥쪽 둥근 연석으로 이음
  let sgCurbsDone = false;
  function pathSeg(ax, az, bx, bz, w, B = pavB, y = 0.05) {
    const s = [ax, az, bx, bz, w, B, y]; SG_SEGS.push(s);
    const L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L * w / 2, nz = (bx - ax) / L * w / 2;
    B.quad([ax - nx, y, az - nz], [bx - nx, y, bz - nz], [bx + nx, y, bz + nz], [ax + nx, y, az + nz], [0, 1, 0]);
    if (sgCurbsDone) sgSegCurbs(s);
  }
  // 길 s 의 포장 안쪽인가 (m = 가장자리에서 안쪽으로 뺄 여유)
  function inSegPave(x, z, s, m) {
    const [ax, az, bx, bz, w] = s, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = ((x - ax) * dx + (z - az) * dz) / L2, r = w / 2 - m;
    if (t >= 0 && t <= 1) return Math.hypot(x - ax - dx * t, z - az - dz * t) < r;
    if (t < 0) return !!s.capA && Math.hypot(x - ax, z - az) < r;
    return !!s.capB && Math.hypot(x - bx, z - bz) < r;
  }
  // 넓은 포장(광장 원판 · 바닷가 산책로 · 라군 산책로) 안쪽인가 (m = 가장자리에서 안쪽 여유, not = 뺄 구역)
  // 반달 샵하우스 줄 남쪽 끝 ~ 바닷가 산책로 사이 잔디 삼각형 → 포장으로 메움 (2026-12-17 도로 마감 2)
  //   샵하우스 줄 = 동(-30~30°) · 서(150~210°) 각 5칸 · 칸 길이 L, 광장 중심에서 R0 (shopRowW 와 같은 식)
  const SG_ROW = (() => { const P = SGL.plaza, st = 15, L = 2 * Math.tan(((st * Math.PI) / 180) / 2) * P.Rf * 0.98, R0 = P.Rf - 5.6, rows = [];
    for (const [a0, a1] of [[150, 210], [-30, 30]]) for (let k = 0; k < 5; k++) { const a = ((a0 + k * (a1 - a0) / 4) * Math.PI) / 180; rows.push({ cx: P.x + Math.cos(a) * R0, cz: P.z + Math.sin(a) * R0, ix: -Math.cos(a), iz: -Math.sin(a) }); }
    return { L, rows }; })();
  // 샵하우스 줄 바닥(아케이드 ~ 뒷벽) 안인가
  const inShopRow = (x, z) => SG_ROW.rows.some((r) => { const dx = x - r.cx, dz = z - r.cz, lx = dx * r.ix + dz * r.iz, lz = dx * -r.iz + dz * r.ix; return lx > -9.4 && lx < -5.3 && Math.abs(lz) < SG_ROW.L / 2 + 0.05; });
  let sgCornerCache = null;
  function sgCornerPolys() {
    if (sgCornerCache) return sgCornerCache;
    const P = SGL.plaza, L2 = SG_ROW.L / 2, out = [];
    for (const sx of [1, -1]) { const r = SG_ROW.rows.find((q) => Math.abs(q.cz - (P.z + (P.Rf - 5.6) * 0.5)) < 0.01 && Math.sign(q.cx - P.x) === sx); // 30° · 150° 줄 (남쪽 끝 줄)
      const tx = -r.iz, tz = r.ix, lzE = Math.sign(tz) * L2; // 남쪽(+z) 끝 = 접선 방향 중 z 가 커지는 쪽
      const E = (lx) => [r.cx + r.ix * lx + tx * lzE, r.cz + r.iz * lx + tz * lzE]; // 줄 끝벽 선 (lx 음수 = 바깥쪽)
      const A = E(-5.5), B = E(-14), D = [P.x + sx * 15.5, 100.0], pts = [A, B, D];
      const aD = Math.atan2(D[1] - P.z, D[0] - P.x), aA = Math.atan2(A[1] - P.z, A[0] - P.x);
      for (let k = 0; k <= 16; k++) { const a = aD + ((aA - aD) * k) / 16; pts.push([P.x + Math.cos(a) * 25.0, P.z + Math.sin(a) * 25.0]); }
      out.push({ pts, E, sx }); }
    return (sgCornerCache = out);
  }
  const sgInPoly = (x, z, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
  function sgAreaPave(x, z, m = 0, not = '') {
    const P = SGL.plaza, L = SGL.lag;
    if (not !== 'corner' && Math.abs(x - P.x) > 14 && z > 93 && z < 101 && sgCornerPolys().some((q) => sgInPoly(x, z, q.pts))) return true;
    if (not !== 'plaza' && Math.hypot(x - P.x, z - P.z) < P.Rf + 0.2 - m) return true;
    if (not !== 'isl' && islR(x, z, 6.7 - m) > 1 && islR(x, z, 1.5 + m) <= 1 && !(z < L.z && Math.abs(x) < L.ch + 2)) return true;
    if (not !== 'lag' && lagE(x, z, 1.6 + m) >= 1 && lagE(x, z, L.prom + 1.6 - m) < 1 && !(z < L.z && Math.abs(x - L.x) < (L.ch * (L.rx + L.prom + 1.6)) / L.rx)) return true;
    return false;
  }
  // (2026-12-17 도로 마감) 광장 · 산책로 위로 지나가던 연석 토막(검은 턱)도 빼도록 넓은 포장까지 봄
  const onOtherPave = (x, z, s) => { if (sgAreaPave(x, z, 0.08)) return true; if (SG_POLYS.some((p) => sgInPolyM(x, z, p, 0.08))) return true; for (const o of SG_SEGS) if (o !== s && inSegPave(x, z, o, 0.08)) return true; return false; };
  // 연석 (2026-12-17 태현님 요청: 도로 마감) = 밝은 화강암 얇은 띠: 폭 20cm · 포장보다 4cm 높음 · 한 덩어리(그리기 1번). 걷기 · 높이 판정은 안 바꿈 (보이기만)
  function curbStrip(q, top) {
    const n = q.length; if (n < 2) return;
    const hw = 0.1, N = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
    const P = (i, s, y) => [q[i][0] + N[i][0] * hw * s, y, q[i][1] + N[i][1] * hw * s];
    for (let i = 0; i + 1 < n; i++) {
      curbB.quad(P(i, -1, top), P(i + 1, -1, top), P(i + 1, 1, top), P(i, 1, top), [0, 1, 0]);
      for (const s of [-1, 1]) curbB.quad(P(i, s, 0), P(i + 1, s, 0), P(i + 1, s, top), P(i, s, top), [N[i][0] * s, 0, N[i][1] * s]);
    }
    for (const [i, j] of [[0, 1], [n - 1, n - 2]]) { const tx = q[i][0] - q[j][0], tz = q[i][1] - q[j][1], L = Math.hypot(tx, tz) || 1; curbB.quad(P(i, -1, 0), P(i, 1, 0), P(i, 1, top), P(i, -1, top), [tx / L, 0, tz / L]); }
  }
  // 점 목록을 따라 연석: skip(x, z) 인 곳(다른 포장 위 등)은 빼고, 끊기는 끝은 경계까지 정확히 맞춤 (이분법) → 모서리에 틈 · 튀어나온 토막 없음
  function curbPath(pts, skip, top = 0.09) {
    let run = [];
    const edge = (a, b) => { let lo = a, hi = b; for (let k = 0; k < 10; k++) { const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]; if (skip(m[0], m[1])) hi = m; else lo = m; } return lo; };
    const flush = () => {
      if (run.length >= 2) { const q = [run[0]];
        for (let i = 1; i < run.length - 1; i++) { const a = q[q.length - 1], b = run[i], c = run[i + 1]; let d = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(c[1] - b[1], c[0] - b[0])); if (d > Math.PI) d = 2 * Math.PI - d; if (d > 0.01) q.push(b); }
        q.push(run[run.length - 1]); let len = 0; for (let i = 1; i < q.length; i++) len += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (len > 0.12) curbStrip(q, top); }
      run = [];
    };
    for (let i = 0; i < pts.length; i++) { const p = pts[i], sk = skip(p[0], p[1]);
      if (!sk) { if (!run.length && i > 0) run.push(edge(p, pts[i - 1])); run.push(p); }
      else if (run.length) { run.push(edge(pts[i - 1], p)); flush(); } }
    flush();
  }
  const curbAlong = (pts, s) => curbPath(pts, (x, z) => onOtherPave(x, z, s) || SG_CURB_SKIP.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1), (s[6] ?? 0.05) + 0.04);
  function sgSegCurbs(s) {
    const [ax, az, bx, bz, w] = s, L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L, r = w / 2;
    for (const sd of [-1, 1]) { const ox = -uz * r * sd, oz = ux * r * sd, n = Math.max(1, Math.ceil(L / 0.35)), pts = [];
      for (let k = 0; k <= n; k++) pts.push([ax + ox + (bx - ax) * k / n, az + oz + (bz - az) * k / n]); curbAlong(pts, s); }
    // 끝 둥근 연석 (바깥쪽 반원)
    for (const [cx, cz, cap, dir] of [[ax, az, s.capA, -1], [bx, bz, s.capB, 1]]) { if (!cap) continue; const a0 = Math.atan2(uz * dir, ux * dir), pts = [];
      for (let k = 0; k <= 24; k++) { const a = a0 - Math.PI / 2 + Math.PI * k / 24; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } curbAlong(pts, s); }
    // 넓은 길의 평평한 끝 (다른 길 옆으로 삐죽 남는 부분): 끝을 가로지르는 연석
    for (const [cx, cz, fl] of [[ax, az, s.endA], [bx, bz, s.endB]]) { if (!fl) continue; const pts = []; for (let k = 0; k <= 30; k++) { const t = -1 + (2 * k) / 30; pts.push([cx - uz * r * t, cz + ux * r * t]); } curbAlong(pts, s); }
  }
  function sgPathCurbs() {
    // (2026-12-17 도로 마감) 끊긴 길 끝: 건물 · 돔 · 계단 · 산책로 1~5m 앞에서 멈추던 길은 늘여 잇고, 갈 곳 없는 끝은 둥글게, 넓은 길의 삐죽한 끝은 연석으로 마감
    //   [끝 x, 끝 z, 늘일 m | 'cap' | 'end']
    const FIX = [[40, 2, 'end'], [-62.6, 53, 'end'], [71.5, -15, 0.45], [-57.4, -56, 'end'], [47.9, 63, 'end'], [49.8, -66, 'end'], [-76, 37.3, 'cap'], [-74, -18.9, 1.55], [37, -80, 2.3], [47.9, 63, 0.35], [-41, -52, 4.9], [-55.5, -73, 0.6], [49.8, -66, 1.3], [-50, 46.8, 'end'], [66, -15, 'end']];
    for (const s of SG_SEGS) for (const [X, Z, v] of FIX) for (const e of [0, 1]) {
      const ex = s[e * 2], ez = s[e * 2 + 1], ox = s[2 - e * 2], oz = s[3 - e * 2]; if (Math.abs(ex - X) > 0.3 || Math.abs(ez - Z) > 0.3) continue;
      if (v === 'cap') { s[e ? 'forceB' : 'forceA'] = true; continue; }
      if (v === 'end') { s[e ? 'endB' : 'endA'] = true; continue; }
      const L = Math.hypot(ex - ox, ez - oz) || 1, ux = (ex - ox) / L, uz = (ez - oz) / L, nx = -uz * s[4] / 2, nz = ux * s[4] / 2, fx = ex + ux * v, fz = ez + uz * v, y = s[6];
      s[5].quad([ex - nx, y, ez - nz], [fx - nx, y, fz - nz], [fx + nx, y, fz + nz], [ex + nx, y, ez + nz], [0, 1, 0]);
      s[e * 2] = fx; s[e * 2 + 1] = fz;
    }
    // 하지 레인 길 끝(풀밭에서 끊김) → 모스크 길로 잇기
    pathSeg(-45, -63, -46.6, -53.4, 3.6);
    sgPolyPave([[-56.3, -74.8], [-54.62, -74.8], [-54.62, -74.62], [-56.3, -72.9]], [[0, 1], [1, 2]]); // (2026-12-17 마감) 하지 레인 동쪽 끝 ~ 비스듬한 길 사이 잔디 쐐기 → 포장으로 메움
    // 다른 길에 닿는 끝 → 둥근 포장으로 틈 메움
    for (const s of SG_SEGS) { const [ax, az, bx, bz, w, B, y] = s;
      const touch = (x, z) => SG_SEGS.some((o) => o !== s && segDist(x, z, o) < o[4] / 2 + 0.4 && w <= o[4] + 1); // 넓은 길이 좁은 길에 닿는 끝은 둥글게 안 함 (불룩 튀어나옴 방지)
      s.capA = touch(ax, az) || !!s.forceA; s.capB = touch(bx, bz) || !!s.forceB;
      for (const [cx, cz, cap] of [[ax, az, s.capA], [bx, bz, s.capB]]) { if (!cap) continue; const N = 24;
        for (let k = 0; k < N; k++) { const a = k * Math.PI * 2 / N, b2 = (k + 1) * Math.PI * 2 / N; B.tri3([cx, y, cz], [cx + Math.cos(a) * w / 2, y, cz + Math.sin(a) * w / 2], [cx + Math.cos(b2) * w / 2, y, cz + Math.sin(b2) * w / 2], [0, 1, 0]); } } }
    for (const s of SG_SEGS) sgSegCurbs(s);
    try { sgAreaCurbs(); } catch (e) { console.warn('[theme7] area curbs', e); }
    // (2026-12-17 마감) 비스듬한 이음 포장 가장자리 연석 · 하지 레인 서쪽 끝 끝돌 · 클락 키 아케이드 앞 (데크 없는 쪽) 끝돌
    for (const p of SG_POLYS) for (const [i, j] of p.edges) { const a = p.pts[i], b = p.pts[j], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3)), q = []; for (let k = 0; k <= n; k++) q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); curbPath(q, (x, z) => SG_SEGS.some((o) => inSegPave(x, z, o, 0.08)) || sgAreaPave(x, z, 0.08), p.y + 0.04); }
    { const H = LMK.haji; curbPath([[H.x0 - 0.06, H.z - 1.8], [H.x0 - 0.06, H.z + 1.8]], () => false, 0.07); }
    { const Q = LMK.quay; curbPath([[Q.x0 + 0.1, Q.zf + 0.08], [Q.x0 + 4, Q.zf + 0.08]], () => false, 0.09); }
    sgCurbsDone = true;
  }
  // 광장 원판 · 바닷가 산책로 안쪽 · 라군 산책로 바깥 가장자리 (풀밭과 만나는 곳) 연석 (2026-12-17)
  function sgAreaCurbs() {
    const P = SGL.plaza, L = SGL.lag;
    const onSeg = (x, z) => SG_SEGS.some((o) => inSegPave(x, z, o, 0.08));
    const skipX = (x, z) => islR(x, z, 1.6) > 1 || SG_CURB_SKIP.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1); // 바닷가 화강암 테 · 선착장 입구 쪽은 뺌
    { const R = P.Rf + 0.2, pts = []; for (let k = 0; k <= 720; k++) { const a = (k / 720) * Math.PI * 2; pts.push([P.x + Math.cos(a) * R, P.z + Math.sin(a) * R]); }
      // 반달 샵하우스 줄(동 · 서) 아케이드 바닥 아래는 뺌 (줄 바닥 범위로 정확히)
      curbPath(pts, (x, z) => inShopRow(x, z) || onSeg(x, z) || sgAreaPave(x, z, 0.08, 'plaza') || skipX(x, z), 0.095); }
    { const s0 = ISL_S[0] + 0.03, s1 = ISL_S[1] - 0.03, N = 2400, pts = []; for (let k = 0; k <= N; k++) pts.push(islPt(s0 + ((s1 - s0) * k) / N, 6.7)); // 산책로가 깔린 범위와 똑같이
      curbPath(pts, (x, z) => onSeg(x, z) || sgAreaPave(x, z, 0.08, 'isl') || skipX(x, z), 0.09);
      // 수로 쪽에서 끊기는 산책로 끝 (가로 연석)
      for (const s of [s0, s1]) { const q = []; for (let k = 0; k <= 12; k++) q.push(islPt(s, 1.6 + (5.1 * k) / 12)); curbPath(q, () => false, 0.09); } }
    // 샵하우스 줄 남쪽 끝 잔디 삼각형 메움 (포장 + 줄 뒷벽 선을 따라 연석)
    for (const c of sgCornerPolys()) { const v2 = c.pts.map(([x, z]) => new T.Vector2(x, z)), tris = T.ShapeUtils.triangulateShape(v2, []);
      for (const [a, b, d] of tris) pavB.tri3([v2[a].x, 0.055, v2[a].y], [v2[b].x, 0.055, v2[b].y], [v2[d].x, 0.055, v2[d].y], [0, 1, 0]);
      const q = []; for (let k = 0; k <= 30; k++) q.push(c.E(-9.3 - (6 * k) / 30)); curbPath(q, (x, z) => sgAreaPave(x, z, 0.08, 'corner'), 0.095); }
    { const t0 = -LAG_T, t1 = Math.PI + LAG_T, N = 900, pts = []; for (let k = 0; k <= N; k++) pts.push(lagPt(t0 + ((t1 - t0) * k) / N, L.prom + 1.6));
      curbPath(pts, (x, z) => onSeg(x, z) || sgAreaPave(x, z, 0.08, 'lag') || skipX(x, z), 0.09);
      for (const t of [t0, t1]) { const q = []; for (let k = 0; k <= 12; k++) q.push(lagPt(t, 1.7 + (5.9 * k) / 12)); curbPath(q, () => false, 0.09); } } // 수로 쪽 끝 (가로 연석)
  }
  // 연석을 안 놓는 자리 (다른 바닥 · 건물과 붙는 곳) [x0, z0, x1, z1]
  const SG_CURB_SKIP = [[11.8, -88.5, 14.3, -79.5], [-14.3, -88.5, -11.8, -79.5], [-58.8, -74.8, -55.4, -71.2]]; // 이중나선 다리 화강암 디딤판 양쪽 · 하지 레인 회랑 바닥

  // ---------- 바다 · 섬 땅 · 방파제 · 난간 · 바닷가 산책로 · 물빛 선착장 ----------
  function sgIsland() {
    const t0 = [1, 0], lvl = -0.8;
    // 바다 (수평선까지 · 반사되는 물로 바뀜 lakeReflect)
    { const g = new T.PlaneGeometry(7200, 7200); g.rotateX(-Math.PI / 2); const m = meshAdd(g, M.water, 0, lvl, 0, scene, false); m.name = 't5-water'; }
    // 섬 땅
    const P = islandPoly();
    { const sh = new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z))); const g = new T.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2);
      const col = []; for (let i = 0; i < g.attributes.position.count; i++) col.push(0.3, 0.42, 0.2); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const m = new T.Mesh(g, terrainMat || (terrainMat = terrainMaterial(true))); m.receiveShadow = true; m.name = 't5-ground'; scene.add(m); }
    // 방파제 (물 쪽 벽) + 화강암 테 + 난간
    const n = P.length;
    let area = 0; for (let i = 0; i < n; i++) { const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % n]; area += x0 * z1 - x1 * z0; }
    const sg = area > 0 ? 1 : -1;
    // (2026-12-13 태현님 요청) 선착장 입구는 뚫어 둠: 변을 0.5m 이하 조각으로 나눠 입구 · 다리 자리만 정확히 비우고, 끊긴 끝에는 기둥을 세워 마감
    const jw = SGL.jetty.x1 + 0.35;
    const gapAt = (x, z) => (Math.abs(x) < jw && z > 90) || (Math.abs(z - SGL.bridge.z) < SGL.bridge.w / 2 + 0.6 && Math.abs(x) < 16);
    let railAcc = 0; const capPts = [];
    for (let i = 0; i < n; i++) {
      const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-3) continue;
      const tx = (x1 - x0) / L, tz = (z1 - z0) / L, ox = -tz * sg, oz = tx * sg; // ox,oz = 땅 쪽
      concB.quad([x0, -2.6, z0], [x1, -2.6, z1], [x1, 0.03, z1], [x0, 0.03, z0], [-ox, 0, -oz]);
      granB.quad([x0, 0.035, z0], [x1, 0.035, z1], [x1 + ox * 1.6, 0.035, z1 + oz * 1.6], [x0 + ox * 1.6, 0.035, z0 + oz * 1.6], [0, 1, 0]);
      const K = Math.max(1, Math.ceil(L / 0.5));
      for (let k = 0; k < K; k++) {
        const a = (k / K) * L, b = ((k + 1) / K) * L, l = b - a, mx = x0 + tx * (a + l / 2), mz = z0 + tz * (a + l / 2);
        const gap = gapAt(mx + ox * 0.45, mz + oz * 0.45);
        if (gap) { if (!gapAt(x0 + tx * (a - 0.5), z0 + tz * (a - 0.5)) || !gapAt(x0 + tx * (b + 0.5), z0 + tz * (b + 0.5))) capPts.push([mx + ox * 0.45, mz + oz * 0.45]); continue; }
        marbleB.box([mx + ox * 0.2, 0, mz + oz * 0.2], [tx, tz], l + 0.02, 0.4, 0.22, 0);
        ironB.box([mx + ox * 0.45, 0, mz + oz * 0.45], [tx, tz], l + 0.02, 0.06, 0.06, 1.02);
        ironB.box([mx + ox * 0.45, 0, mz + oz * 0.45], [tx, tz], l + 0.02, 0.03, 0.03, 0.55);
        railAcc += l; if (railAcc > 2.4) { railAcc = 0; ironB.box([mx + ox * 0.45, 0, mz + oz * 0.45], t0, 0.07, 0.07, 1.06, 0); }
      }
    }
    // 끊긴 난간 끝 마감 기둥 (대리석 몸 + 쇠 갓) · 다리 쪽은 다리 난간이 이어 받으므로 선착장 입구만
    for (const [px, pz] of capPts) { if (!(pz > 90)) continue; marbleB.box([px, 0, pz], t0, 0.5, 0.5, 1.15, 0); ironB.box([px, 0, pz], t0, 0.62, 0.62, 0.08, 1.15); circ(px, pz, 0.4, 1.3); }
    // 바닷가 산책로 (섬 둘레 안쪽 5m 띠) + 가로등 + 야자
    { const s0 = ISL_S[0] + 0.03, s1 = ISL_S[1] - 0.03, N = 200, d = 5.2; let acc = 0, pv = null;
      for (let k = 0; k < N; k++) {
        const sa = s0 + ((s1 - s0) * k) / N, sb = s0 + ((s1 - s0) * (k + 1)) / N, a0 = islPt(sa, 1.5), a1 = islPt(sb, 1.5), b0 = islPt(sa, d + 1.5), b1 = islPt(sb, d + 1.5);
        pavB.quad([a0[0], 0.05, a0[1]], [a1[0], 0.05, a1[1]], [b1[0], 0.05, b1[1]], [b0[0], 0.05, b0[1]], [0, 1, 0]);
        if (pv) acc += Math.hypot(a0[0] - pv[0], a0[1] - pv[1]); pv = a0;
        if (acc > 13) { acc = 0; const [lx, lz] = islPt(sa, d + 2.4); if (!(Math.abs(lx) < 8 && lz > 90) && !(Math.abs(lx) < 16 && lz < -90)) { sgLamp(lx, lz, 1.0, 0, false); const [px, pz] = islPt(sa, d + 4.8); PALMS.push([px, 0, pz, 1.0 + rnd() * 0.25]); } }
      }
    }
    // 물빛 선착장 (나무 데크 · 말뚝 · 등 · 수상 택시)
    { const j = SGL.jetty, cx = (j.x0 + j.x1) / 2, L = j.z1 - j.z0, zc = (j.z0 + j.z1) / 2;
      let zE = j.z0; while (zE < j.z1 && islR(0, zE + 0.05, 0) <= 1) zE += 0.05; // 방파제 선 (섬 끝)
      const dz0 = zE - 0.25, dL = j.z1 - dz0, dzc = (dz0 + j.z1) / 2; void L; void zc;
      // (2026-12-15 점검 수정) 첫 화면(스폰) 데크가 너무 어두워 → 데크 판만 밝은 티크 재질(은은한 자체 발광)로 따로 그림
      { const deckB = lmGB(1.4); deckB.box([cx, 0, dzc], [0, 1], dL, j.x1 - j.x0, 0.3, -0.24);
        const dm = M.wood.clone(); dm.color.setHex(0xa87450); dm.emissive = new T.Color(0x4a2e1a); dm.emissiveMap = dm.map || null; dm.emissiveIntensity = 0.45; dm.roughness = 0.62; lmAdd(deckB, dm, 't7-jetty-deck', scene, false); }
      // 데크 테두리 각재 (가장자리 마감)
      for (const s of [-1, 1]) woodB.box([s * (j.x1 - 0.06), 0, dzc], [0, 1], dL, 0.12, 0.12, -0.36);
      woodB.box([cx, 0, j.z1 - 0.06], t0, j.x1 - j.x0, 0.12, 0.12, -0.36);
      for (let z = zE + 1.6; z < j.z1; z += 3.2) for (const s of [-1, 1]) { woodB.box([s * (j.x1 - 0.15), 0, z], t0, 0.34, 0.34, 2.6, -2.6); }
      for (let z = zE + 4.6; z < j.z1 - 1; z += 6) for (const s of [-1, 1]) sgLamp(s * (j.x1 - 0.35), z, 0.62, 0.06, false);
      // 난간: 기둥 1.6m 간격 + 위 · 가운데 가로대. 동쪽(+x)은 수상 택시 타는 자리(z 110.5~117.5)를 열어 둠
      const railRun = (x, za, zb) => { const l = zb - za; if (l < 0.3) return; const zm = (za + zb) / 2; ironB.box([x, 0, zm], [0, 1], l, 0.06, 0.06, 1.0); ironB.box([x, 0, zm], [0, 1], l, 0.03, 0.03, 0.55); const m = Math.max(1, Math.round(l / 1.6)); for (let k = 0; k <= m; k++) ironB.box([x, 0, za + (l * k) / m], t0, 0.07, 0.07, 1.0, 0.06); };
      const rz0 = zE + 0.9, xr = j.x1 - 0.14;
      railRun(-xr, rz0, j.z1 - 0.14);
      railRun(xr, rz0, 110.5); railRun(xr, 117.5, j.z1 - 0.14);
      // (2026-12-15 점검 수정) 난간 충돌: 남쪽 끝 · 옆 난간에 캐릭터가 겹치던 것 (낮은 막힘이라 카메라는 그대로)
      const obsN = (...a) => { obs(...a); OBS[OBS.length - 1].nt = 1; }; // nt = 나무 심기 · 나무 크기 검사에서는 빼서 나무 배치가 예전 그대로
      obsN(-xr - 0.1, -xr + 0.1, rz0, j.z1, 1.2, -1); obsN(xr - 0.1, xr + 0.1, rz0, 110.5, 1.2, -1); obsN(xr - 0.1, xr + 0.1, 117.5, j.z1, 1.2, -1);
      for (const s of [-1, 1]) obsN(Math.min(s * 1.6, s * xr) - 0.06, Math.max(s * 1.6, s * xr) + 0.06, j.z1 - 0.26, j.z1 + 0.1, 1.2, -1);
      for (const s of [-1, 1]) { const a = s * 1.6, b = s * xr, m = (a + b) / 2, l = Math.abs(b - a); ironB.box([m, 0, j.z1 - 0.14], t0, l, 0.06, 0.06, 1.0); ironB.box([m, 0, j.z1 - 0.14], t0, l, 0.03, 0.03, 0.55); ironB.box([a, 0, j.z1 - 0.14], t0, 0.09, 0.09, 1.1, 0.06); } // 승선교 자리 비움 (2026-12-14)
      // 택시 타는 자리: 계단 대신 낮은 고무 범퍼 두 개
      for (const z of [111, 117]) ironB.box([j.x1 + 0.05, 0, z], t0, 0.18, 0.5, 0.5, -0.35);
      // 수상 택시 (옆에 대어 둠)
      const G = new T.Group(); G.position.set(7.2, lvl + 0.1, 114); G.rotation.y = Math.PI / 2; G.name = 't7-taxi'; scene.add(G);
      const hull = new T.Mesh(new T.CylinderGeometry(1.9, 1.5, 11, 16, 1, false, 0, Math.PI), new T.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.45 })); hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI; hull.scale.set(1, 1, 0.9); G.add(hull);
      const cab = new T.Mesh(new T.BoxGeometry(5.4, 1.5, 2.8), new T.MeshStandardMaterial({ color: 0x1d6b6a, roughness: 0.4, emissive: 0x0e3a3a, emissiveIntensity: 0.6 })); cab.position.set(-0.6, 1.0, 0); G.add(cab);
      const rf = new T.Mesh(new T.BoxGeometry(6.2, 0.14, 3.2), new T.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.5 })); rf.position.set(-0.6, 1.85, 0); G.add(rf);
      const wl = []; for (let k = 0; k < 6; k++) wl.push(-3 + k * 0.95, 1.1, 1.42, -3 + k * 0.95, 1.1, -1.42); const p = glowPoints(wl, 0.9, G, 't7-taxi-win'); if (p) p.material.color.setHex(0xffe0a8);
      obs(5.2, 9.2, 108.4, 119.6, 3, -3); OBS[OBS.length - 1].nt = 1; circ(7.2, 114, 5.8, 3, -3); CIRC[CIRC.length - 1].nt = 1; // (2026-12-15) 둥근 막힘(반지름 5.8)이 데크 동쪽 2m를 막던 것 → 걷기는 배 모양 상자, 예전 원은 나무 배치용으로만 남김
      TICKS.push((t) => { G.position.y = lvl + 0.1 + Math.sin(t * 0.8) * 0.06; G.rotation.z = Math.sin(t * 0.6) * 0.012; });
      // (2026-12-17 태현님 요청) 선착장 표지판은 광장 표지판 자리(-5.2, 104.6)로 옮김 · 여기 있던 것은 없앰
      infoBox('jetty', 0, 1.5, 110, 8, 3, 26);
    }
    // 라군 (물은 바다와 같은 높이 · 막힘만 등록) + 라군 산책로
    addWater({ pts: lagoonPoly(), y: lvl, onsen: true });
    { const L = SGL.lag, t0a = -LAG_T, t1a = Math.PI + LAG_T, N = 150; let acc = 0, pv = null;
      for (let k = 0; k < N; k++) {
        const ta = t0a + ((t1a - t0a) * k) / N, tb = t0a + ((t1a - t0a) * (k + 1)) / N;
        const a0 = lagPt(ta, 1.6), a1 = lagPt(tb, 1.6), b0 = lagPt(ta, L.prom + 1.6), b1 = lagPt(tb, L.prom + 1.6);
        pavB.quad([a0[0], 0.05, a0[1]], [a1[0], 0.05, a1[1]], [b1[0], 0.05, b1[1]], [b0[0], 0.05, b0[1]], [0, 1, 0]);
        if (pv) acc += Math.hypot(a0[0] - pv[0], a0[1] - pv[1]); pv = a0;
        if (acc > 11) { acc = 0; const [lx, lz] = lagPt(ta, L.prom + 2.4); sgLamp(lx, lz, 1.0, 0, true); const [px, pz] = lagPt(ta, L.prom + 5.5); PALMS.push([px, 0, pz, 1.05 + rnd() * 0.2]); }
        // 물가 벤치
        if (k % 14 === 7) { const [bx, bz] = lagPt(ta, L.prom + 0.9), ang = Math.atan2(-(Math.sin(ta) * (L.rx)), Math.cos(ta) * L.rz); const tv = [Math.cos(ang), Math.sin(ang)]; void tv; const tx = -Math.sin(ta) * L.rx, tz = Math.cos(ta) * L.rz, tl = Math.hypot(tx, tz) || 1; const t2 = [tx / tl, tz / tl], nx2 = -t2[1], nz2 = t2[0]; // (2026-12-17 도로 마감) 통 쇠 덩어리 벤치(길 위 검은 블록처럼 보임) → 나무 살 의자 + 쇠 다리 · 등받이
          for (const o of [-0.17, 0, 0.17]) woodB.box([bx + nx2 * o, 0, bz + nz2 * o], t2, 2.1, 0.14, 0.05, 0.42);
          for (const yb of [0.6, 0.78]) woodB.box([bx - nx2 * 0.26, 0, bz - nz2 * 0.26], t2, 2.1, 0.04, 0.12, yb);
          for (const s of [-0.85, 0.85]) { const cx = bx + t2[0] * s, cz = bz + t2[1] * s; ironB.box([cx, 0, cz], t2, 0.06, 0.5, 0.42, 0); ironB.box([cx - nx2 * 0.26, 0, cz - nz2 * 0.26], t2, 0.06, 0.05, 0.92, 0); }
          circ(bx, bz, 0.9, 1.0); }
      }
    }
    signPost(-6.5, -3.5, 0, 'lagoon');
  }

  // ---------- 반달 샵하우스 광장 (분수 · 안내데스크 · 추억 공방) ----------
  // 샵하우스 한 줄 (지역 좌표: x = 깊이(앞 = +x, 광장 쪽), z = 길이 방향) → 세계 좌표 W()
  function shopRowW(ox, oz, ix, iz, L, nU, ci0) {
    const tx = -iz, tz = ix; // 길이 방향(접선)
    const W = (lx, lz) => [ox + ix * lx + tx * lz, oz + iz * lx + tz * lz];
    const V = (lx, y, lz) => { const [x, z] = W(lx, lz); return [x, y, z]; };
    const tD = [ix, iz], tA = [tx, tz];
    const s = -1, D = 3.6, A = 1.5, H1 = 3.6, H2 = 7.0, za = -L / 2, zb = L / 2;
    const xi = s * 5.6, xs = s * (5.6 + A), xo = s * (5.6 + D), uw = L / nU, nf = [ix, 0, iz];
    const bx = (B, lx, lz, t, w, d, h, y0) => { const [x, z] = W(lx, lz); B.box([x, 0, z], t, w, d, h, y0); };
    tileFB.quad(V(xi, 0.06, za), V(xs, 0.06, za), V(xs, 0.06, zb), V(xi, 0.06, zb), [0, 1, 0], [[0, 0], [A / 0.8, 0], [A / 0.8, L / 0.8], [0, L / 0.8]]);
    plasterB.quad(V(xi, H1 - 0.02, za), V(xs, H1 - 0.02, za), V(xs, H1 - 0.02, zb), V(xi, H1 - 0.02, zb), [0, -1, 0]);
    let ci = ci0;
    for (let k = 0; k < nU; k++) {
      const z0 = za + k * uw, z1 = z0 + uw, q = ci++ % 6, ua = [[0, 0], [1, 0], [1, 1], [0, 1]];
      shopGB[q % 3].quad(V(xs, 0, z1), V(xs, 0, z0), V(xs, H1, z0), V(xs, H1, z1), nf, ua);
      shopUB[q].quad(V(xi, H1, z1), V(xi, H1, z0), V(xi, H2, z0), V(xi, H2, z1), nf, ua);
      bx(plasterB, (xs + xo) / 2 - s * 0.08, z0, tD, D - A - 0.04, 0.24, H1, 0); // (2026-12-13) 겹침 정리: 앞 6cm 내밂 · 뒤는 뒷벽 속
      bx(plasterB, (xi + xo) / 2, z0, tD, D + 0.1, 0.28, 1.25, H2);
    }
    bx(plasterB, (xi + xo) / 2, zb, tD, D + 0.1, 0.28, 1.25, H2);
    bx(plasterB, (xs + xo) / 2 - s * 0.08, zb, tD, D - A - 0.04, 0.24, H1, 0);
    for (let k = 0; k <= nU; k++) { const zc = za + k * uw; bx(stoneB, s * 5.82, zc, tD, 0.5, 0.5, 0.35, 0); bx(plasterB, s * 5.82, zc, tD, 0.38, 0.38, H1, 0); bx(plasterB, s * 5.82, zc, tD, 0.5, 0.5, 0.18, H1 - 0.3); const [cx, cz] = W(s * 5.82, zc); circ(cx, cz, 0.26, H1 + 0.4); }
    bx(plasterB, s * 5.7, 0, tA, L + 0.2, 0.36, 0.34, H1 - 0.1);
    bx(plasterB, s * 5.5, 0, tA, L + 0.3, 0.5, 0.22, H2 - 0.2); bx(plasterB, s * 5.45, 0, tA, L + 0.4, 0.6, 0.12, H2 + 0.02);
    const yr = H2 + 1.35, xr = s * (5.6 + D * 0.55);
    kawaraB.quad(V(s * 5.3, H2 + 0.12, za - 0.2), V(s * 5.3, H2 + 0.12, zb + 0.2), V(xr, yr, zb + 0.2), V(xr, yr, za - 0.2), [ix * 0.5, 1, iz * 0.5]);
    kawaraB.quad(V(xr, yr, za - 0.2), V(xr, yr, zb + 0.2), V(s * (5.6 + D + 0.3), H2 + 0.12, zb + 0.2), V(s * (5.6 + D + 0.3), H2 + 0.12, za - 0.2), [-ix * 0.5, 1, -iz * 0.5]);
    for (const zE of [za, zb]) plasterB.tri3(V(xi, H2, zE), V(xo, H2, zE), V(xr, yr - 0.05, zE), [zE === za ? -tx : tx, 0, zE === za ? -tz : tz]);
    bx(plasterB, xo - s * 0.1, 0, tA, L, 0.2, H2, 0);
    for (const zE of [za, zb]) bx(plasterB, (xi + xo) / 2 - s * 0.07, zE, tD, D - 0.06, 0.2, H2 - H1, H1); // 끝벽: 앞 4cm 내밂 · 뒤는 뒷벽 속
    for (let k = -1; k <= 1; k++) { const [cx, cz] = W((xs + xo) / 2, (k * L) / 3); circ(cx, cz, Math.min(L / 3, D) * 0.75, H2 + 4); }
    for (let z = za + uw / 2; z < zb; z += uw) { const [x, zz] = W(s * 6.35, z); LAMPS.push([x, H1 - 0.35, zz, 0.16]); glowPts.push(x, H1 - 0.4, zz); const [gx, gz] = W(s * 5.2, z); glowPts.push(gx, 0.25, gz); }
    return ci;
  }
  function sgPlaza() {
    const P = SGL.plaza, t0 = [1, 0];
    // 광장 바닥 (페라나칸 무늬 돌 · 동심원 띠)
    { const N = 72, R = P.Rf + 0.2; for (let k = 0; k < N; k++) { const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2; pavB.tri3([P.x, 0.055, P.z], [P.x + Math.cos(a0) * R, 0.055, P.z + Math.sin(a0) * R], [P.x + Math.cos(a1) * R, 0.055, P.z + Math.sin(a1) * R], [0, 1, 0]); }
      // 멀리서도 바닥에 묻히지 않게 (2026-12-14 태현님 요청: 지나갈 때만 보이던 타일 띠) — 살짝 띄우고 깊이를 앞으로 당김
      const ringM = M.tileSG.clone(); ringM.polygonOffset = true; ringM.polygonOffsetFactor = -4; ringM.polygonOffsetUnits = -8;
      for (const rr of [9.5, 16.5]) { const g = new T.RingGeometry(rr - 0.45, rr + 0.45, 96); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 0.8, ps.getZ(i) / 0.8); const m = meshAdd(g, ringM, P.x, 0.09, P.z, scene, false); m.name = 't7-plaza-ring'; m.renderOrder = 1; } }
    // 분수 (가운데): 둥근 화강암 수반 + 물 + 물줄기(빛)
    { const X = P.x, Z = P.z, r = 5.2;
      meshAdd(new T.CylinderGeometry(r + 0.5, r + 0.7, 0.7, 48), M.stone, X, 0.35, Z); meshAdd(new T.CylinderGeometry(r + 0.1, r + 0.1, 0.06, 64), M.water, X, 0.72, Z, scene, false);
      { const tg = new T.TorusGeometry(r + 0.32, 0.26, 10, 72); tg.rotateX(Math.PI / 2); meshAdd(tg, M.stone, X, 0.76, Z); }
      meshAdd(new T.CylinderGeometry(1.4, 1.8, 1.3, 24), M.stone, X, 1.3, Z); meshAdd(new T.CylinderGeometry(2.4, 1.2, 0.3, 24), M.stone, X, 2.05, Z);
      circ(X, Z, r + 0.8, 1.0);
      // 물줄기 (2026-12-14 태현님 요청: 빛 막대 → 실사급) = 물방울 입자(포물선) + 흐르는 물기둥 심 + 물보라 · 수면 위 빛 웅덩이(아래에서 비추는 조명)
      const mobF = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
      const FU = { uT: { value: 0 }, uS: { value: (renderer.getPixelRatio ? renderer.getPixelRatio() : 1) } };
      const lvl = 0.75, NJ = 12, RJ = 3.6, TOPY = 2.25;
      { const per = mobF ? 70 : 140, perC = mobF ? 260 : 560, n = NJ * per + perC, pos = new Float32Array(n * 3), a1 = new Float32Array(n * 4), a2 = new Float32Array(n * 2); let q = 0; const rr = sgRng(6161);
        const put = (bx, by, bz, jet, top) => { pos[q * 3] = bx; pos[q * 3 + 1] = by; pos[q * 3 + 2] = bz; a1[q * 4] = jet; a1[q * 4 + 1] = rr(); a1[q * 4 + 2] = (rr() - 0.5) * 2; a1[q * 4 + 3] = (rr() - 0.5) * 2; a2[q * 2] = top; a2[q * 2 + 1] = rr(); q++; };
        for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2; for (let i = 0; i < per; i++) put(X + Math.cos(a) * RJ, lvl, Z + Math.sin(a) * RJ, k, 0); }
        for (let i = 0; i < perC; i++) put(X, TOPY, Z, NJ, 1);
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aJ', new T.BufferAttribute(a1, 4)); g.setAttribute('aK', new T.BufferAttribute(a2, 2));
        const mat = new T.ShaderMaterial({ uniforms: { ...FU, uC: { value: new T.Vector2(X, Z) }, uL: { value: lvl } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
          vertexShader: `uniform float uT, uS, uL; uniform vec2 uC; attribute vec4 aJ; attribute vec2 aK; varying float vA, vH;
            void main() {
              float top = aK.x, jet = aJ.x;
              float amp = top > .5 ? 4.6 + .8 * sin(uT * .7) : 2.3 + .25 * sin(uT * 1.1 + jet * .5);
              float g = 9.8, v0 = sqrt(2. * g * amp);
                            float life = (v0 + v0) / g;
              float t = fract(uT / life + aJ.y) * life;
              vec2 toC = uC - position.xz; float L = length(toC); vec2 dir = L > .01 ? toC / L : vec2(0.);
              vec2 vh = top > .5 ? vec2(aJ.z, aJ.w) * .55 : dir * (1.75 / life) + vec2(aJ.z, aJ.w) * .08;
              vec3 p = position + vec3(vh.x * t, v0 * t - .5 * g * t * t, vh.y * t);
              p.y = max(p.y, position.y - .02);
              float k = t / life; vA = smoothstep(0., .04, k) * (1. - smoothstep(.9, 1., k)) * (.5 + .5 * aK.y);
              vH = clamp((p.y - uL) / (top > .5 ? 6. : 3.), 0., 1.);
              vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
              gl_PointSize = uS * (top > .5 ? 70. : 58.) * (.55 + .7 * aK.y) / -mv.z;
            }`,
          fragmentShader: `varying float vA, vH; void main() { vec2 c = gl_PointCoord - .5; float d = dot(c, c) * 4.; float a = exp(-d * 3.4) * vA; if (a < .01) discard;
            vec3 lit = mix(vec3(1., .93, .78), vec3(.82, .93, 1.), smoothstep(0., .6, vH)); gl_FragColor = vec4(lit * a * .55, a); }` });
        const pts = new T.Points(g, mat); pts.frustumCulled = false; pts.name = 't7-fountain-drops'; pts.renderOrder = 6; scene.add(pts); }
      // 흐르는 물기둥 심 (가운데 + 둘레 12 포물선)
      const flowT = canvasTex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const q = sgRng(66); for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(230,244,255,${0.12 + 0.42 * q()})`; g.fillRect(x, 0, 2, h); } for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + q() * 0.5})`; g.fillRect(q() * w, q() * h, 1 + q() * 2, 8 + q() * 26); } });
      flowT.wrapS = flowT.wrapT = T.RepeatWrapping; flowT.repeat.set(1, 3);
      const coreM = new T.MeshBasicMaterial({ map: flowT, color: 0xd8eeff, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
      const cores = [];
      { const cg = new T.CylinderGeometry(0.07, 0.16, 1, 14, 1, true); cg.translate(0, 0.5, 0); const c = new T.Mesh(cg, coreM); c.position.set(X, TOPY, Z); c.renderOrder = 5; c.name = 't7-fountain-core'; scene.add(c); cores.push(c); }
      { const parts = []; for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), h = 2.3, land = 1.85;
          const curve = new T.QuadraticBezierCurve3(new T.Vector3(X + c * RJ, lvl, Z + s * RJ), new T.Vector3(X + c * (RJ + land) / 2, lvl + h * 2, Z + s * (RJ + land) / 2), new T.Vector3(X + c * land, lvl, Z + s * land));
          parts.push(new T.TubeGeometry(curve, 24, 0.045, 6, false)); }
        const arcM = coreM.clone(); arcM.opacity = 0.45; arcM.map = flowT.clone(); arcM.map.needsUpdate = true; arcM.map.repeat.set(4, 1);
        const mergeUV = (gs) => { let n = 0; const ng = gs.map((x) => (x.index ? x.toNonIndexed() : x)); for (const x of ng) n += x.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), UVa = new Float32Array(n * 2); let o = 0; for (const x of ng) { P.set(x.attributes.position.array, o * 3); N.set(x.attributes.normal.array, o * 3); UVa.set(x.attributes.uv.array, o * 2); o += x.attributes.position.count; } const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('uv', new T.BufferAttribute(UVa, 2)); return out; };
        const am = new T.Mesh(mergeUV(parts), arcM); am.renderOrder = 5; am.name = 't7-fountain-arcs'; scene.add(am); cores.push(am); }
      // 수면 위 빛 웅덩이 (물속 조명) + 물보라 고리
      const poolT = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      const lights = [];
      for (let k = 0; k <= NJ; k++) { const ctr = k === NJ, a = (k / NJ) * Math.PI * 2, x = ctr ? X : X + Math.cos(a) * RJ, z = ctr ? Z : Z + Math.sin(a) * RJ;
        const m = new T.Mesh(new T.CircleGeometry(ctr ? 1.6 : 0.85, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: poolT, color: k % 2 ? 0x9fe0ff : 0xffe2b0, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
        m.position.set(x, ctr ? TOPY - 0.03 : lvl + 0.02, z); m.renderOrder = 4; m.name = 't7-fountain-light'; scene.add(m); lights.push(m); }
      { const sp = []; for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2; sp.push(X + Math.cos(a) * 1.85, lvl + 0.12, Z + Math.sin(a) * 1.85, X + Math.cos(a) * RJ, lvl + 0.1, Z + Math.sin(a) * RJ); } for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; sp.push(X + Math.cos(a) * 1.9, TOPY + 0.12, Z + Math.sin(a) * 1.9); }
        const mist = glowPoints(sp, 0.9, scene, 't7-fountain-mist'); if (mist) { mist.material.color.setHex(0xe8f4ff); mist.material.opacity = 0.32; SGT.fMist = mist; } }
      const gl = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; gl.push(X + Math.cos(a) * (r - 0.3), 0.7, Z + Math.sin(a) * (r - 0.3)); } const gp = glowPoints(gl, 1.0, scene, 't7-fountain-glow'); if (gp) { gp.material.color.setHex(0x8fdcff); gp.material.opacity = 0.45; }
      TICKS.push((t) => { FU.uT.value = t; const ch = 4.6 + 0.8 * Math.sin(t * 0.7); cores[0].scale.set(1, ch * 0.92, 1); flowT.offset.y = (-t * 1.4) % 1; cores[1].material.map.offset.x = (-t * 0.9) % 1;
        lights.forEach((m, i) => { m.material.opacity = 0.45 + 0.12 * Math.sin(t * 1.3 + i); }); if (SGT.fMist) SGT.fMist.material.opacity = 0.26 + 0.08 * Math.sin(t * 2.1); });
      infoBox('plaza', X, 2, Z, r * 2, 4, r * 2);
    }
    // 반달 샵하우스 두 줄 (서 · 동)
    let ci = 0;
    for (const [a0, a1] of [[150, 210], [-30, 30]]) {
      const nR = 5, step = (a1 - a0) / (nR - 1);
      for (let k = 0; k < nR; k++) {
        const a = ((a0 + k * step) * Math.PI) / 180, ux = Math.cos(a), uz = Math.sin(a);
        const L = 2 * Math.tan(((Math.abs(step) * Math.PI) / 180) / 2) * (P.Rf) * 0.98;
        const R0 = P.Rf - 5.6;
        ci = shopRowW(P.x + ux * R0, P.z + uz * R0, -ux, -uz, L, 2, ci);
      }
    }
    // 광장 가로등 · 화분 야자
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + Math.PI / 12; const x = P.x + Math.cos(a) * 12.5, z = P.z + Math.sin(a) * 12.5; if (Math.abs(Math.cos(a)) > 0.9) continue; sgLamp(x, z, 1.0, 0, true); }
    for (const [x, z] of [[-13, 95], [13, 95], [-5.5, 61], [5.5, 61]]) { meshAdd(new T.CylinderGeometry(1.5, 1.7, 0.6, 24), M.stoneDark, x, 0.3, z); PALMS.push([x, 0.6, z, 1.1]); circ(x, z, 1.8, 0.7); FLORA.push({ k: 'ring', zone: 'plaza', mix: z > 80 ? 'plazaA' : 'plazaB', x, z, y: 0.612, r0: 0.42, r1: 1.34, s0: 0, s1: 1.4 }); }
    pavilion(C.desk.x, C.desk.z, 'desk', C.desk.ry);
    pavilion(C.shop.x, C.shop.z, 'shop', C.shop.ry);
    signPost(-5.2, 104.6, 0, 'jetty'); // (2026-12-17 태현님 요청) 샵하우스 광장 표지판 없애고 이 자리에 선착장 표지판
  }
  // ---------- 길 (광장 → 라군 · 봉안당 · 슈퍼트리 · 구름 숲 · 두리안 · 난초 정원) ----------
  function sgPaths() {
    const L = SGL.lag, zS = L.z + L.rz + L.prom + 1.6;
    pathSeg(0, SGL.plaza.z - SGL.plaza.Rf + 0.5, 0, zS - 0.5, 7.0);
    for (let z = zS + 5; z < SGL.plaza.z - SGL.plaza.Rf - 2; z += 8) for (const s of [-1, 1]) PALMS.push([s * 5.4, 0, z, 1.15]);
    for (let z = zS + 9; z < SGL.plaza.z - SGL.plaza.Rf - 2; z += 16) for (const s of [-1, 1]) sgLamp(s * 4.4, z, 1.0, 0, true);
    const H = C.hall, stairZ = H.z + 21.3 + 12;
    pathSeg(-13.5, SGL.plaza.z - 20.5, H.x + 2, stairZ + 1.5, 5.0);
    pathSeg(H.x, stairZ + 3.5, H.x, stairZ - 0.2, 7.6);
    pathSeg(13.5, SGL.plaza.z - 20.5, SGL.grove.x - 10, SGL.grove.z + 18, 5.0);
    pathSeg(SGL.grove.x - 10, SGL.grove.z + 18, SGL.lotus.x + 4, SGL.lotus.z + 8, 4.0);
    pathSeg(H.x - 26, stairZ - 6, SGL.cloud.x + 2, SGL.cloud.z + SGL.cloud.R + 2.5, 4.0);
    pathSeg(SGL.cloud.x + SGL.cloud.R + 1, SGL.cloud.z, -L.rx - L.prom - 1, L.z + 2, 4.0);
    pathSeg(-20, L.z - L.rz - 3, SGL.durian[0][0] + 7, SGL.durian[0][1] + 6, 4.4);
    pathSeg(20, L.z - L.rz - 3, SGL.orchid.x - 3, SGL.orchid.z + 6, 4.4);
    pathSeg(L.rx + L.prom + 1, L.z - 2, SGL.wheel.x - 13, SGL.wheel.z, 4.4); // 관람차 서쪽 계단 앞까지 (2026-12-14)
    pathSeg(SGL.wheel.x - 15, SGL.wheel.z + 1, SGL.wheel.x - 10, SGL.wheel.z + 10, 4.0); // 관람차 → 사원 길 잇기
    // 다리 양쪽 접근로
    for (const s of [-1, 1]) pathSeg(s * 12, SGL.bridge.z, s * 26, SGL.bridge.z + 12, 4.4);
  }
  // ---------- 이중나선 다리 (라군 입구 수로를 건넘) ----------
  function sgBridge() {
    const B = SGL.bridge, Z = B.z, t0 = [1, 0], yAt = (x) => (x <= B.x0 || x >= B.x1 ? 0.04 : B.h * Math.sin(Math.PI * (x - B.x0) / (B.x1 - B.x0)) + 0.04);
    FLOORS.push({ k: 'archX', x0: B.x0, x1: B.x1, z0: Z - B.w / 2, z1: Z + B.w / 2, h: B.h });
    PASS.push([B.x0, B.x1, Z - B.w / 2 - 0.2, Z + B.w / 2 + 0.2]);
    const n = 28;
    for (let k = 0; k < n; k++) { const xa = B.x0 + ((B.x1 - B.x0) * k) / n, xb = B.x0 + ((B.x1 - B.x0) * (k + 1)) / n; const ya = yAt(xa), yb = yAt(xb);
      woodB.quad([xa, ya, Z - B.w / 2], [xb, yb, Z - B.w / 2], [xb, yb, Z + B.w / 2], [xa, ya, Z + B.w / 2], [0, 1, 0]);
      steelB.quad([xa, ya - 0.35, Z - B.w / 2], [xb, yb - 0.35, Z - B.w / 2], [xb, yb - 0.02, Z - B.w / 2], [xa, ya - 0.02, Z - B.w / 2], [0, 0, -1]);
      steelB.quad([xa, ya - 0.35, Z + B.w / 2], [xb, yb - 0.35, Z + B.w / 2], [xb, yb - 0.02, Z + B.w / 2], [xa, ya - 0.02, Z + B.w / 2], [0, 0, 1]);
      steelB.quad([xa, ya - 0.35, Z - B.w / 2], [xb, yb - 0.35, Z - B.w / 2], [xb, yb - 0.35, Z + B.w / 2], [xa, ya - 0.35, Z + B.w / 2], [0, -1, 0]);
      for (const s of [-1, 1]) { glassRail.push([xa, ya, Z + s * (B.w / 2 - 0.1), xb, yb]); }
    }
    for (const s of [-1, 1]) { obs(-SGL.lag.ch, SGL.lag.ch, Z + s * (B.w / 2 + 0.05) - 0.12, Z + s * (B.w / 2 + 0.05) + 0.12, 2.2, -3); }
    // 두 줄 나선 (흰 강관) + 가로대 + 불빛
    const R = 3.4, cy = 2.9, k2 = (Math.PI * 2) / 9.5, helix = [[], []], led = [];
    for (let x = B.x0 - 1.5; x <= B.x1 + 1.5; x += 0.35) { for (let h = 0; h < 2; h++) { const th = x * k2 + h * Math.PI; const p = new T.Vector3(x, yAt(x) + cy + Math.cos(th) * R, Z + Math.sin(th) * R); helix[h].push(p); if (Math.abs(Math.round(x / 0.35) % 3) === 0) led.push(p.x, p.y, p.z); } }
    for (const h of helix) { const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(h), 260, 0.13, 6), M.steelW); tb.castShadow = true; tb.name = 't7-helix'; scene.add(tb); }
    for (let i = 0; i < helix[0].length; i += 5) { const a = helix[0][i], b = helix[1][i]; beam(steelB, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.06); }
    for (let x = B.x0; x <= B.x1 + 0.01; x += (B.x1 - B.x0) / 8) { const th = 0; void th; const ring = new T.Mesh(new T.TorusGeometry(R + 0.15, 0.06, 5, 40), M.steelW); ring.rotation.y = Math.PI / 2; ring.position.set(x, yAt(x) + cy, Z); scene.add(ring); }
    SGT.helixLed = glowPoints(led, 0.85, scene, 't7-helix-led'); if (SGT.helixLed) SGT.helixLed.material.color.setHex(0xff9ad8);
    // 교각
    for (const x of [-6, 6]) { meshAdd(new T.CylinderGeometry(0.5, 0.6, 3.2, 12), M.concrete, x, -1.9 + yAt(x) / 2, Z); }
    signPost(-B.x1 - 4, Z + 4.4, 0, 'bridge');
    infoBox('bridge', 0, 3, Z, B.x1 - B.x0, 7, B.w + 6);
  }
  const glassRail = [];
  function sgGlassRail() {
    if (!glassRail.length) return;
    const P = [], I = []; for (const [xa, ya, z, xb, yb] of glassRail) { const b = P.length / 3; P.push(xa, ya, z, xb, yb, z, xb, yb + 1.05, z, xa, ya + 1.05, z); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, side: T.DoubleSide, depthWrite: false })); m.name = 't7-bridge-glass'; m.renderOrder = 2; scene.add(m);
  }
  // ---------- 난초 정원 (북동쪽): 유리 정자 + 꽃밭 + 아치 ----------
  function sgOrchid() {
    const X = SGL.orchid.x, Z = SGL.orchid.z;
    sgGazebo(X, Z, 4.2);
    for (let k = 0; k < 5; k++) { const a = -0.4 + k * 0.55, r = 10.5, x = X + Math.cos(a + Math.PI) * r, z = Z + Math.sin(a + Math.PI) * r * 0.7; const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push(new T.Vector3(x - 1.4 + 2.8 * u, -0.08 + Math.sin(Math.PI * u) * 3.18, z)); /* (2026-12-17 마감) 아치 다리가 땅 위 8cm 떠 있던 것 → 땅에 박히게 */ } const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.07, 5), M.steelW); scene.add(tb); for (let q = 0; q < 30; q++) { const u = rnd(); _fpArch.push(x - 1.4 + 2.8 * u + (rnd() - 0.5) * 0.3, 0.1 + Math.sin(Math.PI * u) * 3.0 + (rnd() - 0.5) * 0.3, z + (rnd() - 0.5) * 0.4, rnd() < 0.6 ? 1 : 0); } }
    FLORA.push({ k: 'pts', zone: 'orchid', sp: 'vine', pts: _fpArch }); // (2026-12-17) 아치 덩굴 부겐빌레아 (sgFlora)
    for (let k = 0; k < 520; k++) { const a = rnd() * 6.283, r = 6.5 + rnd() * 7; const x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r * 0.8; if (!onIsland(x, z, 7)) continue; _fpX.push(x, 0.32, z, rnd() < 0.55 ? 1 : 0); }
    FLORA.push({ k: 'bands', zone: 'orchid', X, Z, y: 0.06, bands: [[6.9, 8.9, 'orchidA', 0.8, 0], [11.7, 13.5, 'orchidB', 0.8, 0]] }); // (2026-12-17) 잔디 위 점 꽃 대신 연석 두른 띠 화단 두 줄 (sgFlora)
    signPost(X - 9, Z + 9, 0, 'orchid');
    infoBox('orchid', X, 2.5, Z, 14, 5, 12);
  }
  // ---------- 라군 빛의 분수 (2026-12-14 태현님 요청: 실사급 물줄기 · 빛 기둥 + 위에 PETSTARWAY 홀로그램) ----------
  // 물줄기 = GPU 물방울 입자(포물선으로 솟았다 떨어짐) + 흐르는 물기둥 심 + 수면 물보라 / 빛 기둥 = 끝으로 갈수록 옅어지는 부드러운 탐조등
  // 홀로그램 = 바닥 투사기 → 빛 원뿔 → 천천히 도는 PETSTARWAY 글자 고리 + 가운데 도는 별 (주사선 · 깜빡임 · 가장자리 빛)
  function sgShow() {
    const X = SGL.show.x, Z = SGL.show.z, lvl = -0.8, RJ = 7.5, NJ = 24;
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const ring = new T.Mesh(new T.TorusGeometry(RJ, 0.35, 8, 64), M.steelW); ring.rotation.x = Math.PI / 2; ring.position.set(X, lvl + 0.15, Z); scene.add(ring);
    const U = { uT: { value: 0 }, uHue: { value: 0 } };
    // --- 물방울 입자: 바깥 24 + 가운데 1 줄기
    { const per = mob ? 110 : 220, perC = mob ? 450 : 1000, n = NJ * per + perC, pos = new Float32Array(n * 3), a1 = new Float32Array(n * 4), a2 = new Float32Array(n * 2); let q = 0; const r = sgRng(4242);
      const put = (bx, bz, jet, dirx, dirz, top) => { pos[q * 3] = bx; pos[q * 3 + 1] = lvl + 0.1; pos[q * 3 + 2] = bz; a1[q * 4] = jet; a1[q * 4 + 1] = r(); a1[q * 4 + 2] = (r() - 0.5) * 2; a1[q * 4 + 3] = (r() - 0.5) * 2; a2[q * 2] = top ? 1 : 0; a2[q * 2 + 1] = r(); q++; void dirx; void dirz; };
      for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2; for (let i = 0; i < per; i++) put(X + Math.cos(a) * RJ, Z + Math.sin(a) * RJ, k, 0, 0, false); }
      for (let i = 0; i < perC; i++) put(X, Z, NJ, 0, 0, true);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aJ', new T.BufferAttribute(a1, 4)); g.setAttribute('aK', new T.BufferAttribute(a2, 2));
      const m = new T.ShaderMaterial({ uniforms: { ...U, uS: { value: (renderer.getPixelRatio ? renderer.getPixelRatio() : 1) * 1.0 }, uC: { value: new T.Vector2(X, Z) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `uniform float uT, uS, uHue; uniform vec2 uC; attribute vec4 aJ; attribute vec2 aK; varying float vA; varying vec3 vCol;
          vec3 hsl(float h, float s, float l) { vec3 rgb = clamp(abs(mod(h * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.); return l + s * (rgb - .5) * (1. - abs(2. * l - 1.)); }
          void main() {
            float top = aK.x, jet = aJ.x;
            float amp = top > .5 ? 9.0 * (.55 + .45 * abs(sin(uT * .9))) : 4.2 * (.55 + .45 * abs(sin(uT * .9 + jet * .42)));
            float g = 9.8, v0 = sqrt(2. * g * amp), life = 2. * v0 / g * 1.08;
            float t = fract(uT / life + aJ.y) * life;
            vec2 out2 = position.xz - uC; float L = length(out2); vec2 dir = L > .01 ? out2 / L : vec2(0.);
            vec2 spread = vec2(aJ.z, aJ.w) * (top > .5 ? .55 : .28) + dir * (top > .5 ? 0. : .35);
            vec3 p = position + vec3(spread.x * t, v0 * t - .5 * g * t * t, spread.y * t);
            p.y = max(p.y, position.y - .05);
            float k = t / life; vA = smoothstep(0., .06, k) * (1. - smoothstep(.82, 1., k)) * (.55 + .45 * aK.y);
            vec3 tint = hsl(fract(uHue + jet * .02), .7, .62);
            vCol = mix(vec3(.86, .94, 1.), tint, .35 + .25 * k);
            vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
            gl_PointSize = uS * (top > .5 ? 150. : 115.) * (.6 + .6 * aK.y) / -mv.z;
          }`,
        fragmentShader: `varying float vA; varying vec3 vCol; void main() { vec2 c = gl_PointCoord - .5; float d = dot(c, c) * 4.; float a = exp(-d * 3.2) * vA; if (a < .01) discard; gl_FragColor = vec4(vCol * a * .62, a); }` });
      const pts = new T.Points(g, m); pts.frustumCulled = false; pts.name = 't7-show-drops'; pts.renderOrder = 6; scene.add(pts); }
    // --- 흐르는 물기둥 심 (얇고 투명, 위로 흐르는 무늬)
    const coreT = canvasTex(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const r = sgRng(7); for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(235,246,255,${0.12 + 0.4 * r()})`; g.fillRect(x, 0, 2, h); } for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 8 + r() * 26); } });
    coreT.wrapS = coreT.wrapT = T.RepeatWrapping;
    const coreM = new T.MeshBasicMaterial({ map: coreT, color: 0xd6eeff, transparent: true, opacity: 0.42, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
    const cores = [];
    for (let k = 0; k <= NJ; k++) { const top = k === NJ, a = (k / NJ) * Math.PI * 2, g = new T.CylinderGeometry(top ? 0.07 : 0.035, top ? 0.2 : 0.11, 1, 10, 1, true); g.translate(0, 0.5, 0); const m = new T.Mesh(g, coreM); m.position.set(top ? X : X + Math.cos(a) * RJ, lvl + 0.1, top ? Z : Z + Math.sin(a) * RJ); m.name = 't7-show-core'; scene.add(m); cores.push(m); }
    // --- 수면 물보라 고리 (물방울이 떨어지는 자리)
    const foam = []; { const r = sgRng(9); for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2; for (let i = 0; i < 6; i++) { const rr = RJ + 0.4 + r() * 1.3, aa = a + (r() - 0.5) * 0.2; foam.push(X + Math.cos(aa) * rr, lvl + 0.15 + r() * 0.3, Z + Math.sin(aa) * rr); } } for (let i = 0; i < 40; i++) { const aa = r() * 6.28, rr = r() * 2.4; foam.push(X + Math.cos(aa) * rr, lvl + 0.2 + r() * 0.5, Z + Math.sin(aa) * rr); } }
    const fp = glowPoints(foam, 1.1, scene, 't7-show-foam'); if (fp) { fp.material.color.setHex(0xe6f4ff); fp.material.opacity = 0.35; }
    // --- 수면 아래 색 조명 (물줄기 밑 빛 웅덩이)
    const under = []; for (let k = 0; k < NJ; k++) { const a = (k / NJ) * Math.PI * 2; under.push(X + Math.cos(a) * RJ, lvl + 0.05, Z + Math.sin(a) * RJ); } const up = glowPoints(under, 2.4, scene, 't7-show-under'); if (up) up.material.opacity = 0.55;
    // --- 빛 기둥 6개: 부드러운 탐조등 (위로 갈수록 · 가장자리일수록 옅음)
    const beamM = () => new T.ShaderMaterial({ uniforms: { uCol: { value: new T.Color(1, 1, 1) }, uI: { value: 0.42 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: `varying float vY; varying vec3 vN, vV; void main() { vY = uv.y; vec4 wp = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uCol; uniform float uI; varying float vY; varying vec3 vN, vV; void main() { float e = abs(dot(normalize(vN), normalize(vV))); float a = uI * pow(e, 2.2) * pow(1. - vY, 1.6) * (.35 + .65 * smoothstep(0., .04, vY)); gl_FragColor = vec4(uCol * a, a); }` });
    const beams = [];
    for (let k = 0; k < 6; k++) { const g = new T.CylinderGeometry(2.2, 0.12, 70, 24, 1, true); g.translate(0, 35, 0); const m = new T.Mesh(g, beamM()); m.position.set(X + Math.cos(k) * 3, lvl, Z + Math.sin(k) * 3); m.name = 't7-show-beam'; m.renderOrder = 3; scene.add(m); beams.push(m); }
    const srcP = []; for (let k = 0; k < 6; k++) srcP.push(X + Math.cos(k) * 3, lvl + 0.2, Z + Math.sin(k) * 3); const sp = glowPoints(srcP, 2.0, scene, 't7-show-beam-src'); if (sp) sp.material.opacity = 0.9;
    const mist = []; for (let k = 0; k < 60; k++) { const a = rnd() * 6.283, r = 6 + rnd() * 3; mist.push(X + Math.cos(a) * r, lvl + 1 + rnd() * 4, Z + Math.sin(a) * r); } const mp = glowPoints(mist, 2.6, scene, 't7-show-mist'); if (mp) mp.material.opacity = 0.14;
    // --- PETSTARWAY 홀로그램
    // 크기 1.8배 (2026-12-14 태현님 요청: 홀로그램 크게) — 그룹을 통째로 키우고, 아래 고리 높이가 예전과 비슷하게 중심을 올림
    const HS = 1.8, HY = 12.4 + 3.1 * HS, HR = 7.2, HH = 1.1;
    const holoCol = new T.Color(0x5fe8ff);
    const txtT = canvasTex(4096, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "bold 170px 'Arial Black', 'Helvetica Neue', Arial, sans-serif";
      g.font = "bold 120px 'Arial Black', Arial, sans-serif"; const items = [], xs = []; for (let k = 0; k < 16; k++) { items.push(k % 4 === 0 ? '★' : k % 2 ? '·' : '✦'); xs.push((k + 0.5) / 16); }
      for (const blur of [22, 8, 0]) { g.shadowColor = 'rgba(120,240,255,1)'; g.shadowBlur = blur; g.fillStyle = blur ? 'rgba(160,245,255,.55)' : '#ffffff'; items.forEach((s, i) => g.fillText(s, w * xs[i], h * 0.54)); }
      g.shadowBlur = 0; g.fillStyle = 'rgba(160,245,255,.35)'; for (let x = 0; x < w; x += 24) g.fillRect(x, h * 0.3, 10, 3);
      g.shadowBlur = 0; g.fillStyle = 'rgba(160,245,255,.8)'; g.fillRect(0, 10, w, 4); g.fillRect(0, h - 14, w, 4); });
    txtT.wrapS = T.RepeatWrapping; txtT.wrapT = T.ClampToEdgeWrapping;
    const holoM = new T.ShaderMaterial({ uniforms: { ...U, uTex: { value: txtT }, uCol: { value: holoCol } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide,
      vertexShader: `varying vec2 vUv; varying vec3 vN, vV; varying float vWY; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vWY = wp.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform sampler2D uTex; uniform vec3 uCol; uniform float uT; varying vec2 vUv; varying vec3 vN, vV; varying float vWY;
        float h1(float n) { return fract(sin(n) * 43758.5453); }
        void main() { vec2 uv = vUv;
          float gl = step(.93, h1(floor(uT * 9.))) * (h1(floor(vWY * 18.) + floor(uT * 9.)) - .5) * .012; uv.x += gl;
          vec4 tx = texture2D(uTex, uv); float rC = texture2D(uTex, uv + vec2(.0018, 0.)).a, bC = texture2D(uTex, uv - vec2(.0018, 0.)).a;
          float scan = .72 + .28 * sin(vWY * 52. - uT * 6.); float band = .85 + .15 * smoothstep(.0, .1, fract(vWY * .5 - uT * .35));
          float flick = .9 + .1 * sin(uT * 31.) * sin(uT * 17.3);
          float e = abs(dot(normalize(vN), normalize(vV))); float face = smoothstep(.02, .3, e);
          vec3 col = uCol * tx.a + vec3(.25, .9, 1.) * rC * .25 + vec3(.6, .5, 1.) * bC * .2 + vec3(1.) * tx.r * .35;
          float a = (tx.a * .95 + rC * .1 + bC * .1) * scan * band * flick * face; gl_FragColor = vec4(col * a * 1.25, a); }` });
    const HG = new T.Group(); HG.position.set(X, HY, Z); HG.name = 't7-show-holo'; HG.scale.setScalar(HS); scene.add(HG);
    const band = new T.Mesh(new T.CylinderGeometry(HR, HR, HH, 128, 1, true), holoM); band.name = 't7-show-holo-band'; band.renderOrder = 8; band.position.y = -2.4; HG.add(band);
    // 큰 PETSTARWAY 글자: 언제나 보는 사람 쪽으로 돌아섬 (어느 방향에서도 바르게 읽힘)
    const wordT = canvasTex(2048, 384, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "900 230px 'Arial Black', 'Helvetica Neue', Arial, sans-serif";
      for (const blur of [40, 16, 0]) { g.shadowColor = 'rgba(110,235,255,1)'; g.shadowBlur = blur; g.fillStyle = blur ? 'rgba(150,240,255,.6)' : '#ffffff'; g.fillText('PETSTARWAY', w / 2, h * 0.52); }
      g.shadowBlur = 0; g.fillStyle = 'rgba(150,240,255,.7)'; g.fillRect(w * 0.06, h * 0.9, w * 0.88, 5); g.fillRect(w * 0.06, h * 0.1, w * 0.88, 3); });
    wordT.wrapS = wordT.wrapT = T.ClampToEdgeWrapping;
    const wordM = holoM.clone(); wordM.uniforms = { ...U, uTex: { value: wordT }, uCol: { value: holoCol } }; wordM.side = T.DoubleSide;
    const word = new T.Mesh(new T.PlaneGeometry(18, 3.4), wordM); word.name = 't7-show-holo-text'; word.renderOrder = 9; HG.add(word);
    // 위 · 아래 빛 고리
    const ringM = new T.MeshBasicMaterial({ color: 0x7ff0ff, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending });
    for (const y of [-HH / 2 - 0.15, HH / 2 + 0.15]) { const r = new T.Mesh(new T.TorusGeometry(HR, 0.035, 6, 128).rotateX(Math.PI / 2), ringM); r.position.y = y - 2.4; HG.add(r); }
    { const tk = []; for (let k = 0; k < 72; k++) { const a = (k / 72) * Math.PI * 2; tk.push(Math.cos(a) * HR, -HH / 2 - 2.55, Math.sin(a) * HR, Math.cos(a) * HR, HH / 2 - 2.25, Math.sin(a) * HR); } const p = glowPoints(tk, 0.35, HG, 't7-show-holo-ticks'); if (p) { p.material.color.copy(holoCol); p.material.opacity = 0.7; } }
    // 가운데 도는 홀로그램 별 (속 빈 면 + 빛나는 모서리)
    const star = new T.Group(); star.name = 't7-show-holo-star'; HG.add(star);
    { const sh = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 0.95 : 2.35; if (k) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      sh.curves.length; const sg = new T.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 }).translate(0, 0, -0.25);
      const faceM = new T.ShaderMaterial({ uniforms: { ...U, uCol: { value: holoCol } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: `varying vec3 vN, vV; varying float vWY; void main() { vec4 wp = modelMatrix * vec4(position, 1.); vWY = wp.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
        fragmentShader: `uniform vec3 uCol; uniform float uT; varying vec3 vN, vV; varying float vWY; void main() { float e = 1. - abs(dot(normalize(vN), normalize(vV))); float scan = .7 + .3 * sin(vWY * 60. - uT * 7.); float a = (.08 + .55 * pow(e, 2.)) * scan; gl_FragColor = vec4(uCol * a * 1.4, a); }` });
      star.add(new T.Mesh(sg, faceM));
      const ed = new T.LineSegments(new T.EdgesGeometry(sg, 25), new T.LineBasicMaterial({ color: 0xb8faff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); star.add(ed); }
    // 투사기 (수면 가운데 둘레 고리) + 빛 원뿔 (위로 올라가는 고리 무늬)
    { const em = new T.Mesh(new T.TorusGeometry(1.6, 0.08, 8, 48).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x8ff4ff })); em.position.set(X, lvl + 0.22, Z); em.name = 't7-show-holo-emitter'; scene.add(em);
      const h = HY - (2.4 + HH / 2) * HS - (lvl + 0.2), cg = new T.CylinderGeometry(HR * HS * 0.98, 1.6, h, 64, 1, true); cg.translate(0, h / 2, 0);
      const cm = new T.ShaderMaterial({ uniforms: { ...U, uCol: { value: holoCol } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: `varying float vY; varying vec3 vN, vV; void main() { vY = uv.y; vec4 wp = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
        fragmentShader: `uniform vec3 uCol; uniform float uT; varying float vY; varying vec3 vN, vV; void main() { float e = abs(dot(normalize(vN), normalize(vV))); float rings = pow(.5 + .5 * sin(vY * 40. - uT * 4.), 8.); float a = (.05 + .12 * rings) * pow(e, 1.5) * (.4 + .6 * vY); gl_FragColor = vec4(uCol * a, a); }` });
      const cone = new T.Mesh(cg, cm); cone.position.set(X, lvl + 0.2, Z); cone.name = 't7-show-holo-cone'; cone.renderOrder = 7; scene.add(cone);
      const sp2 = []; const r = sgRng(55); for (let k = 0; k < 90; k++) { const t = r(), a = r() * 6.28, rr = (1.6 + (HR * HS - 1.6) * t) * (0.3 + 0.7 * r()); sp2.push(X + Math.cos(a) * rr, lvl + 0.3 + t * h, Z + Math.sin(a) * rr); }
      const spk = glowPoints(sp2, 0.45, scene, 't7-show-holo-sparks'); if (spk) { spk.material.color.copy(holoCol); spk.material.opacity = 0.75; SGT.holoSparks = spk; } }
    TICKS.push((t) => {
      const ph = t * 0.12; U.uT.value = t; U.uHue.value = ph % 1;
      cores.forEach((m, i) => { const top = i === cores.length - 1; m.scale.y = (top ? 9 : 4.2) * (0.55 + 0.45 * Math.abs(Math.sin(t * 0.9 + (top ? 0 : i * 0.42)))) * 0.92; });
      coreT.offset.y = (-t * 1.6) % 1;
      beams.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.35 + i) * 0.5; m.rotation.x = Math.cos(t * 0.28 + i * 1.3) * 0.45; m.material.uniforms.uCol.value.setHSL((ph + i / 6) % 1, 0.55, 0.62); });
      if (sp) sp.material.color.setHSL(ph % 1, 0.5, 0.75); if (up) up.material.color.setHSL((ph + 0.1) % 1, 0.8, 0.6);
      if (mp) mp.material.color.setHSL((ph + 0.5) % 1, 0.3, 0.8);
      band.rotation.y = -t * 0.16; star.rotation.y = t * 0.6; star.position.y = 3.0 + Math.sin(t * 0.8) * 0.15;
      word.rotation.y = Math.atan2(camera.position.x - X, camera.position.z - Z); word.position.y = Math.sin(t * 0.6) * 0.08;
      if (SGT.holoSparks) { const p = SGT.holoSparks.geometry.attributes.position, hh = HY - HH / 2 - lvl; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + 0.03; if (y > HY - 2.4 * HS) y = lvl + 0.3; p.setY(i, y); } p.needsUpdate = true; void hh; }
      if (SGT.helixLed) SGT.helixLed.material.color.setHSL((ph + 0.85) % 1, 0.75, 0.72);
    });
    infoBox('lagoon', X, 3, Z, 18, 8, 18);
  }
  // ---------- 바다 건너 둘레 도시 (동 · 서 · 남쪽 섬 불빛) ----------
  function sgSkyRing() {
    const list = [], q = new T.Quaternion(), m4 = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    const PAL = [0x6e7a88, 0x8a8e96, 0x5c6672, 0x7d8a8e, 0x4a5462, 0x9aa4b0, 0x3a4250];
    for (const sd of [-1, 1]) {
      const g0 = new T.PlaneGeometry(700, 1100); g0.rotateX(-Math.PI / 2); const gm = new T.Mesh(g0, M.cityGround); gm.position.set(sd * 680, -0.37, -120); gm.name = 't7-far-shore'; scene.add(gm);
      for (let gx = 360; gx <= 980; gx += 26) for (let gz = -640; gz <= 420; gz += 26) {
        if (rnd() < 0.3) continue; const x = sd * (gx + (rnd() - 0.5) * 10), z = gz + (rnd() - 0.5) * 10, near = Math.exp(-Math.pow((gx - 360) / 220, 2));
        const h = 12 + rnd() * 34 + near * (30 + rnd() * 90); list.push([x, z, 12 + rnd() * 12, 12 + rnd() * 12, h, PAL[Math.floor(rnd() * PAL.length)]]);
      }
    }
    void [q, m4, v, s, c];
    { const lux = sgLuxCity(list, 't7-skyring'); if (lux.reds.length) { const pr = glowPoints(lux.reds, 8, scene, 't7-skyring-red'); if (pr) pr.material.color.setHex(0xff5a4a); } }
    // 남쪽: 멀리 작은 섬들 (낮은 언덕 + 불빛 몇 개)
    const hm = new T.MeshStandardMaterial({ color: 0x141a20, roughness: 1 });
    const lights = [];
    for (const [x, z, r, h] of [[-420, 520, 120, 26], [-120, 640, 90, 18], [260, 560, 140, 30], [560, 760, 160, 34], [-700, 820, 180, 40]]) { const m = new T.Mesh(new T.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm); m.scale.y = h / r; m.position.set(x, -1, z); scene.add(m); for (let k = 0; k < 14; k++) { const a = rnd() * 6.283, rr = r * (0.3 + rnd() * 0.6); lights.push(x + Math.cos(a) * rr, 2 + rnd() * h * 0.3, z + Math.sin(a) * rr * 0.5 - r * 0.3); } }
    const p = glowPoints(lights, 7, scene, 't7-isle-lights'); if (p) p.material.color.setHex(0xffd49a);
    LAY.cityCount = (LAY.skyline || 0) + list.length;
  }

  function buildWorld() {
    materials2();
    materialsJP();
    materialsSG();
    sgIsland();
    sgPlaza();
    sgPaths();
    fortress();
    sgSupertrees();
    sgLotus();
    sgFlyer();
    sgTheatre();
    sgCloudForest();
    sgBridge();
    sgOrchid();
    sgShow();
    try { sgSkyline(); sgSkyRing(); } // 바다 건너 세 타워 호텔은 섬 안 봉안당(마리나 베이풍)으로 옮김 (2026-12-13)
     catch (e) { console.warn('[theme7] skyline', e); }
    try { sgShip(); } catch (e) { console.warn('[theme7] ship', e); }
    try { sgLandmarks(); } catch (e) { console.warn('[theme7] landmarks', e); }
    try { sgMuseum(); } catch (e) { console.warn('[theme7] museum', e); }
    try { sgPathCurbs(); } catch (e) { console.warn('[theme7] curbs', e); }
    finishBuilders();
    sgFinish();
    sgGlassRail();
    try { sgFlora(); } catch (e) { console.warn('[theme7] flora', e); }
    try { sgCandles(); } catch (e) { console.warn('[theme7] candles', e); }
    // (2026-12-16 깜빡임 정리) 벽 · 돌에 붙은 창 · 금 띠 · 간판 · 벽화 · 액자는 깊이를 살짝 앞으로 당김 (멀리서 겹친 면이 번갈아 보이던 깜빡임)
    try { const po = (m) => { for (const q of Array.isArray(m) ? m : [m]) { if (!q || q.polygonOffset || q.transparent) continue; q.polygonOffset = true; q.polygonOffsetFactor = -1; q.polygonOffsetUnits = -4; } }, own = new Map(); // 같이 쓰는 재질(회벽 등)은 복제해서 장식에만 적용
      for (const k of ['jwin', 'sgGold', 'sgLed']) po(M[k]);
      const re = /-win$|-plaque$|-door$|-mural$|-stained$|-fanlight$|-band$|^t7-mus-(frame|art|batik|compass|star)|^t7-mbs-trim$|^t7-pav-(tile|gold)$|^t7-dome-steel$|^t7-ship-(led|stern-(window|name|gold)|sign|mural|in-gold)$/;
      const other = new Set(); scene.traverse((o) => { if (o.isMesh && !re.test(o.name)) for (const q of Array.isArray(o.material) ? o.material : [o.material]) other.add(q); }); // (2026-12-16) 다른 메시와 같이 쓰는 재질만 복제 (그림처럼 나중에 map 을 넣는 재질은 그대로 써야 보임)
      scene.traverse((o) => { if (!o.isMesh || !re.test(o.name) || Array.isArray(o.material) || !o.material || o.material.transparent) return; const m = o.material; if (!own.has(m)) own.set(m, m.polygonOffset || !other.has(m) ? m : m.clone()); o.material = own.get(m); po(o.material); });
      scene.traverse((o) => { if (o.isMesh && /^t7-(mus-art|pav-tile)$/.test(o.name) && o.material && !Array.isArray(o.material)) { if (o.name === 't7-pav-tile') o.material = o.material.clone(); o.material.polygonOffset = true; o.material.polygonOffsetFactor = -3; o.material.polygonOffsetUnits = -10; } }); } catch (e) { console.warn('[theme7] zfix', e); }
    try { trees(); } catch (e) { console.warn('[theme7] trees', e); }
    try { palmBuild(); } catch (e) { console.warn('[theme7] palms', e); }
    try { ambient(); } catch (e) { console.warn('[theme7] ambient', e); }
    try { lakeReflect(); } catch (e) { console.warn('[theme7] lake', e); }
    try { sgWaterUp(); } catch (e) { console.warn('[theme7] water2', e); }
    mist();
    // (2026-12-21) 추모 칸 1만 개: 지도 곳곳 명소 건물 7곳 입구에 금빛 대문 → 고급 실내 홀 (사이사이 체험 지점)
    try { MH = createMemorialHalls({ T, scene, prefix: 'SG', halls: MEMORIAL_HALLS.SG, palette: 'singapore', geo: cubbyGeo(NICHE.cw, NICHE.ch, NICHE.D, 0.05), mats: cubbyMaterials().mats, obs, notify, langIdx }); } catch (e) { console.warn('[theme7] halls', e); MH = null; }
    try { MINI = createThemeMinimap({ bounds: C.bounds, title: '싱가포르 명소 정원', halls: MEMORIAL_HALLS.SG, spots: SINGAPORE_SPOTS.filter((q) => q.x != null && !q.fort), extras: [...SG_EXP_MAP, ...SG_LM_EXP_MAP].map((e) => ({ icon: e.icon, label: e.label[langIdx()] || e.label[0], x: e.x, z: e.z, ry: e.ry })), onGo: miniGo, aerial: { T, renderer, scene: () => scene }, isOn: () => active && !disposed && !MH?.inHall && !ov && !roomIn && !keepFl, getMe: () => ({ x: player.x, z: player.z, yaw: input.yaw }) }); } catch (e) { console.warn('[minimap]', e); MINI = null; }
    for (const [x, z, r] of singaporeExpBlocks()) circ(x, z, r); // 체험 충돌: 구슬 받침 · 난초 작업대 · 등 회랑 기둥
    TICKS.push((t, dt) => sxTick(t, dt));
    gridBuild();
    for (const sp of SINGAPORE_SPOTS) if (sp.fort === 'in') { const [x, z] = fWorld(0, 7.6); const [lx, lz] = fWorld(0, ALTAR.z); sp.x = x; sp.z = z; sp.look = [lx, lz]; }
    // 불빛 (점광원은 적게: 광장 1 · 봉안당 문 1 · 실내 2 · 별 1)
    const pl = (col, I, d, x, y, z, parent = scene) => { const l = new T.PointLight(col, I, d, 1.6); l.position.set(x, y, z); parent.add(l); return l; };
    lights.plaza = pl(0xffc890, 34, 30, SGL.plaza.x, 5, SGL.plaza.z);
    lights.door = pl(0xffa860, 24, 18, 0, 3.6, FT.half + 3, FG);
    lights.in1 = pl(0xffe2c0, 40, 26, 0, 6.2, -7, FG); lights.in2 = pl(0xffe2c0, 40, 26, 0, 6.2, 7, FG); lights.star = pl(0xffd6e2, 16, 9, 0, 3.4, -0.2, FG);
    mapReady = true;
    const sp = SINGAPORE_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); camInit = false;
  }
  const lights = {};
  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(FOG, 40, 760);
    camera = new T.PerspectiveCamera(61, 1, 0.3, 7000); // (2026-12-16 깜빡임 정리) near 0.2 → 0.3: 먼 겹친 면 깊이 정밀도 1.5배 (실내 · 승선교 · 계단 · 좁은 길 잘림 없음 확인)
    materials(); const sk = skyMesh = sky();
    hemi = new T.HemisphereLight(0x8a9ad0, 0x5a4a3c, 1.0); scene.add(hemi);
    sun = new T.DirectionalLight(0xb8c8f0, 0.55); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    const sc = sun.shadow.camera; sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48; sc.near = 10; sc.far = 400; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); const ek = sk.clone(); ek.material = sk.material.clone(); ek.material.uniforms.boost.value = 1.0; ek.material.uniforms.stars = sk.material.uniforms.stars; ek.material.uniforms.pole = sk.material.uniforms.pole; /* (2026-12-15) 재질 복제가 아직 안 불러온 별 지도 텍스처를 복제(needsUpdate)해 "Texture marked for update but no image data" 경고 12개가 나던 것 → 원본 공유 */ es.add(ek); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 1.1; pm.dispose(); } catch (e) { console.warn('[theme7] env', e); }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    if (nickname) { playerTag = nameSprite(() => nickname()); visitor.g.add(playerTag); }
    // 세계는 다음 틱에 지음 (로딩창이 먼저 뜨게)
    setTimeout(() => { if (disposed) return; try { buildWorld(); } catch (e) { terrainErr = e; console.warn('[theme7] build', e); mapReady = true; } }, 30);
  }
  // 빛 방향은 하늘의 해보다 조금 높게
  const LIGHT_DIR = new T.Vector3(0.48, 0.62, 0.62).normalize();
  // (2026-12-16 깜빡임 정리) 그림자 카메라를 빛 공간 텍셀 격자에 맞춰 옮김: 걸을 때 4m마다 그림자 경계가 통째로 출렁이던 것 없앰
  const SUN_X = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), LIGHT_DIR).normalize(), SUN_Y = new T.Vector3().crossVectors(LIGHT_DIR, SUN_X).normalize(), sunTmp = new T.Vector3();
  function sunSnap(px, py, pz) { const sc = sun.shadow.camera, tx = (sc.right - sc.left) / sun.shadow.mapSize.x, p = sunTmp.set(px, py, pz);
    const st = tx * Math.max(1, Math.round(4 / tx)); // 약 4m 간격(텍셀 정수배)으로만 옮김 → 안쪽 그림자는 그대로, 바깥 경계만 가끔 바뀜
    const a = Math.round(p.dot(SUN_X) / st) * st, b = Math.round(p.dot(SUN_Y) / st) * st, c = Math.round(p.dot(LIGHT_DIR) / 4) * 4;
    return [SUN_X.x * a + SUN_Y.x * b + LIGHT_DIR.x * c, SUN_X.y * a + SUN_Y.y * b + LIGHT_DIR.y * c, SUN_X.z * a + SUN_Y.z * b + LIGHT_DIR.z * c]; }
  function placeSun(px, pz) { const [sx, sy, sz] = sunSnap(px, player.y, pz); sun.target.position.set(sx, sy, sz); sun.position.set(sx + LIGHT_DIR.x * 180, sy + LIGHT_DIR.y * 180, sz + LIGHT_DIR.z * 180); sun.target.updateMatrixWorld(); }

  // ================= 천수각 2~6층 전시관 · 계단 (2026-12-12, 태현님 요청) =================
  // 봉안당 안은 엘리베이터 대신 계단. 층마다 일본 대표 그림(퍼블릭 도메인 원화) · 유물(재현 모형)을 전시.
  // 지역 좌표(FG 기준). keepFl 0 = 1층 봉안당, 1~5 = 2~6층. 방 크기는 바깥 층 모양(KEEP_TIERS)과 같지만, 아래층 지붕이 방 안으로 들어오지 않게
  // 방은 성 위 하늘(보이지 않는 곳, y 70~)에 따로 두고 지금 있는 층만 보이게 함.
  // 계단을 걸어 오르다 중간쯤에서 화면이 잠깐 어두워지며 위층 계단 끝으로 이동. 위층 바닥의 계단 구멍으로 걸어 내려가면 아래층 계단 발치로.
  let keepFl = 0, keepBusy = false, keepFade = null, keepZoomEl = null;
  const KG = [], KROOM = [], KRECT = [[], [], [], [], [], []], KITEMS = [];
  KEEP_TIERS.forEach(([tw, td, th], i) => { KROOM[i + 1] = { y: 70 + i * 9, hx: tw / 2 - 0.3, hz: td / 2 - 0.3, h: th - 0.35 }; }); KROOM[0] = { y: 0, hx: FT.inner, hz: FT.inner, h: FT.ceil };
  // 올라가는 계단 (층 k → k+1): x 방향으로 xb(아래) → xt(위). 위층에는 같은 자리에 계단 구멍(길이 HOLE_L)이 뚫려 있음
  const KST = [
    { z: -6.6, xb: -3.0, xt: 3.4 },
    { z: 7.0, xb: 3.0, xt: -1.4 },
    { z: -5.6, xb: -3.0, xt: 1.4 },
    { z: 4.6, xb: 2.6, xt: -1.8 },
    { z: -3.0, xb: -2.6, xt: 1.8 },
  ];
  KST.forEach((s, k) => { s.dir = Math.sign(s.xt - s.xb); s.run = Math.abs(s.xt - s.xb); s.hw = k ? 0.7 : 0.75; s.rise = k ? KROOM[k].h : FT.ceil; s.slope = s.rise / s.run; s.trig = k ? 2.1 : 2.4; });
  const HOLE_L = 3.2;
  const kL = (a) => (a && (a[langIdx()] || a[1])) || '';
  const kEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // 지금 층 바닥 높이 (FG 바닥 기준)
  function keepSurf(lx, lz) {
    const R0 = KROOM[keepFl], up = KST[keepFl], dn = keepFl > 0 ? KST[keepFl - 1] : null;
    if (up && Math.abs(lz - up.z) < up.hw) { const d = (lx - up.xb) * up.dir; if (d >= -0.05 && d <= up.run) return R0.y + Math.max(0, d) * up.slope; }
    if (dn && Math.abs(lz - dn.z) < dn.hw) { const d = (dn.xt - lx) * dn.dir; if (d > 0 && d <= HOLE_L) return R0.y - d * dn.slope; }
    return R0.y;
  }
  function keepBlocked(lx, lz, y, forCam, r) {
    const R0 = KROOM[keepFl];
    if (Math.abs(lx) > R0.hx - r || Math.abs(lz) > R0.hz - r) return true;
    if (forCam) { const yl = y - LAY.FY - R0.y; if (yl > R0.h - 0.2 || yl < -3) return true; for (const b of KRECT[keepFl]) if (yl < 2.6 && inRect(lx, lz, 0.06, b[0], b[1], b[2], b[3])) return true; return false; }
    for (const b of KRECT[keepFl]) if (inRect(lx, lz, r, b[0], b[1], b[2], b[3])) return true;
    return false;
  }
  function keepFadeEl() {
    if (keepFade && keepFade.isConnected) return keepFade;
    keepFade = document.createElement('div'); keepFade.className = 't6-keep-fade';
    keepFade.style.cssText = 'position:fixed;inset:0;background:#0b0908;opacity:0;transition:opacity .3s ease;pointer-events:none;z-index:2147480000';
    document.body.appendChild(keepFade); return keepFade;
  }
  function keepSet(fl) {
    keepFl = fl;
    for (let k = 1; k < KG.length; k++) if (KG[k]) KG[k].visible = k === fl && !ov;
    if (lights.in1 && lights.in2) {
      const R0 = KROOM[fl];
      if (fl) { const yy = R0.y + R0.h - 0.7; lights.in1.position.set(-R0.hx * 0.45, yy, 0); lights.in2.position.set(R0.hx * 0.45, yy, 0); lights.in1.distance = lights.in2.distance = Math.max(16, R0.hx * 2.6); }
      else { lights.in1.position.set(0, 6.2, -7); lights.in2.position.set(0, 6.2, 7); lights.in1.distance = lights.in2.distance = 26; }
      if (insideNow) lights.in1.intensity = lights.in2.intensity = fl ? 34 : 30;
    }
    if (lights.star) lights.star.visible = !fl;
    if (fl) { keepLoad(fl); if (fl < 5) keepLoad(fl + 1); }
  }
  function keepGo(dir) {
    const to = keepFl + dir; if (to < 0 || to > 5 || keepBusy) return;
    keepBusy = true; keepFadeEl().style.opacity = '1';
    setTimeout(() => {
      try {
        keepSet(to);
        const s = dir > 0 ? KST[to - 1] : KST[to], fwd = dir > 0 ? s.dir : -s.dir;
        const ax = dir > 0 ? s.xt + s.dir * 1.15 : s.xb - s.dir * 1.1, az = s.z;
        const [wx, wz] = fWorld(ax, az), [tx, tz] = fWorld(ax + fwd * 3, az);
        player.x = wx; player.z = wz; player.y = surfaceAt(wx, wz); camInit = false;
        setLook(Math.atan2(-(tx - wx), -(tz - wz)), 0);
        notify(kL(to ? KEEP_FLOOR_NAMES[to] : KEEP_TXT.ground));
      } catch (e) { console.warn('[theme7] keep stair', e); }
      setTimeout(() => { keepFadeEl().style.opacity = '0'; keepBusy = false; }, 140);
    }, 330);
  }
  function keepTick() {
    if (!FG || !KG.length || keepBusy) return;
    for (let k = 1; k < KG.length; k++) if (KG[k]) { const v = k === keepFl && !ov; if (KG[k].visible !== v) KG[k].visible = v; }
    if (ov) return;
    const [lx, lz] = fLocal(player.x, player.z);
    if (!inFortBox(lx, lz, -0.3)) { if (keepFl) keepSet(0); return; }
    if (!keepFl && insideNow) keepLoad(1);
    const up = KST[keepFl];
    if (up && Math.abs(lz - up.z) < up.hw) { const d = (lx - up.xb) * up.dir; if (d >= up.trig && d <= up.run) { keepGo(1); return; } }
    const dn = keepFl > 0 ? KST[keepFl - 1] : null;
    if (dn && Math.abs(lz - dn.z) < dn.hw) { const d = (dn.xt - lx) * dn.dir; if (d >= 0.95 && d <= HOLE_L) keepGo(-1); }
  }
  // ---- 전시물 불러오기 (층에 처음 갈 때 · 로딩창과 따로) ----
  const keepLoaded = new Set();
  function keepLoad(fl) {
    if (keepLoaded.has(fl)) return; keepLoaded.add(fl);
    for (const e of KITEMS) {
      if (e.it.fl !== fl) continue;
      if (e.mat) {
        new T.TextureLoader().load(jpUrl('gallery/' + e.it.key + '.jpg'), (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; e.mat.map = tx; e.mat.emissiveMap = tx; e.mat.color.set(0xffffff); e.mat.emissive.set(0xffffff); e.mat.needsUpdate = true; }, undefined, () => console.warn('[theme7] gallery img', e.it.key));
      } else if (e.holder) {
        new GLTFLoader().load(jpUrl('art/' + e.it.key + '.glb'), (g) => {
          const o = g.scene;
          o.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = true; const mt = m.material; if (mt && mt.map) { mt.emissive = new T.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = 0.22; mt.needsUpdate = true; } if (e.it.cut) keepCut(m, e.it.cut); });
          o.updateMatrixWorld(true);
          const bx = new T.Box3().setFromObject(o), sz = bx.getSize(new T.Vector3()), k = e.it.s / Math.max(sz.x, sz.y, sz.z, 1e-3);
          o.scale.setScalar(k); o.updateMatrixWorld(true); bx.setFromObject(o);
          o.position.set(-(bx.min.x + bx.max.x) / 2, -bx.min.y, -(bx.min.z + bx.max.z) / 2);
          e.holder.add(o); if (e.fb) e.fb.visible = false;
        }, undefined, (er) => { console.warn('[theme7] gallery model', e.it.key, er); if (e.fb) e.fb.visible = true; });
      }
    }
  }
  // Tripo 모델에 같이 생긴 받침(흰 판)을 잘라냄: 높이 frac 아래에만 있는 면 제거
  function keepCut(m, frac) {
    const g = m.geometry, pos = g.attributes.position, idx = g.index; if (!idx) return;
    g.computeBoundingBox(); const b = g.boundingBox, yc = b.min.y + (b.max.y - b.min.y) * frac, a = idx.array, keep = [];
    for (let i = 0; i < a.length; i += 3) { if (Math.max(pos.getY(a[i]), pos.getY(a[i + 1]), pos.getY(a[i + 2])) > yc) keep.push(a[i], a[i + 1], a[i + 2]); }
    g.setIndex(keep); g.computeBoundingBox(); g.computeBoundingSphere();
  }
  // ---- 확대 보기 (그림 · 유물 설명) ----
  function keepZoom(it) {
    if (!keepZoomEl) {
      keepZoomEl = document.createElement('div'); keepZoomEl.className = 't6-gal-zoom';
      keepZoomEl.style.cssText = 'position:fixed;inset:0;z-index:2147480001;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,rgba(28,20,12,.94),rgba(6,4,3,.97));padding:14px;box-sizing:border-box';
      keepZoomEl.addEventListener('click', (ev) => { if (ev.target === keepZoomEl || ev.target.dataset.close) keepZoomEl.style.display = 'none'; });
      document.body.appendChild(keepZoomEl);
    }
    const li = langIdx(), art = it.kind === 'art';
    const meta = art ? `${kL(it.y)} · ${kL(KEEP_TXT.replica)}` : `${artistName(it.a, li)} · ${yearText(it.y, li)}`;
    const img = art ? '' : `<img src="${jpUrl('gallery/' + it.key + '.jpg')}" alt="" style="max-width:100%;max-height:58vh;object-fit:contain;display:block;margin:0 auto 16px;padding:10px;background:#f2ead8;border:6px solid #c9a24a;outline:1px solid #6e4a16;box-shadow:0 10px 40px rgba(0,0,0,.7)">`;
    keepZoomEl.innerHTML = `<div style="max-width:min(980px,96vw);max-height:94vh;overflow:auto;color:#f4ecdc;font:15px/1.6 'Noto Serif KR','Noto Serif JP',serif;text-align:center;padding:18px 20px;border:1px solid rgba(214,171,82,.55);box-shadow:inset 0 0 0 4px rgba(214,171,82,.12);border-radius:6px;background:rgba(18,13,9,.6);box-sizing:border-box">${img}`
      + `<div style="font-size:22px;font-weight:700;color:#e9c46f;letter-spacing:.02em">${kEsc(kL(it.n))}</div><div style="color:#cdb88a;margin:2px 0 6px">${kEsc(meta)}</div><div style="width:120px;height:1px;margin:6px auto 10px;background:linear-gradient(90deg,transparent,#d6ab52,transparent)"></div>`
      + `<div style="max-width:640px;margin:0 auto">${kEsc(kL(it.d))}</div>`
      + (art ? '' : `<div style="opacity:.5;font-size:12px;margin-top:8px">${kEsc(kL(KEEP_TXT.pd))}</div>`)
      + `<button data-close="1" style="margin-top:16px;padding:9px 28px;border-radius:22px;border:1px solid #d6ab52;background:linear-gradient(180deg,#e2bd68,#a87a2c);color:#1e1408;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)">${kEsc(kL(KEEP_TXT.close))}</button></div>`;
    keepZoomEl.style.display = 'flex';
  }
  // ---- 설명판 (금박 판에 새긴 글씨: 제목 + 작가 · 연도), 언어 바뀌면 다시 그림 ----
  const KLABEL_M = {};
  function keepLabel(parent, it, x, y, z, ry, w = 0.72, tilt = 0) {
    const tx = canvasTex(512, 150, (g, W, H) => {
      const li = langIdx();
      const gd = g.createLinearGradient(0, 0, W, H); gd.addColorStop(0, '#a87a2c'); gd.addColorStop(0.32, '#f1d58c'); gd.addColorStop(0.55, '#c99a44'); gd.addColorStop(0.8, '#ecca78'); gd.addColorStop(1, '#9c6f26');
      g.fillStyle = gd; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.08; for (let k = 0; k < H; k += 2) { g.fillStyle = k % 4 ? '#ffffff' : '#5a3a10'; g.fillRect(0, k, W, 1); } g.globalAlpha = 1;
      g.strokeStyle = '#6e4a16'; g.lineWidth = 4; g.strokeRect(5, 5, W - 10, H - 10); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = 1.5; g.strokeRect(12, 12, W - 24, H - 24);
      const fit = (s, px, wt) => { let f = px; g.font = `${wt} ${f}px "Noto Serif KR","Noto Serif JP","Noto Serif SC",serif`; while (g.measureText(s).width > W - 60 && f > 14) { f -= 2; g.font = `${wt} ${f}px "Noto Serif KR","Noto Serif JP","Noto Serif SC",serif`; } };
      const t1 = kL(it.n), t2 = it.kind === 'art' ? `${kL(it.y)} · ${kL(KEEP_TXT.replica)}` : `${artistName(it.a, li)} · ${yearText(it.y, li)}`;
      g.textBaseline = 'middle'; g.textAlign = 'center';
      const eng = (s, yy) => { g.fillStyle = 'rgba(255,244,214,.7)'; g.fillText(s, W / 2 + 1, yy + 1.5); g.fillStyle = '#3a2408'; g.fillText(s, W / 2, yy); };
      fit(t1, 40, 700); eng(t1, H * 0.4); fit(t2, 26, 500); eng(t2, H * 0.72);
    });
    tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; tx.repeat.set(1, 1); LANG_REDRAW.push(tx.userData.redraw);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 150 / 512), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.32, metalness: 0.55 }));
    m.position.set(x, y, z); m.rotation.set(0, ry, 0); if (tilt) m.rotateX(-tilt); parent.add(m);
    const back = KLABEL_M.back || (KLABEL_M.back = new T.MeshStandardMaterial({ color: 0x0e0a08, roughness: 0.3, metalness: 0.2 }));
    const bk = new T.Mesh(new T.BoxGeometry(w + 0.03, w * 150 / 512 + 0.03, 0.015), back); bk.position.z = -0.009; m.add(bk);
    pickables.push({ mesh: m, kind: 'gal', item: it, fl: it.fl }); return m;
  }
  // 벽 (전시관): 아래 검은 옻칠 판 · 쪽빛 비단 벽 · 금 테두리 · 나게시(옻칠 + 금선) · 위 쇼지 빛 · 2.7m마다 옻칠 기둥 + 금 장식
  function keepWallTex(H) {
    return canvasTex(256, 1024, (g, w, h) => {
      const yAt = (m) => h - (m / H) * h;
      g.fillStyle = '#2a2e39'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 900; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect((k * 37.7) % w, (k * 91.3) % h, 1, 4 + (k % 7)); }
      g.fillStyle = '#120d0a'; g.fillRect(0, yAt(0.95), w, h - yAt(0.95));
      g.fillStyle = '#c9a24a'; g.fillRect(0, yAt(0.95), w, 3); g.fillRect(0, yAt(0.16), w, 2);
      const s0 = yAt(H - 0.12), s1 = yAt(H - 1.0);
      const gr = g.createLinearGradient(0, s0, 0, s1); gr.addColorStop(0, '#f0dcb8'); gr.addColorStop(0.5, '#fbeccf'); gr.addColorStop(1, '#e8d0a8'); g.fillStyle = gr; g.fillRect(0, s0, w, s1 - s0);
      g.strokeStyle = '#1a130e'; g.lineWidth = 3; for (let k = 1; k < 6; k++) { const x = (k * w) / 6; g.beginPath(); g.moveTo(x, s0); g.lineTo(x, s1); g.stroke(); } for (let k = 1; k < 4; k++) { const y = s0 + (k * (s1 - s0)) / 4; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#120d0a'; g.fillRect(0, s1, w, yAt(H - 1.16) - s1); g.fillRect(0, 0, w, s0);
      g.fillStyle = '#c9a24a'; g.fillRect(0, s1 - 1, w, 2); g.fillRect(0, yAt(H - 1.16) - 2, w, 2);
      g.fillStyle = '#120d0a'; g.fillRect(0, 0, 18, h);
      g.fillStyle = '#d4ad56'; for (const yy of [yAt(H - 1.08), yAt(0.55)]) g.fillRect(0, yy - 10, 18, 20);
    });
  }
  // 천장: 옻칠 격자 + 금박 칸 (금박 이음매 무늬)
  function keepCeilTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#100b08'; g.fillRect(0, 0, w, h);
      const b = 22; const gd = g.createLinearGradient(b, b, w - b, h - b); gd.addColorStop(0, '#caa04c'); gd.addColorStop(0.5, '#e9c873'); gd.addColorStop(1, '#b98d3a'); g.fillStyle = gd; g.fillRect(b, b, w - 2 * b, h - 2 * b);
      const n = 4, cs = (w - 2 * b) / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i * 3 + j * 5) % 7 < 3 ? 'rgba(255,240,190,.10)' : 'rgba(90,55,10,.08)'; g.fillRect(b + i * cs, b + j * cs, cs, cs); }
      g.strokeStyle = 'rgba(110,70,20,.35)'; g.lineWidth = 1; for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(b + i * cs, b); g.lineTo(b + i * cs, h - b); g.moveTo(b, b + i * cs); g.lineTo(w - b, b + i * cs); g.stroke(); }
      g.strokeStyle = '#d8b25a'; g.lineWidth = 3; g.strokeRect(b - 5, b - 5, w - 2 * b + 10, h - 2 * b + 10);
    });
  }
  // 열린 계단 (디딤판 + 양옆 옆판 + 손잡이). y0 = 시작 높이
  function keepStair(bT, bS, s, y0, rise, from = 0, to = 1) {
    const t0 = [1, 0], n = Math.max(8, Math.round(rise / 0.26)), stepL = s.run / n;
    for (let j = 0; j < n; j++) { const f = (j + 0.5) / n; if (f < from || f > to) continue; const d = (j + 0.5) * stepL, y = y0 + (j + 1) * (rise / n); bT.box([s.xb + s.dir * d, 0, s.z], t0, stepL + 0.08, s.hw * 2 - 0.12, 0.07, y - 0.07); }
    const p = (f, sd, dy) => [s.xb + s.dir * s.run * f, y0 + rise * f + dy, s.z + sd * (s.hw - 0.04)];
    for (const sd of [-1, 1]) { beam(bS, p(from, sd, -0.12), p(to, sd, -0.12), 0.09); beam(bS, p(Math.max(from, 0.02), sd, 0.92), p(to, sd, 0.92), 0.035); for (let f = Math.max(0.1, from); f <= to - 0.05; f += 0.22) beam(bS, p(f, sd, -0.05), p(f, sd, 0.92), 0.025); }
  }
  // 전시 배치 (층마다). w = 벽 (N/S/E/W), at = 벽을 따라 위치, off = 벽에서 떨어진 거리 / c = 방 가운데 놓기 [x, z, 향 rx, rz]
  const KPLACE = {
    wave: ['N', -9.15], redfuji: ['N', -3.05], thunder: ['N', 3.05], kajikazawa: ['N', 9.15],
    ejiri: ['W', -9.15], mishima: ['W', -3.05], kirifuri: ['W', 3.05], kuniyoshicats: ['W', 9.15],
    kanbara: ['E', -9.15], shower: ['E', -3.05], plum: ['E', 3.05], asakusacat: ['E', 9.15],
    moonpine: ['S', -9.15], fireworks: ['S', -3.05], suido: ['S', 3.05], kinryuzan: ['S', 9.15],
    woodblock: [null, 0, 0, 0, 1],
    fujinraijin: ['N', -4.9], redwhiteplum: ['N', 4.9], irises: ['W', -4.6], pinetrees: ['W', 4.6], matsushima: ['E', -4.6], cypress: ['E', 4.6], snowpine: ['S', -5.0],
    rooster: ['S', 3.4], sesshu: ['S', 6.4],
    choju: [null, -1.75, 0.43, 0, -1], okyopuppies: [null, 1.75, 0.43, 0, -1], maple: [null, 0, 0.77, 0, 1],
    teaset: [null, 0, -0.3, 0, 1], jomon: ['W', -4.2], imari: ['W', 0], kakiemon: ['W', 4.2], raku: ['E', -4.2], bizen: ['E', 0], tetsubin: ['E', 4.2], makie: ['N', -4.6], inro: ['N', 4.6],
    yoroi: [null, 0, 0.9, 0, 1], kabuto: ['W', -0.6], katana: ['E', -0.6], musashi: ['N', 0], benkei: ['W', 3.0], tomoe: ['E', 3.0],
    taiko: [null, 0, 0.9, 0, 1], noh: ['W', -1.6], haniwa: ['W', 1.6], dotaku: ['E', 0.2], shamisen: ['E', 2.7], sharaku: ['S', 0],
  };
  function keepBuild() {
    const t0 = [1, 0];
    const kH = new GB(1.2), kD = new GB(1.2), kK = new GB(1.6);
    // ---- 1층: 분향 정원 뒤 계단 + 천장 계단 구멍 + 안내판 ----
    { const s = KST[0]; keepStair(kH, kD, s, 0, s.rise);
      const hole = new T.Mesh(new T.PlaneGeometry(2.6, s.hw * 2 + 0.3), new T.MeshBasicMaterial({ color: 0x0a0806 })); hole.rotation.x = Math.PI / 2; hole.position.set(s.xt - s.dir * 1.2, FT.ceil - 0.03, s.z); FG.add(hole);
      const sx = s.xb - s.dir * 0.9, sz = s.z + 1.05; kD.box([sx, 0, sz], t0, 0.1, 0.1, 1.6, 0); fortRects.push([sx - 0.12, sx + 0.12, sz - 0.12, sz + 0.12]);
      const pl = plaque(FG, KEEP_TXT.up, sx, 1.85, sz + 0.06, 0, 1.5, { w: 1024, h: 200, bg: '#1c1a18' }); pickables.push({ mesh: pl, kind: 'kstair', dir: 1, from: 0, fl: 0 });
      const hitM = new T.Mesh(new T.BoxGeometry(s.run, 1.2, s.hw * 2), M.hit); hitM.position.set((s.xb + s.xt) / 2, 0.6, s.z); FG.add(hitM); pickables.push({ mesh: hitM, kind: 'kstair', dir: 1, from: 0, fl: 0 }); }
    const floorTx = floorTex(); floorTx.repeat.set(1, 1);
    const floorM = new T.MeshStandardMaterial({ map: floorTx, roughness: 0.42, metalness: 0.04 });
    const glassM = new T.MeshStandardMaterial({ color: 0xe8f2ff, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.1, depthWrite: false });
    const blackM = new T.MeshBasicMaterial({ color: 0x0a0806 });
    const redFelt = new T.MeshStandardMaterial({ color: 0x9c2a22, roughness: 0.95 });
    const mountM = new T.MeshStandardMaterial({ color: 0x4a3a28, roughness: 0.7 }), mountIn = new T.MeshStandardMaterial({ color: 0xd8c9a3, roughness: 0.85 }), matM = new T.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.9, emissive: 0xf2ead8, emissiveIntensity: 0.18 });
    // 고급 전시 재질: 검은 옻칠 · 금 · 비단 · 붉은 모전 · 벨벳 · 조명 빛 웅덩이
    const lacqM = new T.MeshStandardMaterial({ color: 0x140e0b, roughness: 0.2, metalness: 0.2 });
    const goldM = new T.MeshStandardMaterial({ color: 0xd6ab52, roughness: 0.26, metalness: 0.9, emissive: 0x5a3c12, emissiveIntensity: 0.7 });
    const feltM = new T.MeshStandardMaterial({ color: 0x8a1c18, roughness: 1 }), velvetM = new T.MeshStandardMaterial({ color: 0x1d2440, roughness: 0.95 }), ropeM = new T.MeshStandardMaterial({ color: 0x7a0f18, roughness: 0.75 });
    const stripM = new T.MeshBasicMaterial({ color: 0xfff0d2 }), lensM = new T.MeshBasicMaterial({ color: 0xfff4dc }), lensGeo = new T.SphereGeometry(0.038, 10, 8);
    glassM.opacity = 0.09; glassM.metalness = 0.4; glassM.roughness = 0.02;
    const silkTx = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#262a35'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.07)'; g.fillRect((k * 29.3) % w, (k * 71.7) % h, 1, 3 + (k % 6)); } });
    const poolTx = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    poolTx.wrapS = poolTx.wrapT = T.ClampToEdgeWrapping;
    const poolMats = {}; const poolM = (op) => poolMats[op] || (poolMats[op] = new T.MeshBasicMaterial({ map: poolTx, color: 0xffd9a6, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    floorM.roughness = 0.5; floorM.color.setHex(0x8a7a6a);
    for (let k = 1; k <= 5; k++) {
      const R0 = KROOM[k], G = new T.Group(); G.name = `t6-keep-${k + 1}F`; G.position.y = R0.y; G.visible = false; FG.add(G); KG[k] = G;
      const bH = new GB(1.2), bD = new GB(1.2), bK = new GB(1.6), bF = new GB(3.2), bL = new GB(1.2), bG = new GB(0.6), bFe = new GB(1), bV = new GB(1), bR = new GB(1), bS = new GB(1), RECT = KRECT[k], hx = R0.hx, hz = R0.hz, H = R0.h;
      const dn = KST[k - 1], up = KST[k];
      // 바닥 (계단 구멍 빼고)
      const hx0 = Math.min(dn.xt, dn.xt - dn.dir * HOLE_L), hx1 = Math.max(dn.xt, dn.xt - dn.dir * HOLE_L), hz0 = dn.z - dn.hw - 0.04, hz1 = dn.z + dn.hw + 0.04;
      const slab = (x0, x1, z0, z1) => { if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return; bF.box([(x0 + x1) / 2, 0, (z0 + z1) / 2], t0, x1 - x0, z1 - z0, 0.12, -0.12); };
      slab(-hx, hx0, -hz, hz); slab(hx1, hx, -hz, hz); slab(hx0, hx1, -hz, hz0); slab(hx0, hx1, hz1, hz);
      // 구멍 안: 아래로 내려가는 디딤판 몇 개 + 검은 벽 (아래층이 비치지 않게)
      keepStair(bH, bD, { ...dn, xb: dn.xt - dn.dir * dn.run }, -dn.rise, dn.rise, 1 - HOLE_L / dn.run, 1);
      const shaft = (cx, cz, w2, d2) => { const m = new T.Mesh(new T.BoxGeometry(w2, 3.4, d2), blackM); m.position.set(cx, -1.82, cz); G.add(m); };
      shaft((hx0 + hx1) / 2, hz0 - 0.06, hx1 - hx0 + 0.2, 0.1); shaft((hx0 + hx1) / 2, hz1 + 0.06, hx1 - hx0 + 0.2, 0.1); shaft(hx0 - 0.06, dn.z, 0.1, hz1 - hz0); shaft(hx1 + 0.06, dn.z, 0.1, hz1 - hz0);
      { const m = new T.Mesh(new T.BoxGeometry(hx1 - hx0, 0.1, hz1 - hz0), blackM); m.position.set((hx0 + hx1) / 2, -3.5, dn.z); G.add(m); }
      // 구멍 난간 (양옆 + 먼 끝, 들어가는 끝은 열림)
      const far = dn.xt - dn.dir * HOLE_L;
      for (const zz of [hz0 - 0.04, hz1 + 0.04]) { bD.box([(hx0 + hx1) / 2, 0, zz], t0, hx1 - hx0, 0.08, 0.08, 0.9); bD.box([(hx0 + hx1) / 2, 0, zz], t0, hx1 - hx0, 0.06, 0.06, 0.45); for (let q = 0; q <= 4; q++) bD.box([hx0 + ((hx1 - hx0) * q) / 4, 0, zz], t0, 0.09, 0.09, 0.95, 0); RECT.push([hx0 - 0.05, hx1 + 0.05, zz - 0.06, zz + 0.06]); }
      bD.box([far - dn.dir * 0.04, 0, dn.z], [0, 1], hz1 - hz0 + 0.1, 0.08, 0.08, 0.9); bD.box([far - dn.dir * 0.04, 0, dn.z], [0, 1], hz1 - hz0 + 0.1, 0.06, 0.06, 0.45); { const fr = far - dn.dir * 0.04; RECT.push([fr - 0.07, fr + 0.07, hz0, hz1]); }
      { const sx = dn.xt + dn.dir * 0.35, sz = dn.z + (dn.z < 0 ? 1.1 : -1.1), ry = dn.z < 0 ? 0 : Math.PI; bD.box([sx, 0, sz], t0, 0.1, 0.1, 1.5, 0); RECT.push([sx - 0.1, sx + 0.1, sz - 0.1, sz + 0.1]);
        const pl = plaque(G, KEEP_TXT.down, sx, 1.7, sz + (dn.z < 0 ? 0.06 : -0.06), ry, 1.2, { w: 1024, h: 200, bg: '#1c1a18' }); pickables.push({ mesh: pl, kind: 'kstair', dir: -1, from: k, fl: k });
        const hitM = new T.Mesh(new T.BoxGeometry(hx1 - hx0, 0.6, hz1 - hz0), M.hit); hitM.position.set((hx0 + hx1) / 2, 0.1, dn.z); G.add(hitM); pickables.push({ mesh: hitM, kind: 'kstair', dir: -1, from: k, fl: k }); }
      // 올라가는 계단 + 천장 구멍
      if (up) {
        keepStair(bH, bD, up, 0, up.rise);
        const hole = new T.Mesh(new T.PlaneGeometry(2.4, up.hw * 2 + 0.3), blackM); hole.rotation.x = Math.PI / 2; hole.position.set(up.xt - up.dir * 1.1, H - 0.02, up.z); G.add(hole);
        const sx = up.xb - up.dir * 0.75, sz = up.z + (up.z < 0 ? 1.05 : -1.05), ry = up.z < 0 ? 0 : Math.PI; bD.box([sx, 0, sz], t0, 0.1, 0.1, 1.5, 0); RECT.push([sx - 0.1, sx + 0.1, sz - 0.1, sz + 0.1]);
        const pl = plaque(G, KEEP_TXT.up, sx, 1.7, sz + (up.z < 0 ? 0.06 : -0.06), ry, 1.2, { w: 1024, h: 200, bg: '#1c1a18' }); pickables.push({ mesh: pl, kind: 'kstair', dir: 1, from: k, fl: k });
        const hitM = new T.Mesh(new T.BoxGeometry(up.run, 1.2, up.hw * 2), M.hit); hitM.position.set((up.xb + up.xt) / 2, 0.6, up.z); G.add(hitM); pickables.push({ mesh: hitM, kind: 'kstair', dir: 1, from: k, fl: k });
      }
      // 벽 · 천장 (금박 격천장) · 모서리 옻칠 기둥
      { const wt = keepWallTex(H);
        const wall = (x, z, ry, len) => { const tx = wt.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.7)), 1); const m = new T.Mesh(new T.PlaneGeometry(len, H), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffead0, emissiveIntensity: 0.2, roughness: 0.85 })); m.position.set(x, H / 2, z); m.rotation.y = ry; m.receiveShadow = true; G.add(m); };
        wall(0, -hz, 0, hx * 2); wall(0, hz, Math.PI, hx * 2); wall(-hx, 0, Math.PI / 2, hz * 2); wall(hx, 0, -Math.PI / 2, hz * 2);
        const ct = keepCeilTex(); ct.repeat.set((hx * 2) / 2.4, (hz * 2) / 2.4);
        const c = new T.Mesh(new T.PlaneGeometry(hx * 2, hz * 2), new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffe0a8, emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.45 })); c.rotation.x = Math.PI / 2; c.position.y = H; G.add(c);
        for (const [cx, cz] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) { const px = cx - Math.sign(cx) * 0.14, pz = cz - Math.sign(cz) * 0.14; bL.box([px, 0, pz], t0, 0.28, 0.28, H, 0); for (const yy of [0.5, H - 1.15]) bG.box([px, 0, pz], t0, 0.3, 0.3, 0.12, yy); }
        // 벽 위 둘레 금선 (천장과 만나는 곳)
        for (const [x0, z0, ry0, len] of [[0, -hz + 0.03, 0, hx * 2], [0, hz - 0.03, 0, hx * 2], [-hx + 0.03, 0, 1, hz * 2], [hx - 0.03, 0, 1, hz * 2]]) bG.box([x0, 0, z0], ry0 ? [0, 1] : t0, len, 0.06, 0.06, H - 0.06);
      }
      // 천장 트랙 조명 (벽에서 조금 떨어진 네모 레일 + 작품마다 스포트 등)
      const TRK = H - 0.14, TRo = Math.min(1.5, Math.min(hx, hz) * 0.32), rx = hx - TRo, rz = hz - TRo;
      for (const [a, b] of [[[-rx, TRK, -rz], [rx, TRK, -rz]], [[rx, TRK, -rz], [rx, TRK, rz]], [[rx, TRK, rz], [-rx, TRK, rz]], [[-rx, TRK, rz], [-rx, TRK, -rz]]]) beam(bL, a, b, 0.028);
      for (const [cx, cz] of [[-rx, -rz], [rx, -rz], [rx, rz], [-rx, rz]]) beam(bL, [cx, H, cz], [cx, TRK, cz], 0.012);
      const spot = (sx, sz, tgt, stem = false) => {
        sx = Math.max(-rx, Math.min(rx, sx)); sz = Math.max(-rz, Math.min(rz, sz));
        const hp = [sx, TRK - 0.12, sz], d = [tgt[0] - hp[0], tgt[1] - hp[1], tgt[2] - hp[2]], L2 = Math.hypot(d[0], d[1], d[2]) || 1, e = [hp[0] + (d[0] / L2) * 0.22, hp[1] + (d[1] / L2) * 0.22, hp[2] + (d[2] / L2) * 0.22];
        beam(bL, [sx, stem ? H : TRK, sz], hp, 0.012); beam(bG, hp, e, 0.05);
        const ln = new T.Mesh(lensGeo, lensM); ln.position.set(e[0], e[1], e[2]); G.add(ln);
      };
      // 올라온 계단 앞 천장에 매단 층 이름 현판 (옻칠 판 + 금 글씨)
      { const bx0 = Math.max(-hx + 1.0, Math.min(hx - 1.0, dn.xt + dn.dir * 3.3)), ryb = Math.atan2(-dn.dir, 0), yb = H - 0.95;
        const tx = canvasTex(1024, 220, (g, W, Hh) => { g.fillStyle = '#120c09'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#d6ab52'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, Hh - 20); g.lineWidth = 2; g.strokeRect(26, 26, W - 52, Hh - 52);
          const s = kL(KEEP_FLOOR_NAMES[k]); let f = 84; g.font = `700 ${f}px "Noto Serif KR","Noto Serif JP","Noto Serif SC",serif`; while (g.measureText(s).width > W - 120 && f > 30) { f -= 4; g.font = `700 ${f}px "Noto Serif KR","Noto Serif JP","Noto Serif SC",serif`; }
          const gg = g.createLinearGradient(0, Hh * 0.25, 0, Hh * 0.75); gg.addColorStop(0, '#f7dd96'); gg.addColorStop(0.5, '#d9ac4e'); gg.addColorStop(1, '#a8782c'); g.fillStyle = gg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, W / 2, Hh / 2 + 4); });
        tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; LANG_REDRAW.push(tx.userData.redraw);
        const bd = new T.Mesh(new T.PlaneGeometry(2.6, 0.56), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.3 })); bd.position.set(bx0 - dn.dir * 0.03, yb, dn.z); bd.rotation.y = ryb; G.add(bd);
        bL.box([bx0, 0, dn.z], [0, 1], 2.7, 0.05, 0.64, yb - 0.32);
        for (const s2 of [-1.05, 1.05]) beam(bG, [bx0, H, dn.z + s2], [bx0, yb + 0.32, dn.z + s2], 0.012); }
      // ---- 전시물 (박물관식: 벽 유리 진열장 · 유리 진열대 · 병풍 진열장 · 스포트 조명 · 금 설명판) ----
      const wallPos = (w, at, off) => ({ N: [at, -hz + off, 0, 1], S: [at, hz - off, 0, -1], W: [-hx + off, at, 1, 0], E: [hx - off, at, -1, 0] })[w];
      const rectT = (cx, cz, tx, along, depth) => { const ax = Math.abs(tx) > 0.5 ? along : depth, az = Math.abs(tx) > 0.5 ? depth : along; RECT.push([cx - ax / 2, cx + ax / 2, cz - az / 2, cz + az / 2]); };
      const plane = (w2, h2, mat, x2, y2, z2, ry2, ro = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w2, h2), mat); m.position.set(x2, y2, z2); m.rotation.y = ry2; if (ro) m.renderOrder = ro; G.add(m); return m; };
      const pool = (w2, h2, x2, y2, z2, ry2, op = 0.3, flat = false) => { const m = new T.Mesh(new T.PlaneGeometry(w2, h2), poolM(op)); m.position.set(x2, y2, z2); if (flat) m.rotation.x = -Math.PI / 2; else m.rotation.y = ry2; m.renderOrder = 1; G.add(m); return m; };
      const silk = (w2, h2, x2, y2, z2, ry2) => { const st = silkTx.clone(); st.needsUpdate = true; st.repeat.set(w2 / 1.2, h2 / 1.2); return plane(w2, h2, new T.MeshStandardMaterial({ map: st, roughness: 0.92, emissive: 0x2a2f3c, emissiveIntensity: 0.6 }), x2, y2, z2, ry2); };
      const artMat = () => new T.MeshStandardMaterial({ color: 0x8a8070, emissive: 0x000000, emissiveIntensity: 0.7, roughness: 0.75 });
      const sizeOf = (it, inner) => { const ar = KEEP_AR[it.key] || 1; if (it.kind === 'scroll') { const h = Math.min(1.6, inner - 1.15); return { w: h * ar, h, tw: h * ar + 0.3 }; } const big = it.kind === 'frame', av = inner - 0.45; let w = ar >= 1 ? (big ? Math.min(2.8, 1.15 * ar + 0.2) : 1.7) : 1.45 * ar, h = w / ar; if (h > av) { h = av; w = h * ar; } return { w, h, tw: w + 0.26 }; };
      // 금 액자 + 흰 대지 + 그림 (p = 벽/칸막이 면 위 점, f = 앞쪽)
      const framed = (it, px, pz, fx, fz, cy, w, h) => {
        const ry = Math.atan2(fx, fz), tx = fz, tz = -fx;
        bL.box([px + fx * 0.012, 0, pz + fz * 0.012], [tx, tz], w + 0.3, 0.024, h + 0.3, cy - h / 2 - 0.15);
        bG.box([px + fx * 0.035, 0, pz + fz * 0.035], [tx, tz], w + 0.26, 0.03, h + 0.26, cy - h / 2 - 0.13);
        plane(w + 0.16, h + 0.16, matM, px + fx * 0.052, cy, pz + fz * 0.052, ry);
        const im = artMat(); const pm = plane(w, h, im, px + fx * 0.055, cy, pz + fz * 0.055, ry);
        pickables.push({ mesh: pm, kind: 'gal', item: it, fl: k }); KITEMS.push({ it, mat: im });
      };
      // 벽 유리 진열장: 같은 벽 작품을 모아 한 줄 긴 진열장으로 (아래 옻칠 받침 · 비단 뒷벽 · 유리 · 위 조명 덮개 · 금 테두리)
      const CD = 0.52, groups = {};
      for (const it of KEEP_ITEMS) { if (it.fl !== k) continue; const P = KPLACE[it.key]; if (!P || !P[0] || !['print', 'frame', 'scroll'].includes(it.kind)) continue; (groups[P[0]] = groups[P[0]] || []).push({ it, at: P[1] }); }
      for (const [wk, list] of Object.entries(groups)) {
        list.sort((a, b) => a.at - b.at);
        const scr = list.some((e) => e.it.kind === 'scroll'), base = scr ? 0.42 : 0.8, top = scr ? Math.min(H - 0.55, 3.35) : Math.min(H - 0.75, 3.0), inner = top - base;
        for (const e of list) Object.assign(e, sizeOf(e.it, inner));
        const half = (wk === 'N' || wk === 'S' ? hx : hz) - 0.4, clus = [];
        for (const e of list) { const c = clus[clus.length - 1]; if (c && e.at - e.tw / 2 - (c[c.length - 1].at + c[c.length - 1].tw / 2) < 4.6) c.push(e); else clus.push([e]); }
        for (const c of clus) {
          const a0 = Math.max(-half, c[0].at - c[0].tw / 2 - 0.45), a1 = Math.min(half, c[c.length - 1].at + c[c.length - 1].tw / 2 + 0.45), L = a1 - a0;
          const [x0, z0, fx, fz] = wallPos(wk, (a0 + a1) / 2, 0), tx = fz, tz = -fx, ry = Math.atan2(fx, fz), C = (d) => [x0 + fx * d, 0, z0 + fz * d];
          bL.box(C(CD / 2), [tx, tz], L, CD, base, 0);
          bG.box(C(CD + 0.012), [tx, tz], L, 0.02, 0.03, base - 0.06); bG.box(C(CD + 0.012), [tx, tz], L, 0.02, 0.02, 0.1);
          bL.box(C((CD + 0.03) / 2), [tx, tz], L + 0.04, CD + 0.03, 0.26, top);
          bG.box(C(CD + 0.028), [tx, tz], L + 0.04, 0.02, 0.03, top + 0.01); bG.box(C(CD + 0.028), [tx, tz], L + 0.04, 0.02, 0.02, top + 0.22);
          bS.box(C(CD * 0.55), [tx, tz], L - 0.1, 0.05, 0.012, top - 0.012);
          for (const s of [-1, 1]) { const ex = x0 + tx * s * (L / 2), ez = z0 + tz * s * (L / 2); bL.box([ex + fx * (CD / 2) - tx * s * 0.025, 0, ez + fz * (CD / 2) - tz * s * 0.025], [tx, tz], 0.05, CD, top - base, base); bG.box([ex + fx * CD - tx * s * 0.03, 0, ez + fz * CD - tz * s * 0.03], [tx, tz], 0.035, 0.035, top - base, base); }
          silk(L - 0.1, inner, x0 + fx * 0.01, base + inner / 2, z0 + fz * 0.01, ry);
          const gl = plane(L - 0.1, inner, glassM, x0 + fx * CD, base + inner / 2, z0 + fz * CD, ry, 3);
          rectT(x0 + fx * (CD / 2 + 0.02), z0 + fz * (CD / 2 + 0.02), tx, L + 0.06, CD + 0.08); void gl;
          for (const e of c) {
            const it = e.it, px = x0 + tx * (e.at - (a0 + a1) / 2), pz = z0 + tz * (e.at - (a0 + a1) / 2);
            if (it.kind === 'scroll') {
              const h = e.h, w = e.w, cy = base + inner / 2 + 0.06;
              plane(w + 0.26, h + 0.95, mountM, px + fx * 0.03, cy + 0.08, pz + fz * 0.03, ry); plane(w + 0.1, h + 0.36, mountIn, px + fx * 0.034, cy + 0.04, pz + fz * 0.034, ry);
              const im = artMat(); const pm = plane(w, h, im, px + fx * 0.038, cy, pz + fz * 0.038, ry);
              for (const yy of [cy - h / 2 - 0.4, cy + h / 2 + 0.55]) { const a = [px + fx * 0.05 - tx * (w / 2 + 0.19), yy, pz + fz * 0.05 - tz * (w / 2 + 0.19)], b = [px + fx * 0.05 + tx * (w / 2 + 0.19), yy, pz + fz * 0.05 + tz * (w / 2 + 0.19)]; beam(bL, a, b, 0.028); for (const q of [a, b]) beam(bG, [q[0] - tx * 0.03, yy, q[2] - tz * 0.03], [q[0] + tx * 0.03, yy, q[2] + tz * 0.03], 0.034); }
              pickables.push({ mesh: pm, kind: 'gal', item: it, fl: k }); KITEMS.push({ it, mat: im });
              pool(w + 1.3, h + 1.8, px + fx * 0.014, cy + 0.1, pz + fz * 0.014, ry, 0.34);
              spot(px + fx * TRo, pz + fz * TRo, [px, cy, pz]);
            } else {
              const cy = base + inner * 0.54; framed(it, px, pz, fx, fz, cy, e.w, e.h);
              pool(e.w + 1.2, e.h + 1.3, px + fx * 0.014, cy + 0.08, pz + fz * 0.014, ry, 0.34);
              spot(px + fx * TRo, pz + fz * TRo, [px, cy, pz]);
            }
            keepLabel(G, it, px + fx * (CD - 0.17), base + 0.08, pz + fz * (CD - 0.17), ry, 0.64, 1.0);
          }
        }
      }
      for (const it of KEEP_ITEMS) {
        if (it.fl !== k) continue;
        const P = KPLACE[it.key]; if (!P) continue;
        let x, z, fx, fz, onWall = !!P[0];
        if (onWall && ['print', 'frame', 'scroll'].includes(it.kind)) continue;
        if (onWall) { [x, z, fx, fz] = wallPos(P[0], P[1], 0); } else { [, x, z, fx, fz] = P; }
        const ry = Math.atan2(fx, fz), tx = fz, tz = -fx;
        if (it.kind === 'print' || it.kind === 'frame' || it.kind === 'scroll') {
          // 칸막이에 건 큰 그림: 금 액자 + 놋쇠 그림 조명 + 빛
          const { w, h } = sizeOf({ ...it, kind: it.kind === 'scroll' ? 'frame' : it.kind }, 2.25), cy = 1.62;
          framed(it, x, z, fx, fz, cy, w, h);
          const yA = cy + h / 2 + 0.16; beam(bG, [x + fx * 0.04, yA, z + fz * 0.04], [x + fx * 0.26, yA + 0.16, z + fz * 0.26], 0.014);
          beam(bG, [x + fx * 0.26 - tx * w * 0.32, yA + 0.16, z + fz * 0.26 - tz * w * 0.32], [x + fx * 0.26 + tx * w * 0.32, yA + 0.16, z + fz * 0.26 + tz * w * 0.32], 0.03);
          bS.box([x + fx * 0.27, 0, z + fz * 0.27], [tx, tz], w * 0.6, 0.02, 0.01, yA + 0.12);
          pool(w + 1.0, h + 1.0, x + fx * 0.008, cy + 0.1, z + fz * 0.008, ry, 0.32);
          keepLabel(G, it, x + fx * 0.03 + tx * (w / 2 - 0.3), cy - h / 2 - 0.32, z + fz * 0.03 + tz * (w / 2 - 0.3), ry, 0.6);
        } else if (it.kind === 'screen') {
          // 병풍: 옻칠 단 + 붉은 모전 + 유리 진열장 (앞 · 옆 유리, 위 조명 덮개, 금 테두리)
          const ar = KEEP_AR[it.key] || 1, Hs = 1.72, W = Hs * ar, n = 6, pw = W / n, a = 0.32, ca = Math.cos(a), sa = Math.sin(a), Wt = pw * ca * n, off = 0.66, dh = 0.3;
          const cx = x + fx * off, cz = z + fz * off, Wc = Wt + 0.8, Dc = 1.32, Ht = Hs + 0.5, C = (d) => [x + fx * d, 0, z + fz * d];
          const P2 = [], U2 = [], I2 = []; let ax = -Wt / 2;
          for (let q = 0; q <= n; q++) { const az = q % 2 ? -sa * pw / 2 : sa * pw / 2; P2.push(ax, 0, az, ax, Hs, az); U2.push(q / n, 0, q / n, 1); ax += pw * ca; }
          for (let q = 0; q < n; q++) { const b = q * 2; I2.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
          const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(U2, 2)); sg.setIndex(I2); sg.computeVertexNormals();
          const im = new T.MeshStandardMaterial({ color: 0x8a8070, emissive: 0x000000, emissiveIntensity: 0.62, roughness: 0.7, side: T.FrontSide });
          const sm = new T.Mesh(sg, im), back = new T.Mesh(sg, new T.MeshStandardMaterial({ color: 0x2a211b, roughness: 0.6, side: T.BackSide }));
          for (const m of [sm, back]) { m.position.set(cx, dh + 0.01, cz); m.rotation.y = ry; G.add(m); }
          for (let q = 0; q <= n; q++) { const lx2 = -Wt / 2 + q * pw * ca, lz2 = q % 2 ? -sa * pw / 2 : sa * pw / 2, wx = cx + tx * lx2 + fx * lz2, wz = cz + tz * lx2 + fz * lz2; bG.box([wx, 0, wz], t0, 0.045, 0.045, Hs + 0.03, dh); }
          bL.box(C(Dc / 2), [tx, tz], Wc, Dc, dh - 0.02, 0); bFe.box(C(Dc / 2), [tx, tz], Wc - 0.16, Dc - 0.16, 0.025, dh - 0.02);
          bG.box(C(Dc + 0.012), [tx, tz], Wc, 0.02, 0.03, dh - 0.07); bG.box(C(Dc + 0.012), [tx, tz], Wc, 0.02, 0.02, 0.08);
          bL.box(C(Dc / 2), [tx, tz], Wc + 0.04, Dc + 0.02, 0.22, dh + Ht); bG.box(C(Dc + 0.022), [tx, tz], Wc + 0.04, 0.02, 0.03, dh + Ht + 0.01);
          bS.box(C(Dc * 0.6), [tx, tz], Wc - 0.12, 0.05, 0.012, dh + Ht - 0.012);
          for (const s of [-1, 1]) { const ex = x + tx * s * (Wc / 2), ez = z + tz * s * (Wc / 2); plane(Dc - 0.04, Ht, glassM, ex + fx * (Dc / 2) - tx * s * 0.02, dh + Ht / 2, ez + fz * (Dc / 2) - tz * s * 0.02, ry + Math.PI / 2, 3); bG.box([ex + fx * Dc - tx * s * 0.02, 0, ez + fz * Dc - tz * s * 0.02], [tx, tz], 0.035, 0.035, Ht, dh); }
          plane(Wc - 0.06, Ht, glassM, x + fx * Dc, dh + Ht / 2, z + fz * Dc, ry, 3);
          silk(Wc, Ht + 0.2, x + fx * 0.01, dh + Ht / 2, z + fz * 0.01, ry);
          pool(Wt + 1.6, Hs + 1.4, x + fx * 0.014, dh + Hs / 2 + 0.15, z + fz * 0.014, ry, 0.3);
          rectT(x + fx * (Dc / 2 + 0.02), z + fz * (Dc / 2 + 0.02), tx, Wc + 0.08, Dc + 0.08);
          for (const s of [-0.28, 0.28]) spot(x + fx * TRo + tx * Wt * s, z + fz * TRo + tz * Wt * s, [cx + tx * Wt * s, dh + Hs / 2, cz + tz * Wt * s]);
          pickables.push({ mesh: sm, kind: 'gal', item: it, fl: k }); KITEMS.push({ it, mat: im });
          keepLabel(G, it, x + fx * (Dc - 0.17) + tx * (Wt / 2 - 0.3), dh + 0.05, z + fz * (Dc - 0.17) + tz * (Wt / 2 - 0.3), ry, 0.6, 1.1);
        } else if (it.kind === 'art') {
          // 유물: 검은 옻칠 받침 + 금 띠 + 금 모서리 유리 상자 (큰 것: 낮은 단 + 붉은 모전 + 놋쇠 기둥 · 붉은 줄)
          const big = !!it.big, s = it.s, along = Math.max(0.8, s * (big ? 1.0 : 0.95) + 0.25), depth = Math.max(0.8, Math.min(1.4, s * 0.8 + 0.3));
          const off = onWall ? depth / 2 + 0.35 : 0, cx = x + fx * off, cz = z + fz * off, topY = big ? 0.32 : 0.95, T2 = [tx, tz];
          bL.box([cx, 0, cz], T2, along - 0.1, depth - 0.1, 0.07, 0); bG.box([cx, 0, cz], T2, along - 0.06, depth - 0.06, 0.018, 0.07);
          bL.box([cx, 0, cz], T2, along, depth, topY - 0.088, 0.088); bG.box([cx, 0, cz], T2, along + 0.014, depth + 0.014, 0.03, topY - 0.06);
          if (big) bFe.box([cx, 0, cz], T2, along - 0.14, depth - 0.14, 0.012, topY);
          if (it.key === 'teaset') { const tt = tatamiTex(); const tm = new T.Mesh(new T.PlaneGeometry(along - 0.1, depth - 0.1), new T.MeshStandardMaterial({ map: tt, roughness: 0.92 })); tm.rotation.x = -Math.PI / 2; tm.rotation.z = ry; tm.position.set(cx, topY + 0.005, cz); G.add(tm); }
          if (!big || it.key === 'yoroi') {
            const gh = s * (it.key === 'yoroi' ? 1.05 : 1.0) + 0.2, gw = along - 0.04, gd = depth - 0.04;
            const gm = new T.Mesh(new T.BoxGeometry(gw, gh, gd), glassM); gm.position.set(cx, topY + gh / 2, cz); gm.rotation.y = ry; gm.renderOrder = 2; G.add(gm);
            const cr = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [cx + tx * u * gw / 2 + fx * v * gd / 2, cz + tz * u * gw / 2 + fz * v * gd / 2]);
            for (let q = 0; q < 4; q++) { const [ax2, az2] = cr[q], [bx2, bz2] = cr[(q + 1) % 4]; beam(bG, [ax2, topY + gh, az2], [bx2, topY + gh, bz2], 0.012); beam(bG, [ax2, topY, az2], [ax2, topY + gh, az2], 0.012); }
          }
          const holder = new T.Group(); holder.position.set(cx, topY + (big ? 0.012 : 0), cz); holder.rotation.y = ry; G.add(holder);
          const fb = new T.Mesh(new T.CylinderGeometry(s * 0.22, s * 0.3, s * 0.7, 16), new T.MeshStandardMaterial({ color: 0x6a4a34, roughness: 0.6 })); fb.position.y = s * 0.35; fb.visible = false; holder.add(fb);
          let rd = depth + 0.1;
          if (big) {
            // 앞쪽 놋쇠 기둥 + 붉은 줄
            const sd = depth / 2 + 0.55, Ls = along + 0.5, posts = [-Ls / 2, 0, Ls / 2].map((u) => [cx + tx * u + fx * sd, cz + tz * u + fz * sd]);
            for (const [px, pz] of posts) { bG.box([px, 0, pz], t0, 0.22, 0.22, 0.03, 0); beam(bG, [px, 0.03, pz], [px, 0.9, pz], 0.022); bG.box([px, 0, pz], t0, 0.07, 0.07, 0.07, 0.9); }
            for (let q = 0; q < 2; q++) { const [ax2, az2] = posts[q], [bx2, bz2] = posts[q + 1]; let prev = null; for (let j = 0; j <= 6; j++) { const u = j / 6, p = [ax2 + (bx2 - ax2) * u, 0.86 - Math.sin(Math.PI * u) * 0.13, az2 + (bz2 - az2) * u]; if (prev) beam(bR, prev, p, 0.018); prev = p; } }
            rd = depth + 1.25; rectT(cx + fx * 0.6, cz + fz * 0.6, tx, Math.max(along, Ls) + 0.12, rd);
            // 설명판은 기둥 옆 작은 받침대 위
            const lx = cx + fx * sd + tx * (Ls / 2 + 0.45), lz = cz + fz * sd + tz * (Ls / 2 + 0.45);
            bL.box([lx, 0, lz], T2, 0.3, 0.3, 0.04, 0); beam(bL, [lx, 0.04, lz], [lx, 0.88, lz], 0.03); bG.box([lx, 0, lz], T2, 0.66, 0.24, 0.03, 0.88);
            keepLabel(G, it, lx + fx * 0.02, 0.98, lz + fz * 0.02, ry, 0.62, 0.75);
          } else {
            rectT(cx, cz, tx, along + 0.1, rd);
            keepLabel(G, it, cx + fx * (depth / 2 + 0.03), topY - 0.28, cz + fz * (depth / 2 + 0.03), ry, 0.6);
          }
          pool(along + 1.7, depth + 1.7, cx, 0.006, cz, 0, big ? 0.3 : 0.24, true);
          spot(onWall ? x + fx * TRo : cx + 1.3, onWall ? z + fz * TRo : cz + 1.3, [cx, topY + s * 0.5, cz], !onWall);
          if (!onWall) spot(cx - 1.3, cz - 1.3, [cx, topY + s * 0.5, cz], true);
          const hitM = new T.Mesh(new T.BoxGeometry(along, topY + s, depth), M.hit); hitM.position.set(cx, (topY + s) / 2, cz); hitM.rotation.y = ry; G.add(hitM);
          pickables.push({ mesh: hitM, kind: 'gal', item: it, fl: k }); KITEMS.push({ it, holder, fb });
        }
      }
      // 가운데 벤치 (2 · 3층)
      for (const bz2 of k === 1 ? [-3.2, 3.2] : k === 2 ? [-2.6] : []) { for (const sx of [-1.05, 1.05]) bL.box([sx, 0, bz2], t0, 0.1, 0.46, 0.36, 0); bG.box([0, 0, bz2], t0, 2.42, 0.52, 0.03, 0.33); bV.box([0, 0, bz2], t0, 2.36, 0.48, 0.12, 0.36); RECT.push([-1.25, 1.25, bz2 - 0.3, bz2 + 0.3]); }
      // 3층 가운데 칸막이 벽 (양면에 그림)
      if (k === 2) { bL.box([0, 0, 0.6], t0, 6.6, 0.3, 2.95, 0); bG.box([0, 0, 0.6], t0, 6.7, 0.36, 0.06, 2.95); bG.box([0, 0, 0.6], t0, 6.64, 0.33, 0.03, 0.12); silk(6.5, 2.6, 0, 1.55, 0.6 - 0.152, Math.PI); silk(6.5, 2.6, 0, 1.55, 0.6 + 0.152, 0); RECT.push([-3.35, 3.35, 0.4, 0.8]); }
      const add = (b, mat, nm) => { if (b.empty) return; const m = new T.Mesh(b.geo(), mat); m.receiveShadow = true; m.name = nm; G.add(m); GBS.splice(GBS.indexOf(b), 1); };
      add(bF, floorM, 't6-keep-floor'); add(bH, M.keyaki, 't6-keep-stair-tread'); add(bD, M.sumi, 't6-keep-sumi'); add(bK, M.keyaki, 't6-keep-keyaki');
      add(bL, lacqM, 't6-keep-lacquer'); add(bG, goldM, 't6-keep-gold'); add(bFe, feltM, 't6-keep-felt'); add(bV, velvetM, 't6-keep-velvet'); add(bR, ropeM, 't6-keep-rope'); add(bS, stripM, 't6-keep-lightstrip');
    }
    // 1층 계단 몸체
    const add1 = (b, mat, nm) => { if (b.empty) return; const m = new T.Mesh(b.geo(), mat); m.castShadow = true; m.receiveShadow = true; m.name = nm; FG.add(m); GBS.splice(GBS.indexOf(b), 1); };
    add1(kH, M.hinoki, 't6-keep-stair1-hinoki'); add1(kD, M.sumi, 't6-keep-stair1-sumi'); add1(kK, M.keyaki, 't6-keep-stair1-keyaki');
  }

  // ---------- 높이 · 충돌 ----------
  const inRect = (x, z, r, x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  const inFortBox = (lx, lz, pad = 0) => Math.abs(lx) < FT.half + pad && Math.abs(lz) < FT.half + pad;
  // 바닥 높이 (안에 있으면 y, 아니면 null)
  // 계단 칸 높이 맞춤 (2026-12-14 태현님 요청: 계단에 발이 파묻히던 현상): st = 칸 수, sc = 1 이면 칸 앞쪽 끝 높이
  function stepQ(f, t) { if (!f.st || t <= 0 || t >= 1) return t; return Math.min(1, Math.max(0, (Math.min(f.st - 1, Math.floor(t * f.st)) + (f.sc || 0)) / f.st)); }
  function floorY(f, x, z, p = 0) {
    switch (f.k) {
      case 'rect': return inRect(x, z, p, f.x0, f.x1, f.z0, f.z1) ? f.y : null;
      case 'circle': return Math.hypot(x - f.x, z - f.z) < f.r + p ? f.y : null;
      case 'rampZ': { if (x < f.x0 - p || x > f.x1 + p || z < Math.min(f.z0, f.z1) - p || z > Math.max(f.z0, f.z1) + p) return null; const t = Math.max(0, Math.min(1, (z - f.z0) / (f.z1 - f.z0))); return f.y0 + (f.y1 - f.y0) * stepQ(f, t); }
      case 'rampX': { if (z < f.z0 - p || z > f.z1 + p || x < Math.min(f.x0, f.x1) - p || x > Math.max(f.x0, f.x1) + p) return null; const t = Math.max(0, Math.min(1, (x - f.x0) / (f.x1 - f.x0))); return f.y0 + (f.y1 - f.y0) * stepQ(f, t); }
      case 'archZ': { if (!inRect(x, z, p, f.x0, f.x1, f.z0, f.z1)) return null; const t = Math.max(0, Math.min(1, (z - f.z0) / (f.z1 - f.z0))); return f.h * Math.sin(Math.PI * t) + 0.04; }
      case 'archX': { if (!inRect(x, z, p, f.x0, f.x1, f.z0, f.z1)) return null; const t = Math.max(0, Math.min(1, (x - f.x0) / (f.x1 - f.x0))); return f.h * Math.sin(Math.PI * t) + 0.04; }
    }
    return null;
  }
  const fBox = (f) => f.k === 'circle' ? [f.x - f.r, f.x + f.r, f.z - f.r, f.z + f.r] : [Math.min(f.x0, f.x1), Math.max(f.x0, f.x1), Math.min(f.z0, f.z1), Math.max(f.z0, f.z1)];
  // 8m 격자에 충돌 · 바닥을 나눠 담음 (매 프레임 검사 수를 줄임)
  const CG = new Map(), CGS = 8, cgKey = (i, j) => (i + 600) * 2048 + (j + 600);
  function gridBuild() {
    CG.clear();
    const put = (x0, x1, z0, z1, kind, item) => { const i0 = Math.max(-600, Math.floor(x0 / CGS)), i1 = Math.min(600, Math.floor(x1 / CGS)), j0 = Math.max(-600, Math.floor(z0 / CGS)), j1 = Math.min(600, Math.floor(z1 / CGS)); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = cgKey(i, j); let a = CG.get(k); if (!a) CG.set(k, (a = { o: [], c: [], f: [] })); a[kind].push(item); } };
    for (const o of OBS) put(o[0] - 1, o[1] + 1, o[2] - 1, o[3] + 1, 'o', o);
    for (const c of CIRC) put(c[0] - c[2] - 1, c[0] + c[2] + 1, c[1] - c[2] - 1, c[1] + c[2] + 1, 'c', c);
    for (const f of FLOORS) { const b = fBox(f); put(b[0] - 1, b[1] + 1, b[2] - 1, b[3] + 1, 'f', f); }
  }
  const EMPTY = { o: [], c: [], f: [] };
  const cell = (x, z) => CG.get(cgKey(Math.floor(x / CGS), Math.floor(z / CGS))) || EMPTY;
  const onPass = (x, z) => PASS.some((p) => x > p[0] && x < p[1] && z > p[2] && z < p[3]);
  function surfaceAt(x, z) {
    if (MH?.inHall) return MH.floorY;
    if (roomIn) return ROOM_Y;
    if (!mapReady) return 0;
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0.2)) return LAY.FY + keepSurf(lx, lz);
    let y = 0;
    for (const f of cell(x, z).f) { const v = floorY(f, x, z); if (v != null && v > y) y = v; }
    return y;
  }
  function blocked(x, z, y, forCam = false) {
    if (MH?.inHall) return MH.blocked(x, z, y, forCam);
    if (roomIn) return roomBlocked(x, z, y, forCam);
    if (!mapReady) return false;
    const r = forCam ? 0.08 : R, F = FT, B = C.bounds;
    if (!forCam && LMX?.blocked(x, z, r)) return true; // 명소 체험 4곳: 액자 벽 · 선착장 · 콘솔 · 망원경
    void B; if (!onIsland(x, z, r)) return forCam ? y < 0.3 : true; // 테마7: 섬 밖 = 바다
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, forCam ? 0.1 : 0.35)) {
      if (keepFl) return keepBlocked(lx, lz, y, forCam, r);
      const yl = y - LAY.FY;
      if (Math.abs(lx) < F.door - r && lz > F.inner - r - 0.6 && lz < F.half + 2) return forCam ? yl > 4.3 : false;
      if (Math.abs(lx) < F.inner - 0.3 - r && Math.abs(lz) < F.inner - 0.3 - r) {
        if (forCam) { if (yl > F.ceil - 0.2) return true; for (const [cx, cz, cr] of fortCircles) if (Math.hypot(lx - cx, lz - cz) < cr + 0.12) return true; for (const b of fortRects) if (inRect(lx, lz, 0.06, b[0], b[1], b[2], b[3])) return true; return false; }
        for (const [cx, cz, cr] of fortCircles) if (Math.hypot(lx - cx, lz - cz) < cr + r) return true;
        for (const b of fortRects) if (inRect(lx, lz, r, b[0], b[1], b[2], b[3])) return true;
        return false;
      }
      return forCam ? yl < F.h1 + 12 : true;
    }
    const cl = cell(x, z);
    for (const o of cl.o) { if (!inRect(x, z, r, o[0], o[1], o[2], o[3])) continue; if (forCam ? y > o[5] && y < o[4] : o[5] < y + 1.7 && o[4] > y + 0.45) return true; }
    for (const c of cl.c) { if (c.nt || Math.hypot(x - c[0], z - c[1]) >= c[2] + r) continue; if (forCam ? y > c[4] && y < c[3] : c[4] < y + 1.7 && c[3] > y + 0.45) return true; }
    if (forCam) return y < surfaceAt(x, z) + 0.2;
    for (const b of BEDS) { // 화단 띠 (길 · 정자 입구 틈은 비움)
      if (x < b.bb[0] || x > b.bb[1] || z < b.bb[2] || z > b.bb[3] || y > b.y + 0.4) continue;
      const dx = x - b.X, dz = (z - b.Z) / b.EZ, rr = Math.hypot(dx, dz), pd = r * 0.7; if (rr < b.r0 - pd || rr > b.r1 + pd) continue;
      const TAU = Math.PI * 2, N = b.inc.length, ix = (q) => Math.floor((((q % TAU) + TAU) % TAU) / TAU * N) % N, a = Math.atan2(dz, dx), da = pd / Math.max(1, rr);
      if (b.inc[ix(a)] || b.inc[ix(a + da)] || b.inc[ix(a - da)]) return true;
    }
    if (inWater(x, z) && !onPass(x, z)) return true;
    if (HOLES.some((h) => x > h.x0 - r && x < h.x1 + r && z > h.z0 - r && z < h.z1 + r) && !onPass(x, z)) return true;
    return false;
  }
  function tryMove(nx, nz) {
    const gy = surfaceAt(nx, nz);
    if (gy - player.y > 0.5) return false;
    if (player.y - gy > 1.0) return false;
    if (blocked(nx, nz, player.y)) return false;
    player.x = nx; player.z = nz; return true;
  }
  const ZONE_KO = { hall: '마리나 베이 별빛 봉안당', desk: '안내데스크', shop: '추억 공방', square: '샵하우스 광장', jetty: '물빛 선착장', walk: '야자수 길', front: '마리나 베이 봉안당 앞뜰', pagoda: '슈퍼트리 숲', torii: '대관람차', daibutsu: '두리안 극장', kinkaku: '연꽃 미술관', onsen: '구름 숲 폭포 돔', bund: '라군 산책로', bridge: '이중나선 다리', orchid: '난초 정원', seaside: '바닷가 산책로', lawn: '싱가포르 명소 정원', merlion: '머라이언 공원', jewel: '실내 폭포 숲 돔', sentosa: '센토사 케이블카 정류장', quay: '클락 키 강변', raffles: '하얀 콜로니얼 호텔', ship: '별빛 크루즈 · 그랜드 아트리움', shipL: '별빛 크루즈 · 선미 라운지', temple: '차이나타운 불교 사원', mosque: '캄퐁 글램 모스크', haji: '하지 레인 벽화 골목', museum: '별빛 유산 박물관' };
  function zoneAt(x, z) {
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0)) return 'hall';
    if (inShip(x, z) && z > 130) return x < SHIP_IN.AX0 ? 'shipL' : 'ship';
    const P = SGL.plaza;
    if (z > 103.5 && Math.abs(x) < 6) return 'jetty';
    if (Math.hypot(x - P.x, z - P.z) < P.Rf + 4) { for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (p && Math.hypot(x - p.cx, z - p.cz) < 6.5) return k; } return 'square'; }
    if (Math.abs(z - SGL.bridge.z) < 5 && Math.abs(x) < 17) return 'bridge';
    if (x > 42 && x < 76 && z > -81 && z < -51) return 'museum';
    // 2026-12-13 실제 명소 축소판
    if (Math.hypot(x - 68, z + 98) < 11) return 'merlion';
    // (2026-12-15 점검 수정) 순간이동 자리 · 앞마당에서도 그 명소 이름이 뜨게 범위를 넓힘 (실내 폭포 돔 · 센토사 · 호텔 · 모스크)
    if (Math.hypot(x - LMK.jewel.x, z - LMK.jewel.z) < LMK.jewel.R + 10) return 'jewel';
    if (Math.hypot(x - LMK.car.a[0], z - LMK.car.a[1]) < 11.5) return 'sentosa';
    if (x > -68 && x < -34 && z > 72 && z < 92) return 'quay';
    if (x > -88 && x < -52 && z > 42 && z < 72) return 'raffles';
    if (Math.hypot(x - 76, z + 15) < 16) return 'temple';
    if (x > -77 && x < -52 && z > -83 && z < -64) return 'haji';
    if (x > -80 && x < -42 && z > -66 && z < -44) return 'mosque';
    if (Math.abs(lx) < 23 && lz > -23 && lz < 46) return 'front';
    if (Math.hypot(x - SGL.cloud.x, z - SGL.cloud.z) < SGL.cloud.R + 14) return 'onsen';
    if (Math.hypot(x - SGL.lotus.x, z - SGL.lotus.z) < 18) return 'kinkaku';
    if (Math.hypot(x - SGL.grove.x, z - SGL.grove.z - 2) < 32) return 'pagoda';
    if (Math.hypot(x - SGL.wheel.x, z - SGL.wheel.z) < 28) return 'torii';
    if (Math.hypot(x - SGL.orchid.x, z - SGL.orchid.z) < 20) return 'orchid';
    if (x < -14 && z < -68) return 'daibutsu';
    if (lagE(x, z, SGL.lag.prom + 3) < 1) return 'bund';
    if (Math.abs(x) < 6 && z > -4 && z < P.z - P.Rf + 2) return 'walk';
    if (islR(x, z, 8) > 1) return 'seaside';
    return 'lawn';
  }
  // 위치 표시 번역 (2026-12-12 태현님 요청: 번역 점검) · 한국어는 기존 문구 그대로
  const ZONE_L = { hall: ["Marina Bay Starlight Columbarium","マリーナベイ 星明かりの納骨堂","滨海湾星光灵骨堂","濱海灣星光靈骨堂","Columbario Estelar de Marina Bay","Columbarium étoilé de Marina Bay","Sternenlicht-Kolumbarium Marina Bay","Nhà lưu tro Ánh sao Marina Bay"], desk: ["Guide Desk","案内デスク","服务台","服務台","Recepción","Accueil","Infoschalter","Quầy hướng dẫn"], shop: ["Memory Workshop","思い出工房","回忆工坊","回憶工坊","Taller de recuerdos","Atelier des souvenirs","Erinnerungswerkstatt","Xưởng kỷ niệm"], square: ["Shophouse Crescent","ショップハウス広場","店屋广场","店屋廣場","Plaza de shophouses","Place des shophouses","Shophouse-Platz","Quảng trường nhà phố"], jetty: ["Waterfront Jetty","水辺の桟橋","水岸码头","水岸碼頭","Muelle del paseo","Embarcadère","Uferanleger","Bến tàu ven nước"], walk: ["Palm Avenue","ヤシ並木","棕榈大道","棕櫚大道","Avenida de palmeras","Allée des palmiers","Palmenallee","Đại lộ cọ"], front: ["Marina Bay Columbarium forecourt","マリーナベイの納骨堂の前庭","滨海湾灵骨堂前庭","濱海灣靈骨堂前庭","Explanada del Columbario de Marina Bay","Parvis du columbarium de Marina Bay","Vorplatz des Kolumbariums Marina Bay","Sân trước Nhà lưu tro Marina Bay"], bridge: ["Double Helix Bridge","二重らせんの橋","双螺旋桥","雙螺旋橋","Puente de doble hélice","Pont à double hélice","Doppelhelix-Brücke","Cầu xoắn kép"], orchid: ["Orchid Garden","蘭の庭園","兰花园","蘭花園","Jardín de orquídeas","Jardin des orchidées","Orchideengarten","Vườn lan"], seaside: ["Seawall Promenade","海辺の遊歩道","海滨步道","海濱步道","Paseo marítimo","Promenade du bord de mer","Uferpromenade","Đường dạo ven biển"], pagoda: ["Supertree Grove","スーパーツリーの森","超级树林","超級樹林","Bosque de superárboles","Bosquet des super-arbres","Supertree-Hain","Rừng Siêu cây"], torii: ["Observation Wheel","大観覧車","摩天轮","摩天輪","Noria panorámica","Grande roue","Riesenrad","Vòng quay ngắm cảnh"], daibutsu: ["Durian Theatre Domes","ドリアン劇場","榴莲剧院","榴槤劇院","Teatro Durián","Théâtre Durian","Durian-Theater","Nhà hát Sầu riêng"], kinkaku: ["Lotus Art Museum","蓮の花の美術館","莲花美术馆","蓮花美術館","Museo de arte Loto","Musée d’art du Lotus","Lotus-Kunstmuseum","Bảo tàng nghệ thuật Hoa sen"], onsen: ["Cloud Forest Waterfall Dome","雲の森の滝ドーム","云雾森林瀑布穹顶","雲霧森林瀑布穹頂","Cúpula del bosque nuboso","Dôme de la forêt des nuages","Nebelwald-Wasserfallkuppel","Mái vòm thác Rừng mây"], bund: ["Lagoon Promenade","ラグーン遊歩道","泻湖步道","潟湖步道","Paseo de la laguna","Promenade du lagon","Lagunenpromenade","Đường dạo đầm phá"], lawn: ["Singapore Landmarks Garden","シンガポール名所の庭園","新加坡名胜花园","新加坡名勝花園","Jardín de lugares de Singapur","Jardin des sites de Singapour","Garten der Singapur-Wahrzeichen","Vườn danh thắng Singapore"], merlion: ["Merlion Park","マーライオン公園","鱼尾狮公园","魚尾獅公園","Parque del Merlión","Parc du Merlion","Merlion-Park","Công viên Sư tử biển"], jewel: ["Indoor Waterfall Forest Dome","屋内滝の森ドーム","室内瀑布森林穹顶","室內瀑布森林穹頂","Cúpula del bosque y la cascada","Dôme forêt et cascade","Wasserfall-Waldkuppel","Mái vòm rừng và thác nước"], sentosa: ["Sentosa Cable Car Station","セントーサ・ケーブルカー乗り場","圣淘沙缆车站","聖淘沙纜車站","Estación del teleférico de Sentosa","Station du téléphérique de Sentosa","Seilbahnstation Sentosa","Ga cáp treo Sentosa"], quay: ["Clarke Quay Riverside","クラーク・キーの川辺","克拉码头河畔","克拉碼頭河畔","Ribera de Clarke Quay","Quais de Clarke Quay","Clarke-Quay-Ufer","Bờ sông Clarke Quay"], raffles: ["White Colonial Hotel","白いコロニアルホテル","白色殖民地风格酒店","白色殖民地風格酒店","Hotel colonial blanco","Hôtel colonial blanc","Weißes Kolonialhotel","Khách sạn thuộc địa trắng"], temple: ["Chinatown Buddhist Temple","チャイナタウンの仏教寺院","牛车水佛寺","牛車水佛寺","Templo budista de Chinatown","Temple bouddhiste de Chinatown","Buddhistischer Tempel in Chinatown","Chùa Phật giáo Chinatown"], mosque: ["Kampong Glam Mosque","カンポン・グラムのモスク","甘榜格南清真寺","甘榜格南清真寺","Mezquita de Kampong Glam","Mosquée de Kampong Glam","Moschee in Kampong Glam","Thánh đường Kampong Glam"], haji: ["Haji Lane Mural Alley","ハジ・レーンの壁画路地","哈芝巷壁画小巷","哈芝巷壁畫小巷","Callejón de murales Haji Lane","Ruelle des fresques Haji Lane","Haji Lane mit Wandbildern","Hẻm bích họa Haji Lane"], museum: ["Starlight Heritage Museum","星明かりの遺産博物館","星光遗产博物馆","星光遺產博物館","Museo del Patrimonio Estelar","Musée du patrimoine étoilé","Sternenlicht-Kulturerbe-Museum","Bảo tàng Di sản Ánh sao"], ship: ["Starlight Cruise · Grand Atrium","星明かりクルーズ・グランドアトリウム","星光邮轮 · 大中庭","星光郵輪 · 大中庭","Crucero Estelar · Gran atrio","Croisière étoilée · Grand atrium","Sternenlicht-Kreuzfahrt · Grand Atrium","Du thuyền Ánh sao · Sảnh lớn"], shipL: ["Starlight Cruise · Stern Lounge","星明かりクルーズ・船尾ラウンジ","星光邮轮 · 船尾酒廊","星光郵輪 · 船尾酒廊","Crucero Estelar · Salón de popa","Croisière étoilée · Salon arrière","Sternenlicht-Kreuzfahrt · Heck-Lounge","Du thuyền Ánh sao · Phòng chờ đuôi tàu"] };
  const WP_FL = (n, i) => [n + '층', n + 'F', n + '階', n + '层', n + '樓', 'P' + n, n + 'e', n + '. OG', 'Tầng ' + n][i] || n + 'F';
  const wpL = (i) => { const m = /^(\d+)층$/.exec(wherePrefix || ''); return m ? WP_FL(m[1], i) : wherePrefix; };
  const wSep = (i) => (i === 2 ? '・' : ' · ');
  const zoneL = (k, i) => (i ? (ZONE_L[k] && ZONE_L[k][i - 1]) || ZONE_KO[k] : ZONE_KO[k]);
  function whereName() { const i = langIdx(); if (MH?.inHall) { const h = MH.halls.find((q) => q.k === MH.inHall); return (i ? `${wpL(i)}${wSep(i)}Starlight Memorial Hall · ${h.en}` : `${wherePrefix} · 별빛 추모관 · ${h.ko}`); } if (roomIn) return (i ? `${wpL(i)}${wSep(i)}` : `${wherePrefix} · `) + rTx(TXT[roomIn]) + rTx(ROOM_TX.in); if (keepFl) return i ? `${wpL(i)}${wSep(i)}${kL(KEEP_FLOOR_NAMES[keepFl])}` : `${wherePrefix} · ${kL(KEEP_FLOOR_NAMES[keepFl])}`; const z = zoneAt(player.x, player.z); return i ? `${wpL(i)}${wSep(i)}${zoneL(z, i)}` : `${wherePrefix} · ${ZONE_KO[z]}`; }
  // ---------- 누르기 ----------
  let selected = null;
  function markSeat(n) { MH?.mark(null); if (!selMarker || !n) return; glowSel = n; glassPaint(performance.now() / 1000); selMarker.position.set(n.lx + n.fx * (NICHE.D + 0.02), n.y, n.lz + n.fz * (NICHE.D + 0.02)); selMarker.rotation.y = n.ry; selMarker.visible = true; }
  function pick(clientX, clientY) {
    if (disposed || !active || !camera || !mapReady) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children, false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    if (roomIn) { const h = raycaster.intersectObjects(roomHits.filter((m) => ROOMS[roomIn].G === m.parent), false)[0]; if (!h || h.distance > 25) return false; const a = h.object.userData.action; if (a === 'exit') exitRoom(); else { ROOMS[roomIn].staff?.nod?.(); onFacility(a); } return true; }
    const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh), true);
    { // 별빛 추모관: 칸 → 등록 · 결제, 제단 → 촛불, 바깥 금빛 대문 → 들어가기
      const fh = keepFl ? null : MH?.pick(raycaster);
      if (fh && (MH.inHall || !hits.length || fh.d < hits[0].distance)) {
        if (fh.portal) { hallJump(MH.enter(fh.portal)); return true; }
        if (fh.altar) return true;
        if (selMarker) selMarker.visible = false; MH.mark(fh.seat);
        if (onSeat(fh.seat.id)) return true;
        notify(MSG.niche[langIdx()]({ id: fh.seat.id, label: MH.label(fh.seat.id), labelEn: MH.label(fh.seat.id, 1) })); return true;
      }
    }
    if (!keepFl) for (const h of hits) { if (h.distance > 30) break; let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent; if (p?.onPick && p.onPick(h)) return true; } // 체험(소원 구슬 · 난초 · 등 회랑) 먼저(추모관 문 다음): 슈퍼트리 숲 안내 상자(안 보임)가 회랑 길에 걸쳐 있어도 등이 눌리게
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      if ((p.fl || 0) !== keepFl || p.onPick) continue;
      if (p.kind === 'gal') { if (h.distance > 16) return false; keepZoom(p.item); return true; }
      if (p.kind === 'kstair') { if (h.distance > 18 || p.from !== keepFl) return false; keepGo(p.dir); return true; }
      if (p.kind === 'niche') {
        if (h.distance > 18) return false;
        const n = NICHES.find((v) => v.inst === h.instanceId); if (!n) return false;
        selected = n; markSeat(n);
        // 칸을 누르면 바로 자리 등록 · 결제 패널 (안내데스크와 같은 결제 길)
        if (onSeat(n.id)) return true;
        notify(MSG.niche[langIdx()](n)); return true;
      }
      if (p.kind === 'desk' || p.kind === 'shop') { if (h.distance > 22) return false; enterRoom(p.kind); return true; }
      if (p.kind === 'burner') { if (h.distance < 30) { notify(MSG.burner[langIdx()]); return true; } return false; }
      if (p.kind === 'deer') { if (h.distance < 30) { notify(MSG.deer[langIdx()] || MSG.deer[0]); return true; } return false; }
      if (p.kind === 'star') { if (h.distance < 20) { notify(MSG.star[langIdx()]); return true; } return false; }
      if (p.kind === 'incense') { if (h.distance > 14) return false; p.ref.req = true; notify(MSG.incense[langIdx()]); return true; }
      if (p.kind === 'orin') { if (h.distance > 14) return false; p.ref.req = true; playOrin(); notify(MSG.orin[langIdx()]); return true; }
      if (p.kind === 'offer') { if (h.distance > 14) return false; notify(MSG.offer[langIdx()]); return true; }
      if (p.kind === 'tsukubai') { if (h.distance > 20) return false; notify(MSG.tsukubai[langIdx()]); return true; }
      if (p.kind === 'info') { if (h.distance < 70) { const t = INFO[p.key]; if (t) notify(t[langIdx()] || t[0]); return true; } return false; }
    }
    return false;
  }

  // ---------- 켜기 · 끄기 · 준비 ----------
  function setActive(on) {
    if (disposed) return; // (2026-12-15) 해제 뒤에는 아무것도 안 함
    if (on && !built) build();
    if (on && !active) {
      saved = getLook(); camInit = false;
      if (mapReady && !terrainErr) { const sp = SINGAPORE_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); setLook(Math.atan2(-(sp.look[0] - sp.x), -(sp.look[1] - sp.z)), 0); }
      else setLook(Math.atan2(-14, 11.5), 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname); // (2026-12-15) 함수 그대로 넘김: 언어를 바꾸면 이름표도 다시 그림
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (roomIn) exitRoom(true);
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false); glowSel = null;
      if (keepZoomEl) keepZoomEl.style.display = 'none';
      deskView(null); facBarSet('');
    }
    active = !!on;
    document.body.classList.toggle('lh-theme7-on', active);
  }
  function drive(f, s, speed, yaw, pitch) { input.f = f; input.s = s; input.speed = speed; input.yaw = yaw; input.pitch = pitch; }
  function loadProgress() {
    const iDone = Math.min(lmDone, lmPend);
    const f = Math.min(1, 0.08 + (mapReady ? 0.55 : 0) + 0.37 * (lmPend ? iDone / lmPend : 0));
    return { f, ready: built && mapReady && iDone >= lmPend, items: [iDone, lmPend], models: [mapReady ? 1 : 0, 1] };
  }
  async function whenReady(onProgress = () => {}, maxMs = 45000) {
    if (disposed) return;
    if (!built) build();
    const t0 = performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    holdRender = true;
    try {
      let stable = 0;
      for (;;) {
        const p = loadProgress(); onProgress(Math.min(0.9, p.f), p);
        if (p.ready) { if (++stable >= 2) break; } else stable = 0;
        if (performance.now() - t0 > maxMs) { console.warn('[theme7] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme7] compile', e); }
      renderer.shadowMap.needsUpdate = true;
      holdRender = false;
      for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      onProgress(1, { stage: 'done' });
    } finally { holdRender = false; }
  }

  // ---------- 추억 공방 진열장: 로그인한 사람의 장난감 (/api/shop/mine) ----------
  let showRoot = null, showKey = null, showBusy = false, showLast = 0, showNear = false, showHinted = false;
  function showClear() { if (showRoot) { showRoot.parent?.remove(showRoot); showRoot = null; } }
  function placeShowToy(model, s) {
    model.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(model), size = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
    const big = Math.max(size.x, size.y, size.z); if (!(big > 0) || !Number.isFinite(big)) return null;
    model.position.sub(new T.Vector3(c.x, b.min.y, c.z));
    const inner = new T.Group(); inner.add(model); inner.scale.setScalar(s.max / big);
    const g = new T.Group(); g.add(inner); g.position.set(s.x, s.y + 0.002, s.z); g.rotation.y = s.ry;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    return g;
  }
  async function refreshShowcase(force) {
    if (disposed || showBusy || !showSlots.length) return null;
    const now = performance.now(); if (!force && now - showLast < 15000) return null;
    showLast = now; showBusy = true;
    try {
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme7] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key; showClear(); const root = showRoot = new T.Group(); root.name = 't5-showcase-toys'; (roomRoot || scene).add(root);
      const api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme7] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme7] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  const onAcctReady = () => { showKey = null; showLast = 0; }, onAcctClear = () => { showKey = null; showClear(); }; // (2026-12-15) dispose() 에서 해제하려고 이름 붙임
  window.addEventListener('petstarway-account-ready', onAcctReady);
  window.addEventListener('petstarway-account-clear', onAcctClear);
  function showTick() {
    if (roomIn === 'shop' && !ovRoom) {
      if (!showNear) { showNear = true; refreshShowcase(true).then((n) => { if (n === 0 && !showHinted) { showHinted = true; notify(MSG.showHint[langIdx()] || MSG.showHint[0]); } }); }
      else refreshShowcase(false);
    } else showNear = false;
  }

  // 안내데스크 · 추억 공방 앞 위쪽 가운데 버튼
  let facBar = null, facKey = '';
  function facBarSet(id) {
    const k = id ? id + langIdx() : '';
    if (k === facKey) return;
    facKey = k;
    if (!facBar && id) {
      const st = document.createElement('style');
      st.textContent = '#t6FacBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:flex;gap:8px}#t6FacBar[hidden]{display:none}#t6FacBar button{padding:9px 16px;border-radius:999px;border:1px solid #9fe0c8;background:#9fe0c8;color:#0f3a30;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}';
      document.head.append(st); DOM_ADDED.push(st);
      facBar = document.createElement('div'); facBar.id = 't6FacBar'; facBar.hidden = true; facBar.innerHTML = '<button type="button"></button>';
      facBar.addEventListener('click', (e) => { e.stopPropagation(); const f = facBar.dataset.id; if (f === 'wheel') wheelRide(); else if (f === 'wheelOff') wheelOff(); else if (f === 'deskIn' || f === 'shopIn') enterRoom(f.slice(0, 4)); else if (f) onFacility(f); });
      document.body.append(facBar);
    }
    if (!facBar) return;
    facBar.hidden = !id; facBar.dataset.id = id || '';
    if (id) facBar.firstChild.textContent = FAC_BTN[id][langIdx()] || FAC_BTN[id][0];
  }
  // 관람차 타기 · 내리기 (2026-12-14 태현님 요청: 테마2처럼 가까이 가서 타기)
  function wheelRide() {
    const w = SGT.wheel; if (!w || SGT.ride) return;
    let k = 0, best = 9; for (let i = 0; i < w.NP; i++) { const a = (((SGT.podAng[i] + SGT.wAng + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), d = Math.min(a, Math.PI * 2 - a); if (d < best) { best = d; k = i; } }
    SGT.ride = { k, yaw0: input.yaw, pitch0: input.pitch, base: Math.atan2(w.CX, w.CZ), back: { x: player.x, y: player.y, z: player.z } };
    if (playerTag) playerTag.visible = false;
    notify(MSG.wheelOn[langIdx()] || MSG.wheelOn[0]);
  }
  function wheelOff(quiet) {
    const r = SGT.ride; if (!r) return; SGT.ride = null;
    if (SGT.wheel?.cabin) SGT.wheel.cabin.visible = false;
    if (visitor) visitor.g.visible = true;
    player.x = r.back.x; player.z = r.back.z; player.y = surfaceAt(r.back.x, r.back.z); camInit = false;
    if (!quiet) notify(MSG.wheelOff[langIdx()] || MSG.wheelOff[0]);
  }
  const wTmp = new T.Vector3();
  const facNear = () => {
    if (SGT.ride) return 'wheelOff';
    if (roomIn) return '';
    if (ov || document.querySelector('dialog[open], .psw-desk.on')) return '';
    { const w = SGT.wheel; if (w && player.x > w.CX - 14 && player.x < w.CX + 10.5 && Math.abs(player.z - w.CZ) < 6.5) return 'wheel'; }
    if (!inPlaza(player.x, player.z, 0)) return '';
    for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (!p) continue; const [lx, lz] = p.toLocal(player.x, player.z); if (Math.abs(lx) < 4.9 && lz > -6.6 && lz < 1.2) return k + 'In'; }
    return '';
  };


  // ================= 안내데스크 · 추억 공방 실내 (2026-12-13 태현님 요청) =================
  // 테마3와 같은 방식: 섬 아래 y = ROOM_Y 에 방을 두고, 파빌리온에 들어가면 그 방으로 순간이동. 실내에 있는 동안 바깥 물체 · 조명은 숨겨 가볍게 그림.
  // 안내데스크 = 콜로니얼 호텔 로비 (흑백 대리석 · 흰 기둥 · 천장 팬 · 샹들리에 · 마호가니 리셉션), 추억 공방 = 페라나칸 샵하우스 아틀리에
  const ROOM_Y = -80;
  const ROOMS = {
    desk: { cx: -30, cz: 80, W: 14, D: 10.5, H: 5.2, rects: [] },
    shop: { cx: 30, cz: 80, W: 15, D: 11, H: 4.8, rects: [] },
  };
  const ROOM_TX = {
    exit: ['🚪 밖으로 나가기', '🚪 Go Outside', '🚪 外に出る', '🚪 出去', '🚪 出去', '🚪 Salir', '🚪 Sortir', '🚪 Hinausgehen', '🚪 Ra ngoài'],
    in: [' (실내)', ' (inside)', '(室内)', '（室内）', '（室內）', ' (interior)', ' (intérieur)', ' (innen)', ' (trong nhà)'],
    deskHi: ['🏨 안내데스크 로비에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.', '🏨 You entered the Info Desk lobby. Tap the staff or the counter for help.', '🏨 案内デスクのロビーに入りました。スタッフかカウンターを押すと案内を受けられます。', '🏨 进入了服务台大厅。点击工作人员或柜台即可咨询。', '🏨 進入了服務台大廳。點擊工作人員或櫃台即可諮詢。', '🏨 Entraste al vestíbulo de información. Toca al personal o el mostrador para recibir ayuda.', '🏨 Vous êtes dans le hall d’accueil. Touchez l’employé ou le comptoir pour être guidé.', '🏨 Du bist in der Lobby des Infoschalters. Tippe auf das Personal oder den Tresen für Hilfe.', '🏨 Bạn đã vào sảnh quầy thông tin. Chạm vào nhân viên hoặc quầy để được hướng dẫn.'],
    shopHi: ['🧸 추억 공방에 들어왔어요. 직원이나 작업대를 누르면 장난감을 만들 수 있어요.', '🧸 You entered the Memory Workshop. Tap the staff or the workbench to make a toy.', '🧸 思い出工房に入りました。スタッフか作業台を押すとおもちゃを作れます。', '🧸 进入了回忆工坊。点击工作人员或工作台即可制作玩具。', '🧸 進入了回憶工坊。點擊工作人員或工作台即可製作玩具。', '🧸 Entraste al taller de recuerdos. Toca al personal o la mesa de trabajo para crear un juguete.', '🧸 Vous êtes dans l’atelier souvenirs. Touchez l’artisan ou l’établi pour créer un jouet.', '🧸 Du bist in der Erinnerungswerkstatt. Tippe auf das Personal oder die Werkbank, um ein Spielzeug zu bauen.', '🧸 Bạn đã vào xưởng kỷ niệm. Chạm vào nhân viên hoặc bàn làm việc để làm đồ chơi.'],
  };
  let roomIn = null, roomRoot = null, roomsBuilt = false, roomBar = null, ovRoom = false, roomFog = null;
  const roomHits = [], roomHidden = [], roomAnim = [];
  const rTx = (a) => a[langIdx()] || a[0];
  function roomBlocked(x, z, y, forCam) {
    const r = ROOMS[roomIn], lx = x - r.cx, lz = z - r.cz, rr = forCam ? 0.15 : R;
    if (forCam && (y > ROOM_Y + r.H - 0.25 || y < ROOM_Y + 0.15)) return true;
    if (Math.abs(lx) > r.W / 2 - rr || lz < -r.D / 2 + rr) return true;
    if (lz > r.D / 2 - rr && (forCam || Math.abs(lx) > 0.75)) return true; // 앞벽 (가운데 문으로만 나감)
    if (lz > r.D / 2 + 0.6) return true;
    if (!forCam) for (const q of r.rects) if (lx > q[0] - rr && lx < q[1] + rr && lz > q[2] - rr && lz < q[3] + rr) return true;
    return false;
  }
  function roomBarEl() {
    if (roomBar) return roomBar;
    const st = document.createElement('style');
    st.textContent = '#t7RoomBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:none;gap:8px}#t7RoomBar.is-on{display:flex}#t7RoomBar button{padding:9px 16px;border-radius:999px;border:1px solid #9fe0c8;background:#9fe0c8;color:#0f3a30;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35);white-space:nowrap}#t7RoomBar button[data-act=exit]{background:rgba(18,28,40,.86);color:#fff;border-color:rgba(255,255,255,.35)}@media (max-width:700px){#t7RoomBar{top:auto;bottom:205px}}';
    document.head.append(st); DOM_ADDED.push(st);
    roomBar = document.createElement('div'); roomBar.id = 't7RoomBar';
    roomBar.innerHTML = '<button type="button" data-act="main"></button><button type="button" data-act="exit"></button>';
    roomBar.addEventListener('click', (e) => { e.stopPropagation(); const a = e.target.closest('button')?.dataset.act; if (a === 'exit') exitRoom(); else if (a === 'main' && roomIn) onFacility(roomIn); });
    document.body.append(roomBar); return roomBar;
  }
  function roomBarText() { if (!roomBar || !roomIn) return; roomBar.querySelector('[data-act=main]').textContent = rTx(FAC_BTN[roomIn]); roomBar.querySelector('[data-act=exit]').textContent = rTx(ROOM_TX.exit); }
  function roomBarTick() {
    if (!roomBar) return;
    const on = !!roomIn && !ov && active && !document.querySelector('.psw-desk.on, dialog[open]');
    if (on !== roomBar.classList.contains('is-on')) { roomBar.classList.toggle('is-on', on); if (on) roomBarText(); }
  }
  LANG_REDRAW.push(() => roomBarText());

  function buildRooms() {
    roomsBuilt = true;
    roomRoot = new T.Group(); roomRoot.name = 't7-rooms'; roomRoot.visible = false; scene.add(roomRoot);
    const std = (o) => new T.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
    const mat = {
      mahog: std({ color: 0x5b2616, roughness: 0.38 }), mahogD: std({ color: 0x3a170c, roughness: 0.42 }), brass: M.gold || std({ color: 0xc9a24e, metalness: 0.85, roughness: 0.3 }),
      white: std({ color: 0xf7f3ea, roughness: 0.7 }), cream: std({ color: 0xf1e6cf, roughness: 0.88 }), teak: std({ color: 0x9a6638, roughness: 0.55 }),
      marbleTop: std({ color: 0xf2efe9, roughness: 0.15 }), green: std({ color: 0x1f4a3d, roughness: 0.75 }), cushion: std({ color: 0x2d5b4c, roughness: 0.9 }),
      leaf: std({ color: 0x3f7a3a, roughness: 0.8, side: T.DoubleSide, emissive: 0x0c1a0b, emissiveIntensity: 0.5 }), trunk: std({ color: 0x6b5236, roughness: 0.95 }),
      pot: std({ color: 0x2f62b0, roughness: 0.2, metalness: 0.1 }), lamp: new T.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd9a0, emissiveIntensity: 1.6, roughness: 0.4 }),
      crystal: new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d0, emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.2 }),
      pinkW: std({ color: 0xf4cfd6, roughness: 0.9 }), mintW: std({ color: 0xbfe3d4, roughness: 0.9 }), shutter: std({ color: 0x2f6b55, roughness: 0.6 }),
    };
    // 흑백 대리석 체크 바닥
    const checkT = canvasTex(512, 512, (g, w, h) => {
      const n = 4, s = w / n, R2 = sgRng(4242);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const dark = (i + j) % 2 === 1; g.fillStyle = dark ? '#18181b' : '#eeebe4'; g.fillRect(i * s, j * s, s, s);
        g.strokeStyle = dark ? 'rgba(200,200,210,.18)' : 'rgba(120,115,110,.22)'; g.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) { g.beginPath(); let x = i * s + R2() * s, y = j * s; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (R2() - 0.5) * s * 0.35; y += s / 6; g.lineTo(x, y); } g.stroke(); }
      }
      g.strokeStyle = 'rgba(40,40,40,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
    });
    // 밤 정원이 보이는 창 (야자 실루엣 + 등불)
    const nightT = canvasTex(256, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1630'); gr.addColorStop(0.6, '#1b2c4e'); gr.addColorStop(1, '#2c3a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const R2 = sgRng(99); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + R2() * 0.6) + ')'; g.fillRect(R2() * w, R2() * h * 0.45, 1.5, 1.5); }
      for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,200,120,' + (0.5 + R2() * 0.4) + ')'; g.beginPath(); g.arc(R2() * w, h * (0.62 + R2() * 0.25), 3 + R2() * 4, 0, 7); g.fill(); }
      g.fillStyle = '#07101c'; for (const px of [0.25, 0.75]) { g.fillRect(w * px - 4, h * 0.4, 8, h * 0.6); for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6; g.beginPath(); g.ellipse(w * px + Math.cos(a) * 34, h * 0.4 + Math.sin(a) * 14, 36, 7, a, 0, 7); g.fill(); } }
      g.strokeStyle = '#f4efe4'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); for (const y of [0.33, 0.66]) { g.moveTo(0, h * y); g.lineTo(w, h * y); } g.stroke();
    });
    const nightM = new T.MeshStandardMaterial({ map: nightT, emissiveMap: nightT, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.2 });
    // 나무 덧문 창 (밖의 따뜻한 빛이 틈으로)
    const shutT = canvasTex(256, 384, (g, w, h) => {
      g.fillStyle = '#ffe3b0'; g.fillRect(0, 0, w, h);
      for (const [x0, x1] of [[0, w * 0.47], [w * 0.53, w]]) { g.fillStyle = '#2f6b55'; g.fillRect(x0, 0, x1 - x0, h); g.fillStyle = '#245544'; for (let y = 18; y < h - 12; y += 13) g.fillRect(x0 + 10, y, x1 - x0 - 20, 6); g.strokeStyle = '#1c4335'; g.lineWidth = 8; g.strokeRect(x0 + 4, 4, x1 - x0 - 8, h - 8); }
      g.strokeStyle = '#f5efe2'; g.lineWidth = 12; g.strokeRect(0, 0, w, h);
    });
    const shutM = new T.MeshStandardMaterial({ map: shutT, emissiveMap: shutT, emissive: 0xffffff, emissiveIntensity: 0.18, roughness: 0.6 });
    // 깔개 (짙은 초록 + 금 테)
    const rugT = canvasTex(256, 1024, (g, w, h) => {
      g.fillStyle = '#163d33'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24e'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = 'rgba(201,162,78,.55)'; for (let y = 120; y < h - 100; y += 160) { g.save(); g.translate(w / 2, y); g.rotate(Math.PI / 4); g.fillRect(-22, -22, 44, 44); g.restore(); }
    });
    const rugM = std({ map: rugT, roughness: 0.95 });

    const ub = (G, w, h, d, m, x, y, z, k = 0) => {
      const g = new T.BoxGeometry(w, h, d);
      if (k) { const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] * k, uv.getY(i) * dims[f][1] * k); } }
      const me = new T.Mesh(g, m); me.position.set(x, y, z); me.receiveShadow = true; G.add(me); return me;
    };
    const cyl = (G, r0, r1, h, m, x, y, z, seg = 20) => { const me = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); me.position.set(x, y + h / 2, z); G.add(me); return me; };
    const plane = (G, w, h, m, x, y, z, ry = 0) => { const me = new T.Mesh(new T.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.rotation.y = ry; G.add(me); return me; };
    const hit = (G, key, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); m.userData.action = key; G.add(m); roomHits.push(m); };
    const light = (G, c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 2); l.position.set(x, y, z); l.castShadow = false; G.add(l); return l; };
    const staffAt = (key, color, lx, lz, lab, lift = 0) => {
      const r = ROOMS[key];
      try { const st = measuredCharacter(1.65 * 0.9, color); roomRoot.add(st.g); st.place(r.cx + lx, ROOM_Y + lift, r.cz + lz); st.update?.(0, 0, 0, 0); roomRoot.updateMatrixWorld(true); st.anchorFeet?.(ROOM_Y + lift); st.g.rotation.y = 0; const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); r.staff = st; } catch (e) { console.warn('[theme7] room staff', e); }
    };
    const palm = (G, x, z, s = 1, R2 = sgRng(7)) => {
      const pg = new T.Group(); pg.position.set(x, 0, z); pg.scale.setScalar(s); G.add(pg);
      const pot = new T.LatheGeometry([[0, 0], [0.3, 0], [0.38, 0.1], [0.42, 0.5], [0.46, 0.62], [0.42, 0.66]].map(([a, b]) => new T.Vector2(a, b)), 24); pg.add(new T.Mesh(pot, mat.brass));
      cyl(pg, 0.05, 0.08, 1.5, mat.trunk, 0, 0.6, 0, 8);
      const lg = new T.PlaneGeometry(0.22, 1.15, 1, 4); lg.translate(0, 0.575, 0); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i); p.setZ(i, -0.35 * (v / 1.15) ** 2); p.setX(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, v / 1.15 + 0.05))); } lg.computeVertexNormals(); }
      for (let k = 0; k < 9; k++) { const lf = new T.Mesh(lg, mat.leaf); lf.position.y = 2.05; lf.rotation.set(-0.95 - R2() * 0.4, (k / 9) * Math.PI * 2 + R2() * 0.3, 0, 'YXZ'); pg.add(lf); }
    };
    const fan = (G, x, y, z) => {
      const f = new T.Group(); f.position.set(x, y, z); G.add(f);
      cyl(f, 0.02, 0.02, 0.6, mat.brass, 0, -0.6, 0, 8); cyl(f, 0.16, 0.12, 0.18, mat.brass, 0, -0.75, 0, 16);
      const bl = new T.Group(); bl.position.y = -0.68; f.add(bl);
      for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.BoxGeometry(0.95, 0.015, 0.16), mat.mahog); b.position.x = 0.58; const a = new T.Group(); a.rotation.y = (k / 5) * Math.PI * 2; a.add(b); b.rotation.x = 0.12; bl.add(a); }
      const glb = new T.Mesh(new T.SphereGeometry(0.11, 16, 10), mat.lamp); glb.position.y = -0.88; f.add(glb);
      roomAnim.push((t) => { bl.rotation.y = t * 2.4; });
    };
    const R2 = sgRng(2026);

    // ========== 안내데스크 로비 ==========
    { const r = ROOMS.desk, G = new T.Group(); G.position.set(r.cx, ROOM_Y, r.cz); roomRoot.add(G); r.G = G; const { W, D, H } = r;
      checkT.repeat.set(W / 2.4, D / 2.4);
      const fl = new T.Mesh(new T.PlaneGeometry(W, D), std({ map: checkT, roughness: 0.18 })); fl.rotation.x = -Math.PI / 2; G.add(fl);
      // 벽 (크림 회벽) · 마호가니 징두리 판 · 황동 띠 · 페라나칸 타일 띠 · 흰 코니스
      for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]]) {
        plane(G, w, H, mat.cream, x, H / 2, z, ry);
        const nx = Math.round(Math.sin(ry)), nz = Math.round(Math.cos(ry)), wx = Math.abs(nz) ? w : 0.06, wz = Math.abs(nx) ? w : 0.06;
        ub(G, wx || 0.06, 1.05, wz || 0.06, mat.mahog, x + nx * 0.03, 0.525, z + nz * 0.03);
        ub(G, Math.abs(nz) ? w : 0.09, 0.05, Math.abs(nx) ? w : 0.09, mat.brass, x + nx * 0.045, 1.07, z + nz * 0.045);
        ub(G, Math.abs(nz) ? w : 0.085, 0.12, Math.abs(nx) ? w : 0.085, mat.mahogD, x + nx * 0.0425, 0.06, z + nz * 0.0425); // (2026-12-17 마감) 걸레받이
        const tb = ub(G, Math.abs(nz) ? w : 0.03, 0.32, Math.abs(nx) ? w : 0.03, M.tileSG, x + nx * 0.02, 1.27, z + nz * 0.02, 1 / 0.32);
        void tb;
        ub(G, Math.abs(nz) ? w : 0.05, 0.3, Math.abs(nx) ? w : 0.05, M.tileSG, x + nx * 0.03, H - 0.62, z + nz * 0.03, 1 / 0.3);
        ub(G, Math.abs(nz) ? w : 0.22, 0.14, Math.abs(nx) ? w : 0.22, mat.white, x + nx * 0.11, H - 0.4, z + nz * 0.11);
        ub(G, Math.abs(nz) ? w : 0.34, 0.12, Math.abs(nx) ? w : 0.34, mat.white, x + nx * 0.17, H - 0.27, z + nz * 0.17);
      }
      // 천장: 흰 판 + 격자 보 (우물천장)
      { const c = plane(G, W, D, mat.white, 0, H, 0); c.rotation.x = Math.PI / 2;
        for (const x of [-W / 6, W / 6]) ub(G, 0.24, 0.22, D, mat.white, x, H - 0.11, 0); for (const z of [-D / 6, D / 6]) ub(G, W, 0.22, 0.24, mat.white, 0, H - 0.11, z);
        for (const x of [-W / 6, W / 6]) ub(G, 0.05, 0.03, D, mat.brass, x, H - 0.225, 0); }
      // 흰 기둥 4개 (받침 · 몸 · 금 주두)
      for (const [x, z] of [[-4.4, -1.6], [4.4, -1.6], [-4.4, 2.4], [4.4, 2.4]]) {
        ub(G, 0.72, 0.3, 0.72, mat.white, x, 0.15, z); ub(G, 0.6, 0.06, 0.6, mat.brass, x, 0.33, z);
        const c = cyl(G, 0.24, 0.27, H - 0.95, mat.white, x, 0.36, z, 24); c.castShadow = false;
        cyl(G, 0.27, 0.36, 0.22, mat.brass, x, H - 0.81, z, 24); ub(G, 0.78, 0.16, 0.78, mat.white, x, H - 0.53, z);
        r.rects.push([x - 0.42, x + 0.42, z - 0.42, z + 0.42]);
      }
      // 옆벽 아치 창 2개씩 (밤 정원 풍경) + 흰 아치 테
      for (const s of [-1, 1]) for (const z of [-0.4, 3.4]) {
        const x = s * (W / 2 - 0.02), ry = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        plane(G, 1.5, 2.3, nightM, x - s * 0.01, 2.65, z, ry);
        const arc = new T.Mesh(new T.TorusGeometry(0.75, 0.07, 8, 24, Math.PI), mat.white); arc.position.set(x - s * 0.03, 3.8, z); arc.rotation.y = ry; G.add(arc);
        const sem = new T.Mesh(new T.CircleGeometry(0.72, 24, 0, Math.PI), nightM); sem.position.set(x - s * 0.012, 3.8, z); sem.rotation.y = ry; G.add(sem);
        for (const dz of [-0.8, 0.8]) ub(G, 0.1, 2.35, 0.1, mat.white, x - s * 0.05, 2.65, z + dz);
        ub(G, 0.18, 0.08, 1.8, mat.white, x - s * 0.08, 1.47, z);
      }
      // 앞벽 안쪽 문 (마호가니 두 짝 + 유리 + 부채꼴 채광창)
      { const z = D / 2 - 0.04;
        for (const s of [-1, 1]) { ub(G, 0.74, 2.75, 0.08, mat.mahog, s * 0.38, 1.375, z - 0.025); plane(G, 0.5, 1.45, nightM, s * 0.38, 1.95, z - 0.078, Math.PI); ub(G, 0.04, 0.3, 0.06, mat.brass, s * 0.08, 1.25, z - 0.1); /* 문짝을 황동 띠 앞으로 (2026-12-16) */ }
        const fanw = new T.Mesh(new T.CircleGeometry(0.78, 24, 0, Math.PI), nightM); fanw.position.set(0, 2.8, z - 0.03); fanw.rotation.y = Math.PI; G.add(fanw);
        const fr = new T.Mesh(new T.TorusGeometry(0.8, 0.07, 8, 24, Math.PI), mat.white); fr.position.set(0, 2.8, z - 0.05); G.add(fr);
        for (const s of [-1, 1]) ub(G, 0.16, 2.9, 0.16, mat.white, s * 0.86, 1.45, z - 0.06);
        hit(G, 'exit', 1.6, 2.8, 0.5, 0, 1.4, D / 2 - 0.3); }
      // 깔개 (문 → 카운터)
      { const rg = new T.Mesh(new T.PlaneGeometry(2.4, D - 3.2), rugM); rg.rotation.x = -Math.PI / 2; rg.position.set(0, 0.012, 1.2); G.add(rg); }
      // 리셉션 카운터 (마호가니 + 황동 띠 + 대리석 윗판, 가운데 + 비스듬한 양 날개)
      { const cz = -D / 2 + 2.3;
        const seg = (x, z, ry, w) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
          ub(g, w, 1.0, 0.7, mat.mahog, 0, 0.5, 0); ub(g, w + 0.06, 0.05, 0.76, mat.brass, 0, 1.02, 0); ub(g, w + 0.14, 0.06, 0.86, mat.marbleTop, 0, 1.075, 0.02);
          for (let k = -1; k <= 1; k++) { ub(g, w / 3 - 0.18, 0.62, 0.02, mat.mahogD, k * w / 3, 0.5, -0.36); ub(g, w / 3 - 0.26, 0.03, 0.03, mat.brass, k * w / 3, 0.5, -0.375); }
          ub(g, w + 0.04, 0.08, 0.74, mat.brass, 0, 0.04, 0); };
        seg(0, cz, 0, 3.2); seg(-2.35, cz + 0.45, 0.5, 1.7); seg(2.35, cz + 0.45, -0.5, 1.7);
        r.rects.push([-3.3, 3.3, cz - 0.6, cz + 1.0]);
        // 카운터 위 놋쇠 램프 2개 + 꽃 (난초)
        for (const s of [-1, 1]) { cyl(G, 0.08, 0.1, 0.05, mat.brass, s * 1.2, 1.1, cz, 12); cyl(G, 0.015, 0.015, 0.4, mat.brass, s * 1.2, 1.15, cz, 6); const sh = new T.Mesh(new T.CylinderGeometry(0.1, 0.18, 0.2, 16, 1, true), mat.lamp); sh.position.set(s * 1.2, 1.62, cz); G.add(sh); }
        { const vz = cz + 0.05; cyl(G, 0.09, 0.07, 0.24, mat.pot, 0.4, 1.1, vz, 16); for (let k = 0; k < 9; k++) { const f = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), new T.MeshStandardMaterial({ color: k % 2 ? 0xf3c0dd : 0xffffff, roughness: 0.6 })); f.position.set(0.4 + (R2() - 0.5) * 0.25, 1.45 + R2() * 0.3, vz + (R2() - 0.5) * 0.2); G.add(f); } }
        hit(G, 'desk', 6.6, 2.4, 2.8, 0, 1.2, cz - 0.3);
        ub(G, 6.4, 0.3, 1.5, mat.mahogD, 0, 0.15, -D / 2 + 1.1); staffAt('desk', 0x3a6fb0, 0, -D / 2 + 1.35, TXT.deskStaff, 0.3);
        // 뒤벽: 금 테 안내 화면 + 이름판 + 양옆 벽등
        const muralT = canvasTex(1280, 512, (g, w, h) => {
          const R3 = sgRng(5151), hz = h * 0.56;
          const sk = g.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#0a1634'); sk.addColorStop(0.7, '#1b3a63'); sk.addColorStop(1, '#3b5a7a'); g.fillStyle = sk; g.fillRect(0, 0, w, hz);
          for (let i = 0; i < 140; i++) { g.fillStyle = 'rgba(255,248,230,' + (0.25 + R3() * 0.6) + ')'; g.fillRect(R3() * w, R3() * hz * 0.8, 1.6, 1.6); }
          const mg = g.createRadialGradient(w * 0.8, h * 0.16, 4, w * 0.8, h * 0.16, 90); mg.addColorStop(0, 'rgba(255,236,190,1)'); mg.addColorStop(0.25, 'rgba(255,228,170,.55)'); mg.addColorStop(1, 'rgba(255,228,170,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, hz); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * 0.8, h * 0.16, 20, 0, 7); g.fill();
          // 먼 도시 실루엣 (일반 건물 · 글자 없음) + 따뜻한 창불
          for (let x = 0; x < w;) { const bw = 26 + R3() * 50, bh = 30 + R3() * 120, y0 = hz - bh; g.fillStyle = '#0f1d33'; g.fillRect(x, y0, bw, bh); g.fillStyle = 'rgba(255,205,130,.7)'; for (let yy = y0 + 6; yy < hz - 6; yy += 9) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (R3() < 0.35) g.fillRect(xx, yy, 3, 4); x += bw + 2 + R3() * 10; }
          // 정원의 빛나는 나무 (추상 우산 나무)
          for (const [cx, s] of [[w * 0.12, 1], [w * 0.2, 0.75], [w * 0.62, 0.9], [w * 0.7, 0.7]]) { g.strokeStyle = '#3a2a4a'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(cx, hz); g.lineTo(cx, hz - 120 * s); g.stroke(); for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI; g.strokeStyle = 'rgba(240,120,200,.85)'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(cx, hz - 120 * s); g.quadraticCurveTo(cx + Math.cos(a) * 40 * s, hz - 150 * s, cx + Math.cos(a) * 62 * s, hz - 128 * s + Math.sin(a) * 8); g.stroke(); } g.fillStyle = 'rgba(255,170,230,.35)'; g.beginPath(); g.ellipse(cx, hz - 135 * s, 70 * s, 22 * s, 0, 0, 7); g.fill(); }
          // 수면 + 금빛 반사
          const wa = g.createLinearGradient(0, hz, 0, h); wa.addColorStop(0, '#16304f'); wa.addColorStop(1, '#0a1628'); g.fillStyle = wa; g.fillRect(0, hz, w, h - hz);
          for (let i = 0; i < 260; i++) { const x = R3() * w, y = hz + 4 + R3() * (h - hz - 10), l = 8 + R3() * 34; g.strokeStyle = R3() < 0.6 ? 'rgba(255,206,130,' + (0.25 + R3() * 0.5) + ')' : 'rgba(200,220,255,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); }
          { const mr = g.createLinearGradient(0, hz, 0, h); mr.addColorStop(0, 'rgba(255,232,180,.6)'); mr.addColorStop(1, 'rgba(255,232,180,0)'); g.fillStyle = mr; g.fillRect(w * 0.79, hz, 22, h - hz); }
          // 앞 연꽃 · 연잎
          for (let i = 0; i < 14; i++) { const x = R3() * w, y = h * 0.82 + R3() * h * 0.14, s = 0.6 + R3() * 0.7; g.fillStyle = '#2f6a4a'; g.beginPath(); g.ellipse(x, y, 34 * s, 9 * s, 0, 0, 7); g.fill(); if (R3() < 0.55) { for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.32; g.fillStyle = k % 2 ? '#f7b8cf' : '#fbd6e3'; g.beginPath(); g.ellipse(x + Math.cos(a) * 9 * s, y - 12 * s + Math.sin(a) * 6 * s, 5 * s, 13 * s, a + Math.PI / 2, 0, 7); g.fill(); } } }
          // 페라나칸 식물 문양 테두리 (금)
          g.strokeStyle = '#d6b25a'; g.lineWidth = 3; g.strokeRect(14, 14, w - 28, h - 28);
          for (const [x0, y0, sx, sy] of [[14, 14, 1, 1], [w - 14, 14, -1, 1], [14, h - 14, 1, -1], [w - 14, h - 14, -1, -1]]) { g.save(); g.translate(x0, y0); g.scale(sx, sy); g.strokeStyle = 'rgba(232,196,110,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(60, 10, 90, 50, 120, 20); g.moveTo(0, 0); g.bezierCurveTo(10, 60, 50, 90, 20, 120); g.stroke(); g.fillStyle = 'rgba(240,150,180,.85)'; for (const [px, py] of [[70, 30], [30, 70], [110, 22]]) { for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.ellipse(px + Math.cos(a) * 6, py + Math.sin(a) * 6, 4, 7, a, 0, 7); g.fill(); } } g.restore(); }
        });
        const scr = plane(G, 5.0, 2.0, new T.MeshStandardMaterial({ map: muralT, emissiveMap: muralT, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.55 }), 0, 2.75, -D / 2 + 0.06);
        for (const [w, h, x, y] of [[5.2, 0.08, 0, 3.79], [5.2, 0.08, 0, 1.71], [0.08, 2.16, -2.56, 2.75], [0.08, 2.16, 2.56, 2.75]]) ub(G, w, h, 0.06, mat.brass, x, y, -D / 2 + 0.06);
        plaque(G, TXT.desk, 0, 4.32, -D / 2 + 0.08, 0, 2.6, { w: 1024, h: 260, bg: '#1f5a52' });
        for (const s of [-1, 1]) { ub(G, 0.12, 0.3, 0.1, mat.brass, s * 3.4, 2.9, -D / 2 + 0.06); const gl = new T.Mesh(new T.SphereGeometry(0.11, 12, 8), mat.lamp); gl.position.set(s * 3.4, 3.12, -D / 2 + 0.18); G.add(gl); }
      }
      // 샹들리에 (황동 고리 3단 + 크리스털 방울 + 가운데 불빛)
      { const ch = new T.Group(); ch.position.set(0, H - 0.25, 0.6); G.add(ch);
        cyl(ch, 0.02, 0.02, 0.7, mat.brass, 0, -0.7, 0, 6);
        const drops = []; for (const [rr, y, n] of [[0.95, -1.05, 16], [0.68, -1.3, 12], [0.4, -1.52, 8]]) { const ring = new T.Mesh(new T.TorusGeometry(rr, 0.025, 8, 40), mat.brass); ring.rotation.x = Math.PI / 2; ring.position.y = y; ch.add(ring); for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; drops.push([Math.cos(a) * rr, y - 0.12, Math.sin(a) * rr]); const c = new T.Mesh(new T.CylinderGeometry(0.035, 0.03, 0.1, 8), mat.lamp); c.position.set(Math.cos(a) * rr, y + 0.05, Math.sin(a) * rr); ch.add(c); } }
        const im = new T.InstancedMesh(new T.OctahedronGeometry(0.045, 0), mat.crystal, drops.length); const mm = new T.Matrix4(); drops.forEach((p, i) => { mm.makeScale(1, 1.8, 1); mm.setPosition(p[0], p[1], p[2]); im.setMatrixAt(i, mm); }); ch.add(im);
        const core = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), mat.lamp); core.position.y = -1.6; ch.add(core);
        light(G, 0xffe0b0, 70, 16, 0, H - 1.6, 0.6);
      }
      fan(G, -3.2, H, -1.2); fan(G, 3.2, H, -1.2); fan(G, -3.2, H, 3.0); fan(G, 3.2, H, 3.0);
      // 야자 화분 · 소파 · 협탁 · 테이블 등
      for (const [x, z] of [[-W / 2 + 0.8, -D / 2 + 0.9], [W / 2 - 0.8, -D / 2 + 0.9], [-5.6, 4.4], [5.6, 4.4], [-3.4, -D / 2 + 0.8], [3.4, -D / 2 + 0.8]]) { palm(G, x, z, 1, R2); r.rects.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5]); }
      for (const s of [-1, 1]) {
        const x = s * (W / 2 - 1.0), z = 1.4;
        const sf = new T.Group(); sf.position.set(x, 0, z); sf.rotation.y = -s * Math.PI / 2; G.add(sf);
        ub(sf, 2.2, 0.42, 0.85, mat.mahog, 0, 0.21, 0); ub(sf, 2.0, 0.16, 0.75, mat.cushion, 0, 0.5, 0.03); ub(sf, 2.2, 0.6, 0.14, mat.mahog, 0, 0.72, 0.38); ub(sf, 2.0, 0.42, 0.12, mat.cushion, 0, 0.75, 0.3);
        for (const e of [-1, 1]) ub(sf, 0.12, 0.62, 0.85, mat.mahog, e * 1.08, 0.31, 0);
        r.rects.push([x - 0.55, x + 0.55, z - 1.15, z + 1.15]);
        const tz = z + 1.6; cyl(G, 0.32, 0.32, 0.04, mat.marbleTop, x, 0.56, tz, 20); cyl(G, 0.04, 0.06, 0.56, mat.brass, x, 0, tz, 10);
        cyl(G, 0.05, 0.07, 0.28, mat.brass, x, 0.6, tz, 10); const sh = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 0.22, 16, 1, true), mat.lamp); sh.position.set(x, 0.98, tz); G.add(sh);
        r.rects.push([x - 0.35, x + 0.35, tz - 0.35, tz + 0.35]);
      }
      light(G, 0xffd6a0, 26, 9, 0, 2.6, -D / 2 + 1.2);
      light(G, 0xffd6a0, 18, 9, 0, 2.4, D / 2 - 1.6);
      G.add(new T.HemisphereLight(0xfff2de, 0x4a3a2c, 1.25));
    }

    // ========== 추억 공방 (페라나칸 아틀리에) ==========
    { const r = ROOMS.shop, G = new T.Group(); G.position.set(r.cx, ROOM_Y, r.cz); roomRoot.add(G); r.G = G; const { W, D, H } = r;
      { const g = new T.BoxGeometry(W, 0.04, D), uv = g.attributes.uv, k = 1 / 0.6; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W * k, uv.getY(i) * D * k); const fl = new T.Mesh(g, M.tileSG); fl.position.y = -0.02; fl.receiveShadow = true; G.add(fl); }
      for (const [w, x, z, ry, wm] of [[W, 0, -D / 2, 0, mat.pinkW], [W, 0, D / 2, Math.PI, mat.pinkW], [D, -W / 2, 0, Math.PI / 2, mat.mintW], [D, W / 2, 0, -Math.PI / 2, mat.mintW]]) {
        plane(G, w, H, wm, x, H / 2, z, ry);
        const nx = Math.round(Math.sin(ry)), nz = Math.round(Math.cos(ry)), A = (a) => (Math.abs(nz) ? w : a), B = (a) => (Math.abs(nx) ? w : a);
        ub(G, A(0.04), 0.95, B(0.04), M.tileSG, x + nx * 0.02, 0.475, z + nz * 0.02, 1 / 0.32);
        ub(G, A(0.08), 0.07, B(0.08), mat.white, x + nx * 0.04, 0.98, z + nz * 0.04);
        ub(G, A(0.07), 0.12, B(0.07), mat.mahogD, x + nx * 0.035, 0.06, z + nz * 0.035); // (2026-12-17 마감) 걸레받이
        ub(G, A(0.18), 0.16, B(0.18), mat.white, x + nx * 0.09, H - 0.08, z + nz * 0.09);
      }
      { const c = plane(G, W, D, mat.white, 0, H, 0); c.rotation.x = Math.PI / 2; for (let k = -3; k <= 3; k++) ub(G, 0.2, 0.24, D, mat.mahogD, k * (W / 7), H - 0.12, 0); }
      // 옆벽 나무 덧문 창
      for (const s of [-1, 1]) for (const z of [-1.2, 2.6]) {
        const x = s * (W / 2 - 0.02), ry = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        plane(G, 1.4, 2.1, shutM, x - s * 0.01, 2.25, z, ry);
        const sd = z < 0 ? 0.1 : 0.16; ub(G, sd, 0.08, 1.7, mat.white, x - s * sd / 2, 1.16, z); ub(G, 0.12, 0.12, 1.7, mat.white, x - s * 0.06, 3.36, z); // 진열장 뒤 창턱은 얕게 (비단 뒤판과 같은 면 겹침 방지)
      }
      // 앞벽 문
      { const z = D / 2 - 0.04;
        // (2026-12-16 깜빡임) 문짝 앞면이 흰 징두리 띠 앞면과 같은 깊이(D/2-0.08)라 줄무늬로 깜빡임 → 문짝 1.5cm 앞으로, 덧문 창도 함께
        for (const s of [-1, 1]) { ub(G, 0.72, 2.6, 0.08, mat.shutter, s * 0.37, 1.3, z - 0.015); plane(G, 0.48, 1.2, shutM, s * 0.37, 1.9, z - 0.068, Math.PI); }
        for (const s of [-1, 1]) ub(G, 0.14, 2.75, 0.14, mat.white, s * 0.82, 1.375, z - 0.06); ub(G, 1.78, 0.18, 0.16, mat.white, 0, 2.75, z - 0.06);
        hit(G, 'exit', 1.6, 2.6, 0.5, 0, 1.3, D / 2 - 0.3); }
      // 유리 진열장 (뒤 1 + 옆 2) — 사람들이 만든 장난감 전시 자리 (showSlots)
      // 페라나칸 장식 재질: 붉은 비단 자수 (진열장 뒤판) · 자수 천 러너 · 캄쳉 항아리 무늬
      const silkT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6e1626'; g.fillRect(0, 0, w, h); const R4 = sgRng(31);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = (i + 0.5) * w / 4 + (j % 2) * w / 8, cy = (j + 0.5) * h / 4; g.strokeStyle = 'rgba(226,186,98,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 20, cy + 14); g.quadraticCurveTo(cx, cy - 18, cx + 20, cy + 14); g.stroke();
          for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.fillStyle = k % 2 ? 'rgba(244,170,190,.9)' : 'rgba(250,214,150,.9)'; g.beginPath(); g.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 3.5, 7, a, 0, 7); g.fill(); } g.fillStyle = 'rgba(120,180,140,.8)'; g.beginPath(); g.ellipse(cx + 12 + R4() * 4, cy + 8, 3, 7, 0.8, 0, 7); g.fill(); } });
      const silkM = new T.MeshStandardMaterial({ map: silkT, roughness: 0.55, emissive: 0x2a0508, emissiveIntensity: 0.4 });
      const embT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7a62'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
        for (let x = 20; x < w; x += 46) { for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.fillStyle = k % 2 ? '#e2678c' : '#f2a6bd'; g.beginPath(); g.ellipse(x + Math.cos(a) * 9, h / 2 + Math.sin(a) * 9, 5, 10, a, 0, 7); g.fill(); } g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x, h / 2, 4, 0, 7); g.fill(); g.fillStyle = '#3d8a5a'; g.beginPath(); g.ellipse(x + 23, h / 2 + 12, 4, 10, 1, 0, 7); g.fill(); } });
      const embM = new T.MeshStandardMaterial({ map: embT, roughness: 0.85 });
      const kamT = canvasTex(512, 256, (g, w, h) => { const base = ['#f4b6c8', '#9fd8c4', '#f6d27a'][0]; g.fillStyle = base; g.fillRect(0, 0, w, h);
        g.fillStyle = '#d4a63c'; g.fillRect(0, h * 0.12, w, 8); g.fillRect(0, h * 0.86, w, 8);
        for (let x = 32; x < w; x += 64) { g.fillStyle = '#2f7a62'; g.beginPath(); g.ellipse(x - 14, h * 0.55, 8, 20, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 14, h * 0.55, 8, 20, 0.6, 0, 7); g.fill();
          for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.fillStyle = k % 2 ? '#c2335f' : '#ef7aa0'; g.beginPath(); g.ellipse(x + Math.cos(a) * 12, h * 0.45 + Math.sin(a) * 12, 6, 13, a, 0, 7); g.fill(); } g.fillStyle = '#f6d27a'; g.beginPath(); g.arc(x, h * 0.45, 6, 0, 7); g.fill(); } });
      const kamM = new T.MeshStandardMaterial({ map: kamT, roughness: 0.25, metalness: 0.05 });
      const kamG = new T.LatheGeometry([[0, 0], [0.11, 0], [0.13, 0.03], [0.16, 0.1], [0.17, 0.16], [0.15, 0.22], [0.1, 0.25], [0.1, 0.26]].map(([a, b]) => new T.Vector2(a, b)), 28);
      const lidG = new T.LatheGeometry([[0, 0.31], [0.04, 0.3], [0.03, 0.285], [0.12, 0.27], [0.11, 0.255], [0, 0.255]].map(([a, b]) => new T.Vector2(a, b)), 24);
      const kamcheng = (P, x, y, z, s = 1) => { const k = new T.Group(); k.position.set(x, y, z); k.scale.setScalar(s); P.add(k); k.add(new T.Mesh(kamG, kamM)); k.add(new T.Mesh(lidG, mat.brass)); const kn = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), mat.brass); kn.position.y = 0.32; k.add(kn); };
      const orchid = (P, x, y, z) => { const v = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.2, 16), mat.pot); v.position.set(x, y + 0.1, z); P.add(v); for (let k = 0; k < 2; k++) { const st = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.42, 4), mat.leaf); st.position.set(x + (k - 0.5) * 0.06, y + 0.4, z); st.rotation.z = (k - 0.5) * 0.25; P.add(st); for (let q = 0; q < 4; q++) { const f = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshStandardMaterial({ color: q % 2 ? 0xf6d4ea : 0xffffff, roughness: 0.6 })); f.scale.set(1.3, 0.6, 1); f.position.set(x + (k - 0.5) * 0.12 + q * 0.025 * (k ? 1 : -1), y + 0.5 + q * 0.06, z + 0.02); P.add(f); } } };
      // (2026-12-13 태현님 요청) 콜로니얼 · 페라나칸풍 유리관: 페라나칸 타일 받침 + 마호가니 틀 + 황동 모서리 · 손잡이 + 코니스/아치 상단
      // 유리는 가벼운 투명 재질(transparent + depthWrite false) + 가장자리 빛 · 비스듬한 반사 띠로 진짜 유리처럼. 안은 붉은 자수 비단 깔개 + 선반 아래 은은한 등
      const glassM = new T.MeshStandardMaterial({ color: 0xeaf6ff, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
      const edgeM = new T.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, depthWrite: false });
      const shineT = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (const [x, wd, a] of [[0.18, 0.1, 0.5], [0.34, 0.04, 0.35], [0.7, 0.07, 0.3]]) { const gr = g.createLinearGradient(w * x - w * wd, 0, w * x + w * wd, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.5); g.translate(-w / 2, -h / 2); g.fillStyle = gr; g.fillRect(-w, -h, w * 3, h * 3); g.restore(); } });
      shineT.wrapS = shineT.wrapT = T.ClampToEdgeWrapping;
      const shineM = new T.MeshBasicMaterial({ map: shineT, transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending });
      const innerM = new T.MeshStandardMaterial({ color: 0xffe2b8, emissive: 0xffc98a, emissiveIntensity: 1.4, roughness: 0.5 });
      const cushM = new T.MeshStandardMaterial({ map: silkT, roughness: 0.6, emissive: 0x3a0a10, emissiveIntensity: 0.45 });
      // 유리판 (w × h) + 테두리 빛 + 반사 띠
      const pane = (P, w, h, x, y, z, ry = 0) => {
        const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = ry; P.add(q);
        q.add(new T.Mesh(new T.PlaneGeometry(w, h), glassM));
        const sh = new T.Mesh(new T.PlaneGeometry(w, h), shineM); sh.position.z = 0.002; q.add(sh);
        for (const [ew, eh, ex, ey] of [[w, 0.012, 0, h / 2 - 0.006], [w, 0.012, 0, -h / 2 + 0.006], [0.012, h, -w / 2 + 0.006, 0], [0.012, h, w / 2 - 0.006, 0]]) { const e = new T.Mesh(new T.PlaneGeometry(ew, eh), edgeM); e.position.set(ex, ey, 0.003); q.add(e); }
        return q;
      };
      const tileBase = (P, w, d, h) => { ub(P, w + 0.06, 0.06, d + 0.06, mat.mahogD, 0, 0.03, 0); ub(P, w, h - 0.1, d, M.tileSG, 0, 0.06 + (h - 0.1) / 2, 0, 1 / Math.max(0.2, h - 0.1)); ub(P, w + 0.08, 0.05, d + 0.08, mat.mahog, 0, h - 0.015, 0); ub(P, w + 0.1, 0.018, d + 0.1, mat.brass, 0, h + 0.018, 0); };
      const brassCap = (P, x, y, z, s = 0.07) => ub(P, s, s, s, mat.brass, x, y, z);
      // 벽 유리관 (len × dep, 높이 2.35) — 앞 · 옆 유리, 뒤 비단, 선반마다 비단 깔개 + 아래 등, 위 코니스 (+ arch면 아치 박공)
      const cab = (lx0, lz0, len, dep, shelves, per, face, arch) => {
        const g = new T.Group(); g.position.set(lx0, 0, lz0); g.rotation.y = face; G.add(g);
        const BH = 0.42, top = BH + 1.95, iw = len - 0.16;
        tileBase(g, len, dep, BH);
        ub(g, iw, top - BH, 0.04, silkM, 0, (BH + top) / 2, -dep / 2 + 0.05, 1 / 1.1);
        for (const ex of [-1, 1]) for (const ez of [-1, 1]) { ub(g, 0.07, top - BH, 0.07, mat.mahog, ex * (len / 2 - 0.035), (BH + top) / 2, ez * (dep / 2 - 0.035)); brassCap(g, ex * (len / 2 - 0.035), BH + 0.06, ez * (dep / 2 - 0.035), 0.085); brassCap(g, ex * (len / 2 - 0.035), top - 0.05, ez * (dep / 2 - 0.035), 0.085); }
        const nd = Math.max(2, Math.round(len / 1.2));
        for (let q = 1; q < nd; q++) { const x = -len / 2 + (q * len) / nd; ub(g, 0.045, top - BH, 0.045, mat.mahog, x, (BH + top) / 2, dep / 2 - 0.025); for (const s of [-1, 1]) cyl(g, 0.012, 0.012, 0.22, mat.brass, x + s * 0.05, BH + 0.95, dep / 2 + 0.012, 8); }
        for (let q = 0; q < nd; q++) { const x0 = -len / 2 + (q * len) / nd, x1 = x0 + len / nd; pane(g, x1 - x0 - 0.06, top - BH - 0.06, (x0 + x1) / 2, (BH + top) / 2, dep / 2 - 0.02); }
        for (const ex of [-1, 1]) pane(g, dep - 0.12, top - BH - 0.06, ex * (len / 2 - 0.02), (BH + top) / 2, 0, ex * Math.PI / 2);
        for (let k = 0; k < shelves; k++) {
          const sy = BH + 0.02 + k * ((top - BH) / shelves), sh = (top - BH) / shelves;
          ub(g, iw, 0.025, dep - 0.1, mat.mahogD, 0, sy, 0); ub(g, iw - 0.02, 0.012, dep - 0.14, cushM, 0, sy + 0.018, 0.01, 1 / 0.5);
          ub(g, iw - 0.06, 0.016, 0.03, innerM, 0, sy + sh - 0.05, dep / 2 - 0.12);
          if (k) ub(g, iw, 0.012, 0.018, mat.brass, 0, sy + 0.012, dep / 2 - 0.06);
          for (let q = 0; q < per; q++) { const off = -iw / 2 + (q + 0.5) * iw / per; const wx = r.cx + lx0 + Math.cos(face) * off, wz = r.cz + lz0 - Math.sin(face) * off; showSlots.push({ x: wx, y: ROOM_Y + sy + 0.026, z: wz, max: Math.min(0.4, sh - 0.14), ry: face }); }
        }
        ub(g, len, 0.04, dep, mat.mahogD, 0, top, 0);
        ub(g, len + 0.1, 0.1, dep + 0.1, mat.mahog, 0, top + 0.07, 0); ub(g, len + 0.18, 0.025, dep + 0.18, mat.brass, 0, top + 0.13, 0); ub(g, len + 0.24, 0.09, dep + 0.22, mat.mahog, 0, top + 0.185, 0);
        let decoY = top + 0.23;
        if (arch) { // 가운데 아치 박공 (마호가니 + 금 테 + 페라나칸 꽃 메달)
          const aw = Math.min(1.05, len * 0.3), s = new T.Shape(); s.moveTo(-aw, 0); s.lineTo(-aw, 0.12); s.absarc(0, 0.12, aw, Math.PI, 0, true); s.lineTo(aw, 0); s.lineTo(-aw, 0);
          const pg = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 24 }), mat.mahogD); pg.position.set(0, top + 0.23, dep / 2 - 0.1); g.add(pg);
          const rim = new T.Mesh(new T.TorusGeometry(aw - 0.06, 0.022, 8, 40, Math.PI), mat.brass); rim.position.set(0, top + 0.35, dep / 2 - 0.01); g.add(rim);
          const md = new T.Mesh(new T.CircleGeometry(0.22, 24), new T.MeshStandardMaterial({ map: kamT, roughness: 0.3, emissive: 0x2a1006, emissiveIntensity: 0.4 })); md.position.set(0, top + 0.6, dep / 2 - 0.015); g.add(md);
          const mr = new T.Mesh(new T.TorusGeometry(0.23, 0.025, 8, 32), mat.brass); mr.position.copy(md.position); g.add(mr);
        }
        // 유리관 밖 장식: 위 자수 러너 + 캄쳉 항아리 · 난초 (아치 박공 앞은 비움)
        { ub(g, len - 0.1, 0.012, dep, embM, 0, decoY, 0); const nJ = Math.max(2, Math.round(len / 1.8));
          for (let q = 0; q < nJ; q++) { const off = -len / 2 + (q + 0.5) * len / nJ; if (arch && Math.abs(off) < Math.min(1.05, len * 0.3) + 0.2) continue; if (q % 2 === 0) kamcheng(g, off, decoY + 0.006, -0.05, 0.9 + (q % 3) * 0.12); else orchid(g, off, decoY + 0.006, -0.05); } }
        const hx = Math.abs(Math.cos(face)) > 0.5 ? len / 2 : dep / 2, hz = Math.abs(Math.cos(face)) > 0.5 ? dep / 2 : len / 2;
        r.rects.push([lx0 - hx - 0.08, lx0 + hx + 0.08, lz0 - hz - 0.08, lz0 + hz + 0.08]);
      };
      // 가운데 독립 유리관 (박물관 쇼케이스형): 타일 받침대 + 유리 상자 + 황동 모서리 + 비단 방석 + 위 안쪽 등
      const vitrine = (lx, lz, face = 0) => {
        const g = new T.Group(); g.position.set(lx, 0, lz); g.rotation.y = face; G.add(g);
        const w = 0.82, BH = 0.92, GH = 0.72, top = BH + GH;
        { ub(g, w + 0.16, 0.08, w + 0.16, mat.mahogD, 0, 0.04, 0); ub(g, w, BH - 0.2, w, M.tileSG, 0, 0.08 + (BH - 0.2) / 2, 0, 1 / 0.72); ub(g, w + 0.1, 0.06, w + 0.1, mat.mahog, 0, BH - 0.09, 0); ub(g, w + 0.14, 0.05, w + 0.14, mat.mahog, 0, BH - 0.035, 0); ub(g, w + 0.16, 0.014, w + 0.16, mat.brass, 0, BH - 0.003, 0); }
        ub(g, w - 0.12, 0.05, w - 0.12, cushM, 0, BH + 0.025, 0, 1 / 0.5);
        for (const [x, z, ry] of [[0, w / 2, 0], [0, -w / 2, Math.PI], [w / 2, 0, Math.PI / 2], [-w / 2, 0, -Math.PI / 2]]) pane(g, w - 0.02, GH - 0.02, x, BH + GH / 2, z, ry);
        for (const ex of [-1, 1]) for (const ez of [-1, 1]) { ub(g, 0.035, GH, 0.035, mat.brass, ex * w / 2, BH + GH / 2, ez * w / 2); }
        ub(g, w + 0.06, 0.06, w + 0.06, mat.mahog, 0, top + 0.03, 0); ub(g, w + 0.1, 0.018, w + 0.1, mat.brass, 0, top + 0.065, 0); ub(g, w - 0.1, 0.012, w - 0.1, innerM, 0, top - 0.008, 0);
        { const fin = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), mat.brass); fin.position.set(0, top + 0.13, 0); g.add(fin); }
        showSlots.push({ x: r.cx + lx, y: ROOM_Y + BH + 0.05, z: r.cz + lz, max: 0.42, ry: face });
        r.rects.push([lx - 0.55, lx + 0.55, lz - 0.55, lz + 0.55]);
      };
      // 입장하면 바로 보이는 가운데 유리관 3개 (왼쪽 1 · 오른쪽 2, 문에서 작업대로 가는 길은 비움) (먼저 채워짐) → 그다음 뒤 · 옆 벽 유리관
      vitrine(-3.4, 0.5, 0.3); vitrine(3.4, 0.5, -0.3); vitrine(2.3, 2.4, -0.15);
      cab(0, -D / 2 + 0.42, 7.0, 0.62, 4, 7, 0, true);
      // 유리관 옆 바닥: 큰 캄쳉 항아리 한 쌍 + 자수 걸개 (유리관 밖)
      for (const s of [-1, 1]) { kamcheng(G, s * 4.0, 0, -D / 2 + 0.5, 2.6); r.rects.push([s * 4.0 - 0.5, s * 4.0 + 0.5, -D / 2 + 0.05, -D / 2 + 0.95]); plane(G, 1.1, 1.8, silkM, s * 4.0, 2.55, -D / 2 + 0.03); for (const y of [1.62, 3.48]) ub(G, 1.24, 0.05, 0.05, mat.brass, s * 4.0, y, -D / 2 + 0.06); }
      cab(-W / 2 + 0.42, -1.0, 3.6, 0.62, 3, 3, Math.PI / 2, false);
      cab(W / 2 - 0.42, -1.0, 3.6, 0.62, 3, 3, -Math.PI / 2, false);
      plaque(G, TXT.shop, 0, 4.12, -D / 2 + 0.08, 0, 2.4, { w: 1024, h: 260, bg: '#7a2e45' });
      // 가운데 작업대 (티크 + 천 두루마리 · 실패 · 스케치 · 시제품)
      { const bz = -1.6;
        ub(G, 3.4, 0.08, 1.3, mat.teak, 0, 0.92, bz); for (const [x, z] of [[-1.55, -0.55], [1.55, -0.55], [-1.55, 0.55], [1.55, 0.55]]) ub(G, 0.1, 0.9, 0.1, mat.teak, x, 0.45, bz + z);
        ub(G, 3.2, 0.06, 1.1, mat.teak, 0, 0.25, bz);
        const cols = [0xd8486a, 0x2f8f7a, 0xf2c14e, 0x5a7fd6, 0xf29bb4];
        for (let k = 0; k < 5; k++) { const c = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.7, 14), std({ color: cols[k], roughness: 0.85 })); c.rotation.z = Math.PI / 2; c.position.set(-1.1 + (k % 2) * 0.05, 0.36 + k * 0.0, bz - 0.35 + k * 0.17); G.add(c); }
        for (let k = 0; k < 6; k++) cyl(G, 0.04, 0.04, 0.07, std({ color: cols[k % 5], roughness: 0.7 }), 0.6 + (k % 3) * 0.12, 0.96, bz + 0.3 + Math.floor(k / 3) * 0.12, 10);
        plane(G, 0.6, 0.42, std({ color: 0xf7f1e3, roughness: 0.95 }), -0.2, 0.965, bz + 0.1).rotation.x = -Math.PI / 2;
        for (let k = 0; k < 3; k++) { const s = new T.Mesh(k === 1 ? new T.BoxGeometry(0.16, 0.16, 0.16) : new T.SphereGeometry(0.09, 14, 10), std({ color: cols[(k + 2) % 5], roughness: 0.5 })); s.position.set(1.0 + k * 0.22, 1.04, bz - 0.25); G.add(s); }
        ub(G, 0.02, 0.01, 0.22, mat.brass, -0.6, 0.97, bz - 0.3);
        r.rects.push([-1.85, 1.85, bz - 0.8, bz + 0.8]);
        hit(G, 'shop', 4.0, 2.4, 2.6, 0, 1.2, bz - 0.4);
        staffAt('shop', 0xc0587a, 0, bz - 1.25, TXT.shopStaff);
        // 펜던트 등 3개 (등나무 갓)
        const rattan = std({ color: 0xc59a5a, roughness: 0.9, side: T.DoubleSide });
        for (const x of [-1.2, 0, 1.2]) { cyl(G, 0.01, 0.01, 1.2, mat.brass, x, H - 1.2, bz, 6); const sh = new T.Mesh(new T.ConeGeometry(0.32, 0.36, 20, 1, true), rattan); sh.position.set(x, H - 1.36, bz); G.add(sh); const bl = new T.Mesh(new T.SphereGeometry(0.08, 12, 8), mat.lamp); bl.position.set(x, H - 1.5, bz); G.add(bl); }
        light(G, 0xffd9a8, 40, 10, 0, H - 1.6, bz);
      }
      // 손님 탁자 · 의자 2 + 화분
      for (const s of [-1, 1]) { const x = s * 4.6, z = 3.0; cyl(G, 0.45, 0.45, 0.04, mat.marbleTop, x, 0.74, z, 24); cyl(G, 0.05, 0.25, 0.74, mat.mahogD, x, 0, z, 12); for (const e of [-1, 1]) { ub(G, 0.42, 0.06, 0.42, mat.teak, x + e * 0.75, 0.46, z); ub(G, 0.42, 0.5, 0.05, mat.teak, x + e * 0.75, 0.72, z + 0.2); } r.rects.push([x - 1.05, x + 1.05, z - 0.5, z + 0.5]); palm(G, s * (W / 2 - 0.7), D / 2 - 0.9, 0.85, R2); r.rects.push([s * (W / 2 - 0.7) - 0.45, s * (W / 2 - 0.7) + 0.45, D / 2 - 1.35, D / 2 - 0.45]); }
      light(G, 0xffd6a0, 24, 10, 0, 2.6, 2.6);
      light(G, 0xffe6c4, 18, 8, 0, 2.4, -D / 2 + 1.2);
      G.add(new T.HemisphereLight(0xfff2e4, 0x5a4636, 1.3));
    }
    roomRoot.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.matrixAutoUpdate = true; } });
  }
  function roomSpot(id, atCounter) {
    const r = ROOMS[id];
    if (atCounter) return { x: r.cx - 1.3, z: r.cz + (id === 'desk' ? -r.D / 2 + 4.6 : 0.4) };
    return { x: r.cx - 1.3, z: r.cz + r.D / 2 - 4.3 };
  }
  function enterRoom(id, atCounter = false) {
    if (!built || !mapReady || !ROOMS[id]) return false;
    if (SGT.ride) wheelOff(true);
    deskView(null); keepSet(0); seatCam = false;
    if (!roomsBuilt) buildRooms();
    if (!roomIn) { roomHidden.length = 0; for (const o of scene.children) if (o !== roomRoot && o !== visitor?.g && o.visible) { o.visible = false; roomHidden.push(o); } roomFog = scene.fog; scene.fog = null; }
    roomIn = id; roomRoot.visible = true;
    for (const k in ROOMS) { ROOMS[k].G.visible = k === id; if (ROOMS[k].staff) ROOMS[k].staff.g.visible = k === id; }
    const p = roomSpot(id, atCounter); player.x = p.x; player.z = p.z; player.y = ROOM_Y; camInit = false; setLook(0, 0);
    visitor?.restoreState?.({ heading: Math.PI, phase: 0 }, player);
    roomBarEl(); roomBarText(); roomBarTick();
    if (facBar) facBar.hidden = true; facKey = '';
    renderer.shadowMap.needsUpdate = true;
    notify(rTx(id === 'desk' ? ROOM_TX.deskHi : ROOM_TX.shopHi));
    return true;
  }
  function roomShowOutside(on) {
    if (!roomIn) return;
    if (on && !ovRoom) { ovRoom = true; roomRoot.visible = false; for (const o of roomHidden) o.visible = true; scene.fog = roomFog; }
    else if (!on && ovRoom) { ovRoom = false; roomRoot.visible = true; for (const o of roomHidden) o.visible = false; scene.fog = null; camInit = false; }
  }
  function exitRoom(silent) {
    if (!roomIn) return;
    const id = roomIn; roomIn = null; ovRoom = false;
    if (roomRoot) roomRoot.visible = false; for (const o of roomHidden) o.visible = true; roomHidden.length = 0; if (roomFog) scene.fog = roomFog; roomFog = null;
    roomBar?.classList.remove('is-on');
    if (!silent) { const p = pavInfo[id]; if (p) { const [x, z] = p.L(0, -C.pav.d / 2 - 4.3); player.x = x; player.z = z; player.y = surfaceAt(x, z); const [fx, fz] = p.L(0, -C.pav.d / 2 - 12); setLook(Math.atan2(-(fx - x), -(fz - z)), 0); camInit = false; } }
    renderer.shadowMap.needsUpdate = true;
  }
  function roomTick(t) {
    roomBarTick();
    if (!roomIn || ovRoom) return;
    const r = ROOMS[roomIn];
    if (player.z - r.cz > r.D / 2 - 0.45 && Math.abs(player.x - r.cx) < 0.9) { exitRoom(); return; }
    for (const f of roomAnim) f(t);
  }

  // ---------- 그리기 ----------
  let shadowTick = 0, shX = 0, shZ = 0, shY = 0, camBack = 3.725;
  // 자리 앞에 섰을 때만 카메라를 가까이 (움직이면 원래 거리로) · 2026-12-15
  let seatCam = false; const SEAT_BACK = 2.4;
  const SLIDE_A = [0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.31, -1.31];
  let skyMesh = null, insideNow = false, lastLang = -1;
  // (2026-12-14 태현님 요청) 계단 · 다리 입구 · 승선교를 오를 때 앞이 가리지 않게: 테마2 등대와 같은 "가림 구멍"
  // 카메라와 내 캐릭터 사이(화면에서 캐릭터 둘레)·머리 위에 있는 물체는 점점이 비쳐 보이게. 발밑(캐릭터 발 높이 아래) 바닥 · 계단은 그대로.
  const holeU = { uHoleOn: { value: 0 }, uHolePC: { value: new T.Vector2(0.5, 0.5) }, uHolePD: { value: 4 }, uHoleR: { value: 0.24 }, uHoleY: { value: 99 }, uHoleFeet: { value: -99 }, uHoleRes: { value: new T.Vector2(1, 1) } };
  const patchHole = (m) => {
    if (!m || m.userData.sgHole || !(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) || m.onBeforeCompile?.toString().includes('vLhW')) return;
    m.userData.sgHole = true;
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r);
      Object.assign(sh.uniforms, holeU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSgW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 sw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n sw = instanceMatrix * sw;\n#endif\n sw = modelMatrix * sw; vSgW = sw.xyz; }');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uHoleOn, uHolePD, uHoleR, uHoleY, uHoleFeet;\nuniform vec2 uHolePC, uHoleRes;\nvarying vec3 vSgW;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if (uHoleOn > 0.01 && vSgW.y > uHoleFeet) {
  float vd = vViewPosition.z;
  vec2 dd = (gl_FragCoord.xy / uHoleRes - uHolePC) * vec2(uHoleRes.x / uHoleRes.y, 1.0);
  float inC = 1.0 - smoothstep(uHoleR * 0.7, uHoleR, length(dd));
  float cut = inC * step(vd, uHolePD - 1.0);
  cut = max(cut, 1.25 * step(uHoleY, vSgW.y) * step(vd, uHolePD - 0.3));
  if (vd < 0.75) cut = 2.0;
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  if (ign < cut * 0.86 * uHoleOn) discard;
}`);
    };
    m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : '') + '|sgHole2';
    m.needsUpdate = true;
  };
  let holeScan = 0; const holeTmp = new T.Vector3(), holeRes = new T.Vector2();
  // (2026-12-16 태현님 요청) 투명화는 "계단을 오르거나 입구로 들어갈 때 앞이 안 보이는 곳"에서만. 평지 · 상점가 아케이드 · 건물 앞 · 데스크 등은 끔.
  // 대상 = 높이 차 0.8m 이상인 계단 · 경사로 · 다리(봉안당 돌계단, 관람차 서쪽 계단, 이중나선 다리, 승선교, 배 안 대계단) + 앞뒤 입구 쪽 여유 4.5m (입구를 지나 카메라가 문틀 뒤에 있을 때까지)
  let holeZones = null, holeAmt = 0;
  const holeZoneList = () => { const a = []; for (const f of FLOORS) { if (!/^(ramp|arch)/.test(f.k)) continue; const dy = f.k[0] === 'r' ? Math.abs(f.y1 - f.y0) : (f.h || 0); if (dy < 0.8) continue; const m = 4.5; a.push([Math.min(f.x0, f.x1) - m, Math.max(f.x0, f.x1) + m, Math.min(f.z0, f.z1) - m, Math.max(f.z0, f.z1) + m]); } return a; };
  const inHoleZone = (x, z) => { if (!holeZones) holeZones = holeZoneList(); for (const b of holeZones) if (x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]) return true; return false; };
  function holeTick(hdt = 0.016) {
    if ((holeScan++ % 120) === 0) scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.material && o !== skyMesh && !/sky|water|sea|lagoon/i.test(o.name || '')) for (const m of [].concat(o.material)) patchHole(m); });
    const want = !ov && !SGT.ride && !seatCam && camInit && !keepBusy && !roomIn && camera.position.distanceTo(player) < 7 && camera.up.y > 0.5 && inHoleZone(player.x, player.z);
    holeAmt = want ? Math.min(1, holeAmt + hdt * 4) : (camInit && !ov && !roomIn ? Math.max(0, holeAmt - hdt * 4) : 0);
    holeU.uHoleOn.value = holeAmt;
    if (holeAmt <= 0) return;
    camera.updateMatrixWorld();
    holeTmp.set(player.x, player.y + 0.95, player.z).applyMatrix4(camera.matrixWorldInverse);
    holeU.uHolePD.value = -holeTmp.z;
    holeU.uHoleY.value = player.y + 1.75; holeU.uHoleFeet.value = player.y + 0.22;
    holeTmp.set(player.x, player.y + 0.95, player.z).project(camera);
    holeU.uHolePC.value.set((holeTmp.x + 1) / 2, (holeTmp.y + 1) / 2);
    renderer.getDrawingBufferSize(holeRes); holeU.uHoleRes.value.copy(holeRes);
  }
  function render(dt, now) {
    if (disposed || !built || holdRender) return;
    if (!mapReady) { renderer.render(scene, camera); return; }
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = ov || keepBusy || SGT.ride ? 0 : input.f, s = ov || keepBusy || SGT.ride ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        seatCam = false;
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { for (const a of SLIDE_A) { const c = Math.cos(a), sn = Math.sin(a); if (tryMove(player.x + (dx * c - dz * sn) * c, player.z + (dx * sn + dz * c) * c)) break; } }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    keepTick();
    roomTick(t);
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    if (SGT.ride && visitor) visitor.g.visible = false;
    { // 카메라 (테마2·3·4와 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = roomIn ? 1.6 + T.MathUtils.clamp(-pitch * 0.6, -0.15, 0.25) : 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = seatCam ? SEAT_BACK : 3.725; const side = 0.65;
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; }
        camBack = !camInit || ok < camBack ? ok : camBack + (ok - camBack) * (1 - Math.exp(-dt * 3.5)); back = camBack; }
      if (playerTag) playerTag.visible = back > 1.5 && !seatCam && !roomIn; // 자리 앞에서는 이름표가 칸을 가리지 않게
      // (2026-12-15 점검 수정) 난간 · 계단 · 기둥에 막혀 카메라가 0.6m까지 당겨지면 캐릭터가 화면 아래로 빠지던 것:
      // 가까울수록(nearK → 1) 조금 더 높이 올리고, 바라보는 점을 캐릭터 바로 앞 발밑 쪽으로 내려 캐릭터가 화면 안에 남게 함
      const nearK = seatCam || roomIn ? 0 : 1 - T.MathUtils.smoothstep(back, 0.6, 1.9);
      let lift = Math.max(0, (2.2 - back) * 0.35) + nearK * 0.3;
      if (nearK > 0 && blocked(player.x + Math.sin(yaw) * back, player.z + Math.cos(yaw) * back, player.y + h0 + lift, true)) lift -= nearK * 0.3;
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side * (back / 3.725), player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side * (back / 3.725));
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx0 = player.x - Math.sin(yaw) * 2.4, ly0 = player.y + 0.59 + Math.sin(Math.min(pitch, 0.22)) * 5, lz0 = player.z - Math.cos(yaw) * 2.4;
      const lx = lx0 + (player.x - Math.sin(yaw) * 0.6 - lx0) * nearK, ly = ly0 + (player.y + 0.35 - ly0) * nearK, lz = lz0 + (player.z - Math.cos(yaw) * 0.6 - lz0) * nearK;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    if (SGT.ride && SGT.wheel) { // 관람차 캡슐 안 1인칭: 섬 쪽을 보고 시작, 끌어서 둘러보기
      const r = SGT.ride, p = SGT.wheel.podPos(r.k, wTmp), yw = r.base + (input.yaw - r.yaw0), el = T.MathUtils.clamp(input.pitch - r.pitch0, -0.85, 0.75);
      const fx = -Math.sin(yw), fz = -Math.cos(yw), ey = p.y + 0.25;
      camera.position.set(p.x, ey, p.z + 0.55); camera.up.set(0, 1, 0); camera.lookAt(p.x + fx * Math.cos(el) * 40, ey + Math.sin(el) * 40, p.z + 0.55 + fz * Math.cos(el) * 40);
      const fov = 2 * Math.atan(Math.tan(68 * Math.PI / 360) * Math.max(1, 0.75 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      if (playerTag) playerTag.visible = false;
    }
    if (ov) { // 안내데스크 지도 보기: 화면 카메라만 목표 위치로 부드럽게 이동
      ovT = Math.min(1, ovT + dt * 1.25); const k = 1 - Math.pow(1 - ovT, 3);
      const pk = ov.mode === 'all' && camera.aspect < 1.2 ? Math.min(2.0, 1.2 / camera.aspect) : 1; ovDir.copy(ov.p).sub(ov.l).multiplyScalar(pk).add(ov.l);
      camera.position.lerpVectors(ovFrom.p, ovDir, k); ovLook.lerpVectors(ovFrom.l, ov.l, k); camera.up.set(0, 1, 0); camera.lookAt(ovLook);
      const fov = pk > 1 ? ov.fov : 2 * Math.atan(Math.tan(ov.fov * Math.PI / 360) * Math.max(1, 0.75 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
      ovCut(ov.cut); if (ovLbl) ovLbl.visible = ov.mode === 'all';
      const ins = ovInset ? ovInset() : null;
      if (ins && (ins.r || ins.b)) camera.setViewOffset(w, h, (ins.r || 0) / 2, (ins.b || 0) / 2, w, h); else { if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    }
    // 실내(봉안당)에 있으면 바깥 해 그림자 · 안개 줄이고 실내 등을 밝힘
    { const [lx, lz] = fLocal(player.x, player.z); const ins = ov ? ov.mode !== 'gate' : inFortBox(lx, lz, -0.5); if (ins !== insideNow) { insideNow = ins; lights.in1 && (lights.in1.intensity = ins ? (keepFl ? 34 : 30) : 8); lights.in2 && (lights.in2.intensity = ins ? (keepFl ? 46 : 30) : 8); } }
    treeWind.value = t;
    lodTick();
    { const tp = MH?.update(player.x, player.z, dt); if (tp) hallJump(tp); } // 추모관 문 통과 → 안/밖 순간이동
    ambientTick(t, dt);
    skyFollow(t);
    if (starMesh) { starMesh.rotation.y = t * 0.6; starMesh.position.y = 2.9 + Math.sin(t * 1.3) * 0.12; }
    waveFlags(t);
    setWhere(whereName());
    facBarSet(facNear());
    showTick();
    if (LAY.musLoad && Math.hypot(player.x - MUSL.x, player.z - MUSL.z) < 70) LAY.musLoad();
    { const li = langIdx(); if (li !== lastLang) { if (lastLang >= 0) for (const f of LANG_REDRAW) { try { f(); } catch (e) { void e; } } lastLang = li; } }
    { const [sx, sy, sz] = sunSnap(player.x, player.y, player.z); if (Math.abs(sun.target.position.x - sx) > 1e-4 || Math.abs(sun.target.position.y - sy) > 1e-4 || Math.abs(sun.target.position.z - sz) > 1e-4) placeSun(player.x, player.z); }
    { shadowTick++; const mv = Math.abs(player.x - shX) + Math.abs(player.z - shZ) + Math.abs(player.y - shY) > 0.005;
      if (mv ? shadowTick % 2 === 0 : shadowTick % 30 === 0) { renderer.shadowMap.needsUpdate = true; shX = player.x; shZ = player.z; shY = player.y; } }
    holeTick(dt);
    renderer.render(scene, camera);
  }

  function goSpot(id) {
    const s = SINGAPORE_SPOTS.find((q) => q.id === id); if (disposed || !s || s.x == null) return false;
    if (!built) build();
    if (MH?.inHall) MH.leave();
    if ((id === 'desk' || id === 'shop') && mapReady) return enterRoom(id, true);
    if (roomIn) exitRoom(true);
    if (SGT.ride) wheelOff(true);
    deskView(null); keepSet(0); seatCam = false;
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
  }

  // ---------- 안내데스크 지도 보기 ----------
  // v: null(닫기) | {mode:'all'} 봉안당 전체를 위에서 | {mode:'wall', wall, bay} 벽(구역) 앞 | {mode:'seat', id}
  let ov = null, ovT = 1, ovPick = null, ovInset = null, ovLbl = null, ovFog = null;
  const ovFrom = { p: new T.Vector3(), l: new T.Vector3() }, ovLook = new T.Vector3(), ovDir = new T.Vector3();
  const OV_TXT = {
    W: ['🪷 서쪽 꽃잎 정원', '🪷 West petal garden', '🪷 西の花びら庭園', '🪷 西侧花瓣花园', '🪷 西側花瓣花園', '🪷 Jardín pétalo oeste', '🪷 Jardin pétale ouest', '🪷 Westlicher Blütengarten', '🪷 Vườn cánh sen phía Tây'],
    N: ['🪷 북쪽 꽃잎 정원', '🪷 North petal garden', '🪷 北の花びら庭園', '🪷 北侧花瓣花园', '🪷 北側花瓣花園', '🪷 Jardín pétalo norte', '🪷 Jardin pétale nord', '🪷 Nördlicher Blütengarten', '🪷 Vườn cánh sen phía Bắc'],
    E: ['🪷 동쪽 꽃잎 정원', '🪷 East petal garden', '🪷 東の花びら庭園', '🪷 东侧花瓣花园', '🪷 東側花瓣花園', '🪷 Jardín pétalo este', '🪷 Jardin pétale est', '🪷 Östlicher Blütengarten', '🪷 Vườn cánh sen phía Đông'],
    S: ['🚪 입구 꽃잎길', '🚪 Entrance petal path', '🚪 入口の花びらの道', '🚪 入口花瓣小径', '🚪 入口花瓣小徑', '🚪 Sendero de pétalos', '🚪 Allée des pétales', '🚪 Blütenweg am Eingang', '🚪 Lối cánh sen cửa vào'],
    I: ['🪷 모퉁이 정원', '🪷 Corner garden', '🪷 角の庭園', '🪷 角落花园', '🪷 角落花園', '🪷 Jardín de esquina', '🪷 Jardin d’angle', '🪷 Eckgarten', '🪷 Vườn góc'],
    star: ["🌸 별빛 프랜지파니 · 연꽃 연못","🌸 Starlight frangipani · lotus pond","🌸 星明かりのプルメリア・蓮の池","🌸 星光鸡蛋花 · 莲花池","🌸 星光雞蛋花 · 蓮花池","🌸 Frangipani estelar · estanque de lotos","🌸 Frangipanier étoilé · étang de lotus","🌸 Sternenlicht-Frangipani · Lotusteich","🌸 Cây sứ ánh sao · hồ sen"],
  };
  function ovLabel(key, textFn, x, y, z, s) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 144; const g = c.getContext('2d');
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 999; sp.position.set(x, y, z); sp.scale.set(s, s * 144 / 768, 1); sp.userData = { key, on: false };
    const draw = () => {
      const t = textFn(), on = sp.userData.on; g.clearRect(0, 0, 768, 144);
      let fs = 54; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(t).width > 660 && fs > 26) { fs -= 2; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; }
      const w = Math.min(750, g.measureText(t).width + 76), x0 = (768 - w) / 2;
      g.fillStyle = on ? 'rgba(248,196,124,.97)' : 'rgba(46,18,14,.88)'; g.strokeStyle = on ? '#fff6dc' : 'rgba(243,196,138,.9)'; g.lineWidth = 6;
      g.beginPath(); g.roundRect ? g.roundRect(x0, 18, w, 108, 54) : g.rect(x0, 18, w, 108); g.fill(); g.stroke();
      g.fillStyle = on ? '#3a1712' : '#fff3dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 384, 74); tx.needsUpdate = true;
    };
    sp.userData.draw = draw; draw(); LANG_REDRAW.push(draw); return sp;
  }
  function ovLabels() {
    if (ovLbl) return ovLbl;
    ovLbl = new T.Group(); ovLbl.visible = false; FG.add(ovLbl);
    const L = (k, x, z, s = 7.5) => ovLbl.add(ovLabel(k, () => OV_TXT[k][langIdx()], x, 4.2, z, s));
    L('W', -7.4, 0, 6.2); L('N', 0, -7.4, 6.2); L('E', 7.4, 0, 6.2); L('S', 0, 9.4, 6.2); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L('I', sx * 7.6, sz * 7.6, 5.2); L('star', 0, -1.6, 6.2);
    return ovLbl;
  }
  let ovCutSave = null; const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  function ovCut(on) {
    if (on && !ovCutSave) { OV_CLIP[0].constant = LAY.FY + 4.5; ovCutSave = { clip: renderer.clippingPlanes, exp: renderer.toneMappingExposure }; renderer.clippingPlanes = OV_CLIP; renderer.toneMappingExposure = 1.3; }
    else if (!on && ovCutSave) { renderer.clippingPlanes = ovCutSave.clip || []; renderer.toneMappingExposure = ovCutSave.exp; ovCutSave = null; }
  }
  const W3 = (lx, y, lz) => { const [x, z] = fWorld(lx, lz); return [x, LAY.FY + y, z]; };
  const WALL_VIEW = { W: [-1, 0], N: [0, -1], E: [1, 0], S: [0, 1] };
  function deskView(v, opt = {}) {
    if (disposed || !built || !mapReady || !FG) return false;
    if (v && SGT.ride) wheelOff(true);
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    if (v) roomShowOutside(true);
    MH?.setFocus(0);
    if (!v) {
      if (ov) { ov = null; ovCut(false); camInit = false; if (camera.view) camera.clearViewOffset(); if (ovFog && scene.fog) { scene.fog.near = ovFog[0]; scene.fog.far = ovFog[1]; } ovFog = null; if (ovLbl) ovLbl.visible = false; }
      roomShowOutside(false);
      return true;
    }
    let to = null;
    if (v.mode === 'mhall') to = MH?.hallView(v.k) || null; // 별빛 추모관 하나를 위에서 (천장 걷고)
    else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH?.viewFor(v.id) || null;
    else if (v.mode === 'all') to = { p: W3(0, 46, 25), l: W3(0, 0, -1.5), fov: 50, cut: true };
    else if (v.mode === 'wall') {
      const list = NICHES.filter((n) => n.wall === v.wall && n.bay === (v.bay || 1) && n.row === 3); if (!list.length) return false;
      const n0 = list[0];
      if (n0.tower) { const [tx, tz] = n0.tower, d = Math.hypot(tx, tz), ux = tx / d, uz = tz / d; to = { p: W3(tx - ux * 5.6, 4.2, tz - uz * 5.6), l: W3(tx, 2.2, tz), fov: 60 }; }
      else { // 휘어진 꽃잎 벽: 맞은편 꽃잎 갓 위에서 비스듬히 내려다봄
        const cx = list.reduce((a, n) => a + n.lx, 0) / list.length, cz = list.reduce((a, n) => a + n.lz, 0) / list.length; let nx = list.reduce((a, n) => a + n.fx, 0), nz = list.reduce((a, n) => a + n.fz, 0); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
        let d = 0.6; for (; d < 6; d += 0.1) { const x = cx + nx * d, z = cz + nz * d; if (Math.abs(x) > FT.inner - 0.3 || Math.abs(z) > FT.inner - 0.3 || fortCircles.some(([qx, qz, qr]) => qr > 0.5 && Math.hypot(x - qx, z - qz) < qr && Math.hypot(cx - qx, cz - qz) > qr + 0.02)) break; }
        // 등탑이 있는 정원은 맞은편이 등탑에 가려서 → 정원 입구(연못 쪽)에서 비스듬히 봄
        if (d < 3.5) { const G = GARDENS.find((q) => q.k === v.wall) || GARDENS[0], ga = (G.a * Math.PI) / 180; to = { p: W3(Math.cos(ga) * 5.0, 3.0, Math.sin(ga) * 5.0), l: W3(cx, 2.0, cz), fov: 72 }; }
        else { d = Math.max(2, d - 0.3); to = { p: W3(cx + nx * d, 2.5, cz + nz * d), l: W3(cx, 2.0, cz), fov: 72 }; } }
    } else if (v.mode === 'seat') { const n = NICHES.find((q) => q.id === v.id); if (!n) return false;
      // 칸 앞이 좁으면(등탑 뒤 · 꽃잎 사이) 덜 물러나고 조금 위에서
      let d = 0.6; const IN = FT.inner; for (; d < 3.2; d += 0.1) { const x = n.lx + n.fx * d, z = n.lz + n.fz * d; if (Math.abs(x) > IN - 0.25 || Math.abs(z) > IN - 0.25 || fortCircles.some(([cx, cz, cr]) => cr > 0.5 && Math.hypot(x - cx, z - cz) < cr - 0.05 && Math.hypot(n.lx - cx, n.lz - cz) > cr + 0.02)) break; }
      d = Math.max(1.2, d - 0.2); to = { p: W3(n.lx + n.fx * d, n.y + 0.45 + (3.2 - d) * 0.45, n.lz + n.fz * d), l: W3(n.lx, n.y - 0.05, n.lz), fov: d < 2.4 ? 64 : 54 }; markSeat(n); }
    if (!to) return false;
    if (ov) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); }
    const wasOv = !!ov;
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, cut: !!to.cut, mode: v.mode };
    // 광장(안내데스크)에서 요새까지는 멀어서 → 도착 지점 위에서 짧게 내려앉기
    if (!wasOv) { ovFrom.p.copy(ov.p).add(new T.Vector3(0, to.cut ? 40 : 18, 0)); ovFrom.l.copy(ov.l); }
    ovT = 0;
    if (!ovFog && scene.fog) { ovFog = [scene.fog.near, scene.fog.far]; scene.fog.near = 900; scene.fog.far = 4000; }
    const lb = ovLabels(); lb.visible = v.mode === 'all';
    for (const sp of lb.children) { const on = sp.userData.key === v.wall; if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  function seatList() { return NICHES.map((n) => ({ id: n.id, wall: n.wall, col: n.col, row: n.row, bay: n.bay, c: n.c })).concat(MH ? MH.seatList() : []); }
  // 미니맵에서 고른 곳 앞으로: 명소 = goSpot · 추모관 = 금빛 문 4.5m 앞에서 문을 봄
  function miniGo(it) {
    if (disposed || !it) return;
    if (it.type === 'spot') { if (it.id) goSpot(it.id); return; }
    const H = it.type === 'hall', [bx, bz, ry] = H ? it.door : [it.x, it.z, it.ry ?? 0]; let x = bx + Math.sin(ry) * 4.5, z = bz + Math.cos(ry) * 4.5;
    for (const d of H ? [4.5, 6, 3.5] : [3, 5, 7, 9, 1.5]) { const tx = bx + Math.sin(ry) * d, tz = bz + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (roomIn) exitRoom(true); if (MH?.inHall) MH.leave();
    hallJump({ x, z, yaw: ry }); notify(H ? `✨ ${it.ko} 별빛 추모관 금빛 문 앞이에요. 문으로 걸어 들어가세요.` : langIdx() ? `✨ ${it.label}: tap it to take part.` : `✨ ${it.label} 앞이에요. 눌러서 함께해 보세요.`);
  }
  function sxTick(t, dt) { // 체험 3곳: 입장 4초 뒤 만듦(첫 화면을 늦추지 않게), 추모관 안에서는 멈춤
    if (MH?.inHall) return; if (sxT0 === null) sxT0 = t;
    if (!SX && t - sxT0 > 4) { try { SX = createSingaporeExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: sxDone }); pickables.push(...SX.pickables); } catch (e) { console.warn('[theme7] exp', e); SX = { update() {}, pickables: [], dispose() {} }; } }
    else if (SX && !LMX && !roomIn) { try { LMX = createSingaporeLandmarkExperiences({ T, parent: scene, blocked: (x, z) => blocked(x, z, surfaceAt(x, z)), surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, player, bridge: SGL.bridge, onDone: sxDone }); pickables.push(...LMX.pickables); } catch (e) { console.warn('[theme7] lm-exp', e); LMX = { blocked: () => false, update() {}, pickables: [], dispose() {} }; } } // 명소 4곳은 다음 프레임에 (한 프레임에 몰리지 않게)
    SX?.update(t, dt); LMX?.update(t, dt);
  }
  function sxDone() { // 체험 하나를 마치면 가장 가까운 추모관 문 안내 (번호 없이 이름만)
    let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.SG) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
    if (best && bd < 140) setTimeout(() => notify(langIdx() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `✨ 가까운 곳에 ${best.ko} 별빛 추모관 금빛 문이 있어요. 아이 자리를 마련해 보세요.`), 2600);
  }
  function hallJump(tp) { if (!tp) return; player.x = tp.x; player.z = tp.z; player.y = tp.y ?? surfaceAt(tp.x, tp.z); camInit = false; setLook(tp.yaw, tp.pitch || 0); }
  function goSeat(id) {
    if (HALL_RE.test(id)) { const s = MH?.stand(id); if (!s) return false; deskView(null); if (roomIn) exitRoom(true); if (keepFl) keepSet(0); if (SGT.ride) wheelOff(true); seatCam = false; if (selMarker) selMarker.visible = false; hallJump(s); return true; } // 별빛 추모관 칸 앞으로
    if (MH?.inHall) MH.leave();
    if (disposed) return false;
    if (keepFl) keepSet(0);
    const n = NICHES.find((q) => q.id === id); if (!n) return false;
    deskView(null); if (roomIn) exitRoom(true);
    const IN = FT.inner, hitAt = (x, z, pad) => Math.abs(x) > IN - pad || Math.abs(z) > IN - pad || fortCircles.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr + pad) || fortRects.some((b) => inRect(x, z, pad, b[0], b[1], b[2], b[3]));
    const segClear = (ax, az, bx, bz, pad) => { const L = Math.hypot(bx - ax, bz - az), k = Math.max(2, Math.ceil(L / 0.2)); for (let i = 1; i < k; i++) { const u = i / k; if (hitAt(ax + (bx - ax) * u, az + (bz - az) * u, pad)) return false; } return true; };
    const ex = n.lx + n.fx * 0.35, ez = n.lz + n.fz * 0.35;
    // 2026-12-15 자리 앞 화면 정리: 꽃잎벽 사이가 좁아 칸을 비스듬히 · 멀리서 보던 문제 → 후보 자리를 모두 점수 매겨 가장 정면 · 알맞은 거리 · 가림 없는 곳을 고름
    const fwx = n.fx * LAY.fc + n.fz * LAY.fs, fwz = -n.fx * LAY.fs + n.fz * LAY.fc;
    const [tx, tz] = fWorld(n.lx + n.fx * 0.2, n.lz + n.fz * 0.2), sy = LAY.FY + n.y;
    const BK = SEAT_BACK, SD = 0.65;
    const camAt = (px, pz, yaw, pitch) => { const h0 = 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35); let ok = 0.6; for (let d = 0.6; d <= BK + 1e-6; d += 0.1) { const q = d / BK; if (blocked(px + Math.sin(yaw) * d + Math.cos(yaw) * SD * q, pz + Math.cos(yaw) * d - Math.sin(yaw) * SD * q, LAY.FY + h0, true)) break; ok = d; } const lift = Math.max(0, (2.2 - ok) * 0.35), q = ok / 3.725; return [px + Math.sin(yaw) * ok + Math.cos(yaw) * SD * q, LAY.FY + h0 + lift, pz + Math.cos(yaw) * ok - Math.sin(yaw) * SD * q, ok]; };
    // 화면 높이 맞추기: 그리기 루프의 카메라 식(올려다보기 포함)을 그대로 따라 계산해 칸이 화면 가운데 오게 하는 pitch
    const lookEl = (c, px, pz, yaw, p) => { const h0 = 1.965 + T.MathUtils.clamp(-p * 0.8, -0.2, 0.35), cy = LAY.FY + h0 + Math.max(0, (2.2 - c[3]) * 0.35); const lx = px - Math.sin(yaw) * 2.4, lz = pz - Math.cos(yaw) * 2.4, ly = LAY.FY + 0.59 + Math.sin(Math.min(p, 0.22)) * 5; const up = T.MathUtils.smoothstep(p, 0.22, 0.96); let qx = lx, qy = ly, qz = lz; if (up > 0) { const el = 0.25 + up * 1.15; qx = lx + (c[0] - Math.sin(yaw) * Math.cos(el) * 12 - lx) * up; qy = ly + (cy + Math.sin(el) * 12 - ly) * up; qz = lz + (c[2] - Math.cos(yaw) * Math.cos(el) * 12 - lz) * up; } return [Math.atan2(qy - cy, Math.hypot(qx - c[0], qz - c[2])), Math.atan2(sy - cy, Math.hypot(tx - c[0], tz - c[2]))]; };
    const pitchFor = (px, pz, yaw) => { const c = camAt(px, pz, yaw, 0.1); let lo = -0.45, hi = 0.62; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2, [e, w] = lookEl(c, px, pz, yaw, m); if (e < w) lo = m; else hi = m; } return (lo + hi) / 2; };
    const losOK = (c) => { const L = Math.hypot(tx - c[0], tz - c[2]), k = Math.max(3, Math.ceil(L / 0.12)); for (let i = 1; i < k; i++) { const u = i / k; if (L * (1 - u) < 0.5) break; if (blocked(c[0] + (tx - c[0]) * u, c[2] + (tz - c[2]) * u, c[1] + (sy - c[1]) * u, true)) return false; } return true; };
    let best = null, bs = -1e9;
    const hAng = (ax, az, bx, bz) => { let d = Math.atan2(bx, bz) - Math.atan2(ax, az); while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
    for (const a of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1]) for (const d of [1.5, 1.9, 2.3, 2.8, 3.4]) {
      if (Math.cos(a) * 4 + 0.6 < bs) continue; // 이미 더 좋은 자리를 찾았으면 건너뜀 (휴대폰에서 가볍게)
      const c = Math.cos(a), sn = Math.sin(a), nx = n.fx * c - n.fz * sn, nz = n.fx * sn + n.fz * c;
      const plx = n.lx + nx * d, plz = n.lz + nz * d;
      if (hitAt(plx, plz, 0.5) || !segClear(plx, plz, ex, ez, 0.1)) continue;
      const [wx, wz] = fWorld(plx, plz); if (blocked(wx, wz, LAY.FY) || Math.abs(surfaceAt(wx, wz) - LAY.FY) > 0.2) continue; // 계단 · 높은 바닥 위는 제외
      const yaw0 = Math.atan2(-(tx - wx), -(tz - wz));
      for (const dy of [0, 0.16, -0.16, 0.3, -0.3]) {
        const yaw = yaw0 + dy, pitch = pitchFor(wx, wz, yaw), cm = camAt(wx, wz, yaw, pitch);
        if (!losOK(cm)) continue;
        const vx = tx - cm[0], vy = sy - cm[1], vz = tz - cm[2], cd = Math.hypot(vx, vy, vz), hd = Math.hypot(vx, vz) || 1;
        const front = -(vx * fwx + vz * fwz) / hd;
        // 화면 가운데에서 칸이 얼마나 벗어나는지 (가로 각도) · 캐릭터 몸 · 이름표에 가리는지
        const lpx = wx - Math.sin(yaw) * 2.4, lpz = wz - Math.cos(yaw) * 2.4;
        const hA = hAng(lpx - cm[0], lpz - cm[2], vx, vz);
        const [eL, eW] = lookEl(cm, wx, wz, yaw, pitch), vA = eW - eL; // 위아래로 벗어난 정도 (pitch 한계에 걸리면 커짐)
        const px = wx - cm[0], pz = wz - cm[2], pd = Math.hypot(px, pz) || 0.1, pA = Math.abs(hAng(px, pz, vx, vz));
        const el = Math.atan2(vy, hd), elAt = (h) => Math.atan2(LAY.FY + h - cm[1], pd);
        const hide = pd < hd && el > elAt(0) && el < elAt(1.3) && pA < Math.atan2(0.34, pd) + 0.03; // 이름표는 자리 앞에서 숨기므로 몸만
        const sc = front * 4 - Math.abs(cd - 3.6) * 0.55 + (cm[3] >= 1.8 ? 0.5 : cm[3] >= 1.2 ? 0 : -1.2) - (hide ? 4 : 0) - (cd < 2 ? 2 : 0) - Math.abs(hA) * 2.5 - (Math.abs(hA) > 0.24 ? 3 : 0) - (Math.abs(vA) > 0.34 ? 3 : Math.abs(vA) * 1.5);
        if (sc > bs) { bs = sc; best = [wx, wz, yaw, pitch]; }
      }
    }
    // 그래도 없으면(구석 기둥 바로 뒤 칸): 예전처럼 캐릭터와 자리 사이만 비어 있는 곳
    if (!best) for (const a of [0.6, -0.6, 0.85, -0.85, 0.35, -0.35, 0]) for (const d of [1.7, 2.1, 1.4, 1.15]) { if (best) break; const c = Math.cos(a), sn = Math.sin(a), nx = n.fx * c - n.fz * sn, nz = n.fx * sn + n.fz * c, plx = n.lx + nx * d, plz = n.lz + nz * d; if (!hitAt(plx, plz, 0.5) && segClear(plx, plz, ex, ez, 0.1) && Math.abs(surfaceAt(...fWorld(plx, plz)) - LAY.FY) < 0.2) { const [wx, wz] = fWorld(plx, plz); const yaw = Math.atan2(-(tx - wx), -(tz - wz)); best = [wx, wz, yaw, pitchFor(wx, wz, yaw)]; } }
    if (!best) { const [wx, wz] = fWorld(n.lx + n.fx * 2.4, n.lz + n.fz * 2.4); best = [wx, wz, Math.atan2(-(tx - wx), -(tz - wz)), 0.08]; }
    player.x = best[0]; player.z = best[1]; player.y = LAY.FY; camInit = false; seatCam = true;
    setLook(best[2], best[3]); visitor?.restoreState?.({ heading: best[2] + Math.PI, phase: 0 }, player); // 캐릭터도 자리 쪽을 봄
    markSeat(n); return true;
  }
  // (2026-12-15 H4 메모리 정리) 테마7을 떠날 때 공통 흐름(leaveSg)에서 호출: 씬의 geometry · material · texture · 그림자맵 · 렌더 타깃 해제,
  // 엔진이 붙인 DOM(위쪽 버튼 · 실내 버튼 · 계단 어둠 · 그림 크게 보기 · 스타일) 제거, window 리스너 해제. 이후 setActive · render 등은 아무것도 안 함.
  // 다시 들어오려면 createSingaporeGarden 을 새로 만들어야 함.
  function dispose() {
    if (disposed) return;
    try { if (active) setActive(false); } catch (e) { console.warn('[theme7] dispose leave', e); }
    disposed = true; active = false; holdRender = true; mapReady = false;
    try { MH?.dispose(); } catch (e) { void e; } MH = null; try { MINI?.dispose(); } catch (e) { void e; } MINI = null; try { SX?.dispose(); } catch (e) { void e; } SX = null; try { LMX?.dispose(); } catch (e) { void e; } LMX = null;
    window.removeEventListener('petstarway-account-ready', onAcctReady); window.removeEventListener('petstarway-account-clear', onAcctClear);
    for (const el of [facBar, roomBar, keepFade, keepZoomEl, ...DOM_ADDED]) try { el?.remove(); } catch (e) { void e; }
    facBar = roomBar = keepFade = keepZoomEl = null; DOM_ADDED.length = 0;
    document.body.classList.remove('lh-theme7-on');
    const texs = new Set(), mats = new Set(), geos = new Set();
    const addTex = (v) => { if (v && v.isTexture) texs.add(v); };
    const addMat = (m) => { if (!m || !m.isMaterial || mats.has(m)) return; mats.add(m); for (const k in m) addTex(m[k]); if (m.uniforms) for (const u of Object.values(m.uniforms)) { const v = u && u.value; if (Array.isArray(v)) v.forEach(addTex); else addTex(v); } };
    try {
      if (scene) {
        scene.traverse((o) => { if (o.geometry) geos.add(o.geometry); if (o.material) [].concat(o.material).forEach(addMat); if (o.isLight) { try { o.shadow?.map?.dispose(); o.dispose?.(); } catch (e) { void e; } } if (o.isInstancedMesh) o.dispose?.(); });
        addTex(scene.environment); addTex(scene.background);
      }
      for (const m of Object.values(M)) addMat(m);
      for (const g of geos) try { g.dispose(); } catch (e) { void e; }
      for (const m of mats) try { m.dispose(); } catch (e) { void e; }
      for (const t of texs) try { t.dispose(); } catch (e) { void e; }
      for (const rt of RTS) try { rt.dispose(); } catch (e) { void e; }
      RTS.length = 0;
      if (scene) { scene.environment = null; scene.clear(); }
    } catch (e) { console.warn('[theme7] dispose', e); }
    try { orinAC?.close?.(); } catch (e) { void e; }
    LANG_REDRAW.length = 0; TICKS.length = 0; pickables.length = 0; roomHits.length = 0; CULL.list = []; CULL.small = [];
    visitor = null; playerTag = null; showRoot = null; selected = null;
  }
  function topView(on) { if (!built || disposed) return; if (on) { camera.position.set(0, 520, -8); camera.up.set(0, 0, -1); camera.lookAt(0, 0, -8); } else camera.up.set(0, 1, 0); }

  return {
    get active() { return active; }, get keepFloor() { return keepFl; }, keepGo: (d) => keepGo(d), keepSet: (f) => keepSet(f), setActive, whenReady, spots: SINGAPORE_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, layout: LAY, surfaceAt, blocked, topView, deskView, seatList, goSeat, paintSeats: (t, m) => MH?.paint(t, m), memorialHalls: () => MH?.halls || [],
    refreshShowcase: () => refreshShowcase(true), get showSlots() { return showSlots; }, get deskMode() { return ov ? ov.mode : null; },
    renderOnly: () => { if (!built || disposed) return; skyFollow(performance.now() * 0.001); renderer.render(scene, camera); }, dispose, get disposed() { return disposed; }, get scene() { return scene; }, get camera() { return camera; }, player, get ready() { return mapReady; }, get error() { return terrainErr; },
    zoneAt, floorAt: surfaceAt, enterRoom, exitRoom, get room() { return roomIn; }, ROOMS,
    debug: () => ({ ver: C.ver, towers: LAY.towers.length, FY: LAY.FY, F: [LAY.FX, LAY.FZ, LAY.fYaw], trees: LAY.treeCount, city: LAY.cityCount || 0, snow: AMB.S.length, lotus: LAY.lotus, lotusFlowers: LAY.lotusFlowers, boats: AMB.boats.length, petals: AMB.P.length, fireflies: AMB.F.length, niches: NICHES.length, slots: showSlots.length, obs: OBS.length, circ: CIRC.length, floors: FLOORS.length, water: WATER.length }),
  };
}
