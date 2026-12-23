/**
 * PetStarway · 테마2(등대 별빛 서고) · 테마 엘리베이터 · 등록 자리 · 결제 · 3D 간판 등
 * 나중에 추가된 화면 문구 번역 (2026-12-06)
 * 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi]
 * - 화면에 나타나는 글자를 자동으로 바꿈 (언어를 바꾸거나 새 창·알림이 뜰 때)
 * - 숫자가 들어가는 문장은 RULES 패턴으로 처리
 */
import { getLang } from './starlight-i18n.js?v=20261215bh1506';
import { CORE_KO_MAP } from './starlight-core-i18n.js?v=20261130bd';
import { MODALS_KO_MAP } from './starlight-modals-i18n.js?v=20261215p3';
import { SOCIAL_KO_MAP } from './starlight-social-i18n.js?v=20261130bd';
import { THEME_KO_MAP } from './starlight-themes-i18n.js?v=20261222usd1';
import { MORE_KO_MAP, NAME_TOKENS } from './starlight-more-i18n.js?v=20261222toy2';
import { PALACE_KO_MAP, PALACE_RULES, nameTokens } from './starlight-palace-i18n.js?v=20261223t4q2';
import { CHINA_KO_MAP, CHINA_RULES } from './starlight-china-i18n.js?v=20261222usd1';
import { JAPAN_KO_MAP, JAPAN_RULES } from './starlight-japan-i18n.js?v=20261211jp3';
import { SINGAPORE_KO_MAP, SINGAPORE_RULES } from './starlight-singapore-i18n.js?v=20261213s15'; // 테마7 싱가포르 (2026-12-13)
import { INDIA_KO_MAP, INDIA_RULES } from './starlight-india-i18n.js?v=20261215x1'; // 테마8 인도 (2026-12-13)
import { HALLS_KO_MAP, HALLS_RULES } from './starlight-halls-i18n.js?v=20261223t4q2'; // 별빛 추모관 7곳 · 데스크 · 미니맵 · 궁궐 데스크 (2026-12-22 해외 출시 점검)

