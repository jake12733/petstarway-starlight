// 테마3 별빛 궁궐 · 체험 묶음 (2026-12-22, 김민찬 대표 지시: 추모관 사이사이에 다시 찾아오고 싶게 만드는 체험)
// 근거: 719S 조사 '조사_궁궐_등대.md' 1장 추천 TOP3. exp-kit.js 는 고치지 않고 가져다 씀(물 위 등불 · 큰 종).
//   1. 연꽃등 띄우기 (연못 서쪽 물가)   이름을 적은 연꽃등이 연못 북쪽 물길을 돎. 하루 1개, 한 번 띄운 등은 7일 동안 켜짐.
//      꺼지기 전에 다시 띄우면 불이 이어지고, 이어진 날이 7일 늘 때마다 물가 등줄의 연등이 하나씩 켜짐(7개 = 49일)
//   2. 까치밥 (정전 앞뜰 동쪽 감나무)    하루 1번 홍시 하나를 새 몫으로 남김 → 까치가 날아와 두 번 울고 감(먹지 않음, 상징만).
//      내 홍시는 7일 동안 가지에 남음. 일곱 번째마다 까치들이 잠깐 오작교를 놓음(칠석 이야기)
//   3. 33번 종 (대문 안 서쪽 종각)      보신각종 꼴(젖꼭지 없음, 띠 3줄, 쌍룡 고리, 당좌). 하루 1번. '내가 채운 33번'은 이 기기에만 저장
// 금기(조사 1장 C): 49재 의식 · 위패 · 배 태우기 흉내 없음, 개 석상 없음, 에밀레종 이야기 없음, 이름은 먹색, 숫자 4 피함, 풍등 없음, 일본식 소품 없음
// 반환: { group, update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], dispose() }. 넣는 법은 '궁궐테마_체험지점_모듈안내.md' 3절
import { createFloatLanterns, createBell, canvasTex, part, merge, rng, load, save, daily, pickLang, fill, siteMuted, disposeTree } from './exp-kit.js?v=20261222s1';
// 키트 x1 판(PR #27)에는 없는 도우미 4개는 여기 작게 둠 (어느 판 키트든 돌게)
const langFn = (li) => () => (typeof li === 'function' ? li() : li) || 0;
const sayer = (notify) => (s) => { if (s) notify(s); };
const noPick = (m) => { m.raycast = () => {}; return m; };
const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const DAY = 864e5, WEEK = 7 * DAY, LINE_W = 1.6, LINE_BACK = 0.9; // 등줄: 받침 양옆 1.6m, 받침 뒤(연못 쪽) 0.9m

// 자리 (실제 장면 blocked/surfaceAt 로 확인: 발판 · 앞 공간 막힘 0, 추모관 문 앞 6m×3m 와 안 겹침)
export const PALACE_EXP_SPOTS = {
  // 연못 가운데 (0, 6), 수면 0.06, 물 · 돌 테두리는 반지름 11.2 안. 돌다리(x 0, z 10.7~17.6)가 남쪽 65°~115° 에서 고리를 가로질러 그 부분은 비움
  lotus: { stand: { x: -12.6, z: 6, ry: -Math.PI / 2 }, cx: 0, cz: 6, rOut: 8.6, rIn: 6.2, gap: [1.134, 2.007], waterY: 0.06 },
  kkachi: { x: 14, z: -16, ry: -Math.PI / 2 }, // 정전 앞뜰 동쪽, 장독대(13.5, -10.7) 북쪽. 앞면 서쪽(마당). 정전 문(7.5, -21)에서 8.2m
  bell: { x: -16, z: 29, ry: Math.PI / 2 }, // 대문 안 서쪽. ry 는 키트 규칙: 당목 쪽(사람이 서는 쪽 = 그룹 +x)이 북쪽 마당을 봄. 대문 추모관 문(-8.5, 24.5)에서 8.7m
};
// 공용 미니맵(theme-minimap.js) extras 용: ry = 앞면(사람이 다가오는 쪽)이 보는 방향, 추모관 문과 같은 규칙(0 = +z)
export const PALACE_EXP_MAP = [
  { id: 'lotus', icon: '🏮', label: ['연꽃등 띄우기', 'Lotus lanterns', '蓮灯籠を浮かべる', '放莲花灯', '放蓮花燈', "Faroles de loto", "Lanternes lotus", "Lotuslaternen", "Thả đèn hoa sen"], x: -12.6, z: 6, ry: -Math.PI / 2 },
  { id: 'kkachi', icon: '🐦', label: ['까치밥 남기기', "Magpie's persimmon", 'カササギの柿', '留喜鹊柿', '留喜鵲柿', "El caqui de la urraca", "Le kaki de la pie", "Kaki für die Elster", "Quả hồng cho chim ác là"], x: 14, z: -16, ry: -Math.PI / 2 },
  { id: 'bell', icon: '🔔', label: ['33번 종 치기', 'Bell of 33', '33回の鐘', '敲钟33下', '敲鐘33下', "Campana de 33", "Cloche des 33 coups", "33 Glockenschläge", "Chuông 33 tiếng"], x: -16, z: 29, ry: Math.PI },
];
// 사람 막기 상자 [x0, x1, z0, z1] (세계 좌표). 장면에서 addBox(...b) 로 넣음(담장 안은 cmap 이 좌표를 바꾸지 않음)
export function palaceExpBoxes(spots = {}) {
  const S = { ...PALACE_EXP_SPOTS, ...spots }, st = S.lotus.stand, out = [];
  const box = (x, z, ry, hx, hz) => { if (Math.abs(Math.sin(ry)) > 0.5) [hx, hz] = [hz, hx]; out.push([x - hx, x + hx, z - hz, z + hz]); };
  box(st.x, st.z, st.ry, 0.6, 0.32); // 연꽃등 받침 1.1 × 0.55
  for (const u of [-LINE_W, LINE_W]) box(st.x + u * Math.cos(st.ry) - LINE_BACK * Math.sin(st.ry), st.z - u * Math.sin(st.ry) - LINE_BACK * Math.cos(st.ry), 0, 0.15, 0.15); // 등줄 기둥 2
  box(S.kkachi.x, S.kkachi.z, 0, 1.3, 1.3); // 감나무 + 돌 화단(반지름 1.15)
  box(S.bell.x, S.bell.z, 0, 1.8, 1.8); // 종각 기단 3.6 × 3.6 (키트 코드 종각: towerW 2.6 + 1)
  return out;
}

