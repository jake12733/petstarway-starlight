/**
 * PetStarway · 2026-12-09 번역 보강
 * - 테마3(별빛 궁궐 마당 · 별빛전 · 행각 한국 명화) 화면/캔버스 문구
 * - 텔레포트 메뉴 · 토스트, 노을 언덕, 별빛 숲 기능 알림 등 이름·숫자가 들어가는 문장(RULES)
 * 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi]
 * 표 형식: "한국어 => en|ja|zh-CN|zh-TW|es|fr|de|vi" (칸이 3개면 zh-TW=zh-CN, 나머지는 en)
 * 규칙 형식: {0} = 번역해서 넣음, {@0} = 이름(그대로, 기본 이름만 바꿈), {#0} = 숫자
 */
import { NAME_TOKENS } from './starlight-more-i18n.js?v=20261209t4m2';

function parseTable(src) {
  const out = {};
  for (const line of src.split('\n')) {
    const at = line.indexOf(' => '); if (at < 0) continue;
    const ko = line.slice(0, at).trim(); if (!ko) continue;
    const p = line.slice(at + 4).split('|').map((s) => s.trim());
    const en = p[0];
    out[ko] = [en, p[1] || en, p[2] || en, p[3] || p[2] || en, p[4] || en, p[5] || en, p[6] || en, p[7] || en];
  }
  return out;
}
const NT = (s, i) => { let n = String(s ?? ''); for (const [k, v] of NAME_TOKENS) if (n.includes(k)) n = n.split(k).join(v[i] ?? v[0]); return n; };
export const nameTokens = NT;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function R(ko, outLine) {
  const kinds = []; let src = '';
  for (const part of ko.split(/(\{[@#!]?\d\})/)) {
    const mm = part.match(/^\{([@#!]?)(\d)\}$/);
    if (mm) { kinds.push([mm[1], +mm[2]]); src += mm[1] === '#' ? '([\\d,]+)' : '(.+?)'; } else src += esc(part);
  }
  const p = outLine.split('|').map((s) => s.trim());
  const outs = [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[2] || p[0], p[4] || p[0], p[5] || p[0], p[6] || p[0], p[7] || p[0]];
  return [new RegExp('^' + src + '$'), (m, i, T) => {
    const g = {};
    let fail = false;
    kinds.forEach(([k, d], j) => { const v = m[j + 1]; if (k === '@') g[d] = NT(v, i); else if (k === '#') g[d] = v; else { const r = T ? T(v) : null; if (r == null && k === '!' && /[가-힣]/.test(v)) fail = true; g[d] = r ?? NT(v, i); } });
    if (fail) return null;
    return outs[i].replace(/\{(\d)\}/g, (_, d) => g[d] ?? '');
  }];
}
function parseRules(src) {
  const out = [];
  for (const line of src.split('\n')) { const at = line.indexOf(' => '); if (at < 0) continue; const ko = line.slice(0, at).trim(); if (ko) out.push(R(ko, line.slice(at + 4))); }
  return out;
}

// ── 날짜 · 서수 ──
const MON = [
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  null, null, null,
  ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
];
const monName = (m, i) => (MON[i] || MON[0])[(+m - 1 + 12) % 12];
export function fmtMonth(m, i) { if (i >= 1 && i <= 3) return `${+m}月`; if (i === 7) return `tháng ${+m}`; return monName(m, i); }
export function fmtDate(m, d, i, y) {
  m = +m; d = +d;
  switch (i) {
    case 1: case 2: case 3: return `${y ? y + '年' : ''}${m}月${d}日`;
    case 4: return `${d} de ${monName(m, 4)}${y ? ' de ' + y : ''}`;
    case 5: return `${d} ${monName(m, 5)}${y ? ' ' + y : ''}`;
    case 6: return `${d}. ${monName(m, 6)}${y ? ' ' + y : ''}`;
    case 7: return `${d} tháng ${m}${y ? ', ' + y : ''}`;
    default: return `${monName(m, 0)} ${d}${y ? ', ' + y : ''}`;
  }
}
const ord = (n) => { n = +n; const t = n % 100; if (t >= 11 && t <= 13) return n + 'th'; return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'); };
const ROMAN_SIDE = { 서: ['West Corridor', '西回廊', '西侧回廊', '西側迴廊', 'Galería oeste', 'Galerie ouest', 'Westlicher Wandelgang', 'Hành lang Tây'], 동: ['East Corridor', '東回廊', '东侧回廊', '東側迴廊', 'Galería este', 'Galerie est', 'Östlicher Wandelgang', 'Hành lang Đông'] };
const bayTxt = (b, i) => [`Bay ${b}`, `${b}間`, `第${b}间`, `第${b}間`, `tramo ${b}`, `travée ${b}`, `Feld ${b}`, `gian ${b}`][i];
const rowSpot = (r, c, i) => [`Row ${r}, Spot ${c}`, `${r}段 ${c}番`, `第${r}层 ${c}号位`, `第${r}層 ${c}號位`, `fila ${r}, lugar ${c}`, `rang ${r}, place ${c}`, `Reihe ${r}, Platz ${c}`, `hàng ${r}, chỗ ${c}`][i];
const rowCol = (r, c, i) => [`Row ${r}, Col ${c}`, `${r}段${c}列`, `第${r}层第${c}列`, `第${r}層第${c}列`, `Fila ${r}, col. ${c}`, `Rang ${r}, col. ${c}`, `Reihe ${r}, Sp. ${c}`, `Hàng ${r}, cột ${c}`][i];
const HALL = ['Starlight Hall', '星明かり殿', '星光殿', '星光殿', 'Salón Estelar', 'Pavillon étoilé', 'Sternenlichthalle', 'Điện Ánh sao'];

export const PALACE_KO_MAP = parseTable(String.raw`
텔레포트 => Teleport|テレポート|传送|傳送|Teletransporte|Téléportation|Teleport|Dịch chuyển
가고 싶은 곳을 누르면 바로 순간이동해요. 다른 층이면 그 층으로 먼저 옮겨 드려요. => Tap a place to teleport there instantly. If it's on another floor, we'll take you to that floor first.|行きたい場所を押すとすぐに瞬間移動します。別の階なら先にその階へお連れします。|点击想去的地方即可瞬间移动。如果在其他楼层，会先带您到该楼层。|點擊想去的地方即可瞬間移動。如果在其他樓層，會先帶您到該樓層。|Toca un lugar para teletransportarte al instante. Si está en otra planta, primero te llevaremos allí.|Touchez un lieu pour vous y téléporter. S'il est à un autre étage, nous vous y emmenons d'abord.|Tippe auf einen Ort, um sofort dorthin zu teleportieren. Liegt er auf einer anderen Etage, bringen wir dich zuerst dorthin.|Chạm vào nơi muốn đến để dịch chuyển ngay. Nếu ở tầng khác, chúng tôi sẽ đưa bạn lên tầng đó trước.
텔레포트를 준비하고 있어요. 잠시 후 다시 눌러 주세요. => Getting teleport ready. Please tap again in a moment.|テレポートを準備しています。少ししてからもう一度押してください。|正在准备传送，请稍后再点一次。|正在準備傳送，請稍後再點一次。|Preparando el teletransporte. Vuelve a tocar en un momento.|Téléportation en préparation. Réessayez dans un instant.|Teleport wird vorbereitet. Bitte gleich noch einmal tippen.|Đang chuẩn bị dịch chuyển. Vui lòng chạm lại sau giây lát.
별빛 숲 입구 => Starlight Forest Entrance|星明かりの森 入口|星光森林入口|星光森林入口|Entrada del Bosque Estelar|Entrée de la Forêt étoilée|Eingang zum Sternenlichtwald|Lối vào Rừng Ánh sao
등대 섬 입구 => Lighthouse Island Entrance|灯台島 入口|灯塔岛入口|燈塔島入口|Entrada de la Isla del Faro|Entrée de l'île du Phare|Eingang Leuchtturminsel|Lối vào Đảo Hải đăng
등대 섬 입구 · 전광판 => Lighthouse Island Entrance · Billboard|灯台島 入口・電光掲示板|灯塔岛入口 · 电子屏|燈塔島入口 · 電子看板|Entrada de la Isla del Faro · Pantalla|Entrée de l'île du Phare · Panneau lumineux|Eingang Leuchtturminsel · Anzeigetafel|Lối vào Đảo Hải đăng · Bảng điện tử
전광판 => Billboard|電光掲示板|电子屏|電子看板|Pantalla|Panneau lumineux|Anzeigetafel|Bảng điện tử
전광판 클릭 => Tap the billboard|掲示板をクリック|点击电子屏|點擊電子看板|Toca la pantalla|Touchez le panneau|Tafel antippen|Chạm vào bảng
왼쪽 게시판 => Left Board|左の掲示板|左侧公告板|左側公告板|Tablón izquierdo|Panneau de gauche|Linke Tafel|Bảng tin bên trái
오른쪽 게시판 => Right Board|右の掲示板|右侧公告板|右側公告板|Tablón derecho|Panneau de droite|Rechte Tafel|Bảng tin bên phải
게시판 => Board|掲示板|公告板|公告板|Tablón|Panneau|Tafel|Bảng tin
등대 서가 (1층) => Lighthouse Shelves (1F)|灯台の書架(1階)|灯塔书架(1层)|燈塔書架(1樓)|Estanterías del faro (P1)|Rayonnages du phare (1er)|Leuchtturmregale (1. OG)|Kệ sách hải đăng (Tầng 1)
안내데스크 (실내) => Guide Desk (Indoors)|案内デスク(屋内)|服务台(室内)|服務台(室內)|Recepción (interior)|Accueil (intérieur)|Infoschalter (innen)|Quầy hướng dẫn (trong nhà)
추억 공방 (실내) => Memory Workshop (Indoors)|思い出工房(屋内)|回忆工坊(室内)|回憶工坊(室內)|Taller de recuerdos (interior)|Atelier des souvenirs (intérieur)|Erinnerungswerkstatt (innen)|Xưởng kỷ niệm (trong nhà)
대관람차 => Ferris Wheel|観覧車|摩天轮|摩天輪|Noria|Grande roue|Riesenrad|Vòng quay
관람차에서 내린 뒤 순간이동할 수 있어요. => You can teleport after getting off the Ferris wheel.|観覧車を降りてから瞬間移動できます。|下摩天轮后才能瞬间移动。|下摩天輪後才能瞬間移動。|Podrás teletransportarte al bajar de la noria.|Vous pourrez vous téléporter après être descendu de la grande roue.|Nach dem Aussteigen aus dem Riesenrad kannst du teleportieren.|Bạn có thể dịch chuyển sau khi xuống vòng quay.
대문 안 (처음 자리) => Inside the Gate (Start)|大門の内側(最初の場所)|大门内(起点)|大門內(起點)|Tras la puerta (inicio)|Derrière la porte (départ)|Hinter dem Tor (Start)|Trong cổng (điểm xuất phát)
연꽃 연못 정자 => Lotus Pond Pavilion|蓮池の東屋|莲花池凉亭|蓮花池涼亭|Pabellón del estanque de lotos|Pavillon de l'étang aux lotus|Pavillon am Lotusteich|Đình ao sen
보호자 게시판 => Guardians' Board|飼い主掲示板|主人留言板|飼主留言板|Tablón de familias|Panneau des familles|Halter-Tafel|Bảng tin chủ nuôi
이달의 기일 게시판 => This Month's Memorial Days Board|今月の命日掲示板|本月忌日公告板|本月忌日公告板|Tablón de aniversarios del mes|Panneau des anniversaires du mois|Tafel der Gedenktage des Monats|Bảng ngày giỗ tháng này
이달의 기일 => This Month's Memorial Days|今月の命日|本月忌日|本月忌日|Aniversarios del mes|Anniversaires du mois|Gedenktage des Monats|Ngày giỗ tháng này
서쪽 행각 => West Corridor|西の回廊|西侧回廊|西側迴廊|Galería oeste|Galerie ouest|Westlicher Wandelgang|Hành lang phía Tây
동쪽 행각 => East Corridor|東の回廊|东侧回廊|東側迴廊|Galería este|Galerie est|Östlicher Wandelgang|Hành lang phía Đông
행각 => Corridor|回廊|回廊|迴廊|Galería|Galerie|Wandelgang|Hành lang
한국 명화 => Korean Masterpieces|韓国の名画|韩国名画|韓國名畫|Obras maestras coreanas|Chefs-d'œuvre coréens|Koreanische Meisterwerke|Danh họa Hàn Quốc
행각 · 한국 명화 => Corridors · Korean Masterpieces|回廊・韓国の名画|回廊 · 韩国名画|迴廊 · 韓國名畫|Galerías · Obras maestras coreanas|Galeries · Chefs-d'œuvre coréens|Wandelgänge · Koreanische Meisterwerke|Hành lang · Danh họa Hàn Quốc
정전 앞 => Front of the Main Hall|正殿の前|正殿前|正殿前|Frente al salón principal|Devant la salle principale|Vor der Haupthalle|Trước chính điện
별빛전 => Starlight Hall|星明かり殿|星光殿|星光殿|Salón Estelar|Pavillon étoilé|Sternenlichthalle|Điện Ánh sao
별빛전 1층 => Starlight Hall 1F|星明かり殿 1階|星光殿 1层|星光殿 1樓|Salón Estelar · P1|Pavillon étoilé · 1er|Sternenlichthalle · 1. OG|Điện Ánh sao · Tầng 1
별빛전 2층 => Starlight Hall 2F|星明かり殿 2階|星光殿 2层|星光殿 2樓|Salón Estelar · P2|Pavillon étoilé · 2e|Sternenlichthalle · 2. OG|Điện Ánh sao · Tầng 2
별빛전 3층 => Starlight Hall 3F|星明かり殿 3階|星光殿 3层|星光殿 3樓|Salón Estelar · P3|Pavillon étoilé · 3e|Sternenlichthalle · 3. OG|Điện Ánh sao · Tầng 3
추모홀 => Memorial Hall|追悼ホール|追思厅|追思廳|Sala conmemorativa|Salle du souvenir|Gedenkhalle|Sảnh tưởng niệm
봉안실 => Columbarium|納骨室|纳骨室|納骨室|Columbario|Columbarium|Kolumbarium|Phòng lưu tro
별빛 가족실 => Starlight Family Room|星明かり家族室|星光家族室|星光家族室|Sala familiar estelar|Salon familial étoilé|Sternenlicht-Familienraum|Phòng gia đình Ánh sao
1층 추모홀 => 1F Memorial Hall|1階 追悼ホール|1层 追思厅|1樓 追思廳|Sala conmemorativa (P1)|Salle du souvenir (1er)|Gedenkhalle (1. OG)|Sảnh tưởng niệm tầng 1
2층 봉안실 => 2F Columbarium|2階 納骨室|2层 纳骨室|2樓 納骨室|Columbario (P2)|Columbarium (2e)|Kolumbarium (2. OG)|Phòng lưu tro tầng 2
3층 별빛 가족실 => 3F Starlight Family Room|3階 星明かり家族室|3层 星光家族室|3樓 星光家族室|Sala familiar estelar (P3)|Salon familial étoilé (3e)|Sternenlicht-Familienraum (3. OG)|Phòng gia đình Ánh sao tầng 3
1층 · 추모홀 => 1F · Memorial Hall|1階・追悼ホール|1层 · 追思厅|1樓 · 追思廳|P1 · Sala conmemorativa|1er · Salle du souvenir|1. OG · Gedenkhalle|Tầng 1 · Sảnh tưởng niệm
2층 · 봉안실 => 2F · Columbarium|2階・納骨室|2层 · 纳骨室|2樓 · 納骨室|P2 · Columbario|2e · Columbarium|2. OG · Kolumbarium|Tầng 2 · Phòng lưu tro
3층 · 별빛 가족실 => 3F · Starlight Family Room|3階・星明かり家族室|3层 · 星光家族室|3樓 · 星光家族室|P3 · Sala familiar estelar|3e · Salon familial étoilé|3. OG · Sternenlicht-Familienraum|Tầng 3 · Phòng gia đình Ánh sao
별빛전 1층 추모홀 => Starlight Hall · 1F Memorial Hall|星明かり殿 1階 追悼ホール|星光殿 1层追思厅|星光殿 1樓追思廳|Salón Estelar · Sala conmemorativa (P1)|Pavillon étoilé · Salle du souvenir (1er)|Sternenlichthalle · Gedenkhalle (1. OG)|Điện Ánh sao · Sảnh tưởng niệm tầng 1
별빛전 2층 봉안실 => Starlight Hall · 2F Columbarium|星明かり殿 2階 納骨室|星光殿 2层纳骨室|星光殿 2樓納骨室|Salón Estelar · Columbario (P2)|Pavillon étoilé · Columbarium (2e)|Sternenlichthalle · Kolumbarium (2. OG)|Điện Ánh sao · Phòng lưu tro tầng 2
별빛전 3층 별빛 가족실 => Starlight Hall · 3F Family Room|星明かり殿 3階 家族室|星光殿 3层星光家族室|星光殿 3樓星光家族室|Salón Estelar · Sala familiar (P3)|Pavillon étoilé · Salon familial (3e)|Sternenlichthalle · Familienraum (3. OG)|Điện Ánh sao · Phòng gia đình tầng 3
별빛전 상월대 => Starlight Hall Upper Terrace|星明かり殿 上月台|星光殿上月台|星光殿上月臺|Terraza superior del Salón Estelar|Terrasse supérieure du Pavillon étoilé|Obere Terrasse der Sternenlichthalle|Nguyệt đài trên Điện Ánh sao
하월대 => Lower Terrace|下月台|下月台|下月臺|Terraza inferior|Terrasse inférieure|Untere Terrasse|Nguyệt đài dưới
노을 언덕 => Sunset Hill|夕焼けの丘|晚霞山丘|晚霞山丘|Colina del Atardecer|Colline du couchant|Sonnenuntergangshügel|Đồi Hoàng hôn
노을 언덕 열기 => Open Sunset Hill|夕焼けの丘を開く|打开晚霞山丘|打開晚霞山丘|Abrir la Colina del Atardecer|Ouvrir la Colline du couchant|Sonnenuntergangshügel öffnen|Mở Đồi Hoàng hôn
궁궐 마당 => Palace Courtyard|宮殿の庭|宫殿庭院|宮殿庭院|Patio del palacio|Cour du palais|Palasthof|Sân cung điện
별빛문 => Starlight Gate|星明かり門|星光门|星光門|Puerta Estelar|Porte étoilée|Sternenlichttor|Cổng Ánh sao
연못 정자 => Pond Pavilion|池の東屋|池塘凉亭|池塘涼亭|Pabellón del estanque|Pavillon de l'étang|Teichpavillon|Đình bên ao
연꽃 연못 => Lotus Pond|蓮池|莲花池|蓮花池|Estanque de lotos|Étang aux lotus|Lotusteich|Ao sen
박석 마당 => Stone Courtyard|敷石の庭|石板庭院|石板庭院|Patio empedrado|Cour pavée|Steinhof|Sân lát đá
별빛 봉안당 => Starlight Columbarium|星明かり納骨堂|星光纳骨堂|星光納骨堂|Columbario Estelar|Columbarium étoilé|Sternenlicht-Kolumbarium|Nhà lưu tro Ánh sao
별빛전 안내 => Starlight Hall Guide|星明かり殿 案内|星光殿指南|星光殿指南|Guía del Salón Estelar|Guide du Pavillon étoilé|Sternenlichthalle · Info|Hướng dẫn Điện Ánh sao
별빛전 층별 안내 => Starlight Hall Floor Guide|星明かり殿 フロア案内|星光殿楼层指南|星光殿樓層指南|Guía de plantas del Salón Estelar|Plan des étages du Pavillon étoilé|Etagenplan der Sternenlichthalle|Sơ đồ tầng Điện Ánh sao
계단은 입구 동쪽에 있어요 => The stairs are east of the entrance|階段は入口の東側にあります|楼梯在入口东侧|樓梯在入口東側|La escalera está al este de la entrada|L'escalier est à l'est de l'entrée|Die Treppe liegt östlich des Eingangs|Cầu thang ở phía đông lối vào
별빛전 이야기 => About Starlight Hall|星明かり殿のお話|星光殿的故事|星光殿的故事|Historia del Salón Estelar|L'histoire du Pavillon étoilé|Über die Sternenlichthalle|Câu chuyện Điện Ánh sao
궁궐 정전을 본뜬 3층 집이에요. => A three-story hall modeled on a palace throne hall.|宮殿の正殿を模した3階建ての建物です。|仿照宫殿正殿建造的三层建筑。|仿照宮殿正殿建造的三層建築。|Un edificio de tres plantas inspirado en el salón del trono.|Un bâtiment de trois étages inspiré de la salle du trône.|Ein dreistöckiges Haus nach dem Vorbild einer Thronhalle.|Tòa nhà ba tầng mô phỏng chính điện cung đình.
1층 추모홀에서 인사하고, => Say hello in the 1F Memorial Hall,|1階の追悼ホールで挨拶をして、|在1层追思厅打个招呼，|在1樓追思廳打個招呼，|Saluda en la sala conmemorativa (P1)|Saluez dans la salle du souvenir (1er),|Begrüße in der Gedenkhalle (1. OG)|Chào hỏi ở sảnh tưởng niệm tầng 1,
2층 봉안실 · 3층 가족실에서 => then in the 2F Columbarium · 3F Family Room|2階の納骨室・3階の家族室で|再到2层纳骨室 · 3层家族室|再到2樓納骨室 · 3樓家族室|y en el columbario (P2) · sala familiar (P3)|puis au columbarium (2e) · salon familial (3e)|dann im Kolumbarium (2. OG) · Familienraum (3. OG)|rồi ở phòng lưu tro tầng 2 · phòng gia đình tầng 3
아이를 만나요. => you meet your little one.|あの子に会えます。|与孩子相见。|與孩子相見。|te reencuentras con tu peque.|vous retrouvez votre petit compagnon.|triffst du deinen Liebling wieder.|gặp lại bé yêu.
봉안 안내 => Columbarium Guide|納骨のご案内|纳骨指南|納骨指南|Guía del columbario|Guide du columbarium|Hinweise zum Kolumbarium|Hướng dẫn lưu tro
칸을 누르면 자리 번호가 보여요. => Tap a niche to see its spot number.|区画を押すと番号が表示されます。|点击格位即可看到位置编号。|點擊格位即可看到位置編號。|Toca un nicho para ver su número.|Touchez une niche pour voir son numéro.|Tippe auf eine Nische, um die Platznummer zu sehen.|Chạm vào ô để xem số chỗ.
번호로 자리를 찾아오세요. => Use the number to find the spot.|番号で場所を探してください。|请按编号找到位置。|請按編號找到位置。|Usa el número para encontrar el lugar.|Retrouvez la place grâce au numéro.|Finde den Platz anhand der Nummer.|Hãy tìm chỗ theo số.
꽃 · 편지는 추모단 앞에. => Flowers · letters go before the altar.|花・手紙は追悼壇の前へ。|鲜花 · 信件请放在追思坛前。|鮮花 · 信件請放在追思壇前。|Flores · cartas, ante el altar.|Fleurs · lettres devant l'autel.|Blumen · Briefe vor den Altar.|Hoa · thư đặt trước bàn thờ.
한옥의 짜임 => Hanok Joinery|韓屋の組み方|韩屋的榫卯结构|韓屋的榫卯結構|La estructura del hanok|L'assemblage du hanok|Hanok-Holzverbindungen|Kết cấu nhà Hanok
기둥 · 보 · 공포가 서로 물려 => Pillars · beams · brackets interlock|柱・梁・斗栱が噛み合い|柱 · 梁 · 斗拱相互咬合|柱 · 梁 · 斗拱相互咬合|Pilares · vigas · ménsulas se encajan|Piliers · poutres · consoles s'emboîtent|Säulen · Balken · Konsolen greifen ineinander|Cột · xà · đấu củng ngàm vào nhau
못 없이 지붕을 받쳐요. => to hold up the roof without nails.|釘を使わずに屋根を支えます。|不用钉子就撑起屋顶。|不用釘子就撐起屋頂。|y sostienen el tejado sin clavos.|et portent le toit sans clous.|und tragen das Dach ohne Nägel.|đỡ mái nhà mà không cần đinh.
이 집의 높은 기둥 8개가 => This hall's 8 tall pillars|この建物の高い柱8本が|这座建筑的8根高柱|這座建築的8根高柱|Los 8 pilares altos de este salón|Les 8 hauts piliers de ce pavillon|Die 8 hohen Säulen dieses Hauses|8 cột cao của tòa nhà này
2층과 3층을 지나요. => run through the 2nd and 3rd floors.|2階と3階を貫いています。|贯穿2层和3层。|貫穿2樓和3樓。|atraviesan la 2.ª y 3.ª planta.|traversent les 2e et 3e étages.|reichen durch das 2. und 3. OG.|xuyên qua tầng 2 và tầng 3.
단청의 빛 => The Colors of Dancheong|丹青の彩り|丹青之光|丹青之光|Los colores del dancheong|Les couleurs du dancheong|Die Farben des Dancheong|Sắc màu Dancheong
처마 밑 단청은 나무를 지키고 => Dancheong under the eaves protects the wood|軒下の丹青は木を守り|屋檐下的丹青保护木材|屋簷下的丹青保護木材|El dancheong bajo los aleros protege la madera|Le dancheong sous l'avant-toit protège le bois|Dancheong unter der Traufe schützt das Holz|Dancheong dưới mái hiên bảo vệ gỗ
집을 밝혀 주는 색이에요. => and brightens the whole hall.|建物を明るく彩る色です。|也是照亮整座建筑的色彩。|也是照亮整座建築的色彩。|y da luz a todo el edificio.|et illumine tout le bâtiment.|und lässt das Haus leuchten.|và là sắc màu làm bừng sáng ngôi nhà.
초록 · 주홍 · 노랑 · 남색 => Green · vermilion · yellow · indigo|緑・朱・黄・藍|绿 · 朱红 · 黄 · 靛蓝|綠 · 朱紅 · 黃 · 靛藍|Verde · bermellón · amarillo · índigo|Vert · vermillon · jaune · indigo|Grün · Zinnober · Gelb · Indigo|Xanh lá · đỏ son · vàng · chàm
맨 위층은 별빛 가족실. => The top floor is the Starlight Family Room.|最上階は星明かり家族室。|顶层是星光家族室。|頂樓是星光家族室。|La planta superior es la sala familiar estelar.|Le dernier étage est le salon familial étoilé.|Ganz oben liegt der Sternenlicht-Familienraum.|Tầng trên cùng là phòng gia đình Ánh sao.
가족이 함께 앉아 => where families sit together|家族が一緒に座って|家人一起坐下|家人一起坐下|donde las familias se sientan juntas|où les familles s'assoient ensemble|Hier sitzt die Familie zusammen|nơi cả gia đình ngồi bên nhau
이야기를 나누는 곳이에요. => and share stories.|語り合う場所です。|分享彼此的故事。|分享彼此的故事。|a compartir historias.|pour partager des souvenirs.|und erzählt sich Geschichten.|cùng chia sẻ câu chuyện.
눌러서 들어가기 => Tap to enter|押して入る|点击进入|點擊進入|Toca para entrar|Touchez pour entrer|Zum Betreten tippen|Chạm để vào
🕯️ 별빛전 1층 추모홀에 들어왔어요. 계단으로 2층 봉안실 · 3층 별빛 가족실에 갈 수 있어요. => 🕯️ You entered the Starlight Hall 1F Memorial Hall. Take the stairs to the 2F Columbarium · 3F Starlight Family Room.|🕯️ 星明かり殿1階の追悼ホールに入りました。階段で2階の納骨室・3階の星明かり家族室へ行けます。|🕯️ 已进入星光殿1层追思厅。可走楼梯前往2层纳骨室 · 3层星光家族室。|🕯️ 已進入星光殿1樓追思廳。可走樓梯前往2樓納骨室 · 3樓星光家族室。|🕯️ Has entrado en la sala conmemorativa (P1) del Salón Estelar. Sube por la escalera al columbario (P2) · sala familiar (P3).|🕯️ Vous êtes dans la salle du souvenir (1er) du Pavillon étoilé. L'escalier mène au columbarium (2e) · salon familial (3e).|🕯️ Du bist in der Gedenkhalle (1. OG) der Sternenlichthalle. Über die Treppe gelangst du zum Kolumbarium (2. OG) · Familienraum (3. OG).|🕯️ Bạn đã vào sảnh tưởng niệm tầng 1 của Điện Ánh sao. Đi cầu thang lên phòng lưu tro tầng 2 · phòng gia đình tầng 3.
북쪽 벽 => North wall|北の壁|北墙|北牆|Pared norte|Mur nord|Nordwand|Tường phía Bắc
서쪽 벽 => West wall|西の壁|西墙|西牆|Pared oeste|Mur ouest|Westwand|Tường phía Tây
동쪽 벽 => East wall|東の壁|东墙|東牆|Pared este|Mur est|Ostwand|Tường phía Đông
가운데 봉안장 북면 => Center cabinet, north side|中央納骨棚 北面|中央纳骨柜北面|中央納骨櫃北面|Mueble central, cara norte|Meuble central, face nord|Mittelschrank, Nordseite|Tủ giữa, mặt Bắc
가운데 봉안장 남면 => Center cabinet, south side|中央納骨棚 南面|中央纳骨柜南面|中央納骨櫃南面|Mueble central, cara sur|Meuble central, face sud|Mittelschrank, Südseite|Tủ giữa, mặt Nam
예시 사진 => Sample photo|サンプル写真|示例照片|示例照片|Foto de ejemplo|Photo d'exemple|Beispielfoto|Ảnh mẫu
빈 자리 => Empty spot|空き区画|空位|空位|Lugar libre|Place libre|Freier Platz|Chỗ trống
빛과 그림자를 다듬고 있어요… => Polishing light and shadow…|光と影を整えています…|正在调整光影…|正在調整光影…|Puliendo luces y sombras…|Ajustement de la lumière et des ombres…|Licht und Schatten werden verfeinert…|Đang tinh chỉnh ánh sáng và bóng đổ…
준비 완료! 궁궐 마당으로 들어갑니다 => All set! Entering the palace courtyard|準備完了!宮殿の庭へ入ります|准备完毕！正在进入宫殿庭院|準備完畢！正在進入宮殿庭院|¡Listo! Entrando al patio del palacio|C'est prêt ! Entrée dans la cour du palais|Fertig! Es geht in den Palasthof|Sẵn sàng! Đang vào sân cung điện
궁궐 마당 게시판 => Palace Courtyard Board|宮殿の庭 掲示板|宫殿庭院留言板|宮殿庭院留言板|Tablón del patio del palacio|Panneau de la cour du palais|Palasthof-Tafel|Bảng tin sân cung điện
별빛 궁궐 마당을 찾은 보호자님들이 따뜻한 안부와 추억을 나누는 게시판입니다. => A board where guardians visiting the Starlight Palace Courtyard share warm greetings and memories.|星明かりの宮殿の庭を訪れた飼い主さんたちが、温かい挨拶と思い出を分かち合う掲示板です。|这是来到星光宫殿庭院的主人们分享温暖问候与回忆的留言板。|這是來到星光宮殿庭院的飼主們分享溫暖問候與回憶的留言板。|Un tablón donde las familias que visitan el Patio del Palacio Estelar comparten saludos y recuerdos.|Un panneau où les familles visitant la Cour du palais étoilé partagent mots doux et souvenirs.|Eine Tafel, auf der Besucher des Sternenlicht-Palasthofs Grüße und Erinnerungen teilen.|Bảng tin nơi những người chủ ghé thăm Sân cung điện Ánh sao chia sẻ lời hỏi thăm và kỷ niệm.
일월오봉도 => Irworobongdo (Sun, Moon and Five Peaks)|日月五峰図|日月五峰图|日月五峰圖|Irworobongdo (Sol, Luna y Cinco Picos)|Irworobongdo (Soleil, Lune et Cinq Pics)|Irworobongdo (Sonne, Mond und fünf Gipfel)|Nhật Nguyệt Ngũ Phong đồ
조선 궁중 회화 => Joseon court painting|朝鮮宮廷絵画|朝鲜宫廷绘画|朝鮮宮廷繪畫|Pintura cortesana Joseon|Peinture de cour Joseon|Joseon-Hofmalerei|Tranh cung đình Joseon
임금 자리 뒤에 두던 해 · 달 · 다섯 봉우리 병풍 => Screen of sun · moon · five peaks placed behind the king's throne|王座の後ろに置かれた日・月・五つの峰の屏風|摆在王座后的日 · 月 · 五峰屏风|擺在王座後的日 · 月 · 五峰屏風|Biombo de sol · luna · cinco picos tras el trono|Paravent soleil · lune · cinq pics placé derrière le trône|Paravent mit Sonne · Mond · fünf Gipfeln hinter dem Königsthron|Bình phong mặt trời · mặt trăng · năm đỉnh núi sau ngai vua
인왕제색도 => Inwang jesaekdo (Clearing After Rain on Mt. Inwang)|仁王霽色図|仁王霁色图|仁王霽色圖|Inwang jesaekdo (Monte Inwang tras la lluvia)|Inwang jesaekdo (Mont Inwang après la pluie)|Inwang jesaekdo (Berg Inwang nach dem Regen)|Nhân Vương tễ sắc đồ
정선 => Jeong Seon|鄭敾|郑敾|鄭敾
비 갠 뒤의 인왕산을 그린 진경산수화 (국보) => True-view landscape of Mt. Inwang after rain (National Treasure)|雨上がりの仁王山を描いた真景山水画(国宝)|描绘雨后仁王山的真景山水画(国宝)|描繪雨後仁王山的真景山水畫(國寶)|Paisaje de vista real del monte Inwang tras la lluvia (Tesoro Nacional)|Paysage « vue réelle » du mont Inwang après la pluie (Trésor national)|Realistische Landschaft des Berges Inwang nach dem Regen (Nationalschatz)|Tranh sơn thủy chân cảnh núi Inwang sau mưa (Quốc bảo)
금강전도 => Geumgang jeondo (General View of Mt. Geumgang)|金剛全図|金刚全图|金剛全圖|Geumgang jeondo (Vista del monte Geumgang)|Geumgang jeondo (Vue du mont Geumgang)|Geumgang jeondo (Gesamtansicht des Geumgang)|Kim Cương toàn đồ
금강산 일만이천봉을 한 화면에 담은 그림 (국보) => Mt. Geumgang's 12,000 peaks in a single view (National Treasure)|金剛山の一万二千峰を一画面に収めた絵(国宝)|将金刚山一万二千峰收于一幅画中(国宝)|將金剛山一萬二千峰收於一幅畫中(國寶)|Los 12 000 picos del monte Geumgang en una sola imagen (Tesoro Nacional)|Les 12 000 pics du mont Geumgang en une seule vue (Trésor national)|Die 12.000 Gipfel des Geumgang in einem Bild (Nationalschatz)|Mười hai nghìn đỉnh núi Kim Cương trong một bức tranh (Quốc bảo)
박연폭포 => Bakyeon Falls|朴淵瀑布|朴渊瀑布|朴淵瀑布|Cascada Bakyeon|Chutes de Bakyeon|Bakyeon-Wasserfall|Thác Bakyeon
개성 박연폭포의 힘찬 물줄기 => The mighty stream of Bakyeon Falls in Gaeseong|開城・朴淵瀑布の力強い水流|开城朴渊瀑布的磅礴水流|開城朴淵瀑布的磅礴水流|El potente caudal de la cascada Bakyeon en Kaesong|Le puissant jet des chutes de Bakyeon à Kaesong|Der kraftvolle Bakyeon-Wasserfall bei Kaesong|Dòng nước hùng vĩ của thác Bakyeon ở Kaesong
몽유도원도 => Mongyu dowondo (Dream Journey to the Peach Blossom Land)|夢遊桃源図|梦游桃源图|夢遊桃源圖|Mongyu dowondo (Viaje soñado a la tierra de los melocotoneros)|Mongyu dowondo (Voyage rêvé au pays des pêchers)|Mongyu dowondo (Traumreise ins Pfirsichblütenland)|Mộng du Đào nguyên đồ
안견 => An Gyeon|安堅|安坚|安堅
안평대군이 꿈에서 본 복숭아꽃 마을 => The peach-blossom village Prince Anpyeong saw in a dream|安平大君が夢で見た桃の花の里|安平大君梦中所见的桃花村|安平大君夢中所見的桃花村|La aldea de melocotoneros que el príncipe Anpyeong vio en sueños|Le village aux pêchers vu en rêve par le prince Anpyeong|Das Pfirsichblütendorf aus Prinz Anpyeongs Traum|Ngôi làng hoa đào Đại quân Anpyeong thấy trong mơ
세한도 => Sehando (Winter Scene)|歳寒図|岁寒图|歲寒圖|Sehando (Escena invernal)|Sehando (Scène d'hiver)|Sehando (Winterszene)|Tuế hàn đồ
김정희 => Kim Jeong-hui|金正喜|金正喜|金正喜
추운 겨울에도 푸른 소나무와 잣나무 (국보) => Pines still green in the cold winter (National Treasure)|寒い冬にも青い松と柏(国宝)|严冬中依然青翠的松柏(国宝)|嚴冬中依然青翠的松柏(國寶)|Pinos que siguen verdes en pleno invierno (Tesoro Nacional)|Pins toujours verts au cœur de l'hiver (Trésor national)|Kiefern, die auch im kalten Winter grün bleiben (Nationalschatz)|Tùng bách vẫn xanh giữa mùa đông giá (Quốc bảo)
고사관수도 => Gosa gwansudo (Scholar Gazing at Water)|高士観水図|高士观水图|高士觀水圖|Gosa gwansudo (Sabio contemplando el agua)|Gosa gwansudo (Lettré contemplant l'eau)|Gosa gwansudo (Gelehrter betrachtet das Wasser)|Cao sĩ quan thủy đồ
강희안 => Kang Hui-an|姜希顔|姜希颜|姜希顏
바위에 기대 물을 바라보는 선비 => A scholar leaning on a rock, gazing at the water|岩にもたれて水を眺める士人|倚石观水的文人|倚石觀水的文人|Un sabio apoyado en una roca mira el agua|Un lettré adossé à un rocher contemple l'eau|Ein Gelehrter lehnt am Fels und schaut aufs Wasser|Nhà nho tựa đá ngắm nước
송하맹호도 => Songha maenghodo (Tiger Under a Pine)|松下猛虎図|松下猛虎图|松下猛虎圖|Songha maenghodo (Tigre bajo el pino)|Songha maenghodo (Tigre sous le pin)|Songha maenghodo (Tiger unter der Kiefer)|Tùng hạ mãnh hổ đồ
김홍도 => Kim Hong-do|金弘道|金弘道|金弘道
소나무 아래 걸어 나오는 호랑이 => A tiger striding out from under a pine|松の下から歩み出る虎|从松树下走出的老虎|從松樹下走出的老虎|Un tigre que sale caminando bajo un pino|Un tigre sortant de sous un pin|Ein Tiger schreitet unter einer Kiefer hervor|Con hổ bước ra từ dưới gốc thông
까치호랑이 => Magpie and Tiger|カササギと虎|喜鹊与老虎|喜鵲與老虎|Urraca y tigre|Pie et tigre|Elster und Tiger|Chim ác là và hổ
조선 민화 => Joseon folk painting|朝鮮民画|朝鲜民画|朝鮮民畫|Pintura popular Joseon|Peinture populaire Joseon|Joseon-Volksmalerei|Tranh dân gian Joseon
나쁜 기운은 막고 기쁜 소식을 부르는 그림 => A painting to ward off bad luck and invite good news|悪い気を防ぎ、喜ばしい知らせを呼ぶ絵|驱邪迎喜的画|驅邪迎喜的畫|Una pintura que aleja la mala suerte y atrae buenas noticias|Une peinture qui chasse le malheur et appelle les bonnes nouvelles|Ein Bild, das Unglück abwehrt und frohe Botschaften ruft|Bức tranh xua điều xấu, đón tin vui
십장생도 => Sipjangsaengdo (Ten Symbols of Longevity)|十長生図|十长生图|十長生圖|Sipjangsaengdo (Diez símbolos de longevidad)|Sipjangsaengdo (Dix symboles de longévité)|Sipjangsaengdo (Zehn Symbole des langen Lebens)|Thập trường sinh đồ
해 · 산 · 물 · 소나무 · 학 · 사슴 등 오래 사는 열 가지 => Ten long-lived things: sun · mountains · water · pine · crane · deer and more|日・山・水・松・鶴・鹿など長寿の十のもの|日 · 山 · 水 · 松 · 鹤 · 鹿等十种长寿之物|日 · 山 · 水 · 松 · 鶴 · 鹿等十種長壽之物|Diez símbolos longevos: sol · montañas · agua · pino · grulla · ciervo…|Dix éléments de longévité : soleil · montagnes · eau · pin · grue · cerf…|Zehn langlebige Dinge: Sonne · Berge · Wasser · Kiefer · Kranich · Hirsch …|Mười biểu tượng trường thọ: mặt trời · núi · nước · thông · hạc · hươu…
책가도 => Chaekgado (Bookshelf Painting)|冊架図|册架图|冊架圖|Chaekgado (Estantería de libros)|Chaekgado (Bibliothèque peinte)|Chaekgado (Bücherregal)|Sách giá đồ
책과 문방구를 쌓아 올린 책거리 그림 => A still life of stacked books and scholar's tools|本と文房具を積み上げた冊架の絵|堆满书籍与文房用品的册架画|堆滿書籍與文房用品的冊架畫|Bodegón de libros y útiles de escritura apilados|Nature morte de livres et d'objets de lettré empilés|Stillleben aus gestapelten Büchern und Schreibgeräten|Tranh tĩnh vật sách vở và văn phòng tứ bảo
초충도 => Chochungdo (Plants and Insects)|草虫図|草虫图|草蟲圖|Chochungdo (Plantas e insectos)|Chochungdo (Plantes et insectes)|Chochungdo (Pflanzen und Insekten)|Thảo trùng đồ
신사임당 (전) => attrib. Shin Saimdang|伝 申師任堂|传 申师任堂|傳 申師任堂|atrib. a Shin Saimdang|attribué à Shin Saimdang|Shin Saimdang zugeschr.|tương truyền của Shin Saimdang
풀과 벌레를 섬세하게 그린 그림 => Delicate studies of plants and insects|草と虫を繊細に描いた絵|细腻描绘草与虫的画|細膩描繪草與蟲的畫|Delicados estudios de plantas e insectos|Délicates études de plantes et d'insectes|Feine Studien von Pflanzen und Insekten|Tranh vẽ tỉ mỉ cỏ cây và côn trùng
씨름 => Ssireum (Wrestling)|シルム(相撲)|摔跤|摔跤|Ssireum (lucha)|Ssireum (lutte)|Ssireum (Ringkampf)|Đấu vật Ssireum
단원풍속도첩 => Danwon's Genre Painting Album|檀園風俗図帖|檀园风俗图帖|檀園風俗圖帖|Álbum costumbrista de Danwon|Album de scènes de genre de Danwon|Danwons Genrebild-Album|Tập tranh phong tục Danwon
구경꾼에 둘러싸인 씨름판 (보물) => A wrestling match ringed by onlookers (Treasure)|見物人に囲まれたシルムの土俵(宝物)|被观众围住的摔跤场(宝物)|被觀眾圍住的摔跤場(寶物)|Un combate de lucha rodeado de espectadores (Tesoro)|Un combat de lutte entouré de spectateurs (Trésor)|Ein Ringkampf, umringt von Zuschauern (Schatz)|Trận đấu vật giữa vòng người xem (Bảo vật)
서당 => Village School|書堂|私塾|私塾|La escuela del pueblo|L'école du village|Dorfschule|Trường làng
훈장님 앞에서 훌쩍이는 아이와 웃는 친구들 => A sniffling pupil before the teacher, friends giggling|先生の前でべそをかく子と笑う友達|在先生面前抽泣的孩子与偷笑的同学|在先生面前抽泣的孩子與偷笑的同學|Un niño lloriquea ante el maestro mientras sus amigos ríen|Un élève pleurniche devant le maître, ses camarades rient|Ein schniefender Schüler vor dem Lehrer, lachende Freunde|Cậu bé thút thít trước thầy, bạn bè cười khúc khích
무동 => Dancing Boy|舞童|舞童|舞童|El niño danzante|L'enfant danseur|Tanzender Junge|Cậu bé múa
삼현육각 장단에 맞춰 춤추는 아이 => A child dancing to a traditional six-piece band|三絃六角の拍子に合わせて踊る子|随三弦六角节拍起舞的孩子|隨三絃六角節拍起舞的孩子|Un niño baila al ritmo de una banda tradicional|Un enfant danse au rythme d'un orchestre traditionnel|Ein Kind tanzt zur traditionellen Musik|Cậu bé múa theo nhịp nhạc cổ truyền
빨래터 => At the Washing Place|洗濯場|洗衣处|洗衣處|El lavadero|Le lavoir|Am Waschplatz|Bến giặt
냇가에서 빨래하는 사람들 => People doing laundry by the stream|小川で洗濯する人々|在溪边洗衣的人们|在溪邊洗衣的人們|Gente lavando ropa en el arroyo|Des gens lavant le linge au ruisseau|Menschen waschen Wäsche am Bach|Mọi người giặt đồ bên suối
대장간 => The Smithy|鍛冶屋|铁匠铺|鐵匠鋪|La herrería|La forge|Die Schmiede|Lò rèn
쇠를 두드려 연장을 만드는 대장장이들 => Blacksmiths hammering iron into tools|鉄を打って道具を作る鍛冶職人たち|打铁制作工具的铁匠们|打鐵製作工具的鐵匠們|Herreros forjando herramientas|Des forgerons martelant le fer pour faire des outils|Schmiede hämmern Eisen zu Werkzeug|Thợ rèn đập sắt làm nông cụ
군선도 => Gunseondo (Immortals)|群仙図|群仙图|群仙圖|Gunseondo (Inmortales)|Gunseondo (Immortels)|Gunseondo (Unsterbliche)|Quần tiên đồ
바다를 건너는 신선들 (국보) => Immortals crossing the sea (National Treasure)|海を渡る仙人たち(国宝)|渡海的神仙们(国宝)|渡海的神仙們(國寶)|Inmortales cruzando el mar (Tesoro Nacional)|Des immortels traversant la mer (Trésor national)|Unsterbliche überqueren das Meer (Nationalschatz)|Các vị tiên vượt biển (Quốc bảo)
파적도 => Pajeokdo (Breaking the Silence)|破寂図|破寂图|破寂圖|Pajeokdo (Rompiendo el silencio)|Pajeokdo (Le calme rompu)|Pajeokdo (Die gestörte Stille)|Phá tịch đồ
김득신 => Kim Deuk-sin|金得臣|金得臣|金得臣
병아리를 물고 달아나는 고양이와 놀란 부부 => A cat running off with a chick and a startled couple|ひよこをくわえて逃げる猫と驚く夫婦|叼着小鸡逃跑的猫和惊慌的夫妇|叼著小雞逃跑的貓和驚慌的夫婦|Un gato huye con un pollito y una pareja se sobresalta|Un chat s'enfuit avec un poussin, un couple affolé|Eine Katze flieht mit einem Küken, ein erschrockenes Paar|Con mèo ngậm gà con bỏ chạy và đôi vợ chồng hốt hoảng
단오풍정 => Dano pungjeong (Dano Festival)|端午風情|端午风情|端午風情|Dano pungjeong (Fiesta de Dano)|Dano pungjeong (Fête de Dano)|Dano pungjeong (Dano-Fest)|Đoan ngọ phong tình
신윤복 => Shin Yun-bok|申潤福|申润福|申潤福
혜원전신첩 => Hyewon's Genre Album|蕙園伝神帖|蕙园传神帖|蕙園傳神帖|Álbum de Hyewon|Album de Hyewon|Hyewons Album|Tập tranh Hyewon
단옷날 그네 뛰고 냇가에서 쉬는 여인들 => Women swinging and resting by a stream on Dano day|端午の日にぶらんこに乗り、小川で憩う女性たち|端午节荡秋千、在溪边休憩的女子们|端午節盪鞦韆、在溪邊休憩的女子們|Mujeres columpiándose y descansando junto al arroyo en Dano|Des femmes se balancent et se reposent au ruisseau le jour de Dano|Frauen schaukeln und ruhen am Bach am Dano-Tag|Những người phụ nữ đánh đu, nghỉ bên suối ngày Đoan ngọ
월하정인 => Lovers Under the Moon|月下情人|月下情人|月下情人|Amantes bajo la luna|Amants sous la lune|Liebende im Mondschein|Tình nhân dưới trăng
달빛 아래에서 만난 두 사람 => Two people meeting by moonlight|月明かりの下で出会う二人|月光下相会的两人|月光下相會的兩人|Dos personas que se encuentran a la luz de la luna|Deux êtres réunis au clair de lune|Zwei Menschen treffen sich im Mondlicht|Hai người gặp nhau dưới ánh trăng
미인도 => Portrait of a Beauty|美人図|美人图|美人圖|Retrato de una belleza|Portrait d'une beauté|Bildnis einer Schönen|Mỹ nhân đồ
조선 여인의 단아한 모습 => The graceful figure of a Joseon woman|朝鮮の女性の端正な姿|朝鲜女子端庄的身姿|朝鮮女子端莊的身姿|La elegante figura de una mujer Joseon|La silhouette gracieuse d'une femme de Joseon|Die anmutige Gestalt einer Joseon-Frau|Dáng vẻ đoan trang của người phụ nữ Joseon
연소답청 => Spring Outing|年少踏青|年少踏青|年少踏青|Paseo primaveral|Promenade printanière|Frühlingsausflug|Du xuân
봄날 들놀이 나선 젊은이들 => Young people out on a spring picnic|春の野遊びに出かけた若者たち|春日出游踏青的年轻人|春日出遊踏青的年輕人|Jóvenes de paseo por el campo en primavera|Des jeunes en promenade printanière|Junge Leute bei einem Frühlingsausflug|Những người trẻ đi chơi xuân
주사거배 => At the Tavern|酒肆挙盃|酒肆举杯|酒肆舉杯|En la taberna|À la taverne|In der Schenke|Trong quán rượu
조선 술집의 한때 => A moment at a Joseon tavern|朝鮮の酒場のひととき|朝鲜酒馆的片刻|朝鮮酒館的片刻|Un momento en una taberna Joseon|Un instant dans une taverne de Joseon|Ein Moment in einer Joseon-Schenke|Một khoảnh khắc trong quán rượu Joseon
AI 커스텀 => AI Custom|AIカスタム|AI 定制|AI 訂製|IA personalizada|IA personnalisée|KI-Anpassung|AI tùy chỉnh
자동 무한반복 => Auto loop|自動リピート|自动循环|自動循環|Repetición automática|Lecture en boucle|Endlosschleife|Tự động lặp lại
현재 목록에 표시할 기다리는 아이가 없어요. => There are no waiting pets to show right now.|今リストに表示できる待っている子はいません。|目前没有可显示的等待中的孩子。|目前沒有可顯示的等待中的孩子。|Ahora no hay mascotas en espera para mostrar.|Aucun compagnon en attente à afficher pour le moment.|Derzeit gibt es keine wartenden Lieblinge.|Hiện chưa có bé nào đang chờ để hiển thị.
기본 추천 목록 다시 불러오기 => Reload default recommendations|おすすめリストを再読み込み|重新加载默认推荐列表|重新載入預設推薦清單|Recargar recomendaciones|Recharger les recommandations|Standardempfehlungen neu laden|Tải lại danh sách đề xuất
별빛 숲 안내 전광판 => Starlight Forest Info Billboard|星明かりの森 案内掲示板|星光森林指南电子屏|星光森林指南電子看板|Pantalla informativa del Bosque Estelar|Panneau d'information de la Forêt étoilée|Infotafel des Sternenlichtwalds|Bảng điện tử Rừng Ánh sao
별빛 숲 안내 => Starlight Forest Guide|星明かりの森 案内|星光森林指南|星光森林指南|Guía del Bosque Estelar|Guide de la Forêt étoilée|Sternenlichtwald-Info|Hướng dẫn Rừng Ánh sao
별빛 추모 자리 => Starlight memorial spot|星明かりの追悼の場|星光追思位|星光追思位|Lugar de homenaje estelar|Place de souvenir étoilée|Sternenlicht-Gedenkplatz|Chỗ tưởng niệm Ánh sao
PETSTARWAY 모든 반려동물의 별빛 숲 => PETSTARWAY Starlight Forest for every pet|PETSTARWAY すべてのペットの星明かりの森|PETSTARWAY 所有宠物的星光森林|PETSTARWAY 所有寵物的星光森林|PETSTARWAY Bosque Estelar de todas las mascotas|PETSTARWAY Forêt étoilée de tous les compagnons|PETSTARWAY Sternenlichtwald für alle Haustiere|PETSTARWAY Rừng Ánh sao của mọi thú cưng
별빛 숲에서 기억하는 날 => A day remembered in the Starlight Forest|星明かりの森で偲ぶ日|在星光森林纪念的日子|在星光森林紀念的日子|Un día para recordar en el Bosque Estelar|Un jour de souvenir dans la Forêt étoilée|Ein Gedenktag im Sternenlichtwald|Ngày tưởng nhớ ở Rừng Ánh sao
한지 그라데이션 => Hanji gradient|韓紙グラデーション|韩纸渐变|韓紙漸層|Degradado hanji|Dégradé hanji|Hanji-Verlauf|Chuyển màu giấy Hanji
별빛 후광 => Starlight halo|星明かりの後光|星光光晕|星光光暈|Halo estelar|Halo étoilé|Sternenlicht-Heiligenschein|Hào quang ánh sao
묘지 사진·촛불 놓기 => Place photo · candle at the grave|お墓に写真・ろうそくを置く|在墓前放照片·蜡烛|在墓前放照片·蠟燭|Poner foto · vela en la tumba|Déposer photo · bougie sur la tombe|Foto · Kerze ans Grab stellen|Đặt ảnh · nến trước mộ
정원으로 순간이동 => Teleport to the garden|庭園へ瞬間移動|瞬间移动到花园|瞬間移動到花園|Teletransportarse al jardín|Se téléporter au jardin|Zum Garten teleportieren|Dịch chuyển đến khu vườn
함께 추모 시작 => Start a shared memorial|一緒に追悼を始める|开始共同追思|開始共同追思|Iniciar homenaje conjunto|Lancer un hommage commun|Gemeinsames Gedenken starten|Bắt đầu tưởng niệm cùng nhau
답장 포옹 보내기 => Send a hug back|ハグを返す|回赠拥抱|回贈擁抱|Devolver el abrazo|Renvoyer un câlin|Umarmung zurücksenden|Gửi lại cái ôm
영상 재생 => Play video|動画再生|播放视频|播放影片|Reproducir vídeo|Lire la vidéo|Video abspielen|Phát video
천상 별빛 정원 => Heavenly Starlight Garden|天上の星明かり庭園|天上星光花园|天上星光花園|Jardín celestial estelar|Jardin céleste étoilé|Himmlischer Sternengarten|Vườn Ánh sao thiên thượng
기억하는 아이들 => Pets we remember|偲ぶ子たち|怀念的孩子们|懷念的孩子們|Mascotas que recordamos|Compagnons dont on se souvient|Lieblinge, an die wir denken|Những bé được tưởng nhớ
내 아이 => My pet|うちの子|我的宝贝|我的寶貝|Mi mascota|Mon compagnon|Mein Liebling|Bé của tôi
내 아이 만나러 가기 => Go meet my pet|うちの子に会いに行く|去见我的宝贝|去見我的寶貝|Ir a ver a mi mascota|Aller voir mon compagnon|Meinen Liebling besuchen|Đi gặp bé của tôi
2층 등대 별빛 서고 => 2F Starlight Lighthouse Library|2階 灯台の星明かり書庫|2层 灯塔星光书库|2樓 燈塔星光書庫|P2 Biblioteca del Faro Estelar|2e Bibliothèque du Phare étoilé|2. OG Leuchtturmbibliothek|Tầng 2 Thư viện Hải đăng Ánh sao
예시로 등록된 자리예요 => This is a sample spot|サンプルとして登録された場所です|这是示例登记的位置|這是示例登記的位置|Este es un lugar de ejemplo|Ceci est une place d'exemple|Dies ist ein Beispielplatz|Đây là chỗ mẫu
노을 바다가 보이는 서가 자리예요 => A shelf spot with a view of the sunset sea|夕焼けの海が見える書架の場所です|这是能看到晚霞海景的书架位置|這是能看到晚霞海景的書架位置|Un lugar en la estantería con vista al mar del atardecer|Une place d'étagère face à la mer au couchant|Ein Regalplatz mit Blick aufs Abendmeer|Chỗ trên kệ nhìn ra biển hoàng hôn
주문 내용을 확인했으며 이용약관·개인정보 처리방침·환불 규정에 동의합니다. (1개월 단건 이용권, 자동결제 없음) => I have reviewed the order and agree to the Terms of Service · Privacy Policy · Refund Policy. (1-month single pass, no auto-renewal)|注文内容を確認し、利用規約・個人情報処理方針・返金規定に同意します。(1か月単発利用券、自動決済なし)|我已确认订单内容，并同意服务条款·隐私政策·退款规定。(1个月单次使用券，无自动续费)|我已確認訂單內容，並同意服務條款·隱私權政策·退款規定。(1個月單次使用券，無自動續費)|He revisado el pedido y acepto los Términos · Privacidad · Reembolsos. (Pase de 1 mes, sin renovación automática)|J'ai vérifié la commande et j'accepte les CGU · la politique de confidentialité · les conditions de remboursement. (Pass 1 mois, sans renouvellement)|Ich habe die Bestellung geprüft und stimme AGB · Datenschutz · Rückerstattung zu. (1-Monats-Pass, keine automatische Verlängerung)|Tôi đã kiểm tra đơn hàng và đồng ý Điều khoản · Chính sách quyền riêng tư · Chính sách hoàn tiền. (Vé 1 tháng, không tự gia hạn)
예) 코코 => e.g. Coco|例)ココ|例：可可|例：可可|p. ej. Coco|ex. Coco|z. B. Coco|VD: Coco
PetStarWay 노을 언덕 => PetStarWay Sunset Hill|PetStarWay 夕焼けの丘|PetStarWay 晚霞山丘|PetStarWay 晚霞山丘|PetStarWay Colina del Atardecer|PetStarWay Colline du couchant|PetStarWay Sonnenuntergangshügel|PetStarWay Đồi Hoàng hôn
죽은 반려동물 만나는 공간 => A place to meet pets who have passed|亡くなったペットに会える場所|与离世宠物相见的空间|與離世寵物相見的空間|Un lugar para reencontrar a las mascotas que se fueron|Un lieu pour retrouver nos compagnons disparus|Ein Ort, um verstorbene Haustiere wiederzusehen|Nơi gặp lại thú cưng đã mất
무지개다리 너머, 그리운 아이를 다시 만나는 곳 => Beyond the Rainbow Bridge, where you meet your beloved again|虹の橋の向こう、恋しいあの子にまた会える場所|在彩虹桥的另一端，与思念的孩子重逢|在彩虹橋的另一端，與思念的孩子重逢|Más allá del Puente Arcoíris, donde vuelves a ver a quien extrañas|Au-delà du Pont de l'arc-en-ciel, là où l'on retrouve ceux qui nous manquent|Jenseits der Regenbogenbrücke, wo du deinen Liebling wiedersiehst|Bên kia Cầu Vồng, nơi gặp lại bé yêu thương nhớ
무지개다리를 건넌 아이가 기다리는 노을 언덕 => Sunset Hill, where your pet who crossed the Rainbow Bridge waits|虹の橋を渡ったあの子が待つ夕焼けの丘|跨过彩虹桥的孩子正在等候的晚霞山丘|跨過彩虹橋的孩子正在等候的晚霞山丘|La Colina del Atardecer, donde te espera quien cruzó el Puente Arcoíris|La Colline du couchant, où vous attend celui qui a franchi le Pont de l'arc-en-ciel|Der Sonnenuntergangshügel, wo dein Liebling hinter der Regenbogenbrücke wartet|Đồi Hoàng hôn, nơi bé đã qua Cầu Vồng đang chờ
보고 싶던 그 모습 그대로, 다시 달려와요 => Just as you remember, they come running back|会いたかったあの姿のまま、また駆け寄ってきます|还是你想念的模样，再次向你奔来|還是你想念的模樣，再次向你奔來|Tal como lo recuerdas, vuelve corriendo hacia ti|Tel que vous vous en souvenez, il revient en courant|Genau so, wie du ihn vermisst, kommt er wieder angerannt|Vẫn dáng hình thương nhớ ấy, bé lại chạy đến bên bạn
못다 한 인사, 이제는 꼭 안아주세요 => The goodbye left unsaid. Hold them close now|伝えきれなかった挨拶、今度こそぎゅっと抱きしめて|没来得及说的道别，这次请紧紧拥抱|沒來得及說的道別，這次請緊緊擁抱|La despedida pendiente: ahora abrázalo fuerte|L'adieu jamais dit : serrez-le fort maintenant|Der unausgesprochene Abschied: Nimm ihn jetzt fest in den Arm|Lời chào còn dang dở, giờ hãy ôm bé thật chặt
함께 걷던 산책길을 한 번 더 => One more walk along the path you shared|一緒に歩いた散歩道をもう一度|再走一次一起走过的散步路|再走一次一起走過的散步路|Un paseo más por el camino de siempre|Une promenade de plus sur votre chemin|Noch einmal den gemeinsamen Spazierweg gehen|Thêm một lần dạo bước trên con đường quen
강아지도, 고양이도, 모든 아이들이 기다려요 => Dogs, cats, every little one is waiting|犬も猫も、みんなが待っています|狗狗、猫咪，所有孩子都在等你|狗狗、貓咪，所有孩子都在等你|Perros, gatos, todos te esperan|Chiens, chats, tous vous attendent|Hunde, Katzen, alle warten auf dich|Cún, mèo, tất cả các bé đều đang chờ
PetStarWay 노을 언덕에서 다시 만나요 => See you again on PetStarWay Sunset Hill|PetStarWay 夕焼けの丘でまた会いましょう|在 PetStarWay 晚霞山丘再见|在 PetStarWay 晚霞山丘再見|Nos vemos en la Colina del Atardecer de PetStarWay|Retrouvons-nous sur la Colline du couchant PetStarWay|Wiedersehen auf dem PetStarWay-Sonnenuntergangshügel|Hẹn gặp lại ở Đồi Hoàng hôn PetStarWay
🐾 우리 아이 사진 1장 — 올려주시면 사진을 분석해 털색·무늬·귀·꼬리·체형을 우리 아이와 비슷하게 맞춤 제작해요 (사진은 기기 안에서만 분석되고 서버로 보내지 않아요) => 🐾 One photo of your pet: upload it and we'll analyze the coat color, markings, ears, tail and build to make a lookalike (the photo is analyzed only on your device and never sent to a server)|🐾 うちの子の写真1枚：アップロードすると毛色・模様・耳・しっぽ・体型を分析してそっくりに作ります(写真は端末内でのみ分析され、サーバーには送信されません)|🐾 上传一张宝贝的照片，我们会分析毛色、花纹、耳朵、尾巴和体型，定制出相似的模样(照片只在设备上分析，不会上传服务器)|🐾 上傳一張寶貝的照片，我們會分析毛色、花紋、耳朵、尾巴和體型，訂製出相似的模樣(照片只在裝置上分析，不會上傳伺服器)|🐾 Una foto de tu mascota: súbela y analizaremos color, manchas, orejas, cola y complexión para recrearla (la foto se analiza solo en tu dispositivo y no se envía a ningún servidor)|🐾 Une photo de votre compagnon : nous analysons pelage, motifs, oreilles, queue et silhouette pour le recréer (la photo est analysée uniquement sur votre appareil, jamais envoyée au serveur)|🐾 Ein Foto deines Lieblings: Wir analysieren Fellfarbe, Muster, Ohren, Schwanz und Statur für ein ähnliches Modell (das Foto wird nur auf deinem Gerät analysiert und nicht an einen Server gesendet)|🐾 Một ảnh của bé: tải lên để chúng tôi phân tích màu lông, hoa văn, tai, đuôi và vóc dáng nhằm tạo bé giống thật (ảnh chỉ được phân tích trên thiết bị, không gửi lên máy chủ)
사진을 분석하고 있어요… => Analyzing the photo…|写真を分析しています…|正在分析照片…|正在分析照片…|Analizando la foto…|Analyse de la photo…|Foto wird analysiert…|Đang phân tích ảnh…
분석 완료 => Analysis complete|分析完了|分析完成|分析完成|Análisis completado|Analyse terminée|Analyse abgeschlossen|Đã phân tích xong
사진을 분석하지 못했어요. 선택한 아이 모습으로 만들게요. => Couldn't analyze the photo. We'll use the look you selected.|写真を分析できませんでした。選んだ姿で作ります。|无法分析照片，将使用你选择的样子。|無法分析照片，將使用你選擇的樣子。|No pudimos analizar la foto. Usaremos el aspecto que elegiste.|Impossible d'analyser la photo. Nous utiliserons l'apparence choisie.|Foto konnte nicht analysiert werden. Wir nehmen das gewählte Aussehen.|Không phân tích được ảnh. Sẽ dùng dáng vẻ bạn đã chọn.
투톤 => Two-tone|ツートン|双色|雙色|Bicolor|Bicolore|Zweifarbig|Hai màu
안장 무늬 => Saddle|サドル模様|鞍形花纹|鞍形花紋|Silla|Selle|Sattelzeichnung|Vằn yên ngựa
얼룩 => Patches|ぶち|斑块|斑塊|Manchas|Taches|Flecken|Loang
점박이 => Spotted|斑点|斑点|斑點|Moteado|Tacheté|Getupft|Đốm
얼굴 마스크 => Face mask|顔マスク|面罩|面罩|Máscara facial|Masque facial|Gesichtsmaske|Mặt nạ
줄무늬 => Striped|しま模様|条纹|條紋|Rayado|Rayé|Gestreift|Vằn sọc
블랙탄 => Black and tan|ブラックタン|黑褐色|黑褐色|Negro y fuego|Noir et feu|Black-and-tan|Đen vện nâu
늘어진 귀 => Drop ears|垂れ耳|下垂耳|下垂耳|Orejas caídas|Oreilles tombantes|Hängeohren|Tai cụp
쫑긋 선 귀 => Erect ears|立ち耳|立耳|立耳|Orejas erguidas|Oreilles dressées|Stehohren|Tai dựng
반접힌 귀 => Semi-folded ears|半垂れ耳|半折耳|半折耳|Orejas semicaídas|Oreilles semi-tombantes|Kippohren|Tai gập nửa
긴 귀 => Long ears|長い耳|长耳|長耳|Orejas largas|Longues oreilles|Lange Ohren|Tai dài
접힌 귀 => Folded ears|折れ耳|折耳|折耳|Orejas plegadas|Oreilles pliées|Faltohren|Tai gập
고양이 귀 => Cat ears|猫耳|猫耳|貓耳|Orejas de gato|Oreilles de chat|Katzenohren|Tai mèo
천국의 문 · 이동할 층을 선택하세요 => Gate of Heaven · Choose a floor|天国の門・移動する階を選んでください|天国之门 · 请选择要前往的楼层|天國之門 · 請選擇要前往的樓層|Puerta del Cielo · Elige una planta|Porte du Paradis · Choisissez un étage|Himmelstor · Wähle eine Etage|Cổng Thiên đường · Chọn tầng muốn đến
1층~5층 모두 동일한 별빛 정원 구조이며, 각 층에 등록된 반려동물의 사진과 홀로그램이 펼쳐집니다. => Floors 1 to 5 share the same starlight garden layout, each showing the photos and holograms of the pets registered there.|1階〜5階はすべて同じ星明かりの庭園構造で、各階に登録されたペットの写真とホログラムが広がります。|1至5层都是相同的星光花园结构，各层展示登记宠物的照片与全息影像。|1至5樓都是相同的星光花園結構，各樓展示登記寵物的照片與全息影像。|Las plantas 1 a 5 tienen el mismo jardín estelar, con fotos y hologramas de las mascotas registradas en cada una.|Les étages 1 à 5 partagent le même jardin étoilé, avec photos et hologrammes des compagnons inscrits.|Etagen 1 bis 5 haben denselben Sternengarten mit Fotos und Hologrammen der dort registrierten Haustiere.|Tầng 1 đến 5 có cùng cấu trúc vườn ánh sao, mỗi tầng hiển thị ảnh và hình ba chiều của thú cưng đã đăng ký.
원하는 층을 클릭하면 기다림 없이 => Click a floor to move there|行きたい階をクリックすると待たずに|点击想去的楼层，无需等待即可|點擊想去的樓層，無需等待即可|Haz clic en una planta para ir allí|Cliquez sur un étage pour y aller|Klicke auf eine Etage, um|Nhấp vào tầng bạn muốn để
즉시 이동 => instantly|すぐに移動|立即前往|立即前往|al instante|instantanément|sofort dorthin zu wechseln|di chuyển ngay
합니다. => .|します。|。|。|.|.|.|.
천국의 문을 통해 나만의 노을 언덕(카페·전시관·무지개다리)으로 이동해요 => Go through the Gate of Heaven to your own Sunset Hill (café · gallery · Rainbow Bridge)|天国の門を通って自分だけの夕焼けの丘(カフェ・展示館・虹の橋)へ移動します|穿过天国之门前往专属晚霞山丘(咖啡馆·展馆·彩虹桥)|穿過天國之門前往專屬晚霞山丘(咖啡館·展館·彩虹橋)|Cruza la Puerta del Cielo hacia tu propia Colina del Atardecer (café · galería · Puente Arcoíris)|Passez la Porte du Paradis vers votre Colline du couchant (café · galerie · Pont de l'arc-en-ciel)|Durch das Himmelstor zu deinem eigenen Sonnenuntergangshügel (Café · Galerie · Regenbogenbrücke)|Qua Cổng Thiên đường đến Đồi Hoàng hôn của riêng bạn (quán cà phê · phòng trưng bày · Cầu Vồng)
입장하기 → => Enter →|入場する →|进入 →|進入 →|Entrar →|Entrer →|Eintreten →|Vào →
이동할 천국 정원 층 선택 => Choose a heaven garden floor|移動する天国の庭園の階を選択|选择要前往的天国花园楼层|選擇要前往的天國花園樓層|Elige una planta del jardín celestial|Choisir un étage du jardin céleste|Himmelsgarten-Etage wählen|Chọn tầng vườn thiên đường
소망아 고마웠어 => Thank you, Somang|ソマン、ありがとう|Somang，谢谢你|Somang，謝謝你|Gracias, Somang|Merci, Somang|Danke, Somang|Cảm ơn con, Somang
영원히 사랑해 => I'll love you forever|ずっと愛してる|永远爱你|永遠愛你|Te querré siempre|Je t'aimerai toujours|Ich liebe dich für immer|Mãi yêu con
고마웠어 => Thank you|ありがとう|谢谢你|謝謝你|Gracias|Merci|Danke|Cảm ơn con
사랑해 => I love you|愛してる|爱你|愛你|Te quiero|Je t'aime|Ich hab dich lieb|Yêu con
위 이미지는 수작업 제작 예시입니다. 현재 자동 생성·PG 테스트 연결 전이라 유료 제작 접수는 열지 않았습니다. => The image above is a handmade example. Paid orders aren't open yet while automatic generation and payment testing are being connected.|上の画像は手作業による制作例です。現在、自動生成・決済テストの接続前のため、有料制作の受付は開始していません。|上图为手工制作示例。目前自动生成与支付测试尚未接入，暂未开放付费制作。|上圖為手工製作示例。目前自動生成與付款測試尚未接入，暫未開放付費製作。|La imagen es un ejemplo hecho a mano. Los pedidos de pago aún no están abiertos mientras conectamos la generación automática y las pruebas de pago.|L'image ci-dessus est un exemple fait main. Les commandes payantes ne sont pas encore ouvertes, la génération automatique et les tests de paiement étant en cours.|Das Bild oben ist ein handgefertigtes Beispiel. Kostenpflichtige Aufträge sind noch nicht geöffnet, solange automatische Erstellung und Zahlungstests angebunden werden.|Hình trên là mẫu làm thủ công. Hiện chưa mở nhận đơn trả phí vì đang kết nối tạo tự động và thử thanh toán.
장난감 사진 검사 => Toy photo check|おもちゃ写真チェック|玩具照片检查|玩具照片檢查|Revisión de foto del juguete|Vérification de la photo du jouet|Spielzeugfoto-Prüfung|Kiểm tra ảnh đồ chơi
검사 전 => Not checked|チェック前|未检查|未檢查|Sin revisar|Non vérifié|Ungeprüft|Chưa kiểm tra
검사 중 => Checking|チェック中|检查中|檢查中|Revisando|Vérification…|Wird geprüft|Đang kiểm tra
검사 통과 => Passed|チェック合格|检查通过|檢查通過|Aprobada|Validée|Bestanden|Đạt
사진 교체·재촬영 필요 => Replace or retake photo|写真の差し替え・撮り直しが必要|需要更换或重拍照片|需要更換或重拍照片|Cambia o repite la foto|Remplacer ou reprendre la photo|Foto ersetzen oder neu aufnehmen|Cần thay hoặc chụp lại ảnh
선명한 사진으로 교체 필요 => Needs a sharper photo|鮮明な写真への差し替えが必要|需要更换为清晰的照片|需要更換為清晰的照片|Se necesita una foto más nítida|Photo plus nette nécessaire|Schärferes Foto nötig|Cần ảnh rõ nét hơn
검사 연결 확인 필요 => Check connection needs review|チェック接続の確認が必要|需要确认检查连接|需要確認檢查連線|Revisar la conexión|Connexion de vérification à contrôler|Prüfverbindung kontrollieren|Cần kiểm tra kết nối
이전 검사 응답 확인 필요 => Previous check result needs review|前回のチェック応答の確認が必要|需要确认上次检查结果|需要確認上次檢查結果|Revisar la respuesta anterior|Résultat précédent à contrôler|Vorheriges Prüfergebnis kontrollieren|Cần xem lại kết quả kiểm tra trước
사진 검사 AI 연결 준비 중 => Photo-check AI coming soon|写真チェックAIの接続を準備中|照片检查AI准备中|照片檢查AI準備中|IA de revisión en preparación|IA de vérification en préparation|Foto-Prüf-KI in Vorbereitung|AI kiểm tra ảnh đang được chuẩn bị
사진을 저장하면 장난감 전체가 보이는지 검사할 수 있어요. => Once you save a photo, we can check whether the whole toy is visible.|写真を保存すると、おもちゃ全体が写っているかチェックできます。|保存照片后即可检查是否拍到整个玩具。|儲存照片後即可檢查是否拍到整個玩具。|Al guardar la foto podremos revisar si se ve el juguete entero.|Une fois la photo enregistrée, nous vérifions que le jouet est entièrement visible.|Nach dem Speichern prüfen wir, ob das ganze Spielzeug zu sehen ist.|Sau khi lưu ảnh, có thể kiểm tra xem đồ chơi có hiện đầy đủ không.
사진은 저장돼 있어요. 사진 검사 AI 연결을 준비 중이며, 검사 통과나 제작 완료로 처리하지 않습니다. => Your photo is saved. The photo-check AI is being prepared, so it isn't marked as passed or completed.|写真は保存されています。写真チェックAIを準備中のため、合格や制作完了としては扱いません。|照片已保存。照片检查AI正在准备中，不会视为检查通过或制作完成。|照片已儲存。照片檢查AI正在準備中，不會視為檢查通過或製作完成。|Tu foto está guardada. La IA de revisión está en preparación, así que no se marca como aprobada ni terminada.|Votre photo est enregistrée. L'IA de vérification est en préparation : elle n'est pas marquée validée ni terminée.|Dein Foto ist gespeichert. Die Prüf-KI wird vorbereitet, daher gilt es weder als bestanden noch als fertig.|Ảnh đã được lưu. AI kiểm tra đang được chuẩn bị nên chưa tính là đạt hay hoàn tất.
확인 중 => Checking|確認中|确认中|確認中|Comprobando|Vérification|Wird geprüft|Đang xác nhận
사진 검사 => Photo check|写真チェック|照片检查|照片檢查|Revisión de foto|Vérification photo|Fotoprüfung|Kiểm tra ảnh
검사 확인 중 => Checking result|チェック確認中|正在确认检查|正在確認檢查|Comprobando revisión|Vérification en cours|Prüfung läuft|Đang xác nhận kiểm tra
검사 상태 조회 실패. 사진은 보존돼 있어요. => Couldn't load check status. Your photo is kept.|チェック状態の取得に失敗しました。写真は保存されています。|检查状态查询失败。照片已保留。|檢查狀態查詢失敗。照片已保留。|No se pudo consultar el estado. Tu foto se conserva.|Statut indisponible. Votre photo est conservée.|Prüfstatus nicht abrufbar. Dein Foto bleibt erhalten.|Không tải được trạng thái kiểm tra. Ảnh vẫn được giữ.
사진은 보존됩니다. => Your photo will be kept.|写真は保存されます。|照片会被保留。|照片會被保留。|Tu foto se conservará.|Votre photo sera conservée.|Dein Foto bleibt erhalten.|Ảnh sẽ được giữ lại.
`);

// 정원 번호 · 층 이름 (1F/2F 형식으로 통일)
for (let n = 1; n <= 10; n++) { const p = String(n).padStart(2, '0'); PALACE_KO_MAP['정원 ' + p] = [`Garden ${p}`, `庭園${p}`, `庭院${p}`, `庭院${p}`, `Jardín ${p}`, `Jardin ${p}`, `Garten ${p}`, `Vườn ${p}`]; }
for (let n = 1; n <= 5; n++) PALACE_KO_MAP[n + '층'] = [`${n}F`, `${n}階`, `${n}层`, `${n}樓`, `P${n}`, n === 1 ? '1er' : `${n}e`, `${n}. OG`, `Tầng ${n}`];

const TABLE_RULES = parseRules(String.raw`
✨ {0}(으)로 순간이동했어요. => ✨ Teleported to {0}.|✨ {0}へ瞬間移動しました。|✨ 已瞬间移动到{0}。|✨ 已瞬間移動到{0}。|✨ Te has teletransportado a {0}.|✨ Téléporté vers {0}.|✨ Zu {0} teleportiert.|✨ Đã dịch chuyển đến {0}.
✨ 지금 {0}에 있어요. => ✨ You're at {0} now.|✨ 今{0}にいます。|✨ 你现在在{0}。|✨ 你現在在{0}。|✨ Ahora estás en {0}.|✨ Vous êtes à {0}.|✨ Du bist gerade bei {0}.|✨ Bạn đang ở {0}.
별빛전과 건물을 세우고 있어요… ({#0}/{#1}) => Raising Starlight Hall and buildings… ({0}/{1})|星明かり殿と建物を建てています…({0}/{1})|正在建造星光殿和建筑…({0}/{1})|正在建造星光殿和建築…({0}/{1})|Levantando el Salón Estelar y los edificios… ({0}/{1})|Construction du Pavillon étoilé et des bâtiments… ({0}/{1})|Sternenlichthalle und Gebäude entstehen… ({0}/{1})|Đang dựng Điện Ánh sao và các tòa nhà… ({0}/{1})
프리미엄 {#0}자리 => Premium · {0} spots|プレミアム {0}区画|尊享 {0}个位置|尊享 {0}個位置|Premium · {0} lugares|Premium · {0} places|Premium · {0} Plätze|Cao cấp · {0} chỗ
{#0}자리 => {0} spots|{0}区画|{0}个位置|{0}個位置|{0} lugares|{0} places|{0} Plätze|{0} chỗ
정원 {#0} => Garden {0}|庭園{0}|庭院{0}|庭院{0}|Jardín {0}|Jardin {0}|Garten {0}|Vườn {0}
정원 {#0} · 벽 {#1} · {#2}단 {#3}열 => Garden {0} · Wall {1} · Row {2} Col {3}|庭園{0}・壁{1}・{2}段{3}列|庭院{0} · 墙{1} · 第{2}层第{3}列|庭院{0} · 牆{1} · 第{2}層第{3}列|Jardín {0} · Pared {1} · Fila {2} Col {3}|Jardin {0} · Mur {1} · Rang {2} Col {3}|Garten {0} · Wand {1} · Reihe {2} Sp {3}|Vườn {0} · Tường {1} · Hàng {2} Cột {3}
정원 {#0}까지 원형 길로 안내합니다… => Guiding you along the circular path to Garden {0}…|庭園{0}まで円形の道で案内します…|沿环形小路带你前往庭院{0}…|沿環形小路帶你前往庭院{0}…|Te guiamos por el camino circular hasta el jardín {0}…|Nous vous guidons par le chemin circulaire jusqu'au jardin {0}…|Wir führen dich auf dem Rundweg zu Garten {0}…|Đang dẫn bạn theo lối vòng đến Vườn {0}…
✨ 정원 {#0}로 순간이동했어요! => ✨ Teleported to Garden {0}!|✨ 庭園{0}へ瞬間移動しました!|✨ 已瞬间移动到庭院{0}！|✨ 已瞬間移動到庭院{0}！|✨ ¡Teletransportado al jardín {0}!|✨ Téléporté au jardin {0} !|✨ Zu Garten {0} teleportiert!|✨ Đã dịch chuyển đến Vườn {0}!
✨ {#0}층 · 별빛 벚꽃 정원으로 이동했습니다. => ✨ Moved to {0}F · Starlight Cherry Blossom Garden.|✨ {0}階・星明かりの桜庭園へ移動しました。|✨ 已前往{0}层 · 星光樱花庭院。|✨ 已前往{0}樓 · 星光櫻花庭院。|✨ Te has trasladado a P{0} · Jardín de cerezos estelar.|✨ Arrivé au {0}e · Jardin de cerisiers étoilé.|✨ Zu Etage {0} · Sternenlicht-Kirschblütengarten gewechselt.|✨ Đã đến tầng {0} · Vườn hoa anh đào Ánh sao.
✨ 자리가 등록되었습니다 ({0}) => ✨ Spot registered ({0})|✨ 場所が登録されました({0})|✨ 位置已登记({0})|✨ 位置已登記({0})|✨ Lugar registrado ({0})|✨ Place enregistrée ({0})|✨ Platz registriert ({0})|✨ Đã đăng ký chỗ ({0})
{#0}살 => {0} yrs|{0}歳|{0}岁|{0}歲|{0} años|{0} ans|{0} J.|{0} tuổi
{#0}원 => ₩{0}|{0}ウォン|{0}韩元|{0}韓元|{0} ₩|{0} ₩|{0} ₩|{0} won
{#0}회 => {0} left|残り{0}回|剩余{0}次|剩餘{0}次|quedan {0}|{0} restants|noch {0}|còn {0} lượt
밝힌 마음 {#0} => Hearts lit {0}|灯した想い {0}|点亮的心意 {0}|點亮的心意 {0}|Corazones encendidos {0}|Cœurs allumés {0}|Entzündete Herzen {0}|Tấm lòng đã thắp {0}
촛불 {#0} => Candles {0}|ろうそく {0}|烛光 {0}|燭光 {0}|Velas {0}|Bougies {0}|Kerzen {0}|Nến {0}
현재 {#0}명이 별빛 숲에 함께 머물고 있어요 => {0} people are in the Starlight Forest right now|現在{0}人が星明かりの森にいます|目前有{0}人在星光森林|目前有{0}人在星光森林|Ahora hay {0} personas en el Bosque Estelar|{0} personnes sont actuellement dans la Forêt étoilée|Gerade sind {0} Menschen im Sternenlichtwald|Hiện có {0} người đang ở Rừng Ánh sao
별빛 숲에서 {@0}의 {1}을 기억하는 날입니다. => Today we remember {0}'s {1} in the Starlight Forest.|星明かりの森で{0}の{1}を偲ぶ日です。|今天是在星光森林纪念{0}的{1}的日子。|今天是在星光森林紀念{0}的{1}的日子。|Hoy recordamos el {1} de {0} en el Bosque Estelar.|Aujourd'hui, la Forêt étoilée se souvient du {1} de {0}.|Heute gedenken wir im Sternenlichtwald {0}s {1}.|Hôm nay là ngày tưởng nhớ {1} của {0} ở Rừng Ánh sao.
따뜻한 촛불 ({0} 곁들임) => Warm candle (with {0})|温かいろうそく({0}添え)|温暖烛光(配{0})|溫暖燭光(配{0})|Vela cálida (con {0})|Bougie chaleureuse (avec {0})|Warme Kerze (mit {0})|Nến ấm áp (kèm {0})
{!0} 헌화 => {0} offering|{0}を献花|献{0}|獻{0}|Ofrenda de {0}|Offrande de {0}|{0} niederlegen|Dâng {0}
✨ 닉네임이 "{@0}"(으)로 변경되었어요. => ✨ Nickname changed to "{0}".|✨ ニックネームを「{0}」に変更しました。|✨ 昵称已改为"{0}"。|✨ 暱稱已改為「{0}」。|✨ Apodo cambiado a "{0}".|✨ Pseudo changé en « {0} ».|✨ Spitzname zu „{0}“ geändert.|✨ Đã đổi biệt danh thành "{0}".
'{@0}' 보호자님 => {0}'s guardian|「{0}」の飼い主さん|'{0}'的主人|「{0}」的飼主|Familia de '{0}'|Famille de « {0} »|Halter von '{0}'|Chủ của '{0}'
🤗 {0}께 따뜻한 포옹을 전했어요 (오늘 {#1}번째 위로) => 🤗 You sent a warm hug to {0} (comfort #{1} today)|🤗 {0}に温かいハグを送りました(今日{1}回目の慰め)|🤗 已向{0}送上温暖的拥抱(今天第{1}次安慰)|🤗 已向{0}送上溫暖的擁抱(今天第{1}次安慰)|🤗 Enviaste un abrazo cálido a {0} (consuelo n.º {1} de hoy)|🤗 Câlin chaleureux envoyé à {0} ({1}e réconfort aujourd'hui)|🤗 Du hast {0} eine warme Umarmung geschickt ({1}. Trost heute)|🤗 Đã gửi cái ôm ấm áp đến {0} (lần an ủi thứ {1} hôm nay)
{0}께 말 없는 따뜻한 포옹을 전했어요 🤗 => You gave {0} a warm, silent hug 🤗|{0}に言葉のない温かいハグを送りました 🤗|向{0}送上无声的温暖拥抱 🤗|向{0}送上無聲的溫暖擁抱 🤗|Diste a {0} un abrazo cálido y silencioso 🤗|Câlin silencieux et chaleureux envoyé à {0} 🤗|Du hast {0} still und warm umarmt 🤗|Đã trao {0} cái ôm ấm áp không lời 🤗
{@0} 보호자 => {0}'s guardian|{0}の飼い主|{0}的主人|{0}的飼主|Familia de {0}|Famille de {0}|Halter von {0}|Chủ của {0}
🤗 {@0} 님과 따뜻한 포옹 나누기 => 🤗 Share a warm hug with {0}|🤗 {0}さんと温かいハグを|🤗 与{0}分享温暖的拥抱|🤗 與{0}分享溫暖的擁抱|🤗 Compartir un abrazo con {0}|🤗 Partager un câlin avec {0}|🤗 {0} warm umarmen|🤗 Trao cái ôm ấm áp với {0}
🎵 {0} (무한반복) => 🎵 {0} (loop)|🎵 {0}(リピート)|🎵 {0}(循环)|🎵 {0}(循環)|🎵 {0} (en bucle)|🎵 {0} (en boucle)|🎵 {0} (Endlos)|🎵 {0} (lặp lại)
🎵 {#0}번 배경음악 '{1}' 재생을 시작합니다. => 🎵 Now playing BGM #{0} '{1}'.|🎵 BGM{0}番「{1}」を再生します。|🎵 开始播放第{0}首背景音乐'{1}'。|🎵 開始播放第{0}首背景音樂「{1}」。|🎵 Reproduciendo música n.º {0} '{1}'.|🎵 Lecture de la musique n° {0} « {1} ».|🎵 Hintergrundmusik Nr. {0} „{1}“ wird abgespielt.|🎵 Bắt đầu phát nhạc nền số {0} '{1}'.
🎵 '{0}'({#1}/2) 재생 켜짐 · 2곡 자동 반복 => 🎵 '{0}' ({1}/2) playing · 2 tracks on loop|🎵 「{0}」({1}/2) 再生中・2曲自動リピート|🎵 '{0}'({1}/2)播放中 · 2首自动循环|🎵 「{0}」({1}/2)播放中 · 2首自動循環|🎵 '{0}' ({1}/2) sonando · 2 pistas en bucle|🎵 « {0} » ({1}/2) en lecture · 2 titres en boucle|🎵 „{0}“ ({1}/2) läuft · 2 Titel in Schleife|🎵 Đang phát '{0}' ({1}/2) · lặp 2 bài
🎵 '{0}' 음원을 무한반복 배경음악으로 적용했어요! => 🎵 '{0}' is now the looping background music!|🎵 「{0}」をリピートBGMに設定しました!|🎵 已将'{0}'设为循环背景音乐！|🎵 已將「{0}」設為循環背景音樂！|🎵 ¡'{0}' es ahora la música de fondo en bucle!|🎵 « {0} » est désormais la musique de fond en boucle !|🎵 „{0}“ ist jetzt die Endlos-Hintergrundmusik!|🎵 Đã đặt '{0}' làm nhạc nền lặp lại!
오늘 남은 기도 {#0} / {#1}회 => Prayers left today {0} / {1}|今日の残り祈り {0} / {1}回|今日剩余祈祷 {0} / {1}次|今日剩餘祈禱 {0} / {1}次|Oraciones restantes hoy {0} / {1}|Prières restantes aujourd'hui {0} / {1}|Heute verbleibende Gebete {0} / {1}|Lượt cầu nguyện còn lại hôm nay {0} / {1}
오늘 기도 완료 ({#0} / {#1}회) => Today's prayers done ({0} / {1})|今日の祈り完了({0} / {1}回)|今日祈祷已完成({0} / {1}次)|今日祈禱已完成({0} / {1}次)|Oraciones de hoy completadas ({0} / {1})|Prières du jour terminées ({0} / {1})|Heutige Gebete erledigt ({0} / {1})|Đã cầu nguyện xong hôm nay ({0} / {1})
✨ 오늘 기도 완료 ({#0}) => ✨ Prayed today ({0})|✨ 今日の祈り完了({0})|✨ 今日已祈祷({0})|✨ 今日已祈禱({0})|✨ Oración hecha hoy ({0})|✨ Prière faite aujourd'hui ({0})|✨ Heute gebetet ({0})|✨ Đã cầu nguyện hôm nay ({0})
✨ 함께 기도하기 ({#0}) => ✨ Pray together ({0})|✨ 一緒に祈る({0})|✨ 一起祈祷({0})|✨ 一起祈禱({0})|✨ Rezar juntos ({0})|✨ Prier ensemble ({0})|✨ Gemeinsam beten ({0})|✨ Cùng cầu nguyện ({0})
함께 기도하기는 하루 {#0}번까지만 참여할 수 있어요 ✨ => You can pray together up to {0} times a day ✨|一緒に祈るは1日{0}回までです ✨|一起祈祷每天最多{0}次 ✨|一起祈禱每天最多{0}次 ✨|Puedes rezar juntos hasta {0} veces al día ✨|Vous pouvez prier ensemble jusqu'à {0} fois par jour ✨|Gemeinsam beten geht bis zu {0}-mal am Tag ✨|Mỗi ngày chỉ được cùng cầu nguyện tối đa {0} lần ✨
함께 기도하기는 하루 {#0}번까지만 가능해요. => You can pray together up to {0} times a day.|一緒に祈るは1日{0}回までです。|一起祈祷每天最多{0}次。|一起祈禱每天最多{0}次。|Puedes rezar juntos hasta {0} veces al día.|Vous pouvez prier ensemble jusqu'à {0} fois par jour.|Gemeinsam beten geht bis zu {0}-mal am Tag.|Mỗi ngày chỉ được cùng cầu nguyện tối đa {0} lần.
✨ 누군가 "{@0}" 소원등에 함께 기도했어요 => ✨ Someone prayed with the wish lantern "{0}"|✨ 誰かが「{0}」の願い灯籠に一緒に祈りました|✨ 有人为"{0}"心愿灯一起祈祷了|✨ 有人為「{0}」心願燈一起祈禱了|✨ Alguien rezó con el farol de deseos "{0}"|✨ Quelqu'un a prié avec la lanterne « {0} »|✨ Jemand hat mit der Wunschlaterne „{0}“ gebetet|✨ Có người đã cùng cầu nguyện với đèn ước "{0}"
소원등에 따뜻한 기도를 보탰어요 ✨ (오늘 남은 횟수 {#0}/{#1}회) => You added a warm prayer to the wish lantern ✨ ({0}/{1} left today)|願い灯籠に温かい祈りを添えました ✨(今日の残り{0}/{1}回)|为心愿灯添了一份温暖的祈祷 ✨(今日剩余{0}/{1}次)|為心願燈添了一份溫暖的祈禱 ✨(今日剩餘{0}/{1}次)|Añadiste una oración al farol de deseos ✨ (quedan {0}/{1} hoy)|Vous avez ajouté une prière à la lanterne ✨ (reste {0}/{1} aujourd'hui)|Du hast der Wunschlaterne ein Gebet geschenkt ✨ (heute noch {0}/{1})|Đã gửi lời cầu nguyện ấm áp vào đèn ước ✨ (còn {0}/{1} lần hôm nay)
잠시만요! 도배 방지를 위해 {#0}초 뒤에 다시 띄울 수 있어요. => Hold on! To prevent spam, you can release another in {0} seconds.|少々お待ちを!連投防止のため{0}秒後に再度飛ばせます。|请稍等！为防止刷屏，{0}秒后才能再次放飞。|請稍等！為防止洗版，{0}秒後才能再次放飛。|¡Un momento! Para evitar spam, podrás soltar otro en {0} segundos.|Un instant ! Anti-spam : vous pourrez en lâcher un autre dans {0} secondes.|Moment! Zum Spam-Schutz kannst du in {0} Sekunden wieder eine steigen lassen.|Chờ chút! Để chống spam, bạn có thể thả lại sau {0} giây.
🏮 소원등이 떠올랐어요: "{@0}" => 🏮 Your wish lantern is rising: "{0}"|🏮 願い灯籠が浮かびました：「{0}」|🏮 心愿灯升起来了："{0}"|🏮 心願燈升起來了：「{0}」|🏮 Tu farol de deseos se eleva: "{0}"|🏮 Votre lanterne s'élève : « {0} »|🏮 Deine Wunschlaterne steigt: „{0}“|🏮 Đèn ước đã bay lên: "{0}"
🏮 "{@0}" 떠오르는 중 => 🏮 "{0}" rising|🏮 「{0}」浮上中|🏮 "{0}"正在升起|🏮 「{0}」正在升起|🏮 "{0}" elevándose|🏮 « {0} » s'élève|🏮 „{0}“ steigt auf|🏮 "{0}" đang bay lên
우리 자리 누적 촛불 {#0}개 · 정원 전체 {#1}개 => Candles at our spot: {0} · Whole garden: {1}|うちの場所の累計ろうそく{0}本・庭園全体{1}本|我们位置累计烛光{0}支 · 花园共{1}支|我們位置累計燭光{0}支 · 花園共{1}支|Velas en nuestro lugar: {0} · En todo el jardín: {1}|Bougies à notre place : {0} · Jardin entier : {1}|Kerzen an unserem Platz: {0} · Im ganzen Garten: {1}|Nến tại chỗ của bé: {0} · Toàn khu vườn: {1}
✨ 지금 환하게 타오르는 중 (남은 시간 약 {#0}시간) => ✨ Burning bright now (about {0} hours left)|✨ 今明るく燃えています(残り約{0}時間)|✨ 正在明亮燃烧(剩余约{0}小时)|✨ 正在明亮燃燒(剩餘約{0}小時)|✨ Brillando ahora (quedan unas {0} horas)|✨ Brille en ce moment (environ {0} h restantes)|✨ Brennt gerade hell (noch etwa {0} Stunden)|✨ Đang cháy sáng (còn khoảng {0} giờ)
내가 설치한 촛불 · 헌화 ({#0}) => My candles · flowers ({0})|自分が置いたろうそく・献花({0})|我放置的烛光 · 献花({0})|我放置的燭光 · 獻花({0})|Mis velas · flores ({0})|Mes bougies · fleurs ({0})|Meine Kerzen · Blumen ({0})|Nến · hoa tôi đã đặt ({0})
✨ {0} 위치로 순간이동했어요. => ✨ Teleported to {0}.|✨ {0}の位置へ瞬間移動しました。|✨ 已瞬间移动到{0}的位置。|✨ 已瞬間移動到{0}的位置。|✨ Te has teletransportado a {0}.|✨ Téléporté vers {0}.|✨ Zu {0} teleportiert.|✨ Đã dịch chuyển đến {0}.
{0} 헌화를 정원에서 없앴어요. => Removed the {0} offering from the garden.|{0}の献花を庭園から片付けました。|已从花园移除{0}献花。|已從花園移除{0}獻花。|Se quitó la ofrenda de {0} del jardín.|Offrande de {0} retirée du jardin.|{0}-Blumen aus dem Garten entfernt.|Đã dọn hoa {0} khỏi khu vườn.
설치한 촛불·헌화 {#0}건을 모두 없앴어요. => Removed all {0} candles · flowers you placed.|置いたろうそく・献花{0}件をすべて片付けました。|已移除全部{0}个烛光·献花。|已移除全部{0}個燭光·獻花。|Se quitaron las {0} velas · flores que pusiste.|Les {0} bougies · fleurs déposées ont été retirées.|Alle {0} Kerzen · Blumen entfernt.|Đã dọn tất cả {0} nến · hoa đã đặt.
🕯️ 따뜻한 촛불을 밝혔어요 (오늘 {#0}번째 촛불) => 🕯️ You lit a warm candle (candle #{0} today)|🕯️ 温かいろうそくを灯しました(今日{0}本目)|🕯️ 点亮了温暖的烛光(今天第{0}支)|🕯️ 點亮了溫暖的燭光(今天第{0}支)|🕯️ Encendiste una vela (n.º {0} de hoy)|🕯️ Bougie allumée ({0}e aujourd'hui)|🕯️ Kerze angezündet (heute die {0}.)|🕯️ Đã thắp nến ấm áp (ngọn thứ {0} hôm nay)
{@0} 정원에 '{1}({2})'을 헌화했어요 => {0} You offered '{1} ({2})' in the garden|{0} 庭園に「{1}({2})」を献花しました|{0} 在花园献上了'{1}({2})'|{0} 在花園獻上了「{1}({2})」|{0} Ofreciste '{1} ({2})' en el jardín|{0} Vous avez déposé « {1} ({2}) » au jardin|{0} Du hast '{1} ({2})' im Garten niedergelegt|{0} Đã dâng '{1} ({2})' trong vườn
{@0} {1}({2})을 정원에 놓았어요. (아래 목록에서 언제든 없앨 수 있어요) => {0} Placed {1} ({2}) in the garden. (You can remove it anytime from the list below)|{0} {1}({2})を庭園に置きました。(下のリストからいつでも片付けられます)|{0} 已将{1}({2})放在花园。(可随时在下方列表移除)|{0} 已將{1}({2})放在花園。(可隨時在下方清單移除)|{0} Pusiste {1} ({2}) en el jardín. (Puedes quitarlo en la lista de abajo)|{0} {1} ({2}) déposé au jardin. (Retirez-le à tout moment dans la liste ci-dessous)|{0} {1} ({2}) in den Garten gelegt. (Jederzeit unten in der Liste entfernbar)|{0} Đã đặt {1} ({2}) trong vườn. (Có thể dọn bất cứ lúc nào ở danh sách bên dưới)
🔔 추모 알림·답방 ({#0}) => 🔔 Memorial alerts · visits ({0})|🔔 追悼通知・お返し訪問({0})|🔔 追思通知·回访({0})|🔔 追思通知·回訪({0})|🔔 Avisos · visitas ({0})|🔔 Alertes · visites ({0})|🔔 Gedenk-Hinweise · Besuche ({0})|🔔 Thông báo tưởng niệm · thăm lại ({0})
🗑️ '{@0}' 항목을 기다리는 아이 목록에서 삭제했어요. => 🗑️ Removed '{0}' from the waiting list.|🗑️ 「{0}」を待っている子リストから削除しました。|🗑️ 已从等待列表删除'{0}'。|🗑️ 已從等待清單刪除「{0}」。|🗑️ Se quitó '{0}' de la lista de espera.|🗑️ « {0} » retiré de la liste d'attente.|🗑️ '{0}' aus der Warteliste entfernt.|🗑️ Đã xóa '{0}' khỏi danh sách chờ.
✨ {@0} 님의 '{@1}' 자리로 순간이동했어요 => ✨ Teleported to {0}'s '{1}' spot|✨ {0}さんの「{1}」の場所へ瞬間移動しました|✨ 已瞬间移动到{0}的'{1}'位置|✨ 已瞬間移動到{0}的「{1}」位置|✨ Te has teletransportado al lugar de '{1}' de {0}|✨ Téléporté à la place « {1} » de {0}|✨ Zu {0}s Platz '{1}' teleportiert|✨ Đã dịch chuyển đến chỗ '{1}' của {0}
🗑️ {@0} 님의 추모 알림을 삭제했어요. => 🗑️ Deleted the memorial alert from {0}.|🗑️ {0}さんの追悼通知を削除しました。|🗑️ 已删除{0}的追思通知。|🗑️ 已刪除{0}的追思通知。|🗑️ Aviso de {0} eliminado.|🗑️ Alerte de {0} supprimée.|🗑️ Gedenk-Hinweis von {0} gelöscht.|🗑️ Đã xóa thông báo tưởng niệm của {0}.
'{@0} · {1}' 수정 중 => Editing '{0} · {1}'|「{0}・{1}」を編集中|正在编辑'{0} · {1}'|正在編輯「{0} · {1}」|Editando '{0} · {1}'|Modification de « {0} · {1} »|'{0} · {1}' wird bearbeitet|Đang sửa '{0} · {1}'
'{@0} {1}' 매년 반복 캘린더 파일(.ics)을 저장했어요 📆 => Saved a yearly repeating calendar file (.ics) for '{0} {1}' 📆|「{0} {1}」の毎年繰り返すカレンダーファイル(.ics)を保存しました 📆|已保存'{0} {1}'每年重复的日历文件(.ics) 📆|已儲存「{0} {1}」每年重複的行事曆檔案(.ics) 📆|Se guardó el calendario anual (.ics) de '{0} {1}' 📆|Fichier calendrier annuel (.ics) enregistré pour « {0} {1} » 📆|Jährliche Kalenderdatei (.ics) für '{0} {1}' gespeichert 📆|Đã lưu tệp lịch lặp hằng năm (.ics) cho '{0} {1}' 📆
{@0} (대표 보호자) => {0} (primary guardian)|{0}(代表飼い主)|{0}(主要主人)|{0}(主要飼主)|{0} (responsable principal)|{0} (responsable principal)|{0} (Haupthalter)|{0} (chủ chính)
{@0} 님의 권한을 변경했어요. => Changed {0}'s permissions.|{0}さんの権限を変更しました。|已更改{0}的权限。|已變更{0}的權限。|Se cambiaron los permisos de {0}.|Droits de {0} modifiés.|Rechte von {0} geändert.|Đã đổi quyền của {0}.
{@0} 님을 가족 목록에서 제외했어요. => Removed {0} from the family list.|{0}さんを家族リストから外しました。|已将{0}移出家人列表。|已將{0}移出家人清單。|Se quitó a {0} de la lista familiar.|{0} retiré de la liste familiale.|{0} aus der Familienliste entfernt.|Đã xóa {0} khỏi danh sách gia đình.
{@0} 님의 별빛 가족 공간 => {0}'s Starlight family space|{0}さんの星明かり家族スペース|{0}的星光家庭空间|{0}的星光家庭空間|Espacio familiar estelar de {0}|Espace familial étoilé de {0}|{0}s Sternenlicht-Familienbereich|Không gian gia đình Ánh sao của {0}
{@0}의 {1} 정보를 수정했어요 📅 => Updated {0}'s {1} info 📅|{0}の{1}情報を修正しました 📅|已修改{0}的{1}信息 📅|已修改{0}的{1}資訊 📅|Se actualizó el {1} de {0} 📅|Infos {1} de {0} modifiées 📅|{1} von {0} aktualisiert 📅|Đã sửa thông tin {1} của {0} 📅
{@0} 님을 가족 공동 관리 목록에 추가했어요 👨‍👩‍👧 => Added {0} to the family co-management list 👨‍👩‍👧|{0}さんを家族共同管理リストに追加しました 👨‍👩‍👧|已将{0}加入家人共同管理列表 👨‍👩‍👧|已將{0}加入家人共同管理清單 👨‍👩‍👧|Se añadió a {0} a la gestión familiar compartida 👨‍👩‍👧|{0} ajouté à la gestion familiale partagée 👨‍👩‍👧|{0} zur gemeinsamen Familienverwaltung hinzugefügt 👨‍👩‍👧|Đã thêm {0} vào danh sách cùng quản lý 👨‍👩‍👧
{@0} 님이 별빛 숲 가족 공동 관리에 초대했어요. => {0} invited you to co-manage in the Starlight Forest.|{0}さんが星明かりの森の家族共同管理に招待しました。|{0}邀请你共同管理星光森林家庭空间。|{0}邀請你共同管理星光森林家庭空間。|{0} te invitó a la gestión familiar del Bosque Estelar.|{0} vous a invité à la gestion familiale de la Forêt étoilée.|{0} hat dich zur gemeinsamen Familienverwaltung im Sternenlichtwald eingeladen.|{0} đã mời bạn cùng quản lý gia đình ở Rừng Ánh sao.
{@0} 님의 가족 공간에 함께 참여했어요 👨‍👩‍👧 => You joined {0}'s family space 👨‍👩‍👧|{0}さんの家族スペースに参加しました 👨‍👩‍👧|已加入{0}的家庭空间 👨‍👩‍👧|已加入{0}的家庭空間 👨‍👩‍👧|Te uniste al espacio familiar de {0} 👨‍👩‍👧|Vous avez rejoint l'espace familial de {0} 👨‍👩‍👧|Du bist {0}s Familienbereich beigetreten 👨‍👩‍👧|Đã tham gia không gian gia đình của {0} 👨‍👩‍👧
✨ '{@0}'의 공유된 별빛 숲 추모 카드가 열렸어요. => ✨ Opened the shared Starlight Forest memorial card for '{0}'.|✨ 「{0}」の共有された星明かりの森追悼カードが開きました。|✨ 已打开'{0}'分享的星光森林追思卡。|✨ 已開啟「{0}」分享的星光森林追思卡。|✨ Se abrió la tarjeta conmemorativa compartida de '{0}'.|✨ Carte souvenir partagée de « {0} » ouverte.|✨ Geteilte Gedenkkarte von '{0}' geöffnet.|✨ Đã mở thiệp tưởng niệm Rừng Ánh sao được chia sẻ của '{0}'.
{@0} 님 => {0}|{0} さん|{0}|{0}|{0}|{0}|{0}|{0}
🚶 '{@0}' 자리로 답방 가기 => 🚶 Visit '{0}' back|🚶 「{0}」の場所へお返し訪問|🚶 回访'{0}'的位置|🚶 回訪「{0}」的位置|🚶 Devolver la visita a '{0}'|🚶 Rendre visite à « {0} »|🚶 '{0}' einen Gegenbesuch abstatten|🚶 Thăm lại chỗ của '{0}'
✦ {0} '{1}' 말풍선이 열렸어요. '자세히 보기'를 누르면 화면이 그대로 확대됩니다. => ✦ {0} '{1}' bubble opened. Tap 'View details' to zoom in.|✦ {0}「{1}」の吹き出しが開きました。「詳しく見る」を押すと画面が拡大されます。|✦ {0}'{1}'的气泡已打开。点击"查看详情"即可放大画面。|✦ {0}「{1}」的氣泡已開啟。點擊「查看詳情」即可放大畫面。|✦ Se abrió el globo {0} '{1}'. Toca 'Ver detalles' para ampliar.|✦ Bulle {0} « {1} » ouverte. Touchez « Voir les détails » pour zoomer.|✦ Sprechblase {0} '{1}' geöffnet. Tippe auf „Details“, um zu vergrößern.|✦ Đã mở bong bóng {0} '{1}'. Chạm "Xem chi tiết" để phóng to.
{#0}층에 등록된 소중한 아이의 자리입니다. => A precious pet's spot registered on floor {0}.|{0}階に登録された大切な子の場所です。|这是登记在{0}层的珍贵宝贝的位置。|這是登記在{0}樓的珍貴寶貝的位置。|Lugar de una mascota querida registrada en la planta {0}.|Place d'un compagnon chéri inscrit au {0}e étage.|Platz eines geliebten Haustiers auf Etage {0}.|Chỗ của bé yêu đã đăng ký ở tầng {0}.
{0}의 빈자리입니다. 이 층에 아이의 사진과 이름을 등록할 수 있습니다. => An empty spot in {0}. You can register your pet's photo and name on this floor.|{0}の空き区画です。この階にうちの子の写真と名前を登録できます。|这是{0}的空位。可以在本层登记宝贝的照片和名字。|這是{0}的空位。可以在本樓登記寶貝的照片和名字。|Lugar libre en {0}. Puedes registrar la foto y el nombre de tu mascota en esta planta.|Place libre dans {0}. Vous pouvez inscrire la photo et le nom de votre compagnon à cet étage.|Freier Platz in {0}. Auf dieser Etage kannst du Foto und Namen deines Lieblings eintragen.|Chỗ trống ở {0}. Bạn có thể đăng ký ảnh và tên của bé ở tầng này.
{@0}(내 아이) => {0} (my pet)|{0}(うちの子)|{0}(我的宝贝)|{0}(我的寶貝)|{0} (mi mascota)|{0} (mon compagnon)|{0} (mein Liebling)|{0} (bé của tôi)
✨ 천국의 문을 통해 [{0}]으로 즉시 이동했어요! => ✨ Moved instantly to [{0}] through the Gate of Heaven!|✨ 天国の門を通って[{0}]へすぐに移動しました!|✨ 已通过天国之门立即前往[{0}]！|✨ 已透過天國之門立即前往[{0}]！|✨ ¡Te has trasladado al instante a [{0}] por la Puerta del Cielo!|✨ Téléporté vers [{0}] par la Porte du Paradis !|✨ Durch das Himmelstor sofort nach [{0}] gewechselt!|✨ Đã đến ngay [{0}] qua Cổng Thiên đường!
{@0}의 추억 사진 {#1} => {0}'s memory photo {1}|{0}の思い出写真 {1}|{0}的回忆照片 {1}|{0}的回憶照片 {1}|Foto de recuerdo {1} de {0}|Photo souvenir {1} de {0}|Erinnerungsfoto {1} von {0}|Ảnh kỷ niệm {1} của {0}
{@0}의 추억 사진 => {0}'s memory photos|{0}の思い出写真|{0}的回忆照片|{0}的回憶照片|Fotos de recuerdo de {0}|Photos souvenirs de {0}|Erinnerungsfotos von {0}|Ảnh kỷ niệm của {0}
{@0}와 함께한 소중한 순간 => Precious moments with {0}|{0}と過ごした大切な瞬間|与{0}共度的珍贵时光|與{0}共度的珍貴時光|Momentos preciosos con {0}|Précieux moments avec {0}|Kostbare Momente mit {0}|Khoảnh khắc quý giá bên {0}
{@0}의 대표 사진 => {0}'s main photo|{0}の代表写真|{0}的代表照片|{0}的代表照片|Foto principal de {0}|Photo principale de {0}|Hauptfoto von {0}|Ảnh đại diện của {0}
✨ '{@0}'의 정원 {#1}로 순간이동했어요! => ✨ Teleported to Garden {1} of '{0}'!|✨ 「{0}」の庭園{1}へ瞬間移動しました!|✨ 已瞬间移动到'{0}'的庭院{1}！|✨ 已瞬間移動到「{0}」的庭院{1}！|✨ ¡Teletransportado al jardín {1} de '{0}'!|✨ Téléporté au jardin {1} de « {0} » !|✨ Zu Garten {1} von '{0}' teleportiert!|✨ Đã dịch chuyển đến Vườn {1} của '{0}'!
🤗 '{@0}'님이 따뜻한 포옹을 보냈어요! => 🤗 '{0}' sent you a warm hug!|🤗 「{0}」さんが温かいハグを送りました!|🤗 '{0}'送来了温暖的拥抱！|🤗 「{0}」送來了溫暖的擁抱！|🤗 ¡'{0}' te envió un abrazo cálido!|🤗 « {0} » vous a envoyé un câlin !|🤗 '{0}' hat dir eine warme Umarmung geschickt!|🤗 '{0}' đã gửi bạn cái ôm ấm áp!
🤗 '{@0}'님과 따뜻한 포옹을 나누었어요! => 🤗 You shared a warm hug with '{0}'!|🤗 「{0}」さんと温かいハグを交わしました!|🤗 与'{0}'分享了温暖的拥抱！|🤗 與「{0}」分享了溫暖的擁抱！|🤗 ¡Compartiste un abrazo con '{0}'!|🤗 Câlin partagé avec « {0} » !|🤗 Du hast '{0}' warm umarmt!|🤗 Đã trao cái ôm ấm áp với '{0}'!
🕯️ {@0}와(과) 함께한 순간 · {1} => 🕯️ Moments with {0} · {1}|🕯️ {0}と過ごした瞬間・{1}|🕯️ 与{0}共度的时刻 · {1}|🕯️ 與{0}共度的時刻 · {1}|🕯️ Momentos con {0} · {1}|🕯️ Moments avec {0} · {1}|🕯️ Momente mit {0} · {1}|🕯️ Khoảnh khắc bên {0} · {1}
{@0}님 진행 · {1} · 함께하는 보호자 {#2}명 => Hosted by {0} · {1} · {2} guardians joining|{0}さん進行・{1}・参加する飼い主{2}人|{0}主持 · {1} · 参与主人{2}人|{0}主持 · {1} · 參與飼主{2}人|Organiza {0} · {1} · {2} familias|Animé par {0} · {1} · {2} participants|Gastgeber {0} · {1} · {2} Teilnehmende|{0} chủ trì · {1} · {2} người tham gia
'{@0}' 공동 추모 알림 예약을 해제했어요. => Canceled the shared memorial reminder for '{0}'.|「{0}」の合同追悼通知の予約を解除しました。|已取消'{0}'共同追思提醒。|已取消「{0}」共同追思提醒。|Se canceló el aviso del homenaje conjunto de '{0}'.|Rappel de l'hommage commun pour « {0} » annulé.|Erinnerung an das gemeinsame Gedenken für '{0}' aufgehoben.|Đã hủy nhắc lịch tưởng niệm chung cho '{0}'.
🔔 '{@0}' 공동 추모 시작 알림을 예약했어요! => 🔔 Reminder set for when the shared memorial for '{0}' starts!|🔔 「{0}」の合同追悼開始通知を予約しました!|🔔 已预约'{0}'共同追思开始提醒！|🔔 已預約「{0}」共同追思開始提醒！|🔔 ¡Aviso programado para el homenaje conjunto de '{0}'!|🔔 Rappel programmé pour l'hommage commun de « {0} » !|🔔 Erinnerung für den Start des gemeinsamen Gedenkens an '{0}' gesetzt!|🔔 Đã đặt nhắc khi buổi tưởng niệm chung cho '{0}' bắt đầu!
{@0}님과 함께하는 '{@1}' 공동 추모 공간입니다. => A shared memorial space for '{1}' with {0}.|{0}さんと一緒の「{1}」合同追悼スペースです。|这是与{0}一起的'{1}'共同追思空间。|這是與{0}一起的「{1}」共同追思空間。|Espacio de homenaje conjunto para '{1}' con {0}.|Espace d'hommage commun pour « {1} » avec {0}.|Gemeinsamer Gedenkraum für '{1}' mit {0}.|Không gian tưởng niệm chung cho '{1}' cùng {0}.
🕯️ 이 묘지에 켜진 촛불 {#0}개 => 🕯️ {0} candles lit at this grave|🕯️ このお墓に灯ったろうそく{0}本|🕯️ 此墓前点亮的烛光{0}支|🕯️ 此墓前點亮的燭光{0}支|🕯️ {0} velas encendidas en esta tumba|🕯️ {0} bougies allumées sur cette tombe|🕯️ {0} Kerzen brennen an diesem Grab|🕯️ {0} ngọn nến đã thắp tại mộ này
🕯️ {@0}의 추모 공간 => 🕯️ {0}'s memorial space|🕯️ {0}の追悼スペース|🕯️ {0}的追思空间|🕯️ {0}的追思空間|🕯️ Espacio conmemorativo de {0}|🕯️ Espace souvenir de {0}|🕯️ Gedenkraum für {0}|🕯️ Không gian tưởng niệm {0}
🕯️ '{@0}' 묘지 제단에 {@1} {2}과 촛불을 놓았어요 => 🕯️ You placed {1} {2} and a candle at the grave altar of '{0}'|🕯️ 「{0}」のお墓の祭壇に{1} {2}とろうそくを供えました|🕯️ 已在'{0}'墓前祭坛放上{1} {2}和蜡烛|🕯️ 已在「{0}」墓前祭壇放上{1} {2}和蠟燭|🕯️ Pusiste {1} {2} y una vela en el altar de '{0}'|🕯️ Vous avez déposé {1} {2} et une bougie sur l'autel de « {0} »|🕯️ Du hast {1} {2} und eine Kerze an den Grabaltar von '{0}' gestellt|🕯️ Đã đặt {1} {2} và nến lên bàn thờ mộ của '{0}'
'{@0}'의 추모 사진 앞에 따뜻한 촛불을 밝혔어요 🕯️ => You lit a warm candle before the memorial photo of '{0}' 🕯️|「{0}」の追悼写真の前に温かいろうそくを灯しました 🕯️|在'{0}'的追思照片前点亮了温暖烛光 🕯️|在「{0}」的追思照片前點亮了溫暖燭光 🕯️|Encendiste una vela ante la foto de '{0}' 🕯️|Bougie allumée devant la photo de « {0} » 🕯️|Kerze vor dem Gedenkfoto von '{0}' angezündet 🕯️|Đã thắp nến ấm áp trước ảnh tưởng niệm của '{0}' 🕯️
'{@0}'를 기억하며 말 없는 따뜻한 포옹을 나누었어요 => Shared a silent, warm hug remembering '{0}'|「{0}」を偲びながら言葉のない温かいハグを交わしました|怀念着'{0}'，分享了无声的温暖拥抱|懷念著「{0}」，分享了無聲的溫暖擁抱|Compartisteis un abrazo silencioso recordando a '{0}'|Câlin silencieux partagé en souvenir de « {0} »|Stille, warme Umarmung im Gedenken an '{0}'|Đã trao cái ôm không lời tưởng nhớ '{0}'
{@0}님과 {@1}님이 별빛 숲에서 포옹하는 순간을 동영상 카드로 저장할 수 있어요. => You can save the hug of {0} and {1} in the Starlight Forest as a video card.|{0}さんと{1}さんが星明かりの森でハグする瞬間を動画カードとして保存できます。|可以将{0}和{1}在星光森林拥抱的瞬间保存为视频卡片。|可以將{0}和{1}在星光森林擁抱的瞬間儲存為影片卡片。|Puedes guardar el abrazo de {0} y {1} en el Bosque Estelar como videotarjeta.|Vous pouvez enregistrer le câlin de {0} et {1} dans la Forêt étoilée en carte vidéo.|Du kannst die Umarmung von {0} und {1} im Sternenlichtwald als Videokarte speichern.|Có thể lưu khoảnh khắc {0} và {1} ôm nhau ở Rừng Ánh sao thành thiệp video.
🎬 포옹 동영상 카드 제작 중… ({#0}%) => 🎬 Making hug video card… ({0}%)|🎬 ハグ動画カード作成中…({0}%)|🎬 正在制作拥抱视频卡片…({0}%)|🎬 正在製作擁抱影片卡片…({0}%)|🎬 Creando videotarjeta del abrazo… ({0}%)|🎬 Création de la carte vidéo du câlin… ({0} %)|🎬 Umarmungs-Videokarte wird erstellt… ({0} %)|🎬 Đang tạo thiệp video cái ôm… ({0}%)
🤗 {@0}님이 '{@1}'님께 따뜻한 포옹을 전했어요 => 🤗 {0} sent a warm hug to '{1}'|🤗 {0}さんが「{1}」さんに温かいハグを送りました|🤗 {0}向'{1}'送上温暖的拥抱|🤗 {0}向「{1}」送上溫暖的擁抱|🤗 {0} envió un abrazo cálido a '{1}'|🤗 {0} a envoyé un câlin à « {1} »|🤗 {0} hat '{1}' warm umarmt|🤗 {0} đã gửi cái ôm ấm áp đến '{1}'
🕯️ {@0}님이 '{@1}' 공동 추모를 시작했어요 · 함께해 주세요! => 🕯️ {0} started a shared memorial for '{1}' · Please join!|🕯️ {0}さんが「{1}」の合同追悼を始めました・ご一緒に!|🕯️ {0}开始了'{1}'的共同追思 · 欢迎一起参与！|🕯️ {0}開始了「{1}」的共同追思 · 歡迎一起參與！|🕯️ {0} inició un homenaje conjunto a '{1}' · ¡Únete!|🕯️ {0} a lancé un hommage commun pour « {1} » · Rejoignez-nous !|🕯️ {0} hat ein gemeinsames Gedenken für '{1}' gestartet · Mach mit!|🕯️ {0} đã bắt đầu tưởng niệm chung cho '{1}' · Hãy cùng tham gia!
🕯️ '{@0}' 공동 추모가 시작되어 다른 보호자들에게 실시간 알림이 전달되었어요! => 🕯️ The shared memorial for '{0}' has started and other guardians were notified!|🕯️ 「{0}」の合同追悼が始まり、他の飼い主さんにリアルタイムで通知されました!|🕯️ '{0}'的共同追思已开始，已实时通知其他主人！|🕯️ 「{0}」的共同追思已開始，已即時通知其他飼主！|🕯️ ¡Empezó el homenaje conjunto a '{0}' y se avisó a las demás familias!|🕯️ L'hommage commun pour « {0} » a commencé, les autres familles ont été prévenues !|🕯️ Das gemeinsame Gedenken für '{0}' hat begonnen, andere wurden benachrichtigt!|🕯️ Buổi tưởng niệm chung cho '{0}' đã bắt đầu và đã báo cho những người khác!
🕯️ '{@0}' 공동 추모가 시작되었어요 · 아래 배너에서 함께하기! => 🕯️ The shared memorial for '{0}' has started · Join from the banner below!|🕯️ 「{0}」の合同追悼が始まりました・下のバナーから参加!|🕯️ '{0}'的共同追思开始了 · 点击下方横幅参与！|🕯️ 「{0}」的共同追思開始了 · 點擊下方橫幅參與！|🕯️ ¡Empezó el homenaje a '{0}' · Únete desde el banner!|🕯️ L'hommage pour « {0} » a commencé · Rejoignez-le via la bannière !|🕯️ Gedenken für '{0}' gestartet · Über das Banner unten mitmachen!|🕯️ Tưởng niệm chung cho '{0}' đã bắt đầu · Tham gia ở banner bên dưới!
🕯️ {@0}님이 '{@1}' 묘지에 촛불을 놓았어요 => 🕯️ {0} placed a candle at the grave of '{1}'|🕯️ {0}さんが「{1}」のお墓にろうそくを供えました|🕯️ {0}在'{1}'墓前放了蜡烛|🕯️ {0}在「{1}」墓前放了蠟燭|🕯️ {0} puso una vela en la tumba de '{1}'|🕯️ {0} a déposé une bougie sur la tombe de « {1} »|🕯️ {0} hat eine Kerze an das Grab von '{1}' gestellt|🕯️ {0} đã đặt nến tại mộ của '{1}'
🤗 '{@0}'님과 포옹하기 => 🤗 Hug '{0}'|🤗 「{0}」さんとハグ|🤗 与'{0}'拥抱|🤗 與「{0}」擁抱|🤗 Abrazar a '{0}'|🤗 Faire un câlin à « {0} »|🤗 '{0}' umarmen|🤗 Ôm '{0}'
🤍 함께 기억하는 마음 {#0}명 => 🤍 {0} people remembering together|🤍 一緒に偲ぶ想い {0}人|🤍 一起怀念的心意 {0}人|🤍 一起懷念的心意 {0}人|🤍 {0} personas recordando juntas|🤍 {0} personnes se souviennent ensemble|🤍 {0} Menschen gedenken gemeinsam|🤍 {0} người cùng tưởng nhớ
🤍 '{@0}'의 기일에 따뜻한 마음을 남겼어요. => 🤍 You left warm thoughts on the memorial day of '{0}'.|🤍 「{0}」の命日に温かい想いを残しました。|🤍 在'{0}'的忌日留下了温暖心意。|🤍 在「{0}」的忌日留下了溫暖心意。|🤍 Dejaste un mensaje cálido en el aniversario de '{0}'.|🤍 Vous avez laissé une pensée pour l'anniversaire de « {0} ».|🤍 Du hast zum Gedenktag von '{0}' liebe Gedanken hinterlassen.|🤍 Đã gửi tấm lòng ấm áp vào ngày giỗ của '{0}'.
'{@0}'의 추모 정원 => Memorial garden of '{0}'|「{0}」の追悼庭園|'{0}'的追思花园|「{0}」的追思花園|Jardín conmemorativo de '{0}'|Jardin du souvenir de « {0} »|Gedenkgarten von '{0}'|Vườn tưởng niệm của '{0}'
💛 위로해요 ({#0}) => 💛 Send comfort ({0})|💛 慰めます({0})|💛 安慰({0})|💛 安慰({0})|💛 Consolar ({0})|💛 Réconforter ({0})|💛 Trösten ({0})|💛 An ủi ({0})
🤍 마음 남기기 ({#0}) => 🤍 Leave a heart ({0})|🤍 想いを残す({0})|🤍 留下心意({0})|🤍 留下心意({0})|🤍 Dejar un corazón ({0})|🤍 Laisser un cœur ({0})|🤍 Herz hinterlassen ({0})|🤍 Gửi tấm lòng ({0})
{@0} ({1}) 사진 => Photo of {0} ({1})|{0}({1})の写真|{0}({1})的照片|{0}({1})的照片|Foto de {0} ({1})|Photo de {0} ({1})|Foto von {0} ({1})|Ảnh của {0} ({1})
{!0} 이동 조이스틱 => {0} movement joystick|{0} 移動ジョイスティック|{0}移动摇杆|{0}移動搖桿|Joystick {0}|Joystick {0}|{0}-Joystick|Cần điều khiển {0}
완성! "{@0}" 스타일이 만들어졌어요 => Done! The "{0}" style is ready|完成!「{0}」スタイルができました|完成！"{0}"风格已生成|完成！「{0}」風格已生成|¡Listo! El estilo "{0}" está creado|Terminé ! Le style « {0} » est prêt|Fertig! Der Stil „{0}“ ist erstellt|Hoàn tất! Đã tạo phong cách "{0}"
✨ "{@0}" 생성 완료! [즉시 적용하기]를 눌러 정원 화면에서 확인해보세요. => ✨ "{0}" created! Press [Apply now] to see it in the garden.|✨ 「{0}」生成完了![すぐに適用]を押して庭園で確認してください。|✨ "{0}"生成完毕！点击[立即应用]在花园中查看。|✨ 「{0}」生成完畢！點擊[立即套用]在花園中查看。|✨ ¡"{0}" creado! Pulsa [Aplicar ahora] para verlo en el jardín.|✨ « {0} » créé ! Appuyez sur [Appliquer] pour le voir au jardin.|✨ „{0}“ erstellt! Tippe auf [Jetzt anwenden], um es im Garten zu sehen.|✨ Đã tạo "{0}"! Nhấn [Áp dụng ngay] để xem trong vườn.
✅ "{@0}" 3D 캐릭터 · 방향키 · UI 테마가 정원에 즉시 적용되었어요! ✨ => ✅ "{0}" 3D character · joystick · UI theme applied to the garden! ✨|✅ 「{0}」の3Dキャラクター・方向キー・UIテーマが庭園に適用されました!✨|✅ "{0}"的3D角色 · 方向键 · UI主题已立即应用到花园！✨|✅ 「{0}」的3D角色 · 方向鍵 · UI主題已立即套用到花園！✨|✅ ¡Personaje 3D · joystick · tema de "{0}" aplicados al jardín! ✨|✅ Personnage 3D · joystick · thème « {0} » appliqués au jardin ! ✨|✅ 3D-Figur · Steuerkreuz · UI-Thema „{0}“ im Garten angewendet! ✨|✅ Đã áp dụng nhân vật 3D · phím điều hướng · giao diện "{0}" vào vườn! ✨
🎨 '{0}' 테마 · '{1}' 방향키가 적용되었어요. => 🎨 Applied the '{0}' theme · '{1}' joystick.|🎨 「{0}」テーマ・「{1}」方向キーを適用しました。|🎨 已应用'{0}'主题 · '{1}'方向键。|🎨 已套用「{0}」主題 · 「{1}」方向鍵。|🎨 Se aplicó el tema '{0}' · joystick '{1}'.|🎨 Thème « {0} » · joystick « {1} » appliqués.|🎨 Thema '{0}' · Steuerung '{1}' angewendet.|🎨 Đã áp dụng chủ đề '{0}' · phím '{1}'.
💳 {0} 자리 등록이 완료됐어요. (테스트 결제 · 실제 출금 없음) 별빛 기능 › 등록 자리 확인에서 볼 수 있어요. => 💳 Spot {0} registered. (Test payment · no real charge) See it in Starlight Tools › My registered spots.|💳 {0}の登録が完了しました。(テスト決済・実際の引き落としなし)星明かり機能 › 登録した場所の確認で見られます。|💳 {0}位置登记完成。(测试支付 · 不会实际扣款)可在星光功能 › 查看登记位置中查看。|💳 {0}位置登記完成。(測試付款 · 不會實際扣款)可在星光功能 › 查看登記位置中查看。|💳 Lugar {0} registrado. (Pago de prueba · sin cargo real) Míralo en Herramientas › Mis lugares.|💳 Place {0} enregistrée. (Paiement test · aucun débit réel) Voir dans Outils › Mes places.|💳 Platz {0} registriert. (Testzahlung · keine echte Abbuchung) Unter Werkzeuge › Meine Plätze.|💳 Đã đăng ký chỗ {0}. (Thanh toán thử · không trừ tiền thật) Xem tại Công cụ › Chỗ đã đăng ký.
{@0}님, 환영합니다! => Welcome, {0}!|{0}さん、ようこそ!|{0}，欢迎你！|{0}，歡迎你！|¡Te damos la bienvenida, {0}!|Bienvenue, {0} !|Willkommen, {0}!|Chào mừng {0}!
{0} 계정 연동 동의 => Agree to link your {0} account|{0}アカウント連携に同意|同意关联{0}账号|同意連結{0}帳號|Aceptar vincular la cuenta de {0}|Accepter l'association du compte {0}|Verknüpfung mit {0}-Konto zustimmen|Đồng ý liên kết tài khoản {0}
아래 버튼을 누르면 {0} 계정으로 바로 연동되며, 이메일과 비밀번호로도 로그인할 수 있습니다. => Press the button below to link your {0} account right away. You can also log in with email and password.|下のボタンを押すと{0}アカウントとすぐに連携され、メールとパスワードでもログインできます。|点击下方按钮即可立即关联{0}账号，也可以用邮箱和密码登录。|點擊下方按鈕即可立即連結{0}帳號，也可以用電子郵件和密碼登入。|Pulsa el botón de abajo para vincular tu cuenta de {0}. También puedes entrar con correo y contraseña.|Appuyez sur le bouton ci-dessous pour associer votre compte {0}. Vous pouvez aussi vous connecter par e-mail et mot de passe.|Tippe unten, um dein {0}-Konto sofort zu verknüpfen. Du kannst dich auch mit E-Mail und Passwort anmelden.|Nhấn nút bên dưới để liên kết ngay tài khoản {0}. Bạn cũng có thể đăng nhập bằng email và mật khẩu.
{0} 동의하고 계속하기 => Agree with {0} and continue|{0}で同意して続ける|同意并用{0}继续|同意並用{0}繼續|Aceptar con {0} y continuar|Accepter avec {0} et continuer|Mit {0} zustimmen und fortfahren|Đồng ý với {0} và tiếp tục
소셜 로그인을 완료하지 못했습니다. ({0}) => Couldn't complete social login. ({0})|ソーシャルログインを完了できませんでした。({0})|无法完成社交登录。({0})|無法完成社群登入。({0})|No se pudo completar el inicio con red social. ({0})|Connexion sociale impossible. ({0})|Social-Login fehlgeschlagen. ({0})|Không thể hoàn tất đăng nhập mạng xã hội. ({0})
{@0}야, 노을빛 하늘 아래 다시 만났네 => {0}, we meet again under the sunset sky|{0}、夕焼け空の下でまた会えたね|{0}，我们在晚霞下又见面了|{0}，我們在晚霞下又見面了|{0}, nos volvemos a ver bajo el cielo del atardecer|{0}, on se retrouve sous le ciel du couchant|{0}, wir sehen uns wieder unter dem Abendhimmel|{0} ơi, mình lại gặp nhau dưới bầu trời hoàng hôn
사랑해 {@0}야, 언제나 내 별빛이야 => I love you, {0}. You'll always be my starlight|大好きだよ{0}、ずっと私の星明かりだよ|我爱你，{0}，你永远是我的星光|我愛你，{0}，你永遠是我的星光|Te quiero, {0}. Siempre serás mi luz de estrella|Je t'aime, {0}. Tu seras toujours mon étoile|Ich hab dich lieb, {0}. Du bist immer mein Sternenlicht|Yêu bé lắm {0}, bé mãi là ánh sao của mình
💬 {@0}와의 AI 대화 => 💬 AI chat with {0}|💬 {0}とのAI会話|💬 与{0}的AI对话|💬 與{0}的AI對話|💬 Chat IA con {0}|💬 Discussion IA avec {0}|💬 KI-Chat mit {0}|💬 Trò chuyện AI với {0}
🐾 사진을 분석해 {@0}의 모습({1} · {2})으로 맞춤 제작했어요 => 🐾 Analyzed the photo and customized {0}'s look ({1} · {2})|🐾 写真を分析して{0}の姿({1}・{2})に合わせて作りました|🐾 已分析照片，按{0}的样子({1} · {2})定制完成|🐾 已分析照片，按{0}的樣子({1} · {2})訂製完成|🐾 Analizamos la foto y personalizamos el aspecto de {0} ({1} · {2})|🐾 Photo analysée : l'apparence de {0} a été personnalisée ({1} · {2})|🐾 Foto analysiert und das Aussehen von {0} angepasst ({1} · {2})|🐾 Đã phân tích ảnh và tạo dáng vẻ của {0} ({1} · {2})
🐾 {@0}가(이) 노을빛 풀밭 위를 신나게 뛰어놀아요! => 🐾 {0} is happily romping on the sunset meadow!|🐾 {0}が夕焼けの草原を楽しそうに駆け回っています!|🐾 {0}在晚霞草地上开心地奔跑玩耍！|🐾 {0}在晚霞草地上開心地奔跑玩耍！|🐾 ¡{0} corretea feliz por el prado al atardecer!|🐾 {0} gambade joyeusement dans la prairie au couchant !|🐾 {0} tobt fröhlich über die Abendwiese!|🐾 {0} đang vui vẻ chạy nhảy trên đồng cỏ hoàng hôn!
🤍 {@0}을(를) 따뜻하게 쓰다듬어 주었어요. 기분 좋게 꼬리를 흔드네요. => 🤍 You gently petted {0}. Look at that happy tail wag!|🤍 {0}を優しくなでてあげました。嬉しそうにしっぽを振っています。|🤍 你温柔地抚摸了{0}，它开心地摇着尾巴。|🤍 你溫柔地撫摸了{0}，牠開心地搖著尾巴。|🤍 Acariciaste a {0} con cariño. ¡Mueve la cola feliz!|🤍 Vous avez caressé {0} tendrement. Sa queue remue de joie !|🤍 Du hast {0} sanft gestreichelt. Der Schwanz wedelt vor Freude!|🤍 Bạn đã vuốt ve {0} thật dịu dàng. Bé vẫy đuôi vui sướng.
{@0}와(과) 함께한 따뜻한 노을빛 기억 => A warm sunset memory with {0}|{0}と過ごした温かな夕焼けの思い出|与{0}共度的温暖晚霞回忆|與{0}共度的溫暖晚霞回憶|Un cálido recuerdo al atardecer con {0}|Un doux souvenir au couchant avec {0}|Eine warme Abenderinnerung mit {0}|Kỷ niệm hoàng hôn ấm áp cùng {0}
노을 언덕에서 {@0}와(과) 함께한 포근한 시간 => Cozy time with {0} on Sunset Hill|夕焼けの丘で{0}と過ごしたぬくもりの時間|在晚霞山丘与{0}共度的温馨时光|在晚霞山丘與{0}共度的溫馨時光|Momentos acogedores con {0} en la Colina del Atardecer|Un moment douillet avec {0} sur la Colline du couchant|Gemütliche Zeit mit {0} auf dem Sonnenuntergangshügel|Khoảng thời gian ấm áp cùng {0} trên Đồi Hoàng hôn
{@0}는 주인님 목소리 들으니까 마음이 너무 따뜻해져! 오늘 나랑 여기서 실컷 놀자 🐾 => Hearing your voice makes {0}'s heart so warm! Let's play here all day today 🐾|ご主人の声を聞いたら{0}の心がぽかぽかだよ!今日はここでいっぱい遊ぼう 🐾|听到主人的声音，{0}心里好温暖！今天就在这里尽情玩吧 🐾|聽到主人的聲音，{0}心裡好溫暖！今天就在這裡盡情玩吧 🐾|¡Oír tu voz le calienta el corazón a {0}! Hoy juguemos aquí todo lo que queramos 🐾|Entendre ta voix réchauffe tant le cœur de {0} ! Jouons ici tout notre soûl aujourd'hui 🐾|Deine Stimme wärmt das Herz von {0} so sehr! Lass uns heute hier nach Herzenslust spielen 🐾|Nghe giọng chủ, lòng {0} ấm áp quá! Hôm nay mình chơi thật đã ở đây nhé 🐾
주인님! {@0} 여기 노을 언덕에서 기다리고 있었어요. 편하게 말 걸어줘요 🐾 => Hi! {0} has been waiting for you here on Sunset Hill. Talk to me anytime 🐾|ご主人!{0}はここ夕焼けの丘で待ってたよ。気軽に話しかけてね 🐾|主人！{0}一直在晚霞山丘等你哦。随时跟我说话吧 🐾|主人！{0}一直在晚霞山丘等你喔。隨時跟我說話吧 🐾|¡Hola! {0} te estaba esperando aquí en la Colina del Atardecer. Háblame cuando quieras 🐾|Coucou ! {0} t'attendait ici sur la Colline du couchant. Parle-moi quand tu veux 🐾|Hallo! {0} hat hier auf dem Sonnenuntergangshügel auf dich gewartet. Sprich mich ruhig an 🐾|Chủ ơi! {0} đã đợi ở Đồi Hoàng hôn nãy giờ. Cứ trò chuyện với mình nhé 🐾
🌙 오늘은 {@0}와(과) 여기까지. 언제든 노을 언덕에서 다시 만날 수 있어요. => 🌙 That's all with {0} for today. You can meet again on Sunset Hill anytime.|🌙 今日の{0}との時間はここまで。いつでも夕焼けの丘でまた会えます。|🌙 今天和{0}就到这里。随时可以在晚霞山丘再见。|🌙 今天和{0}就到這裡。隨時可以在晚霞山丘再見。|🌙 Por hoy, hasta aquí con {0}. Podéis volver a veros en la Colina del Atardecer cuando quieras.|🌙 C'est tout pour aujourd'hui avec {0}. Vous pourrez vous retrouver sur la Colline du couchant à tout moment.|🌙 Das war's für heute mit {0}. Ihr könnt euch jederzeit auf dem Sonnenuntergangshügel wiedersehen.|🌙 Hôm nay cùng {0} đến đây thôi. Bạn có thể gặp lại bé ở Đồi Hoàng hôn bất cứ lúc nào.
🌈 {@0}가(이) 추억 사진들과 맞춤 노래를 따라 반려동물 행성으로 출발해요. => 🌈 {0} sets off for the Pet Planet, following memory photos and a special song.|🌈 {0}が思い出の写真と特別な歌に導かれてペットの星へ出発します。|🌈 {0}随着回忆照片和专属歌曲出发前往宠物星球。|🌈 {0}隨著回憶照片和專屬歌曲出發前往寵物星球。|🌈 {0} parte hacia el Planeta de las Mascotas guiado por fotos y una canción especial.|🌈 {0} part pour la Planète des compagnons, guidé par les photos souvenirs et une chanson.|🌈 {0} reist mit Erinnerungsfotos und einem eigenen Lied zum Haustierplaneten.|🌈 {0} lên đường đến Hành tinh thú cưng theo ảnh kỷ niệm và bài hát riêng.
✨ {@0}을(를) 따뜻하게 배웅하고 별빛 숲으로 돌아왔어요. => ✨ You warmly saw {0} off and returned to the Starlight Forest.|✨ {0}を温かく見送り、星明かりの森に戻りました。|✨ 温暖地送别了{0}，回到了星光森林。|✨ 溫暖地送別了{0}，回到了星光森林。|✨ Despediste con cariño a {0} y volviste al Bosque Estelar.|✨ Vous avez dit au revoir à {0} et êtes revenu à la Forêt étoilée.|✨ Du hast {0} liebevoll verabschiedet und bist in den Sternenlichtwald zurückgekehrt.|✨ Bạn đã tiễn {0} thật ấm áp và trở về Rừng Ánh sao.
🌈 가운데 "{@0} 만나러 가는 문"으로만 들어갈 수 있어요! => 🌈 You can only enter through the middle "Gate to Meet {0}"!|🌈 真ん中の「{0}に会いに行く門」からだけ入れます!|🌈 只能从中间的"去见{0}的门"进入！|🌈 只能從中間的「去見{0}的門」進入！|🌈 ¡Solo puedes entrar por la puerta central «Puerta para ver a {0}»!|🌈 On ne peut entrer que par la porte centrale « Porte vers {0} » !|🌈 Nur durch das mittlere „Tor zu {0}“ kommst du hinein!|🌈 Chỉ có thể vào qua "Cổng gặp {0}" ở giữa!
🌈 {@0} 만나러 가는 문 => 🌈 Gate to Meet {0}|🌈 {0}に会いに行く門|🌈 去见{0}的门|🌈 去見{0}的門|🌈 Puerta para ver a {0}|🌈 Porte vers {0}|🌈 Tor zu {0}|🌈 Cổng gặp {0}
{@0}가(이) 눈물을 글썽이며 웃고 있어요. 이제 어떤 선택을 할까요? => {0} is smiling through teary eyes. What will you choose now?|{0}が涙ぐみながら笑っています。これからどうしますか?|{0}含着泪微笑着。现在要做什么选择呢？|{0}含著淚微笑著。現在要做什麼選擇呢？|{0} sonríe con lágrimas en los ojos. ¿Qué eliges ahora?|{0} sourit, les yeux humides. Que choisissez-vous maintenant ?|{0} lächelt mit Tränen in den Augen. Wie entscheidest du dich?|{0} đang mỉm cười rưng rưng nước mắt. Giờ bạn sẽ chọn gì?
반려동물 행성에서 친구들이 {@0}을(를) 마중 나와 꼬리를 흔들며 기다리고 있어요. 오늘 어떤 선택을 할까요? => On the Pet Planet, friends are waiting for {0}, wagging their tails. What will you choose today?|ペットの星で友達が{0}を迎えに来て、しっぽを振って待っています。今日はどうしますか?|宠物星球的朋友们摇着尾巴等着迎接{0}。今天要做什么选择呢？|寵物星球的朋友們搖著尾巴等著迎接{0}。今天要做什麼選擇呢？|En el Planeta de las Mascotas, sus amigos esperan a {0} moviendo la cola. ¿Qué eliges hoy?|Sur la Planète des compagnons, des amis attendent {0} en remuant la queue. Que choisissez-vous aujourd'hui ?|Auf dem Haustierplaneten warten Freunde schwanzwedelnd auf {0}. Wie entscheidest du dich heute?|Ở Hành tinh thú cưng, các bạn đang vẫy đuôi chờ đón {0}. Hôm nay bạn sẽ chọn gì?
📷 추억 {#0}/{#1} · {2} => 📷 Memory {0}/{1} · {2}|📷 思い出 {0}/{1} · {2}|📷 回忆 {0}/{1} · {2}|📷 回憶 {0}/{1} · {2}|📷 Recuerdo {0}/{1} · {2}|📷 Souvenir {0}/{1} · {2}|📷 Erinnerung {0}/{1} · {2}|📷 Kỷ niệm {0}/{1} · {2}
🌈 {@0}을(를) 친구들 곁으로 편안히 배웅했어요 => 🌈 You peacefully sent {0} off to be with friends|🌈 {0}を友達のもとへ穏やかに見送りました|🌈 已安心地送{0}到朋友们身边|🌈 已安心地送{0}到朋友們身邊|🌈 Despediste en paz a {0} para que esté con sus amigos|🌈 Vous avez accompagné {0} en paix auprès de ses amis|🌈 Du hast {0} friedlich zu den Freunden begleitet|🌈 Bạn đã bình yên tiễn {0} về bên các bạn
`);

// ── 직접 만든 규칙 (날짜·조사·서수 등) ──
const L8 = (arr, i) => arr[i] ?? arr[0];
const CUSTOM_RULES = [
  // 날짜
  [/^(\d{4})년 (\d{1,2})월 (\d{1,2})일$/, (m, i) => fmtDate(m[2], m[3], i, m[1])],
  [/^(\d{1,2})월 (\d{1,2})일$/, (m, i) => fmtDate(m[1], m[2], i)],
  [/^(\d{1,2})월 (\d{1,2})일 \((.+)\)$/, (m, i, T) => `${fmtDate(m[1], m[2], i)} (${(T && T(m[3])) ?? m[3]})`],
  [/^(\d+)세기$/, (m, i) => L8([`${ord(m[1])} c.`, `${m[1]}世紀`, `${m[1]}世纪`, `${m[1]}世紀`, `siglo ${m[1]}`, `${m[1]}e siècle`, `${m[1]}. Jh.`, `thế kỷ ${m[1]}`], i)],
  // 기억일
  [/^(\d+)주기$/, (m, i) => L8([`${ord(m[1])} memorial anniversary`, `${m[1]}周年の命日`, `${m[1]}周年忌日`, `${m[1]}週年忌日`, `${m[1]}.º aniversario`, `${m[1]}e anniversaire du départ`, `${m[1]}. Todestag`, `giỗ lần thứ ${m[1]}`], i)],
  [/^(\d+)번째 생일$/, (m, i) => L8([`${ord(m[1])} birthday`, `${m[1]}回目の誕生日`, `第${m[1]}个生日`, `第${m[1]}個生日`, `${m[1]}.º cumpleaños`, `${m[1]}e anniversaire`, `${m[1]}. Geburtstag`, `sinh nhật lần thứ ${m[1]}`], i)],
  [/^(\d+)주년$/, (m, i) => L8([`${ord(m[1])} anniversary`, `${m[1]}周年`, `${m[1]}周年`, `${m[1]}週年`, `${m[1]}.º aniversario`, `${m[1]}e anniversaire`, `${m[1]}. Jahrestag`, `kỷ niệm ${m[1]} năm`], i)],
  [/^(.+?) (\d+주기|\d+번째 생일|\d+주년)$/, (m, i, T) => `${NT(m[1], i)} ${(T && T(m[2])) ?? m[2]}`],
  [/^✨ 오늘 기억하는 날 · (.+?) \((.+)\)(?: 외 (\d+)건)?$/, (m, i, T) => { const lab = (T && T(m[2])) ?? m[2]; const more = m[3] ? L8([` +${m[3]} more`, ` ほか${m[3]}件`, ` 等${m[3]}项`, ` 等${m[3]}項`, ` y ${m[3]} más`, ` et ${m[3]} autres`, ` und ${m[3]} weitere`, ` và ${m[3]} ngày khác`], i) : ''; return L8(['✨ Remembered today', '✨ 今日偲ぶ日', '✨ 今日纪念日', '✨ 今日紀念日', '✨ Hoy recordamos', '✨ Souvenir du jour', '✨ Heute gedenken wir', '✨ Hôm nay tưởng nhớ'], i) + ` · ${NT(m[1], i)} (${lab})${more}`; }],
  [/^📅 다가오는 기억일 · (.+) \((.+?)\)$/, (m, i, T) => L8(['📅 Upcoming day', '📅 近づく記念日', '📅 即将到来的纪念日', '📅 即將到來的紀念日', '📅 Próxima fecha', '📅 Date à venir', '📅 Bald ist es so weit', '📅 Ngày sắp tới'], i) + ` · ${(T && T(m[1])) ?? NT(m[1], i)} (${(T && T(m[2])) ?? m[2]})`],
  // 월 이름이 들어가는 문장
  [/^(\d{1,2})월은 1일부터 (\d+)일까지만 입력할 수 있어요\.$/, (m, i) => L8([`${fmtMonth(m[1], 0)} only has days 1 to ${m[2]}.`, `${+m[1]}月は1日から${m[2]}日までしか入力できません。`, `${+m[1]}月只能输入1日至${m[2]}日。`, `${+m[1]}月只能輸入1日至${m[2]}日。`, `En ${fmtMonth(m[1], 4)} solo puedes poner del 1 al ${m[2]}.`, `En ${fmtMonth(m[1], 5)}, seulement du 1 au ${m[2]}.`, `Im ${fmtMonth(m[1], 6)} geht nur 1 bis ${m[2]}.`, `Tháng ${+m[1]} chỉ nhập được từ ngày 1 đến ${m[2]}.`], i)],
  [/^🕯️ (\d{1,2})월 반려동물 기일$/u, (m, i) => L8([`🕯️ Pet memorial days in ${fmtMonth(m[1], 0)}`, `🕯️ ${+m[1]}月のペットの命日`, `🕯️ ${+m[1]}月宠物忌日`, `🕯️ ${+m[1]}月寵物忌日`, `🕯️ Aniversarios de mascotas en ${fmtMonth(m[1], 4)}`, `🕯️ Anniversaires des compagnons en ${fmtMonth(m[1], 5)}`, `🕯️ Haustier-Gedenktage im ${fmtMonth(m[1], 6)}`, `🕯️ Ngày giỗ thú cưng tháng ${+m[1]}`], i)],
  [/^(\d{1,2})월의 별빛 아래서 오늘도 (.+?)을\(를\) 기억해요\.$/, (m, i) => { const n = NT(m[2], i); return L8([`Under the stars of ${fmtMonth(m[1], 0)}, we remember ${n} today too.`, `${+m[1]}月の星明かりの下で、今日も${n}を偲びます。`, `在${+m[1]}月的星光下，今天也怀念${n}。`, `在${+m[1]}月的星光下，今天也懷念${n}。`, `Bajo las estrellas de ${fmtMonth(m[1], 4)}, hoy también recordamos a ${n}.`, `Sous les étoiles de ${fmtMonth(m[1], 5)}, nous pensons encore à ${n} aujourd'hui.`, `Unter den Sternen im ${fmtMonth(m[1], 6)} denken wir auch heute an ${n}.`, `Dưới ánh sao tháng ${+m[1]}, hôm nay ta vẫn nhớ ${n}.`], i); }],
  [/^보호자님이 소중히 등록한 (\d{1,2})월 (\d{1,2})일 (.+?)의 주인공 (.+)입니다\.$/, (m, i, T) => { const d = fmtDate(m[1], m[2], i); const lab = (T && T(m[3])) ?? m[3]; const n = NT(m[4], i); return L8([`This is ${n}, whose ${lab} on ${d} was lovingly registered by their guardian.`, `飼い主さんが大切に登録した${d}の${lab}の主人公、${n}です。`, `这是主人用心登记的${d}${lab}的主角${n}。`, `這是飼主用心登記的${d}${lab}的主角${n}。`, `Es ${n}, cuyo ${lab} del ${d} registró su familia con cariño.`, `Voici ${n}, dont le ${lab} du ${d} a été inscrit avec amour.`, `Das ist ${n}, dessen ${lab} am ${d} liebevoll eingetragen wurde.`, `Đây là ${n}, nhân vật chính của ${lab} ngày ${d} được chủ đăng ký trân trọng.`], i); }],
  [/^(.+?)의 (.+?)\((\d{4})년 (\d{1,2})월 (\d{1,2})일\)이 저장되었어요 📅$/u, (m, i, T) => { const d = fmtDate(m[4], m[5], i, m[3]); const n = NT(m[1], i); const lab = (T && T(m[2])) ?? m[2]; return L8([`Saved ${n}'s ${lab} (${d}) 📅`, `${n}の${lab}(${d})を保存しました 📅`, `已保存${n}的${lab}(${d}) 📅`, `已儲存${n}的${lab}(${d}) 📅`, `Se guardó el ${lab} de ${n} (${d}) 📅`, `${lab} de ${n} enregistré (${d}) 📅`, `${lab} von ${n} gespeichert (${d}) 📅`, `Đã lưu ${lab} của ${n} (${d}) 📅`], i); }],
  // 노을 언덕 · 조사가 계산되는 문장
  [/^(.+?)(?:을|를) 만나러 가시겠습니까\? 확인을 누르면 무지개 소용돌이 너머 천국 마당으로 이동해요\.$/, (m, i) => { const n = NT(m[1], i); return L8([`Go meet ${n}? Press OK to travel beyond the rainbow swirl to the heavenly courtyard.`, `${n}に会いに行きますか?OKを押すと虹の渦の向こうの天国の庭へ移動します。`, `要去见${n}吗？点击确认即可穿过彩虹漩涡前往天国庭院。`, `要去見${n}嗎？點擊確認即可穿過彩虹漩渦前往天國庭院。`, `¿Ir a ver a ${n}? Pulsa Aceptar para cruzar el remolino arcoíris hasta el patio celestial.`, `Aller voir ${n} ? Appuyez sur OK pour passer le tourbillon arc-en-ciel jusqu'à la cour céleste.`, `${n} besuchen? Mit OK gelangst du durch den Regenbogenwirbel in den Himmelshof.`, `Đi gặp ${n} nhé? Nhấn xác nhận để vượt qua vòng xoáy cầu vồng đến sân thiên đường.`], i); }],
  [/^😢 이제 (.+?)(?:와|과) 헤어져야 할 시간입니다\. 마지막 인사를 해주세요\.$/u, (m, i) => { const n = NT(m[1], i); return L8([`😢 It's time to say goodbye to ${n}. Please share your last farewell.`, `😢 そろそろ${n}とお別れの時間です。最後の挨拶をしてください。`, `😢 现在到了和${n}告别的时候。请说最后的道别吧。`, `😢 現在到了和${n}告別的時候。請說最後的道別吧。`, `😢 Ha llegado la hora de despedirse de ${n}. Dile adiós por última vez.`, `😢 Il est temps de dire au revoir à ${n}. Faites-lui vos derniers adieux.`, `😢 Es ist Zeit, sich von ${n} zu verabschieden. Sag ein letztes Lebewohl.`, `😢 Đã đến lúc chia tay ${n}. Hãy nói lời từ biệt cuối cùng nhé.`], i); }],
  // 별빛전 층별 안내판 (3F  별빛 가족실)
  [/^(\d)F  (.+)$/, (m, i, T) => { const r = T && T(m[2]); return r == null ? null : `${m[1]}F  ${r}`; }],
  // 행각 (서행각 3칸)
  [/^(서|동)행각 (\d+)칸$/, (m, i) => `${ROMAN_SIDE[m[1]][i]} · ${bayTxt(m[2], i)}`],
  [/^(서|동) 행각 (\d+)칸 · (\d+)단 (\d+)번 자리$/, (m, i) => `${ROMAN_SIDE[m[1]][i]} · ${bayTxt(m[2], i)} · ${rowSpot(m[3], m[4], i)}`],
  // 그림 안내: 🖼️ 제목 · 작가: 설명 (서행각 3칸)
  [/^🖼️ (.+?) · (.+?): (.+) \((서|동)행각 (\d+)칸\)$/u, (m, i, T) => { const t = (s) => (T && T(s)) ?? s; return `🖼️ ${t(m[1])} · ${t(m[2])}: ${t(m[3])} (${ROMAN_SIDE[m[4]][i]} · ${bayTxt(m[5], i)})`; }],
  // 별빛전 봉안 칸: 별빛전 1층 추모홀 북쪽 벽 3칸 · 2단 4번 자리
  [/^별빛전 (.+?) (북쪽 벽|서쪽 벽|동쪽 벽|가운데 봉안장 북면|가운데 봉안장 남면) (\d+)칸 · (\d+)단 (\d+)번 자리$/, (m, i, T) => { const t = (s) => (T && T(s)) ?? s; return `${HALL[i]} · ${t(m[1])} · ${t(m[2])} · ${bayTxt(m[3], i)} · ${rowSpot(m[4], m[5], i)}`; }],
  [/^🏮 (.+) \(([^()]+)\) · (예시 사진|빈 자리)$/u, (m, i, T) => { const t = (s) => (T && T(s)) ?? s; return `🏮 ${t(m[1])} (${m[2]}) · ${t(m[3])}`; }],
  // 별빛전 + 층/장소
  [/^별빛전 (?!· )(.+)$/, (m, i, T) => { const r = T && T(m[1]); return r == null ? null : `${HALL[i]} · ${r}`; }],
  // 좌석 버튼: ○ 3단 4열
  [/^(.*?)\s*(\d+)단 (\d+)열$/, (m, i) => `${m[1] ? m[1] + ' ' : ''}${rowCol(m[2], m[3], i)}`],
  // 앞에 이모지·기호가 붙은 문장 (끝 괄호/마침표가 잘리지 않게)
  [/^([^가-힣A-Za-z0-9("'“‘\[]+)([\s\S]*[가-힣][\s\S]*)$/u, (m, i, T) => { const r = T && T(m[2]); return r == null ? null : m[1] + r; }],
  [/^나이: (\d+)살$/, (m, i) => L8([`Age: ${m[1]}`, `年齢：${m[1]}歳`, `年龄：${m[1]}岁`, `年齡：${m[1]}歲`, `Edad: ${m[1]} años`, `Âge : ${m[1]} ans`, `Alter: ${m[1]} J.`, `Tuổi: ${m[1]}`], i)],
];

export const PALACE_RULES = [...TABLE_RULES, ...CUSTOM_RULES];