export const EXTRA_KO_MAP = {
  // ── 장소 · 간판 ──
  // ── 테마2 QA (2026-12-23): 자리 결제 · 아이 보러 가기에서 한국어로 남던 문구 ──
  '예: 코코': ['e.g. Coco', '例：ココ', '例如：可可', '例如：可可', 'p. ej.: Coco', 'ex. : Coco', 'z. B. Coco', 'VD: Coco'],
  '내 아이 자리예요': ["Your little one's spot", 'あなたの子の場所です', '这是您孩子的位置', '這是您孩子的位置', 'Es el lugar de tu pequeño', "C'est la place de votre petit", 'Der Platz deines Lieblings', 'Đây là chỗ của bé nhà bạn'],
  '🐾 내 아이 자리': ["🐾 My little one's spot", '🐾 うちの子の場所', '🐾 我的孩子的位置', '🐾 我的孩子的位置', '🐾 El lugar de mi pequeño', '🐾 La place de mon petit', '🐾 Platz meines Lieblings', '🐾 Chỗ của bé nhà mình'],
  '🔐 로그인하면 등록한 아이 자리로 바로 갈 수 있어요.': ["🔐 Log in to go straight to your little one's spot.", '🔐 ログインすると登録した子の場所へすぐ行けます。', '🔐 登录后即可直接前往已登记的孩子位置。', '🔐 登入後即可直接前往已登記的孩子位置。', '🔐 Inicia sesión para ir directo al lugar de tu pequeño.', '🔐 Connectez-vous pour aller directement à la place de votre petit.', '🔐 Melde dich an, um direkt zum Platz deines Lieblings zu gehen.', '🔐 Đăng nhập để đến ngay chỗ của bé.'],
  '🗼 등대 별빛 서고에 등록된 아이가 아직 없어요. 자리를 골라 주세요.': ['🗼 No little one is registered in the Starlight Lighthouse Library yet. Please pick a spot.', '🗼 灯台の星明かり書庫にはまだ登録された子がいません。場所を選んでください。', '🗼 灯塔星光书库还没有登记的孩子。请选择位置。', '🗼 燈塔星光書庫還沒有登記的孩子。請選擇位置。', '🗼 Aún no hay ningún pequeño registrado en la Biblioteca del Faro Estelar. Elige un lugar.', "🗼 Aucun petit n'est encore enregistré dans la Bibliothèque du Phare étoilé. Choisissez une place.", '🗼 In der Sternenlicht-Leuchtturmbibliothek ist noch kein Liebling eingetragen. Bitte wähle einen Platz.', '🗼 Chưa có bé nào được đăng ký ở Thư viện Hải đăng Ánh sao. Hãy chọn một chỗ.'],
  '안내데스크': ['Guide Desk', '案内デスク', '服务台', '服務台', 'Recepción', "Accueil", 'Infoschalter', 'Quầy hướng dẫn'],
  '추억 공방': ['Memory Workshop', '思い出工房', '回忆工坊', '回憶工坊', 'Taller de recuerdos', 'Atelier des souvenirs', 'Erinnerungswerkstatt', 'Xưởng kỷ niệm'],
  '나가기': ['Exit', '出口', '出口', '出口', 'Salida', 'Sortie', 'Ausgang', 'Lối ra'],
  '등대 별빛 서고': ['Starlight Lighthouse Library', '灯台の星明かり書庫', '灯塔星光书库', '燈塔星光書庫', 'Biblioteca del Faro Estelar', 'Bibliothèque du Phare étoilé', 'Sternenlicht-Leuchtturmbibliothek', 'Thư viện Hải đăng Ánh sao'],
  '2층 · 등대 별빛 서고': ['2F · Starlight Lighthouse Library', '2階 · 灯台の星明かり書庫', '2层 · 灯塔星光书库', '2樓 · 燈塔星光書庫', 'P2 · Biblioteca del Faro Estelar', '2e · Bibliothèque du Phare étoilé', '2. OG · Leuchtturmbibliothek', 'Tầng 2 · Thư viện Hải đăng'],
  '2층 · 안내데스크 (실내)': ['2F · Guide Desk (Indoors)', '2階 · 案内デスク(屋内)', '2层 · 服务台(室内)', '2樓 · 服務台(室內)', 'P2 · Recepción (interior)', "2e · Accueil (intérieur)", '2. OG · Infoschalter (innen)', 'Tầng 2 · Quầy hướng dẫn (trong nhà)'],
  '2층 · 추억 공방 (실내)': ['2F · Memory Workshop (Indoors)', '2階 · 思い出工房(屋内)', '2层 · 回忆工坊(室内)', '2樓 · 回憶工坊(室內)', 'P2 · Taller de recuerdos (interior)', '2e · Atelier des souvenirs (intérieur)', '2. OG · Erinnerungswerkstatt (innen)', 'Tầng 2 · Xưởng kỷ niệm (trong nhà)'],
  '2층 · 안내데스크': ['2F · Guide Desk', '2階 · 案内デスク', '2层 · 服务台', '2樓 · 服務台', 'P2 · Recepción', '2e · Accueil', '2. OG · Infoschalter', 'Tầng 2 · Quầy hướng dẫn'],
  '2층 · 추억 공방': ['2F · Memory Workshop', '2階 · 思い出工房', '2层 · 回忆工坊', '2樓 · 回憶工坊', 'P2 · Taller de recuerdos', '2e · Atelier des souvenirs', '2. OG · Erinnerungswerkstatt', 'Tầng 2 · Xưởng kỷ niệm'],
  '2층 · 등대 1층': ['2F · Lighthouse Ground Floor', '2階 · 灯台1階', '2层 · 灯塔一层', '2樓 · 燈塔一樓', 'P2 · Planta baja del faro', '2e · Rez-de-chaussée du phare', '2. OG · Leuchtturm-Erdgeschoss', 'Tầng 2 · Tầng trệt hải đăng'],
  '2층 · 등대 광장': ['2F · Lighthouse Plaza', '2階 · 灯台広場', '2层 · 灯塔广场', '2樓 · 燈塔廣場', 'P2 · Plaza del faro', '2e · Place du phare', '2. OG · Leuchtturmplatz', 'Tầng 2 · Quảng trường hải đăng'],
  '2층 · 입구': ['2F · Entrance', '2階 · 入口', '2层 · 入口', '2樓 · 入口', 'P2 · Entrada', '2e · Entrée', '2. OG · Eingang', 'Tầng 2 · Lối vào'],
  '안내 직원': ['Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Guide', 'Empfang', 'Nhân viên hướng dẫn'],
  '공방 직원': ['Workshop Staff', '工房スタッフ', '工坊店员', '工坊店員', 'Personal del taller', "Personnel de l'atelier", 'Werkstatt-Team', 'Nhân viên xưởng'],
  '별빛 보호자': ['Starlight Guardian', '星明かりの保護者', '星光守护者', '星光守護者', 'Guardián estelar', 'Gardien étoilé', 'Sternenlicht-Hüter', 'Người giám hộ ánh sao'],
  '우리 아이': ['Our little one', 'うちの子', '我家宝贝', '我家寶貝', 'Nuestro peque', 'Notre petit', 'Unser Liebling', 'Bé nhà mình'],
  // ── 건물 들어가기 · 실내 ──
  '🏛️ 안내데스크 들어가기': ['🏛️ Enter Guide Desk', '🏛️ 案内デスクに入る', '🏛️ 进入服务台', '🏛️ 進入服務台', '🏛️ Entrar a Recepción', "🏛️ Entrer à l'accueil", '🏛️ Infoschalter betreten', '🏛️ Vào quầy hướng dẫn'],
  '🧸 추억 공방 들어가기': ['🧸 Enter Memory Workshop', '🧸 思い出工房に入る', '🧸 进入回忆工坊', '🧸 進入回憶工坊', '🧸 Entrar al Taller', "🧸 Entrer dans l'atelier", '🧸 Werkstatt betreten', '🧸 Vào xưởng kỷ niệm'],
  '🚪 밖으로 나가기': ['🚪 Go outside', '🚪 外に出る', '🚪 出去', '🚪 出去', '🚪 Salir', '🚪 Sortir', '🚪 Hinausgehen', '🚪 Ra ngoài'],
  '💁 안내 받기': ['💁 Get help', '💁 案内を受ける', '💁 获取帮助', '💁 取得協助', '💁 Pedir ayuda', "💁 Obtenir de l'aide", '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
  '💁 안내 직원에게 물어보기': ['💁 Ask the guide', '💁 案内スタッフに聞く', '💁 询问服务人员', '💁 詢問服務人員', '💁 Preguntar al guía', '💁 Demander au guide', '💁 Empfang fragen', '💁 Hỏi nhân viên'],
  '🧸 장난감 만들기': ['🧸 Make a toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear un juguete', '🧸 Créer un jouet', '🧸 Spielzeug machen', '🧸 Làm đồ chơi'],
  '🏛️ 실내를 준비하고 있어요…': ['🏛️ Preparing the interior…', '🏛️ 室内を準備しています…', '🏛️ 正在准备室内…', '🏛️ 正在準備室內…', '🏛️ Preparando el interior…', "🏛️ Préparation de l'intérieur…", '🏛️ Innenraum wird vorbereitet…', '🏛️ Đang chuẩn bị bên trong…'],
  '실내를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.': ["Couldn't load the interior. Please try again shortly.", '室内を読み込めませんでした。しばらくしてからもう一度お試しください。', '无法加载室内，请稍后再试。', '無法載入室內，請稍後再試。', 'No se pudo cargar el interior. Inténtalo de nuevo.', "Impossible de charger l'intérieur. Réessayez plus tard.", 'Innenraum konnte nicht geladen werden. Bitte später erneut versuchen.', 'Không tải được bên trong. Vui lòng thử lại sau.'],
  '🏛️ 안내데스크에 들어왔어요. 직원이나 카운터를 누르면 안내를 받을 수 있어요.': ['🏛️ You entered the Guide Desk. Tap the staff or counter for help.', '🏛️ 案内デスクに入りました。スタッフかカウンターを押すと案内を受けられます。', '🏛️ 已进入服务台。点击工作人员或柜台即可获取帮助。', '🏛️ 已進入服務台。點擊工作人員或櫃台即可取得協助。', '🏛️ Entraste a Recepción. Toca al personal o el mostrador para recibir ayuda.', "🏛️ Vous êtes à l'accueil. Touchez le personnel ou le comptoir pour de l'aide.", '🏛️ Du bist am Infoschalter. Tippe auf das Team oder die Theke für Hilfe.', '🏛️ Bạn đã vào quầy hướng dẫn. Nhấn nhân viên hoặc quầy để được hướng dẫn.'],
  '🧸 추억 공방에 들어왔어요. 작업대나 진열장을 누르면 장난감을 만들 수 있어요.': ['🧸 You entered the Memory Workshop. Tap the workbench or a display case to make a toy.', '🧸 思い出工房に入りました。作業台か陳列棚を押すとおもちゃを作れます。', '🧸 已进入回忆工坊。点击工作台或展示柜即可制作玩具。', '🧸 已進入回憶工坊。點擊工作台或展示櫃即可製作玩具。', '🧸 Entraste al Taller. Toca la mesa o una vitrina para crear un juguete.', "🧸 Vous êtes dans l'atelier. Touchez l'établi ou une vitrine pour créer un jouet.", '🧸 Du bist in der Werkstatt. Tippe auf die Werkbank oder eine Vitrine, um Spielzeug zu machen.', '🧸 Bạn đã vào xưởng. Nhấn bàn làm việc hoặc tủ trưng bày để làm đồ chơi.'],
  '🧸 공방에서 장난감을 만들면 유리 진열장에 전시돼요.': ['🧸 Toys you make here are shown in the glass display cases.', '🧸 工房で作ったおもちゃはガラスの陳列ケースに飾られます。', '🧸 在工坊制作的玩具会陈列在玻璃展柜中。', '🧸 在工坊製作的玩具會陳列在玻璃展櫃中。', '🧸 Los juguetes que crees aquí se exhiben en las vitrinas.', '🧸 Les jouets créés ici sont exposés dans les vitrines.', '🧸 Hier gemachte Spielzeuge werden in den Glasvitrinen ausgestellt.', '🧸 Đồ chơi bạn làm sẽ được trưng bày trong tủ kính.'],
  // ── 이동 · 알림 ──
  '🗼 2층 등대 모델을 불러오고 있어요…': ['🗼 Loading the lighthouse…', '🗼 灯台モデルを読み込んでいます…', '🗼 正在加载灯塔…', '🗼 正在載入燈塔…', '🗼 Cargando el faro…', '🗼 Chargement du phare…', '🗼 Leuchtturm wird geladen…', '🗼 Đang tải hải đăng…'],
  '2층 모델을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.': ["Couldn't load floor 2. Please refresh and try again.", '2階を読み込めませんでした。再読み込みしてください。', '无法加载二层，请刷新后重试。', '無法載入二樓，請重新整理後再試。', 'No se pudo cargar la planta 2. Recarga e inténtalo de nuevo.', "Impossible de charger l'étage 2. Actualisez et réessayez.", '2. OG konnte nicht geladen werden. Bitte neu laden.', 'Không tải được tầng 2. Vui lòng tải lại trang.'],
  '🗼 2층 · 등대 별빛 서고(1,000칸)로 이동했어요.': ['🗼 Moved to 2F · Starlight Lighthouse Library (1,000 spots).', '🗼 2階・灯台の星明かり書庫(1,000区画)に移動しました。', '🗼 已前往二层 · 灯塔星光书库(1,000个位置)。', '🗼 已前往二樓 · 燈塔星光書庫(1,000個位置)。', '🗼 Has ido a la P2 · Biblioteca del Faro (1.000 lugares).', '🗼 Direction 2e · Bibliothèque du Phare (1 000 places).', '🗼 Zum 2. OG · Leuchtturmbibliothek (1.000 Plätze).', '🗼 Đã đến tầng 2 · Thư viện Hải đăng (1.000 chỗ).'],
  '🗼 2층 · 등대 별빛 서고(1,000칸)에 오신 걸 환영해요.': ['🗼 Welcome to 2F · Starlight Lighthouse Library (1,000 spots).', '🗼 2階・灯台の星明かり書庫(1,000区画)へようこそ。', '🗼 欢迎来到二层 · 灯塔星光书库(1,000个位置)。', '🗼 歡迎來到二樓 · 燈塔星光書庫(1,000個位置)。', '🗼 Bienvenido a la P2 · Biblioteca del Faro (1.000 lugares).', '🗼 Bienvenue au 2e · Bibliothèque du Phare (1 000 places).', '🗼 Willkommen im 2. OG · Leuchtturmbibliothek (1.000 Plätze).', '🗼 Chào mừng đến tầng 2 · Thư viện Hải đăng (1.000 chỗ).'],
  '🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.': ['🌸 Back to 1F · Starlight Cherry Garden.', '🌸 1階・星明かりの桜庭園に戻りました。', '🌸 已回到一层 · 星光樱花庭院。', '🌸 已回到一樓 · 星光櫻花庭院。', '🌸 De vuelta a la P1 · Jardín de cerezos.', '🌸 Retour au 1er · Jardin des cerisiers.', '🌸 Zurück im 1. OG · Kirschblütengarten.', '🌸 Đã về tầng 1 · Vườn hoa anh đào.'],
  '🗼 2층에 등록된 아이가 아직 없어요.': ['🗼 No little ones registered on 2F yet.', '🗼 2階に登録された子はまだいません。', '🗼 二层还没有登记的宝贝。', '🗼 二樓還沒有登記的寶貝。', '🗼 Aún no hay peques registrados en la P2.', "🗼 Aucun petit n'est encore inscrit au 2e.", '🗼 Im 2. OG ist noch niemand eingetragen.', '🗼 Tầng 2 chưa có bé nào được đăng ký.'],
  // ── 앉기 · 관람차 ──
  '🪑 앉기': ['🪑 Sit', '🪑 座る', '🪑 坐下', '🪑 坐下', '🪑 Sentarse', "🪑 S'asseoir", '🪑 Hinsetzen', '🪑 Ngồi'],
  '🪑 정자에 앉기': ['🪑 Sit in the pavilion', '🪑 東屋に座る', '🪑 坐在凉亭', '🪑 坐在涼亭', '🪑 Sentarse en el pabellón', "🪑 S'asseoir au kiosque", '🪑 Im Pavillon sitzen', '🪑 Ngồi ở đình'],
  '🚶 일어나기': ['🚶 Stand up', '🚶 立ち上がる', '🚶 起身', '🚶 起身', '🚶 Levantarse', '🚶 Se lever', '🚶 Aufstehen', '🚶 Đứng dậy'],
  '🎡 관람차 타기': ['🎡 Ride the Ferris wheel', '🎡 観覧車に乗る', '🎡 乘坐摩天轮', '🎡 乘坐摩天輪', '🎡 Subir a la noria', '🎡 Monter dans la grande roue', '🎡 Riesenrad fahren', '🎡 Đi vòng đu quay'],
  '🎡 관람차 탑승 중': ['🎡 Riding the Ferris wheel', '🎡 観覧車に乗車中', '🎡 正在乘坐摩天轮', '🎡 正在乘坐摩天輪', '🎡 En la noria', '🎡 Dans la grande roue', '🎡 Im Riesenrad', '🎡 Đang đi đu quay'],
  '내리기': ['Get off', '降りる', '下车', '下車', 'Bajar', 'Descendre', 'Aussteigen', 'Xuống'],
  '🎡 천천히 올라가는 중…': ['🎡 Slowly rising…', '🎡 ゆっくり上昇中…', '🎡 正在缓缓上升…', '🎡 正在緩緩上升…', '🎡 Subiendo despacio…', '🎡 Montée lente…', '🎡 Langsam aufwärts…', '🎡 Đang từ từ đi lên…'],
  '🌅 꼭대기 · 노을 바다가 한눈에': ['🌅 Top · The sunset sea at a glance', '🌅 頂上・夕焼けの海を一望', '🌅 顶端 · 晚霞海景一览无余', '🌅 頂端 · 晚霞海景一覽無遺', '🌅 Cima · El mar al atardecer', '🌅 Sommet · La mer au couchant', '🌅 Gipfel · Das Abendmeer im Blick', '🌅 Đỉnh · Toàn cảnh biển hoàng hôn'],
  '🎡 내려가는 중…': ['🎡 Going down…', '🎡 下降中…', '🎡 正在下降…', '🎡 正在下降…', '🎡 Bajando…', '🎡 Descente…', '🎡 Abwärts…', '🎡 Đang đi xuống…'],
  '🎡 관람차에 탔어요. 마우스로 둘러볼 수 있고, 내리기를 누를 때까지 계속 돌아요.': ['🎡 You boarded the Ferris wheel. Look around with the mouse; it keeps turning until you press Get off.', '🎡 観覧車に乗りました。マウスで見回せます。「降りる」を押すまで回り続けます。', '🎡 已登上摩天轮。可用鼠标环顾四周，按“下车”前会一直转动。', '🎡 已登上摩天輪。可用滑鼠環顧四周，按「下車」前會一直轉動。', '🎡 Subiste a la noria. Mira con el ratón; gira hasta que pulses Bajar.', '🎡 Vous êtes dans la grande roue. Regardez avec la souris ; elle tourne jusqu’à ce que vous appuyiez sur Descendre.', '🎡 Du fährst Riesenrad. Schau dich mit der Maus um; es dreht sich, bis du Aussteigen drückst.', '🎡 Bạn đã lên đu quay. Dùng chuột để ngắm, đu quay sẽ quay cho đến khi bạn nhấn Xuống.'],
  '🎡 관람차에서 내렸어요.': ['🎡 You got off the Ferris wheel.', '🎡 観覧車から降りました。', '🎡 已走下摩天轮。', '🎡 已走下摩天輪。', '🎡 Bajaste de la noria.', '🎡 Vous êtes descendu de la grande roue.', '🎡 Du bist ausgestiegen.', '🎡 Bạn đã xuống đu quay.'],
  '🪑 정자에 앉았어요. 이동 키를 누르면 일어나요.': ['🪑 You sat in the pavilion. Press a move key to stand up.', '🪑 東屋に座りました。移動キーで立ち上がります。', '🪑 已坐在凉亭。按移动键即可起身。', '🪑 已坐在涼亭。按移動鍵即可起身。', '🪑 Te sentaste en el pabellón. Pulsa una tecla de movimiento para levantarte.', '🪑 Vous êtes assis au kiosque. Appuyez sur une touche de déplacement pour vous lever.', '🪑 Du sitzt im Pavillon. Drücke eine Bewegungstaste zum Aufstehen.', '🪑 Bạn đã ngồi ở đình. Nhấn phím di chuyển để đứng dậy.'],
  '🌸 꽃나무 아래 벤치에 앉았어요. 이동 키를 누르면 일어나요.': ['🌸 You sat on a bench under the blossom tree. Press a move key to stand up.', '🌸 花の木の下のベンチに座りました。移動キーで立ち上がります。', '🌸 已坐在花树下的长椅上。按移动键即可起身。', '🌸 已坐在花樹下的長椅上。按移動鍵即可起身。', '🌸 Te sentaste en un banco bajo el árbol en flor. Pulsa una tecla para levantarte.', '🌸 Vous êtes assis sous l’arbre en fleurs. Appuyez sur une touche pour vous lever.', '🌸 Du sitzt auf einer Bank unter dem Blütenbaum. Drücke eine Taste zum Aufstehen.', '🌸 Bạn đã ngồi ghế dưới cây hoa. Nhấn phím di chuyển để đứng dậy.'],
  '🪑 벤치에 앉았어요. 이동 키를 누르면 일어나요.': ['🪑 You sat on a bench. Press a move key to stand up.', '🪑 ベンチに座りました。移動キーで立ち上がります。', '🪑 已坐在长椅上。按移动键即可起身。', '🪑 已坐在長椅上。按移動鍵即可起身。', '🪑 Te sentaste en un banco. Pulsa una tecla para levantarte.', '🪑 Vous êtes assis sur un banc. Appuyez sur une touche pour vous lever.', '🪑 Du sitzt auf einer Bank. Drücke eine Taste zum Aufstehen.', '🪑 Bạn đã ngồi ghế. Nhấn phím di chuyển để đứng dậy.'],
  // ── 자리 카드 · 자리 선택 ──
  '예시로 등록된 자리예요': ['This is a sample spot', 'サンプルとして登録された区画です', '这是示例位置', '這是示例位置', 'Este es un lugar de ejemplo', "C'est une place d'exemple", 'Dies ist ein Beispielplatz', 'Đây là chỗ mẫu'],
  '노을 바다가 보이는 서가 자리예요': ['A shelf spot overlooking the sunset sea', '夕焼けの海が見える書架の区画です', '可以看到晚霞海景的书架位置', '可以看到晚霞海景的書架位置', 'Un lugar con vista al mar al atardecer', 'Une place avec vue sur la mer au couchant', 'Ein Regalplatz mit Blick aufs Abendmeer', 'Chỗ trên kệ nhìn ra biển hoàng hôn'],
  '이 자리 등록하기': ['Register this spot', 'この区画を登録', '登记这个位置', '登記這個位置', 'Registrar este lugar', 'Réserver cette place', 'Diesen Platz eintragen', 'Đăng ký chỗ này'],
  '닫기': ['Close', '閉じる', '关闭', '關閉', 'Cerrar', 'Fermer', 'Schließen', 'Đóng'],
  '자리 찾기': ['Find a spot', '区画を探す', '查找位置', '查找位置', 'Buscar lugar', 'Trouver une place', 'Platz suchen', 'Tìm chỗ'],
  '자리 선택 · 등록 여부 확인': ['Choose a spot · Check availability', '区画を選ぶ・登録状況の確認', '选择位置 · 查看是否已登记', '選擇位置 · 查看是否已登記', 'Elegir lugar · Ver disponibilidad', 'Choisir une place · Disponibilité', 'Platz wählen · Verfügbarkeit', 'Chọn chỗ · Kiểm tra tình trạng'],
  '🗼 등대 전체 보기': ['🗼 View whole lighthouse', '🗼 灯台全体を見る', '🗼 查看整座灯塔', '🗼 查看整座燈塔', '🗼 Ver todo el faro', '🗼 Voir tout le phare', '🗼 Ganzen Leuchtturm zeigen', '🗼 Xem toàn bộ hải đăng'],
  '🔍 선택 서가 확대': ['🔍 Zoom to shelf', '🔍 選んだ書架を拡大', '🔍 放大所选书架', '🔍 放大所選書架', '🔍 Acercar estante', "🔍 Zoomer sur l'étagère", '🔍 Regal vergrößern', '🔍 Phóng to kệ'],
  '서가 (층)': ['Shelf (floor)', '書架(階)', '书架(层)', '書架(層)', 'Estante (planta)', 'Étagère (étage)', 'Regal (Etage)', 'Kệ (tầng)'],
  '★ 선택한 자리 / ● 등록 자리 / ○ 빈자리': ['★ Selected / ● Taken / ○ Available', '★ 選択中 / ● 登録済み / ○ 空き', '★ 已选 / ● 已登记 / ○ 空位', '★ 已選 / ● 已登記 / ○ 空位', '★ Elegido / ● Ocupado / ○ Libre', '★ Choisie / ● Prise / ○ Libre', '★ Gewählt / ● Belegt / ○ Frei', '★ Đã chọn / ● Đã có / ○ Còn trống'],
  // ── 결제 ──
  '← 자리로 돌아가기': ['← Back to the spot', '← 区画に戻る', '← 返回位置', '← 返回位置', '← Volver al lugar', '← Retour à la place', '← Zurück zum Platz', '← Quay lại chỗ'],
  '주문 결제': ['Checkout', 'ご注文・お支払い', '订单结算', '訂單結帳', 'Pago del pedido', 'Paiement de la commande', 'Bestellung bezahlen', 'Thanh toán đơn hàng'],
  '주문 상품': ['Order item', '注文商品', '订购商品', '訂購商品', 'Producto', 'Article commandé', 'Bestellartikel', 'Sản phẩm'],
  '추모 자리 1개월 이용권': ['Memorial spot · 1-month pass', '追悼区画 1か月利用券', '纪念位置 1个月使用券', '紀念位置 1個月使用券', 'Lugar conmemorativo · Pase de 1 mes', "Place commémorative · Pass d'un mois", 'Gedenkplatz · 1-Monats-Pass', 'Chỗ tưởng niệm · Vé 1 tháng'],
  '자리에 새길 아이 이름': ["Little one's name for the spot", '区画に刻む子の名前', '刻在位置上的宝贝名字', '刻在位置上的寶貝名字', 'Nombre del peque para el lugar', 'Nom du petit à graver', 'Name für den Platz', 'Tên bé khắc trên chỗ'],
  '상품 금액': ['Price', '商品金額', '商品金额', '商品金額', 'Precio', 'Prix', 'Preis', 'Giá'],
  '할인': ['Discount', '割引', '折扣', '折扣', 'Descuento', 'Remise', 'Rabatt', 'Giảm giá'],
  '최종 결제 금액': ['Total', 'お支払い金額', '最终支付金额', '最終支付金額', 'Total', 'Total', 'Gesamt', 'Tổng thanh toán'],
  'USD 2.90 결제하기': ['Pay USD 2.90', 'USD 2.90を支払う', '支付USD 2.90', '支付USD 2.90', 'Pagar USD 2.90', 'Payer USD 2.90', 'USD 2.90 bezahlen', 'Thanh toán USD 2.90'],
  '결제창 여는 중…': ['Opening payment…', '決済画面を開いています…', '正在打开支付窗口…', '正在開啟付款視窗…', 'Abriendo el pago…', 'Ouverture du paiement…', 'Zahlung wird geöffnet…', 'Đang mở thanh toán…'],
  '토스페이먼츠 결제창에서 결제를 진행해 주세요': ['Please complete payment in the Toss Payments window', 'Toss Paymentsの決済画面でお支払いください', '请在Toss Payments支付窗口中完成付款', '請在Toss Payments付款視窗中完成付款', 'Completa el pago en la ventana de Toss Payments', 'Finalisez le paiement dans la fenêtre Toss Payments', 'Bitte im Toss-Payments-Fenster bezahlen', 'Vui lòng thanh toán trong cửa sổ Toss Payments'],
  '결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.': ['Payment canceled. Press Pay to try again.', '決済をキャンセルしました。再度お支払いの場合は「支払う」を押してください。', '已取消付款。如需重新付款，请点击支付。', '已取消付款。如需重新付款，請點擊付款。', 'Pago cancelado. Pulsa Pagar para intentarlo de nuevo.', 'Paiement annulé. Appuyez sur Payer pour réessayer.', 'Zahlung abgebrochen. Zum erneuten Bezahlen auf Bezahlen tippen.', 'Đã hủy thanh toán. Nhấn Thanh toán để thử lại.'],
  '결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요.': ["Couldn't open payment. Please try again shortly.", '決済画面を開けませんでした。しばらくしてからお試しください。', '无法打开支付窗口，请稍后再试。', '無法開啟付款視窗，請稍後再試。', 'No se pudo abrir el pago. Inténtalo más tarde.', "Impossible d'ouvrir le paiement. Réessayez plus tard.", 'Zahlung konnte nicht geöffnet werden. Bitte später erneut.', 'Không mở được thanh toán. Vui lòng thử lại sau.'],
  '결제 연결을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.': ["Couldn't connect to payment. Please refresh and try again.", '決済に接続できませんでした。再読み込みしてください。', '无法连接支付，请刷新后重试。', '無法連接付款，請重新整理後再試。', 'No se pudo conectar el pago. Recarga e inténtalo.', 'Connexion au paiement impossible. Actualisez et réessayez.', 'Zahlungsverbindung fehlgeschlagen. Bitte neu laden.', 'Không kết nối được thanh toán. Vui lòng tải lại trang.'],
  '결제하기를 누르면 토스페이먼츠 결제창이 열려요. 추모 자리는 USD 2.90에 1개월 단건 이용권이며 자동결제 없이 직접 재결제합니다.': ['Press Pay to open the Toss Payments window. A memorial spot is a one-time USD 2.90 pass for 1 month, with no auto-renewal.', '「支払う」を押すとToss Paymentsの決済画面が開きます。追悼区画はUSD 2.90の1か月単発利用券で、自動決済はありません。', '点击支付后将打开Toss Payments支付窗口。纪念位置为USD 2.90的1个月单次使用券，不会自动续费。', '點擊付款後將開啟Toss Payments付款視窗。紀念位置為USD 2.90的1個月單次使用券，不會自動續費。', 'Pulsa Pagar para abrir Toss Payments. El lugar es un pase único de USD 2.90 por 1 mes, sin renovación automática.', 'Appuyez sur Payer pour ouvrir Toss Payments. La place est un pass unique de USD 2.90 pour 1 mois, sans renouvellement automatique.', 'Tippe auf Bezahlen, um Toss Payments zu öffnen. Der Gedenkplatz ist ein einmaliger 1-Monats-Pass für USD 2.90 ohne automatische Verlängerung.', 'Nhấn Thanh toán để mở Toss Payments. Chỗ tưởng niệm là vé 1 tháng USD 2.90 trả một lần, không tự động gia hạn.'],
  '토스페이먼츠 결제창에서 결제수단을 선택해 주세요. 추모 자리는 USD 2.90에 1개월 단건 이용권이며 자동결제 없이 직접 재결제합니다.': ['Choose a payment method in the Toss Payments window. A memorial spot is a one-time USD 2.90 pass for 1 month, with no auto-renewal.', 'Toss Paymentsの決済画面でお支払い方法を選んでください。追悼区画はUSD 2.90の1か月単発利用券で、自動決済はありません。', '请在Toss Payments支付窗口中选择支付方式。纪念位置为USD 2.90的1个月单次使用券，不会自动续费。', '請在Toss Payments付款視窗中選擇付款方式。紀念位置為USD 2.90的1個月單次使用券，不會自動續費。', 'Elige un método en Toss Payments. El lugar es un pase único de USD 2.90 por 1 mes, sin renovación automática.', 'Choisissez un moyen de paiement dans Toss Payments. Pass unique de USD 2.90 pour 1 mois, sans renouvellement.', 'Wähle im Toss-Payments-Fenster eine Zahlungsart. Einmaliger 1-Monats-Pass für USD 2.90 ohne Verlängerung.', 'Chọn phương thức trong Toss Payments. Vé 1 tháng USD 2.90 trả một lần, không tự động gia hạn.'],
  '💳 결제 정보를 확인하지 못해 자리를 등록하지 않았어요. 다시 시도해 주세요.': ["💳 We couldn't verify the payment, so the spot wasn't registered. Please try again.", '💳 決済情報を確認できなかったため、区画は登録されませんでした。もう一度お試しください。', '💳 无法确认支付信息，未登记位置。请重试。', '💳 無法確認付款資訊，未登記位置。請重試。', '💳 No pudimos verificar el pago; el lugar no se registró. Inténtalo de nuevo.', "💳 Paiement non vérifié : la place n'a pas été réservée. Réessayez.", '💳 Zahlung nicht bestätigt, Platz nicht eingetragen. Bitte erneut versuchen.', '💳 Không xác minh được thanh toán nên chưa đăng ký chỗ. Vui lòng thử lại.'],
  '결제가 완료되어 자리 등록이 끝났어요. (테스트 결제 · 실제 청구 없음)': ['Payment complete — your spot is registered. (Test payment · no real charge)', '決済が完了し、区画の登録が終わりました。(テスト決済・実際の請求なし)', '支付完成，位置已登记。(测试支付 · 不会实际扣款)', '付款完成，位置已登記。(測試付款 · 不會實際扣款)', 'Pago completado: tu lugar está registrado. (Pago de prueba · sin cargo real)', 'Paiement effectué : votre place est réservée. (Paiement test · aucun débit)', 'Zahlung abgeschlossen — Platz eingetragen. (Testzahlung · keine Belastung)', 'Thanh toán xong — chỗ đã được đăng ký. (Thanh toán thử · không bị trừ tiền)'],
  '결제를 취소했어요.': ['Payment canceled.', '決済をキャンセルしました。', '已取消付款。', '已取消付款。', 'Pago cancelado.', 'Paiement annulé.', 'Zahlung abgebrochen.', 'Đã hủy thanh toán.'],
  '결제 금액이 맞지 않아 등록하지 않았어요.': ["The amount didn't match, so it wasn't registered.", '金額が一致しないため登録しませんでした。', '金额不符，未登记。', '金額不符，未登記。', 'El importe no coincide; no se registró.', "Le montant ne correspond pas : non enregistré.", 'Betrag stimmt nicht, nicht eingetragen.', 'Số tiền không khớp nên chưa đăng ký.'],
  '결제는 확인했지만 등록할 입력을 찾지 못했어요. 다시 등록해 주세요.': ["Payment confirmed, but we couldn't find your entry. Please register again.", '決済は確認できましたが、登録内容が見つかりませんでした。もう一度登録してください。', '已确认付款，但找不到登记内容，请重新登记。', '已確認付款，但找不到登記內容，請重新登記。', 'Pago confirmado, pero no encontramos tus datos. Regístrate de nuevo.', 'Paiement confirmé, mais vos informations sont introuvables. Réessayez.', 'Zahlung bestätigt, aber Eingabe nicht gefunden. Bitte erneut eintragen.', 'Đã xác nhận thanh toán nhưng không tìm thấy thông tin. Vui lòng đăng ký lại.'],
  '결제한 계정과 지금 로그인한 계정이 달라요.': ['The paying account differs from the signed-in account.', '決済したアカウントと現在のアカウントが異なります。', '付款账号与当前登录账号不同。', '付款帳號與目前登入帳號不同。', 'La cuenta que pagó es distinta de la actual.', 'Le compte payeur diffère du compte connecté.', 'Zahlendes Konto weicht vom angemeldeten ab.', 'Tài khoản thanh toán khác tài khoản đang đăng nhập.'],
  // ── 테마 엘리베이터 ──
  '🛗 테마 엘리베이터': ['🛗 Theme Elevator', '🛗 テーマエレベーター', '🛗 主题电梯', '🛗 主題電梯', '🛗 Ascensor de temas', '🛗 Ascenseur des thèmes', '🛗 Themenaufzug', '🛗 Thang máy chủ đề'],
  '테마 엘리베이터': ['Theme Elevator', 'テーマエレベーター', '主题电梯', '主題電梯', 'Ascensor de temas', 'Ascenseur des thèmes', 'Themenaufzug', 'Thang máy chủ đề'],
  // 2026-12-22 영어 · 일본어 화면에 남던 한국어(결제 전 자리 정보 창 · 데스크 필수/선택 · 노을 언덕 예시 이름 · 빈자리 안내). 글로벌판 EXTRA_TX(U8A1)와 같은 번역
  "추모 자리 정보 입력": ["Memorial spot details","メモリアル区画の情報入力","填写纪念位置信息","填寫紀念位置資訊","Datos del lugar conmemorativo","Informations de l'emplacement commémoratif","Angaben zum Gedenkplatz","Nhập thông tin vị trí tưởng niệm"],
  "추모 자리 정보": ["Memorial spot details","メモリアル区画の情報","纪念位置信息","紀念位置資訊","Datos del lugar conmemorativo","Informations de l'emplacement commémoratif","Angaben zum Gedenkplatz","Thông tin vị trí tưởng niệm"],
  "결제 전에 사진과 나이를 넣어 주세요. 사진은 추모 자리 액자에 공개로 보여요.": ["Please add a photo and age before payment. The photo is shown publicly in the memorial frame.","決済の前に写真と年齢を入力してください。写真は追悼区画のフレームに公開表示されます。","付款前请添加照片和年龄。照片将公开显示在纪念位置的相框中。","付款前請新增照片和年齡。照片將公開顯示在紀念位置的相框中。","Añade una foto y la edad antes de pagar. La foto se muestra públicamente en el marco conmemorativo.","Ajoutez une photo et l'âge avant le paiement. La photo est affichée publiquement dans le cadre commémoratif.","Bitte füge vor der Zahlung ein Foto und das Alter hinzu. Das Foto wird öffentlich im Gedenkrahmen angezeigt.","Vui lòng thêm ảnh và tuổi trước khi thanh toán. Ảnh được hiển thị công khai trong khung tưởng niệm."],
  "이름:": ["Name:","名前:","名字：","名字：","Nombre:","Nom :","Name:","Tên:"],
  "나이 (0~100)": ["Age (0–100)","年齢（0〜100）","年龄（0~100）","年齡（0~100）","Edad (0–100)","Âge (0–100)","Alter (0–100)","Tuổi (0–100)"],
  "JPG · PNG · WEBP 사진 한 장. 액자에 맞춰 줄여서 올라가요.": ["One JPG · PNG · WEBP photo. It is resized to fit the frame.","JPG・PNG・WEBPの写真1枚。フレームに合わせて縮小されます。","一张 JPG · PNG · WEBP 照片，会按相框尺寸缩小。","一張 JPG · PNG · WEBP 照片，會依相框尺寸縮小。","Una foto JPG · PNG · WEBP. Se ajusta al tamaño del marco.","Une photo JPG · PNG · WEBP, redimensionnée pour le cadre.","Ein Foto (JPG · PNG · WEBP). Es wird an den Rahmen angepasst.","Một ảnh JPG · PNG · WEBP, được thu nhỏ cho vừa khung."],
  "결제 계속하기": ["Continue to payment","決済に進む","继续付款","繼續付款","Continuar al pago","Continuer vers le paiement","Weiter zur Zahlung","Tiếp tục thanh toán"],
  "나이를 숫자로 적어 주세요. (0~100)": ["Please enter the age as a number (0–100).","年齢を数字で入力してください（0〜100）。","请用数字填写年龄（0~100）。","請用數字填寫年齡（0~100）。","Introduce la edad en números (0–100).","Saisissez l'âge en chiffres (0–100).","Bitte gib das Alter als Zahl ein (0–100).","Vui lòng nhập tuổi bằng số (0–100)."],
  "사진을 한 장 골라 주세요.": ["Please choose a photo.","写真を1枚選んでください。","请选择一张照片。","請選擇一張照片。","Elige una foto.","Choisissez une photo.","Bitte wähle ein Foto aus.","Vui lòng chọn một ảnh."],
  "사진 용량이 너무 커요. 다른 사진을 골라 주세요.": ["The photo is too large. Please choose another photo.","写真のサイズが大きすぎます。別の写真を選んでください。","照片太大，请选择其他照片。","照片太大，請選擇其他照片。","La foto es demasiado grande. Elige otra.","La photo est trop volumineuse. Choisissez-en une autre.","Das Foto ist zu groß. Bitte wähle ein anderes.","Ảnh quá lớn. Vui lòng chọn ảnh khác."],
  "(필수)": ["(required)","（必須）","（必填）","（必填）","(obligatorio)","(obligatoire)","(Pflichtfeld)","(bắt buộc)"],
  "(선택 · JPG/PNG/WEBP)": ["(optional · JPG/PNG/WEBP)","（任意・JPG/PNG/WEBP）","（可选 · JPG/PNG/WEBP）","（選填 · JPG/PNG/WEBP）","(opcional · JPG/PNG/WEBP)","(facultatif · JPG/PNG/WEBP)","(optional · JPG/PNG/WEBP)","(tùy chọn · JPG/PNG/WEBP)"],
  "(선택)": ["(optional)","（任意）","（可选）","（選填）","(opcional)","(facultatif)","(optional)","(tùy chọn)"],
  "예: 보리, 콩이, 코코": ["e.g. Max, Bella, Coco","例：ポチ、モモ、ココ","例如：豆豆、球球、可可","例如：豆豆、球球、可可","p. ej.: Max, Luna, Coco","ex. : Max, Luna, Coco","z. B. Max, Bella, Coco","Ví dụ: Max, Bella, Coco"],
  "아직 등록되지 않은 빈자리예요. ✨ 자리 등록을 누르면 로그인 후 사진·이름을 남기고 이용할 수 있어요.": ["This spot is not registered yet. Tap ✨ Register a spot, sign in, and add a photo and name to use it.","まだ登録されていない空き区画です。✨ 区画登録を押すと、ログイン後に写真と名前を残して利用できます。","这是尚未登记的空位。点击 ✨ 登记位置，登录后即可留下照片和名字使用。","這是尚未登記的空位。點擊 ✨ 登記位置，登入後即可留下照片和名字使用。","Este lugar aún no está registrado. Toca ✨ Registrar un lugar, inicia sesión y añade una foto y un nombre para usarlo.","Cet emplacement n'est pas encore enregistré. Touchez ✨ Enregistrer un emplacement, connectez-vous et ajoutez une photo et un nom pour l'utiliser.","Dieser Platz ist noch nicht registriert. Tippe auf ✨ Platz registrieren, melde dich an und füge ein Foto und einen Namen hinzu.","Vị trí này chưa được đăng ký. Nhấn ✨ Đăng ký vị trí, đăng nhập rồi thêm ảnh và tên để sử dụng."],
  '가고 싶은 테마를 누르면 엘리베이터로 바로 이동해요.': ['Tap a theme to go there by elevator.', '行きたいテーマを押すとエレベーターですぐ移動します。', '点击想去的主题，即可乘电梯前往。', '點擊想去的主題，即可搭電梯前往。', 'Toca un tema para ir en ascensor.', "Touchez un thème pour y aller en ascenseur.", 'Tippe auf ein Thema, um mit dem Aufzug hinzufahren.', 'Nhấn chủ đề để đi thang máy đến đó.'],
  '지금 여기': ['You are here', '現在地', '当前位置', '目前位置', 'Estás aquí', 'Vous êtes ici', 'Du bist hier', 'Bạn đang ở đây'],
  '1F · 테마1': ['1F · Theme 1', '1F · テーマ1', '1F · 主题1', '1F · 主題1', '1F · Tema 1', '1F · Thème 1', '1F · Thema 1', '1F · Chủ đề 1'],
  '2F · 테마2': ['2F · Theme 2', '2F · テーマ2', '2F · 主题2', '2F · 主題2', '2F · Tema 2', '2F · Thème 2', '2F · Thema 2', '2F · Chủ đề 2'],
  // ── 테마3 · 별빛 궁궐 마당 (2026-12-08) ──
  '3F · 테마3': ['3F · Theme 3', '3F · テーマ3', '3F · 主题3', '3F · 主題3', '3F · Tema 3', '3F · Thème 3', '3F · Thema 3', '3F · Chủ đề 3'],
  '4F · 노을 언덕': ['4F · Sunset Hill', '4F · 夕焼けの丘', '4F · 晚霞山丘', '4F · 晚霞山丘', '4F · Colina del atardecer', '4F · Colline du couchant', '4F · Abendhügel', '4F · Đồi hoàng hôn'],
  '🏯 테마3 · 별빛 궁궐 마당': ['🏯 Theme 3 · Starlight Palace Courtyard', '🏯 テーマ3・星明かりの宮殿の庭', '🏯 主题3 · 星光宫阙庭院', '🏯 主題3 · 星光宮闕庭院', '🏯 Tema 3 · Patio del Palacio Estelar', '🏯 Thème 3 · Cour du Palais étoilé', '🏯 Thema 3 · Sternenlicht-Palasthof', '🏯 Chủ đề 3 · Sân cung điện ánh sao'],
  '산자락 아래 한옥 궁궐, 별빛전 봉안당과 그 아래 지하 별빛궁, 북쪽 별빛 신실에 추모 자리 10,365칸이 있어요. 석등 길을 따라 월대와 별빛전까지 걸어 보세요.': ["A Hanok palace at the foot of the mountains, with 10,365 memorial spots in the Starlight Hall columbarium, the Underground Starlight Palace beneath it and the Starlight Shrine to the north. Follow the lantern path up to the terrace and the Starlight Hall.", "山のふもとの韓屋の宮殿。星明かり殿の納骨堂、その下の地下星明かり宮、北の星明かりの神室に追悼の場所が10,365区画あります。石灯籠の道をたどって月台と星明かり殿まで歩いてみてください。", "山脚下的韩屋宫阙，星光殿灵骨堂、其下的地下星光宫和北边的星光神室共有10,365个纪念位。沿着石灯小路一直走到月台和星光殿吧。", "山腳下的韓屋宮闕，星光殿靈骨堂、其下的地下星光宮和北邊的星光神室共有10,365個紀念位。沿著石燈小路一路走到月台和星光殿吧。", "Un palacio hanok al pie de la montaña, con 10.365 lugares conmemorativos en el columbario del Salón Estelar, el Palacio Estelar Subterráneo bajo él y el Santuario Estelar al norte. Sigue el camino de faroles hasta la terraza y el Salón Estelar.", "Un palais hanok au pied des montagnes, avec 10 365 places commémoratives dans le columbarium du Pavillon étoilé, le Palais étoilé souterrain en dessous et le Sanctuaire étoilé au nord. Suivez l'allée des lanternes jusqu'à la terrasse et au Pavillon étoilé.", "Ein Hanok-Palast am Fuß der Berge mit 10.365 Gedenkplätzen im Kolumbarium der Sternenlichthalle, im Unterirdischen Sternenpalast darunter und im Sternenschrein im Norden. Folge dem Laternenweg bis zur Terrasse und zur Sternenlichthalle.", "Cung điện hanok dưới chân núi, có 10.365 chỗ tưởng niệm trong nhà lưu tro điện Ánh Sao, Cung Ánh sao dưới lòng đất bên dưới và Điện thờ Ánh sao ở phía bắc. Hãy đi theo lối đèn đá lên nguyệt đài và điện Ánh Sao."],
  '테마3으로 이동 →': ['Go to Theme 3 →', 'テーマ3へ移動 →', '前往主题3 →', '前往主題3 →', 'Ir al tema 3 →', 'Aller au thème 3 →', 'Zu Thema 3 →', 'Đến chủ đề 3 →'],
  '🏯 3층 · 별빛 궁궐 마당으로 이동했어요.': ['🏯 Moved to 3F · Starlight Palace Courtyard.', '🏯 3階・星明かりの宮殿の庭に移動しました。', '🏯 已来到3层 · 星光宫阙庭院。', '🏯 已來到3樓 · 星光宮闕庭院。', '🏯 Has llegado a P3 · Patio del Palacio Estelar.', '🏯 Vous êtes au 3e · Cour du Palais étoilé.', '🏯 Du bist jetzt im 3. OG · Sternenlicht-Palasthof.', '🏯 Đã đến Tầng 3 · Sân cung điện ánh sao.'],
  '🏯 지금 테마3 · 별빛 궁궐 마당에 있어요.': ['🏯 You are in Theme 3 · Starlight Palace Courtyard now.', '🏯 いまテーマ3・星明かりの宮殿の庭にいます。', '🏯 您现在在主题3 · 星光宫阙庭院。', '🏯 您現在在主題3 · 星光宮闕庭院。', '🏯 Ya estás en el tema 3 · Patio del Palacio Estelar.', '🏯 Vous êtes déjà dans le thème 3 · Cour du Palais étoilé.', '🏯 Du bist gerade in Thema 3 · Sternenlicht-Palasthof.', '🏯 Bạn đang ở chủ đề 3 · Sân cung điện ánh sao.'],
  '별빛 궁궐 마당': ['Starlight Palace Courtyard', '星明かりの宮殿の庭', '星光宫阙庭院', '星光宮闕庭院', 'Patio del Palacio Estelar', 'Cour du Palais étoilé', 'Sternenlicht-Palasthof', 'Sân cung điện ánh sao'],
  '궁궐 마당을 불러오는 중입니다…': ['Loading the palace courtyard…', '宮殿の庭を読み込んでいます…', '正在加载宫阙庭院…', '正在載入宮闕庭院…', 'Cargando el patio del palacio…', 'Chargement de la cour du palais…', 'Palasthof wird geladen…', 'Đang tải sân cung điện…'],
  '행각마다 소중한 기억의 등불을 밝히고 있습니다': ['Lighting a lantern of precious memories in every corridor', '回廊ごとに大切な思い出の灯りをともしています', '正在为每条回廊点亮珍贵回忆的灯火', '正在為每條迴廊點亮珍貴回憶的燈火', 'Encendiendo en cada corredor un farol de recuerdos queridos', 'Nous allumons dans chaque galerie une lanterne de précieux souvenirs', 'In jedem Wandelgang leuchtet eine Laterne kostbarer Erinnerungen', 'Đang thắp đèn kỷ niệm quý giá ở mỗi hành lang'],
  '3층 · 별빛문': ['3F · Starlight Gate', '3階 · 星明かり門', '3层 · 星光门', '3樓 · 星光門', 'P3 · Puerta Estelar', '3e · Porte étoilée', '3. OG · Sternenlicht-Tor', 'Tầng 3 · Cổng Ánh Sao'],
  '3층 · 박석 마당': ['3F · Stone Courtyard', '3階 · 石畳の庭', '3层 · 石板庭院', '3樓 · 石板庭院', 'P3 · Patio de piedra', '3e · Cour pavée', '3. OG · Steinhof', 'Tầng 3 · Sân đá'],
  '3층 · 마을 입구': ['3F · Village Entrance', '3階 · 村の入口', '3层 · 村口', '3樓 · 村口', 'P3 · Entrada del pueblo', '3e · Entrée du village', '3. OG · Dorfeingang', 'Tầng 3 · Cổng làng'],
  '3층 · 연못 정자': ['3F · Pond Pavilion', '3階 · 池の東屋', '3层 · 池塘凉亭', '3樓 · 池塘涼亭', 'P3 · Pabellón del estanque', '3e · Pavillon de l’étang', '3. OG · Teichpavillon', 'Tầng 3 · Đình bên hồ'],
  '3층 · 연꽃 연못': ['3F · Lotus Pond', '3階 · 蓮の池', '3层 · 荷花池', '3樓 · 荷花池', 'P3 · Estanque de lotos', '3e · Étang aux lotus', '3. OG · Lotusteich', 'Tầng 3 · Hồ sen'],
  '3층 · 대숲 길': ['3F · Bamboo Path', '3階 · 竹林の道', '3层 · 竹林小路', '3樓 · 竹林小路', 'P3 · Sendero de bambú', '3e · Chemin des bambous', '3. OG · Bambusweg', 'Tầng 3 · Lối rừng tre'],
  '3층 · 장독대 마당': ['3F · Crock Terrace Yard', '3階 · 甕置き場の庭', '3层 · 酱缸台院子', '3樓 · 醬缸台院子', 'P3 · Patio de tinajas', '3e · Cour aux jarres', '3. OG · Hof der Tonkrüge', 'Tầng 3 · Sân chum tương'],
  '3층 · 한옥 찻집': ['3F · Hanok Tea House', '3階 · 韓屋の茶房', '3层 · 韩屋茶馆', '3樓 · 韓屋茶館', 'P3 · Casa de té hanok', '3e · Maison de thé hanok', '3. OG · Hanok-Teehaus', 'Tầng 3 · Quán trà Hanok'],
  '3층 · 마을 광장': ['3F · Village Square', '3階 · 村の広場', '3层 · 村庄广场', '3樓 · 村莊廣場', 'P3 · Plaza del pueblo', '3e · Place du village', '3. OG · Dorfplatz', 'Tầng 3 · Quảng trường làng'],
  '3층 · 한옥마을 거리': ['3F · Hanok Village Street', '3階 · 韓屋村の通り', '3层 · 韩屋村街道', '3樓 · 韓屋村街道', 'P3 · Calle del pueblo hanok', '3e · Rue du village hanok', '3. OG · Hanok-Dorfstraße', 'Tầng 3 · Phố làng Hanok'],
  '3층 · 마을 둘레길': ['3F · Village Ring Road', '3階 · 村の環状道', '3层 · 村庄环路', '3樓 · 村莊環路', 'P3 · Camino circular del pueblo', '3e · Chemin circulaire du village', '3. OG · Dorfringweg', 'Tầng 3 · Đường vòng làng'],
  '3층 · 한옥마을': ['3F · Hanok Village', '3階 · 韓屋村', '3层 · 韩屋村', '3樓 · 韓屋村', 'P3 · Pueblo hanok', '3e · Village hanok', '3. OG · Hanok-Dorf', 'Tầng 3 · Làng Hanok'],
  '3층 · 소나무 화단': ['3F · Pine Garden Bed', '3階 · 松の花壇', '3层 · 松树花坛', '3樓 · 松樹花壇', 'P3 · Parterre del pino', '3e · Parterre du pin', '3. OG · Kiefernbeet', 'Tầng 3 · Bồn hoa cây thông'],
  '3층 · 하월대': ['3F · Lower Terrace', '3階 · 下月台', '3层 · 下月台', '3樓 · 下月台', 'P3 · Terraza inferior', '3e · Terrasse basse', '3. OG · Untere Terrasse', 'Tầng 3 · Nguyệt đài dưới'],
  '3층 · 별빛전 상월대': ['3F · Starlight Hall Upper Terrace', '3階 · 星明かり殿の上月台', '3层 · 星光殿上月台', '3樓 · 星光殿上月台', 'P3 · Terraza superior del Salón Estelar', '3e · Terrasse haute du Pavillon étoilé', '3. OG · Obere Terrasse der Sternenlichthalle', 'Tầng 3 · Nguyệt đài trên điện Ánh Sao'],
  '3F · 노을 언덕': ['3F · Sunset Hill', '3F · 夕焼けの丘', '3F · 晚霞山丘', '3F · 晚霞山丘', '3F · Colina del atardecer', '3F · Colline du couchant', '3F · Abendhügel', '3F · Đồi hoàng hôn'],
  '개인 맞춤': ['Personal', 'パーソナル', '个人专属', '個人專屬', 'Personal', 'Personnalisé', 'Persönlich', 'Cá nhân hóa'],
  '🌅 노을 언덕 · 나만의 배웅 공간': ['🌅 Sunset Hill · Your Personal Farewell', '🌅 夕焼けの丘・あなただけのお見送り', '🌅 晚霞山丘 · 专属送别空间', '🌅 晚霞山丘 · 專屬送別空間', '🌅 Colina del atardecer · Tu despedida personal', '🌅 Colline du couchant · Votre adieu personnel', '🌅 Abendhügel · Dein persönlicher Abschied', '🌅 Đồi hoàng hôn · Nơi tiễn biệt riêng'],
  '우리 아이 이름과 사진으로 꾸미는 나만의 배웅 공간이에요. 노을 지는 언덕과 무지개다리를 아이와 함께 걸으며 마지막 인사를 나눠요.': ["A farewell space just for you, made with your pet's name and photo. Walk the sunset hill and the rainbow bridge together and say your last goodbye.", 'お子さんの名前と写真で飾る、あなただけのお見送りの場所です。夕焼けの丘と虹の橋を一緒に歩きながら、最後のお別れを伝えましょう。', '用宝贝的名字和照片布置的专属送别空间。和它一起走过晚霞山丘与彩虹桥，好好道别。', '用寶貝的名字和照片佈置的專屬送別空間。和牠一起走過晚霞山丘與彩虹橋，好好道別。', 'Un espacio de despedida solo tuyo, con el nombre y la foto de tu mascota. Recorred juntos la colina del atardecer y el puente arcoíris para deciros adiós.', "Un espace d'adieu rien qu'à vous, avec le nom et la photo de votre compagnon. Parcourez ensemble la colline du couchant et le pont arc-en-ciel pour un dernier au revoir.", 'Dein persönlicher Abschiedsort mit Name und Foto deines Lieblings. Geht gemeinsam über den Abendhügel und die Regenbogenbrücke und sagt Lebewohl.', 'Không gian tiễn biệt riêng được tạo từ tên và ảnh của bé. Cùng bé đi qua đồi hoàng hôn và cầu vồng để nói lời tạm biệt cuối cùng.'],
  '노을 언덕으로 이동 →': ['Go to Sunset Hill →', '夕焼けの丘へ移動 →', '前往晚霞山丘 →', '前往晚霞山丘 →', 'Ir a la Colina del atardecer →', 'Aller à la colline du couchant →', 'Zum Abendhügel →', 'Đến đồi hoàng hôn →'],
  '🌅 지금 노을 언덕에 있어요.': ['🌅 You are on Sunset Hill now.', '🌅 いま夕焼けの丘にいます。', '🌅 您现在在晚霞山丘。', '🌅 您現在在晚霞山丘。', '🌅 Ya estás en la Colina del atardecer.', '🌅 Vous êtes déjà sur la colline du couchant.', '🌅 Du bist gerade auf dem Abendhügel.', '🌅 Bạn đang ở đồi hoàng hôn.'],
  '🌸 테마1 · 별빛 벚꽃 정원': ['🌸 Theme 1 · Starlight Cherry Garden', '🌸 テーマ1・星明かりの桜庭園', '🌸 主题1 · 星光樱花庭院', '🌸 主題1 · 星光櫻花庭院', '🌸 Tema 1 · Jardín de cerezos estelar', '🌸 Thème 1 · Jardin des cerisiers étoilé', '🌸 Thema 1 · Sternenlicht-Kirschgarten', '🌸 Chủ đề 1 · Vườn anh đào ánh sao'],
  '🗼 테마2 · 등대 별빛 서고': ['🗼 Theme 2 · Starlight Lighthouse Library', '🗼 テーマ2・灯台の星明かり書庫', '🗼 主题2 · 灯塔星光书库', '🗼 主題2 · 燈塔星光書庫', '🗼 Tema 2 · Biblioteca del Faro Estelar', '🗼 Thème 2 · Bibliothèque du Phare étoilé', '🗼 Thema 2 · Leuchtturmbibliothek', '🗼 Chủ đề 2 · Thư viện Hải đăng'],
  '밤하늘 아래 커다란 벚꽃나무와 원형 산책로를 따라 정원 10곳에 추모 자리가 있어요. 안내데스크·추억 공방·노을 언덕도 함께 둘러볼 수 있어요.': ['Under the night sky, memorial spots line 10 gardens along a great cherry tree and a circular path. Visit the Guide Desk, Memory Workshop and Sunset Hill too.', '夜空の下、大きな桜の木と円形の散歩道に沿って10の庭園に追悼区画があります。案内デスク・思い出工房・夕焼けの丘も巡れます。', '夜空下，沿着大樱花树和环形步道的10座庭院中设有纪念位置。还可以参观服务台、回忆工坊和晚霞山丘。', '夜空下，沿著大櫻花樹和環形步道的10座庭院中設有紀念位置。還可以參觀服務台、回憶工坊和晚霞山丘。', 'Bajo el cielo nocturno, 10 jardines con lugares conmemorativos rodean un gran cerezo. Visita también Recepción, el Taller y la Colina del atardecer.', "Sous le ciel nocturne, 10 jardins de places commémoratives entourent un grand cerisier. Visitez aussi l'accueil, l'atelier et la colline du couchant.", 'Unter dem Nachthimmel liegen Gedenkplätze in 10 Gärten rund um einen großen Kirschbaum. Besuche auch Infoschalter, Werkstatt und Abendhügel.', 'Dưới bầu trời đêm, 10 khu vườn tưởng niệm bao quanh cây anh đào lớn. Hãy ghé quầy hướng dẫn, xưởng kỷ niệm và đồi hoàng hôn.'],
  '노을빛 바다 언덕 위 하얀 등대 10층 서가 1,000칸과, 다리로 이어진 등대섬 9곳(섬마다 같은 등대 · 1,000칸)에 추모 자리가 있어요. 해변 산책로와 정원, 대관람차도 함께 즐길 수 있어요.': ["Inside a white lighthouse on a sunset seaside hill, 1,000 memorial spots fill 10 floors of shelves, and 9 isles linked by bridges each have the same lighthouse with 1,000 spots. Enjoy the beach walk, gardens and Ferris wheel too.","夕焼けの海辺の丘に立つ白い灯台の10階の書架に1,000区画、橋でつながる灯台島9つにも同じ灯台があり、島ごとに1,000区画の追悼区画があります。浜辺の散歩道や庭園、観覧車も楽しめます。","晚霞海边山丘上的白色灯塔10层书架有1,000个纪念位置，用桥相连的9座灯塔岛上也各有一座同样的灯塔，每座1,000个。还可以享受海滨步道、庭院和摩天轮。","晚霞海邊山丘上的白色燈塔10層書架有1,000個紀念位置，用橋相連的9座燈塔島上也各有一座同樣的燈塔，每座1,000個。還可以享受海濱步道、庭院和摩天輪。","Un faro blanco junto al mar guarda 1.000 lugares conmemorativos en 10 plantas, y 9 islas unidas por puentes tienen el mismo faro con 1.000 cada una. Disfruta del paseo, los jardines y la noria.","Un phare blanc au bord de la mer abrite 1 000 places commémoratives sur 10 étages, et 9 îles reliées par des ponts ont chacune le même phare avec 1 000 places. Profitez aussi de la plage, des jardins et de la grande roue.","Ein weißer Leuchtturm am Abendmeer bietet 1.000 Gedenkplätze auf 10 Regaletagen, dazu 9 Inseln mit Brücken und demselben Leuchtturm mit je 1.000 Plätzen. Genieße auch Strandweg, Gärten und Riesenrad.","Ngọn hải đăng trắng bên biển hoàng hôn có 1.000 chỗ tưởng niệm trên 10 tầng kệ, cùng 9 đảo nối bằng cầu, mỗi đảo có ngọn hải đăng giống hệt với 1.000 chỗ. Bạn cũng có thể dạo biển, ngắm vườn và đi đu quay."],
  '테마1로 이동 →': ['Go to Theme 1 →', 'テーマ1へ移動 →', '前往主题1 →', '前往主題1 →', 'Ir al Tema 1 →', 'Aller au thème 1 →', 'Zu Thema 1 →', 'Đến chủ đề 1 →'],
  '테마2로 이동 →': ['Go to Theme 2 →', 'テーマ2へ移動 →', '前往主题2 →', '前往主題2 →', 'Ir al Tema 2 →', 'Aller au thème 2 →', 'Zu Thema 2 →', 'Đến chủ đề 2 →'],
  '지금 이 테마에 있어요': ["You're in this theme", '現在このテーマにいます', '你正在这个主题', '你正在這個主題', 'Estás en este tema', 'Vous êtes dans ce thème', 'Du bist in diesem Thema', 'Bạn đang ở chủ đề này'],
  '🗼 지금 테마2 · 등대 별빛 서고에 있어요.': ["🗼 You're already in Theme 2 · Lighthouse Library.", '🗼 現在テーマ2・灯台書庫にいます。', '🗼 你正在主题2 · 灯塔书库。', '🗼 你正在主題2 · 燈塔書庫。', '🗼 Ya estás en el Tema 2 · Biblioteca del Faro.', '🗼 Vous êtes déjà dans le thème 2 · Bibliothèque du Phare.', '🗼 Du bist schon in Thema 2 · Leuchtturmbibliothek.', '🗼 Bạn đang ở chủ đề 2 · Thư viện Hải đăng.'],
  '🌸 지금 테마1 · 별빛 벚꽃 정원에 있어요.': ["🌸 You're already in Theme 1 · Cherry Garden.", '🌸 現在テーマ1・桜庭園にいます。', '🌸 你正在主题1 · 樱花庭院。', '🌸 你正在主題1 · 櫻花庭院。', '🌸 Ya estás en el Tema 1 · Jardín de cerezos.', '🌸 Vous êtes déjà dans le thème 1 · Jardin des cerisiers.', '🌸 Du bist schon in Thema 1 · Kirschgarten.', '🌸 Bạn đang ở chủ đề 1 · Vườn anh đào.'],
  // ── 로딩 화면 ──
  '노을빛 등대를 준비하고 있어요…': ['Preparing the sunset lighthouse…', '夕焼けの灯台を準備しています…', '正在准备晚霞灯塔…', '正在準備晚霞燈塔…', 'Preparando el faro al atardecer…', 'Préparation du phare au couchant…', 'Abendleuchtturm wird vorbereitet…', 'Đang chuẩn bị hải đăng hoàng hôn…'],
  '노을 바다 위 등대에 소중한 기억의 불을 밝히고 있어요': ['Lighting precious memories in the lighthouse above the sunset sea', '夕焼けの海に立つ灯台に大切な記憶の灯をともしています', '正在为晚霞海上的灯塔点亮珍贵回忆之光', '正在為晚霞海上的燈塔點亮珍貴回憶之光', 'Encendiendo recuerdos queridos en el faro sobre el mar', 'Nous allumons de précieux souvenirs dans le phare au-dessus de la mer', 'Wir entzünden liebe Erinnerungen im Leuchtturm über dem Abendmeer', 'Đang thắp sáng những ký ức quý giá trên ngọn hải đăng'],
  '그래픽을 다듬고 있어요…': ['Polishing the graphics…', 'グラフィックを整えています…', '正在优化画面…', '正在優化畫面…', 'Puliendo los gráficos…', 'Finition des graphismes…', 'Grafik wird verfeinert…', 'Đang hoàn thiện đồ họa…'],
  '거의 다 됐어요…': ['Almost there…', 'もうすぐです…', '马上就好…', '馬上就好…', 'Casi listo…', 'Presque prêt…', 'Fast fertig…', 'Sắp xong rồi…'],
  '준비 완료! 등대로 들어갑니다': ['Ready! Entering the lighthouse', '準備完了！灯台に入ります', '准备完成！进入灯塔', '準備完成！進入燈塔', '¡Listo! Entrando al faro', 'Prêt ! Entrée dans le phare', 'Fertig! Hinein in den Leuchtturm', 'Sẵn sàng! Vào hải đăng'],
  '불러오지 못했어요. 새로고침 후 다시 시도해 주세요.': ["Couldn't load. Please refresh and try again.", '読み込めませんでした。再読み込みしてください。', '加载失败，请刷新后重试。', '載入失敗，請重新整理後再試。', 'No se pudo cargar. Recarga e inténtalo.', 'Échec du chargement. Actualisez et réessayez.', 'Laden fehlgeschlagen. Bitte neu laden.', 'Không tải được. Vui lòng tải lại.'],
  // ── 게시판 ──
  '🏛️ 별빛 서고 석재 게시판': ['🏛️ Library Stone Board', '🏛️ 星明かり書庫の石の掲示板', '🏛️ 星光书库石制留言板', '🏛️ 星光書庫石製留言板', '🏛️ Tablón de piedra de la biblioteca', '🏛️ Tableau de pierre de la bibliothèque', '🏛️ Steintafel der Bibliothek', '🏛️ Bảng đá thư viện'],
  '등대 별빛 서고를 찾은 보호자님들이 따뜻한 안부와 추억을 나누는 석재 게시판입니다.': ['A stone board where guardians visiting the lighthouse library share warm greetings and memories.', '灯台書庫を訪れた保護者の皆さまが温かい挨拶と思い出を分かち合う石の掲示板です。', '这是到访灯塔书库的守护者们分享温暖问候与回忆的石制留言板。', '這是到訪燈塔書庫的守護者們分享溫暖問候與回憶的石製留言板。', 'Un tablón de piedra donde los guardianes comparten saludos y recuerdos.', 'Un tableau de pierre où les gardiens partagent mots chaleureux et souvenirs.', 'Eine Steintafel, auf der Hüter herzliche Grüße und Erinnerungen teilen.', 'Bảng đá nơi những người giám hộ chia sẻ lời hỏi thăm và kỷ niệm.'],
  // ── 2026-12-15 공통 화면 수정: 로그인 창 상황별 문구 · 추억 공방 이름 통일 · 장난감 만들기 예시 그림 안내 ──
  '이 자리를 이용하려면 로그인해 주세요.': ['Please sign in to use this spot.', 'この区画を利用するにはログインしてください。', '请登录以使用此纪念位。', '請登入以使用此紀念位。', 'Inicia sesión para usar este lugar.', 'Veuillez vous connecter pour utiliser cet emplacement.', 'Bitte melde dich an, um diesen Platz zu nutzen.', 'Vui lòng đăng nhập để sử dụng vị trí này.'],
  '장난감 만들기를 위해 로그인해 주세요.': ['Please sign in to make a toy.', 'おもちゃを作るにはログインしてください。', '请登录以制作玩具。', '請登入以製作玩具。', 'Inicia sesión para crear un juguete.', 'Veuillez vous connecter pour créer un jouet.', 'Bitte melde dich an, um ein Spielzeug zu erstellen.', 'Vui lòng đăng nhập để làm đồ chơi.'],
  '우리 아이 자리를 보려면 로그인해 주세요.': ["Please sign in to visit your pet's spot.", 'うちの子の区画を見るにはログインしてください。', '请登录以查看您宝贝的纪念位。', '請登入以查看您寶貝的紀念位。', 'Inicia sesión para ver el lugar de tu mascota.', 'Veuillez vous connecter pour voir la place de votre compagnon.', 'Bitte melde dich an, um den Platz deines Lieblings zu sehen.', 'Vui lòng đăng nhập để xem vị trí của bé.'],
  '내 계정을 보려면 로그인해 주세요.': ['Please sign in to view your account.', 'アカウントを見るにはログインしてください。', '请登录以查看您的账户。', '請登入以查看您的帳戶。', 'Inicia sesión para ver tu cuenta.', 'Veuillez vous connecter pour voir votre compte.', 'Bitte melde dich an, um dein Konto zu sehen.', 'Vui lòng đăng nhập để xem tài khoản.'],
  '추억 공방에 장난감 전시하기 (선택)': ['Display toy in the Memory Workshop (optional)', '思い出工房におもちゃを展示する (任意)', '在回忆工坊展示玩具 (可选)', '在回憶工坊展示玩具 (可選)', 'Exponer el juguete en el Taller de recuerdos (opcional)', "Exposer le jouet dans l'Atelier des souvenirs (facultatif)", 'Spielzeug in der Erinnerungswerkstatt ausstellen (optional)', 'Trưng bày đồ chơi trong Xưởng kỷ niệm (tùy chọn)'],
  '현재 제작 접수를 준비하고 있어요. 위 그림은 제작 과정 예시이며, 지금은 유료 제작을 신청할 수 없습니다.': ["We're getting ready to accept creation orders. The picture above illustrates the process, and paid creation can't be requested yet.", '現在、制作受付の準備中です。上のイラストは制作の流れの例で、現在は有料制作をお申し込みいただけません。', '目前正在准备开放制作申请。上图为制作流程示意，目前暂不能申请付费制作。', '目前正在準備開放製作申請。上圖為製作流程示意，目前暫不能申請付費製作。', 'Estamos preparando la recepción de pedidos de creación. La imagen ilustra el proceso y por ahora no se puede solicitar la creación de pago.', "Nous préparons actuellement l'ouverture des commandes de création. L'illustration montre le processus ; la création payante n'est pas encore disponible.", 'Die Annahme von Erstellungsaufträgen wird vorbereitet. Die Abbildung zeigt den Ablauf; kostenpflichtige Erstellung kann derzeit nicht beauftragt werden.', 'Hiện đang chuẩn bị tiếp nhận chế tác. Hình trên minh họa quy trình, và hiện chưa thể đăng ký chế tác có phí.'],
  '사진 업로드 → 사진 검사·확인 → USD 2.90 단건 결제 → 3D 제작 → 내 장난감에서 확인·배치 순서로 진행해요. 위 그림은 제작 과정 예시입니다.': ['The process goes: Upload photo → Photo check·confirmation → One-time payment of USD 2.90 → 3D creation → Check·place in My Toys. The picture above illustrates the process.', '写真アップロード → 写真の検査·確認 → USD 2.90単発決済 → 3D制作 → マイおもちゃで確認·配置 の順に進みます。上のイラストは制作の流れの例です。', '按以下顺序进行：上传照片 → 照片检查·确认 → 单次付款 USD 2.90 → 3D 制作 → 在“我的玩具”中查看·放置。上图为制作流程示意。', '依以下順序進行：上傳照片 → 照片檢查·確認 → 單次付款 USD 2.90 → 3D 製作 → 在「我的玩具」中查看·放置。上圖為製作流程示意。', 'El proceso es: Subir foto → Revisión·confirmación de la foto → Pago único de USD 2.90 → Creación 3D → Ver·colocar en Mis juguetes. La imagen ilustra el proceso.', "Étapes : Importer une photo → Contrôle·confirmation de la photo → Paiement unique de USD 2.90 → Création 3D → Vérifier·placer dans Mes jouets. L'illustration montre le processus.", 'Ablauf: Foto hochladen → Foto prüfen·bestätigen → Einmalzahlung USD 2.90 → 3D-Erstellung → unter Meine Spielzeuge prüfen·platzieren. Die Abbildung zeigt den Ablauf.', 'Quy trình: Tải ảnh lên → Kiểm tra·xác nhận ảnh → Thanh toán USD 2.90 một lần → Chế tác 3D → Kiểm tra·đặt trong Đồ chơi của tôi. Hình trên minh họa quy trình.'],
  '위 그림은 제작 과정 예시입니다. 현재 자동 생성·PG 테스트 연결 전이라 유료 제작 접수는 열지 않았습니다.': ["The picture above illustrates the process. Paid orders aren't open yet while automatic generation and payment testing are being connected.", '上のイラストは制作の流れの例です。現在、自動生成・決済テストの接続前のため、有料制作の受付は開始していません。', '上图为制作流程示意。目前自动生成与支付测试尚未接入，暂未开放付费制作。', '上圖為製作流程示意。目前自動生成與付款測試尚未接入，暫未開放付費製作。', 'La imagen ilustra el proceso. Los pedidos de pago aún no están abiertos mientras conectamos la generación automática y las pruebas de pago.', "L'illustration montre le processus. Les commandes payantes ne sont pas encore ouvertes, la génération automatique et les tests de paiement étant en cours.", 'Die Abbildung zeigt den Ablauf. Kostenpflichtige Aufträge sind noch nicht geöffnet, solange automatische Erstellung und Zahlungstests angebunden werden.', 'Hình trên minh họa quy trình. Hiện chưa mở nhận đơn trả phí vì đang kết nối tạo tự động và thử thanh toán.'],
  '장난감 사진을 보고 3D 장난감으로 만드는 과정 예시 그림': ['Illustration: a toy photo turned into a 3D toy', 'イラスト：おもちゃの写真から3Dのおもちゃを作る流れ', '示意图：根据玩具照片制作 3D 玩具', '示意圖：根據玩具照片製作 3D 玩具', 'Ilustración: una foto de juguete convertida en juguete 3D', "Illustration : une photo de jouet transformée en jouet 3D", 'Abbildung: aus einem Spielzeugfoto wird ein 3D-Spielzeug', 'Minh họa: từ ảnh đồ chơi thành đồ chơi 3D'],
  // ── 등록 자리 확인 (별빛 기능) ──
  '📍 등록 자리 확인': ['📍 My registered spots', '📍 登録区画の確認', '📍 查看已登记位置', '📍 查看已登記位置', '📍 Mis lugares', '📍 Mes places', '📍 Meine Plätze', '📍 Chỗ đã đăng ký'],
  '불러오는 중…': ['Loading…', '読み込み中…', '加载中…', '載入中…', 'Cargando…', 'Chargement…', 'Wird geladen…', 'Đang tải…'],
  '내가 등록한 자리를 한눈에 보고 바로 찾아갈 수 있어요.': ['See all your registered spots and jump right to them.', '登録した区画を一目で確認し、すぐに向かえます。', '一眼查看你登记的位置并直接前往。', '一眼查看你登記的位置並直接前往。', 'Mira todos tus lugares y ve directamente a ellos.', 'Voyez toutes vos places et allez-y directement.', 'Sieh alle deine Plätze und geh direkt hin.', 'Xem các chỗ bạn đã đăng ký và đến ngay.'],
  '🌸 1층 벚꽃 정원': ['🌸 1F Cherry Garden', '🌸 1階 桜庭園', '🌸 一层 樱花庭院', '🌸 一樓 櫻花庭院', '🌸 P1 Jardín de cerezos', '🌸 1er Jardin des cerisiers', '🌸 1. OG Kirschgarten', '🌸 Tầng 1 Vườn anh đào'],
  '🗼 2층 등대 별빛 서고': ['🗼 2F Lighthouse Library', '🗼 2階 灯台書庫', '🗼 二层 灯塔书库', '🗼 二樓 燈塔書庫', '🗼 P2 Biblioteca del Faro', '🗼 2e Bibliothèque du Phare', '🗼 2. OG Leuchtturmbibliothek', '🗼 Tầng 2 Thư viện Hải đăng'],
  '아직 등록한 자리가 없어요.': ["You haven't registered a spot yet.", 'まだ登録した区画がありません。', '你还没有登记位置。', '你還沒有登記位置。', 'Aún no has registrado ningún lugar.', "Vous n'avez encore aucune place.", 'Du hast noch keinen Platz.', 'Bạn chưa đăng ký chỗ nào.'],
  '자리 등록하기': ['Register a spot', '区画を登録する', '登记位置', '登記位置', 'Registrar un lugar', 'Réserver une place', 'Platz eintragen', 'Đăng ký chỗ'],
  '로그인하면 내가 등록한 자리를 모두 볼 수 있어요.': ['Sign in to see all your registered spots.', 'ログインすると登録した区画をすべて確認できます。', '登录后即可查看你登记的所有位置。', '登入後即可查看你登記的所有位置。', 'Inicia sesión para ver todos tus lugares.', 'Connectez-vous pour voir toutes vos places.', 'Melde dich an, um alle deine Plätze zu sehen.', 'Đăng nhập để xem tất cả chỗ của bạn.'],
  '로그인': ['Sign in', 'ログイン', '登录', '登入', 'Iniciar sesión', 'Se connecter', 'Anmelden', 'Đăng nhập'],
  '자리 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.': ["Couldn't load your spots. Please try again shortly.", '区画一覧を読み込めませんでした。しばらくしてからお試しください。', '无法加载位置列表，请稍后再试。', '無法載入位置列表，請稍後再試。', 'No se pudieron cargar tus lugares. Inténtalo más tarde.', 'Impossible de charger vos places. Réessayez plus tard.', 'Plätze konnten nicht geladen werden. Bitte später erneut.', 'Không tải được danh sách chỗ. Vui lòng thử lại sau.'],
  '순간이동': ['Teleport', '瞬間移動', '瞬间移动', '瞬間移動', 'Teletransportar', 'Téléporter', 'Teleportieren', 'Dịch chuyển'],
  '테마2로 이동': ['Go to Theme 2', 'テーマ2へ移動', '前往主题2', '前往主題2', 'Ir al Tema 2', 'Aller au thème 2', 'Zu Thema 2', 'Đến chủ đề 2'],
  // ── 정원 안내 지도 (1층) ──
  '벚나무': ['Cherry tree', '桜の木', '樱花树', '櫻花樹', 'Cerezo', 'Cerisier', 'Kirschbaum', 'Cây anh đào'],
  '기억상점 (공방)': ['Memory Shop (Workshop)', '思い出ショップ(工房)', '回忆商店(工坊)', '回憶商店(工坊)', 'Tienda de recuerdos (taller)', 'Boutique des souvenirs (atelier)', 'Erinnerungsladen (Werkstatt)', 'Cửa hàng kỷ niệm (xưởng)'],
  '🌅 노을 언덕 ↑': ['🌅 Sunset Hill ↑', '🌅 夕焼けの丘 ↑', '🌅 晚霞山丘 ↑', '🌅 晚霞山丘 ↑', '🌅 Colina del atardecer ↑', '🌅 Colline du couchant ↑', '🌅 Abendhügel ↑', '🌅 Đồi hoàng hôn ↑'],
  '↑ 입구': ['↑ Entrance', '↑ 入口', '↑ 入口', '↑ 入口', '↑ Entrada', '↑ Entrée', '↑ Eingang', '↑ Lối vào'],
  // ── 사전 운영 (정식 출시 전 접속 제한) ──
  'PetStarway · 사전 운영': ['PetStarway · Pre-launch', 'PetStarway · プレオープン', 'PetStarway · 预运营', 'PetStarway · 預營運', 'PetStarway · Prelanzamiento', 'PetStarway · Pré-lancement', 'PetStarway · Vorabbetrieb', 'PetStarway · Vận hành thử'],
  '현재 일반 공개 전입니다. 승인된 운영자·팀원·PG 심사자 계정으로 로그인해주세요.': ['Not yet open to the public. Please sign in with an approved operator, team or reviewer account.', '現在一般公開前です。承認された運営者・チーム・審査担当のアカウントでログインしてください。', '目前尚未公开。请使用已批准的运营者、团队或审核账号登录。', '目前尚未公開。請使用已核准的營運者、團隊或審核帳號登入。', 'Aún no está abierto al público. Inicia sesión con una cuenta aprobada.', "Pas encore ouvert au public. Connectez-vous avec un compte approuvé.", 'Noch nicht öffentlich. Bitte mit einem freigegebenen Konto anmelden.', 'Chưa mở công khai. Vui lòng đăng nhập bằng tài khoản đã được duyệt.'],
  '로그인된 계정은 접근 승인이 필요합니다. 승인된 운영자·팀원·PG 심사자만 이용할 수 있습니다.': ['This account needs access approval. Only approved operators, team members and reviewers can enter.', 'ログイン中のアカウントにはアクセス承認が必要です。承認された運営者・チーム・審査担当のみ利用できます。', '当前账号需要访问授权。仅限已批准的运营者、团队成员和审核人员使用。', '目前帳號需要存取授權。僅限已核准的營運者、團隊成員和審核人員使用。', 'Esta cuenta necesita aprobación. Solo cuentas aprobadas pueden entrar.', "Ce compte nécessite une approbation. Seuls les comptes approuvés peuvent entrer.", 'Dieses Konto braucht eine Freigabe. Nur freigegebene Konten haben Zugang.', 'Tài khoản này cần được duyệt. Chỉ tài khoản đã duyệt mới vào được.'],
  '접근 상태를 확인하지 못했습니다. 잠시 후 다시 확인해주세요.': ["Couldn't check access. Please try again shortly.", 'アクセス状態を確認できませんでした。しばらくしてからご確認ください。', '无法确认访问状态，请稍后再试。', '無法確認存取狀態，請稍後再試。', 'No se pudo comprobar el acceso. Inténtalo más tarde.', "Impossible de vérifier l'accès. Réessayez plus tard.", 'Zugang konnte nicht geprüft werden. Bitte später erneut.', 'Không kiểm tra được quyền truy cập. Vui lòng thử lại sau.'],
  '카카오 로그인': ['Sign in with Kakao', 'カカオでログイン', 'Kakao登录', 'Kakao登入', 'Iniciar con Kakao', 'Connexion Kakao', 'Mit Kakao anmelden', 'Đăng nhập Kakao'],
  'Google 로그인': ['Sign in with Google', 'Googleでログイン', 'Google登录', 'Google登入', 'Iniciar con Google', 'Connexion Google', 'Mit Google anmelden', 'Đăng nhập Google'],
  'Apple 로그인': ['Sign in with Apple', 'Appleでログイン', 'Apple登录', 'Apple登入', 'Iniciar con Apple', 'Connexion Apple', 'Mit Apple anmelden', 'Đăng nhập Apple'],
  '기존 이메일 로그인': ['Sign in with email', 'メールでログイン', '邮箱登录', '電子郵件登入', 'Iniciar con correo', 'Connexion par e-mail', 'Mit E-Mail anmelden', 'Đăng nhập bằng email'],
  '접근 상태 다시 확인': ['Check access again', 'アクセス状態を再確認', '重新检查访问状态', '重新檢查存取狀態', 'Volver a comprobar', "Revérifier l'accès", 'Zugang erneut prüfen', 'Kiểm tra lại'],
  '이용약관': ['Terms', '利用規約', '使用条款', '使用條款', 'Términos', 'Conditions', 'Nutzungsbedingungen', 'Điều khoản'],
  '개인정보처리방침': ['Privacy', 'プライバシーポリシー', '隐私政策', '隱私權政策', 'Privacidad', 'Confidentialité', 'Datenschutz', 'Quyền riêng tư'],
  '환불정책': ['Refunds', '返金ポリシー', '退款政策', '退款政策', 'Reembolsos', 'Remboursements', 'Rückerstattung', 'Hoàn tiền'],
  // ── 1층 실시간 알림 · 상태 ──
  "🌸 누군가 정원 04 '코코'에게 분홍 벚꽃을 놓았어요": ["🌸 Someone left pink blossoms for 'Coco' in Garden 04", "🌸 誰かが庭園04の「ココ」にピンクの桜を供えました", "🌸 有人在庭院04为“可可”献上了粉色樱花", "🌸 有人在庭院04為「可可」獻上了粉色櫻花", "🌸 Alguien dejó flores de cerezo para 'Coco' en el Jardín 04", "🌸 Quelqu'un a déposé des fleurs de cerisier pour « Coco » au jardin 04", "🌸 Jemand hat 'Coco' in Garten 04 rosa Blüten gebracht", "🌸 Ai đó đã đặt hoa anh đào hồng cho 'Coco' ở vườn 04"],
  '🤗 정원 산책로에서 따뜻한 포옹의 빛이 나누어졌어요': ['🤗 A warm hug of light was shared on the garden path', '🤗 庭園の散歩道で温かいハグの光が分かち合われました', '🤗 庭院步道上传递了温暖拥抱之光', '🤗 庭院步道上傳遞了溫暖擁抱之光', '🤗 Se compartió un cálido abrazo de luz en el sendero', '🤗 Un câlin lumineux a été partagé sur le sentier du jardin', '🤗 Auf dem Gartenweg wurde eine warme Umarmung geteilt', '🤗 Một cái ôm ấm áp đã được chia sẻ trên lối dạo vườn'],
  '🏮 중앙 벚꽃나무 광장에서 소원등이 밤하늘로 떠올랐어요': ['🏮 A wish lantern rose into the night sky from the cherry tree plaza', '🏮 中央の桜の広場から願いの灯籠が夜空に昇りました', '🏮 中央樱花树广场的许愿灯升上了夜空', '🏮 中央櫻花樹廣場的許願燈升上了夜空', '🏮 Un farol de deseos subió al cielo desde la plaza del cerezo', '🏮 Une lanterne à vœux s’est envolée depuis la place du cerisier', '🏮 Eine Wunschlaterne stieg vom Kirschbaumplatz in den Nachthimmel', '🏮 Một chiếc đèn ước bay lên trời đêm từ quảng trường anh đào'],
  "🌼 누군가 정원 06 '마루'에게 흰 국화를 헌화했어요": ["🌼 Someone offered white chrysanthemums to 'Maru' in Garden 06", "🌼 誰かが庭園06の「マル」に白い菊を献花しました", "🌼 有人在庭院06为“小麦”献上了白菊花", "🌼 有人在庭院06為「小麥」獻上了白菊花", "🌼 Alguien ofreció crisantemos blancos a 'Maru' en el Jardín 06", "🌼 Quelqu'un a offert des chrysanthèmes blancs à « Maru » au jardin 06", "🌼 Jemand hat 'Maru' in Garten 06 weiße Chrysanthemen gebracht", "🌼 Ai đó đã dâng hoa cúc trắng cho 'Maru' ở vườn 06"],
  '계정 자료를 새로 불러왔습니다.': ['Account data refreshed.', 'アカウント情報を再読み込みしました。', '已重新加载账号资料。', '已重新載入帳號資料。', 'Datos de la cuenta actualizados.', 'Données du compte actualisées.', 'Kontodaten aktualisiert.', 'Đã tải lại dữ liệu tài khoản.'],
  // ── 화면 읽기 도구용 이름 (aria-label · title) ──
  '별빛 숲 원형 산책로와 석재 추모 정원 실제 3D': ['Starlight Forest 3D: circular path and stone memorial gardens', '星明かりの森 3D: 円形の散歩道と石の追悼庭園', '星光森林3D：环形步道与石砌纪念庭院', '星光森林3D：環形步道與石砌紀念庭院', 'Bosque Estelar 3D: sendero circular y jardines de piedra', 'Forêt étoilée 3D : sentier circulaire et jardins de pierre', 'Sternenwald 3D: Rundweg und steinerne Gedenkgärten', 'Rừng ánh sao 3D: lối dạo tròn và vườn tưởng niệm bằng đá'],
  '강아지 발바닥 이동 조이스틱': ['Paw joystick for moving', '肉球の移動ジョイスティック', '狗爪移动摇杆', '狗爪移動搖桿', 'Joystick de patita para moverse', 'Joystick patte pour se déplacer', 'Pfoten-Joystick zum Bewegen', 'Cần điều khiển bàn chân để di chuyển'],
  '화면 확대·축소': ['Zoom in · out', '拡大・縮小', '放大 · 缩小', '放大 · 縮小', 'Acercar · alejar', 'Zoom avant · arrière', 'Vergrößern · Verkleinern', 'Phóng to · thu nhỏ'],
  '화면 확대': ['Zoom in', '拡大', '放大', '放大', 'Acercar', 'Zoom avant', 'Vergrößern', 'Phóng to'],
  '화면 축소': ['Zoom out', '縮小', '缩小', '縮小', 'Alejar', 'Zoom arrière', 'Verkleinern', 'Thu nhỏ'],
  '확대 (마우스 휠 위로 / +)': ['Zoom in (mouse wheel up / +)', '拡大(ホイール上 / +)', '放大(滚轮向上 / +)', '放大(滾輪向上 / +)', 'Acercar (rueda arriba / +)', 'Zoom avant (molette haut / +)', 'Vergrößern (Mausrad hoch / +)', 'Phóng to (cuộn lên / +)'],
  '축소 (마우스 휠 아래로 / -)': ['Zoom out (mouse wheel down / -)', '縮小(ホイール下 / -)', '缩小(滚轮向下 / -)', '縮小(滾輪向下 / -)', 'Alejar (rueda abajo / -)', 'Zoom arrière (molette bas / -)', 'Verkleinern (Mausrad runter / -)', 'Thu nhỏ (cuộn xuống / -)'],
  '클릭하여 기본 배율(1.0×)로 복귀': ['Click to reset zoom (1.0×)', 'クリックで標準倍率(1.0×)に戻す', '点击恢复默认倍率(1.0×)', '點擊恢復預設倍率(1.0×)', 'Haz clic para volver a 1.0×', 'Cliquez pour revenir à 1,0×', 'Klicken für 1,0× zurück', 'Nhấn để về tỉ lệ mặc định (1.0×)'],
  '클릭하여 초반(촛불 모드) / 동시접속자 수 모드 미리보기 전환': ['Click to switch preview: candle mode / live visitors mode', 'クリックでプレビュー切替: キャンドルモード / 同時接続数モード', '点击切换预览：烛光模式 / 在线人数模式', '點擊切換預覽：燭光模式 / 線上人數模式', 'Haz clic para cambiar: modo velas / modo visitantes', 'Cliquez pour basculer : mode bougies / mode visiteurs', 'Klicken zum Wechseln: Kerzenmodus / Besuchermodus', 'Nhấn để chuyển: chế độ nến / chế độ người truy cập'],
  '별빛 숲 추모 기능': ['Starlight Forest memorial tools', '星明かりの森の追悼機能', '星光森林纪念功能', '星光森林紀念功能', 'Herramientas de homenaje', 'Outils de recueillement', 'Gedenkfunktionen', 'Tính năng tưởng niệm'],
  '전체 음소거': ['Mute all', 'すべてミュート', '全部静音', '全部靜音', 'Silenciar todo', 'Tout couper', 'Alles stumm', 'Tắt tiếng tất cả'],
  '별빛 기능 접기/펼치기': ['Collapse/expand tools', '機能を折りたたむ/開く', '收起/展开功能', '收合/展開功能', 'Plegar/desplegar', 'Replier/déplier', 'Ein-/ausklappen', 'Thu gọn/mở rộng'],
  '언어 선택': ['Choose language', '言語を選択', '选择语言', '選擇語言', 'Elegir idioma', 'Choisir la langue', 'Sprache wählen', 'Chọn ngôn ngữ'],
  'UI 테마 및 방향키 설정': ['UI theme & arrow key settings', 'UIテーマと方向キーの設定', '界面主题与方向键设置', '介面主題與方向鍵設定', 'Tema y teclas de dirección', 'Thème et touches fléchées', 'Design & Pfeiltasten', 'Chủ đề giao diện & phím mũi tên'],
};

// 숫자·이름이 들어가는 문장: [정규식, (m, lang) => 번역]
const RULES = [
  [/^3층 · (서|동)행각 (\d+)칸$/, (m, i) => { const w = m[1] === '서'; return [`3F · ${w ? 'West' : 'East'} Corridor ${m[2]}`, `3階 · ${w ? '西' : '東'}回廊${m[2]}間`, `3层 · ${w ? '西' : '东'}回廊${m[2]}间`, `3樓 · ${w ? '西' : '東'}迴廊${m[2]}間`, `P3 · Corredor ${w ? 'oeste' : 'este'} ${m[2]}`, `3e · Galerie ${w ? 'ouest' : 'est'} ${m[2]}`, `3. OG · ${w ? 'West' : 'Ost'}gang ${m[2]}`, `Tầng 3 · Hành lang ${w ? 'tây' : 'đông'} ${m[2]}`][i]; }],
  [/^🏮 (서|동)쪽 행각 (\d+)칸 · (\d+)단 (\d+)번 자리 \((T3-[EW]\d+-\d+-\d+)\) · (예시 사진|빈 자리)$/, (m, i) => { const w = m[1] === '서', s = m[6] === '예시 사진'; return [`🏮 ${w ? 'West' : 'East'} corridor bay ${m[2]} · row ${m[3]} spot ${m[4]} (${m[5]}) · ${s ? 'sample photo' : 'available'}`, `🏮 ${w ? '西' : '東'}回廊${m[2]}間・${m[3]}段${m[4]}番 (${m[5]})・${s ? '見本写真' : '空き'}`, `🏮 ${w ? '西' : '东'}回廊${m[2]}间 · 第${m[3]}层${m[4]}号位 (${m[5]}) · ${s ? '示例照片' : '空位'}`, `🏮 ${w ? '西' : '東'}迴廊${m[2]}間 · 第${m[3]}層${m[4]}號位 (${m[5]}) · ${s ? '示例照片' : '空位'}`, `🏮 Corredor ${w ? 'oeste' : 'este'} ${m[2]} · fila ${m[3]} lugar ${m[4]} (${m[5]}) · ${s ? 'foto de ejemplo' : 'libre'}`, `🏮 Galerie ${w ? 'ouest' : 'est'} ${m[2]} · rang ${m[3]} place ${m[4]} (${m[5]}) · ${s ? "photo d'exemple" : 'libre'}`, `🏮 ${w ? 'West' : 'Ost'}gang ${m[2]} · Reihe ${m[3]} Platz ${m[4]} (${m[5]}) · ${s ? 'Beispielfoto' : 'frei'}`, `🏮 Hành lang ${w ? 'tây' : 'đông'} ${m[2]} · hàng ${m[3]} chỗ ${m[4]} (${m[5]}) · ${s ? 'ảnh mẫu' : 'còn trống'}`][i]; }],  [/^🎵 다음 배경음악 '(.+)'\((\d)\/(\d)\) 곡으로 자동 전환되었어요\.$/, (m, i) => [`🎵 Now playing the next song '${m[1]}' (${m[2]}/${m[3]}).`, `🎵 次のBGM「${m[1]}」(${m[2]}/${m[3]})に自動で切り替わりました。`, `🎵 已自动切换到下一首背景音乐“${m[1]}”(${m[2]}/${m[3]})。`, `🎵 已自動切換到下一首背景音樂「${m[1]}」(${m[2]}/${m[3]})。`, `🎵 Siguiente canción: '${m[1]}' (${m[2]}/${m[3]}).`, `🎵 Morceau suivant : « ${m[1]} » (${m[2]}/${m[3]}).`, `🎵 Nächster Song: '${m[1]}' (${m[2]}/${m[3]}).`, `🎵 Đã chuyển sang bài tiếp theo '${m[1]}' (${m[2]}/${m[3]}).`][i]],
  [/^⏭ 다음 곡 '(.+)'\((\d)\/(\d)\)으로 전환했어요\.$/, (m, i) => [`⏭ Switched to '${m[1]}' (${m[2]}/${m[3]}).`, `⏭ 次の曲「${m[1]}」(${m[2]}/${m[3]})に切り替えました。`, `⏭ 已切换到“${m[1]}”(${m[2]}/${m[3]})。`, `⏭ 已切換到「${m[1]}」(${m[2]}/${m[3]})。`, `⏭ Cambiado a '${m[1]}' (${m[2]}/${m[3]}).`, `⏭ Passage à « ${m[1]} » (${m[2]}/${m[3]}).`, `⏭ Gewechselt zu '${m[1]}' (${m[2]}/${m[3]}).`, `⏭ Đã chuyển sang '${m[1]}' (${m[2]}/${m[3]}).`][i]],
  [/^서가 (\d+) · (\d+)번 칸$/, (m, i) => [`Shelf ${m[1]} · Spot ${m[2]}`, `書架${m[1]}・${m[2]}番`, `书架${m[1]} · ${m[2]}号位`, `書架${m[1]} · ${m[2]}號位`, `Estante ${m[1]} · Lugar ${m[2]}`, `Étagère ${m[1]} · Place ${m[2]}`, `Regal ${m[1]} · Platz ${m[2]}`, `Kệ ${m[1]} · Chỗ ${m[2]}`][i]],
  [/^빈자리 · 서가 (\d+) · (\d+)번 칸$/, (m, i) => [`Available · Shelf ${m[1]} · Spot ${m[2]}`, `空き・書架${m[1]}・${m[2]}番`, `空位 · 书架${m[1]} · ${m[2]}号位`, `空位 · 書架${m[1]} · ${m[2]}號位`, `Libre · Estante ${m[1]} · Lugar ${m[2]}`, `Libre · Étagère ${m[1]} · Place ${m[2]}`, `Frei · Regal ${m[1]} · Platz ${m[2]}`, `Trống · Kệ ${m[1]} · Chỗ ${m[2]}`][i]],
  [/^2층 등대 별빛 서고 · 서가 (\d+) · (\d+)번 칸(.*)$/, (m, i) => [`2F Lighthouse Library · Shelf ${m[1]} · Spot ${m[2]}`, `2階 灯台書庫・書架${m[1]}・${m[2]}番`, `二层 灯塔书库 · 书架${m[1]} · ${m[2]}号位`, `二樓 燈塔書庫 · 書架${m[1]} · ${m[2]}號位`, `P2 Biblioteca del Faro · Estante ${m[1]} · Lugar ${m[2]}`, `2e Bibliothèque du Phare · Étagère ${m[1]} · Place ${m[2]}`, `2. OG Leuchtturmbibliothek · Regal ${m[1]} · Platz ${m[2]}`, `Tầng 2 Thư viện Hải đăng · Kệ ${m[1]} · Chỗ ${m[2]}`][i] + m[3]],
  [/^등대 별빛 서고 · (LH-(?:I\d+-)?\d+-\d+)$/, (m, i) => `${EXTRA_KO_MAP['등대 별빛 서고'][i]} · ${m[1]}`],
  [/^([○●★]) (\d+)단 (\d+)열$/, (m, i) => `${m[1]} ` + [`Row ${m[2]} · Col ${m[3]}`, `${m[2]}段${m[3]}列`, `第${m[2]}层第${m[3]}列`, `第${m[2]}層第${m[3]}列`, `Fila ${m[2]} · Col ${m[3]}`, `Rang ${m[2]} · Col ${m[3]}`, `Reihe ${m[2]} · Sp ${m[3]}`, `Hàng ${m[2]} · Cột ${m[3]}`][i]],
  [/^서가 (\d+)$/, (m, i) => [`Shelf ${m[1]}`, `書架${m[1]}`, `书架${m[1]}`, `書架${m[1]}`, `Estante ${m[1]}`, `Étagère ${m[1]}`, `Regal ${m[1]}`, `Kệ ${m[1]}`][i]],
  [/^벽 (\d+)$/, (m, i) => [`Wall ${m[1]}`, `壁${m[1]}`, `墙${m[1]}`, `牆${m[1]}`, `Pared ${m[1]}`, `Mur ${m[1]}`, `Wand ${m[1]}`, `Tường ${m[1]}`][i]],
  [/^2층 · 서가 (\d+)$/, (m, i) => [`2F · Shelf ${m[1]}`, `2階 · 書架${m[1]}`, `2层 · 书架${m[1]}`, `2樓 · 書架${m[1]}`, `P2 · Estante ${m[1]}`, `2e · Étagère ${m[1]}`, `2. OG · Regal ${m[1]}`, `Tầng 2 · Kệ ${m[1]}`][i]],
  [/^등대 별빛 서고 · 서가 (\d+) · 빈자리 ([\d,]+)칸 · 원하는 칸을 고르세요\.$/, (m, i) => [`Lighthouse Library · Shelf ${m[1]} · ${m[2]} available · Pick a spot.`, `灯台書庫・書架${m[1]}・空き${m[2]}区画・区画を選んでください。`, `灯塔书库 · 书架${m[1]} · 空位${m[2]}个 · 请选择位置。`, `燈塔書庫 · 書架${m[1]} · 空位${m[2]}個 · 請選擇位置。`, `Biblioteca del Faro · Estante ${m[1]} · ${m[2]} libres · Elige un lugar.`, `Bibliothèque du Phare · Étagère ${m[1]} · ${m[2]} libres · Choisissez une place.`, `Leuchtturmbibliothek · Regal ${m[1]} · ${m[2]} frei · Wähle einen Platz.`, `Thư viện Hải đăng · Kệ ${m[1]} · ${m[2]} chỗ trống · Hãy chọn chỗ.`][i]],
  [/^서가 10층 · 1,000칸 · 빈자리 ([\d,]+)칸$/, (m, i) => [`10 floors · 1,000 spots · ${m[1]} available`, `書架10階・1,000区画・空き${m[1]}`, `书架10层 · 1,000个位置 · 空位${m[1]}`, `書架10層 · 1,000個位置 · 空位${m[1]}`, `10 plantas · 1.000 lugares · ${m[1]} libres`, `10 étages · 1 000 places · ${m[1]} libres`, `10 Etagen · 1.000 Plätze · ${m[1]} frei`, `10 tầng · 1.000 chỗ · ${m[1]} trống`][i]],
  [/^등대와 바다를 불러오고 있어요… (\d+)%$/, (m, i) => [`Loading the lighthouse and sea… ${m[1]}%`, `灯台と海を読み込んでいます… ${m[1]}%`, `正在加载灯塔和大海… ${m[1]}%`, `正在載入燈塔和大海… ${m[1]}%`, `Cargando el faro y el mar… ${m[1]}%`, `Chargement du phare et de la mer… ${m[1]}%`, `Leuchtturm und Meer werden geladen… ${m[1]}%`, `Đang tải hải đăng và biển… ${m[1]}%`][i]],
  [/^💳 (LH-\d+-\d+) 자리 등록이 완료됐어요\. \(테스트 결제 · 실제 출금 없음\) 별빛 기능 › 등록 자리 확인에서 볼 수 있어요\.$/, (m, i) => [`💳 Spot ${m[1]} is registered. (Test payment · no real charge) See it in Starlight menu › My registered spots.`, `💳 区画${m[1]}の登録が完了しました。(テスト決済・実際の出金なし) 星明かり機能 › 登録区画の確認で見られます。`, `💳 位置${m[1]}已登记。(测试支付 · 无实际扣款) 可在星光功能 › 查看已登记位置中查看。`, `💳 位置${m[1]}已登記。(測試付款 · 無實際扣款) 可在星光功能 › 查看已登記位置中查看。`, `💳 Lugar ${m[1]} registrado. (Pago de prueba · sin cargo) Míralo en Menú › Mis lugares.`, `💳 Place ${m[1]} réservée. (Paiement test · aucun débit) Voir dans Menu › Mes places.`, `💳 Platz ${m[1]} eingetragen. (Testzahlung · keine Belastung) Siehe Menü › Meine Plätze.`, `💳 Đã đăng ký chỗ ${m[1]}. (Thanh toán thử · không trừ tiền) Xem tại Menu › Chỗ đã đăng ký.`][i]],
  [/^💳 결제가 완료되지 않았어요(.*)\. 다시 시도해 주세요\.$/, (m, i) => [`💳 Payment wasn't completed${m[1]}. Please try again.`, `💳 決済が完了しませんでした${m[1]}。もう一度お試しください。`, `💳 支付未完成${m[1]}。请重试。`, `💳 付款未完成${m[1]}。請重試。`, `💳 El pago no se completó${m[1]}. Inténtalo de nuevo.`, `💳 Le paiement n'a pas abouti${m[1]}. Réessayez.`, `💳 Zahlung nicht abgeschlossen${m[1]}. Bitte erneut versuchen.`, `💳 Thanh toán chưa hoàn tất${m[1]}. Vui lòng thử lại.`][i]],
  [/^내가 등록한 자리 (\d+)개 · 누르면 그 자리로 순간이동해요\.$/, (m, i) => [`${m[1]} registered spot(s) · Tap to teleport there.`, `登録した区画 ${m[1]}件・押すとその区画へ瞬間移動します。`, `已登记位置${m[1]}个 · 点击即可瞬间移动。`, `已登記位置${m[1]}個 · 點擊即可瞬間移動。`, `${m[1]} lugar(es) · Toca para teletransportarte.`, `${m[1]} place(s) · Touchez pour vous téléporter.`, `${m[1]} Platz/Plätze · Tippen zum Teleportieren.`, `${m[1]} chỗ đã đăng ký · Nhấn để dịch chuyển.`][i]],
  [/^1층 · 정원 (\d+) · 벽 (\d+) · (\d+)단 (\d+)열$/, (m, i) => [`1F · Garden ${m[1]} · Wall ${m[2]} · Row ${m[3]} Col ${m[4]}`, `1階・庭園${m[1]}・壁${m[2]}・${m[3]}段${m[4]}列`, `一层 · 庭院${m[1]} · 墙${m[2]} · 第${m[3]}层第${m[4]}列`, `一樓 · 庭院${m[1]} · 牆${m[2]} · 第${m[3]}層第${m[4]}列`, `P1 · Jardín ${m[1]} · Pared ${m[2]} · Fila ${m[3]} Col ${m[4]}`, `1er · Jardin ${m[1]} · Mur ${m[2]} · Rang ${m[3]} Col ${m[4]}`, `1. OG · Garten ${m[1]} · Wand ${m[2]} · Reihe ${m[3]} Sp ${m[4]}`, `Tầng 1 · Vườn ${m[1]} · Tường ${m[2]} · Hàng ${m[3]} Cột ${m[4]}`][i]],
  [/^2층 · 서가 (\d+) · (\d+)번 칸 \(테스트 결제\)$/, (m, i) => [`2F · Shelf ${m[1]} · Spot ${m[2]} (test payment)`, `2階・書架${m[1]}・${m[2]}番(テスト決済)`, `二层 · 书架${m[1]} · ${m[2]}号位(测试支付)`, `二樓 · 書架${m[1]} · ${m[2]}號位(測試付款)`, `P2 · Estante ${m[1]} · Lugar ${m[2]} (pago de prueba)`, `2e · Étagère ${m[1]} · Place ${m[2]} (paiement test)`, `2. OG · Regal ${m[1]} · Platz ${m[2]} (Testzahlung)`, `Tầng 2 · Kệ ${m[1]} · Chỗ ${m[2]} (thanh toán thử)`][i]],
  [/^결제는 됐지만 자리 저장에 실패했어요: (.*)$/, (m, i) => [`Payment went through, but saving the spot failed: ${m[1]}`, `決済は完了しましたが、区画の保存に失敗しました: ${m[1]}`, `已付款，但保存位置失败：${m[1]}`, `已付款，但儲存位置失敗：${m[1]}`, `El pago se realizó, pero no se pudo guardar: ${m[1]}`, `Paiement effectué, mais enregistrement échoué : ${m[1]}`, `Bezahlt, aber Speichern fehlgeschlagen: ${m[1]}`, `Đã thanh toán nhưng lưu chỗ thất bại: ${m[1]}`][i]],
  // 2026-12-22: 장난감 결제 오류는 오류 글 뒤에 안내 문장이 붙어 한 문장으로 안 찾아짐 → 나눠서 번역 (오류 글은 아는 문장일 때만)
  [/^([\s\S]*?) (사진과 입력은 유지됩니다\. 동일한 결제 버튼으로 다시 확인할 수 있어요\.)$/, (m, i, T) => { const t = T(m[2]); if (t == null) return null; return `${HANGUL.test(m[1]) ? (T(m[1]) ?? m[1]) : m[1]} ${t}`; }],
];
// 2026-12-09: 테마3·텔레포트·노을 언덕·알림 문장 규칙을 먼저 찾음
// 등대섬 9곳 이름 (2026-12-23 대표: '등대섬은 번역했을 때 번역 안 된다'). 이름은 코드에서 '등대섬 ' + 번호로 만들어져 번역표에 없음 → 패턴으로.
// 같은 이름을 섬 이름판(lhx.js ISLE_W)도 씀. 순서 [en, ja, zh-CN, zh-TW, es, fr, de, vi]
const ISLE_T = ['Lighthouse Isle ', '灯台島', '灯塔岛', '燈塔島', 'Isla del Faro ', 'Île du Phare ', 'Leuchtturminsel ', 'Đảo Hải đăng '];
const ISLE_F2 = ['2F', '2階', '2层', '2樓', 'P2', '2e', '2. OG', 'Tầng 2'];
const ISLE_RULES = [
  [/^([^가-힣A-Za-z0-9]*)등대섬 (\d+)(?: 등대)?$/, (m, i) => m[1] + ISLE_T[i] + m[2]], // '🏝️ 등대섬 2' (순간이동 목록 · 미니맵)
  [/^2층 · 등대섬 (\d+)(?: 등대)?$/, (m, i) => `${ISLE_F2[i]} · ${ISLE_T[i]}${m[1]}`], // 지금 있는 곳
  // '2층 · 등대섬 3 · 서가 02', '등대섬 3 · 서가 02 · 5번 칸', '등대 별빛 서고 · 등대섬 3 · 서가 02 · 빈자리 …' : 섬 이름을 빼고 나머지를 원래 규칙으로 번역한 뒤 섬 이름을 앞에 붙임
  [/^(.*?)등대섬 (\d+) · (.+)$/, (m, i, tx) => { const name = ISLE_T[i] + m[2], r = tx(m[1] + m[3]); if (r == null) return null; const p = ISLE_F2[i] + ' · '; return m[1].startsWith('2층 · ') && r.startsWith(p) ? p + name + ' · ' + r.slice(p.length) : name + ' · ' + r; }],
];
// 테마2 QA (2026-12-23): 아이 보러 가기 · 결제 끝 알림 (이름 · 자리 번호가 들어가 번역표에 없던 것)
const MY_PATH = ['Starlight Tools › My registered spots', '星明かり機能 › 登録区画の確認', '星光功能 › 查看已登记位置', '星光功能 › 查看已登記位置', 'Funciones Estelares › Mis lugares', 'Fonctions Étoilées › Mes places', 'Sternen-Tools › Meine Plätze', 'Tiện ích Ánh Sao › Chỗ đã đăng ký'];
const QA_RULES = [
  [/^(\d+)번 칸$/, (m, i) => [`Spot ${m[1]}`, `${m[1]}番`, `${m[1]}号位`, `${m[1]}號位`, `Lugar ${m[1]}`, `Place ${m[1]}`, `Platz ${m[1]}`, `Chỗ ${m[1]}`][i]],
  [/^🕯️ (.+?) 자리예요\. 노란 칸이 아이 자리예요\.(?: \(등록 자리 (\d+)곳 · 별빛 기능 › 등록 자리 확인\))?$/, (m, i) => {
    const n = m[1] === '내 아이' ? '' : m[1], c = m[2];
    const a = [n ? `${n}'s spot.` : "Your little one's spot.", n ? `${n}の場所です。` : 'あなたの子の場所です。', n ? `这是${n}的位置。` : '这是您孩子的位置。', n ? `這是${n}的位置。` : '這是您孩子的位置。', n ? `Es el lugar de ${n}.` : 'Es el lugar de tu pequeño.', n ? `C'est la place de ${n}.` : "C'est la place de votre petit.", n ? `Das ist der Platz von ${n}.` : 'Das ist der Platz deines Lieblings.', n ? `Đây là chỗ của ${n}.` : 'Đây là chỗ của bé nhà bạn.'][i];
    const b = [' The yellow niche is the one.', '黄色のマスがその場所です。', '黄色格位就是那里。', '黃色格位就是那裡。', ' El nicho amarillo es el suyo.', ' La niche jaune est la sienne.', ' Das gelbe Fach ist es.', ' Ô màu vàng là chỗ của bé.'][i];
    const k = c ? [` (${c} registered spots · ${MY_PATH[0]})`, `（登録${c}か所・${MY_PATH[1]}）`, `（已登记${c}处 · ${MY_PATH[2]}）`, `（已登記${c}處 · ${MY_PATH[3]}）`, ` (${c} lugares · ${MY_PATH[4]})`, ` (${c} places · ${MY_PATH[5]})`, ` (${c} Plätze · ${MY_PATH[6]})`, ` (${c} chỗ · ${MY_PATH[7]})`][i] : '';
    return '🕯️ ' + a + b + k; }],
  [/^💳 (\S+) 자리 등록이 끝났어요\. \(테스트 결제 · 실제 청구 없음\) 별빛 기능 › 등록 자리 확인에서 볼 수 있어요\.$/, (m, i) => [`💳 Spot ${m[1]} is registered (test payment, no real charge). You can find it in ${MY_PATH[0]}.`, `💳 ${m[1]} の登録が完了しました（テスト決済・実際の請求なし）。${MY_PATH[1]} で確認できます。`, `💳 ${m[1]} 位置已登记（测试支付 · 不会实际扣款）。可在 ${MY_PATH[2]} 查看。`, `💳 ${m[1]} 位置已登記（測試付款 · 不會實際扣款）。可在 ${MY_PATH[3]} 查看。`, `💳 Lugar ${m[1]} registrado (pago de prueba, sin cargo real). Puedes verlo en ${MY_PATH[4]}.`, `💳 Place ${m[1]} enregistrée (paiement test, aucun débit réel). Retrouvez-la dans ${MY_PATH[5]}.`, `💳 Platz ${m[1]} ist eingetragen (Testzahlung, keine echte Abbuchung). Du findest ihn unter ${MY_PATH[6]}.`, `💳 Đã đăng ký chỗ ${m[1]} (thanh toán thử, không bị trừ tiền thật). Xem tại ${MY_PATH[7]}.`][i]],
];
const ALL_RULES = [...ISLE_RULES, ...QA_RULES, ...HALLS_RULES, ...INDIA_RULES, ...SINGAPORE_RULES, ...JAPAN_RULES, ...CHINA_RULES, ...PALACE_RULES, ...RULES];
const LANG_IDX = { en: 0, ja: 1, 'zh-CN': 2, 'zh-TW': 3, es: 4, fr: 5, de: 6, vi: 7 };

const HANGUL = /[가-힣]/;
// 모든 번역표를 한 번에 찾음 (2026-12-06: 사이트 전체 어디서든 같은 문장이면 같은 번역)
const MAPS = [PALACE_KO_MAP, INDIA_KO_MAP, SINGAPORE_KO_MAP, JAPAN_KO_MAP, CHINA_KO_MAP, EXTRA_KO_MAP, MORE_KO_MAP, CORE_KO_MAP, MODALS_KO_MAP, SOCIAL_KO_MAP, THEME_KO_MAP, HALLS_KO_MAP];
const lookup = (s) => { for (const m of MAPS) { const e = m[s]; if (e) return e; } return null; };
const SEP = /( · | ｜ | \| | — | – |\n|: )/;
// 같은 조각을 여러 번 찾지 않도록 기억 (깊이 제한으로 실패한 값은 기억하지 않음)
const TXM = new Map(); let TXCUT = 0;
function txi(s, i, depth = 0) {
  if (depth > 7) { TXCUT++; return null; }
  const mk = i + '\u0001' + s; if (TXM.has(mk)) return TXM.get(mk);
  const cut0 = TXCUT; const r = txi0(s, i, depth);
  if (r != null || TXCUT === cut0) { if (TXM.size > 20000) TXM.clear(); TXM.set(mk, r); }
  return r;
}
function txi0(s, i, depth) {
  const e = lookup(s); if (e) return e[i] ?? e[0] ?? null;
  const t = s.trim(); if (t !== s && t) { const r = txi(t, i, depth + 1); return r == null ? null : s.replace(t, r); }
  for (const [re, fn] of ALL_RULES) { const m = s.match(re); if (m) { try { const r = fn(m, i, (x) => txi(x, i, depth + 1)); if (r != null) return nameTokens(r, i); } catch {} } }
  // 앞뒤 기호·이모지 떼고 다시
  const mm = s.match(/^([^가-힣A-Za-z0-9]*)([\s\S]*?)([^가-힣A-Za-z0-9]*)$/);
  if (mm && (mm[1] || mm[3]) && mm[2]) { const r = txi(mm[2], i, depth + 1); if (r != null) return mm[1] + r + mm[3]; }
  // 기본 이름(소망이·반려동물 등) 바꾸기
  let n = s; for (const [k, v] of NAME_TOKENS) if (n.includes(k)) n = n.split(k).join(v[i] ?? v[0]);
  if (n !== s) { if (!HANGUL.test(n)) return n; const r = txi(n, i, depth + 1); if (r != null) return r; }
  // 구분자(·, 줄바꿈 등)로 나눠 조각마다
  const parts = s.split(SEP);
  if (parts.length > 1) { let ok = true; const out = parts.map((p, k) => { if (k % 2 || !HANGUL.test(p)) return p; const r = txi(p, i, depth + 1); if (r == null) ok = false; return r ?? p; }); if (ok) return out.join(''); }
  return null;
}
/** 한국어 문장 하나를 현재 언어로 (없으면 그대로) */
export function tx(ko) {
  const s = String(ko ?? '');
  const i = LANG_IDX[getLang()];
  if (i === undefined || !s || !HANGUL.test(s)) return s;
  const lang = getLang(); if (TXL !== lang) { TXC.clear(); TXL = lang; }
  let r = TXC.get(s); if (r === undefined) { r = txi(s, i) ?? s; if (TXC.size > 6000) TXC.clear(); TXC.set(s, r); }
  return r;
}
// 다른 모듈(테마3 명패 등)이 번역된 글자 길이를 미리 잴 수 있게
if (typeof window !== 'undefined') window.__pswTx = tx;
// 번역 결과 기억 (캔버스 글자를 매 프레임 다시 찾지 않도록)
const TXC = new Map(); let TXL = ''; const KNC = new Map();
// 캔버스(3D 간판·전광판·이름표 등)에 그리는 한국어도 그릴 때 바로 번역
if (typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D.prototype.__pswTx !== 2) {
  const CP = CanvasRenderingContext2D.prototype; CP.__pswTx = 2;
  const rawMeasure = CP.measureText;
  for (const nm of ['fillText', 'strokeText', 'measureText']) {
    const orig = CP[nm];
    if (nm === 'measureText') { CP[nm] = function (text, ...rest) { if (typeof text === 'string' && HANGUL.test(text) && getLang() !== 'ko') text = tx(text); return orig.call(this, text, ...rest); }; continue; }
    // 2026-12-09: 번역문이 원래 한국어보다 훨씬 길면 (간판·명패 밖으로 넘치지 않게) 원문 폭의 1.35배 안으로 눌러 그림
    CP[nm] = function (text, x, y, mw) {
      if (typeof text === 'string' && HANGUL.test(text) && getLang() !== 'ko') {
        const tr = tx(text);
        if (tr !== text && mw === undefined) { try { const ow = rawMeasure.call(this, text).width, nw = rawMeasure.call(this, tr).width; if (ow > 0 && nw > ow * 1.35) mw = ow * 1.35; } catch {} }
        text = tr;
      }
      return mw === undefined ? orig.call(this, text, x, y) : orig.call(this, text, x, y, mw);
    };
  }
}

// 화면 글자 자동 번역 (정확히 같은 문장 + 숫자 패턴). 원문 한국어는 노드에 기억해 두고, 내가 바꾼 값과 바깥에서 바꾼 값을 구분함
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
const known = (t) => { let k = KNC.get(t); if (k === undefined) { k = txi(t, 0) != null; if (KNC.size > 6000) KNC.clear(); KNC.set(t, k); } return k; };
function translateText(node) {
  const p = node.parentElement;
  if (!p || p.closest('script,style,textarea,[contenteditable=true]')) return;
  if (node._xKo === undefined) {
    const raw = node.nodeValue || ''; const t = raw.trim();
    if (!t || !/[가-힣]/.test(t) || !known(t)) return;
    const at = raw.indexOf(t);
    node._xKo = t; node._xPad = [raw.slice(0, at), raw.slice(at + t.length)];
  }
  const v = node._xPad[0] + tx(node._xKo) + node._xPad[1];
  node._xLast = v;
  if (node.nodeValue !== v) node.nodeValue = v;
}
function translateAttrs(el) {
  for (const a of ATTRS) {
    if (!el.hasAttribute?.(a)) continue;
    const key = '_xA_' + a; const cur = el.getAttribute(a);
    if (!el[key] || (el[key].last !== cur)) { const t = (cur || '').trim(); if (!t || !/[가-힣]/.test(t) || !known(t)) continue; el[key] = { ko: t }; }
    const v = tx(el[key].ko); el[key].last = v; if (cur !== v) el.setAttribute(a, v);
  }
}
function translateNode(root) {
  if (!root) return;
  if (root.nodeType === 3) { translateText(root); return; }
  if (root.nodeType !== 1 || root.closest?.('script,style,textarea,[contenteditable=true],.ace_editor')) return;
  translateAttrs(root);
  for (const el of root.querySelectorAll?.('[aria-label],[title],[placeholder],[alt]') || []) translateAttrs(el);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = walker.nextNode())) translateText(n);
}