const TXT = {
  lotus: {
    ask: ["연꽃등에 적을 아이 이름이나 짧은 말 (12자까지, 비워도 돼요)", "Name or short message for your lotus lantern (up to 12 characters, optional)", "蓮灯籠に書く名前や短いことば(12文字まで・空欄でも大丈夫)", "写在莲花灯上的名字或短语(最多12个字,可留空)", "寫在蓮花燈上的名字或短語(最多12個字,可留空)", "Nombre o mensaje corto para tu farol de loto (hasta 12 caracteres, opcional)", "Nom ou court message pour votre lanterne lotus (12 caractères max, facultatif)", "Name oder kurze Botschaft für deine Lotuslaterne (bis zu 12 Zeichen, optional)", "Tên hoặc lời nhắn ngắn cho đèn hoa sen (tối đa 12 ký tự, có thể để trống)"],
    first: ["🏮 '{name}' 연꽃등이 연못 위로 천천히 떠가요. 등을 밝혀 마음을 비추는 연등은 조선 궁궐 안에도 달았던 오랜 풍습이에요. 이 등은 7일 동안 켜져 있고, 꺼지기 전에 다시 띄우면 불이 이어져요. 불이 이어진 날 {days}/49일.", "🏮 Your lotus lantern '{name}' drifts slowly across the pond. Lighting lanterns is an old Korean custom; they were hung even inside the Joseon palaces. It stays lit for 7 days, and floating another before it goes out keeps the light going. Light kept: {days}/49 days.", "🏮 「{name}」の蓮灯籠が池の上をゆっくり流れていきます。灯をともして心を照らす燃灯は、朝鮮王朝の宮殿にも掲げられた古い風習です。この灯は7日間ともり、消える前にまた浮かべると灯がつながります。つながった日数 {days}/49日。", "🏮 「{name}」莲花灯在池面上缓缓漂去。点灯照亮心意的燃灯是韩国的古老习俗,朝鲜王宫里也曾挂灯。这盏灯会亮7天,熄灭前再放一盏,灯火就能延续。已延续 {days}/49天。", "🏮 「{name}」蓮花燈在池面上緩緩漂去。點燈照亮心意的燃燈是韓國的古老習俗,朝鮮王宮裡也曾掛燈。這盞燈會亮7天,熄滅前再放一盞,燈火就能延續。已延續 {days}/49天。", "🏮 Tu farol de loto '{name}' flota despacio por el estanque. Encender faroles es una antigua costumbre coreana; se colgaban incluso dentro de los palacios Joseon. Queda encendido 7 días, y si lanzas otro antes de que se apague, la luz continúa. Luz mantenida: {days}/49 días.", "🏮 Votre lanterne lotus « {name} » dérive lentement sur l'étang. Allumer des lanternes est une ancienne coutume coréenne ; on en suspendait même dans les palais Joseon. Elle reste allumée 7 jours, et en lancer une autre avant qu'elle s'éteigne prolonge la lumière. Lumière entretenue : {days}/49 jours.", "🏮 Deine Lotuslaterne „{name}“ treibt langsam über den Teich. Laternen anzuzünden ist ein alter koreanischer Brauch; sie hingen sogar in den Joseon-Palästen. Sie leuchtet 7 Tage, und wenn du vorher eine neue schwimmen lässt, bleibt das Licht an. Licht gehalten: {days}/49 Tage.", "🏮 Đèn hoa sen '{name}' của bạn trôi chầm chậm trên mặt ao. Thắp đèn là phong tục lâu đời của Hàn Quốc, đèn từng được treo cả trong cung điện Joseon. Đèn sáng trong 7 ngày, thả đèn mới trước khi tắt thì ánh sáng được nối tiếp. Ngày giữ ánh sáng: {days}/49."],
    more: ["🏮 '{name}' 연꽃등을 띄워 불을 이었어요. 불이 이어진 날 {days}/49일. 7일이 늘 때마다 물가 등줄의 연등이 하나씩 켜져요.", "🏮 You floated '{name}' and kept the light going. Light kept: {days}/49 days. Every 7 days, one more lantern lights up on the string by the shore.", "🏮 「{name}」の蓮灯籠を浮かべて、灯をつなぎました。つながった日数 {days}/49日。7日増えるごとに、岸辺の灯籠がひとつずつともります。", "🏮 放上「{name}」莲花灯,灯火延续了。已延续 {days}/49天。每多7天,岸边灯串就多亮一盏。", "🏮 放上「{name}」蓮花燈,燈火延續了。已延續 {days}/49天。每多7天,岸邊燈串就多亮一盞。", "🏮 Lanzaste '{name}' y la luz continúa. Luz mantenida: {days}/49 días. Cada 7 días se enciende un farol más en la guirnalda de la orilla.", "🏮 Vous avez lancé « {name} » et la lumière continue. Lumière entretenue : {days}/49 jours. Tous les 7 jours, une lanterne de plus s'allume sur le cordon au bord de l'eau.", "🏮 Du hast „{name}“ schwimmen lassen, das Licht bleibt an. Licht gehalten: {days}/49 Tage. Alle 7 Tage leuchtet eine weitere Laterne an der Schnur am Ufer.", "🏮 Bạn đã thả '{name}' và nối tiếp ánh sáng. Ngày giữ ánh sáng: {days}/49. Cứ mỗi 7 ngày, thêm một chiếc đèn trên dây đèn bên bờ sáng lên."],
    full: ["🏮 '{name}' 연꽃등으로 일곱 번의 7일, 49일 동안 불을 이었어요. 물가 등줄의 연등 일곱 개가 모두 켜졌어요.", "🏮 With '{name}', you have kept the light for seven times seven days, 49 days. All seven lanterns on the string are lit.", "🏮 「{name}」で、7日を七たび、49日のあいだ灯をつなぎました。岸辺の灯籠七つがすべてともりました。", "🏮 有了「{name}」,你让灯火延续了七个七天,共49天。岸边的七盏灯全都亮了。", "🏮 有了「{name}」,你讓燈火延續了七個七天,共49天。岸邊的七盞燈全都亮了。", "🏮 Con '{name}' mantuviste la luz siete veces siete días, 49 días. Los siete faroles de la guirnalda están encendidos.", "🏮 Avec « {name} », vous avez entretenu la lumière sept fois sept jours, soit 49 jours. Les sept lanternes du cordon sont toutes allumées.", "🏮 Mit „{name}“ hast du das Licht sieben mal sieben Tage gehalten, 49 Tage. Alle sieben Laternen an der Schnur leuchten.", "🏮 Với '{name}', bạn đã giữ ánh sáng bảy lần bảy ngày, tròn 49 ngày. Cả bảy chiếc đèn trên dây đã sáng."],
    limit: ["🏮 연꽃등은 하루에 하나예요. 지금 불이 이어진 날 {days}/49일, 등은 {left}일 더 켜져 있어요. 내일 또 띄워 주세요.", "🏮 One lotus lantern a day. Light kept: {days}/49 days; your lantern stays lit {left} more days. Float another tomorrow.", "🏮 蓮灯籠は一日ひとつです。いまつながった日数 {days}/49日、灯はあと{left}日ともっています。また明日どうぞ。", "🏮 莲花灯每天一盏。目前已延续 {days}/49天,灯还会亮{left}天。明天再来放吧。", "🏮 蓮花燈每天一盞。目前已延續 {days}/49天,燈還會亮{left}天。明天再來放吧。", "🏮 Un farol de loto al día. Luz mantenida: {days}/49 días; tu farol seguirá encendido {left} días más. Lanza otro mañana.", "🏮 Une lanterne lotus par jour. Lumière entretenue : {days}/49 jours ; votre lanterne reste allumée encore {left} jours. Revenez demain.", "🏮 Eine Lotuslaterne pro Tag. Licht gehalten: {days}/49 Tage; deine Laterne leuchtet noch {left} Tage. Lass morgen eine neue schwimmen.", "🏮 Mỗi ngày một đèn hoa sen. Ngày giữ ánh sáng: {days}/49; đèn của bạn còn sáng thêm {left} ngày. Ngày mai hãy thả tiếp nhé."],
    noname: ["이름 없는", "nameless", "名前なし", "无名", "無名", "sin nombre", "sans nom", "namenlos", "không tên"],
  },
  kkachi: {
    first: ["🐦 홍시 하나를 까치밥으로 남겼어요. 감을 딸 때 꼭대기 몇 개는 새 몫으로 남겨 두던 나눔의 풍속이에요. 까치가 날아와 깍깍, 반가운 소식을 전해요. 내 홍시는 7일 동안 가지에 남아요.", "🐦 You left a ripe persimmon as kkachi-bap, the magpie's share. When picking persimmons, Koreans left a few at the treetop for the birds, a small act of sharing. A magpie flies in and calls twice: good news is coming. Your persimmon stays on the branch for 7 days.", "🐦 熟した柿をひとつ「カチバプ(カササギの分)」として残しました。柿をとるとき、てっぺんのいくつかを鳥の分として残した、分かち合いの風習です。カササギが飛んできて二度鳴きました。うれしい知らせです。あなたの柿は7日間枝に残ります。", "🐦 你留下一颗红柿当作“喜鹊饭”。韩国人摘柿子时,会把树梢的几颗留给鸟儿,这是分享的老习俗。喜鹊飞来叫了两声,是好消息要来了。你的红柿会在枝头留7天。", "🐦 你留下一顆紅柿當作「喜鵲飯」。韓國人摘柿子時,會把樹梢的幾顆留給鳥兒,這是分享的老習俗。喜鵲飛來叫了兩聲,是好消息要來了。你的紅柿會在枝頭留7天。", "🐦 Dejaste un caqui maduro como kkachi-bap, la parte de la urraca. Al cosechar caquis, los coreanos dejaban unos cuantos en la copa para los pájaros, un pequeño gesto de compartir. Una urraca llega y canta dos veces: vienen buenas noticias. Tu caqui se queda en la rama 7 días.", "🐦 Vous avez laissé un kaki mûr en kkachi-bap, la part de la pie. En cueillant les kakis, les Coréens en laissaient quelques-uns au sommet pour les oiseaux, un petit geste de partage. Une pie arrive et chante deux fois : de bonnes nouvelles approchent. Votre kaki reste sur la branche 7 jours.", "🐦 Du hast eine reife Kaki als Kkachi-bap hängen lassen, den Anteil der Elster. Bei der Ernte ließen Koreaner ein paar Früchte oben im Baum für die Vögel, eine kleine Geste des Teilens. Eine Elster fliegt herbei und ruft zweimal: Gute Nachrichten kommen. Deine Kaki bleibt 7 Tage am Zweig.", "🐦 Bạn đã để lại một quả hồng chín làm kkachi-bap, phần dành cho chim ác là. Khi hái hồng, người Hàn thường chừa vài quả trên ngọn cho chim, một nghĩa cử sẻ chia nhỏ. Chim ác là bay đến kêu hai tiếng: tin vui sắp đến. Quả hồng của bạn ở trên cành 7 ngày."],
    more: ["🐦 오늘도 까치밥을 남겼어요. 가지에 내 홍시 {n}개. 까치가 깍깍, 반가운 손님이 오려나 봐요.", "🐦 You left today's persimmon. {n} of yours hang on the branches. The magpie calls: a welcome guest may be on the way.", "🐦 今日もカチバプを残しました。枝にあなたの柿が{n}個。カササギが鳴いて、うれしいお客さんが来そうです。", "🐦 今天也留下了喜鹊饭。枝头有你的红柿{n}颗。喜鹊喳喳叫,好像有贵客要来。", "🐦 今天也留下了喜鵲飯。枝頭有你的紅柿{n}顆。喜鵲喳喳叫,好像有貴客要來。", "🐦 Dejaste el caqui de hoy. {n} tuyos cuelgan de las ramas. La urraca canta: quizá llegue una visita querida.", "🐦 Vous avez laissé le kaki du jour. {n} des vôtres pendent aux branches. La pie chante : un visiteur bienvenu arrive peut-être.", "🐦 Du hast die heutige Kaki hängen lassen. {n} von dir hängen an den Zweigen. Die Elster ruft: Vielleicht kommt ein lieber Gast.", "🐦 Bạn đã để lại quả hồng hôm nay. Trên cành có {n} quả của bạn. Chim ác là kêu: chắc sắp có khách quý."],
    bridge: ["🌉 일곱 번째 까치밥이에요. 까치들이 날아와 잠깐 다리를 놓았어요. 칠석날 오작교에서 견우와 직녀가 만나듯, 그리운 아이와도 마음으로 만나요.", "🌉 Your seventh persimmon. The magpies gather and make a bridge for a moment. Like the Herdsman and the Weaver who meet on the magpie bridge at Chilseok, may you meet your little one in your heart.", "🌉 七つ目のカチバプです。カササギたちが集まり、しばらく橋をかけました。七夕に牽牛と織女が鵲橋で会うように、恋しいあの子とも心で会えますように。", "🌉 这是第七颗喜鹊饭。喜鹊们飞来搭起了一座桥。就像七夕牛郎织女在鹊桥相会,愿你也能在心里和思念的毛孩子相见。", "🌉 這是第七顆喜鵲飯。喜鵲們飛來搭起了一座橋。就像七夕牛郎織女在鵲橋相會,願你也能在心裡和思念的毛孩子相見。", "🌉 Tu séptimo caqui. Las urracas se reúnen y forman un puente por un momento. Como el Pastor y la Tejedora que se encuentran en el puente de urracas en Chilseok, que te encuentres con tu pequeño en el corazón.", "🌉 Votre septième kaki. Les pies se rassemblent et forment un pont un instant. Comme le Bouvier et la Tisserande qui se retrouvent sur le pont des pies à Chilseok, puissiez-vous retrouver votre petit compagnon dans votre cœur.", "🌉 Deine siebte Kaki. Die Elstern versammeln sich und bilden kurz eine Brücke. Wie Kuhhirte und Weberin, die sich zu Chilseok auf der Elsternbrücke treffen, mögest du deinem Liebling im Herzen begegnen.", "🌉 Quả hồng thứ bảy của bạn. Đàn ác là bay về bắc cầu trong chốc lát. Như Ngưu Lang và Chức Nữ gặp nhau trên cầu ô thước ngày Chilseok, mong bạn được gặp bé trong trái tim mình."],
    limit: ["🐦 까치밥은 하루에 하나예요. 가지에 내 홍시 {n}개가 남아 있어요. 내일 또 남겨 주세요.", "🐦 One persimmon a day. {n} of yours are still on the branches. Leave another tomorrow.", "🐦 カチバプは一日ひとつです。枝にあなたの柿が{n}個残っています。また明日どうぞ。", "🐦 喜鹊饭每天一颗。枝头还留着你的红柿{n}颗。明天再来吧。", "🐦 喜鵲飯每天一顆。枝頭還留著你的紅柿{n}顆。明天再來吧。", "🐦 Un caqui al día. Aún quedan {n} tuyos en las ramas. Deja otro mañana.", "🐦 Un kaki par jour. {n} des vôtres sont encore sur les branches. Revenez demain.", "🐦 Eine Kaki pro Tag. {n} von dir hängen noch an den Zweigen. Lass morgen eine neue da.", "🐦 Mỗi ngày một quả hồng. Trên cành vẫn còn {n} quả của bạn. Ngày mai hãy để lại thêm nhé."],
  },
  bell: {
    first: ["🔔 웅… 종소리가 멀리 퍼져요. 옛 한양에서는 새벽에 종을 33번 쳐서 도성 문을 열었어요(파루). 종은 하루 한 번, 내가 채운 33번: {n}/33.", "🔔 Wooong… the bell rolls far away. In old Hanyang (Seoul) the bell rang 33 times at dawn to open the city gates. One strike a day. Your 33: {n}/33.", "🔔 ウォーン…鐘の音が遠くまで響きます。昔の漢陽(ソウル)では、夜明けに鐘を33回ついて都の門を開けました。鐘は一日一回。あなたの33回: {n}/33。", "🔔 嗡……钟声悠远。古时汉阳(首尔)黎明敲钟33下,打开都城城门。每天敲一次。你的33下:{n}/33。", "🔔 嗡……鐘聲悠遠。古時漢陽(首爾)黎明敲鐘33下,打開都城城門。每天敲一次。你的33下:{n}/33。", "🔔 Uuung… el tañido se extiende a lo lejos. En la antigua Hanyang (Seúl), la campana sonaba 33 veces al amanecer para abrir las puertas de la ciudad. Un toque al día. Tus 33: {n}/33.", "🔔 Bôoong… le son de la cloche s'étend au loin. Dans l'ancienne Hanyang (Séoul), la cloche sonnait 33 fois à l'aube pour ouvrir les portes de la ville. Un coup par jour. Vos 33 : {n}/33.", "🔔 Wuuung… der Glockenklang trägt weit. Im alten Hanyang (Seoul) schlug die Glocke im Morgengrauen 33-mal, um die Stadttore zu öffnen. Ein Schlag pro Tag. Deine 33: {n}/33.", "🔔 Ngân… tiếng chuông vang xa. Ở Hanyang (Seoul) xưa, chuông được đánh 33 tiếng lúc bình minh để mở cổng thành. Mỗi ngày một tiếng. 33 tiếng của bạn: {n}/33."],
    more: ["🔔 웅… 오늘의 종을 쳤어요. 내가 채운 33번: {n}/33. 내일 또 와서 이어 쳐 주세요.", "🔔 Wooong… today's strike is done. Your 33: {n}/33. Come back tomorrow to keep going.", "🔔 ウォーン…今日の鐘をつきました。あなたの33回: {n}/33。また明日、続けてついてください。", "🔔 嗡……今天的钟敲响了。你的33下:{n}/33。明天再来接着敲吧。", "🔔 嗡……今天的鐘敲響了。你的33下:{n}/33。明天再來接著敲吧。", "🔔 Uuung… el toque de hoy está hecho. Tus 33: {n}/33. Vuelve mañana para seguir.", "🔔 Bôoong… le coup du jour est sonné. Vos 33 : {n}/33. Revenez demain pour continuer.", "🔔 Wuuung… der heutige Schlag ist getan. Deine 33: {n}/33. Komm morgen wieder und mach weiter.", "🔔 Ngân… đã đánh tiếng chuông hôm nay. 33 tiếng của bạn: {n}/33. Ngày mai hãy quay lại đánh tiếp nhé."],
    full: ["🔔 내가 채운 33번을 다 채웠어요. 새벽 33번 종이 울리면 닫혔던 도성 문이 열렸대요. 그리운 마음에도 새벽빛이 들기를.", "🔔 You have rung all 33. When the 33 dawn strikes rang, the closed city gates opened. May dawn light reach your longing heart too.", "🔔 あなたの33回が満ちました。夜明けの33回の鐘が鳴ると、閉じていた都の門が開いたそうです。恋しい心にも夜明けの光が差しますように。", "🔔 你的33下敲满了。黎明33声钟响,紧闭的城门就会打开。愿思念的心也迎来晨光。", "🔔 你的33下敲滿了。黎明33聲鐘響,緊閉的城門就會打開。願思念的心也迎來晨光。", "🔔 Completaste tus 33. Cuando sonaban los 33 toques del alba, se abrían las puertas cerradas de la ciudad. Que la luz del amanecer llegue también a tu corazón que extraña.", "🔔 Vous avez sonné les 33 coups. Quand retentissaient les 33 coups de l'aube, les portes fermées de la ville s'ouvraient. Que la lumière de l'aube atteigne aussi votre cœur qui se languit.", "🔔 Du hast alle 33 geschlagen. Wenn die 33 Morgenschläge erklangen, öffneten sich die geschlossenen Stadttore. Möge das Morgenlicht auch dein sehnsüchtiges Herz erreichen.", "🔔 Bạn đã đánh đủ 33 tiếng. Khi 33 tiếng chuông bình minh vang lên, cổng thành đang đóng được mở ra. Mong ánh bình minh cũng chạm đến trái tim đang nhớ thương của bạn."],
    limit: ["🔔 종은 하루에 한 번이에요. 내가 채운 33번: {n}/33. 내일 또 와서 이어 쳐 주세요.", "🔔 The bell is once a day. Your 33: {n}/33. Come back tomorrow to keep going.", "🔔 鐘は一日一回です。あなたの33回: {n}/33。また明日どうぞ。", "🔔 钟每天只能敲一次。你的33下:{n}/33。明天再来吧。", "🔔 鐘每天只能敲一次。你的33下:{n}/33。明天再來吧。", "🔔 La campana es una vez al día. Tus 33: {n}/33. Vuelve mañana para seguir.", "🔔 La cloche, c'est une fois par jour. Vos 33 : {n}/33. Revenez demain pour continuer.", "🔔 Die Glocke gibt es einmal pro Tag. Deine 33: {n}/33. Komm morgen wieder und mach weiter.", "🔔 Mỗi ngày chỉ đánh chuông một lần. 33 tiếng của bạn: {n}/33. Ngày mai hãy quay lại đánh tiếp nhé."],
  },
};

