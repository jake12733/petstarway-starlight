// 테마 5 · 중국 명소 성곽 (v2, 2026-12-10)
// 태현님 요청: 테마3처럼 한정된 공간(만리장성이 둘러싼 성곽 안)에 중국 명소를 모아 넣고, 바깥은 만리장성 주변 대도시를 배경으로.
// 안쪽: 천안문 광장(입구 · 안내데스크 · 추억 공방) → 천안문 → 자금성 뜰 → 자금성 정전(= 별빛 봉안당, 570칸)
//       서쪽: 천단 기년전 · 병마용 갱 / 동쪽: 이화원(호수 · 장랑 · 십칠공교 · 불향각) · 계림·장가계 봉우리 연못
//       북쪽: 와이탄 강변 산책로 → 강 건너 동방명주 · 푸둥 야경
// 바깥: 성곽 둘레 대도시(창문 불빛 셰이더) → 먼 산맥 능선 위 만리장성.
// 모두 이 파일에서 코드로 만듦(Poly Haven CC0 질감 + 캔버스 그림). 실제 상표 · 로고 · 글자 그림 없음.
// 좌표: x 동쪽, y 위, z 남쪽(+z = 남쪽, 천안문 광장 쪽). 단위 m.
import { deskCut } from './desk-cut.js?v=20261225dk1';
import { makeVisitor, measuredCharacter } from './actors.js?v=20270102qa1';
import { HALL_RE } from './memorial-halls.js?v=20261222mf1'; import { createMemorialField } from './memorial-field.js?v=20261222nomf'; // (2026-12-22) 기억의 정원 · 별빛 등불: 포탈문 없이 테마 곳곳 등불 묶음(구역 7곳 · 자리 번호 그대로)
import { MEMORIAL_HALLS, HALL_KEEP } from './memorial-halls-data.js?v=20261222nomf';
import { createThemeMinimap } from './theme-minimap.js?v=20261225pf1'; // (2026-12-22) 오른쪽 아래 미니맵: 추모관 7곳 · 명소 · 체험
import { createChinaExperiences, CHINA_EXP_MAP, chinaExpBlocks } from './china-exp.js?v=20261222s1'; // (2026-12-22) 추모관 사이사이 체험: 노란 리본 추모나무 · 연꽃 등 · 물에 녹는 편지 (719S)
import { createChinaYardExperiences, CN_YARD_MAP, cnYardBlocks } from './china-yard-exp.js?v=20261226cy1'; // (2026-12-26) 성곽 체험 아홉 가지: 제기 · 물 붓글씨 · 돌탁자 차 · 설탕 그림 · 공죽 · 편종 · 제비 연 · 새장 · 까치 다리
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { SZ, SZ_CELL, SZ_LEN, SZ_COLS, SZ_RE, SZ_NAME, SZ_DESK, szText, seats as szPlanSeats, segInfo as szSeg, vertex as szVertex, pavSpots as szPav, bridgeRects as szBridge, szWalk, seatStand as szStand, seatLabel as szSeatLabel, hallName as szHallName } from './t5x-plan.js?v=20261231w5'; // (2026-12-23 F안) 소주 원림 별빛 회랑 9,500석
import { Water } from '../vendor/jsm/objects/Water.js';
import { PERF_TIER } from './perf-tuner.js?v=20261211pf2'; // (2026-12-24 랙 줄이기) 휴대폰 등급 high / mid / low
import { mergeStatic } from './static-merge.js?v=20261224pf2';
import { GAL_I18N } from './starlight-theme5-gallery-i18n.js?v=20261212i1';
import { placeProps, railing } from './real-props.js?v=20261227bf1'; // (2026-12-22) 실사 소품(벤치 · 가로등 등, Poly Haven CC0)

export const CHINA = {
  ver: 'v2',
  bounds: { x0: -104.2, x1: 104.2, z0: -125.4, z1: 108.4 },
  square: { x0: -32, x1: 32, z0: 46.6, z1: 104 },
  desk: { x: -24, z: 80, ry: -Math.PI / 2 },
  shop: { x: 24, z: 80, ry: Math.PI / 2 },
  pav: { w: 9, d: 6.4, base: 0.35 },
  burner: { x: 84, z: -16, r: 1.5 }, // (2026-12-22) 천안문 광장 한가운데(0, 70)에서 동쪽 잔디 숲 빈터로 옮김(광장 안 향 · 불 피하기, 종교 건물 앞 아님)
  wallH: 7, half: 2.6, para: 0.6,
  fort: { half: 17.2, wall: 1.0, inner: 16.2, door: 1.8, h1: 10, ceil: 7.9 }, // (2026-12-31 대표 지시 '중국테마 기존 추모관도 내부크기 키워') half 15 → 17.2, inner 13.8 → 16.2 (벽 1.2 → 1.0). 동쪽 연못 · 서쪽 천단 때문에 기단 바깥 끝(±18.8)은 그대로
  hall: { x: 0, z: -62, y: 4.8 },
  spawn: { x: 0, z: 98 },
};
const NICHE = { cw: 1.3, ch: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, D: 0.26, bayGap: 0.44 };
// 봉안장(가운데 섬) 4개: 문(남쪽, +z)에서 볼 때 왼쪽 앞 · 왼쪽 뒤 · 오른쪽 앞 · 오른쪽 뒤
const KS = 16.2 / 13.8; // (12-31) 실내 넓힘 비율: 기둥 · 등 · 남쪽 벽 칸 · 참배 자리를 같이 벌림
const ISLANDS = [[-7.6, -6.0 * KS], [-7.6, 4.2 * KS], [7.6, -6.0 * KS], [7.6, 4.2 * KS]]; // (12-31) 가운데 길은 거의 그대로(x 7 → 7.6), 옆 · 앞 · 뒤 통로가 넓어짐
const ISL = { L: 8.6, D: 0.9, H: 4.15 };
const ALTAR = { x: 0, z: -1, r: 2.1 };
const COLS_IN = [[-10.6, -10.6], [10.6, -10.6], [-10.6, 10.6], [10.6, 10.6]].map(([x, z]) => [x * KS, z * KS]);

const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const langIdx = () => { try { const i = LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
const TXT = {
  fort: ['자금성 별빛 봉안당', 'Forbidden City Starlight Columbarium', '紫禁城 星明かりの納骨堂', '紫禁城星光灵骨堂', '紫禁城星光靈骨堂', 'Columbario Estelar de la Ciudad Prohibida', 'Columbarium étoilé de la Cité interdite', 'Sternenlicht-Kolumbarium der Verbotenen Stadt', 'Nhà lưu tro Ánh sao Tử Cấm Thành'],
  desk: ['안내데스크', 'Info Desk', '案内デスク', '服务台', '服務台', 'Información', 'Accueil', 'Info-Schalter', 'Quầy thông tin'],
  shop: ['추억 공방', 'Memory Workshop', '思い出工房', '回忆工坊', '回憶工坊', 'Taller de recuerdos', 'Atelier souvenirs', 'Erinnerungswerkstatt', 'Xưởng kỷ niệm'],
  deskStaff: ['안내 직원', 'Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Guide', 'Begleiter', 'Nhân viên'],
  shopStaff: ['공방 직원', 'Workshop staff', '工房スタッフ', '工坊人员', '工坊人員', 'Personal del taller', 'Artisan', 'Werkstatt-Team', 'Nhân viên xưởng'],
};
const FAC_BTN = {
  shop: ['🧸 장난감 만들기', '🧸 Make a Toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear juguete', '🧸 Créer un jouet', '🧸 Spielzeug bauen', '🧸 Làm đồ chơi'],
  desk: ['💁 안내 받기', '💁 Get Help', '💁 案内を受ける', '💁 咨询服务', '💁 諮詢服務', '💁 Pedir ayuda', '💁 Demander de l’aide', '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
};
// 안내데스크 · 추억 공방 실내 (2026-12-13): 건물 앞 버튼 · 실내 버튼 · 인사 문구
const FAC_ENTER = {
  desk: ['🚪 안내데스크 들어가기', '🚪 Enter the Info Desk', '🚪 案内所に入る', '🚪 进入服务台', '🚪 進入服務台', '🚪 Entrar al mostrador de información', '🚪 Entrer à l’accueil', '🚪 Zur Information hinein', '🚪 Vào quầy hướng dẫn'],
  shop: ['🚪 추억 공방 들어가기', '🚪 Enter the Memory Workshop', '🚪 思い出工房に入る', '🚪 进入回忆工坊', '🚪 進入回憶工坊', '🚪 Entrar al taller de recuerdos', '🚪 Entrer dans l’atelier souvenir', '🚪 In die Erinnerungswerkstatt', '🚪 Vào xưởng kỷ niệm'],
};
const ROOM_TX = {
  exit: ['🚪 밖으로 나가기', '🚪 Go outside', '🚪 外に出る', '🚪 出去', '🚪 出去', '🚪 Salir', '🚪 Sortir', '🚪 Hinausgehen', '🚪 Ra ngoài'],
  indoor: ['실내', 'indoors', '室内', '室内', '室內', 'interior', 'intérieur', 'innen', 'trong nhà'],
  hello: {
    desk: ['🏯 안내데스크 접견실에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.', '🏯 You entered the Info Desk reception hall. Tap the staff or the counter for help.', '🏯 案内所の謁見の間に入りました。スタッフかカウンターを押すと案内を受けられます。', '🏯 已进入服务台接见厅。点击工作人员或柜台即可咨询。', '🏯 已進入服務台接見廳。點擊服務人員或櫃台即可諮詢。', '🏯 Entraste a la sala de recepción. Toca al personal o el mostrador para recibir ayuda.', '🏯 Vous êtes dans la salle d’accueil. Touchez le personnel ou le comptoir pour être aidé.', '🏯 Du bist im Empfangssaal. Tippe auf das Personal oder den Tresen für Hilfe.', '🏯 Bạn đã vào sảnh tiếp đón. Chạm vào nhân viên hoặc quầy để được hướng dẫn.'],
    shop: ['🧸 추억 공방에 들어왔어요. 직원이나 작업대를 누르면 장난감을 만들 수 있어요.', '🧸 You entered the Memory Workshop. Tap the staff or the workbench to make a toy.', '🧸 思い出工房に入りました。スタッフか作業台を押すとおもちゃを作れます。', '🧸 已进入回忆工坊。点击工作人员或工作台即可制作玩具。', '🧸 已進入回憶工坊。點擊服務人員或工作台即可製作玩具。', '🧸 Entraste al taller de recuerdos. Toca al personal o la mesa de trabajo para crear un juguete.', '🧸 Vous êtes dans l’atelier souvenir. Touchez le personnel ou l’établi pour créer un jouet.', '🧸 Du bist in der Erinnerungswerkstatt. Tippe auf das Personal oder die Werkbank, um ein Spielzeug zu bauen.', '🧸 Bạn đã vào xưởng kỷ niệm. Chạm vào nhân viên hoặc bàn làm việc để làm đồ chơi.'],
  },
};
const MSG = {
  fortIn: ['🏯 자금성 별빛 봉안당: 황궁 정전 안, 별이 된 아이들이 머무는 곳이에요. 벽과 가운데 봉안장에 570개의 자리가 있어요.', '🏯 Forbidden City Starlight Columbarium: inside the palace hall, where our star pets rest. 570 niches line the walls and center cabinets.', '🏯 紫禁城 星明かりの納骨堂:宮殿の正殿の中、星になった子たちが眠る場所です。壁と中央の納骨棚に570の場所があります。', '🏯 紫禁城星光灵骨堂：位于宫殿正殿内，是化作星星的毛孩子们安息的地方。墙面和中央灵骨柜共有570个位置。', '🏯 紫禁城星光靈骨堂：位於宮殿正殿內，是化作星星的毛孩子們安息的地方。牆面和中央靈骨櫃共有570個位置。', '🏯 Columbario Estelar de la Ciudad Prohibida: dentro del gran salón, donde descansan nuestras mascotas. Hay 570 nichos en los muros y vitrinas centrales.', '🏯 Columbarium étoilé de la Cité interdite : dans la grande salle du palais, où reposent nos compagnons. 570 niches le long des murs et des armoires centrales.', '🏯 Sternenlicht-Kolumbarium der Verbotenen Stadt: in der Palasthalle, wo unsere Sternentiere ruhen. 570 Nischen an Wänden und Mittelschränken.', '🏯 Nhà lưu tro Ánh sao Tử Cấm Thành: trong chính điện, nơi các bé đã thành sao an nghỉ. Có 570 ô trên tường và tủ giữa.'],
  wall: ['🧱 만리장성: 능선을 따라 이어진 성벽이에요. 계단을 따라 꼭대기 망루 요새까지 걸어가 보세요.', '🧱 The Great Wall follows the ridgeline. Walk up the steps to the watchtower fortress at the top.', '🧱 万里の長城:尾根に沿って続く城壁です。階段を上って頂上の望楼の砦まで歩いてみましょう。', '🧱 万里长城：沿山脊延伸的城墙。沿着台阶走到山顶的望楼要塞吧。', '🧱 萬里長城：沿山脊延伸的城牆。沿著台階走到山頂的望樓要塞吧。', '🧱 La Gran Muralla sigue la cresta. Sube los escalones hasta la fortaleza de la cima.', '🧱 La Grande Muraille suit la crête. Montez les marches jusqu’à la forteresse au sommet.', '🧱 Die Große Mauer folgt dem Bergkamm. Steig die Stufen hinauf zur Festung am Gipfel.', '🧱 Vạn Lý Trường Thành men theo sống núi. Hãy leo bậc thang lên pháo đài trên đỉnh.'],
  burner: ['🔥 향로: 아이에게 마음을 담아 향을 올리는 곳이에요.', '🔥 Incense burner: offer incense and your thoughts to your pet.', '🔥 香炉:子に想いを込めてお香を上げる場所です。', '🔥 香炉：为毛孩子献上心意和香火的地方。', '🔥 香爐：為毛孩子獻上心意和香火的地方。', '🔥 Incensario: ofrece incienso y tus pensamientos a tu peque.', '🔥 Brûle-parfum : offrez de l’encens et vos pensées à votre compagnon.', '🔥 Räuchergefäß: Räucherwerk und Gedanken für dein Tier.', '🔥 Lư hương: nơi dâng hương và gửi lòng mình tới bé.'],
  star: ['⭐ 별빛 등: 별이 된 아이들의 이름을 밝히는 빛이에요.', '⭐ Starlight lamp: a light that keeps the names of our star pets shining.', '⭐ 星明かりの灯:星になった子たちの名を照らす光です。', '⭐ 星光灯：照亮化作星星的毛孩子们名字的光。', '⭐ 星光燈：照亮化作星星的毛孩子們名字的光。', '⭐ Lámpara estelar: una luz para los nombres de nuestras mascotas estrella.', '⭐ Lampe étoilée : une lumière pour les noms de nos compagnons devenus étoiles.', '⭐ Sternenlicht-Lampe: ein Licht für die Namen unserer Sternentiere.', '⭐ Đèn ánh sao: ánh sáng soi tên các bé đã thành sao.'],
  niche: [(n) => `🏮 ${n.label} (${n.id}) · 빈 자리`, (n) => `🏮 ${n.labelEn} (${n.id}) · Available`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空き`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Frei`, (n) => `🏮 ${n.labelEn} (${n.id}) · Còn trống`],
  showHint: ['🧸 공방에서 장난감을 만들면 이 유리 진열장에 전시돼요.', '🧸 Toys you make in the workshop are displayed in these glass cases.', '🧸 工房で作ったおもちゃはこのガラスケースに展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜里。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃裡。', '🧸 Los juguetes que hagas en el taller se exhiben en estas vitrinas.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Vitrinen ausgestellt.', '🧸 Đồ chơi làm ở xưởng sẽ được trưng bày trong các tủ kính này.'],
};
const WALL_KO = { W: '서쪽 벽', N: '북쪽 벽', E: '동쪽 벽', S: '남쪽 벽', I: '가운데 봉안장' };
const WALL_EN = { W: 'West wall', N: 'North wall', E: 'East wall', S: 'South wall', I: 'Center cabinets' };

// 명소 이름판 (9개 언어)
const TXT2 = {
  tiananmen: ['천안문', 'Tiananmen Gate', '天安門', '天安门', '天安門', 'Puerta de Tiananmén', 'Porte Tian’anmen', 'Tor des Himmlischen Friedens', 'Thiên An Môn'],
  temple: ['천단 기년전', 'Temple of Heaven', '天壇 祈年殿', '天坛 祈年殿', '天壇 祈年殿', 'Templo del Cielo', 'Temple du Ciel', 'Himmelstempel', 'Thiên Đàn'],
  terracotta: ['병마용', 'Terracotta Army', '兵馬俑', '兵马俑', '兵馬俑', 'Guerreros de terracota', 'Armée de terre cuite', 'Terrakotta-Armee', 'Đội quân đất nung'],
  summer: ['이화원', 'Summer Palace', '頤和園', '颐和园', '頤和園', 'Palacio de Verano', 'Palais d’Été', 'Sommerpalast', 'Di Hòa Viên'],
  karst: ['계림 · 장가계', 'Guilin · Zhangjiajie', '桂林・張家界', '桂林 · 张家界', '桂林 · 張家界', 'Guilin · Zhangjiajie', 'Guilin · Zhangjiajie', 'Guilin · Zhangjiajie', 'Quế Lâm · Trương Gia Giới'],
  bund: ['와이탄 · 동방명주', 'The Bund · Pearl Tower', '外灘・東方明珠', '外滩 · 东方明珠', '外灘 · 東方明珠', 'El Bund · Torre Perla', 'Le Bund · Tour de la Perle', 'Bund · Perlenturm', 'Bến Thượng Hải · Tháp Minh Châu'],
};
const INFO = {
  tiananmen: ['🏯 천안문: 자금성의 정문이에요. 붉은 성문 아래 다섯 개의 문 중 가운데 문으로 들어가면 자금성 뜰이 나와요.', '🏯 Tiananmen: the front gate of the Forbidden City. Walk through the central arch to reach the palace courtyard.', '🏯 天安門:紫禁城の正門です。真ん中の門をくぐると紫禁城の庭に出ます。', '🏯 天安门：紫禁城的正门。从中间的门洞穿过就是紫禁城的庭院。', '🏯 天安門：紫禁城的正門。從中間的門洞穿過就是紫禁城的庭院。', '🏯 Tiananmén: la puerta principal de la Ciudad Prohibida. Cruza el arco central para llegar al patio.', '🏯 Tian’anmen : la porte principale de la Cité interdite. Passez l’arche centrale pour rejoindre la cour.', '🏯 Tiananmen: das Haupttor der Verbotenen Stadt. Durch den mittleren Bogen gelangst du in den Palasthof.', '🏯 Thiên An Môn: cổng chính của Tử Cấm Thành. Đi qua cổng giữa để vào sân cung điện.'],
  hall: ['🏯 자금성 별빛 봉안당: 황궁 정전 안에 570개의 자리가 있어요. 계단을 올라 정면 문으로 들어가 보세요. 정면 양옆 금빛 승강기로 2~7층 전시관에 갈 수 있어요.', '🏯 Forbidden City Starlight Columbarium: 570 niches inside the palace hall. Climb the steps and enter through the front door. The golden lifts on either side lead to galleries on floors 2–7.', '🏯 紫禁城 星明かりの納骨堂:宮殿の正殿に570の場所があります。階段を上り正面の扉からどうぞ。', '🏯 紫禁城星光灵骨堂：宫殿正殿内有570个位置。登上台阶从正门进入吧。', '🏯 紫禁城星光靈骨堂：宮殿正殿內有570個位置。登上台階從正門進入吧。', '🏯 Columbario Estelar de la Ciudad Prohibida: 570 nichos dentro del salón. Sube las escaleras y entra por la puerta.', '🏯 Columbarium étoilé de la Cité interdite : 570 niches dans la grande salle. Montez les marches et entrez.', '🏯 Sternenlicht-Kolumbarium der Verbotenen Stadt: 570 Nischen in der Palasthalle. Steig die Stufen hinauf.', '🏯 Nhà lưu tro Ánh sao Tử Cấm Thành: 570 ô trong chính điện. Hãy lên bậc thang và vào cửa chính.'],
  temple: ['⛩️ 천단 기년전: 둥근 3층 파란 기와 지붕의 전각이에요. 풍년을 빌던 곳이에요.', '⛩️ Temple of Heaven: the round hall with three tiers of blue tiles, where emperors prayed for good harvests.', '⛩️ 天壇 祈年殿:青い瓦の三重の丸屋根の殿堂。豊作を祈った場所です。', '⛩️ 天坛祈年殿：三重蓝色琉璃瓦圆顶的殿堂，古时祈求丰年的地方。', '⛩️ 天壇祈年殿：三重藍色琉璃瓦圓頂的殿堂，古時祈求豐年的地方。', '⛩️ Templo del Cielo: el salón redondo de tres tejados azules, donde se rezaba por buenas cosechas.', '⛩️ Temple du Ciel : la salle ronde aux trois toits bleus, où l’on priait pour de bonnes récoltes.', '⛩️ Himmelstempel: die runde Halle mit drei blauen Dächern, in der um gute Ernten gebetet wurde.', '⛩️ Thiên Đàn: điện tròn ba tầng mái ngói xanh, nơi cầu mùa màng bội thu.'],
  terracotta: ['🗿 병마용: 진시황 무덤을 지키던 흙 병사 · 말 인형이 줄지어 서 있어요. 난간 위에서 내려다보세요.', '🗿 Terracotta Army: rows of clay soldiers and horses that guarded the first emperor’s tomb. Look down from the railing.', '🗿 兵馬俑:始皇帝陵を守った土の兵士と馬が並んでいます。手すりから見下ろしてみて。', '🗿 兵马俑：守护秦始皇陵的陶土兵马整齐排列。从栏杆边俯瞰吧。', '🗿 兵馬俑：守護秦始皇陵的陶土兵馬整齊排列。從欄杆邊俯瞰吧。', '🗿 Guerreros de terracota: filas de soldados y caballos de barro que guardaban la tumba del primer emperador.', '🗿 Armée de terre cuite : des rangées de soldats et chevaux d’argile gardant le tombeau du premier empereur.', '🗿 Terrakotta-Armee: Reihen aus Tonsoldaten und Pferden, die das Grab des ersten Kaisers bewachten.', '🗿 Đội quân đất nung: hàng binh lính và ngựa bằng đất canh giữ lăng Tần Thủy Hoàng.'],
  summer: ['🌊 이화원: 호수와 긴 회랑(장랑), 열일곱 아치 다리가 있는 황실 정원이에요.', '🌊 Summer Palace: an imperial garden with a lake, the Long Corridor and a seventeen-arch bridge.', '🌊 頤和園:湖と長い回廊、十七孔橋のある皇室庭園です。', '🌊 颐和园：有湖泊、长廊和十七孔桥的皇家园林。', '🌊 頤和園：有湖泊、長廊和十七孔橋的皇家園林。', '🌊 Palacio de Verano: jardín imperial con lago, el Largo Corredor y un puente de diecisiete arcos.', '🌊 Palais d’Été : jardin impérial avec lac, Long Corridor et pont aux dix-sept arches.', '🌊 Sommerpalast: kaiserlicher Garten mit See, Langem Wandelgang und Siebzehn-Bogen-Brücke.', '🌊 Di Hòa Viên: vườn hoàng gia với hồ nước, hành lang dài và cầu mười bảy nhịp.'],
  karst: ['⛰️ 계림 · 장가계: 뾰족한 돌산이 물 위로 솟은 풍경이에요. 안개 사이로 봉우리를 바라보세요.', '⛰️ Guilin · Zhangjiajie: sharp stone peaks rising from the water. Watch them through the mist.', '⛰️ 桂林・張家界:尖った岩山が水面からそびえる風景。霧の間から眺めてみて。', '⛰️ 桂林 · 张家界：尖峭石峰拔水而起，在薄雾中眺望吧。', '⛰️ 桂林 · 張家界：尖峭石峰拔水而起，在薄霧中眺望吧。', '⛰️ Guilin · Zhangjiajie: picos de roca que se alzan sobre el agua, entre la niebla.', '⛰️ Guilin · Zhangjiajie : des pics rocheux qui jaillissent de l’eau, dans la brume.', '⛰️ Guilin · Zhangjiajie: spitze Felsgipfel, die aus dem Wasser ragen – im Nebel.', '⛰️ Quế Lâm · Trương Gia Giới: núi đá nhọn vươn lên từ mặt nước trong sương.'],
  bund: ['🌃 와이탄 · 동방명주: 강변 산책로에서 강 건너 동방명주와 푸둥의 야경을 볼 수 있어요.', '🌃 The Bund · Pearl Tower: from the riverside promenade, see the Pearl Tower and the Pudong skyline across the river.', '🌃 外灘・東方明珠:川沿いの遊歩道から対岸の東方明珠と浦東の夜景が見えます。', '🌃 外滩 · 东方明珠：在江边步道眺望对岸的东方明珠和浦东夜景。', '🌃 外灘 · 東方明珠：在江邊步道眺望對岸的東方明珠和浦東夜景。', '🌃 El Bund · Torre Perla: desde el paseo, contempla la Torre Perla y el skyline de Pudong.', '🌃 Le Bund · Tour de la Perle : depuis la promenade, admirez la Tour de la Perle et Pudong.', '🌃 Bund · Perlenturm: Von der Uferpromenade siehst du den Perlenturm und die Skyline von Pudong.', '🌃 Bến Thượng Hải · Tháp Minh Châu: từ lối dạo ven sông, ngắm tháp Minh Châu và Phố Đông.'],
};

// 텔레포트 장소 (테마5가 켜져 있을 때 goSpot). look = 바라볼 점 [x, z]
export const CHINA_SPOTS = [
  { id: 'entry', label: '🚪 천안문 광장', x: 0, z: 98, look: [0, 30] },
  { id: 'desk', label: '💁 안내데스크', x: -19.6, z: 80, look: [-24, 80] },
  { id: 'shop', label: '🧸 추억 공방', x: 19.6, z: 80, look: [24, 80] },
  { id: 'tiananmen', label: '🏯 천안문', x: 0, z: 53, look: [0, 30] },
  { id: 'gate', label: '🏯 자금성 봉안당 앞', x: 0, z: -20, look: [0, -62] },
  { id: 'ossuary', label: '🕯️ 자금성 봉안당 (실내)', fort: 'in' },
  { id: 'temple', label: '⛩️ 천단 기년전', x: -27, z: -43, look: [-26, -57] },
  { id: 'terracotta', label: '🗿 병마용', x: -10.9, z: 2, look: [-20, -2] },
  { id: 'summer', label: '🌊 이화원', x: 4.5, z: 3, look: [21, -8] },
  { id: 'karst', label: '⛰️ 계림 · 장가계', x: 25.5, z: -35, look: [26, -62] },
  { id: 'bund', label: '🌃 와이탄 · 동방명주', x: 22, z: -114, look: [45, -300] },
  { id: 'garden', label: '🌕 소주 원림 별빛 회랑', fort: 'sz', x: SZ.x, z: SZ.z + SZ.wallR - 4.2, look: [SZ.x, SZ.z] }, // (2026-12-23 F안) 지도 밖 정원: goSpot 에서 따로 처리
];

export function createChinaWall({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '5층', nickname = null, onFacility = () => {}, onSeat = () => false }) {
  const C = CHINA, FT = C.fort;
  let built = false, active = false, scene, camera, visitor = null, sun = null, hemi = null, prevR = null, saved = null, playerTag = null;
  let mapReady = false, holdRender = false, terrainErr = null;
  const player = { x: C.spawn.x, y: 4, z: C.spawn.z };
  // 실내(안내데스크 · 추억 공방) 상태 (2026-12-13)
  let inside = null, ovRoom = false, roomRoot = null, roomsBuilt = false, roomBar = null;
  const DRAGON_FX = []; // 금룡 아우라 · 물결 (위에서 보기 지도에서는 숨김, 2026-12-15)
  let disposed = false, envRT = null; const ROOM_Y = -60, roomHits = [], roomHidden = [], roomStaff = {};
  const ROOMS = { desk: { cx: -14, cz: 0, W: 14, D: 10, H: 5.6, counterZ: -1.5, entry: [-1.15, 2.7], rects: [] }, shop: { cx: 14, cz: 0, W: 13, D: 12, H: 5.6, counterZ: -1.4, entry: [-1.2, 3.4], rects: [] } };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const R = 0.32;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; LM.itemError = (u) => { lmDone++; console.warn('[theme5] load fail', u); }; }
  const texUrl5 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/tex/${f}?v=2`;
  const texUrl3 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  const pickables = [];
  let vegRes = () => {}; const vegReady = new Promise((r) => { vegRes = r; }); // veg-v2.glb 부품(PM) · 체험 vegPart 용 (2026-12-22)
  let MH = null, MINI = null, CX = null, cxT0 = null, CY = null, cyHid = false; // 별빛 추모관 7곳 (memorial-halls.js) · 미니맵 · 체험 묶음 (china-exp.js)
  const rnd = (() => { let s = 20261210; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const LANG_REDRAW = [];
  // ---------- 글꼴 (2026-12-12): 언어별 고급 명조체 (Noto Serif · 웹 글꼴, 필요한 글자만 내려받음) ----------
  const T5F_LANG = ['"Noto Serif KR"', '"Noto Serif"', '"Noto Serif JP"', '"Noto Serif SC"', '"Noto Serif TC"', '"Noto Serif"', '"Noto Serif"', '"Noto Serif"', '"Noto Serif"'];
  const T5F_SAMPLE = ['가나다', 'Aa', 'あ漢', '汉字', '漢字', 'Aa', 'Aa', 'Aa', 'Ạ'];
  function fst() { const li = langIdx(); return (T5F_LANG[li] || T5F_LANG[0]) + ', "Noto Serif KR", "Noto Serif SC", "Noto Serif JP", "Apple SD Gothic Neo", serif'; }
  let t5FontLang = -1;
  function t5Fonts() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('t5FontLink')) {
      for (const h of ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']) { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; if (h.includes('gstatic')) l.crossOrigin = ''; document.head.append(l); }
      const l = document.createElement('link'); l.id = 't5FontLink'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;600;700;900&family=Noto+Serif:wght@500;600;700&family=Noto+Serif+JP:wght@500;700&family=Noto+Serif+SC:wght@500;700&family=Noto+Serif+TC:wght@500;700&display=swap';
      document.head.append(l);
      const st = document.createElement('style'); st.id = 't5FontCss';
      st.textContent = 'body.lh-theme5-on,body.lh-theme5-on :where(div,span,button,p,h1,h2,h3,h4,h5,label,a,li,input,select,textarea,small,strong,b,em,td,th,dialog,section,header,footer,nav,aside){font-family:var(--t5f)!important;letter-spacing:.01em}';
      document.head.append(st);
    }
    const li = langIdx(); if (li === t5FontLang) return; t5FontLang = li;
    document.documentElement.style.setProperty('--t5f', fst());
    if (!document.fonts || !document.fonts.load) return;
    const fam = T5F_LANG[li] || T5F_LANG[0], smp = T5F_SAMPLE[li] || 'Aa';
    Promise.all(['500', '600', '700'].map((w) => document.fonts.load(w + ' 32px ' + fam, smp).catch(() => null))).then(() => { if (langIdx() !== li) return; for (const f of LANG_REDRAW) { try { f(); } catch (e) { void e; } } });
  }
  const GW_TITLE = ['萬里長城 · 만리장성', '萬里長城 · The Great Wall', '萬里長城 · 万里の長城', '萬里長城 · 万里长城', '萬里長城', '萬里長城 · La Gran Muralla', '萬里長城 · La Grande Muraille', '萬里長城 · Die Große Mauer', '萬里長城 · Vạn Lý Trường Thành'];

  // ---------- 땅 높이 (성곽 · 도시 = 평지, 먼 산맥 = 절차 지형) ----------
  const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm2 = (x, z) => { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * vnoise(x, z); x = x * 2.03 + 17.1; z = z * 2.03 + 9.3; a *= 0.5; } return s; };
  const smooth = (arr, rad) => { const n = arr.length, out = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let k = -rad; k <= rad; k++) { const j = Math.max(0, Math.min(n - 1, i + k)); const wk = 1 - Math.abs(k) / (rad + 1); s += arr[j] * wk; w += wk; } out[i] = s / w; } return out; };
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const MT = { r0: 900, r1: 3300 };
  const RIVER = { z0: -246, z1: -126.2 };
  function mountH(x, z) {
    const r = Math.hypot(x, z); if (r < MT.r0) return -0.5;
    const n = fbm2(x / 520 + 3.1, z / 520 - 1.7), n2 = fbm2(x / 150 + 5, z / 150 - 3);
    const rise = sstep(MT.r0, MT.r0 + 560, r), fall = 1 - 0.3 * sstep(2300, MT.r1, r);
    const ridge = 1 - Math.abs(n * 2 - 1);
    return -0.5 + rise * fall * (50 + 340 * ridge * ridge + 80 * n2);
  }
  // 성곽 바로 바깥 언덕 띠: 능선 위로 만리장성이 지나가고, 그 뒤로 대도시. 북쪽 강 쪽으로 갈수록 낮아짐
  const HILL = { x: 118, z1: 122, d0: 42, d1: 300 };
  const hillD = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - HILL.x), Math.max(0, z - HILL.z1));
  function hillH(x, z) {
    if (z < -150) return 0;
    const d = hillD(x, z); if (d <= HILL.d0 || d >= HILL.d1) return 0;
    const t = (d - HILL.d0) / (HILL.d1 - HILL.d0), n = fbm2(x / 90 + 2.3, z / 90 - 4.1), n2 = fbm2(x / 28 - 1, z / 28 + 7);
    const rg = 1 - Math.abs(fbm2(x / 62 + 9.1, z / 62 - 2.3) * 2 - 1), n3 = fbm2(x / 19 + 4.4, z / 19 + 1.9);
    return Math.pow(Math.sin(Math.PI * t), 1.5) * (36 + 80 * n + 14 * n2 + 22 * rg * rg * rg + 6 * (n3 - 0.5)) * sstep(-140, -96, z);
  }
  function groundAt(x, z) { if (Math.hypot(x, z) >= MT.r0) return mountH(x, z); if (z < RIVER.z1 && z > RIVER.z0 && (z < -128 || Math.abs(x) > 112)) return -2.2; return hillH(x, z); }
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
  let maxAniV = 0;
  const maxAni = () => maxAniV || (maxAniV = Math.min(16, Math.max(4, renderer?.capabilities?.getMaxAnisotropy?.() || 8)));
  // 같은 그림을 s배 해상도로 (선 · 글자가 더 또렷하게)
  const canvasTexHi = (w, h, draw, s = 2, rx = 1, ry = 1) => canvasTex(Math.round(w * s), Math.round(h * s), (g) => { g.save(); g.scale(s, s); draw(g, w, h); g.restore(); }, rx, ry);
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g0 = c.getContext('2d');
    draw(g0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAni();
    t.userData.redraw = () => { g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.clearRect(0, 0, w, h); draw(g0, w, h); t.needsUpdate = true; };
    return t;
  };
  const LTX = []; // (2026-12-22 oNR2) loadTex 로 만든 그림 전부: 셰이더(onBeforeCompile)에만 묶인 것도 dispose() 에서 지움
  const loadTex = (url, rep = 1, srgb = true) => { const t = new T.TextureLoader(LM).load(url); LTX.push(t); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const TXC = new Map(), tex1 = (u, rep, s = true) => TXC.get(u + rep + s) || TXC.set(u + rep + s, loadTex(u, rep, s)).get(u + rep + s); // (2026-12-24) 같은 그림을 재질마다 다시 올리던 것(그래픽 메모리 약 24MB) 한 번만
  const pbr = (name, rep = 1, opt = {}) => new T.MeshStandardMaterial({ map: tex1(texUrl5(name + '-color.jpg'), rep), normalMap: tex1(texUrl5(name + '-normal.jpg'), rep, false), roughnessMap: tex1(texUrl5(name + '-rough.jpg'), rep, false), roughness: 1, metalness: 0, ...opt });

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
    M.lantern = new T.MeshStandardMaterial({ color: 0xd8321e, emissive: 0xff4a1c, emissiveIntensity: 1.25, roughness: 0.6 }); cdlPaper(M.lantern);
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
    M.roofG = new T.MeshStandardMaterial({ map: tG, roughness: 0.6, metalness: 0.05, side: T.DoubleSide }); // 2026-12-13: 등불에 하얗게 번쩍이던 반사 줄임
    M.tileY = new T.MeshStandardMaterial({ map: tY, roughness: 0.35, metalness: 0.1 });
    M.tileB = new T.MeshStandardMaterial({ map: tB, roughness: 0.35, metalness: 0.1 });
    M.plaster = new T.MeshStandardMaterial({ map: noiseTex('#8c271c', ['#7a1f16', '#9e3326', '#6a1a12'], 1400, 256, 1, 1), roughness: 0.9 });
    M.marble = new T.MeshStandardMaterial({ map: noiseTex('#d6cfc3', ['#c6beb1', '#e2dcd2', '#bdb5a8'], 900, 256, 1, 1), roughness: 0.5 });
    M.granite = new T.MeshStandardMaterial({ map: graniteTex(), roughness: 0.75 });
    M.dancheong = new T.MeshStandardMaterial({ map: dancheongTex(), roughness: 0.6, emissive: 0x0a1416, emissiveIntensity: 0.4 });
    M.lattice2 = new T.MeshStandardMaterial({ map: latticeTex2(), emissive: 0xffffff, roughness: 0.7 }); M.lattice2.emissiveMap = M.lattice2.map; M.lattice2.emissiveIntensity = 0.55;
    M.earth = new T.MeshStandardMaterial({ map: earthTex(), roughness: 1 });
    M.terra = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true });
    M.water = new T.MeshStandardMaterial({ color: 0x03090c, roughness: 0.04, metalness: 0, envMapIntensity: 1.7 }); // 색은 아래 셰이더에서 보는 각도로 정해요 (2026-12-13 실사 물)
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
              // 실사 물 (2026-12-13): 위에서 볼수록 물속 바닥이 비치고, 비스듬히 볼수록 주변 반사(프레넬은 표준 재질의 환경맵 반사)
              // 바닥은 장면 빛을 받는 색으로만 섞어요 (자체 발광 없음)
              vec3 vdW=normalize(cameraPosition-vWP);
              float ndv=clamp(dot(nw,vdW),0.,1.);
              vec2 cq=vWP.xz*.42+nw.xz*.9;
              float c1=texture2D(tWN,cq+vec2(wT*.021,wT*.013)).r,c2=texture2D(tWN,cq*1.31+vec2(-wT*.017,wT*.024)).g;
              float cau=pow(smoothstep(.32,0.,abs(c1-c2)),2.)*smoothstep(60.,8.,wd);
              vec3 deepC=vec3(.010,.026,.026),botC=vec3(.075,.088,.060)*(.7+1.1*cau);
              diffuseColor.rgb=mix(deepC,botC,pow(ndv,1.6)*.62);
            }`);
      };
    }
    M.basin = new T.MeshStandardMaterial({ color: 0x1c2a2c, roughness: 1 });
    M.city = cityMat();
    M.cityGround = new T.MeshStandardMaterial({ color: 0x4c4744, roughness: 1 });
    M.pearl = new T.MeshStandardMaterial({ color: 0xc8508a, metalness: 0.55, roughness: 0.22, emissive: 0x8a1c4a, emissiveIntensity: 0.75 });
    M.concrete = new T.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.6, metalness: 0.1 });
    M.bund = (() => { const t = bundTex(); return new T.MeshStandardMaterial({ map: t.map, emissiveMap: t.em, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.85 }); })();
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
  // 밤하늘: 실제 별 지도 (NASA/GSFC SVS Deep Star Maps 2020 · Hipparcos-2 · Tycho-2 · Gaia DR2 별의 실제 위치 · 밝기 · 색)
  // 북위 40도(베이징)에서 본 하늘로 기울이고 아주 천천히 일주운동. 달 = NASA LRO LROC 색 지도
  const MOON_DIR = new T.Vector3(0.42, 0.66, 0.62).normalize();
  const SUN_DIR = MOON_DIR;
  const FOG = 0x161c2c;
  const SKY_LAT = 40 * Math.PI / 180, STAR_PH0 = 2.2;
  let moonMesh = null;
  function skyTex(file) { const tx = new T.TextureLoader(LM).load(`${assetBase}theme5/${file}?v=1`); tx.colorSpace = T.SRGBColorSpace; return tx; }
  function sky() {
    const lowRes = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || Math.min(screen.width || 9999, screen.height || 9999) < 700;
    const st = skyTex(lowRes ? 'night-sky-2k.jpg' : 'night-sky-4k.jpg'); st.generateMipmaps = true; st.minFilter = T.LinearMipmapLinearFilter; st.magFilter = T.LinearFilter; st.wrapS = T.RepeatWrapping; st.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
    const pc = skyTex('night-sky-pole.jpg'); pc.anisotropy = st.anisotropy;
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
          vec3 zen=vec3(.004,.007,.02),mid=vec3(.014,.02,.048),hor=vec3(.13,.09,.085);
          vec3 col=mix(hor,mid,smoothstep(0.,.2,h));col=mix(col,zen,smoothstep(.16,.75,h));
          vec3 c=vec3(d.x,d.y*cA-d.z*sA,d.y*sA+d.z*cA);
          float cp=cos(ph),sp=sin(ph);c=vec3(c.x*cp-c.z*sp,c.y,c.x*sp+c.z*cp);
          vec2 uv=vec2(atan(c.z,c.x)*.1591549+.5,asin(clamp(c.y,-1.,1.))*.3183099+.5);
          vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
          vec3 st=max(textureGrad(stars,uv,gx,gy).rgb-vec3(.007),0.)*gain;
          float pw=smoothstep(cos(capR*.94),cos(capR*.8),c.y);
          if(pw>0.){float cl0=acos(clamp(c.y,-1.,1.));float az=atan(c.z,c.x);vec2 pu=.5+cl0/capR*.5*vec2(cos(az),sin(az));st=mix(st,max(texture2D(pole,pu).rgb-vec3(.007),0.)*gain,pw);}
          float md=max(dot(d,moonDir),0.);
          float vis=smoothstep(.0,.36,h)*(1.-.6*pow(md,5.));
          vec2 q=d.xz/(max(h,0.)+.12)*1.4+vec2(time*.003,0.);
          float n=fbm(q)*.8+fbm(q*3.1)*.3;
          float cl=smoothstep(.68,1.,n)*smoothstep(.03,.12,h)*(1.-smoothstep(.4,.75,h));
          col+=st*vis*(1.-cl*.85);
          col+=vec3(.5,.58,.78)*(pow(md,28.)*.2+pow(md,5.)*.03);
          vec3 cc=vec3(.04,.05,.075)+vec3(.32,.35,.42)*pow(md,6.);
          col=mix(col,cc,cl*.65);
          if(h<0.)col=mix(hor*.8,vec3(.02,.02,.03),clamp(-h*5.,0.,1.));
          gl_FragColor=vec4(col*boost,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 't5-sky'; scene.add(m);
    // 달 (멀리 · 카메라를 따라감)
    const mm = new T.Mesh(new T.SphereGeometry(66, 40, 20), new T.MeshBasicMaterial({ map: skyTex('moon-lroc-1k.jpg'), fog: false })); mm.material.color.setRGB(2.1, 2.05, 1.95);
    mm.name = 't5-moon'; mm.renderOrder = -9; mm.frustumCulled = false; scene.add(mm); moonMesh = mm;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0x8a9cd0, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.7 })); halo.scale.set(520, 520, 1); halo.renderOrder = -8; mm.add(halo);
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
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG;uniform sampler2D tR;varying vec3 vWP;varying vec3 vWN;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float slope=1.-clamp(vWN.y,0.,1.);
          vec3 gC=texture2D(tG,vWP.xz/5.).rgb*.5+texture2D(tG,vWP.xz/23.).rgb*.5;
          vec3 rC=texture2D(tR,vec2(vWP.x+vWP.z,vWP.y)/7.).rgb;
          float dist=length(vWP-cameraPosition);float fade=1.-smoothstep(80.,260.,dist);
          vec3 tex=mix(gC*1.6,rC*1.25,smoothstep(.42,.62,slope));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*tex*1.25,fade*.85);`);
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
          // 기와 골: 처마 방향으로 평행 투영 (옆 삼각면에서 부채꼴로 모이지 않게, 2026-12-13)
          const eL = Math.hypot(S.e1[0] - S.e0[0], S.e1[1] - S.e0[1]) || 1; pos.push(x, y, z); uv.push(((x - S.e0[0]) * (S.e1[0] - S.e0[0]) + (z - S.e0[1]) * (S.e1[1] - S.e0[1])) / eL / 2.2, t * Math.hypot(h, d / 2) / 2.2);
        }
      }
      for (let a = 0; a < seg; a++) for (let b = 0; b < segU; b++) { const p = base + a * (segU + 1) + b, q = p + segU + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const ng = g.toNonIndexed(); ng.userData.rf = { w, d, h, rl, lift, tMax }; if (opt.noTrim) ng.userData.rf.no = true; return ng; // rf: 지붕 마감(roofTrimParts)용
  }
  // 처마 두께: 지붕 바깥 테두리(t = 0) 선을 따라 아래로 내려오는 띠 (roofGeo와 같은 식) (2026-12-11)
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
  // 두꺼운 처마 지붕 = 유리기와 지붕 + 처마 앞 띠 + 단청 처마 밑면 + 처마 끝 금선
  function roofT5(list, w, d, h, opt, x, y, z, mat, th) {
    const rg = roofGeo(w, d, h, opt); rg.userData.rf.eave = true; // 처마 띠 · 밑면은 아래에서 직접 (자동 마감은 마루만)
    list.push({ geo: rg, x, y, z, ry: 0, mat });
    list.push({ geo: eaveGeo(w, d, opt, th), x, y, z, ry: 0, mat: 'soffitC' });
    const sg = roofGeo(w, d, h, opt); delete sg.userData.rf; list.push({ geo: sg, x, y: y - th, z, ry: 0, mat: 'soffitC' });
    list.push({ geo: eaveGeo(w + 0.04, d + 0.04, opt, 0.1, 0.03), x, y, z, ry: 0, mat: 'goldD' });
  }
  // 지붕 마감 (2026-12-13 태현님 요청: 건물 마감 정리) — roofGeo 지붕마다 자동으로
  // ① 추녀마루(네 모서리 이음선을 덮는 기와 마루, 끝은 살짝 들림) ② 용마루 + 양 끝 막음 ③ 처마 두께 띠 + 단청 밑면 + 금선 (roofT5처럼, 이미 있으면 건너뜀)
  // 같은 재질끼리 roofOf에서 한 메시로 합쳐지므로 메시 수는 재질당 1개만 늘어남
  function roofTrimParts(rf) {
    const { w, d, h, rl, lift, tMax } = rf, out = [];
    const k = Math.min(0.42, Math.max(0.09, Math.min(w, d) * 0.02));
    const yAt = (t, edge) => h * Math.pow(Math.max(0, t), 1.65) + lift * edge * Math.pow(1 - t, 2);
    { // ① ② 마루 (기와 마루 재질)
      const P = [], N = [], U = [];
      const quad = (a, b, c, e, hint, ua = 0, ub = 1) => {
        const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]]; const L = Math.hypot(...n) || 1; n = n.map((q) => q / L);
        let tri = [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [e, 0, 1]];
        if (n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0) { n = n.map((q) => -q); tri = [tri[0], tri[2], tri[1], tri[3], tri[5], tri[4]]; }
        for (const [p, s, v] of tri) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); U.push(ua + (ub - ua) * s, v * 0.25); }
      };
      // 단면이 사각인 마루: pts = 가운데 선 [x, y, z], wd = 너비, ht = 높이 (35%는 지붕 속에 묻힘)
      const tube = (pts, wd, ht, caps) => {
        const sec = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let sx = -(b[2] - a[2]), sz = b[0] - a[0]; const L = Math.hypot(sx, sz) || 1; sx /= L; sz /= L;
          const y0 = p[1] - ht * 0.35, y1 = p[1] + ht * 0.65; return { lt: [p[0] - sx * wd / 2, y1, p[2] - sz * wd / 2], rt: [p[0] + sx * wd / 2, y1, p[2] + sz * wd / 2], lb: [p[0] - sx * wd / 2, y0, p[2] - sz * wd / 2], rb: [p[0] + sx * wd / 2, y0, p[2] + sz * wd / 2], s: [sx, 0, sz] }; });
        let acc = 0;
        for (let i = 0; i < sec.length - 1; i++) { const A = sec[i], B = sec[i + 1], ln = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]), u0 = acc / 0.45, u1 = (acc += ln) / 0.45;
          quad(A.lt, B.lt, B.rt, A.rt, [0, 1, 0], u0, u1); quad(A.lb, B.lb, B.lt, A.lt, A.s.map((q) => -q), u0, u1); quad(A.rt, B.rt, B.rb, A.rb, A.s, u0, u1); }
        const cap = (S, dir) => quad(S.lb, S.rb, S.rt, S.lt, dir);
        if (caps[0]) { const a = pts[0], b = pts[1]; cap(sec[0], [a[0] - b[0], a[1] - b[1], a[2] - b[2]]); }
        if (caps[1]) { const n = pts.length, a = pts[n - 1], b = pts[n - 2]; cap(sec[n - 1], [a[0] - b[0], a[1] - b[1], a[2] - b[2]]); }
      };
      const tm = Math.min(1, tMax);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const e = [sx * w / 2, sz * d / 2], r = [sx * rl / 2, 0], pts = [];
        const ts = [-0.03, -0.01, 0.02, 0.06, 0.11, 0.17, 0.24]; for (let i = 1; i <= 8; i++) ts.push(0.24 + (tm - 0.24) * (i / 8)); // 끝 쪽을 촘촘히 → 부드럽게 들린 추녀
        for (const t of ts) pts.push([e[0] + (r[0] - e[0]) * t, yAt(t, 1) + (t < 0.24 ? k * 1.0 * Math.pow(1 - Math.max(0, t) / 0.24, 2) : 0), e[1] + (r[1] - e[1]) * t]);
        tube(pts, k * 1.5, k * 1.35, [true, tm < 0.98]);
      }
      if (tMax > 0.98 && !rf.noRidge) {
        if (rl > 0.05) { tube([[-rl / 2 - k * 0.8, h, 0], [rl / 2 + k * 0.8, h, 0]], k * 1.9, k * 2.3, [true, true]);
          for (const s of [-1, 1]) tube([[s * (rl / 2 + k * 0.3), h - k * 0.4, 0], [s * (rl / 2 + k * 0.55), h + k * 2.4, 0]], k * 2.1, k * 1.6, [true, true]); } // 양 끝 막음(치문 자리)
        else tube([[0, h - k, 0], [0, h + k * 1.6, 0]], k * 2.2, k * 2.2, [true, true]); // 꼭대기 막음
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      out.push([g, 'ridge']);
    }
    if (!rf.eave) { // ③ 처마 두께 + 단청 밑면 + 금선
      const th = Math.min(0.4, Math.max(0.1, Math.min(w, d) * 0.026)), o = { lift };
      out.push([eaveGeo(w, d, o, th), 'soffitC']);
      const sg = roofGeo(w, d, h, { ridge: rl, lift, tMax: Math.min(tMax, 0.5), seg: 3 }); delete sg.userData.rf; sg.translate(0, -th, 0); out.push([sg, 'soffitC']);
      out.push([eaveGeo(w + 0.04, d + 0.04, o, Math.min(0.1, th * 0.45), 0.03), 'goldD']);
    }
    return out;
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
      let fs = h * 0.42; g.font = `800 ${fs}px ${fst()}`; while (g.measureText(txt).width > w * 0.84 && fs > 18) { fs -= 2; g.font = `800 ${fs}px ${fst()}`; }
      g.fillStyle = '#f6d58a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,120,.6)'; g.shadowBlur = h * 0.06; g.fillText(txt, w / 2, h / 2 + h * 0.02);
    });
  }
  function plaque(parent, textArr, x, y, z, ry, w, opt = {}) {
    const tx = plaqueTex(textArr, opt); LANG_REDRAW.push(tx.userData.redraw);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * (opt.h || 256) / (opt.w || 1024)), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); // 벽에 붙은 현판: 깊이를 살짝 앞으로 (깜빡임 방지)
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  }
  // 나무 병풍 그림 (노을 산 + 성벽, 글자 없음)
  function screenTex() {
    return canvasTex(1024, 512, (g, w, h) => {
      const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#f3c48e'); sk.addColorStop(0.55, '#f7dcb4'); sk.addColorStop(1, '#efe3cc'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(222,96,60,.85)'; g.beginPath(); g.arc(w * 0.72, h * 0.3, h * 0.09, 0, Math.PI * 2); g.fill();
      const ridge = (y0, amp, col, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 - Math.abs(Math.sin(x * 0.006 + seed)) * amp - Math.sin(x * 0.021 + seed * 2) * amp * 0.25); g.lineTo(w, h); g.fill(); };
      ridge(h * 0.62, h * 0.22, 'rgba(120,130,150,.55)', 1); ridge(h * 0.74, h * 0.2, 'rgba(70,96,90,.75)', 2.5); ridge(h * 0.9, h * 0.16, 'rgba(40,64,50,.92)', 4);
      g.strokeStyle = '#8a6a4a'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h * 0.74 - Math.abs(Math.sin(x * 0.006 + 2.5)) * h * 0.2 - Math.sin(x * 0.021 + 5) * h * 0.05 + 6; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
      for (let x = 60; x < w; x += 170) { const y = h * 0.74 - Math.abs(Math.sin(x * 0.006 + 2.5)) * h * 0.2 - Math.sin(x * 0.021 + 5) * h * 0.05; g.fillStyle = '#7a5a3e'; g.fillRect(x - 10, y - 16, 20, 18); g.fillStyle = '#ffb05a'; g.fillRect(x - 3, y - 11, 6, 6); }
      g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    });
  }
  const woodB = new GB(1.4), marbleB = new GB(1.6), plasterB = new GB(2.2), granB = new GB(4.8), earthB = new GB(2.4), tileYB = new GB(1.1), tileBB = new GB(1.1), dancB = new GB(4), latB = new GB(2.2), ironB = new GB(1), concB = new GB(3), bundB = new GB(1);
  const showSlots = [];
  let burnerMesh = null;
  const pavInfo = {};
  // 정자(안내데스크 · 추억 공방). ry = 돌림 (앞 = 지역 -z). 지역 좌표 → 세계 좌표 L()
  let pavLatM = null; // 바깥 건물 격자창 재질 (안내데스크 · 공방 공용)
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
    for (const x of colX) for (const z of colZ) { bx(redB, x, z, tX, 0.3, 0.3, ch, Y + b); bx(goldB, x, z, tX, 0.42, 0.42, 0.14, Y + b); const [wx, wz] = L(x, z); circ(wx, wz, 0.24, top + 0.4); }
    for (const z of colZ) { bx(redB, 0, z, tX, pw - 0.2, 0.26, 0.42, top - 0.42); bx(dancB, 0, z, tX, pw - 0.16, 0.34, 0.2, top - 0.62); bx(goldB, 0, z, tX, pw - 0.24, 0.38, 0.08, top - 0.5); } // 단청 띠 앞면이 기둥 앞면(같은 자리)보다 2cm 앞으로 // 끝면이 같은 자리에 겹쳐 깜빡이지 않게 길이 2cm씩 엇갈림 (2026-12-13)
    for (const x of [colX[0], colX[3]]) bx(redB, x, 0, tZ, pd - 0.2, 0.26, 0.42, top - 0.42);
    // 처마 밑 마감 (2026-12-13): 검은 판 대신 기둥머리 금 받침 + 단청 평방(지붕 밑면까지 올라가 벽-지붕 틈을 막음) + 두공 줄
    for (const x of colX) for (const z of colZ) bx(goldB, x, z, tX, 0.38, 0.38, 0.1, top - 0.1);
    for (const z of colZ) bx(dancB, 0, z, tX, pw + 0.34, 0.34, 0.56, top);
    for (const x of [colX[0], colX[3]]) bx(dancB, x, 0, tZ, pd - 0.32, 0.34, 0.74, top); // 앞 평방 안쪽에서 끝나게 (겹친 면 깜빡임 방지)
    { const brk = (lx, lz, t, len) => { const n = Math.max(2, Math.round(len / 0.6)); for (let i = 0; i <= n; i++) { const u = -len / 2 + (len * i) / n; const [px, pz] = t === tX ? [lx + u, lz] : [lx, lz + u];
        bx(goldB, px, pz, t, 0.16, 0.5, 0.06, top + 0.12); bx(redB, px, pz, t, 0.12, 0.46, 0.12, top + 0.18); bx(goldB, px, pz, t, 0.22, 0.44, 0.05, top + 0.3); } };
      for (const z of colZ) brk(0, z, tX, pw - 0.1); for (const x of [colX[0], colX[3]]) brk(x, 0, tZ, pd - 0.9); }
    roofParts.push({ geo: roofGeo(pw + 2.8, pd + 2.6, 2.7, { ridge: pw - pd + 1.6, lift: 0.75 }), x: cx, y: top + 0.25, z: cz, ry, mat: 'roofG' });
    obsL(-pw / 2 - 1.4, pw / 2 + 1.4, -pd / 2 - 1.3, pd / 2 + 1.3, 1e9, top - 0.2);
    plaque(G, TXT[kind], 0, b + ch - 0.05 - 0.38, -pd / 2 + 0.08, Math.PI, 2.6, { w: 1024, h: 300, bg: kind === 'desk' ? '#2a2350' : '#3d1d1a' });
    const hitBox = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); G.add(m); pickables.push({ mesh: m, kind }); };
    // (2026-12-13 태현님 요청) 들어가는 건물: 열린 칸을 붉은 판벽 + 빛 비치는 격자창으로 막고, 앞 가운데 칸에 붉은 두 짝 문(금 문못).
    // 직원 · 카운터 · 진열장은 실내(enterRoom)로 옮김. 건물을 누르거나 앞 버튼(들어가기)을 누르면 실내로
    if (!pavLatM) { const lt = canvasTex(256, 384, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, h * 0.7); gr.addColorStop(0, '#fff1cf'); gr.addColorStop(1, '#f0c27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5a1a14'; g.lineWidth = 7; for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.lineWidth = 5; for (let x = 16; x < w; x += 64) for (let y = 16; y < h; y += 64) { g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 16, y); g.lineTo(x + 32, y + 16); g.lineTo(x + 16, y + 32); g.closePath(); g.stroke(); }
    }); pavLatM = new T.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.8 }); }
    const yW0 = b + 0.95, yW1 = top - 0.42 - 0.3, wh = yW1 - yW0;
    const winPlane = (len, x, z, ry2) => { const m = new T.Mesh(new T.PlaneGeometry(len, wh), pavLatM); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.85, uv.getY(i) * wh / 1.3); m.position.set(x, yW0 + wh / 2, z); m.rotation.y = ry2; G.add(m); };
    const bay = (lx, lz, along, len) => { // 기둥 사이 한 칸: 아래 판벽 + 금 띠 + 격자창(안팎) + 위 판
      const t = along === 'x' ? tX : tZ;
      bx(redB, lx, lz, t, len, 0.16, 0.9, Y + b); bx(goldB, lx, lz, t, len, 0.22, 0.05, Y + b + 0.9); bx(redB, lx, lz, t, len, 0.16, top - 0.42 - yW1, yW1); bx(goldB, lx, lz, t, len, 0.2, 0.04, yW1);
      for (const s of [-1, 1]) { if (along === 'x') winPlane(len, lx, lz + s * 0.06, s > 0 ? 0 : Math.PI); else winPlane(len, lx + s * 0.06, lz, s > 0 ? Math.PI / 2 : -Math.PI / 2); }
    };
    const fz = colZ[0], bz2 = colZ[1], gap = (a, c) => (c - a) - 0.3;
    bay((colX[0] + colX[1]) / 2, fz, 'x', gap(colX[0], colX[1])); bay((colX[2] + colX[3]) / 2, fz, 'x', gap(colX[2], colX[3]));
    for (let i = 0; i < 3; i++) bay((colX[i] + colX[i + 1]) / 2, bz2, 'x', gap(colX[i], colX[i + 1]));
    for (const x of [colX[0], colX[3]]) bay(x, 0, 'z', gap(colZ[0], colZ[1]));
    { // 앞 가운데: 두 짝 문 + 위 격자 + 금 문틀 + 문 위 작은 등롱
      const dw = gap(colX[1], colX[2]), leaf = 1.0, dh = 2.45;
      bx(redB, 0, fz, tX, dw, 0.16, top - 0.42 - (b + dh), Y + b + dh); bx(goldB, 0, fz, tX, dw, 0.22, 0.06, Y + b + dh);
      for (const s of [-1, 1]) bx(redB, s * (leaf + (dw / 2 - leaf) / 2), fz, tX, dw / 2 - leaf, 0.16, dh, Y + b);
      for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(leaf - 0.04, dh - 0.02, 0.1), M.red); m.position.set(s * leaf / 2, b + dh / 2, fz - 0.02); G.add(m);
        const lp = new T.Mesh(new T.PlaneGeometry(leaf - 0.24, 0.8), pavLatM); lp.position.set(s * leaf / 2, b + dh - 0.62, fz - 0.1); // 문짝 앞면에서 3cm 띄움 (깜빡임 방지) lp.rotation.y = Math.PI; G.add(lp);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const st = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), M.gold); st.position.set(s * leaf / 2 + (j - 1) * 0.24, b + 0.35 + i * 0.36, fz - 0.08); G.add(st); }
        const rg = new T.Mesh(new T.TorusGeometry(0.075, 0.016, 8, 20), M.gold); rg.position.set(s * 0.14, b + 1.25, fz - 0.09); G.add(rg); }
      const yd = Y + b + dh * 0.62;
      for (const s of [-1, 1]) { const [x, z] = L(s * (dw / 2 + 0.45), fz - 0.55); lanternPts.push({ x, y: yd + 0.6, z, s: 0.42 }); glowPts.push(x, yd + 0.6, z); }
    }
    obsL(-pw / 2 + 0.05, pw / 2 - 0.05, -pd / 2 + 0.12, pd / 2 - 0.05, top + 0.6);
    hitBox(pw - 0.2, ch, pd - 0.3, 0, b + ch / 2, 0);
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
    // 처마 밑 (2026-12-13): 검은 돌판 대신 단청 평방 + 금 · 붉은 두공 줄 (덩어리처럼 보이지 않게)
    dancB.box([cx, 0, cz], t0, w + 0.9, d + 0.9, 0.3, y0 + ch);
    { const yb = y0 + ch + 0.04, row = (ax, az, bx2, bz2, nx2, nz2) => { const L = Math.hypot(bx2 - ax, bz2 - az), n = Math.max(2, Math.round(L / 0.75)), tt = [(bx2 - ax) / L, (bz2 - az) / L];
        for (let i = 0; i <= n; i++) { const px = ax + (bx2 - ax) * i / n + nx2 * 0.02, pz = az + (bz2 - az) * i / n + nz2 * 0.02; goldB.box([px, 0, pz], tt, 0.2, 0.42, 0.07, yb); redB.box([px, 0, pz], tt, 0.14, 0.36, 0.12, yb + 0.07); goldB.box([px, 0, pz], tt, 0.26, 0.3, 0.06, yb + 0.19); } };
      const hx = (w + 0.9) / 2, hz = (d + 0.9) / 2; row(cx - hx, cz - hz, cx + hx, cz - hz, 0, -1); row(cx - hx, cz + hz, cx + hx, cz + hz, 0, 1); row(cx - hx, cz - hz, cx - hx, cz + hz, -1, 0); row(cx + hx, cz - hz, cx + hx, cz + hz, 1, 0); }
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
    for (let i = roofParts.length - 1; i >= Math.max(0, roofParts.length - 6); i--) { const r = roofParts[i], rf = r.geo.userData?.rf; if (rf && Math.abs(r.x - cx) < 0.5 && Math.abs(r.z - cz) < 0.5) { rf.noRidge = true; break; } } // 자동 용마루와 겹쳐 깜빡이지 않게
    B.box([cx, 0, cz], t, Math.max(0.6, len), 0.55, 0.55, y - 0.25);
    for (const s of [-1, 1]) { const x = cx + t[0] * s * len / 2, z = cz + t[1] * s * len / 2; B.box([x, 0, z], t, 0.7, 0.6, 1.5, y - 0.1); B.box([x - t[0] * s * 0.3, 0, z - t[1] * s * 0.3], t, 0.5, 0.5, 0.6, y + 1.3); }
  }
  // 팔각/둥근 정자 (2026-12-12 고급화): n각 기단 + 계단 · 둥근 기둥과 주춧돌 · 미인고(등받이 의자) · 낙양 창살 · 단청 띠 · 모서리 들린 지붕 + 노란 용마루 + 보주 · 안쪽 등
  function roundPavilion(x, z, r, ch, y0, o = {}) {
    const n = o.n || 8, t0 = [1, 0], door = o.door ?? 0, ang = (k) => (k / n) * Math.PI * 2, cp = (k, rr = r) => [x + Math.cos(ang(k)) * rr, z + Math.sin(ang(k)) * rr];
    let dk = 0, best = 9; for (let k = 0; k < n; k++) { const m = ((k + 0.5) / n) * Math.PI * 2, dd = Math.abs(Math.atan2(Math.sin(m - door), Math.cos(m - door))); if (dd < best) { best = dd; dk = k; } }
    // 기단 (n각, 금빛 테두리)
    const ap = r + 0.75, R = ap / Math.cos(Math.PI / n);
    { const pl = meshAdd(new T.CylinderGeometry(R, R + 0.1, 0.32, n), M.marble, x, y0 - 0.16, z); pl.rotation.y = Math.PI / 2 - Math.PI / n; pl.name = 't5-pav-base';
      const rim = meshAdd(new T.CylinderGeometry(R + 0.02, R + 0.02, 0.05, n, 1, true), M.gold, x, y0 - 0.03, z, scene, false); rim.rotation.y = Math.PI / 2 - Math.PI / n; }
    if (y0 > 0.15) { const m = ((dk + 0.5) / n) * Math.PI * 2, tx = [-Math.sin(m), Math.cos(m)]; for (const [dd, hh] of [[ap + 0.25, y0 * 0.62], [ap + 0.6, y0 * 0.3]]) marbleB.box([x + Math.cos(m) * dd, 0, z + Math.sin(m) * dd], tx, 1.5, 0.4, hh, 0); }
    // 둥근 기둥 + 주춧돌
    { const cols = [], bases = [];
      for (let k = 0; k < n; k++) { const [px, pz] = cp(k), g = new T.CylinderGeometry(0.15, 0.18, ch, 12); g.translate(px - x, ch / 2, pz - z); cols.push(g); const b = new T.CylinderGeometry(0.25, 0.28, 0.14, 12); b.translate(px - x, 0.07, pz - z); bases.push(b); circ(px, pz, 0.24, y0 + ch); }
      meshAdd(mergeUV(cols), M.red, x, y0, z).name = 't5-pav-cols'; meshAdd(mergeUV(bases), M.marble, x, y0, z); }
    // 단청 띠 + 낙양 창살 + 미인고
    const band = new T.Mesh(new T.CylinderGeometry(r + 0.17, r + 0.17, 0.55, n, 1, true), danMat(n * 2)); band.position.set(x, y0 + ch - 0.3, z); band.rotation.y = Math.PI / 2 - Math.PI / n; scene.add(band);
    for (let k = 0; k < n; k++) {
      const [ax, az] = cp(k), [bx, bz] = cp(k + 1), L = Math.hypot(bx - ax, bz - az), tx = [(bx - ax) / L, (bz - az) / L], sh = 0.17 / L;
      fretQuad(ax + (bx - ax) * sh, az + (bz - az) * sh, bx - (bx - ax) * sh, bz - (bz - az) * sh, y0 + ch - 1.0, y0 + ch - 0.56);
      if (k === dk) continue;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, ox = (mx - x) / Math.hypot(mx - x, mz - z), oz = (mz - z) / Math.hypot(mx - x, mz - z), sl = L - 0.36;
      redB.box([mx - ox * 0.1, 0, mz - oz * 0.1], tx, sl, 0.36, 0.07, y0 + 0.42);
      redB.box([mx - ox * 0.12, 0, mz - oz * 0.12], tx, sl, 0.05, 0.3, y0 + 0.1);
      redB.box([mx + ox * 0.12, 0, mz + oz * 0.12], tx, sl, 0.07, 0.07, y0 + 0.86);
      const nb = Math.max(2, Math.round(sl / 0.26)); for (let j = 0; j <= nb; j++) { const f = j / nb - 0.5; redB.box([mx + tx[0] * sl * f + ox * 0.12, 0, mz + tx[1] * sl * f + oz * 0.12], tx, 0.045, 0.045, 0.38, y0 + 0.49); }
    }
    // 지붕: 처마 앞면(단청) · 안쪽 서까래면 · 기와 · 용마루 · 보주
    const rr = r + (o.over || 1.4), rh = o.h || r * 0.9, lift = rr * 0.2, top = y0 + ch, mat = M[o.mat || 'roofG'];
    const rf = cornerRoof(rr, rh, n, lift);
    meshAdd(rf, mat, x, top, z).name = 't5-pav-roof';
    meshAdd(rf, spSoffit(), x, top - 0.13, z, scene, false);
    meshAdd(cornerEave(rr, n, lift, 0.16), spSoffit(), x, top, z, scene, false);
    meshAdd(cornerRidges(rf, Math.max(0.035, rr * 0.024)), M.tileY || M.gold, x, top, z);
    meshAdd(finialGeo(Math.max(0.5, r * 0.36)), M.gold, x, top + rh - 0.08, z);
    lanternPts.push({ x, y: top - 0.55, z, s: Math.min(0.75, r * 0.3) }); glowPts.push(x, top - 0.6, z);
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
    // 2026-12-13 마감: 물가 판석 · 대리석 테를 토막(구간마다 따로 + 늘려 겹침)이 아니라 꼭짓점 연귀(miter)로 이은 하나의 띠로 →
    // 바깥 끝선 톱니 · 테 토막 사이 쐐기 틈 · 겹친 판석(깜빡임) 없앰. 테 윗모서리는 살짝 둥글게(모따기 2cm)
    const NP = pts.length, segN = [], mit = [];
    for (let i = 0; i < NP; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % NP], L = Math.hypot(x1 - x0, z1 - z0) || 1; segN.push([((z1 - z0) / L) * sgn, (-(x1 - x0) / L) * sgn]); }
    for (let i = 0; i < NP; i++) { const a = segN[(i - 1 + NP) % NP], b = segN[i]; let mx = a[0] + b[0], mz = a[1] + b[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml; const k = 1 / Math.max(0.6, mx * b[0] + mz * b[1]); mit.push([mx * k, mz * k]); }
    const off = (i, w) => [pts[i % NP][0] + mit[i % NP][0] * w, pts[i % NP][1] + mit[i % NP][1] * w];
    const cw = 0.36, ch = 0.28, bv = 0.02;
    for (let i = 0; i < NP; i++) {
      const j = (i + 1) % NP, [x0, z0] = pts[i], [x1, z1] = pts[j], [ox, oz] = segN[i];
      stoneB.quad([x0, lvl - depth, z0], [x1, lvl - depth, z1], [x1, 0.04, z1], [x0, 0.04, z0], [-ox, 0, -oz]);
      const [a0x, a0z] = off(i, 0), [a1x, a1z] = off(j, 0), [b0x, b0z] = off(i, rim), [b1x, b1z] = off(j, rim);
      (o.rimB || granB).quad([a0x, 0.035, a0z], [a1x, 0.035, a1z], [b1x, 0.035, b1z], [b0x, 0.035, b0z], [0, 1, 0]);
      (o.rimB || granB).quad([b0x, -0.03, b0z], [b1x, -0.03, b1z], [b1x, 0.035, b1z], [b0x, 0.035, b0z], [ox, 0, oz]); // 판석 바깥 끝 옆면 (잔디 위에 얇게 떠 보이지 않게)
      if (o.curb !== false) {
        const P = (k, w, y) => { const [x, z] = off(k, w); return [x, y, z]; };
        marbleB.quad(P(i, 0, 0.04), P(j, 0, 0.04), P(j, 0, ch - bv), P(i, 0, ch - bv), [-ox, 0, -oz]); // 물 쪽 면 (아래 돌벽에 이어짐)
        marbleB.quad(P(i, 0, ch - bv), P(j, 0, ch - bv), P(j, bv, ch), P(i, bv, ch), [-ox, 1, -oz]);
        marbleB.quad(P(i, bv, ch), P(j, bv, ch), P(j, cw - bv, ch), P(i, cw - bv, ch), [0, 1, 0]); // 윗면
        marbleB.quad(P(i, cw - bv, ch), P(j, cw - bv, ch), P(j, cw, ch - bv), P(i, cw, ch - bv), [ox, 1, oz]);
        marbleB.quad(P(i, cw, ch - bv), P(j, cw, ch - bv), P(j, cw, 0.035), P(i, cw, 0.035), [ox, 0, oz]); // 바깥 면 (판석 위에 앉음)
      }
    }
    for (const [ix, iz, ir] of o.isl || []) {
      // 2026-12-13 마감: 섬 돌벽 위끝이 판석 테(0.04)보다 1cm 솟고 · 풀 원판 가장자리가 테 밑에서 삼각형으로 비치던 것 → 돌벽은 테 바로 아래(0.03)까지, 풀 원판은 테 안쪽까지만, 테 바깥 끝에 옆면(두께) 추가
      const cg = new T.CylinderGeometry(ir, ir, depth + 0.48, 40, 1, true); const cm = meshAdd(cg, M.stone, ix, lvl - depth + (depth + 0.48) / 2, iz, scene, false); void cm;
      { const eg = new T.CylinderGeometry(ir + 0.05, ir + 0.05, 0.07, 40, 1, true); const ua = eg.attributes.uv; for (let k = 0; k < ua.count; k++) ua.setXY(k, ua.getX(k) * (Math.PI * 2 * (ir + 0.05)) / 4.8, ua.getY(k) * 0.07 / 4.8); meshAdd(eg, M.granite, ix, 0.005, iz, scene, false); }
      const top = new T.CircleGeometry(ir - 1.2, 40); top.rotateX(-Math.PI / 2); meshAdd(top, terrainMat || (terrainMat = terrainMaterial(true)), ix, 0.0, iz, scene, false).geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(top.attributes.position.count).fill(0).flatMap(() => [0.36, 0.46, 0.22]), 3));
      const rg = new T.RingGeometry(ir - 1.3, ir + 0.05, 40); rg.rotateX(-Math.PI / 2); const uv = rg.attributes.uv, ps = rg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 4.8, ps.getZ(i) / 4.8); meshAdd(rg, M.granite, ix, 0.04, iz, scene, false);
    }
    return addWater({ pts, isl: o.isl, y: lvl });
  }
  // 이름판: 작은 패루(牌樓) (2026-12-22 태현님 요청 '테마마다 표지판을 그 테마만의 분위기로 고급스럽게')
  //  흰 대리석 받침 · 붉은 칠 둥근 기둥(금 띠) · 채색 들보 · 두공 받침 · 황금 유리기와 지붕(자동 용마루), 판은 자금성 편액처럼 남색 바탕 + 금 회문(回紋) 테 + 금 글자
  //  기둥 · 들보 · 받침 · 금 띠는 테마 공용 묶음(redB · marbleB · dancB · goldB), 지붕은 roofParts 라 그리기 수가 늘지 않음. 판은 앞뒤 한 덩어리 · 글자 그림 1장(예전 2장)
  function signBoardTex(textArr) {
    return canvasTex(1024, 300, (g, w, h) => {
      const txt = textArr[langIdx()] || textArr[0], B = 12, F = 30, S = F - 6;
      g.fillStyle = '#7e1a12'; g.fillRect(0, 0, w, h); // 붉은 칠 바깥 테
      const gold = g.createLinearGradient(0, 0, 0, h); gold.addColorStop(0, '#f6dc8c'); gold.addColorStop(0.5, '#d4a347'); gold.addColorStop(1, '#a87a2c');
      g.fillStyle = gold; g.fillRect(B, B, w - B * 2, h - B * 2);
      // 금 띠에 회문(回紋)
      g.strokeStyle = 'rgba(105,62,18,.85)'; g.lineWidth = 2.4;
      const fret = (x0, y0) => { g.beginPath(); g.moveTo(x0 + S * 0.15, y0 + S * 0.85); g.lineTo(x0 + S * 0.15, y0 + S * 0.15); g.lineTo(x0 + S * 0.85, y0 + S * 0.15); g.lineTo(x0 + S * 0.85, y0 + S * 0.85); g.lineTo(x0 + S * 0.4, y0 + S * 0.85); g.lineTo(x0 + S * 0.4, y0 + S * 0.4); g.lineTo(x0 + S * 0.62, y0 + S * 0.4); g.lineTo(x0 + S * 0.62, y0 + S * 0.62); g.stroke(); };
      for (let xx = B + 3; xx + S <= w - B - 3; xx += S) { fret(xx, B + 3); fret(xx, h - B - 3 - S); }
      for (let yy = B + 3 + S; yy + S <= h - B - 3 - S; yy += S) { fret(B + 3, yy); fret(w - B - 3 - S, yy); }
      // 남색 편액 바탕 + 안쪽 금 줄 + 네 귀 금 꽃
      const X1 = B + F, bg = g.createLinearGradient(0, X1, 0, h - X1); bg.addColorStop(0, '#1e3c7c'); bg.addColorStop(1, '#0f214c'); g.fillStyle = bg; g.fillRect(X1, X1, w - X1 * 2, h - X1 * 2);
      g.strokeStyle = '#f0cf7a'; g.lineWidth = 3; g.strokeRect(X1 + 7, X1 + 7, w - (X1 + 7) * 2, h - (X1 + 7) * 2);
      g.fillStyle = '#f0cf7a'; for (const [cx, cy] of [[X1 + 24, X1 + 24], [w - X1 - 24, X1 + 24], [X1 + 24, h - X1 - 24], [w - X1 - 24, h - X1 - 24]]) for (let p = 0; p < 4; p++) { const a = (p * Math.PI) / 2; g.beginPath(); g.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 6, 3, a, 0, 7); g.fill(); }
      // 금 글자 (아래 그림자 · 위 밝은 금)
      const fam = '"Noto Serif SC", "Noto Serif KR", "Nanum Myeongjo", "Noto Serif JP", "SimSun", serif', maxW = w - (X1 + 50) * 2;
      let fs = h * 0.42; g.font = '800 ' + fs + 'px ' + fam; while (g.measureText(txt).width > maxW && fs > 18) { fs -= 2; g.font = '800 ' + fs + 'px ' + fam; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(txt, w / 2 + 3, h / 2 + 6);
      const tg = g.createLinearGradient(0, h / 2 - fs / 2, 0, h / 2 + fs / 2); tg.addColorStop(0, '#fff2c4'); tg.addColorStop(0.5, '#efc867'); tg.addColorStop(1, '#c08c34'); g.fillStyle = tg; g.fillText(txt, w / 2, h / 2 + 3);
    });
  }
  function signPost(x, z, ry, key) {
    if (XF.on) { XF.signs.push([x, z, ry, key]); return; }
    const t = [Math.cos(ry), -Math.sin(ry)], BW = 2.6, BH = BW * 300 / 1024, BY = 2.2, PX = 1.42, y0 = BY - BH / 2, y1 = BY + BH / 2;
    const at = (a) => [x + t[0] * a, 0, z + t[1] * a];
    const col = (B, cx, cz, r, h, yb, n = 16) => { for (let i = 0; i < n; i++) { const a0 = (2 * Math.PI * i) / n, a1 = (2 * Math.PI * (i + 1)) / n, am = (a0 + a1) / 2, p0 = [Math.cos(a0) * r, Math.sin(a0) * r], p1 = [Math.cos(a1) * r, Math.sin(a1) * r]; B.quad([cx + p0[0], yb, cz + p0[1]], [cx + p1[0], yb, cz + p1[1]], [cx + p1[0], yb + h, cz + p1[1]], [cx + p0[0], yb + h, cz + p0[1]], [Math.cos(am), 0, Math.sin(am)]); B.tri3([cx, yb + h, cz], [cx + p0[0], yb + h, cz + p0[1]], [cx + p1[0], yb + h, cz + p1[1]], [0, 1, 0]); } };
    // 흰 대리석 받침 · 붉은 칠 둥근 기둥 · 금 띠 3줄
    for (const s of [-1, 1]) {
      const c = at(s * PX);
      marbleB.box(c, t, 0.44, 0.44, 0.3, 0); col(marbleB, c[0], c[2], 0.16, 0.08, 0.3);
      col(redB, c[0], c[2], 0.105, 2.86, 0.38);
      for (const yy of [0.38, 1.3, y1 + 0.02]) col(goldB, c[0], c[2], 0.122, 0.06, yy);
    }
    // 판 뒤 붉은 칠 판 · 아래 들보(금 줄) · 위 채색 들보(금 줄) · 두공 받침 5개
    redB.box(at(0), t, BW + 0.16, 0.1, BH + 0.16, y0 - 0.08);
    redB.box(at(0), t, PX * 2, 0.16, 0.14, y0 - 0.3); goldB.box(at(0), t, PX * 2, 0.17, 0.03, y0 - 0.2);
    dancB.box(at(0), t, PX * 2 + 0.5, 0.22, 0.24, y1 + 0.08); goldB.box(at(0), t, PX * 2 + 0.5, 0.23, 0.03, y1 + 0.32);
    for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) { redB.box(at(a), t, 0.16, 0.26, 0.1, y1 + 0.35); goldB.box(at(a), t, 0.24, 0.32, 0.05, y1 + 0.45); }
    // 황금 유리기와 지붕 (자동 용마루)
    roofParts.push({ geo: roofGeo(PX * 2 + 1.3, 1.25, 0.5, { lift: 0.2, seg: 3 }), x, y: y1 + 0.5, z, ry, mat: 'roofY' });
    // 판: 앞뒤 한 덩어리 (뒤에서도 글자가 바로 읽힘)
    const tx = signBoardTex(TXT2[key]); LANG_REDRAW.push(tx.userData.redraw);
    const fr = new T.PlaneGeometry(BW, BH).toNonIndexed(), bk = new T.PlaneGeometry(BW, BH).toNonIndexed(); fr.translate(0, 0, 0.056); bk.rotateY(Math.PI); bk.translate(0, 0, -0.056);
    const bg = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const A = fr.attributes[k].array, B = bk.attributes[k].array, C = new Float32Array(A.length + B.length); C.set(A); C.set(B, A.length); bg.setAttribute(k, new T.BufferAttribute(C, fr.attributes[k].itemSize)); }
    const bd = new T.Mesh(bg, new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.45, metalness: 0.1 }));
    bd.position.set(x, BY, z); bd.rotation.y = ry; bd.name = 't5-sign'; scene.add(bd);
    pickables.push({ mesh: bd, kind: 'info', key });
    circ(x - t[0] * PX, z - t[1] * PX, 0.24, 3); circ(x + t[0] * PX, z + t[1] * PX, 0.24, 3);
  }
  function infoBox(key, x, y, z, w, h, d) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); scene.add(m); pickables.push({ mesh: m, kind: 'info', key }); }
  // ================= 천안문 광장 =================

  // ---- 광장 화단 실사화 (2026-12-13): 회색 벽돌 테두리 + 바크 멀칭 흙 + 잎 덩어리 + 모란 · 작약 · 국화 (교차 카드, 절차 꽃잎 아틀라스 1장) ----
  // 꽃 · 잎은 종류별로 한 InstancedMesh (그리기 2번), 흙 · 테두리 각 1번. 그림자는 받기만. 멀리서는 1/3만 그림. 폰은 절반.
  function chinaBeds(beds) {
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, AT = mob ? 512 : 1024, CS = AT / 4;
    const R = (a, b) => a + Math.random() * (b - a);
    // 1) 꽃 · 잎 아틀라스 (4×4 칸): 위 · 옆 모습
    const atlas = canvasTex(AT, AT, (g) => {
      const S = CS / 256;
      const cell = (c, r, fn) => { g.save(); g.translate(c * CS, r * CS); g.scale(S, S); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); fn(); g.restore(); };
      const petal = (cx, cy, ang, len, wid, c0, c1, wav = 0.18) => { g.save(); g.translate(cx, cy); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -len); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
        g.bezierCurveTo(wid * 0.9, -len * 0.25, wid, -len * 0.8, wid * 0.45, -len * (0.98 - wav * Math.random()));
        g.quadraticCurveTo(wid * 0.2, -len * (1.02 + wav * 0.3), 0, -len * (0.94 - wav * Math.random() * 0.5)); g.quadraticCurveTo(-wid * 0.25, -len * 1.03, -wid * 0.45, -len * (0.97 - wav * Math.random()));
        g.bezierCurveTo(-wid, -len * 0.8, -wid * 0.9, -len * 0.25, 0, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.10)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -len * 0.1); g.lineTo(0, -len * 0.8); g.stroke(); g.restore(); };
      const rgb = (c, k, a = 1) => 'rgba(' + c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ',' + a + ')';
      // 모란 위 모습: 겹겹 주름 꽃잎 (바깥 밝게 → 안쪽 짙게) + 가운데 금빛 수술
      const peonyTop = (base, stamen) => { for (let l = 0; l < 6; l++) { const n = 7 + l * 2, rr = 118 * (1 - l * 0.15), k = 1.05 - l * 0.1; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + l * 0.37 + R(-0.12, 0.12); petal(128, 128, a, rr * R(0.86, 1.04), rr * 0.42, rgb(base, k * 0.62), rgb(base, k * 1.08)); } }
        if (stamen) { for (let i = 0; i < 60; i++) { const a = R(0, 6.28), d = R(0, 16); g.fillStyle = Math.random() < 0.6 ? '#f2c14a' : '#c98a26'; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, R(1.5, 3), 0, 6.28); g.fill(); } } };
      // 옆 모습: 줄기 + 잎 + 위에 납작한 꽃 덩어리 (카드 비율 보정: 가로로 넓게)
      const stem = (topY, leafN = 2, col = '#3f6a2c') => { g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 256); g.quadraticCurveTo(122, 160, 128, topY); g.stroke();
        for (let i = 0; i < leafN; i++) { const y = 230 - i * 45, s = i % 2 ? 1 : -1; g.save(); g.translate(126, y); g.rotate(s * R(0.9, 1.3)); const gr = g.createLinearGradient(0, 0, 0, -60); gr.addColorStop(0, '#2c4a20'); gr.addColorStop(1, '#5d8a3a'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(18, -30, 0, -62); g.quadraticCurveTo(-18, -30, 0, 0); g.fill(); g.restore(); } };
      const sideHead = (base, rw, rh, cy, lobes, cup) => { rw *= 1.04; rh *= 0.62;
        g.fillStyle = 'rgba(46,80,34,1)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * rw * 0.4, 100, rw * 0.3, 9, s * 0.5, 0, 6.28); g.fill(); }
        const yb = 92, yt = 42; for (let i = 0; i < 170; i++) { const a = R(-Math.PI, 0.25), d = Math.sqrt(R(0.08, 1)), x = 128 + Math.cos(a) * rw * d, y = yb + Math.sin(a) * (a > 0 ? 14 : (yb - yt)) * d, k = 0.6 + (1 - d) * 0.15 + (yb - y) / ((yb - yt) * 2.6);
          g.save(); g.translate(x, y); g.rotate(R(-0.25, 0.25)); const ry2 = R(4.5, 7.5), gr = g.createLinearGradient(0, -ry2, 0, ry2); gr.addColorStop(0, rgb(base, k * 1.12)); gr.addColorStop(1, rgb(base, k * 0.68)); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, R(13, 22), ry2, 0, 0, 6.28); g.fill(); g.restore(); }
        return;
         for (let l = 0; l < 4; l++) { const k = 0.7 + l * 0.12; for (let i = 0; i < lobes; i++) { const t = (i + 0.5) / lobes, x = 128 + (t - 0.5) * 2 * rw * (1 - l * 0.18), y = cy - l * rh * 0.22 + Math.abs(t - 0.5) * rh * (cup ? -0.4 : 0.5);
            g.fillStyle = rgb(base, k * R(0.9, 1.05)); g.beginPath(); g.ellipse(x, y, rw / lobes * 1.6, rh * 0.42, 0, 0, Math.PI * 2); g.fill(); } } };
      const PEONY_R = [176, 22, 42], PEONY_P = [236, 120, 160], PEONY_W = [244, 236, 228], JAK = [240, 150, 180], CH_Y = [250, 200, 50], CH_W = [242, 240, 226];
      cell(0, 0, () => peonyTop(PEONY_R, false)); cell(1, 0, () => { stem(70, 3); sideHead(PEONY_R, 96, 90, 52, 6, true); });
      cell(2, 0, () => peonyTop(PEONY_P, true)); cell(3, 0, () => { stem(70, 3); sideHead(PEONY_P, 96, 90, 52, 6, true); });
      cell(0, 1, () => peonyTop(PEONY_W, true)); cell(1, 1, () => { stem(70, 3); sideHead(PEONY_W, 96, 90, 52, 6, true); });
      // 작약: 바깥 넓은 꽃잎 고리 + 가운데 볼록한 꽃술 덩어리
      cell(2, 1, () => { for (let i = 0; i < 9; i++) petal(128, 128, (i / 9) * 6.28 + R(-0.1, 0.1), R(100, 116), 46, rgb(JAK, 0.7), rgb(JAK, 1.05), 0.1); for (let i = 0; i < 140; i++) { const a = R(0, 6.28), d = Math.sqrt(Math.random()) * 52; g.fillStyle = rgb([252, 214, 200], R(0.8, 1.05)); g.beginPath(); g.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, R(4, 8), R(2, 4), a, 0, 6.28); g.fill(); } });
      cell(3, 1, () => { stem(80, 2); sideHead(JAK, 84, 80, 58, 5, true); });
      // 국화: 가는 꽃잎 여러 겹 (가운데 짙게)
      const chrysTop = (base) => { for (let l = 0; l < 4; l++) { const n = 34 - l * 5, rr = 120 * (1 - l * 0.22); for (let i = 0; i < n; i++) petal(128, 128, (i / n) * 6.28 + l * 0.2 + R(-0.05, 0.05), rr * R(0.85, 1.0), 9, rgb(base, 0.72 - l * 0.05), rgb(base, 1.05 - l * 0.08), 0.05); } g.fillStyle = rgb(base, 0.6); g.beginPath(); g.arc(128, 128, 14, 0, 6.28); g.fill(); };
      const chrysSide = (base) => { stem(76, 4, '#3a5e2a'); for (let i = 0; i < 46; i++) { const a = R(-1.35, 1.35), L = R(40, 70); g.save(); g.translate(128, 64); g.rotate(a); g.fillStyle = rgb(base, R(0.75, 1.05)); g.beginPath(); g.ellipse(0, -L / 2, 5, L / 2, 0, 0, 6.28); g.fill(); g.restore(); } };
      cell(0, 2, () => chrysTop(CH_Y)); cell(1, 2, () => chrysSide(CH_Y)); cell(2, 2, () => chrysTop(CH_W)); cell(3, 2, () => chrysSide(CH_W));
      // 봉오리 · 시든 꽃 (옆 모습만)
      cell(0, 3, () => { stem(90, 2); g.fillStyle = '#4e7a34'; g.beginPath(); g.ellipse(128, 70, 26, 32, 0, 0, 6.28); g.fill(); g.fillStyle = '#d86a8a'; g.beginPath(); g.ellipse(128, 58, 16, 22, 0, 0, 6.28); g.fill(); for (const s of [-1, 1]) { g.fillStyle = '#5d8a3a'; g.beginPath(); g.moveTo(128, 96); g.quadraticCurveTo(128 + s * 34, 70, 128 + s * 10, 40); g.lineTo(128, 80); g.fill(); } });
      cell(1, 3, () => { g.strokeStyle = '#5a5a2c'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.quadraticCurveTo(140, 120, 175, 92); g.stroke(); for (let i = 0; i < 14; i++) { g.fillStyle = rgb([120, 70, 48], R(0.7, 1.1)); g.beginPath(); g.ellipse(175 + R(-20, 20), 100 + R(-6, 30), R(10, 20), R(6, 12), R(0, 3), 0, 6.28); g.fill(); } });
      // 잎: 모란 잎(세 갈래 겹잎) · 국화 잎(톱니 · 갈래)
      const leaf = (cx, cy, ang, L, W, c0, c1, teeth) => { g.save(); g.translate(cx, cy); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -L); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
        const N = teeth ? 7 : 1; for (let i = 1; i <= N; i++) { const t = i / N; g.quadraticCurveTo(W * Math.sin(t * Math.PI) * 1.15, -L * (t - 0.5 / N), W * Math.sin(t * Math.PI) * (teeth ? 0.7 : 1) * (t < 1 ? 1 : 0), -L * t); }
        for (let i = N; i >= 1; i--) { const t = (i - 1) / N; g.quadraticCurveTo(-W * Math.sin((t + 0.5 / N) * Math.PI) * 1.15, -L * (t + 0.5 / N), -W * Math.sin(t * Math.PI) * (teeth ? 0.7 : 1), -L * t); }
        g.fill(); g.strokeStyle = 'rgba(210,240,170,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.92); g.stroke(); g.restore(); };
      cell(2, 3, () => { g.strokeStyle = '#3c5e2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 110); g.stroke(); leaf(128, 128, 0, 118, 44, '#2c4a22', '#6b9a46'); leaf(128, 150, -0.7, 108, 40, '#2a4620', '#5f8e40'); leaf(128, 150, 0.7, 108, 40, '#2a4620', '#5f8e40'); leaf(128, 205, -1.15, 92, 36, '#253f1c', '#4f7c36'); leaf(128, 205, 1.15, 92, 36, '#253f1c', '#4f7c36'); leaf(128, 240, -1.4, 70, 28, '#223a1a', '#466f30'); leaf(128, 240, 1.4, 70, 28, '#223a1a', '#466f30'); });
      cell(3, 3, () => { g.strokeStyle = '#34542a'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 70); g.stroke(); for (let i = 0; i < 4; i++) { const y = 240 - i * 48; for (const s of [-1, 1]) leaf(128, y, s * R(0.7, 1.0), 70 - i * 6, 22, '#2a4a24', '#5a8648', true); } leaf(128, 74, 0, 64, 22, '#2e5026', '#628e4c', true); });
    }, 1, 1);
    atlas.wrapS = atlas.wrapT = T.ClampToEdgeWrapping; atlas.anisotropy = 4;
    // 2) 흙 (바크 멀칭 · 젖은 얼룩) · 회색 벽돌
    const soilTx = canvasTex(mob ? 256 : 512, mob ? 256 : 512, (g, w, h) => { g.fillStyle = '#33241a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const x = R(0, w), y = R(0, h), r = R(20, 70) * w / 512, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(16,10,6,0.55)'); gr.addColorStop(1, 'rgba(16,10,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
      for (let i = 0; i < 5200 * w / 512; i++) { const v = R(0.5, 1.4); g.fillStyle = 'rgba(' + Math.round(70 * v) + ',' + Math.round(50 * v) + ',' + Math.round(36 * v) + ',' + R(0.4, 0.9) + ')'; g.fillRect(R(0, w), R(0, h), R(1, 3) * w / 512, R(1, 3) * w / 512); }
      for (let i = 0; i < 900 * w / 512; i++) { g.save(); g.translate(R(0, w), R(0, h)); g.rotate(R(0, 3.14)); const v = R(0.6, 1.2); g.fillStyle = 'rgba(' + Math.round(112 * v) + ',' + Math.round(66 * v) + ',' + Math.round(40 * v) + ',0.9)'; g.fillRect(0, 0, R(5, 14) * w / 512, R(2, 4) * w / 512); g.restore(); } }, 1, 1);
    const brickTx = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#9a978f'; g.fillRect(0, 0, w, h); const bw = w / 4, bh = h / 2;
      for (let r = 0; r < 2; r++) for (let c = -1; c < 5; c++) { const x = c * bw + (r ? bw / 2 : 0), v = R(0.78, 1.05); g.fillStyle = 'rgb(' + Math.round(112 * v) + ',' + Math.round(112 * v) + ',' + Math.round(108 * v) + ')'; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
        for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '40,40,38' : '170,168,160') + ',0.18)'; g.fillRect(x + 3 + R(0, bw - 8), r * bh + 3 + R(0, bh - 8), 2, 2); } } }, 1, 1);
    // 3) 테두리 · 흙 지오메트리 (두 화단 합침): 바깥벽 · 윗면 · 안벽 (u 는 벽돌 길이 단위)
    const RO = beds[0][2], RI = RO - 0.24, TOP = 0.16, SOIL = 0.11, SEG = 72;
    const bp = [], bn = [], bu = [], bi = [], sp = [], sn = [], su = [], si = [];
    const strip = (P, N, U, I, cx, cz, r0, y0, r1, y1, nrm, vr) => { const base = P.length / 3, L = 2 * Math.PI * Math.max(r0, r1);
      for (let i = 0; i <= SEG; i++) { const a = (i / SEG) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); for (const [r, y, v] of [[r0, y0, 0], [r1, y1, vr]]) { P.push(cx + ca * r, y, cz + sa * r); if (nrm === 'up') N.push(0, 1, 0); else N.push(ca * nrm, 0, sa * nrm); U.push((i / SEG) * L / 0.96, v); } }
      for (let i = 0; i < SEG; i++) { const a = base + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } };
    for (const [cx, cz] of beds) {
      strip(bp, bn, bu, bi, cx, cz, RO, 0, RO, TOP, 1, 1); strip(bp, bn, bu, bi, cx, cz, RO, TOP, RI, TOP, 'up', 0.5); strip(bp, bn, bu, bi, cx, cz, RI, TOP, RI, SOIL - 0.01, -1, 0.5);
      const b0 = sp.length / 3; sp.push(cx, SOIL, cz); sn.push(0, 1, 0); su.push(0, 0); for (let i = 0; i <= SEG; i++) { const a = (i / SEG) * Math.PI * 2; sp.push(cx + Math.cos(a) * RI, SOIL, cz + Math.sin(a) * RI); sn.push(0, 1, 0); su.push(Math.cos(a) * RI / 1.4, Math.sin(a) * RI / 1.4); } for (let i = 0; i < SEG; i++) si.push(b0, b0 + 1 + i + 1, b0 + 1 + i);
    }
    const geo = (P, N, U, I) => { const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g2.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g2.setIndex(I); return g2; };
    const fixWind = (g2) => { const ix = g2.index.array, p = g2.attributes.position.array, n = g2.attributes.normal.array; for (let t = 0; t < ix.length; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; if ((uy * vz - uz * vy) * n[a] + (uz * vx - ux * vz) * n[a + 1] + (ux * vy - uy * vx) * n[a + 2] < 0) { const s2 = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = s2; } } return g2; };
    const border = new T.Mesh(fixWind(geo(bp, bn, bu, bi)), new T.MeshStandardMaterial({ map: brickTx, roughness: 0.92 })); border.name = 't5-bed-border'; border.receiveShadow = true; border.castShadow = false; scene.add(border);
    const soil = new T.Mesh(fixWind(geo(sp, sn, su, si)), new T.MeshStandardMaterial({ map: soilTx, roughness: 1 })); soil.name = 't5-bed-soil'; soil.receiveShadow = true; scene.add(soil);
    // 4) 심을 자리: 종류별 무리 (키 큰 모란 가운데 · 작약 중간 · 국화 가장자리), 화단마다 조합 다르게
    const C4 = (c, r) => [c * 0.25, 1 - (r + 1) * 0.25];
    const SP = { peonyR: [C4(0, 0), C4(1, 0)], peonyP: [C4(2, 0), C4(3, 0)], peonyW: [C4(0, 1), C4(1, 1)], jak: [C4(2, 1), C4(3, 1)], chY: [C4(0, 2), C4(1, 2)], chW: [C4(2, 2), C4(3, 2)], bud: [C4(0, 3), C4(0, 3)], wilt: [C4(1, 3), C4(1, 3)], leafP: C4(2, 3), leafC: C4(3, 3) };
    const fl = [], lv = [], k = mob ? 0.5 : 1;
    const free = (bx, bz, x, z, rocks) => { const d = Math.hypot(x - bx, z - bz); if (d < 0.5 || d > RI - 0.12) return false; for (const [rx, rz, rr] of rocks) if (Math.hypot(x - rx, z - rz) < rr) return false; return true; };
    beds.forEach(([bx, bz], bi2) => {
      const ra = bi2 ? 3.6 : 0.7, rocks = [[bx + Math.cos(ra) * 1.25, bz + Math.sin(ra) * 1.25, 0.55], [bx + Math.cos(ra + 2.4) * 2.3, bz + Math.sin(ra + 2.4) * 2.3, 0.35]];
      rockLumps.unshift([rocks[0][0], rocks[0][1], 0.38], [rocks[1][0], rocks[1][1], 0.24]); // 태호석(짝수) · 작은 바위(홀수) 순서 유지
      const mix = bi2 ? [['peonyW', 0.55, 1.9, 6, 5, [0.26, 0.32], [0.62, 0.86]], ['peonyP', 0.8, 2.2, 4, 5, [0.24, 0.3], [0.6, 0.82]], ['chY', 2.3, 3.3, 9, 7, [0.11, 0.15], [0.3, 0.46]]]
        : [['peonyR', 0.55, 2.0, 8, 5, [0.25, 0.31], [0.62, 0.86]], ['jak', 1.6, 2.6, 5, 6, [0.18, 0.23], [0.48, 0.66]], ['chW', 2.4, 3.3, 7, 7, [0.11, 0.15], [0.3, 0.46]], ['chY', 2.4, 3.3, 4, 7, [0.11, 0.15], [0.3, 0.44]]];
      for (const [sp2, r0, r1, nCl, per, hs, hh] of mix) for (let c = 0; c < nCl; c++) { const a0 = R(0, 6.283), rc = R(r0, r1), cx = bx + Math.cos(a0) * rc, cz = bz + Math.sin(a0) * rc;
        for (let p = 0; p < Math.round(per * k + 0.4); p++) { const x = cx + R(-0.45, 0.45), z = cz + R(-0.45, 0.45); if (!free(bx, bz, x, z, rocks)) continue;
          const heads = sp2.startsWith('ch') ? 3 + Math.floor(R(0, 3)) : 1 + Math.floor(R(0, 2.2));
          for (let hN = 0; hN < heads; hN++) { const roll = Math.random(), kind = roll < 0.12 ? 'bud' : roll < 0.17 ? 'wilt' : sp2, s = R(hs[0], hs[1]) * (kind === sp2 ? 1 : 0.7), h = R(hh[0], hh[1]) * (kind === 'wilt' ? 0.8 : 1);
            const tint = sp2 === 'chY' && Math.random() < 0.35 ? [1, 0.62, 0.36] : [1, 1, 1], b = R(0.82, 1.08);
            fl.push({ x: x + R(-0.12, 0.12), z: z + R(-0.12, 0.12), s, h, ry: R(0, 6.28), tilt: R(-0.18, 0.18), c: SP[kind], top: kind === 'bud' || kind === 'wilt' ? 0 : 1, col: [tint[0] * b, tint[1] * b, tint[2] * b] }); }
          for (let q = 0; q < 3; q++) lv.push({ x: x + R(-0.25, 0.25), z: z + R(-0.25, 0.25), s: R(0.34, 0.5) * (sp2.startsWith('ch') ? 0.8 : 1.2), c: sp2.startsWith('ch') ? SP.leafC : SP.leafP }); } }
      // 바닥 잎 덩어리 (꽃보다 많게) + 가장자리로 살짝 늘어지는 잎
      for (let i = 0; i < 300 * k; i++) { const a = R(0, 6.283), rr = Math.sqrt(R(0.04, 1)) * (RI - 0.15), x = bx + Math.cos(a) * rr, z = bz + Math.sin(a) * rr; if (!free(bx, bz, x, z, rocks)) continue; lv.push({ x, z, s: R(0.3, 0.46), c: rr > RI - 1.1 ? SP.leafC : SP.leafP, edge: rr > RI - 0.5 ? Math.atan2(z - bz, x - bx) : null }); }
    });
    // 5) 지오메트리: 꽃 = 위 카드(꽃 얼굴) + 교차 옆 카드 2장(줄기 · 잎 · 꽃 옆모습) / 잎 덩어리 = 바깥으로 눕는 잎 카드 7장 + 교차 2장
    const flowerGeo = () => { const P = [], U = [], Cl = [], Pt = [], I = []; const q = (pts, uvs, part, cols) => { const b = P.length / 3; pts.forEach((p, i) => { P.push(...p); U.push(...uvs[i]); Pt.push(part); Cl.push(cols[i], cols[i], cols[i]); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      const yT = 0.84, t = 0.47; // 꽃 얼굴 카드는 옆모습 꽃 덩어리 꼭대기 · 폭에 맞춤 q([[-t, yT, -t], [t, yT, -t], [t, yT, t], [-t, yT, t]], [[0, 0.25], [0.25, 0.25], [0.25, 0], [0, 0]], 0, [1, 1, 1, 1]);
      for (const a of [0, Math.PI / 2]) { const cx = Math.cos(a) * 0.65, cz = Math.sin(a) * 0.65; q([[-cx, 0, -cz], [cx, 0, cz], [cx, 1, cz], [-cx, 1, -cz]], [[0, 0], [0.25, 0], [0.25, 0.25], [0, 0.25]], 1, [0.45, 0.45, 1, 1]); }
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g2.setAttribute('color', new T.Float32BufferAttribute(Cl, 3)); g2.setAttribute('aPart', new T.Float32BufferAttribute(Pt, 1)); g2.setIndex(I); g2.computeVertexNormals(); return g2; };
    const leafGeo = () => { const P = [], U = [], Cl = [], Pt = [], I = []; const q = (pts, uvs, cols) => { const b = P.length / 3; pts.forEach((p, i) => { P.push(...p); U.push(...uvs[i]); Pt.push(0); Cl.push(cols[i], cols[i], cols[i]); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.2, ca = Math.cos(a), sa = Math.sin(a), w = 0.22, L = 0.95, up = 0.42 + (i % 3) * 0.12; const px = -sa * w, pz = ca * w;
        q([[px, 0.04, pz], [-px, 0.04, -pz], [ca * L - px * 0.6, up, sa * L - pz * 0.6], [ca * L + px * 0.6, up, sa * L + pz * 0.6]], [[0.25, 0], [0, 0], [0, 0.25], [0.25, 0.25]], [0.42, 0.42, 1, 1]); }
      for (const a of [0.4, 0.4 + Math.PI / 2]) { const cx = Math.cos(a) * 0.45, cz = Math.sin(a) * 0.45; q([[-cx, 0, -cz], [cx, 0, cz], [cx, 0.75, cz], [-cx, 0.75, -cz]], [[0, 0], [0.25, 0], [0.25, 0.25], [0, 0.25]], [0.4, 0.4, 0.95, 0.95]); }
      const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g2.setAttribute('color', new T.Float32BufferAttribute(Cl, 3)); g2.setAttribute('aPart', new T.Float32BufferAttribute(Pt, 1)); g2.setIndex(I); g2.computeVertexNormals(); return g2; };
    // 6) 재질: 아틀라스 칸 (인스턴스별) · 바람 흔들림 · 꽃잎 반투명 느낌 (아주 약한 자체 빛)
    const plantMat = (glow) => { const m = new T.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.78, metalness: 0 });
      m.customProgramCacheKey = () => 't5-bed-' + glow;
      m.onBeforeCompile = (s) => { s.uniforms.wT = WT;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCell;attribute float aPart;attribute float aTop;uniform float wT;')
          .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv+=mix(aCell.xy,aCell.zw,aPart);\n#endif')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nif(aPart<0.5) transformed*=aTop;\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.3;float sw=position.y*position.y;\ntransformed.x+=sin(wT*1.6+ph)*0.05*sw;transformed.z+=cos(wT*1.25+ph*1.3)*0.04*sw;');
        s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*' + glow.toFixed(3) + ';'); };
      return m; };
    const inst = (g2, list, mat, name, setter) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      const n = list.length, im = new T.InstancedMesh(g2, mat, n), cell = new Float32Array(n * 4), top = new Float32Array(n), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), col = new T.Color();
      list.forEach((o, i) => setter(o, i, { im, cell, top, m4, q, e, v, sc, col }));
      g2.setAttribute('aCell', new T.InstancedBufferAttribute(cell, 4)); g2.setAttribute('aTop', new T.InstancedBufferAttribute(top, 1));
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true; im.name = name;
      // 멀리서는 1/3만 (가까운 화단까지 거리)
      im.onBeforeRender = (r2, sc2, cam) => { let d = 1e9; for (const [bx, bz] of beds) d = Math.min(d, Math.hypot(cam.position.x - bx, cam.position.z - bz)); im.count = d > 40 ? Math.ceil(n / 3) : n; };
      scene.add(im); return im; };
    inst(flowerGeo(), fl, plantMat(0.06), 't5-bed-flowers', (o, i, w) => { w.e.set(o.tilt, o.ry, R(-0.12, 0.12)); w.q.setFromEuler(w.e); w.v.set(o.x, SOIL, o.z); w.sc.set(o.s, o.h, o.s); w.m4.compose(w.v, w.q, w.sc); w.im.setMatrixAt(i, w.m4);
      w.cell.set([o.c[0][0], o.c[0][1], o.c[1][0], o.c[1][1]], i * 4); w.top[i] = o.top; w.col.setRGB(o.col[0], o.col[1], o.col[2]); w.im.setColorAt(i, w.col); });
    const LT = [[0.62, 0.82, 0.55], [0.78, 0.95, 0.66], [0.95, 1.05, 0.78]];
    inst(leafGeo(), lv, plantMat(0.0), 't5-bed-leaves', (o, i, w) => { const lean = o.edge != null; w.e.set(0, lean ? -o.edge + Math.PI / 2 : R(0, 6.28), 0); w.q.setFromEuler(w.e);
      if (lean) { const tq = new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.cos(o.edge + Math.PI / 2), 0, Math.sin(o.edge + Math.PI / 2)), -0.35); w.q.premultiply(tq); }
      w.v.set(o.x, SOIL - 0.01, o.z); w.sc.set(o.s, o.s * R(0.8, 1.15), o.s); w.m4.compose(w.v, w.q, w.sc); w.im.setMatrixAt(i, w.m4);
      w.cell.set([o.c[0], o.c[1], o.c[0], o.c[1]], i * 4); w.top[i] = 1; const t = LT[Math.floor(Math.random() * 3)], b = R(0.9, 1.08); w.col.setRGB(t[0] * b, t[1] * b, t[2] * b); w.im.setColorAt(i, w.col); });
    LAY.beds = { flowers: fl.length, leaves: lv.length };
  }
  function square() {
    const t0 = [1, 0];
    granB.quad([SQ.x0, 0.02, SQ.z0], [SQ.x1, 0.02, SQ.z0], [SQ.x1, 0.02, SQ.z1], [SQ.x0, 0.02, SQ.z1], [0, 1, 0]);
    marbleB.quad([-3.5, 0.03, SQ.z0], [3.5, 0.03, SQ.z0], [3.5, 0.03, SQ.z1], [-3.5, 0.03, SQ.z1], [0, 1, 0]);
    // 광장 테두리 경계석은 roadCurbs()가 포장 가장자리를 따라 자동으로 깔아요 (검은 블록 끝이 튀어나오던 것 정리 2026-12-13)
    // 향로 (가운데 길 위) + 판석 고리
    {
      const bx = C.burner.x, bz = C.burner.z;
      const rg = new T.RingGeometry(2.2, 3.4, 48, 2), uv = rg.attributes.uv, ps = rg.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 1.6, ps.getY(i) / 1.6);
      const ring = new T.Mesh(rg, M.stoneDark); ring.rotation.x = -Math.PI / 2; ring.position.set(bx, 0.045, bz); ring.receiveShadow = true; scene.add(ring);
      for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; stoneB.box([bx + Math.cos(a) * 3.5, 0, bz + Math.sin(a) * 3.5], [-Math.sin(a), Math.cos(a)], 0.74, 0.24, 0.12, 0); }
      const G = new T.Group(); G.position.set(bx, 0, bz); scene.add(G);
      const base = new T.Mesh(new T.CylinderGeometry(1.45, 1.6, 0.45, 32), M.stoneDark); base.position.y = 0.22; G.add(base);
      const prof = [[0, 0], [0.62, 0.02], [0.78, 0.2], [0.84, 0.6], [0.8, 0.95], [0.9, 1.02], [0.86, 1.06], [0, 1.06]].map(([x, y]) => new T.Vector2(x, y));
      const pot = new T.Mesh(new T.LatheGeometry(prof, 24), M.bronze); pot.position.y = 0.98; G.add(pot);
      for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3, leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.13, 0.55, 8), M.bronze); leg.position.set(Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.55); G.add(leg); }
      for (const s of [-1, 1]) { const ear = new T.Mesh(new T.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), M.bronze); ear.position.set(s * 0.62, 2.05, 0); G.add(ear); }
      const lid = new T.Mesh(new T.ConeGeometry(0.5, 0.5, 6), M.bronze); lid.position.y = 2.3; G.add(lid);
      glowPts.push(bx, 1.95, bz);
      G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      burnerMesh = G; pickables.push({ mesh: G, kind: 'burner' }); circ(bx, bz, C.burner.r, 2.6);
    }
    const decoTmp = [], lionSpots = [], bedSpots = [];
    // 화표(흰 돌기둥) 한 쌍 + 돌사자 한 쌍
    for (const s of [-1, 1]) {
      const x = s * 12, z = 52.5;
      marbleB.box([x, 0, z], t0, 2.2, 2.2, 0.6, 0); marbleB.box([x, 0, z], t0, 1.6, 1.6, 0.5, 0.6);
      const col = meshAdd(new T.CylinderGeometry(0.42, 0.48, 8.4, 8), M.marble, x, 1.1 + 4.2, z); col.rotation.y = Math.PI / 8;
      const cloud = meshAdd(new T.BoxGeometry(1.4, 0.9, 0.18), M.marble, x, 7.6, z); cloud.rotation.z = s * 0.35; // 구름판을 짧고 비스듬히: 정면에서 십자가처럼 보이지 않게 (bh20261215-0232)
      meshAdd(new T.CylinderGeometry(0.85, 0.7, 0.3, 16), M.marble, x, 9.6, z); meshAdd(new T.SphereGeometry(0.42, 10, 8), M.marble, x, 10.05, z);
      circ(x, z, 1.2, 10.5);
      // 사자: 받침 + 몸 + 머리
      const lx = s * 5.6, lz = 51.2;
      marbleB.box([lx, 0, lz], t0, 1.6, 2.4, 1.0, 0); marbleB.box([lx, 0, lz], t0, 1.9, 2.7, 0.2, 0.9);
      const body = meshAdd(new T.SphereGeometry(0.62, 12, 10), M.bronze, lx, 1.8, lz + 0.1); body.scale.set(0.9, 1.15, 1.1);
      const head = meshAdd(new T.SphereGeometry(0.48, 12, 10), M.bronze, lx, 2.65, lz + 0.42);
      const ball = meshAdd(new T.SphereGeometry(0.22, 8, 6), M.gold, lx + s * -0.55, 1.35, lz + 0.6);
      decoTmp.push(body, head, ball); lionSpots.push([lx, lz, s]);
      circ(lx, lz, 1.4, 3.2);
    }
    // 등불 기둥 (광장 양옆) + 깃발 + 전구 줄
    const poles = [];
    for (let z = 58; z <= 100; z += 10.5) for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) poles.push([x, z]);
    for (const [x, z] of poles) {
      redB.box([x, 0, z], t0, 0.2, 0.2, 5.0, 0); goldB.box([x, 0, z], t0, 0.34, 0.34, 0.14, 4.95); redB.box([x, 0, z], [0, 1], 1.6, 0.1, 0.1, 4.5);
      for (const s of [-1, 1]) { lanternPts.push({ x, y: 4.0, z: z + s * 0.68, s: 0.7 }); glowPts.push(x, 3.95, z + s * 0.68); }
      cdlPoolPts.push({ x, y: 0.016, z, r: 3.2, lob: 0, I: 0.15 }); // 등롱 아래 바닥 빛 웅덩이
      flags.push({ x, y: 4.4, z, ry: Math.PI / 2, banner: true, yellow: Math.round(z) % 2 === 0 });
      circ(x, z, 0.2, 5.2);
    }
    for (const x of [SQ.x0 + 1.4, SQ.x1 - 1.4]) for (let z = 58; z < 100; z += 10.5) for (let q = 1; q < 10; q++) { const t = q / 10; bulbPts.push(x, 4.85 - Math.sin(t * Math.PI) * 0.7, z + 10.5 * t); }
    // 꽃 화단 (원형): 실사 화단으로 교체 (2026-12-13) — 자리 · 충돌은 그대로, 가운데 소나무는 흙 높이에
    { const fr = 3.4, beds = [];
      for (const s of [-1, 1]) { const x = s * 15, z = 66; beds.push([x, z, fr + 0.4]); circ(x, z, fr + 0.4, 0.6); bigPines.push([x, 0.11, z, 0.9]); }
      chinaBeds(beds); }
    // 사자 · 화단 모델 (Tripo 자체 제작): 수컷(서쪽, 공) · 암컷(동쪽, 새끼) 청동 사자, 국화 · 모란 원형 화단
    {
      const decoUrl = (globalThis.__glbMap || {})['deco-v1.glb'] || `${assetBase}theme5/deco-v1.glb?v=1`;
      new GLTFLoader(LM).load(decoUrl, (g) => {
        const PM = {}; g.scene.traverse((o) => { if (o.isMesh) PM[o.name] = o; });
        if (!PM.lionM || !PM.lionF) { console.warn('[theme5] deco parts missing'); return; }
        for (const m of decoTmp) if (m.parent) m.parent.remove(m);
        const fl = scene.getObjectByName('t5-flowers'); if (fl && fl.parent) fl.parent.remove(fl);
        for (const k of ['lionM', 'lionF']) { const mt = PM[k].material; mt.roughness = 0.5; mt.metalness = 0.35; }
        for (const [lx, lz, s] of lionSpots) {
          const src = PM[s < 0 ? 'lionM' : 'lionF'], m = new T.Mesh(src.geometry, src.material);
          m.position.set(lx, 1.1, lz); m.scale.setScalar(2.5); if (s > 0) m.scale.x = -2.5; m.castShadow = true; m.receiveShadow = true; m.name = 't5-lion'; scene.add(m);
        }
        // (화단 모델은 쓰지 않음: chinaBeds() 실사 화단으로 교체 2026-12-13)
        renderer.shadowMap.needsUpdate = true;
      }, undefined, (err) => console.warn('[theme5] deco model', err));
    }
    // 소나무 화분 (정자 옆)
    for (const [x, z] of [[-24, 70.5], [-24, 89.5], [24, 70.5], [24, 89.5]]) {
      stoneB.box([x, 0, z], t0, 1.7, 1.7, 0.62, 0); darkB.box([x, 0, z], t0, 1.45, 1.45, 0.02, 0.61);
      bigPines.push([x, 0.62, z, 1.05]); obs(x - 0.9, x + 0.9, z - 0.9, z + 0.9, 0.7);
    }
    pavilion(C.desk.x, C.desk.z, 'desk', C.desk.ry);
    pavilion(C.shop.x, C.shop.z, 'shop', C.shop.ry);
    signPost(-9, 58, 0, 'tiananmen');
  }
  const flowerPts = [];

  // ================= 천안문 (성문 · 다섯 문 · 2층 겹처마 누각) =================
  const TAM = { z0: 24, z1: 40, H: 12, x1: 25 };
  function tiananmen() {
    const t0 = [1, 0], { z0, z1, H, x1 } = TAM, zc = (z0 + z1) / 2, dz = z1 - z0;
    const AR = [[-21, 1.6, 5.4], [-12, 2.0, 6.4], [0, 3.0, 8.2], [12, 2.0, 6.4], [21, 1.6, 5.4]];
    const segs = []; let x = -x1; for (const [ax, hw] of AR) { segs.push([x, ax - hw]); x = ax + hw; } segs.push([x, x1]);
    for (const [a, b] of segs) {
      const L = b - a, cx = (a + b) / 2;
      marbleB.box([cx, 0, zc], t0, L, dz + 0.4, 1.6, 0); plasterB.box([cx, 0, zc], t0, L, dz, H - 1.6, 1.6);
      obs(a, b, z0, z1, H + 22);
    }
    for (const [ax, hw, ah] of AR) {
      plasterB.box([ax, 0, zc], t0, hw * 2, dz, H - ah, ah);
      for (let k = 0; k < 10; k++) { const bx = -hw + ((k + 0.5) * hw) / 5, hc = ah - hw + Math.sqrt(Math.max(0, hw * hw - bx * bx)); plasterB.box([ax + bx, 0, zc], t0, hw / 5 + 0.01, dz + 0.02, ah - hc + 0.02, hc); }
      // 문 테두리(금) + 붉은 문짝(활짝 열림)
      for (const sz of [z0, z1]) goldB.box([ax, 0, sz + (sz === z1 ? 0.03 : -0.03)], t0, hw * 2 + 0.3, 0.06, 0.16, ah + 0.02);
      for (const s of [-1, 1]) redB.box([ax + s * (hw - 0.08), 0, z0 + 1.6], [0, 1], 2.6, 0.12, ah - hw - 0.2, 0);
      obs(ax - hw, ax + hw, z0, z1, H + 22, ah - hw * 0.4);
      granB.quad([ax - hw, 0.02, z0], [ax + hw, 0.02, z0], [ax + hw, 0.02, z1], [ax - hw, 0.02, z1], [0, 1, 0]);
    }
    // 위 평대: 바닥 + 대리석 난간
    darkB.box([0, 0, zc], t0, x1 * 2, dz, 0.3, H - 0.3);
    yellowCoping(-x1, z1 + 0.15, x1, z1 + 0.15, H - 1.0); yellowCoping(-x1, z0 - 0.15, x1, z0 - 0.15, H - 1.0);
    balustrade(-x1 + 0.3, z1 - 0.3, x1 - 0.3, z1 - 0.3, H); balustrade(-x1 + 0.3, z0 + 0.3, x1 - 0.3, z0 + 0.3, H);
    balustrade(-x1 + 0.3, z0 + 0.3, -x1 + 0.3, z1 - 0.3, H); balustrade(x1 - 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3, H);
    // 누각 (9칸 · 겹처마 노란 기와)
    hall(0, zc, 46, 10, 6.6, H, { double: true, mat: 'roofY', over: 3.4, h1: 3.6, dh: 3.0, h2: 6.2, lift: 1.5, bay: 5.1, latSides: true });
    // 큰 붉은 등 8개 (처마 밑)
    for (const x of [-20.4, -15.3, -10.2, -5.1, 5.1, 10.2, 15.3, 20.4]) { lanternPts.push({ x, y: H + 5.0, z: zc + 5.6, s: 2.1 }); glowPts.push(x, H + 4.9, zc + 6.3); goldB.box([x, 0, zc + 5.6], t0, 0.05, 0.05, 1.2, H + 5.6); }
    plaque({ add: (m) => scene.add(m) }, TXT2.tiananmen, 0, H - 3.4, z1 + 0.1, 0, 7.2, { w: 1024, h: 240, bg: '#2a1712' }); // (2027-01-02 점검) z1+0.05 는 가운데 문 위 금띠(z1+0.06까지 나옴) 뒤라 '문' 아래가 가려 '천안무'로 읽혔음
    infoBox('tiananmen', 0, H + 8, zc, 52, 14, 12);
    // 밤 조명: 성벽 아래 노란 투광 느낌 (빛 점)
    for (let xx = -24; xx <= 24; xx += 4) glowPts.push(xx, 0.6, z1 + 0.8);
  }
  // 노란 기와 덮개 (담장 · 성벽 위)
  function yellowCoping(ax, az, bx, bz, y, mat = 'roofY', d = 1.8, h = 0.7) {
    const L = Math.hypot(bx - ax, bz - az); if (L < 0.5) return;
    const g = roofGeo(L + d * 0.5, d, h, { ridge: L, lift: 0.08, seg: 3 }); g.userData.rf.eave = true; // 담장 덮개: 처마 밑면 생략 (담장 위라 안 보임), 마루만
    roofParts.push({ geo: g, x: (ax + bx) / 2, y, z: (az + bz) / 2, ry: Math.atan2(-(bz - az), bx - ax), mat });
  }

  // ================= 금수하 + 다리 다섯 =================
  const MOAT = { x0: -39.5, x1: 39.5, z0: 42, z1: 46.4 };
  const BRIDGES = [[0, 3.4], [-10, 2.2], [10, 2.2], [-19, 1.9], [19, 1.9]];
  function moat() {
    const m = MOAT, lvl = -0.55, dep = 1.6, t0 = [1, 0];
    HOLES.push(m);
    const wg = new T.PlaneGeometry(m.x1 - m.x0, m.z1 - m.z0); wg.rotateX(-Math.PI / 2); meshAdd(wg, M.water, 0, lvl, (m.z0 + m.z1) / 2, scene, false);
    const bg = wg.clone(); meshAdd(bg, M.basin, 0, lvl - dep, (m.z0 + m.z1) / 2, scene, false);
    stoneB.quad([m.x0, lvl - dep, m.z0], [m.x1, lvl - dep, m.z0], [m.x1, 0.03, m.z0], [m.x0, 0.03, m.z0], [0, 0, 1]);
    stoneB.quad([m.x0, lvl - dep, m.z1], [m.x1, lvl - dep, m.z1], [m.x1, 0.03, m.z1], [m.x0, 0.03, m.z1], [0, 0, -1]);
    stoneB.quad([m.x0, lvl - dep, m.z0], [m.x0, lvl - dep, m.z1], [m.x0, 0.03, m.z1], [m.x0, 0.03, m.z0], [1, 0, 0]);
    stoneB.quad([m.x1, lvl - dep, m.z0], [m.x1, lvl - dep, m.z1], [m.x1, 0.03, m.z1], [m.x1, 0.03, m.z0], [-1, 0, 0]);
    addWater({ x0: m.x0, x1: m.x1, z0: m.z0, z1: m.z1 });
    // 둑 위 화강암 띠 + 난간 (다리 자리는 비움)
    granB.quad([m.x0 - 0.5, 0.025, 40], [m.x1 + 0.5, 0.025, 40], [m.x1 + 0.5, 0.025, m.z0], [m.x0 - 0.5, 0.025, m.z0], [0, 1, 0]);
    for (const zb of [m.z0 - 0.2, m.z1 + 0.2]) {
      let x = m.x0; const gaps = BRIDGES.map(([bx, hw]) => [bx - hw - 0.3, bx + hw + 0.3]).sort((a, b) => a[0] - b[0]);
      for (const [g0, g1] of gaps) { balustrade(x, zb, g0, zb, 0, { h: 0.95 }); x = g1; } balustrade(x, zb, m.x1, zb, 0, { h: 0.95 });
    }
    // 아치 다리 (흰 대리석)
    for (const [bx, hw] of BRIDGES) {
      const za = m.z0 - 1.8, zb = m.z1 + 1.8, hh = hw > 3 ? 1.0 : 0.8, n = 16;
      const yAt = (t) => hh * Math.sin(Math.PI * t);
      for (let i = 0; i < n; i++) {
        const t0b = i / n, t1b = (i + 1) / n, zA = za + (zb - za) * t0b, zB = za + (zb - za) * t1b, yA = yAt(t0b), yB = yAt(t1b);
        marbleB.quad([bx - hw, yA + 0.04, zA], [bx + hw, yA + 0.04, zA], [bx + hw, yB + 0.04, zB], [bx - hw, yB + 0.04, zB], [0, 1, 0]);
        for (const s of [-1, 1]) marbleB.quad([bx + s * hw, yA - 0.7, zA], [bx + s * hw, yB - 0.7, zB], [bx + s * hw, yB + 0.04, zB], [bx + s * hw, yA + 0.04, zA], [s, 0, 0]);
      }
      for (const s of [-1, 1]) { balustrade(bx + s * (hw - 0.15), za, bx + s * (hw - 0.15), zb, (t) => yAt(t) + 0.04, { h: 0.85, step: 1.3 }); obs(bx + s * hw - 0.2, bx + s * hw + 0.2, za, zb, 3, -10); }
      FLOORS.push({ k: 'archZ', x0: bx - hw, x1: bx + hw, z0: za, z1: zb, h: hh });
      PASS.push([bx - hw, bx + hw, za, zb]);
    }
    void t0;
  }

  // ================= 자금성 담장 · 뜰 =================
  const FC = { x: 34, z0: -100, z1: 24, th: 2.4, H: 9, sideGate: [-14, -6], northGate: 3.5 };
  function forbiddenCity() {
    const t0 = [1, 0], H = FC.H, th = FC.th;
    const wall = (ax, az, bx, bz) => {
      const L = Math.hypot(bx - ax, bz - az); if (L < 0.4) return; const tx = (bx - ax) / L, tz = (bz - az) / L, cx = (ax + bx) / 2, cz = (az + bz) / 2;
      const lth = th * 0.5, LH = 2.6; marbleB.box([cx, 0, cz], [tx, tz], L, lth + 0.4, 0.8, 0); plasterB.box([cx, 0, cz], [tx, tz], L, lth, LH - 0.8, 0.8);
      yellowCoping(ax, az, bx, bz, LH, 'roofY', lth + 0.9, 0.5);
      const nx = -tz, nz = tx; obs(Math.min(ax, bx) - Math.abs(nx) * th / 2, Math.max(ax, bx) + Math.abs(nx) * th / 2, Math.min(az, bz) - Math.abs(nz) * th / 2, Math.max(az, bz) + Math.abs(nz) * th / 2, 3.4);
    };
    const [g0, g1] = FC.sideGate;
    // 담장 끝은 문 기둥 속 5cm 안쪽에서 끝나게 (끝면이 문 기둥 면과 겹쳐 깜빡이지 않게, 2026-12-13)
    for (const s of [-1, 1]) { const x = s * FC.x; wall(x, FC.z1, x, g1 + 0.05); wall(x, g0 - 0.05, x, FC.z0 + 3.5); }
    wall(-FC.x + 3.5, FC.z0, -FC.northGate - 0.05, FC.z0); wall(FC.northGate + 0.05, FC.z0, FC.x - 3.5, FC.z0);
    // 옆문 (동 · 서): 문 위 지붕 있는 문루
    for (const s of [-1, 1]) {
      const x = s * FC.x, zc = (g0 + g1) / 2;
      for (const e of [g0, g1]) { plasterB.box([x, 0, e + (e === g0 ? -0.6 : 0.6)], [0, 1], 1.2, th + 0.8, H + 0.6, 0); obs(x - th / 2 - 0.4, x + th / 2 + 0.4, e - 1.2 + (e === g0 ? 0 : 1.2), e + (e === g0 ? 0 : 1.2), H + 3); }
      plasterB.box([x, 0, zc], [0, 1], g1 - g0, th + 0.8, H + 0.6 - 5.6, 5.6); goldB.box([x + s * (th / 2 + 0.42), 0, zc], [0, 1], g1 - g0, 0.06, 0.14, 5.55);
      roofParts.push({ geo: roofGeo(g1 - g0 + 5, th + 4.4, 2.4, { ridge: g1 - g0 + 1, lift: 0.6 }), x, y: H + 0.6, z: zc, ry: Math.PI / 2, mat: 'roofY' });
      obs(x - th / 2 - 0.4, x + th / 2 + 0.4, g0, g1, H + 4, 5.2);
      granB.quad([x - th / 2 - 0.4, 0.025, g0], [x + th / 2 + 0.4, 0.025, g0], [x + th / 2 + 0.4, 0.025, g1], [x - th / 2 - 0.4, 0.025, g1], [0, 1, 0]);
      // 명소가 모두 담 안으로 들어와서 옆문은 닫힌 붉은 문짝
      redB.box([x, 0, zc], [0, 1], g1 - g0, 0.36, 5.5, 0); for (let k = 0; k < 4; k++) for (let q = -3; q <= 3; q++) goldB.box([x - s * 0.2, 0, zc + q * 1.0], [0, 1], 0.12, 0.06, 0.12, 0.9 + k * 1.1);
      obs(x - 0.6, x + 0.6, g0, g1, 8);
    }
    // 북문 (신무문 느낌): 문 위 작은 누각
    {
      const z = FC.z0, hw = FC.northGate;
      for (const s of [-1, 1]) { plasterB.box([s * (hw + 3), 0, z], t0, 6, th + 1.4, H + 0.6, 0); obs(s * hw, s * (hw + 6), z - th / 2 - 0.7, z + th / 2 + 0.7, H + 3); }
      plasterB.box([0, 0, z], t0, hw * 2, th + 1.4, H + 0.6 - 6, 6); obs(-hw, hw, z - th / 2 - 0.7, z + th / 2 + 0.7, H + 4, 5.6);
      hall(0, z, 14, 5.2, 3.6, H + 0.6, { mat: 'roofY', over: 1.8, bay: 3.5, ridgeDeco: true });
      granB.quad([-hw, 0.025, z - 2], [hw, 0.025, z - 2], [hw, 0.025, z + 2], [-hw, 0.025, z + 2], [0, 1, 0]);
    }
    // 모서리 각루 (북쪽 두 모서리)
    for (const s of [-1, 1]) {
      const x = s * FC.x, z = FC.z0;
      plasterB.box([x, 0, z], t0, 7, 7, H, 0); marbleB.box([x, 0, z], t0, 7.4, 7.4, 0.8, 0); obs(x - 3.7, x + 3.7, z - 3.7, z + 3.7, H + 8);
      balustrade(x - 3.4, z - 3.4, x + 3.4, z - 3.4, H); balustrade(x - 3.4, z + 3.4, x + 3.4, z + 3.4, H);
      const top = H; for (const a of [-1.8, 1.8]) for (const b of [-1.8, 1.8]) redB.box([x + a, 0, z + b], t0, 0.3, 0.3, 3, top);
      plasterB.box([x, 0, z], t0, 3.2, 3.2, 2.8, top);
      roofParts.push({ geo: roofGeo(8.2, 5.2, 2.0, { lift: 0.7 }), x, y: top + 3, z, ry: 0, mat: 'roofY' }, { geo: roofGeo(8.2, 5.2, 2.0, { lift: 0.7 }), x, y: top + 3, z, ry: Math.PI / 2, mat: 'roofY' });
      roofParts.push({ geo: roofGeo(4.2, 4.2, 2.0, { lift: 0.5 }), x, y: top + 4.7, z, ry: Math.PI / 4, mat: 'roofY' });
    }
    // 뜰 바닥 (화강암) + 가운데 어도(대리석)
    // 뜰 바닥은 fcFloor()에서 깔아요 (갱 · 연못 · 정원 자리는 비움)
    marbleB.quad([-3, 0.03, -26], [3, 0.03, -26], [3, 0.03, FC.z1], [-3, 0.03, FC.z1], [0, 1, 0]);
    // 청동 항아리 한 쌍 · 돌등 줄 · 청동 학
    for (const s of [-1, 1]) { bronzeVat(s * 6.9, -34.5, t0); circ(s * 6.9, -34.5, 1.75, 2.8); }
    for (let z = 18; z >= -22; z -= 10) for (const s of [-1, 1]) stoneLantern(s * 6.5, z);
    // 뒤뜰 (어화원 느낌): 바위 + 정자
    roundPavilion(0, -93, 2.6, 3.2, 0.3, { n: 8, mat: 'roofG', door: Math.PI / 2 });
    for (const [x, z, r] of [[-12, -94, 1.6], [12, -93, 1.4], [-20, -92, 1.1], [21, -94, 1.3]]) { rockLumps.push([x, z, r]); circ(x, z, r * 1.1, r * 2); }
  }
  // 자금성 금동 물항아리 (2026-12-12 퀄리티 상향): 수미좌 돌 받침 + 매끈한 금동 몸체 + 금 띠 + 짐승 얼굴 고리 손잡이 + 물
  let vatMats = null;
  function bronzeVat(x, z, t0) {
    if (!vatMats) {
      const pat = canvasTexHi(256, 128, (g, w, h) => {
        g.fillStyle = '#a97a36'; g.fillRect(0, 0, w, h);
        // 이음매 없이 반복되도록 가장자리 얼룩은 반대편에도 그림
        const arc0 = g.fillRect.bind(g); g.fillRect = (a, b, c, d) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); arc0(a, b, c, d); g.restore(); } };
        let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 70; i++) { const px = rnd() * w, py = rnd() * h, r = 3 + rnd() * 14; const rg = g.createRadialGradient(px, py, 0, px, py, r); const c = rnd() < 0.55 ? '60,72,48' : '70,44,20'; rg.addColorStop(0, 'rgba(' + c + ',.45)'); rg.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = rg; g.fillRect(px - r, py - r, r * 2, r * 2); }
        // 금이 닳아 드러난 밝은 얼룩 (세로 결 없이)
        for (let i = 0; i < 55; i++) { const px = rnd() * w, py = rnd() * h, r = 4 + rnd() * 12; const rg = g.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, 'rgba(240,200,120,.22)'); rg.addColorStop(1, 'rgba(240,200,120,0)'); g.fillStyle = rg; g.fillRect(px - r, py - r, r * 2, r * 2); }
        for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,235,190' : '40,30,14') + ',' + (0.05 + rnd() * 0.08) + ')'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }
        g.fillRect = arc0;
      }, 2, 3, 3);
      pat.anisotropy = maxAni();
      vatMats = {
        body: new T.MeshStandardMaterial({ map: pat, color: 0xffffff, metalness: 0.82, roughness: 0.38, side: T.DoubleSide }),
        gold: new T.MeshStandardMaterial({ color: 0xe2b24e, metalness: 0.95, roughness: 0.24, emissive: 0x2a1804, emissiveIntensity: 0.4 }),
        dark: new T.MeshStandardMaterial({ color: 0x6a4a1c, metalness: 0.85, roughness: 0.4 }),
        panel: new T.MeshStandardMaterial({ color: 0xcfc7ba, roughness: 0.7, metalness: 0 }),
      };
    }
    const VM = vatMats, g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
    // 수미좌 받침 (흰 대리석 · 허리가 잘록한 단)
    marbleB.box([x, 0, z], t0, 3.2, 3.2, 0.12, 0); marbleB.box([x, 0, z], t0, 3.0, 3.0, 0.07, 0.12);
    marbleB.box([x, 0, z], t0, 2.62, 2.62, 0.24, 0.19);
    marbleB.box([x, 0, z], t0, 2.95, 2.95, 0.07, 0.43); marbleB.box([x, 0, z], t0, 3.12, 3.12, 0.1, 0.5);
    // 허리 단의 연꽃잎 · 판 무늬 대신 금빛 구슬 띠 (네 면)
    for (const [ax, az, ry] of [[0, 1.315, 0], [0, -1.315, Math.PI], [1.315, 0, Math.PI / 2], [-1.315, 0, -Math.PI / 2]]) {
      for (let i = -3; i <= 3; i++) { const k = i * 0.34, m = new T.Mesh(new T.BoxGeometry(0.26, 0.14, 0.02), VM.panel); m.position.set(ax + Math.cos(ry) * k, 0.31, az - Math.sin(ry) * k); m.rotation.y = ry; g.add(m); }
    }
    const Y0 = 0.6;
    // 몸체 단면 (바깥 → 입술 → 안쪽 벽)
    const raw = [[0, 0], [0.92, 0], [0.97, 0.04], [0.95, 0.1], [0.9, 0.14], [0.98, 0.2], [1.12, 0.36], [1.24, 0.58], [1.32, 0.86], [1.35, 1.12], [1.32, 1.36], [1.25, 1.54], [1.19, 1.64], [1.18, 1.7], [1.24, 1.74], [1.3, 1.79], [1.31, 1.84], [1.27, 1.88], [1.2, 1.88], [1.15, 1.84], [1.13, 1.7], [1.2, 1.3], [1.17, 0.9], [1.0, 0.5], [0.7, 0.34], [0, 0.3]];
    const body = new T.Mesh(new T.LatheGeometry(raw.map(([a, b]) => new T.Vector2(a, b)), 64), VM.body); body.position.y = Y0; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const rAt = (y) => { for (let i = 1; i < 14; i++) { const [r0, y0] = raw[i - 1], [r1, y1] = raw[i]; if (y >= y0 && y <= y1 && y1 > y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return 1.2; };
    // 금 띠: 굽 · 어깨 위아래 · 입술
    for (const [yy, tb] of [[0.2, 0.03], [0.4, 0.018], [1.36, 0.022], [1.52, 0.03], [1.86, 0.035]]) { const r = yy > 1.8 ? 1.29 : rAt(yy) + 0.005; const b = new T.Mesh(new T.TorusGeometry(r, tb, 8, 72), VM.gold); b.rotation.x = Math.PI / 2; b.position.y = Y0 + yy; g.add(b); }
    // 어깨 사이 구름 무늬 대신 작은 금 돌기(유정) 한 줄
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + 0.13, r = rAt(1.44) + 0.01, m = new T.Mesh(new T.SphereGeometry(0.032, 8, 6), VM.gold); m.position.set(Math.cos(a) * r, Y0 + 1.44, Math.sin(a) * r); g.add(m); }
    // 짐승 얼굴 고리 손잡이 (양옆)
    for (const sx of [-1, 1]) {
      const r = rAt(1.22), h = new T.Group(); h.position.set(sx * r, Y0 + 1.22, 0); h.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(h);
      const face = new T.Mesh(new T.SphereGeometry(0.2, 24, 16), VM.gold); face.scale.set(1, 1.05, 0.38); h.add(face);
      for (const ex of [-1, 1]) {
        const eye = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), VM.dark); eye.position.set(ex * 0.07, 0.05, 0.07); eye.scale.set(1.2, 0.8, 0.6); h.add(eye);
        const brow = new T.Mesh(new T.CapsuleGeometry(0.022, 0.08, 4, 8), VM.gold); brow.position.set(ex * 0.08, 0.11, 0.06); brow.rotation.z = ex * 1.1; h.add(brow);
        const horn = new T.Mesh(new T.ConeGeometry(0.035, 0.14, 10), VM.gold); horn.position.set(ex * 0.13, 0.2, 0.01); horn.rotation.z = -ex * 0.5; h.add(horn);
      }
      const nose = new T.Mesh(new T.SphereGeometry(0.045, 12, 8), VM.gold); nose.position.set(0, -0.02, 0.08); h.add(nose);
      // 갈기 (얼굴 둘레 금 구슬 테)
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), VM.gold); b.position.set(Math.cos(a) * 0.215, Math.sin(a) * 0.225, 0.0); h.add(b); }
      const jaw = new T.Mesh(new T.BoxGeometry(0.12, 0.03, 0.04), VM.dark); jaw.position.set(0, -0.1, 0.07); h.add(jaw);
      const ring = new T.Mesh(new T.TorusGeometry(0.16, 0.03, 10, 32), VM.gold); ring.position.set(0, -0.2, 0.09); ring.rotation.x = -0.18; h.add(ring);
    }
    // 물 (입술 조금 아래)
    const w = new T.Mesh(new T.CircleGeometry(1.13, 48), M.water); w.rotation.x = -Math.PI / 2; w.position.y = Y0 + 1.68; g.add(w); // 항아리 물도 실사 물 재질 (발광 없앰)
    g.traverse((o) => { if (o.isMesh && o !== body) { o.castShadow = false; o.receiveShadow = true; } });
    try { mergeStatic.merge(mergeStatic.watch(g), 1e9, g); } catch (e) { console.warn('[theme5] vat merge', e); } // (2026-12-24 랙 줄이기) 부품 107개를 재질별로 합침: 항아리 두 개 그리기 214번 → 열 번 남짓
    g.traverse((o) => { if (o.isMesh) o.userData.keep = 1; });
  }
  const rockLumps = [];
  function stoneLantern(x, z) {
    slPts.push([x, z, 1.05]); circ(x, z, 0.5, 2.6); // 2026-12-13: 화사석 가운데 떠 있던 빛 원판 제거 → 방 안 불빛 · 불꽃 글로우 · 바닥 빛 웅덩이로
  }
  // ================= 천단 기년전 (서북) =================
  const TH = { cx: -68, cz: -60, x0: -100, x1: -40, z0: -98, z1: -22, R: [16, 13, 10.2], th: 1.3 };
  function templeHeaven() {
    const t0 = [1, 0], { cx, cz } = TH;
    // 파란 기와 덮인 붉은 담장 (남 · 동에 문)
    const lowWall = (ax, az, bx, bz) => {
      const L = Math.hypot(bx - ax, bz - az); if (L < 0.4) return; const tx = (bx - ax) / L, tz = (bz - az) / L;
      plasterB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, 0.8, 1.3, 0); yellowCoping(ax, az, bx, bz, 1.3, 'roofB', 1.5, 0.4);
      obs(Math.min(ax, bx) - (tz ? 0.6 : 0), Math.max(ax, bx) + (tz ? 0.6 : 0), Math.min(az, bz) - (tx ? 0.6 : 0), Math.max(az, bz) + (tx ? 0.6 : 0), 2.0);
    };
    if (!TH.compact) {
    lowWall(TH.x0, TH.z0, TH.x1, TH.z0); lowWall(TH.x0, TH.z0, TH.x0, TH.z1);
    lowWall(TH.x0, TH.z1, cx - 4.5, TH.z1); lowWall(cx + 4.5, TH.z1, TH.x1, TH.z1);
    lowWall(TH.x1, TH.z0, TH.x1, cz - 4.5); lowWall(TH.x1, cz + 4.5, TH.x1, TH.z1);
    }
    // 흰 돌 문 (영성문 느낌): 기둥 4 + 들보
    const gate = (x, z, along) => {
      const t = along === 'x' ? [1, 0] : [0, 1];
      for (const o of [-4.1, -1.4, 1.4, 4.1]) { const px = x + t[0] * o, pz = z + t[1] * o; marbleB.box([px, 0, pz], t, 0.5, 0.5, 5.2, 0); circ(px, pz, 0.35, 5.4); }
      marbleB.box([x, 0, z], t, 9.2, 0.5, 0.5, 4.7); marbleB.box([x, 0, z], t, 9.8, 0.7, 0.25, 5.2);
      for (const o of [0, -2.75, 2.75]) { redB.box([x + t[0] * o, 0, z + t[1] * o], t, o ? 2.3 : 2.4, 0.3, 0.3, 4.2); goldB.box([x + t[0] * o, 0, z + t[1] * o], t, 0.5, 0.34, 0.5, 4.1); }
    };
    if (!TH.compact) { gate(cx, TH.z1, 'x'); gate(TH.x1, cz, 'z'); }
    // 안쪽: 화강암 원형 마당 + 길
    { const g = new T.CircleGeometry(TH.compact ? 20 : 24, 64); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 4.8, ps.getZ(i) / 4.8); meshAdd(g, M.granite, cx, 0.02, cz, scene, false); }
    if (!TH.compact) {
    granB.quad([cx - 3.5, 0.022, cz + 23], [cx + 3.5, 0.022, cz + 23], [cx + 3.5, 0.022, TH.z1 + 1], [cx - 3.5, 0.022, TH.z1 + 1], [0, 1, 0]);
    granB.quad([cx + 23, 0.022, cz - 3.5], [TH.x1 + 1, 0.022, cz - 3.5], [TH.x1 + 1, 0.022, cz + 3.5], [cx + 23, 0.022, cz + 3.5], [0, 1, 0]);
    }
    // 3단 둥근 대리석 기단
    TH.R.forEach((r, i) => {
      const y0 = i * TH.th;
      meshAdd(new T.CylinderGeometry(r, r + 0.25, TH.th, 72), M.marble, cx, y0 + TH.th / 2, cz);
      const ga = (2.9 / r);
      balRing(cx, cz, r - 0.25, y0 + TH.th, [[0, ga], [Math.PI / 2, ga], [Math.PI, ga], [-Math.PI / 2, ga]], { h: 0.9 });
      FLOORS.push({ k: 'circle', x: cx, z: cz, r: r - 0.05, y: y0 + TH.th });
    });
    const topY = TH.R.length * TH.th, R0 = TH.R[TH.R.length - 1], Rb = TH.R[0];
    // 네 방향 계단 (남쪽이 정면)
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const n = 15, len = Rb + 3.2 - R0;
      for (let k = 0; k < n; k++) {
        const d0 = R0 + (len * k) / n, h = topY * (1 - k / n), x = cx + dx * (d0 + len / n / 2), z = cz + dz * (d0 + len / n / 2);
        marbleB.box([x, 0, z], dx ? [0, 1] : [1, 0], 4.6, len / n + 0.02, h, 0);
      }
      for (const s of [-1, 1]) { const ox = dz ? s * 2.45 : 0, oz = dx ? s * 2.45 : 0; balustrade(cx + dx * R0 + ox, cz + dz * R0 + oz, cx + dx * (R0 + len) + ox, cz + dz * (R0 + len) + oz, (t) => topY * (1 - t), { h: 0.85, step: 1.4 }); obs(cx + dx * R0 + ox - (dz ? 0.18 : 0) - (dx ? 0 : 0), cx + dx * (R0 + len) + ox + (dz ? 0.18 : 0), cz + dz * R0 + oz - (dx ? 0.18 : 0), cz + dz * (R0 + len) + oz + (dx ? 0.18 : 0), topY + 1.2, -10); }
      if (dz) FLOORS.push({ k: 'rampZ', x0: cx - 2.3, x1: cx + 2.3, z0: cz + dz * R0, z1: cz + dz * (R0 + len), y0: topY, y1: 0 });
      else FLOORS.push({ k: 'rampX', x0: cx + dx * R0, x1: cx + dx * (R0 + len), z0: cz - 2.3, z1: cz + 2.3, y0: topY, y1: 0 });
    }
    // 기년전: 기둥 원 · 창살 벽 · 단청 띠 · 파란 3층 둥근 지붕 · 금 꼭지
    const Y = topY;
    meshAdd(new T.CylinderGeometry(8.9, 9.1, 0.35, 48), M.marble, cx, Y + 0.17, cz);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + Math.PI / 12; redB.box([cx + Math.cos(a) * 8.1, 0, cz + Math.sin(a) * 8.1], t0, 0.5, 0.5, 6.2, Y + 0.35); }
    { const lt = M.lattice2.map.clone(); lt.needsUpdate = true; lt.repeat.set(14, 1); const lm = new T.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.7 });
      meshAdd(new T.CylinderGeometry(7.2, 7.2, 5.6, 48, 1, true), lm, cx, Y + 0.35 + 2.8, cz); }
    meshAdd(new T.CylinderGeometry(8.5, 8.5, 0.8, 48, 1, true), danMat(16), cx, Y + 6.15, cz);
    meshAdd(new T.CylinderGeometry(8.4, 8.4, 0.2, 48), M.redDark, cx, Y + 6.55, cz);
    meshAdd(roundRoof(11.4, 2.7), M.roofB, cx, Y + 6.6, cz);
    meshAdd(new T.CylinderGeometry(6.3, 6.3, 3.2, 40, 1, true), M.plaster, cx, Y + 6.6 + 0.8 + 1.6, cz);
    meshAdd(new T.CylinderGeometry(6.45, 6.45, 0.6, 40, 1, true), danMat(12), cx, Y + 6.6 + 0.8 + 3.0, cz);
    const y2 = Y + 6.6 + 0.8 + 3.3; meshAdd(roundRoof(9.0, 2.5), M.roofB, cx, y2, cz);
    meshAdd(new T.CylinderGeometry(4.6, 4.6, 2.8, 36, 1, true), M.plaster, cx, y2 + 0.8 + 1.4, cz);
    meshAdd(new T.CylinderGeometry(4.75, 4.75, 0.55, 36, 1, true), danMat(9), cx, y2 + 0.8 + 2.6, cz);
    const y3 = y2 + 0.8 + 2.85; meshAdd(roundRoof(6.8, 3.8), M.roofB, cx, y3, cz);
    meshAdd(new T.SphereGeometry(0.8, 16, 12), M.gold, cx, y3 + 4.3, cz); meshAdd(new T.ConeGeometry(0.35, 1.4, 10), M.gold, cx, y3 + 5.5, cz); meshAdd(new T.CylinderGeometry(0.5, 0.7, 0.6, 12), M.gold, cx, y3 + 3.8, cz);
    circ(cx, cz, 8.5, 40, Y - 0.5);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; glowPts.push(cx + Math.cos(a) * 8.6, Y + 5.6, cz + Math.sin(a) * 8.6); }
    infoBox('temple', cx, Y + 12, cz, 18, 22, 18);
    signPost(cx + 7, TH.z1 + 4, 0, 'temple');
  }

  // ================= 병마용 갱 (서남) =================
  const PIT = { x0: -29.5, x1: -12.5, z0: -19, z1: 17, d: 1.5 };
  function soldierGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const clay = [0.34, 0.21, 0.13], dark = [0.23, 0.14, 0.09], light = [0.42, 0.28, 0.18];
    const b = (w, h, d, x, y, z, c) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, c); };
    b(0.62, 0.12, 0.62, 0, 0.06, 0, dark);
    b(0.15, 0.62, 0.41, 0, 0.43, 0, clay);
    b(0.5, 0.5, 0.56, 0, 0.95, 0, light);
    b(0.3, 0.46, 0.44, 0, 1.38, 0, clay); b(0.32, 0.36, 0.48, 0.02, 1.4, 0, dark);
    b(0.12, 0.5, 0.12, 0.08, 1.28, -0.3, clay); b(0.12, 0.5, 0.12, 0.12, 1.3, 0.3, clay);
    { const g = new T.IcosahedronGeometry(0.15, 0); g.scale(1, 1.15, 0.95); g.translate(0.02, 1.76, 0); add(g, light); }
    b(0.12, 0.1, 0.12, -0.04, 1.93, 0.05, dark);
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function horseGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const clay = [0.32, 0.2, 0.12], dark = [0.22, 0.13, 0.08];
    const b = (w, h, d, x, y, z, c) => { const g = new T.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, c); };
    b(1.5, 0.6, 0.55, 0, 1.15, 0, clay);
    for (const [x, z] of [[0.58, 0.18], [0.58, -0.18], [-0.58, 0.18], [-0.58, -0.18]]) b(0.14, 0.9, 0.14, x, 0.45, z, dark);
    { const g = new T.BoxGeometry(0.32, 0.75, 0.3); g.rotateZ(-0.5); g.translate(0.85, 1.6, 0); add(g, clay); }
    b(0.55, 0.26, 0.24, 1.15, 1.9, 0, clay); b(0.1, 0.2, 0.08, 0.98, 2.1, 0.07, dark); b(0.1, 0.2, 0.08, 0.98, 2.1, -0.07, dark);
    b(0.12, 0.5, 0.1, -0.8, 1.0, 0, dark);
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function terracotta() {
    // 자금성 서쪽 뜰을 파서 만든 1호갱. 병사 = 실물 크기(약 2m) 병마용 3D 모델 5종(보병 · 궁수 · 군관 · 무릎 꿇은 궁수 · 말)
    // 모델을 불러오기 전(또는 실패하면)에는 상자 병사를 잠깐 보여줌
    const P = PIT, y = -P.d, t0 = [1, 0], HS = 2.0, SS = HS / 1.95;
    HOLES.push(P);
    earthB.quad([P.x0, y, P.z0], [P.x1, y, P.z0], [P.x1, y, P.z1], [P.x0, y, P.z1], [0, 1, 0]);
    earthB.quad([P.x0, y, P.z0], [P.x1, y, P.z0], [P.x1, 0.03, P.z0], [P.x0, 0.03, P.z0], [0, 0, 1]);
    earthB.quad([P.x0, y, P.z1], [P.x1, y, P.z1], [P.x1, 0.03, P.z1], [P.x0, 0.03, P.z1], [0, 0, -1]);
    earthB.quad([P.x0, y, P.z0], [P.x0, y, P.z1], [P.x0, 0.03, P.z1], [P.x0, 0.03, P.z0], [1, 0, 0]);
    earthB.quad([P.x1, y, P.z0], [P.x1, y, P.z1], [P.x1, 0.03, P.z1], [P.x1, 0.03, P.z0], [-1, 0, 0]);
    // 줄 배치 (중간 흙 칸막이는 없앰: 2026-12-11 요청)
    const nR = 8, span = P.z1 - P.z0, pitch = span / nR, wx0 = P.x0 + 0.8, wx1 = P.x1 - 5.4;
    // 배치: [종류, x, z, 키(m), 방향]. 모두 동쪽(+x, 가운데 어도 쪽)을 봄
    const hsh = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
    const items = [], cart = [], face = Math.PI / 2;
    for (let m = 0; m < nR; m++) {
      const zc = P.z0 + (m + 0.5) * pitch, chariot = m === 2 || m === 5;
      for (const off of [-0.85, 0.85]) for (let x = wx0 + 0.7; x < wx1 - 0.5; x += 1.85) {
        if (chariot && x > wx1 - 6.4) continue;
        const h = hsh(x, zc + off), kind = h < 0.16 ? 'off' : 'inf';
        items.push([kind, x + (hsh(zc, x) - 0.5) * 0.14, zc + off, HS * (0.97 + hsh(x + 1, zc) * 0.06), face + (hsh(x + 3, zc) - 0.5) * 0.1]);
      }
      if (chariot) { for (const off of [-1.05, -0.35, 0.35, 1.05]) items.push(['hor', wx1 - 1.4, zc + off, 1.8, face]); cart.push([wx1 - 4.0, zc]); }
    }
    // 앞줄(동쪽 끝, 선봉): 선 궁수 2열 + 무릎 꿇은 궁수 1열
    for (let r = 0; r < 3; r++) for (let z = P.z0 + 0.9; z < P.z1 - 0.6; z += 1.45) {
      const h = hsh(z, r), zz = z + (r === 1 ? 0.72 : 0);
      if (zz > P.z1 - 0.6) continue;
      if (r === 2) items.push(['kne', P.x1 - 1.3, zz, HS * 0.66, face]);
      else items.push([h < 0.75 ? 'arc' : 'inf', P.x1 - 4.3 + r * 1.4, zz, HS * (0.97 + h * 0.06), face + (h - 0.5) * 0.1]);
    }
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), c = new T.Color();
    const cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2;
    // (임시) 상자 병사 · 말
    const tmp = [];
    { const sol = items.filter((it) => it[0] !== 'hor'), im = new T.InstancedMesh(soldierGeo(), M.terra, sol.length); sol.forEach(([, x, z, s], i) => { v.set(x, y, z); sc.set(SS, SS * s / HS, SS); m4.compose(v, q.identity(), sc); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); tmp.push(im); }
    { const hor = items.filter((it) => it[0] === 'hor'), im = new T.InstancedMesh(horseGeo(), M.terra, hor.length); hor.forEach(([, x, z], i) => { v.set(x, y, z); sc.setScalar(SS); m4.compose(v, q.identity(), sc); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); tmp.push(im); }
    for (const im of tmp) LODS.push({ o: im, x: cx, z: cz, r: 170 });
    // 3D 모델 불러오기: 가까운 병사(7m 안)는 자세한 모양, 먼 병사는 가벼운 모양
    const glbUrl = (globalThis.__glbMap || {})['terracotta-tripo.glb'] || `${assetBase}theme5/terracotta-tripo.glb?v=1`;
    new GLTFLoader(LM).load(glbUrl, (g) => {
      const parts = {}; g.scene.traverse((o) => { if (o.isMesh) parts[o.name] = o; });
      const groups = {}; for (const it of items) (groups[it[0]] ||= []).push(it);
      const sets = [];
      for (const [k, arr] of Object.entries(groups)) {
        const hiM = parts[k], loM = parts[k + '_lo']; if (!hiM || !loM) { console.warn('[theme5] terracotta part missing', k); return; }
        const mat = hiM.material; mat.roughness = 0.95; mat.metalness = 0; mat.envMapIntensity = 0.6;
        const mats = new Float32Array(arr.length * 16), cols = new Float32Array(arr.length * 3);
        arr.forEach(([, x, z, s, ry], i) => { v.set(x, y, z); q.setFromEuler(e3.set(0, ry, 0)); sc.setScalar(s); m4.compose(v, q, sc); m4.toArray(mats, i * 16); const h = hsh(x * 3, z * 5); c.setRGB(1.04 + h * 0.1, 1.0 + h * 0.09, 0.95 + h * 0.08); c.toArray(cols, i * 3); });
        const mk = (geo, nm) => { const im = new T.InstancedMesh(geo, mat, arr.length); im.name = nm; im.instanceMatrix.array.set(mats); im.instanceColor = new T.InstancedBufferAttribute(cols.slice(), 3); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = true; scene.add(im); LODS.push({ o: im, x: cx, z: cz, r: 120 }); return im; };
        sets.push({ arr, mats, cols, hi: mk(hiM.geometry, 't5-terracotta-' + k), lo: mk(loM.geometry, 't5-terracotta-' + k + '-lo') });
      }
      for (const im of tmp) { scene.remove(im); const i = LODS.findIndex((q2) => q2.o === im); if (i >= 0) LODS.splice(i, 1); }
      const near = 7 * 7;
      const relod = () => {
        for (const S5 of sets) {
          let nh = 0, nl = 0; const hm = S5.hi.instanceMatrix.array, lm = S5.lo.instanceMatrix.array, hc = S5.hi.instanceColor.array, lc = S5.lo.instanceColor.array;
          S5.arr.forEach((it, i) => { const dx = it[1] - player.x, dz = it[2] - player.z; if (dx * dx + dz * dz < near) { hm.set(S5.mats.subarray(i * 16, i * 16 + 16), nh * 16); hc.set(S5.cols.subarray(i * 3, i * 3 + 3), nh * 3); nh++; } else { lm.set(S5.mats.subarray(i * 16, i * 16 + 16), nl * 16); lc.set(S5.cols.subarray(i * 3, i * 3 + 3), nl * 3); nl++; } });
          S5.hi.count = nh; S5.hi.instanceMatrix.needsUpdate = true; S5.hi.instanceColor.needsUpdate = true;
          S5.lo.count = nl; S5.lo.instanceMatrix.needsUpdate = true; S5.lo.instanceColor.needsUpdate = true;
        }
      };
      let lastK = '';
      LODF.push(() => { const k = Math.round(player.x) + ',' + Math.round(player.z); if (k === lastK) return; lastK = k; relod(); });
      relod();
    }, undefined, (err) => console.warn('[theme5] terracotta model', err));
    // 전차 (나무)
    for (const [x, z] of cart) { woodB.box([x, 0, z], t0, 2.0 * SS, 1.7 * SS, 0.5 * SS, y + 0.75 * SS); for (const s of [-1, 1]) meshAdd(new T.TorusGeometry(0.7 * SS, 0.07 * SS, 6, 16), M.wood, x, y + 0.72 * SS, z + s * 1.0 * SS); woodB.box([x + 1.6 * SS, 0, z], t0, 2.4 * SS, 0.1, 0.1, y + 0.9 * SS); }
    // 둘레 관람로 (화강암) + 철 난간
    const W = 2.6;
    granB.quad([P.x0 - W, 0.022, P.z0 - W], [P.x1 + W, 0.022, P.z0 - W], [P.x1 + W, 0.022, P.z0], [P.x0 - W, 0.022, P.z0], [0, 1, 0]);
    granB.quad([P.x0 - W, 0.022, P.z1], [P.x1 + W, 0.022, P.z1], [P.x1 + W, 0.022, P.z1 + W], [P.x0 - W, 0.022, P.z1 + W], [0, 1, 0]);
    granB.quad([P.x0 - W, 0.022, P.z0], [P.x0, 0.022, P.z0], [P.x0, 0.022, P.z1], [P.x0 - W, 0.022, P.z1], [0, 1, 0]);
    granB.quad([P.x1, 0.022, P.z0], [P.x1 + W, 0.022, P.z0], [P.x1 + W, 0.022, P.z1], [P.x1, 0.022, P.z1], [0, 1, 0]);
    const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, n = Math.round(L / 2); for (let i = 0; i <= n; i++) ironB.box([ax + (bx - ax) * i / n, 0, az + (bz - az) * i / n], [tx, tz], 0.08, 0.08, 1.05, 0); ironB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, 0.07, 0.07, 1.0); ironB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, 0.04, 0.04, 0.5); };
    const e = 0.3; rail(P.x0 - e, P.z0 - e, P.x1 + e, P.z0 - e); rail(P.x0 - e, P.z1 + e, P.x1 + e, P.z1 + e); rail(P.x0 - e, P.z0 - e, P.x0 - e, P.z1 + e); rail(P.x1 + e, P.z0 - e, P.x1 + e, P.z1 + e);
    obs(P.x0 - 0.45, P.x1 + 0.45, P.z0 - 0.45, P.z1 + 0.45, 1.1, -20);
    // 갱 안 조명 (따뜻한 빛 점)
    for (let x = P.x0 + 2; x < P.x1; x += 4) for (const z of [P.z0 + 0.5, P.z1 - 0.5]) glowPts.push(x, y + 2.2, z);
    for (let z = P.z0 + 3; z < P.z1; z += 6) for (const x of [P.x0 + 0.5, P.x1 - 0.5]) glowPts.push(x, y + 2.2, z);
    signPost(cx, P.z0 - 1.5, 0, 'terracotta');
    infoBox('terracotta', cx, y + 1.4, cz, P.x1 - P.x0, 2.8, P.z1 - P.z0);
  }
  // ================= 이화원 고급 소품 (2026-12-12): 정자 지붕 · 창살 띠 · 석등 · 버드나무 =================
  // 삼각형 감김 방향 맞추기: 첫 삼각형 면 방향이 정점 법선과 반대면 전부 뒤집음
  function fixWind(P, N, I) {
    const a = I[0] * 3, b = I[1] * 3, c = I[2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * N[a] + ny * N[a + 1] + nz * N[a + 2] < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  }
  function geoOf(P, U, I, N, C) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    if (C) g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    if (N) { g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (I) { fixWind(P, N, I); g.setIndex(I); } }
    else { if (I) g.setIndex(I); g.computeVertexNormals(); }
    return g;
  }
  // 여러 도형 합치기 (위치 · 법선 · uv · 색). cols = 도형마다 [r,g,b] (도형에 색이 없을 때)
  function mergeUV(geos, cols) {
    const gs = geos.map((g) => { if (!g.attributes.normal) g.computeVertexNormals(); return g.index ? g.toNonIndexed() : g; });
    let n = 0; for (const g of gs) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), Cc = cols ? new Float32Array(n * 3) : null; let o = 0;
    gs.forEach((g, gi) => {
      const cnt = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2);
      if (Cc) { const ca = g.attributes.color; for (let i = 0; i < cnt; i++) { if (ca) { Cc[(o + i) * 3] = ca.getX(i); Cc[(o + i) * 3 + 1] = ca.getY(i); Cc[(o + i) * 3 + 2] = ca.getZ(i); } else Cc.set(cols[gi] || [1, 1, 1], (o + i) * 3); } }
      o += cnt;
    });
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2)); if (Cc) out.setAttribute('color', new T.BufferAttribute(Cc, 3));
    return out;
  }
  // 굵기가 줄어드는 관 (나무줄기 · 용마루)
  function taperTube(pts, r0, r1, rad = 6, segs = 8) {
    const cv = new T.CatmullRomCurve3(pts), fr = cv.computeFrenetFrames(segs, false), len = cv.getLength(), P = [], N = [], U = [], I = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, c = cv.getPointAt(t), r = r0 + (r1 - r0) * t, nn = fr.normals[i], bb = fr.binormals[i];
      for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), nx = nn.x * cs + bb.x * sn, ny = nn.y * cs + bb.y * sn, nz = nn.z * cs + bb.z * sn; P.push(c.x + nx * r, c.y + ny * r, c.z + nz * r); N.push(nx, ny, nz); U.push(j / rad, (t * len) / 1.2); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    return geoOf(P, U, I, N);
  }
  // n각 지붕: 오목한 경사 + 모서리가 하늘로 들린 처마 (꼭대기 = (0,h,0), 모서리 각 = k/n·2π)
  function cornerRoof(r, h, n, lift) {
    const segT = 9, segU = 10, P = [], U = [], I = [];
    const yAt = (t, edge) => h * Math.pow(Math.max(0, t), 1.6) + lift * edge * Math.pow(1 - t, 2.2);
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, A = [Math.cos(a0) * r, Math.sin(a0) * r], B = [Math.cos(a1) * r, Math.sin(a1) * r], el = Math.hypot(B[0] - A[0], B[1] - A[1]), base = P.length / 3;
      for (let i = 0; i <= segT; i++) { const t = i / segT; for (let j = 0; j <= segU; j++) { const u = j / segU, edge = Math.pow(Math.abs(u - 0.5) * 2, 2.5), out = (1 + 0.07 * edge * (1 - t)) * (1 - t); P.push((A[0] + (B[0] - A[0]) * u) * out, yAt(t, edge), (A[1] + (B[1] - A[1]) * u) * out); U.push((el * (u - 0.5) * (1 - t)) / 1.6, (t * Math.hypot(h, r)) / 1.6); } }
      for (let i = 0; i < segT; i++) for (let j = 0; j < segU; j++) { const p = base + i * (segU + 1) + j, q = p + segU + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    // 바깥(위)을 보게
    const ny = g.attributes.normal.getY(Math.floor(segU / 2) + (segU + 1) * 2); if (ny < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
    g.userData = { yAt, r, h, n, lift };
    return g;
  }
  // 처마 앞면 띠 (지붕 테두리를 따라 th 만큼 내려옴)
  function cornerEave(r, n, lift, th) {
    const segU = 10, P = [], U = [], I = [];
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, A = [Math.cos(a0) * r, Math.sin(a0) * r], B = [Math.cos(a1) * r, Math.sin(a1) * r], base = P.length / 3;
      for (let j = 0; j <= segU; j++) { const u = j / segU, edge = Math.pow(Math.abs(u - 0.5) * 2, 2.5), out = 1 + 0.07 * edge, x = (A[0] + (B[0] - A[0]) * u) * out, z = (A[1] + (B[1] - A[1]) * u) * out, y = lift * edge; P.push(x, y, z, x, y - th, z); U.push(u * 3, 1, u * 3, 0); }
      for (let j = 0; j < segU; j++) { const p = base + j * 2; I.push(p, p + 1, p + 2, p + 2, p + 1, p + 3); }
    }
    return geoOf(P, U, I);
  }
  // 용마루 (모서리 선을 따라 처마 끝에서 하늘로 휘어 오름)
  function cornerRidges(rf, rad) {
    const { yAt, r, n } = rf.userData, out = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, pts = [];
      for (const t of [-0.07, -0.02, 0.08, 0.3, 0.55, 0.8, 0.94]) { const s = (1 + 0.07 * (1 - t)) * (1 - t), y = yAt(t, 1) + (t < 0 ? -t * r * 0.9 : 0) + rad * 0.5; pts.push(new T.Vector3(Math.cos(a) * r * s, y, Math.sin(a) * r * s)); }
      out.push(taperTube(pts, rad * 0.75, rad * 1.05, 6, 10));
    }
    return mergeUV(out);
  }
  // 정자 꼭대기 금 장식 (보주)
  function finialGeo(s) { return new T.LatheGeometry([[0, 0], [0.2, 0], [0.22, 0.07], [0.12, 0.14], [0.24, 0.32], [0.22, 0.46], [0.09, 0.56], [0.14, 0.64], [0.05, 0.8], [0, 0.92]].map(([a, b]) => new T.Vector2(a * s, b * s)), 14); }
  let spSoffitC = null;
  const spSoffit = () => spSoffitC || (spSoffitC = (() => { const m = M.dancheong.clone(); m.side = T.DoubleSide; return m; })());
  // 창살 띠 (낙양: 기둥 사이 처마 밑에 매다는 붉은 · 금 격자)
  const spFretB = new GB(1);
  let fretMatC = null;
  const fretMat = () => fretMatC || (fretMatC = (() => {
    const tx = canvasTex(256, 64, (g, W, H) => {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#9a1c12'; g.fillRect(0, 0, W, 14);
      g.fillStyle = '#d9a640'; g.fillRect(0, 10, W, 3);
      g.strokeStyle = '#a8241a'; g.lineWidth = 5;
      for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, 44); g.stroke(); }
      for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x + 8, 22); g.lineTo(x + 24, 22); g.moveTo(x, 34); g.lineTo(x + 12, 34); g.moveTo(x + 20, 34); g.lineTo(x + 32, 34); g.moveTo(x + 8, 22); g.lineTo(x + 8, 34); g.moveTo(x + 24, 22); g.lineTo(x + 24, 34); g.stroke(); }
      g.strokeStyle = '#e2b24a'; g.lineWidth = 1.5;
      for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x + 8, 22); g.lineTo(x + 24, 22); g.stroke(); }
      g.fillStyle = '#a8241a'; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 42); g.quadraticCurveTo(x + 16, 62, x + 32, 42); g.lineTo(x + 32, 46); g.quadraticCurveTo(x + 16, 66, x, 46); g.fill(); }
      g.fillStyle = '#9a1c12'; g.fillRect(0, 40, W, 5);
    });
    return new T.MeshStandardMaterial({ map: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6, emissive: 0x3a0a06, emissiveIntensity: 0.7 });
  })());
  function fretQuad(ax, az, bx, bz, y0, y1, B = spFretB) { const L = Math.hypot(bx - ax, bz - az), u = Math.max(1, Math.round(L / 1.1)); B.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], [bz - az, 0, ax - bx], [[0, 0], [u, 0], [u, 1], [0, 1]]); }
  // ---------- 초 · 등잔 · 불꽃 (2026-12-13): 물방울 불꽃(원통 빌보드) · 화사석 안 토기 등잔 · 바닥 빛 웅덩이 · 등롱 종이 속불 · 부드러운 빛 번짐 ----------
  // 떨림은 모두 셰이더 시간(WT) 하나로 (매 프레임 JS 갱신 없음). 같은 자리(0.5m 칸) = 같은 위상 → 불꽃 · 방 벽 · 빛 웅덩이가 함께 떨림.
  const CDL_MOB = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const CDL_GLSL = '\nfloat cdlH(vec2 p){return fract(sin(dot(floor(p*2.)+.5,vec2(12.9898,78.233)))*43758.5453);}\nfloat cdlFk(float t,float s){return .86+.07*sin(t*7.3+s*40.)+.05*sin(t*13.7+s*17.)+.03*sin(t*23.1+s*9.)-.08*smoothstep(.93,1.,sin(t*1.3+s*6.3));}\n';
  let cdlFlameM = null;
  function cdlFlameMat() {
    // 물방울 불꽃: 아래 푸른 띠 → 흰노랑 심 → 주황 바깥 → 위로 투명 + 아주 작은 글로우. 위아래 축 고정 빌보드 · 높이/폭 흔들림 · 휘청 · 가끔 길게 늘어남
    return cdlFlameM || (cdlFlameM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { time: WT },
      vertexShader: 'uniform float time;varying vec2 vUv;varying float vB,vA;' + CDL_GLSL + 'void main(){vUv=uv;vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);float s=cdlH(c.xz),t=time;vB=cdlFk(t,s);float st=1.+.09*sin(t*9.1+s*31.)+.06*sin(t*15.7+s*7.)+.32*pow(max(0.,sin(t*.83+s*17.)),14.);float wd=1.-.07*sin(t*11.3+s*5.);vec3 tc=cameraPosition-c;vec3 r=normalize(vec3(tc.z,0.,-tc.x)+vec3(1e-5,0.,0.));float y=max(uv.y-.18,0.);float sw=(sin(t*3.1+s*5.)*.6+sin(t*7.9+s*3.)*.4)*.12*y*y;vec3 p=c+r*(position.x*wd+sw)*sx+vec3(0.,position.y*st*sy,0.);vA=sx/(sy*st);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying vec2 vUv;varying float vB,vA;void main(){vec2 q=vec2((vUv.x-.5)*vA,vUv.y-.18);float L=.62,t=q.y/L;float w=.2*pow(clamp(t+.04,0.,1.),.42)*pow(clamp(1.-t,0.,1.),.85)*1.7;float d=abs(q.x)/max(w,1e-4);float ins=(1.-smoothstep(.5,1.,d))*step(-.04,t)*step(t,1.);float fd=1.-smoothstep(.42,1.,t);float co=(1.-smoothstep(.12,.55,d))*smoothstep(.05,.17,t)*(1.-smoothstep(.3,.62,t));float bl=smoothstep(-.04,.03,t)*(1.-smoothstep(.05,.18,t))*(1.-smoothstep(.7,1.,d));vec3 col=vec3(1.,.4,.09)*ins*fd;col=mix(col,vec3(1.,.93,.7)*1.7,co*ins);col+=vec3(.1,.2,.85)*bl*(1.-co)*.8;float hr=length(vec2(q.x,(q.y-L*.3)*.75))/(.5*vA);col+=vec3(1.,.52,.18)*exp(-hr*hr*7.)*(1.-smoothstep(.55,1.,hr))*.22;gl_FragColor=vec4(col*vB,1.);}' }));
  }
  function cdlFlames(list, w, h, parent, name) {
    if (!list.length) return null;
    const geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.32, 0);
    const im = new T.InstancedMesh(geo, cdlFlameMat(), list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.set(w * (p.k || 1), h * (p.k || 1), 1); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.renderOrder = 6; im.name = name; parent.add(im); return im;
  }
  function cdlChamberMat() {
    // 화사석 안쪽(BackSide): 벽 · 바닥 · 그을린 천장 = 불꽃에서 거리로 밝기, 토기 등잔(물레 자국 · 구운 얼룩) · 기름 면(불꽃 반사) · 그을린 심지(끝만 빨갛게)
    return new T.ShaderMaterial({ side: T.BackSide, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, fog: false, uniforms: { time: WT },
      vertexShader: 'uniform float time;varying vec3 vLP;varying float vB,vK;' + CDL_GLSL + 'void main(){vLP=position;vK=color.r;vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vB=cdlFk(time,cdlH(c.xz));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 vLP;varying float vB,vK;' + NOISE_GLSL + 'void main(){vec3 F=vec3(.072,1.607,0.);vec3 dv=vLP-F;float lit=.018/(dot(dv,dv)+.012)*vB;float n=vn(vLP.xz*60.+vLP.y*40.)*.5+vn(vec2(vLP.x+vLP.z,vLP.y)*150.)*.5;vec3 W=vec3(1.,.6,.3),col;if(vK<.5){vec3 al=vec3(.44,.4,.35)*(.7+.6*n);float so=smoothstep(1.8,1.99,vLP.y)*(1.-smoothstep(.04,.2,length(vLP.xz-F.xz)));al*=1.-.8*so;col=al*W*lit*3.4+al*.05;}else if(vK<1.5){float rg=.5+.5*sin(vLP.y*900.);vec3 al=vec3(.56,.33,.2)*(.72+.5*n)*(.92+.08*rg);al*=1.-.5*smoothstep(.5,.85,vn(vLP.xz*110.+3.));col=al*W*min(lit,.55)*1.9+al*.05;}else if(vK<2.5){float sp=exp(-length(vLP.xz-F.xz+vec2(.02,0.))*45.);col=vec3(.05,.03,.012)+vec3(1.,.72,.38)*sp*1.1*vB;}else{float tp=smoothstep(F.y-.01,F.y-.001,vLP.y);col=mix(vec3(.02,.016,.012),vec3(1.,.38,.08)*1.5*vB,tp);}gl_FragColor=vec4(col,1.);}' });
  }
  function cdlDish(y0) {
    // 손빚은 토기 등잔: 한쪽 오므린 주둥이 · 들쭉날쭉한 테 · 이 빠진 자리 + 기름 면 + 면 심지. z 뒤집어(감김 반전) BackSide 재질에서 바깥면이 보이게
    const pr = [[0, 0], [0.03, 0], [0.042, 0.004], [0.052, 0.014], [0.058, 0.026], [0.055, 0.031], [0.049, 0.023], [0.04, 0.018], [0, 0.017]];
    const d = new T.LatheGeometry(pr.map(([a, b]) => new T.Vector2(a, b)), CDL_MOB ? 10 : 16), p = d.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z); if (r < 1e-4) continue;
      const a = Math.atan2(z, x), k = Math.pow(Math.max(Math.cos(a), 0), 10), up = Math.min(1, y / 0.031), rr = r * (1 + 0.5 * k * up + 0.035 * Math.sin(3 * a + 1.3) * up + 0.02 * Math.sin(7 * a + 0.4));
      p.setXYZ(i, Math.cos(a) * rr, y + 0.006 * k * up - (Math.abs(a - 2.3) < 0.22 && up > 0.8 ? 0.004 : 0), Math.sin(a) * rr * (1 - 0.55 * k * up));
    }
    d.computeVertexNormals();
    const oil = new T.CircleGeometry(0.047, CDL_MOB ? 8 : 14); oil.rotateX(Math.PI / 2); oil.translate(0, 0.021, 0);
    const wk = new T.CylinderGeometry(0.0032, 0.0042, 0.016, 5, 1, true); wk.rotateZ(-0.35); wk.translate(0.07, 0.033, 0);
    for (const g of [d, oil, wk]) { g.scale(1, 1, -1); g.translate(0, y0, 0); }
    return [d, oil, wk];
  }
  // 바닥 빛 웅덩이 (가산 방사형, 표면에서 1.6cm + polygonOffset). lob=1: 화사석 창 6방향 빛줄기
  const cdlPoolPts = [];
  function cdlPools(list, parent, name) {
    if (!list.length) return null;
    const geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, uniforms: { time: WT },
      vertexShader: 'uniform float time;attribute vec2 cPool;varying vec2 vUv,vP;varying float vB;' + CDL_GLSL + 'void main(){vUv=uv;vP=cPool;vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vB=cdlFk(time,cdlH(c.xz));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vUv,vP;varying float vB;void main(){vec2 p=vUv*2.-1.;float r=length(p);float a=exp(-r*r*3.)*(1.-smoothstep(.6,1.,r));' + (CDL_MOB ? '' : 'if(vP.x>.5){float th=atan(-p.y,p.x);a*=mix(1.,.35+.65*smoothstep(-.2,1.,cos(6.*th)),smoothstep(.12,.4,r));}') + 'gl_FragColor=vec4(vec3(1.,.56,.24)*a*vP.y*vB,1.);}' });
    const im = new T.InstancedMesh(geo, mat, list.length), at = new Float32Array(list.length * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.set(p.r * 2, 1, p.r * 2); m4.compose(v, q, s); im.setMatrixAt(i, m4); at[i * 2] = p.lob || 0; at[i * 2 + 1] = p.I || 0.2; });
    geo.setAttribute('cPool', new T.InstancedBufferAttribute(at, 2));
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.renderOrder = 2; im.name = name; parent.add(im); return im;
  }
  // 등롱 종이: 속불 자리(가운데 아래)가 밝고 노랗게 · 가장자리 · 위아래 테는 어둡게 · 대살 줄 · 불꽃과 같이 떨림
  function cdlPaper(m) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.time = WT;
      sh.vertexShader = 'uniform float time;varying vec3 vCdlP;varying float vCdlF;' + CDL_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCdlP=position;\n#ifdef USE_INSTANCING\nvCdlF=cdlFk(time,cdlH(instanceMatrix[3].xz));\n#else\nvCdlF=cdlFk(time,.5);\n#endif\n');
      sh.fragmentShader = 'varying vec3 vCdlP;varying float vCdlF;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float hy=(vCdlP.y+.035)/.15;float hot=exp(-hy*hy);float ndv=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);float an=atan(vCdlP.z,vCdlP.x);float rib=smoothstep(.93,1.,abs(cos(an*8.)));float band=smoothstep(.17,.215,abs(vCdlP.y));float th=hot*(.35+.65*ndv);totalEmissiveRadiance*=mix(vec3(.55,.5,.5),vec3(1.05,1.9,2.1),th)*(1.-.5*rib)*(1.-.55*band)*(.55+.75*th)*vCdlF;}\n');
    };
    m.customProgramCacheKey = () => 'cdlPaper';
  }
  let cdlGlowC = null;
  const cdlGlowTex = () => cdlGlowC || (cdlGlowC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), im = g.createImageData(64, 64), e6 = Math.exp(-6); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const r = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, (Math.exp(-r * r * 6) - e6) / (1 - e6)), cc = Math.exp(-r * r * 40), i = (y * 64 + x) * 4; im.data[i] = 255; im.data[i + 1] = Math.round(196 + 44 * cc); im.data[i + 2] = Math.round(128 + 92 * cc); im.data[i + 3] = Math.round(255 * Math.min(1, a * 0.7 + cc * 0.35)); } g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
  // ---------- 석등 (육각 · 연꽃 받침 · 불 켜진 화사석 · 들린 지붕 · 보주) ----------
  const slPts = [];
  let slGeoC = null;
  function slGeo() {
    if (slGeoC) return slGeoC;
    const st = [], gl = [];
    const prism = (r0, r1, h, y, seg = 6, arr = st) => { const g = new T.CylinderGeometry(r1, r0, h, seg); g.rotateY(Math.PI / 2); g.translate(0, y + h / 2, 0); arr.push(g); };
    const lathe = (pts, y, seg = 12) => { const g = new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), seg); g.translate(0, y, 0); st.push(g); };
    prism(0.52, 0.5, 0.16, 0); prism(0.44, 0.4, 0.1, 0.16);
    lathe([[0.18, 0], [0.33, 0.01], [0.4, 0.06], [0.36, 0.11], [0.24, 0.16], [0.15, 0.17]], 0.26, 12);
    prism(0.15, 0.13, 0.95, 0.42, 8); prism(0.19, 0.19, 0.07, 0.82, 8);
    lathe([[0.12, 0], [0.24, 0.05], [0.36, 0.1], [0.44, 0.14]], 1.32, 12);
    prism(0.46, 0.45, 0.1, 1.46);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6, b = new T.BoxGeometry(0.08, 0.44, 0.08); b.rotateY(-a); b.translate(Math.cos(a) * 0.29, 1.56 + 0.22, Math.sin(a) * 0.29); st.push(b); }
    prism(0.36, 0.36, 0.06, 2.0);
    { const rf = cornerRoof(0.66, 0.34, 6, 0.12); rf.translate(0, 2.06, 0); st.push(rf); const un = new T.CircleGeometry(0.62, 6); un.rotateX(Math.PI / 2); un.translate(0, 2.06, 0); st.push(un); }
    lathe([[0, 0], [0.1, 0], [0.12, 0.06], [0.07, 0.12], [0.11, 0.2], [0.05, 0.3], [0, 0.36]], 2.36, 10);
    prism(0.25, 0.25, 0.43, 1.565, 6, gl); // 화사석 안쪽 방 (BackSide 로 안쪽 벽 · 바닥 · 천장이 보임)
    gl.push(...cdlDish(1.566)); // 토기 등잔 · 기름 · 심지
    return (slGeoC = { st: mergeUV(st), gl: mergeUV(gl, [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]]) });
  }
  function slBuild() {
    if (!slPts.length) return;
    const G = slGeo(), glowM = cdlChamberMat();
    const a = new T.InstancedMesh(G.st, M.stone, slPts.length), b = new T.InstancedMesh(G.gl, glowM, slPts.length), m4 = new T.Matrix4();
    slPts.forEach(([x, z, sc], i) => { m4.makeScale(sc, sc, sc).setPosition(x, 0, z); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
    a.castShadow = true; a.receiveShadow = true; a.name = 't5-stone-lanterns'; b.name = 't5-stone-lantern-fire';
    for (const m of [a, b]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); scene.add(m); }
    cdlFlames(slPts.map(([x, z, sc]) => ({ x: x + 0.072 * sc, y: 1.607 * sc, z, k: sc })), 0.058, 0.088, scene, 't5-cdl-flame');
    for (const [x, z, sc] of slPts) cdlPoolPts.push({ x, y: 0.016, z, r: 2.4 * sc, lob: 1, I: 0.26 });
    glowPoints(slPts.flatMap(([x, z, sc]) => [x, 1.75 * sc, z]), 1.1, scene, 't5-sl-glow', 3); // 멀리서만 보이는 작은 번짐
  }
  // ---------- 버드나무 (2026-12-12): 굽은 줄기 · 갈래 가지 · 늘어진 잎 줄기 수백 가닥 (바람에 흔들림) ----------
  let willowC = null;
  function willowHQ() {
    if (willowC) return willowC;
    const H = 4.6; let sd = 9137; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const wood = [], V = (x, y, z) => new T.Vector3(x, y, z);
    wood.push(taperTube([V(0, -0.1, 0), V(0.14, 0.9, 0.05), V(0.03, 1.8, -0.06), V(0.18, 2.5, 0.03)], 0.27, 0.15, 9, 9));
    { const f = new T.CylinderGeometry(0.25, 0.42, 0.4, 9); f.translate(0, 0.15, 0); wood.push(f); }
    const brs = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rr() * 0.6, d = V(Math.cos(a), 0, Math.sin(a)), S = V(0.18, 2.3 + rr() * 0.3, 0.03), Lr = 1.15 + rr() * 0.45, up = 1.0 + rr() * 0.5;
      const pts = [S, S.clone().addScaledVector(d, 0.45).add(V(0, 0.6, 0)), S.clone().addScaledVector(d, Lr * 0.8).add(V(0, up, 0)), S.clone().addScaledVector(d, Lr + 0.35).add(V(0, up - 0.2, 0))];
      wood.push(taperTube(pts, 0.11, 0.03, 6, 8)); brs.push({ cv: new T.CatmullRomCurve3(pts), a });
    }
    const P = [], U = [], N = [], C = [], I = [];
    const strand = (P0, d, L, W, twist, dark) => {
      const side0 = V(-d.z, 0, d.x), side = side0.clone().multiplyScalar(Math.cos(twist)).addScaledVector(d, Math.sin(twist)).normalize();
      const cv = new T.CatmullRomCurve3([P0, P0.clone().addScaledVector(d, 0.24).add(V(0, 0.26, 0)), P0.clone().addScaledVector(d, 0.42).add(V(0, -0.3, 0)), P0.clone().addScaledVector(d, 0.52).add(V(0, -L * 0.6, 0)), P0.clone().addScaledVector(d, 0.58).add(V(0, -L, 0))]);
      const nrm = d.clone().add(V(0, 0.7, 0)).normalize(), segs = 6, base = P.length / 3;
      for (let i = 0; i <= segs; i++) {
        const s = i / segs, p = cv.getPoint(s), w = W * (1 - 0.4 * s) * (s < 0.08 ? 0.5 + s * 6 : 1), g = dark + (1 - dark) * Math.pow(s, 0.8);
        for (const sg of [-0.5, 0.5]) { P.push(p.x + side.x * w * sg, p.y, p.z + side.z * w * sg); U.push(sg + 0.5, 1 - s); N.push(nrm.x, nrm.y, nrm.z); C.push(g * 0.95, g, g * 0.88); }
      }
      for (let i = 0; i < segs; i++) { const p = base + i * 2; I.push(p, p + 1, p + 2, p + 2, p + 1, p + 3); }
    };
    for (const b of brs) for (let m = 0; m < 15; m++) {
      const t = 0.28 + (0.72 * m) / 14 + (rr() - 0.5) * 0.04, P0 = b.cv.getPointAt(Math.min(1, t)), aa = Math.atan2(P0.z, P0.x - 0.1) + (rr() - 0.5) * 0.9, d = V(Math.cos(aa), 0, Math.sin(aa));
      const L = Math.min(P0.y - 0.5, 1.7 + rr() * 1.4 + (P0.y - 3) * 0.3);
      strand(P0, d, L, 0.42 + rr() * 0.12, (rr() - 0.5) * 1.4, 0.55);
    }
    for (let m = 0; m < 56; m++) {
      const a = rr() * Math.PI * 2, d = V(Math.cos(a), 0, Math.sin(a)), R0 = 0.1 + rr() * 1.1, P0 = V(0.15 + d.x * R0, 3.9 + rr() * 0.55 - R0 * R0 * 0.3, 0.03 + d.z * R0);
      strand(P0, d, Math.min(P0.y - 0.7, (m % 3 ? 1.1 : 1.8) + rr() * 1.5), 0.5, (rr() - 0.5) * 1.6, 0.5);
    }
    const leaf = geoOf(P, U, I, N, C);
    const wg = mergeUV(wood);
    for (const g of [leaf, wg]) { g.scale(1 / H, 1 / H, 1 / H); g.computeBoundingSphere(); }
    const leafTex = canvasTex(128, 512, (g, W, Hh) => {
      g.clearRect(0, 0, W, Hh);
      const pal = ['#7ea845', '#94bb55', '#6a9a3a', '#a8c968', '#5d8c34', '#88b04c'];
      for (const cx0 of [30, 64, 98]) {
        g.strokeStyle = '#5b6a2c'; g.lineWidth = 2; g.beginPath(); for (let y = 0; y <= Hh; y += 8) { const x = cx0 + Math.sin(y * 0.02 + cx0) * 4; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        for (let y = 6; y < Hh - 4; y += 6) {
          const x = cx0 + Math.sin(y * 0.02 + cx0) * 4;
          for (const sg of [-1, 1]) {
            const ang = sg * (0.35 + Math.random() * 0.35), len = 20 + Math.random() * 12, wd = 3.2 + Math.random() * 1.6;
            g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = pal[(Math.random() * pal.length) | 0];
            g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wd, len * 0.45, 0, len); g.quadraticCurveTo(-wd, len * 0.45, 0, 0); g.fill();
            g.strokeStyle = 'rgba(210,235,160,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, len - 2); g.stroke(); g.restore();
          }
        }
      }
    });
    leafTex.wrapS = leafTex.wrapT = T.ClampToEdgeWrapping; leafTex.anisotropy = 4;
    const barkTex = canvasTex(64, 128, (g, W, Hh) => { g.fillStyle = '#5a4434'; g.fillRect(0, 0, W, Hh); for (let k = 0; k < 60; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(30,20,14,.5)' : 'rgba(120,98,78,.35)'; g.fillRect(Math.random() * W, Math.random() * Hh, 1.5 + Math.random() * 2.5, 10 + Math.random() * 30); } });
    const wind = { get value() { return (performance.now() * 0.001) % 3600; } };
    const leafM = new T.MeshStandardMaterial({ map: leafTex, alphaTest: 0.42, side: T.DoubleSide, vertexColors: true, roughness: 0.85, metalness: 0 });
    leafM.onBeforeCompile = (sh) => { sh.uniforms.tW = wind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.13;\n#else\nfloat ph=0.;\n#endif\nfloat sw=pow(1.-uv.y,1.6);\ntransformed.x+=sin(tW*1.4+ph+position.y*6.)*sw*.035;\ntransformed.z+=cos(tW*1.1+ph+position.x*7.)*sw*.03;'); };
    const woodM = new T.MeshStandardMaterial({ map: barkTex, color: 0xb09a88, roughness: 0.95, metalness: 0 });
    return (willowC = { leaf, wood: wg, leafM, woodM });
  }
  function willowMeshes(list) {
    if (!list.length) return [];
    const W = willowHQ(), a = new T.InstancedMesh(W.wood, W.woodM, list.length), b = new T.InstancedMesh(W.leaf, W.leafM, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    let sd = 4242; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    list.forEach(([x, y, z, sc], i) => { const k = sc * 4.6; e.set(0, rr() * 6.283, 0); q.setFromEuler(e); v.set(x, y, z); s.set(k, k * (0.9 + rr() * 0.22), k); m4.compose(v, q, s); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); c.setHSL(0.2 + rr() * 0.06, 0.4 + rr() * 0.2, 0.78 + rr() * 0.14); b.setColorAt(i, c); });
    a.castShadow = true; a.receiveShadow = true; b.castShadow = false; b.receiveShadow = true; a.name = 't5-willow-wood'; b.name = 't5-willow-leaves';
    for (const m of [a, b]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); scene.add(m); }
    return [a, b];
  }
  // ================= 이화원 (동북): 호수 · 섬 정자 · 십칠공교 · 장랑 · 불향각 · 석방 =================
  const SP = { cx: 74, cz: -49, rx: 20.5, rz: 23, isl: [79, -55, 5.5] };
  function summerPalace() {
    const pts = shorePoly(SP.cx, SP.cz, SP.rx, SP.rz, 80, 0.09, 2);
    waterBody(pts, { isl: [SP.isl] });
    const [ix, iz, ir] = SP.isl;
    FLOORS.push({ k: 'circle', x: ix, z: iz, r: ir, y: 0 });
    roundPavilion(ix, iz, 2.4, 3.0, 0.3, { n: 8, mat: 'roofG', h: 2.4, door: 0 });
    // 십칠공교: 섬 → 동쪽 물가 (x 방향 아치 다리)
    { let xe = ix + ir; for (let x = ix + ir; x < 104; x += 0.25) { if (!inPoly(x, iz, pts)) { xe = x; break; } }
      const x0 = ix + ir - 0.6, x1 = xe + 1.6, hw = 1.7, hh = 1.5, n = 34, yAt = (t) => hh * Math.sin(Math.PI * t);
      for (let i = 0; i < n; i++) { const t0b = i / n, t1b = (i + 1) / n, xa = x0 + (x1 - x0) * t0b, xb = x0 + (x1 - x0) * t1b, ya = yAt(t0b), yb = yAt(t1b);
        marbleB.quad([xa, ya + 0.04, iz - hw], [xb, yb + 0.04, iz - hw], [xb, yb + 0.04, iz + hw], [xa, ya + 0.04, iz + hw], [0, 1, 0]);
        for (const s of [-1, 1]) marbleB.quad([xa, -0.6, iz + s * hw], [xb, -0.6, iz + s * hw], [xb, yb + 0.04, iz + s * hw], [xa, ya + 0.04, iz + s * hw], [0, 0, s]); }
      // 아치 구멍 느낌: 어두운 반원 판 (양쪽)
      const nA = 7; for (let k = 0; k < nA; k++) { const t = (k + 0.5) / nA, xc = x0 + (x1 - x0) * t, top = yAt(t) - 0.3, r = Math.min(0.9, top + 0.4); if (r < 0.3) continue; for (const s of [-1, 1]) { const g = new T.CircleGeometry(r, 14, 0, Math.PI); const m = meshAdd(g, M.basin, xc, -0.45, iz + s * (hw + 0.02), scene, false); m.rotation.y = s > 0 ? 0 : Math.PI; } }
      for (const s of [-1, 1]) { balustrade(x0, iz + s * (hw - 0.15), x1, iz + s * (hw - 0.15), (t) => yAt(t) + 0.04, { h: 0.85, step: 1.25 }); obs(x0, x1, iz + s * hw - 0.2, iz + s * hw + 0.2, 4, -10); }
      FLOORS.push({ k: 'archX', x0, x1, z0: iz - hw, z1: iz + hw, h: hh }); PASS.push([x0, x1, iz - hw, iz + hw]);
      for (const s of [-1, 1]) { const m = meshAdd(new T.SphereGeometry(0.4, 10, 8), M.bronze, x1 + 0.6, 0.9, iz + s * 2.6); void m; marbleB.box([x1 + 0.6, 0, iz + s * 2.6], [1, 0], 1, 1, 0.5, 0); circ(x1 + 0.6, iz + s * 2.6, 0.6, 1.4); }
    }
    // 장랑 (북쪽 물가를 따라 긴 회랑)
    { const z = -80.5, x0 = 51, x1 = 99, w = 3.4, ch = 2.9, n = Math.round((x1 - x0) / 2.4);
      marbleB.box([(x0 + x1) / 2, 0, z], [1, 0], x1 - x0 + 1, w + 0.8, 0.3, 0);
      FLOORS.push({ k: 'rect', x0: x0 - 0.5, x1: x1 + 0.5, z0: z - w / 2 - 0.4, z1: z + w / 2 + 0.4, y: 0.3 });
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; for (const s of [-1, 1]) { redB.box([x, 0, z + s * w / 2], [1, 0], 0.24, 0.24, ch, 0.3); circ(x, z + s * w / 2, 0.2, ch + 1); } redB.box([x, 0, z], [0, 1], w, 0.16, 0.22, ch + 0.08); }
      for (const s of [-1, 1]) { dancB.box([(x0 + x1) / 2, 0, z + s * w / 2], [1, 0], x1 - x0, 0.34, 0.42, ch - 0.15); greenRailing((x0 + x1) / 2, z + s * w / 2, x1 - x0); }
      // 기둥 사이 낙양 창살
      for (let i = 0; i < n; i++) { const xa = x0 + ((x1 - x0) * i) / n + 0.14, xb = x0 + ((x1 - x0) * (i + 1)) / n - 0.14; for (const s of [-1, 1]) fretQuad(xa, z + s * (w / 2 + 0.01), xb, z + s * (w / 2 + 0.01), ch - 0.62, ch - 0.15); }
      roofParts.push({ geo: roofGeo(x1 - x0 + 2.4, w + 2.2, 1.5, { ridge: x1 - x0, lift: 0.25, seg: 5 }), x: (x0 + x1) / 2, y: ch + 0.3, z, ry: 0, mat: 'roofG' });
      OBS.push([x0 - 1.2, x1 + 1.2, z - (w + 2.2) / 2, z + (w + 2.2) / 2, ch + 0.3 + 1.5 + 0.35, ch + 0.2, 1]); // 카메라 전용(7번째 값 1): 축소 장랑 지붕을 카메라가 뚫고 넘어가 화면이 지붕으로 덮이던 것 막음 (2026-12-15)
      for (let i = 0; i < n; i += 3) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; lanternPts.push({ x, y: ch - 0.25, z, s: 0.55 }); glowPts.push(x, ch - 0.3, z); }
    }
    // 불향각 (돌 기단 위 팔각 3층)
    { const cx = 75, cz = -96, t0 = [1, 0];
      for (const [hw, y0] of [[7.5, 0], [6.2, 1.6], [5.0, 3.2]]) { stoneB.box([cx, 0, cz], t0, hw * 2, hw * 2, 1.6, y0); balustrade(cx - hw + 0.3, cz + hw - 0.3, cx + hw - 0.3, cz + hw - 0.3, y0 + 1.6, { h: 0.8 }); }
      obs(cx - 7.6, cx + 7.6, cz - 7.6, cz + 7.6, 40);
      let y = 4.8; const tiers = [[4.2, 4.6, 6.8, 2.0], [3.4, 3.8, 5.6, 1.8], [2.6, 3.2, 4.6, 3.0]];
      for (const [r, h, rr, rh] of tiers) {
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; redB.box([cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r], t0, 0.34, 0.34, h, y); }
        { const lt = M.lattice2.map.clone(); lt.needsUpdate = true; lt.repeat.set(8, 1); const lm = new T.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.7 }); const m = meshAdd(new T.CylinderGeometry(r - 0.35, r - 0.35, h - 0.4, 8, 1, true), lm, cx, y + h / 2, cz); m.rotation.y = Math.PI / 8; }
        const b = meshAdd(new T.CylinderGeometry(r + 0.2, r + 0.2, 0.5, 8, 1, true), danMat(12), cx, y + h - 0.25, cz); b.rotation.y = Math.PI / 8;
        const rf = meshAdd(roundRoof(rr, rh, { seg: 8 }), M.roofY, cx, y + h, cz); rf.rotation.y = Math.PI / 8;
        y += h + rh * 0.45;
      }
      meshAdd(new T.SphereGeometry(0.6, 12, 10), M.gold, cx, y + 1.6, cz);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; glowPts.push(cx + Math.cos(a) * 4.6, 8.6, cz + Math.sin(a) * 4.6); }
    }
    // 석방 (돌배, 2026-12-12 고급화): 뾰족한 뱃머리 대리석 선체 + 갑판 난간 + 붉은 둥근 기둥 2층 누각 · 들린 처마 · 용마루 · 처마 등
    { const x = 58.5, z = -42, t = [0, 1];
      { const sh = new T.Shape(), hw = 2.0, Zs = (zl) => -zl;
        sh.moveTo(0, Zs(-7.4)); sh.quadraticCurveTo(hw * 1.15, Zs(-5.0), hw, Zs(-3.0)); sh.lineTo(hw, Zs(4.8)); sh.quadraticCurveTo(hw, Zs(6.7), 0, Zs(6.7)); sh.quadraticCurveTo(-hw, Zs(6.7), -hw, Zs(4.8)); sh.lineTo(-hw, Zs(-3.0)); sh.quadraticCurveTo(-hw * 1.15, Zs(-5.0), 0, Zs(-7.4));
        const g = new T.ExtrudeGeometry(sh, { depth: 1.08, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-Math.PI / 2);
        const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4);
        const m = meshAdd(g, M.marble, x, -0.6, z); m.name = 't5-stoneboat-hull';
        for (const s of [-1, 1]) balustrade(x + s * 1.82, z - 3.2, x + s * 1.82, z + 4.6, 0.6, { h: 0.5, step: 1.05 });
        balustrade(x - 1.6, z + 6.0, x + 1.6, z + 6.0, 0.6, { h: 0.5, step: 1.05 }); }
      for (const [hh, w, d, y0, i] of [[2.2, 3.0, 9, 0.6, 0], [1.8, 2.4, 5, 2.9, 1]]) {
        { const cols = []; for (const a of [-1, 1]) for (let k = 0; k <= 4; k++) { const g = new T.CylinderGeometry(0.11, 0.13, hh, 10); g.translate(a * w / 2, hh / 2, -d / 2 + (k * d) / 4); cols.push(g); } meshAdd(mergeUV(cols), M.red, x, y0, z); }
        { const lt = M.lattice2.map.clone(); lt.needsUpdate = true; lt.repeat.set(4, 1); const lm = new T.MeshStandardMaterial({ map: lt, emissiveMap: lt, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 0.4, color: 0xfff0d8 }); meshAdd(new T.BoxGeometry(w - 0.3, hh - 0.25, d - 0.3), lm, x, y0 + (hh - 0.25) / 2, z); }
        dancB.box([x, 0, z], t, d + 0.3, w + 0.3, 0.36, y0 + hh - 0.36);
        for (const a of [-1, 1]) { fretQuad(x + a * (w / 2 + 0.02), z - d / 2, x + a * (w / 2 + 0.02), z + d / 2, y0 + hh - 0.78, y0 + hh - 0.36); redB.box([x + a * (w / 2 + 0.05), 0, z], t, d, 0.08, 0.08, y0 + 0.75); }
        const n0 = roofParts.length; roofT5(roofParts, d + 1.6, w + 1.8, i ? 1.15 : 0.95, { ridge: d - 1, lift: 0.55 }, x, y0 + hh, z, 'roofG', 0.12);
        for (let j = n0; j < roofParts.length; j++) roofParts[j].ry = Math.PI / 2;
        // 가는 노란 용마루 + 양 끝 살짝 들린 장식
        if (i) { roofParts[n0].geo.userData.rf.noRidge = true; const ry = y0 + hh + 1.15, rl = d - 1; tileYB.box([x, 0, z], t, rl, 0.2, 0.2, ry - 0.08); for (const sg of [-1, 1]) { tileYB.box([x, 0, z + sg * rl / 2], t, 0.24, 0.24, 0.42, ry - 0.06); tileYB.box([x, 0, z + sg * (rl / 2 + 0.1)], t, 0.18, 0.18, 0.16, ry + 0.34); } }
        for (const a of [-1, 1]) for (const b of [-1, 1]) { lanternPts.push({ x: x + a * (w / 2 + 0.55), y: y0 + hh - 0.35, z: z + b * (d / 2 + 0.4), s: 0.45 }); }
      }
      for (const a of [-1, 1]) redB.box([x + a * 1.35, 0, z], t, 5.2, 0.08, 0.08, 2.9 + 0.75);
    }
    // 남쪽 산책길 (자금성 동문 → 이화원 · 계림)
    if (!SP.compact) granB.quad([FC.x + FC.th / 2, 0.022, FC.sideGate[0] - 1], [104.2, 0.022, FC.sideGate[0] - 1], [104.2, 0.022, FC.sideGate[1] + 1], [FC.x + FC.th / 2, 0.022, FC.sideGate[1] + 1], [0, 1, 0]);
    // 물가 버드나무
    for (let k = 0; k < pts.length; k += 3) { const [px, pz] = pts[k], dx = px - SP.cx, dz = pz - SP.cz, L = Math.hypot(dx, dz), x = px + (dx / L) * 4.2, z = pz + (dz / L) * 4.2; if (z < -76 || x > 100 || (Math.abs(z - iz) < 4 && x > ix)) continue; if (z > -24 && z < -4) continue; treeLists.willow.push([x, 0, z, 0.9 + ((k * 7) % 5) * 0.06]); }
    signPost(64, -19.5, 0, 'summer');
    infoBox('summer', 75, 9, -96, 12, 18, 12);
  }
  function greenRailing(cx, z, L) { const n = Math.round(L / 2.4); for (let i = 0; i < n; i++) { const x = cx - L / 2 + (i + 0.5) * L / n; woodB.box([x, 0, z], [1, 0], L / n - 0.3, 0.1, 0.08, 0.95); woodB.box([x, 0, z], [1, 0], L / n - 0.3, 0.22, 0.06, 0.55); } }

  // ================= 계림 · 장가계 (동남): 돌기둥 봉우리 연못 + 둥근 봉우리 강 =================
  const KA = { n: [73, 30, 21, 16], s: [71, 80, 25, 15] };
  const rockParts = { p: [], c: [] }, karstPeaks = [];
  function rockColumn(x, z, R, H, o = {}) {
    // 둥근 봉우리(gl) 또는 돌기둥(zj): 층층이 흔들린 원통 + 꼭대기 숲색
    const segA = 11, segY = Math.max(8, Math.round(H / 2.2)), gl = !!o.gl, base = o.y ?? -1.2, seed = x * 0.37 + z * 0.21;
    const rAt = (t, a) => { const prof = gl ? Math.pow(Math.max(0, 1 - Math.pow(t, 1.7)), 0.55) : (1 - 0.18 * t) * (t > 0.92 ? Math.sqrt(Math.max(0, (1 - t) / 0.08)) * 0.6 + 0.4 : 1); return R * prof * (1 + 0.16 * Math.sin(a * 3 + seed + t * 6) + 0.1 * Math.sin(a * 5 - seed * 2 + t * 11) + 0.06 * Math.sin(t * 23 + seed)); };
    const V = [];
    for (let j = 0; j <= segY; j++) { const t = j / segY, row = []; for (let i = 0; i <= segA; i++) { const a = (i / segA) * Math.PI * 2, r = rAt(t, a), lean = Math.sin(seed) * t * t * R * 0.25; row.push([x + Math.cos(a) * r + lean, base + t * H, z + Math.sin(a) * r]); } V.push(row); }
    const col = (p, t) => { const g = t > (gl ? 0.35 : 0.86) || (Math.sin(p[0] * 1.3 + p[1] * 0.7 + p[2]) > 0.75 && t > 0.3) ? 1 : 0, s = 0.82 + 0.18 * Math.sin(p[1] * 1.7 + seed); return g ? [0.06 * s, 0.12 * s, 0.045 * s] : [0.24 * s, 0.22 * s, 0.19 * s]; };
    for (let j = 0; j < segY; j++) for (let i = 0; i < segA; i++) {
      const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i + 1], d = V[j + 1][i], t0 = j / segY, t1 = (j + 1) / segY;
      for (const [p, t] of [[a, t0], [c, t1], [b, t0], [a, t0], [d, t1], [c, t1]]) { rockParts.p.push(...p); rockParts.c.push(...col(p, t)); }
    }
    const topC = V[segY].reduce((s, p) => [s[0] + p[0] / (segA + 1), s[1] + p[1] / (segA + 1), s[2] + p[2] / (segA + 1)], [0, 0, 0]);
    for (let i = 0; i < segA; i++) { for (const p of [V[segY][i + 1], V[segY][i], [topC[0], topC[1] + R * 0.25, topC[2]]]) { rockParts.p.push(...p); rockParts.c.push(0.05, 0.11, 0.04); } }
    karstPeaks.push([x, z, R, H, gl, base]);
    return topC;
  }
  function karst() {
    // 축소판 (자금성 동쪽 뜰): 돌기둥 봉우리 연못(북) + 둥근 봉우리 연못(남)
    const pn = shorePoly(26, -67, 4.3, 10, 56, 0.13, 5), ps = shorePoly(26, -44.5, 4.1, 5.4, 48, 0.12, 8);
    waterBody(pn, { rim: 1.1, depth: 1.0 }); waterBody(ps, { rim: 1.1, depth: 1.0 });
    for (const [x, z, R, H] of [[24.3, -73.5, 1.15, 11], [27.7, -70.5, 0.95, 14], [25.3, -64.5, 1.25, 9], [28.2, -60.5, 0.85, 7.5], [23.9, -59.5, 0.75, 6], [26.6, -76.2, 0.95, 10], [26.4, -68, 0.65, 5.5]]) rockColumn(x, z, R, H, { y: -0.9 });
    for (const [x, z, R, H] of [[32.6, -73, 1.25, 16], [32.6, -62, 1.2, 13], [32.5, -51, 1.1, 11.5]]) { rockColumn(x, z, R, H, { y: -0.3 }); circ(x, z, R * 1.15, H); }
    for (const [x, z, R, H] of [[24.4, -46, 1.8, 6], [27.9, -42.6, 2.0, 7], [25.4, -41, 1.3, 4.4]]) { const onLand = !inPoly(x, z, ps); rockColumn(x, z, R, H, { gl: true, y: onLand ? -0.3 : -0.9 }); if (onLand) circ(x, z, R, H); }
    // 대나무 뗏목 + 작은 등
    { const x = 27.4, z = -48.6; for (let k = -3; k <= 3; k++) woodB.box([x, 0, z + k * 0.13], [1, 0], 2.2, 0.12, 0.1, -0.36); lanternPts.push({ x: x + 0.9, y: 0.55, z, s: 0.32 }); glowPts.push(x + 0.9, 0.55, z); woodB.box([x + 0.9, 0, z], [1, 0], 0.04, 0.04, 0.6, -0.3); }
    // 두 연못 사이 작은 정자
    roundPavilion(21.4, -53.6, 1.25, 2.0, 0.25, { n: 6, mat: 'roofG', h: 1.3, over: 0.8, door: 0 });
    mistAt(26, -67, 3.2, 20, 0.45); mistAt(26, -44.5, 2.2, 13, 0.32);
    signPost(22.4, -35.6, 0, 'karst');
    // 남쪽 산책길 → 연못가 돌길 (잔디를 밟고 들어가던 곳 마감 2027-01-02, 경계석은 roadCurbs 가 자동)
    granB.quad([25, 0.022, -38.6], [27, 0.022, -38.6], [27, 0.022, -32.9], [25, 0.022, -32.9], [0, 1, 0]);
    infoBox('karst', 26, 6, -58, 12, 14, 42);
  }
  let mistMat = null;
  function mistAt(x, y, z0, s, op) {
    const z = z0; void z;
    if (!mistMat) { const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, 'rgba(255,240,236,.16)'); gr.addColorStop(1, 'rgba(255,240,236,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; mistMat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 1, fog: true, color: 0xffe6e0 }); }
    const m = new T.Mesh(new T.PlaneGeometry(s, s), mistMat.clone()); m.material.opacity = op; m.rotation.x = -Math.PI / 2; m.position.set(x, z0, y); m.renderOrder = 3; scene.add(m);
    const ph = x * 0.1; TICKS.push((t) => { m.rotation.z = t * 0.01 + ph; });
  }
  // ================= 명소 축소 배치 =================
  // 명소 하나를 원래 좌표로 만든 뒤, 새로 생긴 정점 · 메쉬 · 충돌 · 바닥 · 물 · 장식 목록을 (cx,cz) 기준 s배로 줄여 (ox,oz)로 옮김
  const XF = { on: false, signs: [] };
  function xfBuild(fn, cx, cz, s, ox, oz) {
    const P = (x, z) => [ox + (x - cx) * s, oz + (z - cz) * s];
    // 땅에 붙은 얇은 판(|y| < 6cm)은 높이를 그대로 둬서 겹침 깜빡임을 막음
    const Y = (y) => (y > -0.06 && y < 0.06 ? y : y * s);
    const gbMark = GBS.map((b) => b.p.length);
    const nSc = scene.children.length, nO = OBS.length, nC = CIRC.length, nF = FLOORS.length, nW = WATER.length, nP = PASS.length, nH = HOLES.length;
    const nG = glowPts.length, nL = lanternPts.length, nB = bulbPts.length, nR = roofParts.length, nRk = rockParts.p.length, nLu = rockLumps.length, nFl = flowerPts.length, nLo = LODS.length, nBp = bigPines.length;
    const nT = {}; for (const k in treeLists) nT[k] = treeLists[k].length;
    XF.on = true; XF.signs = [];
    try { fn(); } finally { XF.on = false; }
    GBS.forEach((b, i) => { const p = b.p; for (let j = gbMark[i] ?? 0; j < p.length; j += 3) { const [x, z] = P(p[j], p[j + 2]); p[j] = x; p[j + 1] = Y(p[j + 1]); p[j + 2] = z; } });
    for (let i = nSc; i < scene.children.length; i++) { const o = scene.children[i], [x, z] = P(o.position.x, o.position.z); o.position.set(x, Y(o.position.y), z); o.scale.multiplyScalar(s); }
    for (let i = nO; i < OBS.length; i++) { const o = OBS[i], a = P(o[0], o[2]), b = P(o[1], o[3]); o[0] = a[0]; o[2] = a[1]; o[1] = b[0]; o[3] = b[1]; o[4] = Y(o[4]); o[5] = Y(o[5]); }
    for (let i = nC; i < CIRC.length; i++) { const c = CIRC[i], a = P(c[0], c[1]); c[0] = a[0]; c[1] = a[1]; c[2] *= s; c[3] = Y(c[3]); c[4] = Y(c[4]); }
    for (let i = nF; i < FLOORS.length; i++) {
      const f = FLOORS[i];
      if (f.k === 'circle') { const a = P(f.x, f.z); f.x = a[0]; f.z = a[1]; f.r *= s; } else { const a = P(f.x0, f.z0), b = P(f.x1, f.z1); f.x0 = a[0]; f.z0 = a[1]; f.x1 = b[0]; f.z1 = b[1]; }
      for (const k of ['y', 'y0', 'y1']) if (f[k] != null) f[k] = Y(f[k]);
      if (f.h != null) f.h *= s;
    }
    for (let i = nW; i < WATER.length; i++) {
      const w = WATER[i];
      if (w.pts) w.pts = w.pts.map(([x, z]) => P(x, z)); else { const a = P(w.x0, w.z0), b = P(w.x1, w.z1); w.x0 = a[0]; w.z0 = a[1]; w.x1 = b[0]; w.z1 = b[1]; }
      if (w.isl) w.isl = w.isl.map(([x, z, r]) => [...P(x, z), r * s]);
      if (w.y != null) w.y = Y(w.y);
      if (w.pts) { const xs = w.pts.map((p) => p[0]), zs = w.pts.map((p) => p[1]); w.bb = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; } else w.bb = [w.x0, w.x1, w.z0, w.z1];
    }
    for (let i = nP; i < PASS.length; i++) { const p = PASS[i], a = P(p[0], p[2]), b = P(p[1], p[3]); p[0] = a[0]; p[2] = a[1]; p[1] = b[0]; p[3] = b[1]; }
    for (let i = nH; i < HOLES.length; i++) { const h = HOLES[i], a = P(h.x0, h.z0), b = P(h.x1, h.z1); h.x0 = a[0]; h.z0 = a[1]; h.x1 = b[0]; h.z1 = b[1]; if (h.d != null) h.d = Y(h.d); }
    const xyz = (arr, from, st) => { for (let j = from; j < arr.length; j += st) { const [x, z] = P(arr[j], arr[j + 2]); arr[j] = x; arr[j + 1] = Y(arr[j + 1]); arr[j + 2] = z; } };
    xyz(glowPts, nG, 3); xyz(bulbPts, nB, 3); xyz(rockParts.p, nRk, 3); xyz(flowerPts, nFl, 4);
    for (let i = nL; i < lanternPts.length; i++) { const l = lanternPts[i], a = P(l.x, l.z); l.x = a[0]; l.z = a[1]; l.y = Y(l.y); l.s = (l.s || 1) * s; }
    for (let i = nR; i < roofParts.length; i++) { const r = roofParts[i], a = P(r.x, r.z); r.geo = r.geo.clone(); r.geo.scale(s, s, s); if (r.geo.userData.rf) r.geo.userData.rf.s = (r.geo.userData.rf.s || 1) * s; r.x = a[0]; r.z = a[1]; r.y = Y(r.y); }
    const tl = (L, from) => { for (let i = from; i < L.length; i++) { const t = L[i], a = P(t[0], t[2]); t[0] = a[0]; t[2] = a[1]; t[1] = Y(t[1]); t[3] *= s; } };
    for (const k in treeLists) tl(treeLists[k], nT[k] || 0);
    tl(bigPines, nBp);
    for (let i = nLu; i < rockLumps.length; i++) { const r = rockLumps[i], a = P(r[0], r[1]); r[0] = a[0]; r[1] = a[1]; r[2] *= s; }
    for (let i = nLo; i < LODS.length; i++) { const a = P(LODS[i].x, LODS[i].z); LODS[i].x = a[0]; LODS[i].z = a[1]; }
    for (const [x, z, ry, key] of XF.signs) { const a = P(x, z); signPost(a[0], a[1], ry, key); }
  }
  // 정원(풀밭)으로 남길 곳: 천단 뜰(서) · 계림 뜰(동) · 이화원 뜰(동남)
  const GARDEN5 = [[-33.4, -18.8, -81, -38], [18.8, 33.4, -81, -33], [8.6, 33.4, -30.2, 23.4]];
  // 명소별 구역 (이름 표시 · 반딧불)
  const ZN5 = { temple: [-33.5, -18.8, -81, -36], karst: [18.8, 33.5, -81, -33], summer: [8.5, 33.5, -31, 23.5], terracotta: [-33.5, -8.5, -23, 21] };
  // 자금성 뜰 바닥: 0.5m 칸으로 나눠 갱 · 연못 · 정원 자리는 비움 (정원은 아래 성곽 풀밭이 보임)
  function fcFloor() {
    const st = 0.5, x0 = -FC.x + FC.th / 2, x1 = FC.x - FC.th / 2, z0 = FC.z0, z1 = FC.z1, nx = Math.ceil((x1 - x0) / st - 1e-6), nz = Math.ceil((z1 - z0) / st - 1e-6);
    const open = (x, z) => !HOLES.some((h) => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) && !inWater(x, z) && !GARDEN5.some((g) => x > g[0] && x < g[1] && z > g[2] && z < g[3]);
    for (let j = 0; j < nz; j++) {
      const za = z0 + j * st, zb = Math.min(z1, za + st); let run = -1;
      for (let i = 0; i <= nx; i++) {
        const xa = x0 + i * st, ok = i < nx && open(Math.min(x1, xa + st / 2), (za + zb) / 2);
        if (ok && run < 0) run = i;
        if (!ok && run >= 0) { const ra = x0 + run * st, rb = Math.min(x1, xa); granB.quad([ra, 0.02, za], [rb, 0.02, za], [rb, 0.02, zb], [ra, 0.02, zb], [0, 1, 0]); run = -1; }
      }
    }
  }
  // 천단 둘레 측백 (축소 천단 북쪽 정원)
  function templeTrees() {
    for (let x = -31.8; x <= -20.2; x += 2.9) for (const z of [-79.6, -76.7, -73.8, -70.9]) treeLists.cypress.push([x + (rnd() - 0.5) * 0.8, 0, z + (rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.15]);
    for (const x of [-31.8, -29.2]) for (const z of [-47, -44, -41]) treeLists.cypress.push([x, 0, z, 0.5 + rnd() * 0.12]);
  }
  // ================= 바깥: 성곽 둘레 만리장성 · 대도시 · 강 · 푸둥 · 먼 산 능선 성벽 =================
  // 둘레 성벽 길: 서쪽 강가 → 남쪽 → 동쪽 강가 (북쪽은 와이탄 강변이라 열려 있음)
  const WO = C.half + C.para; // 3.2 (벽 중심 → 안쪽 면)
  const PER_X = C.bounds.x1 + WO, PER_Z1 = C.bounds.z1 + WO, PER_Z0 = C.bounds.z0 + 1.4;
  const PER = makePath([-PER_X, PER_Z0, -PER_X, PER_Z1, PER_X, PER_Z1, PER_X, PER_Z0], 1, 0);
  const DECOR = [];
  function perimeter() {
    const P = PER, n = P.n;
    for (let i = 0; i < n; i++) { P.G[i] = 0; P.W[i] = C.wallH; }
    const len = P.len, sW = PER_Z1 - PER_Z0, sS = sW + PER_X * 2;
    const tw = [{ s: 4.6, end: true }, { s: sW, corner: true }, { s: sS, corner: true }, { s: len - 4.6, end: true }, { s: sW + PER_X, gate: true, cl: 12.5 }];
    // 사이 망루 (약 46m마다)
    const fill = (a, b) => { const k = Math.max(1, Math.round((b - a) / 46)); for (let q = 1; q < k; q++) tw.push({ s: a + ((b - a) * q) / k }); };
    fill(4.6, sW); fill(sW, sW + PER_X); fill(sW + PER_X, sS); fill(sS, len - 4.6);
    tw.sort((a, b) => a.s - b.s);
    LAY.towers = tw;
    buildWall(P, 0, n - 1, { lanterns: 8, lanternMesh: true, towers: tw });
    for (const t of tw) { if (t.gate) southGate(P, t); else buildTower(P, t, { pavilion: !!t.corner || !!t.end, flag: true }); }
    // 성벽 안쪽 면 · 망루는 걸어서 못 지나감 (카메라는 성벽 높이까지 막힘)
    obs(-PER_X - WO - 1, -C.bounds.x1, PER_Z0 - 6, PER_Z1 + WO, C.wallH + 2); obs(C.bounds.x1, PER_X + WO + 1, PER_Z0 - 6, PER_Z1 + WO, C.wallH + 2);
    obs(-PER_X - WO, PER_X + WO, C.bounds.z1, PER_Z1 + WO + 1, C.wallH + 2);
  }
  // 남쪽 대문 (정양문 느낌): 벽돌 성문 + 2층 겹처마 누각. 대문은 닫혀 있음
  function southGate(P, tw) {
    const i = Math.round(tw.s / P.step), x = P.X[i], z = P.Z[i], t0 = [1, 0], W = 25, D = 13, H = 11;
    stoneB.box([x, 0, z], t0, W, D, H, 0);
    for (const sz of [-1, 1]) {
      const fz = z + sz * (D / 2 + 0.02);
      redB.box([x, 0, fz], t0, 4.6, 0.14, 5.4, 0);
      for (let k = 0; k < 6; k++) for (let q = 0; q < 7; q++) goldB.box([x - 1.8 + q * 0.6, 0, fz + sz * 0.09], t0, 0.1, 0.06, 0.1, 0.6 + k * 0.8);
      darkB.box([x, 0, fz], t0, 5.4, 0.2, 0.5, 5.4);
      for (const s of [-1, 1]) { lanternPts.push({ x: x + s * 3.4, y: 5.2, z: fz + sz * 0.5, s: 1.0 }); glowPts.push(x + s * 3.4, 5.15, fz + sz * 0.6); }
    }
    for (let a = -W / 2 + 0.7; a <= W / 2 - 0.6; a += 1.9) for (const sz of [-1, 1]) stoneB.box([x + a, 0, z + sz * (D / 2 - 0.3)], t0, 1.1, 0.6, 1.4, H);
    darkB.box([x, 0, z], t0, W + 0.4, D + 0.4, 0.37, H - 0.35); // 성문 돌 윗면보다 2cm 위 (같은 높이 겹침 방지)
    hall(x, z, 19, 8, 4.4, H, { double: true, mat: 'roofG', over: 2.6, h1: 2.6, dh: 2.6, h2: 4.6, lift: 1.3, bay: 3.8 });
    obs(x - W / 2, x + W / 2, z - D / 2, z + D / 2, 40);
    tw.top = H; tw.y = C.wallH;
  }
  // 먼 산 능선의 만리장성 (산맥 가장 높은 곳을 따라)
  function ridgePaths() {
    const arcs = [[-2.6, -0.5, 1], [0.35, 1.5, 2], [1.9, 2.9, 3]];
    for (const [a0, a1, seed] of arcs) {
      const raw = []; const n = Math.round((a1 - a0) * 60);
      for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; let best = 1100, bh = -1e9; for (let r = 1000; r <= 1600; r += 20) { const h = mountH(Math.cos(a) * r, Math.sin(a) * r); if (h > bh) { bh = h; best = r; } } raw.push(Math.cos(a) * best, Math.sin(a) * best); }
      const D = makePath(raw, 4, 6); void seed;
      for (let i = 0; i < D.n; i++) D.G[i] = mountH(D.X[i], D.Z[i]);
      const sm = smooth(D.G, 3); for (let i = 0; i < D.n; i++) D.W[i] = Math.max(sm[i], D.G[i]) + C.wallH;
      DECOR.push(D);
    }
    DECOR.forEach((D, k) => {
      const tw = []; for (let s = 60 + k * 17; s < D.len - 30; s += 90) tw.push({ s });
      for (const t of tw) flattenTower(D, t.s);
      buildWall(D, 0, D.n - 1, { lanterns: 0, towers: tw, deck: false, merlons: false, far: true });
      tw.forEach((t, j) => buildTower(D, t, { pavilion: j % 3 === 0 }));
    });
  }
  // ---- 만리장성 과시 연출 ----
  const GWL = { tex: { value: null }, o: { value: new T.Vector2(-340, -130) }, sz: { value: new T.Vector2(680, 470) }, I: { value: 0 } };
  const GWFX = { fire: null, smoke: null, fireGlow: null, comets: [], cometPts: null, beams: [], D: null, tick: null };
  const heroRedB = new GB(1.2), heroGoldB = new GB(1), heroWallB = new GB(2.2);
  function gwLightData(D, tw) {
    // 성벽 위 높이 · 등불 위상(7m 간격)을 위에서 내려다본 텍스처에 구워 둠 → 성벽 셰이더가 벽면에 빛 웅덩이를 그림
    const mob = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const W = mob ? 512 : 1024, H = Math.round(W * GWL.sz.value.y / GWL.sz.value.x), ox = GWL.o.value.x, oz = GWL.o.value.y, cs = GWL.sz.value.x / W;
    const best = new Float32Array(W * H).fill(1e9), data = new Uint16Array(W * H * 4), hf = T.DataUtils.toHalfFloat;
    const twAt = (s) => tw.find((q) => Math.abs(q.s - s) < (q.hero ? 8.5 : 6));
    const R = 10, rr = Math.ceil(R / cs);
    for (let s = 0; s <= D.len; s += 0.5) {
      const x = D.at(D.X, s), z = D.at(D.Z, s), y = D.at(D.W, s), ph = (s - 3) / 7 * Math.PI * 2, t = twAt(s);
      const kind = t ? (t.hero ? 3 : 2) : 1, top = t ? (t.top ?? y + 5.2) : y;
      const cx = Math.floor((x - ox) / cs), cz = Math.floor((z - oz) / cs);
      for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) {
        const i = cx + a, j = cz + b; if (i < 0 || j < 0 || i >= W || j >= H) continue;
        const wx = ox + (i + 0.5) * cs, wz = oz + (j + 0.5) * cs, d = (wx - x) ** 2 + (wz - z) ** 2; if (d > R * R) continue;
        const k = j * W + i; if (d >= best[k]) continue; best[k] = d;
        data[k * 4] = hf(t ? top : y); data[k * 4 + 1] = hf(Math.cos(ph)); data[k * 4 + 2] = hf(Math.sin(ph)); data[k * 4 + 3] = hf(kind);
      }
    }
    const tex = new T.DataTexture(data, W, H, T.RGBAFormat, T.HalfFloatType); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
    GWL.tex.value = tex; GWL.I.value = 1;
  }
  function flameMat() {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { time: WT },
      vertexShader: 'attribute float fSeed;varying vec2 vUv;varying float vS;void main(){vUv=uv;vS=fSeed;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);c.xy+=vec2(position.x*sx,position.y*sy);gl_Position=projectionMatrix*c;}',
      fragmentShader: 'uniform float time;varying vec2 vUv;varying float vS;' + NOISE_GLSL + 'void main(){float t=time*2.6+vS*13.;float n=fb(vec2(vUv.x*3.2+vS*5.,vUv.y*2.4-t));float n2=vn(vec2(vUv.x*7.,vUv.y*6.-t*1.6));float x=(vUv.x-.5)*2.+(n-.5)*.55*vUv.y;float w=(1.-vUv.y)*.92+.06;float sh=1.-smoothstep(.0,1.,abs(x)/w);float body=sh*smoothstep(1.02,.05,vUv.y+n*.55+n2*.12);body=clamp(body*1.6,0.,1.);vec3 col=mix(vec3(.95,.18,.02),vec3(1.,.62,.16),smoothstep(.15,.6,body));col=mix(col,vec3(1.,.93,.7),smoothstep(.72,1.,body));float a=body*smoothstep(0.,.06,vUv.y);gl_FragColor=vec4(col*a*1.7,a);}' });
  }
  function smokeMat() {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { time: { value: 0 } }]),
      vertexShader: 'attribute float fSeed;varying vec2 vUv;varying float vS;\n#include <fog_pars_vertex>\nvoid main(){vUv=uv;vS=fSeed;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz);float bend=uv.y*uv.y*3.;c.xy+=vec2(position.x*sx*(.5+uv.y*1.3)+bend,position.y*sy);vec4 mvPosition=c;gl_Position=projectionMatrix*c;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform float time;varying vec2 vUv;varying float vS;\n#include <fog_pars_fragment>\n' + NOISE_GLSL + 'void main(){float t=time*.32+vS*9.;float n=fb(vec2(vUv.x*2.6+vS*3.,vUv.y*3.-t));float x=abs(vUv.x-.5)*2.;float a=(1.-smoothstep(.25,.95,x+(n-.5)*.6))*smoothstep(0.,.12,vUv.y)*(1.-smoothstep(.45,1.,vUv.y))*smoothstep(.3,.75,n);vec3 col=mix(vec3(.62,.38,.2),vec3(.24,.24,.27),smoothstep(.05,.5,vUv.y));gl_FragColor=vec4(col,a*.42);\n#include <fog_fragment>\n}' });
  }
  function billboards(list, mat, w, h, name, order) {
    const geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const im = new T.InstancedMesh(geo, mat, list.length), seed = new Float32Array(list.length), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.set(w * (p.k || 1), h * (p.k || 1), 1); m4.compose(v, q, s); im.setMatrixAt(i, m4); seed[i] = rnd(); });
    geo.setAttribute('fSeed', new T.InstancedBufferAttribute(seed, 1)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.renderOrder = order; im.name = name; scene.add(im); return im;
  }
  function gwShow(D, tw) {
    GWFX.D = D;
    gwLightData(D, tw);
    const fires = [], glow = [];
    // 봉화대: 망루 지붕 위 화로 + 불꽃 (누각이 있는 망루는 바깥 모서리)
    tw.forEach((q, j) => {
      const i = Math.min(D.n - 1, Math.round(q.s / D.step)), cx = D.X[i], cz = D.Z[i], tg = [D.TX[i], D.TZ[i]], nx = -tg[1], nz = tg[0], top = q.top;
      const spots = q.hero ? [[5.2, 5.2], [-5.2, 5.2], [5.2, -5.2], [-5.2, -5.2]] : (j % 3 === 1 ? [[2.9, 2.9]] : [[0, 0]]);
      for (const [a, b] of spots) {
        const x = cx + tg[0] * a + nx * b, z = cz + tg[1] * a + nz * b, k = q.hero ? 1.15 : 1;
        gwStoneB.box([x, 0, z], tg, 1.9 * k, 1.9 * k, 0.75, top); heroGoldB.box([x, 0, z], tg, 2.1 * k, 2.1 * k, 0.16, top + 0.72);
        fires.push({ x, y: top + 0.8, z, k }); glow.push(x, top + 2.8 * k, z);
      }
    });
    GWFX.fire = billboards(fires, flameMat(), 3.6, 6.8, 't5-gw-fire', 6);
    GWFX.smoke = billboards(fires.map((f) => ({ x: f.x, y: f.y + 3.2, z: f.z, k: f.k })), smokeMat(), 7, 36, 't5-gw-smoke', 4);
    GWFX.fireGlow = glowPoints(glow, 22, scene, 't5-gw-fire-glow'); if (GWFX.fireGlow) { GWFX.fireGlow.material.color.setHex(0xff8a30); GWFX.fireGlow.frustumCulled = false; }
    // 대관문 누각
    const H = tw.find((q) => q.hero);
    if (H) {
      const i = Math.min(D.n - 1, Math.round(H.s / D.step)), cx = D.X[i], cz = D.Z[i], tg = [D.TX[i], D.TZ[i]], nx = -tg[1], nz = tg[0], top = H.top, ry = Math.atan2(tg[0], tg[1]);
      const P2 = (a, b) => [cx + tg[0] * a + nx * b, cz + tg[1] * a + nz * b];
      const L1 = 4.6, h1 = 4.4;
      for (let a = -L1; a <= L1 + 0.01; a += L1 * 2 / 3) for (const b of [-L1, L1]) { const [x, z] = P2(a, b); heroRedB.box([x, 0, z], tg, 0.55, 0.55, h1, top); heroGoldB.box([x, 0, z], tg, 0.75, 0.75, 0.22, top); }
      for (const a of [-L1, L1]) for (const b of [-L1 / 3, L1 / 3]) { const [x, z] = P2(a, b); heroRedB.box([x, 0, z], tg, 0.55, 0.55, h1, top); }
      { const [x, z] = P2(0, 0); heroGoldB.box([x, 0, z], tg, L1 * 2 + 0.9, L1 * 2 + 0.9, 0.42, top + h1 - 0.42); heroWallB.box([x, 0, z], tg, L1 * 2 - 1.6, L1 * 2 - 1.6, h1 - 0.5, top); gwFloorB.box([x, 0, z], tg, L1 * 2 + 1.2, L1 * 2 + 1.2, 0.24, top);
        roofParts.push({ geo: roofGeo(L1 * 2 + 5.2, L1 * 2 + 5.2, 2.2, { tMax: 0.48, lift: 1.4 }), x, y: top + h1, z, ry, mat: 'roofHero' });
        const y2 = top + h1 + 1.15, L2 = 3.3, h2 = 3.4;
        heroWallB.box([x, 0, z], tg, L2 * 2, L2 * 2, h2, y2);
        for (const a of [-L2, L2]) for (const b of [-L2, L2]) { const [x2, z2] = P2(a, b); heroRedB.box([x2, 0, z2], tg, 0.48, 0.48, h2, y2); }
        heroGoldB.box([x, 0, z], tg, L2 * 2 + 0.7, L2 * 2 + 0.7, 0.36, y2 + h2 - 0.3);
        roofParts.push({ geo: roofGeo(L2 * 2 + 4.4, L2 * 2 + 4.4, 3.4, { ridge: 1.4, lift: 1.25 }), x, y: y2 + h2, z, ry, mat: 'roofHero' });
        meshAdd(new T.SphereGeometry(0.55, 12, 10), M.gold, x, y2 + h2 + 3.6, z);
        // 현판: 성곽(가운데) 쪽을 보게
        const fx = -cx, fz = -cz, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl;
        plaque(scene, GW_TITLE, x + ux * (L2 + 0.42), y2 + h2 * 0.52, z + uz * (L2 + 0.42), Math.atan2(ux, uz), 6.4, { bg: '#5a1410' });
        plaque(scene, GW_TITLE, x - ux * (L2 + 0.42), y2 + h2 * 0.52, z - uz * (L2 + 0.42), Math.atan2(-ux, -uz), 6.4, { bg: '#5a1410' });
        for (const [a, b] of [[L1 + 1.9, L1 + 1.9], [-L1 - 1.9, L1 + 1.9], [L1 + 1.9, -L1 - 1.9], [-L1 - 1.9, -L1 - 1.9]]) { const [x3, z3] = P2(a, b); lanternPts.push({ x: x3, y: top + h1 - 0.9, z: z3, s: 1.35 }); }
        for (const [a, b] of [[L1, L1], [-L1, L1], [L1, -L1], [-L1, -L1]]) { const [x3, z3] = P2(a * 0.75, b * 0.75); glowPts.push(x3, top + 2.2, z3); }
        // 하늘로 솟는 황금 빛기둥 2개 (천천히 흔들림)
        const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { col: { value: new T.Color(0xffc060) }, time: WT },
          vertexShader: 'varying float vY;void main(){vY=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: 'uniform vec3 col;uniform float time;varying float vY;void main(){float a=pow(1.-vY,1.35)*(.5+.08*sin(time*1.7));gl_FragColor=vec4(col*a,a);}' });
        const bg = new T.CylinderGeometry(9, 0.9, 620, 16, 1, true); bg.translate(0, 310, 0);
        for (const sg of [-1, 1]) { const piv = new T.Group(); const [bx, bz] = P2(0, sg * 2.2); piv.position.set(bx, y2 + h2 + 1, bz); const m = new T.Mesh(bg, bm); m.frustumCulled = false; m.name = 't5-gw-beam'; piv.add(m); scene.add(piv); GWFX.beams.push({ piv, sg, ax: new T.Vector3(tg[0], 0, tg[1]) }); }
      }
      LAY.gwHero = [Math.round(cx), Math.round(top), Math.round(cz)];
    }
    // 성벽 위 황금 불빛 행렬 (빛 꼬리 2개)
    const TAIL = 34, NC = 2, pos = new Float32Array(TAIL * NC * 3), col = new Float32Array(TAIL * NC * 3);
    for (let c = 0; c < NC; c++) GWFX.comets.push({ s: (D.len / NC) * c, sp: 16 + c * 3 });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const cp = new T.Points(g, new T.PointsMaterial({ map: glowTex(), size: 4.2, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true, fog: true }));
    cp.frustumCulled = false; cp.renderOrder = 6; cp.name = 't5-gw-comets'; scene.add(cp); GWFX.cometPts = cp;
    let n = 0;
    GWFX.tick = (t, dt) => {
      if (GWFX.fireGlow) GWFX.fireGlow.material.opacity = 0.82 + 0.18 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1.2);
      if (GWFX.smoke) GWFX.smoke.material.uniforms.time.value = t;
      for (const b of GWFX.beams) b.piv.quaternion.setFromAxisAngle(b.ax, 0.13 * b.sg + Math.sin(t * 0.21 + b.sg) * 0.05);
      if ((n++ & 1) === 0) {
        const P = cp.geometry.attributes.position, C2 = cp.geometry.attributes.color, L = D.len;
        GWFX.comets.forEach((c, ci) => {
          c.s = (c.s + c.sp * dt * 2) % L;
          for (let k = 0; k < TAIL; k++) {
            const s = ((c.s - k * 1.15) % L + L) % L, idx = ci * TAIL + k, f = 1 - k / TAIL;
            P.setXYZ(idx, D.at(D.X, s), D.at(D.W, s) + 2.9, D.at(D.Z, s));
            const hb = f * f * (k === 0 ? 2.2 : 1);
            C2.setXYZ(idx, hb, hb * (0.55 + 0.4 * f), hb * 0.22 * f);
          }
        });
        P.needsUpdate = true; C2.needsUpdate = true;
      }
    };
  }
  function greatWallRing() {
    const dC = 172, pts = [];
    for (let z = -92; z < HILL.z1; z += 6) pts.push([-HILL.x - dC, z, -1, 0]);
    for (let a = Math.PI; a > Math.PI / 2; a -= 0.03) pts.push([-HILL.x + Math.cos(a) * dC, HILL.z1 + Math.sin(a) * dC, Math.cos(a), Math.sin(a)]);
    for (let x = -HILL.x; x < HILL.x; x += 6) pts.push([x, HILL.z1 + dC, 0, 1]);
    for (let a = Math.PI / 2; a > 0; a -= 0.03) pts.push([HILL.x + Math.cos(a) * dC, HILL.z1 + Math.sin(a) * dC, Math.cos(a), Math.sin(a)]);
    for (let z = HILL.z1; z > -92; z -= 6) pts.push([HILL.x + dC, z, 1, 0]);
    const raw = [];
    for (const [x, z, nx, nz] of pts) { let bs = 0, bh = -1; for (let s = -44; s <= 44; s += 4) { const h = hillH(x + nx * s, z + nz * s); if (h > bh) { bh = h; bs = s; } } raw.push(x + nx * bs * 0.65, z + nz * bs * 0.65); }
    const D = makePath(raw, 4, 8);
    for (let i = 0; i < D.n; i++) D.G[i] = groundAt(D.X[i], D.Z[i]);
    const sm = smooth(D.G, 4); for (let i = 0; i < D.n; i++) D.W[i] = Math.max(sm[i], D.G[i]) + C.wallH + 4;
    const tw = [{ s: 4.6, end: true }]; for (let s = 70; s < D.len - 40; s += 78) tw.push({ s }); tw.push({ s: D.len - 4.6, end: true });
    // 대관문: 남쪽 성벽 가운데(천안문 축 x = 0)에 가장 가까운 자리. 근처 보통 망루는 빼서 혼자 우뚝 서게
    { let bi = 0, bd = 1e18; for (let i = 0; i < D.n; i++) { const d = D.X[i] ** 2 + (D.Z[i] - (HILL.z1 + dC)) ** 2; if (d < bd) { bd = d; bi = i; } }
      const hs = bi * D.step; for (let k = tw.length - 1; k >= 0; k--) if (!tw[k].end && Math.abs(tw[k].s - hs) < 46) tw.splice(k, 1);
      tw.push({ s: hs, hero: true, cl: 6.2 }); tw.sort((a, b) => a.s - b.s); }
    for (const t of tw) flattenTower(D, t.s, t.hero ? 7.6 : 5.4);
    buildWall(D, 0, D.n - 1, { lanterns: 26, towers: tw, deck: true, merlons: true, far: true, gw: true, half: 3.4 });
    tw.forEach((t, j) => buildTower(D, t, { pavilion: !t.hero && j % 3 === 1, gw: true, big: !!t.hero }));
    try { gwShow(D, tw); } catch (e) { console.warn('[theme5] gw show', e); }
    // 성벽 위 불빛 줄 (양쪽 여장 위, 7m마다): 밤에 멀리서도 능선을 따라 성벽 선이 보이게
    const gl = [];
    for (let s = 3; s < D.len - 3; s += 7) {
      const i = Math.min(D.n - 2, Math.floor(s / D.step)), tx = D.TX[i], tz = D.TZ[i], x = D.at(D.X, s), z = D.at(D.Z, s), y = D.at(D.W, s);
      if (tw.some((q) => Math.abs(q.s - s) < 5)) continue;
      for (const sg of [-1, 1]) gl.push(x - tz * sg * (C.half + 0.3), y + 1.95, z + tx * sg * (C.half + 0.3));
    }
    for (const q of tw) { const i = Math.min(D.n - 1, Math.round(q.s / D.step)); gl.push(D.X[i], D.W[i] + 6.4, D.Z[i]); }
    LAY.gwGlow = gl;
    LAY.gwPath = D; LAY.gwTowers = tw.length;
  }
  // ---- 대도시 (창문 불빛 셰이더 · 인스턴스 한 번에) ----
  const RIV = { z0: -246, z1: -126.2 };
  const HOLE_C = { x0: -PER_X - WO - 1, x1: PER_X + WO + 1, z0: RIV.z1, z1: PER_Z1 + WO + 1 };
  function city() {
    const list = [], q = new T.Quaternion(), m4 = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    const STEP = 34, PAL = [0x8a8e96, 0x9a948a, 0x6e7a88, 0xb0a898, 0x7d8a8e, 0xa49482, 0x5c6672, 0xc0b8aa];
    for (let gx = -900; gx <= 900; gx += STEP) for (let gz = -900; gz <= 900; gz += STEP) {
      const x = gx + (rnd() - 0.5) * 12, z = gz + (rnd() - 0.5) * 12, r = Math.hypot(x, z);
      if (r > 930) continue;
      if (z > RIV.z0 - 60 && z < RIV.z1 + 12) continue;
      if (z < RIV.z0 && Math.hypot(x - 40, z + 318) < 70) continue;
      if (z > RIV.z1 - 4 && hillD(x, z) < HILL.d1 + 6) continue;
      if (Math.abs(gx % 136) < 1 || Math.abs(gz % 136) < 1) continue; // 큰길
      const pud = z < RIV.z0, dEdge = Math.max(0, Math.abs(x) - 112, z - 115);
      let h = pud ? 25 + rnd() * 70 + (Math.abs(x - 80) < 360 && z > -620 && rnd() < 0.35 ? 40 + rnd() * 110 : 0) : 70 + rnd() * 90 + (rnd() < 0.3 ? 80 + rnd() * 170 : 0);
      void dEdge;
      if (z > RIV.z1 - 4) { const dd = hillD(x, z) - HILL.d1; h *= 0.25 + 0.75 * sstep(20, 340, dd); }
      const w = 13 + rnd() * 13, d = 13 + rnd() * 13;
      list.push([x, z, w, d, h, PAL[Math.floor(rnd() * PAL.length)]]);
      if (rnd() < 0.35 && h > 40) list.push([x, z, w * 0.62, d * 0.62, h + 10 + rnd() * 30, PAL[Math.floor(rnd() * PAL.length)]]);
    }
    const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
    const im = new T.InstancedMesh(geo, M.city, list.length);
    list.forEach(([x, z, w, d, h, col], i) => { v.set(x, -0.1, z); s.set(w, h, d); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setHex(col); im.setColorAt(i, c); });
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.name = 't5-city'; scene.add(im);
    // 옥상 붉은 항공등 (높은 건물만)
    const red = []; for (const [x, z, , , h] of list) if (h > 70) red.push(x, h + 1.5, z);
    const p = glowPoints(red, 9, scene, 't5-city-red'); if (p) p.material.color.setHex(0xff5a4a);
    LAY.cityCount = list.length;
  }
  // ---- 땅: 도시 바닥 · 강 · 먼 산 ----
  function grounds() {
    // 도시 바닥 (남쪽: 성곽 자리 구멍)
    const sh = new T.Shape([new T.Vector2(-1000, -RIV.z1), new T.Vector2(1000, -RIV.z1), new T.Vector2(1000, -1000), new T.Vector2(-1000, -1000)]);
    const hp = new T.Path([new T.Vector2(HOLE_C.x0, -HOLE_C.z0), new T.Vector2(HOLE_C.x0, -HOLE_C.z1), new T.Vector2(HOLE_C.x1, -HOLE_C.z1), new T.Vector2(HOLE_C.x1, -HOLE_C.z0)]); sh.holes.push(hp);
    const g1 = new T.ShapeGeometry(sh); g1.rotateX(-Math.PI / 2); meshAdd(g1, M.cityGround, 0, -0.1, 0, scene, false);
    const g2 = new T.PlaneGeometry(2000, 1000 + RIV.z0); g2.rotateX(-Math.PI / 2); meshAdd(g2, M.cityGround, 0, -0.1, (-1000 + RIV.z0) / 2, scene, false);
    // 강 (수면 · 둑)
    const wg = new T.PlaneGeometry(2000, RIV.z1 - RIV.z0); wg.rotateX(-Math.PI / 2); const wm = meshAdd(wg, M.water, 0, -1.3, (RIV.z0 + RIV.z1) / 2, scene, false); wm.name = 't5-river';
    concB.quad([-1000, -2.4, RIV.z0], [1000, -2.4, RIV.z0], [1000, -0.1, RIV.z0], [-1000, -0.1, RIV.z0], [0, 0, 1]);
    for (const [a, b] of [[-1000, HOLE_C.x0], [HOLE_C.x1, 1000]]) concB.quad([a, -2.4, RIV.z1], [b, -2.4, RIV.z1], [b, -0.1, RIV.z1], [a, -0.1, RIV.z1], [0, 0, -1]);
    // 언덕 띠 (만리장성 능선)
    {
      const st = 4, x0 = -440, x1 = 440, z0 = -150, z1 = 440, nx = (x1 - x0) / st, nz = (z1 - z0) / st, hp = [], hh = [], hi = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * st, z = z0 + j * st, h = hillH(x, z); hh.push(h); hp.push(x, h > 0.05 ? h : 0.02, z); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c2 = a + nx + 1, d = c2 + 1; if (Math.max(hh[a], hh[b], hh[c2], hh[d]) <= 0.05) { const cx = x0 + (i + 0.5) * st, cz = z0 + (j + 0.5) * st; if (cz < RIV.z1 + 3 || hillD(cx, cz) >= HILL.d1 || (cx > HOLE_C.x0 - 2 && cx < HOLE_C.x1 + 2 && cz < HOLE_C.z1 + 2)) continue; } hi.push(a, c2, b, b, c2, d); }
      const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); hg.setIndex(hi); hg.computeVertexNormals();
      const hn = hg.attributes.normal.array, hcol = []; for (let k = 0; k < hp.length / 3; k++) { const tc = terrainColor(hp[k * 3 + 1] * 0.8, hn[k * 3 + 1], hp[k * 3], hp[k * 3 + 2]); hcol.push(tc[0] * 0.6, tc[1] * 0.58, tc[2] * 0.68); }
      hg.setAttribute('color', new T.Float32BufferAttribute(hcol, 3));
      const hm = new T.Mesh(hg, hillMaterial(false)); hm.receiveShadow = true; hm.name = 't5-hills'; scene.add(hm);
    }
    // 먼 산 (가운데는 땅 아래로)
    const N = 120, S = 6800 / N, pos = [], col = [], idx = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -3400 + i * S, z = -3400 + j * S, r = Math.hypot(x, z); pos.push(x, r < 940 ? -6 : mountH(x, z), z); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c2 = a + N + 1, d = c2 + 1; const x = -3400 + (i + 0.5) * S, z = -3400 + (j + 0.5) * S; if (Math.hypot(x, z) < 880) continue; idx.push(a, c2, b, b, c2, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nr = g.attributes.normal.array; for (let k = 0; k < pos.length / 3; k++) { const cc = terrainColor(pos[k * 3 + 1] - 60, nr[k * 3 + 1], pos[k * 3], pos[k * 3 + 2]); col.push(cc[0] * 0.5, cc[1] * 0.5, cc[2] * 0.6); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const fm = new T.Mesh(g, hillMaterial(true)); fm.name = 't5-mountains'; scene.add(fm);
  }
  // ---- 성곽 안 땅 (풀밭 · 연못 · 갱 자리는 구멍) ----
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
        for (let q2 = 0; q2 < sub; q2++) for (let p2 = 0; p2 < sub; p2++) { const sx = xa + p2 * dx, sz = za + q2 * dz; if (holeAt(sx + dx / 2, sz + dz / 2)) continue; if (inWater(sx + 0.01, sz + 0.01) || inWater(sx + dx - 0.01, sz + 0.01) || inWater(sx + 0.01, sz + dz - 0.01) || inWater(sx + dx - 0.01, sz + dz - 0.01)) continue; /* 2026-12-13 마감: 물가 · 섬 가장자리에서 풀 조각이 물 위로 삐져나와 톱니처럼 보이던 것 (물에 걸친 칸은 비움 · 물가 판석 테가 덮음) */ const base = pos.length / 3; for (const [vx, vz] of [[sx, sz], [sx + dx, sz], [sx, sz + dz], [sx + dx, sz + dz]]) { pos.push(vx, 0, vz); const n = 0.5 + 0.5 * Math.sin(vx * 0.11 + vz * 0.07) * Math.sin(vx * 0.05 - vz * 0.09); col.push(0.3 + n * 0.06, 0.4 + n * 0.06, 0.18 + n * 0.03); } idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3); }
        continue;
      }
      const a = j * (nx + 1) + i, b = a + 1, c2 = a + nx + 1, d = c2 + 1; idx.push(a, c2, b, b, c2, d);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new T.Mesh(g, terrainMat || (terrainMat = terrainMaterial(true))); m.receiveShadow = true; m.name = 't5-ground'; scene.add(m);
  }
  // 2026-12-22 빌딩 고급화: 와이탄 석조 건물이 흰 상자였음 → 화강암 벽 그림 (1층 홈 돌 · 아치창 · 키스톤, 띠 돌림, 2층 박공 창, 프리즈 · 치아 장식 · 코니스) + 밤 창 불빛
  // 한 장 = 기둥 칸 4개 (2.6m × 4) × 높이 9m. 미터 단위로 그림 (y 위로)
  function bundTex() {
    const BW = 2.6, PX = 768, PY = 672, lit = [[1, 0], [1, 1], [0, 1], [1, 1]];
    const draw = (g, emis) => {
      g.setTransform(PX / (BW * 4), 0, 0, -PY / 9, 0, PY);
      const R = (x0, y0, x1, y1, c) => { g.fillStyle = c; g.fillRect(x0, y0, x1 - x0, y1 - y0); }, W4 = BW * 4, lite = '#ece4d4';
      R(0, 0, W4, 9, emis ? '#000' : '#d2c8b4');
      if (!emis) {
        for (let i = 0; i < 1600; i++) { const x = (i * 0.6180339 % 1) * W4, y = (i * 0.7548776 % 1) * 9; R(x, y, x + 0.06, y + 0.025, i % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)'); }
        for (let y = 0.45; y < 3.4; y += 0.45) R(0, y - 0.035, W4, y + 0.01, 'rgba(60,50,40,.45)'); // 1층 홈 돌 줄눈
        for (let r = 0, y = 0; y < 3.4; r++, y += 0.45) for (let x = (r % 2) * 0.65; x < W4; x += 1.3) R(x, y, x + 0.03, y + 0.45, 'rgba(60,50,40,.3)');
        for (let y = 4.25; y < 7.7; y += 0.6) R(0, y, W4, y + 0.015, 'rgba(60,50,40,.18)');
        R(0, 3.4, W4, 3.65, '#e6dece'); R(0, 3.36, W4, 3.4, 'rgba(0,0,0,.35)'); // 띠 돌림
        R(0, 7.7, W4, 8.1, '#e2d9c6'); R(0, 7.66, W4, 7.7, 'rgba(0,0,0,.3)'); for (let x = 0.04; x < W4; x += 0.16) R(x, 8.1, x + 0.08, 8.28, lite); R(0, 8.28, W4, 9, '#e8e0cf'); R(0, 8.28, W4, 8.32, 'rgba(0,0,0,.3)');
      }
      for (let b = 0; b < 4; b++) {
        const cx = b * BW + BW / 2, glass = (on) => (emis ? (on ? '#ffc27a' : '#000') : on ? '#e9c48c' : '#2b323b'), line = emis ? '#000' : lite;
        g.fillStyle = glass(lit[b][0]); g.beginPath(); g.moveTo(cx - 0.6, 0.7); g.lineTo(cx + 0.6, 0.7); g.lineTo(cx + 0.6, 2.6); g.arc(cx, 2.6, 0.6, 0, Math.PI); g.closePath(); g.fill(); // 1층 아치창
        g.strokeStyle = line; g.lineWidth = 0.06; g.stroke(); R(cx - 0.02, 0.7, cx + 0.02, 3.2, line); R(cx - 0.6, 2.58, cx + 0.6, 2.62, line);
        R(cx - 0.5, 4.2, cx + 0.5, 6.8, glass(lit[b][1])); R(cx - 0.02, 4.2, cx + 0.02, 6.8, line); R(cx - 0.5, 6.13, cx + 0.5, 6.17, line); // 2층 창
        if (emis) continue;
        g.fillStyle = lite; g.beginPath(); g.moveTo(cx - 0.12, 3.12); g.lineTo(cx + 0.12, 3.12); g.lineTo(cx + 0.16, 3.38); g.lineTo(cx - 0.16, 3.38); g.fill(); // 키스톤
        g.lineWidth = 0.08; g.strokeRect(cx - 0.54, 4.16, 1.08, 2.68); R(cx - 0.62, 4.02, cx + 0.62, 4.18, lite); R(cx - 0.62, 4.0, cx + 0.62, 4.02, 'rgba(0,0,0,.3)');
        g.beginPath(); g.moveTo(cx - 0.68, 6.95); g.lineTo(cx + 0.68, 6.95); g.lineTo(cx, 7.42); g.closePath(); g.fill(); R(cx - 0.68, 6.91, cx + 0.68, 6.95, 'rgba(0,0,0,.3)'); // 박공
      }
    };
    return { map: canvasTex(PX, PY, (g) => draw(g, false)), em: canvasTex(PX, PY, (g) => draw(g, true)) };
  }
  // ---- 와이탄 강변 산책로 (북쪽) + 강 건너 동방명주 · 푸둥 ----
  function bund() {
    const z0 = C.bounds.z0, zq = RIV.z1, t0 = [1, 0];
    granB.quad([-PER_X, 0.024, -106], [PER_X, 0.024, -106], [PER_X, 0.024, zq], [-PER_X, 0.024, zq], [0, 1, 0]);
    // 둑 (강 쪽 돌벽) + 철 난간 + 가로등
    stoneB.quad([HOLE_C.x0, -2.4, zq], [HOLE_C.x1, -2.4, zq], [HOLE_C.x1, 0.03, zq], [HOLE_C.x0, 0.03, zq], [0, 0, -1]);
    railing(T, scene, { x0: -PER_X + 1, x1: PER_X - 1, z: z0 - 0.4, step: 2.2, h: 1.1, style: 'iron', name: 't5-bund-rail' }); // 네모 쇠 기둥 · 각진 난간대 → 둥근 주철 기둥 + 공 꼭지
    { const RL = []; for (let x = -96; x <= 96; x += 16) { RL.push([x, 0, z0 + 0.6, 0]); glowPts.push(x, 3.95, z0 + 0.6); circ(x, z0 + 0.6, 0.2, 4.4); } placeProps(T, scene, 'lamp-park', RL, { name: 't5-bund-lamp' }); } // 네모 쇠기둥 → 실사 공원 가로등
    // 벤치
    // 벤치: 상자 벤치 → 실사 공원 벤치(앉는 쪽이 강/바다 = -z)
    { const RB = []; for (let x = -88; x <= 88; x += 16) { RB.push([x, 0, z0 + 3.2, Math.PI]); obs(x - 1.15, x + 1.15, z0 + 2.9, z0 + 3.5, 1.0); } placeProps(T, scene, 'bench-park', RB, { name: 't5-bund-bench' }); }
    // 와이탄 옛 건물 느낌 (산책로 남쪽, 자금성 · 정원 사이 빈 곳에 낮은 석조 건물)
    for (const [x, w] of [[-58, 30], [52, 14]]) {
      const z = -110.5, d = 7; if (Math.abs(x) < 40) continue;
      const xa = x - w / 2, xb = x + w / 2, za = z + 1.5 - d / 2, zb = z + 1.5 + d / 2, U = (s) => (s - 1.3) / 10.4; // 기둥(왼쪽 끝에서 1.3 + 2.6k) 사이에 창이 오게
      const wall = (p, q, l, nh) => bundB.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 9, q[1]], [p[0], 9, p[1]], nh, [[U(0), 0], [U(l), 0], [U(l), 1], [U(0), 1]]);
      wall([xa, za], [xb, za], w, [0, 0, -1]); wall([xa, zb], [xb, zb], w, [0, 0, 1]); wall([xa, za], [xa, zb], d, [-1, 0, 0]); wall([xb, za], [xb, zb], d, [1, 0, 0]);
      concB.box([x, 0, z + 1.5], t0, w + 0.6, d + 0.6, 0.6, 9); concB.box([x, 0, z + 1.5], t0, w * 0.4, d * 0.7, 3.2, 9.6);
      for (let k = 0; k < Math.floor(w / 2.6); k++) { const cx = x - w / 2 + 1.3 + k * 2.6; concB.box([cx, 0, z + 1.5 - d / 2 - 0.25], t0, 0.5, 0.5, 6, 1.5); glowPts.push(cx + 1.3, 4.5, z + 1.5 - d / 2 - 0.1);
        concB.box([cx, 0, z + 1.5 + d / 2 + 0.25], t0, 0.5, 0.5, 6, 1.5); for (const s of [-1, 1]) concB.box([cx, 0, z + 1.5 + s * (d / 2 + 0.3)], t0, 0.7, 0.6, 0.22, 7.5); } // 걸는 쪽(남)에도 기둥 + 기둥 머리
      obs(x - w / 2 - 0.5, x + w / 2 + 0.5, z + 1.5 - d / 2 - 0.6, z + 1.5 + d / 2 + 0.6, 13);
    }
    // 강 위 배 몇 척 (불 켠 유람선)
    // (움직이는 유람선은 ambient() 에서)
    // 동방명주: 기둥 3개 + 큰 구 · 작은 구 · 가는 탑
    { const x = 40, z = -318, base = -0.1;
      // (gq2) 민무늬 분홍 공 · 회색 막대 → 은빛 틀 유리 판 구(전망대 창 띠, 밤엔 판이 은은히 빛남) + 이음줄 · 세로 LED 줄 콘크리트 기둥. 무늬 난수는 따로(Math.random 순서 그대로), 폰은 캔버스 절반
      const q = matchMedia('(pointer: coarse)').matches ? 1 : 2, rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
      const glass = (em) => canvasTex(256 * q, 128 * q, (g, w, h) => { const r = rng(97), cw = w / 48, rh = h / 24, fw = q * 0.7;
        for (let j = 0; j < 24; j++) for (let i = 0; i < 48; i++) { const k = 0.88 + r() * 0.2; g.fillStyle = em ? `rgb(${112 * k | 0},${22 * k | 0},${62 * k | 0})` : `rgb(${178 * k | 0},${68 * k | 0},${118 * k | 0})`; g.fillRect(i * cw, j * rh, cw + 1, rh + 1); }
        for (const [a, b] of [[0.455, 0.49], [0.51, 0.545]]) for (let i = 0; i < 48; i++) { const k = 0.7 + r() * 0.4; g.fillStyle = em ? `rgb(${190 * k | 0},${118 * k | 0},${66 * k | 0})` : `rgb(${222 * k | 0},${192 * k | 0},${166 * k | 0})`; g.fillRect(i * cw, a * h, cw + 1, (b - a) * h); } // 전망대 유리 띠 두 줄(칸마다 불빛 조금씩 다르게)
        g.fillStyle = em ? 'rgba(30,4,16,.8)' : 'rgba(230,215,228,.55)'; for (let i = 0; i <= 48; i++) g.fillRect(i * cw - fw / 2, 0, fw, h); for (let j = 0; j <= 24; j++) g.fillRect(0, j * rh - fw / 2, w, fw); }); // 은빛 틀
      const col = (em) => canvasTex(64 * q, 256 * q, (g, w, h) => { const r = rng(31); g.fillStyle = em ? '#000' : '#d8d5cf'; g.fillRect(0, 0, w, h);
        if (!em) { for (let i = 0; i < 220; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(90,86,80,.07)'; g.fillRect(r() * w, r() * h, q * (1 + r() * 2), q * (6 + r() * 26)); } g.fillStyle = 'rgba(120,116,110,.8)'; for (const v of [0, 1 / 3, 2 / 3]) g.fillRect(0, v * h, w, q); } // 결 · 이음줄
        for (const u of [1 / 6, 1 / 2, 5 / 6]) { const c = u * w, hw = w * 0.05, lc = em ? '255,255,255' : '244,239,255', gr = g.createLinearGradient(c - hw, 0, c + hw, 0); gr.addColorStop(0, `rgba(${lc},0)`); gr.addColorStop(0.5, `rgb(${lc})`); gr.addColorStop(1, `rgba(${lc},0)`); g.fillStyle = gr; g.fillRect(c - hw, 0, hw * 2, h); } }); // 세로 LED 줄 3개
      const pM = new T.MeshStandardMaterial({ map: glass(false), emissiveMap: glass(true), emissive: 0xffffff, emissiveIntensity: 0.9, metalness: 0.55, roughness: 0.24 });
      const cM = new T.MeshStandardMaterial({ map: col(false), emissiveMap: col(true), emissive: 0xcdb8ff, emissiveIntensity: 1.2, roughness: 0.55, metalness: 0.12 });
      const cyl = (r0, r1, h, seg) => { const geo = new T.CylinderGeometry(r0, r1, h, seg), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * h / 12); return geo; }; // 무늬 12m 마다 한 번
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; meshAdd(cyl(3.2, 3.6, 92, 12), cM, x + Math.cos(a) * 7, base + 46, z + Math.sin(a) * 7, scene, false); const leg = meshAdd(cyl(1.6, 2.2, 42, 8), cM, x + Math.cos(a) * 16, base + 17, z + Math.sin(a) * 16, scene, false); leg.rotation.set(-Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42); }
      meshAdd(new T.SphereGeometry(16, 32, 20), pM, x, base + 32, z, scene, false);
      meshAdd(new T.SphereGeometry(11, 28, 18), pM, x, base + 98, z, scene, false);
      meshAdd(cyl(2.2, 3.4, 40, 12), cM, x, base + 128, z, scene, false);
      meshAdd(new T.SphereGeometry(4.5, 18, 12), pM, x, base + 150, z, scene, false);
      meshAdd(cyl(0.6, 1.4, 34, 8), cM, x, base + 171, z, scene, false);
      for (const y of [12, 22, 42, 62, 80, 112, 140]) glowPts.push(x + 4, base + y, z + 17);
      const pts = []; for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; pts.push(x + Math.cos(a) * 16.4, base + 32, z + Math.sin(a) * 16.4, x + Math.cos(a) * 11.4, base + 98, z + Math.sin(a) * 11.4); }
      const p = glowPoints(pts, 6, scene, 't5-pearl-ring'); if (p) p.material.color.setHex(0xff7ab8);
    }
    // 푸둥 마천루 (상표 없는 모양): 위로 갈수록 좁아지는 높은 탑 · 계단식 탑 · 꼭대기에 구멍 난 판 모양 탑
    { // 밤 유리창 (짙은 유리 + 켜진 창 몇 개)
      const wtx = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#0e1522'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const r = Math.random(); g.fillStyle = r < 0.34 ? (r < 0.08 ? '#a8c4f0' : '#f0c890') : r < 0.6 ? '#1b2639' : '#121a29'; g.fillRect(x * 32 + 5, y * 32 + 7, 22, 18); } });
      wtx.wrapS = wtx.wrapT = T.RepeatWrapping; wtx.colorSpace = T.SRGBColorSpace;
      const glassMat = (rx, ry) => { const t = wtx.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.4, metalness: 0.3 }); };
      const gbox = (x, z, w, d, h, y0) => meshAdd(new T.BoxGeometry(w, h, d), glassMat(Math.max(1, Math.round(w / 16)), Math.max(1, Math.round(h / 16))), x, y0 + h / 2, z, scene, false);
      const tall = (x, z, r0, r1, h, seg) => { const m = meshAdd(new T.CylinderGeometry(r1, r0, h, seg, 1, true), glassMat(seg, Math.round(h / 16)), x, h / 2 - 0.1, z, scene, false); m.rotation.y = 0.3; return m; };
      tall(150, -330, 22, 12, 236, 9); meshAdd(new T.ConeGeometry(12, 18, 9), glassMat(9, 1), 150, 236 + 9, -330, scene, false).rotation.y = 0.3; // (gq2) 회색 원뿔 → 탑과 같은 유리 왕관, 면 방향도 탑에 맞춤
      for (let k = 0; k < 9; k++) { const s = 1 - k * 0.09; gbox(90, -372, 34 * s, 34 * s, 22, k * 22); } meshAdd(new T.ConeGeometry(5, 26, 8), M.gold, 90, 9 * 22 + 13, -372, scene, false);
      { const x = 128, z = -405, w = 40, d = 30, h = 210; gbox(x, z, w, d, h - 34, 0); for (const s of [-1, 1]) gbox(x + s * (w / 2 - 5), z, 10, d, 34, h - 34); gbox(x, z, w + 0.6, d + 0.6, 8.3, h - 8); } // 위 판을 기둥보다 30cm 크게 (같은 면 겹침 → 먼 거리 깜빡임 방지)
      const gl = []; for (const [x, z, h] of [[150, -330, 236], [90, -372, 198], [128, -405, 210]]) for (let y = 30; y < h; y += 30) gl.push(x, y, z + 24);
      const p = glowPoints(gl, 7, scene, 't5-pudong-glow'); if (p) p.material.color.setHex(0xa8d0ff);
    }
    signPost(-14, -110, 0, 'bund');
    infoBox('bund', 0, 3, -122, 60, 6, 6);
  }
  function liningTex() {
    // 실내 벽: 아래 붉은 옻칠 · 가운데 짙은 나무 판(칸 뒤) · 위 흰 회벽 + 구름무늬 띠
    return canvasTex(256, 1024, (g, w, h) => {
      const yAt = (m) => h - (m / 7.9) * h;
      g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3b2216'; g.fillRect(0, yAt(4.25), w, yAt(0.45) - yAt(4.25));
      g.fillStyle = '#8e2418'; g.fillRect(0, yAt(0.45), w, h - yAt(0.45));
      g.fillStyle = '#d9a84a'; g.fillRect(0, yAt(4.3), w, 6); g.fillRect(0, yAt(0.5), w, 5);
      const by = yAt(7.15), bh = yAt(6.45) - by; g.fillStyle = '#1f5a4c'; g.fillRect(0, by, w, bh); g.fillStyle = '#d9a84a'; g.fillRect(0, by - 4, w, 4); g.fillRect(0, by + bh, w, 4);
      g.strokeStyle = '#e8c27a'; g.lineWidth = 4; for (let k = 0; k < 2; k++) { const cx = w * (0.25 + k * 0.5), cy = by + bh / 2; g.beginPath(); g.arc(cx - 14, cy, 12, Math.PI * 0.2, Math.PI * 1.6); g.arc(cx + 14, cy, 12, Math.PI * 1.4, Math.PI * 0.8, true); g.stroke(); }
    }, 1, 1);
  }
  function cofferTex() {
    // 천장 우물반자: 청록 · 금 · 붉은 테 (꽃 문양)
    return canvasTexHi(512, 512, (g, w, h) => {
      g.fillStyle = '#7a2a1c'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = i * s, y = j * s; g.fillStyle = '#1f4f5a'; g.fillRect(x + 8, y + 8, s - 16, s - 16); g.strokeStyle = '#d9a84a'; g.lineWidth = 4; g.strokeRect(x + 12, y + 12, s - 24, s - 24);
        g.fillStyle = '#2f7a6a'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e8c27a'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(x + s / 2 + Math.cos(a) * s * 0.17, y + s / 2 + Math.sin(a) * s * 0.17, s * 0.09, s * 0.045, a, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.07, 0, Math.PI * 2); g.fill();
      }
    }, 2, 3, 3);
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
    const inner = canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b3a22'); gr.addColorStop(1, '#1c0e08'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    inner.wrapS = inner.wrapT = T.ClampToEdgeWrapping;
    const back = canvasTex(512, 232, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1209'); gr.addColorStop(1, '#4a1e10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const lg = g.createRadialGradient(w / 2, h * 0.7, 4, w / 2, h * 0.6, h * 0.8); lg.addColorStop(0, 'rgba(255,200,130,.8)'); lg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
      const fw = h * 0.42, fh = fw * 1.25, fx = w * 0.1, fy = h * 0.18;
      g.fillStyle = '#d9a84a'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#7a1e14'; g.fillRect(fx + fw * 0.1, fy + fw * 0.1, fw * 0.8, fh - fw * 0.2); paw(g, fx + fw / 2, fy + fh / 2, fw * 0.32, 'rgba(255,236,200,.92)');
      const cx = w * 0.74, cy = h * 0.92, cs = h * 0.1;
      g.fillStyle = '#fff3d6'; g.fillRect(cx - cs / 2, cy - cs * 3, cs, cs * 3); g.fillStyle = '#ffcf70'; g.beginPath(); g.ellipse(cx, cy - cs * 3.6, cs * 0.45, cs * 0.8, 0, 0, Math.PI * 2); g.fill();
      const vx = w * 0.88, vs = h * 0.12;
      g.fillStyle = '#7fbf7f'; for (const dx of [-1, 0, 1]) g.fillRect(vx + dx * vs * 0.5 - 1, cy - vs * 3.6, 2, vs * 2.4);
      for (const [dx, dy, c] of [[-0.6, -3.9, '#ffb0a0'], [0.6, -3.8, '#ffe0a0'], [0, -4.4, '#ff8a70'], [-0.2, -3.4, '#ffd27a'], [0.5, -4.3, '#ffc0b0']]) { g.fillStyle = c; g.beginPath(); g.arc(vx + dx * vs, cy + dy * vs, vs * 0.45, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f4efe6'; g.fillRect(vx - vs * 0.55, cy - vs * 1.3, vs * 1.1, vs * 1.3);
      g.strokeStyle = 'rgba(217,168,74,.7)'; g.lineWidth = 3; g.strokeRect(w * 0.36, h * 0.3, w * 0.26, h * 0.42);
      g.fillStyle = 'rgba(217,168,74,.35)'; g.fillRect(w * 0.38, h * 0.33, w * 0.22, h * 0.36);
    });
    back.wrapS = back.wrapT = T.ClampToEdgeWrapping;
    const gold = new T.MeshStandardMaterial({ color: 0xd9a84a, metalness: 0.85, roughness: 0.3, emissive: 0x4a2a08, emissiveIntensity: 0.35 });
    const wall = new T.MeshStandardMaterial({ map: inner, emissiveMap: inner, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.85 });
    const bk = new T.MeshStandardMaterial({ map: back, emissiveMap: back, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.6 });
    return { mats: [gold, wall, bk], urn: new T.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.3, metalness: 0.05, emissive: 0x3a2c22, emissiveIntensity: 0.35 }), knob: gold };
  }
  const URN_PROFILE = [[0, 0], [0.3, 0], [0.33, 0.05], [0.25, 0.12], [0.37, 0.33], [0.41, 0.55], [0.33, 0.75], [0.19, 0.84], [0.22, 0.9], [0, 0.93]];
  // ================= 자금성 정전 = 별빛 봉안당 (태화전 느낌: 3단 대리석 기단 · 붉은 벽 · 창살 · 겹처마 노란 지붕) =================
  // 지역 좌표(lx, lz): 문 = +z (남쪽, 천안문 쪽). 실내(570칸 · 제단 · 봉안장)는 v1 요새와 같은 크기 · 같은 번호.
  let FG = null, nicheMesh = null, selMarker = null, starMesh = null, fortInfo = null;
  const NICHES = [], fortRects = [], fortCircles = [];
  const fStone = new GB(2.4), fFloor = new GB(1.6), fRed = new GB(1.2), fGold = new GB(1), fWood = new GB(1.4), fDark = new GB(2.4), fPlaster = new GB(2.2), fMarble = new GB(1.6), fDanc = new GB(4), fLat = new GB(2.2), fRoofs = [], fLanterns = [], fGlow = [];
  const HT = { tiers: [[18.8, 18.8, 22.5], [18.4, 18.4, 22.1], [18.0, 18.0, 21.7]], th: 1.6, stairW: 3.6, stairL: 12 }; // (12-31) 몸체 넓힘: 옆 · 뒤 바깥 끝(18.8)은 그대로, 단 사이 1 → 0.4, 앞은 회랑 따라 1.2m 앞으로
  function hallTerrace() {
    const X = LAY.FX, Z = LAY.FZ, t0 = [1, 0];
    HT.tiers.forEach(([hx, zb, zf], k) => {
      const y0 = k * HT.th, cz = Z + (zf - zb) / 2, d = zf + zb;
      marbleB.box([X, 0, cz], t0, hx * 2, d, HT.th, y0);
      { const yb = y0 + HT.th - 0.17; darkB.box([X, 0, Z - zb + 0.09], t0, hx * 2 + 0.12, 0.3, 0.12, yb); darkB.box([X, 0, Z + zf - 0.09], t0, hx * 2 + 0.12, 0.3, 0.12, yb); darkB.box([X - hx + 0.09, 0, cz], t0, 0.3, d + 0.12, 0.12, yb); darkB.box([X + hx - 0.09, 0, cz], t0, 0.3, d + 0.12, 0.12, yb); }
      FLOORS.push({ k: 'rect', x0: X - hx, x1: X + hx, z0: Z - zb, z1: Z + zf, y: y0 + HT.th });
      const y = y0 + HT.th, e = 0.3, sw = HT.stairW + 0.35;
      balustrade(X - hx + e, Z - zb + e, X + hx - e, Z - zb + e, y, { h: 0.9 });
      balustrade(X - hx + e, Z - zb + e, X - hx + e, Z + zf - e, y, { h: 0.9 }); balustrade(X + hx - e, Z - zb + e, X + hx - e, Z + zf - e, y, { h: 0.9 });
      balustrade(X - hx + e, Z + zf - e, X - sw, Z + zf - e, y, { h: 0.9 }); balustrade(X + sw, Z + zf - e, X + hx - e, Z + zf - e, y, { h: 0.9 });
      // 기단 모서리 이무기 머리(물받이) 느낌: 작은 돌 돌출
      for (const [sx, sz] of [[-1, -zb], [1, -zb], [-1, zf], [1, zf]]) marbleB.box([X + sx * hx, 0, Z + sz], [1, 0], 0.9, 0.9, 0.35, y - 0.55);
    });
    // 정면 계단: 가운데 용 조각 판(경사면) + 양옆 계단
    const top = HT.tiers.length * HT.th, zf = Z + HT.tiers[HT.tiers.length - 1][2], L = HT.stairL, n = Math.round(top / 0.2), sw = HT.stairW;
    for (let k = 0; k < n; k++) { const za = zf + (L * k) / n, h = top * (1 - k / n); for (const s of [-1, 1]) marbleB.box([X + s * (sw / 2 + 0.75), 0, za + L / n / 2], t0, sw - 1.5, L / n + 0.02, h, 0); }
    { const a = [X - 0.75, top, zf], b = [X + 0.75, top, zf], c = [X + 0.75, 0.02, zf + L], d = [X - 0.75, 0.02, zf + L]; marbleB.quad(a, b, c, d, [0, 1, 0]); for (const s of [-1, 1]) marbleB.quad([X + s * 0.75, 0, zf], [X + s * 0.75, 0, zf + L], [X + s * 0.75, 0.02, zf + L], [X + s * 0.75, top, zf], [s, 0, 0]); }
    for (const s of [-1, 1]) { balustrade(X + s * sw, zf, X + s * sw, zf + L, (t) => top * (1 - t), { h: 0.9, step: 1.4 }); obs(X + s * sw - 0.2, X + s * sw + 0.2, zf, zf + L, top + 1.2, -10); }
    FLOORS.push({ k: 'rampZ', x0: X - sw + 0.2, x1: X + sw - 0.2, z0: zf, z1: zf + L, y0: top, y1: 0 });
    // 기단 앞 청동 향로 · 해시계 느낌 받침 · 청동 거북 · 학
    for (const s of [-1, 1]) {
      const x = X + s * 14.1, z = zf - 1.6; // (12-31) 13 → 14.1: 앞 회랑 기둥(12 · 16.2) 사이
      marbleB.box([x, 0, z], t0, 1.4, 1.4, 1.2, top); meshAdd(new T.SphereGeometry(0.55, 14, 10), M.bronze, x, top + 1.6, z); meshAdd(new T.ConeGeometry(0.3, 0.6, 8), M.bronze, x, top + 2.3, z);
      circ(x, z, 0.8, top + 3, top - 0.5);
    }
  }
  // ---- 두 마리 금룡 (2026-12-11 태현님 요청): 누각을 한 바퀴 감고 올라가 앞쪽에서 여의주를 마주봄 ----
  //   몸통 = 나선 곡선을 따라 만든 비늘 관(코드, 금속 금 + 비늘 요철, 천천히 꿈틀) · 등지느러미 · 발톱 달린 다리 4개
  //   머리 = Tripo 모델(theme5/dragonhead.glb). 불러오기 전 · 실패하면 코드 머리
  let dragonTexC = null;
  function dragonTex() {
    if (dragonTexC) return dragonTexC;
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    g.fillStyle = '#4a2e08'; g.fillRect(0, 0, S, S);
    const rows = 16, cols = 12, sw = S / cols, sh = S / rows;
    for (let r = rows; r >= -1; r--) for (let k = -1; k <= cols; k++) {
      const x = (k + (r % 2) * 0.5) * sw, y = r * sh;
      const gr = g.createRadialGradient(x, y + sh * 0.35, sw * 0.04, x, y + sh * 0.2, sw * 0.66);
      gr.addColorStop(0, '#fff3c0'); gr.addColorStop(0.4, '#efbd4c'); gr.addColorStop(0.82, '#a26a16'); gr.addColorStop(1, '#3a2205');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, sw * 0.6, sh * 1.1, 0, 0, Math.PI); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(36,20,3,.9)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y, sw * 0.6, sh * 1.1, 0, 0, Math.PI); g.stroke();
    }
    // 배 비늘 (안쪽 = u 0 근처): 가로 판
    for (const [x0, x1] of [[0, S * 0.11], [S * 0.89, S]]) for (let y = 0; y < S; y += sh * 0.9) {
      const gr = g.createLinearGradient(0, y, 0, y + sh * 0.9); gr.addColorStop(0, '#f7e2a8'); gr.addColorStop(0.7, '#d9a85a'); gr.addColorStop(1, '#5c3a0e');
      g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, sh * 0.9);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    const b = new T.CanvasTexture(c); b.wrapS = b.wrapT = T.RepeatWrapping;
    return (dragonTexC = { t, b });
  }
  // 한 마리 용이 누각을 몸으로 칭칭 감고 오름: 층마다 난간 바로 밖 → 처마 밑을 지나 → 처마 끝을 넘어 지붕 위에 걸침 → 다음 층 (2026-12-11 2차)
  function coilDragon(lz, TI) {
    const tx = dragonTex(), dU = { uT: { value: 0 } };
    const mat = new T.MeshStandardMaterial({ map: tx.t, bumpMap: tx.b, bumpScale: 4, metalness: 0.72, roughness: 0.34, emissive: 0x4a2a04, emissiveIntensity: 0.55 });
    // 테두리 금빛(림 라이트): 보는 방향과 비스듬한 면일수록 금빛이 번짐 → 몸에서 기운이 나오는 느낌
    const RIM = 'float rimF = 1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0); totalEmissiveRadiance += vec3(1.0, 0.6, 0.16) * pow(rimF, 2.4) * (1.1 + 0.35 * sin(uT * 1.3));';
    const rimify = (m, wave) => { m.onBeforeCompile = (sh) => { sh.uniforms.uT = dU.uT; sh.vertexShader = 'uniform float uT;\n' + (wave ? sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += objectNormal * sin(uv.y * 5.0 - uT * 1.7) * 0.1;') : sh.vertexShader); sh.fragmentShader = 'uniform float uT;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n ' + RIM); }; m.customProgramCacheKey = () => 'rim' + (wave ? 1 : 0); };
    rimify(mat, true);
    const legMat = mat.clone(); rimify(legMat, false);
    const finMat = new T.MeshStandardMaterial({ color: 0xc8401a, roughness: 0.5, metalness: 0.25, emissive: 0x8a1c04, emissiveIntensity: 0.9, side: T.DoubleSide });
    const clawMat = new T.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.4, metalness: 0.1 });
    const G = new T.Group(); G.name = 't5-dragons'; FG.add(G);
    // 2026-12-11 위엄 개편: 몸을 굵게 (꼬리 끝 가늘게 → 가슴이 가장 굵음 → 목에서 머리 굵기로)
    const Rb = 1.9, rad = (t) => { const hr = DRAGON_HEAD.h * 0.145; if (t < 0.1) return 0.14 + (Rb * 0.6 - 0.14) * Math.pow(t / 0.1, 0.75); const bd = Rb * (0.6 + 0.52 * Math.pow(Math.min(1, (t - 0.1) / 0.76), 0.85)); return t > 0.94 ? bd + ((t - 0.94) / 0.06) * (hr - bd) : bd; };
    // 높이 y에서 몸통 가운데가 있어야 할 최소 반폭 (x, z)
    const req = (y, R) => {
      let qx = 0, qz = 0;
      for (const L of TI) {
        if (L.y0 != null && y + R > L.y0 && y - R < L.ey) { qx = Math.max(qx, L.bh + 0.3 + R); qz = Math.max(qz, L.bhz + 0.3 + R); }
        if (y + R > L.ey - 0.55 && y - R < L.ey + L.rh * L.tm + 0.3) {
          const zc = y - R - L.ey, f = zc <= 0 ? -1 : Math.pow(Math.min(1, zc / L.rh), 1 / 1.65);
          qx = Math.max(qx, f < 0 ? L.eh + R * 0.85 : L.eh * (1 - f) + 0.25); qz = Math.max(qz, f < 0 ? L.ehz + R * 0.85 : L.ehz * (1 - f) + 0.25);
        }
      }
      return [qx, qz];
    };
    // 2026-12-11 3차: 일정한 띠처럼 묶인 느낌 → 진짜 용처럼 불규칙하게
    //   감는 속도가 빨라졌다 느려졌다 · 몸이 크게 오르내리며 층을 비스듬히 가로지름 · 몇 군데는 건물에서 떨어져 허공으로 휘었다 돌아옴
    // 2026-12-11 5차: 꼬리는 아래, 몸은 건물을 감고 올라가 꼭대기 앞 처마 밖으로 목을 S자로 빼서, 큰 머리가 건물 바로 앞에서 들어오는 사람을 노려봄
    const top = TI[TI.length - 1], turns = 2.4, thEnd = Math.PI / 2 - 0.2, yS = TI[0].ey + 1.9, yE = top.ey + 0.9, NP = Math.round(turns * 80);
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const Y = [], QX = [], QZ = [], TH = [], EX = [];
    for (let i = 0; i <= NP; i++) {
      const u = i / NP, amp = 2.8 * (0.45 + 0.55 * Math.sin(Math.PI * u)) * sm(0, 0.12, u) * (1 - sm(0.84, 0.97, u));
      const y = yS + (yE - yS) * Math.pow(u, 1.08) + amp * Math.sin(u * Math.PI * 9.0 + 0.7) + 0.6 * Math.sin(u * Math.PI * 23.0) * (1 - sm(0.9, 1, u));
      const q = req(y, Rb); Y.push(y); QX.push(q[0]); QZ.push(q[1]);
      TH.push(thEnd - turns * Math.PI * 2 * (1 - u) + 0.5 * Math.sin(u * Math.PI * 6.5) * (1 - sm(0.82, 0.96, u)));
      EX.push(4.2 * Math.pow(Math.max(0, Math.sin(u * Math.PI * 7.0 + 1.3)), 3) * sm(0.05, 0.15, u) * (1 - sm(0.8, 0.93, u)) + (0.5 * Math.sin(u * Math.PI * 17.0) + 0.5) * (1 - sm(0.9, 1, u)));
    }
    // 갑자기 튀지 않게: 반폭이 줄어드는 속도 제한 (앞 · 뒤 두 번)
    for (const A of [QX, QZ]) { for (let i = 1; i <= NP; i++) A[i] = Math.max(A[i], A[i - 1] - 0.3); for (let i = NP - 1; i >= 0; i--) A[i] = Math.max(A[i], A[i + 1] - 0.3); }
    const pts = [];
    for (let i = 0; i <= NP; i++) { const c = Math.cos(TH[i]), s = Math.sin(TH[i]), e = 0.25, qx = QX[i] + EX[i], qz = QZ[i] + EX[i]; pts.push(new T.Vector3(qx * Math.sign(c) * Math.pow(Math.abs(c), e), Y[i], lz + qz * Math.sign(s) * Math.pow(Math.abs(s), e))); }
    // 꼬리: 아래 처마 밖으로 흘러내려 말림
    { const f0 = pts[0], o0 = new T.Vector3(f0.x, 0, f0.z - lz).normalize(), tg0 = pts[0].clone().sub(pts[3]).setY(0).normalize();
      pts.unshift(f0.clone().addScaledVector(o0, 3.6).addScaledVector(tg0, 2.2).setY(f0.y - 3.4), f0.clone().addScaledVector(o0, 3.0).addScaledVector(tg0, 3.6).setY(f0.y - 2.6), f0.clone().addScaledVector(o0, 1.6).addScaledVector(tg0, 2.5).setY(f0.y - 1.2)); }
    // 7차: 머리는 꼭대기에. 목은 꼭대기 앞 처마 밖으로 빠져 살짝 처졌다가 세로로 고개를 듦 → 큰 머리가 꼭대기 앞 허공에서 들어오는 사람을 내려다보며 노려봄
    { const last = pts[pts.length - 1], X0 = last.x, zt = lz + req(yE - 1.5, Rb)[1] + 3.4;
      // 끝 3점은 머리 모델의 목 축(위로 · 살짝 뒤로)과 같은 방향으로 들어가 머리 목 속에서 끝남
      // 2026-12-11 8차 (참고 이미지 느낌): 몸 끝이 꼭대기 지붕 위로 올라와 앞 처마 끝에서 상체를 곧게 세움 → 머리는 그 위
      //   위엄 개편: 가슴을 앞으로 내밀며 세우고(S자), 목은 살짝 뒤로 젖혔다가 머리를 앞으로 내밀어 내려다봄
      const zF = lz + top.ehz, E = new T.Vector3(-1.2, yE + 10.2, zF + 1.8), axW = new T.Vector3(0, 0.97, -0.243);
      pts.push(new T.Vector3(X0 * 0.6, yE + 1.3, last.z + 1.5), new T.Vector3(X0 * 0.25, yE + 1.2, zF - 2.8), new T.Vector3(-0.7, yE + 3.0, zF + 0.2), new T.Vector3(-0.9, yE + 6.0, zF + 0.6), E.clone().addScaledVector(axW, -3.4), E.clone().addScaledVector(axW, -1.7), E); }
    const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), L = curve.getLength(), N = Math.round(L / 0.55), RS = 16;
    const P = [], NN = [], U = [], I = [], F = [], fr = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
      const inn = new T.Vector3(-p.x, 0, lz - p.z).normalize(); inn.addScaledVector(tg, -inn.dot(tg)).normalize();
      const bn = new T.Vector3().crossVectors(tg, inn).normalize(), r = rad(t);
      fr.push({ p, tg, n: inn, b: bn, r });
      for (let k = 0; k <= RS; k++) {
        const a = (k / RS) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), rr = r * (ca > 0 ? 1 - 0.22 * ca : 1);
        const nx = inn.x * ca + bn.x * sa, ny = inn.y * ca + bn.y * sa, nz = inn.z * ca + bn.z * sa;
        P.push(p.x + nx * rr, p.y + ny * rr, p.z + nz * rr); NN.push(nx, ny, nz); U.push(k / RS, (t * L) / 8.5);
      }
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < RS; k++) { const a = i * (RS + 1) + k, b = a + RS + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setIndex(I);
    const body = new T.Mesh(bg, mat); body.castShadow = true; body.receiveShadow = true; body.name = 't5-dragon-body'; G.add(body);
    // 기운(아우라) 1: 몸을 감싸는 금빛 빛 껍질 (뒷면만, 더하기 혼합, 천천히 맥동)
    const shell = new T.Mesh(bg, new T.ShaderMaterial({ uniforms: { uT: dU.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide,
      vertexShader: 'uniform float uT; varying float vI; void main(){ vec3 p = position + normal * (0.85 + 0.15 * sin(uv.y * 5.0 - uT * 1.7)); vec4 mv = modelViewMatrix * vec4(p, 1.0); vec3 n = normalize(normalMatrix * normal); vI = pow(abs(dot(n, normalize(-mv.xyz))), 2.2) * 0.75; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uT; varying float vI; void main(){ gl_FragColor = vec4(vec3(1.0, 0.62, 0.2) * vI * (0.9 + 0.25 * sin(uT * 1.3)), 1.0); }' }));
    shell.name = 't5-dragon-aura'; shell.renderOrder = 5; G.add(shell); DRAGON_FX.push(shell);
    // 등지느러미 (바깥쪽) + 꼬리 불꽃
    for (let i = 8; i < N - 12; i += 3) {
      const f = fr[i], h = 0.25 + f.r * 0.55, tp = f.p.clone().addScaledVector(f.n, -(f.r + h)).addScaledVector(f.tg, -h * 0.7);
      const a = f.p.clone().addScaledVector(f.n, -f.r * 0.85).addScaledVector(f.tg, 0.35), b = f.p.clone().addScaledVector(f.n, -f.r * 0.85).addScaledVector(f.tg, -0.55);
      F.push(a.x, a.y, a.z, tp.x, tp.y, tp.z, b.x, b.y, b.z);
    }
    // 꼬리 불꽃 갈기 (크게 · 넓게 부채꼴)
    for (let k = 0; k < 11; k++) {
      const f = fr[1 + k * 3], s = 3.0 - k * 0.2, sp = ((k % 2 ? 1 : -1) * (0.3 + (k % 4) * 0.25)), tp = f.p.clone().addScaledVector(f.tg, -s * 1.4).addScaledVector(f.b, sp * s).addScaledVector(f.n, -0.3 * s);
      const a = f.p.clone().addScaledVector(f.b, 0.15), b = f.p.clone().addScaledVector(f.b, -0.15);
      F.push(a.x, a.y, a.z, tp.x, tp.y, tp.z, b.x, b.y, b.z);
    }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(F, 3)); fg.computeVertexNormals(); G.add(new T.Mesh(fg, finMat));
    // 다리 4개: 건물 쪽으로 뻗어 난간 · 지붕을 움켜쥠
    // 2026-12-11: 몸통 중간엔 뒷다리 한 쌍만 (앞발 두 개는 아래에서 목 밑 가슴 양옆에)
    // 손발 (2026-12-11 3차, 자연스럽게): 원통+공 대신, 굵기가 부드럽게 줄어드는 곡선 관(비늘) + 마디 따라 휜 발가락 + 갈고리 발톱
    const UPV = new T.Vector3(0, 1, 0), DN = new T.Vector3(0, -1, 0);
    const limb = (pts, rf, m, segs = 22, rad = 12) => {
      const cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), fz = cv.computeFrenetFrames(segs, false), L = cv.getLength();
      const P = [], NN = [], U = [], I = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, c = cv.getPointAt(t), r = rf(t);
        for (let j = 0; j <= rad; j++) { const an = (j / rad) * Math.PI * 2, nx = fz.normals[i].clone().multiplyScalar(Math.cos(an)).addScaledVector(fz.binormals[i], Math.sin(an)); P.push(c.x + nx.x * r, c.y + nx.y * r, c.z + nx.z * r); NN.push(nx.x, nx.y, nx.z); U.push(j / rad, t * L * 0.32); }
      }
      for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const q = i * (rad + 1) + j, w = q + rad + 1; I.push(q, q + 1, w, w, q + 1, w + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
      const o = new T.Mesh(g, m); o.castShadow = true; G.add(o); return cv;
    };
    const blob = (p, r, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 14, 10), legMat); o.position.copy(p); o.scale.set(sx, sy, sz); G.add(o); return o; };
    // 발가락: 마디 따라 휘고 끝으로 갈수록 가늘어짐 → 끝에서 curl 쪽으로 굽은 발톱
    const toe = (pts, r0, curl) => {
      const cv = limb(pts, (t) => r0 * (1 - 0.32 * t) * (1 + 0.12 * Math.exp(-(((t - 0.5) / 0.12) ** 2))), legMat, 12, 9);
      const e = cv.getPointAt(1), d = cv.getTangentAt(1), rc = r0 * 0.7;
      const k1 = e.clone().addScaledVector(d, rc * 2.0).addScaledVector(curl, rc * 0.6), k2 = k1.clone().addScaledVector(d, rc * 1.2).addScaledVector(curl, rc * 2.2);
      limb([e.clone().addScaledVector(d, -rc * 0.6), e.clone().addScaledVector(d, rc * 0.6), k1, k2], (t) => rc * 1.05 * (1 - t) + 0.012, clawMat, 10, 8);
      blob(pts[0], r0 * 1.1);
    };
    // 팔꿈치 · 무릎 불꽃 갈기: 휘어 뻗은 불꽃 다발
    const flame = (base, dir, len, w, bend) => limb([base, base.clone().addScaledVector(dir, len * 0.45), base.clone().addScaledVector(dir, len).addScaledVector(bend, len * 0.35)], (t) => w * Math.pow(1 - t, 0.8) + 0.01, finMat, 10, 6);
    // 큰 손/발 (건물을 움켜쥠): 손바닥 + 앞 발가락 3개(앞으로 뻗어 처마 끝을 넘어 아래로 감김, 발톱은 안쪽으로 걸림) + 뒤 발가락
    const grip = (P, fw, sc, drop) => {
      blob(P, 0.62 * sc, 1.3, 0.62, 1.4);
      for (let k = 0; k < 3; k++) {
        const d = fw.clone().applyAxisAngle(UPV, (k - 1) * 0.4);
        toe([P.clone().addScaledVector(d, 0.35 * sc), P.clone().addScaledVector(d, 1.0 * sc).add(new T.Vector3(0, 0.15 * sc, 0)), P.clone().addScaledVector(d, 1.55 * sc).add(new T.Vector3(0, -0.1 * sc, 0)), P.clone().addScaledVector(d, 1.8 * sc).add(new T.Vector3(0, -drop * sc, 0))], 0.21 * sc, fw.clone().negate());
      }
      const db = fw.clone().negate();
      toe([P.clone().addScaledVector(db, 0.3 * sc), P.clone().addScaledVector(db, 0.75 * sc).add(new T.Vector3(0, 0.05 * sc, 0)), P.clone().addScaledVector(db, 1.0 * sc).add(new T.Vector3(0, -0.3 * sc, 0))], 0.17 * sc, DN);
    };
    // 팔·다리 굵기: 어깨/엉덩이 굵게 → 팔꿈치/무릎 살짝 불룩 → 손목/발목 가늘게
    const armR = (r0) => (t) => (t < 0.45 ? r0 * (1 - 0.35 * t) : r0 * (0.84 - (t - 0.45) * 0.55)) + r0 * 0.1 * Math.exp(-(((t - 0.45) / 0.09) ** 2));

    // 뒷발 두 개 (위엄 개편): 몸이 누각 모서리를 지나는 곳에서, 왼쪽 · 오른쪽 앞 모서리 처마 끝을 각각 크게 움켜쥠
    {
      for (const s of [-1, 1]) {
        let best = null;
        for (let ti = 2; ti < TI.length - 1; ti++) {
          const t = TI[ti], cn = new T.Vector3(s * t.eh, t.ey, lz + t.ehz);
          // 몸이 모서리보다 3~7 위, 가로 6 이내인 곳: 다리가 아래로 뻗어 모서리를 쥐는 모습이 보이도록
          for (let i = Math.round(N * 0.3); i <= Math.round(N * 0.85); i++) {
            const p = fr[i].p, dy = p.y - cn.y, dh = Math.hypot(p.x - cn.x, p.z - cn.z);
            const sc = (dy >= 3 && dy <= 7.5 && dh < 6.5) ? Math.abs(dy - 4.8) + Math.abs(dh - 2.5) * 0.5 : 100 + p.distanceTo(cn);
            if (!best || sc < best.d) best = { d: sc, i, cn, t };
          }
        }
        const f = fr[best.i], cn = best.cn, dg = new T.Vector3(s, 0, 1).normalize();
        const P = cn.clone().add(new T.Vector3(-s * 1.8, 0.8, -1.8));
        const hip = f.p.clone().add(new T.Vector3(0, -f.r * 0.35, 0)).addScaledVector(P.clone().sub(f.p).setY(0).normalize(), f.r * 0.5);
        const knee = hip.clone().lerp(P, 0.45).addScaledVector(dg, 1.6).add(new T.Vector3(0, 1.6, 0));
        const ank = P.clone().addScaledVector(dg, -0.8).add(new T.Vector3(0, 1.7, 0));
        limb([hip, hip.clone().lerp(knee, 0.5).add(new T.Vector3(0, 0.4, 0)), knee, knee.clone().lerp(ank, 0.5).addScaledVector(dg, 0.3), ank, P], armR(1.5), legMat);
        blob(hip, 1.45); blob(knee, 1.2);
        for (let k = 0; k < 3; k++) flame(knee, dg.clone().negate().add(new T.Vector3(0, 0.5 + k * 0.35, 0)).normalize(), 2.8 - k * 0.4, 0.36, UPV);
        grip(P, dg, 1.9, 1.0);
      }
    }
    let pearlHand = null;
    // 앞발 두 개: 목 밑 가슴 양옆(어깨)에서 나옴
    //   왼손(-x) = 팔꿈치를 바깥 위로 세우고 꼭대기 처마 끝을 움켜쥠 (발가락이 처마 끝을 넘어 아래로 감김)
    //   오른손(+x) = 손바닥을 위로 해 여의주를 아래에서 감싸 쥠 (발가락 4개가 구슬 표면을 따라 올라감)
    {
      const topT = TI[TI.length - 1]; let ci = N; for (let i = Math.round(N * 0.9); i <= N; i++) if (fr[i].p.y < fr[ci].p.y) ci = i;
      const C = fr[ci].p.clone();
      // 2026-12-11 4차 (태현님 참고 이미지 느낌): 꼭대기에서 상체를 곧게 세우고, 팔꿈치를 양옆으로 크게 벌려
      //   두 손으로 꼭대기 처마 앞을 움켜쥠. 여의주는 두 손 사이 처마 위에 떠 있음.
      let si = N; while (si > 0 && fr[si].p.y > topT.ey + 0.9 + 3.6) si--;
      const SB = fr[si].p.clone(), sr = fr[si].r, fw = new T.Vector3(0, 0, 1), eaveZ = lz + topT.ehz - 0.3;
      pearlHand = new T.Vector3(SB.x, SB.y - 1.0, SB.z + sr + 2.2);
      for (const side of [-1, 1]) {
        const S = SB.clone().add(new T.Vector3(side * sr * 0.8, 0, 0.25));
        const P = new T.Vector3(SB.x + side * 4.9, topT.ey + 1.0, eaveZ - 2.1), W = P.clone().add(new T.Vector3(-side * 0.1, 1.9, -0.6));
        const E = S.clone().lerp(W, 0.45).add(new T.Vector3(side * 2.4, 0.6, -1.6));
        limb([S, S.clone().lerp(E, 0.5).add(new T.Vector3(0, 0.3, 0)), E, E.clone().lerp(W, 0.5).add(new T.Vector3(side * 0.2, 0, 0.2)), W, P], armR(1.6), legMat);
        blob(S, 1.6); blob(E, 1.3);
        for (let k = 0; k < 3; k++) flame(E, new T.Vector3(side * 0.5, 0.25 - k * 0.3, -0.8).normalize(), 2.5 - k * 0.35, 0.32, UPV);
        grip(P, fw.clone().applyAxisAngle(UPV, -side * 0.15), 1.9, 1.0);
      }
    }
    // 머리: 앞(광장) 쪽, 살짝 가운데로 · 앞에 여의주
    // 머리 받침(목 밑): 여기서 고개를 돌려 플레이어를 바라봄. 주둥이 = 받침의 -X
    const hp = fr[N].p.clone(), hd = new T.Vector3(0, 0, 1), heads = [{ p: hp, dx: hd.x, dz: hd.z }];
    // 머리 모델 목 기준점(모델 좌표, 높이 1 기준): 목 가운데 높이 0.2 지점 = 몸통 끝. 받침은 돌리지 않고, 고개만 셰이더로 꺾음 (목은 몸통과 붙은 채)
    const HA = new T.Vector3(0.30, 0.20, 0.02).multiplyScalar(DRAGON_HEAD.h);
    const pivot = new T.Group(); pivot.name = 't5-dragon-headpivot'; G.add(pivot);
    const yaw0 = Math.atan2(hd.z, -hd.x), look = { yaw: yaw0, tilt: 0.75 };
    pivot.rotation.set(0, yaw0, 0); pivot.position.copy(hp).sub(HA.clone().applyAxisAngle(new T.Vector3(0, 1, 0), yaw0));
    const HU = { uHR: { value: new T.Matrix3() }, uHJ: { value: new T.Vector3(0.32, 0.42, 0.03).multiplyScalar(DRAGON_HEAD.h) }, uHC: { value: DRAGON_HEAD.h * 0.1 }, uHW: { value: new T.Vector2(0.28, 0.55).multiplyScalar(DRAGON_HEAD.h) } };
    const hR4 = new T.Matrix4(), hEu = new T.Euler(0, 0, 0, 'YXZ');
    const pearl = pearlHand ? pearlHand.clone() : hp.clone().add(new T.Vector3(-6.5, DRAGON_HEAD.h * 1.05, 2.5));
    const codeHeads = new T.Group(); pivot.add(codeHeads);
    { const g = new T.Group(); g.position.y = 1.6; g.rotation.y = -Math.PI / 2; codeHeads.add(g);
      const sk = new T.Mesh(new T.SphereGeometry(1, 16, 12), mat); sk.scale.set(1.1, 0.95, 2.1); sk.position.z = 1.4; g.add(sk);
      const jaw = new T.Mesh(new T.SphereGeometry(1, 12, 8), mat); jaw.scale.set(0.8, 0.35, 1.6); jaw.position.set(0, -0.75, 2.2); jaw.rotation.x = 0.25; g.add(jaw);
      for (const s of [-1, 1]) { const hn = new T.Mesh(new T.ConeGeometry(0.16, 2.2, 6), clawMat); hn.position.set(s * 0.55, 1.2, 0.4); hn.rotation.set(-1.0, 0, s * 0.35); g.add(hn); } }
    const pg = new T.Group(); pg.position.copy(pearl); pg.scale.setScalar(1.4); G.add(pg);
    pg.add(new T.Mesh(new T.SphereGeometry(0.95, 24, 16), new T.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffc860, emissiveIntensity: 1.6, roughness: 0.15, metalness: 0.1 })));
    const glowM = new T.SpriteMaterial({ map: glowTex(), color: 0xffb040, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.9 });
    const gl1 = new T.Sprite(glowM); gl1.scale.setScalar(4.2); pg.add(gl1);
    const gl2 = new T.Sprite(glowM.clone()); gl2.material.color.setHex(0xff7a30); gl2.material.opacity = 0.35; gl2.scale.setScalar(7); pg.add(gl2);
    const url = (globalThis.__glbMap || {})['dragonhead.glb'] || `${assetBase}theme5/dragonhead.glb?v=1`;
    new GLTFLoader(LM).load(url, (gl) => {
      let src = null; gl.scene.traverse((o2) => { if (o2.isMesh && !src) src = o2; });
      if (!src) return;
      // 모델: 높이 1 · 바닥(y=0) = 목 잘린 면 · 주둥이 = -X. 목 바닥 가운데를 몸통 끝에 붙이고, 주둥이를 앞으로
      const geo = src.geometry.clone(), pa = geo.attributes.position; let bx = 0, bz = 0, bn = 0;
      for (let i = 0; i < pa.count; i++) if (pa.getY(i) < 0.04) { bx += pa.getX(i); bz += pa.getZ(i); bn++; }
      bx = bn ? bx / bn : 0; bz = bn ? bz / bn : 0;
      geo.translate(-bx, -0.03, -bz); geo.scale(DRAGON_HEAD.h, DRAGON_HEAD.h, DRAGON_HEAD.h);
      const hm = src.material; hm.metalness = 0.6; hm.roughness = 0.38; if (hm.map) { hm.emissiveMap = hm.map; hm.emissive = new T.Color(0xffffff); hm.emissiveIntensity = 0.2; }
      rimify(hm, false);
      // 고개 꺾기: 목 아래(0.28 아래)는 몸통에 붙어 고정, 0.55 위는 완전히 돌아감 · 그 사이는 부드럽게 휨. 목 아래 말린 끝(0.1 아래)은 잘라 몸통이 이어받음
      { const pb = hm.onBeforeCompile; hm.onBeforeCompile = (sh) => { pb(sh); Object.assign(sh.uniforms, HU);
          sh.vertexShader = 'uniform mat3 uHR; uniform vec3 uHJ; uniform vec2 uHW; varying float vHy;\n' + sh.vertexShader
            .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n float hw = smoothstep(uHW.x, uHW.y, position.y); objectNormal = normalize(mix(objectNormal, uHR * objectNormal, hw));')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = mix(transformed, uHR * (transformed - uHJ) + uHJ, hw); vHy = position.y;');
          sh.fragmentShader = 'uniform float uHC; varying float vHy;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n if (vHy < uHC) discard;'); };
        hm.customProgramCacheKey = () => 'rimhead'; }
      const m = new T.Mesh(geo, hm); m.castShadow = true; m.name = 't5-dragon-head'; pivot.add(m);
      codeHeads.visible = false;
    }, undefined, () => {});
    // 기운(아우라) 2 (2026-12-11 개정 · 태현님 요청): 동그란 불티 · 구름 대신, 몸을 휘감아 꼬리 → 머리로 흐르는 금빛 물결 띠 4가닥
    //   띠는 몸 둘레를 나선으로 돌고, 셰이더에서 바깥쪽으로 출렁이며(물결) 금빛 줄무늬가 머리 쪽으로 흘러감
    const wavM = new T.ShaderMaterial({ uniforms: { uT: dU.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      vertexShader: 'uniform float uT; attribute vec3 aR; attribute float aP; varying vec2 vU; varying float vK; void main(){ vU = uv; vK = aP; float w = sin(uv.x * 52.0 - uT * 2.4 + aP) * 0.45 + sin(uv.x * 19.0 + uT * 1.1 + aP * 2.0) * 0.3; vec3 p = position + aR * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform float uT; varying vec2 vU; varying float vK; void main(){ float e = sin(3.14159 * vU.y); e *= e; float s = 0.5 + 0.5 * sin(vU.x * 120.0 - uT * 4.5 + vK * 3.0); s = pow(s, 2.5); float f = smoothstep(0.0, 0.05, vU.x) * (1.0 - smoothstep(0.9, 0.97, vU.x)); float a = e * (0.18 + 0.82 * s) * f * (0.85 + 0.15 * sin(uT * 1.3 + vK)); gl_FragColor = vec4(vec3(1.0, 0.74, 0.3) * a * 1.35, 1.0); }' });
    { const NR = 4, turns = Math.max(6, L / 9), P = [], RD = [], PH = [], UV = [], IX = [];
      for (let j = 0; j < NR; j++) {
        const a0 = (j / NR) * Math.PI * 2, base = P.length / 3, off = 0.55 + (j % 2) * 0.35, wd = 0.55 + (j % 2) * 0.2, dirS = j % 2 ? -1 : 1;
        for (let i = 0; i <= N; i++) {
          const f = fr[i], u = i / N, an = a0 + dirS * u * turns * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an);
          const rd = new T.Vector3().addScaledVector(f.n, ca).addScaledVector(f.b, sa), ar = new T.Vector3().addScaledVector(f.n, -sa).addScaledVector(f.b, ca), c = f.p.clone().addScaledVector(rd, f.r + off);
          for (const sd of [-1, 1]) { const q = c.clone().addScaledVector(ar, sd * wd * 0.5).addScaledVector(f.tg, sd * wd * 0.25); P.push(q.x, q.y, q.z); RD.push(rd.x, rd.y, rd.z); PH.push(j * 1.7); UV.push(u, sd < 0 ? 0 : 1); }
          if (i < N) { const k = base + i * 2; IX.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
        }
      }
      const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); wg.setAttribute('aR', new T.Float32BufferAttribute(RD, 3)); wg.setAttribute('aP', new T.Float32BufferAttribute(PH, 1)); wg.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); wg.setIndex(IX);
      const wm = new T.Mesh(wg, wavM); wm.name = 't5-dragon-waves'; wm.renderOrder = 6; wm.frustumCulled = false; G.add(wm); DRAGON_FX.push(wm); }
    let lastT = null;
    dragonTick = (t) => {
      if (!G.visible) return;
      const dt = lastT == null ? 0 : Math.min(0.1, t - lastT); lastT = t;
      dU.uT.value = t; pg.rotation.y = t * 0.6;
      // 들어오는 사람 바라보기: 플레이어(눈높이)를 향해 고개(좌우 ±75° · 숙임 -0.15~0.62) · 부드럽게 따라감. 멀면 앞을 보며 천천히 숨쉬듯 흔듦
      { const px = player.x - LAY.FX, py = player.y + 1.4 - LAY.FY, pz = player.z - LAY.FZ, hx = hp.x, hy = hp.y + DRAGON_HEAD.h * 0.45, hz = hp.z;
        const dx = px - hx, dz = pz - hz, hd2 = Math.hypot(dx, dz), near = hd2 < 90;
        let ty = near ? Math.atan2(dz, -dx) : yaw0 + Math.sin(t * 0.25) * 0.25, tt = near ? Math.atan2(hy - py, Math.max(2, hd2)) + 0.45 : 0.75 + Math.sin(t * 0.4) * 0.05;
        let dyaw = Math.atan2(Math.sin(ty - yaw0), Math.cos(ty - yaw0)); dyaw = Math.max(-0.9, Math.min(0.9, dyaw)); ty = yaw0 + dyaw; tt = Math.max(0.35, Math.min(1.2, tt));
        const k = 1 - Math.exp(-dt * 2.2); let dl = Math.atan2(Math.sin(ty - look.yaw), Math.cos(ty - look.yaw)); look.yaw += dl * k; look.tilt += (tt - look.tilt) * k;
        // 고개만 꺾어 노려봄 (목은 몸통에 붙은 채)
        hEu.set(0, Math.atan2(Math.sin(look.yaw - yaw0), Math.cos(look.yaw - yaw0)), look.tilt + Math.sin(t * 0.9) * 0.02); hR4.makeRotationFromEuler(hEu); HU.uHR.value.setFromMatrix4(hR4); } const s = 1 + Math.sin(t * 2.3) * 0.08; gl1.scale.setScalar(4.2 * s); gl2.scale.setScalar(7 / s);
    };
  }
  let dragonTick = null;
  const DRAGON_HEAD = { h: 17.0 };
  function fortress() {
    const F = FT, Y = LAY.FY, h1 = F.h1, I = F.inner, hf = F.half, t0 = [1, 0];
    hallTerrace();
    FG = new T.Group(); FG.name = 't5-fortress'; FG.position.set(LAY.FX, Y, LAY.FZ); FG.rotation.y = LAY.fYaw; scene.add(FG); FG.updateMatrixWorld(true);
    const g = -Y;
    // 붉은 벽 (문 = +z 가운데, 네모 문)
    { const ri = I - 0.1, ro = hf + 0.2, wr = ro - ri, rc = (ro + ri) / 2; fMarble.box([0, 0, -rc], t0, ro * 2, wr, 0.535, -0.505); fMarble.box([0, 0, rc], t0, ro * 2, wr, 0.535, -0.505); fMarble.box([-rc, 0, 0], t0, wr, ri * 2, 0.535, -0.505); fMarble.box([rc, 0, 0], t0, wr, ri * 2, 0.535, -0.505); }
    fPlaster.box([0, 0, -(hf + I) / 2], t0, hf * 2, hf - I, h1, 0); fPlaster.box([-(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0); fPlaster.box([(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0);
    const dw = F.door, dh = 4.6, zf = (hf + I) / 2;
    for (const s of [-1, 1]) fPlaster.box([s * (dw + (hf - dw)) / 2, 0, zf], t0, hf - dw, hf - I, h1, 0);
    fPlaster.box([0, 0, zf], t0, dw * 2, hf - I, h1 - dh, dh);
    fGold.box([0, 0, hf + 0.04], t0, dw * 2 + 0.5, 0.1, 0.18, dh + 0.05);
    for (const s of [-1, 1]) fGold.box([s * (dw + 0.06), 0, hf + 0.04], t0, 0.18, 0.1, dh, 0);
    // 처마 밑 단청 띠 + 들보
    for (const [x, z, ry, len] of [[0, hf + 0.05, 0, hf * 2 + 0.2], [0, -hf - 0.05, 0, hf * 2 + 0.2], [hf + 0.05, 0, 1, hf * 2 + 0.2], [-hf - 0.05, 0, 1, hf * 2 + 0.2]]) fDanc.box([x, 0, z], ry ? [0, 1] : [1, 0], len, 0.12, 1.0, h1 - 1.3);
    fDark.box([0, 0, 0], t0, hf * 2 + 0.6, hf * 2 + 0.6, 0.35, h1 - 0.3);
    // 정면 창살 (문 양옆) · 옆 · 뒤 창살 띠
    for (const s of [-1, 1]) { const xa = s * (dw + 0.45), xb = s * (hf - 0.4); fLat.quad([xa, 0.6, hf + 0.03], [xb, 0.6, hf + 0.03], [xb, h1 - 1.5, hf + 0.03], [xa, h1 - 1.5, hf + 0.03], [0, 0, 1]); }
    for (const s of [-1, 1]) fLat.quad([s * (hf + 0.03), h1 - 3.6, -hf + 1], [s * (hf + 0.03), h1 - 3.6, hf - 1], [s * (hf + 0.03), h1 - 1.5, hf - 1], [s * (hf + 0.03), h1 - 1.5, -hf + 1], [s, 0, 0]);
    fLat.quad([-hf + 1, h1 - 3.6, -hf - 0.03], [hf - 1, h1 - 3.6, -hf - 0.03], [hf - 1, h1 - 1.5, -hf - 0.03], [-hf + 1, h1 - 1.5, -hf - 0.03], [0, 0, -1]);
    // 벽 기둥 (바깥 둘레, 붉은 옻칠)
    for (let k = 0; k <= 8; k++) { const a = -hf + (k * hf * 2) / 8; for (const [x, z] of [[a, -hf - 0.2], [-hf - 0.2, a], [hf + 0.2, a]]) fRed.box([x, 0, z], t0, 0.6, 0.6, h1 - 0.3, 0); }
    // 앞 회랑 (기둥 8개 · 문 앞은 비움 · 천장)
    const pz = hf + 3.4;
    // 가운데 4개 = 용이 감아 오르는 반룡주 (Tripo dragonpillar.glb, 2026-12-11). 모델이 오기 전 · 실패 시엔 붉은 기둥
    const DP = [-6.5, -3.1, 3.1, 6.5], dpFall = new T.Group(); dpFall.name = 't5-dragonpillar-fallback'; FG.add(dpFall);
    for (const x of [-16.2, -12, -6.5, -3.1, 3.1, 6.5, 12, 16.2]) { // (12-31) 바깥 기둥 ±10 · ±13.5 → ±12 · ±16.2 (몸체 폭 따라)
      circ(LAY.FX + x, LAY.FZ + pz, 0.42, Y + h1, Y - 0.5);
      if (DP.includes(x)) { const m = new T.Mesh(new T.BoxGeometry(0.64, h1 - 0.3, 0.64), M.red); m.position.set(x, (h1 - 0.3) / 2, pz); dpFall.add(m); continue; }
      fRed.box([x, 0, pz], t0, 0.64, 0.64, h1 - 0.3, 0); fGold.box([x, 0, pz], t0, 0.86, 0.86, 0.2, 0);
    }
    new GLTFLoader(LM).load((globalThis.__glbMap || {})['dragonpillar.glb'] || `${assetBase}theme5/dragonpillar.glb?v=1`, (gl) => {
      let src = null; gl.scene.traverse((o) => { if (o.isMesh && !src) src = o; });
      if (!src) return;
      const k = h1 - 1.1, mt = src.material; mt.metalness = Math.max(mt.metalness, 0.35); if (mt.map) { mt.emissiveMap = mt.map; mt.emissive = new T.Color(0xffffff); mt.emissiveIntensity = 0.22; }
      const im = new T.InstancedMesh(src.geometry, mt, DP.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(k, k, k);
      DP.forEach((x, i) => { m4.compose(new T.Vector3(x, 0, pz), q, sc); im.setMatrixAt(i, m4); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.name = 't5-dragonpillar'; FG.add(im);
      dpFall.visible = false;
    }, undefined, () => {});
    fDanc.box([0, 0, pz], t0, hf * 2 - 2.4, 0.7, 1.0, h1 - 1.3);
    fDark.box([0, 0, hf + 1.8], t0, hf * 2 - 2, 3.8, 0.3, h1 - 0.3);
    for (const x of [-10.8, -3, 3, 10.8]) { fLanterns.push({ x, y: h1 - 2.3, z: hf + 1.9, s: 1.25 }); fGlow.push(x, h1 - 2.35, hf + 1.9); fGold.box([x, 0, hf + 1.9], t0, 0.03, 0.03, 1.0, h1 - 1.6); }
    // 현판
    { const pl = plaque(FG, TXT.fort, 0, 7.3, hf + 0.06, 0, 6.4, { w: 1024, h: 230, bg: '#1f2a52' }); pickables.push({ mesh: pl, kind: 'info', key: 'hall' }); }
    // 지붕 + 위층 (2026-12-11 태현님 요청: 5층 누각으로) — 1층(봉안당) 위에 4개 층
    //   층마다: 붉은 벽 + 사방 창살 · 붉은 기둥 회랑 · 붉은 난간 툇마루 · 금 공포(두공) 두 줄 · 단청 처마 밑 · 두꺼운 노란 유리기와 처마(끝 금선) · 모서리 등
    //   맨 위: 팔작(우진각) 지붕 + 용마루 치미
    const lw = hf * 2 + 7.6, ld = hf * 2 + 3.4 + 7.6, lz = 1.7;
    roofT5(fRoofs, lw, ld, 4.2, { tMax: 0.46, lift: 1.7 }, 0, h1, lz, 'roofY', 0.5);
    // 2026-12-11 2차: 더 높게 — 1층 + 위 6개 층 = 7층 (꼭대기 약 52m)
    const TIERS5 = [[23, 24, 4.8, 1.4, 3.0, 3.0], [20.5, 21.5, 4.5, 1.3, 2.9, 2.9], [18, 19, 4.3, 1.2, 2.8, 2.8], [15.5, 16.5, 4.1, 1.1, 2.7, 2.7], [13, 14, 3.9, 1.0, 2.6, 2.6], [10.5, 11.5, 3.7, 1.0, 2.8, 6.0]];
    // 용이 건물을 따라 감을 수 있게 층마다 모양 기록 (bh = 툇마루 반폭, eh = 처마 반폭, tm = 지붕이 끝나는 높이 비율)
    const TI = [{ y0: null, ey: h1, eh: lw / 2, ehz: ld / 2, rh: 4.2, tm: 0.277 }];
    let ty5 = h1 + 1.3;
    TIERS5.forEach(([w, d, h, bal, ov, rh], i) => {
      const y0 = ty5, last = i === TIERS5.length - 1, bw = w + bal * 2, bd = d + bal * 2;
      fPlaster.box([0, 0, lz], t0, w, d, h, y0);
      for (const s of [-1, 1]) {
        fLat.quad([-w / 2 + 0.6, y0 + 0.9, lz + s * (d / 2 + 0.03)], [w / 2 - 0.6, y0 + 0.9, lz + s * (d / 2 + 0.03)], [w / 2 - 0.6, y0 + h - 1.1, lz + s * (d / 2 + 0.03)], [-w / 2 + 0.6, y0 + h - 1.1, lz + s * (d / 2 + 0.03)], [0, 0, s]);
        fLat.quad([s * (w / 2 + 0.03), y0 + 0.9, lz - d / 2 + 0.6], [s * (w / 2 + 0.03), y0 + 0.9, lz + d / 2 - 0.6], [s * (w / 2 + 0.03), y0 + h - 1.1, lz + d / 2 - 0.6], [s * (w / 2 + 0.03), y0 + h - 1.1, lz - d / 2 + 0.6], [s, 0, 0]);
      }
      // 공포(두공) 띠: 단청 판 + 금 받침 두 줄 (위로 갈수록 바깥으로)
      fDanc.box([0, 0, lz], t0, bw + 0.2, bd + 0.2, 0.95, y0 + h - 0.95);
      for (const [ax, az, L, alongX] of [[0, bd / 2, bw, 1], [0, -bd / 2, bw, 1], [bw / 2, 0, bd, 0], [-bw / 2, 0, bd, 0]]) {
        const n = Math.round(L / 1.15);
        for (let k = 0; k <= n; k++) {
          const o = -L / 2 + (k * L) / n;
          for (const [yy, len, out] of [[y0 + h - 0.62, 0.7, 0.35], [y0 + h - 0.3, 1.2, 0.6]]) {
            if (alongX) fGold.box([o, 0, lz + az + Math.sign(az) * out], [0, 1], len, 0.26, 0.26, yy); else fGold.box([ax + Math.sign(ax) * out, 0, lz + o], [1, 0], len, 0.26, 0.26, yy);
          }
        }
      }
      // 툇마루 + 붉은 난간 + 회랑 기둥
      fDark.box([0, 0, lz], t0, bw, bd, 0.28, y0);
      const ry = y0 + 0.28, e = 0.08, rb = { h: 1.0, step: 1.6, B: fRed };
      balustrade(-bw / 2 + e, lz - bd / 2 + e, bw / 2 - e, lz - bd / 2 + e, ry, rb); balustrade(-bw / 2 + e, lz + bd / 2 - e, bw / 2 - e, lz + bd / 2 - e, ry, rb);
      balustrade(-bw / 2 + e, lz - bd / 2 + e, -bw / 2 + e, lz + bd / 2 - e, ry, rb); balustrade(bw / 2 - e, lz - bd / 2 + e, bw / 2 - e, lz + bd / 2 - e, ry, rb);
      const nc = (L) => Math.max(3, Math.round(L / 3.6)), ch = h - 0.95 - 0.28;
      for (const s of [-1, 1]) {
        for (let k = 0; k <= nc(bw); k++) { const x = -bw / 2 + 0.5 + (k * (bw - 1.0)) / nc(bw); fRed.box([x, 0, lz + s * (bd / 2 - 0.5)], t0, 0.48, 0.48, ch, ry); fGold.box([x, 0, lz + s * (bd / 2 - 0.5)], t0, 0.62, 0.62, 0.16, ry); }
        for (let k = 1; k < nc(bd); k++) { const z = lz - bd / 2 + 0.5 + (k * (bd - 1.0)) / nc(bd); fRed.box([s * (bw / 2 - 0.5), 0, z], t0, 0.48, 0.48, ch, ry); fGold.box([s * (bw / 2 - 0.5), 0, z], t0, 0.62, 0.62, 0.16, ry); }
      }
      // 처마 + 모서리 등
      const ew = bw + ov * 2, ed = bd + ov * 2, ey = y0 + h;
      TI.push({ y0, ey, bh: bw / 2, bhz: bd / 2, eh: ew / 2, ehz: ed / 2, rh, tm: last ? 1 : 0.277, w, d, h });
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * (bw / 2 - 0.2), z = lz + sz * (bd / 2 - 0.2); fLanterns.push({ x, y: ey - 1.25, z, s: 0.7 }); fGlow.push(x, ey - 1.3, z); }
      if (!last) { roofT5(fRoofs, ew, ed, rh, { tMax: 0.46, lift: 1.5 }, 0, ey, lz, 'roofY', 0.45); ty5 = ey + 0.95; return; }
      const ridge = 5.5;
      roofT5(fRoofs, ew, ed, rh, { ridge, lift: 1.7 }, 0, ey, lz, 'roofY', 0.45);
      ridgeDeco(LAY.FX, LAY.FZ + lz, ridge, Y + ey + rh, 'roofY', 0);
      LAY.hallTop = Y + ey + rh; LAY.hallLz = lz;
    });
    coilDragon(lz, TI);
    galInit(lz, TI);
    for (const [x, z] of [[-hf - 2.4, -hf - 2.4], [hf + 2.4, -hf - 2.4], [-hf - 2.4, hf + 5.8], [hf + 2.4, hf + 5.8]]) { fLanterns.push({ x, y: h1 - 1.0, z, s: 0.9 }); fGlow.push(x, h1 - 1.05, z); }
    // 실내 천장 판 + 우물반자
    fDark.box([0, 0, 0], t0, I * 2, I * 2, h1 - F.ceil, F.ceil);
    fFloor.box([0, 0, 0], t0, I * 2, I * 2, 0.02, -0.01);
    { const c = new T.Mesh(new T.PlaneGeometry(I * 2, I * 2), new T.MeshStandardMaterial({ map: cofferTex(), roughness: 0.7, emissive: 0x2a1a10, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); c.rotation.x = Math.PI / 2; c.position.y = F.ceil - 0.03; FG.add(c); }
    // 실내 벽 마감 (아래 옻칠 · 나무판 · 회벽 · 구름 띠)
    {
      const lt = liningTex();
      const panel = (cx, cz, ry, len) => { const tx = lt.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.2)), 1); const m = new T.Mesh(new T.PlaneGeometry(len, F.ceil), new T.MeshStandardMaterial({ map: tx, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); m.position.set(cx, F.ceil / 2, cz); m.rotation.y = ry; FG.add(m); m.receiveShadow = true; };
      // 벽에서 3cm 띄움 + polygonOffset (1cm였을 때 멀리서 · 깊이 정밀도 낮은 폰에서 벽과 겹쳐 깜빡임, 2026-12-13)
      panel(0, -I + 0.03, 0, I * 2); panel(-I + 0.03, 0, Math.PI / 2, I * 2); panel(I - 0.03, 0, -Math.PI / 2, I * 2);
      for (const s of [-1, 1]) panel(s * (dw + I) / 2, I - 0.03, Math.PI, I - dw);
    }
    // 기둥 4개
    for (const [x, z] of COLS_IN) { fRed.box([x, 0, z], t0, 0.62, 0.62, F.ceil, 0); fGold.box([x, 0, z], t0, 0.8, 0.8, 0.22, 0); fGold.box([x, 0, z], t0, 0.8, 0.8, 0.3, F.ceil - 0.3); fortCircles.push([x, z, 0.5]); }
    // 문짝 (안쪽으로 활짝) + 금 못
    for (const s of [-1, 1]) { fRed.box([s * (dw + 0.9), 0, I - 0.12], t0, 1.8, 0.12, dh - 0.3, 0); for (let k = 0; k < 4; k++) for (let q = 0; q < 3; q++) fGold.box([s * (dw + 0.4 + q * 0.5), 0, I - 0.2], t0, 0.08, 0.04, 0.08, 0.7 + k * 0.85); }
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
      fWood.box([ix, 0, iz], [0, 1], ISL.L, ISL.D, ISL.H, 0); fGold.box([ix, 0, iz], [0, 1], ISL.L + 0.16, ISL.D + 0.16, 0.14, ISL.H); fRed.box([ix, 0, iz], [0, 1], ISL.L + 0.1, ISL.D + 0.1, 0.4, 0);
      fortRects.push([ix - d - 0.32, ix + d + 0.32, iz - ISL.L / 2 - 0.06, iz + ISL.L / 2 + 0.06]);
    });
    // 벽 칸 구역 사이 붉은 벽기둥
    for (const [wall, cx, cz, nx, nz] of [['W', -wb, 0, 1, 0], ['N', 0, -wb, 0, 1], ['E', wb, 0, -1, 0]]) for (const s of [-1, 1]) { const off = s * (3 * nb.pitch + nb.bayGap / 2), Lx = -nz, Lz = nx; fRed.box([cx + Lx * off + nx * 0.15, 0, cz + Lz * off + nz * 0.15], [nx, nz], 0.3, 0.34, 4.25, 0); void wall; }
    const geo = cubbyGeo(nb.cw, nb.ch, nb.D, 0.05), CM = cubbyMaterials();
    nicheMesh = new T.InstancedMesh(geo, CM.mats, list.length); nicheMesh.name = 't5-niches';
    const um = new T.InstancedMesh(new T.LatheGeometry(URN_PROFILE.map(([x, y]) => new T.Vector2(x, y)), 6), CM.urn, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), uS = new T.Vector3(0.42, 0.42, 0.42), off = new T.Vector3();
    const bayOf = (n) => (n.wall === 'I' ? Math.floor((n.col - 1) / 6) + 1 : n.wall === 'S' ? Math.floor((n.col - 1) / 6) + 1 : Math.floor((n.col - 1) / 6) + 1);
    list.forEach((n, i) => {
      n.ry = Math.atan2(n.fx, n.fz); e.set(0, n.ry, 0); q.setFromEuler(e);
      m4.compose(new T.Vector3(n.lx, n.y, n.lz), q, one); nicheMesh.setMatrixAt(i, m4);
      off.set(0.03, -geo.userData.inner[1] + 0.005, nb.D * 0.5).applyQuaternion(q).add(new T.Vector3(n.lx, n.y, n.lz)); m4.compose(off, q, uS); um.setMatrixAt(i, m4);
      n.bay = bayOf(n); n.c = (n.col - 1) % 6 + 1; n.inst = i;
      n.id = `CN-${n.wall}-${String(n.col).padStart(2, '0')}-${n.row}`;
      n.label = `자금성 별빛 봉안당 ${WALL_KO[n.wall]} ${n.bay}구역 ${n.c}번 · ${n.row}단`;
      n.labelEn = `Forbidden City Columbarium · ${WALL_EN[n.wall]} · Section ${n.bay} · No.${n.c} · Row ${n.row}`;
      NICHES.push(n);
    });
    for (const m of [nicheMesh, um]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.receiveShadow = true; FG.add(m); }
    LODS.push({ o: nicheMesh, x: LAY.FX, z: LAY.FZ, r: 48 }, { o: um, x: LAY.FX, z: LAY.FZ, r: 34 });
    pickables.push({ mesh: nicheMesh, kind: 'niche' });
    // 칸 사이 금빛 선반줄
    for (let r = 0; r <= nb.rows; r++) {
      const y = nb.y0 - nb.rp / 2 + r * nb.rp;
      fGold.box([-wb + 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); fGold.box([wb - 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); fGold.box([0, 0, -wb + 0.14], [1, 0], span, 0.28, 0.035, y);
      for (const s of [-1, 1]) fGold.box([s * 8.2 * KS, 0, wb - 0.14], [1, 0], 6 * nb.pitch, 0.28, 0.035, y);
    }
    selMarker = new T.Mesh(new T.BoxGeometry(nb.cw + 0.08, nb.ch + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false })); selMarker.visible = false; FG.add(selMarker);
    // 가운데 제단: 둥근 돌 단 + 청동 향로 + 별빛 등(돌며 빛남) + 방석
    {
      const base = new T.Mesh(new T.CylinderGeometry(ALTAR.r, ALTAR.r + 0.15, 0.5, 40), M.stoneDark); base.position.set(ALTAR.x, 0.25, ALTAR.z); FG.add(base);
      const ring = new T.Mesh(new T.TorusGeometry(ALTAR.r - 0.05, 0.05, 6, 48), M.gold); ring.rotation.x = Math.PI / 2; ring.position.set(ALTAR.x, 0.5, ALTAR.z); FG.add(ring);
      const prof = [[0, 0], [0.42, 0.02], [0.52, 0.16], [0.56, 0.42], [0.52, 0.64], [0.6, 0.68], [0, 0.7]].map(([x, y]) => new T.Vector2(x, y));
      const pot = new T.Mesh(new T.LatheGeometry(prof, 24), M.bronze); pot.position.set(ALTAR.x, 0.5, ALTAR.z); FG.add(pot);
      const sg = new T.OctahedronGeometry(0.55, 0); sg.scale(1, 1.35, 1);
      starMesh = new T.Mesh(sg, new T.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc860, emissiveIntensity: 1.6, metalness: 0.4, roughness: 0.25 })); starMesh.position.set(ALTAR.x, 2.9, ALTAR.z); FG.add(starMesh);
      pickables.push({ mesh: starMesh, kind: 'star' });
      fGlow.push(ALTAR.x, 2.9, ALTAR.z);
      for (const s of [-1, 1]) fRed.box([ALTAR.x + s * 0.75, 0, ALTAR.z + ALTAR.r + 0.8], t0, 0.9, 0.7, 0.14, 0);
      fortCircles.push([ALTAR.x, ALTAR.z, ALTAR.r + 0.15]);
      // 문 → 제단 붉은 길 깔개
      const run = canvasTex(64, 512, (g2, w, h) => { g2.fillStyle = '#8a1c14'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#d9a84a'; g2.fillRect(3, 0, 5, h); g2.fillRect(w - 8, 0, 5, h); for (let y = 20; y < h; y += 40) { g2.beginPath(); g2.arc(w / 2, y, 6, 0, Math.PI * 2); g2.fill(); } }, 1, 3);
      const rm = new T.Mesh(new T.PlaneGeometry(2.4, I - ALTAR.r - 1.6 - ALTAR.z), new T.MeshStandardMaterial({ map: run, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); rm.rotation.x = -Math.PI / 2; rm.position.set(0, 0.02, // 바닥에서 2mm → 1cm + polygonOffset (깜빡임)
 (I + ALTAR.z + ALTAR.r + 1.6) / 2); rm.receiveShadow = true; FG.add(rm);
    }
    // 매다는 큰 등불 8개
    for (const x of [-8, 0, 8].map((v) => v * KS)) for (const z of [-8, 0, 8].map((v) => v * KS)) { if (!x && !z) continue; fLanterns.push({ x, y: 6.1, z, s: 1.35 }); fGlow.push(x, 6.05, z); fGold.box([x, 0, z], t0, 0.03, 0.03, F.ceil - 6.7, 6.7); }
    fortInfo = { g };
  }
  const fFlags = [];
  // ---------- 등불 · 빛 번짐 · 깃발 ----------
  function lanternGeo() {
    // 등롱 몸통: 위아래가 오므라진 둥근 종이 등 (위 · 아래 뚜껑이 입구를 덮음)
    const body = new T.LatheGeometry([[0.105, 0.233], [0.195, 0.185], [0.265, 0.11], [0.29, 0.025], [0.285, -0.045], [0.245, -0.135], [0.175, -0.205], [0.1, -0.236]].map(([a, b]) => new T.Vector2(a, b)), CDL_MOB ? 10 : 12);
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
  function lanternMeshes(list, parent) {
    if (!list.length) return;
    const L = lanternGeo(), capG = mergeSimple(L.caps);
    const a = new T.InstancedMesh(L.body, M.lantern, list.length), b = new T.InstancedMesh(capG, M.gold, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.setScalar(p.s || 1); m4.compose(v, q, s); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
    for (const m of [a, b]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); parent.add(m); }
  }
  let glowTexC = null;
  const glowTex = () => glowTexC || (glowTexC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,160,1)'); gr.addColorStop(0.25, 'rgba(255,170,90,.55)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
  function glowPoints(arr, size, parent, name, flk) {
    if (!arr.length) return null;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
    const p = new T.Points(g, new T.PointsMaterial({ map: flk ? cdlGlowTex() : glowTex(), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffc890, fog: true }));
    // flk=1: 등불 빛 번짐 = 부드러운 가장자리 없는 번짐 + 불꽃과 같은 떨림 (자리마다 위상). flk=2: 움직이는 것(풍등) = 번짐만
    // flk=3: 가까이(6m 안)는 안 보이고 멀리서만 보이는 번짐 (석등: 가까이는 방 안 불빛 · 불꽃이 대신)
    if (flk === 1 || flk === 3) { p.material.onBeforeCompile = (sh) => { sh.uniforms.time = WT; sh.vertexShader = 'uniform float time;varying float vCdlF;' + CDL_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCdlF=cdlFk(time,cdlH(position.xz));\n');
      if (flk === 3) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCdlF*=smoothstep(6.,14.,-mvPosition.z);\n'); sh.fragmentShader = 'varying float vCdlF;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vCdlF;\n'); }; p.material.customProgramCacheKey = () => 'cdlGlow' + flk; }
    p.name = name; p.renderOrder = 5; parent.add(p); return p;
  }
  const flagMeshes = [];
  function flagMesh(f, parent, local) {
    const banner = !!f.banner, w = banner ? 0.62 : 1.5, h = banner ? 2.0 : 1.0;
    const geo = new T.PlaneGeometry(w, h, banner ? 2 : 8, banner ? 6 : 3);
    if (banner) geo.translate(0, -h / 2, 0); else geo.translate(w / 2, -h / 2, 0);
    const tx = canvasTex(128, banner ? 384 : 96, (g, W, H) => {
      g.fillStyle = banner ? (f.yellow ? '#e0a62a' : '#c4281c') : '#c4281c'; g.fillRect(0, 0, W, H);
      g.fillStyle = banner ? (f.yellow ? '#a8261a' : '#e8b44a') : '#e8b44a'; g.fillRect(0, 0, W, H * 0.06); g.fillRect(0, H * 0.94, W, H * 0.06);
      if (banner) { g.fillStyle = f.yellow ? '#a8261a' : '#f2c45a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W / 2, H * (0.25 + k * 0.25), W * 0.18, 0, Math.PI * 2); g.fill(); } }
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
      ctx.fillStyle = '#fff3e0'; ctx.font = `600 21px ${fst()}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33, 220);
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
  const LODK = PERF_TIER === 'high' ? 1 : 0.75; // (2026-12-24) 폰은 먼 것을 조금 더 가까이서부터 숨김
  function lodTick() { if (++lodN % 8) return; for (const f of LODF) f(); for (const q of LODS) { const v = !!ov || Math.hypot(player.x - q.x, player.z - q.z) < q.r * LODK; if (q.o.visible !== v) q.o.visible = v; } }
  let treeIMs = [];
  function trees() {
    const B = C.bounds;
    // 길 · 포장된 곳 (나무 안 심음)
    const PAVE = [[SQ.x0 - 2, SQ.x1 + 2, SQ.z0 - 8, SQ.z1 + 2], [-FC.x - 2, FC.x + 2, FC.z0 - 4, FC.z1], [-104.2, 104.2, -126, -104], [-40, -35, -100, 24], [35, 40, -104, 40], [SQ.x1, B.x1, SZ.gate.z - 2.6, SZ.gate.z + 2.6]]; // 마지막: 소주 원림 달문 가는 길
    for (const sp of CHINA_SPOTS) if (sp.x != null) PAVE.push([sp.x - 7, sp.x + 7, sp.z - 7, sp.z + 7]);
    const paved = (x, z, p) => PAVE.some((q) => x > q[0] - p && x < q[1] + p && z > q[2] - p && z < q[3] + p);
    const freeAt = (x, z, p) => {
      if (paved(x, z, p)) return false;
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
    // 천단 측백 숲
    for (let k = 0; k < 480; k++) { const x = TH.x0 + 2 + rnd() * (TH.x1 - TH.x0 - 4), z = TH.z0 + 2 + rnd() * (TH.z1 - TH.z0 - 4); if (!freeAt(x, z, 2.0)) continue; L.cypress.push([x, 0, z, 0.95 + rnd() * 0.45]); }
    // 남서 정원 · 병마용 둘레 · 자금성 뒤뜰 · 이화원 언덕 · 계림 물가 · 빈 잔디
    for (let k = 0; k < 820; k++) {
      const x = B.x0 + 2 + rnd() * (B.x1 - B.x0 - 4), z = B.z0 + 2 + rnd() * (B.z1 - B.z0 - 4);
      if (x > -FC.x - 2 && x < FC.x + 2 && z > FC.z0 && z < -86) { if (rnd() < 0.5 && freeAt(x, z, 2.4)) L.pine.push([x, 0, z, 0.85 + rnd() * 0.3]); continue; }
      if (x > TH.x0 && x < TH.x1 && z > TH.z0 && z < TH.z1) continue;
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
    for (let k = 0; k < 500; k++) { const x = -700 + rnd() * 1400, z = RIV.z0 - 6 - rnd() * 44; if (Math.hypot(x - 40, z + 318) < 40) continue; L.outer.push([x, -0.1, z, 1.1 + rnd() * 0.7]); }
    for (const b of bigPines) L.pine.push([b[0], b[1], b[2], b[3] * 0.85]);
    // (2026-12-22) 추모관 문 앞(앞 10m · 좌우 6.5m) · 향로 둘레 6m 는 나무를 비움. 크기 0 으로만 숨겨 다른 나무 자리 · 난수 순서는 그대로
    const keepClear = (x, z) => Math.hypot(x - C.burner.x, z - C.burner.z) < 6 || HALL_KEEP.CN.some(([hx, hz, r]) => { const dx = x - hx, dz = z - hz, w = dx * Math.sin(r) + dz * Math.cos(r), u = dx * Math.cos(r) - dz * Math.sin(r); return Math.abs(u) < 6.5 && w > -1.5 && w < 10; });
    for (const l of [L.pine, L.broad, L.cypress, L.small]) for (const t of l) if (keepClear(t[0], t[2])) t[3] = 0;
    // 버드나무: 고급 모델 따로 (2026-12-12)
    const willowN = L.willow.length; willowMeshes(L.willow.splice(0));
    const mat = treeMat(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    let total = willowN;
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
        vegRes(PM); // 체험(리본 추모나무)이 같은 측백 모델을 다시 받지 않게 나눠 줌
        if (!PM.pine || !PM.cyp || !PM.sch || !PM.willow) { console.warn('[theme5] veg parts missing'); return; }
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
        // 정원 바위: 태호석 · 바위 덩어리
        if (PM.taihu && PM.bld && rockLumps.length) {
          const oldR = scene.getObjectByName('t5-rocks-old'); if (oldR) scene.remove(oldR);
          const rk = { taihu: [], bld: [] }; rockLumps.forEach((r, i) => (i % 2 ? rk.bld : rk.taihu).push(r));
          for (const t of ['taihu', 'bld']) {
            const list = rk[t]; if (!list.length) continue;
            const src = PM[t]; src.material.roughness = 0.95; src.material.metalness = 0;
            const im = new T.InstancedMesh(src.geometry, src.material, list.length);
            list.forEach(([x, z, r], i) => { const sc = t === 'taihu' ? r * 2.3 : r * 1.0; e.set(0, rnd() * 6.283, 0); q.setFromEuler(e); v.set(x, -0.05, z); s.set(sc, sc, sc); m4.compose(v, q, s); im.setMatrixAt(i, m4); });
            im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-rocks-' + t; scene.add(im);
          }
        }
        renderer.shadowMap.needsUpdate = true;
      }, undefined, (err) => { vegRes(null); console.warn('[theme5] veg model', err); });
    }
    // 화단 꽃
    if (flowerPts.length) { const fp = [], fc = []; for (let i = 0; i < flowerPts.length; i += 4) { fp.push(flowerPts[i], flowerPts[i + 1], flowerPts[i + 2]); const red = flowerPts[i + 3]; fc.push(red ? 0.95 : 1.0, red ? 0.25 : 0.78, red ? 0.2 : 0.2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); const p = new T.Points(g, new T.PointsMaterial({ size: 0.22, vertexColors: true, sizeAttenuation: true })); p.name = 't5-flowers'; scene.add(p); }
    LAY.treeCount = total; LAY.rockCount = rockLumps.length;
  }
  // 먼 산 골짜기 안개
  function mist() {
    const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,236,230,.14)'); gr.addColorStop(1, 'rgba(255,236,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.3, fog: true, color: 0x8a9ac0 });
    for (const [x, y, z, s] of [[0, 40, -1300, 1100], [1250, 50, 200, 1000], [-1250, 45, 300, 1000], [-700, 35, -1100, 900], [800, 40, 1100, 1000], [-600, 30, 1150, 900]]) { const m = new T.Mesh(new T.PlaneGeometry(s, s), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3; scene.add(m); }
  }

  // ---------- 세계 짓기 ----------
  function finishBuilders() {
    const add = (b, mat, parent = scene, shadow = true, name = '') => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = name; parent.add(m); return m; };
    if (!M.gwStone) { M.gwStone = M.stone.clone(); M.gwStone.color.setHex(0xfff4e6); M.gwStone.emissive = new T.Color(0xb89870); M.gwStone.emissiveMap = M.stone.map; M.gwStone.emissiveIntensity = 1.05; M.gwFloor = M.floor.clone(); M.gwFloor.emissive = new T.Color(0xa07a4c); M.gwFloor.emissiveMap = M.floor.map; M.gwFloor.emissiveIntensity = 0.8; gwReal(); }
    add(gwStoneB, M.gwStone, scene, false, 't5-gw-stone'); add(gwFloorB, M.gwFloor, scene, false, 't5-gw-deck');
    if (!M.heroRed) { M.heroRed = M.red.clone(); M.heroRed.emissive = new T.Color(0x7a1408); M.heroRed.emissiveIntensity = 1.0; M.heroGold = M.gold.clone(); M.heroGold.emissive = new T.Color(0xb07818); M.heroGold.emissiveIntensity = 1.0; M.heroWall = M.plaster.clone(); M.heroWall.emissive = new T.Color(0x6a1a10); M.heroWall.emissiveIntensity = 0.9; M.roofHero = M.roofY.clone(); M.roofHero.emissive = new T.Color(0x9a6a1c); M.roofHero.emissiveIntensity = 0.85; }
    add(heroRedB, M.heroRed, scene, false, 't5-gwh-red'); add(heroGoldB, M.heroGold, scene, false, 't5-gwh-gold'); add(heroWallB, M.heroWall, scene, false, 't5-gwh-wall');
    add(stoneB, M.stone, scene, true, 't5-wall-stone'); add(floorB, M.floor, scene, false, 't5-wall-deck'); add(redB, M.red); add(goldB, M.gold, scene, false); add(darkB, M.stoneDark); add(pavB, M.plazaFloor, scene, false, 't5-plaza-floor'); add(woodB, M.wood);
    add(marbleB, M.marble, scene, true, 't5-marble'); add(plasterB, M.plaster, scene, true, 't5-plaster'); add(granB, M.granite, scene, false, 't5-granite'); add(earthB, M.earth, scene, true, 't5-earth');
    add(tileYB, M.tileY); add(tileBB, M.tileB); add(dancB, M.dancheong, scene, false); add(latB, M.lattice2, scene, false); add(ironB, M.iron); add(concB, M.concrete, scene, false, 't5-concrete'); add(bundB, M.bund, scene, true, 't5-bund');
    add(fStone, M.stone, FG, true, 't5-fort-stone'); add(fFloor, M.floor, FG, false); add(fRed, M.red, FG); add(fGold, M.gold, FG, false); add(fWood, M.wood, FG); add(fDark, M.stoneDark, FG);
    add(fPlaster, M.plaster, FG, true, 't5-hall-wall'); add(fMarble, M.marble, FG); add(fDanc, M.dancheong, FG, false); add(fLat, M.lattice2, FG, false);
    if (!M.soffitC) { M.soffitC = M.dancheong.clone(); M.soffitC.side = T.DoubleSide; M.goldD = M.gold.clone(); M.goldD.side = T.DoubleSide; }
    roofOf(roofParts, scene); roofOf(fRoofs, FG);
    slBuild(); add(spFretB, fretMat(), scene, false, 't5-fret');
    lanternMeshes(lanternPts, scene); lanternMeshes(fLanterns, FG); cdlPools(cdlPoolPts, scene, 't5-cdl-pool');
    glowPts.length && glowPoints(glowPts, 1.9, scene, 't5-glow', 1); if (LAY.gwGlow) glowPoints(LAY.gwGlow, 5.5, scene, 't5-gw-glow', 1); glowPoints(bulbPts, 0.55, scene, 't5-bulbs'); glowPoints(fGlow, 2.1, FG, 't5-fort-glow', 1);
    const far = []; for (const D of DECOR) for (let i = 2; i < D.n; i += 3) { const sg = (i >> 2) % 2 ? 1 : -1; far.push(D.X[i] - D.TZ[i] * sg * (C.half + 0.2), D.W[i] + 1.4, D.Z[i] + D.TX[i] * sg * (C.half + 0.2)); }
    glowPoints(far, 7, scene, 't5-far-glow', 1);
    for (const f of flags) flagMesh(f, scene); for (const f of fFlags) flagMesh(f, FG);
  }
  // 지붕 묶음을 재질별 한 메시로 (마감 자동 추가). remap: 마감 재질 바꾸기 (소주 원림: 단청 밑면 → 어두운 나무)
  function roofOf(list0, parent, remap = {}) {
      const list = list0.slice(); // 지붕 마감 자동 추가 (추녀마루 · 용마루 · 처마 띠 · 밑면) 2026-12-13
      for (const r of list0) { const rf = r.geo.userData?.rf; if (!rf || rf.no) continue; const mk = r.mat || 'roof';
        for (const [g, kind] of roofTrimParts(rf)) { if (rf.s && rf.s !== 1) g.scale(rf.s, rf.s, rf.s); let key = remap[kind] || kind;
          if (kind === 'ridge') { key = mk + 'Rg'; if (!M[key]) { const b = M[mk] || M.roof; const m = b.clone(); m.color = b.color.clone().multiplyScalar(0.72); m.side = T.FrontSide; M[key] = m; } }
          list.push({ geo: g, x: r.x, y: r.y, z: r.z, ry: r.ry, mat: key }); } }
      const groups = {}; for (const r of list) (groups[r.mat || 'roof'] ||= []).push(r);
      for (const [mk, arr] of Object.entries(groups)) {
        const P = [], N = [], U = [];
        for (const r of arr) { const g = r.geo.clone(); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(r.x, r.y, r.z), new T.Quaternion().setFromEuler(new T.Euler(0, r.ry || 0, 0)), new T.Vector3(1, 1, 1))); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); }
        const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        const m = new T.Mesh(bg, M[mk] || M.roof); m.castShadow = true; m.receiveShadow = true; m.name = 't5-roof-' + mk; parent.add(m);
      }
  }
  // ---------- 밤 분위기 (움직이는 것들): 풍등 · 유람선 · 연꽃 · 반딧불 · 탐조등 ----------
  const AMB = { lanterns: null, lanternGlow: null, L: [], boats: [], flies: null, F: [], beams: [], n: 0 };
  function ambient() {
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), e = new T.Euler(), c = new T.Color();
    try { riverGlints(); } catch (err) { console.warn('[theme5] glints', err); }
    // 1) 풍등: 도시와 성곽 위로 천천히 떠오름 (위로 올라가 사라지면 아래에서 다시)
    {
      const N = 150, geo = new T.CylinderGeometry(0.46, 0.34, 1.0, 6, 1, false);
      const mat = new T.MeshBasicMaterial({ color: 0xffffff, fog: true });
      const im = new T.InstancedMesh(geo, mat, N); im.name = 't5-sky-lanterns'; im.frustumCulled = false;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = rnd() * Math.PI * 2, r = 40 + Math.pow(rnd(), 0.7) * 620;
        const L = { x: Math.cos(a) * r, z: Math.sin(a) * r - 20, y: 12 + rnd() * 300, sp: 0.7 + rnd() * 0.9, sz: 1.8 + rnd() * 1.3, ph: rnd() * 6.28 };
        AMB.L.push(L); pts.push(L.x, L.y, L.z);
        c.setHSL(0.07 + rnd() * 0.04, 1, 0.58 + rnd() * 0.12); im.setColorAt(i, c);
      }
      im.instanceColor.needsUpdate = true; scene.add(im); AMB.lanterns = im;
      AMB.lanternGlow = glowPoints(pts, 9, scene, 't5-sky-lantern-glow', 2); if (AMB.lanternGlow) { AMB.lanternGlow.material.color.setHex(0xffa850); AMB.lanternGlow.frustumCulled = false; }
    }
    // 2) 유람선: 불 켠 배가 강을 따라 오감 (강 수면 -1.3)
    {
      const hullM = new T.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.6, metalness: 0.3 });
      const winT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#20283a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { g.fillStyle = k % 5 === 3 ? '#3a4560' : '#ffd88e'; g.fillRect(k * 16 + 3, 18, 10, 26); } });
      const cabM = new T.MeshStandardMaterial({ map: winT, emissiveMap: winT, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.5 });
      const roofM = new T.MeshStandardMaterial({ color: 0xb8281e, roughness: 0.5, emissive: 0x3a0806, emissiveIntensity: 0.6 });
      for (const [z, dir, L, x0, sp] of [[-150, 1, 30, -500, 5.5], [-176, -1, 24, 300, 4.2], [-200, 1, 36, 100, 3.6], [-226, -1, 28, -250, 4.8], [-188, 1, 20, 600, 6.2]]) {
        const g = new T.Group(); g.name = 't5-boat';
        meshAdd(new T.BoxGeometry(L, 1.7, L * 0.24), hullM, 0, 0, 0, g, false);
        meshAdd(new T.BoxGeometry(L * 0.18, 1.7, L * 0.17), hullM, (L * 0.5 + L * 0.06) * 1, 0.2, 0, g, false).rotation.y = Math.PI / 4;
        meshAdd(new T.BoxGeometry(L * 0.62, 2.1, L * 0.17), cabM, -L * 0.04, 1.9, 0, g, false);
        meshAdd(new T.BoxGeometry(L * 0.66, 0.25, L * 0.2), roofM, -L * 0.04, 3.05, 0, g, false);
        if (L > 25) { meshAdd(new T.BoxGeometry(L * 0.34, 1.6, L * 0.13), cabM, -L * 0.1, 3.95, 0, g, false); meshAdd(new T.BoxGeometry(L * 0.38, 0.22, L * 0.16), roofM, -L * 0.1, 4.85, 0, g, false); }
        const gl = []; for (let k = 0; k <= 12; k++) { const x = -L * 0.45 + (k / 12) * L * 0.9, y = 3.4 + Math.sin((k / 12) * Math.PI) * 2.2; gl.push(x, y, L * 0.1, x, y, -L * 0.1); }
        const p = glowPoints(gl, 2.4, g, 't5-boat-lights'); if (p) p.material.color.setHex(0xffe0a0);
        g.position.set(x0, -0.95, z); g.rotation.y = dir > 0 ? 0 : Math.PI; scene.add(g);
        AMB.boats.push({ g, dir, sp, ph: rnd() * 6.28 });
      }
    }
    // 3) 연잎 · 연꽃 (2026-12-12 고급화): 잎맥 무늬 연잎 + 물 위로 솟은 오목한 잎 + 겹꽃잎 연꽃 + 꽃봉오리 (이화원 · 계림 연못)
    {
      const pads = [], ups = [], flowers = [], buds = [];
      for (const w of WATER) {
        if (!w.pts || w.y == null) continue;
        const [x0, x1, z0, z1] = w.bb, area = (x1 - x0) * (z1 - z0), want = Math.min(320, Math.round(area / 2.4));
        for (let k = 0, made = 0; k < want * 8 && made < want; k++) {
          const cx = x0 + rnd() * (x1 - x0), cz = z0 + rnd() * (z1 - z0);
          if (fbm2(cx / 7 + 3, cz / 7 - 5) < 0.46) continue;
          if (inWater(cx, cz, 0.8) !== w) continue;
          const r = 0.2 + rnd() * 0.26; made++;
          if (rnd() < 0.14) ups.push([cx, w.y, cz, r * 1.05, rnd() * 6.28, 0.25 + rnd() * 0.45, (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6]);
          else pads.push([cx, w.y + 0.02, cz, r, rnd() * 6.28]);
          const f = rnd(), fx = cx + (rnd() - 0.5) * 0.35, fz = cz + (rnd() - 0.5) * 0.35;
          if (f < 0.15) flowers.push([fx, w.y, fz, 1.05 + rnd() * 0.5, 0.14 + rnd() * 0.3, rnd() * 6.28]);
          else if (f < 0.23) buds.push([fx, w.y, fz, 0.85 + rnd() * 0.4, 0.22 + rnd() * 0.35, rnd() * 6.28]);
        }
      }
      // 잎 모양: 둥근 판 + 물결 테두리 (cup > 0 이면 오목한 우산 모양)
      const leafGeo = (cup) => {
        const segA = 22, segR = 4, P = [0, cup ? 0 : 0.012, 0], U = [0.5, 0.5], I = [];
        for (let i = 1; i <= segR; i++) { const q0 = i / segR; for (let j = 0; j < segA; j++) { const a = (j / segA) * Math.PI * 2, x = Math.cos(a) * q0, z = Math.sin(a) * q0, wav = Math.sin(a * 7) * 0.035 * q0 * q0 + Math.sin(a * 3 + 1) * 0.02 * q0; P.push(x, cup ? cup * Math.pow(q0, 1.5) + wav * 1.6 : 0.012 * (1 - q0) + wav, z); U.push(0.5 + x * 0.49, 0.5 + z * 0.49); } }
        const id = (i, j) => 1 + (i - 1) * segA + (j % segA);
        for (let j = 0; j < segA; j++) I.push(0, id(1, j + 1), id(1, j));
        for (let i = 1; i < segR; i++) for (let j = 0; j < segA; j++) I.push(id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i + 1, j));
        const g = geoOf(P, U, I); if (g.attributes.normal.getY(0) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
        return g;
      };
      const padTex = canvasTex(256, 256, (g, W) => {
        const ctr = W / 2, gr = g.createRadialGradient(ctr, ctr, 0, ctr, ctr, ctr);
        gr.addColorStop(0, '#b4d36a'); gr.addColorStop(0.12, '#7fae45'); gr.addColorStop(0.55, '#4a8a33'); gr.addColorStop(0.9, '#356f29'); gr.addColorStop(1, '#2a5a20');
        g.fillStyle = gr; g.fillRect(0, 0, W, W);
        for (let k = 0; k < 21; k++) { const a = (k / 21) * Math.PI * 2 + Math.random() * 0.1; g.strokeStyle = 'rgba(200,230,140,.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ctr, ctr); g.lineTo(ctr + Math.cos(a) * ctr * 0.97, ctr + Math.sin(a) * ctr * 0.97); g.stroke();
          for (const f of [0.45, 0.7]) { const bx = ctr + Math.cos(a) * ctr * f, by = ctr + Math.sin(a) * ctr * f; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.5) * 22, by + Math.sin(a + 0.5) * 22); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.5) * 22, by + Math.sin(a - 0.5) * 22); g.stroke(); } }
        g.strokeStyle = 'rgba(25,55,18,.6)'; g.lineWidth = 5; g.beginPath(); g.arc(ctr, ctr, ctr * 0.97, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#d0e290'; g.beginPath(); g.arc(ctr, ctr, 7, 0, Math.PI * 2); g.fill();
        for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(235,250,255,.55)'; g.beginPath(); g.arc(ctr + (Math.random() - 0.5) * W * 0.7, ctr + (Math.random() - 0.5) * W * 0.7, 1.5 + Math.random() * 3, 0, Math.PI * 2); g.fill(); }
      });
      const padM = new T.MeshStandardMaterial({ map: padTex, roughness: 0.5, metalness: 0, side: T.DoubleSide });
      const place = (im, list, fn) => { list.forEach((it, i) => { fn(it); m4.compose(v, q, s); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); scene.add(im); };
      if (pads.length) {
        const im = new T.InstancedMesh(leafGeo(0), padM, pads.length); im.name = 't5-lotus-pads'; im.receiveShadow = true;
        let i0 = 0; place(im, pads, ([x, y, z, r, a]) => { v.set(x, y, z); q.setFromEuler(e.set(0, a, 0)); s.set(r, r, r); c.setHSL(0.24 + rnd() * 0.06, 0.4, 0.78 + rnd() * 0.22); im.setColorAt(i0++, c); });
      }
      // 줄기 (솟은 잎 · 꽃 · 봉오리 공용): 높이 1 원기둥
      const stems = [];
      const tipOf = (x, y, z, h, tx, tz) => { q.setFromEuler(e.set(tx, 0, tz)); const tp = new T.Vector3(0, h + 0.05, 0).applyQuaternion(q); stems.push([x, y - 0.05, z, h + 0.05, tx, tz]); return [x + tp.x, y - 0.05 + tp.y, z + tp.z]; };
      if (ups.length) {
        const im = new T.InstancedMesh(leafGeo(0.32), padM, ups.length); im.name = 't5-lotus-leaves-up'; im.castShadow = true; im.receiveShadow = true;
        let i0 = 0; place(im, ups, ([x, y, z, r, a, h, tx, tz]) => { const [px, py, pz] = tipOf(x, y, z, h, tx * 0.4, tz * 0.4); v.set(px, py, pz); q.setFromEuler(e.set(tx, a, tz)); s.set(r, r, r); c.setHSL(0.24 + rnd() * 0.05, 0.42, 0.85 + rnd() * 0.2); im.setColorAt(i0++, c); });
      }
      if (flowers.length) {
        // 꽃잎: 끝이 뾰족한 숟가락 모양 · 안쪽이 흰빛 → 끝이 진분홍
        const parts = [];
        const petal = (len, wid, open, az, cup) => {
          const nu = 4, nv = 5, P = [], C = [], I = [], o = [Math.cos(az), Math.sin(az)];
          for (let i = 0; i <= nv; i++) { const vv = i / nv, th = open + 0.28 * vv * vv, wv = wid * (Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.12 + vv * 0.88)), 0.75) * (1 - 0.25 * vv) + 0.12 * (1 - vv)), dirH = Math.sin(th), dirY = Math.cos(th), along = vv * len, onx = Math.cos(th), ony = -Math.sin(th);
            for (let j = 0; j <= nu; j++) { const u = (j / nu) * 2 - 1, cu = cup * u * u * wv, hx = o[0] * (0.02 + dirH * along - onx * cu), hz = o[1] * (0.02 + dirH * along - onx * cu), y = 0.03 + dirY * along - ony * cu, sx = -o[1] * u * wv, sz = o[0] * u * wv; P.push(hx + sx, y, hz + sz);
              const tt = Math.pow(vv, 1.4), ed = 1 - 0.12 * Math.abs(u); C.push((1 - 0.06 * tt) * ed, (0.93 - 0.5 * tt) * ed, (0.95 - 0.32 * tt) * ed); } }
          for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const p = i * (nu + 1) + j, qq = p + nu + 1; I.push(p, p + 1, qq, p + 1, qq + 1, qq); }
          parts.push(geoOf(P, null, I, null, C));
        };
        for (let k = 0; k < 8; k++) petal(0.15, 0.07, 1.12, (k / 8) * Math.PI * 2, 0.5);
        for (let k = 0; k < 8; k++) petal(0.14, 0.064, 0.68, ((k + 0.5) / 8) * Math.PI * 2, 0.6);
        for (let k = 0; k < 6; k++) petal(0.11, 0.055, 0.3, ((k + 0.25) / 6) * Math.PI * 2, 0.7);
        { const pod = new T.CylinderGeometry(0.036, 0.03, 0.04, 12); pod.translate(0, 0.05, 0); parts.push(pod); const st = new T.CylinderGeometry(0.05, 0.045, 0.03, 14, 1, true); st.translate(0, 0.045, 0); parts.push(st); }
        const fg = mergeUV(parts, [...Array(22).fill(null), [0.78, 0.82, 0.32], [1.0, 0.84, 0.3]]);
        const fm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0, emissive: 0x5a2038, emissiveIntensity: 0.4, side: T.DoubleSide });
        const im = new T.InstancedMesh(fg, fm, flowers.length); im.name = 't5-lotus-flowers'; im.castShadow = true;
        const tops = [];
        place(im, flowers, ([x, y, z, k, h, a]) => { const tx = (rnd() - 0.5) * 0.2, tz = (rnd() - 0.5) * 0.2, [px, py, pz] = tipOf(x, y, z, h, tx, tz); tops.push(px, py + 0.1, pz); v.set(px, py, pz); q.setFromEuler(e.set(tx, a, tz)); s.set(k, k, k); });
        const p = glowPoints(tops, 0.38, scene, 't5-lotus-glow'); if (p) { p.material.color.setHex(0xffb8d0); p.material.opacity = 0.7; }
      }
      if (buds.length) {
        const bg = new T.LatheGeometry([[0, 0], [0.03, 0.01], [0.048, 0.045], [0.044, 0.085], [0.026, 0.125], [0.006, 0.155], [0, 0.16]].map(([a, b]) => new T.Vector2(a, b)), 10);
        const pa = bg.attributes.position, bc = []; for (let i = 0; i < pa.count; i++) { const t = pa.getY(i) / 0.16; bc.push(0.55 + 0.42 * t, 0.7 - 0.35 * t, 0.42 + 0.22 * t); } bg.setAttribute('color', new T.Float32BufferAttribute(bc, 3));
        const bm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, emissive: 0x3a1424, emissiveIntensity: 0.35 });
        const im = new T.InstancedMesh(bg, bm, buds.length); im.name = 't5-lotus-buds';
        place(im, buds, ([x, y, z, k, h, a]) => { const tx = (rnd() - 0.5) * 0.25, tz = (rnd() - 0.5) * 0.25, [px, py, pz] = tipOf(x, y, z, h, tx, tz); v.set(px, py - 0.01, pz); q.setFromEuler(e.set(tx, a, tz)); s.set(k, k, k); });
      }
      if (stems.length) {
        const sg = new T.CylinderGeometry(0.009, 0.013, 1, 5); sg.translate(0, 0.5, 0);
        const im = new T.InstancedMesh(sg, new T.MeshStandardMaterial({ color: 0x55823a, roughness: 0.7 }), stems.length); im.name = 't5-lotus-stems';
        place(im, stems, ([x, y, z, h, tx, tz]) => { v.set(x, y, z); q.setFromEuler(e.set(tx, 0, tz)); s.set(1, h, 1); });
      }
      LAY.lotus = pads.length + ups.length; LAY.lotusFlowers = flowers.length; LAY.lotusBuds = buds.length;
    }
    // 4) 반딧불: 성곽 안 정원 · 숲 위를 떠다님
    {
      const pts = [];
      for (let k = 0, made = 0; k < 6000 && made < 320; k++) {
        const x = -100 + rnd() * 200, z = -120 + rnd() * 220, zn = zoneAt(x, z);
        if (!['lawn', 'summer', 'karst', 'temple'].includes(zn)) continue;
        const f = { x, z, y: 0.6 + rnd() * 2.2, a: rnd() * 6.28, b: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 };
        AMB.F.push(f); pts.push(x, f.y, z); made++;
      }
      AMB.flies = glowPoints(pts, 0.75, scene, 't5-fireflies'); if (AMB.flies) { AMB.flies.material.color.setHex(0xd8ff80); AMB.flies.frustumCulled = false; }
    }
    // 5) 대도시 탐조등: 언덕 너머 빌딩 옥상에서 하늘을 천천히 훑는 빛기둥
    {
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
        uniforms: { col: { value: new T.Color(0xbfd4ff) } },
        vertexShader: 'varying float vY;void main(){vY=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 col;varying float vY;void main(){float a=pow(1.-vY,1.6)*.42;gl_FragColor=vec4(col*a,a);}' });
      const geo = new T.CylinderGeometry(20, 1.2, 760, 18, 1, true); geo.translate(0, 350, 0);
      for (const [x, z, y, ph] of [[-430, 240, 150, 0], [410, 300, 170, 2.1], [-360, -420, 160, 4.2], [300, -470, 190, 1.1]]) {
        const piv = new T.Group(); piv.position.set(x, y, z); const m = new T.Mesh(geo, mat); m.name = 't5-searchlight'; m.frustumCulled = false; piv.add(m); scene.add(piv);
        AMB.beams.push({ piv, ph });
      }
    }
  }
  // 6) 강물에 비친 도시 불빛 (세로로 길게 일렁이는 빛줄기)
  function riverGlints() {
    const N = 170, geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
      uniforms: { time: { value: 0 } },
      vertexShader: 'attribute vec3 gCol;attribute float gSeed;varying vec2 vUv;varying vec3 vC;varying float vS;void main(){vUv=uv;vC=gCol;vS=gSeed;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform float time;varying vec2 vUv;varying vec3 vC;varying float vS;void main(){float x=abs(vUv.x-.5)*2.;float y=vUv.y;float rip=.55+.45*sin(y*46.+time*(1.6+vS)+vS*20.)*sin(y*13.-time*.9+vS*7.);float a=(1.-x*x)*smoothstep(0.,.25,y)*smoothstep(1.,.55,y)*rip*.55;gl_FragColor=vec4(vC*a,a);}' });
    const im = new T.InstancedMesh(geo, mat, N); im.name = 't5-river-glints'; im.frustumCulled = false;
    const col = new Float32Array(N * 3), seed = new Float32Array(N), m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    for (let i = 0; i < N; i++) {
      const x = -700 + rnd() * 1400, far = rnd() < 0.72, w = 1.5 + rnd() * 3.5, L = 22 + rnd() * 50;
      const z = far ? RIV.z0 + L * 0.5 + rnd() * 6 : RIV.z1 - L * 0.5 - rnd() * 6;
      v.set(x, -1.24, z); s.set(w, 1, L); m4.compose(v, q, s); im.setMatrixAt(i, m4);
      const warm = rnd() < 0.62; col.set(warm ? [1, 0.72, 0.42] : [0.62, 0.78, 1], i * 3); seed[i] = rnd();
    }
    if (true) { for (let k = 0; k < 4; k++) { const i = k; v.set(40 + (k - 1.5) * 4, -1.24, RIV.z0 + 30); s.set(5, 1, 60); m4.compose(v, q, s); im.setMatrixAt(i, m4); col.set([1, 0.45, 0.75], i * 3); } }
    geo.setAttribute('gCol', new T.InstancedBufferAttribute(col, 3)); geo.setAttribute('gSeed', new T.InstancedBufferAttribute(seed, 1));
    im.instanceMatrix.needsUpdate = true; im.renderOrder = 2; scene.add(im); AMB.glints = im;
  }
  function ambientTick(t, dt) {
    if (dragonTick) dragonTick(t);
    if (!AMB.lanterns) return;
    AMB.n++;
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), e = new T.Euler();
    if (AMB.n % 2 === 0) {
      const gp = AMB.lanternGlow?.geometry.attributes.position, d2 = dt * 2;
      AMB.L.forEach((L, i) => {
        L.y += L.sp * d2; L.x += 0.5 * d2 + Math.sin(t * 0.3 + L.ph) * 0.15 * d2; L.z -= 0.25 * d2;
        if (L.y > 330) { const a = rnd() * Math.PI * 2, r = 40 + Math.pow(rnd(), 0.7) * 620; L.x = Math.cos(a) * r; L.z = Math.sin(a) * r - 20; L.y = 8 + rnd() * 12; }
        v.set(L.x, L.y, L.z); q.setFromEuler(e.set(Math.sin(t * 0.8 + L.ph) * 0.08, 0, Math.cos(t * 0.7 + L.ph) * 0.08)); s.setScalar(L.sz); m4.compose(v, q, s); AMB.lanterns.setMatrixAt(i, m4);
        if (gp) gp.setXYZ(i, L.x, L.y + 0.1 * L.sz, L.z);
      });
      AMB.lanterns.instanceMatrix.needsUpdate = true; if (gp) gp.needsUpdate = true;
    }
    for (const b of AMB.boats) { b.g.position.x += b.dir * b.sp * dt; if (b.g.position.x > 820) b.g.position.x = -820; if (b.g.position.x < -820) b.g.position.x = 820; b.g.position.y = -0.95 + Math.sin(t * 0.9 + b.ph) * 0.06; b.g.rotation.z = Math.sin(t * 0.7 + b.ph) * 0.012; }
    if (AMB.flies && AMB.n % 3 === 0) {
      const fp = AMB.flies.geometry.attributes.position;
      AMB.F.forEach((f, i) => fp.setXYZ(i, f.x + Math.sin(t * f.sp + f.a) * 1.4, f.y + Math.sin(t * f.sp * 1.7 + f.b) * 0.5, f.z + Math.cos(t * f.sp * 0.8 + f.b) * 1.4));
      fp.needsUpdate = true;
    }
    if (AMB.glints) AMB.glints.material.uniforms.time.value = t;
    if (GWFX.tick) GWFX.tick(t, dt);
    WT.value = t; if (AMB.water) for (const w of AMB.water) w.material.uniforms.time.value = t * 0.5;
    for (const bm of AMB.beams) { bm.piv.rotation.set(0.42 + Math.sin(t * 0.13 + bm.ph) * 0.18, t * 0.11 + bm.ph, 0, 'YXZ'); }
  }
  function gwReal() {
    const S0 = M.gwStone, F0 = M.gwFloor;
    S0.color.setHex(0xd2cec6); S0.emissive.setHex(0x7a7264); S0.emissiveIntensity = 0.62; S0.normalScale = new T.Vector2(1.7, 1.7); S0.roughness = 1;
    F0.color.setHex(0xd8d2c8); F0.emissive.setHex(0x6e6658); F0.emissiveIntensity = 0.58; F0.normalScale = new T.Vector2(1.4, 1.4);
    for (const [m, key] of [[S0, 'wall'], [F0, 'deck']]) {
      m.customProgramCacheKey = () => 't5-gwy-' + key;
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
        s.uniforms.gwData = GWL.tex; s.uniforms.gwO = GWL.o; s.uniforms.gwSz = GWL.sz; s.uniforms.gwI = GWL.I;
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;uniform sampler2D gwData;uniform vec2 gwO,gwSz;uniform float gwI;' + NOISE_GLSL)
          .replace('#include <color_fragment>', `#include <color_fragment>
            float gS=vn(vec2((vWP.x+vWP.z)*.45,vWP.y*.07));
            float gM=fb(vWP.xz*.035+vec2(vWP.y*.02));
            float gB=fb(vec2(vWP.x-vWP.z,vWP.y)*.6);
            float gP=fb(vec2(vWP.x+vWP.z,vWP.y*1.6)*.22);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.35);
            vec3 gTint=mix(vec3(.8,.8,.8),vec3(1.08,1.04,.97),gM)*mix(.78,1.12,gP);
            diffuseColor.rgb*=gTint*mix(.62,1.08,gS*.55+gB*.45);
            diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.72,.5),smoothstep(.58,.82,gM)*smoothstep(.4,.7,gB)*.6);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            totalEmissiveRadiance*=mix(.5,1.05,gS*.35+gB*.3+gP*.35);
            if(gwI>0.){vec4 gd=texture2D(gwData,(vWP.xz-gwO)/gwSz);float kd=gd.a;
              if(kd>.5){float rel=gd.r+2.-vWP.y;float rp=max(rel,0.);float dd=atan(gd.b,gd.g)/6.2832*7.;float sg=.5+rp*.24;
                float pool=exp(-dd*dd/(2.*sg*sg))*exp(-rp/4.2)*(1.-smoothstep(-.6,.4,-rel)*.6);
                float band=.05*exp(-rp/7.);
                float twr=smoothstep(1.5,2.5,kd);float tl=(.2+.25*smoothstep(4.,-1.,rel))*exp(-max(rel-4.,0.)/9.);
                float hero=smoothstep(2.5,3.,kd)*.22;
                float w=mix(pool*1.35+band,tl+hero,twr)*clamp(kd,0.,1.);
                totalEmissiveRadiance+=vec3(1.,.56,.22)*w*1.6*gwI*diffuseColor.rgb;}}
            `);
      };
      m.needsUpdate = true;
    }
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
    const w = new Water(g, { textureWidth: res, textureHeight: res, waterNormals: wn, sunDirection: sd, sunColor: 0xa8b8e0, waterColor: 0x03161a, distortionScale: 0.38, fog: !!scene.fog, alpha: 1.0 });
    w.material.uniforms.size.value = 0.9;
    w.material.fragmentShader = w.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.1;')
      .replace('( vec3( 0.1 ) + reflectionSample * 0.9 + reflectionSample * specularLight )', '( vec3( 0.006, 0.014, 0.016 ) + reflectionSample * vec3( 0.86, 0.93, 0.95 ) + reflectionSample * specularLight )')
      .replace('( sunColor * diffuseLight * 0.3 + scatter )', '( sunColor * diffuseLight * 0.06 + scatter * 0.6 )');
    w.rotation.x = -Math.PI / 2; w.position.y = y; w.name = 't5-lake';
    // 반사 장면에선 호수에 비치지 않는 무거운 것(병마용 · 계림 봉우리 · 바위 · 땅 · 산 · 만리장성)을 잠시 숨김
    const skipRe = /^t5-(terracotta|karst|rocks|ground|hills|mountains|earth|gw-|granite|concrete|city-red|river)/;
    let skipList = [], skipN = 0;
    const ob0 = w.onBeforeRender;
    w.onBeforeRender = function (...a) {
      if (skipN-- <= 0) { skipList = []; scene.traverse((o) => { if (o !== w && skipRe.test(o.name || '')) skipList.push(o); }); skipN = 90; }
      const hid = []; for (const o of skipList) if (o.visible) { o.visible = false; hid.push(o); }
      try { ob0.apply(this, a); } finally { for (const o of hid) o.visible = true; }
    };
    // (2026-12-24 랙 줄이기) 반사는 성곽을 한 번 더 그림(그리기 300~550번). 가까우면 2프레임(폰 3)에 1번, 멀면(45m 넘게) 6프레임(폰 8)에 1번만 새로 비춤
    { const ob = w.onBeforeRender, lx = (g.boundingBox.min.x + g.boundingBox.max.x) / 2, lz = -(g.boundingBox.min.y + g.boundingBox.max.y) / 2; let f = 0;
      const lastM = new T.Matrix4(); // (2026-12-25 깜빡임) 가까이서 카메라가 움직이는데 반사를 2~3프레임에 한 번만 새로 그리면 물에 비친 성곽이 화면과 어긋나며 깜빡여 보임 → 가까우면 움직일 때 매 프레임, 멈췄을 때 · 멀 때만 건너뜀
      w.onBeforeRender = function (...a) { const far = Math.hypot(camera.position.x - lx, camera.position.z - lz) > 45, moved = !lastM.equals(camera.matrixWorld); if ((moved && !far) || f++ % (far ? (mob ? 8 : 6) : (mob ? 3 : 2)) === 0) { lastM.copy(camera.matrixWorld); f = 1; ob.apply(this, a); } }; }
    best.parent.remove(best); scene.add(w);
    (AMB.water ||= []).push(w); LAY.lake = true;
  }

  // ---- 포장 가장자리 경계석 (자동) 2026-12-13 ----
  // 다 지은 바닥을 0.1m 칸으로 읽어서, 포장(화강암 · 대리석 길)이 잔디와 만나는 가장자리에만 낮은 대리석 경계석을 한 번에 깔아요 (그리기 1번)
  function roadCurbs() {
    const B = C.bounds, h = 0.1, X0 = B.x0, Z0 = B.z0, NX = Math.ceil((B.x1 - B.x0) / h), NZ = Math.ceil((B.z1 - B.z0) / h);
    const G = new Uint8Array(NX * NZ); // 0 잔디 · 1 포장 · 2 다른 것 (건물 바닥 · 물 · 계단 · 다리 ...)
    const PAV = { 't5-granite': 1, 't5-marble': 1 }, SKIP = { 't5-ground': 1, 't5-sky': 1, 't5-moon': 1, 't5-hills': 1, 't5-mountains': 1, 't5-river': 1, 't5-searchlight': 1 };
    const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), bb = new T.Box3();
    const fill = (ax, az, bx, bz, cx, cz, v, only0) => {
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - X0) / h)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx, cx) - X0) / h));
      const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - Z0) / h)), j1 = Math.min(NZ - 1, Math.floor((Math.max(az, bz, cz) - Z0) / h));
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) return;
      for (let j = j0; j <= j1; j++) { const z = Z0 + (j + 0.5) * h; for (let i = i0; i <= i1; i++) { const x = X0 + (i + 0.5) * h;
        const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
        if (l1 >= -1e-6 && l2 >= -1e-6 && l1 + l2 <= 1 + 1e-6) { const k = j * NX + i; if (!only0 || G[k] === 0) G[k] = v; } } }
    };
    const meshes = []; scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || SKIP[o.name] || !o.geometry?.attributes?.position) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (bb.min.y > 3 || bb.max.y < -3 || bb.max.x < B.x0 || bb.min.x > B.x1 || bb.max.z < B.z0 || bb.min.z > B.z1) return; meshes.push(o); });
    const each = (o, cb) => { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, m = o.matrixWorld;
      for (let t = 0; t < n; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2;
        va.fromBufferAttribute(p, a).applyMatrix4(m); vb.fromBufferAttribute(p, b).applyMatrix4(m); vc.fromBufferAttribute(p, c).applyMatrix4(m);
        e1.subVectors(vb, va); e2.subVectors(vc, va); e1.cross(e2); const L = e1.length(); if (L < 1e-9) continue; cb(Math.abs(e1.y) / L); } };
    // 1) 포장 (땅 높이 0.005~0.05 의 위를 보는 면)
    for (const o of meshes) if (PAV[o.name]) each(o, (ny) => { if (ny > 0.95 && Math.max(va.y, vb.y, vc.y) < 0.05 && Math.min(va.y, vb.y, vc.y) > 0.005) fill(va.x, va.z, vb.x, vb.z, vc.x, vc.z, 1, false); });
    // 포장 사이 얇은 틈 (2칸 이하) 메우기
    for (let pass = 0; pass < 2; pass++) for (let j = 1; j < NZ - 2; j++) for (let i = 1; i < NX - 2; i++) { const k = j * NX + i; if (G[k]) continue;
      if ((G[k - 1] === 1 && (G[k + 1] === 1 || G[k + 2] === 1)) || (G[k - NX] === 1 && (G[k + NX] === 1 || G[k + 2 * NX] === 1))) G[k] = 1; }
    // 2) 다른 것 (물 · 흙 · 계단 · 다리 · 기단 · 화단 ...): 땅 위 3m 아래의 위 보는 면
    for (const o of meshes) each(o, (ny) => { if (ny < 0.5) return; const yl = Math.min(va.y, vb.y, vc.y), yh = Math.max(va.y, vb.y, vc.y); if (yh > 3 || yl < -3) return; if (PAV[o.name] && yh < 0.05 && yl > 0.005) return; if (Math.abs(yh) < 0.004 && Math.abs(yl) < 0.004) return; fill(va.x, va.z, vb.x, vb.z, vc.x, vc.z, 2, false); });
    const at = (x, z) => { const i = Math.floor((x - X0) / h), j = Math.floor((z - Z0) / h); return i < 0 || j < 0 || i >= NX || j >= NZ ? 2 : G[j * NX + i]; };
    // 3) 포장 면의 바깥 모서리 (한 면만 쓰는 모서리) → 바깥쪽이 잔디인 구간만 경계석 줄로
    const KEY = (x, z) => Math.round(x * 500) + ',' + Math.round(z * 500), EM = new Map();
    for (const o of meshes) if (PAV[o.name]) each(o, (ny) => { if (!(ny > 0.95 && Math.max(va.y, vb.y, vc.y) < 0.05 && Math.min(va.y, vb.y, vc.y) > 0.005)) return;
      const P = [[va.x, va.z], [vb.x, vb.z], [vc.x, vc.z]], cx = (va.x + vb.x + vc.x) / 3, cz = (va.z + vb.z + vc.z) / 3;
      for (let q = 0; q < 3; q++) { const A = P[q], Bp = P[(q + 1) % 3], ka = KEY(A[0], A[1]), kb = KEY(Bp[0], Bp[1]); if (ka === kb) continue; const k = ka < kb ? ka + '|' + kb : kb + '|' + ka; const e = EM.get(k); if (e) { e.n++; continue; }
        let nx = Bp[1] - A[1], nz = A[0] - Bp[0]; const L = Math.hypot(nx, nz); nx /= L; nz /= L; if ((cx - A[0]) * nx + (cz - A[1]) * nz > 0) { nx = -nx; nz = -nz; } EM.set(k, { n: 1, A, B: Bp, nx, nz, L }); } });
    const claim = new Map(), segs = [], ST = 0.05; let eid = 0;
    for (const e of EM.values()) { if (e.n !== 1) continue; eid++; const N = Math.max(1, Math.ceil(e.L / ST)), dir = Math.round(Math.atan2(e.nz, e.nx) / (Math.PI / 4)) & 7; let s = -1;
      for (let q = 0; q <= N; q++) { let ok = false; if (q < N) { const t = (q + 0.5) / N, x = e.A[0] + (e.B[0] - e.A[0]) * t + e.nx * 0.06, z = e.A[1] + (e.B[1] - e.A[1]) * t + e.nz * 0.06;
          if (at(x, z) === 0 && at(x + e.nx * 0.12, z + e.nz * 0.12) === 0) { const ck = Math.floor((x - X0) / h) + ':' + Math.floor((z - Z0) / h) + ':' + dir; const cw = claim.get(ck); if (cw === undefined || cw === eid) { claim.set(ck, eid); ok = true; } } }
        if (ok && s < 0) s = q; if (!ok && s >= 0) { if ((q - s) * e.L / N >= 0.3) { const t0 = s / N, t1 = q / N; segs.push({ a: [e.A[0] + (e.B[0] - e.A[0]) * t0, e.A[1] + (e.B[1] - e.A[1]) * t0], b: [e.A[0] + (e.B[0] - e.A[0]) * t1, e.A[1] + (e.B[1] - e.A[1]) * t1], nx: e.nx, nz: e.nz }); } s = -1; } } }
    // 4) 끝점이 같은 줄끼리 이어 붙이기 (모서리는 마이터로 맞춤)
    const ends = new Map(); segs.forEach((sg, i) => { for (const p of [sg.a, sg.b]) { const k = KEY(p[0], p[1]); (ends.get(k) || ends.set(k, []).get(k)).push(i); } });
    const used = new Uint8Array(segs.length), out = [];
    const other = (i, p) => { const l = ends.get(KEY(p[0], p[1])); return l && l.length === 2 ? (l[0] === i ? l[1] : l[0]) : -1; };
    const far = (s, p) => (KEY(s.a[0], s.a[1]) === KEY(p[0], p[1]) ? s.b : s.a);
    for (let i0 = 0; i0 < segs.length; i0++) { if (used[i0]) continue;
      // 줄의 시작점 찾기 (뒤로 가기, 한 바퀴 돌면 닫힌 줄)
      let i = i0, p = segs[i0].a; const seen = new Set([i0]);
      for (;;) { const j = other(i, p); if (j < 0 || used[j] || seen.has(j)) break; seen.add(j); p = far(segs[j], p); i = j; }
      // 시작점에서 앞으로 모으기
      const pts = [p], ns = []; let closed = false;
      for (let g2 = 0; g2 < 1e5; g2++) { used[i] = 1; const s = segs[i], q = far(s, p); pts.push(q); ns.push([s.nx, s.nz]); p = q; const j = other(i, p); if (j < 0) break; if (used[j]) { closed = KEY(pts[0][0], pts[0][1]) === KEY(p[0], p[1]); break; } i = j; }
      out.push({ pts, ns, closed }); }
    const pos = [], nor = [], uv = [], idx = [];
    const quad = (a, b, c, d, n, ua, ub) => { const k = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let q = 0; q < 4; q++) nor.push(...n); uv.push(...ua, ...ub); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const IN = 0.16, OUT = 0.06, Y0 = -0.02; let runs = 0;
    out.forEach((ch, ci) => { const { pts, ns, closed } = ch, n = pts.length, top = 0.072 + (ci % 3) * 0.003; if (n < 2) return; runs++;
      const off = pts.map((p, k) => { let n1 = ns[Math.max(0, k - 1)], n2 = ns[Math.min(ns.length - 1, k)]; if (closed && (k === 0 || k === n - 1)) { n1 = ns[ns.length - 1]; n2 = ns[0]; }
        let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml; const sc = Math.min(2.5, 1 / Math.max(0.4, mx * n1[0] + mz * n1[1])); return [mx * sc, mz * sc]; });
      const I = pts.map((p, k) => [p[0] - off[k][0] * IN, p[1] - off[k][1] * IN]), O = pts.map((p, k) => [p[0] + off[k][0] * OUT, p[1] + off[k][1] * OUT]);
      let u = 0;
      for (let k = 0; k < n - 1; k++) { const L = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]), u1 = u + L / 1.2, nx = ns[k][0], nz = ns[k][1];
        quad([I[k][0], top, I[k][1]], [O[k][0], top, O[k][1]], [O[k + 1][0], top, O[k + 1][1]], [I[k + 1][0], top, I[k + 1][1]], [0, 1, 0], [u, 0, u, 0.15], [u1, 0.15, u1, 0]);
        quad([O[k][0], Y0, O[k][1]], [O[k + 1][0], Y0, O[k + 1][1]], [O[k + 1][0], top, O[k + 1][1]], [O[k][0], top, O[k][1]], [nx, 0, nz], [u, 0, u1, 0], [u1, 0.08, u, 0.08]);
        quad([I[k + 1][0], Y0, I[k + 1][1]], [I[k][0], Y0, I[k][1]], [I[k][0], top, I[k][1]], [I[k + 1][0], top, I[k + 1][1]], [-nx, 0, -nz], [u1, 0, u, 0], [u, 0.08, u1, 0.08]); u = u1; }
      if (!closed) for (const [k, s] of [[0, -1], [n - 1, 1]]) { const kk = s < 0 ? 0 : n - 2, dx = (pts[kk + 1][0] - pts[kk][0]), dz = (pts[kk + 1][1] - pts[kk][1]), L = Math.hypot(dx, dz) || 1, a = s < 0 ? O[k] : I[k], b = s < 0 ? I[k] : O[k];
        quad([a[0], Y0, a[1]], [b[0], Y0, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], [s * dx / L, 0, s * dz / L], [0, 0, 0.15, 0], [0.15, 0.08, 0, 0.08]); } });
    // 판 위를 위로 보이게 (감김 방향 확인)
    for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; if (cx * nor[a] + cy * nor[a + 1] + cz * nor[a + 2] < 0) { const tmp = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = tmp; } }
    if (!pos.length) return;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    if (!M.curb) { M.curb = M.marble.clone(); M.curb.color = M.marble.color.clone().multiplyScalar(0.8).lerp(new T.Color(0xc8b89a), 0.25); }
    const mesh = new T.Mesh(g, M.curb); mesh.name = 't5-curb'; mesh.receiveShadow = true; mesh.castShadow = false; mesh.userData.runs = runs; scene.add(mesh);
  }
  function buildWorld() {
    materials2();
    grounds();
    perimeter();
    greatWallRing();
    city();
    square();
    tiananmen();
    moat();
    forbiddenCity();
    fortress();
    // 명소는 모두 자금성 황금 담 안에 축소해서 넣음 (김민찬 대표 피드백 2026-12-11)
    TH.compact = true; xfBuild(templeHeaven, TH.cx, TH.cz, 0.35, -26, -57); templeTrees();
    granB.quad([-27.2, 0.022, -50.15], [-24.8, 0.022, -50.15], [-24.8, 0.022, -38.1], [-27.2, 0.022, -38.1], [0, 1, 0]); // 마당 → 천단 남쪽 계단 돌길 (12m 잔디 마감 2027-01-02)
    terracotta();
    SP.compact = true; xfBuild(summerPalace, 75, -63, 0.48, 20.85, -9.6);
    karst();
    fcFloor();
    bund();
    compoundGround();
    finishBuilders();
    trees();
    try { ambient(); } catch (e) { console.warn('[theme5] ambient', e); }
    if (PERF_TIER !== 'low') try { lakeReflect(); } catch (e) { console.warn('[theme5] lake', e); } // 저사양 폰은 반사 없는 물
    mist();
    try { roadCurbs(); } catch (e) { console.warn('[theme5] curbs', e); }
    // (2026-12-21) 추모 칸 1만 개: 지도 곳곳 명소 건물 7곳 입구에 금빛 대문 → 고급 실내 홀 (사이사이 체험 지점)
    try { MH = createMemorialField({ T, scene, prefix: 'CN', halls: MEMORIAL_HALLS.CN, palette: 'china', obs, notify, langIdx }); } catch (e) { console.warn('[theme5] halls', e); MH = null; }
    try { MINI = createThemeMinimap({ bounds: C.bounds, title: '중국 명소 성곽', halls: MEMORIAL_HALLS.CN, spots: CHINA_SPOTS.filter((q) => q.x != null && !q.fort).concat([{ id: 'garden', label: CHINA_SPOTS.find((q) => q.id === 'garden').label, x: SZ.gate.x - 3, z: SZ.gate.z }]), extras: CHINA_EXP_MAP.concat(CN_YARD_MAP).map((e) => ({ icon: e.icon, label: e.label[langIdx()] || e.label[0], x: e.x, z: e.z, ry: e.ry })), onGo: miniGo, aerial: { T, renderer, scene: () => scene }, isOn: () => active && !disposed && !MH?.inHall && !ov && !inside && !SZG.on, getMe: () => ({ x: player.x, z: player.z, yaw: input.yaw }) }); } catch (e) { console.warn('[minimap]', e); MINI = null; }
    for (const [x, z, r] of chinaExpBlocks()) circ(x, z, r); // 체험 충돌: 리본 난간 · 등 받침 · 돌 탁자 · 우체통
    for (const [x, z, r] of cnYardBlocks()) circ(x, z, r); // (2026-12-26) 성곽 체험: 제기 받침 · 물통 · 돌탁자 · 수레 · 공죽 · 편종 · 연 말뚝 · 새장 기둥
    try { szGateOut(); } catch (e) { console.warn('[theme5] suzhou gate', e); }
    gridBuild();
    for (const sp of CHINA_SPOTS) if (sp.fort === 'in') { const [x, z] = fWorld(0, 7.6 * KS); const [lx, lz] = fWorld(0, ALTAR.z); sp.x = x; sp.z = z; sp.look = [lx, lz]; }
    // 불빛 (점광원은 적게: 광장 1 · 봉안당 문 1 · 실내 2 · 별 1)
    const pl = (col, I, d, x, y, z, parent = scene) => { const l = new T.PointLight(col, I, d, 1.6); l.position.set(x, y, z); parent.add(l); return l; };
    lights.plaza = pl(0xffb070, 34, 30, 0, 5, 74);
    lights.door = pl(0xffa860, 24, 18, 0, 3.6, FT.half + 3, FG);
    lights.in1 = pl(0xffd2a0, 40, 26, 0, 6.2, -7, FG); lights.in2 = pl(0xffd2a0, 40, 26, 0, 6.2, 7, FG); lights.star = pl(0xffd080, 14, 9, ALTAR.x, 3.2, ALTAR.z, FG);
    mapReady = true;
    const sp = CHINA_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); camInit = false;
  }
  const lights = {};
  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(FOG, 300, 3200);
    camera = new T.PerspectiveCamera(61, 1, 0.3, 7000); // near 0.2 → 0.3: 깊이 정밀도 1.5배 (먼 곳 겹친 면 깜빡임 줄임). 실내 · 계단 · 벽 앞 잘림 없음 확인 (2026-12-13)
    materials(); const sk = skyMesh = sky();
    hemi = new T.HemisphereLight(0x7a8cc0, 0x2c2824, 0.95); scene.add(hemi);
    sun = new T.DirectionalLight(0xb8c8f2, 1.15); sun.castShadow = PERF_TIER !== 'low'; const shRes = PERF_TIER === 'high' ? 1536 : 1024; sun.shadow.mapSize.set(shRes, shRes); // (2026-12-24) 저사양 폰은 그림자 끔 · 폰은 그림자 지도 작게
    const sc = sun.shadow.camera; sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48; sc.near = 10; sc.far = 400; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); const ek = sk.clone(); ek.material = sk.material.clone(); for (const u of Object.values(ek.material.uniforms)) if (u && u.value && u.value.isTexture) { u.value.dispose(); u.value = null; } /* 복제된 하늘 텍스처(아직 안 불러옴)가 'Texture marked for update but no image data' 경고를 냄 (2026-12-15) */ ek.material.uniforms.boost.value = 3.2; es.add(ek); const pm = new T.PMREMGenerator(renderer); envRT = pm.fromScene(es, 0.02); scene.environment = envRT.texture; scene.environmentIntensity = 1.2; pm.dispose(); } catch (e) { console.warn('[theme5] env', e); }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    // (2026-12-23 랙 줄이기) 캐릭터는 그림자 지도에서 빼고 발밑 둥근 그림자로: 걸을 때마다 성곽 전체 그림자를 다시 그리지 않아도 됨
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    visitor.g.add(footShadow(visitor.g));
    if (nickname) { playerTag = nameSprite(() => nickname()); visitor.g.add(playerTag); }
    // 세계는 다음 틱에 지음 (로딩창이 먼저 뜨게)
    setTimeout(() => { try { buildWorld(); } catch (e) { terrainErr = e; console.warn('[theme5] build', e); mapReady = true; } }, 30);
  }
  // 빛 방향은 하늘의 해보다 조금 높게
  const LIGHT_DIR = new T.Vector3(0.48, 0.62, 0.62).normalize();
  // 그림자 카메라를 그림자 텍셀(96m / 1536 = 6.25cm) 단위로 맞춰 옮김 → 4m마다 옮길 때 그림자 가장자리가 출렁이지(떨리지) 않게 (2026-12-13)
  const SH_X = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), LIGHT_DIR).normalize(), SH_Y = new T.Vector3().crossVectors(LIGHT_DIR, SH_X), SH_TX = 96 / 1536;
  let sunKey = '';
  function footShadow(g) { // 발밑 둥근 그림자 (캐릭터를 따라다니고, 방 · 정원에서 캐릭터와 함께 보임)
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 64; const x = cv2.getContext('2d'); const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const tx = new T.CanvasTexture(cv2); tx.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false }));
    const s = (avatarHeight * 0.72) / (g.scale.x || 1); m.scale.set(s, 1, s); m.position.y = 0.03 / (g.scale.y || 1); m.renderOrder = 1; m.name = 't5-foot-shadow'; m.userData.noBatch = true; m.raycast = () => {};
    return m;
  }
  function placeSun(px, pz) { const sx = Math.round(px / 4) * 4, sz = Math.round(pz / 4) * 4, sy = Math.round(player.y / 4) * 4; sunKey = sx + ',' + sy + ',' + sz;
    const p = new T.Vector3(sx, sy, sz), a = Math.round(p.dot(SH_X) / SH_TX) * SH_TX, b = Math.round(p.dot(SH_Y) / SH_TX) * SH_TX, c = p.dot(LIGHT_DIR);
    p.copy(SH_X).multiplyScalar(a).addScaledVector(SH_Y, b).addScaledVector(LIGHT_DIR, c);
    sun.target.position.copy(p); sun.position.copy(p).addScaledVector(LIGHT_DIR, 180); sun.target.updateMatrixWorld(); }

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
    if (MH?.inHall) return MH.floorY;
    if (SZG.on) return 0;
    if (inside) return ROOM_Y;
    if (!mapReady) return 0;
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0.2)) return LAY.FY + (GAL.cur ? GAL.fy : 0);
    let y = 0;
    for (const f of cell(x, z).f) { const v = floorY(f, x, z); if (v != null && v > y) y = v; }
    return y;
  }
  function blocked(x, z, y, forCam = false) {
    if (MH?.inHall) return MH.blocked(x, z, y, forCam);
    if (SZG.on) return forCam ? szCam(x - SZ.x, z - SZ.z, y) : !szWalk(x - SZ.x, z - SZ.z, R);
    if (inside) return roomBlocked(x, z, forCam);
    if (!mapReady) return false;
    const r = forCam ? 0.08 : R, F = FT, B = C.bounds;
    if (z < B.z0 + r) return forCam ? y < 0.3 : true;
    if (x < B.x0 + r || x > B.x1 - r || z > B.z1 - r) return forCam ? y < C.wallH + 1.4 : true;
    const [lx, lz] = fLocal(x, z);
    // 1층 바깥 승강기 몸체 (캐릭터 · 카메라가 파고들지 않게)
    if (GAL.p1 && lz > FT.half - 0.2) { for (const P of GAL.p1) { const px = P.g.position.x; if (Math.abs(lx - px) < P.hw + (forCam ? 0.25 : r) && lz < FT.half + 0.02 + P.D + (forCam ? 0.3 : r) && y - LAY.FY < P.H + (forCam ? 1.6 : 0.5)) return true; } }
    if (inFortBox(lx, lz, forCam ? 0.1 : 0.35)) {
      if (GAL.cur) return galBlocked(lx, lz, y, forCam, r);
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
    for (const o of cl.o) { if (o[6] && !forCam) continue; if (!inRect(x, z, r, o[0], o[1], o[2], o[3])) continue; if (forCam ? y > o[5] && y < o[4] : o[5] < y + 1.7 && o[4] > y + 0.45) return true; }
    for (const c of cl.c) { if (Math.hypot(x - c[0], z - c[1]) >= c[2] + r) continue; if (forCam ? y > c[4] && y < c[3] : c[4] < y + 1.7 && c[3] > y + 0.45) return true; }
    if (forCam) return y < surfaceAt(x, z) + 0.2;
    if (inWater(x, z) && !onPass(x, z)) return true;
    if (HOLES.some((h) => x > h.x0 - r && x < h.x1 + r && z > h.z0 - r && z < h.z1 + r) && !onPass(x, z)) return true;
    return false;
  }
  // 카메라 전용 지붕 칸(OBS 7번째 값) 아래에 있으면 그 지붕 밑면 높이 (없으면 null)
  function camRoofAt(x, z) { let u = null; for (const o of cell(x, z).o) if (o[6] && x > o[0] && x < o[1] && z > o[2] && z < o[3]) u = u == null ? o[5] : Math.min(u, o[5]); return u; }
  function tryMove(nx, nz) {
    const gy = surfaceAt(nx, nz);
    if (gy - player.y > 0.5) return false;
    if (player.y - gy > 1.0) return false;
    if (blocked(nx, nz, player.y)) return false;
    player.x = nx; player.z = nz; return true;
  }
  const ZONE_KO = { hall: '자금성 별빛 봉안당', desk: '안내데스크', shop: '추억 공방', square: '천안문 광장', tiananmen: '천안문', fc: '자금성', temple: '천단 기년전', terracotta: '병마용', summer: '이화원', karst: '계림 · 장가계', bund: '와이탄 강변', lawn: '중국 명소 성곽' };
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
  const ZONE_L = { hall: ["Forbidden City Starlight Columbarium","紫禁城 星明かりの納骨堂","紫禁城星光灵骨堂","紫禁城星光靈骨堂","Columbario Estelar de la Ciudad Prohibida","Columbarium étoilé de la Cité interdite","Sternenlicht-Kolumbarium der Verbotenen Stadt","Nhà lưu tro Ánh sao Tử Cấm Thành"], desk: ["Info Desk","案内デスク","服务台","服務台","Información","Accueil","Info-Schalter","Quầy thông tin"], shop: ["Memory Workshop","思い出工房","回忆工坊","回憶工坊","Taller de recuerdos","Atelier souvenirs","Erinnerungswerkstatt","Xưởng kỷ niệm"], square: ["Tiananmen Square","天安門広場","天安门广场","天安門廣場","Plaza de Tiananmén","Place Tian’anmen","Platz des Himmlischen Friedens","Quảng trường Thiên An Môn"], tiananmen: ["Tiananmen Gate","天安門","天安门","天安門","Puerta de Tiananmén","Porte Tian’anmen","Tor des Himmlischen Friedens","Thiên An Môn"], fc: ["Forbidden City","紫禁城","紫禁城","紫禁城","Ciudad Prohibida","Cité interdite","Verbotene Stadt","Tử Cấm Thành"], temple: ["Temple of Heaven","天壇 祈年殿","天坛祈年殿","天壇祈年殿","Templo del Cielo","Temple du Ciel","Himmelstempel","Thiên Đàn"], terracotta: ["Terracotta Army","兵馬俑","兵马俑","兵馬俑","Guerreros de terracota","Armée de terre cuite","Terrakotta-Armee","Đội quân đất nung"], summer: ["Summer Palace","頤和園","颐和园","頤和園","Palacio de Verano","Palais d’Été","Sommerpalast","Di Hòa Viên"], karst: ["Guilin · Zhangjiajie","桂林・張家界","桂林 · 张家界","桂林 · 張家界","Guilin · Zhangjiajie","Guilin · Zhangjiajie","Guilin · Zhangjiajie","Quế Lâm · Trương Gia Giới"], bund: ["The Bund riverside","外灘の川辺","外滩江边","外灘江邊","Ribera del Bund","Quais du Bund","Bund-Ufer","Bờ sông Bến Thượng Hải"], lawn: ["China Landmarks Fortress","中国名所の城郭","中国名胜城郭","中國名勝城郭","Fortaleza de lugares de China","Citadelle des sites de Chine","Festung der China-Wahrzeichen","Thành quách danh thắng Trung Hoa"] };
  const WP_FL = (n, i) => [n + '층', n + 'F', n + '階', n + '层', n + '樓', 'P' + n, n + 'e', n + '. OG', 'Tầng ' + n][i] || n + 'F';
  const wpL = (i) => { const m = /^(\d+)층$/.exec(wherePrefix || ''); return m ? WP_FL(m[1], i) : wherePrefix; };
  const wSep = (i) => (i === 2 ? '・' : ' · ');
  const zoneL = (k, i) => (i ? (ZONE_L[k] && ZONE_L[k][i - 1]) || ZONE_KO[k] : ZONE_KO[k]);
  const PAV_FL = (n, i) => ['', 'Pavilion ' + n + 'F', '楼閣 ' + n + '階', '楼阁 ' + n + '层', '樓閣 ' + n + '樓', 'Pabellón, planta ' + n, 'Pavillon, niveau ' + n, 'Pavillon ' + n + '. Ebene', 'Lầu các tầng ' + n][i] || 'Pavilion ' + n + 'F';
  function whereName() { const i = langIdx(); if (SZG.on) return szWhere(i); if (MH?.inHall) { const h = MH.halls.find((q) => q.k === MH.inHall); return (i ? `${wpL(i)}${wSep(i)}Starlight Memorial Hall · ${h.en}` : `${wherePrefix} · 기억의 정원 · ${h.ko}`); } if (inside) return i ? `${wpL(i)}${wSep(i)}${TXT[inside][i] || TXT[inside][1]} (${ROOM_TX.indoor[i]})` : `${wherePrefix} · ${TXT[inside][0]} (실내)`; if (GAL.cur) { const nm = GAL_FLOORS[GAL.cur].name; return i ? `${wpL(i)}${wSep(i)}${PAV_FL(GAL.cur, i)}${wSep(i)}${nm[i] || nm[1]}` : `${wherePrefix} · ${ZONE_KO.hall} ${GAL.cur}층 ${nm[0]}`; } const z = zoneAt(player.x, player.z); return i ? `${wpL(i)}${wSep(i)}${zoneL(z, i)}` : `${wherePrefix} · ${ZONE_KO[z]}`; }
  // ================= 누각 2~7층 전시관 (2026-12-11 태현님 요청) =================
  //   1층(봉안당)은 그대로 · 2~7층은 걸어 다니는 전시실. 승강기: 1층 정면 양옆 금문(▲) · 위층 남쪽 벽 가운데(▼ 왼쪽 · ▲ 오른쪽)
  //   벽을 따라 칸(붉은 기둥 + 금 들보 + 옻칠 뒤판 + 등 띠)을 나누고 층마다 주제별 그림 · 유물 · 가운데엔 큰 대표 유물
  //   그림 = 코드로 그린 그림(글자 · 글씨 없음, 낙관은 빈 붉은 네모). 유물 = 코드 모양. 병마용만 기존 terracotta-tripo.glb 재사용
  //   그 층에 처음 갈 때 만들고 떠나면 지움(휴대폰 메모리) · 같은 재질은 한 덩어리로 합쳐 그리기 호출 줄임
  const GAL = { cur: 0, lz: 0, TI: null, grp: null, fy: 0, picks: [], circ: [], sparks: [], side: -1, M: null, terraP: null, l0: null, art: {}, artGen: 0 };
  const GAL_LX = 9.6;
  const GAL_FLOORS = [null, null,
    { name: ['서화관', 'Painting Hall', '書画館'], items: ['p:mountain', 'p:bamboo', 'h:wall', 'p:plum', 'p:crane', 'h:dragon', 'p:carp', 'p:peony', 'h:river', 'p:panda', 'p:orchid', 'p:lotus'], center: 'screen' },
    { name: ['도자 · 옥 공예관', 'Porcelain & Jade Hall', '陶磁・玉工芸館'], items: ['a:cloisonne', 'a:sancaihorse', 'bi', 'a:jadecab', 'a:celadon', 'cong'], center: 'bigvase' },
    { name: ['청동관', 'Bronze Hall', '青銅器館'], items: ['a:mask', 'a:ding', 'a:flyhorse', 'a:bells', 'a:lamp', 'ding2', 'mirror'], center: 'bigding' },
    { name: ['고대 보물관', 'Ancient Treasures Hall', '古代の宝物館'], items: ['a:zun', 'a:bronzetree', 'a:goldmask', 'a:jadesuit', 'a:jadedragon', 'a:sword', 'a:guqin', 'a:ivoryball'], center: 'chariot' },
    { name: ['발명 · 문방사우관', 'Inventions & Study Hall', '発明・文房四宝館'], items: ['a:seismo', 'paper', 'print', 'a:armillary', 'fire', 'brush', 'abacus', 'silk', 'kite'], center: 'bigcompass' },
    { name: ['황실 보물관', 'Imperial Treasures', '皇室の宝物館'], items: ['a:seal', 'robe', 'a:crown', 'ruyi', 'lantern', 'pearl'], center: 'throne' },
  ];
  const GAL_INFO = {
    zun: ['🐏 사양방준: 네 귀퉁이에 양 머리가 붙은 상나라의 네모난 청동 술그릇이에요.', '🐏 Four-Ram Square Zun: a Shang bronze wine vessel with a ram’s head at each corner.', '🐏 四羊方尊:四隅に羊の頭が付いた殷(商)の四角い青銅の酒器です。'],
    bronzetree: ['🌳 삼성퇴 청동 신목: 가지마다 새가 앉은, 하늘과 땅을 잇는 신성한 나무예요.', '🌳 Sanxingdui bronze sacred tree: birds perch on every branch of this tree linking heaven and earth.', '🌳 三星堆の青銅神樹:枝ごとに鳥がとまる、天と地をつなぐ神聖な木です。'],
    goldmask: ['👑 삼성퇴 금면 청동 두상: 얼굴에 얇은 금박 가면을 씌운 청동 머리예요.', '👑 Sanxingdui gold-masked bronze head: a bronze head covered with a thin gold-foil mask.', '👑 三星堆の金面青銅頭像:顔に薄い金箔の仮面をかぶせた青銅の頭です。'],
    jadesuit: ['💎 금루옥의: 작은 옥 조각 수천 개를 금실로 꿰매 만든 한나라 왕족의 수의예요.', '💎 Jade burial suit: thousands of jade plaques sewn with gold wire for a Han royal.', '💎 金縷玉衣:数千枚の玉片を金糸で綴った漢の王族の葬衣です。'],
    sword: ['⚔️ 고대 청동검: 칼날의 마름모 무늬와 손잡이의 터키석 장식이 아름다운 춘추시대 검이에요.', '⚔️ Ancient bronze sword: a Spring and Autumn period blade with diamond patterns and a turquoise-inlaid hilt.', '⚔️ 古代の青銅剣:刃のひし形模様と柄のトルコ石の装飾が美しい春秋時代の剣です。'],
    jadedragon: ['🐉 홍산 옥룡: C자 모양으로 몸을 만, 5,000년도 더 된 옥 용이에요.', '🐉 Hongshan jade dragon: a C-shaped jade dragon over 5,000 years old.', '🐉 紅山の玉龍:C字形に体を丸めた5,000年以上前の玉の龍です。'],
    guqin: ['🎼 고금(칠현금): 일곱 줄을 손가락으로 뜯어 연주하는 선비의 악기예요.', '🎼 Guqin: a seven-string zither plucked with the fingers, the scholar’s instrument.', '🎼 古琴(七弦琴):七本の弦を指で弾く文人の楽器です。'],
    ivoryball: ['⚪ 상아 동심구: 공 안에 공이 여러 겹 들어 있고 겹마다 따로 돌아가는 조각이에요.', '⚪ Concentric puzzle ball: carved balls nested inside each other, each turning freely.', '⚪ 象牙の同心球:球の中に何層も球が入り、層ごとに回る彫刻です。'],
    sancaihorse: ['🐎 당삼채 말: 노랑 · 초록 · 흰 유약을 입힌 당나라 도자기 말이에요.', '🐎 Tang sancai horse: a glazed ceramic horse in amber, green and cream.', '🐎 唐三彩の馬:黄・緑・白の釉薬をかけた唐の陶馬です。'],
    cloisonne: ['💠 경태람(칠보): 구리선으로 무늬를 나누고 색 유약을 채워 구운 공예품이에요.', '💠 Cloisonné: copper wires outline patterns filled with colored enamel.', '💠 景泰藍(七宝):銅線で区切った模様に色釉を詰めて焼いた工芸品です。'],
    lamp: ['🪔 장신궁등: 시녀가 등을 든 모양의 금동 등잔이에요. 연기가 소매로 들어가 방이 깨끗했어요.', '🪔 Changxin Palace lamp: a gilt-bronze maid holding a lamp; the smoke drains through her sleeve.', '🪔 長信宮灯:侍女が灯を掲げる金銅の灯火具。煙は袖に吸い込まれます。'],
    mask: ['🎭 삼성퇴 청동 가면: 툭 튀어나온 눈과 큰 귀가 특징인 고대 청동 가면이에요.', '🎭 Sanxingdui bronze mask with protruding eyes and large ears.', '🎭 三星堆の青銅仮面:飛び出た目と大きな耳が特徴です。'],
    flyhorse: ['🐎 마답비연: 날아가는 제비를 밟고 달리는 청동 말이에요.', '🐎 Galloping Horse Treading on a Flying Swallow, a famous bronze.', '🐎 馬踏飛燕:飛ぶ燕を踏んで駆ける青銅の馬です。'],
    chariot: ['🛞 진시황 청동 마차: 네 마리 말이 끄는 황제의 청동 수레예요. 이 층의 대표 유물이에요.', '🛞 Qin bronze chariot drawn by four horses, the highlight of this hall.', '🛞 秦の銅車馬:四頭の馬が引く皇帝の青銅の馬車。この階の目玉です。'],
    seismo: ['🐸 후풍지동의: 땅이 흔들리면 용이 문 구슬이 두꺼비 입으로 떨어져 방향을 알려 줘요.', '🐸 Zhang Heng’s seismoscope: a ball drops from a dragon into a toad’s mouth to show a quake’s direction.', '🐸 候風地動儀:揺れると龍の玉が蛙の口に落ちて方角を知らせます。'],
    armillary: ['🔭 혼천의: 고리들로 하늘의 움직임을 재던 천문 기구예요.', '🔭 Armillary sphere: rings that measured the motions of the sky.', '🔭 渾天儀:輪で天の動きを測った天文器具です。'],
    throne: ['🐉 용상(황제의 옥좌): 용을 새긴 황제의 금빛 의자예요. 이 층의 대표 유물이에요.', '🐉 The emperor’s dragon throne, the highlight of this hall.', '🐉 皇帝の玉座(龍椅):龍を刻んだ金色の椅子。この階の目玉です。'],
    mountain: ['🖼️ 산수화: 안개 낀 산과 강을 먹으로 그린 중국 전통 풍경화예요.', '🖼️ Shanshui: an ink landscape of misty mountains and rivers.', '🖼️ 山水画:霧の山と川を墨で描いた中国の伝統的な風景画。'],
    bamboo: ['🎋 묵죽도: 휘어도 꺾이지 않는 대나무는 곧은 마음을 뜻해요.', '🎋 Ink bamboo: it bends but never breaks, a symbol of integrity.', '🎋 墨竹図:しなっても折れない竹は、まっすぐな心の象徴。'],
    plum: ['🌸 매화도: 추위 속에 가장 먼저 피는 매화는 끈기와 희망을 뜻해요.', '🌸 Plum blossoms: first to bloom in the cold, for perseverance and hope.', '🌸 梅花図:寒さの中で最初に咲く梅は、忍耐と希望の象徴。'],
    crane: ['🕊️ 송학도: 소나무와 학은 오래 사는 복을 뜻해요.', '🕊️ Pine and crane: symbols of a long life.', '🕊️ 松鶴図:松と鶴は長寿の象徴。'],
    carp: ['🐟 잉어도: 물살을 거슬러 오르는 잉어는 성공과 넉넉함을 뜻해요.', '🐟 Carp: swimming upstream, for success and abundance.', '🐟 鯉図:流れをさかのぼる鯉は、成功と豊かさの象徴。'],
    peony: ['🌺 모란도: ‘꽃의 왕’ 모란은 부귀영화를 뜻해요.', '🌺 Peony: the “king of flowers”, for wealth and honor.', '🌺 牡丹図:「花の王」牡丹は富貴の象徴。'],
    panda: ['🐼 판다와 대나무: 중국을 대표하는 동물, 판다예요.', '🐼 Panda and bamboo: China’s beloved national animal.', '🐼 パンダと竹:中国を代表する動物、パンダ。'],
    orchid: ['🌿 난초도: 은은한 향의 난초는 군자의 품격을 뜻해요.', '🌿 Orchid: its quiet fragrance stands for a noble character.', '🌿 蘭図:ほのかに香る蘭は、君子の品格の象徴。'],
    lotus: ['🪷 연꽃도: 진흙 속에서도 깨끗하게 피는 연꽃이에요.', '🪷 Lotus: blooming pure out of the mud.', '🪷 蓮図:泥の中から清らかに咲く蓮。'],
    wall: ['🧱 만리장성도: 산등성이를 따라 끝없이 이어지는 성벽이에요.', '🧱 The Great Wall winding endlessly along the ridges.', '🧱 万里の長城図:尾根に沿って果てしなく続く城壁。'],
    dragon: ['🐉 운룡도: 구름 속을 나는 용은 황제와 힘을 뜻해요.', '🐉 Dragon in clouds: a symbol of the emperor and power.', '🐉 雲龍図:雲の中を飛ぶ龍は、皇帝と力の象徴。'],
    river: ['🏘️ 강변 풍경도: 다리와 배, 집들이 어우러진 옛 도시의 강가예요.', '🏘️ Riverside scene: bridges, boats and houses of an old city.', '🏘️ 川辺の風景図:橋や舟、家々が並ぶ古い都の川辺。'],
    screen: ['🖼️ 산수 병풍: 여섯 폭에 이어지는 큰 산수화 병풍이에요.', '🖼️ Six-panel folding screen with one continuous landscape.', '🖼️ 山水屏風:六扇に続く大きな山水画の屏風。'],
    bw: ['🏺 청화백자: 흰 바탕에 푸른 코발트로 꽃과 넝쿨을 그린 도자기예요.', '🏺 Blue-and-white porcelain painted with cobalt flowers and vines.', '🏺 青花磁器:白地にコバルトの青で花と蔓を描いた磁器。'],
    bw2: ['🏺 청화백자 호리병: 복을 담는다는 호리병 모양이에요.', '🏺 Blue-and-white gourd vase: the gourd holds good fortune.', '🏺 青花の瓢箪瓶:福を入れるという瓢箪の形。'],
    bw3: ['🏺 청화백자 옥호춘병: 배처럼 둥근 몸과 벌어진 입이 특징이에요.', '🏺 Blue-and-white pear-shaped vase with a flared mouth.', '🏺 青花の玉壺春瓶:洋梨形の胴と広がる口。'],
    celadon: ['🏺 청자: 옥처럼 은은한 푸른빛 유약의 도자기예요.', '🏺 Celadon with a soft jade-green glaze.', '🏺 青磁:玉のように淡い青緑の釉薬。'],
    sancai: ['🏺 당삼채: 노랑 · 초록 · 흰 유약이 흘러내린 당나라 도자기예요.', '🏺 Tang sancai: amber, green and cream glazes flowing together.', '🏺 唐三彩:黄・緑・白の釉が流れる唐の陶器。'],
    red: ['🏺 홍유 도자기: 구리로 낸 진한 붉은 유약이에요.', '🏺 Copper-red glazed vase.', '🏺 紅釉の磁器:銅で出した深い赤。'],
    white: ['🏺 백자: 눈처럼 흰 도자기예요.', '🏺 White porcelain, white as snow.', '🏺 白磁:雪のように白い磁器。'],
    tea: ['🍵 자사 찻주전자와 찻잔: 중국 차 문화의 상징이에요.', '🍵 Clay teapot and cups, the heart of Chinese tea culture.', '🍵 紫砂の急須と茶杯:中国茶文化の象徴。'],
    bigvase: ['🏺 큰 청화백자 항아리: 이 층의 대표 유물이에요.', '🏺 Grand blue-and-white jar, the highlight of this hall.', '🏺 大きな青花の壺:この階の代表的な宝物。'],
    ding: ['🔔 청동 정: 세 발 달린 솥으로 나라의 권위를 뜻했어요.', '🔔 Bronze ding: a three-legged cauldron symbolizing state power.', '🔔 青銅の鼎:三本足の鼎は国の権威の象徴。'],
    ding2: ['🔔 네모 청동 정: 네 발 달린 큰 제사용 솥이에요.', '🔔 Square bronze ding used in ancient rituals.', '🔔 方鼎:四本足の祭祀用の青銅器。'],
    bells: ['🎐 편종: 크기가 다른 청동 종을 쳐서 음악을 연주했어요.', '🎐 Bianzhong: tuned bronze bells played as music.', '🎐 編鐘:大きさの違う青銅の鐘で音楽を奏でた。'],
    bi: ['💚 옥벽: 하늘을 뜻하는 둥근 옥 원반이에요.', '💚 Jade bi disc, a symbol of heaven.', '💚 玉璧:天を表す丸い玉の円盤。'],
    cong: ['💚 옥종: 땅을 뜻하는 네모난 옥 기둥이에요.', '💚 Jade cong, a symbol of the earth.', '💚 玉琮:大地を表す四角い玉の筒。'],
    mirror: ['🪞 청동 거울: 뒷면을 정교하게 꾸민 옛 거울이에요.', '🪞 Bronze mirror with a richly decorated back.', '🪞 青銅鏡:裏面を精巧に飾った古い鏡。'],
    jadecab: ['🥬 옥 배추: 흰 줄기와 푸른 잎이 살아 있는 듯한 옥 조각이에요.', '🥬 Jade cabbage: a lifelike carving in white and green jade.', '🥬 翠玉白菜:白い茎と緑の葉が生きているような玉の彫刻。'],
    bigding: ['🔔 큰 청동 정: 이 층의 대표 유물이에요.', '🔔 Grand bronze ding, the highlight of this hall.', '🔔 大きな青銅の鼎:この階の代表的な宝物。'],
    t: ['🗿 병마용: 진시황 무덤을 지키던 흙 병사예요. 얼굴이 모두 달라요.', '🗿 Terracotta warrior: guarding the first emperor’s tomb; every face is different.', '🗿 兵馬俑:始皇帝陵を守った土の兵士。顔はみな違います。'],
    thor: ['🐎 병마용 말: 전차를 끌던 흙 말이에요.', '🐎 Terracotta horse that once pulled a chariot.', '🐎 兵馬俑の馬:戦車を引いた土の馬。'],
    compass: ['🧭 지남(나침반): 국자 모양 자석이 남쪽을 가리켜요. 4대 발명 중 하나예요.', '🧭 Sinan compass: a magnetic spoon that points south, one of the Four Great Inventions.', '🧭 司南(羅針盤):匙形の磁石が南を指す。四大発明の一つ。'],
    paper: ['📜 종이: 4대 발명 중 하나로 글과 그림을 널리 퍼뜨렸어요.', '📜 Paper, one of the Four Great Inventions.', '📜 紙:四大発明の一つ。'],
    print: ['🔤 활자 인쇄: 작은 활자를 짜 맞춰 찍었어요. 4대 발명 중 하나예요.', '🔤 Movable-type printing, one of the Four Great Inventions.', '🔤 活字印刷:四大発明の一つ。'],
    fire: ['🎆 화약과 불꽃놀이: 4대 발명 중 하나로 명절 밤하늘을 밝혀요.', '🎆 Gunpowder and fireworks, one of the Four Great Inventions.', '🎆 火薬と花火:四大発明の一つ。'],
    brush: ['🖌️ 문방사우: 붓 · 먹 · 종이 · 벼루, 선비의 네 친구예요.', '🖌️ Four Treasures of the Study: brush, ink, paper and inkstone.', '🖌️ 文房四宝:筆・墨・紙・硯。'],
    abacus: ['🧮 주판: 알을 올리고 내려 셈을 했어요.', '🧮 Abacus: counting by sliding beads.', '🧮 そろばん:玉を動かして計算しました。'],
    silk: ['🧵 비단: 비단길을 따라 세계로 퍼진 중국의 옷감이에요.', '🧵 Silk, carried to the world along the Silk Road.', '🧵 絹:シルクロードで世界に広まった中国の布。'],
    kite: ['🪁 제비 연: 연은 중국에서 처음 만들었어요.', '🪁 Swallow kite: kites were first made in China.', '🪁 燕の凧:凧は中国で生まれました。'],
    bigcompass: ['🧭 큰 지남: 이 층의 대표 유물이에요.', '🧭 Grand sinan compass, the highlight of this hall.', '🧭 大きな司南:この階の代表的な宝物。'],
    seal: ['🟩 옥새: 황제의 도장이에요.', '🟩 Imperial jade seal.', '🟩 玉璽:皇帝の印章。'],
    crown: ['👑 봉황 관: 황후가 쓰던 금관이에요.', '👑 Phoenix crown worn by the empress.', '👑 鳳冠:皇后がかぶった金の冠。'],
    ruyi: ['✨ 여의: ‘뜻대로 이루어진다’는 행운의 홀이에요.', '✨ Ruyi scepter, “as you wish”, a token of good luck.', '✨ 如意:「思いのまま」を意味する吉祥の笏。'],
    robe: ['👘 용포: 황제가 입던 노란 비단 옷이에요.', '👘 Dragon robe: the emperor’s yellow silk robe.', '👘 龍袍:皇帝が着た黄色い絹の衣。'],
    lantern: ['🏮 궁등: 궁궐을 밝히던 비단 등이에요.', '🏮 Palace lantern of silk.', '🏮 宮灯:宮殿を照らした絹の灯籠。'],
    pearl: ['🔮 여의주: 용이 지닌다는, 소원을 이루어 주는 구슬이에요.', '🔮 Dragon pearl that grants wishes.', '🔮 如意宝珠:龍が持つ、願いを叶える珠。'],
    bigseal: ['🟩 황제의 큰 옥새: 이 층의 대표 유물이에요.', '🟩 The emperor’s great seal, the highlight of this hall.', '🟩 皇帝の玉璽:この階の代表的な宝物。'],
  };
  const GAL_MSG = {
    arrive: [(n, nm) => `🏯 누각 ${n}층 · ${nm}: 칸마다 전시가 있어요. 전시물이나 설명판을 누르면 크게 보며 설명을 읽을 수 있어요. 승강기 ▲ ▼ 버튼으로 오르내려요.`, (n, nm) => `🏯 Pavilion floor ${n} · ${nm}: every bay holds an exhibit. Tap an exhibit or its plaque to see it up close and read about it. Use the lift ▲ ▼ buttons to change floors.`, (n, nm) => `🏯 楼閣${n}階・${nm}:区画ごとに展示があります。展示や説明板を押すと大きく見ながら説明を読めます。エレベーターの▲▼で移動します。`],
    down1: ['🏯 1층 봉안당 앞으로 내려왔어요. 금빛 승강기 문을 누르면 위층 전시관으로 올라가요.', '🏯 Back at the columbarium entrance. Tap the golden lift doors to visit the galleries upstairs.', '🏯 1階の奉安堂の前に戻りました。金色のエレベーターの扉をタップすると上の展示館へ行けます。'],
  };
  const gRand = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function galMats() {
    if (GAL.M) return GAL.M;
    const S = (c, r = 0.6, m = 0, e = 0, ei = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e, emissiveIntensity: ei, ...o });
    GAL.M = {
      red: S(0x9a2418, 0.55, 0, 0x3a0804, 0.35), gold: S(0xd8a84a, 0.35, 0.75, 0x5a3a08, 0.4), wood: S(0x3a2016, 0.6, 0, 0x120604, 0.3), woodL: S(0x8a6a40, 0.7, 0, 0x201408, 0.3), woodR: S(0x6a2a18, 0.45, 0, 0x200804, 0.3),
      lacq: S(0x4a1410, 0.4, 0, 0x1a0402, 0.35), bronze: S(0x5e6f4e, 0.5, 0.65, 0x10180c, 0.35, { side: T.DoubleSide }), bronzeG: S(0x8a6a34, 0.38, 0.85, 0x2a1a06, 0.4),
      jade: S(0x6fae8a, 0.22, 0.05, 0x1a4a30, 0.5), jadeD: S(0x3e7a5a, 0.3, 0.05, 0x0e2a1a, 0.45), jadeW: S(0xdfe6cf, 0.25, 0, 0x30382a, 0.35),
      glass: new T.MeshStandardMaterial({ color: 0xcfe6ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false }),
      lampR: S(0xd8301c, 0.6, 0, 0xff5020, 1.1), lamp: S(0xfff0c0, 0.4, 0, 0xffd890, 1.6), pearl: S(0xfff4d8, 0.15, 0.1, 0xffc860, 1.4), cushion: S(0xc8961e, 0.7, 0, 0x4a3000, 0.4),
      white: S(0xf0ece2, 0.3, 0, 0x2a2a26, 0.35), black: S(0x1a1614, 0.5, 0, 0, 0, { side: T.DoubleSide }), paper: S(0xf2ead2, 0.85, 0, 0x403a2a, 0.35), redP: S(0xc0281c, 0.5, 0, 0x400804, 0.5),
      bamboo: S(0xc8a860, 0.6, 0, 0x30240c, 0.3), stone: S(0x2e2e32, 0.45, 0.1, 0, 0), kingf: S(0x2a6ab8, 0.3, 0.2, 0x0a2050, 0.5),
    };
    for (const m of Object.values(GAL.M)) m.userData.shared = true;
    return GAL.M;
  }
  // ---------- 그림 (코드로 그림, 글자 없음) ----------
  const gInk = (a) => `rgba(28,26,24,${a})`;
  function gRidge(g, w, h, yb, amp, col, R, f) {
    const p1 = R() * 6, p2 = R() * 6; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 3) { const t = x / w; g.lineTo(x, yb - amp * (0.55 * Math.pow(Math.abs(Math.sin(t * f + p1)), 1.6) + 0.35 * Math.abs(Math.sin(t * f * 2.3 + p2)) + 0.1 * Math.sin(t * 40 + p1))); }
    g.lineTo(w, h); g.closePath();
    const gr = g.createLinearGradient(0, yb - amp, 0, yb + h * 0.12); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(232,219,182,0)'); g.fillStyle = gr; g.fill();
  }
  function gPine(g, x, y, s, R) {
    g.strokeStyle = gInk(0.85); g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.2, y - s * 0.5, x - s * 0.05, y - s); g.stroke();
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(30,48,36,.78)'; g.beginPath(); g.ellipse(x + (R() - 0.5) * s * 0.1, y - s * (0.35 + k * 0.18), s * (0.5 - k * 0.09), s * 0.07, 0, 0, Math.PI * 2); g.fill(); }
  }
  function gLeaf(g, x, y, a, L, W) { g.beginPath(); g.moveTo(x, y); const cx = x + Math.cos(a) * L * 0.5, cy = y + Math.sin(a) * L * 0.5, nx = -Math.sin(a) * W, ny = Math.cos(a) * W; g.quadraticCurveTo(cx + nx, cy + ny, x + Math.cos(a) * L, y + Math.sin(a) * L); g.quadraticCurveTo(cx - nx * 0.3, cy - ny * 0.3, x, y); g.fill(); }
  function gFlower(g, x, y, r, col, core) { g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, 0, 6.283); g.fill(); } g.fillStyle = core; g.beginPath(); g.arc(x, y, r * 0.25, 0, 6.283); g.fill(); }
  function gBranch(g, x, y, a, L, wd, d, R, out) {
    const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.strokeStyle = gInk(0.9); g.lineWidth = wd; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (R() - 0.5) * L * 0.3, (y + y2) / 2 + (R() - 0.5) * L * 0.3, x2, y2); g.stroke(); out.push([x2, y2]);
    if (d <= 0) return; const n = 2 + (R() < 0.4 ? 1 : 0); for (let k = 0; k < n; k++) gBranch(g, x2, y2, a + (R() - 0.5) * 1.3, L * (0.55 + R() * 0.2), wd * 0.62, d - 1, R, out);
  }
  const GPAINT = {
    mountain(g, w, h, R) {
      if (R() < 0.6) { g.fillStyle = 'rgba(196,60,40,.75)'; g.beginPath(); g.arc(w * (0.2 + R() * 0.6), h * 0.15, w * 0.07, 0, 6.283); g.fill(); }
      for (const [yb, amp, col, f] of [[0.42, 0.3, 'rgba(110,120,128,.55)', 3], [0.58, 0.26, 'rgba(70,84,92,.65)', 4], [0.74, 0.22, 'rgba(46,58,60,.75)', 5], [0.9, 0.16, 'rgba(30,36,34,.85)', 7]]) gRidge(g, w, h, h * yb, h * amp, col, R, f + R() * 2);
      g.fillStyle = 'rgba(232,219,182,.5)'; for (let k = 0; k < 3; k++) g.fillRect(0, h * (0.45 + k * 0.15) + R() * 10, w, h * 0.03);
      for (let k = 0; k < 3; k++) gPine(g, w * (0.1 + R() * 0.8), h * (0.9 + R() * 0.05), h * 0.12, R);
      g.strokeStyle = gInk(0.8); g.lineWidth = 2; const bx = w * (0.3 + R() * 0.4), by = h * 0.8; g.beginPath(); g.moveTo(bx - 10, by); g.quadraticCurveTo(bx, by + 6, bx + 10, by); g.stroke(); g.beginPath(); g.moveTo(bx + 2, by); g.lineTo(bx + 2, by - 10); g.stroke();
    },
    bamboo(g, w, h, R) {
      for (let s = 0; s < 3; s++) {
        const x = w * (0.25 + s * 0.22 + (R() - 0.5) * 0.08), bend = (R() - 0.5) * w * 0.15; g.strokeStyle = gInk(0.75 - s * 0.15); g.lineWidth = w * (0.035 - s * 0.006);
        let y = h; while (y > h * 0.05) { const seg = h * (0.1 + R() * 0.05), t0 = 1 - y / h, t1 = 1 - (y - seg) / h; g.beginPath(); g.moveTo(x + bend * t0 * t0, y - 2); g.lineTo(x + bend * t1 * t1, y - seg + 2); g.stroke(); y -= seg; }
        g.fillStyle = gInk(0.8 - s * 0.2); for (let k = 0; k < 14; k++) { const t = 0.1 + R() * 0.75; gLeaf(g, x + bend * t * t, h * (1 - t), (R() < 0.5 ? 0.3 : 2.8) + (R() - 0.5) * 0.8, w * (0.18 + R() * 0.1), w * 0.025); }
      }
    },
    plum(g, w, h, R) { const out = []; gBranch(g, w * 0.12, h * 0.96, -1.25, h * 0.3, w * 0.06, 4, R, out); for (const [x, y] of out) if (R() < 0.85) gFlower(g, x + (R() - 0.5) * 8, y + (R() - 0.5) * 8, w * (0.03 + R() * 0.02), R() < 0.7 ? 'rgba(214,70,88,.92)' : 'rgba(250,240,236,.95)', 'rgba(240,200,80,.9)'); },
    crane(g, w, h, R) {
      g.fillStyle = 'rgba(200,56,36,.8)'; g.beginPath(); g.arc(w * 0.75, h * 0.17, w * 0.09, 0, 6.283); g.fill();
      g.strokeStyle = gInk(0.9); g.lineWidth = w * 0.04; g.beginPath(); g.moveTo(0, h * 0.25); g.quadraticCurveTo(w * 0.3, h * 0.2, w * 0.55, h * 0.32); g.stroke();
      for (let k = 0; k < 6; k++) { const x = w * (0.08 + k * 0.09), y = h * (0.22 + R() * 0.06); g.strokeStyle = 'rgba(30,60,40,.85)'; g.lineWidth = 1.5; for (let q = 0; q < 14; q++) { const a = (q / 14) * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * w * 0.06, y + Math.sin(a) * w * 0.035); g.stroke(); } }
      const cx = w * 0.5, cy = h * 0.66, s = w * 0.3;
      g.strokeStyle = gInk(0.9); g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy + s * 0.2); g.lineTo(cx + s * 0.05, cy + s * 0.95); g.stroke(); g.beginPath(); g.moveTo(cx + s * 0.02, cy + s * 0.4); g.lineTo(cx - s * 0.2, cy + s * 0.55); g.stroke();
      g.fillStyle = '#f8f4ea'; g.beginPath(); g.ellipse(cx, cy, s * 0.42, s * 0.24, -0.2, 0, 6.283); g.fill(); g.strokeStyle = gInk(0.4); g.lineWidth = 1; g.stroke();
      g.fillStyle = gInk(0.9); g.beginPath(); g.moveTo(cx + s * 0.25, cy - s * 0.05); g.quadraticCurveTo(cx + s * 0.6, cy + s * 0.05, cx + s * 0.5, cy + s * 0.25); g.quadraticCurveTo(cx + s * 0.3, cy + s * 0.15, cx + s * 0.2, cy + s * 0.1); g.fill();
      g.strokeStyle = gInk(0.9); g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(cx - s * 0.3, cy - s * 0.08); g.quadraticCurveTo(cx - s * 0.55, cy - s * 0.4, cx - s * 0.35, cy - s * 0.75); g.stroke();
      g.fillStyle = '#f8f4ea'; g.beginPath(); g.arc(cx - s * 0.35, cy - s * 0.78, s * 0.06, 0, 6.283); g.fill(); g.fillStyle = '#c8281c'; g.beginPath(); g.arc(cx - s * 0.35, cy - s * 0.83, s * 0.035, 0, 6.283); g.fill();
      g.strokeStyle = '#6a5a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - s * 0.4, cy - s * 0.77); g.lineTo(cx - s * 0.58, cy - s * 0.7); g.stroke();
    },
    carp(g, w, h, R) {
      g.strokeStyle = 'rgba(60,90,110,.45)'; g.lineWidth = 1.5; for (let k = 0; k < 18; k++) { const y = h * (k / 18) + R() * 6; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x * 0.06 + k) * 4); g.stroke(); }
      for (let k = 0; k < 3; k++) {
        const x = w * (0.3 + R() * 0.4), y = h * (0.2 + k * 0.28 + R() * 0.05), a = (R() - 0.5) * 1.4 + (k % 2 ? Math.PI : 0), s = w * (0.14 + R() * 0.05), c1 = k === 1 ? '#f0ede4' : '#e0562a', c2 = k === 1 ? '#e0562a' : '#f4efe4';
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c1; g.beginPath(); g.ellipse(0, 0, s, s * 0.36, 0, 0, 6.283); g.fill();
        g.beginPath(); g.moveTo(-s * 0.9, 0); g.lineTo(-s * 1.5, -s * 0.4); g.quadraticCurveTo(-s * 1.3, 0, -s * 1.5, s * 0.4); g.closePath(); g.fill();
        g.fillStyle = c2; g.beginPath(); g.ellipse(s * 0.2, -s * 0.05, s * 0.3, s * 0.15, 0.3, 0, 6.283); g.fill();
        g.fillStyle = gInk(0.9); g.beginPath(); g.arc(s * 0.75, -s * 0.1, s * 0.05, 0, 6.283); g.fill(); g.restore();
      }
    },
    peony(g, w, h, R) {
      g.strokeStyle = 'rgba(50,70,40,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.5, h); g.quadraticCurveTo(w * 0.45, h * 0.7, w * 0.5, h * 0.45); g.stroke();
      g.fillStyle = 'rgba(52,96,58,.85)'; for (let k = 0; k < 12; k++) gLeaf(g, w * (0.3 + R() * 0.4), h * (0.5 + R() * 0.4), R() * 6.28, w * 0.18, w * 0.06);
      for (let f = 0; f < 3; f++) {
        const x = w * (0.3 + f * 0.2 + (R() - 0.5) * 0.1), y = h * (0.35 + R() * 0.25), r = w * (0.12 + R() * 0.04), col = [[214, 64, 96], [236, 140, 170], [200, 40, 60]][f];
        for (let l = 0; l < 4; l++) { const rr = r * (1 - l * 0.2); g.fillStyle = `rgba(${col[0] + l * 8},${col[1] + l * 18},${col[2] + l * 14},.9)`; for (let k = 0; k < 8; k++) { const a = k * 0.785 + l * 0.4; g.beginPath(); g.ellipse(x + Math.cos(a) * rr * 0.45, y + Math.sin(a) * rr * 0.35, rr * 0.42, rr * 0.3, a, 0, 6.283); g.fill(); } }
        g.fillStyle = 'rgba(240,200,80,.95)'; g.beginPath(); g.arc(x, y, r * 0.12, 0, 6.283); g.fill();
      }
    },
    panda(g, w, h, R) {
      GPAINT.bamboo(g, w, h * 0.9, R);
      const cx = w * 0.5, cy = h * 0.72, s = w * 0.3, B = '#1c1a18', Wc = '#f6f2e8';
      g.fillStyle = Wc; g.beginPath(); g.ellipse(cx, cy + s * 0.35, s * 0.62, s * 0.55, 0, 0, 6.283); g.fill();
      g.fillStyle = B; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * s * 0.45, cy + s * 0.75, s * 0.22, s * 0.16, 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(cx + sx * s * 0.42, cy + s * 0.25, s * 0.16, s * 0.3, sx * 0.4, 0, 6.283); g.fill(); }
      g.fillStyle = Wc; g.beginPath(); g.arc(cx, cy - s * 0.25, s * 0.42, 0, 6.283); g.fill();
      g.fillStyle = B; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * s * 0.32, cy - s * 0.58, s * 0.13, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(cx + sx * s * 0.16, cy - s * 0.28, s * 0.09, s * 0.12, sx * -0.5, 0, 6.283); g.fill(); }
      g.fillStyle = '#fff'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * s * 0.15, cy - s * 0.3, s * 0.03, 0, 6.283); g.fill(); }
      g.fillStyle = B; g.beginPath(); g.ellipse(cx, cy - s * 0.12, s * 0.06, s * 0.04, 0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(60,110,50,.95)'; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(cx + s * 0.3, cy + s * 0.4); g.lineTo(cx + s * 0.7, cy - s * 0.5); g.stroke();
    },
    orchid(g, w, h, R) {
      g.fillStyle = 'rgba(70,70,64,.55)'; g.beginPath(); g.ellipse(w * 0.4, h * 0.88, w * 0.3, h * 0.08, 0, 0, 6.283); g.fill();
      g.strokeStyle = gInk(0.85); for (let k = 0; k < 9; k++) { g.lineWidth = 1.5 + R() * 2; const a = -Math.PI / 2 + (R() - 0.5) * 1.8, L = h * (0.35 + R() * 0.3); g.beginPath(); g.moveTo(w * 0.45, h * 0.85); g.quadraticCurveTo(w * 0.45 + Math.cos(a) * L * 0.6, h * 0.85 + Math.sin(a) * L * 0.6, w * 0.45 + Math.cos(a + (R() - 0.5)) * L, h * 0.85 + Math.sin(a) * L * 0.8 + L * 0.3); g.stroke(); }
      for (let k = 0; k < 5; k++) { const x = w * (0.3 + R() * 0.4), y = h * (0.45 + R() * 0.25); g.fillStyle = 'rgba(150,90,160,.85)'; for (let q = 0; q < 3; q++) gLeaf(g, x, y, -Math.PI / 2 + (q - 1) * 0.9, w * 0.07, w * 0.025); }
    },
    lotus(g, w, h, R) {
      for (let k = 0; k < 5; k++) { const x = w * (0.15 + R() * 0.7), y = h * (0.55 + R() * 0.35), r = w * (0.12 + R() * 0.08); g.fillStyle = `rgba(${50 + k * 6},${100 + k * 8},70,.8)`; g.beginPath(); g.ellipse(x, y, r, r * 0.45, 0, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(30,60,40,.6)'; g.lineWidth = 1; g.stroke(); }
      for (let f = 0; f < 2; f++) {
        const x = w * (0.35 + f * 0.3), y = h * (0.35 + R() * 0.15), s = w * 0.12; g.strokeStyle = 'rgba(50,80,50,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 10, h * 0.8); g.stroke();
        for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.32; g.fillStyle = k % 2 ? 'rgba(240,160,180,.95)' : 'rgba(226,110,140,.95)'; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.4, y + Math.sin(a) * s * 0.4, s * 0.16, s * 0.42, a + Math.PI / 2, 0, 6.283); g.fill(); }
      }
    },
    wall(g, w, h, R) {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(230,170,110,.6)'); gr.addColorStop(0.5, 'rgba(232,219,182,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      gRidge(g, w, h, h * 0.55, h * 0.3, 'rgba(110,120,128,.5)', R, 3);
      const P = []; for (let x = 0; x <= w; x += 4) { const t = x / w; P.push([x, h * (0.66 - 0.22 * Math.abs(Math.sin(t * 5.2 + 0.5)) - 0.06 * Math.sin(t * 13))]); }
      g.beginPath(); g.moveTo(0, h); for (const [x, y] of P) g.lineTo(x, y + 6); g.lineTo(w, h); g.closePath(); g.fillStyle = 'rgba(52,66,58,.85)'; g.fill();
      g.strokeStyle = 'rgba(150,120,90,.95)'; g.lineWidth = 5; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      g.fillStyle = 'rgba(150,120,90,.95)'; P.forEach(([x, y], i) => { if (i % 3 === 0) g.fillRect(x - 1, y - 6, 2.5, 4); if (i % 22 === 5) g.fillRect(x - 6, y - 14, 12, 12); });
    },
    dragon(g, w, h, R) {
      g.strokeStyle = 'rgba(80,100,120,.55)'; g.lineWidth = 3; for (let k = 0; k < 14; k++) { const x = R() * w, y = R() * h, r = 8 + R() * 18; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(x + r * 1.2, y, r * 0.6, Math.PI, Math.PI * 2.4); g.stroke(); }
      const P = []; for (let k = 0; k <= 60; k++) { const t = k / 60; P.push([w * (0.06 + t * 0.78), h * (0.5 + 0.28 * Math.sin(t * Math.PI * 2.4 + 0.5))]); }
      g.lineCap = 'round'; for (let k = 0; k < P.length - 1; k++) { const t = k / P.length; g.strokeStyle = '#b8862a'; g.lineWidth = h * (0.04 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.3))); g.beginPath(); g.moveTo(P[k][0], P[k][1]); g.lineTo(P[k + 1][0], P[k + 1][1]); g.stroke(); }
      g.fillStyle = 'rgba(255,220,130,.8)'; for (let k = 4; k < P.length - 2; k += 2) { g.beginPath(); g.arc(P[k][0], P[k][1], 2.2, 0, 6.283); g.fill(); }
      g.strokeStyle = '#c0401c'; g.lineWidth = 2; for (let k = 6; k < P.length - 4; k += 3) { g.beginPath(); g.moveTo(P[k][0], P[k][1] - h * 0.06); g.lineTo(P[k][0] - 3, P[k][1] - h * 0.11); g.stroke(); }
      const [hx, hy] = P[P.length - 1]; g.fillStyle = '#c8962e'; g.beginPath(); g.ellipse(hx + 10, hy, h * 0.1, h * 0.07, 0, 0, 6.283); g.fill(); g.fillStyle = gInk(0.95); g.beginPath(); g.arc(hx + 14, hy - 4, 2.5, 0, 6.283); g.fill();
      g.strokeStyle = '#b8862a'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + 18, hy + 2); g.quadraticCurveTo(hx + 40, hy + 14, hx + 50, hy - 6); g.stroke();
      g.fillStyle = 'rgba(255,236,190,.95)'; g.beginPath(); g.arc(hx + 46, hy - 26, h * 0.05, 0, 6.283); g.fill();
    },
    river(g, w, h, R) {
      g.fillStyle = 'rgba(120,150,160,.35)'; g.beginPath(); g.moveTo(0, h * 0.55); g.bezierCurveTo(w * 0.3, h * 0.45, w * 0.6, h * 0.75, w, h * 0.6); g.lineTo(w, h * 0.85); g.bezierCurveTo(w * 0.6, h * 0.95, w * 0.3, h * 0.7, 0, h * 0.8); g.closePath(); g.fill();
      g.strokeStyle = gInk(0.8); g.lineWidth = 3; const bx = w * 0.5; g.beginPath(); g.arc(bx, h * 0.78, w * 0.09, Math.PI, 0); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(bx - w * 0.11, h * 0.7); g.lineTo(bx + w * 0.11, h * 0.7); g.stroke();
      for (let k = 0; k < 9; k++) { const x = w * (0.05 + k * 0.11), y = k % 2 ? h * 0.38 : h * 0.95, s = 14 + R() * 6; g.fillStyle = 'rgba(210,190,150,.95)'; g.fillRect(x, y - s * 0.6, s * 1.4, s * 0.6); g.fillStyle = gInk(0.85); g.beginPath(); g.moveTo(x - 4, y - s * 0.6); g.lineTo(x + s * 0.7, y - s * 1.1); g.lineTo(x + s * 1.4 + 4, y - s * 0.6); g.closePath(); g.fill(); }
      for (let k = 0; k < 4; k++) { const x = w * (0.15 + R() * 0.7), y = h * (0.62 + R() * 0.12); g.fillStyle = 'rgba(110,80,50,.9)'; g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x, y + 6, x + 12, y); g.closePath(); g.fill(); g.strokeStyle = gInk(0.7); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 12); g.stroke(); }
      for (let k = 0; k < 7; k++) gPine(g, w * R(), h * (0.3 + R() * 0.1), h * 0.16, R);
    },
    screen(g, w, h, R) { g.fillStyle = 'rgba(214,170,80,.35)'; g.fillRect(0, 0, w, h); GPAINT.mountain(g, w, h, R); },
  };
  function galPaint(kind, seed, W, H, mount) {
    const R = gRand(seed * 9973 + 7);
    return canvasTexHi(W, H, (g, w, h) => {
      let x0 = 0, y0 = 0, pw = w, ph = h;
      if (mount) { g.fillStyle = mount; g.fillRect(0, 0, w, h); x0 = Math.round(w * 0.07); y0 = Math.round(h * 0.14); pw = w - x0 * 2; ph = h - y0 - Math.round(h * 0.09); g.fillStyle = '#c9a85a'; g.fillRect(x0 - 3, y0 - 3, pw + 6, ph + 6); }
      g.save(); g.beginPath(); g.rect(x0, y0, pw, ph); g.clip(); g.translate(x0, y0);
      g.fillStyle = '#e8dbb6'; g.fillRect(0, 0, pw, ph);
      for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(120,90,40,${R() * 0.06})`; g.fillRect(R() * pw, R() * ph, 1 + R() * 2, 1 + R() * 2); }
      (GPAINT[kind] || GPAINT.mountain)(g, pw, ph, R);
      // 낙관 자리: 글자 없는 붉은 네모
      const ss = Math.max(8, pw * 0.05), sx = pw * (R() < 0.5 ? 0.08 : 0.86), sy = ph * 0.86; g.fillStyle = 'rgba(178,34,24,.85)'; g.fillRect(sx, sy, ss, ss); g.fillStyle = '#e8dbb6'; g.fillRect(sx + ss * 0.25, sy + ss * 0.25, ss * 0.5, ss * 0.5);
      g.restore();
    });
  }
  function galVaseTex(kind, seed) {
    const R = gRand(seed * 131 + 5);
    return canvasTex(512, 256, (g, w, h) => {
      if (kind === 'sancai') { g.fillStyle = '#efe0b8'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { const x = R() * w, wd = 10 + R() * 30; g.fillStyle = ['rgba(196,128,30,.85)', 'rgba(60,128,70,.85)', 'rgba(150,80,30,.8)'][k % 3]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wd, 0); g.lineTo(x + wd * 0.7, h * (0.4 + R() * 0.5)); g.quadraticCurveTo(x + wd * 0.4, h * (0.6 + R() * 0.4), x + wd * 0.2, h * (0.3 + R() * 0.4)); g.closePath(); g.fill(); } return; }
      g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, w, h); const B = '#1f3f94', yv = (v) => h * (1 - v);
      g.strokeStyle = B; g.fillStyle = B;
      const line = (v, lw = 3) => { g.lineWidth = lw; g.beginPath(); g.moveTo(0, yv(v)); g.lineTo(w, yv(v)); g.stroke(); };
      line(0.06); line(0.16); line(0.62); line(0.7); line(0.88, 2); line(0.94, 2);
      g.lineWidth = 2; for (let x = 0; x < w; x += 16) { g.beginPath(); g.arc(x + 8, yv(0.08), 7, Math.PI, 0); g.stroke(); }
      const ph = R() * 6; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, yv(0.39) + Math.sin((x / w) * Math.PI * 8 + ph) * h * 0.09); g.stroke();
      for (let k = 0; k < 8; k++) {
        const x = (k + 0.5) * w / 8, y = yv(0.39) + Math.sin(((k + 0.5) / 8) * Math.PI * 8 + ph) * h * 0.09 - h * 0.06 * (k % 2 ? -1 : 1);
        for (let q = 0; q < 6; q++) { const a = q * 1.047; g.beginPath(); g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 4, a, 0, 6.283); g.fill(); }
        g.fillStyle = '#f6f4ee'; g.beginPath(); g.arc(x, y, 4, 0, 6.283); g.fill(); g.fillStyle = B;
        for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 20, y + s * 10, 9, 3.5, s * 0.6, 0, 6.283); g.fill(); }
      }
      g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, yv(0.62)); g.quadraticCurveTo(x + 16, yv(0.76), x + 32, yv(0.62)); g.stroke(); g.beginPath(); g.arc(x + 16, yv(0.66), 3, 0, 6.283); g.fill(); }
    });
  }
  const GVPROF = {
    bw: [[0, 0], [0.16, 0], [0.18, 0.04], [0.2, 0.25], [0.27, 0.58], [0.29, 0.7], [0.25, 0.82], [0.12, 0.88], [0.08, 0.91], [0.09, 1.0], [0.07, 1.0]],
    bw2: [[0, 0], [0.18, 0], [0.24, 0.1], [0.26, 0.24], [0.2, 0.4], [0.1, 0.5], [0.15, 0.6], [0.17, 0.72], [0.12, 0.84], [0.06, 0.92], [0.07, 1.0], [0.05, 1.0]],
    bw3: [[0, 0], [0.14, 0], [0.16, 0.05], [0.25, 0.25], [0.24, 0.42], [0.12, 0.66], [0.08, 0.8], [0.12, 0.94], [0.15, 1.0], [0.13, 1.0]],
    celadon: [[0, 0], [0.12, 0], [0.14, 0.04], [0.26, 0.3], [0.28, 0.45], [0.2, 0.68], [0.1, 0.8], [0.1, 0.92], [0.14, 1.0], [0.12, 1.0]],
    jar: [[0, 0], [0.2, 0], [0.23, 0.06], [0.31, 0.3], [0.33, 0.5], [0.27, 0.75], [0.16, 0.86], [0.17, 1.0], [0.15, 1.0]],
  };
  const tex2mat = (tx, ei = 0.28, o = {}) => new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: ei, roughness: 0.8, ...o });
  // ---------- 유물 (원점 = 바닥 가운데, 앞 = +Z) ----------
  const GART = {
    vase(kind, M, R) {
      const g = new T.Group(), prof = { sancai: GVPROF.jar, red: GVPROF.bw3, white: GVPROF.celadon }[kind] || GVPROF[kind] || GVPROF.bw;
      const geo = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), 40); geo.scale(0.95, 0.95, 0.95);
      let mat;
      if (kind === 'celadon') mat = new T.MeshStandardMaterial({ color: 0x9cc6a6, roughness: 0.14, emissive: 0x1a3020, emissiveIntensity: 0.45 });
      else if (kind === 'red') mat = new T.MeshStandardMaterial({ color: 0xa01c16, roughness: 0.12, emissive: 0x300404, emissiveIntensity: 0.55 });
      else if (kind === 'white') mat = new T.MeshStandardMaterial({ color: 0xf6f2e6, roughness: 0.15, emissive: 0x303028, emissiveIntensity: 0.45 });
      else mat = tex2mat(galVaseTex(kind === 'sancai' ? 'sancai' : 'bw', (R() * 1e6) | 0), 0.22, { roughness: 0.12 });
      g.add(new T.Mesh(geo, mat)); return g;
    },
    tea(M) {
      const g = new T.Group(), clay = new T.MeshStandardMaterial({ color: 0x7a3a26, roughness: 0.55, emissive: 0x200a04, emissiveIntensity: 0.45 });
      const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      add(new T.BoxGeometry(0.8, 0.04, 0.5), M.wood, 0, 0.02, 0);
      add(new T.SphereGeometry(0.13, 20, 14), clay, -0.12, 0.14, 0).scale.set(1, 0.78, 1);
      add(new T.CylinderGeometry(0.06, 0.07, 0.03, 16), clay, -0.12, 0.25, 0); add(new T.SphereGeometry(0.02, 8, 6), clay, -0.12, 0.28, 0);
      add(new T.CylinderGeometry(0.015, 0.03, 0.14, 8), clay, -0.25, 0.17, 0).rotation.z = 0.9;
      const hd = add(new T.TorusGeometry(0.06, 0.013, 6, 14, Math.PI * 1.3), clay, 0.0, 0.15, 0); hd.rotation.z = -Math.PI * 0.65;
      for (let k = 0; k < 4; k++) add(new T.CylinderGeometry(0.04, 0.03, 0.05, 14), M.white, 0.12 + (k % 2) * 0.12, 0.065, -0.1 + Math.floor(k / 2) * 0.2);
      g.scale.setScalar(1.3); return g;
    },
    ding(M, R, sq) {
      const g = new T.Group(), b = M.bronze, add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      if (sq) {
        add(new T.BoxGeometry(0.6, 0.38, 0.46), b, 0, 0.42, 0); add(new T.BoxGeometry(0.66, 0.05, 0.52), M.bronzeG, 0, 0.62, 0);
        for (const [x, z] of [[-0.24, -0.17], [0.24, -0.17], [-0.24, 0.17], [0.24, 0.17]]) add(new T.CylinderGeometry(0.045, 0.035, 0.26, 10), b, x, 0.13, z);
        for (let k = 0; k < 3; k++) add(new T.BoxGeometry(0.61, 0.025, 0.47), M.bronzeG, 0, 0.3 + k * 0.1, 0);
        for (const s of [-1, 1]) add(new T.TorusGeometry(0.08, 0.02, 6, 12, Math.PI), b, s * 0.2, 0.64, 0);
      } else {
        add(new T.SphereGeometry(0.34, 28, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), b, 0, 0.6, 0);
        add(new T.TorusGeometry(0.315, 0.025, 8, 36), M.bronzeG, 0, 0.685, 0).rotation.x = Math.PI / 2;
        add(new T.CylinderGeometry(0.33, 0.32, 0.08, 36, 1, true), M.bronzeG, 0, 0.62, 0);
        for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; add(new T.CylinderGeometry(0.05, 0.04, 0.4, 10), b, Math.cos(a) * 0.2, 0.2, Math.sin(a) * 0.2); }
        for (const s of [-1, 1]) add(new T.TorusGeometry(0.09, 0.022, 6, 12, Math.PI), b, s * 0.22, 0.7, 0);
      }
      return g;
    },
    bells(M) {
      const g = new T.Group(), W = 2.2, H = 1.9, add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      for (const s of [-1, 1]) { add(new T.BoxGeometry(0.12, H, 0.12), M.lacq, s * W / 2, H / 2, 0); add(new T.BoxGeometry(0.4, 0.08, 0.4), M.gold, s * W / 2, 0.04, 0); }
      for (const y of [H - 0.06, H * 0.52]) { add(new T.BoxGeometry(W + 0.3, 0.1, 0.12), M.lacq, 0, y, 0); add(new T.BoxGeometry(W + 0.32, 0.02, 0.13), M.gold, 0, y + 0.05, 0); }
      const bg = new T.LatheGeometry([[0, 0], [0.5, 0], [0.48, 0.15], [0.42, 0.6], [0.36, 1.0], [0, 1.0]].map(([x, y]) => new T.Vector2(x, y)), 14); bg.scale(1, 1, 0.7);
      for (const [row, n, y0] of [[0, 5, H - 0.12], [1, 6, H * 0.52 - 0.06]]) for (let k = 0; k < n; k++) { const s = (0.13 + (n - k) * 0.025 * (row ? 1.2 : 1)) * 1.6, x = -W / 2 + 0.2 + (k + 0.5) * (W - 0.4) / n; const m = add(bg, M.bronze, x, y0 - s, 0); m.scale.setScalar(s); }
      return g;
    },
    bi(M) {
      const g = new T.Group(), sh = new T.Shape(); sh.absarc(0, 0, 0.32, 0, Math.PI * 2, false); const hl = new T.Path(); hl.absarc(0, 0, 0.1, 0, Math.PI * 2, true); sh.holes.push(hl);
      const geo = new T.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 40 }); geo.translate(0, 0, -0.02);
      const m = new T.Mesh(geo, M.jade); m.position.y = 0.44; g.add(m);
      const st = new T.Mesh(new T.BoxGeometry(0.56, 0.07, 0.26), M.wood); st.position.y = 0.035; g.add(st); const st2 = new T.Mesh(new T.BoxGeometry(0.46, 0.04, 0.2), M.wood); st2.position.y = 0.09; g.add(st2);
      for (const s of [-1, 1]) for (const zz of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(0.035, 0.16, 0.035), M.wood); a.position.set(s * 0.13, 0.17, zz * 0.05); g.add(a); }
      m.position.y = 0.45;
      g.scale.setScalar(1.25); return g;
    },
    cong(M) { const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(0.24, 0.55, 0.24), M.jade); b.position.y = 0.3; g.add(b); for (let k = 0; k < 5; k++) { const r = new T.Mesh(new T.BoxGeometry(0.26, 0.02, 0.26), M.jadeD); r.position.y = 0.08 + k * 0.11; g.add(r); } const c = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.62, 16), M.jade); c.position.y = 0.31; g.add(c); g.scale.setScalar(1.35); return g; },
    mirror(M) {
      const g = new T.Group(), tx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5e6f4e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a89058'; for (let k = 1; k < 8; k++) { c.lineWidth = k % 2 ? 3 : 1.5; c.beginPath(); c.arc(128, 128, k * 15, 0, 6.283); c.stroke(); } c.fillStyle = '#a89058'; for (let k = 0; k < 8; k++) { const a = k * 0.785; c.beginPath(); c.ellipse(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52, 14, 7, a, 0, 6.283); c.fill(); } c.beginPath(); c.arc(128, 128, 14, 0, 6.283); c.fill(); });
      const d = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.03, 40), [M.bronze, new T.MeshStandardMaterial({ map: tx, roughness: 0.45, metalness: 0.6, emissive: 0x1a1a10, emissiveIntensity: 0.45 }), M.bronze]); d.rotation.x = Math.PI / 2; d.position.y = 0.45; g.add(d);
      const st = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.22), M.wood); st.position.y = 0.05; g.add(st); const ps = new T.Mesh(new T.BoxGeometry(0.05, 0.22, 0.06), M.wood); ps.position.set(0, 0.2, -0.04); g.add(ps); g.scale.setScalar(1.2); return g;
    },
    jadecab(M) { const g = new T.Group(), cols = [M.jadeW, M.jadeW, M.jade, M.jade, M.jadeD]; for (let k = 0; k < 7; k++) { const m = new T.Mesh(new T.SphereGeometry(0.1, 14, 10), cols[k % 5]); const a = k * 0.9; m.scale.set(0.9, 2.6, 0.55); m.position.set(Math.cos(a) * 0.05, 0.27, Math.sin(a) * 0.05); m.rotation.set(Math.sin(a) * 0.35, a, Math.cos(a) * 0.35); g.add(m); } const base = new T.Mesh(new T.CylinderGeometry(0.2, 0.22, 0.06, 20), M.wood); base.position.y = 0.03; g.add(base); g.scale.setScalar(1.3); return g; },
    compass(M) {
      const g = new T.Group(), tx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a5a2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a1a0a'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); for (const r of [44, 70, 96, 116]) { c.beginPath(); c.arc(128, 128, r, 0, 6.283); c.stroke(); } c.lineWidth = 2; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; c.beginPath(); c.moveTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); c.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); c.stroke(); } c.fillStyle = '#2a1a0a'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; c.beginPath(); c.arc(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106, 4, 0, 6.283); c.fill(); } c.fillStyle = '#c8a050'; c.beginPath(); c.arc(128, 128, 42, 0, 6.283); c.fill(); });
      const pm = new T.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0.5, emissive: 0x1a1006, emissiveIntensity: 0.45 }), pl = new T.Mesh(new T.BoxGeometry(0.6, 0.04, 0.6), [M.bronzeG, M.bronzeG, pm, M.bronzeG, M.bronzeG, M.bronzeG]); pl.position.y = 0.02; g.add(pl);
      const sp = new T.Group(); sp.position.y = 0.04; sp.rotation.y = 0.2; g.add(sp);
      const bowl = new T.Mesh(new T.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.black); bowl.scale.set(1.3, 0.8, 1); bowl.position.y = 0.056; sp.add(bowl);
      const hd = new T.Mesh(new T.BoxGeometry(0.16, 0.015, 0.025), M.black); hd.position.set(0.15, 0.06, 0); hd.rotation.z = 0.15; sp.add(hd);
      g.scale.setScalar(1.3); return g;
    },
    paper(M) { const g = new T.Group(); for (let k = 0; k < 6; k++) { const s = new T.Mesh(new T.BoxGeometry(0.5, 0.012, 0.32), M.paper); s.position.set((k % 2) * 0.01, 0.006 + k * 0.013, -0.08); s.rotation.y = (k - 3) * 0.03; g.add(s); } for (let k = 0; k < 3; k++) { const r = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.5, 14), M.paper); r.rotation.z = Math.PI / 2; r.position.set(0, 0.035 + (k === 2 ? 0.065 : 0), 0.14 + (k === 1 ? 0.075 : k === 2 ? 0.037 : 0)); g.add(r); } g.scale.setScalar(1.3); return g; },
    print(M) {
      const g = new T.Group(), tray = new T.Mesh(new T.BoxGeometry(0.62, 0.06, 0.44), M.wood); tray.position.y = 0.03; g.add(tray);
      const im = new T.InstancedMesh(new T.BoxGeometry(0.044, 0.05, 0.04), M.woodL, 120), m4 = new T.Matrix4(); let i = 0;
      for (let a = 0; a < 12; a++) for (let b = 0; b < 10; b++) { m4.makeTranslation(-0.27 + a * 0.049, 0.085 + ((a * 7 + b * 3) % 5 === 0 ? 0.01 : 0), -0.19 + b * 0.042); im.setMatrixAt(i++, m4); }
      g.add(im); g.scale.setScalar(1.25); return g;
    },
    fire(M) {
      const g = new T.Group(), rack = new T.Mesh(new T.BoxGeometry(0.6, 0.06, 0.3), M.wood); rack.position.y = 0.03; g.add(rack);
      for (let k = 0; k < 7; k++) { const L = 0.22 + (k % 3) * 0.08, t = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, L, 12), M.redP); t.position.set(-0.24 + k * 0.08, 0.06 + L / 2, (k % 2) * 0.08 - 0.04); g.add(t); const cap = new T.Mesh(new T.CylinderGeometry(0.037, 0.037, 0.02, 12), M.gold); cap.position.set(-0.24 + k * 0.08, 0.06 + L, (k % 2) * 0.08 - 0.04); g.add(cap); }
      const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xffb040, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.setScalar(0.8); sp.position.set(0, 0.62, 0); g.add(sp); GAL.sparks.push(sp);
      g.scale.setScalar(1.3); return g;
    },
    brush(M) {
      const g = new T.Group(), add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      add(new T.BoxGeometry(0.5, 0.03, 0.08), M.wood, 0, 0.42, -0.16); for (const s of [-1, 1]) add(new T.BoxGeometry(0.03, 0.42, 0.03), M.wood, s * 0.23, 0.21, -0.16);
      for (let k = 0; k < 5; k++) { const x = -0.18 + k * 0.09, L = 0.2 + (k % 2) * 0.04; add(new T.CylinderGeometry(0.008, 0.008, L, 8), M.bamboo, x, 0.405 - L / 2, -0.13); add(new T.ConeGeometry(0.014, 0.06, 8), M.black, x, 0.405 - L - 0.03, -0.13).rotation.x = Math.PI; }
      add(new T.BoxGeometry(0.24, 0.04, 0.16), M.stone, -0.12, 0.02, 0.1); add(new T.CylinderGeometry(0.05, 0.05, 0.005, 20), M.black, -0.17, 0.042, 0.1);
      add(new T.BoxGeometry(0.03, 0.025, 0.14), M.black, 0.0, 0.0525, 0.1).rotation.y = 0.4; add(new T.BoxGeometry(0.22, 0.006, 0.26), M.paper, 0.16, 0.003, 0.08);
      g.scale.setScalar(1.45); return g;
    },
    abacus(M) {
      const wrap = new T.Group(), g = new T.Group(), W = 0.6, H = 0.3; wrap.add(g); g.rotation.x = -0.45; g.position.set(0, 0.06, -0.05);
      const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      for (const y of [0, H, H * 0.7]) add(new T.BoxGeometry(W, 0.025, 0.03), M.wood, 0, y, 0);
      for (const s of [-1, 1]) add(new T.BoxGeometry(0.025, H + 0.025, 0.03), M.wood, s * W / 2, H / 2, 0);
      const im = new T.InstancedMesh(new T.SphereGeometry(0.018, 10, 6), M.woodR, 13 * 7), m4 = new T.Matrix4(), sc = new T.Matrix4().makeScale(1.3, 0.6, 1.3); let i = 0;
      for (let r = 0; r < 13; r++) { const x = -W / 2 + 0.04 + r * (W - 0.08) / 12; add(new T.BoxGeometry(0.005, H, 0.005), M.gold, x, H / 2, 0); for (let k = 0; k < 7; k++) { const y = k < 2 ? H * 0.7 + 0.03 + k * 0.024 + (r % 3 === 0 ? 0.03 : 0) : 0.03 + (k - 2) * 0.024 + (r % 4 === 1 && k < 4 ? 0.06 : 0); m4.makeTranslation(x, y, 0).multiply(sc); im.setMatrixAt(i++, m4); } }
      g.add(im); wrap.scale.setScalar(1.35); return wrap;
    },
    silk(M) {
      const g = new T.Group(), tx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b8222a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8b840'; c.lineWidth = 3; for (let k = 0; k < 4; k++) for (let q = 0; q < 4; q++) { const x = k * 64 + 32, y = q * 64 + 32; c.beginPath(); c.arc(x, y, 18, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x - 6, y, 6, 0, Math.PI); c.arc(x + 6, y, 6, Math.PI, 0, true); c.stroke(); } }, 2, 2);
      const sm = new T.MeshStandardMaterial({ map: tx, roughness: 0.35, metalness: 0.1, emissive: 0x300808, emissiveIntensity: 0.45, side: T.DoubleSide });
      const roll = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.6, 24), sm); roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.1, -0.12); g.add(roll);
      const pg = new T.PlaneGeometry(0.6, 0.45, 1, 8), pa = pg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin((pa.getY(i) + 0.25) * 6) * 0.03); pg.computeVertexNormals();
      const dr = new T.Mesh(pg, sm); dr.rotation.x = -Math.PI / 2 + 0.2; dr.position.set(0, 0.07, 0.1); g.add(dr);
      for (let k = 0; k < 5; k++) { const c = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), M.white); c.scale.set(1, 0.7, 0.7); c.position.set(0.2 - k * 0.05, 0.02, 0.24); g.add(c); }
      g.scale.setScalar(1.3); return g;
    },
    seal(M) {
      const g = new T.Group(), add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      add(new T.BoxGeometry(0.42, 0.08, 0.42), M.cushion, 0, 0.04, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new T.SphereGeometry(0.025, 8, 6), M.gold, x * 0.21, 0.04, z * 0.21);
      add(new T.BoxGeometry(0.2, 0.12, 0.2), M.jadeW, 0, 0.14, 0); add(new T.TorusKnotGeometry(0.05, 0.018, 48, 8, 2, 3), M.jadeW, 0, 0.26, 0).scale.set(1, 0.8, 1); add(new T.SphereGeometry(0.035, 10, 8), M.jadeW, 0.06, 0.3, 0.04);
      add(new T.CylinderGeometry(0.01, 0.03, 0.16, 8), M.lampR, 0.16, 0.12, 0.12);
      g.scale.setScalar(1.6); return g;
    },
    crown(M) {
      const g = new T.Group(), add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      add(new T.CylinderGeometry(0.06, 0.12, 0.1, 16), M.wood, 0, 0.05, 0);
      add(new T.SphereGeometry(0.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, 0, 0.18, 0).scale.set(1, 1.1, 1);
      add(new T.CylinderGeometry(0.165, 0.165, 0.08, 24, 1, true), M.kingf, 0, 0.14, 0);
      for (let k = 0; k < 24; k++) { const a = k * 0.2618; add(new T.SphereGeometry(0.014, 8, 6), M.white, Math.cos(a) * 0.17, 0.1, Math.sin(a) * 0.17); }
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.6, x = Math.sin(a) * 0.13, z = Math.cos(a) * 0.13; add(new T.ConeGeometry(0.035, 0.14, 4), M.gold, x, 0.33, z).rotation.z = -Math.sin(a) * 0.4; add(new T.SphereGeometry(0.02, 8, 6), M.lampR, x, 0.41, z); }
      g.scale.setScalar(1.6); return g;
    },
    ruyi(M) {
      const g = new T.Group(), c = new T.CatmullRomCurve3([new T.Vector3(-0.3, 0.09, 0), new T.Vector3(-0.1, 0.14, 0), new T.Vector3(0.1, 0.1, 0), new T.Vector3(0.28, 0.16, 0)]);
      g.add(new T.Mesh(new T.TubeGeometry(c, 24, 0.02, 8), M.jade)); const hd = new T.Mesh(new T.SphereGeometry(0.07, 16, 10), M.jade); hd.scale.set(1, 0.5, 1.3); hd.position.set(0.32, 0.18, 0); g.add(hd); const e = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), M.jade); e.position.set(-0.3, 0.09, 0); g.add(e);
      const st = new T.Mesh(new T.BoxGeometry(0.7, 0.04, 0.16), M.wood); st.position.y = 0.02; g.add(st); for (const x of [-0.2, 0.25]) { const p = new T.Mesh(new T.BoxGeometry(0.04, 0.08, 0.1), M.wood); p.position.set(x, 0.07, 0); g.add(p); }
      g.scale.setScalar(1.5); return g;
    },
    lantern(M) {
      const g = new T.Group(), add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      add(new T.CylinderGeometry(0.3, 0.3, 0.55, 6), M.lampR, 0, 0, 0); for (const y of [0.3, -0.3]) add(new T.CylinderGeometry(0.34, 0.34, 0.06, 6), M.gold, 0, y, 0);
      for (let k = 0; k < 6; k++) { const a = k * 1.047; add(new T.CylinderGeometry(0.01, 0.025, 0.35, 6), M.lampR, Math.cos(a) * 0.3, -0.5, Math.sin(a) * 0.3); }
      add(new T.CylinderGeometry(0.01, 0.01, 0.6, 6), M.gold, 0, 0.6, 0); return g;
    },
    pearl(M) {
      const g = new T.Group(), s = new T.Mesh(new T.SphereGeometry(0.16, 24, 16), M.pearl); s.position.y = 0.34; g.add(s);
      for (let k = 0; k < 3; k++) { const a = k * 2.094; g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(Math.cos(a) * 0.1, 0.02, Math.sin(a) * 0.1), new T.Vector3(Math.cos(a) * 0.17, 0.22, Math.sin(a) * 0.17), new T.Vector3(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12)]), 12, 0.02, 6), M.gold)); }
      const b = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 0.05, 20), M.gold); b.position.y = 0.025; g.add(b);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xffc860, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.scale.setScalar(0.9); sp.position.y = 0.34; g.add(sp); GAL.sparks.push(sp);
      g.scale.setScalar(1.4); return g;
    },
  };
  function galRobeTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const path = () => { g.beginPath(); g.moveTo(w * 0.38, h * 0.08); g.lineTo(w * 0.62, h * 0.08); g.lineTo(w * 0.98, h * 0.2); g.lineTo(w * 0.98, h * 0.36); g.lineTo(w * 0.7, h * 0.34); g.lineTo(w * 0.76, h * 0.96); g.lineTo(w * 0.24, h * 0.96); g.lineTo(w * 0.3, h * 0.34); g.lineTo(w * 0.02, h * 0.36); g.lineTo(w * 0.02, h * 0.2); g.closePath(); };
      path(); g.fillStyle = '#e2ae22'; g.fill(); g.save(); path(); g.clip();
      const cols = ['#1f4a8a', '#f2ead6', '#2a7a5a', '#f2ead6', '#b8322a', '#f2ead6']; for (let k = 0; k < 18; k++) { g.fillStyle = cols[k % cols.length]; g.fillRect(0, h * 0.82 + k * 5, w, 5); }
      g.strokeStyle = 'rgba(160,60,30,.8)'; g.lineWidth = 3; for (let k = 0; k < 16; k++) { const x = w * (0.1 + ((k * 37) % 80) / 100), y = h * (0.2 + ((k * 53) % 60) / 100); g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 1.5); g.stroke(); }
      g.fillStyle = '#c8901a'; g.beginPath(); g.arc(w * 0.5, h * 0.44, w * 0.13, 0, 6.283); g.fill(); g.strokeStyle = '#7a3a10'; g.lineWidth = 7; g.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * Math.PI * 3; g.lineTo(w * 0.5 + Math.cos(a) * w * 0.1 * (1 - t * 0.6), h * 0.44 + Math.sin(a) * w * 0.1 * (1 - t * 0.6)); } g.stroke();
      g.fillStyle = '#1f3f7a'; g.fillRect(0, h * 0.2, w * 0.06, h * 0.16); g.fillRect(w * 0.94, h * 0.2, w * 0.06, h * 0.16); g.beginPath(); g.moveTo(w * 0.38, h * 0.08); g.quadraticCurveTo(w * 0.5, h * 0.3, w * 0.62, h * 0.08); g.lineWidth = 14; g.strokeStyle = '#1f3f7a'; g.stroke();
      g.restore(); path(); g.strokeStyle = '#8a5a10'; g.lineWidth = 4; g.stroke();
    });
  }
  function galKiteTex() {
    return canvasTex(512, 384, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const wing = (s) => { g.beginPath(); g.moveTo(w / 2, h * 0.3); g.quadraticCurveTo(w / 2 + s * w * 0.3, h * 0.05, w / 2 + s * w * 0.48, h * 0.32); g.quadraticCurveTo(w / 2 + s * w * 0.3, h * 0.42, w / 2 + s * w * 0.08, h * 0.5); g.closePath(); };
      for (const s of [-1, 1]) { wing(s); g.fillStyle = '#1e2a4a'; g.fill(); g.save(); wing(s); g.clip(); g.fillStyle = '#d8402a'; g.beginPath(); g.arc(w / 2 + s * w * 0.25, h * 0.3, w * 0.06, 0, 6.283); g.fill(); g.fillStyle = '#e8b830'; g.beginPath(); g.arc(w / 2 + s * w * 0.36, h * 0.3, w * 0.035, 0, 6.283); g.fill(); g.restore(); }
      g.fillStyle = '#f4efe4'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.07, h * 0.22, 0, 0, 6.283); g.fill(); g.fillStyle = '#1e2a4a'; g.beginPath(); g.arc(w / 2, h * 0.2, w * 0.06, 0, 6.283); g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * w * 0.03, h * 0.6); g.lineTo(w / 2 + s * w * 0.14, h * 0.98); g.lineTo(w / 2 + s * w * 0.02, h * 0.75); g.closePath(); g.fillStyle = '#1e2a4a'; g.fill(); }
      g.fillStyle = '#d8402a'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.03, 0, 6.283); g.fill(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.025, h * 0.19, 4, 0, 6.283); g.fill(); }
    });
  }
  function galArrowTex(dir) {
    return canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#d9a84a'; g.beginPath(); g.arc(64, 64, 60, 0, 6.283); g.fill(); g.fillStyle = '#7a1a10'; g.beginPath(); g.arc(64, 64, 50, 0, 6.283); g.fill(); g.fillStyle = '#ffe6a0'; g.beginPath(); if (dir > 0) { g.moveTo(64, 26); g.lineTo(100, 86); g.lineTo(28, 86); } else { g.moveTo(64, 102); g.lineTo(100, 42); g.lineTo(28, 42); } g.closePath(); g.fill(); });
  }
  function galTerra() {
    if (!GAL.terraP) GAL.terraP = new Promise((res) => new GLTFLoader().load((globalThis.__glbMap || {})['terracotta-tripo.glb'] || `${assetBase}theme5/terracotta-tripo.glb?v=1`, (g) => { const P = {}; g.scene.traverse((o) => { if (o.isMesh && !/_lo$/.test(o.name)) { P[o.name] = o; o.material.userData.shared = true; } }); res(P); }, undefined, () => res(null)));
    return GAL.terraP;
  }
  // Tripo 유물 (2026-12-12): h = 높이, w = 최대 폭, ped = 받침대 위, ry = 돌림, fb = 불러오기 전 · 실패 시 코드 모양, info = 설명 키
  const ART = {
    bwvase: { h: 0.95, ped: 1, info: 'bw', fb: (GM, R) => GART.vase('bw', GM, R) }, celadon: { h: 0.85, ped: 1, fb: (GM, R) => GART.vase('celadon', GM, R) },
    sancaihorse: { h: 0.85, w: 1.15, ped: 1, ry: 0.7 }, cloisonne: { h: 0.9, ped: 1 }, jadecab: { h: 0.75, ped: 1, fb: (GM, R) => GART.jadecab(GM, R) },
    lamp: { h: 0.9, ped: 1 }, ding: { h: 0.85, ped: 1, fb: (GM, R) => GART.ding(GM, R) }, bells: { h: 2.0, w: 2.2, ped: 0, fb: (GM, R) => GART.bells(GM, R) },
    mask: { h: 0.85, ped: 1 }, flyhorse: { h: 0.9, w: 1.15, ped: 1, ry: 0.7 }, seismo: { h: 1.0, ped: 1 }, armillary: { h: 1.9, w: 1.6, ped: 0 },
    zun: { h: 0.85, ped: 1 }, bronzetree: { h: 2.2, w: 1.9, ped: 0 }, goldmask: { h: 0.8, ped: 1 }, jadesuit: { h: 0.45, w: 2.1, ped: 2 },
    sword: { h: 0.22, w: 0.95, ped: 1 }, jadedragon: { h: 0.75, ped: 1 }, guqin: { h: 0.35, w: 1.7, ped: 2 }, ivoryball: { h: 0.75, ped: 1 },
    seal: { h: 0.6, ped: 1, fb: (GM) => GART.seal(GM) }, crown: { h: 0.72, ped: 1, fb: (GM, R) => (GART.crown ? GART.crown(GM, R) : new T.Group()) },
  };
  function galArt(name) {
    if (GAL.art[name]) return GAL.art[name];
    const gen = GAL.artGen, url = (globalThis.__glbMap || {})[name + '.glb'] || `${assetBase}theme5/art/${name}.glb?v=1`;
    const kill = (sc) => sc.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) m[t]?.dispose(); m.dispose(); } } });
    return (GAL.art[name] = new Promise((res) => new GLTFLoader().load(url, (g) => { if (gen !== GAL.artGen) { kill(g.scene); res(null); return; } g.scene.userData.kill = () => kill(g.scene); g.scene.traverse((o) => { if (o.isMesh) o.material.userData.shared = true; }); res(g.scene); }, undefined, () => res(null))));
  }
  // 코드 모양(fb) 자리에 Tripo 모델을 올림: 성공하면 코드 모양 숨김, 실패하면 코드 모양 그대로
  function galArtSwap(fb, name, h, w, ry, n0) {
    fb.traverse((k) => { k.userData.keep = 1; });
    galArt(name).then((src) => {
      if (!src || GAL.cur !== n0 || !fb.parent) return;
      const o = src.clone(true); o.traverse((k) => { if (k.isMesh) { k.userData.noDispose = 1; k.userData.keep = 1; } });
      const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()), s = Math.min(h / sz.y, w / Math.max(sz.x, sz.z, 1e-3));
      o.scale.setScalar(s); o.position.set(-(bb.min.x + bb.max.x) / 2 * s, -bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s);
      const piv = new T.Group(); piv.add(o); piv.position.copy(fb.position); piv.rotation.y = ry || 0; fb.parent.add(piv); fb.visible = false;
    });
  }
  // ---------- 유물 설명판 · 확대 보기 (2026-12-12 태현님 요청) ----------
  //   칸마다 앞에 설명판(이름 + "누르면 자세히")을 세우고, 설명판이나 유물을 누르면 화면 가득 유물을 크게 돌려 보며 설명을 읽음
  // 확대 보기에서 더 읽을 거리 (한국어 · 영어)
  const GAL_MORE = {
    bw: ['원나라 때 페르시아에서 들여온 코발트 안료로 무늬를 그리고 투명 유약을 입혀 구웠어요. 명 · 청 시대에 가장 유명해져 바닷길을 따라 전 세계로 팔려 나갔어요.', 'Painted with cobalt pigment from Persia and fired under a clear glaze, it took off in the Yuan dynasty. In the Ming and Qing it was shipped around the world by sea.'],
    celadon: ['철 성분이 든 유약을 높은 온도에서 구우면 은은한 푸른빛이 나요. 송나라 용천요 청자가 특히 이름났고, 고려청자에도 영향을 주었어요.', 'Iron in the glaze turns soft blue-green in a hot kiln. Song-dynasty Longquan celadon was especially famous and influenced Korean Goryeo celadon.'],
    sancaihorse: ['당나라 귀족의 무덤에 함께 묻던 부장품이에요. 세 가지 색이라는 뜻의 ‘삼채’지만 실제로는 더 많은 색을 썼고, 가마 속에서 유약이 흘러내리며 섞인 무늬가 특징이에요.', 'A burial object for Tang nobles. “Sancai” means three colours, though more were used; the glazes ran and blended in the kiln.'],
    cloisonne: ['명나라 경태 연간에 크게 유행해 ‘경태람’이라고 불러요. 구리 바탕에 가는 구리선을 붙이고 칸마다 유약을 채운 뒤, 여러 번 굽고 갈아서 광을 냈어요.', 'It flourished in the Jingtai reign of the Ming, hence “Jingtailan”. Copper wires are fixed to a copper body, the cells filled with enamel, then fired several times and polished.'],
    jadecab: ['청나라 때 작품으로, 흰색과 초록색이 섞인 옥돌의 색을 그대로 살려 배추를 조각했어요. 잎 위에는 작은 곤충이 앉아 있고, 배추는 깨끗함과 많은 자손을 뜻해요.', 'A Qing-dynasty carving that uses the stone’s natural white and green. Small insects sit on the leaves; the cabbage stands for purity and many descendants.'],
    lamp: ['한나라 무덤에서 나온 금동 등잔이에요. 등의 연기와 그을음이 시녀의 소매를 지나 속이 빈 몸 안으로 들어가 방을 깨끗하게 지켰고, 가리개를 밀어 밝기와 방향도 바꿀 수 있었어요.', 'Gilt bronze from a Han tomb. Smoke and soot pass through the maid’s sleeve into her hollow body, keeping the room clean, and sliding panels adjust the light.'],
    ding: ['고기를 삶던 솥에서 시작해 제사에 쓰는 가장 중요한 그릇이 되었어요. 왕이 가진 정의 수가 권력을 뜻해서, 정은 나라의 상징이 되었어요.', 'It began as a cooking cauldron and became the most important ritual vessel. The number of ding a ruler owned showed his power, so the ding became a symbol of the state.'],
    bells: ['전국시대 증후을 무덤에서 나온 편종이 유명해요. 종 하나를 치는 자리에 따라 두 가지 음이 나도록 만들어, 여러 사람이 함께 큰 음악을 연주했어요.', 'The set from the tomb of Marquis Yi of Zeng is famous. Each bell gives two notes depending on where it is struck, and several players performed together.'],
    mask: ['쓰촨성 삼성퇴 유적에서 나온 약 3,000년 전 청동 가면이에요. 원통처럼 튀어나온 눈과 넓게 펼친 귀는 멀리 보고 멀리 듣는 신을 나타낸 것이라고 해요.', 'From Sanxingdui in Sichuan, about 3,000 years old. The cylindrical eyes and wide ears are thought to show a god who sees and hears far.'],
    flyhorse: ['후한 시대 무덤에서 나온 청동상이에요. 말의 무게 전체를 제비를 밟은 발굽 하나에 실어 균형을 잡은 솜씨가 뛰어나, 오늘날 중국 관광의 상징으로도 쓰여요.', 'An Eastern Han bronze. Its whole weight balances on one hoof resting on a swallow, and today it is a symbol of Chinese tourism.'],
    chariot: ['진시황릉 근처에서 나온 청동 마차로, 실제 크기의 약 절반이에요. 수천 개의 부품을 정교하게 이어 만들었고, 황제가 저승에서도 순행하도록 묻었다고 해요.', 'Found near the First Emperor’s tomb, about half life-size and built from thousands of parts, so the emperor could keep touring in the afterlife.'],
    compass: ['자석으로 만든 국자를 매끈한 판 위에 올려 두면 손잡이가 남쪽을 가리켜요. 훗날 바늘 나침반으로 발전해 먼 바다 항해를 가능하게 했어요.', 'A lodestone spoon on a smooth plate turns its handle to the south. It later became the needle compass that made ocean voyages possible.'],
    seismo: ['후한의 과학자 장형이 132년에 만들었다고 전해져요. 항아리 둘레 여덟 마리 용 가운데 지진이 난 쪽의 용이 구슬을 떨어뜨렸다고 해요.', 'Said to be built by the Han scientist Zhang Heng in 132 AD. Of the eight dragons around the jar, the one facing the quake dropped its ball.'],
    armillary: ['여러 개의 고리가 하늘의 적도와 황도, 지평선을 나타내요. 별과 해, 달의 위치를 재어 달력을 만드는 데 썼어요.', 'Its rings stand for the celestial equator, the ecliptic and the horizon. Astronomers used it to measure the stars, sun and moon for the calendar.'],
    seal: ['황제의 명령서에 찍던 도장이에요. 진시황 때부터 옥으로 만든 도장은 황제만 쓸 수 있었고, 나라를 다스릴 권리를 뜻했어요.', 'Stamped on imperial decrees. From the First Emperor on, only the emperor could use a jade seal; it stood for the right to rule.'],
    crown: ['명나라 황후가 큰 의식 때 쓰던 관이에요. 물총새 깃털로 낸 푸른빛 위에 금 봉황과 진주, 보석을 달아 화려하게 꾸몄어요.', 'Worn by Ming empresses at grand ceremonies, decorated with kingfisher-feather blue, gold phoenixes, pearls and gems.'],
    throne: ['자금성 태화전의 황제 자리처럼 금칠한 의자 곳곳에 용을 새겼어요. 황제는 이 자리에서 즉위식과 큰 의식을 치렀어요.', 'Like the throne in the Hall of Supreme Harmony, its gilded frame is carved with dragons. Emperors held coronations and great ceremonies here.'],
    t: ['1974년 우물을 파던 농부들이 처음 발견했어요. 8,000점이 넘는 병사와 말이 실제 군대처럼 줄지어 서 있고, 원래는 알록달록하게 색이 칠해져 있었어요.', 'Discovered by farmers digging a well in 1974. Over 8,000 soldiers and horses stand in battle formation, and they were once brightly painted.'],
  };
  const GAL_MORE_5 = {
    zun: ['약 3,000년 전 상나라 때 만든 그릇으로, 양 네 마리의 머리와 몸이 그릇과 한 덩어리로 부어 만들어졌어요. 고대 중국 청동 주조 기술의 걸작으로 꼽혀요.', 'Cast about 3,000 years ago in the Shang dynasty, with the four rams formed in one piece with the vessel. It is counted among the masterpieces of ancient Chinese bronze casting.'],
    bronzetree: ['원래는 높이가 약 4m에 이르는 거대한 청동 나무로, 아홉 개의 가지에 새가 앉아 있어요. 해가 쉬어 가는 신화 속 나무를 나타낸 것으로 보기도 해요.', 'The original stands nearly 4 m tall, with birds on its nine branches. Some think it shows a mythical tree where the suns rested.'],
    goldmask: ['금박을 두드려 얼굴 모양에 맞춰 붙였어요. 제사를 이끄는 신분 높은 사람이나 신을 나타냈을 것으로 여겨져요.', 'The gold foil was hammered to fit the face. It may represent a high-ranking priest or a deity.'],
    jadesuit: ['옥이 몸을 썩지 않게 지켜 준다고 믿어 왕과 왕족을 이 옷에 입혀 묻었어요. 한 벌에 옥 조각이 2,000개 넘게 들어가고, 만드는 데 여러 해가 걸렸다고 해요.', 'Jade was believed to keep the body from decay, so royals were buried in these suits. One suit used over 2,000 pieces and took years to make.'],
    sword: ['춘추시대 남쪽 나라들은 뛰어난 칼 만드는 솜씨로 이름났어요. 2,000년 넘게 땅속에 있었던 검 가운데에는 지금도 날이 날카로운 것이 있어요.', 'The southern states of the Spring and Autumn period were famed for swordmaking. Some swords buried for over 2,000 years are still sharp.'],
    jadedragon: ['중국에서 가장 오래된 용 모양 가운데 하나로, 돼지를 닮은 얼굴 때문에 ‘저룡’이라고도 불러요. 용을 받들어 온 전통이 아주 오래되었음을 보여 줘요.', 'One of the oldest dragon forms in China, also called a “pig-dragon” for its snout. It shows how ancient the reverence for dragons is.'],
    guqin: ['3,000년이 넘는 역사를 가진 악기로, 공자도 즐겨 연주했다고 전해져요. 판 위의 자개 점(휘)은 음의 자리를 알려 줘요.', 'It has over 3,000 years of history, and Confucius is said to have played it. The mother-of-pearl dots mark where the notes are.'],
    ivoryball: ['하나의 덩어리를 작은 구멍으로 파고 들어가 안쪽 공을 한 겹씩 깎아 냈어요. 청나라 광저우 장인들의 솜씨가 특히 유명했어요. 이 전시품은 상아가 아닌 뼈 색 재료로 만든 모형이에요.', 'Carved from a single block through small holes, one layer at a time. Qing-dynasty Guangzhou carvers were especially famous. This display is a replica in bone-white material, not ivory.'],
  };
  Object.assign(GAL_MORE, GAL_MORE_5);
  const MORE_ALIAS = { bigvase: 'bw', bigding: 'ding', bigcompass: 'compass', thor: 't' };
  // 9개 언어로 늘리기 (순서 = LANGS: ko, en, ja, zh-CN, zh-TW, es, fr, de, vi). 번역 표: starlight-theme5-gallery-i18n.js
  try {
    const X = GAL_I18N || {};
    for (const [k, v] of Object.entries(X.info || {})) if (GAL_INFO[k] && GAL_INFO[k].length === 3 && v.length === 6) GAL_INFO[k].push(...v);
    for (const [k, v] of Object.entries(X.more || {})) if (GAL_MORE[k] && GAL_MORE[k].length === 2 && v.length === 7) GAL_MORE[k].push(...v);
    for (const [n, v] of Object.entries(X.floors || {})) { const f = GAL_FLOORS[+n]; if (f && f.name.length === 3 && v.length === 6) f.name.push(...v); }
    if (X.msg && X.msg.arrive && GAL_MSG.arrive.length === 3) GAL_MSG.arrive.push(...X.msg.arrive.map((s) => (n, nm) => s.split('{n}').join(n).split('{nm}').join(nm)));
    if (X.msg && X.msg.down1 && GAL_MSG.down1.length === 3) GAL_MSG.down1.push(...X.msg.down1);
  } catch (e) { console.warn('[theme5] gallery i18n', e); }
  const ZOOM = { on: false, scene: null, cam: null, piv: null, el: null, ry: 0, auto: 0.35, drag: null, made: [] };
  LANG_REDRAW.push(() => { for (const f of GAL.lr || []) f(); });
  function galTitle(key) { const tt = GAL_INFO[key]; if (!tt) return ['', '']; const s = tt[langIdx()] || tt[1], i = s.indexOf(':'); const up = (x) => x.charAt(0).toUpperCase() + x.slice(1); return i > 0 && i < 40 ? [s.slice(0, i).trim(), up(s.slice(i + 1).trim())] : [s.split(/[,.]/)[0].trim(), s]; }
  const ZOOM_TX = [['👆 유물을 끌어서 돌려 보기', '✕ 또는 Esc로 닫기'], ['👆 Drag to rotate', '✕ or Esc to close'], ['👆 ドラッグで回転', '✕ / Esc で閉じる'], ['👆 拖动旋转查看', '点 ✕ 或按 Esc 关闭'], ['👆 拖曳旋轉查看', '點 ✕ 或按 Esc 關閉'], ['👆 Arrastra para girar', '✕ o Esc para cerrar'], ['👆 Faites glisser pour tourner', '✕ ou Échap pour fermer'], ['👆 Zum Drehen ziehen', '✕ oder Esc zum Schließen'], ['👆 Kéo để xoay', '✕ hoặc Esc để đóng']];
  const PLAQUE_HINT = ['🔍 누르면 자세히 볼 수 있어요', '🔍 Tap to read more', '🔍 押すと詳しく見られます', '🔍 点击查看详情', '🔍 點擊查看詳情', '🔍 Toca para saber más', '🔍 Touchez pour en savoir plus', '🔍 Tippen für mehr', '🔍 Chạm để xem thêm'];
  const zoomTxt = () => ZOOM_TX[langIdx()] || ZOOM_TX[1];
  function galPlaqueTex(key) {
    return canvasTexHi(512, 300, (g) => {
      const [ti] = galTitle(key), hint = PLAQUE_HINT[langIdx()] || PLAQUE_HINT[1];
      const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#4a1810'); gr.addColorStop(1, '#2a0c08'); g.fillStyle = gr; g.fillRect(0, 0, 512, 300);
      g.strokeStyle = '#d9a84a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 284); g.lineWidth = 3; g.strokeRect(24, 24, 464, 252);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe2a0';
      const fit = (s, max, f0, f1) => { let fs = f0; do { g.font = `700 ${fs}px ${fst()}`; if (g.measureText(s).width <= max) return fs; fs -= 2; } while (fs >= f1); return 0; };
      let fs = fit(ti, 440, 50, 32);
      if (fs) g.fillText(ti, 256, 125);
      else { const mid = ti.length / 2; let cut = ti.lastIndexOf(' ', mid); if (cut < 4) cut = ti.indexOf(' ', mid); if (cut < 0) cut = Math.round(mid); const a = ti.slice(0, cut).trim(), b = ti.slice(cut).trim(); fs = Math.min(fit(a, 440, 40, 22) || 22, fit(b, 440, 40, 22) || 22); g.font = `700 ${fs}px ${fst()}`; g.fillText(a, 256, 100); g.fillText(b, 256, 100 + fs * 1.15); }
      g.fillStyle = '#e8c88a'; g.font = `600 26px ${fst()}`; g.fillText(hint, 256, 236);
    });
  }
  // 설명판: 금 기둥 + 비스듬히 누운 옻칠 판 (판 쪽이 보는 사람 쪽 = +z)
  function galPlaque(key, GM) {
    const g = new T.Group(), tx = galPlaqueTex(key); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; (GAL.lr || (GAL.lr = [])).push(() => tx.userData.redraw());
    const post = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.56, 12), GM.gold); post.position.y = 0.28; g.add(post);
    const ft = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.05, 14), GM.gold); ft.position.y = 0.025; g.add(ft);
    const bd = new T.Group(); bd.position.set(0, 0.66, 0); bd.rotation.x = -0.95; g.add(bd);
    const back = new T.Mesh(new T.BoxGeometry(0.86, 0.52, 0.04), GM.wood); back.position.z = -0.022; bd.add(back); const rim = new T.Mesh(new T.BoxGeometry(0.9, 0.56, 0.02), GM.gold); rim.position.z = -0.045; bd.add(rim);
    const face = new T.Mesh(new T.PlaneGeometry(0.82, 0.48), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })); face.position.z = 0.004; face.userData.keep = 1; bd.add(face); // 판에서 2mm → 6mm (깜빡임)
    const hit = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.7), M.hit); hit.position.y = 0.5; g.add(hit); g.userData.hit = hit;
    return g;
  }
  function zoomEscKey(e) { if (ZOOM.on && (e.key === 'Escape' || e.key === 'Esc')) galZoomClose(); }
  function zoomUI() {
    if (ZOOM.el) return ZOOM.el;
    const el = document.createElement('div'); el.id = 't5Zoom';
    el.innerHTML = '<style>#t5Zoom{position:fixed;inset:0;z-index:2147483000;display:none;touch-action:none;cursor:grab;font-family:var(--t5f,serif)}#t5Zoom:before{content:"";position:absolute;left:0;right:0;bottom:0;height:52vh;background:linear-gradient(180deg,rgba(14,5,4,0),rgba(14,5,4,.88) 38%,#0e0504 70%);pointer-events:none}#t5Zoom .zp{position:absolute;left:50%;bottom:max(16px,3vh);transform:translateX(-50%);width:min(620px,92vw);max-height:42vh;overflow:auto;cursor:auto;background:linear-gradient(180deg,#3c140d,#1c0806);border:1.5px solid #d9a84a;border-radius:18px;padding:18px 20px 14px;color:#f6e7c8;box-shadow:0 18px 50px rgba(0,0,0,.7),inset 0 0 0 4px rgba(217,168,74,.14);font-family:var(--t5f,serif)}#t5Zoom .zt{font-size:23px;font-weight:700;color:#ffd98a;margin:0 44px 10px 0;line-height:1.35;letter-spacing:.02em}#t5Zoom .zt:after{content:"";display:block;width:64px;height:2px;margin-top:9px;background:linear-gradient(90deg,#d9a84a,rgba(217,168,74,0))}#t5Zoom .zd{font-size:16.5px;line-height:1.8;word-break:keep-all;white-space:pre-line;font-weight:500}#t5Zoom .zh{font-size:12px;opacity:.6;margin-top:12px}#t5Zoom .zx{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid #d9a84a;background:radial-gradient(circle at 35% 30%,#7a2418,#3a0e08);color:#ffe6a0;font-size:16px;cursor:pointer;font-family:system-ui,sans-serif}#t5Zoom .zb{display:none}</style><div class="zp"><button class="zx" aria-label="close">✕</button><div class="zt"></div><div class="zd"></div><div class="zh"></div></div>';
    document.body.append(el);
    const stop = (e) => e.stopPropagation();
    for (const ev of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'wheel', 'mousedown', 'mouseup']) el.addEventListener(ev, stop);
    el.querySelector('.zx').addEventListener('click', () => galZoomClose());
    el.addEventListener('pointerdown', (e) => { if (e.target.closest('.zp')) return; ZOOM.drag = { x: e.clientX, ry: ZOOM.ry }; try { el.setPointerCapture(e.pointerId); } catch (er) { void er; } });
    el.addEventListener('pointermove', (e) => { if (ZOOM.drag) { ZOOM.ry = ZOOM.drag.ry + (e.clientX - ZOOM.drag.x) * 0.012; ZOOM.auto = 0; } });
    el.addEventListener('pointerup', () => { ZOOM.drag = null; });
    window.addEventListener('keydown', zoomEscKey, true);
    return (ZOOM.el = el);
  }
  // 확대해서 볼 유물을 새로 만듦 (Tripo · 코드 모양 · 그림 · 병마용)
  async function zoomObj(item) {
    const GM = galMats(), R = gRand(77), CEN = { bigvase: 'a:bwvase', bigding: 'a:ding', bigcompass: 'a:sinan', chariot: 'a:chariot', throne: 'a:throne', bigseal: 'seal' };
    item = CEN[item] || item;
    const [ty, sub] = item.includes(':') ? item.split(':') : [item, ''];
    const own = (o) => { o.traverse((k) => { if (k.isMesh && k.material && k.material.map && k.userData.ownTex) ZOOM.made.push(k.material); }); return o; };
    if (ty === 'a') { const src = await galArt(sub); if (src) { const o = src.clone(true); o.traverse((k) => { if (k.isMesh) k.userData.noDispose = 1; }); return o; } const sp = ART[sub]; return sp && sp.fb ? sp.fb(GM, R) : null; }
    if (ty === 'v') return GART.vase(sub, GM, R);
    if (ty === 'p' || ty === 'h' || item === 'screen') { const wide = ty === 'h' || item === 'screen', tx = galPaint(item === 'screen' ? 'screen' : sub, 7, wide ? 1024 : 512, wide ? (item === 'screen' ? 384 : 512) : 1024, ty === 'p' ? '#2e4a5a' : null); const W = wide ? 2.0 : 0.8, H = wide ? (item === 'screen' ? 0.75 : 1.0) : 1.6; const m = new T.Mesh(new T.PlaneGeometry(W, H), tex2mat(tx, 0.35, { side: T.DoubleSide })); m.userData.ownTex = 1; ZOOM.made.push(m.material); return m; }
    if (ty === 't' || item === 'thor') { const P = await galTerra(); if (!P) return null; const keys = Object.keys(P).filter((k) => k !== 'hor').sort(), src = P[item === 'thor' ? 'hor' : keys[(+sub || 0) % keys.length]]; if (!src) return null; const m = new T.Mesh(src.geometry, src.material); m.userData.noDispose = 1; return m; }
    if (item === 'robe' || item === 'kite') { const tx = item === 'robe' ? galRobeTex() : galKiteTex(); const m = new T.Mesh(new T.PlaneGeometry(item === 'robe' ? 1.6 : 1.6, item === 'robe' ? 1.6 : 1.2), tex2mat(tx, 0.3, { alphaTest: 0.5, side: T.DoubleSide })); ZOOM.made.push(m.material); return m; }
    if (item === 'ding2') return GART.ding(GM, R, true);
    if (item === 'lantern') return GART.lantern(GM);
    const f = GART[item]; return f ? f(GM, R) : null;
  }
  function galZoomOpen(item, key) {
    if (!GAL.cur) return;
    const el = zoomUI(), [ti, de] = galTitle(key), tz = zoomTxt();
    const mo = GAL_MORE[key] || GAL_MORE[MORE_ALIAS[key]], more = mo ? mo[langIdx()] || mo[1] : '';
    el.querySelector('.zt').textContent = ti; el.querySelector('.zd').textContent = (de || ti) + (more ? '\n\n' + more : ''); el.querySelector('.zh').textContent = tz[0] + ' · ' + tz[1];
    if (!ZOOM.scene) {
      const s = new T.Scene(); s.background = new T.Color(0x150b09);
      s.add(new T.HemisphereLight(0xfff0d8, 0x2a1a10, 1.3)); const d1 = new T.DirectionalLight(0xfff2dc, 2.4); d1.position.set(2, 3.5, 4); s.add(d1); const d2 = new T.DirectionalLight(0xffc880, 1.0); d2.position.set(-3, 2, -3); s.add(d2);
      const ped = new T.Mesh(new T.CylinderGeometry(1.05, 1.15, 0.14, 40), new T.MeshStandardMaterial({ color: 0x5a1a10, roughness: 0.45, metalness: 0.2 })); ped.position.y = -0.87; s.add(ped);
      const rim = new T.Mesh(new T.TorusGeometry(1.08, 0.025, 8, 60), new T.MeshStandardMaterial({ color: 0xd9a84a, metalness: 0.9, roughness: 0.3 })); rim.rotation.x = Math.PI / 2; rim.position.y = -0.8; s.add(rim);
      ZOOM.scene = s; ZOOM.cam = new T.PerspectiveCamera(38, 1, 0.05, 50);
    }
    ZOOM.scene.environment = scene.environment;
    if (ZOOM.piv) { ZOOM.scene.remove(ZOOM.piv); zoomFree(); }
    const piv = new T.Group(); ZOOM.piv = piv; ZOOM.scene.add(piv); ZOOM.ry = -0.5; ZOOM.auto = 0.35;
    ZOOM.on = true; el.style.display = 'block';
    zoomObj(item).then((o) => {
      if (!o || ZOOM.piv !== piv) return;
      o.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()), s = 1.4 / Math.max(sz.y, sz.x * 0.72, sz.z * 0.72, 1e-3);
      o.scale.multiplyScalar(s); o.position.set(-(bb.min.x + bb.max.x) / 2 * s, -0.8 - bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s); piv.add(o);
    });
  }
  function zoomFree() {
    if (ZOOM.piv) ZOOM.piv.traverse((k) => { if (k.isMesh && !k.userData.noDispose) k.geometry?.dispose(); });
    for (const m of ZOOM.made) { m.map?.dispose(); m.dispose(); } ZOOM.made = [];
  }
  function galZoomClose() {
    ZOOM.on = false; if (ZOOM.el) ZOOM.el.style.display = 'none';
    if (ZOOM.piv) { ZOOM.scene.remove(ZOOM.piv); zoomFree(); ZOOM.piv = null; }
  }
  function zoomRender(dt) {
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight, c = ZOOM.cam, a = w / h;
    if (Math.abs(c.aspect - a) > 1e-3) { c.aspect = a; c.fov = a < 0.8 ? 52 : 38; c.updateProjectionMatrix(); }
    // 아래 설명 상자를 피해 유물은 화면 위쪽 가운데에
    const dist = a < 0.8 ? 5.0 : 4.1; c.position.set(0, 0.5, dist); c.lookAt(0, -0.75, 0);
    if (!ZOOM.drag) ZOOM.ry += ZOOM.auto * dt; if (ZOOM.piv) ZOOM.piv.rotation.y = ZOOM.ry;
    renderer.render(ZOOM.scene, c);
  }
  // 같은 재질끼리 한 덩어리로 (그리기 호출 줄이기). 누르는 상자(M.hit) · 여러 재질 · 인스턴스 · 유리는 그대로
  function galMerge(root) {
    root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(root.matrixWorld).invert(), byM = new Map(), kill = [], m4 = new T.Matrix4();
    root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.keep || o.material === M.hit || Array.isArray(o.material) || o.material.transparent) return; if (!byM.has(o.material)) byM.set(o.material, []); byM.get(o.material).push(o); });
    for (const [mat, arr] of byM) {
      if (arr.length < 2) continue;
      const P = [], N = [], U = [];
      for (const o of arr) {
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); m4.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(m4);
        const pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
        for (let i = 0; i < pa.count; i++) { P.push(pa.getX(i), pa.getY(i), pa.getZ(i)); N.push(na ? na.getX(i) : 0, na ? na.getY(i) : 1, na ? na.getZ(i) : 0); U.push(ua ? ua.getX(i) : 0, ua ? ua.getY(i) : 0); }
        g.dispose(); kill.push(o);
      }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      const mm = new T.Mesh(bg, mat); mm.receiveShadow = true; root.add(mm);
    }
    const geos = new Set(); for (const o of kill) { o.parent.remove(o); geos.add(o.geometry); } for (const g of geos) g.dispose();
  }
  function galBuild(n) {
    const L = GAL.TI[n - 1], FD = GAL_FLOORS[n], GM = galMats(), R = gRand(n * 7919);
    const w = L.w, d = L.d, fy = L.y0 + 0.3, ch = L.h - 1.28, hx = w / 2 - 0.06, hz = d / 2 - 0.06;
    const grp = new T.Group(); grp.name = 't5-gallery-' + n; grp.position.set(0, fy, GAL.lz); FG.add(grp); GAL.grp = grp;
    const add = (geo, mat, x, y, z, par = grp, ry = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; par.add(m); return m; };
    const pick = (mesh, o) => { const pe = { mesh, fl: n, ...o }; pickables.push(pe); GAL.picks.push(pe); };
    // 바닥(금전: 짙은 네모 벽돌) · 천장(우물반자) · 벽(아래 붉은 옻칠 · 회벽 · 위 청록 띠)
    const ftx = canvasTexHi(256, 256, (g) => { g.fillStyle = '#1e1a17'; g.fillRect(0, 0, 256, 256); const R0 = gRand(17); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 2, y = j * 128 + 2, gr = g.createLinearGradient(x, y, x + 124, y + 124); gr.addColorStop(0, (i + j) % 2 ? '#3a342d' : '#332e28'); gr.addColorStop(1, (i + j) % 2 ? '#2c2722' : '#27231f'); g.fillStyle = gr; g.fillRect(x, y, 124, 124); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(255,240,220,.035)'; g.lineWidth = 1; g.beginPath(); let px = x + R0() * 124, py = y; g.moveTo(px, py); for (let q = 0; q < 5; q++) { px += (R0() - 0.5) * 40; py += 25; g.lineTo(Math.max(x, Math.min(x + 124, px)), Math.min(y + 124, py)); } g.stroke(); } } }, 2, w / 1.6, d / 1.6);
    add(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: ftx, roughness: 0.62, metalness: 0.05 }), 0, 0, 0).rotation.x = -Math.PI / 2;
    const ctx = cofferTex(); ctx.repeat.set(w / 3.2, d / 3.2); add(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: ctx, roughness: 0.7, emissive: 0x2a1a10, emissiveIntensity: 0.35 }), 0, ch, 0).rotation.x = Math.PI / 2;
    const wtx = canvasTexHi(64, 256, (g) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#8e2418'; g.fillRect(0, 200, 64, 56); g.fillStyle = '#d9a84a'; g.fillRect(0, 198, 64, 3); g.fillStyle = '#1f5a4c'; g.fillRect(0, 0, 64, 22); g.fillStyle = '#d9a84a'; g.fillRect(0, 22, 64, 3); });
    for (const [x, z, ry, len] of [[0, -hz, 0, w], [0, hz, Math.PI, w], [-hx, 0, Math.PI / 2, d], [hx, 0, -Math.PI / 2, d]]) { const t = wtx.clone(); t.needsUpdate = true; t.repeat.set(Math.round(len / 1.2), 1); add(new T.PlaneGeometry(len, ch), new T.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0x1a1008, emissiveIntensity: 0.3 }), x, ch / 2, z, grp, ry); }
    // 칸 나누기: 벽마다 일정한 폭 · 모서리 1m 비움 · 남쪽 벽 가운데는 승강기
    const bh = Math.min(2.75, ch - 0.25), BW = n === 3 || n === 4 ? 3.8 : n >= 6 ? 2.8 : 3.1, LW = 1.3, LH = Math.min(2.4, ch - 0.95), LIFT = 2 * (LW + 0.35) + 0.2, slots = [];
    const run = (cx, cz, nx, nz, len, lift) => { const tx = -nz, tz = nx, segs = lift ? [[-len / 2 + 1.0, -LIFT / 2 - 0.25], [LIFT / 2 + 0.25, len / 2 - 1.0]] : [[-len / 2 + 1.0, len / 2 - 1.0]];
      for (const [a, b] of segs) { const k = Math.floor((b - a) / BW); if (k < 1) continue; const sp = (b - a) / k; for (let i = 0; i < k; i++) { const o = a + sp * (i + 0.5); slots.push({ x: cx + tx * o, z: cz + tz * o, ry: Math.atan2(nx, nz), bw: Math.min(sp - 0.1, 3.6) }); } } };
    run(0, -hz, 0, 1, w, false); run(-hx, 0, 1, 0, d, false); run(hx, 0, -1, 0, d, false); run(0, hz, 0, -1, w, true);
    const backTx = canvasTexHi(256, 256, (g) => { g.fillStyle = '#4a1a12'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,200,150,.045)'; g.lineWidth = 1; for (let k = -256; k < 256; k += 6) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); } g.strokeStyle = '#c9963e'; g.lineWidth = 6; g.strokeRect(14, 14, 228, 228); g.lineWidth = 2; g.strokeRect(26, 26, 204, 204); });
    const backM = new T.MeshStandardMaterial({ map: backTx, roughness: 0.5, emissive: 0x1a0604, emissiveIntensity: 0.4 });
    const placeOn = (B, obj, ped) => { if (ped) { add(new T.BoxGeometry(0.95, 0.8, 0.62), GM.wood, 0, 0.52, 0.42, B); add(new T.BoxGeometry(1.01, 0.05, 0.68), GM.gold, 0, 0.92, 0.42, B); obj.position.set(0, 0.945, 0.42); } else obj.position.set(0, 0.12, 0.42); B.add(obj); };
    const scroll = (kind, seed) => {
      const g = new T.Group(), H = Math.min(2.1, bh - 0.5), W = H * 0.5, tx = galPaint(kind, seed, 256, 512, ['#2e4a5a', '#5a3a2a', '#3a4a3a'][seed % 3]);
      const p = new T.Mesh(new T.PlaneGeometry(W, H), tex2mat(tx)); p.userData.keep = 1; g.add(p);
      for (const y of [H / 2, -H / 2]) { const r = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, W + 0.12, 10), GM.wood); r.rotation.z = Math.PI / 2; r.position.set(0, y, 0.02); g.add(r); }
      for (const s of [-1, 1]) { const k = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.04, 10), GM.gold); k.rotation.z = Math.PI / 2; k.position.set(s * (W / 2 + 0.08), -H / 2, 0.02); g.add(k); }
      const cord = new T.Mesh(new T.BoxGeometry(0.01, 0.22, 0.01), GM.gold); cord.position.set(0, H / 2 + 0.12, 0.01); g.add(cord); return g;
    };
    const framed = (kind, seed, bw) => {
      const g = new T.Group(), W = Math.min(2.3, bw - 0.6), H = W * 0.5, p = new T.Mesh(new T.PlaneGeometry(W, H), tex2mat(galPaint(kind, seed, 512, 256, null))); p.userData.keep = 1; g.add(p);
      for (const [x, y, w2, h2] of [[0, H / 2 + 0.04, W + 0.16, 0.08], [0, -H / 2 - 0.04, W + 0.16, 0.08], [-W / 2 - 0.04, 0, 0.08, H], [W / 2 + 0.04, 0, 0.08, H]]) { const b = new T.Mesh(new T.BoxGeometry(w2, h2, 0.06), GM.wood); b.position.set(x, y, 0.02); g.add(b); }
      return g;
    };
    const cutout = (tx, W, H) => { const m = new T.Mesh(new T.PlaneGeometry(W, H), tex2mat(tx, 0.3, { alphaTest: 0.5, side: T.DoubleSide })); m.userData.keep = 1; return m; };
    const terraPut = (B, idx, big, hmax) => { const n0 = n; galTerra().then((P) => {
      if (!P || GAL.cur !== n0 || !B.parent) return; const keys = Object.keys(P).filter((k) => k !== 'hor').sort(), src = P[big ? 'hor' : keys[idx % keys.length]]; if (!src) return;
      const m = new T.Mesh(src.geometry, src.material); m.userData.noDispose = true; src.geometry.computeBoundingBox(); const bb = src.geometry.boundingBox, s = hmax / (bb.max.y - bb.min.y);
      m.scale.setScalar(s); m.position.set(-(bb.min.x + bb.max.x) / 2 * s, -bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s); const piv = new T.Group(); piv.add(m); piv.position.set(0, 0.12, big ? 0 : 0.42); piv.rotation.y = GAL.terraRY || 0; B.add(piv); }); };
    slots.forEach((s, i) => {
      const B = new T.Group(); B.position.set(s.x, 0, s.z); B.rotation.y = s.ry; grp.add(B); const W2 = s.bw;
      add(new T.PlaneGeometry(W2 - 0.2, bh), backM, 0, bh / 2, 0.03, B);
      for (const sx of [-1, 1]) { add(new T.BoxGeometry(0.18, bh, 0.18), GM.red, sx * (W2 / 2 - 0.09), bh / 2, 0.3, B); add(new T.BoxGeometry(0.24, 0.14, 0.24), GM.gold, sx * (W2 / 2 - 0.09), 0.07, 0.3, B); }
      add(new T.BoxGeometry(W2, 0.16, 0.5), GM.gold, 0, bh + 0.08, 0.25, B); add(new T.BoxGeometry(W2 - 0.4, 0.03, 0.06), GM.lamp, 0, bh - 0.02, 0.44, B);
      add(new T.BoxGeometry(W2 - 0.2, 0.12, 0.8), GM.wood, 0, 0.06, 0.4, B);
      const key = FD.items[i % FD.items.length], [ty, sub] = key.includes(':') ? key.split(':') : [key, ''], seed = n * 100 + i;
      const ik = ty === 'p' || ty === 'h' || ty === 'v' ? sub : ty === 't' ? 't' : ty === 'a' ? (ART[sub].info || sub) : key;
      if (ty === 'a') { const sp = ART[sub], fb = sp.fb ? sp.fb(GM, R) : new T.Group(); if (sp.ped === 2) { add(new T.BoxGeometry(Math.min(2.4, W2 - 0.5), 0.5, 0.8), GM.wood, 0, 0.37, 0.45, B); add(new T.BoxGeometry(Math.min(2.46, W2 - 0.44), 0.05, 0.86), GM.gold, 0, 0.645, 0.45, B); fb.position.set(0, 0.67, 0.45); B.add(fb); } else if (sp.ped) placeOn(B, fb, true); else { fb.position.set(0, 0.12, 0.42); B.add(fb); } galArtSwap(fb, sub, sp.h, sp.w || 0.9, sp.ry || 0, n); }
      else if (ty === 'p') { const o = scroll(sub, seed); o.position.set(0, 0.12 + (bh - 0.12) / 2, 0.07); B.add(o); }
      else if (ty === 'h') { const o = framed(sub, seed, W2); o.position.set(0, bh * 0.56, 0.07); B.add(o); }
      else if (ty === 'v') placeOn(B, GART.vase(sub, GM, R), true);
      else if (ty === 't') terraPut(B, +sub + Math.floor(i / FD.items.length), false, Math.min(2.0, bh - 0.4));
      else if (key === 'robe') { const o = cutout(galRobeTex(), 1.9, 1.9); o.position.set(0, 0.2 + Math.min(1.9, bh - 0.3) / 2 + 0.05, 0.1); B.add(o); add(new T.CylinderGeometry(0.03, 0.03, 2.2, 10), GM.wood, 0, o.position.y + 0.95 * 0.84, 0.12, B).rotation.z = Math.PI / 2; }
      else if (key === 'kite') { const o = cutout(galKiteTex(), 1.6, 1.2); o.position.set(0, bh * 0.58, 0.12); B.add(o); }
      else if (key === 'lantern') { const o = GART.lantern(GM); o.scale.setScalar(1.25); o.position.set(0, bh - 1.05, 0.45); B.add(o); }
      else { const f = key === 'ding2' ? (a, b) => GART.ding(a, b, true) : GART[key]; if (f) { const o = f(GM, R); if (key === 'bells') { o.position.set(0, 0.12, 0.42); B.add(o); } else placeOn(B, o, true); } }
      pick(add(new T.BoxGeometry(W2, bh, 1.0), M.hit, 0, bh / 2, 0.5, B), { kind: 'exhibit', key: ik, item: key });
      { const pq = galPlaque(ik, GM); pq.position.set(0, 0, 1.2); B.add(pq); pick(pq.userData.hit, { kind: 'exhibit', key: ik, item: key }); }
    });
    // 가운데 큰 유물 (유리 진열장)
    const glassCase = (sz, hh, obj, ped = 0.9) => { const g = new T.Group(); add(new T.BoxGeometry(sz + 0.3, ped, sz + 0.3), GM.wood, 0, ped / 2, 0, g); add(new T.BoxGeometry(sz + 0.36, 0.06, sz + 0.36), GM.gold, 0, ped, 0, g);
      const gl = add(new T.BoxGeometry(sz, hh, sz), GM.glass, 0, ped + hh / 2 + 0.03, 0, g); gl.renderOrder = 4;
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new T.BoxGeometry(0.05, hh, 0.05), GM.gold, x * sz / 2, ped + hh / 2 + 0.03, z * sz / 2, g);
      add(new T.BoxGeometry(sz + 0.06, 0.05, sz + 0.06), GM.gold, 0, ped + hh + 0.05, 0, g); obj.position.y = ped + 0.03; g.add(obj); return g; };
    const C = new T.Group(); grp.add(C); let cr = 1.2;
    const cen = FD.center, top = ch - 0.2;
    if (cen === 'screen') {
      const H = Math.min(2.2, ch - 0.6), PW = 0.8, tx = galPaint('screen', n * 31, 1024, 384, null), pm = tex2mat(tx, 0.3), back = new T.MeshStandardMaterial({ color: 0x6a1a12, roughness: 0.5, emissive: 0x200604, emissiveIntensity: 0.4 });
      for (let k = 0; k < 6; k++) {
        const P = new T.Group(); P.position.set((k - 2.5) * PW * 0.94, 0.1 + H / 2, k % 2 ? -0.12 : 0.12); P.rotation.y = k % 2 ? 0.32 : -0.32; C.add(P);
        const pg = new T.PlaneGeometry(PW, H), ua = pg.attributes.uv; for (let i = 0; i < ua.count; i++) ua.setX(i, (k + ua.getX(i)) / 6); const f = new T.Mesh(pg, pm); f.userData.keep = 1; f.position.z = 0.025; P.add(f);
        const b = new T.Mesh(new T.PlaneGeometry(PW, H), back); b.rotation.y = Math.PI; b.position.z = -0.025; P.add(b);
        for (const y of [H / 2 + 0.04, -H / 2 - 0.04]) { const r = new T.Mesh(new T.BoxGeometry(PW + 0.04, 0.08, 0.07), GM.wood); r.position.y = y; P.add(r); }
        for (const x of [-PW / 2, PW / 2]) { const r = new T.Mesh(new T.BoxGeometry(0.05, H, 0.07), GM.gold); r.position.x = x; P.add(r); }
        const ft = new T.Mesh(new T.BoxGeometry(0.1, 0.1, 0.4), GM.wood); ft.position.set(0, -H / 2 - 0.05, 0); P.add(ft);
      }
      cr = 2.6;
    } else if (cen === 'bigvase') { const v = GART.vase('bw', GM, R); v.scale.setScalar(1.75); const hh = Math.min(1.9, top - 0.95); C.add(glassCase(1.3, hh, v)); galArtSwap(v, 'bwvase', Math.min(1.7, hh - 0.1), 1.15, 0, n); cr = 1.0; }
    else if (cen === 'bigding') { const v = GART.ding(GM, R); v.scale.setScalar(2.0); const hh = Math.min(1.6, top - 0.95); C.add(glassCase(1.6, hh, v, 0.6)); galArtSwap(v, 'ding', Math.min(1.4, hh - 0.1), 1.45, 0, n); cr = 1.2; }
    else if (cen === 'chariot') { add(new T.BoxGeometry(3.6, 0.25, 1.9), GM.wood, 0, 0.125, 0, C); add(new T.BoxGeometry(3.7, 0.04, 2.0), GM.gold, 0, 0.25, 0, C); const fb = new T.Group(); fb.position.y = 0.27; C.add(fb); galArtSwap(fb, 'chariot', Math.min(1.6, top - 0.5), 3.4, Math.PI / 2, n); cr = 2.0; }
    else if (cen === 'throne') { add(new T.BoxGeometry(2.8, 0.3, 2.4), GM.woodR, 0, 0.15, 0, C); add(new T.BoxGeometry(2.9, 0.05, 2.5), GM.gold, 0, 0.32, 0, C); const fb = new T.Group(); fb.position.y = 0.345; C.add(fb); galArtSwap(fb, 'throne', Math.min(2.0, top - 0.6), 2.2, 0, n); cr = 1.5; }
    else if (cen === 'thor') { add(new T.BoxGeometry(3.2, 0.25, 1.6), GM.wood, 0, 0.125, 0, C); add(new T.BoxGeometry(3.3, 0.04, 1.7), GM.gold, 0, 0.25, 0, C); const B2 = new T.Group(); B2.position.y = 0.13; B2.rotation.y = Math.PI / 2; C.add(B2); terraPut(B2, 0, true, 1.75); cr = 1.9; }
    else if (cen === 'bigcompass') { add(new T.BoxGeometry(1.7, 0.8, 1.7), GM.woodR, 0, 0.4, 0, C); add(new T.BoxGeometry(1.8, 0.05, 1.8), GM.gold, 0, 0.82, 0, C); const v = GART.compass(GM); v.scale.setScalar(2.4); v.position.y = 0.845; C.add(v); galArtSwap(v, 'sinan', 0.8, 1.6, 0, n); cr = 1.3; }
    else if (cen === 'bigseal') { const v = GART.seal(GM); v.scale.setScalar(3.0); C.add(glassCase(1.1, Math.min(1.1, top - 0.95), v)); cr = 0.9; }
    pick(add(new T.BoxGeometry(cr * 2, Math.min(2.4, ch), cr * 2), M.hit, 0, 1.2, 0, C), { kind: 'exhibit', key: cen, item: cen });
    { const pq = galPlaque(cen, GM); pq.position.set(cr * 0.55, 0, cr + 0.55); C.add(pq); pick(pq.userData.hit, { kind: 'exhibit', key: cen, item: cen }); }
    GAL.circ = [[0, 0, cr]];
    // 네 모서리 천장 궁등
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = GART.lantern(GM); l.scale.setScalar(0.8); l.position.set(sx * (hx - 0.55), ch - 0.75, sz * (hz - 0.55)); grp.add(l); }
    // 승강기 (남쪽 벽 가운데, 2026-12-12 고급화): 금 · 청동 부조 문 + 층 표시 메달 + 부름 단추 · 누르면 승강기에 탐
    { const E = new T.Group(); E.position.set(0, 0, hz); E.rotation.y = Math.PI; grp.add(E);
      const P = liftPortal(GM, { w: LW, h: LH, d: 0.55, floor: n, only: n >= 7 ? -1 : 0, lr: GAL.lr || (GAL.lr = []), roof: ch - LH > 1.5 });
      E.add(P.g); GAL.pU = P;
      const hh = Math.min(ch - 0.1, P.H + 0.8); pick(add(new T.BoxGeometry(P.hw * 2, hh, P.D + 0.8), M.hit, 0, hh / 2, (P.D + 0.8) / 2, E), { kind: 'lift', dir: 0 });
    }
    galMerge(grp);
  }
  function galDispose() {
    if (ZOOM.on) galZoomClose();
    if (!GAL.grp) return;
    GAL.grp.traverse((o) => {
      if (o.isSprite) { o.material.dispose(); return; }
      if (!o.isMesh) return; if (!o.userData.noDispose) o.geometry?.dispose();
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || m === M.hit || m.userData.shared) continue; m.map?.dispose(); m.dispose(); }
    });
    GAL.grp.parent?.remove(GAL.grp); GAL.grp = null; GAL.sparks = [];
    for (const pe of GAL.picks) { const i = pickables.indexOf(pe); if (i >= 0) pickables.splice(i, 1); }
    GAL.picks = []; GAL.circ = []; GAL.pU = null;
    for (const k in GAL.art) GAL.art[k].then((sc) => sc && sc.userData.kill && sc.userData.kill());
    GAL.art = {}; GAL.artGen++; GAL.lr = [];
  }
  function galLights(n) {
    const a = lights.in1, b = lights.in2; if (!a || !b) return; if (!GAL.l0) GAL.l0 = [a.position.clone(), b.position.clone()];
    if (!n) { a.position.copy(GAL.l0[0]); b.position.copy(GAL.l0[1]); if (GAL.li0) { a.intensity = GAL.li0[0]; b.intensity = GAL.li0[1]; GAL.li0 = null; } return; }
    const L = GAL.TI[n - 1], y = L.y0 + 0.3 + (L.h - 1.28) * 0.62; a.position.set(0, y, GAL.lz - L.d / 4); b.position.set(0, y, GAL.lz + L.d / 4);
  }
  function galReset() { if (!GAL.cur && !GAL.grp) return; galDispose(); GAL.cur = 0; galLights(null); }
  function galGo(n) {
    n = Math.max(1, Math.min(7, n | 0)); if (n === (GAL.cur || 1) || !GAL.TI) return;
    galDispose();
    const li = langIdx(), j = GAL_MSG.arrive[li] ? li : 1;
    if (n === 1) {
      GAL.cur = 0; galLights(null); const [x, z] = fWorld((GAL.side || -1) * GAL_LX, FT.half + 1.8); player.x = x; player.z = z; player.y = surfaceAt(x, z); setLook(Math.PI, 0);
      notify(GAL_MSG.down1[j]);
    } else {
      const L = GAL.TI[n - 1]; GAL.cur = n; GAL.fy = L.y0 + 0.3; galBuild(n); galLights(n);
      const [x, z] = fWorld(0, GAL.lz + L.d / 2 - 1.9); player.x = x; player.z = z; player.y = LAY.FY + GAL.fy; setLook(0, 0);
      notify(GAL_MSG.arrive[j](n, GAL_FLOORS[n].name[j]));
    }
    camInit = false;
  }
  function galBlocked(lx, lz, y, forCam, r) {
    const L = GAL.TI[GAL.cur - 1], hx = L.w / 2 - 0.06, hz = L.d / 2 - 0.06, zr = lz - GAL.lz, yl = y - LAY.FY;
    if (forCam) { if (yl > GAL.fy + L.h - 1.28 - 0.35 || yl < GAL.fy - 0.05) return true; if (GAL.pU && Math.abs(lx) < GAL.pU.hw + 0.3 && zr > hz - GAL.pU.D - 0.4) return true; return Math.abs(lx) > hx - 0.45 || Math.abs(zr) > hz - 0.45; }
    if (Math.abs(lx) > hx - 0.95 - r || Math.abs(zr) > hz - 0.95 - r) return true;
    for (const [cx, cz, cr] of GAL.circ) if (Math.hypot(lx - cx, zr - cz) < cr + r) return true;
    return false;
  }
  // ================= 승강기 (2026-12-12 태현님 요청): 고급 문 + 실제로 타는 연출 =================
  //   문(금 · 청동 부조)을 누르면 → 캐릭터가 문 앞으로 걸어가고 문이 열림 → 승강기 안 전체 화면(안내데스크처럼)
  //   → 안쪽 층 버튼을 눌러 이동(문 닫힘 · 흔들림 · 층 표시 · 도착 종) → 문이 열리며 그 층에 내림
  const RIDE = { on: false, busy: false, scene: null, cam: null, el: null, cd: null, ind: null, btn: null, from: 1, to: 1, shown: 1, dir: 0, bob: 0, shake: 0, tw: [], au: null, hum: null, pick: null, hover: -1, sel: 0, look: 0 };
  const RIDE_TX = {
    title: ['🛗 가실 층의 버튼을 눌러 주세요', '🛗 Press a floor button', '🛗 行きたい階のボタンを押してください', '🛗 请按下要去的楼层按钮', '🛗 請按下要去的樓層按鈕', '🛗 Pulsa el botón de una planta', '🛗 Appuyez sur le bouton d’un étage', '🛗 Drücken Sie eine Etagentaste', '🛗 Hãy bấm nút tầng muốn đến'],
    exit: ['내리기', 'Step out', '降りる', '离开电梯', '離開電梯', 'Salir', 'Sortir', 'Aussteigen', 'Ra ngoài'],
    f1: ['봉안당', 'Columbarium', '奉安堂', '灵骨堂', '靈骨堂', 'Columbario', 'Columbarium', 'Kolumbarium', 'Nhà tưởng niệm'],
    here: ['현재 층', 'You are here', '現在の階', '当前楼层', '目前樓層', 'Planta actual', 'Étage actuel', 'Aktuelle Etage', 'Tầng hiện tại'],
  };
  const rideTx = (k) => { const a = RIDE_TX[k], li = langIdx(); return a[li] || a[1]; };
  function rideFloorName(n) { if (n === 1) return rideTx('f1'); const nm = GAL_FLOORS[n]?.name || []; const li = langIdx(); return nm[li] || nm[1] || nm[0] || ''; }
  // ---------- 재질 · 그림 ----------
  let liftM = null;
  function liftMats(GM) {
    if (liftM) return liftM;
    const S = (o) => { const m = new T.MeshStandardMaterial(o); m.userData.shared = true; return m; };
    const doorTex = (side) => canvasTexHi(256, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e9c372'); gr.addColorStop(0.45, '#b98a3a'); gr.addColorStop(1, '#8a6024'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // 테두리 (도드라진 금선 + 그림자)
      const frame = (x, y, ww, hh, lw, c1, c2) => { g.lineWidth = lw; g.strokeStyle = c1; g.strokeRect(x, y, ww, hh); g.strokeStyle = c2; g.strokeRect(x + lw, y + lw, ww - lw * 2, hh - lw * 2); };
      frame(6, 6, w - 12, h - 12, 3, '#fff0c0', '#6a4410');
      // 위 창살 띠
      g.save(); g.beginPath(); g.rect(22, 22, w - 44, h * 0.2); g.clip(); g.fillStyle = '#5a1a10'; g.fillRect(22, 22, w - 44, h * 0.2); g.strokeStyle = '#e8c070'; g.lineWidth = 3;
      for (let k = -10; k < 20; k++) { g.beginPath(); g.moveTo(22 + k * 22, 22); g.lineTo(22 + k * 22 + h * 0.2, 22 + h * 0.2); g.moveTo(22 + k * 22 + h * 0.2, 22); g.lineTo(22 + k * 22, 22 + h * 0.2); g.stroke(); }
      g.restore(); frame(20, 20, w - 40, h * 0.2 + 4, 2, '#ffe6a0', '#6a4410');
      // 가운데 둥근 메달 (두 문이 닫히면 원 하나가 됨): 구름 소용돌이 + 동심원
      const cx = side < 0 ? w : 0, cy = h * 0.56, R = w * 0.62;
      g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      for (const [r, c, lw] of [[R, '#fff0c0', 5], [R - 9, '#6a4410', 3], [R * 0.74, '#ffe6a0', 3], [R * 0.5, '#6a4410', 2.5], [R * 0.32, '#fff0c0', 4]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
      g.strokeStyle = '#7a5018'; g.lineWidth = 3;
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.2, rx = cx + Math.cos(a) * R * 0.62, ry = cy + Math.sin(a) * R * 0.62; g.beginPath(); for (let t = 0; t < 1; t += 0.04) { const rr = R * 0.1 * (1 - t), aa = a + t * 9; t ? g.lineTo(rx + Math.cos(aa) * rr, ry + Math.sin(aa) * rr) : g.moveTo(rx + Math.cos(aa) * rr, ry + Math.sin(aa) * rr); } g.stroke(); }
      g.restore();
      // 아래 판 (구름 무늬)
      frame(20, h * 0.82, w - 40, h * 0.14, 2, '#ffe6a0', '#6a4410');
      g.strokeStyle = '#7a5018'; g.lineWidth = 2.5; for (let k = 0; k < 4; k++) { const x = 40 + k * (w - 80) / 3, y = h * 0.89; g.beginPath(); g.arc(x, y, 12, Math.PI, 0); g.arc(x + 14, y, 7, Math.PI, 0); g.stroke(); }
      // 빛 반사 줄
      const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,250,220,.18)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    });
    const panelTex = canvasTexHi(256, 512, (g, w, h) => {
      g.fillStyle = '#6a1a10'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(0.5, 'rgba(255,200,150,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d9a84a'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48);
      // 가운데 창살 창 (만자 대신 기하 격자)
      const x0 = 44, y0 = h * 0.18, ww = w - 88, hh = h * 0.46; g.fillStyle = '#f2dca0'; g.fillRect(x0, y0, ww, hh); g.strokeStyle = '#8a2414'; g.lineWidth = 5;
      for (let x = x0; x <= x0 + ww; x += ww / 5) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + hh); g.stroke(); } for (let y = y0; y <= y0 + hh; y += hh / 8) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + ww, y); g.stroke(); }
      g.strokeStyle = '#d9a84a'; g.lineWidth = 3; g.strokeRect(x0 - 4, y0 - 4, ww + 8, hh + 8);
      g.strokeStyle = '#d9a84a'; g.lineWidth = 2; g.strokeRect(44, h * 0.72, w - 88, h * 0.2); g.beginPath(); g.arc(w / 2, h * 0.82, 22, 0, Math.PI * 2); g.stroke();
    });
    // 승강기 바깥 옆판 전용 (위: 벽등 자리 비움 · 가운데: 창살 창 또는 부름 단추 자리)
    const sideTex = (win) => canvasTexHi(256, 512, (g, w, h) => {
      g.fillStyle = '#6a1a10'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(0.5, 'rgba(255,200,150,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d9a84a'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(24, 24, w - 48, h - 48);
      // 벽등 뒤 금빛 받침 원
      const lg = g.createRadialGradient(w / 2, h * 0.15, 4, w / 2, h * 0.15, w * 0.36); lg.addColorStop(0, 'rgba(255,214,140,.35)'); lg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h * 0.3);
      if (win) {
        const x0 = 44, y0 = h * 0.31, ww = w - 88, hh = h * 0.33; g.fillStyle = '#f2dca0'; g.fillRect(x0, y0, ww, hh); g.strokeStyle = '#8a2414'; g.lineWidth = 5;
        for (let x = x0; x <= x0 + ww + 1; x += ww / 5) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + hh); g.stroke(); } for (let y = y0; y <= y0 + hh + 1; y += hh / 6) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + ww, y); g.stroke(); }
        g.strokeStyle = '#d9a84a'; g.lineWidth = 3; g.strokeRect(x0 - 4, y0 - 4, ww + 8, hh + 8);
      }
      g.strokeStyle = '#d9a84a'; g.lineWidth = 2; g.strokeRect(44, h * 0.72, w - 88, h * 0.2); g.beginPath(); g.arc(w / 2, h * 0.82, 22, 0, Math.PI * 2); g.stroke();
    });
    const sideTexW = sideTex(true), sideTexB = sideTex(false);
    const cabTex = canvasTexHi(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe7b0'); gr.addColorStop(1, '#c99448'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(122,74,20,.55)'; g.lineWidth = 2; for (let x = 0; x <= w; x += w / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.strokeRect(10, 10, w - 20, h - 20);
    });
    const floorTex = canvasTexHi(256, 256, (g, w, h) => { g.fillStyle = '#2a1e18'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(255,235,210,${0.03 + Math.random() * 0.05})`; g.lineWidth = 1; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (Math.random() - 0.5) * 60; y += Math.random() * 40; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = '#d9a84a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16); g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.strokeRect(-46, -46, 92, 92); g.restore(); });
    liftM = {
      door: [-1, 1].map((s) => { const t = doorTex(s); return S({ map: t, color: 0xffffff, metalness: 0.72, roughness: 0.34, emissive: 0x5a3a10, emissiveMap: t, emissiveIntensity: 0.35 }); }),
      doorBack: S({ color: 0x8a6a34, metalness: 0.8, roughness: 0.4 }),
      gold: S({ color: 0xe0b45a, metalness: 0.85, roughness: 0.28, emissive: 0x5a3a08, emissiveIntensity: 0.35 }),
      goldD: S({ color: 0xa77a2a, metalness: 0.85, roughness: 0.36, emissive: 0x2a1a04, emissiveIntensity: 0.3 }),
      lacq: S({ color: 0x5a1610, roughness: 0.32, metalness: 0.05, emissive: 0x1a0402, emissiveIntensity: 0.4 }),
      panel: S({ map: panelTex, roughness: 0.4, metalness: 0.05, emissive: 0x3a1006, emissiveMap: panelTex, emissiveIntensity: 0.45 }),
      sideW: S({ map: sideTexW, roughness: 0.4, metalness: 0.05, emissive: 0x3a1006, emissiveMap: sideTexW, emissiveIntensity: 0.45 }),
      sideB: S({ map: sideTexB, roughness: 0.4, metalness: 0.05, emissive: 0x3a1006, emissiveMap: sideTexB, emissiveIntensity: 0.45 }),
      cab: S({ map: cabTex, roughness: 0.4, metalness: 0.3, emissive: 0xffc070, emissiveMap: cabTex, emissiveIntensity: 0.55, side: T.DoubleSide }),
      cabFloor: S({ map: floorTex, roughness: 0.25, metalness: 0.1 }),
      lamp: S({ color: 0xfff2cc, emissive: 0xffd890, emissiveIntensity: 1.7, roughness: 0.4 }),
      glow: S({ color: 0xffe0a0, emissive: 0xffb84a, emissiveIntensity: 0.25, roughness: 0.3 }),
      roof: (() => { const m = M.roofG.clone(); m.side = T.DoubleSide; m.userData.shared = true; return m; })(),
    };
    return liftM;
  }
  // 층 표시 (둥근 금 메달: 층 숫자 + 화살표)
  function liftDialTex(getN, getDir) {
    return canvasTexHi(256, 256, (g, w, h) => {
      const n = getN(), d = getDir(); g.clearRect(0, 0, w, h);
      const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#3a0e08'); gr.addColorStop(1, '#180402'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e8c070'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, Math.PI * 2); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 20, 0, Math.PI * 2); g.stroke();
      for (let k = 1; k <= 7; k++) { const a = Math.PI * (1.15 + (k - 1) / 6 * 0.7), r = w / 2 - 34; g.fillStyle = k === n ? '#ffe9a8' : 'rgba(232,192,112,.4)'; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, k === n ? 7 : 4, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#ffe9a8'; g.shadowColor = 'rgba(255,190,90,.9)'; g.shadowBlur = 14; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 96px ${fst()}`; g.fillText(String(n), w / 2, h / 2 + 18);
      if (d) { g.beginPath(); if (d > 0) { g.moveTo(w / 2, 52); g.lineTo(w / 2 + 16, 74); g.lineTo(w / 2 - 16, 74); } else { g.moveTo(w / 2, 214); g.lineTo(w / 2 + 16, 192); g.lineTo(w / 2 - 16, 192); } g.fill(); }
      g.shadowBlur = 0;
    });
  }
  // ---------- 승강기 입구 (앞 = +z, 벽 = z 0). 반환: { g, open(k), D, hw } ----------
  function liftPortal(GM, o) {
    const LM = liftMats(GM), W = o.w, H = o.h, D = o.d, dw = W / 2 + 0.03, PW = dw + 0.22, hw = W / 2 + PW, fz = D, top = H + 0.16, g = new T.Group();
    const add = (geo, mat, x, y, z, par = g) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.userData.keep = 1; m.castShadow = false; m.receiveShadow = true; par.add(m); return m; };
    // 문 안쪽 (열리면 보이는 금빛 승강기 방)
    add(new T.PlaneGeometry(W, H), LM.cab, 0, H / 2, 0.03);
    for (const s of [-1, 1]) { const p = add(new T.PlaneGeometry(fz - 0.2, H), LM.cab, s * W / 2, H / 2, (fz - 0.2) / 2 + 0.03); p.rotation.y = -s * Math.PI / 2; }
    { const c = add(new T.PlaneGeometry(W, fz - 0.17), LM.lamp, 0, H - 0.01, (fz - 0.17) / 2 + 0.03); c.rotation.x = Math.PI / 2; }
    { const f = add(new T.PlaneGeometry(W, fz - 0.17), LM.cabFloor, 0, 0.015, (fz - 0.17) / 2 + 0.03); f.rotation.x = -Math.PI / 2; }
    // 바깥 몸체: 양옆 문 주머니(붉은 옻칠 판 + 창살 창) · 옆면 · 위 덮개
    for (const s of [-1, 1]) {
      const px = s * (W / 2 + 0.05 + PW / 2);
      add(new T.BoxGeometry(PW, top, 0.08), s > 0 ? LM.sideB : LM.sideW, px, top / 2, fz - 0.04);
      add(new T.BoxGeometry(0.08, top, fz - 0.08), LM.lacq, s * (hw + 0.01), top / 2, (fz - 0.08) / 2);
      add(new T.BoxGeometry(0.12, 0.1, fz + 0.06), LM.gold, s * (hw + 0.02), 0.05, (fz + 0.06) / 2 - 0.02);
      add(new T.BoxGeometry(PW + 0.06, 0.1, 0.12), LM.gold, px, 0.05, fz + 0.02);
      // 문틀 기둥 (금 · 두 겹)
      add(new T.BoxGeometry(0.2, H + 0.04, 0.2), LM.gold, s * (W / 2 + 0.1), (H + 0.04) / 2, fz + 0.03);
      add(new T.BoxGeometry(0.05, H - 0.1, 0.24), LM.goldD, s * (W / 2 + 0.02), H / 2, fz + 0.03);
      add(new T.BoxGeometry(0.3, 0.2, 0.26), LM.gold, s * (W / 2 + 0.1), 0.1, fz + 0.04);
      // 벽 등 (옆판 위쪽)
      // 벽등: 옆판 위쪽 빈자리(창살 창 위) · 판에서 살짝 띄움
      { const ly = top * 0.85; add(new T.BoxGeometry(0.15, 0.3, 0.06), LM.lamp, px, ly, fz + 0.045); add(new T.BoxGeometry(0.21, 0.045, 0.1), LM.gold, px, ly + 0.17, fz + 0.04); add(new T.BoxGeometry(0.21, 0.045, 0.1), LM.gold, px, ly - 0.17, fz + 0.04); add(new T.BoxGeometry(0.03, 0.08, 0.06), LM.gold, px, ly + 0.22, fz + 0.02); }
    }
    add(new T.BoxGeometry(hw * 2 + 0.1, 0.1, fz + 0.1), LM.gold, 0, top + 0.05, (fz + 0.1) / 2 - 0.02);
    // 상인방: 옻칠 보 + 단청 띠 + 금 테 · 가운데 층 표시 메달
    const ly = H + 0.04, bw = hw * 2 + 0.3;
    add(new T.BoxGeometry(bw, 0.5, 0.3), LM.lacq, 0, top + 0.1 + 0.25, fz - 0.06);
    { const b = add(new T.PlaneGeometry(bw - 0.1, 0.34), danMat(Math.max(2, Math.round(bw * 1.6))), 0, top + 0.35, fz + 0.095); b.renderOrder = 1; }
    for (const y of [top + 0.1, top + 0.6]) add(new T.BoxGeometry(bw + 0.08, 0.05, 0.34), LM.gold, 0, y + 0.012, fz - 0.06);
    void ly;
    const dial = { n: o.floor, d: 0 }, dt = liftDialTex(() => dial.n, () => dial.d); dt.wrapS = dt.wrapT = T.ClampToEdgeWrapping; if (o.lr) o.lr.push(() => dt.userData.redraw());
    { const rim = add(new T.CylinderGeometry(0.33, 0.33, 0.07, 40), LM.gold, 0, top + 0.35, fz + 0.14); rim.rotation.x = Math.PI / 2;
      const face = add(new T.CircleGeometry(0.29, 40), new T.MeshBasicMaterial({ map: dt, transparent: true, toneMapped: false }), 0, top + 0.35, fz + 0.18); face.renderOrder = 2; }
    // 처마 (청록 유리기와) + 공포 (금 받침)
    if (o.roof !== false) { const rw = bw + 0.9, rf = add(roofGeo(rw, 1.3, 0.5, { ridge: rw - 1.3, lift: 0.28 }), LM.roof, 0, top + 0.64, fz - 0.3); void rf;
      const n = Math.max(4, Math.round(bw / 0.42)); for (let i = 0; i <= n; i++) { const x = -bw / 2 + (i * bw) / n; add(new T.BoxGeometry(0.12, 0.08, 0.3), LM.gold, x, top + 0.66, fz + 0.04); add(new T.BoxGeometry(0.2, 0.05, 0.14), LM.goldD, x, top + 0.72, fz + 0.12); } }
    // 부름 단추판 (오른쪽 주머니 판 위): 옻칠 판 + 금 테 + 둥근 놋쇠 단추 (▲ ▼)
    const bx = W / 2 + 0.05 + PW / 2, btnGlow = LM.glow.clone(); btnGlow.userData.shared = false;
    add(new T.BoxGeometry(0.3, 0.56, 0.04), LM.lacq, bx, 1.25, fz + 0.02); add(new T.BoxGeometry(0.34, 0.6, 0.03), LM.gold, bx, 1.25, fz + 0.005);
    for (const [dir, y] of [[1, 1.37], [-1, 1.13]]) {
      if (o.only && o.only !== dir) continue;
      const ring = add(new T.TorusGeometry(0.075, 0.012, 8, 28), btnGlow, bx, y, fz + 0.05); void ring;
      const b = add(new T.CylinderGeometry(0.062, 0.066, 0.035, 28), LM.gold, bx, y, fz + 0.055); b.rotation.x = Math.PI / 2;
      const ar = add(new T.CircleGeometry(0.05, 24), tex2mat(galArrowTex(dir), 1.0, { transparent: true }), bx, y, fz + 0.074); ar.userData.keep = 1;
    }
    // 문 두 짝 (주머니 판 뒤로 미끄러져 열림)
    const doors = [-1, 1].map((s) => { const d = add(new T.BoxGeometry(dw, H - 0.02, 0.045), [LM.doorBack, LM.doorBack, LM.doorBack, LM.doorBack, LM.door[s < 0 ? 0 : 1], LM.doorBack], s * dw / 2, (H - 0.02) / 2, fz - 0.13); d.castShadow = false; return d; });
    let cur = 0;
    const open = (k) => { cur = k; doors.forEach((d, i) => { const s = i ? 1 : -1; d.position.x = s * (dw / 2 + k * (dw - 0.06)); }); };
    open(0);
    return { g, open, get k() { return cur; }, D: fz + 0.2, hw: hw + 0.1, H, glow: btnGlow, dial, dialTex: dt };
  }
  // ---------- 승강기 안 (따로 그리는 작은 장면) ----------
  function rideBuild() {
    if (RIDE.scene) return;
    const GM = galMats(), LM = liftMats(GM), s = new T.Scene(); s.background = new T.Color(0x0c0504);
    const W = 2.6, D = 2.4, H = 2.75, DW = 1.3, DH = 2.25, zf = -D / 2;
    const add = (geo, mat, x, y, z, par = s) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); par.add(m); return m; };
    s.add(new T.HemisphereLight(0xfff0d8, 0x3a2418, 0.9));
    const pl = new T.PointLight(0xffd8a0, 9, 9, 1.6); pl.position.set(0, H - 0.3, 0.1); s.add(pl); RIDE.light = pl;
    const pl2 = new T.PointLight(0xffc080, 3, 6, 2); pl2.position.set(0, 1.4, 0.9); s.add(pl2);
    // 바닥 · 천장(우물반자 + 가운데 둥근 등)
    { const f = add(new T.PlaneGeometry(W, D), LM.cabFloor, 0, 0, 0); f.rotation.x = -Math.PI / 2; }
    { const ct = cofferTex(); ct.repeat.set(2, 2); const c = add(new T.PlaneGeometry(W, D), new T.MeshStandardMaterial({ map: ct, roughness: 0.6, emissive: 0x3a2410, emissiveIntensity: 0.5 }), 0, H, 0); c.rotation.x = Math.PI / 2;
      const lp = add(new T.CylinderGeometry(0.42, 0.42, 0.04, 40), LM.lamp, 0, H - 0.03, 0); void lp; const rg = add(new T.TorusGeometry(0.46, 0.025, 8, 48), LM.gold, 0, H - 0.04, 0); rg.rotation.x = Math.PI / 2; }
    // 벽: 옆 · 뒤 = 옻칠 판 (창살 창) + 금 테 · 손잡이
    const panelRow = (cx, cz, ry, len) => { const n = Math.max(1, Math.round(len / 0.95)), pw = len / n; const G = new T.Group(); G.position.set(cx, 0, cz); G.rotation.y = ry; s.add(G);
      add(new T.PlaneGeometry(len, H), LM.lacq, 0, H / 2, 0, G);
      for (let i = 0; i < n; i++) { const x = -len / 2 + pw * (i + 0.5); add(new T.PlaneGeometry(pw - 0.12, H - 0.5), LM.panel, x, H / 2 + 0.05, 0.012, G); add(new T.BoxGeometry(0.05, H, 0.05), LM.gold, -len / 2 + pw * i, H / 2, 0.02, G); }
      add(new T.BoxGeometry(len, 0.08, 0.06), LM.gold, 0, 0.04, 0.03, G); add(new T.BoxGeometry(len, 0.08, 0.06), LM.gold, 0, H - 0.04, 0.03, G);
      // 손잡이 (금 관)
      const rail = add(new T.CylinderGeometry(0.025, 0.025, len - 0.3, 12), LM.gold, 0, 0.95, 0.09, G); rail.rotation.z = Math.PI / 2;
      for (const x of [-len / 2 + 0.25, len / 2 - 0.25]) { const b = add(new T.CylinderGeometry(0.015, 0.015, 0.08, 8), LM.gold, x, 0.95, 0.05, G); b.rotation.x = Math.PI / 2; }
    };
    panelRow(0, D / 2, Math.PI, W); panelRow(-W / 2, 0, Math.PI / 2, D); panelRow(W / 2, 0, -Math.PI / 2, D);
    // 앞벽 (문 구멍) + 문틀 + 층 표시 + 버튼판
    { const sw = (W - DW) / 2; for (const sx of [-1, 1]) add(new T.BoxGeometry(sw, H, 0.12), LM.lacq, sx * (DW / 2 + sw / 2), H / 2, zf);
      add(new T.BoxGeometry(DW, H - DH, 0.12), LM.lacq, 0, DH + (H - DH) / 2, zf);
      for (const sx of [-1, 1]) add(new T.BoxGeometry(0.1, DH + 0.05, 0.16), LM.gold, sx * (DW / 2 + 0.05), (DH + 0.05) / 2, zf + 0.02);
      add(new T.BoxGeometry(DW + 0.2, 0.1, 0.16), LM.gold, 0, DH + 0.05, zf + 0.02); }
    // 문 (안쪽 면도 금 부조)
    const doors = [-1, 1].map((sx) => add(new T.BoxGeometry(DW / 2 + 0.02, DH, 0.05), [LM.doorBack, LM.doorBack, LM.doorBack, LM.doorBack, LM.door[sx < 0 ? 0 : 1], LM.doorBack], sx * (DW / 4 + 0.01), DH / 2, zf - 0.09));
    RIDE.cd = (k) => doors.forEach((d, i) => { const sx = i ? 1 : -1; d.position.x = sx * ((DW / 4 + 0.01) + k * (DW / 2 - 0.05)); });
    // 문 밖 (열리면 보이는 층의 따뜻한 빛)
    { const ot = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(0.5, '#ffd28a'); gr.addColorStop(1, '#8a4a26'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
      RIDE.outM = new T.MeshBasicMaterial({ map: ot, toneMapped: false, color: 0xffffff }); add(new T.PlaneGeometry(DW + 0.6, DH + 0.4), RIDE.outM, 0, DH / 2, zf - 0.35); }
    // 층 표시판 (문 위): 층 숫자 · 화살표 · 층 이름
    RIDE.ind = canvasTexHi(512, 128, (g, w, h) => {
      g.fillStyle = '#160402'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c070'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10);
      g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,170,70,.9)'; g.shadowBlur = 16; g.fillStyle = '#ffd68a';
      const d = RIDE.dir; if (d) { g.beginPath(); const x = 62, y = h / 2; if (d > 0) { g.moveTo(x, y - 26); g.lineTo(x + 22, y + 10); g.lineTo(x - 22, y + 10); } else { g.moveTo(x, y + 26); g.lineTo(x + 22, y - 10); g.lineTo(x - 22, y - 10); } g.fill(); }
      g.textAlign = 'center'; g.font = `700 84px ${fst()}`; g.fillText(String(RIDE.shown), 150, h / 2 + 4);
      g.shadowBlur = 0; g.textAlign = 'left'; g.fillStyle = '#f2dcae'; let fs = 34; g.font = `600 ${fs}px ${fst()}`; const nm = rideFloorName(RIDE.shown); while (g.measureText(nm).width > w - 230 && fs > 18) { fs -= 2; g.font = `600 ${fs}px ${fst()}`; } g.fillText(nm, 210, h / 2 + 2);
    });
    add(new T.PlaneGeometry(0.96, 0.24), new T.MeshBasicMaterial({ map: RIDE.ind, toneMapped: false }), 0, DH + 0.27, zf + 0.07);
    // 층 버튼판 (문 오른쪽 벽): 놋쇠 판 + 둥근 단추 7개 (아래 1층 → 위 7층) + 열림/닫힘
    const BP = new T.Group(); BP.position.set(DW / 2 + 0.36, 1.3, zf + 0.07); s.add(BP);
    add(new T.BoxGeometry(0.46, 1.34, 0.03), LM.gold, 0, 0, 0, BP); add(new T.BoxGeometry(0.4, 1.28, 0.02), LM.lacq, 0, 0, 0.02, BP);
    const btns = [];
    for (let n = 1; n <= 7; n++) {
      const y = -0.5 + (n - 1) * 0.165, bt = canvasTexHi(64, 64, (g, w, h) => { const on = RIDE.sel === n, here = RIDE.shown === n && !RIDE.busyMove; const gr = g.createRadialGradient(w * 0.38, h * 0.34, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, on ? '#fff4c8' : '#ffe6a6'); gr.addColorStop(0.65, on ? '#ffc048' : '#c9963e'); gr.addColorStop(1, '#6a4410'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1, 0, Math.PI * 2); g.fill(); if (on) { g.strokeStyle = '#fff6d8'; g.lineWidth = 3; g.stroke(); } g.fillStyle = on ? '#5a1406' : here ? '#7a1a08' : '#3a1208'; g.font = `700 34px ${fst()}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 2); });
      const m = add(new T.CircleGeometry(0.066, 32), new T.MeshStandardMaterial({ map: bt, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.4 }), 0.0, y, 0.04, BP); m.userData.floor = n;
      const ring = add(new T.TorusGeometry(0.072, 0.009, 8, 32), LM.gold, 0, y, 0.035, BP); void ring;
      btns.push({ n, m, tex: bt });
    }
    RIDE.btns = btns;
    RIDE.redrawBtns = () => { for (const b of btns) { b.tex.userData.redraw(); b.m.material.emissiveIntensity = RIDE.sel === b.n ? 1.1 : 0.35; } };
    RIDE.scene = s; RIDE.cam = new T.PerspectiveCamera(60, 1, 0.05, 30);
    RIDE.eye = new T.Vector3(-0.55, 1.55, 1.08); RIDE.tgt = new T.Vector3(0.24, 1.5, zf);
  }
  // ---------- 화면 (덮개 · 안내 · 내리기) ----------
  function rideUI() {
    if (RIDE.el) return RIDE.el;
    const el = document.createElement('div'); el.id = 't5Ride';
    el.innerHTML = '<style>#t5Ride{position:fixed;inset:0;z-index:2147482990;display:none;touch-action:none;font-family:var(--t5f,serif);user-select:none;-webkit-user-select:none}#t5Ride .fd{position:absolute;inset:0;background:#0a0302;opacity:0;transition:opacity .38s ease;pointer-events:none}#t5Ride .tp{position:absolute;left:50%;top:max(14px,3vh);transform:translate(-50%,-8px);opacity:0;transition:.4s;padding:10px 20px;border-radius:999px;background:linear-gradient(180deg,rgba(70,22,14,.95),rgba(34,10,6,.95));border:1px solid #d9a84a;color:#ffe3a0;font-size:15px;font-weight:600;letter-spacing:.02em;box-shadow:0 8px 24px rgba(0,0,0,.5);white-space:nowrap;pointer-events:none}#t5Ride .tp.on{opacity:1;transform:translate(-50%,0)}#t5Ride .ex{position:absolute;left:50%;bottom:max(18px,4vh);transform:translateX(-50%);opacity:0;transition:.4s;padding:11px 30px;border-radius:999px;border:1px solid #d9a84a;background:linear-gradient(180deg,#5a1a10,#2a0a06);color:#ffe3a0;font:inherit;font-size:15px;font-weight:600;letter-spacing:.04em;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.5);pointer-events:none}#t5Ride .ex.on{opacity:1;pointer-events:auto}</style><div class="fd"></div><div class="tp"></div><button class="ex"></button>';
    document.body.append(el);
    const stop = (e) => e.stopPropagation();
    for (const ev of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'wheel', 'mousedown', 'mouseup', 'pointermove']) el.addEventListener(ev, stop);
    el.querySelector('.ex').addEventListener('click', () => { if (RIDE.wait) RIDE.wait(0); });
    el.addEventListener('pointerdown', (e) => { RIDE.pd = { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointermove', (e) => { if (!RIDE.on || !RIDE.wait) return; const n = rideHit(e.clientX, e.clientY); el.style.cursor = n ? 'pointer' : 'default'; });
    el.addEventListener('pointerup', (e) => { if (!RIDE.on || !RIDE.wait || !RIDE.pd) return; if (Math.hypot(e.clientX - RIDE.pd.x, e.clientY - RIDE.pd.y) > 10) return; const n = rideHit(e.clientX, e.clientY); if (n) RIDE.wait(n); });
    return (RIDE.el = el);
  }
  const rideRay = new T.Raycaster(), rideNdc = new T.Vector2();
  function rideHit(x, y) {
    if (!RIDE.btns) return 0; const r = cv.getBoundingClientRect(); rideNdc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); rideRay.setFromCamera(rideNdc, RIDE.cam);
    // 손가락으로 누르기 쉽게: 단추 둘레를 넉넉히 (가장 가까운 단추)
    let best = 0, bd = 1e9; const p = new T.Vector3();
    for (const b of RIDE.btns) { b.m.getWorldPosition(p); const d = rideRay.ray.distanceSqToPoint(p); if (d < bd) { bd = d; best = b.n; } }
    return bd < 0.09 * 0.09 ? best : 0;
  }
  // ---------- 소리 (짧은 합성음 · 파일 없음) ----------
  function rideAudio() {
    if (RIDE.au === false) return null;
    try { if (!RIDE.au) { const A = window.AudioContext || window.webkitAudioContext; RIDE.au = A ? new A() : false; } if (RIDE.au && RIDE.au.state === 'suspended') RIDE.au.resume(); } catch (e) { RIDE.au = false; }
    return RIDE.au || null;
  }
  function rideDing() { const a = rideAudio(); if (!a) return; const t = a.currentTime; for (const [f, dt, v] of [[1318.5, 0, 0.09], [1046.5, 0.42, 0.08]]) { for (const [m, k] of [[1, 1], [2.01, 0.18], [3.02, 0.06]]) { const o = a.createOscillator(), gn = a.createGain(); o.type = 'sine'; o.frequency.value = f * m; gn.gain.setValueAtTime(0, t + dt); gn.gain.linearRampToValueAtTime(v * k, t + dt + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + dt + 1.6); o.connect(gn).connect(a.destination); o.start(t + dt); o.stop(t + dt + 1.7); } } }
  function rideWhoosh(dur = 1.0, v = 0.05) { const a = rideAudio(); if (!a) return; const t = a.currentTime, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const sr = a.createBufferSource(); sr.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1100, t + dur); f.Q.value = 0.8; const gn = a.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + dur * 0.3); gn.gain.linearRampToValueAtTime(0, t + dur); sr.connect(f).connect(gn).connect(a.destination); sr.start(t); }
  function rideHum(on) {
    const a = rideAudio(); if (!a) return; const t = a.currentTime;
    if (on && !RIDE.hum) { const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), gn = a.createGain(); o.type = 'sawtooth'; o.frequency.value = 52; o2.type = 'sine'; o2.frequency.value = 104; f.type = 'lowpass'; f.frequency.value = 240; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.045, t + 0.6); o.connect(f); o2.connect(f); f.connect(gn).connect(a.destination); o.start(); o2.start(); RIDE.hum = { o, o2, gn }; }
    else if (!on && RIDE.hum) { const h = RIDE.hum; RIDE.hum = null; h.gn.gain.cancelScheduledValues(t); h.gn.gain.setValueAtTime(h.gn.gain.value, t); h.gn.gain.linearRampToValueAtTime(0, t + 0.5); h.o.stop(t + 0.6); h.o2.stop(t + 0.6); }
  }
  function rideTick() { const a = rideAudio(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), gn = a.createGain(); o.type = 'triangle'; o.frequency.value = 2100; gn.gain.setValueAtTime(0.025, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(gn).connect(a.destination); o.start(t); o.stop(t + 0.1); }
  // ---------- 시간 흐름 ----------
  function rideTween(dur, fn) { return new Promise((res) => { RIDE.tw.push({ t: 0, d: Math.max(0.001, dur), fn, res }); }); }
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  function rideStep(dt) { if (!RIDE.tw.length) return; for (const w of RIDE.tw.slice()) { w.t = Math.min(w.d, w.t + dt); w.fn(ease(w.t / w.d), w.t / w.d); if (w.t >= w.d) { RIDE.tw.splice(RIDE.tw.indexOf(w), 1); w.res(); } } }
  const rideSleep = (s) => rideTween(s, () => {});
  function rideFade(on, dur = 0.38) { const f = rideUI().querySelector('.fd'); f.style.transition = `opacity ${dur}s ease`; f.style.opacity = on ? '1' : '0'; return rideSleep(dur + 0.02); }
  function rideTop(txt) { const t = rideUI().querySelector('.tp'); if (txt) { t.textContent = txt; t.classList.add('on'); } else t.classList.remove('on'); }
  function rideExitBtn(on) { const b = rideUI().querySelector('.ex'); b.textContent = '🚪 ' + rideTx('exit'); b.classList.toggle('on', !!on); }
  // 그 층 승강기 입구 (1층: 양옆 둘 중 side, 위층: 남쪽 벽 가운데) → 세계 좌표 · 문 앞 서는 자리 · 바라보는 방향
  function rideSpot(fl, side) {
    if (fl === 1) { const P = GAL.p1?.[side > 0 ? 1 : 0]; if (!P) return null; const lx = side * GAL_LX, lz = FT.half + 0.02 + P.D + 0.75, [x, z] = fWorld(lx, lz); return { P, x, z, yaw: 0 }; }
    const P = GAL.pU; if (!P) return null; const L = GAL.TI[fl - 1], [x, z] = fWorld(0, GAL.lz + L.d / 2 - 0.06 - P.D - 0.75); return { P, x, z, yaw: Math.PI };
  }
  // 승강기 안에 있는 동안 다른 화면 표시(층 이름 · 지도 · 도움말 등)를 잠시 숨김 → 글자 겹침 방지
  function rideHud(on) {
    if (on) {
      RIDE.hid = [];
      for (const el of document.body.children) {
        if (el.id === 't5Ride' || el.id === 't5Zoom' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.contains(renderer.domElement)) continue;
        if (getComputedStyle(el).visibility === 'hidden') continue;
        RIDE.hid.push([el, el.style.visibility]); el.style.visibility = 'hidden';
      }
    } else if (RIDE.hid) { for (const [el, v] of RIDE.hid) el.style.visibility = v; RIDE.hid = null; }
  }
  async function rideStart(side) {
    if (RIDE.busy || !GAL.TI) return; RIDE.busy = true;
    const from = GAL.cur || 1; if (from === 1) GAL.side = side || GAL.side || -1;
    const el = rideUI(); el.style.display = 'block'; rideAudio(); rideBuild();
    try {
      // 1) 문 앞으로 걸어가며 문이 열림 (부름 단추 불 켜짐)
      const sp = rideSpot(from, GAL.side); const x0 = player.x, z0 = player.z;
      if (sp) { sp.P.glow.emissiveIntensity = 1.6; setLook(sp.yaw, 0.05); rideWhoosh(0.9, 0.035); rideDing(); await rideTween(0.95, (k) => { player.x = x0 + (sp.x - x0) * k; player.z = z0 + (sp.z - z0) * k; sp.P.open(Math.min(1, k * 1.2)); }); }
      await rideFade(true, 0.32);
      // 2) 승강기 안
      RIDE.from = from; RIDE.shown = from; RIDE.dir = 0; RIDE.sel = 0; RIDE.busyMove = false; RIDE.ind.userData.redraw(); RIDE.redrawBtns(); RIDE.cd(1); RIDE.outM.color.setHex(0xffffff); RIDE.look = 0;
      if (sp) { sp.P.open(0); sp.P.glow.emissiveIntensity = 0.25; }
      RIDE.on = true; rideHud(true); await rideFade(false, 0.45);
      rideWhoosh(1.1, 0.04); await rideTween(1.1, (k) => RIDE.cd(1 - k));
      rideTop(rideTx('title')); rideExitBtn(true);
      const to = await new Promise((res) => { RIDE.wait = (n) => { RIDE.wait = null; res(n); }; });
      rideTop(''); rideExitBtn(false);
      if (!to || to === from) {
        // 내리기: 문 열고 그 자리로
        rideWhoosh(1.0, 0.04); await rideTween(1.0, (k) => RIDE.cd(k)); await rideFade(true, 0.3); RIDE.on = false; rideHud(false);
        if (sp) { player.x = sp.x; player.z = sp.z; setLook(sp.yaw + Math.PI, 0); sp.P.open(1); } camInit = false;
        if (sp) { const fx = -Math.sin(sp.yaw + Math.PI), fz = -Math.cos(sp.yaw + Math.PI), bx = player.x, bz = player.z, WD = 1.5; rideFade(false, 0.4); await rideTween(1.0, (k) => { const nx = bx + fx * WD * k, nz = bz + fz * WD * k; if (!blocked(nx, nz, player.y)) { player.x = nx; player.z = nz; } }); /* 1층 문 앞 기둥 속에 갇히지 않게: 막히면 그 앞에서 멈춤 (2026-12-24) */ rideWhoosh(0.9, 0.03); await rideTween(0.9, (k) => sp.P.open(1 - k)); } else await rideFade(false, 0.4);
        return;
      }
      // 3) 이동: 단추 불 · 층 표시 · 흔들림 · 소리
      RIDE.sel = to; RIDE.redrawBtns(); rideTick(); await rideSleep(0.35);
      RIDE.dir = Math.sign(to - from); RIDE.busyMove = true; RIDE.ind.userData.redraw(); rideHum(true);
      const n = Math.abs(to - from), per = 0.85, total = 0.7 + n * per;
      let last = from;
      await rideTween(total, (k, lin) => {
        const p = Math.min(n, Math.max(0, (lin * total - 0.35) / per)), fl = from + RIDE.dir * Math.round(p);
        if (fl !== last) { last = fl; RIDE.shown = fl; RIDE.ind.userData.redraw(); rideTick(); }
        const a = lin < 0.15 ? Math.sin((lin / 0.15) * Math.PI) : lin > 0.85 ? -Math.sin(((lin - 0.85) / 0.15) * Math.PI) : 0;
        RIDE.bob = -a * 0.035 * RIDE.dir; RIDE.shake = lin > 0.05 && lin < 0.95 ? 0.0025 : 0;
      });
      RIDE.bob = 0; RIDE.shake = 0; RIDE.shown = to; RIDE.dir = 0; RIDE.busyMove = false; RIDE.sel = 0; RIDE.ind.userData.redraw(); RIDE.redrawBtns(); rideHum(false);
      rideDing(); await rideSleep(0.5);
      // 4) 도착: 문이 열리며 빛 → 그 층으로
      rideWhoosh(1.1, 0.04); await rideTween(1.1, (k) => RIDE.cd(k)); await rideSleep(0.2);
      await rideFade(true, 0.32); RIDE.on = false; rideHud(false);
      galGo(to);
      const sp2 = rideSpot(to, GAL.side);
      if (sp2) { player.x = sp2.x; player.z = sp2.z; setLook(sp2.yaw + Math.PI, 0); sp2.P.open(1); }
      camInit = false;
      if (sp2) { const fx = -Math.sin(sp2.yaw + Math.PI), fz = -Math.cos(sp2.yaw + Math.PI), bx = player.x, bz = player.z, WD = 1.5; rideFade(false, 0.5); await rideTween(1.0, (k) => { const nx = bx + fx * WD * k, nz = bz + fz * WD * k; if (!blocked(nx, nz, player.y)) { player.x = nx; player.z = nz; } }); /* 1층 문 앞 기둥 속에 갇히지 않게: 막히면 그 앞에서 멈춤 (2026-12-24) */ rideWhoosh(0.9, 0.03); await rideTween(0.9, (k) => sp2.P.open(1 - k)); } else await rideFade(false, 0.5);
    } finally {
      RIDE.on = false; rideHud(false); RIDE.wait = null; rideHum(false); rideTop(''); rideExitBtn(false); RIDE.busy = false; RIDE.bob = 0; RIDE.shake = 0;
      const f = el.querySelector('.fd'); f.style.opacity = '0'; setTimeout(() => { if (!RIDE.busy) el.style.display = 'none'; }, 450);
    }
  }
  function rideAbort() { if (!RIDE.busy) return; RIDE.tw.forEach((w) => w.res()); RIDE.tw = []; if (RIDE.wait) RIDE.wait(0); RIDE.on = false; rideHud(false); rideHum(false); }
  function rideRender(dt, now) {
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight, c = RIDE.cam, a = w / h;
    const fov = a < 0.8 ? 86 : a < 1.2 ? 70 : 62; if (Math.abs(c.aspect - a) > 1e-3 || Math.abs(c.fov - fov) > 0.01) { c.aspect = a; c.fov = fov; c.updateProjectionMatrix(); }
    const t = now * 0.001, sh = RIDE.shake;
    // 세로 화면: 버튼판이 잘 보이게 조금 더 오른쪽 · 뒤로
    const ex = a < 0.8 ? 0.25 : RIDE.eye.x, ez = a < 0.8 ? 1.12 : RIDE.eye.z;
    c.position.set(ex + Math.sin(t * 37) * sh, RIDE.eye.y + RIDE.bob + Math.sin(t * 53) * sh, ez);
    c.lookAt(a < 0.8 ? 0.3 : RIDE.tgt.x, (a < 0.8 ? 1.45 : RIDE.tgt.y) + RIDE.bob * 0.6, RIDE.tgt.z);
    if (RIDE.light) RIDE.light.intensity = 9 + Math.sin(t * 2.1) * 0.3;
    renderer.render(RIDE.scene, c);
  }
  // 1층 정면 양옆 금빛 승강기 (누르면 승강기에 탐)
  function galInit(lz, TI) {
    GAL.lz = lz; GAL.TI = TI; const GM = galMats(); GAL.p1 = [];
    for (const s of [-1, 1]) {
      const P = liftPortal(GM, { w: 1.5, h: 2.7, d: 0.5, floor: 1, only: 1, lr: LANG_REDRAW });
      P.g.position.set(s * GAL_LX, 0, FT.half + 0.02); FG.add(P.g); GAL.p1.push(P);
      { const wp = P.g.getWorldPosition(new T.Vector3()); LODS.push({ o: P.g, x: wp.x, z: wp.z, r: 60 }); } // (2026-12-24) 승강기 입구(부품 62개)는 60m 밖에서는 안 그림
      const hb = new T.Mesh(new T.BoxGeometry(P.hw * 2, P.H + 0.8, P.D + 0.8), M.hit); hb.position.set(0, (P.H + 0.8) / 2, (P.D + 0.8) / 2); P.g.add(hb);
      pickables.push({ mesh: hb, kind: 'lift', dir: 1, fl: 1, side: s });
    }
  }
  function galTick(t) {
    if (!GAL.cur) return;
    { const [lx, lz] = fLocal(player.x, player.z); if (!inFortBox(lx, lz, 0)) { galReset(); return; } }
    // 위층 방은 천장이 낮아 실내 등을 약하게 (눈부심 줄이기)
    { const a = lights.in1, b = lights.in2; if (a && b) { if (!GAL.li0) GAL.li0 = [a.intensity, b.intensity]; a.intensity = b.intensity = 20; } }
    for (let k = 0; k < GAL.sparks.length; k++) GAL.sparks[k].material.opacity = 0.65 + 0.35 * Math.sin(t * 3.1 + k * 1.7);
  }
  // ---------- 누르기 ----------
  let selected = null;
  function markSeat(n) { MH?.mark(null); if (SZG.sel) SZG.sel.visible = false; if (!selMarker || !n) return; selMarker.position.set(n.lx + n.fx * (NICHE.D + 0.02), n.y, n.lz + n.fz * (NICHE.D + 0.02)); selMarker.rotation.y = n.ry; selMarker.visible = true; }
  function pick(clientX, clientY) {
    if (disposed || !built) return null;
    if (!active || !camera || !mapReady) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children, false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    if (SZG.on) { // 소주 원림: 칸 → 등록 · 결제 (벽에 먼저 맞으면 벽 너머 칸은 안 눈림)
      const h = raycaster.intersectObjects(SZG.hits, false)[0]; if (!h || h.object !== SZG.mesh || h.distance > 18) return false;
      const s = szSeatList()[h.instanceId]; if (!s) return false; szMark(s);
      if (onSeat(s.id)) return true; notify(`🏮 ${szSeatLabel(s.id)} (${s.id})`); return true;
    }
    if (inside) { const h = raycaster.intersectObjects(roomHits.filter((o) => o.parent?.visible), false)[0]; if (!h || h.distance > 25) return false; const a = h.object.userData.action; if (a === 'exit') exitRoom(); else { roomStaff[a]?.nod?.(); onFacility(a); } return true; }
    const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh), true);
    { // 별빛 추모관: 칸 → 등록 · 결제, 제단 → 촛불, 바깥 금빛 대문 → 들어가기
      const fh = MH?.pick(raycaster);
      if (fh && (MH.inHall || !hits.length || fh.d < hits[0].distance)) {
        if (fh.portal) { hallJump(MH.enter(fh.portal)); return true; }
        if (fh.altar) return true;
        if (selMarker) selMarker.visible = false; MH.mark(fh.seat);
        if (onSeat(fh.seat.id)) return true;
        notify(MSG.niche[langIdx()]({ id: fh.seat.id, label: MH.label(fh.seat.id), labelEn: MH.label(fh.seat.id, 1) })); return true;
      }
    }
    if (!GAL.cur) for (const h of hits) { if (h.distance > 30) break; let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent; if (p?.onPick && p.onPick(h)) return true; } // 체험(리본 · 연꽃 등 · 편지) 먼저(추모관 문 다음): 계림 안내 상자(안 보임)가 편지 탁자 · 우체통을 덮어도 눌리게 (719S 광선 확인)
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      // 누각 전시관 · 승강기 (위층에 있으면 바깥 것은 무시)
      if (GAL.cur && p.kind !== 'lift' && p.kind !== 'exhibit') continue;
      if (p.onPick) continue; // 체험은 위에서 먼저 봄
      if (p.kind === 'lift') { if (p.fl !== (GAL.cur || 1)) continue; if (h.distance > 16) return false; if (p.side) GAL.side = p.side; rideStart(p.side || GAL.side); return true; }
      if (p.kind === 'exhibit') { if (p.fl !== GAL.cur) continue; if (h.distance > 14) return false; if (GAL_INFO[p.key]) galZoomOpen(p.item || p.key, p.key); return true; }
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
      if (p.kind === 'star') { if (h.distance < 20) { notify(MSG.star[langIdx()]); return true; } return false; }
      if (p.kind === 'info') { if (h.distance < 70) { const t = INFO[p.key]; if (t) notify(t[langIdx()] || t[0]); return true; } return false; }
    }
    return false;
  }

  // ---------- 켜기 · 끄기 · 준비 ----------
  function setActive(on) {
    if (disposed) return;
    if (on && !built) build();
    if (on && !active) {
      saved = getLook(); camInit = false;
      galReset();
      if (mapReady && !terrainErr) { const sp = CHINA_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); setLook(Math.atan2(-(sp.look[0] - sp.x), -(sp.look[1] - sp.z)), 0); }
      else setLook(Math.atan2(-14, 11.5), 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname); // 함수로 넘겨 언어 바뀔 때 다시 그림
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      exitRoom(true);
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false);
      deskView(null); facBarSet('');
    }
    if (!on) rideAbort();
    active = !!on;
    if (active) t5Fonts();
    document.body.classList.toggle('lh-theme5-on', active);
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
        if (performance.now() - t0 > maxMs) { console.warn('[theme5] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme5] compile', e); }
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
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme5] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key; showClear(); const root = showRoot = new T.Group(); root.name = 't5-showcase-toys'; (roomRoot || scene).add(root);
      const api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme5] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme5] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  const onAcctReady = () => { showKey = null; showLast = 0; }, onAcctClear = () => { showKey = null; showClear(); };
  window.addEventListener('petstarway-account-ready', onAcctReady);
  window.addEventListener('petstarway-account-clear', onAcctClear);
  function showTick() {
    if (inside === 'shop') {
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
      const st = document.createElement('style'); st.id = 't5FacBarCss';
      st.textContent = '#t5FacBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:flex;gap:8px}#t5FacBar[hidden]{display:none}@media (max-width:760px){#t5FacBar{top:auto;bottom:calc(232px + env(safe-area-inset-bottom,0px))}}#t5FacBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3c48a;background:#f3c48a;color:#3a1712;font:600 13px/1.2 var(--t5f,serif);cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}';
      document.head.append(st);
      facBar = document.createElement('div'); facBar.id = 't5FacBar'; facBar.hidden = true; facBar.innerHTML = '<button type="button"></button>';
      facBar.addEventListener('click', (e) => { e.stopPropagation(); const f = facBar.dataset.id; if (f) enterRoom(f); });
      document.body.append(facBar);
    }
    if (!facBar) return;
    facBar.hidden = !id; facBar.dataset.id = id || '';
    if (id) facBar.firstChild.textContent = FAC_ENTER[id][langIdx()] || FAC_ENTER[id][0];
  }
  const facNear = () => {
    if (ov || inside || !inPlaza(player.x, player.z, 0) || document.querySelector('dialog[open], .psw-desk.on')) return '';
    for (const k of ['desk', 'shop']) { const p = pavInfo[k]; if (!p) continue; const [lx, lz] = p.toLocal(player.x, player.z); if (Math.abs(lx) < 4.9 && lz > -6.6 && lz < 1.2) return k; }
    return '';
  };


  // ---------- 안내데스크 · 추억 공방 실내 (2026-12-13 태현님 요청: 직원 있는 자리를 실내로, 자금성 궁전풍 고급 인테리어) ----------
  // 테마3과 같은 방식: 광장 아래 y = -60 에 방을 두고, 건물 문으로 들어가면 그 방으로 순간이동. 실내에 있는 동안 바깥 물체는 숨겨서 가볍게 그림.
  // 방 지역 좌표: 문 = +z 벽 가운데, 카운터 · 작업대 = 안쪽(-z). 방은 처음 들어갈 때만 만듦.
  function roomBlocked(x, z, forCam) {
    const r = ROOMS[inside], lx = x - r.cx, lz = z - r.cz, rr = forCam ? 0.12 : R;
    if (Math.abs(lx) > r.W / 2 - rr || lz < -r.D / 2 + rr) return true;
    if (lz > r.D / 2 - rr && (forCam || Math.abs(lx) > 0.8)) return true; // 앞벽 (가운데 문으로만 나감)
    if (lz > r.D / 2 + 0.6) return true;
    if (!forCam) for (const q of r.rects) if (lx > q[0] - rr && lx < q[1] + rr && lz > q[2] - rr && lz < q[3] + rr) return true;
    return false;
  }
  function buildRooms() {
    roomsBuilt = true;
    roomRoot = new T.Group(); roomRoot.name = 't5-rooms'; roomRoot.visible = false; scene.add(roomRoot);
    const MC = {}, std = (key, o) => MC[key] || (MC[key] = new T.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o }));
    const tex = (key, w, h, draw, rx = 1, ry = 1) => MC['t:' + key] || (MC['t:' + key] = canvasTex(w, h, draw, rx, ry));
    // ---- 무늬 (캔버스) ----
    const T_floor = tex('jinzhuan', 512, 512, (g, w, h) => { // 金砖: 어두운 윤기 나는 전돌
      const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 52 + ((i * 7 + j * 13) % 5) * 3; const gr = g.createLinearGradient(i * s, j * s, (i + 1) * s, (j + 1) * s); gr.addColorStop(0, `rgb(${v + 6},${v + 2},${v - 2})`); gr.addColorStop(1, `rgb(${v - 8},${v - 11},${v - 14})`); g.fillStyle = gr; g.fillRect(i * s, j * s, s, s); }
      g.strokeStyle = '#1e1a18'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
      for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(255,240,220,${Math.random() * 0.035})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
    const T_carpet = tex('carpet', 256, 1024, (g, w, h) => {
      g.fillStyle = '#8c1a1c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#d8ac52'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
      for (let y = 120; y < h - 60; y += 200) { g.save(); g.translate(w / 2, y); g.strokeStyle = '#e4bd66'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, Math.PI * 2); g.stroke(); g.lineWidth = 3; for (let a = 0; a < 8; a++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -30, 9, 20, 0, 0, Math.PI * 2); g.stroke(); } g.fillStyle = '#e8c26e'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill(); g.restore(); }
      g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 1500; k++) g.fillRect(Math.random() * w, Math.random() * h, 1, 2);
    });
    const T_beam = tex('caihua', 1024, 128, (g, w, h) => { // 채색 들보 (청록 + 금 테 旋子 무늬)
      g.fillStyle = '#1d5a63'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f7a5c'; g.fillRect(0, h * 0.2, w, h * 0.6);
      g.strokeStyle = '#e0b85a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      for (let x = 64; x < w; x += 128) { g.save(); g.translate(x, h / 2); g.fillStyle = '#f3ead6'; g.beginPath(); g.ellipse(0, 0, 50, 34, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2b5fa8'; g.beginPath(); g.ellipse(0, 0, 40, 26, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#e8c162'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 44, 30, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#e8c162'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill(); g.restore(); }
    }, 1, 1);
    const T_coffer = tex('coffer', 256, 256, (g, w, h) => { // 天花 우물천장 한 칸
      g.fillStyle = '#183f48'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3bb5e'; g.fillRect(0, 0, w, 10); g.fillRect(0, 0, 10, h);
      g.fillStyle = '#245d52'; g.fillRect(26, 26, w - 42, h - 42); g.strokeStyle = '#e3bb5e'; g.lineWidth = 4; g.strokeRect(26, 26, w - 42, h - 42);
      g.save(); g.translate(w / 2 + 5, h / 2 + 5); g.fillStyle = '#1f4f8c'; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#f0cc72'; g.lineWidth = 5; g.stroke();
      for (let a = 0; a < 12; a++) { g.rotate(Math.PI / 6); g.fillStyle = a % 2 ? '#d94a3a' : '#f0cc72'; g.beginPath(); g.ellipse(0, -42, 9, 22, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f6d983'; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill(); g.restore();
    });
    const T_lattice = tex('lattice', 256, 384, (g, w, h) => { // 빛 비치는 격자창 (한지 + 회문 격자)
      const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, h * 0.7); gr.addColorStop(0, '#fff1cf'); gr.addColorStop(1, '#f2c47e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5a1a14'; g.lineWidth = 7;
      for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.lineWidth = 5; for (let x = 16; x < w; x += 64) for (let y = 16; y < h; y += 64) { g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + 16, y); g.lineTo(x + 32, y + 16); g.lineTo(x + 16, y + 32); g.closePath(); g.stroke(); }
      g.strokeStyle = '#3b100c'; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
    });
    const T_screen = tex('pingfeng', 1024, 512, (g, w, h) => { // 금박 병풍: 산 · 구름 · 학 (글자 없음)
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9c877'); gr.addColorStop(1, '#c79a45'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(255,236,170,${0.08 + Math.random() * 0.1})`; const s = 18 + Math.random() * 26; g.fillRect(Math.floor(Math.random() * w / s) * s, Math.floor(Math.random() * h / s) * s, s, s); }
      const mtn = (x0, base, hh, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0 - 220, base); g.quadraticCurveTo(x0 - 70, base - hh * 1.1, x0, base - hh); g.quadraticCurveTo(x0 + 80, base - hh * 0.6, x0 + 240, base); g.fill(); };
      mtn(220, h, 300, 'rgba(46,92,84,0.85)'); mtn(560, h, 380, 'rgba(34,74,92,0.9)'); mtn(860, h, 260, 'rgba(52,98,80,0.85)'); mtn(400, h, 160, 'rgba(28,60,52,0.95)');
      g.fillStyle = 'rgba(255,250,235,0.9)'; for (const [cx, cy, s] of [[300, 170, 1], [700, 120, 1.3], [900, 260, 0.9]]) { g.beginPath(); for (let i = 0; i < 4; i++) g.arc(cx + i * 30 * s, cy + (i % 2) * 8, 24 * s, Math.PI, 0); g.fill(); }
      g.strokeStyle = '#2a2420'; g.lineWidth = 3; for (const [cx, cy] of [[640, 220], [720, 190]]) { g.beginPath(); g.moveTo(cx - 30, cy); g.quadraticCurveTo(cx - 10, cy - 18, cx, cy - 4); g.quadraticCurveTo(cx + 12, cy - 18, cx + 34, cy - 2); g.stroke(); }
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(120, 90, 34, 0, Math.PI * 2); g.fill();
    });
    const T_zitan = tex('zitan', 512, 256, (g, w, h) => { // 자단 판 + 금 회문 테
      g.fillStyle = '#3a1c1a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(90,40,30,${0.2 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 10, w * 0.6, y - 10, w, y + 4); g.stroke(); }
      g.strokeStyle = '#d8b25c'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
      g.lineWidth = 3; for (let x = 30; x < w - 40; x += 28) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 44); g.lineTo(x + 14, 44); g.lineTo(x + 14, 36); g.stroke(); g.beginPath(); g.moveTo(x, h - 30); g.lineTo(x, h - 44); g.lineTo(x + 14, h - 44); g.lineTo(x + 14, h - 36); g.stroke(); }
      g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#d8b25c'; g.beginPath(); g.arc(0, 0, 38, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a1c1a'; g.beginPath(); g.arc(0, 0, 28, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8c56d'; for (let a = 0; a < 8; a++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -16, 5, 10, 0, 0, Math.PI * 2); g.fill(); } g.restore();
    });
    const T_porc = tex('porcelain', 256, 256, (g, w, h) => { // 청화백자
      g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3f8f';
      g.fillRect(0, 18, w, 10); g.fillRect(0, h - 30, w, 10);
      for (let x = 20; x < w; x += 64) { g.save(); g.translate(x + 12, h / 2); for (let a = 0; a < 6; a++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -22, 9, 20, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f4f6fb'; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1f3f8f'; g.restore(); }
      g.strokeStyle = '#2a4ea3'; g.lineWidth = 3; for (let x = 0; x < w; x += 16) { g.beginPath(); g.arc(x, 48, 8, Math.PI, 0); g.stroke(); }
    });
    const T_plank = tex('plank', 512, 512, (g, w, h) => {
      const n = 6, s = h / n; for (let j = 0; j < n; j++) { const v = 120 + ((j * 37) % 5) * 8; g.fillStyle = `rgb(${v + 30},${v - 10},${v - 50})`; g.fillRect(0, j * s, w, s); for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(60,30,10,${0.08 + Math.random() * 0.12})`; g.beginPath(); const y = j * s + Math.random() * s; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 4, w * 0.7, y - 4, w, y); g.stroke(); } g.fillStyle = '#4a2a14'; g.fillRect(0, j * s, w, 2); g.fillRect(((j * 211) % w), j * s, 2, s); }
    });
    const T_rug = tex('rug', 512, 512, (g, w, h) => {
      g.fillStyle = '#16305e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b25a'; g.lineWidth = 12; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 4; g.strokeRect(44, 44, w - 88, h - 88);
      g.save(); g.translate(w / 2, h / 2); g.strokeStyle = '#e4c06a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 110, 0, Math.PI * 2); g.stroke(); for (let a = 0; a < 16; a++) { g.rotate(Math.PI / 8); g.fillStyle = a % 2 ? '#b0302a' : '#e4c06a'; g.beginPath(); g.ellipse(0, -70, 12, 30, 0, 0, Math.PI * 2); g.fill(); } g.restore();
      for (const [x, y] of [[90, 90], [w - 90, 90], [90, h - 90], [w - 90, h - 90]]) { g.fillStyle = '#e4c06a'; g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.fill(); }
    });
    // ---- 재질 ----
    const Mm = {
      floor: std('floor', { map: T_floor, roughness: 0.3, metalness: 0.12, color: 0xe6cdb0 }), carpet: std('carpet', { map: T_carpet, roughness: 0.95 }),
      red: std('red', { color: 0x8e1d18, roughness: 0.32, metalness: 0.05 }), redWall: std('redWall', { color: 0x9a2a20, roughness: 0.85 }), cream: std('cream', { color: 0xeedfc2, roughness: 0.9 }),
      gold: std('gold', { color: 0xd4a94f, roughness: 0.28, metalness: 0.9 }), zitan: std('zitanM', { color: 0x4a2420, roughness: 0.35, metalness: 0.05 }), zitanP: std('zitanP', { map: T_zitan, roughness: 0.4 }),
      beam: std('beam', { map: T_beam, roughness: 0.6 }), coffer: std('coffer', { map: T_coffer, roughness: 0.7 }), lattice: std('lattice', { map: T_lattice, emissiveMap: T_lattice, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.8 }),
      screen: std('screenM', { map: T_screen, roughness: 0.45, metalness: 0.35 }), porc: std('porc', { map: T_porc, roughness: 0.18 }), bronze: std('bronze', { color: 0x6b5233, roughness: 0.4, metalness: 0.85 }),
      silk: std('silk', { color: 0xb3261e, emissive: 0xff5a2a, emissiveIntensity: 0.85, roughness: 0.7, side: T.DoubleSide }), stone: std('stoneW', { color: 0xd9d3c7, roughness: 0.7 }),
      plank: std('plankM', { map: T_plank, roughness: 0.5 }), rug: std('rugM', { map: T_rug, roughness: 0.95 }), wood: std('woodD', { color: 0x4b2a1a, roughness: 0.45 }), jade: std('jade', { color: 0x5fae8c, roughness: 0.2, metalness: 0.1 }),
      goldIn: std('goldIn', { color: 0xd4a94f, roughness: 0.3, metalness: 0.85, side: T.BackSide }), beamIn: std('beamIn', { map: T_beam, roughness: 0.6, side: T.BackSide }),
      beamDS: std('beamDS', { map: T_beam, roughness: 0.6, side: T.DoubleSide, emissive: 0x3a2a10, emissiveIntensity: 0.5 }),
      lacq: std('lacq', { color: 0x4a120e, roughness: 0.35 }),
      pearl: std('pearl', { color: 0xffe9a8, emissive: 0xffc860, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.4 }), black: std('blackL', { color: 0x1a1210, roughness: 0.3 }),
    };
    const box = (P, w, h, d, m, x, y, z, ry = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.rotation.y = ry; P.add(o); return o; };
    const cyl = (P, r0, r1, h, seg, m, x, y, z) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y + h / 2, z); P.add(o); return o; };
    const plane = (P, w, h, m, x, y, z, rx = 0, ry = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); P.add(o); return o; };
    const setUV = (o, ru, rv) => { const uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv); };
    const hit = (P, w, h, d, x, y, z, action) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); o.position.set(x, y + h / 2, z); o.userData.action = action; P.add(o); roomHits.push(o); return o; };
    const staffAt = (P, color, x, z, lab, key) => {
      try { const st = measuredCharacter(1.65 * 0.9, color); P.add(st.g); st.place(x, 0, z); st.update?.(0, 0, 0, 0); P.updateMatrixWorld(true); st.anchorFeet?.(ROOM_Y); st.g.rotation.y = 0; st.g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); staffList.push(st); roomStaff[key] = st; } catch (e) { console.warn('[theme5] room staff', e); }
    };
    // 궁등 (육각 비단 등롱): 천장에서 내려오는 줄 + 금 뚜껑 · 받침 + 붉은 술
    const lantern = (P, x, y, z, s = 1) => {
      const G = new T.Group(); G.position.set(x, y, z); G.scale.setScalar(s); P.add(G);
      cyl(G, 0.012, 0.012, 0.9, 6, Mm.gold, 0, 0.36, 0);
      cyl(G, 0.3, 0.3, 0.6, 6, Mm.silk, 0, -0.3, 0);
      cyl(G, 0.2, 0.33, 0.12, 6, Mm.gold, 0, 0.3, 0); cyl(G, 0.33, 0.2, 0.12, 6, Mm.gold, 0, -0.42, 0);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cyl(G, 0.018, 0.018, 0.62, 4, Mm.gold, Math.cos(a) * 0.3, -0.31, Math.sin(a) * 0.3); const tz = new T.Mesh(new T.ConeGeometry(0.03, 0.32, 6), Mm.silk); tz.position.set(Math.cos(a) * 0.31, -0.62, Math.sin(a) * 0.31); tz.rotation.x = Math.PI; G.add(tz); }
      return G;
    };
    const light = (P, x, y, z, I = 30, d = 16, c = 0xffc27a) => { const l = new T.PointLight(c, I, d, 2); l.position.set(x, y, z); P.add(l); return l; };
    const vase = (P, x, z, s = 1) => {
      const g = new T.LatheGeometry([[0, 0], [0.16, 0], [0.2, 0.06], [0.3, 0.32], [0.33, 0.5], [0.26, 0.74], [0.13, 0.86], [0.12, 0.98], [0.17, 1.04], [0.15, 1.06]].map(([a, b]) => new T.Vector2(a * s, b * s)), 28);
      const m = new T.Mesh(g, Mm.porc); m.position.set(x, 0.62, z); P.add(m);
      cyl(P, 0.3 * s, 0.34 * s, 0.6, 8, Mm.zitan, x, 0, z); cyl(P, 0.36 * s, 0.36 * s, 0.04, 8, Mm.gold, x, 0.58, z);
    };
    const censer = (P, x, z) => { // 세 발 청동 향로 (재현품)
      const G = new T.Group(); G.position.set(x, 0, z); P.add(G);
      const bowl = new T.Mesh(new T.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), Mm.bronze); bowl.position.y = 0.72; G.add(bowl);
      for (let k = 0; k < 3; k++) { const a = k * 2.094; const leg = new T.Mesh(new T.CylinderGeometry(0.04, 0.06, 0.5, 8), Mm.bronze); leg.position.set(Math.cos(a) * 0.22, 0.25, Math.sin(a) * 0.22); G.add(leg); }
      for (const s of [-1, 1]) { const ear = new T.Mesh(new T.TorusGeometry(0.08, 0.02, 6, 12, Math.PI), Mm.bronze); ear.position.set(s * 0.2, 1.0, 0); G.add(ear); }
      const lid = new T.Mesh(new T.ConeGeometry(0.22, 0.24, 16), Mm.bronze); lid.position.y = 1.02; G.add(lid);
      cyl(G, 0.42, 0.42, 0.06, 20, Mm.stone, 0, 0, 0);
    };
    // ---- 방 껍데기: 바닥 · 벽 · 천장 · 기둥 · 들보 · 창 · 문 ----
    const shell = (key, opt) => {
      const r = ROOMS[key], { W, D, H } = r, G = new T.Group(); G.position.set(r.cx, ROOM_Y, r.cz); roomRoot.add(G); r.G = G;
      const fl = plane(G, W, D, opt.floor, 0, 0.001, 0, -Math.PI / 2); setUV(fl, W / opt.fRep, D / opt.fRep);
      if (!opt.hole) { const ce = plane(G, W, D, opt.ceil, 0, H, 0, Math.PI / 2); setUV(ce, W / 1.6, D / 1.6); }
      else { const [hx, hz, hs] = opt.hole, x0 = hx - hs / 2, x1 = hx + hs / 2, z0 = hz - hs / 2, z1 = hz + hs / 2; // 가운데 藻井 구멍을 남긴 천장
        for (const [w, d, x, z] of [[W, z0 + D / 2, 0, (z0 - D / 2) / 2], [W, D / 2 - z1, 0, (z1 + D / 2) / 2], [x0 + W / 2, hs, (x0 - W / 2) / 2, hz], [W / 2 - x1, hs, (x1 + W / 2) / 2, hz]]) { const ce = plane(G, w, d, opt.ceil, x, H, z, Math.PI / 2); setUV(ce, w / 1.6, d / 1.6); } }
      const skG = [];
      for (const [w, x, z, ry] of [[W, 0, -D / 2, 0], [W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]]) {
        plane(G, w, H, opt.wall, x, H / 2, z, 0, ry); // 위 벽
        const sw = Math.abs(Math.sin(ry)) > 0.5; // 옆벽: 모서리에서 앞 · 뒷벽 띠와 겹치지 않게 두께만큼 짧게 (모서리 깜빡임 방지, 2026-12-13)
        // 문 벽(+z)은 문 자리(가운데 ±0.93)를 비움: 아래 띠 · 금띠가 문짝 바로 뒤 1cm에서 겹쳐 깜빡이고 금띠가 문을 가로지르던 것 (2026-12-13)
        const parts = (full) => (ry === Math.PI ? [[-full / 2, -0.93], [0.93, full / 2]] : [[-full / 2, full / 2]]);
        for (const [a, b] of parts(sw ? w - 0.16 : w)) { const c = (a + b) / 2, dado = new T.Mesh(new T.BoxGeometry(b - a, 1.0, 0.08), opt.dado); dado.position.set(x + Math.sin(ry) * 0.04 + Math.cos(ry) * c, 0.5, z + Math.cos(ry) * 0.04 - Math.sin(ry) * c); dado.rotation.y = ry; G.add(dado); }
        for (const [a, b] of parts(sw ? w - 0.24 : w)) { const c = (a + b) / 2, tr = new T.Mesh(new T.BoxGeometry(b - a, 0.06, 0.12), Mm.gold); tr.position.set(x + Math.sin(ry) * 0.06 + Math.cos(ry) * c, 1.03, z + Math.cos(ry) * 0.06 - Math.sin(ry) * c); tr.rotation.y = ry; G.add(tr); }
        for (const [a, b] of parts(sw ? w - 0.24 : w)) { const c = (a + b) / 2, sk = new T.BoxGeometry(b - a, 0.1, 0.11); sk.rotateY(ry); sk.translate(x + Math.sin(ry) * 0.055 + Math.cos(ry) * c, 0.0515, z + Math.cos(ry) * 0.055 - Math.sin(ry) * c); skG.push(sk); } // 걸레받이 (2026-12-13 마감: 아래 띠와 바닥 사이)
        const bm = new T.Mesh(new T.BoxGeometry(sw ? w - 0.6 : w, 0.5, 0.3), Mm.beam); bm.position.set(x + Math.sin(ry) * 0.15, H - 0.25, z + Math.cos(ry) * 0.15); bm.rotation.y = ry; setUV(bm, w / 4, 1); G.add(bm);
      }
      { const sm = new T.Mesh(mergeUV(skG), Mm.zitan); sm.name = 't5-room-skirting'; G.add(sm); }
      // 붉은 옻칠 기둥 (금 받침 · 금 주두)
      for (const [x, z] of opt.cols) { cyl(G, 0.22, 0.24, H - 0.5, 20, Mm.red, x, 0.18, z); cyl(G, 0.34, 0.36, 0.18, 20, Mm.stone, x, 0, z); cyl(G, 0.27, 0.25, 0.14, 20, Mm.gold, x, H - 0.66, z); cyl(G, 0.25, 0.25, 0.05, 20, Mm.gold, x, 0.18, z); r.rects.push([x - 0.36, x + 0.36, z - 0.36, z + 0.36]); }
      // 격자창 (빛 비치는 창호)
      for (const [x, z, ry, w, h, y] of opt.wins) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); plane(g, w, h, Mm.lattice, 0, 0, 0.06); box(g, w + 0.16, 0.1, 0.14, Mm.red, 0, h / 2, 0.04); box(g, w + 0.16, 0.1, 0.14, Mm.red, 0, -h / 2 - 0.1, 0.04); box(g, 0.1, h, 0.14, Mm.red, -w / 2 - 0.03, -h / 2, 0.04); box(g, 0.1, h, 0.14, Mm.red, w / 2 + 0.03, -h / 2, 0.04); }
      // 문 (+z 벽 가운데): 붉은 두 짝 문 + 금 문못 + 위 격자 + 금 문고리. 문 앞을 누르거나 문으로 걸어 나가면 밖으로
      { const g = new T.Group(); g.position.set(0, 0, D / 2 - 0.05); g.rotation.y = Math.PI; G.add(g);
        for (const s of [-1, 1]) { box(g, 0.78, 2.5, 0.08, Mm.red, s * 0.4, 0, 0); plane(g, 0.62, 0.9, Mm.lattice, s * 0.4, 1.9, 0.05);
          for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const st = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), Mm.gold); st.position.set(s * 0.4 + (j - 1) * 0.2, 0.35 + i * 0.3, 0.06); g.add(st); }
          const ring = new T.Mesh(new T.TorusGeometry(0.07, 0.015, 8, 20), Mm.gold); ring.position.set(s * 0.12, 1.25, 0.07); g.add(ring); }
        box(g, 2.0, 0.18, 0.2, Mm.gold, 0, 2.5, 0); box(g, 0.12, 2.6, 0.2, Mm.gold, -0.86, 0, 0); box(g, 0.12, 2.6, 0.2, Mm.gold, 0.86, 0, 0); box(g, 1.9, 0.06, 0.4, Mm.stone, 0, 0, 0);
        hit(G, 1.8, 2.6, 0.6, 0, 0, D / 2 - 0.3, 'exit'); }
      // 실내 등: 반구광 + 등롱 옆 점광원 (바깥을 숨겨도 방이 밝게)
      const hl = new T.HemisphereLight(0xffe6c4, 0x3a2016, opt.hemi || 1.25); hl.position.set(0, H, 0); G.add(hl);
      return G;
    };
    // 藻井: 천장 가운데 우물 (채색 우물벽 → 금빛 팔각 계단 → 청록 꽃 천장 + 여의주를 문 금 장식)
    const caisson = (G, cx0, cz0, H) => { const g = new T.Group(); g.position.set(cx0, H, cz0); G.add(g); const hs = 3.0;
      for (const [x, z, ry] of [[0, -hs / 2, 0], [0, hs / 2, Math.PI], [-hs / 2, 0, Math.PI / 2], [hs / 2, 0, -Math.PI / 2]]) { const w = plane(g, hs, 0.7, Mm.beamDS, x, 0.35, z, 0, ry); setUV(w, 1, 1); }
      for (let i = 0; i < 3; i++) { const s = hs - 0.3 - i * 0.55, y = 0.7 + i * 0.22; const rg = new T.Mesh(new T.RingGeometry(s / 2 - 0.3, s / 2 + 0.25, 8), Mm.gold); rg.rotation.x = Math.PI / 2; rg.rotation.z = Math.PI / 8; rg.position.y = y; g.add(rg);
        const wl = new T.Mesh(new T.CylinderGeometry(s / 2 - 0.29, s / 2 - 0.29, 0.22, 8, 1, true), i % 2 ? Mm.goldIn : Mm.beamIn); wl.rotation.y = Math.PI / 8; wl.position.y = y + 0.11; g.add(wl); }
      // 2026-12-13 마감: 네모 우물벽 위 모서리 4곳 (팔각 금테 바깥) 이 뚫려 하늘(검정)이 보이던 것 → 팔각 구멍 난 덮개 판 (금테보다 5mm 위, 금테 뒤에 숨는 만큼 겹침)
      { const sq = new T.Shape([[-hs / 2, -hs / 2], [hs / 2, -hs / 2], [hs / 2, hs / 2], [-hs / 2, hs / 2]].map(([a, b]) => new T.Vector2(a, b))), ho = new T.Path(), R0 = (hs - 0.3) / 2 + 0.2;
        for (let k = 0; k <= 8; k++) { const a = Math.PI / 8 + (k / 8) * Math.PI * 2; if (k) ho.lineTo(Math.cos(a) * R0, Math.sin(a) * R0); else ho.moveTo(Math.cos(a) * R0, Math.sin(a) * R0); }
        sq.holes.push(ho); const lg = new T.ShapeGeometry(sq); lg.rotateX(Math.PI / 2); const lid = new T.Mesh(lg, Mm.gold); lid.position.y = 0.705; g.add(lid); }
      const top = new T.Mesh(new T.CircleGeometry(0.62, 8), Mm.coffer); top.rotation.x = Math.PI / 2; top.rotation.z = Math.PI / 8; top.position.y = 1.36; g.add(top);
      const pearl = new T.Mesh(new T.SphereGeometry(0.2, 24, 16), Mm.pearl); pearl.position.y = 0.95; g.add(pearl); cyl(g, 0.01, 0.01, 0.25, 6, Mm.gold, 0, 1.1, 0);
      light(g, 0, 0.5, 0, 6, 4, 0xffe0a0); };
    // ===== 안내데스크: 궁전 접견실 =====
    { const r = ROOMS.desk, { W, D, H } = r;
      const G = shell('desk', { hole: [0, 0.2, 3.0], floor: Mm.floor, fRep: 2.4, ceil: Mm.coffer, wall: Mm.redWall, dado: Mm.zitanP,
        cols: [[-5.6, -3.4], [5.6, -3.4], [-5.6, 0.4], [5.6, 0.4], [-5.6, 3.6], [5.6, 3.6]],
        wins: [[-W / 2 + 0.02, -1.5, Math.PI / 2, 1.9, 1.9, 2.95], [-W / 2 + 0.02, 2.0, Math.PI / 2, 1.9, 1.9, 2.95], [W / 2 - 0.02, -1.5, -Math.PI / 2, 1.9, 1.9, 2.95], [W / 2 - 0.02, 2.0, -Math.PI / 2, 1.9, 1.9, 2.95], [-3.2, D / 2 - 0.02, Math.PI, 1.6, 1.9, 2.95], [3.2, D / 2 - 0.02, Math.PI, 1.6, 1.9, 2.95]] });
      // 붉은 카펫 (문 → 카운터)
      { const c = plane(G, 2.0, 6.0, Mm.carpet, 0, 0.012, 1.9, -Math.PI / 2); setUV(c, 1, 1); }
      caisson(G, 0, 0.2, H);
      // 자단 카운터 (금 테 · 회문 판)
      const cz = -1.5;
      box(G, 4.4, 0.72, 0.85, Mm.zitan, 0, 0.08, cz); { const f = plane(G, 4.3, 0.64, Mm.zitanP, 0, 0.44, cz + 0.43); setUV(f, 2.2, 1); }
      box(G, 4.6, 0.07, 1.0, Mm.black, 0, 0.8, cz); box(G, 4.62, 0.03, 1.02, Mm.gold, 0, 0.87, cz); box(G, 4.5, 0.1, 0.9, Mm.gold, 0, 0, cz);
      for (const s of [-1, 1]) { const v = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), Mm.jade); v.position.set(s * 1.7, 0.96, cz + 0.1); G.add(v); }
      { const bell = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.1, 16), Mm.gold); bell.position.set(1.2, 0.95, cz + 0.2); G.add(bell); }
      r.rects.push([-2.35, 2.35, cz - 0.55, cz + 0.55]);
      hit(G, 4.6, 2.4, 1.6, 0, 0, cz - 0.3, 'desk');
      staffAt(G, 0x3a6fb0, 0, cz - 0.85, TXT.deskStaff, 'desk');
      // 금박 병풍 (6폭) + 위 편액
      { const g = new T.Group(); g.position.set(0, 0, -D / 2 + 0.45); G.add(g); const n = 6, pw2 = 1.0;
        for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * pw2, a = (i % 2 ? 1 : -1) * 0.12; const p = new T.Group(); p.position.set(x, 0, 0); p.rotation.y = a; g.add(p);
          const pm = new T.Mesh(new T.PlaneGeometry(pw2 - 0.08, 2.3), Mm.screen); pm.position.set(0, 1.45, 0.03); const uv = pm.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i) / n); p.add(pm);
          box(p, pw2, 0.08, 0.06, Mm.zitan, 0, 2.6, 0); box(p, pw2, 0.3, 0.06, Mm.zitan, 0, 0.0, 0); box(p, 0.05, 2.68, 0.06, Mm.zitan, -pw2 / 2, 0, 0); }
        box(g, 6.4, 0.12, 0.5, Mm.zitan, 0, 0, 0); r.rects.push([-3.3, 3.3, -D / 2, -D / 2 + 0.8]);
        plaque(g, TXT.desk, 0, 3.35, 0.05, 0, 2.6, { w: 1024, h: 300, bg: '#2a2350' }); box(g, 2.8, 0.06, 0.08, Mm.gold, 0, 3.69, 0); box(g, 2.8, 0.06, 0.08, Mm.gold, 0, 2.94, 0); }
      // 청화백자 꽃병 · 향로 · 등롱
      vase(G, -3.1, -2.4, 1.15); vase(G, 3.1, -2.4, 1.15); r.rects.push([-3.5, -2.7, -2.8, -2.0], [2.7, 3.5, -2.8, -2.0]);
      censer(G, -4.4, 2.0); censer(G, 4.4, 2.0); r.rects.push([-4.85, -3.95, 1.55, 2.45], [3.95, 4.85, 1.55, 2.45]);
      for (const [x, z] of [[-3.2, -0.6], [3.2, -0.6], [-3.2, 3.0], [3.2, 3.0]]) lantern(G, x, H - 1.25, z, 1.0);
      light(G, -3.2, H - 1.6, -0.6, 26); light(G, 3.2, H - 1.6, -0.6, 26); light(G, 0, H - 1.2, 2.6, 22); light(G, 0, 2.6, -0.2, 14, 8, 0xffe0b0);
      // 붉은 옻칠 장식장 (좌우 벽 앞) 위 옥 · 도자 장식
      for (const s of [-1, 1]) { box(G, 0.5, 1.15, 1.6, Mm.zitan, s * (W / 2 - 0.45), 0, -3.6); box(G, 0.56, 0.04, 1.66, Mm.gold, s * (W / 2 - 0.45), 1.15, -3.6); const j = new T.Mesh(new T.TorusKnotGeometry(0.12, 0.04, 48, 8), Mm.jade); j.position.set(s * (W / 2 - 0.45), 1.42, -3.9); G.add(j); const v = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), Mm.porc); v.position.set(s * (W / 2 - 0.45), 1.33, -3.25); G.add(v); r.rects.push(s < 0 ? [-W / 2, -W / 2 + 0.75, -4.45, -2.75] : [W / 2 - 0.75, W / 2, -4.45, -2.75]); }
    }
    // ===== 추억 공방: 다보각 진열장 + 작업대 장인 공방 =====
    { const r = ROOMS.shop, { W, D, H } = r;
      const G = shell('shop', { hole: [0, 0.8, 3.0], floor: Mm.floor, fRep: 2.4, ceil: Mm.coffer, wall: Mm.redWall, dado: Mm.zitanP, hemi: 1.3,
        cols: [[-6.05, 0.3], [6.05, 0.3], [-6.05, 3.9], [6.05, 3.9], [-4.5, -5.45], [4.5, -5.45]],
        wins: [[-W / 2 + 0.02, 2.1, Math.PI / 2, 1.7, 1.9, 2.95], [W / 2 - 0.02, 2.1, -Math.PI / 2, 1.7, 1.9, 2.95], [-3.4, D / 2 - 0.02, Math.PI, 1.6, 1.9, 2.95], [3.4, D / 2 - 0.02, Math.PI, 1.6, 1.9, 2.95]] });
      caisson(G, 0, 0.8, H);
      { const rg = plane(G, 3.6, 3.6, Mm.rug, 0, 0.012, 1.9, -Math.PI / 2); void rg; }
      // ---- 궁전풍 유리관 재질 (2026-12-13 태현님 요청: 추억 공방 유리관을 테마에 맞게) ----
      // 진짜 유리 느낌: 투명 + 약한 반사 줄(캔버스) + 깊이 쓰기 끔(휴대폰 부담 적게, transmission 안 씀) · 모서리 빛 띠 · 노란 황실 비단 깔개
      const T_glass = tex('glassStreak', 256, 256, (g, w, h) => {
        g.fillStyle = '#b9d3df'; g.fillRect(0, 0, w, h); { const gv = g.createLinearGradient(0, 0, 0, h); gv.addColorStop(0, 'rgba(255,255,255,0.25)'); gv.addColorStop(1, 'rgba(120,160,180,0.2)'); g.fillStyle = gv; g.fillRect(0, 0, w, h); }
        for (const [x, ww, a] of [[40, 34, 0.55], [92, 10, 0.4], [170, 22, 0.3]]) { const gr = g.createLinearGradient(x, 0, x + ww, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.5); g.translate(-w / 2, -h / 2); g.fillStyle = gr; g.fillRect(x - 60, -h, ww, h * 3); g.restore(); }
      });
      const T_silkY = tex('silkYellow', 256, 256, (g, w, h) => { // 황실 비단: 노랑 + 금 구름 · 원 무늬
        g.fillStyle = '#e8b830'; g.fillRect(0, 0, w, h);
        for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(255,240,170,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 1, 3); }
        g.strokeStyle = 'rgba(190,120,20,0.55)'; g.lineWidth = 3;
        for (const [cx, cy] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { g.beginPath(); g.arc(cx, cy, 26, 0, Math.PI * 2); g.stroke(); for (let a = 0; a < 3; a++) { g.beginPath(); g.arc(cx - 18 + a * 18, cy + 34, 10, Math.PI, 0); g.stroke(); } }
      }, 1, 1);
      const T_cloud = tex('cloudPanel', 512, 256, (g, w, h) => { // 자단 받침 앞판: 금 如意 구름무늬
        g.fillStyle = '#3a1c1a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b25c'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
        const cloud = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 6 / s; g.beginPath(); g.arc(0, 0, 22, Math.PI * 0.9, Math.PI * 2.1); g.arc(30, 6, 16, Math.PI * 1.1, Math.PI * 2.2); g.arc(-28, 8, 14, Math.PI * 0.6, Math.PI * 1.9); g.stroke(); g.beginPath(); g.moveTo(-40, 22); g.quadraticCurveTo(0, 40, 44, 22); g.stroke(); g.restore(); };
        g.strokeStyle = '#e2bf66'; cloud(w / 2, h / 2 - 6, 1.6); cloud(w * 0.18, h / 2, 0.9); cloud(w * 0.82, h / 2, 0.9);
      });
      Object.assign(Mm, {
        glass: std('glassPal', { color: 0xffffff, map: T_glass, emissiveMap: T_glass, emissive: 0x9fc0d0, emissiveIntensity: 0.18, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.3, depthWrite: false, side: T.DoubleSide }),
        glassEdge: std('glassEdge', { color: 0xf4fbff, emissive: 0xd6eeff, emissiveIntensity: 0.9, transparent: true, opacity: 0.8, depthWrite: false, roughness: 0.1 }),
        silkY: std('silkY', { map: T_silkY, roughness: 0.65, emissive: 0x6a4a08, emissiveIntensity: 0.35 }), cloudP: std('cloudP', { map: T_cloud, roughness: 0.4 }),
        caseGlow: std('caseGlow', { color: 0xfff1c8, emissive: 0xffd68a, emissiveIntensity: 1.2 }),
      });
      // 유리 상자: 너비 w · 깊이 d · 높이 h, 바닥 y0 (그룹 지역 좌표). 붉은 옻칠 기둥 틀 + 금 모서리 + 모서리 빛 + 위 조명 띠
      const glassBox = (g, w, d, h, y0, opt = {}) => {
        for (const [x, z, ry, ww] of [[0, d / 2, 0, w], [0, -d / 2, Math.PI, w], [-w / 2, 0, -Math.PI / 2, d], [w / 2, 0, Math.PI / 2, d]]) { if (opt.noBack && z < 0) continue; const p = plane(g, ww, h, Mm.glass, x, y0 + h / 2, z, 0, ry); p.renderOrder = 2; }
        if (!opt.noTop) { const t = plane(g, w, d, Mm.glass, 0, y0 + h, 0, -Math.PI / 2); t.renderOrder = 2; }
        const fm = opt.frame || Mm.red, k = 0.045;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (opt.noBack && sz < 0) continue; box(g, k, h, k, fm, sx * w / 2, y0, sz * d / 2); const c = box(g, 0.09, 0.09, 0.09, Mm.gold, sx * w / 2, y0 + h - 0.045, sz * d / 2); void c; box(g, 0.08, 0.06, 0.08, Mm.gold, sx * w / 2, y0, sz * d / 2);
          const e = box(g, 0.012, h - 0.1, 0.012, Mm.glassEdge, sx * (w / 2 - 0.03), y0 + 0.05, sz * (d / 2 - 0.03)); e.renderOrder = 3; }
        for (const sz of [-1, 1]) { if (opt.noBack && sz < 0) continue; box(g, w + k, k, k, fm, 0, y0 + h - k, sz * d / 2); }
        for (const sx of [-1, 1]) box(g, k, k, d + k, fm, sx * w / 2, y0 + h - k, 0);
        for (const sz of [-1, 1]) { if (opt.noBack && sz < 0) continue; for (const yy of [y0 + 0.03, y0 + h - 0.06]) { const e = box(g, w - 0.08, 0.012, 0.012, Mm.glassEdge, 0, yy, sz * (d / 2 - 0.02)); e.renderOrder = 3; } }
        box(g, w - 0.1, 0.02, 0.03, Mm.caseGlow, 0, y0 + h - 0.07, d / 2 - 0.08); // 위 조명 띠 (안쪽 은은한 빛)
      };
      // 다보각 (多宝阁): 크기가 다른 칸이 엇갈린 자단 진열장. glass = 앞에 유리문을 단 유리 진열장(칸마다 장난감 진열 자리) / 아니면 도자 · 옥 · 청동 장식
      const duobao = (x0, z0, ry, len, H2, rows, glass = false) => {
        const g = new T.Group(); g.position.set(x0, 0, z0); g.rotation.y = ry; G.add(g); const dep = 0.5;
        box(g, len + 0.12, 0.22, dep + 0.06, Mm.zitan, 0, 0, 0); box(g, len + 0.16, 0.1, dep + 0.1, Mm.zitan, 0, H2, 0); box(g, len + 0.2, 0.03, dep + 0.12, Mm.gold, 0, H2 + 0.1, 0);
        { const f = plane(g, len, 0.2, Mm.cloudP, 0, 0.11, dep / 2 + 0.035); setUV(f, len / 1.6, 1); }
        const back = plane(g, len, H2 - 0.22, glass ? Mm.silkY : Mm.lacq, 0, 0.22 + (H2 - 0.22) / 2, -dep / 2 + 0.01); if (glass) setUV(back, len / 1.2, (H2 - 0.22) / 1.2);
        for (const s of [-1, 1]) box(g, 0.08, H2 - 0.22, dep, Mm.zitan, s * (len / 2 - 0.04), 0.22, 0);
        const rh = (H2 - 0.22) / rows.length; const fwd = [Math.sin(ry), Math.cos(ry)];
        for (let i = 0; i < rows.length; i++) {
          const y0 = 0.22 + i * rh; if (i) { box(g, len - 0.1, 0.05, dep, Mm.zitan, 0, y0 - 0.025, 0); box(g, len - 0.1, 0.012, 0.02, Mm.gold, 0, y0 + 0.02, dep / 2 - 0.004); } // 금줄 앞면이 선반 앞면과 같은 면이라 깜빡임 → 6mm 앞으로
          if (glass) { const sk = plane(g, len - 0.1, dep - 0.04, Mm.silkY, 0, y0 + 0.004, 0, -Math.PI / 2); setUV(sk, len / 1.2, 0.4); }
          const cuts = rows[i]; let prev = -len / 2;
          for (let k = 0; k <= cuts.length; k++) {
            const u = k < cuts.length ? -len / 2 + cuts[k] * len : len / 2;
            if (k < cuts.length) box(g, 0.05, rh - 0.03, dep, Mm.zitan, u, y0, 0);
            const mid = (prev + u) / 2, wid = u - prev;
            if (glass && wid > 0.35) { const wx = x0 + Math.cos(ry) * mid + Math.sin(ry) * 0.02, wz = z0 - Math.sin(ry) * mid + Math.cos(ry) * 0.02; showSlots.push({ x: r.cx + wx, y: ROOM_Y + y0 + 0.012, z: r.cz + wz, max: Math.min(0.42, rh - 0.16, wid - 0.14), ry: Math.atan2(-fwd[0], -fwd[1]) }); }
            else if (!glass && wid > 0.35) { // 장식: 칸 가운데 도자 · 옥 · 청동 (재현품 느낌, 글자 없음)
              const dk = (i * 5 + k * 3) % 4, s = Math.min(1, (rh - 0.1) / 0.6);
              if (dk === 0) { const v = new T.Mesh(new T.LatheGeometry([[0, 0], [0.08, 0], [0.13, 0.12], [0.14, 0.22], [0.08, 0.36], [0.06, 0.42], [0.09, 0.46]].map(([a, b]) => new T.Vector2(a * s, b * s)), 20), Mm.porc); v.position.set(mid, y0, -0.02); g.add(v); }
              else if (dk === 1) { const d2 = new T.Mesh(new T.TorusGeometry(0.11 * s, 0.035 * s, 10, 28), Mm.jade); d2.position.set(mid, y0 + 0.16 * s, -0.06); g.add(d2); box(g, 0.12, 0.03, 0.08, Mm.zitan, mid, y0, -0.06); }
              else if (dk === 2) { const b2 = new T.Group(); b2.position.set(mid, y0, -0.03); g.add(b2); box(b2, 0.24 * s, 0.16 * s, 0.18 * s, Mm.bronze, 0, 0.06 * s, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(b2, 0.015, 0.015, 0.06 * s, 6, Mm.bronze, sx * 0.09 * s, 0, sz * 0.06 * s); for (const sx of [-1, 1]) box(b2, 0.03, 0.06 * s, 0.03, Mm.bronze, sx * 0.08 * s, 0.22 * s, 0); }
              else { const p2 = new T.Mesh(new T.SphereGeometry(0.12 * s, 18, 12), Mm.porc); p2.scale.y = 1.25; p2.position.set(mid, y0 + 0.15 * s, -0.04); g.add(p2); }
              if (wid > 0.75) { const v = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), (i + k) % 2 ? Mm.jade : Mm.porc); v.scale.y = 1.35; v.position.set(prev + 0.13, y0 + 0.08, -0.1); g.add(v); }
            }
            prev = u;
          }
        }
        if (glass) { // 유리문: 위아래 두 짝씩, 자단 문틀 + 금 손잡이
          const gh = H2 - 0.22, gz = dep / 2 + 0.012, p = plane(g, len - 0.1, gh - 0.02, Mm.glass, 0, 0.22 + gh / 2, gz + 0.008); p.renderOrder = 2; // 유리를 선반 끝에서 2cm (문틀 안)
          for (const x of [-len / 2 + 0.05, 0, len / 2 - 0.05]) box(g, 0.05, gh, 0.03, Mm.zitan, x, 0.22, gz + 0.01);
          for (const y of [0.22, 0.22 + gh / 2 - 0.02, 0.22 + gh - 0.04]) box(g, len - 0.06, 0.04, 0.03, Mm.zitan, 0, y, gz + 0.01);
          for (const s of [-1, 1]) { const h2 = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), Mm.gold); h2.position.set(s * 0.06, 0.22 + gh * 0.45, gz + 0.04); g.add(h2); }
          const e = box(g, len - 0.16, 0.015, 0.015, Mm.glassEdge, 0, 0.22 + gh - 0.08, gz - 0.02); e.renderOrder = 3;
          box(g, len - 0.2, 0.02, 0.03, Mm.caseGlow, 0, H2 - 0.06, dep / 2 - 0.12);
        }
        const rx = Math.abs(Math.cos(ry)) * len / 2 + Math.abs(Math.sin(ry)) * dep / 2, rz = Math.abs(Math.sin(ry)) * len / 2 + Math.abs(Math.cos(ry)) * dep / 2;
        r.rects.push([x0 - rx - 0.05, x0 + rx + 0.05, z0 - rz - 0.05, z0 + rz + 0.05]);
      };
      // 독립 유리관: 자단 받침(금 구름무늬 앞판 · 네 다리 · 금 발) + 노란 비단 2단 깔개 + 유리 상자 + 금 꼭대기 장식. 장난감 4개(앞 2 · 뒤 2단 2)
      const vitrine = (x0, z0, ry = 0) => {
        const g = new T.Group(); g.position.set(x0, 0, z0); g.rotation.y = ry; G.add(g); const w = 1.4, d = 0.9, top = 0.82, gh = 0.95;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = cyl(g, 0.045, 0.06, 0.3, 10, Mm.zitan, sx * (w / 2 - 0.08), 0.04, sz * (d / 2 - 0.08)); void lg; cyl(g, 0.07, 0.07, 0.04, 10, Mm.gold, sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.08)); }
        box(g, w, top - 0.34, d, Mm.zitan, 0, 0.34, 0); box(g, w + 0.08, 0.05, d + 0.08, Mm.zitan, 0, top - 0.05, 0); box(g, w + 0.1, 0.02, d + 0.1, Mm.gold, 0, top - 0.005, 0);
        for (const [x, z, ry2, ww] of [[0, d / 2 + 0.002, 0, w], [0, -d / 2 - 0.002, Math.PI, w], [-w / 2 - 0.002, 0, -Math.PI / 2, d], [w / 2 + 0.002, 0, Math.PI / 2, d]]) { const f = plane(g, ww - 0.02, top - 0.4, Mm.cloudP, x, 0.34 + (top - 0.4) / 2, z, 0, ry2); setUV(f, ww / 1.4, 1); }
        box(g, w - 0.06, 0.02, d - 0.06, Mm.silkY, 0, top, 0); box(g, w - 0.1, 0.16, d * 0.44, Mm.silkY, 0, top + 0.02, -d * 0.2);
        glassBox(g, w - 0.02, d - 0.02, gh, top + 0.015);
        box(g, w + 0.06, 0.05, d + 0.06, Mm.zitan, 0, top + gh + 0.02, 0); box(g, w + 0.08, 0.02, d + 0.08, Mm.gold, 0, top + gh + 0.07, 0);
        const fin = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), Mm.gold); fin.position.set(0, top + gh + 0.16, 0); g.add(fin); cyl(g, 0.05, 0.08, 0.06, 12, Mm.gold, 0, top + gh + 0.09, 0);
        const fw = [Math.sin(ry), Math.cos(ry)], toyRy = Math.atan2(-fw[0], -fw[1]);
        const put = (lx, ly, lz) => { const wx = x0 + Math.cos(ry) * lx + Math.sin(ry) * lz, wz = z0 - Math.sin(ry) * lx + Math.cos(ry) * lz; showSlots.push({ x: r.cx + wx, y: ROOM_Y + ly, z: r.cz + wz, max: 0.36, ry: toyRy }); };
        put(-0.33, top + 0.025, 0.2); put(0.33, top + 0.025, 0.2); put(-0.33, top + 0.185, -0.2); put(0.33, top + 0.185, -0.2);
        const rx = Math.abs(Math.cos(ry)) * w / 2 + Math.abs(Math.sin(ry)) * d / 2, rz = Math.abs(Math.sin(ry)) * w / 2 + Math.abs(Math.cos(ry)) * d / 2;
        r.rects.push([x0 - rx - 0.06, x0 + rx + 0.06, z0 - rz - 0.06, z0 + rz + 0.06]);
      };
      // 진열 순서 = 장난감이 놓이는 순서: 가운데 독립 유리관 → 좌우 유리 진열장. 뒤 큰 다보각은 장식 전용
      vitrine(-2.45, 0.05, 0.28); vitrine(2.45, 0.05, -0.28); // 입장 화면(휴대폰 세로 포함)에서 양쪽 유리관이 보이게 안쪽으로
      const ROWS = [[0.22, 0.5, 0.78], [0.33, 0.62], [0.18, 0.45, 0.72], [0.3, 0.55, 0.8]];
      // 벽에서 40cm (뒷판 · 선반이 벽의 금 띠 · 벽면과 겹쳐 깜빡이지 않게, 2026-12-13)
      duobao(-W / 2 + 0.4, -3.0, Math.PI / 2, 3.6, 3.1, [[0.5], [0.33, 0.68], [0.5], [0.4]], true);
      duobao(W / 2 - 0.4, -3.0, -Math.PI / 2, 3.6, 3.1, [[0.5], [0.33, 0.68], [0.5], [0.4]], true);
      duobao(0, -D / 2 + 0.4, 0, 8.0, 3.3, ROWS);
      // 작업대: 자단 긴 탁자 + 붓걸이 · 벼루 · 비단 두루마리 · 도자 그릇 · 점토 인형
      const bz = -1.4;
      box(G, 3.8, 0.08, 1.2, Mm.zitan, 0, 0.86, bz); box(G, 3.86, 0.025, 1.26, Mm.gold, 0, 0.94, bz);
      for (const sx of [-1.75, 1.75]) for (const sz of [-0.5, 0.5]) box(G, 0.1, 0.86, 0.1, Mm.zitan, sx, 0, bz + sz);
      box(G, 3.6, 0.06, 1.0, Mm.zitan, 0, 0.18, bz);
      { const rack = new T.Group(); rack.position.set(-1.3, 0.96, bz - 0.25); G.add(rack); box(rack, 0.7, 0.04, 0.1, Mm.zitan, 0, 0.42, 0); for (const s of [-1, 1]) box(rack, 0.04, 0.46, 0.1, Mm.zitan, s * 0.33, 0, 0); for (let k = 0; k < 5; k++) { cyl(rack, 0.012, 0.012, 0.3, 6, Mm.wood, -0.24 + k * 0.12, 0.08, 0); const tip = new T.Mesh(new T.ConeGeometry(0.02, 0.08, 6), Mm.black); tip.position.set(-0.24 + k * 0.12, 0.05, 0); tip.rotation.x = Math.PI; rack.add(tip); } }
      box(G, 0.34, 0.05, 0.24, Mm.black, -0.5, 0.96, bz + 0.15);
      for (const [x, c] of [[0.35, 0xb3261e], [0.62, 0x1f4f8c], [0.89, 0xd4a94f]]) { const roll = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.8, 16), std('silk' + c, { color: c, roughness: 0.55, metalness: 0.1 })); roll.rotation.x = Math.PI / 2; roll.position.set(x, 1.03, bz - 0.05); G.add(roll); }
      { const b = new T.Mesh(new T.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Mm.porc); b.position.set(1.45, 1.12, bz + 0.2); G.add(b); }
      { const fig = new T.Group(); fig.position.set(-0.05, 0.96, bz + 0.25); G.add(fig); const cl = std('clay', { color: 0xc98b5e, roughness: 0.9 }); const bd = new T.Mesh(new T.SphereGeometry(0.1, 14, 10), cl); bd.position.y = 0.1; bd.scale.set(1, 0.85, 1.25); fig.add(bd); const hd = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), cl); hd.position.set(0, 0.2, 0.1); fig.add(hd); for (const s of [-1, 1]) { const e = new T.Mesh(new T.ConeGeometry(0.025, 0.06, 6), cl); e.position.set(s * 0.04, 0.27, 0.1); fig.add(e); } }
      r.rects.push([-2.0, 2.0, bz - 0.7, bz + 0.7]);
      hit(G, 4.0, 2.4, 2.0, 0, 0, bz - 0.4, 'shop');
      staffAt(G, 0xc0587a, 0, bz - 1.0, TXT.shopStaff, 'shop');
      plaque(G, TXT.shop, 0, 4.15, -D / 2 + 0.36, 0, 2.6, { w: 1024, h: 300, bg: '#3d1d1a' });
      // 비단 걸개 (좌우 기둥 사이) · 도자 항아리 · 등롱
      vase(G, -4.6, 4.6, 1.1); vase(G, 4.6, 4.6, 1.1); r.rects.push([-5.0, -4.2, 4.2, 5.0], [4.2, 5.0, 4.2, 5.0]);
      for (const [x, z] of [[-3.0, -0.9], [3.0, -0.9], [-3.0, 3.2], [3.0, 3.2]]) lantern(G, x, H - 1.25, z, 1.0);
      light(G, -3.0, H - 1.6, -0.9, 26); light(G, 3.0, H - 1.6, -0.9, 26); light(G, 0, H - 1.3, 3.0, 22); light(G, 0, 2.6, -3.6, 20, 9, 0xffe2b8);
      censer(G, -4.6, 1.4); censer(G, 4.6, 1.4); r.rects.push([-5.05, -4.15, 0.95, 1.85], [4.15, 5.05, 0.95, 1.85]);
    }
  }
  function roomBarEl() {
    if (roomBar) return roomBar;
    const st = document.createElement('style'); st.id = 't5RoomBarCss';
    st.textContent = '#t5RoomBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:none;gap:8px}#t5RoomBar.is-on{display:flex}@media (max-width:760px){#t5RoomBar{top:auto;bottom:calc(232px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 24px);flex-wrap:wrap;justify-content:center}}#t5RoomBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3c48a;background:#f3c48a;color:#3a1712;font:600 13px/1.2 var(--t5f,serif);cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}#t5RoomBar button[data-act="exit"]{background:rgba(40,16,14,.82);color:#fbe7c6}body:has(.psw-desk.on) #t5RoomBar,body:has(dialog[open]) #t5RoomBar{display:none}@media (max-width:700px){#t5RoomBar{top:auto;bottom:206px}#t5RoomBar button{padding:8px 13px;font-size:12.5px;white-space:nowrap}}';
    document.head.append(st);
    roomBar = document.createElement('div'); roomBar.id = 't5RoomBar';
    roomBar.innerHTML = '<button type="button" data-act="main"></button><button type="button" data-act="exit"></button>';
    roomBar.addEventListener('click', (e) => { e.stopPropagation(); const a = e.target.closest('button')?.dataset.act; if (a === 'exit') exitRoom(); else if (a === 'main' && inside) { roomStaff[inside]?.nod?.(); onFacility(inside); } });
    document.body.append(roomBar); return roomBar;
  }
  let roomBarLang = -1;
  function roomBarText() { if (!roomBar || !inside) return; const i = langIdx(); if (i === roomBarLang && roomBar.dataset.k === inside) return; roomBarLang = i; roomBar.dataset.k = inside; roomBar.querySelector('[data-act="main"]').textContent = FAC_BTN[inside][i] || FAC_BTN[inside][0]; roomBar.querySelector('[data-act="exit"]').textContent = ROOM_TX.exit[i] || ROOM_TX.exit[0]; }
  function enterRoom(id, atCounter = false) {
    if (!built || !mapReady || !ROOMS[id]) return false;
    if (!roomsBuilt) buildRooms();
    if (ov) deskView(null);
    galReset?.();
    if (!inside) { roomHidden.length = 0; for (const o of scene.children) if (o !== roomRoot && o !== visitor?.g && o.visible) { o.visible = false; roomHidden.push(o); } }
    ovRoom = false;
    const r = ROOMS[id]; inside = id; roomRoot.visible = true;
    for (const k in ROOMS) if (ROOMS[k].G) ROOMS[k].G.visible = k === id;
    let [ex, ez] = atCounter ? [-0.95, r.counterZ + 1.75] : r.entry; if (id === 'shop' && innerWidth / Math.max(1, innerHeight) < 0.8) { ex *= 0.45; ez = Math.max(ez, 2.3); } // 휴대폰 세로: 양쪽 유리관이 다 보이게 가운데 쪽에서 입장
    player.x = r.cx + ex; player.z = r.cz + ez; player.y = ROOM_Y; camInit = false;
    setLook(Math.atan2(ex, -(r.counterZ - 0.9 - ez)) * 0.85, 0.04); if (playerTag) playerTag.visible = false; // 비스듬히 서서 카운터 뒤 직원이 가리지 않게
    visitor?.restoreState?.({ heading: Math.PI, phase: 0 }, player);
    const bar = roomBarEl(); roomBarLang = -1; roomBarText(); bar.classList.add('is-on');
    facBarSet(''); selMarker && (selMarker.visible = false);
    renderer.shadowMap.needsUpdate = true;
    notify(ROOM_TX.hello[id][langIdx()] || ROOM_TX.hello[id][0]);
    return true;
  }
  function exitRoom(silent) {
    if (!inside) return;
    const id = inside, p = pavInfo[id]; inside = null; ovRoom = false;
    if (roomRoot) roomRoot.visible = false; for (const o of roomHidden) o.visible = true; roomHidden.length = 0; roomBar?.classList.remove('is-on');
    if (!silent && p) { const [x, z] = p.L(0, -C.pav.d / 2 - 1.7); player.x = x; player.z = z; player.y = surfaceAt(x, z); camInit = false; setLook(p.ry, 0); visitor?.restoreState?.({ heading: 0, phase: 0 }, player); }
    renderer.shadowMap.needsUpdate = true;
  }
  // 안내데스크 지도 보기(위에서 보기 · 자리 앞 보기) 동안은 방을 숨기고 바깥을 보여 줌. 닫으면 방으로
  function ovRoomView(open) {
    if (open && inside && !ovRoom) { ovRoom = true; if (roomRoot) roomRoot.visible = false; for (const o of roomHidden) o.visible = true; renderer.shadowMap.needsUpdate = true; }
    else if (!open && ovRoom) { ovRoom = false; if (inside) { if (roomRoot) roomRoot.visible = true; for (const o of roomHidden) o.visible = false; } }
  }

  // ================= 소주 원림 별빛 회랑 (2026-12-23 F안 '시안 f로 가자', 배치표 t5x-plan.js) =================
  // 지도 밖(세계 SZ.x, SZ.z)에 따로 지은 정원. 성곽 동쪽 성벽 안쪽의 달문(SZ.gate)을 걸어 들어가면 화면이 잠깐 어두워졌다가 정원 남쪽 달문 안에 섬.
  // 정원에 있는 동안 성곽 쪽(장면의 다른 것)은 숨기고 하늘 · 달 · 빛만 남김(테마4 명예의 전당과 같은 방식). 처음 필요할 때 한 번만 지음(첨 화면을 늦추지 않게).
  const SZG = { root: null, on: false, vis: false, busy: false, mesh: null, hits: [], sel: null, hidden: [], byId: null, list: null, fd: null };
  const szSeatList = () => SZG.list || (SZG.list = szPlanSeats());
  const szById = (id) => { if (!SZG.byId) SZG.byId = new Map(szSeatList().map((s) => [s.id, s])); return SZG.byId.get(id); };
  function szMats() {
    if (M.szPlaster) return;
    M.szPlaster = new T.MeshStandardMaterial({ map: noiseTex('#e6e0d4', ['#dcd5c7', '#efe9de', '#d2cabb'], 900, 256, 1, 1), roughness: 0.92 });
    M.szRoof = new T.MeshStandardMaterial({ map: tileTex('#6d7176', '#3d4044', '#25272a'), roughness: 0.72, side: T.DoubleSide });
    M.szWood = new T.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.7 });
    M.szUnder = new T.MeshStandardMaterial({ color: 0x2c1c13, roughness: 0.85, side: T.DoubleSide });
    M.szTrim = new T.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.6, side: T.DoubleSide });
    M.szGrass = new T.MeshStandardMaterial({ map: noiseTex('#2a3824', ['#33442a', '#24301d', '#3a4b30'], 1800, 256, 1, 1), roughness: 1 });
    M.szGlow = new T.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff2cf'); gr.addColorStop(0.55, '#ffcf86'); gr.addColorStop(1, '#9c6a34'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), fog: false });
    M.szRim = M.granite.clone(); M.szRim.side = T.DoubleSide;
  }
  // 달문 한 채: 흰 담 덩어리 + 둥근 구멍 + 어두운 기와 갓 + 안쪽 끝 따뜻한 빛. 앞면 가운데 아래가 (x, 0, z), 깊이는 (ry 로 돌린) +z 쪽
  function szMoonGate(parent, w, h, depth, ry, x, z, sign) {
    szMats(); const r = SZ.gate.r, G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ry; parent.add(G);
    const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(w / 2, h), new T.Vector2(-w / 2, h)]);
    const hole = new T.Path(); hole.absarc(0, r + 0.05, r, 0, Math.PI * 2, true); s.holes.push(hole);
    const body = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 48 }), M.szPlaster); body.castShadow = true; body.receiveShadow = true; G.add(body);
    const cap = new T.Mesh(new T.BoxGeometry(w + 0.5, 0.26, depth + 0.5), M.szTrim); cap.position.set(0, h + 0.13, depth / 2); G.add(cap);
    const rim = new T.Mesh(new T.TorusGeometry(r + 0.06, 0.07, 6, 48), M.szTrim); rim.position.set(0, r + 0.05, -0.02); G.add(rim);
    const gl = new T.Mesh(new T.CircleGeometry(r - 0.02, 48), M.szGlow); gl.position.set(0, r + 0.05, depth - 0.04); gl.rotation.y = Math.PI; G.add(gl);
    roofOf([{ geo: roofGeo(w + 0.9, depth + 1.2, 0.8, { ridge: w - 0.6, lift: 0.12 }), x: 0, y: h + 0.26, z: depth / 2, ry: 0, mat: 'szRoof' }], G, { soffitC: 'szUnder', goldD: 'szTrim' });
    if (sign) plaque(G, sign, 0, h - 0.6, -0.03, Math.PI, Math.min(4.2, w - 1.6), { bg: '#1f2a2a' });
    return G;
  }
  // 성곽 쪽 달문(동쪽 성벽 안쪽 면에 붙은 흰 담 덩어리) + 광장 동쪽 끝에서 오는 돌길. buildWorld 에서 gridBuild 앞에 한 번
  function szGateOut() {
    const g = SZ.gate, x0 = g.x - g.depth;
    szMoonGate(scene, 8, 5.2, g.depth, Math.PI / 2, x0, g.z, SZ_NAME);
    for (const s of [-1, 1]) obs(x0 - 0.05, g.x + 0.4, s > 0 ? g.z + g.r - 0.5 : g.z - 4.3, s > 0 ? g.z + 4.3 : g.z - g.r + 0.5, 5.6);
    const x1 = C.square.x1 + 0.4, L = x0 - x1, pg = new T.PlaneGeometry(L, 2.4); pg.rotateX(-Math.PI / 2);
    { const uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 2.4, pp.getZ(i) / 2.4); }
    const path = new T.Mesh(pg, M.plazaFloor); path.position.set(x1 + L / 2, 0.025, g.z); path.receiveShadow = true; path.name = 't5-sz-path'; scene.add(path);
    const lan = [], glw = []; for (const s of [-1, 1]) { lan.push({ x: x0 - 0.45, y: 3.3, z: g.z + s * 2.6, s: 1 }); glw.push(x0 - 0.45, 3.3, g.z + s * 2.6); }
    lanternMeshes(lan, scene); glowPoints(glw, 2.2, scene, 't5-sz-gate-glow', 1);
  }
  function szBuild() {
    if (SZG.root) return SZG.root;
    szMats();
    const G = new T.Group(); G.name = 't5-suzhou'; G.position.set(SZ.x, 0, SZ.z); G.visible = false; scene.add(G); SZG.root = G;
    const wallB = new GB(2.2), woodB2 = new GB(1.4), floorB2 = new GB(1.6), stoneB2 = new GB(2.4), trimB = new GB(2), roofs = [], lan = [], glw = [];
    const add = (b, mat, shadow = true) => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; G.add(m); return m; };
    // 땅(연못 자리는 구멍) · 연못(물 · 바닥 · 돌 테) · 호심정 섬
    { const g = new T.RingGeometry(SZ.pond + 0.85, SZ.wallR + 4, 120, 4); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3, p.getZ(i) / 3); const m = new T.Mesh(g, M.szGrass); m.position.y = -0.01; m.receiveShadow = true; G.add(m); }
    { const P = SZ.pond, wg = new T.RingGeometry(SZ.isl - 0.3, P + 0.1, 120, 2); wg.rotateX(-Math.PI / 2); const w = new T.Mesh(wg, M.water); w.position.y = -0.55; w.name = 't5-sz-pond'; /* (2026-12-25) -0.32 → -0.55: 다리 상판 아래 교각 · 돌 테가 물 위로 보이게 */ G.add(w);
      const bg = new T.CircleGeometry(P + 0.2, 64); bg.rotateX(-Math.PI / 2); const b = new T.Mesh(bg, M.basin); b.position.y = -1.3; G.add(b);
      const rim = new T.Mesh(new T.CylinderGeometry(P + 0.1, P + 0.1, 1.36, 120, 1, true), M.szRim); rim.position.y = -0.62; G.add(rim);
      const tg = new T.RingGeometry(P, P + 0.9, 120, 1); tg.rotateX(-Math.PI / 2); const tm = new T.Mesh(tg, M.granite); tm.position.y = 0.04; tm.receiveShadow = true; G.add(tm);
      const isl = new T.Mesh(new T.CylinderGeometry(SZ.isl, SZ.isl + 0.5, 1.4, 64), M.granite); isl.position.y = -0.66; isl.receiveShadow = true; G.add(isl); }
    // 구곡교(돌다리) + 난간 (2026-12-25 대표 지시 '다리 퀄리티'): 회색 청석 상판(가장자리 처마) · 아래 보 · 물속 돌기둥 교각 · 흰 돌 난간(망주 기둥 + 아래 판 + 병 모양 받침 + 손잡이) · 양 끝 북 모양 돌(포고석)
    // 꺾이는 곳마다 상판을 따로 깔아 겹친 면이 없게(깜빡임 방지), 난간은 다리 가장자리 선을 따라 모서리까지 이어 빈틈 없음. 걷는 칸(bridgeRects)은 그대로
    M.szMarble ||= new T.MeshStandardMaterial({ map: noiseTex('#e8e5de', ['#dcd8cf', '#f3f0ea', '#d3cec4'], 1400, 256, 1, 1), roughness: 0.55 }); // 난간은 줄눈 없는 흰 돌(한백옥 느낌)
    { const B = SZ.bridge, hw = SZ.bridgeW / 2, Y = 0.06, deckB = new GB(2.4), railB = new GB(1.2), pierB = new GB(1.6), dirs = [];
      for (let i = 0; i < B.length - 1; i++) { const L = Math.hypot(B[i + 1][0] - B[i][0], B[i + 1][1] - B[i][1]); dirs.push([(B[i + 1][0] - B[i][0]) / L, (B[i + 1][1] - B[i][1]) / L, L]); }
      const deck = (c, t, len) => { deckB.box(c, t, len, 2 * hw, 0.14, Y - 0.14); pierB.box(c, t, len + 0.02, 2 * hw - 0.32, 0.22, Y - 0.36); };
      B.forEach(([x, z], i) => deck([x, 0, z], [1, 0], 2 * hw)); // 꺾이는 곳 · 양 끝 네모 칸
      const bent = (x, z, t) => { const n = [-t[1], t[0]]; pierB.box([x, 0, z], n, 2 * hw - 0.16, 0.34, 0.12, Y - 0.48); for (const s of [-1, 1]) pierB.box([x + n[0] * s * (hw - 0.38), 0, z + n[1] * s * (hw - 0.38)], t, 0.28, 0.28, 1.0, Y - 1.48); };
      dirs.forEach(([tx, tz, L], i) => { const [ax, az] = B[i], m = L - 2 * hw; if (m > 0.05) deck([ax + tx * L / 2, 0, az + tz * L / 2], [tx, tz], m); const nb = Math.max(1, Math.round(L / 3.2)); for (let k = 0; k <= nb; k++) bent(ax + tx * L * k / nb, az + tz * L * k / nb, [tx, tz]); });
      // 난간: 다리 가장자리 선(꺾인 곳은 90도라 두 옆 방향 합만큼 밀면 모서리)
      const off = hw - 0.1, P0 = [B[0][0], B[0][1] + hw - 0.3], PN = [B[B.length - 1][0], SZ.isl + 0.1], pts = [P0, ...B.slice(1, -1), PN];
      for (const sd of [-1, 1]) {
        const line = pts.map((p, k) => { const a = dirs[Math.max(0, k - 1)], b = dirs[Math.min(dirs.length - 1, k)], n1 = [-a[1], a[0]], n2 = [-b[1], b[0]]; const nx = k === 0 ? n2[0] : k === pts.length - 1 ? n1[0] : n1[0] + n2[0], nz = k === 0 ? n2[1] : k === pts.length - 1 ? n1[1] : n1[1] + n2[1]; return [p[0] + nx * off * sd, p[1] + nz * off * sd]; });
        const post = (x, z, t) => { railB.box([x, 0, z], t, 0.17, 0.17, 0.8, Y); railB.box([x, 0, z], t, 0.22, 0.22, 0.06, Y + 0.8); railB.box([x, 0, z], [Math.SQRT1_2 * (t[0] - t[1]), Math.SQRT1_2 * (t[0] + t[1])], 0.16, 0.16, 0.1, Y + 0.86); railB.box([x, 0, z], t, 0.09, 0.09, 0.07, Y + 0.96); };
        for (let k = 0; k < line.length - 1; k++) {
          const [ax, az] = line[k], [bx, bz] = line[k + 1], L = Math.hypot(bx - ax, bz - az), t = [(bx - ax) / L, (bz - az) / L], nb = Math.max(1, Math.round(L / 1.4)), bay = L / nb;
          railB.box([(ax + bx) / 2, 0, (az + bz) / 2], t, L + 0.2, 0.22, 0.08, Y); // 아래 띠돌(지복)
          for (let q = 0; q < nb; q++) { const u = (q + 0.5) * bay, cx = ax + t[0] * u, cz = az + t[1] * u, pl = bay - 0.15;
            railB.box([cx, 0, cz], t, pl, 0.08, 0.32, Y + 0.08); // 아래 판(화판)
            for (const f of [-1, 1]) { const fx = cx - t[1] * f * 0.046, fz = cz + t[0] * f * 0.046; railB.box([fx, 0, fz], t, pl - 0.1, 0.012, 0.03, Y + 0.12); railB.box([fx, 0, fz], t, pl - 0.1, 0.012, 0.03, Y + 0.33); for (const e of [-1, 1]) railB.box([fx + t[0] * e * (pl / 2 - 0.065), 0, fz + t[1] * e * (pl / 2 - 0.065)], t, 0.03, 0.012, 0.18, Y + 0.15); } // 판 앞뒤 돋을 테두리
            for (const e of [-1, 0, 1]) railB.box([cx + t[0] * e * bay * 0.3, 0, cz + t[1] * e * bay * 0.3], t, e ? 0.08 : 0.11, 0.07, 0.17, Y + 0.4); // 병 모양 받침(정병) 사이로 물이 보임
            railB.box([cx, 0, cz], t, bay - 0.15, 0.1, 0.07, Y + 0.57); } // 손잡이(심장)
          post(ax, az, t); if (k === line.length - 2) post(bx, bz, t);
        }
        // 양 끝 포고석: 받침 + 바깥을 보는 둥근 북
        for (const [p, q] of [[line[0], line[1]], [line[line.length - 1], line[line.length - 2]]]) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(p[0] - q[0]) / L, (p[1] - q[1]) / L]; railB.box([p[0] + t[0] * 0.3, 0, p[1] + t[1] * 0.3], t, 0.62, 0.2, 0.14, Y);
          const dm = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.18, 28), M.szMarble); dm.rotation.set(0, -Math.atan2(t[0], -t[1]), Math.PI / 2, 'YXZ'); /* 북 축 = 다리 옆 방향 */ dm.position.set(p[0] + t[0] * 0.26, Y + 0.38, p[1] + t[1] * 0.26); dm.castShadow = true; G.add(dm); }
      }
      M.szDeck ||= Object.assign(M.granite.clone(), { name: 'szDeck' }); M.szDeck.color.setHex(0xa4aaa8);
      M.szPier ||= new T.MeshStandardMaterial({ map: tex1(texUrl5('gw-wall-color.jpg'), 1), normalMap: tex1(texUrl5('gw-wall-normal.jpg'), 1, false), color: 0x7e837f, roughness: 0.95 });
      add(deckB, M.szDeck); add(railB, M.szMarble); add(pierB, M.szPier); }
    // 남쪽 달문에서 연못까지 곧은 돌길 (꼭짓점 정자 세 곳을 지남)
    floorB2.box([0, 0, (SZ.wallR + SZ.pond + 0.9) / 2], [0, 1], SZ.wallR - SZ.pond - 0.9, 2.6, 0.07, -0.055);
    // 회랑 38구간: 바닥 · 가운데 흰 벽(칸 뒤 심벽 · 칸 위 흰 띠 · 아래 돌 단) · 끝 기둥 · 양쪽 기둥 11개씩 · 들보 · 기와 지붕 · 등롱
    const C5 = SZ_CELL, top = C5.y0 - C5.rp / 2 + C5.rows * C5.rp, base = C5.y0 - C5.rp / 2, nH = SZ.rings.reduce((s, r) => s + r.n, 0);
    for (let h = 1; h <= nH; h++) {
      const I = szSeg(h), t = [I.tx, I.tz], P = (u, w, y = 0) => [I.mx + I.tx * u + I.ox * w, y, I.mz + I.tz * u + I.oz * w];
      floorB2.box(P(0, 0), t, SZ.s - 2 * SZ.node - 0.9, 2 * SZ.roofW - 0.2, 0.08, -0.06);
      wallB.box(P(0, 0), t, SZ_LEN, 2 * (SZ.half - C5.dep), top, 0);
      wallB.box(P(0, 0), t, SZ_LEN + 0.6, 2 * SZ.half, SZ.wallTop - top, top);
      stoneB2.box(P(0, 0), t, SZ_LEN + 0.6, 2 * SZ.half + 0.04, base, 0);
      trimB.box(P(0, 0), t, SZ_LEN + 0.8, 2 * SZ.half + 0.16, 0.12, SZ.wallTop);
      for (const s of [-1, 1]) {
        woodB2.box(P(s * (SZ_LEN / 2 + 0.15), 0), t, 0.34, 2 * SZ.half + 0.12, SZ.wallTop, 0); // (2026-12-25 깜빡임) 끝 기둥 바깥면이 흰 벽 · 돌 단 끝면과 같은 면이라 걸을 때 흰색 · 갈색이 번갈아 깜빡였음 → 2cm 더 크게
        woodB2.box(P(0, s * SZ.walk), t, SZ_LEN + 0.4, 0.2, 0.28, SZ.eave - 0.32);
        for (let j = 0; j < SZ_COLS; j++) woodB2.box(P(-SZ_LEN / 2 + (j * SZ_LEN) / (SZ_COLS - 1), s * SZ.walk), t, 0.26, 0.26, SZ.eave - 0.02, 0);
        for (let j = 0; j < 10; j += 2) { const p = P(-SZ_LEN / 2 + ((j + 0.5) * SZ_LEN) / 10, s * (SZ.walk - 0.6), 2.75); lan.push({ x: p[0], y: p[1], z: p[2], s: 0.7 }); glw.push(...p); }
      }
      roofs.push({ geo: roofGeo(SZ_LEN + 1.4, 2 * SZ.roofW, SZ.ridge, { ridge: SZ_LEN + 1.4 - 2.6, lift: 0.16 }), x: I.mx, y: SZ.eave, z: I.mz, ry: I.ry, mat: 'szRoof' });
    }
    // 꼭짓점 정자 (회랑이 꺾이는 곳 · 여기서 벽 없이 안 ↔ 밖으로 건너감)
    SZ.rings.forEach((r, i) => { for (let k = 0; k < r.n; k++) {
      const [vx, vz] = szVertex(i, k), l = Math.hypot(vx, vz), ox = vx / l, oz = vz / l, t = [-oz, ox], S = SZ.node;
      floorB2.box([vx, 0, vz], t, 2 * S + 0.8, 2 * S + 0.8, 0.095, -0.06);
      for (const a of [-1, 1]) for (const b of [-1, 1]) woodB2.box([vx + ox * a * S - oz * b * S, 0, vz + oz * a * S + ox * b * S], t, 0.3, 0.3, 3.85, 0);
      roofs.push({ geo: roofGeo(2 * S + 1.7, 2 * S + 1.7, 2.3, { ridge: 0, lift: 0.4 }), x: vx, y: 3.85, z: vz, ry: Math.atan2(-ox, -oz), mat: 'szRoof' });
      lan.push({ x: vx, y: 3.25, z: vz, s: 0.9 }); glw.push(vx, 3.25, vz);
    } });
    // 쉼터 정자 6곳 + 호심정 (자리 없음)
    const pav = (x, z, hf, ey) => { floorB2.box([x, 0, z], [1, 0], 2 * hf + 1.6, 2 * hf + 1.6, 0.115, -0.06); for (const a of [-1, 1]) for (const b of [-1, 1]) woodB2.box([x + a * hf, 0, z + b * hf], [1, 0], 0.28, 0.28, ey, 0); roofs.push({ geo: roofGeo(2 * hf + 2.2, 2 * hf + 2.2, 2.4, { ridge: 0, lift: 0.5 }), x, y: ey, z, ry: 0, mat: 'szRoof' }); lan.push({ x, y: ey - 0.6, z, s: 1 }); glw.push(x, ey - 0.6, z); };
    for (const [x, z] of szPav()) pav(x, z, SZ.pav.half, 3.3);
    pav(0, 0, SZ.islPost, 3.5);
    // 정원 둘레 흰 담 (남쪽 달문 자리는 비움) + 달문
    { const n = 160, R = SZ.wallR + 0.25; for (let k = 0; k < n; k++) { const am = ((k + 0.5) / n) * Math.PI * 2, cx = Math.cos(am) * R, cz = Math.sin(am) * R; if (cz > 0 && Math.abs(cx) < 4.6) continue; const L = (2 * Math.PI * R) / n + 0.04, t = [-Math.sin(am), Math.cos(am)]; wallB.box([cx, 0, cz], t, L, 0.5, 3.6, 0); trimB.box([cx, 0, cz], t, L + 0.02, 0.86, 0.24, 3.6); } }
    szMoonGate(G, 9.8, 4.4, 0.7, 0, 0, SZ.wallR - 0.1, SZ_DESK.exitSign);
    const wallM = add(wallB, M.szPlaster); add(woodB2, M.szWood); add(floorB2, M.floor, false); add(stoneB2, M.granite); add(trimB, M.szTrim, false);
    roofOf(roofs, G, { soffitC: 'szUnder', goldD: 'szTrim' });
    lanternMeshes(lan, G); glowPoints(glw, 1.9, G, 't5-sz-glow', 1);
    // 버드나무: 연못 둘레 · 회랑 사이 띠 (길 · 회랑 · 정자는 피함)
    { const list = [], free = (x, z) => szWalk(x, z, 1.6) && !(Math.abs(x) < 4 && z > 0) && SZ.rings.every((r, i) => Math.abs(Math.hypot(x, z) - (SZ.s / (2 * Math.tan(Math.PI / r.n)))) > SZ.roofW + 3.15) && szPav().every(([px, pz]) => Math.hypot(x - px, z - pz) > 5.5);
      let sd = 7331; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (const [rad, n0] of [[40.6, 26], [61, 30], [75.5, 34], [99, 44], [120.5, 40]]) for (let k = 0, n = PERF_TIER === 'high' ? n0 : Math.round(n0 / 2); k < n; k++) { /* 폰은 버드나무 절반(잎이 정원 삼각형의 절반 가량) */ const a = ((k + rr() * 0.6) / n) * Math.PI * 2, d = rad + (rr() - 0.5) * 2.4, x = Math.cos(a) * d, z = Math.sin(a) * d; if (free(x, z)) list.push([x, 0, z, 0.75 + rr() * 0.35]); }
      for (const m of willowMeshes(list)) G.add(m); }
    // 구간 이름판: 칸 위 흰 띠 가운데 양면 (글자판 한 장, 언어 바뀌면 다시 그림)
    { const cv2 = document.createElement('canvas'); cv2.width = 512; cv2.height = 64 * nH; const g2 = cv2.getContext('2d'), tex = new T.CanvasTexture(cv2); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = maxAni();
      const draw = () => { const li = langIdx(); for (let h = 1; h <= nH; h++) { const y = (h - 1) * 64; g2.fillStyle = '#1d2422'; g2.fillRect(0, y, 512, 64); g2.strokeStyle = '#b8955a'; g2.lineWidth = 3; g2.strokeRect(4, y + 4, 504, 56); g2.fillStyle = '#f3dfae'; g2.font = `700 32px ${fst()}`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(szHallName(h, li), 256, y + 33, 488); } tex.needsUpdate = true; };
      draw(); LANG_REDRAW.push(draw);
      const P = [], N = [], U = [], w2 = 1.9, h2 = 0.3, yc = (top + SZ.wallTop) / 2;
      for (let h = 1; h <= nH; h++) { const I = szSeg(h), v0 = 1 - h / nH, v1 = 1 - (h - 1) / nH;
        for (const s of [-1, 1]) { const nx = I.ox * s, nz = I.oz * s, rx = nz, rz = -nx, cx = I.mx + nx * (SZ.half + 0.012), cz = I.mz + nz * (SZ.half + 0.012);
          const q = (a, b) => [cx + rx * a * w2, yc + b * h2, cz + rz * a * w2], bl = q(-1, -1), br = q(1, -1), tr = q(1, 1), tl = q(-1, 1);
          for (const [p, u, v] of [[bl, 0, v0], [br, 1, v0], [tr, 1, v1], [bl, 0, v0], [tr, 1, v1], [tl, 0, v1]]) { P.push(...p); N.push(nx, 0, nz); U.push(u, v); } } }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      G.add(new T.Mesh(bg, new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }))); }
    // 칸 9,500개 (InstancedMesh 하나, 칸 순서 = szSeatList 순서)
    { const L = szSeatList(), geo = cubbyGeo(C5.w, C5.h, C5.dep, 0.05), im = new T.InstancedMesh(geo, cubbyMaterials().mats, L.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
      L.forEach((s, i) => { e.set(0, Math.atan2(s.nx, s.nz), 0); q.setFromEuler(e); v.set(s.x - s.nx * C5.dep, s.y, s.z - s.nz * C5.dep); m4.compose(v, q, one); im.setMatrixAt(i, m4); });
      im.computeBoundingSphere(); im.name = 't5-sz-niches'; G.add(im); SZG.mesh = im; SZG.hits = [im, wallM].filter(Boolean); }
    renderer.shadowMap.needsUpdate = true;
    return G;
  }
  // 정원을 보이기(성곽 쪽 숨김) / 거꾸로. 플레이어가 어디 있는지(SZG.on)와 따로: 안내데스크에서 정원만 볼 때도 씀
  function szShow(on) {
    if (on === SZG.vis) return; SZG.vis = on;
    if (on) { szBuild(); SZG.hidden.length = 0; for (const o of scene.children) if (o.visible && o !== SZG.root && o !== visitor?.g && !o.isLight && o !== skyMesh && o !== moonMesh && o !== sun?.target) { o.visible = false; SZG.hidden.push(o); } SZG.root.visible = true; }
    else { for (const o of SZG.hidden) o.visible = true; SZG.hidden.length = 0; if (SZG.root) SZG.root.visible = false; }
    renderer.shadowMap.needsUpdate = true;
  }
  function szJumpIn(to) {
    if (inside) exitRoom(true); galReset?.(); if (MH?.inHall) MH.leave(); if (selMarker) selMarker.visible = false;
    SZG.on = true; szShow(true);
    hallJump({ x: SZ.x + to.x, z: SZ.z + to.z, y: 0, yaw: to.yaw, pitch: to.pitch || 0 });
  }
  function szLeave(silent) {
    if (!SZG.on) return; SZG.on = false; szShow(false); if (SZG.sel) SZG.sel.visible = false;
    if (lights.plaza?.userData.home) lights.plaza.position.copy(lights.plaza.userData.home);
    if (!silent) { hallJump({ x: SZ.gate.x - SZ.gate.depth - 1.6, z: SZ.gate.z, yaw: Math.PI / 2, pitch: 0 }); notify(szText('back')); }
  }
  function szFade(on, dur) {
    let f = SZG.fd; if (!f) { f = SZG.fd = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:2147482980;background:#05070d;opacity:0;pointer-events:none;transition:opacity .3s ease'; document.body.append(f); }
    f.style.transitionDuration = dur + 's'; void f.offsetWidth; f.style.opacity = on ? '1' : '0'; return new Promise((r) => setTimeout(r, dur * 1000 + 40));
  }
  // 달문을 걸어 지나갈 때: 잠깐 어둡게 → 옮김 → 밝게 (dir 1 = 들어감, -1 = 나감)
  async function szGate(dir) {
    if (SZG.busy) return; SZG.busy = true;
    try { await szFade(true, 0.32); if (disposed) return; if (dir > 0) { szJumpIn({ x: 0, z: SZ.wallR - 4.2, yaw: 0 }); notify(szText('enter')); } else szLeave(false); await szFade(false, 0.5); } catch (e) { console.warn('[theme5] suzhou gate', e); szFade(false, 0.2); } finally { SZG.busy = false; }
  }
  // 카메라 막힘 (정원 안): 벽 · 기둥 · 담만 (연못 위는 열어 둠)
  function szCam(lx, lz, y) {
    if (y > 5.8) return false; if (y < 0.2) return true; // (12-31) 처마 3.85 + 용마루 1.9: 지붕 속은 막힘
    const d = Math.hypot(lx, lz); if (d > SZ.wallR - 0.3) return y < 4 && !(lz > 0 && Math.abs(lx) < SZ.gate.r - 0.3);
    if (d < SZ.pond + 0.5) return false;
    return !szWalk(lx, lz, 0.08);
  }
  function szWhere(i) {
    const lx = player.x - SZ.x, lz = player.z - SZ.z; let nm = '';
    if (Math.hypot(lx, lz) < SZ.isl + 0.5) nm = szText('island', i);
    else for (let h = 1; h <= 38; h++) { const I = szSeg(h), dx = lx - I.mx, dz = lz - I.mz; if (Math.abs(dx * I.tx + dz * I.tz) < SZ.s / 2 && Math.abs(dx * I.ox + dz * I.oz) < SZ.roofW + 0.3) { nm = szHallName(h, i); break; } }
    const base = SZ_NAME[i] ?? SZ_NAME[1];
    return i ? `${wpL(i)}${wSep(i)}${base}${nm ? wSep(i) + nm : ''}` : `${wherePrefix} · ${base}${nm ? ' · ' + nm : ''}`;
  }
  function szMark(s) {
    if (selMarker) selMarker.visible = false; MH?.mark(null); if (!s || !SZG.root) return;
    if (!SZG.sel) SZG.sel = new T.Mesh(new T.BoxGeometry(SZ_CELL.w + 0.08, SZ_CELL.h + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false }));
    SZG.root.add(SZG.sel); SZG.sel.position.set(s.x + s.nx * 0.03, s.y, s.z + s.nz * 0.03); SZG.sel.rotation.y = Math.atan2(s.nx, s.nz); SZG.sel.visible = true;
  }
  // 안내데스크 보기: 'szall' 정원 전체 / 'szseg' 구간 한 면 앞 / 칸 앞
  function szView(v) {
    const W = (x, y, z) => [SZ.x + x, y, SZ.z + z];
    if (v.mode === 'szall') return { p: W(0, 250, 168), l: W(0, 0, 8), fov: 52 };
    if (v.mode === 'szseg') { const I = szSeg(v.h || 1); if (!I) return null; const s = v.face === 'R' ? 1 : -1, nx = I.ox * s, nz = I.oz * s; return { p: W(I.mx + nx * 15, 7.5, I.mz + nz * 15), l: W(I.mx, 2.2, I.mz), fov: 58 }; }
    const s = szById(v.id); if (!s) return null; szMark(s); return { p: W(s.x + s.nx * 3.2, s.y + 0.45, s.z + s.nz * 3.2), l: W(s.x, s.y - 0.05, s.z), fov: 54 };
  }

  // ---------- 그리기 ----------
  let shadowTick = 0, camBack = 3.725;
  const SLIDE_A = [0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.31, -1.31];
  let skyMesh = null, insideNow = false, lastLang = -1;
  function render(dt, now) {
    if (!built || holdRender || disposed) return;
    if (!mapReady) { renderer.render(scene, camera); return; }
    dt = Math.min(dt, 0.1);
    rideStep(dt);
    if (RIDE.on) { rideRender(dt, now); return; }
    if (ZOOM.on) { zoomRender(dt); return; }
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = ov ? 0 : input.f, s = ov ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { for (const a of SLIDE_A) { const c = Math.cos(a), sn = Math.sin(a); if (tryMove(player.x + (dx * c - dz * sn) * c, player.z + (dx * sn + dz * c) * c)) break; } }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
      if (inside) { const r = ROOMS[inside]; if (player.z - r.cz > r.D / 2 - 0.35 && Math.abs(player.x - r.cx) < 0.9) exitRoom(); else roomBarText(); }
      if (!SZG.busy && !ov) { if (SZG.on) { if (player.z - SZ.z > SZ.wallR - 1.6 && Math.abs(player.x - SZ.x) < SZ.gate.r + 0.8) szGate(-1); /* 비스듬히 걸어도 달문 옆에 닿으면 통과 */ } else if (!inside && player.x > SZ.gate.x - 2.6 && Math.abs(player.z - SZ.gate.z) < SZ.gate.r + 0.2) szGate(1); } // 달문 지나가기
      if (SZG.on && lights.plaza) { lights.plaza.userData.home ||= lights.plaza.position.clone(); lights.plaza.position.set(player.x, player.y + 4.2, player.z); } // 정원 안: 광장 등을 빌려 내 둘레를 비춤
    }
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { // 카메라 (테마2·3·4와 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      let h0 = (inside ? 1.6 : 1.965) + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725; const side = 0.65;
      // 낮은 회랑(축소 장랑) 지붕: 카메라 길이 지붕 밑을 지나면 카메라를 처마 아래 높이로 내려 지붕이 화면을 덮지 않게 (2026-12-15)
      let camRu = null; if (!inside && !SZG.on) for (let d = 0; d <= back + 1e-6; d += 0.3) { const q = d / back, ru = camRoofAt(player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q); if (ru != null && ru - player.y > 1 && (camRu == null || ru < camRu)) camRu = ru; }
      if (camRu != null) h0 = Math.max(0.9, Math.min(h0, camRu - 0.12 - player.y));
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; }
        camBack = !camInit || ok < camBack ? ok : camBack + (ok - camBack) * (1 - Math.exp(-dt * 3.5)); back = camBack; }
      if (playerTag) playerTag.visible = !inside && back > 1.5; // 실내에서는 내 이름표 숨김 (직원을 가리지 않게)
      const lift = camRu != null ? 0 : Math.max(0, (2.2 - back) * 0.35);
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
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, (inside ? 0.8 : 0.65) / camera.aspect)) * 180 / Math.PI; // 실내 세로 화면: 양옆 유리관이 보이게 조금 더 넓게
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    { const sv = !!(CY && !ov && !MH?.inHall && !inside && !SZG.on && CY.camera(camera)); if (sv !== cyHid) { cyHid = sv; if (visitor?.g) visitor.g.visible = !sv; } if (sv) { if (visitor?.g) visitor.g.visible = false; if (playerTag) playerTag.visible = false; } } // (2026-12-26) 돌탁자에 앉았을 때 시점 · 내 캐릭터 숨김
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
    { const [lx, lz] = fLocal(player.x, player.z); const ins = ov ? ov.mode !== 'gate' : inFortBox(lx, lz, -0.5); if (ins !== insideNow) { insideNow = ins; lights.in1 && (lights.in1.intensity = ins ? 46 : 8); lights.in2 && (lights.in2.intensity = ins ? 46 : 8); } }
    treeWind.value = t;
    if (!SZG.vis) lodTick();
    { const tp = MH?.update(player.x, player.z, dt); if (tp) hallJump(tp); } // 추모관 문 통과 → 안/밖 순간이동
    cxTick(t, dt);
    galTick(t);
    ambientTick(t, dt);
    skyFollow(t);
    if (starMesh) { starMesh.rotation.y = t * 0.6; starMesh.position.y = 2.9 + Math.sin(t * 1.3) * 0.12; }
    waveFlags(t);
    setWhere(whereName());
    facBarSet(facNear());
    showTick();
    { const li = langIdx(); if (li !== lastLang) { if (lastLang >= 0) for (const f of LANG_REDRAW) { try { f(); } catch (e) { void e; } } lastLang = li; t5Fonts(); } }
    if (sunKey !== Math.round(player.x / 4) * 4 + ',' + Math.round(player.y / 4) * 4 + ',' + Math.round(player.z / 4) * 4) { placeSun(player.x, player.z); renderer.shadowMap.needsUpdate = true; }
    // (2026-12-23 랙 줄이기) 캐릭터 그림자는 발밑 원판이라 걸을 때 두 프레임마다 다시 그리던 것을 없앰음.
    // 그림자 지도는 해 위치가 바뀔 때(위 줄, 4m마다) · 장면이 바뀔 때(다른 곳의 needsUpdate) · 1초에 한 번(깃발처럼 움직이는 것)만 다시 그림
    if (++shadowTick % 60 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function goSpot(id) {
    const s = CHINA_SPOTS.find((q) => q.id === id); if (!s || s.x == null) return false;
    if (!built) build();
    if (MH?.inHall) MH.leave();
    if (id === 'garden') { if (!mapReady) return false; deskView(null); szJumpIn({ x: 0, z: SZ.wallR - 4.2, yaw: 0 }); notify(szText('enter')); return true; }
    szLeave(true);
    // 안내데스크 · 추억 공방: 실내 카운터 앞으로 바로 (2026-12-13)
    if ((id === 'desk' || id === 'shop') && mapReady) { deskView(null); if (inside && inside !== id) exitRoom(true); if (inside === id) exitRoom(true); return enterRoom(id, true); }
    deskView(null); galReset(); if (inside) exitRoom(true);
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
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
    star: ['⭐ 별빛 등 · 제단', '⭐ Starlight altar', '⭐ 星明かりの祭壇', '⭐ 星光祭坛', '⭐ 星光祭壇', '⭐ Altar estelar', '⭐ Autel étoilé', '⭐ Sternenaltar', '⭐ Bàn thờ ánh sao'],
  };
  function ovLabel(key, textFn, x, y, z, s) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 144; const g = c.getContext('2d');
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 999; sp.position.set(x, y, z); sp.scale.set(s, s * 144 / 768, 1); sp.userData = { key, on: false };
    const draw = () => {
      const t = textFn(), on = sp.userData.on; g.clearRect(0, 0, 768, 144);
      let fs = 54; g.font = `700 ${fs}px ${fst()}`; while (g.measureText(t).width > 660 && fs > 26) { fs -= 2; g.font = `700 ${fs}px ${fst()}`; }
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
    L('W', -10.4 * KS, 0); L('N', 0, -10.6 * KS); L('E', 10.4 * KS, 0); L('S', 0, 11.6 * KS); L('I', 0, 6.6 * KS, 7); L('star', 0, -3.6, 6.5);
    return ovLbl;
  }
  // 금룡 아우라 · 물결 셰이더는 잘라내기 평면을 안 따라서 위에서 보기 지도를 덮음 → 지도 보기 동안 숨김 (2026-12-15)
  function dragonFx(on) { for (const o of DRAGON_FX) o.visible = on; }
  let ovCutSave = null; const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  // (2026-12-25 대표 "전 테마 안내데스크 렉") 지붕 자르기를 renderer.clippingPlanes 대신 카메라 가까운 면을 기울여서(desk-cut.js): 예전엔 처음 열 때 모든 재질 셰이더를 새로 만들어 몇 초 멈췄음
  function ovCut(on) {
    if (on && !ovCutSave) { OV_CLIP[0].constant = LAY.FY + 4.5; ovCutSave = { clip: renderer.clippingPlanes, exp: renderer.toneMappingExposure }; deskCut(scene, camera, OV_CLIP[0]); renderer.toneMappingExposure = 1.3; dragonFx(false); }
    else if (!on && ovCutSave) { deskCut(scene, camera, null); renderer.toneMappingExposure = ovCutSave.exp; ovCutSave = null; dragonFx(true); }
  }
  const W3 = (lx, y, lz) => { const [x, z] = fWorld(lx, lz); return [x, LAY.FY + y, z]; };
  const WALL_VIEW = { W: [-1, 0], N: [0, -1], E: [1, 0], S: [0, 1] };
  function deskView(v, opt = {}) {
    if (!built || !mapReady || !FG) return false;
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    const szT = !!v && (v.mode === 'szall' || v.mode === 'szseg' || (v.mode === 'seat' && SZ_RE.test(v.id))); // 소주 원림 보기
    if (!szT) szShow(v ? false : SZG.on);
    if (inside) ovRoomView(!!v && !szT); // 실내에서 지도 보기: 방을 숨기고 바깥을 보여 줌
    if (szT) szShow(true);
    MH?.setFocus(0);
    if (!v) {
      if (ov) { ov = null; ovCut(false); camInit = false; if (camera.view) camera.clearViewOffset(); if (ovFog && scene.fog) { scene.fog.near = ovFog[0]; scene.fog.far = ovFog[1]; } ovFog = null; if (ovLbl) ovLbl.visible = false; }
      return true;
    }
    let to = null;
    if (szT) to = szView(v);
    else if (v.mode === 'mhall') to = MH?.hallView(v.k) || null; // 별빛 추모관 하나를 위에서 (천장 걷고)
    else if (v.mode === 'seat' && HALL_RE.test(v.id)) to = MH?.viewFor(v.id) || null;
    else if (v.mode === 'all') to = { p: W3(0, 52, 28), l: W3(0, 0, -1.5), fov: 50, cut: true }; // (12-31) 넓어진 만큼 46,25 → 52,28
    else if (v.mode === 'wall') {
      const list = NICHES.filter((n) => n.wall === v.wall && n.bay === (v.bay || 1) && n.row === 3); if (!list.length) return false;
      const cx = list.reduce((a, n) => a + n.lx, 0) / list.length, cz = list.reduce((a, n) => a + n.lz, 0) / list.length, n0 = list[0];
      const dist = v.wall === 'I' ? 4.4 : 7.2;
      to = { p: W3(cx + n0.fx * dist, 2.6, cz + n0.fz * dist), l: W3(cx, 2.0, cz), fov: 60 };
    } else if (v.mode === 'seat') { const n = NICHES.find((q) => q.id === v.id); if (!n) return false; to = { p: W3(n.lx + n.fx * 3.2, n.y + 0.45, n.lz + n.fz * 3.2), l: W3(n.lx, n.y - 0.05, n.lz), fov: 54 }; markSeat(n); }
    if (!to) return false;
    if (ov) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); }
    const wasOv = !!ov && ov.sz === szT; // 정원 ↔ 성곽을 오갈 때는 날아가지 않고 위에서 내려앉기
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, cut: !!to.cut, mode: v.mode, sz: szT };
    // 광장(안내데스크)에서 요새까지는 멀어서 → 도착 지점 위에서 짧게 내려앉기
    if (!wasOv) { ovFrom.p.copy(ov.p).add(new T.Vector3(0, to.cut ? 40 : 18, 0)); ovFrom.l.copy(ov.l); }
    ovT = 0;
    if (!ovFog && scene.fog) { ovFog = [scene.fog.near, scene.fog.far]; scene.fog.near = 900; scene.fog.far = 4000; }
    const lb = ovLabels(); lb.visible = v.mode === 'all';
    for (const sp of lb.children) { const on = sp.userData.key === v.wall; if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  function seatList() { return NICHES.map((n) => ({ id: n.id, wall: n.wall, col: n.col, row: n.row, bay: n.bay, c: n.c })).concat(MH ? MH.seatList() : [], szSeatList().map((s) => ({ id: s.id, wall: 'Z', face: s.wall, hall: s.hall, ring: s.ring, col: s.col, row: s.row, bay: s.bay, c: s.c }))); }
  // 미니맵에서 고른 곳 앞으로: 명소 = goSpot · 추모관 = 금빛 문 4.5m 앞에서 문을 봄
  function miniGo(it) {
    if (disposed || !it) return;
    if (it.type === 'spot') { if (it.id) goSpot(it.id); return; }
    const H = it.type === 'hall', [bx, bz, ry] = H ? it.door : [it.x, it.z, it.ry ?? 0]; let x = bx + Math.sin(ry) * 4.5, z = bz + Math.cos(ry) * 4.5;
    for (const d of H ? [4.5, 6, 3.5] : [3, 5, 7, 9, 1.5]) { const tx = bx + Math.sin(ry) * d, tz = bz + Math.cos(ry) * d; if (!blocked(tx, tz, surfaceAt(tx, tz))) { x = tx; z = tz; break; } }
    deskView(null); if (inside) exitRoom(true); if (MH?.inHall) MH.leave(); szLeave(true);
    hallJump({ x, z, yaw: ry }); notify(H ? `🏮 ${it.ko} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요.` : langIdx() ? `✨ ${it.label}: tap it to take part.` : `✨ ${it.label} 앞이에요. 눌러서 함께해 보세요.`);
  }
  // (2026-12-22 oNR2) 늦게 만드는 체험 물체: 셰이더(화면용 · 물 반사 · 미니맵용)를 병렬로 컴파일하는 동안(최대 20초) 숨겼다가 보임. 로딩 뒤 첫 그림 때 하나씩 동기 컴파일하던 멈춤을 없앰
  function warmLate(b0) {
    const fresh = scene.children.filter((c) => !b0.has(c) && c.visible); if (!fresh.length || !renderer.compileAsync?.perfSafe) return; // perf-assets 감싸기 있을 때만 (미리보기 · ?pa=0 은 예전처럼 바로 보임)
    for (const c of fresh) c.visible = false;
    const show = () => { if (disposed) return; for (const c of fresh) c.visible = true; renderer.shadowMap.needsUpdate = true; };
    Promise.race([Promise.all(fresh.map((c) => renderer.compileAsync(c, camera, scene))), new Promise((r) => setTimeout(r, 20000))]).then(show, show);
  }
  function cxTick(t, dt) { // 체험 3곳: 입장 4초 뒤 만듦(첫 화면을 늦추지 않게), 추모관 안에서는 멈춤
    if (MH?.inHall) return; if (cxT0 === null) cxT0 = t;
    if (!CX && t - cxT0 > 4) { const b0 = new Set(scene.children); try { CX = createChinaExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: cxDone, vegPart: (n) => vegReady.then((PM) => PM && PM[n]) }); pickables.push(...CX.pickables); } catch (e) { console.warn('[theme5] exp', e); CX = { update() {}, pickables: [], dispose() {} }; } warmLate(b0); }
    if (!CY && t - cxT0 > 6) { const b0 = new Set(scene.children); try { CY = createChinaYardExperiences({ T, parent: scene, surfaceAt: (x, z) => surfaceAt(x, z), notify, langIdx, player: () => player, onDone: cxDone }); pickables.push(...CY.pickables.map((p) => ({ mesh: p.mesh, kind: 'cy-' + p.kind, onPick: (h) => (h && h.distance > 16 ? false : p.onPick(h)) }))); } catch (e) { console.warn('[theme5] yard', e); CY = { update() {}, pickables: [], camera() { return false; }, dispose() {} }; } warmLate(b0); } // (2026-12-26) 성곽 체험 아홉 가지(16m 안에서만 눌림)
    CX?.update(t, dt); CY?.update(t, dt);
  }
  function cxDone() { // 체험 하나를 마치면 가장 가까운 추모관 문 안내
    let best = null, bd = 1e9; for (const h of MEMORIAL_HALLS.CN) { const d = Math.hypot(player.x - h.door[0], player.z - h.door[1]); if (d < bd) { bd = d; best = h; } }
    if (best && bd < 140) setTimeout(() => notify(langIdx() ? `✨ The ${best.en} Starlight Memorial Hall is nearby. Give your companion a place there.` : `🏮 가까운 곳에 ${best.ko} 기억의 정원이 있어요. 아이 자리를 마련해 보세요.`), 2600);
  }
  function hallJump(tp) { if (!tp) return; player.x = tp.x; player.z = tp.z; player.y = tp.y ?? surfaceAt(tp.x, tp.z); camInit = false; setLook(tp.yaw, tp.pitch || 0); }
  function goSeat(id) {
    if (SZ_RE.test(id)) { const s = szById(id); if (!s || !mapReady) return false; deskView(null); const st = szStand(s); szJumpIn({ x: st.x, z: st.z, yaw: st.yaw, pitch: 0.06 + (s.row - 3) * 0.07 }); szMark(s); return true; } // 소주 원림 칸 앞으로
    szLeave(true);
    if (HALL_RE.test(id)) { const s = MH?.stand(id); if (!s) return false; deskView(null); if (inside) exitRoom(true); if (selMarker) selMarker.visible = false; hallJump(s); return true; } // 별빛 추모관 칸 앞으로
    if (MH?.inHall) MH.leave();
    const n = NICHES.find((q) => q.id === id); if (!n) return false;
    deskView(null); if (inside) exitRoom(true);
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
  // 씬(+ 전시 확대 · 승강기 씬)의 geometry · material · texture, 환경맵 · 그림자 맵 해제, 엔진이 붙인 화면 요소(facBar · roomBar · 확대 · 승강기 덮개) 제거,
  // window 이벤트 해제, 승강기 소리(AudioContext) 닫기. 해제 뒤 이 엔진은 다시 못 씀 → 다시 들어올 때 createChinaWall로 새로 만들 것.
  function dispose() {
    if (disposed) return;
    try { rideAbort(); } catch (e) { void e; }
    try { if (ZOOM.on) galZoomClose(); } catch (e) { void e; }
    try { if (active) setActive(false); else { deskView(null); facBarSet(''); } } catch (e) { console.warn('[theme5] dispose: off', e); }
    try { galReset(); } catch (e) { void e; }
    try { showClear(); } catch (e) { void e; }
    disposed = true; active = false; mapReady = false;
    SZG.fd?.remove(); SZG.fd = null;
    try { MH?.dispose(); } catch (e) { void e; } MH = null; try { MINI?.dispose(); } catch (e) { void e; } MINI = null; try { CX?.dispose(); } catch (e) { void e; } CX = null; try { CY?.dispose(); } catch (e) { void e; } CY = null; cyHid = false;
    window.removeEventListener('keydown', zoomEscKey, true);
    window.removeEventListener('petstarway-account-ready', onAcctReady);
    window.removeEventListener('petstarway-account-clear', onAcctClear);
    for (const el of [facBar, roomBar, ZOOM.el, RIDE.el]) { try { el?.remove(); } catch (e) { void e; } }
    for (const id of ['t5FacBarCss', 't5RoomBarCss']) document.getElementById(id)?.remove();
    try { if (RIDE.au && RIDE.au.close) RIDE.au.close(); } catch (e) { void e; }
    const seen = new Set();
    const freeTex = (t) => { if (t && t.isTexture && !seen.has(t)) { seen.add(t); try { (t.isRenderTargetTexture && t.renderTarget ? t.renderTarget : t).dispose(); } catch (e) { void e; } } }; // (2026-12-22 oNR2) 물 반사 같은 렌더 타깃 그림은 텍스처만 지우면 GPU 에 남아서 타깃째 지움
    const freeMat = (m) => {
      if (!m || !m.isMaterial || seen.has(m)) return; seen.add(m);
      for (const k in m) { const v = m[k]; if (v && v.isTexture) freeTex(v); }
      if (m.uniforms) for (const u of Object.values(m.uniforms)) { const v = u && u.value; if (v && v.isTexture) freeTex(v); else if (Array.isArray(v)) v.forEach(freeTex); }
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
    for (const s of [scene, ZOOM.scene, RIDE.scene]) { if (!s) continue; freeTex(s.background); freeTex(s.environment); freeObj(s); s.clear(); }
    for (const t of LTX) freeTex(t); // (2026-12-22 oNR2) 물 노멀 · 잔디 · 흙 그림(셰이더에만 묶임)
    for (const m of Object.values(M)) freeMat(m);
    for (const m of Object.values(danCache)) freeMat(m);
    if (envRT) { envRT.dispose(); envRT = null; }
    LANG_REDRAW.length = 0; pickables.length = 0; DRAGON_FX.length = 0;
    scene = null; visitor = null; playerTag = null; roomRoot = null; facBar = null; roomBar = null; ZOOM.scene = ZOOM.el = null; RIDE.scene = RIDE.el = null;
    built = false;
  }
  function topView(on) { if (!built) return; if (on) { camera.position.set(0, 520, -8); camera.up.set(0, 0, -1); camera.lookAt(0, 0, -8); dragonFx(false); } else { camera.up.set(0, 1, 0); dragonFx(!ovCutSave); } }

  return {
    get active() { return active; }, get disposed() { return disposed; }, setActive, whenReady, dispose, galGo: (n) => galGo(n), ride: (s) => rideStart(s || -1), rideState: () => ({ on: RIDE.on, busy: RIDE.busy, waiting: !!RIDE.wait, shown: RIDE.shown }), ridePress: (n) => RIDE.wait && RIDE.wait(n), galZoom: (i, k) => (i ? galZoomOpen(i, k || i) : galZoomClose()), get galFloor() { return GAL.cur; }, spots: CHINA_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, layout: LAY, surfaceAt, blocked, topView, deskView, seatList, goSeat, paintSeats: (t, m) => MH?.paint(t, m), memorialHalls: () => MH?.halls || [],
    refreshShowcase: () => refreshShowcase(true), get showSlots() { return showSlots; }, get deskMode() { return ov ? ov.mode : null; },
    renderOnly: () => { if (!built) return; skyFollow(performance.now() * 0.001); renderer.render(scene, camera); }, get scene() { return scene; }, get camera() { return camera; }, player, get ready() { return mapReady; }, get error() { return terrainErr; },
    zoneAt, floorAt: surfaceAt, enterRoom, exitRoom, get inside() { return inside; }, ROOMS, get inGarden() { return SZG.on; }, gardenBuilt: () => !!SZG.root,
    debug: () => ({ gwHero: LAY.gwHero, ver: C.ver, towers: LAY.towers.length, FY: LAY.FY, F: [LAY.FX, LAY.FZ, LAY.fYaw], trees: LAY.treeCount, city: LAY.cityCount, lotus: LAY.lotus, lotusFlowers: LAY.lotusFlowers, boats: AMB.boats.length, skyLanterns: AMB.L.length, fireflies: AMB.F.length, niches: NICHES.length, slots: showSlots.length, obs: OBS.length, circ: CIRC.length, floors: FLOORS.length, water: WATER.length }),
  };
}