let installed = false;
const redrawers = new Set();
/** 3D 간판 등 캔버스 글자: 언어가 바뀌면 다시 그리기 */
export function onLangRedraw(fn) { redrawers.add(fn); try { fn(); } catch {} return () => redrawers.delete(fn); }

export function installExtraI18n() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const title0 = document.title;
  const all = () => { translateNode(document.body); document.title = tx(title0); for (const f of redrawers) { try { f(); } catch {} } };
  window.addEventListener('petstarway-lang-change', () => setTimeout(all, 0));
  let queued = new Set();
  const mo = new MutationObserver((list) => {
    for (const r of list) {
      if (r.type === 'attributes') { if (getLang() !== 'ko') translateAttrs(r.target); continue; }
      if (r.type === 'characterData') { const n = r.target; if (n._xLast !== undefined && n.nodeValue === n._xLast) continue; n._xKo = undefined; n._xLast = undefined; queued.add(n); }
      else for (const n of r.addedNodes) queued.add(n);
    }
    // 바로 번역 (배경 탭에서도 동작하도록 animation frame을 기다리지 않음)
    const q = queued; queued = new Set(); if (getLang() === 'ko') return; for (const n of q) if (n.isConnected) translateNode(n);
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  if (getLang() !== 'ko') all();
}

// 모듈이 읽히자마자 설치 (테마1에서도 처음부터 동작)
if (typeof document !== 'undefined') { if (document.body) installExtraI18n(); else document.addEventListener('DOMContentLoaded', () => installExtraI18n(), { once: true }); }