const mx = (T, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
// 잎 진 감나무 (코드). 가지 끝 자리(tips)에 홍시를 닮
function persimmonTree(T, seed) {
  const r = rng(seed), P = [], tips = [], up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
  const grow = (a, dir, len, rad, depth) => {
    const b = a.clone().addScaledVector(dir, len), g = new T.CylinderGeometry(rad * 0.62, rad, len, 6); g.translate(0, len / 2, 0);
    P.push(part(T, g, 0x4b3a2c, new T.Matrix4().compose(a, q.setFromUnitVectors(up, dir), one)));
    if (!depth) { tips.push([b.x, b.y, b.z]); return; }
    for (let i = 0, n = depth > 1 ? 3 : 2; i < n; i++) {
      const yaw = (i / n) * 6.283 + r() * 1.2, tilt = 0.45 + r() * 0.4;
      grow(b, new T.Vector3(dir.x + Math.cos(yaw) * tilt, dir.y + 0.15, dir.z + Math.sin(yaw) * tilt).normalize(), len * (0.64 + r() * 0.1), rad * 0.6, depth - 1);
    }
  };
  grow(new T.Vector3(0, 0, 0), new T.Vector3(0.04, 1, 0.02).normalize(), 1.8, 0.2, 3);
  return { geo: merge(T, P), tips: tips.sort((a, b) => b[1] - a[1]) }; // 높은 가지 끝부터 (까치밥은 꼭대기에 남김)
}
// 낮은 돌 화단 (돌 11개)
function stoneRing(T, r0) {
  const r = rng(7), P = [];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; P.push(part(T, new T.BoxGeometry(0.62, 0.26 + r() * 0.1, 0.32), new T.Color().setHSL(0.08, 0.06, 0.42 + r() * 0.16).getHex(), mx(T, Math.cos(a) * r0, 0.15, Math.sin(a) * r0, 0, -a - Math.PI / 2))); }
  return merge(T, P);
}
// 까치 (코드, 앞 = +x, 발 = y 0): 검은 몸 · 흰 배 · 청록 꼬리 · 날개 2개(어깨 흰 깃)
function magpieGeo(T) {
  const k = 0x101317, w = 0xf1f1ee;
  return {
    body: merge(T, [
      part(T, new T.SphereGeometry(0.075, 10, 8), k, mx(T, 0, 0.09, 0, 0, 0, 0, 1.45, 0.95, 0.9)),
      part(T, new T.SphereGeometry(0.06, 8, 6), w, mx(T, -0.01, 0.075, 0, 0, 0, 0, 1.2, 0.85, 1.05)),
      part(T, new T.SphereGeometry(0.048, 8, 6), k, mx(T, 0.1, 0.15, 0)),
      part(T, new T.ConeGeometry(0.014, 0.05, 6), 0x222222, mx(T, 0.155, 0.148, 0, 0, 0, -Math.PI / 2)),
      part(T, new T.BoxGeometry(0.26, 0.012, 0.05), 0x173640, mx(T, -0.2, 0.11, 0, 0, 0, 0.18)),
    ]),
    wing: merge(T, [part(T, new T.BoxGeometry(0.15, 0.012, 0.13), k, mx(T, 0, 0, 0.065)), part(T, new T.BoxGeometry(0.07, 0.014, 0.1), w, mx(T, 0.02, 0.002, 0.05))]),
  };
}
// 보신각종 꼴 (꼭대기 = 0, 아래로 H). 조선 동종처럼 어깨가 둥글고 아래로 조금 벌어지다 입이 살짝 오므라듦. 젖꼭지(유두) 없음, 띠 3줄, 쌍룡 고리, 당좌(+x)
function bosingakGeo(T, H, R) {
  const c = 0x4a5446, pr = [[0, 0], [0.55, 0], [0.74, -0.03], [0.84, -0.1], [0.87, -0.25], [0.9, -0.5], [0.95, -0.78], [0.98, -0.92], [0.95, -1], [0.86, -1], [0.85, -0.9], [0, -0.06]].map(([r, y]) => new T.Vector2(r * R, y * H));
  const P = [part(T, new T.LatheGeometry(pr, 40), c)];
  for (const [y, rr] of [[-0.2, 0.875], [-0.62, 0.94], [-0.88, 0.985]]) P.push(part(T, new T.TorusGeometry(R * rr, R * 0.022, 4, 40), c, mx(T, 0, y * H, 0, Math.PI / 2)));
  for (const a of [0, Math.PI / 2]) P.push(part(T, new T.TorusGeometry(R * 0.2, R * 0.065, 6, 16, Math.PI), c, mx(T, 0, 0, 0, 0, a)));
  P.push(part(T, new T.CylinderGeometry(R * 0.16, R * 0.16, 0.03, 16), c, mx(T, R * 0.94, -0.68 * H, 0, 0, 0, Math.PI / 2)));
  return merge(T, P);
}
// 까치 울음 '깍깍' 두 번 (WebAudio, 파일 없음, 사이트 음소거를 따름)
let AC = null;
function caw(muted) {
  if (muted()) return;
  try {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return;
    AC = AC || new C(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + 0.02;
    for (const d of [0, 0.34]) {
      const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(1250, t0 + d); o.frequency.exponentialRampToValueAtTime(780, t0 + d + 0.17);
      f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.3;
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.2, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.19);
      o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t0 + d); o.stop(t0 + d + 0.21);
    }
  } catch { /* 소리 없어도 체험은 됨 */ }
}

