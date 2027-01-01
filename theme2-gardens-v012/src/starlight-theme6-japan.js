// 테마 6 · 일본 명소 성곽 (2026-12-11, 시안 10번)
// 태현님 요청: 테마6 일본. 시안 10 = 돌 성벽(이시가키) · 해자로 둘러싼 성곽 안에 일본 명소를 모아 넣은 구성.
// 안쪽: 가미나리몬 · 나카미세 거리(입구 · 안내데스크 · 추억 공방) → 해자 다리 → 성문 → 천수각(= 별빛 봉안당, 570칸)
//       서쪽: 오층탑 · 금각사 연못 · 천 개의 도리이 언덕 / 동쪽: 대불전 · 사슴 공원 · 대나무숲 온천
//       북쪽: 바닷가 산책로 → 바다 위 도리이 / 바깥: 성을 둘러싼 설산(눈 덮인 언덕과 산맥), 서북쪽 먼 후지산 · 벚꽃잎과 눈이 함께 흩날림
// 시간: 눈이 많이 내리는 흐린 아침 (2026-12-12 변경, 전에는 밤)
// 모두 이 파일에서 코드로 만듦 (Poly Haven CC0 질감 + 캔버스 그림 + Tripo로 직접 만든 벚나무 · 사슴 · 대불).
// 실제 상표 · 로고 · 글자 그림 없음. 좌표: x 동쪽, y 위, z 남쪽(+z = 입구 쪽). 단위 m.
// 걷기 · 카메라 · 봉안당 실내 · 안내데스크 지도 보기 · 자리 이동은 테마5와 같은 방식.
import { deskCut } from './desk-cut.js?v=20261225dk1';
import { makeVisitor, measuredCharacter } from './actors.js?v=20270102qa1';
import { HALL_RE } from './memorial-halls.js?v=20261222mf1'; import { createMemorialField } from './memorial-field.js?v=20261222nomf'; // (2026-12-22) 기억의 정원 · 별빛 등불: 포탈문 없이 테마 곳곳 등불 묶음(구역 7곳 · 자리 번호 그대로)
import { MEMORIAL_HALLS, HALL_KEEP } from './memorial-halls-data.js?v=20261222nomf';
import { createJapanExperiences, JAPAN_EXP_SPOTS, JAPAN_EXP_MAP } from './japan-exp.js?v=20261225em1';
import { createJapanShoreExperience, JP_SHORE_EXP_MAP, jpShoreBlocks } from './japan-shore-exp.js?v=20261222mh5'; // (2026-12-22) 바닷가 · 바다 위 도리이 명소 체험: 이름 조개 선반
import { createJapanYardExperiences, JP_YARD_MAP, jpYardBlocks } from './japan-yard-exp.js?v=20261226jy1'; // (2026-12-26) 성곽 체험 아홉 가지: 바닷가 말차 · 따뜻한 캔 자판기 · 시시오도시 · 겐다마 · 대나무 잠자리 · 눈토끼 · 종이학 줄 · 팽이 · 꽃보라
import { createThemeMinimap } from './theme-minimap.js?v=20261225pf1'; // (2026-12-21) 오른쪽 아래 미니맵: 추모관 7곳 · 명소 · 체험 // (2026-12-21) 추모관 사이사이 체험: 사슴 센베이 · 범종 · 도로 나가시 · 에마
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { Water } from '../vendor/jsm/objects/Water.js';
import { KEEP_ITEMS, KEEP_FLOOR_NAMES, KEEP_TXT, KEEP_AR, artistName, yearText } from './starlight-theme6-gallery.js?v=20261212g1';
import { placeProps, railing } from './real-props.js?v=20261227bf1'; // (2026-12-22) 실사 소품(벤치 · 가로등 등, Poly Haven CC0)
import { GD, GD_CELL, GD_LEN, GD_W, GD_RE, GD_NAME, GD_DESK, HALL_NAME as GD_HALL_NAME, HALLS as GD_HALLS, gdText, seats as gdPlanSeats, segInfo as gdSeg, gdWalk, gdCam, seatStand as gdStand, seatLabel as gdSeatLabel, hallName as gdHallName, whereAt as gdWhereAt } from './t6x-plan.js?v=20261231dr1'; // (2026-12-24 B안) 혼마루 어전 별빛 회랑 9,500석

export const JAPAN = {
  ver: 'v1',
  bounds: { x0: -104.2, x1: 104.2, z0: -125.4, z1: 108.4 },
  square: { x0: -32, x1: 32, z0: 46.6, z1: 104 },
  desk: { x: -24, z: 80, ry: -Math.PI / 2 },
  shop: { x: 24, z: 80, ry: Math.PI / 2 },
  burner: { x: 0, z: 70, r: 1.5 },
  pav: { w: 9, d: 6.4, base: 0.35 },
  wallH: 7, half: 2.6, para: 0.6,
  fort: { half: 18, wall: 1.2, inner: 16.8, door: 2.8, h1: 10, ceil: 7.9 }, // (2026-12-31 대표 지시 '입구도 넓혀') 정면 문 반폭 1.8 → 2.8 (3.6m → 5.6m) / (2026-12-31 대표 지시 '일본 모든 추모관 공간 키워') half 15 → 18, inner 13.8 → 16.8
  hall: { x: 0, z: -62, y: 4.8 },
  spawn: { x: 0, z: 103.5 },
};
const NICHE = { cw: 1.3, ch: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, D: 0.26, bayGap: 0.44 };
const KS = 16.8 / 13.8; // (12-31) 실내 넓힘 비율: 가운데 봉안장 · 기둥 · 참배 자리 · 등을 같이 벌림
const ISLANDS = [[-7, -6.0], [-7, 4.2], [7, -6.0], [7, 4.2]].map(([x, z]) => [x * KS, z * KS]);
const ISL = { L: 8.6, D: 0.9, H: 4.15 };
const ALTAR = { x: 0, z: -1, r: 2.1 };
const COLS_IN = [[-10.6, -10.6], [10.6, -10.6], [-10.6, 10.6], [10.6, 10.6]].map(([x, z]) => [x * KS, z * KS]);
// 천수각 위층 모양 [가로, 세로, 높이] (2~6층 · 바깥 모양과 전시관 방 크기가 같은 값을 씀)
const KEEP_TIERS = [[25, 25, 5.4], [21, 21, 5.0], [17, 17, 4.8], [13.5, 13.5, 4.6], [10.5, 9, 4.4]];

const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const langIdx = () => { try { const i = LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
const TXT = {
  fort: ['천수각 별빛 봉안당', 'Castle Keep Starlight Columbarium', '天守閣 星明かりの納骨堂', '天守阁星光灵骨堂', '天守閣星光靈骨堂', 'Columbario Estelar del Torreón', 'Columbarium étoilé du donjon', 'Sternenlicht-Kolumbarium im Burgturm', 'Nhà lưu tro Ánh sao Thiên Thủ Các'],
  desk: ['안내데스크', 'Info Desk', '案内デスク', '服务台', '服務台', 'Información', 'Accueil', 'Info-Schalter', 'Quầy thông tin'],
  shop: ['추억 공방', 'Memory Workshop', '思い出工房', '回忆工坊', '回憶工坊', 'Taller de recuerdos', 'Atelier souvenirs', 'Erinnerungswerkstatt', 'Xưởng kỷ niệm'],
  deskStaff: ['안내 직원', 'Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Guide', 'Begleiter', 'Nhân viên'],
  shopStaff: ['공방 직원', 'Workshop staff', '工房スタッフ', '工坊人员', '工坊人員', 'Personal del taller', 'Artisan', 'Werkstatt-Team', 'Nhân viên xưởng'],
};
const FAC_BTN = {
  shop: ['🧸 장난감 만들기', '🧸 Make a Toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear juguete', '🧸 Créer un jouet', '🧸 Spielzeug bauen', '🧸 Làm đồ chơi'],
  desk: ['💁 안내 받기', '💁 Get Help', '💁 案内を受ける', '💁 咨询服务', '💁 諮詢服務', '💁 Pedir ayuda', '💁 Demander de l’aide', '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
};
// 안내데스크 · 추억 공방 실내 문구 (2026-12-13)
const ROOM_TX = {
  enter_desk: ['🚪 안내데스크 들어가기', '🚪 Enter the Info Desk', '🚪 案内デスクに入る', '🚪 进入服务台', '🚪 進入服務台', '🚪 Entrar a Información', '🚪 Entrer à l’accueil', '🚪 Info-Schalter betreten', '🚪 Vào quầy thông tin'],
  enter_shop: ['🚪 추억 공방 들어가기', '🚪 Enter the Memory Workshop', '🚪 思い出工房に入る', '🚪 进入回忆工坊', '🚪 進入回憶工坊', '🚪 Entrar al taller', '🚪 Entrer dans l’atelier', '🚪 Werkstatt betreten', '🚪 Vào xưởng kỷ niệm'],
  exit: ['🚪 밖으로 나가기', '🚪 Go outside', '🚪 外に出る', '🚪 出去', '🚪 出去', '🚪 Salir', '🚪 Sortir', '🚪 Hinausgehen', '🚪 Ra ngoài'],
  indoor: ['실내', 'indoors', '室内', '室内', '室內', 'interior', 'intérieur', 'innen', 'trong nhà'],
  helloDesk: ['🏯 안내데스크에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.', '🏯 Welcome to the Info Desk. Tap the guide or the counter for help.', '🏯 案内デスクに入りました。スタッフかカウンターを押すと案内を受けられます。', '🏯 已进入服务台。点击工作人员或柜台即可获得帮助。', '🏯 已進入服務台。點擊工作人員或櫃台即可獲得協助。', '🏯 Bienvenido a Información. Toca al guía o el mostrador para recibir ayuda.', '🏯 Bienvenue à l’accueil. Touchez le guide ou le comptoir pour être aidé.', '🏯 Willkommen am Info-Schalter. Tippe auf den Begleiter oder die Theke.', '🏯 Chào mừng đến quầy thông tin. Chạm vào nhân viên hoặc quầy để được hướng dẫn.'],
  helloShop: ['🧸 추억 공방에 들어왔어요. 직원이나 작업대를 누르면 장난감을 만들 수 있어요.', '🧸 Welcome to the Memory Workshop. Tap the artisan or the workbench to make a toy.', '🧸 思い出工房に入りました。スタッフか作業台を押すとおもちゃを作れます。', '🧸 已进入回忆工坊。点击工作人员或工作台即可制作玩具。', '🧸 已進入回憶工坊。點擊工作人員或工作台即可製作玩具。', '🧸 Bienvenido al taller. Toca al artesano o la mesa de trabajo para crear un juguete.', '🧸 Bienvenue dans l’atelier. Touchez l’artisan ou l’établi pour créer un jouet.', '🧸 Willkommen in der Werkstatt. Tippe auf die Werkbank, um ein Spielzeug zu bauen.', '🧸 Chào mừng đến xưởng kỷ niệm. Chạm vào nghệ nhân hoặc bàn làm việc để làm đồ chơi.'],
};
const MSG = {
  burner: ['🔥 향로: 아이에게 마음을 담아 향을 올리는 곳이에요.', '🔥 Incense burner: offer incense and your thoughts to your pet.', '🔥 香炉:子に想いを込めてお香を上げる場所です。', '🔥 香炉：为毛孩子献上心意和香火的地方。', '🔥 香爐：為毛孩子獻上心意和香火的地方。', '🔥 Incensario: ofrece incienso y tus pensamientos a tu peque.', '🔥 Brûle-parfum : offrez de l’encens et vos pensées à votre compagnon.', '🔥 Räuchergefäß: Räucherwerk und Gedanken für dein Tier.', '🔥 Lư hương: nơi dâng hương và gửi lòng thương nhớ đến bé.'],
  star: ['🌸 별빛 벚나무: 별이 된 아이들을 기억하며 해마다 피어나는 수양 벚나무예요. 모래 물결은 아이들이 건너간 바다를 뜻해요.', '🌸 Starlight cherry: a weeping cherry that blooms every year in memory of our star pets. The raked sand waves stand for the sea they crossed.', '🌸 星明かりの桜:星になった子たちを想い、毎年咲くしだれ桜です。砂の波紋は子たちが渡った海を表しています。', '🌸 星光樱：为纪念化作星星的毛孩子而每年绽放的垂枝樱。砂纹象征它们渡过的大海。', '🌸 星光櫻：為紀念化作星星的毛孩子而每年綻放的垂枝櫻。砂紋象徵牠們渡過的大海。', '🌸 Cerezo estelar: un cerezo llorón que florece cada año en memoria de nuestras mascotas estrella. Las ondas de arena son el mar que cruzaron.', '🌸 Cerisier étoilé : un cerisier pleureur qui fleurit chaque année en mémoire de nos compagnons devenus étoiles. Les vagues de sable figurent la mer qu’ils ont traversée.', '🌸 Sternenkirsche: eine Trauerkirsche, die jedes Jahr zur Erinnerung an unsere Sternentiere blüht. Die Sandwellen stehen für das Meer, das sie überquert haben.', '🌸 Anh đào ánh sao: cây anh đào rủ nở mỗi năm để tưởng nhớ các bé đã thành sao. Sóng cát tượng trưng cho biển các bé đã đi qua.'],
  incense: ["🙏 선향을 피웠어요. 연기가 아이에게 마음을 전해 줄 거예요.","🙏 Incense lit. Let the smoke carry your heart to your pet.","🙏 お線香をあげました。煙が子に想いを届けてくれます。","🙏 已点上线香，让轻烟把心意带给毛孩子。","🙏 已點上線香，讓輕煙把心意帶給毛孩子。","🙏 Incienso encendido. Que el humo lleve tu cariño a tu mascota.","🙏 Encens allumé. Que la fumée porte votre tendresse à votre compagnon.","🙏 Räucherstäbchen angezündet. Möge der Rauch deine Gedanken zu deinem Tier tragen.","🙏 Đã thắp nhang. Làn khói sẽ gửi tấm lòng bạn đến bé."],
  orin: ["🔔 띵… 오린 소리가 조용히 퍼져요.","🔔 Ding… the orin bell rings softly.","🔔 チーン…おりんの音が静かに広がります。","🔔 叮……磬声轻轻回荡。","🔔 叮……磬聲輕輕迴盪。","🔔 Ding… la campana orin resuena suavemente.","🔔 Ding… la cloche orin résonne doucement.","🔔 Ding… die Orin-Klangschale klingt leise.","🔔 Ding… tiếng chuông orin vang khẽ."],
  offer: ["💐 헌화대: 꽃 · 맑은 물 · 아이가 좋아하던 간식을 올려 두는 곳이에요.","💐 Offering stand: flowers, fresh water and your pet’s favorite treats.","💐 献花台:花・きれいな水・子が好きだったおやつを供える場所です。","💐 献花台：摆放鲜花、清水和毛孩子爱吃的零食。","💐 獻花台：擺放鮮花、清水和毛孩子愛吃的零食。","💐 Ofrenda: flores, agua fresca y los premios favoritos de tu mascota.","💐 Offrandes : fleurs, eau fraîche et friandises préférées de votre compagnon.","💐 Opfergaben: Blumen, frisches Wasser und die Lieblingsleckerlis deines Tiers.","💐 Bàn dâng hoa: hoa, nước sạch và món ăn vặt bé yêu thích."],
  tsukubai: ["💧 쓰쿠바이: 들어가기 전에 손을 씻고 마음을 가다듬는 돌 물그릇이에요.","💧 Tsukubai: a stone basin to rinse your hands and calm your heart before entering.","💧 つくばい:入る前に手を清め、心を整える石の手水鉢です。","💧 蹲踞：进去前洗手、静心的石水钵。","💧 蹲踞：進去前洗手、靜心的石水缽。","💧 Tsukubai: una pila de piedra para lavarse las manos y serenarse antes de entrar.","💧 Tsukubai : une vasque de pierre pour se laver les mains et s’apaiser avant d’entrer.","💧 Tsukubai: ein Steinbecken, um vor dem Eintreten die Hände zu waschen und zur Ruhe zu kommen.","💧 Tsukubai: chậu đá để rửa tay và tĩnh tâm trước khi vào."],
  niche: [(n) => `🏮 ${n.label} (${n.id}) · 빈 자리`, (n) => `🏮 ${n.labelEn} (${n.id}) · Available`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空き`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Frei`, (n) => `🏮 ${n.labelEn} (${n.id}) · Còn trống`],
  showHint: ['🧸 공방에서 만든 장난감은 이 유리 진열장에 전시돼요.', '🧸 Toys made in the workshop are displayed in these glass cases.', '🧸 工房で作ったおもちゃはこのガラスケースに展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜里。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃裡。', '🧸 Los juguetes hechos en el taller se exhiben en estas vitrinas.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Glasvitrinen ausgestellt.', '🧸 Đồ chơi làm ở xưởng được trưng bày trong các tủ kính này.'],
  deer: ['🦌 사슴: 공원에서 쉬고 있는 사슴이에요. 살며시 다가가 보세요.', '🦌 Deer: resting in the park. Approach gently.', '🦌 鹿:公園で休んでいる鹿です。そっと近づいてみて。', '🦌 鹿：在公园里休息的小鹿，轻轻靠近吧。', '🦌 鹿：在公園裡休息的小鹿，輕輕靠近吧。', '🦌 Ciervo: descansa en el parque. Acércate con calma.', '🦌 Cerf : il se repose dans le parc. Approchez doucement.', '🦌 Hirsch: ruht im Park. Nähere dich sanft.', '🦌 Hươu: đang nghỉ trong công viên. Hãy nhẹ nhàng lại gần.'],
};
const WALL_KO = { W: '서쪽 벽', N: '북쪽 벽', E: '동쪽 벽', S: '남쪽 벽', I: '가운데 봉안장' };
const WALL_EN = { W: 'West wall', N: 'North wall', E: 'East wall', S: 'South wall', I: 'Center cabinets' };

// 명소 이름판 (9개 언어)
const TXT2 = {
  kaminarimon: ['가미나리몬 · 나카미세', 'Kaminarimon · Nakamise', '雷門・仲見世', '雷门 · 仲见世', '雷門 · 仲見世', 'Kaminarimon · Nakamise', 'Kaminarimon · Nakamise', 'Kaminarimon · Nakamise', 'Cổng Kaminarimon · Nakamise'],
  otemon: ['오테몬 (성문)', 'Ote Gate', '大手門', '大手门', '大手門', 'Puerta Ote', 'Porte Ote', 'Ote-Tor', 'Cổng Ote'],
  castle: ['천수각', 'Castle Keep', '天守閣', '天守阁', '天守閣', 'Torreón del castillo', 'Donjon', 'Burgturm', 'Thiên thủ các'],
  pagoda: ['오층탑', 'Five-story Pagoda', '五重塔', '五重塔', '五重塔', 'Pagoda de cinco pisos', 'Pagode à cinq étages', 'Fünfstöckige Pagode', 'Tháp năm tầng'],
  kinkaku: ['금각사', 'Golden Pavilion', '金閣寺', '金阁寺', '金閣寺', 'Pabellón Dorado', 'Pavillon d’Or', 'Goldener Pavillon', 'Chùa Vàng'],
  torii: ['천 개의 도리이', 'Thousand Torii Gates', '千本鳥居', '千本鸟居', '千本鳥居', 'Mil puertas torii', 'Mille torii', 'Tausend Torii', 'Nghìn cổng Torii'],
  daibutsu: ['대불전 · 사슴 공원', 'Great Buddha Hall · Deer Park', '大仏殿・鹿の公園', '大佛殿 · 鹿公园', '大佛殿 · 鹿公園', 'Gran Buda · Parque de ciervos', 'Grand Bouddha · Parc aux cerfs', 'Großer Buddha · Hirschpark', 'Điện Đại Phật · Công viên hươu'],
  onsen: ['대나무숲 · 온천', 'Bamboo Grove · Hot Spring', '竹林・温泉', '竹林 · 温泉', '竹林 · 溫泉', 'Bambú · Aguas termales', 'Bambouseraie · Source chaude', 'Bambushain · Heiße Quelle', 'Rừng tre · Suối nước nóng'],
  seaside: ['바닷가 · 바다 위 도리이', 'Seaside · Floating Torii', '海辺・海上の鳥居', '海边 · 海上鸟居', '海邊 · 海上鳥居', 'Costa · Torii flotante', 'Bord de mer · Torii flottant', 'Küste · Schwimmendes Torii', 'Bờ biển · Torii trên biển'],
};
const INFO = {
  kaminarimon: ['🏮 가미나리몬 · 나카미세: 커다란 붉은 등이 걸린 문을 지나면 등불이 이어진 상점 거리가 나와요.', '🏮 Kaminarimon · Nakamise: pass the gate with the giant red lantern into a lantern-lit shopping street.', '🏮 雷門・仲見世:大きな赤い提灯の門をくぐると、灯りの続く商店街です。', '🏮 雷门 · 仲见世：穿过挂着大红灯笼的门，就是灯火相连的商店街。', '🏮 雷門 · 仲見世：穿過掛著大紅燈籠的門，就是燈火相連的商店街。', '🏮 Kaminarimon · Nakamise: cruza la puerta del gran farol rojo hacia la calle de tiendas iluminada.', '🏮 Kaminarimon · Nakamise : passez la porte à la grande lanterne rouge vers la rue marchande illuminée.', '🏮 Kaminarimon · Nakamise: Durch das Tor mit der riesigen roten Laterne in die beleuchtete Ladenstraße.', '🏮 Kaminarimon · Nakamise: qua cổng có chiếc đèn lồng đỏ khổng lồ là con phố mua sắm rực đèn.'],
  otemon: ['🏯 오테몬: 돌을 쌓은 이시가키 위에 흰 망루가 걸친 성의 정문이에요. 해자 다리를 건너 성 안뜰로 들어가요.', '🏯 Ote Gate: the main castle gate, a white turret on stacked-stone walls. Cross the moat bridge into the bailey.', '🏯 大手門:石垣の上に白い櫓が渡る城の正門です。堀の橋を渡って城内へ。', '🏯 大手门：石垣上横跨白色箭楼的城门正门，过护城河桥进入城内。', '🏯 大手門：石垣上橫跨白色箭樓的城門正門，過護城河橋進入城內。', '🏯 Puerta Ote: la entrada principal, un torreón blanco sobre muros de piedra. Cruza el foso.', '🏯 Porte Ote : l’entrée principale, une tour blanche sur des murs de pierre. Traversez les douves.', '🏯 Ote-Tor: das Haupttor, ein weißer Turm auf Steinmauern. Über die Grabenbrücke hinein.', '🏯 Cổng Ote: cổng chính với tháp trắng trên tường đá. Qua cầu hào để vào thành.'],
  hall: ['🏯 천수각 별빛 봉안당: 성의 천수각 1층 안에 570개의 자리가 있어요. 돌 계단을 올라 정면 문으로 들어가 보세요.', '🏯 Castle Keep Starlight Columbarium: 570 niches on the keep’s ground floor. Climb the stone steps and enter the front door.', '🏯 天守閣 星明かりの納骨堂:天守閣の1階に570の場所があります。石段を上って正面の扉からどうぞ。', '🏯 天守阁星光灵骨堂：天守阁一层内有570个位置。登上石阶从正门进入吧。', '🏯 天守閣星光靈骨堂：天守閣一層內有570個位置。登上石階從正門進入吧。', '🏯 Columbario Estelar del Torreón: 570 nichos en la planta baja. Sube la escalinata y entra por la puerta.', '🏯 Columbarium étoilé du donjon : 570 niches au rez-de-chaussée. Montez les marches et entrez.', '🏯 Sternenlicht-Kolumbarium: 570 Nischen im Erdgeschoss des Burgturms. Die Steintreppe hinauf und hinein.', '🏯 Nhà lưu tro Ánh sao Thiên Thủ Các: 570 ô ở tầng một. Leo bậc đá và vào cửa chính.'],
  pagoda: ['🗼 오층탑: 다섯 겹 지붕이 하늘로 이어지는 붉은 탑이에요.', '🗼 Five-story Pagoda: a vermilion tower whose five roofs rise into the sky.', '🗼 五重塔:五つの屋根が空へ重なる朱塗りの塔です。', '🗼 五重塔：五重屋檐层层升向天空的朱红宝塔。', '🗼 五重塔：五重屋簷層層升向天空的朱紅寶塔。', '🗼 Pagoda de cinco pisos: una torre bermellón de cinco tejados.', '🗼 Pagode à cinq étages : une tour vermillon aux cinq toits.', '🗼 Fünfstöckige Pagode: ein zinnoberroter Turm mit fünf Dächern.', '🗼 Tháp năm tầng: ngọn tháp đỏ son với năm tầng mái.'],
  kinkaku: ['✨ 금각사: 금빛 누각이 연못에 비치는 정원이에요.', '✨ Golden Pavilion: a gold-leaf pavilion mirrored in the pond.', '✨ 金閣寺:金色の楼閣が池に映る庭園です。', '✨ 金阁寺：金色楼阁倒映在池中的庭园。', '✨ 金閣寺：金色樓閣倒映在池中的庭園。', '✨ Pabellón Dorado: un pabellón de oro reflejado en el estanque.', '✨ Pavillon d’Or : un pavillon doré reflété dans l’étang.', '✨ Goldener Pavillon: ein vergoldeter Pavillon, der sich im Teich spiegelt.', '✨ Chùa Vàng: gác vàng soi bóng xuống hồ.'],
  torii: ['⛩️ 천 개의 도리이: 붉은 도리이가 줄지어 언덕 위 작은 신사까지 이어져요.', '⛩️ Thousand Torii Gates: rows of vermilion gates wind up to a small shrine on the hill.', '⛩️ 千本鳥居:朱色の鳥居が連なり、丘の上の小さな社へ続きます。', '⛩️ 千本鸟居：朱红鸟居连绵不断，通向山丘上的小神社。', '⛩️ 千本鳥居：朱紅鳥居連綿不斷，通向山丘上的小神社。', '⛩️ Mil torii: filas de puertas bermellón suben hasta un pequeño santuario.', '⛩️ Mille torii : des rangées de portes vermillon montent vers un petit sanctuaire.', '⛩️ Tausend Torii: Reihen roter Tore führen hinauf zu einem kleinen Schrein.', '⛩️ Nghìn cổng Torii: hàng cổng đỏ uốn lên ngôi đền nhỏ trên đồi.'],
  daibutsu: ['🙏 대불전 · 사슴 공원: 커다란 목조 전각 안에 청동 대불이 앉아 있고, 앞뜰에는 사슴들이 쉬어요.', '🙏 Great Buddha Hall · Deer Park: a bronze Great Buddha sits in the wooden hall, and deer rest on the lawn.', '🙏 大仏殿・鹿の公園:木造の大殿に青銅の大仏が座り、前庭では鹿が休みます。', '🙏 大佛殿 · 鹿公园：木造大殿内端坐青铜大佛，前庭有小鹿休憩。', '🙏 大佛殿 · 鹿公園：木造大殿內端坐青銅大佛，前庭有小鹿休憩。', '🙏 Gran Buda · Parque: un Buda de bronce en el gran salón y ciervos en el césped.', '🙏 Grand Bouddha · Parc : un Bouddha de bronze dans le pavillon et des cerfs sur la pelouse.', '🙏 Großer Buddha · Hirschpark: ein Bronze-Buddha in der Halle, Hirsche auf der Wiese.', '🙏 Điện Đại Phật · Công viên hươu: tượng Phật đồng trong điện gỗ, hươu nghỉ trên bãi cỏ.'],
  onsen: ['♨️ 대나무숲 · 온천: 바람에 흔들리는 대나무숲 안에 김이 오르는 노천 온천이 있어요.', '♨️ Bamboo Grove · Hot Spring: steaming open-air baths hidden in a swaying bamboo grove.', '♨️ 竹林・温泉:風にそよぐ竹林の中に湯気の立つ露天風呂があります。', '♨️ 竹林 · 温泉：随风摇曳的竹林里有热气腾腾的露天温泉。', '♨️ 竹林 · 溫泉：隨風搖曳的竹林裡有熱氣騰騰的露天溫泉。', '♨️ Bambú · Aguas termales: baños humeantes en un bosque de bambú.', '♨️ Bambouseraie · Source chaude : des bains fumants dans les bambous.', '♨️ Bambushain · Heiße Quelle: dampfende Freiluftbäder im Bambuswald.', '♨️ Rừng tre · Suối nước nóng: bể tắm bốc hơi giữa rừng tre.'],
  seaside: ['🌊 바닷가 · 바다 위 도리이: 산책로 끝 바다 위에 붉은 도리이가 서 있고, 서쪽 멀리 후지산이 보여요.', '🌊 Seaside · Floating Torii: a vermilion torii stands in the sea, with Mount Fuji far to the west.', '🌊 海辺・海上の鳥居:海に朱色の鳥居が立ち、西の遠くに富士山が見えます。', '🌊 海边 · 海上鸟居：朱红鸟居立于海上，西边远处可见富士山。', '🌊 海邊 · 海上鳥居：朱紅鳥居立於海上，西邊遠處可見富士山。', '🌊 Costa · Torii flotante: un torii en el mar y el monte Fuji a lo lejos.', '🌊 Bord de mer · Torii flottant : un torii dans la mer, le mont Fuji au loin.', '🌊 Küste · Schwimmendes Torii: ein Torii im Meer, in der Ferne der Fuji.', '🌊 Bờ biển · Torii trên biển: cổng đỏ giữa biển, xa xa là núi Phú Sĩ.'],
};

// 텔레포트 장소 (테마6이 켜져 있을 때 goSpot). look = 바라볼 점 [x, z]
export const JAPAN_SPOTS = [
  { id: 'entry', label: '🏮 가미나리몬 · 입구', x: 0, z: 103.5, look: [0, 60] },
  { id: 'desk', label: '💁 안내데스크', x: -19.6, z: 80, look: [-24, 80] },
  { id: 'shop', label: '🧸 추억 공방', x: 19.6, z: 80, look: [24, 80] },
  { id: 'otemon', label: '🏯 오테몬 (성문)', x: 0, z: 53, look: [0, 30] },
  { id: 'castle', label: '🏯 천수각 봉안당 앞', x: 0, z: -22, look: [0, -62] },
  { id: 'ossuary', label: '🕯️ 천수각 봉안당 (실내)', fort: 'in' },
  { id: 'goten', label: '🏯 혼마루 어전 별빛 회랑', fort: 'gd', x: GD.x, z: GD.z - 3, look: [GD.x, GD.z - 20] }, // (2026-12-24 B안) 지도 밖 어전: goSpot 에서 따로 처리
  { id: 'pagoda', label: '🗼 오층탑', x: -27, z: -45, look: [-27, -60] },
  { id: 'kinkaku', label: '✨ 금각사', x: -24, z: 17.5, look: [-21, -8] },
  { id: 'torii', label: '⛩️ 천 개의 도리이', x: 26, z: -33, look: [26, -50] },
  { id: 'daibutsu', label: '🙏 대불전 · 사슴 공원', x: 21, z: 4, look: [21, -18] },
  { id: 'onsen', label: '♨️ 대나무숲 · 온천', x: -11, z: -88, look: [-20.5, -91.6] },
  { id: 'seaside', label: '🌊 바닷가 · 바다 위 도리이', x: 22, z: -114, look: [24, -176] },
];

export function createJapanCastle({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '6층', nickname = null, onFacility = () => {}, onSeat = () => false }) {
  const C = JAPAN, FT = C.fort;
  let built = false, active = false, scene, camera, visitor = null, sun = null, hemi = null, prevR = null, saved = null, playerTag = null;
  let disposed = false, envRT = null; // dispose() 뒤 true · 환경맵 렌더 타깃 (2026-12-15)
  const MOB = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || Math.min(screen.width || 9999, screen.height || 9999) < 700; // 휴대폰 · 태블릿
  let mapReady = false, holdRender = false, terrainErr = null;
  const player = { x: C.spawn.x, y: 0, z: C.spawn.z };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const R = 0.32;
  // 안내데스크 · 추억 공방 실내 (2026-12-13)
  const ROOM_Y = -60; let inRoom = null, roomScene = null, roomBar = null;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; LM.itemError = (u) => { lmDone++; console.warn('[theme6] load fail', u); }; }
  const texUrl5 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/tex/${f}?v=2`;
  const texUrl3 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  const jpUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme6/${f}?v=2`;
  const pickables = [];
  let MH = null; // 별빛 추모관 7곳 (memorial-halls.js)
  let JX = null, JSH = null, JY = null, jyHid = false, jxDraco = null, MINI = null; // JSH: 바닷가 조개 선반 (japan-shore-exp.js)
  // 종루: 제안 자리(37, -1)는 사슴 공원 동쪽 성벽(x 33~35) 바깥이라 공원 안 동쪽 끝(29.6, -2.6)으로 옮김 (당목 쪽이 서쪽 공원을 봄)
  const JXS = { ...JAPAN_EXP_SPOTS, bell: { x: 29.6, z: -2.6, ry: Math.PI } }, JX_MAP = JAPAN_EXP_MAP.map((e) => (e.id === 'bell' ? { ...e, x: JXS.bell.x, z: JXS.bell.z } : e)); // 체험 묶음 (japan-exp.js) · 실사 모델 Draco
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
    // (2026-12-14 물 실사) 해자 · 바다 · 바깥 해자 · 쓰쿠바이: 어둡고 깊은 물색 + 프레넬 반사(구운 환경맵) + 절차 노멀맵 2겹 + 얕은 곳 바닥 비침 · 코스틱
    M.water = waterMatJP();
    M.basin = new T.MeshStandardMaterial({ color: 0x1c2a2c, roughness: 1 });
    M.city = cityMat();
    M.cityGround = new T.MeshStandardMaterial({ color: 0x4c4744, roughness: 1 });
    M.pearl = new T.MeshStandardMaterial({ color: 0xc8508a, metalness: 0.55, roughness: 0.22, emissive: 0x8a1c4a, emissiveIntensity: 0.75 });
    M.concrete = new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.6, metalness: 0.1 });
    M.iron = new T.MeshStandardMaterial({ color: 0x22262a, roughness: 0.5, metalness: 0.6 });
    M.rock = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
  }
  // ---------- 물 재질 (2026-12-14 태현님 요청: 물 그래픽 실사) ----------
  // 실시간 반사 카메라 없이: 반사 = 장면 환경맵(시작할 때 한 번 구움, PBR 프레넬), 잔물결 = 절차 노멀맵(256px) 2겹 스크롤
  // 몸 색 = 굴절 광선이 바닥까지 가는 길이로 흡수(빨강이 먼저 사라짐) → 얕은 곳은 바닥 돌 · 코스틱이 비치고 깊은 곳은 짙은 청록 · 검정
  // 자체 발광 없음. 깊이는 수면 높이로 구분: 쓰쿠바이(높은 곳) 0.22m · 성 안 해자 1.3m · 바다/바깥 해자 깊음 · 온천은 뿌연 물(0.9m)
  function waterNormTex() {
    if (waterNormTex.t) return waterNormTex.t;
    const N = 256, H = new Float32Array(N * N), W = []; let sd = 911; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) { const f = 1 + i * 0.32, a = r() * Math.PI * 2, kx = Math.round(Math.cos(a) * f), ky = Math.round(Math.sin(a) * f); if (!kx && !ky) continue; W.push([kx, ky, r() * 6.283, 1 / Math.pow(Math.hypot(kx, ky), 1.25)]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0; for (const [kx, ky, ph, am] of W) h += am * Math.sin((6.2832 * (kx * x + ky * y)) / N + ph); H[y * N + x] = h; }
    let mx = 1e-6; const G = new Float32Array(N * N * 2);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = H[y * N + ((x + 1) % N)] - H[y * N + ((x + N - 1) % N)], dy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]; G[(y * N + x) * 2] = dx; G[(y * N + x) * 2 + 1] = dy; mx = Math.max(mx, Math.abs(dx), Math.abs(dy)); }
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = N; const g = cv2.getContext('2d'), im = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { const nx = -G[i * 2] / mx * 0.9, ny = -G[i * 2 + 1] / mx * 0.9, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); im.data[i * 4] = (nx * 0.5 + 0.5) * 255; im.data[i * 4 + 1] = (ny * 0.5 + 0.5) * 255; im.data[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(cv2); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true;
    return (waterNormTex.t = t);
  }
  function waterMatJP(o = {}) {
    const on = !!o.onsen;
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: on ? 0.16 : 0.05, metalness: 0, envMapIntensity: on ? 0.9 : 1.45 });
    const wn = waterNormTex(); m.userData.texs = [wn]; // dispose()가 셰이더 안 텍스처도 해제하게
    m.customProgramCacheKey = () => (on ? 't6-water-onsen' : 't6-water');
    m.onBeforeCompile = (s) => {
      s.uniforms.tWN = { value: wn }; s.uniforms.wT = WT;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tWN;uniform float wT;varying vec3 vWP;
float wCaus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){float fi=float(i);q+=vec2(sin(q.y*1.3+t*.55+fi*1.7),cos(q.x*1.2-t*.47+fi*2.3))*.55;c+=abs(sin(q.x*1.9)*sin(q.y*2.1));}c/=3.;return smoothstep(.55,.95,1.-c);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 V=normalize(cameraPosition-vWP);float cv=clamp(V.y,.02,1.);
  float D=${on ? '0.9' : 'vWP.y>2.?0.22:(vWP.y<-.75?40.:1.3)'};
  float ct=sqrt(clamp(1.-(1.-cv*cv)/1.77,.0,1.));float tn=sqrt(max(0.,1.-ct*ct))/max(ct,.18);
  vec2 hd=V.xz/max(length(V.xz),1e-4);vec2 bed=vWP.xz-hd*D*tn;
  float L=D/max(ct,.18);
  float ca=wCaus(bed*${on ? '1.1' : '0.85'},wT)*exp(-D*.9);
  vec3 bedC=(vWP.y>2.?vec3(.07,.07,.065):vec3(.15,.14,.11))*(.8+ca*1.1);
  vec3 ab=${on ? 'vec3(2.0,1.55,1.65)' : 'vec3(1.05,.5,.4)'};
  vec3 tr=exp(-ab*L*.6);
  vec3 deepC=${on ? 'vec3(.17,.22,.2)' : 'vec3(.005,.02,.024)'};
  diffuseColor.rgb=bedC*tr+deepC*(1.-tr);
}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  float wd=length(vWP-cameraPosition);
  vec2 uA=vWP.xz/6.5+vec2(wT*.017,wT*.011),uB=vWP.xz/2.1+vec2(-wT*.024,wT*.019);
  vec3 nA=texture2D(tWN,uA).rgb*2.-1.,nB=texture2D(tWN,uB).rgb*2.-1.;
  float k=mix(.24,.05,smoothstep(12.,220.,wd))*${on ? '.45' : '1.'};
  vec2 dn=(nA.xy+nB.xy*.65)*k;
  vec3 nw=normalize(vec3(dn.x,1.,dn.y));
  normal=normalize((viewMatrix*vec4(nw,0.)).xyz);
}`);
    };
    return m;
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
  const FOG = 0x9599a2; // 하늘 지평선 색과 같은 눈안개
  const SKY_LAT = 40 * Math.PI / 180, STAR_PH0 = 2.2;
  let moonMesh = null;
  function skyTex(file) { const tx = new T.TextureLoader(LM).load(`${assetBase}theme5/${file}?v=1`); tx.colorSpace = T.SRGBColorSpace; return tx; }
  function sky() {
    const lowRes = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || Math.min(screen.width || 9999, screen.height || 9999) < 700;
    const st = null, pc = null; void lowRes;
    const geo = new T.SphereGeometry(3400, 48, 24);
    const mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { moonDir: { value: MOON_DIR }, time: { value: 0 }, stars: { value: st }, pole: { value: pc }, capR: { value: 32 * Math.PI / 180 }, cA: { value: Math.sin(SKY_LAT) }, sA: { value: Math.cos(SKY_LAT) }, ph: { value: STAR_PH0 }, gain: { value: lowRes ? 2.1 : 1.8 }, boost: { value: 1 } },
      vertexShader: 'varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform vec3 moonDir;uniform float time,cA,sA,ph,gain,boost,capR;uniform sampler2D stars,pole;varying vec3 vDir;
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
        void main(){vec3 d=normalize(vDir);float h=d.y;
          vec3 zen=vec3(.15,.17,.21),mid=vec3(.22,.24,.29),hor=vec3(.3,.32,.36);
          vec3 col=mix(hor,mid,smoothstep(0.,.25,h));col=mix(col,zen,smoothstep(.2,.85,h));
          float md=max(dot(d,moonDir),0.);
          col+=vec3(.16,.14,.11)*pow(md,8.)+vec3(.06,.055,.045)*pow(md,2.);
          vec2 q=d.xz/(max(h,0.)+.2)*1.1+vec2(time*.006,time*.002);
          float n=fbm(q)*.75+fbm(q*2.7)*.35;
          col*=mix(1.,.8,smoothstep(.45,.95,n)*smoothstep(.02,.2,h));
          col=mix(col,hor,1.-smoothstep(0.,.1,h));
          if(h<0.)col=hor;
          gl_FragColor=vec4(col*boost,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 't5-sky'; scene.add(m);
    return m;
  }
  function skyFollow(t) {
    if (skyMesh) { skyMesh.material.uniforms.time.value = t; skyMesh.material.uniforms.ph.value = STAR_PH0 + t * 0.0004; }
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
    const g = loadTex(texUrl3('grass-color.jpg'), 1), d = loadTex(texUrl3('dirt-color.jpg'), 1), r = loadTex(texUrl5('gw-rock-color.jpg'), 1); mat.userData.texs = [g, d, r];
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
          hCol=mix(hCol,snowC,clamp(sCov*(1.-hForest*hCan*.4),0.,1.));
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
    const g = loadTex(texUrl3('grass-color.jpg'), 1), r = loadTex(texUrl5('gw-rock-color.jpg'), 1); mat.userData.texs = [g, r];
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
          diffuseColor.rgb=mix(diffuseColor.rgb,snowG,sC*.96);`);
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
    const rl = opt.ridge ?? Math.max(0, w - d), lift = opt.lift ?? Math.min(w, d) * 0.07, tMax = opt.tMax ?? 1, seg = opt.seg ?? 8, segU = 12;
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
    // (2026-12-13 마감) 내림마루 · 용마루 덮개: 네 비탈이 만나는 모서리 선이 갈라져 보이던 것을 반원 기와 마루로 덮음 (지붕 면과 같은 식을 따라감)
    if (opt.caps !== false) {
      const rr = Math.max(0.035, Math.min(0.2, Math.min(w, d) * 0.018)), A = 7, cap = (fn, t0, t1, n, r) => {
        const b0 = pos.length / 3; let len = 0, prev = null;
        for (let i = 0; i <= n; i++) {
          const t = t0 + (t1 - t0) * i / n, c = fn(t), ca0 = fn(Math.max(0, t - 2e-3)), cb0 = fn(Math.min(1, t + 2e-3));
          let tx = cb0[0] - ca0[0], ty = cb0[1] - ca0[1], tz = cb0[2] - ca0[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
          let ux = -ty * tx, uy = 1 - ty * ty, uz = -ty * tz; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
          const sx = ty * uz - tz * uy, sy = tz * ux - tx * uz, sz = tx * uy - ty * ux;
          if (prev) len += Math.hypot(c[0] - prev[0], c[1] - prev[1], c[2] - prev[2]); prev = c;
          for (let k = 0; k <= A; k++) { const an = -Math.PI / 4 + (Math.PI * 1.5) * k / A, ca = Math.cos(an) * r, sa = Math.sin(an) * r; pos.push(c[0] + sx * ca + ux * sa, c[1] + sy * ca + uy * sa + r * 0.25, c[2] + sz * ca + uz * sa); uv.push(len / 1.1, k / A * 0.35); }
        }
        for (let i = 0; i < n; i++) for (let k = 0; k < A; k++) { const p = b0 + i * (A + 1) + k, q = p + A + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
      };
      const yAt = (t) => h * Math.pow(t, 1.65) + lift * Math.pow(1 - t, 2);
      for (const [ex, ez, rx] of [[-w / 2, d / 2, -rl / 2], [w / 2, d / 2, rl / 2], [w / 2, -d / 2, rl / 2], [-w / 2, -d / 2, -rl / 2]])
        cap((t) => [ex + (rx - ex) * t, yAt(t), ez - ez * t], 0.03, tMax, Math.max(6, seg + 2), rr);
      if (tMax >= 1 && rl > 0.05) cap((t) => [-rl / 2 + rl * t, h, 0], 0, 1, Math.max(2, Math.round(rl / 0.8)), rr * 1.25);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g.toNonIndexed();
  }
  // 처마 두께: 지붕 바깥 테두리(t = 0) 선을 따라 아래로 내려오는 띠 (roofGeo와 같은 식) → 지붕이 종이처럼 얇아 보이지 않게 (2026-12-11)
  function eaveGeo(w, d, opt = {}, th = 0.5, y0 = 0) {
    const lift = opt.lift ?? Math.min(w, d) * 0.07, segU = 16, P = [], N = [], U = [];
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
    list.push({ geo: roofGeo(w, d, h, { ...opt, caps: false }), x, y: y - th, z, ry, mat: soff });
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
    const ch = 3.25, top = Y + b + ch;
    const colX = [-pw / 2 + 0.3, -pw / 6, pw / 6, pw / 2 - 0.3], colZ = [-pd / 2 + 0.3, pd / 2 - 0.3];
    // 기둥 · 보 · 지붕(껍데기)은 따로 모아 둠: Tripo 정자 모델이 오면 숨김 (pavModels)
    const PS = { red: new GB(1.2), gold: new GB(1), danc: new GB(4), dark: new GB(2.4), roofs: [], circ: [] }; pavShells[kind] = PS;
    for (const x of colX) for (const z of colZ) { bx(PS.red, x, z, tX, 0.3, 0.3, ch, Y + b); bx(PS.gold, x, z, tX, 0.42, 0.42, 0.14, Y + b); const [wx, wz] = L(x, z); circ(wx, wz, 0.24, top + 0.4); PS.circ.push(CIRC[CIRC.length - 1]); }
    for (const z of colZ) { bx(PS.red, 0, z, tX, pw - 0.2, 0.26, 0.42, top - 0.42); bx(PS.danc, 0, z, tX, pw - 0.2, 0.3, 0.2, top - 0.62); bx(PS.gold, 0, z, tX, pw - 0.2, 0.28, 0.08, top - 0.5); }
    for (const x of [colX[0], colX[3]]) bx(PS.red, x, 0, tZ, pd - 0.2, 0.26, 0.42, top - 0.42);
    bx(PS.dark, 0, 0, tX, pw + 0.4, pd + 0.4, 0.25, top);
    PS.roofs.push({ geo: roofGeo(pw + 2.8, pd + 2.6, 2.7, { ridge: pw - pd + 1.6, lift: 0.75 }), x: cx, y: top + 0.25, z: cz, ry, mat: 'roofG' });
    obsL(-pw / 2 - 1.4, pw / 2 + 1.4, -pd / 2 - 1.3, pd / 2 + 1.3, 1e9, top - 0.2);
    PS.plaque = plaque(G, TXT[kind], 0, b + ch - 0.05 - 0.38, -pd / 2 + 0.12, Math.PI, 2.6, { w: 1024, h: 300, bg: kind === 'desk' ? '#2a2350' : '#3d1d1a' }); PS.G = G;
    const hitBox = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); G.add(m); pickables.push({ mesh: m, kind }); };
    const staff = (color, x, z, lab) => {
      try { const st = measuredCharacter(1.65 * 0.9, color); G.add(st.g); st.place(x, b, z); st.update?.(0, 0, 0, 0); G.updateMatrixWorld(true); st.anchorFeet?.(Y + b); st.g.rotation.y = Math.PI; st.g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); staffList.push(st); } catch (e) { console.warn('[theme6] staff', e); }
    };
    // (2026-12-13 태현님 요청) 직원 · 카운터 · 진열장은 실내(ROOMS)로 옮김. 바깥 정자는 들어가는 건물: 앞면을 쇼지 미닫이로 막고
    // 가운데 문에 쪽빛 노렌 + 신발 벗는 돌. 문 앞까지 걸어오거나 정자를 누르면 실내로 들어감
    {
      // (2026-12-13 마감) 앞면 너비를 모델 벽 · 기둥 안쪽에 맞춤 (안내데스크 모델 기둥 ±3.76, 공방 벽 ±4.25) → 옆으로 삐져나온 끝 없앰
      const hw = kind === 'desk' ? 3.66 : 4.2, eaveY = kind === 'desk' ? 3.78 : 3.98;
      // 공방 모델은 앞 벽면(-2.92)에 파란 띠 · 거친 회벽이 있어 앞면을 그 앞(-3.0)으로 내어 덮음
      const fz = kind === 'desk' ? -pd / 2 + 0.36 : -3.0, x0 = -hw, x1 = hw, sh = 2.3, n = 6, pwid = (x1 - x0) / n;
      const shT = canvasTex(256, 512, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(1, '#f3e1b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = '#7a5434'; const fw = 12; g.fillRect(0, 0, fw, h); g.fillRect(w - fw, 0, fw, h); g.fillRect(0, 0, w, fw); g.fillRect(0, h - 46, w, 46);
        g.fillStyle = '#9a7048'; for (let c = 1; c < 3; c++) g.fillRect(c * w / 3 - 2, 0, 4, h - 46); for (let r = 1; r < 6; r++) g.fillRect(0, r * (h - 46) / 6 - 2, w, 4);
      });
      const shM = new T.MeshStandardMaterial({ map: shT, emissiveMap: shT, emissive: 0xffd9a0, emissiveIntensity: 0.42, roughness: 0.9 });
      const frM = new T.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.55 });
      const nrT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#1f3557'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(240,240,250,.8)'; g.lineWidth = 3; for (let row = 0; row < 3; row++) for (let x = -20; x < w + 40; x += 40) { const y = h - 10 - row * 20; for (const r of [18, 12, 6]) { g.beginPath(); g.arc(x + (row % 2) * 20, y, r, Math.PI, 0); g.stroke(); } } g.fillStyle = '#16263f'; g.fillRect(0, 0, w, 22); });
      const add = (o, lx, y, lz, ry = 0) => { const [x, z] = [lx, lz]; o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
      // G 는 (cx, cz)에 ry 로 돌려 둔 묶음 → 지역 좌표 그대로 씀 (앞 = 지역 -z, 판의 앞면이 -z 를 보게 PI)
      for (let i = 0; i < n; i++) { const u = x0 + (i + 0.5) * pwid; add(new T.Mesh(new T.PlaneGeometry(pwid - 0.03, sh), shM), u, b + 0.06 + sh / 2, fz, Math.PI); }
      add(new T.Mesh(new T.BoxGeometry(x1 - x0 + 0.1, 0.07, 0.12), frM), 0, b + 0.035, fz); // 문지방
      add(new T.Mesh(new T.BoxGeometry(x1 - x0 + 0.1, 0.12, 0.14), frM), 0, b + 0.06 + sh + 0.06, fz); // 상인방
      for (let i = 0; i <= n; i++) add(new T.Mesh(new T.BoxGeometry(0.05, sh, 0.06), frM), x0 + i * pwid, b + 0.06 + sh / 2, fz - 0.02);
      // 란마 (상인방 위 격자 판)
      { const rt = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#f3e1b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4428'; g.lineWidth = 4; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.strokeRect(2, 2, w - 4, h - 4); });
        const rm = new T.MeshStandardMaterial({ map: rt, emissiveMap: rt, emissive: 0xffd9a0, emissiveIntensity: 0.35, roughness: 0.9 });
        add(new T.Mesh(new T.PlaneGeometry(x1 - x0, 0.42), rm), 0, b + 0.06 + sh + 0.12 + 0.21, fz, Math.PI); }
      // 란마 위 ~ 처마 밑 틈 막기: 회벽 머리벽 + 아래 나게시(검은 띠) — 정자 속 빈 곳이 보이지 않게
      { const ry0 = b + 0.06 + sh + 0.12 + 0.42, hh = eaveY - ry0 + (kind === 'desk' ? 0.25 : 0.4);
        const pl = new T.MeshStandardMaterial({ color: kind === 'desk' ? 0xe9dfcc : 0xf3efe6, roughness: 0.92 });
        add(new T.Mesh(new T.BoxGeometry(x1 - x0 + 0.1, hh, 0.08), pl), 0, ry0 + hh / 2, fz + 0.06);
        add(new T.Mesh(new T.BoxGeometry(x1 - x0 + 0.14, 0.1, 0.12), frM), 0, ry0 + 0.03, fz + 0.01);
        // 양 끝 기둥: 바닥 ~ 처마 밑까지 (앞면 끝 마감)
        for (const s of [-1, 1]) add(new T.Mesh(new T.BoxGeometry(0.16, eaveY + 0.2 - b, 0.2), frM), s * (hw + 0.03), b + (eaveY + 0.2 - b) / 2, fz + 0.01); // (2027-01-02 점검) 깊이 0.18 은 뒷면이 머리벽 뒷면(fz+0.10)과 같은 면이라 깜빡 → 0.2
      }
      // 가운데 문: 노렌 3폭 (가운데 두 장 쇼지 앞)
      for (let k = 0; k < 3; k++) { const t = nrT.clone(); t.needsUpdate = true; t.repeat.set(1 / 3, 1); t.offset.x = k / 3; const m = new T.MeshStandardMaterial({ map: t, roughness: 0.95, side: T.DoubleSide }); add(new T.Mesh(new T.PlaneGeometry(0.56, 1.0), m), -0.58 + k * 0.58, b + 0.06 + sh - 0.5, fz - 0.14, Math.PI); }
      add(new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.9, 8), frM), 0, b + 0.06 + sh - 0.01, fz - 0.14).rotation.z = Math.PI / 2;
      // (2026-12-16 마감) 신발 벗는 돌이 기단 끝에서 반쯤 밖으로 나가 바닥 위 33cm에 떠 있었음 → 기단 앞 땅 위에 앉힌 디딤돌(높이 20cm)로
      add(new T.Mesh(new T.BoxGeometry(1.5, 0.2, 0.62), new T.MeshStandardMaterial({ color: 0x8a8580, roughness: 0.9 })), 0, 0.1, -pd / 2 - 0.3 - 0.31);
      // 정자 안은 막음 (문 앞까지만)
      obsL(-pw / 2 - 0.2, pw / 2 + 0.2, fz - 0.21, pd / 2 + 0.2, top + 0.2);
      hitBox(pw - 0.6, 2.8, 0.6, 0, b + 1.4, fz - 0.2);
      hitBox(pw, 3.0, pd - 0.8, 0, b + 1.5, 0.3);
    }
    return G;
  }
  // ================= v2 세계: 공통 도우미 =================
  const ISLES = []; // (2026-12-16 마감) 연못 섬: 바깥 땅 격자가 섬 둘레 밖으로 삐져나오지 않게 compoundGround 에서 잘라냄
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
      ISLES.push([ix, iz, ir]);
      // (2026-12-16 마감) 섬 돌벽 윗끝이 돌 띠(0.04)를 1cm 뚫고 올라와 줄이 보였음 → 돌 띠 바깥 가장자리(ir + 0.05)에 맞추고 띠 아래(0.035)에서 끝냄
      const cg = new T.CylinderGeometry(ir + 0.05, ir + 0.05, depth + 0.485, 40, 1, true); const cm = meshAdd(cg, M.stone, ix, lvl - depth + (depth + 0.485) / 2, iz, scene, false); void cm;
      const top = new T.CircleGeometry(ir, 40); top.rotateX(-Math.PI / 2); meshAdd(top, terrainMat || (terrainMat = terrainMaterial(true)), ix, 0.0, iz, scene, false).geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(top.attributes.position.count).fill(0).flatMap(() => [0.36, 0.46, 0.22]), 3));
      const rg = new T.RingGeometry(ir - 1.3, ir + 0.05, 40); rg.rotateX(-Math.PI / 2); const uv = rg.attributes.uv, ps = rg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 4.8, ps.getZ(i) / 4.8); meshAdd(rg, M.granite, ix, 0.04, iz, scene, false);
    }
    return addWater({ pts, isl: o.isl, y: lvl });
  }
  // 이름판 기둥 + 누르면 설명
  // 안내 표지판: 일본 고찰(高札) 모양 (2026-12-11 태현님 요청: 중국 테마 붉은 · 금 간판과 다르게)
  // (2026-12-22 태현님 요청 '테마마다 그 테마 분위기로 고급스럽게') 검은 옻칠 기둥 · 테 + 금 장식 쇠(기둥 머리 · 이음 띠 · 가사기 끝 · 용마루 끝), 옹이 없는 히노키 판에 금 모서리 쇠 · 먹 글씨 · 붉은 낙관, 위에 작은 기와 지붕
  //  금 장식은 테마 공용 금 묶음(goldB), 판 테 · 용마루는 기둥 덩어리에 합쳐 표지판마다 그리기 2번(예전 8번)
  let signMats = null;
  // 나무 수관이 들어오면 안 되는 곳 [x0, x1, z0, z1, 높이] (표지판 등)
  const TREE_BLOCK = [];
  function signMatsGet() {
    if (signMats) return signMats;
    signMats = { post: new T.MeshStandardMaterial({ color: 0x17110d, roughness: 0.3, metalness: 0.05 }) }; // 검은 옻칠
    return signMats;
  }
  function signBoardTex(textArr) {
    return canvasTex(1024, 300, (g, w, h) => {
      const txt = textArr[langIdx()] || textArr[0];
      let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      // 옹이 없는 히노키 판 (곧은 결)
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#ecd8b2'); bg.addColorStop(0.5, '#dfc59a'); bg.addColorStop(1, '#d1b386'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) { const y = r() * h; g.strokeStyle = 'rgba(120,80,40,' + (0.03 + r() * 0.06) + ')'; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.004 + i) * 2.5); g.stroke(); }
      const vg = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,40,15,.28)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      // 안쪽 금 줄 + 네 귀 금 모서리 쇠(못 2개)
      const gold = g.createLinearGradient(0, 0, w, h); gold.addColorStop(0, '#f7dd94'); gold.addColorStop(0.5, '#c9973e'); gold.addColorStop(1, '#f0cf78');
      g.strokeStyle = gold; g.lineWidth = 2.5; g.strokeRect(16, 16, w - 32, h - 32);
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        g.save(); g.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h); g.scale(sx, sy);
        g.fillStyle = gold; g.beginPath(); g.moveTo(0, 0); g.lineTo(86, 0); g.lineTo(86, 12); g.quadraticCurveTo(46, 14, 30, 30); g.quadraticCurveTo(14, 46, 12, 86); g.lineTo(0, 86); g.closePath(); g.fill(); g.strokeStyle = 'rgba(85,50,12,.9)'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(90,55,15,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(80, 6); g.quadraticCurveTo(40, 8, 24, 24); g.quadraticCurveTo(8, 40, 6, 80); g.stroke();
        g.fillStyle = 'rgba(70,40,10,.85)'; for (const [px, py] of [[50, 6], [6, 50]]) { g.beginPath(); g.arc(px, py, 3.2, 0, 7); g.fill(); }
        g.restore();
      }
      // 먹 글씨 (붓글씨 느낌 명조체) + 붉은 낙관
      const fam = '"Nanum Myeongjo", "Noto Serif KR", "Noto Serif JP", "Batang", "Yu Mincho", serif';
      let fs = h * 0.44; g.font = '800 ' + fs + 'px ' + fam; while (g.measureText(txt).width > w * 0.8 && fs > 18) { fs -= 2; g.font = '800 ' + fs + 'px ' + fam; }
      const tw = g.measureText(txt).width;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(20,14,10,.18)'; g.fillText(txt, w / 2 + 2, h / 2 + 4);
      g.fillStyle = '#18100a'; g.fillText(txt, w / 2, h / 2 + 2);
      const ss = Math.min(52, fs * 0.4), sx0 = w / 2 + tw / 2 + 22;
      if (sx0 + ss < w - 96) { g.fillStyle = '#b8261b'; g.fillRect(sx0, h / 2 + fs * 0.3 - ss, ss, ss); g.strokeStyle = '#f4e2cc'; g.lineWidth = 2; g.strokeRect(sx0 + 4, h / 2 + fs * 0.3 - ss + 4, ss - 8, ss - 8); g.beginPath(); g.moveTo(sx0 + ss / 2, h / 2 + fs * 0.3 - ss + 8); g.lineTo(sx0 + ss / 2, h / 2 + fs * 0.3 - 8); g.moveTo(sx0 + 9, h / 2 + fs * 0.3 - ss * 0.62); g.lineTo(sx0 + ss - 9, h / 2 + fs * 0.3 - ss * 0.62); g.stroke(); }
    });
  }
  function signPost(x, z, ry, key) {
    if (XF.on) { XF.signs.push([x, z, ry, key]); return; }
    const SM = signMatsGet(), t = [Math.cos(ry), -Math.sin(ry)], BW = 2.6, BH = BW * 300 / 1024, BY = 2.05, PX = BW / 2 + 0.16;
    const at = (a) => [x + t[0] * a, 0, z + t[1] * a];
    const G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ry; G.name = 't6-sign'; scene.add(G);
    // 기둥 · 판 테 · 가로대 · 가사기 · 용마루 (지역 좌표, 검은 옻칠 한 덩어리)
    const parts = [], bx = (w, h, d, px, py, pz) => { const b = new T.BoxGeometry(w, h, d); b.translate(px, py, pz); parts.push(b.index ? b.toNonIndexed() : b); };
    for (const s of [-1, 1]) bx(0.17, 2.95, 0.17, s * PX, 1.475, 0);
    bx(BW + 0.12, 0.08, 0.16, 0, BY + BH / 2 + 0.04, 0); bx(BW + 0.12, 0.08, 0.16, 0, BY - BH / 2 - 0.04, 0);
    bx(BW + 0.7, 0.1, 0.2, 0, 2.78, 0); bx(BW + 0.32, 0.09, 0.12, 0, 1.25, 0);
    bx(BW, BH, 0.05, 0, BY, 0); bx(BW + 0.1, 0.09, 0.12, 0, 3.2, 0);
    const wm = new T.Mesh(mergeSimple(parts), SM.post); wm.castShadow = true; wm.receiveShadow = true; G.add(wm);
    // 금 장식 쇠: 기둥 머리 · 이음 띠 3곳 · 가사기 끝 · 용마루 끝
    for (const s of [-1, 1]) {
      const c = at(s * PX);
      goldB.box(c, t, 0.21, 0.21, 0.06, 2.95);
      for (const yy of [BY + BH / 2 + 0.04, BY - BH / 2 - 0.04, 1.25]) goldB.box(c, t, 0.19, 0.19, 0.04, yy - 0.02);
      goldB.box(at(s * (BW / 2 + 0.36)), t, 0.03, 0.22, 0.12, 2.72);
      goldB.box(at(s * (BW / 2 + 0.06)), t, 0.05, 0.14, 0.13, 3.15);
    }
    // 판 (앞뒤 한 덩어리, 뒤에서도 글자가 바로 읽힘)
    const tx = signBoardTex(TXT2[key]); LANG_REDRAW.push(tx.userData.redraw); tx.anisotropy = 8;
    const bm = new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.7 });
    const fr = new T.PlaneGeometry(BW - 0.02, BH - 0.02).toNonIndexed(), bk = new T.PlaneGeometry(BW - 0.02, BH - 0.02).toNonIndexed(); fr.translate(0, 0, 0.029); bk.rotateY(Math.PI); bk.translate(0, 0, -0.029);
    const bg = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const A = fr.attributes[k].array, B = bk.attributes[k].array, C = new Float32Array(A.length + B.length); C.set(A); C.set(B, A.length); bg.setAttribute(k, new T.BufferAttribute(C, fr.attributes[k].itemSize)); }
    const bd = new T.Mesh(bg, bm); bd.position.y = BY; G.add(bd);
    // 작은 기와 지붕
    roofParts.push({ geo: roofGeo(BW + 1.0, 0.95, 0.34, { lift: 0.1, seg: 3 }), x, y: 2.84, z, ry, mat: 'roofK' });
    // 돌 받침
    for (const s of [-1, 1]) stoneB.box(at(s * PX), t, 0.36, 0.36, 0.22, 0);
    pickables.push({ mesh: bd, kind: 'info', key });
    { const hx = BW / 2 + 0.35, hz = 0.45, c = Math.abs(Math.cos(ry)), sN = Math.abs(Math.sin(ry)), ex = hx * c + hz * sN, ez = hx * sN + hz * c; TREE_BLOCK.push([x - ex, x + ex, z - ez, z + ez, 3.4]); }
    circ(x - t[0] * PX, z - t[1] * PX, 0.22, 3); circ(x + t[0] * PX, z + t[1] * PX, 0.22, 3);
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
  // (2026-12-22) 추모관 금빛 대문 앞(문 가운데서 옆 5.5m, 뒤 4m ~ 앞 9m)은 나무를 두지 않는 자리: 천수각 · 오층탑 대문을 벚나무가 뚫던 것 고침
  const MH_KEEP = (x, z) => HALL_KEEP.JP.some(([dx, dz, ry]) => { const ax = x - dx, az = z - dz, u = ax * Math.cos(ry) - az * Math.sin(ry), w = ax * Math.sin(ry) + az * Math.cos(ry); return Math.abs(u) < 5.5 && w > -4 && w < 9; });
  const XF = { on: false, signs: [] };
  const rockLumps = [], rockParts = { p: [], c: [] }, karstPeaks = [];
  const flowerPts = [];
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
  function snowDust(mat, amt = 0.7, rib = 1) {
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
    } catch (e) { console.warn('[theme6] lux materials', e); }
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
    M.onsen = waterMatJP({ onsen: true }); // (2026-12-14 물 실사) 전: 밝은 청록 + 자체 발광 → 뿌연 온천물(발광 없음)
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
  // (2026-12-15 초 실사) 불꽃 f[x,y,z,폭,높이] · 빛무리 g[x,y,z,크기,세기] · 빛 웅덩이 p[x,y,z,반지름,세기,휴대폰 생략(1),'ground'] (끝이 'FG'면 봉안당 좌표) → jpCandles()
  const CNDL = { f: [], g: [], p: [], uT: { value: 0 } };
  const CNDL_GLSL = 'float cdN(float t, float s){ return (sin(t * 7.3 + s * 20.0) * 0.5 + sin(t * 13.1 + s * 9.0) * 0.3 + sin(t * 2.3 + s * 3.0) * 0.4 + sin(t * 23.7 + s * 31.0) * 0.15) / 1.35; }\n';
  function stoneLantern(x, z, s = 1, y0 = 0) {
    const t0 = [1, 0], B = SL.B || (SL.B = new GB(2.4));
    B.box([x, 0, z], t0, 0.9 * s, 0.9 * s, 0.3 * s, y0); B.box([x, 0, z], t0, 0.32 * s, 0.32 * s, 1.1 * s, y0 + 0.3 * s); B.box([x, 0, z], t0, 0.8 * s, 0.8 * s, 0.16 * s, y0 + 1.4 * s);
    B.box([x, 0, z], t0, 0.56 * s, 0.56 * s, 0.5 * s, y0 + 1.56 * s);
    SL.roofs.push({ geo: roofGeo(1.25 * s, 1.25 * s, 0.42 * s, { ridge: 0, lift: 0.12 * s, seg: 3 }), x, y: y0 + 2.06 * s, z, mat: 'stoneR' });
    B.box([x, 0, z], t0, 0.16 * s, 0.16 * s, 0.22 * s, y0 + 2.46 * s);
    SL.list.push([x, z, s, y0, glowPts.length]);
    CNDL.f.push([x, y0 + 1.775 * s, z, 0.04 * s, 0.085 * s]); CNDL.g.push([x, y0 + 1.8 * s, z, 0.5 * s, 0.24]); CNDL.p.push([x, y0 + 0.03, z, 1.5 * s, 0.13, 1, 'ground']); circ(x, z, 0.5 * s, y0 + 2.6 * s, y0 - 0.5);
  }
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
    const lg = new T.CylinderGeometry(1.0, 1.0, 2.3, 28, 8, true), lp = lg.attributes.position;
    for (let i = 0; i < lp.count; i++) { const k = 0.8 + 0.2 * Math.sin(Math.PI * (lp.getY(i) / 2.3 + 0.5)); lp.setX(i, lp.getX(i) * k); lp.setZ(i, lp.getZ(i) * k); }
    lg.computeVertexNormals();
    const lm = meshAdd(lg, bigLanternMat(), 0, H - 1.6, z); lm.name = 't5-big-lantern';
    for (const dy of [-1.2, 1.2]) meshAdd(new T.CylinderGeometry(0.84, 0.84, 0.22, 24), M.black, 0, H - 1.6 + dy, z);
    goldB.box([0, 0, z], t0, 0.08, 0.08, 0.5, H - 0.45);
    glowPts.push(0, H - 1.6, z + 1.05, 0, H - 1.6, z - 1.05, 0, H - 2.1, z + 0.95);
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
  // (2026-12-15 초 실사) 석등 불집 안쪽: 안쪽 면만 그려(BackSide) 창으로 불집 안 벽이 보이고 그 앞에 불꽃이 섬. 아래가 밝고 위로 어두워짐 + 불꽃과 같이 떨림
  function torouChamberMat() {
    const m = new T.MeshBasicMaterial({ color: 0xd88a48, side: T.BackSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = CNDL.uT;
      sh.vertexShader = 'uniform float uT;\nvarying float vFk;\nvarying float vLy;\nfloat cdH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + CNDL_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 cdC = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n#else\n vec3 cdC = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n#endif\n vFk = 0.84 + 0.16 * cdN(uT * 1.7, cdH(cdC.xz) + 0.9); vLy = position.y / 0.26 + 0.5;');
      sh.fragmentShader = 'varying float vFk;\nvarying float vLy;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vFk * mix(1.0, 0.22, smoothstep(0.0, 0.85, vLy));');
    };
    m.customProgramCacheKey = () => 'cd-torou';
    return m;
  }
  function stoneLanternModels() {
    if (!SL.list.length) return;
    jpModel('torou.glb').then((m) => {
      if (!m) return;
      const H = 1.82 / 0.665, g = normGeo(m, H), mt = m.material; mt.roughness = 0.9; mt.metalness = 0; mt.color = new T.Color(0xbdb8ae);
      if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.12; }
      const n = SL.list.length, im = new T.InstancedMesh(g, mt, n), fire = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.26, 0.2), torouChamberMat(), n);
      const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
      SL.list.forEach(([x, z, s, y0], i) => {
        q.setFromAxisAngle(up, 0); v.set(x, y0, z); sc.set(s * 1.12, s, s * 1.12); m4.compose(v, q, sc); im.setMatrixAt(i, m4);
        v.set(x, y0 + 1.82 * s, z); sc.set(s, s, s); m4.compose(v, q, sc); fire.setMatrixAt(i, m4);
      });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't6-stonelantern'; scene.add(im);
      fire.instanceMatrix.needsUpdate = true; fire.computeBoundingSphere(); fire.name = 't6-stonelantern-fire'; scene.add(fire);
      // 먼 석등은 단순한 모양(높이 9칸 상자 쌓기, 108삼각형)으로 (2026-12-15 성능: 44개 × 6,000삼각형 = 26만). 휴대폰 55m · PC 90m 밖, 데스크 지도 보기 중엔 전부 원래 모양
      try {
        g.computeBoundingBox(); const bb = g.boundingBox, H0 = bb.max.y - bb.min.y, NB = 9, ex = Array.from({ length: NB }, () => [0, 0]), pa = g.attributes.position;
        for (let i = 0; i < pa.count; i++) { const k = Math.min(NB - 1, Math.max(0, Math.floor((pa.getY(i) - bb.min.y) / H0 * NB))); ex[k][0] = Math.max(ex[k][0], Math.abs(pa.getX(i))); ex[k][1] = Math.max(ex[k][1], Math.abs(pa.getZ(i))); }
        const fy0 = (1.82 - 0.13) / H - 0.02, fy1 = (1.82 + 0.13) / H + 0.02; // 불집(빛나는 칸) 높이 칸은 가는 기둥만 → 먼 석등도 불빛이 보이게
        const pg = mergeSimple(ex.map(([hx, hz], k) => { const fk = (k + 1) / NB > fy0 && k / NB < fy1; const b = new T.BoxGeometry(fk ? 0.08 : Math.max(0.02, hx * 1.7), H0 / NB, fk ? 0.08 : Math.max(0.02, hz * 1.7)); b.translate(0, bb.min.y + (k + 0.5) * H0 / NB, 0); return b.toNonIndexed(); }));
        const pc = new T.Color(0x8c877e); try { const img = mt.map && mt.map.image; if (img && img.width) { const c1 = document.createElement('canvas'); c1.width = c1.height = 1; const x1 = c1.getContext('2d'); x1.drawImage(img, 0, 0, 1, 1); const d1 = x1.getImageData(0, 0, 1, 1).data; pc.setRGB(d1[0] / 255, d1[1] / 255, d1[2] / 255, T.SRGBColorSpace).multiply(mt.color); } } catch (e) { void e; }
        const far = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: pc, roughness: 0.92, emissive: pc, emissiveIntensity: 0.12 }), n); far.name = 't6-stonelantern-far'; far.count = 0; far.receiveShadow = true;
        const mats = Array.from({ length: n }, (_, i) => { const a = new T.Matrix4(); im.getMatrixAt(i, a); return a; });
        far.instanceMatrix.array.set(im.instanceMatrix.array); far.computeBoundingSphere(); scene.add(far);
        const R2 = (MOB ? 55 : 90) ** 2; let lastK = '';
        const relod = () => { const cp = camera.position, all = !!ov; let a = 0, b = 0; for (let i = 0; i < n; i++) { const e = mats[i].elements; if (all || (e[12] - cp.x) ** 2 + (e[14] - cp.z) ** 2 < R2) { mats[i].toArray(im.instanceMatrix.array, a * 16); a++; } else { mats[i].toArray(far.instanceMatrix.array, b * 16); b++; } } im.count = a; far.count = b; im.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true; renderer.shadowMap.needsUpdate = true; LAY.lanternLod = [a, b]; };
        LODF.push(() => { const k = Math.round(camera.position.x / 4) + ',' + Math.round(camera.position.z / 4) + (ov ? 'o' : ''); if (k === lastK) return; lastK = k; relod(); });
      } catch (e) { console.warn('[theme6] lantern lod', e); }
      SL.modelOk = true; if (SL.group) SL.group.visible = false;
      renderer.shadowMap.needsUpdate = true;
    });
  }
  // 안내데스크 · 추억 공방 정자: Tripo 모델 (2026-12-11 태현님 요청, 서로 다른 디자인)
  // pavdesk = 히노키 기둥 · 쇼지 벽 · 회색 기와 팔작지붕 찻집풍, pavshop = 교토 마치야풍 공방(검은 격자 · 흰 회벽 · 눈 덮인 맞배지붕)
  // 모델 앞(열린 쪽) = 모델 +Z, 바닥 높이 · 앞 처마 높이는 너비 1 기준으로 잼. 모델이 오면 코드 기둥 · 지붕은 숨김
  const PAV_MODEL = { desk: { f: 'pavdesk.glb', floor: 0.0553, eave: 0.462, midPosts: true }, shop: { f: 'pavshop.glb', floor: 0.0738, eave: 0.502, midPosts: false } };

  // (2026-12-13 마감) 공방(마치야) 모델의 옆 · 뒤 벽 텍스처가 거칠고(번진 검은 선) 옆 아래 격자가 뚫려 속이 보임 →
  // 깨끗한 마치야 벽(아래 검은 격자 + 판벽, 위 흰 회벽 + 검은 기둥 · 보)을 벽 바로 바깥에 덧댐. 박공 쪽은 지붕 선 아래 오각형
  function shopSkin(G, ky) {
    const b = C.pav.base, eaveY = 0.5 * ky - 0.238 - 0.12, X = 4.4, Z = 3.05;
    const wallTex = (w, h, top) => canvasTex(Math.round(w * 64), Math.round(h * 64), (g, cw, ch) => {
      const m = cw / w, Y = (y) => ch - (y - b) * m; // y(세계 높이) → 캔버스
      g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 2200; i++) { g.fillStyle = 'rgba(120,110,90,' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * cw, Math.random() * ch, 2, 2); }
      const wood = '#2a1a12';
      // 아래 판벽 + 격자 (속이 막힌 검은 판 위)
      g.fillStyle = '#3a271b'; g.fillRect(0, Y(b + 1.05), cw, Y(b) - Y(b + 1.05));
      g.fillStyle = '#21140d'; for (let x = 6; x < cw; x += 0.11 * m) g.fillRect(x, Y(b + 1.05), 0.045 * m, Y(b) - Y(b + 1.05));
      g.fillStyle = wood; g.fillRect(0, Y(b + 1.12), cw, 0.08 * m);
      // 기둥 (끝 + 약 1.8m 간격) · 보 (처마 밑 · 중간)
      const nP = Math.max(2, Math.round(w / 1.8)); for (let k = 0; k <= nP; k++) { const x = Math.min(cw - 0.16 * m, Math.max(0, k * cw / nP - 0.08 * m)); g.fillRect(x, 0, 0.16 * m, ch); }
      g.fillRect(0, Y(eaveY) - 0.06 * m, cw, 0.14 * m); g.fillRect(0, Y(b + 2.3), cw, 0.1 * m);
      if (top) { g.lineWidth = 0.14 * m; g.strokeStyle = wood; g.beginPath(); g.moveTo(0, Y(eaveY)); g.lineTo(cw / 2, Y(top)); g.lineTo(cw, Y(eaveY)); g.stroke(); g.fillRect(cw / 2 - 0.08 * m, Y(top), 0.16 * m, Y(eaveY) - Y(top)); g.fillRect(cw * 0.25, Y((eaveY + top) / 2 + 0.1), cw * 0.5, 0.08 * m); }
    });
    const panel = (w, top, x, z, ry) => {
      const eg = top ? eaveY + 0.18 : eaveY;
      const sh = new T.Shape(); sh.moveTo(-w / 2, b); sh.lineTo(w / 2, b); sh.lineTo(w / 2, eg); if (top) sh.lineTo(0, top); sh.lineTo(-w / 2, eg); sh.closePath();
      const geo = new T.ShapeGeometry(sh), H = (top || eaveY) - b, uv = geo.attributes.uv, ps = geo.attributes.position;
      for (let i = 0; i < ps.count; i++) uv.setXY(i, (ps.getX(i) + w / 2) / w, (ps.getY(i) - b) / H);
      const t = wallTex(w, H, top); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, roughness: 0.92 }));
      m.position.set(x, 0, z); m.rotation.y = ry; m.receiveShadow = true; m.castShadow = true; G.add(m); return m;
    };
    const top = 0.7 * ky - 0.238 - 0.25; // 박공 꼭대기: 지붕 마루 아래
    panel(2 * Z, top, X, 0, Math.PI / 2); panel(2 * Z, top, -X, 0, -Math.PI / 2); // 박공 쪽 (지역 ±x)
    panel(2 * X, 0, 0, Z, 0); // 뒤 (지역 +z)
    const pm = new T.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(0.2, eaveY - b + 0.05, 0.2), pm); p.position.set(sx * (X - 0.06), b + (eaveY - b + 0.05) / 2, sz * (Z - 0.03)); p.castShadow = true; G.add(p); }
  }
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
        if (kind === 'shop') try { shopSkin(PS.G, ky); } catch (e) { console.warn('[theme6] shop skin', e); }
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
    // (2026-12-16 마감) 뒤쪽 모서리: 옆 연석과 만나는 바깥 모서리가 17cm 비어 있었음 → 양끝을 반 폭만큼 늘려 모서리를 채움
    // 앞쪽: 연석이 해자 난간 20cm 앞에서 잘린 단면으로 끝났음 → 난간까지 이어 끝을 감춤
    curb(SQ.x0 - 0.175, SQ.z1, SQ.x1 + 0.175, SQ.z1); curb(SQ.x0, SQ.z0 + 0.02, SQ.x0, 59.6); curb(SQ.x0, 92.4, SQ.x0, SQ.z1); curb(SQ.x1, SQ.z0 + 0.02, SQ.x1, 59.6); curb(SQ.x1, 92.4, SQ.x1, SQ.z1);
    // (2026-12-13 도로 마감) 광장 옆 트인 구간(z 60~92)은 돌판이 눈 · 풀에 그냥 끊겨 있었고, 연석(14cm)은 뭉툭하게 끝나 검은 덩어리처럼 튀어나와 보였음
    // → 연석 끝을 두 단(9cm · 5cm)으로 낮추고, 트인 구간은 낮은 경계석(5cm)으로 이어 마감 (걸어서 넘을 수 있음)
    // (2026-12-16 마감) 계단처럼 끊긴 두 토막(9cm · 5cm, 폭 35 → 30cm)을 1m 경사 끝돌로 바꿔 높이 · 폭이 끊김 없이 이어지게
    const curbRamp = (x, zA, zB, hA, hB, w = 0.35) => {
      const hw = w / 2, a0 = [x - hw, 0, zA], a1 = [x + hw, 0, zA], b0 = [x - hw, 0, zB], b1 = [x + hw, 0, zB];
      const A0 = [x - hw, hA, zA], A1 = [x + hw, hA, zA], B0 = [x - hw, hB, zB], B1 = [x + hw, hB, zB], sz = Math.sign(zB - zA);
      darkB.quad(A0, A1, B1, B0, [0, 1, 0]); darkB.quad(a0, b0, B0, A0, [-1, 0, 0]); darkB.quad(a1, b1, B1, A1, [1, 0, 0]);
      darkB.quad(a0, a1, A1, A0, [0, 0, -sz]); darkB.quad(b0, b1, B1, B0, [0, 0, sz]);
    };
    for (const x of [SQ.x0, SQ.x1]) {
      curbRamp(x, 59.6, 60.6, 0.14, 0.05); curbRamp(x, 92.4, 91.4, 0.14, 0.05);
      darkB.box([x, 0, 76], [0, 1], 30.8, 0.35, 0.05, 0);
    }
    // 가운데 벽돌 길 양옆 얇은 경계석 (돌판 위, 높이 4cm)
    for (const s of [-1, 1]) darkB.box([s * 3.23, 0, (SQ.z0 + SQ.z1) / 2], [0, 1], SQ.z1 - SQ.z0, 0.12, 0.075, 0);
    jokoro();
    for (const s of [-1, 1]) { stoneLantern(s * 3.9, 49.5, 1.15); stoneLantern(s * 8.2, 100.8, 1.1); }
    // 벚나무 화분 (2026-12-15 화단 실사: 통 원기둥 → 둥근 돌 테두리(흙면보다 9cm 높음) + 안쪽은 jpFlowerBeds 흙 · 이끼 · 자갈 · 꽃)
    const FBJ = [], FBJ_RIM = [];
    const FBJ_RP = [
      [{ k: 'hy', n: 2, a0: 0, a1: 1.8, c: 'blue' }, { k: 'hy', n: 1, a0: 3.3, a1: 4.2, c: 'purple' }, { k: 'az', n: 6, a0: 1.6, a1: 6.2, c: 'pink' }],
      [{ k: 'ir', n: 5, a0: 0, a1: 2.2 }, { k: 'az', n: 5, a0: 2.3, a1: 5.0, c: 'white' }, { k: 'ir', n: 3, a0: 5.1, a1: 6.2 }, { k: 'hy', n: 1, a0: 3.4, a1: 4.4, c: 'blue', lace: true }],
      [{ k: 'hy', n: 2, a0: 0, a1: 2.0, c: 'purple' }, { k: 'hy', n: 1, a0: 2.2, a1: 3.0, c: 'pink' }, { k: 'az', n: 5, a0: 2.4, a1: 5.0, c: 'magenta' }, { k: 'ir', n: 3, a0: 5.0, a1: 6.2 }],
      [{ k: 'az', n: 4, a0: 0, a1: 2.6, c: 'coral' }, { k: 'az', n: 3, a0: 2.8, a1: 4.2, c: 'red' }, { k: 'hy', n: 2, a0: 4.3, a1: 6.0, c: 'white', lace: true }, { k: 'ir', n: 2, a0: 3.0, a1: 4.6 }],
    ];
    for (const [x, z] of [[-15, 66], [15, 66], [-15, 93], [15, 93]]) {
      const fr = 2.6; FBJ_RIM.push([x, z]);
      FBJ.push({ round: true, x, z, trunk: 0.7, plan: FBJ_RP[FBJ.length], yAt: (px, pz) => 0.44 + 0.05 * Math.max(0, 1 - ((px - x) ** 2 + (pz - z) ** 2) / 6.76), inside: (px, pz, r) => Math.hypot(px - x, pz - z) + r * 0.85 < 2.55 });
      SAKURA.push([x, 0.45, z, 1.0, z < 80 ? 'shidare' : 'sakura']); circ(x, z, fr + 0.4, 0.6);
    }
    { // 둥근 돌 테두리 4개를 한 덩어리로 (바닥면 없음)
      const prof = [[3.0, 0], [2.94, 0.4], [2.91, 0.49], [2.86, 0.53], [2.66, 0.53], [2.62, 0.5], [2.6, 0.44], [2.6, 0.36]].map(([r, y]) => new T.Vector2(r, y));
      const P = [], N = [], U = [];
      for (const [x, z] of FBJ_RIM) { const g = new T.LatheGeometry(prof, 56).toNonIndexed(); g.translate(x, 0, z); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.uv.count; i++) U.push(g.attributes.uv.getX(i) * 6, g.attributes.uv.getY(i) * 0.5); g.dispose(); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      const rim = meshAdd(g, M.stoneDark, 0, 0, 0); rim.name = 't6-bed-rim';
    }
    // 등 기둥 (광장 양옆) + 노보리 깃발 + 전구 줄
    for (let z = 58; z <= 100; z += 10.5) for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) {
      redB.box([x, 0, z], t0, 0.2, 0.2, 5.0, 0); blackB.box([x, 0, z], t0, 0.34, 0.34, 0.14, 4.95); redB.box([x, 0, z], [0, 1], 1.6, 0.1, 0.1, 4.5);
      for (const s of [-1, 1]) { lanternPts.push({ x, y: 4.0, z: z + s * 0.68, s: 0.7 }); glowPts.push(x, 3.95, z + s * 0.68); }
      flags.push({ x, y: 4.4, z, ry: Math.PI / 2, banner: true, yellow: Math.round(z) % 2 === 0 });
      circ(x, z, 0.2, 5.2);
    }
    for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) for (let z = 58; z < 100; z += 10.5) for (let q = 1; q < 10; q++) { const t = q / 10; bulbPts.push(x, 4.85 - Math.sin(t * Math.PI) * 0.7, z + 10.5 * t); }
    for (const [x, z] of [[-24, 70.5], [-24, 89.5], [24, 70.5], [24, 89.5]]) {
      // (2026-12-15 화단 실사) 통 돌상자 → 낮은 받침 + 돌 테두리 4줄(흙면보다 7cm 높음), 안쪽은 jpFlowerBeds
      stoneB.box([x, 0, z], t0, 1.7, 1.7, 0.5, 0); for (const s of [-1, 1]) { stoneB.box([x, 0, z + s * 0.79], t0, 1.7, 0.12, 0.15, 0.5); stoneB.box([x + s * 0.79, 0, z], [0, 1], 1.46, 0.12, 0.15, 0.5); }
      FBJ.push({ round: false, x, z, half: 0.73, trunk: 0.3, plan: [{ c: 'pink', iris: 2, side: 0 }, { c: 'white', side: 1 }, { c: 'magenta', iris: 1, side: 1 }, { c: 'coral', side: 0 }][FBJ.length - 4], yAt: (px, pz) => 0.58 + 0.02 * (1 - Math.max(Math.abs(px - x), Math.abs(pz - z)) / 0.73), inside: () => true });
      bigPines.push([x, 0.57, z, 1.05]); obs(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0.7);
    }
    jpFlowerBeds(FBJ);
    // (2026-12-15 화단 실사) 광장 화단 8곳(벚나무 원형 4 · 전나무 사각 4)을 실제 일본식 화단으로 (태현님 요청 "전체적인 화단 퀄리티 실사급으로")
    // 흙 · 이끼 · 솔잎 + 자갈 테두리(흙 텍스처 512 한 장, 칸 4개) / 둥글게 깎은 철쭉(잎 카드 돔) · 수국 · 창포 · 고사리 · 맥문동
    // 꽃은 꽃잎이 보이는 카드(꽃 · 잎 아틀라스 1장: PC 1024, 휴대폰 512) · 핀 꽃 · 봉오리 · 시든 꽃 섞음. 모두 InstancedMesh(종류별 5개) + 흙 1 + 테두리 1
    // 그림자는 받기만, 바람에 살짝 흔들림(정점 셰이더), 잎 윗면에 옅은 눈, 꽃잎은 약한 자체 빛(반투명 느낌). 멀면 고사리 · 풀 숨기고 꽃 1/3
    function jpFlowerBeds(beds) {
      if (!beds.length) return;
      const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
      let sd = 90127; const R = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
      const AS = mob ? 512 : 1024, CS = AS / 4;
      // ---- 꽃 · 잎 아틀라스 (4×4 칸) ----
      const cellCanvas = () => { const c = document.createElement('canvas'); c.width = c.height = CS; return c; };
      const leafPath = (g, x, y, len, wid, ang, serr) => {
        g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0);
        if (serr) { const n = 9; for (let i = 1; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI) * wid * 0.5; g.lineTo(t * len - len / n * 0.5, -w * 1.08); g.lineTo(t * len, -w * 0.9); } for (let i = n; i >= 0; i--) { const t = i / n, w = Math.sin(t * Math.PI) * wid * 0.5; g.lineTo(t * len + len / n * 0.5, w * 1.08); g.lineTo(t * len, w * 0.9); } }
        else { g.quadraticCurveTo(len * 0.45, -wid * 0.75, len, 0); g.quadraticCurveTo(len * 0.45, wid * 0.75, 0, 0); }
        g.closePath(); g.restore();
      };
      const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
      const leafy = (g, n, rmax, lenA, lenB, light, opaque) => {
        const S = CS;
        for (let i = 0; i < n; i++) {
          const a = R() * 6.283, d = opaque ? R() * S * 0.75 : Math.sqrt(R()) * rmax * S, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d;
          const len = S * (lenA + R() * (lenB - lenA)), ang = R() * 6.283, l = light + R() * 12 - (opaque ? 6 : 0);
          leafPath(g, x, y, len, len * 0.42, ang, false); g.fillStyle = hsl(100 + R() * 22, 48 + R() * 16, l); g.fill(); if (R() < 0.5) { g.fillStyle = hsl(95, 40, l + 22, 0.55); g.beginPath(); g.ellipse(x + Math.cos(ang) * len * 0.45, y + Math.sin(ang) * len * 0.45, len * 0.18, len * 0.06, ang, 0, 6.283); g.fill(); }
          g.strokeStyle = hsl(90, 30, l + 12, 0.55); g.lineWidth = Math.max(1, S / 300); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len * 0.85, y + Math.sin(ang) * len * 0.85); g.stroke();
        }
      };
      const PAINT = {
        0: (g) => { leafy(g, 130, 0.42, 0.09, 0.15, 15); }, // 철쭉 잎 (작고 짙은 잎)
        8: (g) => { g.fillStyle = '#1d2e15'; g.fillRect(0, 0, CS, CS); leafy(g, 320, 1, 0.08, 0.14, 14, true); }, // 철쭉 속 (불투명)
        1: (g) => { // 수국 잎 (크고 톱니)
          for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + R() * 0.5, len = CS * (0.34 + R() * 0.12), x = CS / 2 + Math.cos(a) * CS * 0.04, y = CS / 2 + Math.sin(a) * CS * 0.04, l = 24 + R() * 10;
            leafPath(g, x, y, len, len * 0.62, a, true); const gr = g.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len); gr.addColorStop(0, hsl(108, 50, l - 10)); gr.addColorStop(1, hsl(100, 52, l - 2)); g.fillStyle = gr; g.fill();
            g.strokeStyle = hsl(95, 30, l + 16, 0.6); g.lineWidth = CS / 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len * 0.92, y + Math.sin(a) * len * 0.92); g.stroke();
            for (let k = 1; k < 6; k++) { const t = k / 6, px = x + Math.cos(a) * len * t, py = y + Math.sin(a) * len * t; for (const sg of [-1, 1]) { const b = a + sg * 0.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * len * 0.16 * Math.sin(t * 3.1), py + Math.sin(b) * len * 0.16 * Math.sin(t * 3.1)); g.stroke(); } } } },
        9: (g) => { g.fillStyle = '#21361a'; g.fillRect(0, 0, CS, CS); for (let i = 0; i < 40; i++) { const len = CS * (0.25 + R() * 0.15), a = R() * 6.283; leafPath(g, R() * CS, R() * CS, len, len * 0.6, a, true); g.fillStyle = hsl(100, 40, 18 + R() * 10); g.fill(); } },
        2: (g) => { // 창포 · 맥문동 잎 (칼 모양 한 장, 아래 → 위)
          const gr = g.createLinearGradient(0, CS, 0, 0); gr.addColorStop(0, '#24401d'); gr.addColorStop(0.5, '#3f6a30'); gr.addColorStop(1, '#6b9550'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(CS * 0.22, CS); g.quadraticCurveTo(CS * 0.2, CS * 0.4, CS * 0.46, CS * 0.03); g.quadraticCurveTo(CS * 0.8, CS * 0.4, CS * 0.78, CS); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(160,200,130,0.45)'; g.lineWidth = CS / 90; g.beginPath(); g.moveTo(CS * 0.5, CS); g.quadraticCurveTo(CS * 0.5, CS * 0.4, CS * 0.47, CS * 0.06); g.stroke();
          g.strokeStyle = 'rgba(20,40,15,0.35)'; g.lineWidth = CS / 200; for (const u of [0.35, 0.64]) { g.beginPath(); g.moveTo(CS * u, CS); g.quadraticCurveTo(CS * (u * 0.9 + 0.05), CS * 0.45, CS * 0.47, CS * 0.12); g.stroke(); } },
        3: (g) => { // 고사리 잎 (아래 → 위)
          const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([CS * (0.5 + Math.sin(t * 2.2) * 0.04), CS * (1 - t * 0.97)]); }
          g.strokeStyle = '#3d5a24'; g.lineWidth = CS / 100; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
          for (let i = 2; i < 24; i++) { const t = i / 24, [x, y] = pts[i], len = CS * 0.42 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (1 - t * 0.35) + CS * 0.03; for (const sg of [-1, 1]) { const a = sg > 0 ? -0.35 : Math.PI + 0.35; for (let k = 0; k < 6; k++) { const q = k / 6, px = x + Math.cos(a) * len * q, py = y + Math.sin(a) * len * q; if (k % 2 === 0) { leafPath(g, px, py, len * 0.17, len * 0.07, a + sg * 0.7, false); g.fillStyle = hsl(100 + R() * 10, 50, 17 + t * 10 + R() * 6); g.fill(); } } } } },
        4: (g) => { // 철쭉 꽃 (흰 바탕 → 인스턴스 색으로 물듦): 꽃잎 5장 + 윗꽃잎 반점 + 수술
          const cx = CS / 2, cy = CS / 2;
          for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * 6.283 + (R() - 0.5) * 0.15; g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(CS * 0.12, -CS * 0.2, CS * 0.44, -CS * 0.2, CS * 0.45, 0); g.bezierCurveTo(CS * 0.44, CS * 0.2, CS * 0.12, CS * 0.2, 0, 0); const gr = g.createRadialGradient(0, 0, 0, 0, 0, CS * 0.46); gr.addColorStop(0, '#f2d8e0'); gr.addColorStop(0.35, '#fff7f9'); gr.addColorStop(1, '#f6e8ee'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(140,70,95,0.35)'; g.lineWidth = CS / 160; g.stroke();
            g.strokeStyle = 'rgba(150,80,110,0.18)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(CS * 0.05, 0); g.quadraticCurveTo(CS * 0.25, k * CS * 0.03, CS * 0.42, k * CS * 0.05); g.stroke(); }
            if (i === 0) { g.fillStyle = 'rgba(120,20,60,0.75)'; for (let k = 0; k < 18; k++) { g.beginPath(); g.arc(CS * (0.08 + R() * 0.18), (R() - 0.5) * CS * 0.12, CS * (0.006 + R() * 0.008), 0, 6.283); g.fill(); } }
            g.restore(); }
          g.fillStyle = 'rgba(170,190,90,0.7)'; g.beginPath(); g.arc(cx, cy, CS * 0.04, 0, 6.283); g.fill();
          g.strokeStyle = 'rgba(235,190,205,0.95)'; g.lineWidth = CS / 180; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.6, L = CS * (0.3 + R() * 0.12); g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 + CS * 0.05, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.stroke(); g.fillStyle = '#5a2a1a'; g.beginPath(); g.arc(cx + Math.cos(a) * L, cy + Math.sin(a) * L, CS * 0.012, 0, 6.283); g.fill(); } },
        5: (g) => { // 수국 공 모양 꽃송이 (작은 4장 꽃 70개)
          const cx = CS / 2, cy = CS / 2, Rr = CS * 0.45; const gr = g.createRadialGradient(cx - Rr * 0.3, cy - Rr * 0.3, 0, cx, cy, Rr); gr.addColorStop(0, '#d9dbe4'); gr.addColorStop(1, '#8a8c9c'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, Rr * 0.74, 0, 6.283); g.fill();
          const fl = []; for (let i = 0; i < 120; i++) { const a = R() * 6.283, d = Math.pow(R(), 0.42) * Rr * 0.9; fl.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } fl.sort((p, q) => p[1] - q[1]);
          for (const [x, y] of fl) { const s = CS * (0.04 + R() * 0.025), sh = 1 - Math.hypot(x - cx + Rr * 0.3, y - cy + Rr * 0.3) / (Rr * 2.2), l = 70 + sh * 26; const rot = R() * 1.6;
            for (let k = 0; k < 4; k++) { const a = rot + k * 1.5708; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.62, s * 0.45, a, 0, 6.283); g.fillStyle = hsl(230, 12, l); g.fill(); g.strokeStyle = hsl(230, 15, l - 25, 0.5); g.lineWidth = 1; g.stroke(); }
            g.fillStyle = hsl(60, 30, l - 20); g.beginPath(); g.arc(x, y, s * 0.16, 0, 6.283); g.fill(); } },
        13: (g) => { // 산수국(가장자리 큰 꽃 + 가운데 잔꽃)
          const cx = CS / 2, cy = CS / 2; for (let i = 0; i < 260; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * CS * 0.26; g.fillStyle = hsl(225, 25, 55 + R() * 25); g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, CS * (0.008 + R() * 0.01), 0, 6.283); g.fill(); }
          for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + R() * 0.3, d = CS * (0.3 + R() * 0.08), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, s = CS * (0.07 + R() * 0.02), rot = R(); for (let k = 0; k < 4; k++) { const b = rot + k * 1.5708; g.beginPath(); g.ellipse(x + Math.cos(b) * s * 0.6, y + Math.sin(b) * s * 0.6, s * 0.65, s * 0.5, b, 0, 6.283); g.fillStyle = hsl(228, 15, 88 - R() * 8); g.fill(); g.strokeStyle = 'rgba(90,95,120,0.4)'; g.lineWidth = 1; g.stroke(); } } },
        6: (g) => { // 창포 꽃 + 꽃대 (판이 세로로 3배 길어서 꽃은 세로로 1/3 납작하게 그림)
          g.strokeStyle = '#3e6a2c'; g.lineWidth = CS * 0.035; g.beginPath(); g.moveTo(CS * 0.5, CS); g.quadraticCurveTo(CS * 0.49, CS * 0.6, CS * 0.5, CS * 0.3); g.stroke();
          g.fillStyle = '#4f7a3a'; g.beginPath(); g.moveTo(CS * 0.5, CS * 0.42); g.quadraticCurveTo(CS * 0.42, CS * 0.33, CS * 0.46, CS * 0.27); g.quadraticCurveTo(CS * 0.5, CS * 0.34, CS * 0.5, CS * 0.42); g.fill();
          g.save(); g.translate(CS * 0.5, CS * 0.2); g.scale(1, 0.42);
          const pet = (ang, len, wid, c0, c1, sig) => { g.save(); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, -len * 0.25, wid * 0.9, -len * 0.9, 0, -len); g.bezierCurveTo(-wid * 0.9, -len * 0.9, -wid, -len * 0.25, 0, 0); const gr = g.createLinearGradient(0, 0, 0, -len); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(30,10,60,0.35)'; g.lineWidth = 1; g.stroke();
            if (sig) { g.fillStyle = '#e8c22c'; g.beginPath(); g.ellipse(0, -len * 0.3, wid * 0.16, len * 0.2, 0, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.7)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(0, -len * 0.12); g.lineTo(k * wid * 0.12, -len * 0.5); g.stroke(); } }
            g.restore(); };
          pet(2.2, CS * 0.42, CS * 0.2, '#3b2470', '#6b4bb8', true); pet(-2.2, CS * 0.42, CS * 0.2, '#3b2470', '#6b4bb8', true); pet(Math.PI, CS * 0.36, CS * 0.2, '#41287a', '#7458c4', true);
          pet(0.45, CS * 0.4, CS * 0.13, '#4a2f8a', '#8a6fd8', false); pet(-0.45, CS * 0.4, CS * 0.13, '#4a2f8a', '#8a6fd8', false); pet(0, CS * 0.44, CS * 0.1, '#4a2f8a', '#937ade', false);
          g.restore(); },
        14: (g) => { // 창포 봉오리 + 꽃대
          g.strokeStyle = '#3e6a2c'; g.lineWidth = CS * 0.035; g.beginPath(); g.moveTo(CS * 0.5, CS); g.quadraticCurveTo(CS * 0.51, CS * 0.6, CS * 0.5, CS * 0.22); g.stroke();
          g.save(); g.translate(CS * 0.5, CS * 0.24); g.scale(1, 0.45); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(CS * 0.08, -CS * 0.2, CS * 0.04, -CS * 0.38, 0, -CS * 0.44); g.bezierCurveTo(-CS * 0.04, -CS * 0.38, -CS * 0.08, -CS * 0.2, 0, 0); g.fillStyle = '#4b2f8a'; g.fill(); g.fillStyle = '#4f7a3a'; g.beginPath(); g.moveTo(0, CS * 0.05); g.quadraticCurveTo(CS * 0.09, -CS * 0.15, CS * 0.02, -CS * 0.25); g.lineTo(0, 0); g.quadraticCurveTo(-CS * 0.09, -CS * 0.15, -CS * 0.02, -CS * 0.22); g.closePath(); g.fill(); g.restore(); },
        7: (g) => { // 철쭉 봉오리
          const cx = CS / 2, cy = CS * 0.58; g.beginPath(); g.moveTo(cx, cy + CS * 0.1); g.bezierCurveTo(cx + CS * 0.2, cy, cx + CS * 0.12, cy - CS * 0.3, cx, cy - CS * 0.36); g.bezierCurveTo(cx - CS * 0.12, cy - CS * 0.3, cx - CS * 0.2, cy, cx, cy + CS * 0.1); const gr = g.createLinearGradient(cx - CS * 0.15, 0, cx + CS * 0.15, 0); gr.addColorStop(0, '#f8eef2'); gr.addColorStop(1, '#d9c2cc'); g.fillStyle = gr; g.fill();
          g.fillStyle = '#5d7a35'; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx, cy + CS * 0.14); g.quadraticCurveTo(cx + s * CS * 0.12, cy + CS * 0.02, cx + s * CS * 0.05, cy - CS * 0.04); g.lineTo(cx, cy + CS * 0.06); g.fill(); } },
        12: (g) => { // 시든 꽃
          const cx = CS / 2, cy = CS / 2; for (let i = 0; i < 6; i++) { const a = R() * 6.283, L = CS * (0.18 + R() * 0.16); g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.3, -L * 0.4, L * 0.9, -L * 0.2, L, L * 0.1); g.bezierCurveTo(L * 0.6, L * 0.35, L * 0.2, L * 0.2, 0, 0); g.fillStyle = hsl(345, 18 + R() * 12, 52 + R() * 14); g.fill(); g.strokeStyle = 'rgba(80,50,40,0.45)'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
          g.fillStyle = 'rgba(110,90,50,0.8)'; g.beginPath(); g.arc(cx, cy, CS * 0.035, 0, 6.283); g.fill(); },
      };
      const atlasC = document.createElement('canvas'); atlasC.width = atlasC.height = AS; const ag = atlasC.getContext('2d');
      for (const k of Object.keys(PAINT)) {
        const cc = cellCanvas(), cg = cc.getContext('2d'); PAINT[k](cg); const col = k % 4, row = Math.floor(k / 4), ox = col * CS, oy = row * CS;
        ag.save(); ag.beginPath(); ag.rect(ox, oy, CS, CS); ag.clip();
        ag.filter = `blur(${Math.max(2, CS / 64)}px)`; ag.globalAlpha = 0.36; ag.drawImage(cc, ox, oy); ag.drawImage(cc, ox, oy); // 투명 가장자리 색 번짐 방지 (알파 테스트 아래)
        ag.filter = 'none'; ag.globalAlpha = 1; ag.drawImage(cc, ox, oy); ag.restore();
      }
      const atlas = new T.CanvasTexture(atlasC); atlas.colorSpace = T.SRGBColorSpace; atlas.anisotropy = 4; atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping;
      const cellUV = (k) => [(k % 4) / 4 + 0.004, 1 - (Math.floor(k / 4) + 1) / 4 + 0.004, 0.25 - 0.008, 0.25 - 0.008];
      // ---- 흙 텍스처 512 (칸 4개: 이끼 흙 · 자갈 · 흙 + 꽃잎 · 솔잎 흙), 각 칸은 이어 붙게 그림 ----
      const soilTex = canvasTex(512, 512, (g) => {
        const Q = 256;
        const wrapDraw = (ox, oy, x, y, f) => { for (const dx of [-Q, 0, Q]) for (const dy of [-Q, 0, Q]) { const px = x + dx, py = y + dy; if (px > -40 && px < Q + 40 && py > -40 && py < Q + 40) f(ox + px, oy + py); } };
        const soilBase = (ox, oy, base) => { g.save(); g.beginPath(); g.rect(ox, oy, Q, Q); g.clip(); g.fillStyle = base; g.fillRect(ox, oy, Q, Q);
          for (let i = 0; i < 26; i++) { const x = R() * Q, y = R() * Q, r = 14 + R() * 34; wrapDraw(ox, oy, x, y, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, 'rgba(18,12,8,0.38)'); gr.addColorStop(1, 'rgba(18,12,8,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }); }
          for (let i = 0; i < 2600; i++) { const x = R() * Q, y = R() * Q, v = R(); g.fillStyle = v < 0.5 ? `rgba(${70 + R() * 40},${52 + R() * 30},${36 + R() * 20},0.8)` : v < 0.85 ? `rgba(${28 + R() * 20},${22 + R() * 14},${16 + R() * 10},0.8)` : `rgba(${120 + R() * 40},${110 + R() * 30},${95 + R() * 30},0.7)`; g.fillRect(ox + x, oy + y, 1 + R() * 1.6, 1 + R() * 1.6); }
          g.restore(); };
        const moss = (ox, oy, n, rr) => { g.save(); g.beginPath(); g.rect(ox, oy, Q, Q); g.clip(); for (let i = 0; i < n; i++) { const x = R() * Q, y = R() * Q, r = rr * (0.5 + R()); wrapDraw(ox, oy, x, y, (px, py) => { for (let k = 0; k < r * 2.4; k++) { const a = R() * 6.283, d = Math.sqrt(R()) * r; g.fillStyle = hsl(78 + R() * 22, 40 + R() * 20, 18 + R() * 18, 0.9); const sx = px + Math.cos(a) * d, sy = py + Math.sin(a) * d; g.beginPath(); g.arc(sx, sy, 1 + R() * 1.6, 0, 6.283); g.fill(); if (R() < 0.3) { g.fillStyle = hsl(80, 45, 40, 0.8); g.fillRect(sx, sy, 1, 1); } } }); } g.restore(); };
        soilBase(0, 0, '#3a2c20'); moss(0, 0, 34, 16); // 이끼 흙
        soilBase(0, 256, '#40301f'); moss(0, 256, 12, 10); // 흙 + 꽃잎
        g.save(); g.beginPath(); g.rect(0, 256, Q, Q); g.clip(); for (let i = 0; i < 40; i++) { const x = R() * Q, y = R() * Q, a = R() * 6.283; wrapDraw(0, 256, x, y, (px, py) => { g.save(); g.translate(px, py); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 3.4, 2.2, 0, 0, 6.283); g.fillStyle = `rgba(${235 + R() * 20},${190 + R() * 25},${200 + R() * 20},0.9)`; g.fill(); g.restore(); }); } g.restore();
        soilBase(256, 256, '#352719'); // 솔잎 흙
        g.save(); g.beginPath(); g.rect(256, 256, Q, Q); g.clip(); moss(256, 256, 10, 9); for (let i = 0; i < 520; i++) { const x = R() * Q, y = R() * Q, a = R() * 6.283, L = 7 + R() * 9; wrapDraw(256, 256, x, y, (px, py) => { g.strokeStyle = R() < 0.5 ? `rgba(${120 + R() * 40},${80 + R() * 30},${40 + R() * 20},0.85)` : `rgba(${70 + R() * 30},${50 + R() * 20},${30},0.85)`; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); }); } g.restore();
        // 자갈 (회색 · 베이지 · 흰 작은 돌, 위 밝고 아래 그림자)
        g.save(); g.beginPath(); g.rect(256, 0, Q, Q); g.clip(); g.fillStyle = '#56534d'; g.fillRect(256, 0, Q, Q);
        for (let i = 0; i < 1500; i++) { const x = R() * Q, y = R() * Q, rx = 2.2 + R() * 3.4, ry = rx * (0.6 + R() * 0.35), a = R() * 3.14, v = R(), l = v < 0.6 ? 52 + R() * 18 : v < 0.85 ? 66 + R() * 16 : 38 + R() * 10, hh = v < 0.7 ? 40 : 30;
          wrapDraw(256, 0, x, y, (px, py) => { g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = 'rgba(20,18,15,0.45)'; g.beginPath(); g.ellipse(0.9, 1.2, rx, ry, 0, 0, 6.283); g.fill(); g.fillStyle = hsl(hh, 8, l); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.283); g.fill(); g.fillStyle = hsl(hh, 8, Math.min(92, l + 14), 0.7); g.beginPath(); g.ellipse(-rx * 0.3, -ry * 0.3, rx * 0.45, ry * 0.35, 0, 0, 6.283); g.fill(); g.restore(); }); }
        g.restore();
      });
      soilTex.anisotropy = 8;
      // ---- 공통 셰이더 (칸 고르기 · 바람 · 눈 · 꽃잎 빛) ----
      const tU = { value: 0 };
      const plantMat = (o) => {
        const m = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.42, side: T.DoubleSide, roughness: o.rough ?? 0.82, metalness: 0 });
        const U = { uT: tU, uAmp: { value: o.amp }, uAmpC: { value: o.ampC || 0 }, uSnow: { value: o.snow || 0 }, uGlow: { value: o.glow || 0 } };
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, U);
          sh.vertexShader = 'attribute vec4 aCell;\nattribute float aCore;\nuniform float uT, uAmp, uAmpC;\nvarying vec3 vFbN;\n' + sh.vertexShader
            .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = aCore > 0.5 ? uv * aCell.zw + aCell.xy - vec2(0.0, 0.5) : uv * aCell.zw + aCell.xy;\n#endif')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 fbIP = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;\n#else\n vec3 fbIP = vec3(0.0);\n#endif\n float fbH = max(position.y, 0.0); float fbA = uAmp * fbH * fbH + uAmpC;\n transformed.x += sin(uT * 1.7 + fbIP.x * 0.8 + fbIP.z * 0.37) * fbA + sin(uT * 3.9 + fbIP.z * 1.3) * fbA * 0.35;\n transformed.z += cos(uT * 1.3 + fbIP.z * 0.7 + fbIP.x * 0.21) * fbA * 0.8;')
            .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n#ifdef USE_INSTANCING\n vFbN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);\n#else\n vFbN = normalize(mat3(modelMatrix) * objectNormal);\n#endif');
          sh.fragmentShader = 'uniform float uSnow, uGlow;\nvarying vec3 vFbN;\n' + sh.fragmentShader
            .replace('#include <color_fragment>', '#include <color_fragment>\n { float sn = smoothstep(0.78, 0.98, (gl_FrontFacing ? 1.0 : -1.0) * vFbN.y) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93), sn); }')
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uGlow;');
        };
        m.customProgramCacheKey = () => 'jpfb-plant';
        return m;
      };
      // ---- 모양 (단위 크기) ----
      const mkGeo = (P, N, UV, Cc, K) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setAttribute('aCore', new T.Float32BufferAttribute(K, 1)); return g; };
      const ao = (y, a, b) => { const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return 0.32 + 0.68 * t * t * (3 - 2 * t); };
      const quad = (A, c, t, b, n, wT, wB, core, aoF, uvq = [0, 0, 1, 1]) => { // c 중심, t · b 축(반폭 포함)
        const v = [[c[0] - t[0] - b[0], c[1] - t[1] - b[1], c[2] - t[2] - b[2]], [c[0] + t[0] - b[0], c[1] + t[1] - b[1], c[2] + t[2] - b[2]], [c[0] + t[0] + b[0], c[1] + t[1] + b[1], c[2] + t[2] + b[2]], [c[0] - t[0] + b[0], c[1] - t[1] + b[1], c[2] - t[2] + b[2]]];
        const uv = [[uvq[0], uvq[1]], [uvq[2], uvq[1]], [uvq[2], uvq[3]], [uvq[0], uvq[3]]];
        for (const i of [0, 1, 2, 0, 2, 3]) { A.P.push(...v[i]); A.N.push(...n); A.U.push(...uv[i]); const s = aoF(v[i][1]); A.C.push(s, s, s); A.K.push(core); }
      };
      const nrm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      // 1) 둥근 관목 (철쭉 · 수국): 불투명 속 + 바깥을 보는 잎 카드 64장
      const moundGeo = (() => {
        const A = { P: [], N: [], U: [], C: [], K: [] };
        const sg = new T.SphereGeometry(0.86, 12, 6, 0, 6.2832, 0, 1.78).toNonIndexed(); sg.translate(0, -0.02, 0);
        const sp = sg.attributes.position, sn = sg.attributes.normal, su = sg.attributes.uv;
        for (let i = 0; i < sp.count; i++) { const y = sp.getY(i); A.P.push(sp.getX(i), Math.max(-0.08, y), sp.getZ(i)); A.N.push(sn.getX(i), sn.getY(i), sn.getZ(i)); A.U.push(0.5 + 0.45 * sp.getX(i), 0.5 + 0.32 * (sp.getZ(i) + y)); const s = ao(y, -0.05, 0.9) * 0.8; A.C.push(s, s, s); A.K.push(1); }
        const n = 64;
        for (let i = 0; i < n; i++) {
          const yv = 1 - (i + 0.5) / n * 1.12, rr = Math.sqrt(Math.max(0, 1 - yv * yv)), a = i * 2.39996;
          const d = nrm([Math.cos(a) * rr, Math.max(-0.12, yv), Math.sin(a) * rr]), c = [d[0] * 0.93, Math.max(0.02, d[1] * 0.93), d[2] * 0.93];
          let t0 = nrm(crs(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const b0 = crs(d, t0); const ra = R() * 6.283, ca = Math.cos(ra), sa = Math.sin(ra);
          const t = [t0[0] * ca + b0[0] * sa, t0[1] * ca + b0[1] * sa, t0[2] * ca + b0[2] * sa], b = crs(d, t); const s = 0.26 + R() * 0.08;
          const tilt = 0.35; const bt = nrm([b[0] + d[0] * tilt, b[1] + d[1] * tilt, b[2] + d[2] * tilt]);
          quad(A, c, [t[0] * s, t[1] * s, t[2] * s], [bt[0] * s, bt[1] * s, bt[2] * s], nrm([d[0], d[1] + 0.35, d[2]]), 0, 0, 0, (y) => ao(y, -0.05, 0.85));
        }
        return mkGeo(A.P, A.N, A.U, A.C, A.K);
      })();
      // 2) 칼잎 덤불 (창포 · 맥문동): 휘어진 잎 11장
      const bladeGeo = (() => {
        const A = { P: [], N: [], U: [], C: [], K: [] };
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * 6.283 + R() * 0.5, lean = 0.08 + R() * 0.3, H = 0.65 + R() * 0.35, w = 0.05, ox = Math.cos(a) * R() * 0.1, oz = Math.sin(a) * R() * 0.1;
          const dir = [Math.cos(a), 0, Math.sin(a)], side = [-Math.sin(a + 0.6), 0, Math.cos(a + 0.6)]; const pts = [];
          for (let k = 0; k <= 4; k++) { const t = k / 4, out = lean * t * t * H * 1.2; pts.push([ox + dir[0] * out, H * t * (1 - lean * 0.35 * t), oz + dir[2] * out]); }
          for (let k = 0; k < 4; k++) { const p0 = pts[k], p1 = pts[k + 1], v0 = k / 4, v1 = (k + 1) / 4, n = nrm([dir[0] * 0.6, 0.5, dir[2] * 0.6]);
            const q = [[p0[0] - side[0] * w, p0[1], p0[2] - side[2] * w, 0, v0], [p0[0] + side[0] * w, p0[1], p0[2] + side[2] * w, 1, v0], [p1[0] + side[0] * w, p1[1], p1[2] + side[2] * w, 1, v1], [p1[0] - side[0] * w, p1[1], p1[2] - side[2] * w, 0, v1]];
            for (const j of [0, 1, 2, 0, 2, 3]) { A.P.push(q[j][0], q[j][1], q[j][2]); A.N.push(...n); A.U.push(q[j][3], q[j][4]); const s = ao(q[j][1], 0, 0.7); A.C.push(s, s, s); A.K.push(0); } }
        }
        return mkGeo(A.P, A.N, A.U, A.C, A.K);
      })();
      // 3) 고사리 (+x 쪽으로 휘어 늘어짐): 잎 7장
      const fernGeo = (() => {
        const A = { P: [], N: [], U: [], C: [], K: [] };
        for (let i = 0; i < 7; i++) {
          const a = (i < 5 ? (i / 4 - 0.5) * 2.2 : Math.PI + (i - 5.5) * 1.2) + (R() - 0.5) * 0.3, L = i < 5 ? 0.85 + R() * 0.15 : 0.5 + R() * 0.15, w = 0.17;
          const dir = [Math.cos(a), 0, Math.sin(a)], side = [-Math.sin(a), 0, Math.cos(a)]; const pts = [];
          for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push([dir[0] * L * t, 0.95 * L * t * (1.12 - t) + 0.02, dir[2] * L * t]); }
          for (let k = 0; k < 5; k++) { const p0 = pts[k], p1 = pts[k + 1], v0 = k / 5, v1 = (k + 1) / 5, ww0 = w * (0.4 + Math.sin(Math.min(1, v0 * 1.3) * 3.14) * 0.6), ww1 = w * (0.4 + Math.sin(Math.min(1, v1 * 1.3) * 3.14) * 0.6);
            const q = [[p0[0] - side[0] * ww0, p0[1], p0[2] - side[2] * ww0, 0.5 - ww0 / w * 0.5, v0], [p0[0] + side[0] * ww0, p0[1], p0[2] + side[2] * ww0, 0.5 + ww0 / w * 0.5, v0], [p1[0] + side[0] * ww1, p1[1], p1[2] + side[2] * ww1, 0.5 + ww1 / w * 0.5, v1], [p1[0] - side[0] * ww1, p1[1], p1[2] - side[2] * ww1, 0.5 - ww1 / w * 0.5, v1]];
            for (const j of [0, 1, 2, 0, 2, 3]) { A.P.push(q[j][0], q[j][1], q[j][2]); A.N.push(0.1, 1, 0); A.U.push(q[j][3], q[j][4]); const s = 0.42 + 0.58 * Math.min(1, q[j][4] * 2.2); A.C.push(s, s, s); A.K.push(0); } }
        }
        return mkGeo(A.P, A.N, A.U, A.C, A.K);
      })();
      // 4) 바깥을 보는 꽃 (철쭉 · 수국 · 봉오리 · 시든 꽃): 오목한 판 (삼각형 4개)
      const faceGeo = (() => {
        const A = { P: [], N: [], U: [], C: [], K: [] };
        const c = [0, -0.1, 0], v = [[-0.5, 0, -0.5], [0.5, 0, -0.5], [0.5, 0, 0.5], [-0.5, 0, 0.5]], uv = [[0, 1], [1, 1], [1, 0], [0, 0]];
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const [p, u] of [[c, [0.5, 0.5]], [v[i], uv[i]], [v[j], uv[j]]]) { A.P.push(...p); A.N.push(0, 1, 0); A.U.push(...u); A.C.push(1, 1, 1); A.K.push(0); } }
        return mkGeo(A.P, A.N, A.U, A.C, A.K);
      })();
      // 5) 선 꽃 (창포 꽃 · 봉오리 + 꽃대): 엇갈린 세로 판 2장
      const uprGeo = (() => {
        const A = { P: [], N: [], U: [], C: [], K: [] };
        for (const a of [0.3, 0.3 + Math.PI / 2]) { const t = [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]; quad(A, [0, 0.5, 0], t, [0, 0.5, 0], [-Math.sin(a), 0.3, Math.cos(a)], 0, 0, 0, (y) => 0.55 + 0.45 * Math.min(1, y * 1.5)); }
        return mkGeo(A.P, A.N, A.U, A.C, A.K);
      })();
      // ---- 심기 ----
      const L = { mound: [], blade: [], fern: [], face: [], upr: [] };
      const col = new T.Color(); const tint = (r, g, b, j = 0.06) => [Math.min(1.2, r * (1 - j + R() * 2 * j)), Math.min(1.2, g * (1 - j + R() * 2 * j)), Math.min(1.2, b * (1 - j + R() * 2 * j))];
      const AZ = { pink: [1.0, 0.56, 0.72], magenta: [0.93, 0.3, 0.62], coral: [1.0, 0.42, 0.4], white: [1.0, 0.97, 0.97], red: [0.88, 0.2, 0.26] };
      const HY = { blue: [0.5, 0.66, 1.0], purple: [0.72, 0.55, 0.98], pink: [1.0, 0.66, 0.82], white: [0.98, 0.99, 1.0] };
      const fmul = mob ? 0.5 : 1;
      const leafT = () => tint(0.92, 1.0, 0.92, 0.1);
      const mound = (bed, x, z, rad, h, kind, fc, lace) => {
        const y = bed.yAt(x, z) - 0.04; L.mound.push({ x, y, z, sx: rad, sy: h, sz: rad * (0.9 + R() * 0.2), ry: R() * 6.283, cell: kind === 'hy' ? 1 : 0, c: kind === 'hy' ? tint(0.95, 1.05, 0.95, 0.08) : leafT() });
        if (kind === 'az') {
          const nF = Math.round(rad * rad * 140 * fmul);
          for (let i = 0; i < nF; i++) for (let cl = 0, ncl = 1 + Math.floor(R() * 2.6); cl < ncl; cl++) { const a = R() * 6.283, e = Math.asin(0.08 + 0.92 * Math.sqrt(R())), ce = Math.cos(e), se = Math.sin(e); const nx = ce * Math.cos(a) / rad, ny = se / h, nz = ce * Math.sin(a) / rad; const n = nrm([nx, ny, nz]);
            const jx = (R() - 0.5) * 0.09 * (cl > 0), jy = (R() - 0.5) * 0.06 * (cl > 0), jz = (R() - 0.5) * 0.09 * (cl > 0); const px = x + ce * Math.cos(a) * rad * 0.97 + n[0] * (0.03 + cl * 0.015) + jx, py = y + se * h * 0.97 + n[1] * (0.03 + cl * 0.015) + jy, pz = z + ce * Math.sin(a) * rad * 0.97 + n[2] * (0.03 + cl * 0.015) + jz; const v = R(); const k = v < 0.08 ? 7 : v < 0.13 ? 12 : 4; const s = (k === 7 ? 0.065 : 0.095) + R() * 0.04; const lift = 0.72 + 0.28 * se;
            L.face.push({ x: px, y: py, z: pz, n, s, cell: k, c: k === 12 ? tint(0.85, 0.8, 0.75) : tint(fc[0] * lift, fc[1] * lift, fc[2] * lift, 0.07) }); }
        } else {
          const nH = Math.max(4, Math.round(rad * rad * 46 * (mob ? 0.7 : 1)));
          for (let i = 0; i < nH; i++) { const a = R() * 6.283, e = 0.25 + R() * 1.1, ce = Math.cos(e), se = Math.sin(e); const n = nrm([ce * Math.cos(a) / rad, se / h, ce * Math.sin(a) / rad]);
            const px = x + ce * Math.cos(a) * rad + n[0] * 0.07, py = y + se * h + n[1] * 0.07, pz = z + ce * Math.sin(a) * rad + n[2] * 0.07; const fade = R() < 0.1, lift = 0.78 + 0.22 * se;
            L.face.push({ x: px, y: py, z: pz, n, s: lace ? 0.26 + R() * 0.1 : 0.21 + R() * 0.08, cell: lace ? 13 : 5, c: fade ? tint(0.72, 0.85, 0.66) : (() => { const w = R() * 0.35; return tint((fc[0] + (1 - fc[0]) * w) * lift, (fc[1] + (1 - fc[1]) * w) * lift, (fc[2] + (1 - fc[2]) * w) * lift, 0.12); })(), flip: !lace }); }
        }
      };
      const iris = (bed, x, z, s) => {
        const y = bed.yAt(x, z) - 0.02; L.blade.push({ x, y, z, sx: 0.55 * s, sy: 0.85 * s, sz: 0.55 * s, ry: R() * 6.283, cell: 2, c: tint(0.95, 1.0, 0.95, 0.08) });
        const nf = 1 + Math.round(R() * 2 + 1 * fmul);
        for (let i = 0; i < nf; i++) { const a = R() * 6.283, d = R() * 0.12 * s; const bud = R() < 0.25; L.upr.push({ x: x + Math.cos(a) * d, y, z: z + Math.sin(a) * d, sx: 0.26, sy: (0.72 + R() * 0.25) * s, ry: R() * 6.283, cell: bud ? 14 : 6, c: tint(1, 1, 1, 0.06) }); }
      };
      const tama = (bed, x, z, s) => { const y = bed.yAt(x, z) - 0.02; L.blade.push({ x, y, z, sx: 0.4 * s, sy: 0.3 * s, sz: 0.4 * s, ry: R() * 6.283, cell: 2, c: tint(0.55, 0.62, 0.5, 0.08) }); };
      const fern = (bed, x, z, ang, s) => { const y = bed.yAt(x, z) - 0.02; L.fern.push({ x, y, z, sx: s, sy: s * 0.95, sz: s, ry: ang, cell: 3, c: tint(0.95, 1.0, 0.9, 0.1) }); };
      for (const bed of beds) {
        const pts = []; const free = (x, z, r) => pts.every((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 > (p[2] + r) ** 2) && bed.inside(x, z, r); const take = (x, z, r) => pts.push([x, z, r]);
        pts.push([bed.x, bed.z, bed.trunk]);
        const polar = (r0, r1, a0, a1) => { const a = a0 + R() * (a1 - a0), r = r0 + Math.sqrt(R()) * (r1 - r0); return [bed.x + Math.cos(a) * r, bed.z + Math.sin(a) * r]; };
        const plant = (n, r0, r1, a0, a1, rad, fn) => { let made = 0; for (let k = 0; k < 400 && made < n; k++) { const [x, z] = polar(r0, r1, a0, a1); const r = rad(); if (!free(x, z, r * 0.8)) continue; take(x, z, r * 0.8); fn(x, z, r); made++; } };
        const P = bed.plan;
        if (bed.round) {
          const o = R() * 6.283;
          // 가장자리: 고사리(테두리 넘어 늘어짐) · 맥문동
          for (let i = 0, n = 10; i < n; i++) { const a = o + (i / n) * 6.283 + (R() - 0.5) * 0.25, r = 2.28; if (R() < 0.62) fern(bed, bed.x + Math.cos(a) * r, bed.z + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a)) + (R() - 0.5) * 0.5, 0.62 + R() * 0.08); else for (let k = 0; k < 2; k++) { const b = a + (k - 0.5) * 0.22; tama(bed, bed.x + Math.cos(b) * (2.15 + R() * 0.15), bed.z + Math.sin(b) * (2.15 + R() * 0.15), 1 + R() * 0.4); } }
          for (const g of P) {
            const a0 = o + g.a0, a1 = o + g.a1;
            if (g.k === 'hy') plant(g.n, 0.95, 1.35, a0, a1, () => 0.5 + R() * 0.12, (x, z, r) => mound(bed, x, z, r, r * (1.25 + R() * 0.2), 'hy', HY[g.c], g.lace));
            if (g.k === 'az') plant(g.n, 1.2, 1.85, a0, a1, () => 0.38 + R() * 0.2, (x, z, r) => mound(bed, x, z, r, r * (0.62 + R() * 0.12), 'az', AZ[g.c]));
            if (g.k === 'ir') plant(g.n, 0.9, 1.9, a0, a1, () => 0.22 + R() * 0.06, (x, z) => iris(bed, x, z, 0.9 + R() * 0.25));
          }
          // 빈 곳에 맥문동 몇 포기
          plant(8, 0.8, 2.0, 0, 6.283, () => 0.14, (x, z) => tama(bed, x, z, 0.8 + R() * 0.3));
        } else {
          const h = bed.half, cs = h - 0.26; const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          corners.forEach(([sx, sz], i) => { const x = bed.x + sx * cs, z = bed.z + sz * cs; if (P.iris && i === P.iris) iris(bed, x, z, 0.8); else mound(bed, x, z, 0.24 + R() * 0.05, 0.17 + R() * 0.04, 'az', AZ[P.c]); });
          for (let s = 0; s < 4; s++) { const [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][s]; const ex = bed.x + dx * (h - 0.2), ez = bed.z + dz * (h - 0.2); if (s % 2 === P.side) fern(bed, ex, ez, Math.atan2(-dz, dx), 0.36); else { tama(bed, ex + dz * 0.2, ez + dx * 0.2, 0.8); tama(bed, ex - dz * 0.2, ez - dx * 0.2, 0.75); } }
        }
      }
      // ---- InstancedMesh 만들기 ----
      const m4 = new T.Matrix4(), qq = new T.Quaternion(), vv = new T.Vector3(), ss = new T.Vector3(), up = new T.Vector3(0, 1, 0), nn = new T.Vector3(), qr = new T.Quaternion();
      const mk = (name, geo, mat, list, setM) => {
        if (!list.length) return null;
        const im = new T.InstancedMesh(geo, mat, list.length); im.name = name; const cell = new Float32Array(list.length * 4);
        list.forEach((it, i) => { setM(it); im.setMatrixAt(i, m4); col.setRGB(it.c[0], it.c[1], it.c[2], T.SRGBColorSpace); im.setColorAt(i, col); cell.set(cellUV(it.cell), i * 4); });
        geo.setAttribute('aCell', new T.InstancedBufferAttribute(cell, 4));
        im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true; im.raycast = () => {}; scene.add(im); return im;
      };
      const std = (it) => { qq.setFromAxisAngle(up, it.ry); vv.set(it.x, it.y, it.z); ss.set(it.sx, it.sy, it.sz ?? it.sx); m4.compose(vv, qq, ss); };
      // 멀리서 줄일 수 있게 꽃 순서를 섞음
      for (let i = L.face.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L.face[i], L.face[j]] = [L.face[j], L.face[i]]; }
      const IM = {
        mound: mk('t6-bed-shrub', moundGeo, plantMat({ amp: 0.012, snow: 0.25, glow: 0.02, rough: 0.9 }), L.mound, std),
        blade: mk('t6-bed-blade', bladeGeo, plantMat({ amp: 0.05, snow: 0.06, glow: 0.03, rough: 0.88 }), L.blade, std),
        fern: mk('t6-bed-fern', fernGeo, plantMat({ amp: 0.06, snow: 0.05, glow: 0.02, rough: 0.9 }), L.fern, std),
        face: mk('t6-bed-flower', faceGeo, plantMat({ amp: 0, ampC: 0.1, glow: 0.1, rough: 0.6 }), L.face, (it) => { nn.set(it.n[0], it.n[1], it.n[2]); qq.setFromUnitVectors(up, nn); qr.setFromAxisAngle(up, R() * 6.283); qq.multiply(qr); vv.set(it.x, it.y, it.z); ss.set(it.s, it.flip ? -it.s * 1.6 : it.s, it.s); m4.compose(vv, qq, ss); }),
        upr: mk('t6-bed-iris', uprGeo, plantMat({ amp: 0.12, glow: 0.08, rough: 0.6 }), L.upr, (it) => { qq.setFromAxisAngle(up, it.ry); vv.set(it.x, it.y, it.z); ss.set(it.sx, it.sy, it.sx); m4.compose(vv, qq, ss); }),
      };
      // ---- 흙면 (원형 · 사각, 테두리 안쪽에 자갈 띠) ----
      {
        const P = [], N = [], UV = [], B = [], K = [], idx = [];
        const vtx = (x, y, z, band, kind) => { P.push(x, y, z); N.push(0, 1, 0); UV.push(0, 0); B.push(band); K.push(kind); return P.length / 3 - 1; };
        for (const bed of beds) {
          if (bed.round) {
            const rings = [0, 0.5, 1.0, 1.5, 1.9, 2.2, 2.3, 2.42, 2.6], seg = 48, base = P.length / 3;
            const c0 = vtx(bed.x, bed.yAt(bed.x, bed.z), bed.z, 0, 0); void c0;
            for (let i = 1; i < rings.length; i++) for (let s = 0; s < seg; s++) { const a = (s / seg) * 6.283, r = rings[i], x = bed.x + Math.cos(a) * r, z = bed.z + Math.sin(a) * r; vtx(x, bed.yAt(x, z), z, r >= 2.42 ? 1 : 0, 0); }
            for (let s = 0; s < seg; s++) idx.push(base, base + 1 + ((s + 1) % seg), base + 1 + s);
            for (let i = 1; i < rings.length - 1; i++) for (let s = 0; s < seg; s++) { const a = base + 1 + (i - 1) * seg + s, b = base + 1 + (i - 1) * seg + ((s + 1) % seg), c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
          } else {
            const n = 8, h = bed.half, base = P.length / 3;
            for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = -h + (2 * h * i) / n, w = -h + (2 * h * j) / n, x = bed.x + u, z = bed.z + w, e = h - Math.max(Math.abs(u), Math.abs(w)); vtx(x, bed.yAt(x, z), z, e < 0.1 ? 1 : 0, 1); }
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
          }
        }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('aBand', new T.Float32BufferAttribute(B, 1)); g.setAttribute('aKind', new T.Float32BufferAttribute(K, 1)); g.setIndex(idx); g.computeVertexNormals();
        const m = new T.MeshStandardMaterial({ map: soilTex, roughness: 0.96, metalness: 0 });
        m.onBeforeCompile = (sh) => {
          sh.vertexShader = 'attribute float aBand, aKind;\nvarying float vBand, vKind;\nvarying vec2 vWXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBand = aBand; vKind = aKind; vWXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
          sh.fragmentShader = 'varying float vBand, vKind;\nvarying vec2 vWXZ;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
            vec2 fw = vWXZ * 1.25; vec2 ff = fract(fw) * 0.94 + 0.03; vec2 gx = dFdx(fw) * 0.5, gy = dFdy(fw) * 0.5;
            vec4 sMoss = textureGrad(map, vec2(ff.x * 0.5, 0.5 + ff.y * 0.5), gx, gy);
            vec4 sGrav = textureGrad(map, vec2(0.5 + ff.x * 0.5, 0.5 + ff.y * 0.5), gx, gy);
            vec4 sPet = textureGrad(map, vec2(ff.x * 0.5, ff.y * 0.5), gx, gy);
            vec4 sNdl = textureGrad(map, vec2(0.5 + ff.x * 0.5, ff.y * 0.5), gx, gy);
            float nz = 0.5 + 0.5 * sin(vWXZ.x * 1.7 + sin(vWXZ.y * 1.3)) * cos(vWXZ.y * 1.9 - vWXZ.x * 0.6);
            vec4 sIn = mix(mix(sMoss, sPet, smoothstep(0.35, 0.75, nz)), mix(sNdl, sMoss, smoothstep(0.3, 0.8, nz)), vKind);
            diffuseColor *= mix(sIn, sGrav, smoothstep(0.3, 0.7, vBand));`);
        };
        m.customProgramCacheKey = () => 'jpfb-soil';
        const sm = new T.Mesh(g, m); sm.name = 't6-bed-soil'; sm.receiveShadow = true; sm.castShadow = false; sm.raycast = () => {}; scene.add(sm);
      }
      // ---- 바람 · 거리별 줄이기 ----
      let cx = 0, cz = 0; for (const b of beds) { cx += b.x / beds.length; cz += b.z / beds.length; }
      const nFace = IM.face ? IM.face.count : 0; let lastLod = -1, lodT = 0;
      TICKS.push((t) => {
        tU.value = t;
        if (t - lodT < 0.4) return; lodT = t;
        const d = Math.hypot(player.x - cx, player.z - cz), lv = d > 160 ? 2 : d > 55 ? 1 : 0; if (lv === lastLod) return; lastLod = lv;
        for (const k of ['blade', 'fern', 'upr']) if (IM[k]) IM[k].visible = lv === 0;
        if (IM.face) { IM.face.visible = lv < 2; IM.face.count = lv === 0 ? nFace : Math.ceil(nFace / 3); }
        if (IM.mound) IM.mound.visible = lv < 2;
      });
      LAY.flowerBeds = { beds: beds.length, mound: L.mound.length, blade: L.blade.length, fern: L.fern.length, flower: L.face.length, iris: L.upr.length };
    }
    pavilion(C.desk.x, C.desk.z, 'desk', C.desk.ry);
    pavilion(C.shop.x, C.shop.z, 'shop', C.shop.ry);
    kaminarimon();
    nakamise();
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
      for (const [g0, g1] of gaps) { balustrade(x, zb, g0, zb, 0, { h: 0.9, B: woodB, step: 2.2 }); x = g1; } balustrade(x, zb, m.x1, zb, 0, { h: 0.9, B: woodB, step: 2.2 });
    }
    for (const [bx, hw] of BRIDGES) {
      const za = m.z0 - 1.8, zb = m.z1 + 1.8, hh = hw > 3 ? 0.9 : 0.7, n = 16;
      const yAt = (t) => hh * Math.sin(Math.PI * t);
      for (let i = 0; i < n; i++) {
        const t0b = i / n, t1b = (i + 1) / n, zA = za + (zb - za) * t0b, zB = za + (zb - za) * t1b, yA = yAt(t0b), yB = yAt(t1b);
        woodLB.quad([bx - hw, yA + 0.04, zA], [bx + hw, yA + 0.04, zA], [bx + hw, yB + 0.04, zB], [bx - hw, yB + 0.04, zB], [0, 1, 0]);
        for (const s of [-1, 1]) woodB.quad([bx + s * hw, yA - 0.5, zA], [bx + s * hw, yB - 0.5, zB], [bx + s * hw, yB + 0.04, zB], [bx + s * hw, yA + 0.04, zA], [s, 0, 0]);
      }
      for (const s of [-1, 1]) {
        balustrade(bx + s * (hw - 0.15), za, bx + s * (hw - 0.15), zb, (t) => yAt(t) + 0.04, { h: 0.85, step: 1.6, B: verB });
        for (const zz of [za, zb]) meshAdd(new T.SphereGeometry(0.2, 8, 6), M.bronze, bx + s * (hw - 0.15), (zz === za ? 0 : 0) + 1.1, zz);
        obs(bx + s * hw - 0.2, bx + s * hw + 0.2, za, zb, 3, -10);
      }
      // (2026-12-16 마감) 다리 기둥이 물 위 30cm에서 끝나 다리 밑에 떠 있었음 → 다리 바닥 밑까지 올리고 두 기둥 위에 가로보
      for (const zz of [(m.z0 + m.z1) / 2 - 1, (m.z0 + m.z1) / 2 + 1]) {
        const yT = yAt((zz - za) / (zb - za)) - 0.005;
        for (const s of [-1, 1]) woodB.box([bx + s * (hw - 0.4), 0, zz], [1, 0], 0.3, 0.3, yT - (lvl - 0.3), lvl - 0.3);
        woodB.box([bx, 0, zz], [1, 0], 2 * (hw - 0.4) + 0.3, 0.26, 0.2, yT - 0.2);
      }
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
    // (2026-12-13 도로 마감) 벽돌 길 ↔ 자갈: 양옆 얇은 경계석 + 천수각 계단 쪽 끝 마감 (높이 5cm, 걷기 안 막음)
    for (const s of [-1, 1]) darkB.box([s * 2.43, 0, (-28.7 + FC.z1) / 2], [0, 1], FC.z1 + 28.7, 0.14, 0.05, 0);
    darkB.box([0, 0, -28.67], [1, 0], 5.0, 0.14, 0.05, 0);
    for (let z = 18; z >= -22; z -= 10) for (const s of [-1, 1]) stoneLantern(s * 6.5, z, 1.1);
    // 뒤뜰: 작은 찻집 + 바위
    jhall(0, -93.5, 6.2, 4.2, 2.6, 0.35, { mat: 'roofS', bay: 2.1, over: 1.2 });
    for (const [x, z, r] of [[-6.5, -95, 1.1], [6.8, -94, 0.9], [-4.5, -90, 0.6], [5, -90.5, 0.7]]) { rockLumps.push([x, z, r]); circ(x, z, r * 1.1, r * 2); }
  }
  // ================= 명소 (성 안뜰 안) =================
  // 3D 모델 하나 불러오기 (첫 메쉬)
  const jpModels = {};
  function jpModel(f) {
    return jpModels[f] || (jpModels[f] = new Promise((res) => new GLTFLoader(LM).load(jpUrl(f), (g) => { let m = null; g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); res(m); }, undefined, (e) => { console.warn('[theme6] model', f, e); res(null); })));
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
    // (2026-12-15 초 실사) 붉은 와로소쿠: 키 · 굵기 개체마다 다름, 윗면은 녹아 파인 웅덩이 + 울퉁불퉁 녹은 테두리, 촛농 줄 3개, 그을린 휜 심지
    // 왁스 반투명 느낌 = 위쪽으로 갈수록 자체 빛(불꽃과 같이 떨림). 불꽃 · 빛무리 · 바닥 빛은 jpCandles()가 한꺼번에 그림 (전의 불꽃 판 · 큰 빛 스프라이트 2장은 없앰)
    const CH = 0.46 * (0.9 + seed * 0.22), cy = 1.2, rr = 0.97 + seed * 0.06;
    const wax = new T.MeshStandardMaterial({ color: 0x9e1f16, roughness: 0.4, metalness: 0, emissive: 0xff5a26, emissiveIntensity: 1 });
    wax.onBeforeCompile = (sh) => {
      sh.uniforms.uT = CNDL.uT; sh.uniforms.uCH = { value: CH };
      sh.vertexShader = 'uniform float uT;\nvarying float vFk;\nvarying float vWy;\nfloat cdH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + CNDL_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 cdC = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vFk = 0.84 + 0.16 * cdN(uT * 1.7, cdH(cdC.xz) + 0.9); vWy = position.y;');
      sh.fragmentShader = 'uniform float uCH;\nvarying float vFk;\nvarying float vWy;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float tr = smoothstep(uCH * 0.55, uCH + 0.004, vWy); totalEmissiveRadiance *= (0.04 + 1.1 * tr * tr) * vFk; }');
    };
    const cp = [[0, 0], [0.055 * rr, 0], [0.064 * rr, CH * 0.5], [0.079 * rr, CH - 0.004], [0.081 * rr, CH + 0.006], [0.077 * rr, CH + 0.012], [0.068 * rr, CH + 0.005], [0.045 * rr, CH - 0.004], [0.018, CH - 0.007], [0, CH - 0.008]].map(([r, h]) => new T.Vector2(r, h));
    const cg = new T.LatheGeometry(cp, 28), cpa = cg.attributes.position;
    for (let i = 0; i < cpa.count; i++) { const y = cpa.getY(i), px = cpa.getX(i), pz = cpa.getZ(i); if (y > CH - 0.003 && Math.hypot(px, pz) > 0.066 * rr) { const a = Math.atan2(pz, px); cpa.setY(i, y - (0.5 + 0.5 * Math.sin(a * 3 + seed * 7) * Math.sin(a * 5 + seed * 3)) * 0.016); } }
    cg.computeVertexNormals();
    const cd = new T.Mesh(cg, wax); cd.position.y = cy; cd.castShadow = true; G.add(cd);
    const R2 = treeRng(Math.round(seed * 9999) + 7);
    for (let k = 0; k < 3; k++) { const a = R2() * 6.28, L = 0.05 + R2() * (0.1 + k * 0.05), rad = 0.009 + R2() * 0.006, dg = new T.CapsuleGeometry(rad, L, 3, 6); const dm = new T.Mesh(dg, wax); dm.position.set(Math.cos(a) * 0.078 * rr, cy + CH - L / 2 - 0.004, Math.sin(a) * 0.078 * rr); G.add(dm); }
    const wk = new T.Mesh(new T.CylinderGeometry(0.0045, 0.006, 0.045, 5), new T.MeshBasicMaterial({ color: 0x120c08 })); wk.position.y = cy + CH + 0.012; wk.rotation.z = 0.2 + seed * 0.15; G.add(wk);
    CNDL.f.push([x, y0 + cy + CH + 0.004, z, 0.046, 0.1]); CNDL.g.push([x, y0 + cy + CH + 0.05, z, 0.42, 0.85]); CNDL.p.push([x, y0 + 0.012, z, 1.3, 0.28, 0, 'ground']);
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
    for (const [x, z, ry, t] of [[12.5, -3, 0.6, 'st'], [15, 2, -1.2, 'lie'], [18.2, 6.5, 2.2, 'st'], [24.5, 3.5, -2.6, 'lie'], [28.8, -2.5, 1.4, 'st'], [30.5, 8, -0.4, 'st'], [13.5, 12.5, 2.9, 'lie'], [21.5, 14.5, 0.3, 'st'], [27.5, 16.5, -1.9, 'lie'], [16.5, 19, 1.0, 'st'], [31, 20.5, 2.4, 'lie'], [11, 7.5, -2.2, 'st']]) if (t !== 'st') DEER.push([x, z, ry, t]); // (2026-12-21) 서 있는 사슴은 체험 '사슴 센베이' 무리(japan-exp.js)가 대신함, 누운 사슴은 그대로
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
    TICKS.push((t) => { for (const s of list) { const k = (t * 0.12 + s.ph) % 1; s.sp.position.set(s.x + Math.sin(t * 0.3 + s.ph * 6) * 0.3, -0.2 + k * 3.2, s.z); const sc = 1.2 + k * 2.6; s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = 0.38 * Math.sin(Math.PI * k); } }); // (2026-12-14 물 실사) 김 0.3 → 0.38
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
    // 망루 두 채(x ±31~37) · 뒷문채(x ±9.2) 처마 밑으로 들어간 대나무 빼기 (2026-12-22 겹침 점검)
    // 목록에서 지우지 않고 굵기를 0으로: bambooMesh 뒤 난수 순서(먼 나무 종류 · 방향)가 그대로
    { const cut = (x, z) => (Math.abs(x) > 29.6 && z < -95.6) || (Math.abs(x) < 10.6 && z < -96.4);
      for (const b of BAMBOO) if (cut(b[0], b[1])) b[3] = 0;
      for (let i = CIRC.length - 1; i >= 0; i--) if (CIRC[i][2] === 0.12 && CIRC[i][3] === 12 && cut(CIRC[i][0], CIRC[i][1])) CIRC.splice(i, 1); }
    NOTREE.push([-34, -7, -100, -84], [7, 34, -100, -84]);
    signPost(-12.2, -85.4, 0, 'onsen'); infoBox('onsen', ox, 2, oz, 13, 4, 9);
  }
  function bambooMesh() {
    if (!BAMBOO.length) return;
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    const sway = (m, amp) => { m.customProgramCacheKey = () => 'bamboo-' + amp; m.onBeforeCompile = (s) => { s.uniforms.tW = treeWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.13;\n#else\nfloat ph=0.;\n#endif\nfloat sw=${amp};transformed.x+=sin(tW*1.1+ph)*sw;transformed.z+=cos(tW*.9+ph)*sw*.6;`); }; return m; };
    // 2026-12-22 그래픽 고급화: 줄기 = 마디 · 결 있는 대나무 그림(8면), 잎 = 둥글게 깎은 덩어리 → 가는 잎 다발 판 다섯 장(알파). 난수 순서 · 자리는 그대로
    const cvTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const culmTex = cvTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#56762e'); gr.addColorStop(0.45, '#a6c466'); gr.addColorStop(1, '#4a6626'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(40,60,20,.09)' : 'rgba(225,238,175,.09)'; g.fillRect((k * 37) % w, 0, 1 + (k % 3), h); }
      for (let y = 18; y < h; y += 37) { g.fillStyle = 'rgba(60,80,30,.28)'; g.fillRect(0, y - 7, w, 7); g.fillStyle = 'rgba(38,50,16,.8)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(232,242,192,.5)'; g.fillRect(0, y + 3, w, 2); } });
    const leafTex = cvTex(256, 256, (g) => { let s = 5521; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let k = 0; k < 12; k++) { const bx = 30 + r() * 196, by = 30 + r() * 196, a0 = r() * Math.PI * 2;
        for (let j = 0; j < 7; j++) { const a = a0 + (j - 3) * 0.42 + (r() - 0.5) * 0.3, L = 36 + r() * 30, wd = 5 + r() * 3, v = 70 + ((r() * 60) | 0);
          g.save(); g.translate(bx + (Math.cos(a) * L) / 2, by + (Math.sin(a) * L) / 2); g.rotate(a); g.fillStyle = `rgb(${(v * 0.5) | 0},${v + 55},${(v * 0.3) | 0})`; g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, -wd, L / 2, 0); g.quadraticCurveTo(0, wd, -L / 2, 0); g.fill(); g.restore(); } } });
    const cg = new T.CylinderGeometry(0.075, 0.095, 1, 8, 6, true); cg.translate(0, 0.5, 0);
    const cm = sway(new T.MeshStandardMaterial({ map: culmTex, roughness: 0.45, emissive: 0x0e1608, emissiveIntensity: 0.5 }), 'position.y*position.y*.5');
    const im = new T.InstancedMesh(cg, cm, BAMBOO.length);
    BAMBOO.forEach(([x, z, h, s], i) => { e.set((rnd() - 0.5) * 0.06, rnd() * 6, (rnd() - 0.5) * 0.06); q.setFromEuler(e); v.set(x, 0, z); sc.set(s, h, s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-bamboo'; scene.add(im);
    const P = [], N = [], U = [];
    const card = (cy, ry, tilt, w, h) => { const c = Math.cos(ry), s = Math.sin(ry), ax = [c, 0, -s], up = [s * Math.sin(tilt), Math.cos(tilt), c * Math.sin(tilt)];
      const n0 = [ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]], nl = Math.hypot(n0[0] * 0.4, n0[1] * 0.4 + 1, n0[2] * 0.4), nrm = [(n0[0] * 0.4) / nl, (n0[1] * 0.4 + 1) / nl, (n0[2] * 0.4) / nl]; // 위를 보는 법선: 양면 판이 뒷면에서 검게 안 보이게
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { P.push(ax[0] * (u - 0.5) * w + up[0] * (v - 0.5) * h, cy + up[1] * (v - 0.5) * h, ax[2] * (u - 0.5) * w + up[2] * (v - 0.5) * h); N.push(...nrm); U.push(u, v); } };
    for (let k = 0; k < 3; k++) card(-0.7, (k * Math.PI) / 3, 0, 2.8, 3.0);
    card(-0.4, 0.5, 0.9, 2.6, 2.4); card(-1.4, 2.1, 0.95, 2.4, 2.2);
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); lg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); lg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    const lm = sway(new T.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.8, emissive: 0x0e1608, emissiveIntensity: 0.4 }), '.5');
    const il = new T.InstancedMesh(lg, lm, BAMBOO.length); il.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafTex, alphaTest: 0.45 });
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
  // (2026-12-22 oNR2) MSAA 로 찍은 임포스터 그림을 MSAA 없는 텍스처로 그대로 옮기고 MSAA 렌더 타깃은 지움: 그림은 같고, MSAA 색·깊이 버퍼(일본 폰 약 36MB)를 계속 들고 있지 않음
  function dropMsaa(rt) {
    const out = new T.WebGLRenderTarget(rt.width, rt.height, { depthBuffer: false }), s = rt.texture, d = out.texture;
    d.colorSpace = s.colorSpace; d.generateMipmaps = s.generateMipmaps; d.minFilter = s.minFilter; d.magFilter = s.magFilter; d.anisotropy = s.anisotropy;
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { m: { value: s } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D m; varying vec2 u; void main() { gl_FragColor = texture2D(m, u); }', depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false }));
    q.frustumCulled = false; const p = renderer.getRenderTarget();
    renderer.setRenderTarget(out); renderer.render(q, new T.Camera()); renderer.setRenderTarget(p);
    q.geometry.dispose(); q.material.dispose(); rt.dispose(); return out;
  }
  function bakeImpostor(parts, bg, size = 512) {
    const sc = new T.Scene(), bb = new T.Box3();
    for (const [g, m] of parts) { sc.add(new T.Mesh(g, m)); g.computeBoundingBox(); bb.union(g.boundingBox); }
    sc.add(new T.HemisphereLight(0xc8d0dc, 0x4a4640, 1.2)); const dl = new T.DirectionalLight(0xeef2f8, 0.55); dl.position.set(0.4, 1, 1); sc.add(dl);
    const hw = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 * 1.04, h = (bb.max.y - Math.max(0, bb.min.y)) * 1.02, cy = Math.max(0, bb.min.y) + h / 2;
    const cam = new T.OrthographicCamera(-hw, hw, h / 2, -h / 2, 0.1, 100); cam.position.set(0, cy, 50); cam.lookAt(0, cy, 0);
    const W = Math.round(size * Math.min(2, (2 * hw) / h) / 4) * 4, rt = new T.WebGLRenderTarget(W, size, { samples: 4 });
    rt.texture.colorSpace = T.SRGBColorSpace; rt.texture.generateMipmaps = true; rt.texture.minFilter = T.LinearMipmapLinearFilter; rt.texture.anisotropy = 4;
    const pRT = renderer.getRenderTarget(), pC = renderer.getClearColor(new T.Color()), pA = renderer.getClearAlpha(), pTM = renderer.toneMapping;
    renderer.setRenderTarget(rt); renderer.setClearColor(bg, 0); renderer.clear(); renderer.render(sc, cam);
    renderer.setRenderTarget(pRT); renderer.setClearColor(pC, pA);
    const P = [], U = [], N = [], I = [];
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = Math.cos(a) * hw, az = Math.sin(a) * hw, b = P.length / 3, y0 = Math.max(0, bb.min.y); P.push(-ax, y0, -az, ax, y0, az, ax, y0 + h, az, -ax, y0 + h, -az); U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let j = 0; j < 4; j++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setIndex(I); geo.computeBoundingSphere();
    const out = dropMsaa(rt); return { geo, mat: new T.MeshBasicMaterial({ map: out.texture, alphaTest: 0.5, side: T.DoubleSide }), rt: out };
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
    const imp = bakeImpostor(parts, bg);
    const card = new T.InstancedMesh(imp.geo, imp.mat, n); card.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); card.frustumCulled = false; card.name = 't6-tree-' + name + '-card'; scene.add(card);
    treeLod(name, mats, cols, his, card, nearR, cap);
  }
  // 나무가 건물 · 성벽 · 표지판에 파고들지 않게 (2026-12-11 태현님 요청)
  // 수관 반지름(나무 모양에서 잰 값 × 크기)이 장애물(건물 · 담 상자, 큰 원, 표지판)과 겹치면 크기를 85 · 70 · 55%로 줄여 보고, 그래도 겹치면 그 나무는 뺌
  function treeClear(list, rad, hb, ht) {
    const big = OBS.filter((o) => o[4] - Math.max(o[5], -1) > 1.4), bigC = CIRC.filter((c) => c[2] >= 0.9 && c[3] > 1.4);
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
    for (const A of [SAKURA, FIR_NEAR, FAR_CH, FAR_FIR]) { const k = A.filter((t) => !MH_KEEP(t[0], t[2])); A.length = 0; A.push(...k); } // 대문 앞 나무 빼기
    for (let i = CIRC.length - 1; i >= 0; i--) if (CIRC[i][2] === 0.35 && CIRC[i][3] === 3 && MH_KEEP(CIRC[i][0], CIRC[i][1])) CIRC.splice(i, 1); // 뺀 나무의 줄기 충돌(circ 0.35)도 지움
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
    // 센본 도리이 길(senbon() 의 px 와 같은 줄) 안에 선 나무 빼기: treeClear 가 담에서 밀어낸 뒤 자리로 봄 (2026-12-22 겹침 점검)
    { const px = (z) => 26 + 1.6 * Math.sin((z + 36.5) / 6.5), inT = (t) => t[2] < -33 && t[2] > -79 && Math.abs(t[0] - px(t[2])) < 2.6;
      for (const A of [SAKURA, FIR_NEAR]) for (let i = A.length - 1; i >= 0; i--) if (inT(A[i])) { const [x, , z] = A[i]; A.splice(i, 1); for (let j = CIRC.length - 1; j >= 0; j--) if (CIRC[j][2] < 0.9 && Math.abs(CIRC[j][0] - x) < 0.01 && Math.abs(CIRC[j][1] - z) < 0.01) CIRC.splice(j, 1); } }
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
    // (2026-12-13 도로 마감) 자갈 ↔ 정원(풀밭 · 눈) 경계: 자갈 칸 끝 선을 따라 얇은 경계석(폭 0.14, 높이 5cm). 걷기는 막지 않음 (충돌 없음)
    // 자갈 칸은 0.5m 격자라 경계석은 실제 자갈 끝(격자 선)에 맞춤. 같은 짙은 돌(darkB)에 합쳐 draw call 늘지 않음
    const sx = (v) => x0 + Math.round((v - x0) / st) * st, sz = (v) => z0 + Math.round((v - z0) / st) * st, EH = 0.05, EW = 0.14;
    const inFC = (x, z) => x > x0 && x < x1 && z > z0 && z < z1;
    const run2 = (fixed, a0, a1, alongX, outX, outZ) => { // 경계선 위를 0.5m씩 걸으며 바깥 칸이 자갈인 구간만 경계석
      let s = null; const flush = (e) => { if (s == null || e - s < 0.2) { s = null; return; } const m = (s + e) / 2; if (alongX) darkB.box([m, 0, fixed], [1, 0], e - s + EW, EW, EH, 0); else darkB.box([fixed, 0, m], [0, 1], e - s + EW, EW, EH, 0); s = null; };
      for (let a = a0; a < a1 - 1e-6; a += st) { const c = a + st / 2, px = alongX ? c : fixed + outX * st / 2, pz = alongX ? fixed + outZ * st / 2 : c; const g = inFC(px, pz) && open(px, pz); if (g && s == null) s = a; if (!g) flush(a); }
      flush(a1);
    };
    for (const g of GARDEN5) {
      const gx0 = sx(g[0]), gx1 = sx(g[1]), gz0 = sz(g[2]), gz1 = sz(g[3]);
      run2(gz0, gx0, gx1, true, 0, -1); run2(gz1, gx0, gx1, true, 0, 1); run2(gx0, gz0, gz1, false, -1, 0); run2(gx1, gz0, gz1, false, 1, 0);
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
    railing(T, scene, { x0: -PER_X + 1, x1: PER_X - 1, z: z0 - 0.4, step: 2.4, h: 1.05, style: 'wood', name: 't6-sea-rail' }); // 네모 나무 기둥 · 각진 난간대 → 둥근 나무 기둥 + 청동 꼭지
    for (let x = -96; x <= 96; x += 16) if (Math.abs(x) > 6) stoneLantern(x, z0 + 1.0, 0.95);
    // 벤치: 상자 벤치 → 실사 공원 벤치(앉는 쪽이 강/바다 = -z)
    { const RB = []; for (let x = -88; x <= 88; x += 16) { RB.push([x, 0, z0 + 3.2, Math.PI]); obs(x - 1.15, x + 1.15, z0 + 2.9, z0 + 3.5, 1.0); } placeProps(T, scene, 'bench-park', RB, { name: 't6-sea-bench' }); }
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
    const holeAt = (x, z) => HOLES.some((h) => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) || !!inWater(x, z) || ISLES.some(([ix, iz, ir]) => (x - ix) ** 2 + (z - iz) ** 2 < (ir + 0.3) ** 2);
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
  const HT = { top: C.hall.y, bat: 1.5, hx: 20.3, zb: 20.3, zf: 22.3, stairW: 3.6, stairL: 12 }; // (12-31) 몸체 넓힘: 바깥 화단 끝(±21.8)은 그대로, 화단 3 → 1.5
  // 천수각 돌 기단 (이시가키): 위는 자갈 마당, 앞 가운데 돌계단
  function hallTerrace() {
    const X = LAY.FX, Z = LAY.FZ, t0 = [1, 0], top = HT.top, sw = HT.stairW, L = HT.stairL, b = HT.bat;
    const x0 = X - HT.hx, x1 = X + HT.hx, z0 = Z - HT.zb, z1 = Z + HT.zf;
    ishiMass(x0, x1, z0, z1, top, { bat: b, obs: false, topB: gravelB });
    FLOORS.push({ k: 'rect', x0, x1, z0, z1, y: top });
    obs(x0 - b, x0, z0 - b, z1 + b, top + 2.2, -1); obs(x1, x1 + b, z0 - b, z1 + b, top + 2.2, -1); obs(x0, x1, z0 - b, z0, top + 2.2, -1);
    obs(x0, X - sw - 0.3, z1, z1 + b, top + 2.2, -1); obs(X + sw + 0.3, x1, z1, z1 + b, top + 2.2, -1);
    const n = Math.round(top / 0.2);
    for (let k = 0; k < n; k++) { const za = z1 + (L * k) / n, h = top * (1 - k / n); stoneB.box([X, 0, za + L / n / 2], t0, sw * 2 - 0.4, L / n + 0.02, h, 0); for (const s of [-1, 1]) ishiB.box([X + s * sw, 0, za + L / n / 2], t0, 0.6, L / n + 0.02, h + 0.8, 0); }
    for (const s of [-1, 1]) obs(X + s * sw - 0.3, X + s * sw + 0.3, z1, z1 + L, top + 1.2, -10);
    FLOORS.push({ k: 'rampZ', x0: X - sw + 0.2, x1: X + sw - 0.2, z0: z1, z1: z1 + L, y0: top, y1: 0 });
    const wh = 1.1, e = 0.35;
    const lowWall = (ax, az, bx, bz) => { const Lw = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / Lw, tz = (bz - az) / Lw; plasterB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], Lw, 0.45, wh, top); yellowCoping(ax, az, bx, bz, top + wh, 'roofK', 1.0, 0.3); };
    lowWall(x0 + e, z0 + e, x1 - e, z0 + e); lowWall(x0 + e, z0 + e, x0 + e, z1 - e); lowWall(x1 - e, z0 + e, x1 - e, z1 - e); lowWall(x0 + e, z1 - e, X - sw, z1 - e); lowWall(X + sw, z1 - e, x1 - e, z1 - e);
    for (const s of [-1, 1]) { stoneLantern(X + s * 6.5, z1 - 2.6, 1.15, top); bigPines.push([X + s * 13.5, top, z1 - 2.8, 0.95]); }
    for (let k = 0; k < 14; k++) glowPts.push(X - HT.hx - b + 0.6 + (k * (2 * HT.hx + 2 * b - 1.2)) / 13, 0.5, z1 + b + 0.6);
  }
  function fortress() {
    const F = FT, Y = LAY.FY, h1 = F.h1, I = F.inner, hf = F.half, t0 = [1, 0];
    hallTerrace();
    FG = new T.Group(); FG.name = 't5-fortress'; FG.position.set(LAY.FX, Y, LAY.FZ); FG.rotation.y = LAY.fYaw; scene.add(FG); FG.updateMatrixWorld(true);
    const g = -Y;
    // ---- 천수각 바깥 (히메지성 느낌): 1층 = 봉안당 (흰 회벽 · 검은 판벽 · 창) + 위로 4층 · 층마다 처마 · 박공 · 금 샤치호코 ----
    { const ri = I - 0.1, ro = hf + 0.2, wr = ro - ri, rc = (ro + ri) / 2; fDark.box([0, 0, -rc], t0, ro * 2, wr, 0.535, -0.505); fDark.box([0, 0, rc], t0, ro * 2, wr, 0.535, -0.505); fDark.box([-rc, 0, 0], t0, wr, ri * 2, 0.535, -0.505); fDark.box([rc, 0, 0], t0, wr, ri * 2, 0.535, -0.505); }
    fPlaster.box([0, 0, -(hf + I) / 2], t0, hf * 2, hf - I, h1, 0); fPlaster.box([-(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0); fPlaster.box([(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0);
    const dw = F.door, dh = 4.6, zf = (hf + I) / 2;
    for (const s of [-1, 1]) fPlaster.box([(s * (dw + hf)) / 2, 0, zf], t0, hf - dw, hf - I, h1, 0); // (12-31) 가운데 x = (문 끝 + 벽 끝) / 2: 전에는 hf / 2 라 벽이 문 안으로 0.9m 씩 들어와 보이는 문이 좁았음
    fPlaster.box([0, 0, zf], t0, dw * 2, hf - I, h1 - dh, dh);
    fBlack.box([0, 0, hf + 0.05], t0, dw * 2 + 0.7, 0.14, 0.34, dh);
    for (const s of [-1, 1]) fBlack.box([s * (dw + 0.1), 0, hf + 0.05], t0, 0.26, 0.14, dh, 0);
    // 아래 검은 판벽 (문 자리 빼고)
    const bandH = 3.4;
    fBlack.box([0, 0, -hf - 0.05], t0, hf * 2 + 0.1, 0.1, bandH, 0);
    for (const s of [-1, 1]) fBlack.box([s * (hf + 0.05), 0, 0], [0, 1], hf * 2 + 0.1, 0.1, bandH, 0);
    for (const s of [-1, 1]) fBlack.box([s * (dw + 0.24 + (hf - dw - 0.24) / 2), 0, hf + 0.05], t0, hf - dw - 0.24, 0.1, bandH, 0);
    // 1층 창
    for (const s of [-1, 1]) winRow(fWin, s * (dw + 0.3 + (hf - dw - 0.3) / 2), hf + 0.11, 'x', 1, hf - dw - 2.0, 5.4, 3, 1.2, 1.1);
    winRow(fWin, 0, -hf - 0.11, 'x', -1, hf * 2 - 3, 5.4, 7, 1.2, 1.1);
    for (const s of [-1, 1]) winRow(fWin, s * (hf + 0.11), 0, 'z', s, hf * 2 - 3, 5.4, 7, 1.2, 1.1);
    // 문 위 현관 지붕 (기둥 2 + 작은 박공)
    const pw = dw + 1; // 현관 기둥 x (문 반폭 따라감, 문 1.8 일 때 2.8)
    for (const s of [-1, 1]) { fBlack.box([s * pw, 0, hf + 2.6], t0, 0.4, 0.4, 5.2, 0); circ(LAY.FX + s * pw, LAY.FZ + hf + 2.6, 0.32, Y + 6, Y - 0.5); }
    fBlack.box([0, 0, hf + 2.6], t0, 2 * pw + 0.6, 0.4, 0.5, 4.8);
    fRoofs.push({ geo: roofGeo(2 * pw + 2.8, 4.8, 1.6, { ridge: 2 * pw - 0.6, lift: 0.4 }), x: 0, y: 5.3, z: hf + 2.0, ry: 0, mat: 'roofK' });
    hafu(0, 5.75, hf + 3.95, 0, 2 * pw + 1, 1.9, 2.2, fKawara, fPlaster, fGold);
    // 현판
    { const pl = plaque(FG, TXT.fort, 0, 8.45, hf + 0.13, 0, 6.4, { w: 1024, h: 230, bg: '#1c1a18' }); pickables.push({ mesh: pl, kind: 'info', key: 'hall' }); }
    // 1층 처마 + 박공
    fDark.box([0, 0, 0], t0, hf * 2 + 0.6, hf * 2 + 0.6, 0.2, h1 - 0.3); // (2026-12-13 마감) 0.35 → 0.2: 윗면이 1층 지붕 면 위로 삐져나와 검은 삼각 조각이 보이던 것
    roofT(fRoofs, hf * 2 + 6.4, hf * 2 + 6.4, 3.6, { tMax: 0.46, lift: 1.9 }, 0, h1 - 0.2, 0, 0, 'roofK', 0.6, 'soffitW', 'goldD');
    hafu(0, h1 + 0.5, hf + 1.4, 0, 10, 3.6, 2.4, fKawara, fPlaster, fGold);
    for (const s of [-1, 1]) hafu(s * (hf + 1.4), h1 + 0.5, 0, (s * Math.PI) / 2, 9, 3.4, 2.4, fKawara, fPlaster, fGold);
    // 위층들 (2026-12-11 웅장하게, 태현님 요청): 4층 → 5층 · 층마다 더 높게 · 처마 더 깊고 두껍게(흰 처마 밑 + 처마 끝 금선) · 끝 더 들림
    //   · 2층 앞 가라하후(곡선 박공) · 층마다 검은 띠 · 맨 위층 둘레 툇마루 + 검은 난간 · 샤치호코 더 크게
    const tiers = KEEP_TIERS;
    let ty = h1;
    tiers.forEach(([tw, td, th], i) => {
      const y0 = ty + 0.6, last = i === tiers.length - 1;
      fPlaster.box([0, 0, 0], t0, tw, td, th, y0);
      const nW = Math.max(2, Math.round(tw / 2.8)), nD = Math.max(2, Math.round(td / 2.8));
      for (const s of [-1, 1]) { winRow(fWin, 0, s * (td / 2 + 0.04), 'x', s, tw - 2, y0 + th * 0.4, nW, 1.0, 1.0); winRow(fWin, s * (tw / 2 + 0.04), 0, 'z', s, td - 2, y0 + th * 0.4, nD, 1.0, 1.0); }
      fBlack.box([0, 0, 0], t0, tw + 0.12, td + 0.12, 0.26, y0 + th * 0.4 - 0.55);
      // 나게시(가로 돋을 띠) 2줄 + 층 모서리 검은 옻칠 귀기둥 · 금 귀장식 (2026-12-12 고급화)
      for (const yy of [y0 + th * 0.4 + 1.35, y0 + 0.25]) fPlaster.box([0, 0, 0], t0, tw + 0.14, td + 0.14, 0.16, yy);
      for (const [a, b2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { fBlack.box([a * (tw / 2 + 0.02), 0, b2 * (td / 2 + 0.02)], t0, 0.34, 0.34, th - 0.2, y0); fGold.box([a * (tw / 2 + 0.02), 0, b2 * (td / 2 + 0.02)], t0, 0.4, 0.4, 0.14, y0 + th * 0.4 + 1.34); fGold.box([a * (tw / 2 + 0.02), 0, b2 * (td / 2 + 0.02)], t0, 0.4, 0.4, 0.14, y0 + 0.24); }
      fDark.box([0, 0, 0], t0, tw + 0.4, td + 0.4, 0.25, y0 + th - 0.2);
      if (!last) {
        const ey = y0 + th - 0.1, ex = 3.2, hy = y0 + th + 0.4, hz = td / 2 + 1.6, hx = tw / 2 + 1.6, H = [fKawara, fPlaster, fGold];
        roofT(fRoofs, tw + ex * 2, td + ex * 2, 3.4, { tMax: 0.46, lift: 1.7 }, 0, ey, 0, 0, 'roofK', 0.5, 'soffitW', 'goldD');
        if (i === 0) { karaHafu(fRoofs, 0, ey + 0.55, td / 2 + 1.5, 8.2, 4.4, 2.1, fPlaster, fGold); for (const s of [-1, 1]) hafu(s * hx, hy, 0, (s * Math.PI) / 2, 8, 3.2, 2.2, ...H); }
        if (i === 1) for (const s of [-1, 1]) { hafu(s * 4.4, hy, hz, 0, 6, 2.8, 2.0, ...H); hafu(s * 4.4, hy, -hz, Math.PI, 6, 2.8, 2.0, ...H); }
        if (i === 2) { hafu(0, hy, hz, 0, 6.6, 2.8, 2.0, ...H); for (const s of [-1, 1]) hafu(s * hx, hy, 0, (s * Math.PI) / 2, 6, 2.6, 2.0, ...H); }
        if (i === 3) for (const s of [-1, 1]) { hafu(s * 3.0, hy, hz, 0, 4.6, 2.2, 1.8, ...H); hafu(s * 3.0, hy, -hz, Math.PI, 4.6, 2.2, 1.8, ...H); }
        ty = y0 + th;
        return;
      }
      const rw = tw + 6, rd = td + 6, rh = 6.0, ridge = rw - rd + 5, ry0 = y0 + th + 0.2;
      roofT(fRoofs, rw, rd, rh, { ridge, lift: 1.8 }, 0, ry0, 0, 0, 'roofK', 0.5, 'soffitW', 'goldD');
      for (const s of [-1, 1]) hafu(s * (ridge / 2 + 0.35), ry0 + rh * 0.42, 0, (s * Math.PI) / 2, rd * 0.42, rh * 0.56, 0.8, fKawara, fPlaster, fGold);
      hafu(0, ry0 + 0.5, td / 2 + 2.2, 0, 5.4, 2.4, 2.0, fKawara, fPlaster, fGold);
      fDark.box([0, 0, 0], t0, ridge + 0.6, 0.6, 0.6, ry0 + rh - 0.3);
      for (const s of [-1, 1]) shachi(s * (ridge / 2 + 0.3), ry0 + rh + 0.05, 0, 1.6, s > 0 ? Math.PI / 2 : -Math.PI / 2, FG);
      // 맨 위층 둘레 툇마루 + 검은 난간
      { const bw = tw + 2.0, bd = td + 2.0, by = y0 + 0.02, nn = (L) => Math.max(2, Math.round(L / 1.2));
        fDark.box([0, 0, 0], t0, bw, bd, 0.18, by);
        for (const s of [-1, 1]) {
          for (const [yy, hh] of [[by + 1.05, 0.12], [by + 0.6, 0.08]]) { fBlack.box([0, 0, (s * bd) / 2], t0, bw, 0.12, hh, yy); fBlack.box([(s * bw) / 2, 0, 0], [0, 1], bd, 0.12, hh, yy); }
          for (let k = 0; k <= nn(bw); k++) fBlack.box([-bw / 2 + (k * bw) / nn(bw), 0, (s * bd) / 2], t0, 0.15, 0.15, 1.0, by + 0.18);
          for (let k = 1; k < nn(bd); k++) fBlack.box([(s * bw) / 2, 0, -bd / 2 + (k * bd) / nn(bd)], t0, 0.15, 0.15, 1.0, by + 0.18);
        } }
      LAY.keepTop = Y + ry0 + rh;
    });
    // 처마 끝 · 현관 등
    for (const [x, z] of [[-hf - 2.6, -hf - 2.6], [hf + 2.6, -hf - 2.6], [-hf - 2.6, hf + 2.6], [hf + 2.6, hf + 2.6]]) { fLanterns.push({ x, y: h1 - 1.6, z, s: 0.9 }); fGlow.push(x, h1 - 1.65, z); }
    for (const s of [-1, 1]) { fLanterns.push({ x: s * pw, y: 4.3, z: hf + 2.6, s: 0.85 }); fGlow.push(s * pw, 4.25, hf + 2.6); }
    // 밤 조명: 흰 벽을 아래에서 비추는 빛 점
    for (let a = -hf; a <= hf; a += 3) for (const [x, z] of [[a, hf + 4.6], [a, -hf - 4.6], [hf + 4.6, a], [-hf - 4.6, a]]) if (!(z > hf && Math.abs(x) < 3.6)) fGlow.push(x, 0.35, z);
    // 실내 천장 판 + 우물반자
    fDark.box([0, 0, 0], t0, I * 2, I * 2, h1 - F.ceil, F.ceil);
    fFloor.box([0, 0, 0], t0, I * 2, I * 2, 0.02, -0.01);
    M.hinoki ||= new T.MeshStandardMaterial({ color: 0xc8a272, roughness: 0.58, emissive: 0x24180c, emissiveIntensity: 0.25 });
    M.sumi ||= new T.MeshStandardMaterial({ color: 0x2a211b, roughness: 0.38, metalness: 0.05 });
    M.keyaki ||= new T.MeshStandardMaterial({ color: 0x7a5234, roughness: 0.6 });
    M.chochin ||= new T.MeshStandardMaterial({ color: 0xfff4e2, emissive: 0xffdcaa, emissiveIntensity: 1.05, roughness: 0.8 });
    { const tt = floorTex(); tt.repeat.set((I * 2) / 3.2, (I * 2) / 6.4); const tm = new T.Mesh(new T.PlaneGeometry(I * 2, I * 2), new T.MeshStandardMaterial({ map: tt, roughness: 0.32, metalness: 0.05, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); tm.rotation.x = -Math.PI / 2; tm.position.y = 0.03; tm.receiveShadow = true; tm.name = 't6-floor'; FG.add(tm); }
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
      const tt = tatamiTex(); tt.repeat.set(1, 1);
      iDark.box([cx, 0, cz], t0, 2.84, 2.84, 0.06, 0);
      const tm = new T.Mesh(new T.PlaneGeometry(2.7, 2.7), new T.MeshStandardMaterial({ map: tt, roughness: 0.92 })); tm.rotation.x = -Math.PI / 2; tm.position.set(cx, 0.065, cz); tm.receiveShadow = true; FG.add(tm);
      const px = -fz, pz = fx, tx = cx + fx * 0.78, tz = cz + fz * 0.78;
      iDark.box([tx, 0, tz], [px, pz], 1.3, 0.46, 0.34, 0.06);
      burnerSet(tx, tz, 0.4); orinSet(tx + px * 0.42, tz + pz * 0.42, 0.4); offerSet(tx - px * 0.42, tz - pz * 0.42, 0.4, Math.atan2(fx, fz) + Math.PI);
      fortCircles.push([tx, tz, 0.55]);
      const cushM = new T.MeshStandardMaterial({ color: 0x3e4a6a, roughness: 0.92 });
      for (const sd of [-0.42, 0.42]) { const c = new T.Mesh(new T.BoxGeometry(0.6, 0.09, 0.64), cushM); c.position.set(cx - fx * 0.35 + px * sd, 0.11, cz - fz * 0.35 + pz * sd); c.rotation.y = Math.atan2(fx, fz); FG.add(c); }
    };
    worship(-10.6 * KS, 0, -1, 0); worship(0, -10.6 * KS, 0, -1); worship(10.6 * KS, 0, 1, 0);
    keepBuild();
    { const ct = cofferTex(); const c = new T.Mesh(new T.PlaneGeometry(I * 2, I * 2), new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffead0, emissiveIntensity: 0.42, roughness: 0.85 })); c.rotation.x = Math.PI / 2; c.position.y = F.ceil - 0.02; FG.add(c); }
    // 실내 벽 마감
    {
      const lt = liningTex();
      const panel = (cx, cz, ry, len) => { const tx = lt.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.2)), 1); const m = new T.Mesh(new T.PlaneGeometry(len, F.ceil), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffe6c4, emissiveIntensity: 0.42, roughness: 0.8 })); m.position.set(cx, F.ceil / 2, cz); m.rotation.y = ry; FG.add(m); m.receiveShadow = true; };
      panel(0, -I + 0.01, 0, I * 2); panel(-I + 0.01, 0, Math.PI / 2, I * 2); panel(I - 0.01, 0, -Math.PI / 2, I * 2);
      for (const s of [-1, 1]) panel(s * (dw + I) / 2, I - 0.01, Math.PI, I - dw);
    }
    // 기둥 4개 → 와시(창호지)로 감싼 빛 기둥: 칸을 가리던 검은 기둥 대신 은은한 빛
    { const sj = shojiTex(); const sjM = new T.MeshStandardMaterial({ map: sj, emissiveMap: sj, emissive: 0xffe2b8, emissiveIntensity: 0.7, roughness: 0.85 });
      for (const [x, z] of COLS_IN) { const col = new T.Mesh(new T.BoxGeometry(0.5, F.ceil - 0.2, 0.5), sjM); col.position.set(x, 0.1 + (F.ceil - 0.2) / 2, z); FG.add(col); for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) iKey.box([x + ax * 0.25, 0, z + az * 0.25], t0, 0.07, 0.07, F.ceil, 0); iDark.box([x, 0, z], t0, 0.6, 0.6, 0.1, 0); fortCircles.push([x, z, 0.42]); } }
    // 문짝 (안쪽으로 활짝) + 금 못
    for (const s of [-1, 1]) { iHin.box([s * (dw + 0.9), 0, I - 0.12], t0, 1.8, 0.12, dh - 0.3, 0); for (let k = 0; k < 3; k++) iDark.box([s * (dw + 0.9), 0, I - 0.19], t0, 1.8, 0.03, 0.06, 0.9 + k * 1.3); iDark.box([s * (dw + 0.9), 0, I - 0.19], t0, 0.06, 0.03, dh - 0.4, 0.05); }
    // ---- 실내: 봉안 칸 570개 ----
    const nb = NICHE, span = 18 * nb.pitch + 2 * nb.bayGap;
    const list = [];
    const addRun = (wall, cx, cz, nx, nz, cols, colStart, gapEvery) => {
      // 보는 사람 기준 왼쪽 끝에서 시작
      const fx = -nx, fz = -nz, Lx = fz, Lz = -fx;
      const total = cols * nb.pitch + (gapEvery ? (Math.ceil(cols / gapEvery) - 1) * nb.bayGap : 0);
      for (let k = 0; k < cols; k++) {
        const off = -total / 2 + (gapEvery ? Math.floor(k / gapEvery) * nb.bayGap : 0) + (k + 0.5) * nb.pitch;
        const x = cx - Lx * off, z = cz - Lz * off, col = colStart + k;
        for (let r = 1; r <= nb.rows; r++) list.push({ wall, col, row: r, lx: x, lz: z, fx: nx, fz: nz, y: nb.y0 + (r - 1) * nb.rp });
      }
    };
    const wb = I - 0.02;
    addRun('W', -wb, 0, 1, 0, 18, 1, 6); addRun('N', 0, -wb, 0, 1, 18, 1, 6); addRun('E', wb, 0, -1, 0, 18, 1, 6);
    addRun('S', 8.2 * KS, wb, 0, -1, 6, 1, 0); addRun('S', -8.2 * KS, wb, 0, -1, 6, 7, 0);
    ISLANDS.forEach(([ix, iz], ci) => {
      const out = ix < 0 ? -1 : 1, d = ISL.D / 2;
      addRun('I', ix + out * d, iz, out, 0, 6, ci * 12 + 1, 0); addRun('I', ix - out * d, iz, -out, 0, 6, ci * 12 + 7, 0);
      iHin.box([ix, 0, iz], [0, 1], ISL.L, ISL.D, ISL.H, 0); iDark.box([ix, 0, iz], [0, 1], ISL.L + 0.2, ISL.D + 0.2, 0.12, ISL.H); iDark.box([ix, 0, iz], [0, 1], ISL.L + 0.1, ISL.D + 0.1, 0.4, 0);
      fortRects.push([ix - d - 0.32, ix + d + 0.32, iz - ISL.L / 2 - 0.06, iz + ISL.L / 2 + 0.06]);
    });
    // 벽 칸 구역 사이 붉은 벽기둥
    for (const [wall, cx, cz, nx, nz] of [['W', -wb, 0, 1, 0], ['N', 0, -wb, 0, 1], ['E', wb, 0, -1, 0]]) for (const s of [-1, 1]) { const off = s * (3 * nb.pitch + nb.bayGap / 2), Lx = -nz, Lz = nx; iKey.box([cx + Lx * off + nx * 0.15, 0, cz + Lz * off + nz * 0.15], [nx, nz], 0.3, 0.34, 4.25, 0); void wall; }
    const geo = cubbyGeo(nb.cw, nb.ch, nb.D, 0.05), CM = cubbyMaterials();
    nicheMesh = new T.InstancedMesh(geo, CM.mats, list.length); nicheMesh.name = 't5-niches';
    // (2026-12-14 깜빡임) 봉안 칸 앞면이 히노키 몸통(polygonOffset -1,-2)과 3cm 차이라 휴대폰에서 히노키가 칸을 뚫고 깜빡임 → 칸을 더 앞으로 당김
    for (const m of (Array.isArray(CM.mats) ? CM.mats : [CM.mats])) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -5; }
    const gMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -7 }), gCat = [], gDog = [];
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
      n.id = `JP-${n.wall}-${String(n.col).padStart(2, '0')}-${n.row}`;
      n.label = `천수각 별빛 봉안당 ${WALL_KO[n.wall]} ${n.bay}구역 ${n.c}번 · ${n.row}단`;
      n.labelEn = `Tenshu Keep Columbarium · ${WALL_EN[n.wall]} · Section ${n.bay} · No.${n.c} · Row ${n.row}`;
      NICHES.push(n);
    });
    for (const G of GLASS) { G.list.forEach((n, k) => { m4.compose(n.gpos, n.gq, one); G.m.setMatrixAt(k, m4); }); G.m.instanceMatrix.needsUpdate = true; G.m.computeBoundingSphere(); FG.add(G.m); LODS.push({ o: G.m, x: LAY.FX, z: LAY.FZ, r: 40, k1: 1 }); }
    glassPaint(0);
    nicheMesh.instanceMatrix.needsUpdate = true; nicheMesh.computeBoundingSphere(); nicheMesh.receiveShadow = true; FG.add(nicheMesh);
    LODS.push({ o: nicheMesh, x: LAY.FX, z: LAY.FZ, r: 48, k1: 1 });
    // 유리 실루엣 빛: 푸른빛 · 연보랏빛이 벽을 따라 천천히 물결치고, 고른 칸만 따뜻한 금빛으로
    { let last = -1; TICKS.push((t) => { if (!insideNow || t - last < 0.08) return; last = t; glassPaint(t); }); }
    pickables.push({ mesh: nicheMesh, kind: 'niche' });
    // 칸 사이 짙은 나무 선반줄
    for (let r = 0; r <= nb.rows; r++) {
      const y = nb.y0 - nb.rp / 2 + r * nb.rp;
      iDark.box([-wb + 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); iDark.box([wb - 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); iDark.box([0, 0, -wb + 0.14], [1, 0], span, 0.28, 0.035, y);
      for (const s of [-1, 1]) iDark.box([s * 8.2 * KS, 0, wb - 0.14], [1, 0], 6 * nb.pitch, 0.28, 0.035, y);
    }
    selMarker = new T.Mesh(new T.BoxGeometry(nb.cw + 0.08, nb.ch + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.2, depthWrite: false })); selMarker.visible = false; FG.add(selMarker);
    // 가운데: 모래 정원(가레산스이) + 별빛 수양 벚나무 · 앞에 분향 상과 방석 · 문에서 이어지는 나무 마루 길
    {
      const gx0 = -2.6, gx1 = 2.6, gz0 = -3.6, gz1 = 1.6, gw = gx1 - gx0, gd = gz1 - gz0, gcx = (gx0 + gx1) / 2, gcz = (gz0 + gz1) / 2;
      const rocks = [[-1.55, -2.55, 0.5], [1.6, 0.55, 0.38], [1.35, -2.75, 0.3], [-1.7, 0.75, 0.26]];
      const sand = canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#ebe6da'; g.fillRect(0, 0, w, h);
        const px = (x) => ((x - gx0) / gw) * w, pz = (z) => ((z - gz0) / gd) * h;
        g.strokeStyle = 'rgba(150,140,120,.55)'; g.lineWidth = 2;
        for (let y = 6; y < h; y += 11) { g.beginPath(); for (let x = 0; x <= w; x += 8) { let yy = y; for (const [rx, rz, rr] of rocks) { const d = Math.hypot(x - px(rx), y - pz(rz)), R0 = (rr + 0.55) / gw * w; if (d < R0) yy = NaN; } if (Number.isNaN(yy)) { g.stroke(); g.beginPath(); continue; } x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
        for (const [rx, rz, rr] of rocks) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(px(rx), pz(rz), ((rr + 0.12 + k * 0.1) / gw) * w, 0, Math.PI * 2); g.stroke(); }
      });
      const sm = new T.Mesh(new T.PlaneGeometry(gw, gd), new T.MeshStandardMaterial({ map: sand, roughness: 0.95, emissive: 0x1a1814, emissiveIntensity: 0.4 })); sm.rotation.x = -Math.PI / 2; sm.position.set(gcx, 0.2, gcz); sm.receiveShadow = true; sm.name = 't6-karesansui'; FG.add(sm);
      pickables.push({ mesh: sm, kind: 'star' });
      iDark.box([gcx, 0, gz0 - 0.1], t0, gw + 0.4, 0.2, 0.26, 0); iDark.box([gcx, 0, gz1 + 0.1], t0, gw + 0.4, 0.2, 0.26, 0);
      iDark.box([gx0 - 0.1, 0, gcz], [0, 1], gd, 0.2, 0.26, 0); iDark.box([gx1 + 0.1, 0, gcz], [0, 1], gd, 0.2, 0.26, 0);
      const rg = new T.DodecahedronGeometry(1, 0);
      for (const [rx, rz, rr] of rocks) { const r = new T.Mesh(rg, M.stoneDark); r.scale.set(rr * 1.25, rr * 0.75, rr); r.rotation.y = rx * 2.1; r.position.set(rx, 0.2 + rr * 0.3, rz); r.castShadow = true; FG.add(r); }
      // 별빛 수양 벚나무 (코드로 만든 나무): 굵은 줄기 → 활처럼 휜 가지 5개 → 가지에서 늘어진 꽃 줄기
      {
        const TX = 0.1, TZ = -1.2, Y0 = 0.2, tr = (() => { let q = 77; return () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296); })();
        const bark = new GB(1.2), P = [];
        const curve = (pts, r0, r1) => { for (let k = 0; k < pts.length - 1; k++) beam(bark, pts[k], pts[k + 1], r0 + (r1 - r0) * (k / (pts.length - 1))); };
        const trunk = [[TX, Y0, TZ], [TX + 0.12, Y0 + 0.9, TZ + 0.05], [TX - 0.05, Y0 + 1.8, TZ - 0.08], [TX + 0.05, Y0 + 2.5, TZ]];
        curve(trunk, 0.26, 0.17);
        const top = trunk[trunk.length - 1];
        for (let k = 0; k < 6; k++) {
          const ang = k * (Math.PI * 2 / 6) + tr() * 0.5, R = 1.7 + tr() * 0.6, up = 1.2 + tr() * 0.6, ca = Math.cos(ang), sa = Math.sin(ang);
          const pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, rr = R * t, yy = top[1] + Math.sin(t * Math.PI * 0.85) * up - t * t * 0.4; pts.push([top[0] + ca * rr, yy, top[2] + sa * rr]); }
          curve(pts, 0.12, 0.035);
          // 가지 위 꽃 무더기 + 늘어진 꽃 줄기
          for (let j = 1; j <= 6; j++) {
            const p = pts[j];
            for (let c = 0; c < 6; c++) P.push([p[0] + (tr() - 0.5) * 0.55, p[1] + (tr() - 0.3) * 0.35, p[2] + (tr() - 0.5) * 0.55, 0.11 + tr() * 0.07]);
            const nStr = 3 + Math.floor(tr() * 3);
            for (let q = 0; q < nStr; q++) {
              let x = p[0] + (tr() - 0.5) * 0.5, z = p[2] + (tr() - 0.5) * 0.5, y = p[1] - 0.05; const len = Math.min(y - (Y0 + 0.75), 1.2 + tr() * 2.4);
              const dx = (x - TX) * 0.03, dz = (z - TZ) * 0.03;
              for (let d = 0; d < len; d += 0.13 + tr() * 0.05) { P.push([x + Math.sin(d * 2.3 + q) * 0.03, y - d, z + Math.cos(d * 2.1 + q) * 0.03, (0.085 + tr() * 0.05) * (1 - (d / len) * 0.45)]); x += dx; z += dz; }
            }
          }
        }
        // 꼭대기 꽃 지붕
        for (let c = 0; c < 70; c++) { const a2 = tr() * 6.283, r2 = tr() * 1.3; P.push([top[0] + Math.cos(a2) * r2, top[1] + 0.6 + tr() * 0.9 - r2 * 0.25, top[2] + Math.sin(a2) * r2, 0.13 + tr() * 0.08]); }
        const bm = new T.Mesh(bark.geo(), new T.MeshStandardMaterial({ color: 0x3b2c26, roughness: 0.85 })); bm.castShadow = true; bm.name = 't6-sakura-bark'; FG.add(bm);
        GBS.splice(GBS.indexOf(bark), 1);
        const bg = new T.IcosahedronGeometry(1, 0);
        const blos = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, emissive: 0xff8fb4, emissiveIntensity: 0.32 }), P.length);
        const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v4 = new T.Vector3(), s4 = new T.Vector3(), c4 = new T.Color();
        const PINK = [0xffd3e0, 0xf7b6c9, 0xffe6ee, 0xf2a2bb, 0xfbc4d4];
        P.forEach(([x, y, z, r], i) => { e4.set(tr() * 3, tr() * 3, tr() * 3); q4.setFromEuler(e4); v4.set(x, y, z); s4.set(r, r * 0.8, r); m4.compose(v4, q4, s4); blos.setMatrixAt(i, m4); blos.setColorAt(i, c4.setHex(PINK[i % PINK.length])); });
        blos.instanceMatrix.needsUpdate = true; blos.instanceColor.needsUpdate = true; blos.computeBoundingSphere(); blos.castShadow = true; blos.name = 't6-memorial-sakura'; FG.add(blos);
        pickables.push({ mesh: blos, kind: 'star' });
        // 모래 위 떨어진 꽃잎
        const pg = new T.CircleGeometry(1, 5); pg.rotateX(-Math.PI / 2);
        const pet = new T.InstancedMesh(pg, new T.MeshStandardMaterial({ color: 0xffd6e2, roughness: 0.9, emissive: 0xff9ec0, emissiveIntensity: 0.2 }), 160);
        for (let i = 0; i < 160; i++) { const a3 = tr() * 6.283, r3 = 0.4 + Math.sqrt(tr()) * 2.0; e4.set(0, tr() * 6.28, 0); q4.setFromEuler(e4); v4.set(Math.max(-2.5, Math.min(2.5, TX + Math.cos(a3) * r3)), 0.215, Math.max(-3.5, Math.min(1.5, TZ + Math.sin(a3) * r3))); s4.setScalar(0.035 + tr() * 0.025); m4.compose(v4, q4, s4); pet.setMatrixAt(i, m4); }
        pet.instanceMatrix.needsUpdate = true; pet.computeBoundingSphere(); FG.add(pet);
      }
      // 나무 밑 은은한 빛 · 떨어진 꽃잎 빛
      for (const [x, y, z] of [[0, 2.4, -1.3], [-1.2, 1.4, -0.6], [1.1, 1.6, -2.0], [0.6, 3.4, -1.0]]) fGlow.push(x, y, z);
      fortRects.push([gx0 - 0.25, gx1 + 0.25, gz0 - 0.25, gz1 + 0.25]);
      // 분향 상 (검은 옻칠 낮은 상) + 작은 청동 향로 + 방석 2개
      iDark.box([0, 0, gz1 + 0.75], t0, 1.5, 0.55, 0.42, 0);
      burnerSet(0, gz1 + 0.75, 0.42); orinSet(0.5, gz1 + 0.75, 0.42); offerSet(-0.5, gz1 + 0.75, 0.42, Math.PI);
      fortRects.push([-0.8, 0.8, gz1 + 0.45, gz1 + 1.05]);
      const cush = new T.MeshStandardMaterial({ color: 0x3e4a6a, roughness: 0.92 });
      for (const sx of [-0.55, 0.55]) { const c = new T.Mesh(new T.BoxGeometry(0.62, 0.1, 0.66), cush); c.position.set(sx, 0.06, gz1 + 1.55); FG.add(c); }
      // 문 → 정원 나무 마루 길
      const plank = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#b88f60'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#c29a6a' : '#ae855a'; g.fillRect((k * w) / 4 + 1, 0, w / 4 - 2, h); } g.strokeStyle = 'rgba(90,60,32,.3)'; g.lineWidth = 1; for (let y = 0; y < h; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); } g.fillStyle = 'rgba(60,40,20,.6)'; for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 2); }, 1, 3);
      const L0 = gz1 + 2.0, Lp = I - L0;
      const pm = new T.Mesh(new T.PlaneGeometry(2.2, Lp), new T.MeshStandardMaterial({ map: plank, roughness: 0.55 })); pm.rotation.x = -Math.PI / 2; pm.position.set(0, 0.045, L0 + Lp / 2); pm.receiveShadow = true; FG.add(pm);
      for (const sx of [-1.14, 1.14]) iDark.box([sx, 0, L0 + Lp / 2], [0, 1], Lp, 0.08, 0.06, 0);
    }
    // 매다는 흰 종이 등(초친) 8개 + 가는 검은 줄
    for (const x of [-8, 0, 8].map((v) => v * KS)) for (const z of [-8, 0, 8].map((v) => v * KS)) { if (!x && !z) continue; iLanterns.push({ x, y: 6.1, z, s: 1.25, sy: 1.45 }); fGlow.push(x, 6.05, z); iDark.box([x, 0, z], t0, 0.03, 0.03, F.ceil - 6.75, 6.75); }
    // 센바즈루: 네 모서리 천장에서 늘어진 종이학 줄
    {
      const cg = new T.BufferGeometry(), V = [0, 0, -0.02, -0.08, 0.03, 0, 0, 0, 0.03, 0.08, 0.03, 0, 0, 0, -0.02, 0, 0, 0.03, 0, 0, 0.03, 0, 0.06, 0.07, 0.006, 0, 0.02, 0, 0, -0.02, 0, 0.05, -0.07, 0.006, 0, -0.01];
      cg.setAttribute('position', new T.Float32BufferAttribute(V, 3)); cg.computeVertexNormals();
      const spots = [[-12.2, -12.2], [12.2, -12.2], [-12.2, 12.2], [12.2, 12.2]].map(([x, z]) => [x * KS, z * KS]), list2 = [];
      for (const [sx, sz] of spots) for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283, x = sx + Math.cos(a) * 0.22, z = sz + Math.sin(a) * 0.22; iDark.box([x, 0, z], t0, 0.006, 0.006, 3.4, F.ceil - 3.4); for (let j = 0; j < 18; j++) list2.push([x, F.ceil - 0.15 - j * 0.18, z, a + j * 0.9]); }
      const cm = new T.InstancedMesh(cg, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.85, emissive: 0x2a2420, emissiveIntensity: 0.4 }), list2.length);
      const PAL = [0xf6f2ea, 0xf0c8d4, 0xc8d2ec, 0xf3e3c0, 0xd9c8ec], m5 = new T.Matrix4(), q5 = new T.Quaternion(), e5 = new T.Euler(), v5 = new T.Vector3(), s5 = new T.Vector3(1.4, 1.4, 1.4), c5 = new T.Color();
      list2.forEach(([x, y, z, a], i) => { q5.setFromEuler(e5.set(0, a, 0)); v5.set(x, y, z); m5.compose(v5, q5, s5); cm.setMatrixAt(i, m5); cm.setColorAt(i, c5.setHex(PAL[i % PAL.length])); });
      cm.instanceMatrix.needsUpdate = true; cm.instanceColor.needsUpdate = true; cm.computeBoundingSphere(); cm.name = 't6-senbazuru'; FG.add(cm);
    }
    // 입구 쓰쿠바이(손 씻는 돌 물그릇) + 대나무 물대 + 국자
    {
      const bx = -4.4, bz = hf + 3.0;
      fStone.box([bx, 0, bz], t0, 0.9, 0.9, 0.5, 0);
      const wt = new T.Mesh(new T.CircleGeometry(0.3, 20), M.water); wt.rotation.x = -Math.PI / 2; wt.position.set(bx, 0.505, bz); /* (2026-12-14 물 실사) 남색 판 → 얕은 물(바닥 비침) */ FG.add(wt);
      const bam = M.bamboo || new T.MeshStandardMaterial({ color: 0x6f8a3c });
      const sp = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.9, 8), bam); sp.rotation.z = Math.PI / 2 - 0.15; sp.position.set(bx + 0.7, 0.72, bz); FG.add(sp);
      const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.75, 8), bam); post.position.set(bx + 1.1, 0.375, bz); FG.add(post);
      const lad = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.07, 10), M.woodL || M.wood); lad.position.set(bx - 0.15, 0.55, bz + 0.12); FG.add(lad);
      const hd = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.5, 4), M.woodL || M.wood); hd.rotation.z = Math.PI / 2; hd.position.set(bx + 0.1, 0.56, bz + 0.12); FG.add(hd);
      const rg2 = new T.DodecahedronGeometry(1, 0); for (const [dx, dz, r] of [[-0.75, 0.35, 0.2], [0.55, 0.6, 0.16], [-0.5, -0.6, 0.14]]) { const r2 = new T.Mesh(rg2, M.stoneDark); r2.scale.set(r * 1.3, r * 0.7, r); r2.position.set(bx + dx, r * 0.3, bz + dz); FG.add(r2); }
      fortCircles.push([bx, bz, 0.6], [bx + 1.1, bz, 0.12]);
      pickables.push({ mesh: wt, kind: 'tsukubai' });
    }
    // 바닥 가장자리 작은 행등(안돈)
    for (const [x, z] of [[-4.2, 10.6], [4.2, 10.6], [-4.2, 4.6], [4.2, 4.6]]) { iDark.box([x, 0, z], t0, 0.42, 0.42, 0.08, 0); const a = new T.Mesh(new T.BoxGeometry(0.34, 0.6, 0.34), andonMat()); a.position.set(x, 0.38, z); FG.add(a); iDark.box([x, 0, z], t0, 0.42, 0.42, 0.05, 0.68); CNDL.g.push([x, 0.44, z, 0.9, 0.17, 'FG']); CNDL.p.push([x, 0.045, z, 0.95, 0.42, 0, 'local', 'FG']); fortCircles.push([x, z, 0.35]); }
    fortInfo = { g };
  }
  const fFlags = [];
  // (2026-12-15 초 실사) 행등 종이: 안의 불빛이 아래 가운데 쪽이 밝고 모서리 살 · 가운데 가로살은 어둡게, 불꽃과 같이 은은히 떨림
  function andonMat() {
    if (andonMat.m) return andonMat.m;
    const m = new T.MeshStandardMaterial({ color: 0xe6cfa4, emissive: 0xffa24c, emissiveIntensity: 0.8, roughness: 0.85 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = CNDL.uT;
      sh.vertexShader = 'uniform float uT;\nvarying float vFk;\nvarying vec2 vAu;\nfloat cdH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + CNDL_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 cdC = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vFk = 0.86 + 0.14 * cdN(uT * 1.7, cdH(cdC.xz) + 0.9); vAu = uv;');
      sh.fragmentShader = 'varying float vFk;\nvarying vec2 vAu;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float e = smoothstep(0.0, 0.09, vAu.x) * smoothstep(1.0, 0.91, vAu.x); float lat = 1.0 - 0.6 * (1.0 - smoothstep(0.006, 0.016, abs(vAu.y - 0.5))); float vg = mix(1.12, 0.72, smoothstep(0.25, 1.0, vAu.y)); totalEmissiveRadiance *= (0.4 + 0.6 * e) * lat * vg * vFk; }');
    };
    m.customProgramCacheKey = () => 'cd-andon';
    return (andonMat.m = m);
  }
  // ---------- 등불 · 빛 번짐 · 깃발 ----------
  function lanternGeo() {
    const body = new T.SphereGeometry(0.3, 10, 7); body.scale(1, 0.82, 1);
    const top = new T.CylinderGeometry(0.13, 0.15, 0.08, 6); top.translate(0, 0.27, 0);
    const bot = new T.CylinderGeometry(0.15, 0.12, 0.07, 6); bot.translate(0, -0.27, 0);
    const tas = new T.CylinderGeometry(0.02, 0.05, 0.28, 4); tas.translate(0, -0.44, 0);
    return { body, caps: [top, bot, tas] };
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
  // ---------- 먼 작은 물체 그리지 않기 (2026-12-15 휴대폰 성능: 입구에서 493 draw call 중 300여 개가 100m 넘게 떨어진 작은 소품) ----------
  // 반지름 4m 미만 · 인스턴싱 아닌 물체가 카메라에서 max(45m, 반지름×70)보다 멀면 (PC는 max(80m, 반지름×120)) 레이어 0에서 빼서 본 화면 · 그림자 둘 다 건너뜀.
  // 화면에서 몇 픽셀짜리라 겉모습은 거의 같음. 안내데스크 지도 보기(ov) 중엔 전부 다시 그림. 레이어만 바꾸므로 visible을 쓰는 다른 코드와 안 겹침.
  const FAR_MASK = 1 << 7; let farList = null, farRe = 0, farAll = true; const farV = new T.Vector3();
  function farCollect() {
    const keepOut = visitor ? visitor.g : null; farList = [];
    scene.traverse((o) => {
      if (!(o.isMesh || o.isSprite || o.isPoints) || o.isInstancedMesh || o.isSkinnedMesh || o.frustumCulled === false || !o.geometry || o.userData.noFar) return;
      for (let p = o; p; p = p.parent) if (p === keepOut || p === GDG.root) return; // 어전(지도 밖)은 따로 켜고 끔 (QA 2026-12-24: 두 번째 들어갈 때 현판이 안 보였음)
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere || !(g.boundingSphere.radius >= 0)) return;
      o.updateWorldMatrix(true, false); const r = o.matrixWorld.getMaxScaleOnAxis() * g.boundingSphere.radius; if (!(r < 4)) return;
      const d = MOB ? Math.max(45, r * 70) : Math.max(80, r * 120); farList.push([o, d * d]);
    });
  }
  function farCull() {
    if (!mapReady || !camera) return;
    if (ov || !farList || farRe++ % 40 === 0) { if (!farAll && farList) for (const e of farList) e[0].layers.mask = 1; farAll = true; if (ov) return; farCollect(); }
    const cp = camera.position; farAll = false;
    for (const e of farList) { const o = e[0]; farV.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); const m = farV.distanceToSquared(cp) > e[1] ? FAR_MASK : 1; if (o.layers.mask !== m) o.layers.mask = m; }
  }
  function lodTick() { if (++lodN % 8) return; farCull(); for (const f of LODF) f(); for (const q of LODS) { const v = !!ov || (Math.hypot(player.x - q.x, player.z - q.z) < q.r && !(q.k1 && keepFl)); if (q.o.visible !== v) q.o.visible = v; } }
  let treeIMs = [];
  function trees() {
    const B = C.bounds;
    // 길 · 포장된 곳 (나무 안 심음)
    const PAVE = [[SQ.x0 - 2, SQ.x1 + 2, SQ.z0 - 8, SQ.z1 + 2], [-6, 6, -40, FC.z1], [-FC.x - 2, FC.x + 2, -106, -98], [-104.2, 104.2, -126, -104], [-40, -35, -100, 24], [35, 40, -104, 40], [FC.x, C.bounds.x1, GD.gate.z - 2.6, GD.gate.z + 2.6]]; // 마지막: 어전 문 가는 길
    for (const sp of JAPAN_SPOTS) if (sp.x != null) PAVE.push([sp.x - 7, sp.x + 7, sp.z - 7, sp.z + 7]);
    const paved = (x, z, p) => PAVE.some((q) => x > q[0] - p && x < q[1] + p && z > q[2] - p && z < q[3] + p);
    const freeAt = (x, z, p) => {
      if (paved(x, z, p)) return false;
      if (NOTREE.some((q) => x > q[0] - p && x < q[1] + p && z > q[2] - p && z < q[3] + p)) return false;
      for (const o of OBS) if (o[5] < 2 && x > o[0] - p && x < o[1] + p && z > o[2] - p && z < o[3] + p) return false;
      for (const c of CIRC) if (c[4] < 2 && Math.hypot(x - c[0], z - c[1]) < c[2] + p) return false;
      for (const f of FLOORS) if (floorY(f, x, z, p) != null) return false;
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
    sakuraPlace(freeAt);
    for (const b of bigPines) L.pine.push([b[0], b[1], b[2], b[3] * 0.85]);
    // 나무: 벚나무와 눈 덮인 전나무를 섞음. 소나무 · 측백 자리 = 전나무, 활엽수 · 버드나무 · 작은 나무 = 벚나무
    // 성 밖 평지 = 반반, 산 · 언덕 = 전부 눈 덮인 전나무
    LAY.sakuraGlowN = SAKURA.length;
    for (const k of ['pine', 'broad', 'cypress', 'willow', 'small']) {
      for (const [x, y, z, sc] of L[k]) {
        const fir = k === 'pine' || k === 'cypress' ? rnd() < 0.85 : k === 'broad' ? rnd() < 0.25 : false;
        if (fir) FIR_NEAR.push([x, y, z, sc * (y > 0.3 ? 0.75 : 1.0)]);
        else SAKURA.push([x, y, z, sc * (k === 'small' ? 0.6 : y > 0.3 ? 0.7 : 0.88), k === 'willow' || rnd() < 0.2 ? 'shidare' : 'sakura']);
      }
      L[k].length = 0;
    }
    SAKURA_FAR.push(...L.outer); L.outer.length = 0;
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
      for (const o of L.outer) addE([o], rnd() < 0.62 ? 'sch' : 'pine', 1, true);
      // 바람 시계: 늘 유효한 숫자 (프레임 시간 값이 비는 경우가 있어 따로 둠)
      const vegWind = { get value() { return (performance.now() * 0.001) % 3600; } };
      const windify = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.tW = vegWind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.07;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(0.,position.y-.25)*.025;transformed.x+=sin(tW*1.3+ph)*sw;transformed.z+=cos(tW*1.1+ph)*sw*.6;'); }; m.customProgramCacheKey = () => 'veg-wind'; return m; };
      const cardGeo = (t) => { const [u0, u1, cw, ch] = CARD[t], P = [], U = [], N = [], I = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, ax = Math.cos(a) * cw / 2, az = Math.sin(a) * cw / 2, b = P.length / 3; P.push(-ax, 0, -az, ax, 0, az, ax, ch, az, -ax, ch, -az); U.push(u0, 0, u1, 0, u1, 1, u0, 1); for (let j = 0; j < 4; j++) N.push(0, 1, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
      const vegUrl = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/${f}?v=1`;
      const cardTex = new T.TextureLoader(LM).load(vegUrl('veg-cards-v2.webp')); cardTex.colorSpace = T.SRGBColorSpace; cardTex.anisotropy = 4;
      new GLTFLoader(LM).load(vegUrl('veg-v2.glb'), (g) => {
        const PM = {}; g.scene.traverse((o) => { if (o.isMesh) PM[o.name] = o; });
        if (!PM.pine || !PM.cyp || !PM.sch || !PM.willow) { console.warn('[theme6] veg parts missing'); return; }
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
      }, undefined, (err) => console.warn('[theme6] veg model', err));
    }
    // 화단 꽃
    if (flowerPts.length) { const fp = [], fc = []; for (let i = 0; i < flowerPts.length; i += 4) { fp.push(flowerPts[i], flowerPts[i + 1], flowerPts[i + 2]); const red = flowerPts[i + 3]; fc.push(red ? 0.95 : 1.0, red ? 0.25 : 0.78, red ? 0.2 : 0.2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); const p = new T.Points(g, new T.PointsMaterial({ size: 0.22, vertexColors: true, sizeAttenuation: true })); p.name = 't5-flowers'; scene.add(p); }
    LAY.treeCount = total + SAKURA.length + SAKURA_FAR.length + FIR_NEAR.length; LAY.sakuraFar = SAKURA_FAR.length; LAY.rockCount = rockLumps.length;
  }
  // 먼 산 골짜기 안개
  function mist() {
    const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,236,230,.14)'); gr.addColorStop(1, 'rgba(255,236,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.3, fog: true, color: 0x8a9ac0 });
    for (const [x, y, z, s] of [[0, 40, -1300, 1100], [1250, 50, 200, 1000], [-1250, 45, 300, 1000], [-700, 35, -1100, 900], [800, 40, 1100, 1000], [-600, 30, 1150, 900]]) { const m = new T.Mesh(new T.PlaneGeometry(s, s), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3; scene.add(m); }
  }

  function finishBuilders() {
    try { roofLux(roofParts, goldB, bronzeB); roofLux(fRoofs, fGold, null); } catch (e) { console.warn('[theme6] roof lux', e); }
    // 깜빡임(z-fighting) 방지: 벽 · 바닥에 거의 붙은 얇은 면 재질은 깊이를 살짝 앞으로 당김 (2026-12-11)
    for (const [mk, f, un] of [['jwin', -1, -4], ['lattice2', -1, -4], ['black', -1, -3], ['keyaki', -1, -3], ['hinoki', -1, -2], ['granite', -2, -4], ['gravel', -2, -4], ['stoneDark', -1, -2], ['goldLeaf', -1, -2], ['goldD', -1, -3], ['dancheong', -1, -3]]) { const m = M[mk]; if (!m) continue; m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = un; }
    const add = (b, mat, parent = scene, shadow = true, name = '') => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = name; parent.add(m); return m; };
    add(stoneB, M.stone, scene, true, 't5-wall-stone'); add(floorB, M.floor, scene, false, 't5-wall-deck'); add(redB, M.red); add(goldB, M.gold, scene, false); add(darkB, M.stoneDark); M.plazaFloor.polygonOffset = true; M.plazaFloor.polygonOffsetFactor = -2; M.plazaFloor.polygonOffsetUnits = -6; add(pavB, M.plazaFloor, scene, false, 't5-plaza-floor'); add(woodB, M.wood);
    add(marbleB, M.marble, scene, true, 't5-marble'); add(plasterB, M.plaster, scene, true, 't5-plaster'); add(granB, M.granite, scene, false, 't5-granite'); add(earthB, M.earth, scene, true, 't5-earth');
    nakamiseFinish();
    add(tileYB, M.tileY); add(tileBB, M.tileB); add(dancB, M.dancheong, scene, false); add(latB, M.lattice2, scene, false); add(ironB, M.iron); add(concB, M.concrete, scene, false, 't5-concrete');
    add(gwStoneB, M.stone, scene, false); add(gwFloorB, M.floor, scene, false);
    add(ishiB, M.ishi, scene, true, 't5-ishigaki'); add(blackB, M.black); add(verB, M.ver); add(gravelB, M.gravel, scene, false, 't5-gravel'); add(goldLB, M.goldLeaf); add(kawaraB, M.roofK); add(winB, M.jwin, scene, false); add(woodLB, M.woodL); add(bronzeB, M.bronze); add(bambooB, M.bamboo);
    
    add(fStone, M.stone, FG, true, 't5-fort-stone'); add(fFloor, M.floor, FG, false); add(fRed, M.red, FG); add(fGold, M.gold, FG, false); add(fWood, M.wood, FG); add(fDark, M.stoneDark, FG);
    add(fPlaster, M.plaster, FG, true, 't5-hall-wall'); add(fMarble, M.marble, FG); add(fDanc, M.dancheong, FG, false); add(fLat, M.lattice2, FG, false);
    add(fBlack, M.black, FG); { const km = M.roofK.clone(); km.onBeforeCompile = M.roofK.onBeforeCompile; if (M.roofK.customProgramCacheKey) km.customProgramCacheKey = M.roofK.customProgramCacheKey; km.polygonOffset = true; km.polygonOffsetFactor = -1; km.polygonOffsetUnits = -3; add(fKawara, km, FG, true, 't6-keep-hafu-kawara'); } // 천수각 박공 기와가 큰 지붕 면 위 0.1m에 거의 나란히 놓여 멀리서 깜빡이던 것 add(fWin, M.jwin, FG, false);
    roofOf(roofParts, scene); roofOf(fRoofs, FG);
    if (SL.B) { const SG = new T.Group(); SG.name = 't6-stonelantern-proc'; scene.add(SG); add(SL.B, M.stone, SG); roofOf(SL.roofs, SG); SL.group = SG; if (SL.modelOk) SG.visible = false; }
    for (const [k, PS] of Object.entries(pavShells)) { const SG = new T.Group(); SG.name = 't6-pav-shell-' + k; scene.add(SG); add(PS.red, M.red, SG); add(PS.gold, M.gold, SG, false); add(PS.danc, M.dancheong, SG, false); add(PS.dark, M.stoneDark, SG); roofOf(PS.roofs, SG); PS.group = SG; if (PS.modelOk) SG.visible = false; }
    lanternMeshes(lanternPts, scene); lanternMeshes(fLanterns, FG); lanternMeshes(iLanterns, FG, M.chochin, M.sumi);
    add(iHin, M.hinoki, FG, true, 't6-in-hinoki'); add(iDark, M.sumi, FG, true, 't6-in-sumi'); add(iKey, M.keyaki, FG, true, 't6-in-keyaki');
    glowPts.length && glowPoints(glowPts, 2.2, scene, 't5-glow'); if (LAY.gwGlow) glowPoints(LAY.gwGlow, 3.2, scene, 't5-gw-glow'); glowPoints(bulbPts, 0.55, scene, 't5-bulbs'); glowPoints(fGlow, 2.4, FG, 't5-fort-glow');
    jpCandles();
    for (const f of flags) flagMesh(f, scene); for (const f of fFlags) flagMesh(f, FG);
  }
  // 지붕 목록 → 재질별로 한 메시 (어전 · 어전 문도 같이 씀, 2026-12-24 finishBuilders 안에서 밖으로)
  function roofOf(list, parent) {
    const groups = {}; for (const r of list) (groups[r.mat || 'roof'] ||= []).push(r);
    for (const [mk, arr] of Object.entries(groups)) {
      const P = [], N = [], U = [];
      for (const r of arr) { const g = r.geo.clone(); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(r.x, r.y, r.z), new T.Quaternion().setFromEuler(new T.Euler(0, r.ry || 0, 0)), new T.Vector3(1, 1, 1))); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      const m = new T.Mesh(bg, M[mk] || M.roof); m.castShadow = true; m.receiveShadow = true; m.name = 't5-roof-' + mk; parent.add(m);
    }
  }
  // (2026-12-15 초 실사) 촛불 · 석등 불 · 행등 빛을 InstancedMesh 3개로 한꺼번에 그림 (셰이더 시간값 하나로 깜빡임, 개체마다 위상 다름)
  // 1) 불꽃: 위아래 축 고정 원통 빌보드, 물방울 모양(아래 푸른 띠 → 흰노랑 심 → 주황 → 위로 투명), 높이 · 폭 흔들림 + 휘청 + 가끔 길게 늘어남
  // 2) 빛무리: 불꽃 둘레 작고 은은한 부드러운 빛(가장자리 안 보이게), 3) 빛 웅덩이: 바닥에 따뜻한 방사형 빛(살짝 띄움 + polygonOffset)
  // 전에 쓰던 큰 둥근 빛 판(석등 2.2m · 행등 2.4m · 촛대 2.6m 스프라이트)은 없앰. 점광원은 늘리지 않음
  function jpCandles() {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const toW = (e) => { const v = new T.Vector3(e[0], e[1], e[2]); if (e[e.length - 1] === 'FG' && FG) { FG.updateMatrixWorld(true); FG.localToWorld(v); } return v; };
    const fogU = () => T.UniformsUtils.merge([T.UniformsLib.fog]);
    const HASH = 'float cdH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n';
    const FOGF = '\n#ifdef USE_FOG\n float cdFog = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor.rgb *= 1.0 - cdFog;\n#endif\n';
    const mkMat = (vs, fs, extra = {}) => { const u = fogU(); u.uT = CNDL.uT; return new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true, toneMapped: false, ...extra }); };
    const out = {};
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    // 1) 불꽃
    if (CNDL.f.length) {
      const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
      const vs = 'uniform float uT; varying vec2 vUv; varying float vK;\n#include <fog_pars_vertex>\n' + HASH + CNDL_GLSL + `
        void main() {
          vec3 C = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float sw = length(instanceMatrix[0].xyz), sh = length(instanceMatrix[1].xyz), sd = cdH(C.xz);
          float n1 = cdN(uT, sd), n2 = cdN(uT * 1.31 + 7.0, sd + 0.37);
          float st = pow(max(0.0, sin(uT * 0.83 + sd * 41.0)), 14.0) * 0.45;
          float h = sh * (1.0 + n1 * 0.1 + st), w = sw * (1.0 - n1 * 0.05 - st * 0.25);
          vec3 tc = cameraPosition - C; vec3 R = normalize(vec3(tc.z, 0.0, -tc.x) + vec3(1e-5, 0.0, 0.0));
          float y = position.y;
          vec3 P = C + R * (position.x * w + n2 * 0.22 * w * y * y) + vec3(0.0, y * h, 0.0);
          vUv = vec2(position.x + 0.5, y); vK = 0.84 + 0.16 * cdN(uT * 1.7, sd + 0.9);
          vec4 mvPosition = viewMatrix * vec4(P, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`;
      const fs = 'varying vec2 vUv; varying float vK;\n#include <fog_pars_fragment>\n' + `
        void main() {
          float y = vUv.y, x = (vUv.x - 0.5) * 2.0;
          float w = (y < 0.3 ? pow(y / 0.3, 0.5) : pow(max(0.0, 1.0 - (y - 0.3) / 0.7), 1.15)) * 0.92 + 0.001;
          float d = abs(x) / w;
          float body = (1.0 - smoothstep(0.45, 1.0, d)) * smoothstep(0.0, 0.06, y);
          float core = (1.0 - smoothstep(0.0, 0.6, d)) * smoothstep(0.08, 0.25, y) * (1.0 - smoothstep(0.4, 0.75, y));
          vec3 col = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.74, 0.28), smoothstep(0.0, 0.7, 1.0 - d));
          col = mix(col, vec3(1.0, 0.96, 0.82), core);
          float blue = (1.0 - smoothstep(0.04, 0.2, y)) * (1.0 - smoothstep(0.2, 0.9, d));
          col = mix(col, vec3(0.22, 0.36, 1.0), blue * 0.75);
          float a = body * (1.0 - smoothstep(0.7, 1.0, y) * 0.85) * mix(1.0, 0.45, blue) * vK;
          gl_FragColor = vec4(col * a * 1.7, a);
          ${FOGF}
        }`;
      const im = new T.InstancedMesh(g, mkMat(vs, fs, { side: T.DoubleSide }), CNDL.f.length);
      CNDL.f.forEach((e, i) => { v.copy(toW(e)); q.identity(); s.set(e[3], e[4], e[3]); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.frustumCulled = false; im.renderOrder = 7; im.name = 't6-candle-flames'; im.raycast = () => {}; scene.add(im); out.f = im;
    }
    // 2) 빛무리 (카메라를 보는 작은 판, 카메라 쪽으로 살짝 당겨 불창 · 종이에 묻히지 않게)
    const glowVS = 'uniform float uT; varying vec2 vUv; varying float vK; varying vec3 vC;\n#include <fog_pars_vertex>\n' + HASH + CNDL_GLSL + `
      void main() {
        vec3 C = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sz = length(instanceMatrix[0].xyz), sd = cdH(C.xz);
        vec4 mvPosition = viewMatrix * vec4(C, 1.0); mvPosition.xyz += normalize(-mvPosition.xyz) * min(sz * 0.5, 0.3); mvPosition.xy += position.xy * sz;
        vUv = position.xy * 2.0; vK = 0.84 + 0.16 * cdN(uT * 1.7, sd + 0.9);
        #ifdef USE_INSTANCING_COLOR
        vC = instanceColor;
        #else
        vC = vec3(1.0);
        #endif
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`;
    const glowFS = 'varying vec2 vUv; varying float vK; varying vec3 vC;\n#include <fog_pars_fragment>\n' + `
      void main() { float r2 = dot(vUv, vUv); float a = max(0.0, (exp(-r2 * 5.0) - 0.00674) / 0.99326) * vK; gl_FragColor = vec4(vC * a, a); ${FOGF} }`;
    if (CNDL.g.length) {
      const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mkMat(glowVS, glowFS), CNDL.g.length);
      CNDL.g.forEach((e, i) => { v.copy(toW(e)); q.identity(); s.set(e[3], e[3], e[3]); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setRGB(1.0 * e[4], 0.6 * e[4], 0.3 * e[4]); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.frustumCulled = false; im.renderOrder = 6; im.name = 't6-candle-glows'; im.raycast = () => {}; scene.add(im); out.g = im;
    }
    // 3) 바닥 빛 웅덩이 (휴대폰은 석등 것 생략)
    const pools = CNDL.p.filter((e) => !(mob && e[5] === 1));
    if (pools.length) {
      const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
      const vs = 'uniform float uT; varying vec2 vUv; varying float vK; varying vec3 vC;\n#include <fog_pars_vertex>\n' + HASH + CNDL_GLSL + `
        void main() {
          vec3 C = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sd = cdH(C.xz);
          vUv = position.xz * 2.0; vK = 0.8 + 0.2 * cdN(uT * 1.7, sd + 0.9);
          #ifdef USE_INSTANCING_COLOR
          vC = instanceColor;
          #else
          vC = vec3(1.0);
          #endif
          vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`;
      const fs = 'varying vec2 vUv; varying float vK; varying vec3 vC;\n#include <fog_pars_fragment>\n' + `
        void main() { float r2 = dot(vUv, vUv); float a = pow(max(0.0, 1.0 - r2), 2.2) * vK; gl_FragColor = vec4(vC * a, a); ${FOGF} }`;
      const im = new T.InstancedMesh(g, mkMat(vs, fs, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), pools.length);
      pools.forEach((e, i) => { v.copy(toW(e)); q.identity(); s.set(e[3] * 2, 1, e[3] * 2); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setRGB(1.0 * e[4], 0.56 * e[4], 0.24 * e[4]); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.renderOrder = 3; im.name = 't6-candle-pools'; im.raycast = () => {}; scene.add(im); out.p = im;
      // 바깥 웅덩이 높이: 지도가 준비되면 실제 바닥(광장 판석 · 자갈) 높이에 맞춤 (한 번만)
      let fixed = false;
      TICKS.push(() => {
        if (fixed || !mapReady) return; fixed = true;
        pools.forEach((e, i) => { if (e[e.length - 1] === 'FG' || e[6] !== 'ground') return; let hm = -1e9; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = e[3] * 0.75, h = surfaceAt(e[0] + dx * k, e[2] + dz * k); if (h > e[1] - 0.1 && h < e[1] + 0.4) hm = Math.max(hm, h); } im.getMatrixAt(i, m4); m4.elements[13] = Math.max(e[1], hm + 0.02); im.setMatrixAt(i, m4); });
        im.instanceMatrix.needsUpdate = true;
      });
    }
    TICKS.push((t) => { CNDL.uT.value = t; });
    LAY.candles = { flames: CNDL.f.length, glows: CNDL.g.length, pools: pools.length };
    return out;
  }
  // ---------- 밤 분위기 (움직이는 것들): 벚꽃잎 · 배 · 연꽃 · 반딧불 · 도시 탐조등 · 바다 불빛 ----------
  const AMB = { petals: null, P: [], snow: null, S: [], boats: [], flies: null, F: [], beams: [], n: 0 };
  function ambient() {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), e = new T.Euler(), c = new T.Color();
    // 1) 벚꽃잎: 캐릭터 둘레에서 흩날림
    {
      const N = 800, pos = new Float32Array(N * 3);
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
      const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, N = mob ? 2600 : 6000, pos = new Float32Array(N * 3);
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
        if (!['lawn', 'pagoda', 'torii', 'kinkaku', 'onsen', 'daibutsu'].includes(zn)) continue;
        const f = { x, z, y: 0.6 + rnd() * 2.2, a: rnd() * 6.28, b: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 };
        AMB.F.push(f); pts.push(x, f.y, z); made++;
      }
      void pts; // 아침 눈 날씨: 반딧불 없음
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
    const w = new Water(g, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: sd, sunColor: 0xdfe5ee, waterColor: 0x1d2c33, distortionScale: 0.38, fog: !!scene.fog, alpha: 1.0 });
    w.material.uniforms.size.value = 0.9;
    w.material.fragmentShader = w.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.1;')
      .replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( vec3( 0.006, 0.014, 0.016 ) + reflectionSample * vec3( 0.86, 0.93, 0.95 ) + reflectionSample * specularLight )')
      .replace('( sunColor * diffuseLight * 0.3 + scatter )', '( sunColor * diffuseLight * 0.06 + scatter * 0.6 )');
    w.rotation.x = -Math.PI / 2; w.position.y = y; w.name = 't5-lake';
    // 반사 장면에선 호수에 비치지 않는 무거운 것(병마용 · 계림 봉우리 · 바위 · 땅 · 산 · 만리장성)을 잠시 숨김
    const skipRe = /^(t5-(rocks|ground|hills|mountains|earth|granite|concrete|city|neon|tower|river|bamboo|deer|sakura|fuji|sea|omoat|petals|snow)|t6-tree|jp-shell)/; // jp-shell: 110m 떨어진 바닷가 조개 선반(연못에 안 비침, 반사 그리기 +3~8 아낌)
    let skipList = [], skipN = 0;
    const ob0 = w.onBeforeRender;
    w.onBeforeRender = function (...a) {
      if (skipN-- <= 0) { skipList = []; scene.traverse((o) => { if (o !== w && skipRe.test(o.name || '')) skipList.push(o); }); skipN = 90; }
      const hid = []; for (const o of skipList) if (o.visible) { o.visible = false; hid.push(o); }
      try { ob0.apply(this, a); } finally { for (const o of hid) o.visible = true; }
    };
    if (mob) { const ob = w.onBeforeRender, lastM = new T.Matrix4(); let f = 0; w.onBeforeRender = function (...a) { const moved = !lastM.equals(camera.matrixWorld); if (moved || (f++ & 1) === 0) { lastM.copy(camera.matrixWorld); ob.apply(this, a); } }; } // (2026-12-25 깜빡임) 움직일 때 반사가 어긋나 깜빡이던 것: 멈췄을 때만 건너뜀
    best.parent.remove(best); scene.add(w);
    (AMB.water ||= []).push(w); LAY.lake = true;
  }
  function buildWorld() {
    materials2();
    materialsJP();
    grounds();
    perimeter();
    // 도시 · 전파탑 제거 (설산 풍경으로 교체)
    fuji();
    square();
    otemon();
    moat();
    ninomaru();
    fortress();
    // 명소는 모두 성 안뜰(니노마루) 담 안에 모음
    pagoda(-26, -57);
    kinkaku();
    senbon();
    daibutsu();
    onsenBamboo();
    seaside();
    fcFloor();
    compoundGround();
    finishBuilders();
    try { gdGateOut(); } catch (e) { console.warn('[theme6] goten gate', e); } // 어전 문은 나무보다 먼저(문 앞에 나무 안 심게)
    trees();
    try { bambooMesh(); } catch (e) { console.warn('[theme6] bamboo', e); }
    try { sakuraBuild(); } catch (e) { console.warn('[theme6] sakura', e); }
    try { deerLoad(); } catch (e) { console.warn('[theme6] deer', e); }
  try { nakamiseModels(); } catch (e) { console.warn('[theme6] nakamise models', e); }
  try { pavModels(); } catch (e) { console.warn('[theme6] pav models', e); }
  try { stoneLanternModels(); } catch (e) { console.warn('[theme6] stone lantern models', e); }
    try { ambient(); } catch (e) { console.warn('[theme6] ambient', e); }
    try { lakeReflect(); } catch (e) { console.warn('[theme6] lake', e); }
    mist();
    // (2026-12-21) 추모 칸 1만 개: 지도 곳곳 명소 건물 7곳 입구에 금빛 대문 → 고급 실내 홀 (사이사이 체험 지점)
    try { MH = createMemorialField({ T, scene, prefix: 'JP', halls: MEMORIAL_HALLS.JP, palette: 'japan', obs, notify, langIdx }); } catch (e) { console.warn('[theme6] halls', e); MH = null; }
    { // (2026-12-21) 체험 지점 충돌: 종루 기둥 4개 · 에마 걸이 (움직이는 사슴은 스스로 피함)
      const S = JXS, rot = (x0, z0, ry, u, w) => [x0 + u * Math.cos(ry) + w * Math.sin(ry), z0 - u * Math.sin(ry) + w * Math.cos(ry)];
      for (const u of [-1.25, -0.42, 0.42, 1.25]) for (const w of [-1.75, -0.95, -0.15, 0.65, 1.2]) { const [x, z] = rot(S.bell.x, S.bell.z, 0, u, w); circ(x, z, 0.48); } // 종루 기단 전체(모델 기준 x -1.69~1.70 · z -2.19~1.63, ry π 그대로)
      for (const u of [-1.2, -0.4, 0.4, 1.2]) { const [x, z] = rot(S.ema.x, S.ema.z, S.ema.ry, u, 0); circ(x, z, 0.35); }
      for (const [x, z, r] of jpShoreBlocks()) circ(x, z, r, 1.4); // (2026-12-22) 조개 선반 (높이 1.35m: 카메라는 위로 지나감)
      for (const [x, z, r] of jpYardBlocks()) circ(x, z, r); // (2026-12-26) 성곽 체험: 평상 · 자판기 · 시시오도시 · 받침 · 눈토끼 돌 · 종이학 틀 · 팽이 판
      let jxT0 = null; // 입장 4초 뒤에 만듦(첫 화면을 늦추지 않게), 실사 모델은 그다음 받음
      TICKS.push((t, dt) => {
        if (MH?.inHall) return; if (jxT0 === null) jxT0 = t;
        if (!JX && t - jxT0 > 4) { const b0 = new Set(scene.children); try { JX = createJapanExperiences({ T, parent: scene, blocked: (x, z) => blocked(x, z, surfaceAt(x, z)), surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, loadGLTF: /[?&]glb6=0\b/.test(location.search) ? null : loadJx, assetBase: assetBase + 'theme6/models/', player: () => player, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: jxDone, spots: { bell: JXS.bell } }); pickables.push(...JX.pickables); } catch (e) { console.warn('[theme6] exp', e); JX = { update() {}, pickables: [], dispose() {} }; } warmLate(b0); }
        if (!JSH && t - jxT0 > 4) { const b0 = new Set(scene.children); try { JSH = createJapanShoreExperience({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, onDone: (e) => setTimeout(() => jxDone(e), 3400) }); pickables.push(...JSH.pickables); } catch (e) { console.warn('[theme6] shore exp', e); JSH = { update() {}, pickables: [], dispose() {} }; } warmLate(b0); } // (2026-12-22) 조개 선반. 추모관 안내는 조개 안내를 다 읽은 뒤(6초)
        if (!JY && t - jxT0 > 6) { const b0 = new Set(scene.children); try { JY = createJapanYardExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, player: () => player, onDone: jxDone }); pickables.push(...JY.pickables.map((p) => ({ mesh: p.mesh, kind: 'jy-' + p.kind, onPick: (h) => (h && h.distance > 16 ? false : p.onPick(h)) }))); } catch (e) { console.warn('[theme6] yard', e); JY = { update() {}, pickables: [], camera() { return false; }, dispose() {} }; } warmLate(b0); } // (2026-12-26) 성곽 체험 아홉 가지(16m 안에서만 눌림)
        JX?.update(t, dt); JSH?.update(t, dt); JY?.update(t, dt);
      });
    }
    try { MINI = createThemeMinimap({ bounds: C.bounds, title: '일본 명소 성곽', halls: MEMORIAL_HALLS.JP, spots: JAPAN_SPOTS.filter((q) => q.x != null && !q.fort).concat([{ id: 'goten', label: JAPAN_SPOTS.find((q) => q.id === 'goten').label, x: GD.gate.x - 3, z: GD.gate.z }]), extras: [...JX_MAP, ...JP_SHORE_EXP_MAP, ...JP_YARD_MAP].map((e) => ({ icon: e.icon, label: e.label[langIdx()] || e.label[0], x: e.x, z: e.z, ry: e.ry })), aerial: { T, renderer, scene: () => scene }, onGo: miniGo });
      TICKS.push(() => { if (!MINI) return; const on = !MH?.inHall && !ov && !inRoom && !keepFl && !GDG.on; MINI.show(on); if (on) MINI.update(player.x, player.z, input.yaw); }); } catch (e) { console.warn('[theme6] minimap', e); MINI = null; }
    gridBuild();
    for (const sp of JAPAN_SPOTS) if (sp.fort === 'in') { const [x, z] = fWorld(0, 7.6); const [lx, lz] = fWorld(0, ALTAR.z); sp.x = x; sp.z = z; sp.look = [lx, lz]; }
    // 불빛 (점광원은 적게: 광장 1 · 봉안당 문 1 · 실내 2 · 별 1)
    const pl = (col, I, d, x, y, z, parent = scene) => { const l = new T.PointLight(col, I, d, 1.6); l.position.set(x, y, z); parent.add(l); return l; };
    lights.plaza = pl(0xffb070, 34, 30, 0, 5, 74);
    lights.door = pl(0xffa860, 24, 18, 0, 3.6, FT.half + 3, FG);
    lights.in1 = pl(0xffe2c0, 40, 26, 0, 6.2, -7, FG); lights.in2 = pl(0xffe2c0, 40, 26, 0, 6.2, 7, FG); lights.star = pl(0xffd6e2, 16, 9, 0, 3.4, -1.2, FG);
    mapReady = true;
    const sp = JAPAN_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); camInit = false;
  }
  const lights = {};
  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(FOG, 8, 300);
    camera = new T.PerspectiveCamera(61, 1, 0.3, 7000); // (2026-12-13 깜빡임) near 0.2 → 0.3 기본, 바깥에서 카메라가 멀리 있으면 아래에서 0.45까지 올림 (깊이 정밀도 ↑)
    materials(); const sk = skyMesh = sky();
    hemi = new T.HemisphereLight(0xc8d0dc, 0x4a4640, 1.2); scene.add(hemi);
    sun = new T.DirectionalLight(0xeef2f8, 0.55); sun.castShadow = true; sun.shadow.mapSize.set(MOB ? 1024 : 1536, MOB ? 1024 : 1536); // 휴대폰은 그림자 맵 1024 (2026-12-15 성능)
    const sc = sun.shadow.camera; sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48; sc.near = 10; sc.far = 400; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); const ek = sk.clone(); ek.material = sk.material.clone(); ek.material.uniforms.boost.value = 1.0; es.add(ek); const pm = new T.PMREMGenerator(renderer); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; scene.environmentIntensity = 0.9; pm.dispose(); ek.material.dispose(); } catch (e) { console.warn('[theme6] env', e); }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    // (2026-12-25 깜빡임) 캐릭터는 그림자 지도에서 빼고 발밑 둥근 그림자로(테마5와 같게): 걸을 때 그림자 지도를 두 프레임에 한 번 다시 그려 캐릭터 그림자가 떨리던 것 없앰
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    visitor.g.add(footShadow(visitor.g));
    if (nickname) { playerTag = nameSprite(nickname); visitor.g.add(playerTag); }
    // 세계는 다음 틱에 지음 (로딩창이 먼저 뜨게)
    setTimeout(() => { if (disposed) return; try { buildWorld(); } catch (e) { terrainErr = e; console.warn('[theme6] build', e); mapReady = true; } }, 30);
  }
  // 빛 방향은 하늘의 해보다 조금 높게
  const LIGHT_DIR = new T.Vector3(0.48, 0.62, 0.62).normalize();
  // (2026-12-25 깜빡임) 그림자 카메라를 그림자 텍셀 단위로 맞춰 옮김: 4m마다 해를 옮길 때 성 전체 그림자 가장자리가 출렁이던 것 없앰 (테마5와 같은 방식)
  const SH_X = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), LIGHT_DIR).normalize(), SH_Y = new T.Vector3().crossVectors(LIGHT_DIR, SH_X), SH_TX = 96 / (MOB ? 1024 : 1536);
  let sunKey = '';
  function footShadow(g) { // 발밑 둥근 그림자
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 64; const x = cv2.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const tx = new T.CanvasTexture(cv2); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false }));
    const sc = (avatarHeight * 0.72) / (g.scale.x || 1); m.scale.set(sc, 1, sc); m.position.y = 0.03 / (g.scale.y || 1); m.renderOrder = 1; m.name = 't6-foot-shadow'; m.userData.noBatch = true; m.raycast = () => {};
    return m;
  }
  function placeSun(px, pz) { const sx = Math.round(px / 4) * 4, sz = Math.round(pz / 4) * 4, sy = Math.round(player.y / 4) * 4; sunKey = sx + ',' + sy + ',' + sz;
    const p = new T.Vector3(sx, sy, sz), a = Math.round(p.dot(SH_X) / SH_TX) * SH_TX, b = Math.round(p.dot(SH_Y) / SH_TX) * SH_TX, c = p.dot(LIGHT_DIR);
    p.copy(SH_X).multiplyScalar(a).addScaledVector(SH_Y, b).addScaledVector(LIGHT_DIR, c);
    sun.target.position.copy(p); sun.position.copy(p).addScaledVector(LIGHT_DIR, 180); sun.target.updateMatrixWorld(); }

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
      } catch (e) { console.warn('[theme6] keep stair', e); }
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
        new T.TextureLoader().load(jpUrl('gallery/' + e.it.key + '.jpg'), (tx) => { tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; e.mat.map = tx; e.mat.emissiveMap = tx; e.mat.color.set(0xffffff); e.mat.emissive.set(0xffffff); e.mat.needsUpdate = true; }, undefined, () => console.warn('[theme6] gallery img', e.it.key));
      } else if (e.holder) {
        new GLTFLoader().load(jpUrl('art/' + e.it.key + '.glb'), (g) => {
          const o = g.scene;
          o.traverse((m) => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = true; const mt = m.material; if (mt && mt.map) { mt.emissive = new T.Color(0xffffff); mt.emissiveMap = mt.map; mt.emissiveIntensity = 0.22; mt.needsUpdate = true; } if (e.it.cut) keepCut(m, e.it.cut); });
          o.updateMatrixWorld(true);
          const bx = new T.Box3().setFromObject(o), sz = bx.getSize(new T.Vector3()), k = e.it.s / Math.max(sz.x, sz.y, sz.z, 1e-3);
          o.scale.setScalar(k); o.updateMatrixWorld(true); bx.setFromObject(o);
          o.position.set(-(bx.min.x + bx.max.x) / 2, -bx.min.y, -(bx.min.z + bx.max.z) / 2);
          e.holder.add(o); if (e.fb) e.fb.visible = false;
        }, undefined, (er) => { console.warn('[theme6] gallery model', e.it.key, er); if (e.fb) e.fb.visible = true; });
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
    // (2026-12-14 깜빡임) 벽 전시 겹 순서를 깊이 단계로 고정: 벽 < 비단(-1) < 옻칠 테(-1) < 금 테(-2) < 족자 바탕(-2) < 흰 대지(-3) < 족자 안 바탕(-4) < 그림(-5) — 휴대폰 16비트 깊이에서 멀리 볼 때 겹이 뒤바뀌며 깜빡이던 것
    { const po = (m, u) => { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = u; }; po(lacqM, -1); po(goldM, -2); po(mountM, -2); po(matM, -3); po(mountIn, -4); }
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
        for (const [cx, cz] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) { const px = cx - Math.sign(cx) * 0.14, pz = cz - Math.sign(cz) * 0.14; bL.box([px, 0, pz], t0, 0.28, 0.28, H - 0.006, 0); for (const yy of [0.5, H - 1.15]) bG.box([px, 0, pz], t0, 0.3, 0.3, 0.12, yy); }
        // 벽 위 둘레 금선 (천장과 만나는 곳)
        for (const [x0, z0, ry0, len] of [[0, -hz + 0.03, 0, hx * 2], [0, hz - 0.03, 0, hx * 2], [-hx + 0.03, 0, 1, hz * 2], [hx - 0.03, 0, 1, hz * 2]]) bG.box([x0, 0, z0], ry0 ? [0, 1] : t0, len, 0.06, 0.054, H - 0.06); // (2026-12-14 깜빡임) 윗면이 천장과 같은 높이 → 0.6cm 낮춤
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
        const bd = new T.Mesh(new T.PlaneGeometry(2.6, 0.56), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 })); bd.position.set(bx0 - dn.dir * 0.04, yb, dn.z); /* (2026-12-14 깜빡임) 옻칠 판에서 0.5cm → 1.5cm + 깊이 앞당김 */ bd.rotation.y = ryb; G.add(bd);
        bL.box([bx0, 0, dn.z], [0, 1], 2.7, 0.05, 0.64, yb - 0.32);
        for (const s2 of [-1.05, 1.05]) beam(bG, [bx0, H, dn.z + s2], [bx0, yb + 0.32, dn.z + s2], 0.012); }
      // ---- 전시물 (박물관식: 벽 유리 진열장 · 유리 진열대 · 병풍 진열장 · 스포트 조명 · 금 설명판) ----
      const wallPos = (w, at, off) => ({ N: [at, -hz + off, 0, 1], S: [at, hz - off, 0, -1], W: [-hx + off, at, 1, 0], E: [hx - off, at, -1, 0] })[w];
      const rectT = (cx, cz, tx, along, depth) => { const ax = Math.abs(tx) > 0.5 ? along : depth, az = Math.abs(tx) > 0.5 ? depth : along; RECT.push([cx - ax / 2, cx + ax / 2, cz - az / 2, cz + az / 2]); };
      const plane = (w2, h2, mat, x2, y2, z2, ry2, ro = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w2, h2), mat); m.position.set(x2, y2, z2); m.rotation.y = ry2; if (ro) m.renderOrder = ro; G.add(m); return m; };
      const pool = (w2, h2, x2, y2, z2, ry2, op = 0.3, flat = false) => { const m = new T.Mesh(new T.PlaneGeometry(w2, h2), poolM(op)); m.position.set(x2, y2, z2); if (flat) m.rotation.x = -Math.PI / 2; else m.rotation.y = ry2; m.renderOrder = 1; G.add(m); return m; };
      const silk = (w2, h2, x2, y2, z2, ry2) => { const st = silkTx.clone(); st.needsUpdate = true; st.repeat.set(w2 / 1.2, h2 / 1.2); return plane(w2, h2, new T.MeshStandardMaterial({ map: st, roughness: 0.92, emissive: 0x2a2f3c, emissiveIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), x2, y2, z2, ry2); };
      const artMat = () => new T.MeshStandardMaterial({ color: 0x8a8070, emissive: 0x000000, emissiveIntensity: 0.7, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -5 });
      const sizeOf = (it, inner) => { const ar = KEEP_AR[it.key] || 1; if (it.kind === 'scroll') { const h = Math.min(1.6, inner - 1.15); return { w: h * ar, h, tw: h * ar + 0.3 }; } const big = it.kind === 'frame', av = inner - 0.45; let w = ar >= 1 ? (big ? Math.min(2.8, 1.15 * ar + 0.2) : 1.7) : 1.45 * ar, h = w / ar; if (h > av) { h = av; w = h * ar; } return { w, h, tw: w + 0.26 }; };
      // 금 액자 + 흰 대지 + 그림 (p = 벽/칸막이 면 위 점, f = 앞쪽)
      const framed = (it, px, pz, fx, fz, cy, w, h) => {
        const ry = Math.atan2(fx, fz), tx = fz, tz = -fx;
        bL.box([px + fx * 0.012, 0, pz + fz * 0.012], [tx, tz], w + 0.3, 0.024, h + 0.3, cy - h / 2 - 0.15);
        bG.box([px + fx * 0.045, 0, pz + fz * 0.045], [tx, tz], w + 0.26, 0.03, h + 0.26, cy - h / 2 - 0.13);
        // (2026-12-14 깜빡임) 금 액자 · 흰 대지 · 그림 사이가 0.2~0.3cm라 휴대폰에서 깜빡임 → 1.2~1.6cm씩 띄움
        plane(w + 0.16, h + 0.16, matM, px + fx * 0.072, cy, pz + fz * 0.072, ry);
        const im = artMat(); const pm = plane(w, h, im, px + fx * 0.088, cy, pz + fz * 0.088, ry);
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
          silk(L - 0.1, inner, x0 + fx * 0.015, base + inner / 2, z0 + fz * 0.015, ry);
          const gl = plane(L - 0.1, inner, glassM, x0 + fx * CD, base + inner / 2, z0 + fz * CD, ry, 3);
          rectT(x0 + fx * (CD / 2 + 0.02), z0 + fz * (CD / 2 + 0.02), tx, L + 0.06, CD + 0.08); void gl;
          for (const e of c) {
            const it = e.it, px = x0 + tx * (e.at - (a0 + a1) / 2), pz = z0 + tz * (e.at - (a0 + a1) / 2);
            if (it.kind === 'scroll') {
              const h = e.h, w = e.w, cy = base + inner / 2 + 0.06;
              plane(w + 0.26, h + 0.95, mountM, px + fx * 0.035, cy + 0.08, pz + fz * 0.035, ry); plane(w + 0.1, h + 0.36, mountIn, px + fx * 0.052, cy + 0.04, pz + fz * 0.052, ry); // (2026-12-14 깜빡임) 0.4cm 간격 → 1.7~1.8cm
              const im = artMat(); const pm = plane(w, h, im, px + fx * 0.07, cy, pz + fz * 0.07, ry);
              for (const yy of [cy - h / 2 - 0.4, cy + h / 2 + 0.55]) { const a = [px + fx * 0.075 - tx * (w / 2 + 0.19), yy, pz + fz * 0.075 - tz * (w / 2 + 0.19)], b = [px + fx * 0.075 + tx * (w / 2 + 0.19), yy, pz + fz * 0.075 + tz * (w / 2 + 0.19)]; beam(bL, a, b, 0.028); for (const q of [a, b]) beam(bG, [q[0] - tx * 0.03, yy, q[2] - tz * 0.03], [q[0] + tx * 0.03, yy, q[2] + tz * 0.03], 0.034); }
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
      if (k === 2) { bL.box([0, 0, 0.6], t0, 6.6, 0.3, 2.95, 0); bG.box([0, 0, 0.6], t0, 6.7, 0.36, 0.06, 2.95); bG.box([0, 0, 0.6], t0, 6.64, 0.33, 0.03, 0.12); silk(6.5, 2.6, 0, 1.55, 0.6 - 0.165, Math.PI); silk(6.5, 2.6, 0, 1.55, 0.6 + 0.165, 0); /* (2026-12-14 깜빡임) 칸막이 면에서 0.2cm → 1.5cm */ RECT.push([-3.35, 3.35, 0.4, 0.8]); }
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
  function floorY(f, x, z, p = 0) {
    switch (f.k) {
      case 'rect': return inRect(x, z, p, f.x0, f.x1, f.z0, f.z1) ? f.y : null;
      case 'circle': return Math.hypot(x - f.x, z - f.z) < f.r + p ? f.y : null;
      case 'rampZ': { if (x < f.x0 - p || x > f.x1 + p || z < Math.min(f.z0, f.z1) - p || z > Math.max(f.z0, f.z1) + p) return null; const t = Math.max(0, Math.min(1, (z - f.z0) / (f.z1 - f.z0))); return f.y0 + (f.y1 - f.y0) * t; }
      case 'rampX': { if (z < f.z0 - p || z > f.z1 + p || x < Math.min(f.x0, f.x1) - p || x > Math.max(f.x0, f.x1) + p) return null; const t = Math.max(0, Math.min(1, (x - f.x0) / (f.x1 - f.x0))); return f.y0 + (f.y1 - f.y0) * t; }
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
    if (GDG.on) return 0;
    if (MH?.inHall) return MH.floorY;
    if (inRoom) return ROOM_Y;
    if (!mapReady) return 0;
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0.2)) return LAY.FY + keepSurf(lx, lz);
    let y = 0;
    for (const f of cell(x, z).f) { const v = floorY(f, x, z); if (v != null && v > y) y = v; }
    return y;
  }
  function blocked(x, z, y, forCam = false) {
    if (GDG.on) return forCam ? gdCam(x - GD.x, z - GD.z, y) : !gdWalk(x - GD.x, z - GD.z, R);
    if (MH?.inHall) return MH.blocked(x, z, y, forCam);
    if (inRoom) return roomBlocked(x, z, forCam);
    if (!mapReady) return false;
    const r = forCam ? 0.08 : R, F = FT, B = C.bounds;
    if (z < B.z0 + r) return forCam ? y < 0.3 : true;
    if (x < B.x0 + r || x > B.x1 - r || z > B.z1 - r) return forCam ? y < C.wallH + 1.4 : true;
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
    for (const c of cl.c) { if (Math.hypot(x - c[0], z - c[1]) >= c[2] + r) continue; if (forCam ? y > c[4] && y < c[3] : c[4] < y + 1.7 && c[3] > y + 0.45) return true; }
    if (forCam) return y < surfaceAt(x, z) + 0.2;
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
  const ZONE_KO = { hall: '천수각 별빛 봉안당', desk: '안내데스크', shop: '추억 공방', square: '나카미세 거리', tiananmen: '오테몬', fc: '성 안뜰', pagoda: '오층탑', torii: '천 개의 도리이', daibutsu: '대불전 · 사슴 공원', kinkaku: '금각사', onsen: '대나무숲 · 온천', bund: '바닷가 산책로', lawn: '일본 명소 성곽' };
  function zoneAt(x, z) {
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0)) return 'hall';
    if (inSquare(x, z, 0.5)) {
      for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (p && Math.hypot(x - p.cx, z - p.cz) < 6.5) return k; }
      return 'square';
    }
    if (z > TAM.z0 - 1 && z < MOAT.z1 && Math.abs(x) < TAM.x1) return 'tiananmen';
    for (const k in ZN5) { const r = ZN5[k]; if (x > r[0] && x < r[1] && z > r[2] && z < r[3]) return k; }
    if (Math.abs(x) < FC.x && z > FC.z0 && z < FC.z1) return 'fc';
    if (z < -104) return 'bund';
    return 'lawn';
  }
  // 위치 표시 번역 (2026-12-12 태현님 요청: 번역 점검) · 한국어는 기존 문구 그대로
  const ZONE_L = { hall: ["Castle Keep Starlight Columbarium","天守閣 星明かりの納骨堂","天守阁星光灵骨堂","天守閣星光靈骨堂","Columbario Estelar del Torreón","Columbarium étoilé du donjon","Sternenlicht-Kolumbarium im Burgturm","Nhà lưu tro Ánh sao Thiên Thủ Các"], desk: ["Guide Desk","案内デスク","服务台","服務台","Recepción","Accueil","Infoschalter","Quầy hướng dẫn"], shop: ["Memory Workshop","思い出工房","回忆工坊","回憶工坊","Taller de recuerdos","Atelier des souvenirs","Erinnerungswerkstatt","Xưởng kỷ niệm"], square: ["Nakamise Street","仲見世通り","仲见世商店街","仲見世商店街","Calle Nakamise","Rue Nakamise","Nakamise-Straße","Phố Nakamise"], tiananmen: ["Ote Gate","大手門","大手门","大手門","Puerta Ote","Porte Ote","Ote-Tor","Cổng Ote"], fc: ["Castle grounds","城内の庭","城内庭院","城內庭院","Patio del castillo","Cour du château","Burghof","Sân trong thành"], pagoda: ["Five-story Pagoda","五重塔","五重塔","五重塔","Pagoda de cinco pisos","Pagode à cinq étages","Fünfstöckige Pagode","Tháp năm tầng"], torii: ["Thousand Torii Gates","千本鳥居","千本鸟居","千本鳥居","Mil puertas torii","Mille torii","Tausend Torii","Nghìn cổng Torii"], daibutsu: ["Great Buddha Hall · Deer Park","大仏殿・鹿の公園","大佛殿 · 鹿公园","大佛殿 · 鹿公園","Gran Buda · Parque de ciervos","Grand Bouddha · Parc aux cerfs","Großer Buddha · Hirschpark","Điện Đại Phật · Công viên hươu"], kinkaku: ["Golden Pavilion","金閣寺","金阁寺","金閣寺","Pabellón Dorado","Pavillon d’Or","Goldener Pavillon","Chùa Vàng"], onsen: ["Bamboo Grove · Hot Spring","竹林・温泉","竹林 · 温泉","竹林 · 溫泉","Bambú · Aguas termales","Bambouseraie · Source chaude","Bambushain · Heiße Quelle","Rừng tre · Suối nước nóng"], bund: ["Seaside promenade","海辺の遊歩道","海滨步道","海濱步道","Paseo marítimo","Promenade du bord de mer","Uferpromenade","Đường dạo bờ biển"], lawn: ["Japan Landmarks Castle","日本名所の城郭","日本名胜城郭","日本名勝城郭","Castillo de lugares de Japón","Château des sites du Japon","Burg der Japan-Wahrzeichen","Thành quách danh thắng Nhật Bản"] };
  const WP_FL = (n, i) => [n + '층', n + 'F', n + '階', n + '层', n + '樓', 'P' + n, n + 'e', n + '. OG', 'Tầng ' + n][i] || n + 'F';
  const wpL = (i) => { const m = /^(\d+)층$/.exec(wherePrefix || ''); return m ? WP_FL(m[1], i) : wherePrefix; };
  const wSep = (i) => (i === 2 ? '・' : ' · ');
  const zoneL = (k, i) => (i ? (ZONE_L[k] && ZONE_L[k][i - 1]) || ZONE_KO[k] : ZONE_KO[k]);
  function whereName() { const i = langIdx(); if (GDG.on) return gdWhere(i); if (MH?.inHall) { const h = MH.halls.find((q) => q.k === MH.inHall); return (i ? `${wpL(i)}${wSep(i)}Starlight Memorial Hall · ${h.en}` : `${wherePrefix} · 기억의 정원 · ${h.ko}`); } if (keepFl) return i ? `${wpL(i)}${wSep(i)}${kL(KEEP_FLOOR_NAMES[keepFl])}` : `${wherePrefix} · ${kL(KEEP_FLOOR_NAMES[keepFl])}`; const z = zoneAt(player.x, player.z); return i ? `${wpL(i)}${wSep(i)}${zoneL(z, i)}` : `${wherePrefix} · ${ZONE_KO[z]}`; }
  // ---------- 누르기 ----------
  let selected = null;
  function markSeat(n) { MH?.mark(null); if (GDG.sel) GDG.sel.visible = false; if (!selMarker || !n) return; glowSel = n; glassPaint(performance.now() / 1000); selMarker.position.set(n.lx + n.fx * (NICHE.D + 0.02), n.y, n.lz + n.fz * (NICHE.D + 0.02)); selMarker.rotation.y = n.ry; selMarker.visible = true; }
  function pick(clientX, clientY) {
    if (!active || !camera || !mapReady) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children, false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    if (inRoom) { const h = raycaster.intersectObjects(roomHits, false)[0]; if (!h || h.distance > 25) return false; const a = h.object.userData.action; if (a === 'exit') exitRoom(); else if (a) onFacility(a); return true; }
    if (GDG.on) { // 어전: 칸 → 등록 · 결제 (벽 · 장 몸통에 먼저 맞으면 그 너머 칸은 안 눌림)
      const h = raycaster.intersectObjects(GDG.hits, false)[0]; if (!h || h.object !== GDG.mesh || h.distance > 18) return false;
      const s = gdSeatList()[h.instanceId]; if (!s) return false; gdMark(s);
      if (onSeat(s.id)) return true; notify(`🏮 ${gdSeatLabel(s.id)} (${s.id})`); return true;
    }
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
    if (!keepFl) for (const h of hits) { if (h.distance > 14) break; let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent; if (p?.kind === 'shell' && p.onPick(h)) return true; } // (2026-12-22) 조개 선반은 추모관 문 다음, 다른 목록보다 먼저(8580b2c 방식, 14m 안). 기존 체험 4곳은 그대로
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      if ((p.fl || 0) !== keepFl) continue;
      if (p.onPick) { if (h.distance > 30) return false; if (p.onPick(h)) return true; continue; } // 체험(사슴 · 종 · 등불 · 에마)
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
    if (disposed) return; // 해제 뒤엔 아무것도 안 함
    if (on && !built) build();
    if (inRoom) exitRoom(true);
    if (on && !active) {
      saved = getLook(); camInit = false; gdLeave(true);
      if (mapReady && !terrainErr) { const sp = JAPAN_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); setLook(Math.atan2(-(sp.look[0] - sp.x), -(sp.look[1] - sp.z)), 0); }
      else setLook(Math.atan2(-14, 11.5), 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname); // 함수째 넘김 → 언어 바뀌면 LANG_REDRAW가 다시 불러 그림 (2026-12-15)
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false); glowSel = null; MINI?.show(false);
      if (keepZoomEl) keepZoomEl.style.display = 'none';
      deskView(null); facBarSet('');
    }
    active = !!on;
    document.body.classList.toggle('lh-theme6-on', active);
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
        if (disposed) return;
        if (p.ready) { if (++stable >= 2) break; } else stable = 0;
        if (performance.now() - t0 > maxMs) { console.warn('[theme6] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme6] compile', e); }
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
    if (showBusy || !showSlots.length) return null;
    const now = performance.now(); if (!force && now - showLast < 15000) return null;
    showLast = now; showBusy = true;
    try {
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme6] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key; showClear(); const root = showRoot = new T.Group(); root.name = 't5-showcase-toys'; (roomScene || scene).add(root);
      const api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme6] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme6] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  const onAcctReady = () => { showKey = null; showLast = 0; }, onAcctClear = () => { showKey = null; showClear(); };
  window.addEventListener('petstarway-account-ready', onAcctReady);
  window.addEventListener('petstarway-account-clear', onAcctClear);
  function showTick() {
    if (inRoom === 'shop') {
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
      const st = document.createElement('style'); st.id = 't6FacBarCss';
      st.textContent = '#t6FacBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:flex;gap:8px}#t6FacBar[hidden]{display:none}#t6FacBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3c48a;background:#f3c48a;color:#3a1712;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}';
      document.head.append(st);
      facBar = document.createElement('div'); facBar.id = 't6FacBar'; facBar.hidden = true; facBar.innerHTML = '<button type="button"></button>';
      facBar.addEventListener('click', (e) => { e.stopPropagation(); const f = facBar.dataset.id; if (f) enterRoom(f); });
      document.body.append(facBar);
    }
    if (!facBar) return;
    facBar.hidden = !id; facBar.dataset.id = id || '';
    if (id) facBar.firstChild.textContent = ROOM_TX['enter_' + id][langIdx()] || ROOM_TX['enter_' + id][0];
  }
  const facNear = () => {
    if (ov || !inPlaza(player.x, player.z, 0) || document.querySelector('dialog[open], .psw-desk.on')) return '';
    for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (!p) continue; const [lx, lz] = p.toLocal(player.x, player.z); if (Math.abs(lx) < 4.9 && lz > -6.6 && lz < 1.2) return k; }
    return '';
  };

  // ---------- 그리기 ----------
  let shadowTick = 0, camBack = 3.725;
  const SLIDE_A = [0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.31, -1.31];
  let skyMesh = null, insideNow = false, lastLang = -1;
  function render(dt, now) {
    if (!built || holdRender || disposed) return;
    if (!mapReady) { renderer.render(scene, camera); return; }
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = ov || keepBusy ? 0 : input.f, s = ov || keepBusy ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { for (const a of SLIDE_A) { const c = Math.cos(a), sn = Math.sin(a); if (tryMove(player.x + (dx * c - dz * sn) * c, player.z + (dx * sn + dz * c) * c)) break; } }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    if (inRoom) { const r = ROOMS[inRoom]; if (player.z - r.cz > r.D / 2 - 0.35 && Math.abs(player.x - r.cx) < 0.9) exitRoom(); } else if (!ov) doorEnterCheck();
    if (!GDG.busy && !ov) { if (GDG.on) { if (player.z - GD.z > 0.5 && Math.abs(player.x - GD.x) < GD.gateR + 0.8) gdGate(-1); } else if (!inRoom && !keepFl && player.x > GD.gate.x - 2.6 && Math.abs(player.z - GD.gate.z) < GD.gate.r + 0.2) gdGate(1); } // 어전 문 지나가기
    if (GDG.on && lights.plaza) { lights.plaza.userData.home ||= lights.plaza.position.clone(); lights.plaza.position.set(player.x, player.y + 4.2, player.z); } // 어전 안: 광장 등을 빌려 내 둘레를 비쵤
    keepTick();
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { // 카메라 (테마2·3·4와 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = (inRoom ? 1.62 : 1.965) + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725; const side = 0.65;
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; }
        camBack = !camInit || ok < camBack ? ok : camBack + (ok - camBack) * (1 - Math.exp(-dt * 3.5)); back = camBack; }
      if (playerTag) playerTag.visible = back > 1.5 && !inRoom;
      const lift = Math.max(0, (2.2 - back) * 0.35);
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side * (back / 3.725), player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side * (back / 3.725));
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + 0.59 + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      // 깊이 정밀도: 실내 · 천수각 층 · 카메라가 벽에 붙어 당겨졌을 때는 0.2, 평소 바깥(카메라 3.7m 뒤)은 0.45 (16비트 깊이 휴대폰에서 겹친 면 깜빡임 절반)
      const nearW = inRoom || keepFl ? 0.2 : T.MathUtils.clamp(0.2 + (back - 1.4) * 0.11, 0.2, 0.45);
      if (Math.abs(camera.fov - fov) > 0.01 || Math.abs(camera.near - nearW) > 0.02) { camera.fov = fov; camera.near = nearW; camera.updateProjectionMatrix(); }
    }
    { const sv = !!(JY && !ov && !MH?.inHall && !inRoom && !keepFl && !GDG.on && JY.camera(camera)); if (sv !== jyHid) { jyHid = sv; if (visitor?.g) visitor.g.visible = !sv; } if (sv) { if (visitor?.g) visitor.g.visible = false; if (playerTag) playerTag.visible = false; } } // (2026-12-26) 바닷가 평상에 앉았을 때 시점 · 내 캐릭터 숨김
    if (ov) { // 안내데스크 지도 보기: 화면 카메라만 목표 위치로 부드럽게 이동
      ovT = Math.min(1, ovT + dt * 1.25); const k = 1 - Math.pow(1 - ovT, 3);
      const pk = (ov.mode === 'all' || ov.mode === 'gdall') && camera.aspect < 1.2 ? Math.min(2.0, 1.2 / camera.aspect) : 1; ovDir.copy(ov.p).sub(ov.l).multiplyScalar(pk).add(ov.l);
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
    if (!GDG.vis) lodTick();
    { const tp = MH?.update(player.x, player.z, dt); if (tp) hallJump(tp); } // 추모관 문 통과 → 안/밖 순간이동
    ambientTick(t, dt);
    skyFollow(t);
    if (starMesh) { starMesh.rotation.y = t * 0.6; starMesh.position.y = 2.9 + Math.sin(t * 1.3) * 0.12; }
    waveFlags(t);
    setWhere(inRoom ? roomWhere() : whereName());
    facBarSet(inRoom ? '' : facNear()); if (inRoom) roomBarText();
    showTick();
    { const li = langIdx(); if (li !== lastLang) { if (lastLang >= 0) for (const f of LANG_REDRAW) { try { f(); } catch (e) { void e; } } lastLang = li; } }
    // 그림자 지도: 해를 옮길 때(4m마다) · 반 초에 한 번(사슴 · 깃발처럼 움직이는 것)만 다시 그림. 캐릭터는 발밑 그림자라 걸을 때 매번 그릴 필요 없음
    if (!inRoom && sunKey !== Math.round(player.x / 4) * 4 + ',' + Math.round(player.y / 4) * 4 + ',' + Math.round(player.z / 4) * 4) { placeSun(player.x, player.z); renderer.shadowMap.needsUpdate = true; }
    if (!inRoom && ++shadowTick % 30 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(inRoom && !ov && roomScene ? roomScene : scene, camera);
  }

  // ---------- 안내데스크 · 추억 공방 실내 (2026-12-13 태현님 요청: 정자 안 직원 자리를 실내로, 일본 성 · 서원풍 고급 인테리어) ----------
  // 테마3과 같은 방식: 바깥 정자 문으로 들어가면 아래쪽(y = ROOM_Y) 방으로 순간이동. 방은 따로 만든 장면(roomScene)에 있어
  // 실내에 있는 동안 바깥 세계는 그리지 않음(가볍게). 안내데스크 지도 보기(ov)가 열리면 잠깐 바깥 장면을 그림.
  const ROOMS = {
    desk: { cx: -14, cz: 400, W: 14, D: 10, H: 4.2, rects: [], counterZ: -1.7 },
    shop: { cx: 14, cz: 400, W: 16, D: 12, H: 4.4, rects: [], counterZ: -1.9 },
  };
  const roomHits = [];
  function roomBlocked(x, z, forCam) {
    const r = ROOMS[inRoom], lx = x - r.cx, lz = z - r.cz, rr = forCam ? 0.14 : R;
    if (Math.abs(lx) > r.W / 2 - rr || lz < -r.D / 2 + rr) return true;
    if (lz > r.D / 2 - rr && (forCam || Math.abs(lx) > 0.75)) return true; // 앞벽 (가운데 문으로만 나감)
    if (lz > r.D / 2 + 0.5) return true;
    if (!forCam) for (const q of r.rects) if (lx > q[0] - rr && lx < q[1] + rr && lz > q[2] - rr && lz < q[3] + rr) return true;
    return false;
  }
  function buildRooms() {
    if (roomScene) return;
    roomScene = new T.Scene(); roomScene.name = 't6-rooms';
    roomScene.background = new T.Color(0x1a120c);
    try { if (scene?.environment) { roomScene.environment = scene.environment; if ('environmentIntensity' in roomScene) roomScene.environmentIntensity = 0.35; } } catch (e) { void e; }
    const mats = {};
    const std = (k, o) => (mats[k] ||= new T.MeshStandardMaterial({ roughness: 0.75, metalness: 0, ...o }));
    const tex = (w, h, draw, rx = 1, ry = 1) => canvasTex(w, h, draw, rx, ry);
    const rnd = (() => { let s = 6173; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    // ----- 텍스처 -----
    const grain = (g, w, h, base, dark, n = 140, vertical = false) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${dark},${0.05 + rnd() * 0.12})`; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath(); const p = rnd() * (vertical ? w : h); if (vertical) { g.moveTo(p, 0); g.bezierCurveTo(p + (rnd() - 0.5) * 10, h * 0.3, p + (rnd() - 0.5) * 10, h * 0.7, p + (rnd() - 0.5) * 6, h); } else { g.moveTo(0, p); g.bezierCurveTo(w * 0.3, p + (rnd() - 0.5) * 10, w * 0.7, p + (rnd() - 0.5) * 10, w, p + (rnd() - 0.5) * 6); } g.stroke(); }
    };
    const hinokiT = tex(256, 256, (g, w, h) => grain(g, w, h, '#d8b98a', '120,80,40', 120, true));
    const darkWoodT = tex(256, 256, (g, w, h) => grain(g, w, h, '#3b2416', '10,4,0', 110, true));
    const tatamiT = tex(512, 512, (g, w, h) => { // 1.8m × 1.8m 안에 다다미 2장 (가로로 나란히), 검은 테두리 천(헤리)
      for (const [y0, hh] of [[0, h / 2], [h / 2, h / 2]]) {
        const gr = g.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, '#cdbf86'); gr.addColorStop(1, '#bfb075'); g.fillStyle = gr; g.fillRect(0, y0, w, hh);
        g.strokeStyle = 'rgba(120,110,60,.22)'; g.lineWidth = 1; for (let x = 0; x < w; x += 3) { g.beginPath(); g.moveTo(x, y0 + 8); g.lineTo(x, y0 + hh - 8); g.stroke(); }
        g.fillStyle = '#20271f'; g.fillRect(0, y0, w, 9); g.fillRect(0, y0 + hh - 9, w, 9);
        g.fillStyle = 'rgba(190,170,110,.35)'; for (let x = 6; x < w; x += 14) { g.fillRect(x, y0 + 3, 6, 2); g.fillRect(x, y0 + hh - 6, 6, 2); }
      }
      g.fillStyle = 'rgba(60,50,25,.5)'; g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
    });
    const plasterT = tex(256, 256, (g, w, h) => { g.fillStyle = '#efe3c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(150,120,70,${rnd() * 0.06})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });
    const shojiDraw = (cols, rows) => (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff7e4'); gr.addColorStop(1, '#f6e6c2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(190,160,110,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2, 1 + rnd() * 5); }
      g.fillStyle = '#8a6440'; const fw = w * 0.045; g.fillRect(0, 0, fw, h); g.fillRect(w - fw, 0, fw, h); g.fillRect(0, 0, w, fw * 1.2); g.fillRect(0, h - fw * 2.2, w, fw * 2.2);
      g.fillStyle = '#a07a52'; for (let c = 1; c < cols; c++) g.fillRect(c * w / cols - 2, 0, 4, h); for (let r2 = 1; r2 < rows; r2++) g.fillRect(0, r2 * h / rows - 2, w, 4);
      g.fillStyle = 'rgba(90,60,35,.85)'; g.fillRect(0, h * 0.62, w, 3); // 허리 띠 (腰板 위)
    };
    const shojiT = tex(256, 512, shojiDraw(3, 6));
    const fusumaT = tex(1024, 384, (g, w, h) => { // 금박 소나무 후스마 (4장)
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const v = 200 + rnd() * 30 | 0; g.fillStyle = `rgb(${v},${v * 0.78 | 0},${v * 0.36 | 0})`; g.fillRect(x, y, 33, 33); }
      g.strokeStyle = 'rgba(140,100,30,.25)'; g.lineWidth = 1; for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      // 금 구름
      for (const [cx, cy, s] of [[180, 70, 1], [620, 52, 1.2], [880, 300, 0.9], [360, 320, 0.8]]) { g.fillStyle = 'rgba(255,236,170,.55)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + (k - 2) * 38 * s, cy + Math.sin(k) * 6, 46 * s, 18 * s, 0, 0, Math.PI * 2); g.fill(); } }
      // 소나무 줄기
      const trunk = (x0, y0, pts) => { g.strokeStyle = '#4a3020'; g.lineCap = 'round'; let px = x0, py = y0, wd = 30; for (const [dx, dy] of pts) { g.lineWidth = wd; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + dx * 0.6, py + dy * 0.2, px + dx, py + dy); g.stroke(); px += dx; py += dy; wd *= 0.72; } return [px, py]; };
      const clump = (x, y, s) => { for (let k = 0; k < 14; k++) { const a = rnd() * Math.PI * 2, r = rnd() * 34 * s; g.fillStyle = `rgba(${30 + rnd() * 20 | 0},${70 + rnd() * 30 | 0},${40 + rnd() * 20 | 0},.92)`; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, 26 * s, 12 * s, (rnd() - 0.5) * 0.4, 0, Math.PI * 2); g.fill(); } };
      const e1 = trunk(150, h, [[60, -120], [120, -80], [160, -30], [140, 10]]); clump(e1[0], e1[1], 1.3); clump(330, 210, 1.1); clump(460, 150, 1.2); clump(230, 150, 0.9);
      const e2 = trunk(800, h, [[-40, -140], [-110, -70], [-130, -10]]); clump(e2[0], e2[1], 1.2); clump(760, 180, 1.1); clump(660, 140, 1.0); clump(880, 120, 0.9);
      // 문짝 나눔 · 손잡이
      g.fillStyle = '#2a170e'; for (let i = 0; i <= 4; i++) g.fillRect(Math.min(w - 10, i * w / 4 - 5), 0, 10, h); g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
      for (let i = 0; i < 4; i++) { const x = (i + (i % 2 ? 0.12 : 0.88)) * w / 4; g.fillStyle = '#6a4a1a'; g.beginPath(); g.ellipse(x, h * 0.52, 9, 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1a0e08'; g.beginPath(); g.ellipse(x, h * 0.52, 5, 9, 0, 0, Math.PI * 2); g.fill(); }
    });
    const ceilT = tex(256, 256, (g, w, h) => { // 격천장: 옻칠 격자 + 꽃 원 그림 (1.2m 한 칸)
      g.fillStyle = '#2a1810'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f0dfb6'; g.fillRect(22, 22, w - 44, h - 44);
      g.strokeStyle = '#b8902e'; g.lineWidth = 4; g.strokeRect(26, 26, w - 52, h - 52);
      const c = w / 2; g.strokeStyle = '#c9a24e'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 54, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(c, c, 46, 0, Math.PI * 2); g.stroke();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillStyle = k % 2 ? 'rgba(176,74,70,.75)' : 'rgba(201,162,78,.85)'; g.beginPath(); g.ellipse(c + Math.cos(a) * 24, c + Math.sin(a) * 24, 15, 7, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#c9a24e'; g.beginPath(); g.arc(c, c, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(217,180,90,.8)'; for (const [x, y] of [[44, 44], [w - 44, 44], [44, h - 44], [w - 44, h - 44]]) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
    });
    const scrollT = tex(192, 512, (g, w, h) => { // 족자: 비단 표구 + 먹 산수 + 붉은 해
      g.fillStyle = '#5b4a2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#8c7a4c'; g.fillRect(10, 40, w - 20, h - 90);
      g.fillStyle = '#f3ead6'; g.fillRect(22, 70, w - 44, h - 150);
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(w * 0.66, 140, 20, 0, Math.PI * 2); g.fill();
      for (const [y, a] of [[300, 0.75], [340, 0.5], [380, 0.3]]) { g.fillStyle = `rgba(30,30,35,${a})`; g.beginPath(); g.moveTo(22, y + 30); for (let x = 22; x <= w - 22; x += 12) g.lineTo(x, y - Math.abs(Math.sin(x * 0.05 + y)) * 60); g.lineTo(w - 22, y + 30); g.fill(); }
      g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 18, w, 18);
    });
    const norenT = tex(512, 256, (g, w, h) => { // 쪽빛 노렌 + 흰 물결(세이가이하) 아래 띠, 문양 · 글자 없음
      g.fillStyle = '#1f3557'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(240,240,250,.75)'; g.lineWidth = 3;
      for (let row = 0; row < 3; row++) for (let x = -20; x < w + 40; x += 40) { const y = h - 10 - row * 20; for (const r of [18, 12, 6]) { g.beginPath(); g.arc(x + (row % 2) * 20, y, r, Math.PI, 0); g.stroke(); } }
      g.fillStyle = '#16263f'; g.fillRect(0, 0, w, 22);
    });
    const paperGlow = std('paperGlow', { color: 0xfff1d2, emissive: 0xffd9a0, emissiveIntensity: 0.85, roughness: 0.9 });
    const M2 = {
      hinoki: std('hinoki', { map: hinokiT, color: 0xffffff, roughness: 0.55 }),
      dark: std('dark', { map: darkWoodT, color: 0xffffff, roughness: 0.38 }),
      lacq: std('lacq', { color: 0x1a0d08, roughness: 0.22, metalness: 0.1 }),
      red: std('red', { color: 0x8c1c14, roughness: 0.28, metalness: 0.05 }),
      gold: std('gold', { color: 0xd4a94a, roughness: 0.3, metalness: 0.9 }),
      plaster: std('plaster', { map: plasterT, color: 0xffffff, roughness: 0.95 }),
      tatami: std('tatami', { map: tatamiT, color: 0xffffff, roughness: 0.92 }),
      shoji: std('shoji', { map: shojiT, emissiveMap: shojiT, emissive: 0xffe2b0, emissiveIntensity: 0.55, roughness: 0.9 }),
      fusuma: std('fusuma', { map: fusumaT, color: 0xffffff, roughness: 0.42, metalness: 0.35 }),
      ceil: std('ceil', { map: ceilT, color: 0xffffff, roughness: 0.7 }),
      scroll: std('scroll', { map: scrollT, color: 0xffffff, roughness: 0.85 }),
      noren: std('noren', { map: norenT, color: 0xffffff, roughness: 0.95, side: T.DoubleSide }),
      green: std('green', { color: 0x2f5a2e, roughness: 0.85 }),
      pink: std('pink', { color: 0xf2b6c6, roughness: 0.7, emissive: 0x401018, emissiveIntensity: 0.3 }),
      celadon: std('celadon', { color: 0x9fc0a8, roughness: 0.25, metalness: 0.05 }),
      indigo: std('indigo', { color: 0x24406a, roughness: 0.6 }),
      cushion: std('cushion', { color: 0x6a1f2a, roughness: 0.9 }),
      stone: std('stone', { color: 0x8a8580, roughness: 0.9 }),
      clay: std('clay', { color: 0xa0673e, roughness: 0.85 }),
      white: std('white', { color: 0xf4efe4, roughness: 0.4 }),
    };
    const setUV = (geo, w, h, d, k) => { const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] * k, uv.getY(i) * dims[f][1] * k); } };
    const box = (P, w, h, d, m, x, y, z, k = 0) => { const g = new T.BoxGeometry(w, h, d); if (k) setUV(g, w, h, d, k); const o = new T.Mesh(g, m); o.position.set(x, y + h / 2, z); P.add(o); return o; };
    const cyl = (P, r0, r1, h, m, x, y, z, seg = 20) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y + h / 2, z); P.add(o); return o; };
    const lathe = (P, pts, m, x, y, z, s = 1) => { const o = new T.Mesh(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a * s, b * s)), 24), m); o.position.set(x, y, z); P.add(o); return o; };
    const plane = (P, w, h, m, x, y, z, ry = 0, rx = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); P.add(o); return o; };
    const texRep = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
    const matRep = (m, rx, ry) => { const n = m.clone(); n.map = texRep(m.map, rx, ry); if (m.emissiveMap) n.emissiveMap = n.map; return n; };
    const hit = (P, r, kind, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); o.position.set(x, y + h / 2, z); o.userData.action = kind; P.add(o); roomHits.push(o); return o; };
    const light = (P, c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 1.6); l.position.set(x, y, z); P.add(l); return l; };
    // 종이 등 (행등 · 매단 등)
    const andon = (P, x, z, s = 1) => { box(P, 0.46 * s, 0.06, 0.46 * s, M2.lacq, x, 0, z); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(P, 0.04, 0.95 * s, 0.04, M2.lacq, x + dx * 0.2 * s, 0.06, z + dz * 0.2 * s); box(P, 0.38 * s, 0.7 * s, 0.38 * s, paperGlow, x, 0.22, z); box(P, 0.46 * s, 0.04, 0.46 * s, M2.lacq, x, 0.98 * s, z); };
    const pendant = (P, x, y, z, s = 1) => { cyl(P, 0.008, 0.008, 0.7, M2.lacq, x, y, z, 6); box(P, 0.5 * s, 0.38 * s, 0.5 * s, paperGlow, x, y - 0.38 * s, z); box(P, 0.56 * s, 0.04, 0.56 * s, M2.lacq, x, y, z); for (const d of [-1, 1]) { box(P, 0.56 * s, 0.03, 0.03, M2.lacq, x, y - 0.42 * s, z + d * 0.265 * s); box(P, 0.03, 0.03, 0.56 * s, M2.lacq, x + d * 0.265 * s, y - 0.42 * s, z); } };
    const chochin = (P, x, y, z, m) => { const o = lathe(P, [[0.02, 0], [0.16, 0.04], [0.22, 0.18], [0.22, 0.34], [0.16, 0.48], [0.02, 0.52]], m, x, y, z); box(P, 0.2, 0.05, 0.2, M2.lacq, x, y - 0.03, z); box(P, 0.16, 0.05, 0.16, M2.lacq, x, y + 0.5, z); cyl(P, 0.006, 0.006, 0.6, M2.lacq, x, y + 0.55, z, 6); return o; };
    const staff = (P, color, x, z, lab, faceZ = 1) => { try { const st = measuredCharacter(1.65 * 0.9, color); P.add(st.g); st.place(x, 0, z); st.update?.(0, 0, 0, 0); P.updateMatrixWorld(true); st.anchorFeet?.(ROOM_Y); st.g.rotation.y = faceZ > 0 ? 0 : Math.PI; const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); return st; } catch (e) { console.warn('[theme6] room staff', e); return null; } };
    // 공통 껍데기: 바닥 · 벽(허리판 + 회벽 + 기둥 + 나게시) · 격천장 · 앞 문(노렌)
    const shell = (r, floorM, floorRep) => {
      const G = new T.Group(); G.position.set(r.cx, ROOM_Y, r.cz); roomScene.add(G); r.G = G;
      const { W, D, H } = r;
      const fl = plane(G, W, D, matRep(floorM, W / floorRep, D / floorRep), 0, 0.001, 0, 0, -Math.PI / 2);
      plane(G, W, D, matRep(M2.ceil, W / 1.2, D / 1.2), 0, H, 0, 0, Math.PI / 2);
      // 천장 테두리 (옻칠 몰딩) + 금 띠
      for (const s of [-1, 1]) { box(G, W, 0.22, 0.22, M2.lacq, 0, H - 0.22, s * (D / 2 - 0.11)); box(G, 0.22, 0.22, D, M2.lacq, s * (W / 2 - 0.11), H - 0.22, 0); box(G, W - 0.4, 0.03, 0.02, M2.gold, 0, H - 0.26, s * (D / 2 - 0.23)); }
      // 벽 (4면): 아래 허리판(어두운 나무), 위 회벽 — 뒤 · 옆 벽은 아래에서 각 방 꾸밈이 덮음
      const wallFace = (len, x, z, ry) => {
        plane(G, len, 0.9, matRep(M2.dark, len / 1.6, 0.56), x, 0.45, z, ry);
        plane(G, len, H - 0.9, matRep(M2.plaster, len / 2, (H - 0.9) / 2), x, 0.9 + (H - 0.9) / 2, z, ry);
      };
      wallFace(W, 0, -D / 2, 0); wallFace(W, 0, D / 2, Math.PI); wallFace(D, -W / 2, 0, Math.PI / 2); wallFace(D, W / 2, 0, -Math.PI / 2);
      // 나게시 (가로 띠 나무) · 걸레받이
      for (const s of [-1, 1]) { box(G, W, 0.12, 0.08, M2.hinoki, 0, 2.55, s * (D / 2 - 0.04), 1); box(G, 0.08, 0.12, D, M2.hinoki, s * (W / 2 - 0.04), 2.55, 0, 1); box(G, W, 0.08, 0.05, M2.lacq, 0, 0, s * (D / 2 - 0.025)); box(G, 0.05, 0.08, D, M2.lacq, s * (W / 2 - 0.025), 0, 0); box(G, W, 0.05, 0.06, M2.hinoki, 0, 0.88, s * (D / 2 - 0.03), 1); box(G, 0.06, 0.05, D, M2.hinoki, s * (W / 2 - 0.03), 0.88, 0, 1); }
      // 기둥 (히노키, 모서리 + 일정 간격)
      const posts = [];
      for (let x = -W / 2; x <= W / 2 + 1e-6; x += W / Math.round(W / 2.4)) for (const z of [-D / 2, D / 2]) posts.push([x, z]);
      for (let z = -D / 2 + D / Math.round(D / 2.4); z < D / 2 - 1e-6; z += D / Math.round(D / 2.4)) for (const x of [-W / 2, W / 2]) posts.push([x, z]);
      for (const [x, z] of posts) { if (z > 0 && Math.abs(x) < 1.2) continue; box(G, 0.2, H - 0.22, 0.2, M2.hinoki, Math.max(-W / 2 + 0.1, Math.min(W / 2 - 0.1, x)), 0, Math.max(-D / 2 + 0.1, Math.min(D / 2 - 0.1, z)), 1); }
      // 앞 문: 밖에서 들어온 문 (미닫이 틀 + 노렌 3폭) — 이 문으로 걸어 나가면 밖으로
      const fz = D / 2 - 0.06;
      box(G, 2.0, 0.14, 0.24, M2.lacq, 0, 2.3, fz - 0.06); for (const s of [-1, 1]) box(G, 0.14, 2.3, 0.24, M2.lacq, s * 0.93, 0, fz - 0.06);
      plane(G, 1.72, 2.28, std('doorGlow', { color: 0xfff6e8, emissive: 0xfff0d6, emissiveIntensity: 1.1, roughness: 1 }), 0, 1.14, fz - 0.01, Math.PI); // 문 너머 바깥 눈빛
      for (let k = 0; k < 3; k++) { const n = plane(G, 0.56, 0.95, std('noren' + k, { map: texRep(norenT, 1 / 3, 1), color: 0xffffff, roughness: 0.95, side: T.DoubleSide }), -0.58 + k * 0.58, 1.78, fz - 0.16, Math.PI); n.material.map.offset.x = k / 3; }
      box(G, 1.9, 0.03, 0.03, M2.lacq, 0, 2.26, fz - 0.16);
      box(G, 1.6, 0.08, 0.7, M2.stone, 0, 0, fz - 0.5); // 신발 벗는 돌
      hit(G, r, 'exit', 1.8, 2.4, 0.4, 0, 0, fz - 0.25);
      // 쇼지 창 (옆벽 · 빛)
      return G;
    };
    const shojiWall = (G, len, x, z, ry, y0 = 0.9, h = 1.6) => { const n = Math.max(1, Math.round(len / 0.9)); const m = matRep(M2.shoji, 1, 1); for (let i = 0; i < n; i++) { const u = -len / 2 + (i + 0.5) * len / n; const px = x + Math.cos(ry) * u, pz = z - Math.sin(ry) * u; plane(G, len / n - 0.02, h, m, px, y0 + h / 2, pz, ry); } box(G, Math.abs(Math.cos(ry)) > 0.5 ? len : 0.06, 0.06, Math.abs(Math.cos(ry)) > 0.5 ? 0.06 : len, M2.hinoki, x, y0 - 0.06, z, 1); box(G, Math.abs(Math.cos(ry)) > 0.5 ? len : 0.06, 0.06, Math.abs(Math.cos(ry)) > 0.5 ? 0.06 : len, M2.hinoki, x, y0 + h, z, 1); };
    const ikebana = (P, x, y, z, s = 1) => { lathe(P, [[0, 0], [0.12, 0], [0.16, 0.08], [0.1, 0.26], [0.07, 0.34], [0.09, 0.4]], M2.celadon, x, y, z, s); const br = [[0.0, 0.9, -0.2], [0.25, 0.65, 0.1], [-0.2, 0.55, 0.15]]; for (const [dx, hh, dz] of br) { const c = new T.Mesh(new T.CylinderGeometry(0.008, 0.012, hh * s, 5), M2.lacq); c.position.set(x + dx * 0.5 * s, y + 0.38 * s + hh * s / 2, z + dz * 0.3 * s); c.rotation.z = -dx * 0.9; P.add(c); for (let k = 0; k < 5; k++) { const f = new T.Mesh(new T.IcosahedronGeometry(0.045 * s, 0), M2.pink); f.position.set(c.position.x + (rnd() - 0.5) * 0.18 * s + dx * 0.3, y + 0.38 * s + hh * s * (0.6 + rnd() * 0.45), c.position.z + (rnd() - 0.5) * 0.12); P.add(f); } } };
    const bonsai = (P, x, y, z) => { box(P, 0.6, 0.12, 0.36, M2.indigo, x, y, z); const t = new T.Mesh(new T.CylinderGeometry(0.03, 0.06, 0.45, 6), M2.dark); t.position.set(x, y + 0.34, z); t.rotation.z = 0.35; P.add(t); for (const [dx, dy, s] of [[-0.12, 0.55, 0.2], [0.14, 0.5, 0.16], [0.02, 0.66, 0.14]]) { const c = new T.Mesh(new T.SphereGeometry(s, 10, 6), M2.green); c.scale.y = 0.45; c.position.set(x + dx, y + dy, z); P.add(c); } };

    // ================= 안내데스크: 쇼인즈쿠리 접견실 =================
    {
      const r = ROOMS.desk, G = shell(r, M2.tatami, 1.8), { W, D, H } = r;
      // 뒷벽: 가운데 금박 소나무 후스마 (카운터 뒤) — 왼쪽 도코노마, 오른쪽 지가이다나(엇갈린 선반)
      const bz = -D / 2 + 0.03;
      plane(G, 6.6, 2.5, M2.fusuma, 0, 1.25 + 0.06, bz, 0);
      box(G, 6.8, 0.1, 0.08, M2.lacq, 0, 2.56, bz + 0.03); box(G, 6.8, 0.06, 0.08, M2.lacq, 0, 0, bz + 0.03);
      // 란마 (나게시 위 투각 판: 금빛 구름 무늬)
      plane(G, 6.6, H - 2.85, std('ranma', { map: tex(512, 96, (g, w, h) => { g.fillStyle = '#f3e3bf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a2c18'; g.lineWidth = 2; for (let x = 0; x <= w; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 12, h); g.moveTo(x + 12, 0); g.lineTo(x, h); g.stroke(); } g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); for (let x = 128; x < w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }), roughness: 0.5, metalness: 0.4 }), 0, 2.7 + (H - 2.85) / 2, bz + 0.01, 0);
      // 도코노마 (왼쪽 뒤): 한 단 높은 옻칠 마루 + 족자 + 이케바나 + 향로
      { const x0 = -W / 2 + 0.25, x1 = -3.55, cx = (x0 + x1) / 2, w = x1 - x0;
        box(G, w, 0.18, 0.95, M2.lacq, cx, 0, bz + 0.48); box(G, w, 0.02, 0.9, std('tokoFloor', { map: texRep(hinokiT, 2, 1), color: 0xc8a070, roughness: 0.3 }), cx, 0.18, bz + 0.47);
        box(G, 0.16, H - 0.4, 0.16, std('tokoPost', { color: 0x6a4a2e, roughness: 0.6 }), x1, 0, bz + 0.95); // 도코바시라
        plane(G, w - 0.1, 2.5, std('tokoWall', { map: texRep(plasterT, 1, 1), color: 0xe7d6b0, roughness: 0.95 }), cx, 0.2 + 1.25, bz + 0.012, 0); /* (2026-12-14 깜빡임) 0.5cm → 1.2cm */
        plane(G, 0.62, 1.65, M2.scroll, cx, 1.35, bz + 0.045, 0); box(G, 0.72, 0.04, 0.04, M2.lacq, cx, 2.18, bz + 0.065); /* (2026-12-14 깜빡임) 족자를 도코노마 벽에서 3.3cm 띄움 (전 2.5cm) */
        ikebana(G, cx - 0.45, 0.2, bz + 0.5, 1.2);
        lathe(G, [[0, 0], [0.1, 0], [0.13, 0.06], [0.12, 0.12], [0.08, 0.14]], M2.gold, cx + 0.5, 0.2, bz + 0.5); // 작은 향로
        r.rects.push([x0 - 0.3 + 0.0, x1 + 0.1, -D / 2, bz + 1.0]); }
      // 지가이다나 (오른쪽 뒤): 엇갈린 선반 + 위 작은 장지 + 칠기 상자 · 찻사발
      { const x0 = 3.55, x1 = W / 2 - 0.25, cx = (x0 + x1) / 2, w = x1 - x0;
        box(G, w, 0.5, 0.6, M2.lacq, cx, 0, bz + 0.3); // 아래 지부쿠로
        for (const [dx, y, ww] of [[-0.45, 1.25, 1.6], [0.45, 1.55, 1.6]]) { box(G, ww, 0.05, 0.42, M2.hinoki, cx + dx, y, bz + 0.22, 1); box(G, 0.05, 0.3, 0.05, M2.lacq, cx + dx * 0.05, y - 0.3, bz + 0.3); }
        box(G, w, 0.55, 0.45, M2.lacq, cx, 2.0, bz + 0.23); plane(G, w - 0.2, 0.45, M2.fusuma, cx, 2.28, bz + 0.46, 0);
        box(G, 0.4, 0.18, 0.3, M2.red, cx - 0.8, 1.3, bz + 0.22); box(G, 0.42, 0.03, 0.32, M2.gold, cx - 0.8, 1.48, bz + 0.22);
        lathe(G, [[0, 0], [0.06, 0], [0.11, 0.07], [0.12, 0.1]], std('chawan', { color: 0x3a2a24, roughness: 0.25 }), cx + 0.7, 1.6, bz + 0.22);
        lathe(G, [[0, 0], [0.07, 0], [0.1, 0.12], [0.06, 0.26], [0.04, 0.32]], M2.celadon, cx + 0.2, 1.6, bz + 0.22);
        r.rects.push([x0 - 0.1, x1 + 0.3, -D / 2, bz + 0.65]); }
      // 옆벽: 쇼지 창 (빛) + 위 란마
      for (const s of [-1, 1]) { shojiWall(G, D - 3.0, s * (W / 2 - 0.035), 0.2, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0.92, 1.55); }
      // 앞벽 양옆: 금병풍 대신 쇼지
      for (const s of [-1, 1]) shojiWall(G, W / 2 - 1.6, s * (W / 4 + 0.6), D / 2 - 0.035, Math.PI, 0.92, 1.55);
      // 카운터 (히노키 몸통 + 옻칠 상판 + 금 테) · 직원 · 호출 종 · 안내 책자
      { const cz = r.counterZ, cw = 4.6;
        box(G, cw, 0.98, 0.7, M2.hinoki, 0, 0, cz, 1.2); box(G, cw + 0.16, 0.07, 0.86, M2.lacq, 0, 0.98, cz); box(G, cw + 0.18, 0.02, 0.88, M2.gold, 0, 0.965, cz);
        for (let i = 0; i < 5; i++) box(G, 0.04, 0.8, 0.02, M2.lacq, -cw / 2 + 0.45 + i * (cw - 0.9) / 4, 0.08, cz + 0.36); // 세로 격자 띠
        box(G, cw, 0.06, 0.04, M2.gold, 0, 0.12, cz + 0.36);
        lathe(G, [[0, 0], [0.07, 0], [0.08, 0.03], [0.05, 0.09], [0.015, 0.12]], M2.gold, 0.9, 1.05, cz + 0.12); // 종
        box(G, 0.34, 0.02, 0.24, M2.white, -0.9, 1.05, cz + 0.12); box(G, 0.3, 0.02, 0.2, M2.red, -0.5, 1.05, cz + 0.1);
        ikebana(G, -1.9, 1.05, cz - 0.05, 0.7);
        r.rects.push([-cw / 2 - 0.1, cw / 2 + 0.1, cz - 0.45, cz + 0.45]);
        r.staff = staff(G, 0x3a6fb0, 0, cz - 0.95, TXT.deskStaff, 1);
        hit(G, r, 'desk', cw + 0.4, 2.2, 2.2, 0, 0, cz - 0.4);
        r.rects.push([-cw / 2, cw / 2, -D / 2, cz - 0.4]); // 카운터 안쪽은 직원 자리
      }
      // 대기 공간: 왼쪽 낮은 옻칠 탁자 + 방석 4 + 다기, 오른쪽 금병풍 + 분재
      { const tx = -4.2, tz = 1.6; box(G, 1.5, 0.32, 0.9, M2.lacq, tx, 0, tz); box(G, 1.54, 0.02, 0.94, M2.gold, tx, 0.31, tz);
        for (const [dx, dz] of [[-0.45, -0.75], [0.45, -0.75], [-0.45, 0.75], [0.45, 0.75]]) { box(G, 0.55, 0.08, 0.55, M2.cushion, tx + dx, 0, tz + dz); box(G, 0.5, 0.02, 0.5, std('cushTop', { color: 0x7d2a34, roughness: 0.85 }), tx + dx, 0.08, tz + dz); }
        lathe(G, [[0, 0], [0.07, 0], [0.09, 0.08], [0.06, 0.14], [0.02, 0.16]], std('kyusu', { color: 0x2a2a2a, roughness: 0.3, metalness: 0.4 }), tx, 0.33, tz);
        for (const dx of [-0.35, 0.35]) lathe(G, [[0, 0], [0.04, 0], [0.05, 0.06]], M2.white, tx + dx, 0.33, tz + 0.1);
        r.rects.push([tx - 1.1, tx + 1.1, tz - 1.1, tz + 1.1]);
        andon(G, -W / 2 + 0.6, 3.6); andon(G, -W / 2 + 0.6, -0.6);
        // 금병풍 (6폭, 지그재그)
        const bx0 = W / 2 - 0.55, bm = std('byobu', { map: texRep(fusumaT, 0.25, 1), color: 0xffffff, roughness: 0.4, metalness: 0.35, side: T.DoubleSide });
        for (let k = 0; k < 6; k++) { const pz = 0.2 + k * 0.52, pn = plane(G, 0.52, 1.7, bm, bx0 + (k % 2 ? -0.12 : 0), 0.95, pz, -Math.PI / 2 + (k % 2 ? 0.45 : -0.45)); pn.material = bm; box(G, 0.04, 1.75, 0.04, M2.lacq, bx0 - 0.06, 0.08, pz - 0.26); }
        r.rects.push([bx0 - 0.4, W / 2, 0, 3.4]);
        bonsai(G, W / 2 - 1.2, 0.5, 3.9); box(G, 0.7, 0.5, 0.42, M2.lacq, W / 2 - 1.2, 0, 3.9); r.rects.push([W / 2 - 1.6, W / 2, 3.6, 4.2]);
        andon(G, W / 2 - 0.6, -1.0);
      }
      // 매단 종이 등 + 조명
      for (const [x, z] of [[-3.2, -0.2], [0, 1.4], [3.2, -0.2], [-3.2, 3.2], [3.2, 3.2]]) pendant(G, x, H - 0.25, z, 0.9);
      G.add(new T.HemisphereLight(0xfff0dc, 0x4a3320, 1.15));
      light(G, 0xffd9a8, 9, 12, 0, 3.4, -0.2); light(G, 0xffd9a8, 7, 11, -3.6, 3.2, 2.6); light(G, 0xffd9a8, 7, 11, 3.6, 3.2, 2.6);
      const sp = new T.SpotLight(0xfff0d0, 18, 9, 0.7, 0.6, 1.5); sp.position.set(0, H - 0.3, 1.5); sp.target.position.set(0, 1.2, -D / 2); G.add(sp, sp.target); // 금 후스마 비춤
    }

    // ================= 추억 공방: 장인 공방 =================
    {
      const r = ROOMS.shop, G = shell(r, std('shopFloor', { map: hinokiT, color: 0x9a6a42, roughness: 0.35 }), 1.4), { W, D, H } = r;
      // 바닥 위 가운데 다다미 깔개 (작업 자리)
      plane(G, 5.4, 3.6, matRep(M2.tatami, 3, 2), 0, 0.012, r.counterZ - 0.2, 0, -Math.PI / 2);
      // 뒷벽 · 옆벽 진열 선반 (히노키 열린 선반 + 위 작은 조명) — 사람들이 만든 장난감이 놓임 (showSlots)
      // 선반 장식 (팔지 않는 공예품: 찻사발 · 칠기 찬합 · 접은 천 · 나무 블록 · 붓걸이 · 작은 분재 · 꽃병) — 장난감 자리와 겹치지 않게 따로 둠
      const decor = (P, i, x, y, z, mh) => {
        const g = new T.Group(); g.position.set(x, y, z); P.add(g); const s = Math.min(1, mh / 0.42);
        switch (i % 7) {
          case 0: box(g, 0.5, 0.04, 0.26, M2.dark, 0, 0, 0); lathe(g, [[0, 0], [0.05, 0], [0.1, 0.06], [0.11, 0.09]], std('chawanB', { color: 0x2b211c, roughness: 0.22 }), -0.12, 0.04, 0, s); lathe(g, [[0, 0], [0.05, 0], [0.1, 0.06], [0.11, 0.09]], M2.celadon, 0.13, 0.04, 0, s); break;
          case 1: for (let k = 0; k < 3; k++) { box(g, 0.34 * s, 0.1 * s, 0.26 * s, k % 2 ? M2.red : M2.lacq, 0, k * 0.105 * s, 0); box(g, 0.345 * s, 0.008, 0.265 * s, M2.gold, 0, k * 0.105 * s + 0.096 * s, 0); } box(g, 0.36 * s, 0.03, 0.28 * s, M2.lacq, 0, 0.315 * s, 0); break;
          case 2: for (const [k, c] of [[0, 0x24406a], [1, 0x8c1c14], [2, 0xc9a24e], [3, 0x3d5a3a]]) box(g, 0.38, 0.045, 0.26, std('cloth' + k, { color: c, roughness: 0.95 }), (k % 2) * 0.02, k * 0.046, 0); box(g, 0.04, 0.2, 0.27, std('clothTie', { color: 0xf2e6c8, roughness: 0.9 }), 0, 0, 0); break;
          case 3: for (const [dx, dy, w, h] of [[-0.12, 0, 0.16, 0.12], [0.06, 0, 0.2, 0.1], [-0.04, 0.12, 0.18, 0.1], [0.14, 0.1, 0.1, 0.08]]) box(g, w, h, 0.14, M2.hinoki, dx, dy, 0, 2); box(g, 0.16, 0.05, 0.06, M2.dark, 0.0, 0.22, 0); break;
          case 4: box(g, 0.42, 0.03, 0.16, M2.lacq, 0, 0, 0); for (const sx of [-1, 1]) box(g, 0.025, 0.36 * s, 0.025, M2.lacq, sx * 0.19, 0.03, 0); box(g, 0.42, 0.02, 0.025, M2.lacq, 0, 0.36 * s, 0); for (let k = 0; k < 4; k++) { cyl(g, 0.008, 0.008, 0.2 * s, M2.hinoki, -0.12 + k * 0.08, 0.15 * s, 0, 5); cyl(g, 0.006, 0.014, 0.05, M2.lacq, -0.12 + k * 0.08, 0.1 * s, 0, 5); } break;
          case 5: { const b = new T.Group(); g.add(b); bonsai(b, 0, 0, 0); b.scale.setScalar(0.55 * s); break; }
          default: lathe(g, [[0, 0], [0.07, 0], [0.11, 0.12], [0.06, 0.28], [0.04, 0.34], [0.06, 0.38]], k3(i), 0, 0, 0, s); { const c = new T.Mesh(new T.CylinderGeometry(0.006, 0.008, 0.3 * s, 5), M2.lacq); c.position.set(0.03, 0.5 * s, 0); c.rotation.z = -0.3; g.add(c); for (let k = 0; k < 4; k++) { const f = new T.Mesh(new T.IcosahedronGeometry(0.03, 0), M2.pink); f.position.set(0.05 + k * 0.025, 0.5 * s + k * 0.04, (k % 2) * 0.02); g.add(f); } }
        }
        return g;
      };
      const k3 = (i) => (i % 3 === 0 ? M2.celadon : i % 3 === 1 ? M2.clay : std('kiseto', { color: 0xc9a868, roughness: 0.35 }));
      let decorN = 0;

      // ---- 일본 공예관풍 유리관 (2026-12-13): 옻칠 받침 + 히노키 틀 + 금박 가장자리 · 금속 모서리 장식(가나모노) + 투명 유리(약한 반사 줄 · 가장자리 빛) + 쪽빛/금 비단 깔개 + 안쪽 은은한 빛
      // 휴대폰 성능: 유리 = MeshStandard transparent + depthWrite false (transmission 안 씀), 안쪽 빛은 발광 띠(실제 조명 추가 없음)
      const glassM = new T.MeshStandardMaterial({ color: 0xd6ecf2, transparent: true, opacity: 0.11, roughness: 0.04, metalness: 0.15, depthWrite: false, side: T.DoubleSide });
      const streakT = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, h, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.36, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.47, 'rgba(255,255,255,0.08)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.6, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      const streakM = new T.MeshBasicMaterial({ map: streakT, transparent: true, opacity: 0.32, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const edgeM = std('glassEdge', { color: 0xf4fbff, emissive: 0xe8f6ff, emissiveIntensity: 0.55, roughness: 0.2, transparent: true, opacity: 0.55, depthWrite: false });
      const innerM = std('caseLed', { color: 0xfff4dc, emissive: 0xffe0b0, emissiveIntensity: 1.6 });
      const kana = std('kanamono', { color: 0xc89b3c, metalness: 0.85, roughness: 0.28 });
      const silkT = (base, line) => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 2; for (let y = 0; y < h + 32; y += 32) for (let x = 0; x < w + 32; x += 32) { const ox = (y / 32) % 2 ? 16 : 0; for (const rr of [14, 9, 4]) { g.beginPath(); g.arc(x + ox, y, rr, Math.PI, 0); g.stroke(); } } }, 3, 3);
      const silkAi = std('silkAi', { map: silkT('#1d2f57', 'rgba(170,150,90,0.35)'), color: 0xffffff, roughness: 0.85, emissive: 0x0c1428, emissiveIntensity: 0.6 });
      const silkKin = std('silkKin', { map: silkT('#b8903e', 'rgba(255,236,180,0.45)'), color: 0xffffff, roughness: 0.55, metalness: 0.3, emissive: 0x3a2a08, emissiveIntensity: 0.5 });
      const glassPane = (P, w, h, x, y, z, ry = 0, rx = 0) => { const a = plane(P, w, h, glassM, x, y, z, ry, rx); a.renderOrder = 5; const s = plane(P, w * 0.98, h * 0.98, streakM, x, y, z, ry, rx); s.renderOrder = 6; return a; };
      // 가운데 독립 유리관: 받침(옻칠 · 금 띠 · 히노키 걸레받이) + 비단 깔개 + 유리 상자(히노키 기둥 · 옻칠 위 테 · 금 가장자리 · 가나모노)
      const vitrine = (x, z, w, d, silk, ry = 0) => {
        const P = new T.Group(); P.position.set(x, 0, z); P.rotation.y = ry; G.add(P);
        const bh = 0.8, gh = 0.8, y0 = bh + 0.02;
        box(P, w + 0.04, 0.09, d + 0.04, M2.hinoki, 0, 0, 0, 1); box(P, w + 0.1, bh - 0.09, d + 0.1, M2.lacq, 0, 0.09, 0);
        box(P, w + 0.13, 0.03, d + 0.13, M2.gold, 0, bh - 0.026, 0); /* (2026-12-14 깜빡임) 금 띠 윗면이 옻칠 받침 윗면과 같은 높이 → 4mm 올림 */ box(P, w + 0.11, 0.015, d + 0.11, M2.gold, 0, 0.14, 0);
        for (const sx of [-1, 1]) box(P, 0.012, bh - 0.3, 0.012, M2.gold, sx * (w / 2 + 0.056), 0.18, d / 2 + 0.056), box(P, 0.012, bh - 0.3, 0.012, M2.gold, sx * (w / 2 + 0.056), 0.18, -d / 2 - 0.056);
        box(P, w, 0.02, d, silk, 0, bh, 0);
        // 유리 (앞 · 뒤 · 옆 · 위)
        glassPane(P, w, gh, 0, y0 + gh / 2, d / 2); glassPane(P, w, gh, 0, y0 + gh / 2, -d / 2, Math.PI);
        glassPane(P, d, gh, w / 2, y0 + gh / 2, 0, Math.PI / 2); glassPane(P, d, gh, -w / 2, y0 + gh / 2, 0, -Math.PI / 2);
        glassPane(P, w, d, 0, y0 + gh, 0, 0, -Math.PI / 2);
        // 틀: 히노키 기둥 + 위 옻칠 테 + 금 가장자리 + 유리 가장자리 빛
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { box(P, 0.035, gh, 0.035, M2.hinoki, sx * w / 2, y0, sz * d / 2); box(P, 0.07, 0.07, 0.07, kana, sx * w / 2, y0 + gh - 0.02, sz * d / 2); box(P, 0.06, 0.05, 0.06, kana, sx * w / 2, y0 - 0.01, sz * d / 2); }
        for (const sz of [-1, 1]) { box(P, w + 0.04, 0.04, 0.04, M2.lacq, 0, y0 + gh - 0.02, sz * d / 2); box(P, w + 0.05, 0.01, 0.045, M2.gold, 0, y0 + gh + 0.02, sz * d / 2); box(P, w - 0.04, 0.006, 0.006, edgeM, 0, y0 + 0.01, sz * (d / 2 + 0.004)); }
        for (const sx of [-1, 1]) { box(P, 0.04, 0.04, d + 0.04, M2.lacq, sx * w / 2, y0 + gh - 0.02, 0); box(P, 0.045, 0.01, d + 0.05, M2.gold, sx * w / 2, y0 + gh + 0.02, 0); box(P, 0.006, gh - 0.06, 0.006, edgeM, sx * (w / 2 - 0.02), y0 + 0.03, d / 2 + 0.004); }
        // 안쪽 은은한 빛: 위 테 안쪽 발광 띠
        for (const sz of [-1, 1]) box(P, w - 0.12, 0.012, 0.025, innerM, 0, y0 + gh - 0.06, sz * (d / 2 - 0.05));
        G.updateMatrixWorld(true); P.updateMatrixWorld(true);
        const v = new T.Vector3(), cols = Math.max(2, Math.round(w / 0.62));
        for (const [row, dz] of [[0, d * 0.2], [1, -d * 0.2]]) for (let c = 0; c < cols - row; c++) { v.set(-w / 2 + (c + 0.5 + row * 0.5) * w / cols, bh + 0.02, dz).applyMatrix4(P.matrixWorld); showSlots.push({ x: v.x, y: v.y, z: v.z, max: 0.42, ry }); }
        r.rects.push([x - w / 2 - 0.12, x + w / 2 + 0.12, z - d / 2 - 0.12, z + d / 2 + 0.12]);
        return P;
      };
      vitrine(-3.7, 0.5, 1.9, 0.86, silkAi); vitrine(3.7, 0.5, 1.9, 0.86, silkKin);
      const shelf = (x, z, len, ry, levels, decorAt = () => false, glass = null) => {
        const P = new T.Group(); P.position.set(x, 0, z); P.rotation.y = ry; G.add(P);
        const dep = 0.5, hh = 2.6;
        box(P, len, 0.14, dep, M2.lacq, 0, 0, 0); box(P, len, 0.06, dep + 0.04, M2.lacq, 0, hh, 0);
        box(P, len, hh, 0.04, glass || std('shelfBack', { map: hinokiT, color: 0xb58a5c, roughness: 0.6 }), 0, 0, -dep / 2 + 0.02, glass ? 0 : 1);
        const cols = Math.max(2, Math.round(len / 0.9));
        for (let c = 0; c <= cols; c++) box(P, 0.05, hh, dep, M2.hinoki, -len / 2 + c * len / cols, 0, 0, 1);
        const slots = [];
        for (let k = 0; k < levels; k++) {
          const y = 0.14 + k * ((hh - 0.24) / levels);
          box(P, len, 0.035, dep, M2.hinoki, 0, y, 0, 1);
          box(P, len, 0.012, 0.012, M2.gold, 0, y + 0.035, dep / 2 - 0.01);
          if (k) box(P, len - 0.1, 0.012, 0.03, std('ledStrip', { color: 0xfff0d0, emissive: 0xffd9a0, emissiveIntensity: 1.4 }), 0, y - 0.03, dep / 2 - 0.06);
          for (let c = 0; c < cols; c++) { const lx = -len / 2 + (c + 0.5) * len / cols; const dA = decorAt(k, c, cols); if (dA === 'skip') continue; if (glass) box(P, len / cols - 0.06, 0.006, dep - 0.08, glass, lx, y + 0.035, -0.02); if (dA) decor(P, decorN++, lx, y + 0.035, 0.02, (hh - 0.24) / levels - 0.12); else slots.push([lx, y + 0.035, 0.02]); }
        }
        if (glass) { // 유리문: 칸마다 유리 + 금 문틀 + 가나모노 + 위 안쪽 발광 띠
          const gw = len / cols, zf = dep / 2 + 0.015;
          for (let c = 0; c < cols; c++) { const cx = -len / 2 + (c + 0.5) * gw; glassPane(P, gw - 0.06, hh - 0.2, cx, 0.14 + (hh - 0.2) / 2, zf); for (const sy of [0.15, hh - 0.08]) for (const sx of [-1, 1]) box(P, 0.06, 0.05, 0.02, kana, cx + sx * (gw / 2 - 0.06), sy, zf + 0.01); box(P, 0.012, hh - 0.3, 0.02, edgeM, cx + gw / 2 - 0.05, 0.2, zf); box(P, 0.02, 0.1, 0.03, kana, cx + (c % 2 ? -1 : 1) * (gw / 2 - 0.1), hh * 0.5, zf + 0.02); }
          for (let c = 0; c <= cols; c++) box(P, 0.03, hh - 0.1, 0.03, M2.gold, -len / 2 + c * gw, 0.12, zf);
          for (const sy of [0.12, hh - 0.06]) box(P, len, 0.03, 0.035, M2.gold, 0, sy, zf);
          box(P, len - 0.1, 0.012, 0.03, innerM, 0, hh - 0.1, dep / 2 - 0.08);
        }
        G.updateMatrixWorld(true); P.updateMatrixWorld(true);
        const v = new T.Vector3();
        for (const [lx, ly, lz] of slots) { v.set(lx, ly, lz).applyMatrix4(P.matrixWorld); showSlots.push({ x: v.x, y: v.y, z: v.z, max: Math.min(0.42, (hh - 0.24) / levels - 0.12), ry }); }
        return P;
      };
      shelf(0, -D / 2 + 0.3, 6.0, 0, 4, () => false, silkAi);
      for (const s of [-1, 1]) shelf(s * 4.7, -D / 2 + 0.3, 3.4, 0, 4, (k, c) => ((k + c + (s > 0 ? 1 : 0)) % 3 === 2 ? 'skip' : true));
      for (let k = 0; k < 7; k++) { const x = -5.4 + k * 1.8; lathe(G, [[0, 0], [0.1, 0], [0.16, 0.12], [0.15, 0.3], [0.09, 0.4], [0.1, 0.44]], k % 3 === 0 ? M2.celadon : k % 3 === 1 ? M2.clay : M2.lacq, x, 2.66, -D / 2 + 0.3, 1 + (k % 2) * 0.25); }
      shelf(-W / 2 + 0.3, -1.2, 5.0, Math.PI / 2, 3, () => false, silkKin);
      shelf(W / 2 - 0.3, -1.2, 5.0, -Math.PI / 2, 3, () => false, silkKin);
      r.rects.push([-(W - 3.2) / 2, (W - 3.2) / 2, -D / 2, -D / 2 + 0.6], [-W / 2, -W / 2 + 0.6, -3.8, 1.4], [W / 2 - 0.6, W / 2, -3.8, 1.4]);
      // 뒤 구석: 노렌 걸린 작업실 문 (장식) — 양쪽
      for (const s of [-1, 1]) { const x = s * (W / 2 - 0.85); box(G, 1.2, 0.1, 0.12, M2.lacq, x, 2.3, -D / 2 + 0.08); plane(G, 1.1, 2.25, std('backDoor', { color: 0x2a1a10, roughness: 0.9 }), x, 1.13, -D / 2 + 0.04, 0); plane(G, 1.0, 0.9, M2.noren, x, 1.82, -D / 2 + 0.12, 0); }
      // 작업대 (두꺼운 느티나무 상판) + 도구 · 칠기 · 도자 · 붓 · 나무 조각
      { const cz = r.counterZ, cw = 3.4;
        box(G, cw, 0.84, 0.95, M2.dark, 0, 0, cz, 1.2); box(G, cw + 0.2, 0.1, 1.1, std('benchTop', { map: texRep(hinokiT, 3, 1), color: 0xb07a48, roughness: 0.45 }), 0, 0.84, cz);
        for (let k = 0; k < 4; k++) lathe(G, [[0, 0], [0.09, 0], [0.13, 0.05], [0.14, 0.08]], k % 2 ? M2.red : M2.lacq, -1.3 + k * 0.32, 0.94, cz + 0.25);
        lathe(G, [[0, 0], [0.08, 0], [0.12, 0.1], [0.08, 0.24], [0.05, 0.3], [0.07, 0.34]], M2.celadon, 0.9, 0.94, cz + 0.2);
        lathe(G, [[0, 0], [0.07, 0], [0.1, 0.14], [0.07, 0.2]], M2.clay, 1.25, 0.94, cz - 0.15);
        for (let k = 0; k < 6; k++) { const c = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.24, 6), k % 2 ? M2.hinoki : M2.lacq); c.rotation.z = Math.PI / 2; c.rotation.y = 0.2 * k; c.position.set(-0.2 + k * 0.06, 0.96, cz - 0.25); G.add(c); }
        for (let k = 0; k < 5; k++) box(G, 0.12 + rnd() * 0.1, 0.08 + rnd() * 0.1, 0.1, M2.hinoki, 0.2 + k * 0.18, 0.94, cz + 0.05 + (k % 2) * 0.12);
        box(G, 0.5, 0.04, 0.35, M2.white, -0.8, 0.94, cz - 0.15); // 스케치 종이
        r.rects.push([-cw / 2 - 0.15, cw / 2 + 0.15, cz - 0.55, cz + 0.55]);
        r.staff = staff(G, 0xc0587a, 0, cz - 1.05, TXT.shopStaff, 1);
        hit(G, r, 'shop', cw + 0.4, 2.2, 2.4, 0, 0, cz - 0.4);
        r.rects.push([-cw / 2, cw / 2, cz - 1.6, cz - 0.5]);
        // 작업대 양옆 낮은 도구 상자 (단스)
        for (const s of [-1, 1]) { const x = s * 2.6; box(G, 0.9, 0.9, 0.5, M2.hinoki, x, 0, cz - 0.7, 1.2); for (let k = 0; k < 3; k++) { box(G, 0.82, 0.02, 0.02, M2.lacq, x, 0.28 + k * 0.28, cz - 0.44); box(G, 0.12, 0.04, 0.03, M2.gold, x, 0.16 + k * 0.28, cz - 0.44); } r.rects.push([x - 0.5, x + 0.5, cz - 1.0, cz - 0.4]); }
      }
      // 앞쪽 양옆: 쇼지 창 + 손님 의자(옻칠 긴 의자 · 붉은 깔개) + 우산
      for (const s of [-1, 1]) {
        shojiWall(G, 4.2, s * (W / 2 - 0.035), 3.4, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0.92, 1.6);
        shojiWall(G, W / 2 - 1.8, s * (W / 4 + 0.7), D / 2 - 0.035, Math.PI, 0.92, 1.6);
        const x = s * 4.6, z = 3.2; box(G, 1.8, 0.42, 0.6, M2.lacq, x, 0, z); box(G, 1.8, 0.03, 0.62, M2.red, x, 0.42, z); r.rects.push([x - 1.0, x + 1.0, z - 0.4, z + 0.4]);
        const um = new T.Mesh(new T.ConeGeometry(0.75, 0.35, 20, 1, true), std('umb', { color: 0xb3262a, roughness: 0.7, side: T.DoubleSide })); um.position.set(s * (W / 2 - 1.0), 2.0, 4.6); G.add(um); cyl(G, 0.015, 0.015, 2.0, M2.lacq, s * (W / 2 - 1.0), 0, 4.6, 6);
      }
      // 붉은 · 흰 초롱 (글자 없음) + 매단 등
      for (const [x, z, k] of [[-2.0, 0.8, 0], [2.0, 0.8, 1], [-2.0, 3.0, 1], [2.0, 3.0, 0]]) chochin(G, x, H - 1.25, z, k ? std('chochinW', { color: 0xfff2de, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 0.9 }) : std('chochinR', { color: 0xd23a2c, emissive: 0xa0281c, emissiveIntensity: 0.8, roughness: 0.8 }));
      for (const x of [-1.0, 1.0]) pendant(G, x, H - 0.25, r.counterZ, 0.8);
      // 선반 앞 작은 초롱 줄 (따뜻한 빛) + 옆 선반 위 매단 등
      for (const x of [-5.4, -2.7, 2.7, 5.4]) chochin(G, x, H - 1.05, -D / 2 + 1.25, x % 2 ? std('chochinW', { color: 0xfff2de, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 0.9 }) : std('chochinR', { color: 0xd23a2c, emissive: 0xa0281c, emissiveIntensity: 0.8, roughness: 0.8 }));
      for (const s of [-1, 1]) pendant(G, s * (W / 2 - 1.4), H - 0.25, -1.2, 0.75);
      for (const s of [-1, 1]) { const sp2 = new T.SpotLight(0xffe2b8, 9, 7, 0.75, 0.7, 1.5); sp2.position.set(s * (W / 2 - 2.2), H - 0.4, -1.2); sp2.target.position.set(s * (W / 2 - 0.2), 1.2, -1.2); G.add(sp2, sp2.target); }
      andon(G, -W / 2 + 0.7, 4.8); andon(G, W / 2 - 0.7, 4.8);
      G.add(new T.HemisphereLight(0xfff0dc, 0x4a3320, 1.1));
      light(G, 0xffd9a8, 12, 12, 0, 3.4, r.counterZ + 0.6); light(G, 0xffd9a8, 8, 12, 0, 3.4, 3.2); light(G, 0xffe2b8, 9, 8, -4.5, 2.8, -4.2); light(G, 0xffe2b8, 9, 8, 4.5, 2.8, -4.2);
      const sp = new T.SpotLight(0xfff0d0, 16, 10, 0.8, 0.6, 1.5); sp.position.set(0, H - 0.3, 1.8); sp.target.position.set(0, 1.4, -D / 2); G.add(sp, sp.target);
    }
    roomScene.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  }
  function roomBarEl() {
    if (roomBar) return roomBar;
    const st = document.createElement('style'); st.id = 't6RoomBarCss';
    st.textContent = '#t6RoomBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:none;gap:8px}#t6RoomBar.is-on{display:flex}#t6RoomBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3c48a;background:rgba(46,18,14,.86);color:#fff3dc;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}#t6RoomBar button.lh-main{background:#f3c48a;color:#3a1712}#t6RoomBar button{white-space:nowrap}@media (max-width:700px){#t6RoomBar{top:auto;bottom:232px}}';
    document.head.append(st);
    roomBar = document.createElement('div'); roomBar.id = 't6RoomBar';
    roomBar.innerHTML = '<button type="button" class="lh-main" data-act="main"></button><button type="button" data-act="exit"></button>';
    roomBar.addEventListener('click', (e) => { e.stopPropagation(); const a = e.target.closest('button')?.dataset.act; if (a === 'exit') exitRoom(); else if (a === 'main' && inRoom) onFacility(inRoom); });
    document.body.append(roomBar); return roomBar;
  }
  let roomBarLang = -1;
  function roomBarText() {
    if (!roomBar || !inRoom) return;
    const show = !ov && !document.querySelector('.psw-desk.on, dialog[open]'); if (show !== roomBar.classList.contains('is-on')) roomBar.classList.toggle('is-on', show); const i = langIdx(); const k = inRoom + i; if (k === roomBarLang) return; roomBarLang = k;
    roomBar.querySelector('[data-act="main"]').textContent = FAC_BTN[inRoom][i] || FAC_BTN[inRoom][0];
    roomBar.querySelector('[data-act="exit"]').textContent = ROOM_TX.exit[i] || ROOM_TX.exit[0];
  }
  function enterRoom(id, atCounter = false) {
    if (!built || !ROOMS[id] || !visitor) return false;
    buildRooms();
    if (ov) deskView(null);
    if (keepFl) keepSet(0);
    const r = ROOMS[id]; inRoom = id; facBarSet('');
    roomScene.add(visitor.g);
    player.x = r.cx + (atCounter ? 1.35 : 0.95); player.z = r.cz + (atCounter ? r.counterZ + 2.3 : r.D / 2 - 2.4); player.y = ROOM_Y; camInit = false; setLook(0, atCounter ? 0.02 : 0);
    visitor.restoreState?.({ heading: Math.PI, phase: 0 }, player);
    const bar = roomBarEl(); roomBarLang = -1; roomBarText(); bar.classList.add('is-on');
    selMarker && (selMarker.visible = false);
    notify((id === 'desk' ? ROOM_TX.helloDesk : ROOM_TX.helloShop)[langIdx()] || (id === 'desk' ? ROOM_TX.helloDesk : ROOM_TX.helloShop)[0]);
    if (id === 'shop') refreshShowcase(true);
    return true;
  }
  function exitRoom(silent) {
    if (!inRoom) return;
    const id = inRoom; inRoom = null;
    if (visitor) scene.add(visitor.g);
    roomBar?.classList.remove('is-on');
    if (!silent) {
      const p = pavInfo[id];
      if (p) { const [x, z] = p.L(0, -C.pav.d / 2 - 2.2), [fx, fz] = p.L(0, -C.pav.d / 2 - 6); player.x = x; player.z = z; player.y = surfaceAt(x, z); camInit = false; setLook(Math.atan2(-(fx - x), -(fz - z)), 0); visitor?.restoreState?.({ heading: Math.atan2(fx - x, fz - z), phase: 0 }, player); }
    }
    renderer.shadowMap.needsUpdate = true;
  }
  // 바깥 정자 문 앞까지 걸어오면 들어감
  function doorEnterCheck() {
    for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (!p) continue; const [lx, lz] = p.toLocal(player.x, player.z); if (Math.abs(lx) < 0.85 && lz > -C.pav.d / 2 - 0.62 && lz < -C.pav.d / 2 + 0.4) { enterRoom(k); return; } }
  }
  function roomWhere() { const i = langIdx(), nm = (TXT[inRoom] && (TXT[inRoom][i] || TXT[inRoom][0])) || ''; const ind = ROOM_TX.indoor[i] || ROOM_TX.indoor[0]; return i ? `${wpL(i)}${wSep(i)}${nm} (${ind})` : `${wherePrefix} · ${nm} (${ind})`; }

  function goSpot(id) {
    const s = JAPAN_SPOTS.find((q) => q.id === id); if (!s || s.x == null || disposed) return false;
    if (!built) build();
    if (MH?.inHall) MH.leave();
    deskView(null); keepSet(0);
    if (id === 'goten') { if (!mapReady) return false; if (inRoom) exitRoom(true); gdJumpIn({ x: 0, z: -3, yaw: 0 }); notify(gdText('enter')); return true; } // 지도 밖 어전
    gdLeave(true);
    if ((id === 'desk' || id === 'shop') && visitor && enterRoom(id, true)) return true;
    if (inRoom) exitRoom(true);
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
  }

  // ================= 혼마루 어전 별빛 회랑 (2026-12-24 B안 대표 'b', 배치표 t6x-plan.js) =================
  // 지도 밖(세계 GD.x, GD.z)에 따로 지은 어전 5채. 성곽 동쪽 성벽 안쪽의 어전 문(GD.gate)을 걸어 들어가면 화면이 잠깐 어두워졌다가 어전 앞뜰 문 안에 섬(테마5 소주 원림 달문과 같은 방식).
  // 어전에 있는 동안 성곽 쪽은 숨기고 하늘 · 빛만 남김. 처음 필요할 때 한 번만 지음(첫 화면을 늦추지 않게).
  const GDG = { root: null, on: false, vis: false, busy: false, mesh: null, hits: [], sel: null, hidden: [], byId: null, list: null, fd: null };
  const gdSeatList = () => GDG.list || (GDG.list = gdPlanSeats());
  const gdById = (id) => { if (!GDG.byId) GDG.byId = new Map(gdSeatList().map((s) => [s.id, s])); return GDG.byId.get(id); };
  const gdGB = (s) => { const b = new GB(s); GBS.splice(GBS.indexOf(b), 1); return b; };
  // 금박 미닫이(후스마) 한 장: 금박 바탕 · 소나무 가지 · 검은 테 · 손잡이
  function fusumaTex() {
    return canvasTex(512, 1024, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8b45c'); gr.addColorStop(0.5, '#f0d48a'); gr.addColorStop(1, '#c9a24c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(150,110,40,.3)'; g.lineWidth = 2; for (let k = 64; k < h; k += 64) { g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } for (let k = 64; k < w; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); } // 금박 이음
      g.strokeStyle = '#4a3324'; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(-10, h * 0.78); g.bezierCurveTo(w * 0.3, h * 0.7, w * 0.5, h * 0.56, w * 1.05, h * 0.5); g.stroke();
      g.lineWidth = 7; for (const [x, y] of [[0.25, 0.72], [0.5, 0.6], [0.78, 0.53]]) { g.beginPath(); g.moveTo(w * x, h * y); g.quadraticCurveTo(w * (x + 0.05), h * (y - 0.1), w * (x + 0.12), h * (y - 0.14)); g.stroke(); }
      g.fillStyle = '#2f5a3e'; for (const [x, y, s] of [[0.37, 0.58, 1], [0.62, 0.46, 1.2], [0.9, 0.4, 0.9], [0.16, 0.66, 0.8]]) for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(w * x + (k - 4) * 14 * s, h * y + Math.abs(k - 4) * 5 * s, 22 * s, 9 * s, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#1e1712'; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
      g.fillStyle = '#b8954e'; g.beginPath(); g.ellipse(w * 0.86, h * 0.52, 12, 22, 0, 0, Math.PI * 2); g.fill();
    });
  }
  function gdMats() {
    if (M.gdFusuma) return;
    const ft = fusumaTex(); M.gdFusuma = new T.MeshStandardMaterial({ map: ft, emissiveMap: ft, emissive: 0xfff0d0, emissiveIntensity: 0.3, roughness: 0.45, metalness: 0.2 });
    const ct = cofferTex(); M.gdCeil = new T.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffead0, emissiveIntensity: 0.42, roughness: 0.85 });
    M.gdFloor = new T.MeshStandardMaterial({ map: floorTex(), roughness: 0.32, metalness: 0.05 });
    M.gdSnow = new T.MeshStandardMaterial({ map: noiseTex('#e9ecf0', ['#dfe3e8', '#f4f6f8', '#d6dbe2'], 1400, 256, 1, 1), roughness: 1 });
    M.gdGlow = new T.MeshBasicMaterial({ map: canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe9c4'); gr.addColorStop(1, '#c98a48'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false });
  }
  // 어전 문 한 채: 흰 회벽 덩어리(네모 문 구멍) + 검은 문설주 · 들보 + 기와 지붕 + 안쪽 끝 따뜻한 빛. 앞면 가운데 아래가 (x, 0, z), 깊이는 (ry 로 돌린) +z 쪽
  function gdGateMesh(parent, w, h, depth, ry, x, z, sign) {
    gdMats(); const r = GD.gateR, oh = GD.gateH, G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ry; parent.add(G);
    const s = new T.Shape([[-w / 2, 0], [-r, 0], [-r, oh], [r, oh], [r, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([a, b]) => new T.Vector2(a, b)));
    const body = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), M.plaster); body.castShadow = true; body.receiveShadow = true; G.add(body);
    const B = gdGB(1.4), roofs = [], t = [1, 0];
    for (const sx of [-1, 1]) { B.box([sx * (r + 0.16), 0, -0.08], t, 0.32, 0.3, oh + 0.3, 0); B.box([sx * (w / 2 + r) / 2, 0, depth / 2], t, w / 2 - r, depth + 0.06, 0.9, 0); }
    B.box([0, 0, -0.08], t, 2 * r + 0.9, 0.34, 0.36, oh);
    roofT(roofs, w + 1.2, depth + 1.8, 1.3, { ridge: w - 0.4, lift: 0.25 }, 0, h, depth / 2, 0, 'roofK', 0.22, 'soffitD', null); roofOf(roofs, G);
    const m = new T.Mesh(B.geo(), M.black); m.castShadow = true; G.add(m);
    const gl = new T.Mesh(new T.PlaneGeometry(2 * r - 0.04, oh - 0.02), M.gdGlow); gl.position.set(0, oh / 2, depth - 0.04); gl.rotation.y = Math.PI; G.add(gl);
    if (sign) plaque(G, sign, 0, oh + (h - oh) / 2 + 0.05, -0.03, Math.PI, Math.min(3.6, w - 1.4), { bg: '#1e1712' });
    return G;
  }
  // 성곽 쪽 어전 문(동쪽 성벽 안쪽 면) + 성 안뜰 동쪽 옆문에서 오는 돌길. buildWorld 에서 나무 심기 전에 한 번
  function gdGateOut() {
    const g = GD.gate, x0 = g.x - g.depth;
    gdGateMesh(scene, 7, 5, g.depth, Math.PI / 2, x0, g.z, GD_NAME);
    for (const s of [-1, 1]) obs(x0 - 0.05, g.x + 0.4, s > 0 ? g.z + g.r - 0.5 : g.z - 3.8, s > 0 ? g.z + 3.8 : g.z - g.r + 0.5, 5.6);
    const x1 = FC.x + FC.th, L = x0 - x1, pg = new T.PlaneGeometry(L, 2 * GD.gateR); // (12-31) 돌길 폭 2.4 → 문 폭 pg.rotateX(-Math.PI / 2);
    { const uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 2.4, pp.getZ(i) / 2.4); }
    const path = new T.Mesh(pg, M.plazaFloor); path.position.set(x1 + L / 2, 0.025, g.z); path.receiveShadow = true; path.name = 't6-gd-path'; scene.add(path);
    const lan = [], glw = []; for (const s of [-1, 1]) { lan.push({ x: x0 - 0.45, y: 3.3, z: g.z + s * (GD.gateR + 1.0), s: 1 }); glw.push(x0 - 0.45, 3.3, g.z + s * (GD.gateR + 1.0)); }
    lanternMeshes(lan, scene); glowPoints(glw, 2.2, scene, 't6-gd-gate-glow');
  }
  function gdBuild() {
    if (GDG.root) return GDG.root;
    gdMats();
    const G = new T.Group(); G.name = 't6-goten'; G.position.set(GD.x, 0, GD.z); G.visible = false; scene.add(G); GDG.root = G;
    const plB = gdGB(2.2), blB = gdGB(1.4), hiB = gdGB(1.4), suB = gdGB(1.4), flB = gdGB(3.2), fuB = gdGB(1.8), ceB = gdGB(14.4), grB = gdGB(2.4), snB = gdGB(6), roofs = [], lan = [], glw = [];
    const add = (b, mat, shadow = true) => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; G.add(m); return m; };
    const C6 = GD_CELL, T0 = [1, 0], T1 = [0, 1], WT = GD.wallT, nTop = C6.y0 - C6.rp / 2 + C6.rows * C6.rp, base = C6.y0 - C6.rp / 2, wallH = GD.ceil + 0.4, fusH = 3.6, hw = GD_W / 2;
    snB.box([0, 0, -110], T0, 160, 260, 0.05, -0.07); // 눈 덮인 땅
    // 벽 한 줄(x 방향, z 띠 z0~z1) · 문 구멍 하나: 회벽 + 아래 검은 판 + 바깥 기둥 + 문 위 회벽 · 들보
    const xWall = (z0, z1, x0, x1, gap, outZ) => {
      const zc = (z0 + z1) / 2, d = z1 - z0, segs = gap == null ? [[x0, x1]] : [[x0, gap - GD.door], [gap + GD.door, x1]];
      for (const [a, b] of segs) { plB.box([(a + b) / 2, 0, zc], T0, b - a, d, wallH, 0); blB.box([(a + b) / 2, 0, zc], T0, b - a, d + 0.06, 1.0, 0); for (let x = a + 0.11; x < b; x += 3.6) blB.box([x, 0, outZ], T0, 0.22, 0.1, wallH, 0); }
      if (gap != null) { plB.box([gap, 0, zc], T0, 2 * GD.door, d, wallH - GD.doorH, GD.doorH); hiB.box([gap, 0, zc], T0, 2 * GD.door + 0.5, d + 0.1, 0.22, GD.doorH - 0.02); for (const s of [-1, 1]) hiB.box([gap + s * (GD.door + 0.07), 0, zc], T0, 0.18, d + 0.1, GD.doorH - 0.02, 0); } // (2026-12-25 깜빡임) 문틀 안쪽 면 · 아랫면이 벽 끝면과 같은 면이던 것을 2cm 안으로
    };
    // 안쪽 금박 미닫이 (문 구멍은 비움): a → b 선, 법선 n
    const fus = (ax, az, bx, bz, n, gap, alongX) => {
      const lo = alongX ? Math.min(ax, bx) : Math.min(az, bz), hi = alongX ? Math.max(ax, bx) : Math.max(az, bz), segs = gap == null ? [[lo, hi]] : [[lo, gap - GD.door - 0.16], [gap + GD.door + 0.16, hi]];
      for (const [a, b] of segs) { const P = (u, y) => (alongX ? [u, y, az] : [ax, y, u]), L = (b - a) / 1.8; fuB.quad(P(a, 0.06), P(b, 0.06), P(b, fusH), P(a, fusH), n, [[0, 0], [L, 0], [L, 1], [0, 1]]); }
    };
    GD_HALLS.forEach((H, i) => {
      const cx = H.cx, x0 = cx - hw, x1 = cx + hw;
      flB.box([cx, 0, H.cz], T0, GD_W + 2 * WT, H.D + 2 * WT, 0.08, -0.08);
      xWall(H.s, H.s + WT, x0 - WT, x1 + WT, H.dS, H.s + WT); xWall(H.n - WT, H.n, x0 - WT, x1 + WT, H.dN, H.n - WT);
      for (const [xa, xb, xo] of [[x0 - WT, x0, x0 - WT], [x1, x1 + WT, x1 + WT]]) { plB.box([(xa + xb) / 2, 0, H.cz], T1, H.D, xb - xa, wallH, 0); blB.box([(xa + xb) / 2, 0, H.cz], T1, H.D, xb - xa + 0.06, 1.0, 0); for (let z = H.n + 0.11; z < H.s; z += 3.6) blB.box([xo, 0, z], T0, 0.1, 0.22, wallH, 0); }
      fus(x0, H.s - 0.03, x1, H.s - 0.03, [0, 0, -1], H.dS, true); fus(x0, H.n + 0.03, x1, H.n + 0.03, [0, 0, 1], H.dN, true); // (2026-12-25) 벽에서 1cm → 3cm: 멀리서 · 휴대폰에서 회벽과 겹쳐 깜빡임
      fus(x0 + 0.03, H.n, x0 + 0.03, H.s, [1, 0, 0], null, false); fus(x1 - 0.03, H.n, x1 - 0.03, H.s, [-1, 0, 0], null, false);
      for (const [px, pz, t, L] of [[cx, H.s - 0.05, T0, GD_W], [cx, H.n + 0.05, T0, GD_W], [x0 + 0.05, H.cz, T1, H.D], [x1 - 0.05, H.cz, T1, H.D]]) { hiB.box([px, 0, pz], t, L, 0.1, 0.14, fusH); suB.box([px, 0, pz], t, L, 0.1, 0.1, 0); hiB.box([px, 0, pz], t, L, 0.14, 0.12, GD.ceil - 0.12); } // 나게시 · 걸레받이 · 천장 테
      ceB.quad([x0, GD.ceil, H.s], [x1, GD.ceil, H.s], [x1, GD.ceil, H.n], [x0, GD.ceil, H.n], [0, -1, 0]);
      ROOF_HIDE.push([GD.x + x0 - WT - 1.3, GD.x + x1 + WT + 1.3, GD.z + H.n - WT - 1.3, GD.z + H.s + WT + 1.3, wallH + 6]); // (2026-12-25 대표 지시) 어전 안에는 눈 · 꽃잎이 들어오지 않게
      roofT(roofs, GD_W + 2 * WT + 2.6, H.D + 2 * WT + 2.6, 5.2, { ridge: GD_W - H.D + 2, lift: 0.5 }, cx, wallH, H.cz, 0, 'roofK', 0.35, 'soffitD', null);
      plaque(G, GD_HALL_NAME[i], H.dS, GD.doorH + 0.6, H.s + WT + 0.03, 0, 3.0, { bg: '#1e1712' }); plaque(G, GD_HALL_NAME[i], H.dS, GD.doorH + 0.6, H.s - 0.04, Math.PI, 3.0, { bg: '#1e1712' });
      // 통로마다 매달린 초롱 (벝에 가까운 통로 포함)
      const q = GD.halls[i], zs = [H.s - GD.wallA / 2]; for (let k = 0; k < q.n - 1; k++) zs.push(gdSeg(q.h0 + k).mz - GD.half - GD.aisle / 2); zs.push(H.n + GD.wallA / 2);
      for (const z of zs) for (const dx of [-14, -7, 0, 7, 14]) { lan.push({ x: cx + dx, y: 4.75, z, s: 0.8 }); glw.push(cx + dx, 4.75, z); }
      if (H.dN != null) { // 복도: 마루 · 기둥 · 난간 · 들보 · 기와 지붕 · 초롱
        const za = GD_HALLS[i + 1].s + WT, zb = H.n - WT, zc = (za + zb) / 2, len = zb - za, x = H.dN, cw = GD.corrW + 0.15;
        flB.box([x, 0, zc], T0, 2 * GD.corrW + 0.6, len + 0.2, 0.08, -0.08);
        ROOF_HIDE.push([GD.x + x - GD.corrW - 1.2, GD.x + x + GD.corrW + 1.2, GD.z + za - 0.5, GD.z + zb + 0.5, GD.corrH + 1.5]); // 지붕 덮인 복도
        for (const s of [-1, 1]) { for (let j = 0; j <= 4; j++) hiB.box([x + s * cw, 0, za + (j * len) / 4], T0, 0.2, 0.2, GD.corrH, 0); for (const y of [0.15, 0.85]) hiB.box([x + s * cw, 0, zc], T1, len, 0.1, 0.08, y); hiB.box([x + s * cw, 0, zc], T1, len, 0.2, 0.22, GD.corrH - 0.22); }
        roofT(roofs, len + 1.0, 2 * GD.corrW + 2.0, 1.2, { ridge: len - 0.2, lift: 0.15 }, x, GD.corrH, zc, Math.PI / 2, 'roofK', 0.2, 'soffitD', null);
        for (const dz of [-3, 3]) { lan.push({ x, y: 2.7, z: zc + dz, s: 0.7 }); glw.push(x, 2.7, zc + dz); }
      }
    });
    // 장 38개: 칸 뒤 검은 옷칠 몸통 · 칸 위 히노키 띠 · 아래 단 · 끝 기둥 · 뚜껑
    const nH = GD.halls.reduce((a, q) => a + q.n, 0);
    for (let h = 1; h <= nH; h++) {
      const I = gdSeg(h), P = [I.mx, 0, I.mz];
      suB.box(P, T0, GD_LEN, 2 * (GD.half - C6.dep), nTop, 0); hiB.box(P, T0, GD_LEN + 0.6, 2 * GD.half, GD.top - nTop, nTop); suB.box(P, T0, GD_LEN + 0.6, 2 * GD.half + 0.04, base, 0); suB.box(P, T0, GD_LEN + 0.8, 2 * GD.half + 0.16, 0.1, GD.top);
      for (const s of [-1, 1]) hiB.box([I.mx + s * (GD_LEN / 2 + 0.15), 0, I.mz], T0, 0.34, 2 * GD.half + 0.12, GD.top + 0.12, 0); // (2026-12-25 깜빡임) 바깥면이 검은 단 끝면과 같은 면이라 걸을 때 깜빡여서 2cm 크게
    }
    // 앞뜰: 자갈 · 양옆 흰 토담 · 남쪽 담 + 문(안쪽에서 보면 '성으로') · 석등
    { const ze = -GD.entry + WT, zc = ze / 2, c = GD.court;
      grB.box([0, 0, zc], T0, 2 * c, -ze, 0.06, -0.05);
      for (const s of [-1, 1]) { plB.box([s * (c + 0.25), 0, zc], T1, -ze, 0.5, 3.0, 0); blB.box([s * (c + 0.25), 0, zc], T1, -ze + 0.3, 0.8, 0.2, 3.0); const a = 3.5, b = c + 0.5; plB.box([s * (a + b) / 2, 0, 0.25], T0, b - a, 0.5, 3.0, 0); blB.box([s * (a + b) / 2, 0, 0.25], T0, b - a, 0.8, 0.2, 3.0);
        for (const z of [-5, -11]) { hiB.box([s * 6, 0, z], T0, 0.14, 0.14, 1.0, 0); lan.push({ x: s * 6, y: 1.25, z, s: 0.9 }); glw.push(s * 6, 1.25, z); } }
      gdGateMesh(G, 7, 5, GD.tunnel, 0, 0, 0, GD_DESK.exitSign);
      // (2027-01-02 점검) 앞뜰이 흰 벽 · 자갈뿐인 빈 상자처럼 보였음 → 토담 위 기와(모서리에서 안 겹치게 옆 담은 앞 담 0.5m 앞에서 끊음) + 문에서 첫 어전 문까지 돌길과 검은 연석
      for (const s of [-1, 1]) { const zl = -ze - 0.5, a = 3.5, b = c + 0.5; roofT(roofs, zl, 1.5, 0.45, { ridge: zl - 0.4, lift: 0.12 }, s * (c + 0.25), 3.2, (ze - 0.5) / 2, Math.PI / 2, 'roofK', 0.1, 'soffitD', null); roofT(roofs, b - a + 0.3, 1.5, 0.45, { ridge: b - a - 0.1, lift: 0.12 }, s * (a + b) / 2, 3.2, 0.25, 0, 'roofK', 0.1, 'soffitD', null); suB.box([s * 1.58, 0, zc], T1, -ze, 0.16, 0.07, 0); }
      { const L = -ze, pg = new T.PlaneGeometry(3.0, L); pg.rotateX(-Math.PI / 2); const uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 2.4, pp.getZ(i) / 2.4); const pm = new T.Mesh(pg, M.plazaFloor); pm.position.set(0, 0.03, zc); pm.receiveShadow = true; pm.name = 't6-gd-court-path'; G.add(pm); } }
    const plM = add(plB, M.plaster), suM = add(suB, M.sumi), hiM = add(hiB, M.keyaki); add(blB, M.black); add(flB, M.gdFloor, false); add(fuB, M.gdFusuma, false); add(ceB, M.gdCeil, false); add(grB, M.gravel, false); add(snB, M.gdSnow, false);
    roofOf(roofs, G);
    lanternMeshes(lan, G, M.chochin, M.sumi); glowPoints(glw, 1.6, G, 't6-gd-glow');
    // 장 이름판: 칸 위 히노키 띠 가운데 양면 (글자판 한 장, 언어 바뀌면 다시 그림)
    { const cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 64 * nH; const g2 = cv2.getContext('2d'), tex = new T.CanvasTexture(cv2); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      const draw = () => { const li = langIdx(); for (let h = 1; h <= nH; h++) { const y = (h - 1) * 64; g2.fillStyle = '#1e1712'; g2.fillRect(0, y, 512, 64); g2.strokeStyle = '#b8954e'; g2.lineWidth = 3; g2.strokeRect(4, y + 4, 504, 56); g2.fillStyle = '#f3dfae'; g2.font = '700 30px "Pretendard", system-ui, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(gdHallName(h, li), 256, y + 33, 488); } tex.needsUpdate = true; };
      draw(); LANG_REDRAW.push(draw);
      const P = [], N = [], U = [], w2 = 1.9, h2 = 0.15, yc = (nTop + GD.top) / 2;
      for (let h = 1; h <= nH; h++) { const I = gdSeg(h), v0 = 1 - h / nH, v1 = 1 - (h - 1) / nH;
        for (const nz of [-1, 1]) { const rx = nz, cz = I.mz + nz * (GD.half + 0.012), q = (a, b) => [I.mx + rx * a * w2, yc + b * h2, cz], bl = q(-1, -1), br = q(1, -1), tr = q(1, 1), tl = q(-1, 1);
          for (const [p, u, v] of [[bl, 0, v0], [br, 1, v0], [tr, 1, v1], [bl, 0, v0], [tr, 1, v1], [tl, 0, v1]]) { P.push(...p); N.push(0, 0, nz); U.push(u, v); } } }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      G.add(new T.Mesh(bg, new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }))); }
    // 칸 9,500개 (InstancedMesh 하나, 칸 순서 = gdSeatList 순서)
    { const L = gdSeatList(), CM = cubbyMaterials(), im = new T.InstancedMesh(cubbyGeo(C6.w, C6.h, C6.dep, 0.05), CM.mats, L.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
      for (const m of (Array.isArray(CM.mats) ? CM.mats : [CM.mats])) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -5; }
      L.forEach((s, i) => { e.set(0, Math.atan2(s.nx, s.nz), 0); q.setFromEuler(e); v.set(s.x - s.nx * C6.dep, s.y, s.z - s.nz * C6.dep); m4.compose(v, q, one); im.setMatrixAt(i, m4); });
      im.computeBoundingSphere(); im.name = 't6-gd-niches'; G.add(im); GDG.mesh = im; GDG.hits = [im, plM, suM, hiM].filter(Boolean); }
    renderer.shadowMap.needsUpdate = true;
    return G;
  }
  // 어전을 보이기(성곽 쪽 숨김) / 거꾸로. 플레이어가 어디 있는지(GDG.on)와 따로: 안내데스크에서 어전만 볼 때도 씀
  function gdShow(on) {
    if (on === GDG.vis) return; GDG.vis = on;
    if (on) { gdBuild(); GDG.root.traverse((o) => { if (o.layers.mask === FAR_MASK) o.layers.mask = 1; }); GDG.hidden.length = 0; for (const o of scene.children) if (o.visible && o !== GDG.root && o !== visitor?.g && !o.isLight && o !== skyMesh && o !== moonMesh && o !== sun?.target) { o.visible = false; GDG.hidden.push(o); } GDG.root.visible = true; }
    else { for (const o of GDG.hidden) o.visible = true; GDG.hidden.length = 0; if (GDG.root) GDG.root.visible = false; }
    renderer.shadowMap.needsUpdate = true;
  }
  function gdJumpIn(to) {
    if (inRoom) exitRoom(true); if (keepFl) keepSet(0); if (MH?.inHall) MH.leave(); if (selMarker) selMarker.visible = false;
    GDG.on = true; gdShow(true);
    hallJump({ x: GD.x + to.x, z: GD.z + to.z, y: 0, yaw: to.yaw, pitch: to.pitch || 0 });
  }
  function gdLeave(silent) {
    if (!GDG.on) return; GDG.on = false; gdShow(false); if (GDG.sel) GDG.sel.visible = false;
    if (lights.plaza?.userData.home) lights.plaza.position.copy(lights.plaza.userData.home);
    if (!silent) { hallJump({ x: GD.gate.x - GD.gate.depth - 1.6, z: GD.gate.z, yaw: Math.PI / 2, pitch: 0 }); notify(gdText('back')); }
  }
  function gdFade(on, dur) {
    let f = GDG.fd; if (!f) { f = GDG.fd = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:2147482980;background:#05070d;opacity:0;pointer-events:none;transition:opacity .3s ease'; document.body.append(f); }
    f.style.transitionDuration = dur + 's'; void f.offsetWidth; f.style.opacity = on ? '1' : '0'; return new Promise((r) => setTimeout(r, dur * 1000 + 40));
  }
  // 어전 문을 걸어 지나갈 때: 잠깐 어둡게 → 옮김 → 밝게 (dir 1 = 들어감, -1 = 나감)
  async function gdGate(dir) {
    if (GDG.busy) return; GDG.busy = true;
    try { await gdFade(true, 0.32); if (disposed) return; if (dir > 0) { gdJumpIn({ x: 0, z: -3, yaw: 0 }); notify(gdText('enter')); } else gdLeave(false); await gdFade(false, 0.5); } catch (e) { console.warn('[theme6] goten gate', e); gdFade(false, 0.2); } finally { GDG.busy = false; }
  }
  function gdWhere(i) {
    const w = gdWhereAt(player.x - GD.x, player.z - GD.z), nm = w?.hall != null ? GD_HALL_NAME[w.hall][i] ?? GD_HALL_NAME[w.hall][1] : w?.corridor != null ? gdText('corridor', i) : w?.court ? gdText('court', i) : '';
    const base = GD_NAME[i] ?? GD_NAME[1];
    return i ? `${wpL(i)}${wSep(i)}${base}${nm ? wSep(i) + nm : ''}` : `${wherePrefix} · ${base}${nm ? ' · ' + nm : ''}`;
  }
  function gdMark(s) {
    if (selMarker) selMarker.visible = false; MH?.mark(null); if (!s || !GDG.root) return;
    if (!GDG.sel) GDG.sel = new T.Mesh(new T.BoxGeometry(GD_CELL.w + 0.08, GD_CELL.h + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false }));
    GDG.root.add(GDG.sel); GDG.sel.position.set(s.x + s.nx * 0.03, s.y, s.z + s.nz * 0.03); GDG.sel.rotation.y = Math.atan2(s.nx, s.nz); GDG.sel.visible = true;
  }
  // 안내데스크 보기: 'gdall' 어전 전체(지붕 · 천장 잘라서) / 'gdseg' 장 한 면 위에서 / 칸 앞
  function gdView(v) {
    const W = (x, y, z) => [GD.x + x, y, GD.z + z], cut = GD.ceil - 0.25;
    if (v.mode === 'gdall') { const zn = GD_HALLS[GD_HALLS.length - 1].n, k = -zn / 218; return { p: W(0, 185 * k, 40 * k), l: W(0, 0, zn / 2 - 3), fov: 52, cut }; } // (12-31) 어전 길이 따라 멀리
    if (v.mode === 'gdseg') { const I = gdSeg(v.h || 1); if (!I) return null; const nz = v.face === 'R' ? -1 : 1, sx = -nz; return { p: W(I.mx + sx * (GD_W / 2 - 1.1), 3.3, I.mz + nz * 1.9), l: W(I.mx - sx * 4, 1.9, I.mz + nz * 0.36), fov: 62 }; } // 장 끝 통로에서 1열 쪽부터 면을 길게
    const s = gdById(v.id); if (!s) return null; gdMark(s); return { p: W(s.x, s.y + 0.45, s.z + s.nz * 2.5), l: W(s.x, s.y - 0.05, s.z), fov: 54 };
  }

  // ---------- 안내데스크 지도 보기 ----------
  // v: null(닫기) | {mode:'all'} 봉안당 전체를 위에서 | {mode:'wall', wall, bay} 벽(구역) 앞 | {mode:'seat', id}
  let ov = null, ovT = 1, ovPick = null, ovInset = null, ovLbl = null, ovFog = null;
  const ovFrom = { p: new T.Vector3(), l: new T.Vector3() }, ovLook = new T.Vector3(), ovDir = new T.Vector3();
  const OV_TXT = {
    W: ['🧱 서쪽 벽', '🧱 West wall', '🧱 西の壁', '🧱 西墙', '🧱 西牆', '🧱 Muro oeste', '🧱 Mur ouest', '🧱 Westwand', '🧱 Tường Tây'],
    N: ['🧱 북쪽 벽', '🧱 North wall', '🧱 北の壁', '🧱 北墙', '🧱 北牆', '🧱 Muro norte', '🧱 Mur nord', '🧱 Nordwand', '🧱 Tường Bắc'],
    E: ['🧱 동쪽 벽', '🧱 East wall', '🧱 東の壁', '🧱 东墙', '🧱 東牆', '🧱 Muro este', '🧱 Mur est', '🧱 Ostwand', '🧱 Tường Đông'],
    S: ['🚪 남쪽 벽 · 입구', '🚪 South wall · Entrance', '🚪 南の壁・入口', '🚪 南墙 · 入口', '🚪 南牆 · 入口', '🚪 Muro sur · Entrada', '🚪 Mur sud · Entrée', '🚪 Südwand · Eingang', '🚪 Tường Nam · Lối vào'],
    I: ['🗄️ 가운데 봉안장', '🗄️ Center cabinets', '🗄️ 中央の納骨棚', '🗄️ 中央灵骨柜', '🗄️ 中央靈骨櫃', '🗄️ Vitrinas centrales', '🗄️ Armoires centrales', '🗄️ Mittelschränke', '🗄️ Tủ giữa'],
    star: ['🌸 별빛 벚나무 · 모래 정원', '🌸 Starlight cherry · sand garden', '🌸 星明かりの桜・枯山水', '🌸 星光樱 · 枯山水', '🌸 星光櫻 · 枯山水', '🌸 Cerezo estelar · jardín de arena', '🌸 Cerisier étoilé · jardin sec', '🌸 Sternenkirsche · Steingarten', '🌸 Anh đào ánh sao · vườn cát'],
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
    L('W', -10.4, 0); L('N', 0, -10.6); L('E', 10.4, 0); L('S', 0, 11.6); L('I', 0, 6.6, 7); L('star', 0, -3.6, 6.5);
    return ovLbl;
  }
  let ovCutSave = null; const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  // (2026-12-25 대표 "전 테마 안내데스크 렉") 지붕 자르기를 renderer.clippingPlanes 대신 카메라 가까운 면을 기울여서(desk-cut.js): 예전엔 처음 열 때 모든 재질 셰이더를 새로 만들어 몇 초 멈췄음
  function ovCut(on) { // on: true = 천수각 높이, 숫자 = 그 높이에서 자름(어전)
    if (on) { OV_CLIP[0].constant = typeof on === 'number' ? on : LAY.FY + 4.5; if (!ovCutSave) { ovCutSave = { clip: renderer.clippingPlanes, exp: renderer.toneMappingExposure }; deskCut(scene, camera, OV_CLIP[0]); renderer.toneMappingExposure = 1.3; } }
    else if (ovCutSave) { deskCut(scene, camera, null); renderer.toneMappingExposure = ovCutSave.exp; ovCutSave = null; }
  }
  const W3 = (lx, y, lz) => { const [x, z] = fWorld(lx, lz); return [x, LAY.FY + y, z]; };
  const WALL_VIEW = { W: [-1, 0], N: [0, -1], E: [1, 0], S: [0, 1] };
  function deskView(v, opt = {}) {
    if (!built || !mapReady || !FG) return false;
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    MH?.setFocus(0);
    const gdT = !!v && (v.mode === 'gdall' || v.mode === 'gdseg' || (v.mode === 'seat' && GD_RE.test(v.id))); // 어전 보기
    if (!gdT) gdShow(v ? false : GDG.on);
    if (gdT) gdShow(true);
    if (!v) {
      if (ov) { ov = null; ovCut(false); camInit = false; if (camera.view) camera.clearViewOffset(); if (ovFog && scene.fog) { scene.fog.near = ovFog[0]; scene.fog.far = ovFog[1]; } ovFog = null; if (ovLbl) ovLbl.visible = false; }
      return true;
    }
    let to = null;
    if (gdT) to = gdView(v);
    else if (v.mode === 'mhall') to = MH?.hallView(v.k) || null; // 별빛 추모관 하나를 위에서 (천장 걷고)
    else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH?.viewFor(v.id) || null;
    else if (v.mode === 'all') to = { p: W3(0, 55, 30), l: W3(0, 0, -1.5), fov: 50, cut: true };
    else if (v.mode === 'wall') {
      const list = NICHES.filter((n) => n.wall === v.wall && n.bay === (v.bay || 1) && n.row === 3); if (!list.length) return false;
      const cx = list.reduce((a, n) => a + n.lx, 0) / list.length, cz = list.reduce((a, n) => a + n.lz, 0) / list.length, n0 = list[0];
      const dist = v.wall === 'I' ? 4.4 : 7.2;
      to = { p: W3(cx + n0.fx * dist, 2.6, cz + n0.fz * dist), l: W3(cx, 2.0, cz), fov: 60 };
    } else if (v.mode === 'seat') { const n = NICHES.find((q) => q.id === v.id); if (!n) return false; to = { p: W3(n.lx + n.fx * 3.2, n.y + 0.45, n.lz + n.fz * 3.2), l: W3(n.lx, n.y - 0.05, n.lz), fov: 54 }; markSeat(n); }
    if (!to) return false;
    if (ov) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); }
    const wasOv = !!ov;
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, cut: to.cut || false, mode: v.mode };
    // 광장(안내데스크)에서 요새까지는 멀어서 → 도착 지점 위에서 짧게 내려앉기
    if (!wasOv) { ovFrom.p.copy(ov.p).add(new T.Vector3(0, to.cut ? 40 : 18, 0)); ovFrom.l.copy(ov.l); }
    ovT = 0;
    if (!ovFog && scene.fog) { ovFog = [scene.fog.near, scene.fog.far]; scene.fog.near = 900; scene.fog.far = 4000; }
    const lb = ovLabels(); lb.visible = v.mode === 'all';
    for (const sp of lb.children) { const on = sp.userData.key === v.wall; if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  function seatList() { return NICHES.map((n) => ({ id: n.id, wall: n.wall, col: n.col, row: n.row, bay: n.bay, c: n.c })).concat(MH ? MH.seatList() : [], gdSeatList().map((s) => ({ id: s.id, wall: 'Z', face: s.wall, hall: s.hall, ring: s.ring, col: s.col, row: s.row, bay: s.bay, c: s.c }))); }
  // 미니맵에서 고른 곳 앞으로: 명소 = goSpot · 추모관 = 금빛 문 4.5m 앞 · 체험 = 앞면(ry) 쪽 빈 땅
  function miniGo(it) {
    if (disposed || !it) return;
    if (it.type === 'spot') { goSpot(it.id); return; }
    const ry = it.type === 'hall' ? it.door[2] : (it.ry ?? 0), bx = it.type === 'hall' ? it.door[0] : it.x, bz = it.type === 'hall' ? it.door[1] : it.z;
    let x = bx, z = bz;
    for (const d of it.type === 'hall' ? [4.5, 6, 3.5] : [3, 5, 7, 9, 1.5]) { const tx = bx + Math.sin(ry) * d, tz = bz + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (inRoom) exitRoom(true); if (keepFl && typeof keepSet === 'function') keepSet(0); if (MH?.inHall) MH.leave(); gdLeave(true);
    hallJump({ x, z, yaw: ry }); notify(it.type === 'hall' ? (langIdx() ? `✨ In front of ${it.en} Starlight Memorial Hall. Walk through the golden gate.` : `🏮 ${it.ko} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요.`) : `✨ ${it.label}`);
  }
  // (2026-12-22 oNR2) 늦게 만드는 체험 물체: 셰이더(화면용 · 물 반사 · 미니맵용)를 병렬로 컴파일하는 동안(최대 20초) 숨겼다가 보임. 로딩 뒤 첫 그림 때 하나씩 동기 컴파일하던 멈춤을 없앰
  function warmLate(b0) {
    const fresh = scene.children.filter((c) => !b0.has(c) && c.visible); if (!fresh.length || !renderer.compileAsync?.perfSafe) return; // perf-assets 감싸기 있을 때만 (미리보기 · ?pa=0 은 예전처럼 바로 보임)
    for (const c of fresh) c.visible = false;
    const show = () => { if (disposed) return; for (const c of fresh) c.visible = true; renderer.shadowMap.needsUpdate = true; };
    Promise.race([Promise.all(fresh.map((c) => renderer.compileAsync(c, camera, scene))), new Promise((r) => setTimeout(r, 20000))]).then(show, show);
  }
  // (2026-12-22 oNR2) 받은 모델도 셰이더를 먼저 병렬로 컴파일하고 넘김(최대 20초): 뼈대 동물 첫 그림 때 동기 컴파일 멈춤(폰 에뮬레이션 사슴 약 4.6초)을 없앰
  const warmGLTF = (g) => { const s = g && g.scene; if (!s || disposed || !renderer.compileAsync?.perfSafe) return g; return Promise.race([renderer.compileAsync(s, camera, scene), new Promise((r) => setTimeout(r, 20000))]).then(() => g, () => g); };
  function loadJx(url) {
    return import('../vendor/jsm/loaders/DRACOLoader.js').then(({ DRACOLoader }) => {
      if (!jxDraco) { jxDraco = new DRACOLoader(); jxDraco.setDecoderPath(new URL('../vendor/jsm/libs/draco/gltf/', import.meta.url).href); jxDraco.setDecoderConfig({ type: 'wasm' }); jxDraco.setWorkerLimit(1); }
      const ld = new GLTFLoader(); ld.setDRACOLoader(jxDraco); return new Promise((res, rej) => ld.load(url + '?v=20261221x1', res, undefined, rej)).then(warmGLTF);
    });
  }
  // 체험을 마치면 가장 가까운 별빛 추모관 문을 알려 줌 (방문 → 추모 자리로 잇기)
  function jxDone() {
    let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.JP) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
    if (best && bd < 140) setTimeout(() => notify(langIdx() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `🏮 가까운 곳에 ${best.ko} 기억의 정원이 있어요. 아이 자리를 마련해 보세요.`), 2600); // (2026-12-22) 거리 숫자 뺌: 일본 4 · 9 금기(미국과 같은 문구)
  }
  function hallJump(tp) { if (!tp) return; player.x = tp.x; player.z = tp.z; player.y = tp.y ?? surfaceAt(tp.x, tp.z); camInit = false; setLook(tp.yaw, tp.pitch || 0); }
  function goSeat(id) {
    if (GD_RE.test(id)) { const s = gdById(id); if (!s || !mapReady) return false; deskView(null); const st = gdStand(s); gdJumpIn({ x: st.x, z: st.z, yaw: st.yaw, pitch: 0.06 + (s.row - 3) * 0.07 }); gdMark(s); return true; } // 어전 칸 앞으로
    gdLeave(true);
    if (HALL_RE.test(id)) { const s = MH?.stand(id); if (!s) return false; deskView(null); if (inRoom) exitRoom(true); if (keepFl) keepSet(0); if (selMarker) selMarker.visible = false; hallJump(s); return true; } // 별빛 추모관 칸 앞으로
    if (MH?.inHall) MH.leave();
    if (inRoom) exitRoom(true);
    if (keepFl) keepSet(0);
    const n = NICHES.find((q) => q.id === id); if (!n) return false;
    deskView(null);
    const IN = FT.inner, hitAt = (x, z, pad) => Math.abs(x) > IN - pad || Math.abs(z) > IN - pad || fortCircles.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr + pad) || fortRects.some((b) => inRect(x, z, pad, b[0], b[1], b[2], b[3]));
    const segClear = (ax, az, bx, bz, pad) => { const L = Math.hypot(bx - ax, bz - az), k = Math.max(2, Math.ceil(L / 0.2)); for (let i = 1; i < k; i++) { const u = i / k; if (hitAt(ax + (bx - ax) * u, az + (bz - az) * u, pad)) return false; } return true; };
    const ex = n.lx + n.fx * 0.35, ez = n.lz + n.fz * 0.35;
    let best = null;
    for (const a of [0, 0.35, -0.35, 0.6, -0.6, 0.85, -0.85, 1.05, -1.05, 1.25, -1.25]) for (const d of [2.4, 2.9, 1.9, 3.5, 1.6]) {
      if (best) break;
      const c = Math.cos(a), sn = Math.sin(a), nx = n.fx * c - n.fz * sn, nz = n.fx * sn + n.fz * c;
      const plx = n.lx + nx * d, plz = n.lz + nz * d;
      if (hitAt(plx, plz, 0.55)) continue;
      const fx = -nx, fz = -nz, cx2 = plx - fx * 3.4 - fz * 0.6, cz2 = plz - fz * 3.4 + fx * 0.6;
      if (hitAt(cx2, cz2, 0.25) || !segClear(cx2, cz2, plx, plz, 0.15) || !segClear(cx2, cz2, ex, ez, 0.12)) continue;
      best = [plx, plz];
    }
    // 그래도 없으면(구석 기둥 바로 뒤 칸): 카메라는 조금 당겨져도 캐릭터와 자리 사이는 비어 있는 곳
    if (!best) for (const a of [0.6, -0.6, 0.85, -0.85, 0.35, -0.35, 0]) for (const d of [1.7, 2.1]) { if (best) break; const c = Math.cos(a), sn = Math.sin(a), nx = n.fx * c - n.fz * sn, nz = n.fx * sn + n.fz * c, plx = n.lx + nx * d, plz = n.lz + nz * d; if (!hitAt(plx, plz, 0.5) && segClear(plx, plz, ex, ez, 0.1)) best = [plx, plz]; }
    const [x, z] = best ? fWorld(best[0], best[1]) : fWorld(n.lx + n.fx * 2.4, n.lz + n.fz * 2.4);
    player.x = x; player.z = z; player.y = LAY.FY; camInit = false;
    const [tx, tz] = fWorld(n.lx, n.lz);
    setLook(Math.atan2(-(tx - x), -(tz - z)), 0.08); markSeat(n); return true;
  }
  // ---------- 해제 (2026-12-15, 테마 전환 메모리 정리 H4) ----------
  // 바깥 · 실내 장면의 geometry · material · texture, 환경맵 · 그림자 맵 해제, 엔진이 붙인 화면 요소(facBar · roomBar · 확대 보기 · 층 이동 덮개 · 스타일) 제거,
  // window 이벤트 해제, 오린 소리(AudioContext) 닫기. 해제 뒤 setActive · render · renderOnly · goSpot · whenReady는 아무것도 안 함 → 다시 들어오면 createJapanCastle로 새로 만들 것.
  function dispose() {
    if (disposed) return;
    try { if (active) setActive(false); else { deskView(null); facBarSet(''); } } catch (e) { console.warn('[theme6] dispose: off', e); }
    try { if (inRoom) exitRoom(true); } catch (e) { void e; }
    try { showClear(); } catch (e) { void e; }
    disposed = true; active = false;
    try { MH?.dispose(); } catch (e) { void e; } MH = null;
    try { JX?.dispose(); } catch (e) { void e; } JX = null; try { JSH?.dispose(); } catch (e) { void e; } JSH = null; try { JY?.dispose(); } catch (e) { void e; } JY = null; jyHid = false;
    try { MINI?.dispose(); } catch (e) { void e; } MINI = null;
    window.removeEventListener('petstarway-account-ready', onAcctReady);
    window.removeEventListener('petstarway-account-clear', onAcctClear);
    for (const el of [facBar, roomBar, keepZoomEl, keepFade]) { try { el?.remove(); } catch (e) { void e; } }
    for (const id of ['t6FacBarCss', 't6RoomBarCss']) document.getElementById(id)?.remove();
    document.body.classList.remove('lh-theme6-on');
    try { if (orinAC && orinAC.close) orinAC.close(); } catch (e) { void e; } orinAC = null;
    const seen = new Set();
    // 렌더 타깃 텍스처(나무 임포스터 · 호수 반사 · 환경맵)는 타깃째 해제 (멀티샘플 렌더버퍼까지)
    const freeTex = (t) => { if (t && t.isTexture && !seen.has(t)) { seen.add(t); try { if (t.isRenderTargetTexture && t.renderTarget && t.renderTarget.dispose) t.renderTarget.dispose(); else t.dispose(); } catch (e) { void e; } } };
    const freeMat = (m) => {
      if (!m || !m.isMaterial || seen.has(m)) return; seen.add(m);
      for (const k in m) { const v = m[k]; if (v && v.isTexture) freeTex(v); }
      if (m.uniforms) for (const u of Object.values(m.uniforms)) { const v = u && u.value; if (v && v.isTexture) freeTex(v); else if (Array.isArray(v)) v.forEach(freeTex); }
      if (Array.isArray(m.userData?.texs)) m.userData.texs.forEach(freeTex); // onBeforeCompile로 넣은 텍스처 (물 노멀 · 산/땅 무늬)
      try { m.dispose(); } catch (e) { void e; }
    };
    const freeObj = (root) => {
      if (!root || !root.isObject3D) return;
      root.traverse((o) => {
        if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); try { o.geometry.dispose(); } catch (e) { void e; } }
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(freeMat);
        if (o.isInstancedMesh && o.dispose) { try { o.dispose(); } catch (e) { void e; } }
        if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
        if (o.isSkinnedMesh && o.skeleton && o.skeleton.dispose) o.skeleton.dispose();
      });
    };
    for (const s of [scene, roomScene]) { if (!s) continue; freeTex(s.background); freeTex(s.environment); freeObj(s); s.clear(); }
    for (const m of Object.values(M)) freeMat(m);
    for (const m of Object.values(danCache)) freeMat(m);
    if (envRT) { envRT.dispose(); envRT = null; }
    LANG_REDRAW.length = 0; pickables.length = 0; LODS.length = 0; LODF.length = 0; farList = null;
    GDG.fd?.remove(); GDG.fd = null; GDG.root = null; GDG.on = GDG.vis = false;
    visitor = null; playerTag = null; facBar = null; roomBar = null; keepZoomEl = null; keepFade = null; roomScene = null; showRoot = null;
    built = false; mapReady = false;
  }
  function topView(on) { if (!built) return; if (on) { camera.position.set(0, 520, -8); camera.up.set(0, 0, -1); camera.lookAt(0, 0, -8); } else camera.up.set(0, 1, 0); }

  return {
    get active() { return active; }, get disposed() { return disposed; }, dispose, get keepFloor() { return keepFl; }, keepGo: (d) => keepGo(d), keepSet: (f) => keepSet(f), setActive, whenReady, spots: JAPAN_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, layout: LAY, surfaceAt, blocked, topView, deskView, seatList, goSeat, paintSeats: (t, m) => MH?.paint(t, m), memorialHalls: () => MH?.halls || [],
    refreshShowcase: () => refreshShowcase(true), get showSlots() { return showSlots; }, get deskMode() { return ov ? ov.mode : null; }, enterRoom, exitRoom, get inside() { return inRoom; }, ROOMS,
    renderOnly: () => { if (!built || disposed) return; skyFollow(performance.now() * 0.001); renderer.render(scene, camera); }, get scene() { return scene; }, get camera() { return camera; }, player, get ready() { return mapReady; }, get error() { return terrainErr; },
    zoneAt, floorAt: surfaceAt,
    debug: () => ({ ver: C.ver, towers: LAY.towers.length, FY: LAY.FY, F: [LAY.FX, LAY.FZ, LAY.fYaw], trees: LAY.treeCount, city: LAY.cityCount || 0, snow: AMB.S.length, lotus: LAY.lotus, lotusFlowers: LAY.lotusFlowers, boats: AMB.boats.length, petals: AMB.P.length, fireflies: AMB.F.length, niches: NICHES.length, slots: showSlots.length, obs: OBS.length, circ: CIRC.length, floors: FLOORS.length, water: WATER.length }),
  };
}