export function createPalaceExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, loadGLTF = null, assetBase = 'assets/theme3/models/', ask = null, petName = null, refreshShadow = () => {}, onDone = null, spots = {}, models = {}, muted = siteMuted } = o; // blocked · player 는 받기만 함(움직이는 동물이 없어서)
  const SP = { ...PALACE_EXP_SPOTS, ...spots }, L = langFn(langIdx), say = sayer(notify), done = (e) => { if (onDone) onDone(e); };
  const group = new T.Group(); group.name = 'palace-exp'; parent.add(group);
  const m4 = new T.Matrix4(), V = new T.Vector3(), S3 = new T.Vector3(), QF = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)); // QF: 까치가 앞(+z)을 봄
  let fly = null, bridge = null, disposed = false;

  // ---------- 1) 연꽃등 띄우기 + 물가 등줄 (7개 = 49일) ----------
  const LS = SP.lotus, KC = 'psw-t3-lotus-chain', lotusDay = daily('psw-t3-lotus');
  const route = [], span = Math.PI * 2 - (LS.gap[1] - LS.gap[0]);
  for (let k = 0; k <= 24; k++) { const a = LS.gap[1] + (span * k) / 24; route.push([LS.cx + Math.cos(a) * LS.rOut, LS.cz + Math.sin(a) * LS.rOut]); } // 바깥 고리 115° → 425°
  for (let k = 24; k >= 0; k--) { const a = LS.gap[1] + (span * k) / 24; route.push([LS.cx + Math.cos(a) * LS.rIn, LS.cz + Math.sin(a) * LS.rIn]); } // 안쪽 고리로 되돌아옴 (다리 밑을 안 지남)
  const chain = () => { const c = load(KC, null), now = Date.now(); return c && now <= c.until ? { c, days: Math.min(49, Math.round((c.until - c.from) / DAY)), left: Math.ceil((c.until - now) / DAY) } : { c: null, days: 0, left: 0 }; };
  const lotus = createFloatLanterns({
    T, parent: group, notify, langIdx, surfaceAt, refreshShadow, muted, name: 'pal-lotus', kind: 'lotus', stand: LS.stand, route, loop: true, waterY: LS.waterY,
    speed: 0.09, spread: 0.45, ambient: 9, perDay: 1, life: 7 * 86400, key: 'psw-t3-lotus', ask, petName, txt: { ask: TXT.lotus.ask, noname: TXT.lotus.noname }, // 알림은 아래 onDone 에서 (49일 이어짐을 함께 말하려고)
    look: { style: 'lotus', size: 0.34, ink: '#2b2622' }, // ink: 이름 먹색. 지금 키트는 연꽃 글씨를 #5a2a36(짙은 자주)으로 그려서, 키트가 look.ink 를 받으면 바로 먹색이 됨
    onDone: (e) => {
      const now = Date.now(), was = chain(), c = was.c ? { ...was.c, until: now + WEEK } : { from: now, until: now + WEEK }; // 켜져 있을 때 띄우면 이어짐, 꺼졌으면 새로 시작
      const days = Math.min(49, Math.round((c.until - c.from) / DAY)), full = days >= 49 && !c.full; if (full) c.full = 1;
      save(KC, c); paintLine(days);
      const name = (load('psw-t3-lotus-list', []).slice(-1)[0] || {}).name || pickLang(TXT.lotus.noname, L());
      say(fill(pickLang(full ? TXT.lotus.full : was.c ? TXT.lotus.more : TXT.lotus.first, L()), { name, days }));
      done({ kind: 'lotus', n: e.n, days });
    },
  });
  const LINE = new T.Group(); LINE.name = 'pal-lotus-line'; LINE.position.set(LS.stand.x, surfaceAt(LS.stand.x, LS.stand.z), LS.stand.z); LINE.rotation.y = LS.stand.ry; group.add(LINE);
  const ropeY = (u) => 2.35 - 0.12 * (1 - (u / LINE_W) ** 2);
  const curve = new T.CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((k) => new T.Vector3(k * LINE_W, ropeY(k * LINE_W), -LINE_BACK)));
  const frame = new T.Mesh(merge(T, [...[-LINE_W, LINE_W].map((u) => part(T, new T.BoxGeometry(0.1, 2.45, 0.1), 0x5a3b26, mx(T, u, 1.225, -LINE_BACK))), part(T, new T.TubeGeometry(curve, 16, 0.012, 4), 0xd9c9a3)]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  frame.name = 'pal-lotus-frame'; frame.castShadow = frame.receiveShadow = true; LINE.add(frame);
  const lampTex = canvasTex(T, 128, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fde7ee'); gr.addColorStop(1, '#ef98b0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2;
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i + (row % 2) * 0.5) * (w / 9), h * (0.3 + row * 0.25), w / 20, Math.PI, 0); g.stroke(); } // 꽃잎 끝
  });
  const lampGeo = new T.SphereGeometry(0.16, 14, 10), LP = Array.from({ length: 7 }, (_, i) => { const u = -1.2 + 0.4 * i; return new T.Vector3(u, ropeY(u) - 0.24, -LINE_BACK); });
  const lit = new T.InstancedMesh(lampGeo, new T.MeshStandardMaterial({ map: lampTex, emissive: 0xffa868, emissiveMap: lampTex, emissiveIntensity: 1.15, roughness: 0.9 }), 7);
  const dim = new T.InstancedMesh(lampGeo, new T.MeshStandardMaterial({ map: lampTex, color: 0xb8aeb2, roughness: 0.95 }), 7);
  const tags = new T.InstancedMesh(new T.PlaneGeometry(0.07, 0.2), new T.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.9, side: T.DoubleSide }), 7); // 흰 꼬리표 (글씨 없음)
  LP.forEach((p, i) => tags.setMatrixAt(i, m4.makeTranslation(p.x, p.y - 0.29, p.z)));
  lit.name = 'pal-lotus-lit'; dim.name = 'pal-lotus-dim'; tags.name = 'pal-lotus-tags';
  for (const m of [lit, dim, tags]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; LINE.add(m); }
  function paintLine(days = chain().days) {
    const k = Math.min(7, Math.ceil(days / 7)); lit.count = k; dim.count = 7 - k; lit.visible = k > 0; dim.visible = k < 7;
    LP.forEach((p, i) => (i < k ? lit : dim).setMatrixAt(i < k ? i : i - k, m4.makeTranslation(p.x, p.y, p.z)));
    lit.instanceMatrix.needsUpdate = dim.instanceMatrix.needsUpdate = true;
  }
  paintLine();
  const lotusPick = async (h) => {
    if (lotusDay.n >= 1) { const c = chain(); say(fill(pickLang(TXT.lotus.limit, L()), { days: c.days, left: c.left })); return true; }
    return lotus.pickables[0].onPick(h);
  };

  // ---------- 2) 까치밥 (감나무 + 돌 화단 + 까치) ----------
  const KS = SP.kkachi, KL = 'psw-t3-kkachi-list', KN = 'psw-t3-kkachi-n', kDay = daily('psw-t3-kkachi');
  const TREE = new T.Group(); TREE.name = 'pal-kkachi'; TREE.position.set(KS.x, surfaceAt(KS.x, KS.z), KS.z); TREE.rotation.y = KS.ry || 0; group.add(TREE);
  const tr = persimmonTree(T, 33), vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const trunk = new T.Mesh(tr.geo, vc); trunk.name = 'pal-kkachi-tree';
  const ring = new T.Mesh(stoneRing(T, 1.15), vc); ring.name = 'pal-kkachi-stones';
  for (const m of [trunk, ring]) { m.castShadow = m.receiveShadow = true; TREE.add(m); }
  const tips = KS.slots || tr.tips; // 모델 나무를 꽂으면 spots.kkachi.slots = [[x, y, z], ...] (나무 기준, 높은 것부터)
  const fruitGeo = merge(T, [part(T, new T.SphereGeometry(0.085, 12, 8), 0xf0641c, mx(T, 0, 0, 0, 0, 0, 0, 1, 0.84, 1)), part(T, new T.CylinderGeometry(0.03, 0.038, 0.018, 6), 0x3b4a22, mx(T, 0, 0.07, 0))]);
  const fruitMat = (e) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: 0xff5a10, emissiveIntensity: e });
  const fruitAmb = new T.InstancedMesh(fruitGeo, fruitMat(0.18), 3), fruitMine = new T.InstancedMesh(fruitGeo, fruitMat(0.75), 7); // 원래 남아 있던 까치밥 3개 + 내 것(밝게) 7개까지
  for (let i = 0; i < 3; i++) { const p = tips[7 + i] || tips[i]; fruitAmb.setMatrixAt(i, m4.makeTranslation(p[0], p[1] - 0.09, p[2])); }
  fruitAmb.name = 'pal-kkachi-fruit'; fruitMine.name = 'pal-kkachi-mine';
  for (const m of [fruitAmb, fruitMine]) { m.frustumCulled = false; TREE.add(m); }
  const kMine = () => load(KL, []).filter((r) => r && Date.now() - r.t < WEEK).slice(-7);
  function paintFruit() { const l = kMine(); fruitMine.count = l.length; fruitMine.visible = l.length > 0; l.forEach((_, i) => fruitMine.setMatrixAt(i, m4.makeTranslation(tips[i][0], tips[i][1] - 0.09, tips[i][2]))); fruitMine.instanceMatrix.needsUpdate = true; return l.length; }
  paintFruit();
  const mg = magpieGeo(T), birdMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15 });
  const bird = new T.Group(); bird.name = 'pal-magpie'; bird.visible = false; TREE.add(bird);
  const wl = new T.Mesh(mg.wing, birdMat), wr = new T.Mesh(mg.wing, birdMat); wl.position.set(0, 0.12, 0.05); wr.position.set(0, 0.12, -0.05); wr.scale.z = -1;
  bird.add(noPick(new T.Mesh(mg.body, birdMat)), noPick(wl), noPick(wr)); // 움직이는 것: 그림자 없음 · 누르기 판정 없음
  const bridgeM = noPick(new T.InstancedMesh(mg.body, birdMat, 9)); bridgeM.name = 'pal-ojakgyo'; bridgeM.visible = false; bridgeM.frustumCulled = false; TREE.add(bridgeM);
  if (loadGLTF && models.tree) loadGLTF(assetBase + models.tree).then((g) => { // 감나무 모델(있으면): 높이 4m 로 맞춤
    if (disposed) return; const s = g.scene, b = new T.Box3().setFromObject(s), k = 4 / Math.max(0.01, b.max.y - b.min.y);
    s.scale.setScalar(k); s.position.set((-(b.min.x + b.max.x) / 2) * k, -b.min.y * k, (-(b.min.z + b.max.z) / 2) * k);
    s.traverse((n) => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); TREE.add(s); TREE.remove(trunk); trunk.geometry.dispose(); refreshShadow();
  }).catch((e) => console.warn('[pal-kkachi] 감나무 모델 못 받음 → 코드 나무', e));
  const FROM = new T.Vector3(5, 4, -4), AWAY = new T.Vector3(-6, 5, 4), A = new T.Vector3(), B = new T.Vector3();
  function flyTick(t) {
    if (!fly) return; if (fly.t0 == null) fly.t0 = t;
    const u = t - fly.t0, P = bird.position; let flap = 0;
    if (u < 2.2) { const k = smooth(u / 2.2); A.copy(fly.perch).add(FROM); P.lerpVectors(A, fly.perch, k); P.y += Math.sin(k * Math.PI) * 0.8; flap = 1; bird.rotation.y = Math.atan2(-(fly.perch.z - A.z), fly.perch.x - A.x); }
    else if (u < 6.4) { P.copy(fly.perch); if (!fly.cawed && u > 2.5) { fly.cawed = true; caw(muted); } if ((u > 2.5 && u < 2.72) || (u > 2.84 && u < 3.06)) P.y += 0.025; } // 앉아서 깍깍 (고개 까딱)
    else if (u < 8.6) { const k = smooth((u - 6.4) / 2.2); B.copy(fly.perch).add(AWAY); P.lerpVectors(fly.perch, B, k); P.y += Math.sin(k * Math.PI) * 0.6; flap = 1; bird.rotation.y = Math.atan2(-(B.z - fly.perch.z), B.x - fly.perch.x); }
    else { bird.visible = false; fly = null; return; }
    const a = flap ? Math.sin(t * 24) * 0.9 : -1.3; wl.rotation.x = -a; wr.rotation.x = a;
  }
  function bridgeTick(t) { // 오작교: 까치 9마리가 나무 위로 활처럼 늘어섰다가 날아감 (약 9초)
    if (!bridge) return; if (bridge.t0 == null) bridge.t0 = t;
    const u = t - bridge.t0; if (u > 9) { bridge = null; bridgeM.visible = false; return; }
    bridgeM.visible = true;
    for (let i = 0; i < 9; i++) { const s = Math.max(0.001, smooth((u - i * 0.15) / 0.6) * (1 - smooth((u - 7) / 1.6)) * 1.3); bridgeM.setMatrixAt(i, m4.compose(V.set(-2.8 + 0.7 * i, 2.9 + 1.6 * Math.sin((Math.PI * i) / 8) + Math.max(0, u - 7) * 1.2, -0.7), QF, S3.set(s, s, s))); }
    bridgeM.instanceMatrix.needsUpdate = true;
  }
  const kkPick = () => {
    const li = L();
    if (kDay.n >= 1) { say(fill(pickLang(TXT.kkachi.limit, li), { n: kMine().length })); return true; }
    kDay.add(); save(KL, [...kMine(), { t: Date.now() }].slice(-7)); const n = load(KN, 0) + 1; save(KN, n);
    const cnt = paintFruit(), tip = tips[cnt - 1];
    fly = { t0: null, perch: new T.Vector3(tip[0], tip[1] + 0.02, tip[2]) }; bird.visible = true;
    if (n % 7 === 0) bridge = { t0: null };
    say(fill(pickLang(n % 7 === 0 ? TXT.kkachi.bridge : n === 1 ? TXT.kkachi.first : TXT.kkachi.more, li), { n: cnt }));
    done({ kind: 'kkachi', n }); return true;
  };

  // ---------- 3) 33번 종 (키트 큰 종 + 보신각종 꼴) ----------
  const BS = SP.bell, K33 = 'psw-t3-bell-33', bellDay = daily('psw-t3-bell');
  const bell = createBell({
    T, parent: group, notify, langIdx, surfaceAt, refreshShadow, muted, loadGLTF: models.pavilion || models.bell ? loadGLTF : null, assetBase,
    name: 'pal-bell', kind: 'bell', x: BS.x, z: BS.z, ry: BS.ry, towerModel: models.pavilion || null, bellModel: models.bell || null,
    bellH: 1.5, bellR: 0.55, hangY: 2.75, towerW: 2.6, key: 'psw-t3-bell', txt: {}, f0: 74, long: 14, // 낮고 긴 울림(맥놀이는 키트 소리에 있음). 당목 높이 1.73m 라 사람(1.155m)이 밑을 지나도 됨
    look: { wood: 0x7a2e22, stone: 0xa39f95, roof: 0x3b3f42, bronze: 0x4a5446, rope: 0xe8dcc0, log: 0xc9a77a, ring: 0xffd9a0 },
  });
  { const m = bell.group.getObjectByName('pal-bell-bell-code'); if (m) { m.geometry.dispose(); m.geometry = bosingakGeo(T, 1.5, 0.55); } } // 키트 코드 종(일본 범종처럼 젖꼭지 36개)을 보신각종 꼴로 바꿈
  const n33 = () => load(K33, 0), k33 = (n) => (n ? ((n - 1) % 33) + 1 : 0);
  const bellPick = (h) => {
    if (bell.ringing()) return true; const li = L();
    if (bellDay.n >= 1) { say(fill(pickLang(TXT.bell.limit, li), { n: k33(n33()) })); return true; }
    bell.pickables[0].onPick(h); const n = n33() + 1; save(K33, n);
    say(fill(pickLang(k33(n) === 33 ? TXT.bell.full : n === 1 ? TXT.bell.first : TXT.bell.more, li), { n: k33(n) }));
    done({ kind: 'bell', n }); return true;
  };
  refreshShadow();

  return {
    group, parts: { lotus, bell }, spots: SP,
    update(t, dt) { lotus.update(t); bell.update(t); flyTick(t); bridgeTick(t); },
    pickables: [
      { mesh: lotus.pickables[0].mesh, kind: 'lotus', onPick: lotusPick }, { mesh: LINE, kind: 'lotus', onPick: lotusPick },
      { mesh: TREE, kind: 'kkachi', onPick: kkPick },
      { mesh: bell.pickables[0].mesh, kind: 'bell', onPick: bellPick },
    ],
    state: () => ({ lotusOwn: lotus.ownCount(), chainDays: chain().days, lineLit: lit.visible ? lit.count : 0, fruit: fruitMine.visible ? fruitMine.count : 0, bird: !!fly, bridge: !!bridge, bell33: n33(), ringing: bell.ringing() }), // 시험용
    dispose() { disposed = true; fly = bridge = null; lotus.dispose(); bell.dispose(); parent.remove(group); disposeTree(group); },
  };
}
