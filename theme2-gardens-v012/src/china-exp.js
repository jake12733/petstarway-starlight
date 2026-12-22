// 테마5 중국 · 체험 묶음 (2026-12-22, 김민찬 대표 지시: 추모관 사이사이에 다시 오고 싶게 만드는 체험)
// 요즘 중국 묘원이 실제로 하는 '문명 제사(文明祭扫)' 방식 3가지. 불 · 태우기 · 날리기는 없음(묘원에서 금지된 일이고, 사이트도 쓰지 않음).
//   1. 노란 리본 추모나무 (丝带寄哀思) 자금성 서쪽 빈 마당. 어린 측백 둘레 팔각 난간에 카드를 노란 리본으로 묶음. 하루 1개, 7일(头七) 뒤 바래며 빠짐
//   2. 연꽃 등 띄우기 (思念灯)        이화원 쿤밍호 남쪽 끝 물가. 이름 적은 연꽃 등이 호수를 돎(불 없이 은은한 빛). 하루 3개, 하루 동안 떠 있음
//   3. 물에 녹는 편지 + 시공 우체통   계림 · 장가계 북쪽 돌기둥 연못 남쪽 끝. 편지가 1분 동안 녹아 사라지고, 사본은 우체통에 남아 7일 뒤 · 1년 뒤에 돌아옴
// 문화 주의: 숫자 4 를 글에 보이지 않게 함, 추모는 흰 · 노랑(빨강은 축원 색), 이름은 검정 · 금색(빨간 글씨 금지), 천안문 광장 · 불향각 근처에는 두지 않음.
// 넣는 법 (펫스타웨이 작업창): japan-exp.js 와 같음.
//   const CX = createChinaExperiences({ T, parent: scene, surfaceAt, notify, langIdx, ask, petName, refreshShadow, onDone,
//     vegPart: (name) => 테마가 읽은 veg-v2.glb 부품(PM[name]) 을 주는 Promise(키 1m 모양) · 없으면 코드 나무 });
//   TICKS.push((t, dt) => CX.update(t, dt)); pickables.push(...CX.pickables);  // pick() 에서 맞으면 p.onPick(h)
//   충돌: chinaExpBlocks(spots) 의 [x, z, r] 를 circ 로 넣음 (리본 나무 난간 · 등 받침 · 돌 탁자 · 우체통).
import { createFloatLanterns, createWishRack, canvasTex, radialTex, load, save, daily, pickLang, fill, askText, sfx, siteMuted, pawPrint, wrapLines, disposeTree, part, merge, rng, langFn, sayer, noPick, smooth } from './exp-kit.js?v=20261222s1';

export const CHINA_EXP_SPOTS = {
  ribbon: { x: -14.5, z: -28.5, ry: 1.05 }, // 자금성 정전 계단(0, -31) 서쪽 빈 화강암 마당(x -32~-9, z -36~-20). 내 카드는 문(0, -20) 쪽을 보는 면에 걸림
  lantern: { stand: { x: 20.8, z: 9.7, ry: 0 }, waterY: -0.216, // 쿤밍호(가운데 20.4, -2.9 · 섬 22.8, -5.8 · 십칠공교 z -5.8) 남쪽 끝 물가. 수면 = -0.45 × 축소 0.48
    route: [[21, 6], [16, 3.5], [14.5, -1], [15, -6], [16.5, -10], [21, -11], [18.8, -6.5], [19.5, -1.5], [26, -0.5], [25.5, 4]] }, // 섬 서쪽으로 돌고 다리는 안 넘음
  letter: { desk: { x: 27, z: -56.3, ry: 0 }, box: { x: 28.4, z: -56.05, ry: 0 }, float: [[27.45, -58.85], [26.8, -61.2]], waterY: -0.45 }, // 북쪽 돌기둥 연못(26, -67) 남쪽 끝. 떠가는 길은 테마 연잎(t5-lotus-pads) · 동쪽 돌기둥 사이 빈 물(연잎이 길을 덮으면 편지가 잎 밑으로 숨음)
};
// 공용 미니맵(theme-minimap.js) extras 용. ry = 앞면이 보는 방향(0 = +z)
export const CHINA_EXP_MAP = [
  { id: 'ribbon', icon: '🎗️', label: ['노란 리본 추모나무', 'Yellow ribbon tree', '黄色いリボンの木', '黄丝带思念树', '黃絲帶思念樹'], x: -14.5, z: -28.5, ry: 1.05 },
  { id: 'lantern', icon: '🏮', label: ['연꽃 등 띄우기', 'Lotus lanterns', '蓮の灯籠', '放莲花灯', '放蓮花燈'], x: 20.8, z: 9.7, ry: 0 },
  { id: 'letter', icon: '✉️', label: ['물에 녹는 편지', 'Dissolving letters', '水に溶ける手紙', '水溶信 · 时空信箱', '水溶信 · 時空信箱'], x: 27, z: -56.3, ry: 0 },
];
// 사람이 못 들어가게 막을 원 [x, z, 반지름]
export const chinaExpBlocks = (sp = CHINA_EXP_SPOTS) => [[sp.ribbon.x, sp.ribbon.z, 2.15], [sp.lantern.stand.x, sp.lantern.stand.z, 0.7], [sp.letter.desk.x, sp.letter.desk.z, 0.62], [sp.letter.box.x, sp.letter.box.z, 0.36]];

const TXT = {
  ribbon: {
    ask: ['노란 리본 카드에 적을 아이 이름과 한마디 (30자까지)', 'Name and a few words for your yellow-ribbon card (up to 30 characters)', '黄色いリボンのカードに書く、あの子の名前とひとこと(30文字まで)', '写在黄丝带卡片上的名字和一句话(最多30字)', '寫在黃絲帶卡片上的名字和一句話(最多30字)'],
    first: ['🎗️ 카드를 노란 리본으로 난간에 묶었어요. 요즘 중국 추모 공원에서는 불을 피우는 대신 노란 리본에 마음을 묶어요. 리본은 7일 동안 걸려 있다가 조금씩 바래요. 바래면 다시 와서 새로 묶어 주세요.', '🎗️ You tied your card to the railing with a yellow ribbon. At memorial parks in China today, people tie their thoughts to yellow ribbons instead of burning offerings. Your ribbon stays for 7 days and slowly fades. Come back and tie a new one.', '🎗️ カードを黄色いリボンで柵に結びました。いまの中国の霊園では、火を使うかわりに黄色いリボンに想いを結びます。リボンは7日間結ばれていて、少しずつ色あせます。色あせたら、また結びに来てください。', '🎗️ 卡片已用黄丝带系在栏杆上。如今中国的陵园提倡文明祭扫,不再焚烧祭品,而是把思念系在黄丝带上。丝带会挂七天,慢慢褪色。褪色了,再来系一条新的吧。', '🎗️ 卡片已用黃絲帶繫在欄杆上。如今中國的陵園提倡文明祭掃,不再焚燒祭品,而是把思念繫在黃絲帶上。絲帶會掛七天,慢慢褪色。褪色了,再來繫一條新的吧。'],
    more: ['🎗️ 리본을 하나 더 묶었어요.', '🎗️ You tied another ribbon.', '🎗️ リボンをもう一つ結びました。', '🎗️ 又系了一条丝带。', '🎗️ 又繫了一條絲帶。'],
    limit: ['🎗️ 리본은 하루에 하나예요. 오늘 묶은 리본은 난간 앞쪽에 있어요. 내일 또 와 주세요.', "🎗️ One ribbon a day. Today's ribbon is on the front of the railing. See you tomorrow.", '🎗️ リボンは一日ひとつです。今日のリボンは柵の手前側にあります。また明日来てください。', '🎗️ 丝带每天一条。今天系的丝带在栏杆正面。明天再来吧。', '🎗️ 絲帶每天一條。今天繫的絲帶在欄杆正面。明天再來吧。'],
  },
  lantern: {
    ask: ['연꽃 등에 적을 아이 이름이나 짧은 말 (12자까지, 비워도 돼요)', 'Name or short message for your lotus lantern (up to 12 characters, optional)', '蓮の灯籠に書く名前や短いことば(12文字まで・空欄でも大丈夫)', '写在莲花灯上的名字或短语(最多12个字,可留空)', '寫在蓮花燈上的名字或短語(最多12個字,可留空)'],
    first: ["🏮 '{name}' 연꽃 등이 쿤밍호 위로 천천히 흘러가요. 옛 베이징 사람들은 여름밤 호수에 등을 띄워 그리운 이를 기렸어요. 불 대신 은은한 빛을 담았어요. 내 등은 내일 이맘때까지 호수에 떠 있어요.", "🏮 Your lotus lantern '{name}' drifts slowly across Kunming Lake. In old Beijing, people floated lanterns on the lakes on summer nights to remember loved ones. It holds a soft light instead of a flame and stays on the lake until this time tomorrow.", '🏮 「{name}」の蓮の灯籠が、昆明湖の上をゆっくり流れていきます。昔の北京では、夏の夜に湖へ灯籠を浮かべて、恋しい人をしのびました。火のかわりにやさしい光を灯しています。明日の今ごろまで湖に浮かんでいます。', '🏮 「{name}」莲花灯在昆明湖上缓缓漂去。老北京人曾在夏夜把河灯放到湖上,寄托思念。灯里没有火,只有柔和的光。它会在湖上漂到明天这个时候。', '🏮 「{name}」蓮花燈在昆明湖上緩緩漂去。老北京人曾在夏夜把河燈放到湖上,寄託思念。燈裡沒有火,只有柔和的光。它會在湖上漂到明天這個時候。'],
    more: ["🏮 '{name}' 연꽃 등을 하나 더 띄웠어요. 오늘 {left}개 더 띄울 수 있어요.", "🏮 You floated another lotus lantern, '{name}'. {left} more today.", '🏮 「{name}」の灯籠をもう一つ浮かべました。今日はあと{left}つ浮かべられます。', '🏮 又放了一盏「{name}」莲花灯。今天还能再放{left}盏。', '🏮 又放了一盞「{name}」蓮花燈。今天還能再放{left}盞。'],
    last: ["🏮 '{name}' 등까지 오늘 {max}개를 모두 띄웠어요. 내 등들은 내일 이맘때까지 호수에 떠 있어요.", "🏮 With '{name}', you've floated all {max} lanterns today. They will stay on the lake until this time tomorrow.", '🏮 「{name}」で今日の灯籠{max}つを浮かべ終えました。明日の今ごろまで湖に浮かんでいます。', '🏮 「{name}」也放好了,今天的{max}盏都放完了。它们会在湖上漂到明天这个时候。', '🏮 「{name}」也放好了,今天的{max}盞都放完了。它們會在湖上漂到明天這個時候。'],
    limit: ['🏮 오늘은 연꽃 등을 {max}개 모두 띄웠어요. 내 등들이 호수에 떠 있어요. 내일 다시 띄울 수 있어요.', "🏮 You've floated all {max} lanterns today. Yours are drifting on the lake. Come back tomorrow.", '🏮 今日は灯籠を{max}つすべて浮かべました。あなたの灯籠が湖に浮かんでいます。また明日どうぞ。', '🏮 今天的{max}盏莲花灯都放完了,你的灯正在湖上漂着。明天再来吧。', '🏮 今天的{max}盞蓮花燈都放完了,你的燈正在湖上漂著。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名前なし', '无名', '無名'],
  },
  letter: {
    ask: ['아이에게 쓰는 편지 (60자까지). 물에 넣으면 천천히 녹아요.', 'A letter to your little one (up to 60 characters). It slowly dissolves in the water.', 'あの子への手紙(60文字まで)。水に入れると、ゆっくり溶けていきます。', '写给毛孩子的信(最多60字)。放进水里,会慢慢溶化。', '寫給毛孩子的信(最多60字)。放進水裡,會慢慢溶化。'],
    first: ['✉️ 편지를 물 위에 띄웠어요. 1분쯤 지나면 글씨부터 천천히 녹아 사라져요. 요즘 중국 추모 공원에서는 태우는 대신 물에 녹는 종이에 편지를 써요. 사본은 옆 시공 우체통에 맡겨 두었어요. 7일 뒤에 한 번, 1년 뒤에 또 한 번 돌아와요.', '✉️ Your letter is on the water. Over about a minute, first the ink and then the paper slowly dissolve. At memorial parks in China today, people write on water-soluble paper instead of burning letters. A copy is kept in the Time Mailbox next to you. It comes back once after 7 days and again after a year.', '✉️ 手紙を水に浮かべました。1分ほどで、文字から先にゆっくり溶けて消えていきます。いまの中国の霊園では、燃やすかわりに水に溶ける紙で手紙を書きます。控えはとなりの時空ポストに預けました。7日後に一度、1年後にもう一度戻ってきます。', '✉️ 信已放在水面上。大约一分钟,字迹会先慢慢溶开,然后整张信纸消失。如今中国的陵园提倡用水溶纸写信,代替焚烧。信的副本已存进旁边的时空信箱,七天后会回来一次,一年后再回来一次。', '✉️ 信已放在水面上。大約一分鐘,字跡會先慢慢溶開,然後整張信紙消失。如今中國的陵園提倡用水溶紙寫信,代替焚燒。信的副本已存進旁邊的時空信箱,七天後會回來一次,一年後再回來一次。'],
    wait: ['✉️ 편지가 아직 물에 녹고 있어요. 조금만 기다려 주세요.', '✉️ Your letter is still dissolving. Please wait a moment.', '✉️ 手紙はまだ水に溶けているところです。少し待ってね。', '✉️ 信还在水里慢慢溶化,请稍等。', '✉️ 信還在水裡慢慢溶化,請稍等。'],
    limit: ['✉️ 편지는 하루에 한 통이에요. 내일 또 써 주세요. 맡긴 편지는 옆 시공 우체통에서 볼 수 있어요.', '✉️ One letter a day. Write again tomorrow. Your kept letters are in the Time Mailbox next to the desk.', '✉️ 手紙は一日一通です。また明日書いてね。預けた手紙は、となりの時空ポストで読めます。', '✉️ 每天只能写一封信,明天再来写吧。存下的信可以在旁边的时空信箱里看。', '✉️ 每天只能寫一封信,明天再來寫吧。存下的信可以在旁邊的時空信箱裡看。'],
    back: ['📮 {date}에 쓴 편지가 돌아왔어요: "{text}"', '📮 The letter you wrote on {date} has come back: "{text}"', '📮 {date}に書いた手紙が戻ってきました:「{text}」', '📮 {date}写的信回来了:「{text}」', '📮 {date}寫的信回來了:「{text}」'],
    box: ['📮 시공 우체통에 편지를 맡겨 두었어요. 다음 편지는 {date}에 돌아와요. 가장 최근 편지: "{text}"', '📮 Your letters are kept in the Time Mailbox. The next one comes back on {date}. Latest: "{text}"', '📮 時空ポストに手紙を預けています。次の手紙は{date}に戻ってきます。いちばん新しい手紙:「{text}」', '📮 时空信箱里存着你的信。下一封会在{date}回来。最近的一封:「{text}」', '📮 時空信箱裡存著你的信。下一封會在{date}回來。最近的一封:「{text}」'],
    boxDone: ['📮 맡긴 편지는 모두 한 번씩 돌아왔어요. 가장 최근 편지: "{text}"', '📮 All your kept letters have come back. Latest: "{text}"', '📮 預けた手紙はすべて戻ってきました。いちばん新しい手紙:「{text}」', '📮 存下的信都已回来过了。最近的一封:「{text}」', '📮 存下的信都已回來過了。最近的一封:「{text}」'],
    empty: ['📮 아직 맡긴 편지가 없어요. 옆 돌 탁자에서 편지를 써 보세요.', '📮 No letters kept yet. Write one at the stone desk next to the mailbox.', '📮 まだ預けた手紙はありません。となりの石の机で手紙を書いてみてね。', '📮 信箱里还没有信。去旁边的石案写一封吧。', '📮 信箱裡還沒有信。去旁邊的石案寫一封吧。'],
  },
};
const LOCALE = ['ko-KR', 'en-US', 'ja-JP', 'zh-CN', 'zh-TW'];
const fmtDate = (d, li) => { try { return d.toLocaleDateString(LOCALE[li] || 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; } };
const M4 = (T, x, y, z, ry = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));
const SERIF = '"Noto Serif SC","Noto Serif CJK SC","Songti SC","SimSun","Noto Serif KR","Noto Serif JP",serif';

// ---------- 1) 노란 리본 추모나무 ----------
// 남들 카드: 0 = 흰 · 노란 국화, 1 = 발자국. 글씨 대신 흐린 줄만(남의 글은 보여 주지 않음)
function cardArt(g, w, h, k) {
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a24b'; g.lineWidth = 4; g.strokeRect(7, 7, w - 14, h - 14);
  if (k === 0) { g.save(); g.translate(w * 0.27, h * 0.5); for (let i = 0; i < 16; i++) { g.rotate((Math.PI * 2) / 16); g.fillStyle = i % 2 ? '#f0cf62' : '#f8ebb8'; g.beginPath(); g.ellipse(0, -h * 0.14, w * 0.02, h * 0.12, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#d29a26'; g.beginPath(); g.arc(0, 0, h * 0.06, 0, 6.283); g.fill(); g.restore(); }
  else pawPrint(g, w * 0.27, h * 0.52, h * 0.2, 'rgba(150,110,50,.6)');
  g.strokeStyle = 'rgba(60,50,40,.32)'; g.lineWidth = 3; for (const [y, l] of [[0.38, 0.38], [0.55, 0.32], [0.72, 0.26]]) { g.beginPath(); g.moveTo(w * 0.5, h * y); g.lineTo(w * (0.5 + l), h * y); g.stroke(); }
}
function cardMine(g, w, h, { text, date }) {
  g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a24b'; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#1e1a15'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 24px ${SERIF}`; // 이름은 검정(빨간 글씨 금지)
  const lines = wrapLines(g, text || '', w * 0.82, 3); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.45 + (i - (lines.length - 1) / 2) * 27));
  g.font = '16px sans-serif'; g.fillStyle = '#8a6a2a'; g.fillText(`${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`, w / 2, h * 0.86);
}
// 리본 하나(매듭 + 길이가 다른 꼬리 둘, 거의 나란히 늘어짐), 묶은 곳 = 원점, 아래로 len
function ribbonGeo(T, w, len) {
  const P = [part(T, new T.BoxGeometry(w * 1.4, w * 0.8, 0.016), 0xffffff)];
  for (const s of [-1, 1]) { const l = len * (s > 0 ? 0.8 : 1), g = new T.BoxGeometry(w, l, 0.003); g.translate(0, -l / 2, 0); g.rotateZ(s * 0.05); g.translate(s * w * 0.4, 0, s * 0.004); P.push(part(T, g, 0xffffff)); }
  return merge(T, P);
}
// 코드 측백 (veg-v2.glb 를 못 받을 때만): 키 1m 기준
function codeCypress(T) {
  const P = [part(T, new T.CylinderGeometry(0.02, 0.03, 0.24, 7), 0x5a3d2a, M4(T, 0, 0.12, 0))];
  [[0.21, 0.5, 0.34, 0x2f5a36], [0.18, 0.44, 0.53, 0x356240], [0.13, 0.36, 0.7, 0x3a6a46], [0.08, 0.26, 0.86, 0x407350]].forEach(([r, h, y, c], k) => P.push(part(T, new T.ConeGeometry(r, h, 9), c, M4(T, 0, y, 0, k * 0.4))));
  return merge(T, P);
}
export function createRibbonTree(o) {
  const { T, x = 0, z = 0, ry = 0, vegPart = null, treeH = 4.6, name = 'cn-ribbon', ...rest } = o;
  const R = 1.85, SIDES = 8, RAILS = [0.62, 0.98], PER = 5, AP = R * Math.cos(Math.PI / SIDES), SIDE = 2 * R * Math.sin(Math.PI / SIDES);
  // 카드 자리: 팔각 난간의 두 가로대를 따라 바깥쪽에 [x, y, z, 앞/뒤, 돌림]
  const slots = [];
  for (let j = 0; j < SIDES; j++) {
    const th = (j * Math.PI * 2) / SIDES, nx = Math.sin(th), nz = Math.cos(th), tx = Math.cos(th), tz = -Math.sin(th), front = nz > -0.01;
    for (const y of RAILS) for (let i = 0; i < PER; i++) { const u = ((i + 0.5) / PER - 0.5) * SIDE * 0.92; slots.push([nx * (AP + 0.04) + tx * u, y, nz * (AP + 0.04) + tz * u, front ? 1 : -1, front ? th : th - Math.PI]); }
  }
  const rack = createWishRack({
    T, ...rest, name, kind: rest.kind || 'ribbon', x, z, ry, slots, rows: 1, h0: RAILS[1], dh: 0, fillRatio: 0.6, keep: 7, life: 7 * 86400, key: rest.key || 'psw-t5-ribbon', perDay: 1,
    look: { shape: 'card', w: 0.15, h: 0.1, cord: 0.05, cordColor: 0xf2c63a, ribbon: 0.03, art: cardArt, mine: cardMine, maxChars: 30 },
  });
  const G = rack.group;
  // 돌 테(팔각) + 흙 + 붉은 옻칠 난간(기둥 8 · 가로대 2단 · 금 꼭지) = 한 덩어리
  const P = [];
  for (let j = 0; j < SIDES; j++) {
    const th = (j * Math.PI * 2) / SIDES, a = th + Math.PI / SIDES;
    P.push(part(T, new T.BoxGeometry(2 * 1.25 * Math.tan(Math.PI / SIDES) + 0.03, 0.2, 0.16), 0xb7b1a6, M4(T, Math.sin(th) * 1.25, 0.1, Math.cos(th) * 1.25, th)));
    P.push(part(T, new T.BoxGeometry(0.08, 1.12, 0.08), 0x7a2a1e, M4(T, Math.sin(a) * R, 0.56, Math.cos(a) * R, a)));
    P.push(part(T, new T.SphereGeometry(0.055, 10, 8), 0xc9a24a, M4(T, Math.sin(a) * R, 1.16, Math.cos(a) * R)));
    for (const y of RAILS) P.push(part(T, new T.BoxGeometry(SIDE, 0.045, 0.045), 0x7a2a1e, M4(T, Math.sin(th) * AP, y, Math.cos(th) * AP, th)));
  }
  const soil = new T.CylinderGeometry(1.18, 1.18, 0.05, 8); soil.rotateY(Math.PI / 8); P.push(part(T, soil, 0x5a4532, M4(T, 0, 0.15, 0)));
  const fence = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.05 })); fence.name = name + '-fence'; fence.castShadow = fence.receiveShadow = true; G.add(fence);
  // 나무: 먼저 코드 측백, 테마 측백(veg-v2.glb 'cyp')을 받으면 바꿈. 받은 것은 테마 것이라 지우지 않음
  let tree = null, disposed = false;
  const putTree = (geo, mat, shared) => {
    if (tree) { G.remove(tree); if (!tree.userData.shared) { tree.geometry.dispose(); tree.material.dispose(); } }
    tree = new T.InstancedMesh(geo, mat, 1); tree.setMatrixAt(0, M4(T, 0, 0.16, 0, TREE_RY, treeH)); tree.instanceMatrix.needsUpdate = true;
    tree.setColorAt(0, new T.Color(0.95, 1, 0.94)); tree.instanceColor.needsUpdate = true; tree.computeBoundingSphere();
    tree.name = name + '-tree'; tree.userData.shared = shared; tree.castShadow = tree.receiveShadow = true; G.add(tree);
    placeRibbons(geo); rest.refreshShadow && rest.refreshShadow();
  };
  // 나무에 묶은 노란 리본(장식, 누르기 판정 없음): 아래쪽 가지 끝(가장 넓은 곳)에 묶어 늘어뜨림
  const NR = 21, rib = noPick(new T.InstancedMesh(ribbonGeo(T, 0.026, 0.42), new T.MeshStandardMaterial({ color: 0xf2c63a, roughness: 0.6, emissive: 0xf2c63a, emissiveIntensity: 0.05, side: T.DoubleSide }), NR));
  rib.name = name + '-tree-ribbons'; rib.frustumCulled = false; G.add(rib);
  const RB = [], TREE_RY = 0.7;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
  const poseRib = (t) => { RB.forEach((b, i) => { v.set(Math.sin(b.a) * b.r, b.y, Math.cos(b.a) * b.r); q.setFromEuler(e.set(Math.sin(t * 1.6 + b.ph) * 0.1, b.a, Math.sin(t * 1.2 + b.ph) * 0.06)); rib.setMatrixAt(i, m4.compose(v, q, sc.set(1, b.s, 1))); }); rib.instanceMatrix.needsUpdate = true; };
  function placeRibbons(geo) { // 손 닿는 높이(1.45~2.35m)에서 바깥 잎 면을 광선으로 찾아 그 바로 밖에 묶음(허공에 뜨거나 잎에 묻히지 않게)
    const rnd = rng(77), probe = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide })), rc = new T.Raycaster(), o = new T.Vector3(), d = new T.Vector3();
    probe.matrixWorld.copy(M4(T, 0, 0.16, 0, TREE_RY, treeH));
    RB.length = 0;
    for (let k = 0; k < 300 && RB.length < NR; k++) {
      const a = RB.length * 2.39996 + rnd() * 0.5, y = 1.45 + rnd() * 0.9;
      o.set(Math.sin(a) * 3, y, Math.cos(a) * 3); d.set(-Math.sin(a), 0, -Math.cos(a)); rc.set(o, d); rc.far = 3;
      const h = rc.intersectObject(probe, false)[0], r = h ? 3 - h.distance : 0;
      if (r > 0.45) RB.push({ a, y, r: r + 0.025, s: 0.75 + rnd() * 0.45, ph: rnd() * 6.28 });
    }
    probe.material.dispose(); rib.count = RB.length; poseRib(0);
  }
  putTree(codeCypress(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), false);
  if (vegPart) Promise.resolve().then(() => vegPart('cyp')).then((m) => { if (disposed || !m || !m.geometry) return; putTree(m.geometry, m.material, true); }).catch(() => {});
  return {
    group: G, mineCount: rack.mineCount,
    update(t) { rack.update(t); poseRib(t); },
    pickables: rack.pickables,
    dispose() { disposed = true; if (tree && tree.userData.shared) G.remove(tree); rack.dispose(); },
  };
}

// ---------- 3) 물에 녹는 편지 + 시공 우체통 ----------
// desk: 돌 탁자(누르면 편지 쓰기), box: 우체통(누르면 맡긴 편지 보기), float: 물 위 [시작, 끝](편지가 녹으며 흘러가는 길), waterY: 수면 높이.
// 맡긴 편지는 back(일) 뒤마다 한 번씩 '돌아옴'(돌아온 편지가 있으면 우체통이 은은하게 빛남). 기록은 이 기기에만.
export function createLetterPond(o) {
  const {
    T, parent, notify = () => {}, langIdx = 0, surfaceAt = () => 0, refreshShadow = () => {}, name = 'cn-letter', kind = 'letter',
    desk = { x: 0, z: 0, ry: 0 }, box = { x: 1.4, z: 0, ry: 0 }, float = [[0, -2], [0, -5]], waterY = -0.45, dissolve = 60, back = [7, 365], keepN = 30,
    key = 'psw-t5-letter', perDay = 1, ask = null, txt = {}, onDone = null, muted = siteMuted,
  } = o;
  const L = langFn(langIdx), say = sayer(notify), day = daily(key), DAY = 86400000;
  const group = new T.Group(); group.name = name; parent.add(group);
  const stone = new T.MeshStandardMaterial({ color: 0xa8a398, roughness: 0.92 }), bronze = new T.MeshStandardMaterial({ color: 0x55603f, metalness: 0.55, roughness: 0.42 });
  const add = (p, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const place = (g, s) => { g.position.set(s.x, surfaceAt(s.x, s.z), s.z); g.rotation.y = s.ry || 0; group.add(g); return g; };
  // 돌 탁자 + 편지지 묶음 + 벼루 · 붓
  const deskG = place(new T.Group(), desk); deskG.name = name + '-desk';
  add(deskG, new T.BoxGeometry(0.78, 0.1, 0.44), stone, 0, 0.05, 0); add(deskG, new T.BoxGeometry(0.5, 0.58, 0.3), stone, 0, 0.39, 0); add(deskG, new T.BoxGeometry(1.0, 0.08, 0.52), stone, 0, 0.72, 0);
  add(deskG, new T.BoxGeometry(0.22, 0.03, 0.16), new T.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.9 }), -0.18, 0.775, 0.03).rotation.y = 0.08;
  add(deskG, new T.BoxGeometry(0.13, 0.025, 0.09), new T.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5 }), 0.24, 0.772, -0.07);
  add(deskG, new T.CylinderGeometry(0.007, 0.004, 0.2, 6), new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.7 }), 0.22, 0.79, 0.07).rotation.z = Math.PI / 2;
  // 시공 우체통(청동): 받침 · 몸통 · 반원 지붕 · 넣는 틈 · 금 글씨 판
  const boxG = place(new T.Group(), box); boxG.name = name + '-box';
  add(boxG, new T.BoxGeometry(0.5, 0.1, 0.44), stone, 0, 0.05, 0); add(boxG, new T.BoxGeometry(0.42, 0.86, 0.36), bronze, 0, 0.53, 0);
  const cap = new T.CylinderGeometry(0.21, 0.21, 0.36, 20, 1, false, 0, Math.PI); cap.rotateX(Math.PI / 2); cap.rotateZ(Math.PI / 2); add(boxG, cap, bronze, 0, 0.96, 0);
  add(boxG, new T.BoxGeometry(0.24, 0.025, 0.02), new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 }), 0, 0.86, 0.181);
  const plateTex = canvasTex(T, 256, 160, (g, w, h) => { g.fillStyle = '#2c3324'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b25a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#e7c66d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 50px ${SERIF}`; g.fillText('时空信箱', w / 2, h * 0.44); g.font = '600 18px sans-serif'; g.fillText('TIME MAILBOX', w / 2, h * 0.78); });
  const plateMat = new T.MeshStandardMaterial({ map: plateTex, emissive: 0xffd27a, emissiveMap: plateTex, emissiveIntensity: 0.15, roughness: 0.5, metalness: 0.3 });
  add(boxG, new T.PlaneGeometry(0.32, 0.2), plateMat, 0, 0.6, 0.182).castShadow = false;
  const halo = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,214,140', 0.9, 0.35), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })));
  halo.position.set(0, 1.0, 0.2); halo.scale.set(0.9, 0.9, 1); boxG.add(halo);
  refreshShadow();
  // 편지 우체통 기록 [{t, text, seen:[돌아온 차례]}]
  const boxList = () => load(key + '-box', []).filter((r) => r && r.text);
  const dueOf = (r, now) => { for (let m = 0; m < back.length; m++) if (now >= r.t + back[m] * DAY && !(r.seen || []).includes(m)) return m; return -1; };
  const nextAt = (list, now) => { let b = Infinity; for (const r of list) for (const d of back) { const at = r.t + d * DAY; if (at > now && at < b) b = at; } return b; };
  // 물 위 편지 (종이 · 글씨 · 번지는 먹 · 물결 고리)
  const paperTex = canvasTex(T, 128, 168, (g, w, h) => { g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(110,130,120,.35)'; g.lineWidth = 1; for (let y = 22; y < h - 10; y += 14) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); } g.strokeRect(5, 5, w - 10, h - 10); });
  const ringTex = canvasTex(T, 128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.75, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const cloudTex = radialTex(T, '24,34,64', 0.7, 0.3);
  const flat = (w, h) => { const g = new T.PlaneGeometry(w, h); g.rotateX(-Math.PI / 2); return g; };
  const PG = flat(0.32, 0.42), UG = flat(1, 1);
  const letters = [];
  function spawn(rec) {
    const inkTex = canvasTex(T, 256, 336, (g, w, h) => { g.fillStyle = '#1f2a44'; g.textBaseline = 'top'; g.font = `600 27px ${SERIF}`; wrapLines(g, rec.text, w - 46, 8).forEach((ln, i) => g.fillText(ln, 22, 30 + i * 34)); g.font = '17px sans-serif'; g.textAlign = 'right'; g.fillStyle = 'rgba(31,42,68,.7)'; const d = new Date(rec.t); g.fillText(`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`, w - 20, h - 32); });
    const mk = (geo, mat, ro) => { const m = noPick(new T.Mesh(geo, mat)); m.renderOrder = ro; m.frustumCulled = false; group.add(m); return m; };
    const tm = (map, o2 = {}) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o2 });
    const paper = mk(PG, new T.MeshStandardMaterial({ map: paperTex, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 4);
    const ink = mk(PG, tm(inkTex, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 5), cloud = mk(UG, tm(cloudTex), 3), ring = mk(UG, tm(ringTex, { opacity: 0 }), 3);
    deskG.updateMatrix(); const s0 = new T.Vector3(0.05, 0.8, -0.12).applyMatrix4(deskG.matrix); // 탁자 위(연못 쪽) → group 기준
    letters.push({ t0: null, paper, ink, cloud, ring, inkTex, s0, yaw: (desk.ry || 0) + 0.2 }); // 시작 시각은 다음 update 에서 잡음
  }
  function freeLetter(l) { for (const m of [l.paper, l.ink, l.cloud, l.ring]) { group.remove(m); m.material.dispose(); } l.inkTex.dispose(); }
  let glowT = -9, glowOn = false;
  function update(t) {
    for (let i = letters.length - 1; i >= 0; i--) {
      const l = letters[i]; if (l.t0 === null) l.t0 = t;
      const age = t - l.t0, [a, b] = float;
      if (age < 1.2) { // 탁자에서 물 위로 살며시 놓음
        const k = smooth(age / 1.2); l.paper.position.set(l.s0.x + (a[0] - l.s0.x) * k, l.s0.y + (waterY + 0.012 - l.s0.y) * k + Math.sin(Math.PI * k) * 0.25, l.s0.z + (a[1] - l.s0.z) * k);
        l.paper.rotation.y = l.yaw; l.ink.position.copy(l.paper.position); l.ink.rotation.y = l.yaw; l.cloud.visible = l.ring.visible = false; continue;
      }
      const k = (age - 1.2) / dissolve;
      if (k >= 1) { freeLetter(l); letters.splice(i, 1); continue; }
      const e = 1 - (1 - k) * (1 - k), x = a[0] + (b[0] - a[0]) * e, z = a[1] + (b[1] - a[1]) * e, y = waterY + 0.012 + Math.sin(t * 1.3) * 0.003, yaw = l.yaw + k * 0.35, sc = 1 - 0.12 * smooth(k);
      l.paper.position.set(x, y, z); l.paper.rotation.y = yaw; l.paper.scale.setScalar(sc); l.paper.material.opacity = 0.96 * (1 - smooth((k - 0.3) / 0.7));
      l.ink.position.set(x, y + 0.002, z); l.ink.rotation.y = yaw; l.ink.scale.setScalar(sc * (1 + 0.15 * smooth(k / 0.55))); l.ink.material.opacity = 1 - smooth((k - 0.05) / 0.5);
      l.cloud.visible = true; l.cloud.position.set(x, waterY + 0.006, z); l.cloud.scale.setScalar(0.3 + 1.3 * smooth(k)); l.cloud.material.opacity = 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.25));
      const rk = (age - 1.2) / 2.6; l.ring.visible = rk < 1; if (rk < 1) { l.ring.position.set(x, waterY + 0.008, z); l.ring.scale.setScalar(0.3 + 1.5 * rk); l.ring.material.opacity = 0.55 * (1 - rk); }
    }
    if (t - glowT > 2) { glowT = t; const now = Date.now(); glowOn = boxList().some((r) => dueOf(r, now) >= 0); } // 돌아온 편지가 있으면 우체통이 빛남
    halo.material.opacity = glowOn ? 0.35 + 0.25 * Math.sin(t * 2.2) : 0; plateMat.emissiveIntensity = glowOn ? 0.5 + 0.3 * Math.sin(t * 2.2) : 0.15;
  }
  let busy = false;
  async function write() {
    const li = L();
    if (busy) return true;
    if (letters.length) { say(pickLang(txt.wait, li)); return true; }
    if (perDay && day.n >= perDay) { say(pickLang(txt.limit, li)); return true; }
    busy = true; const text = await askText(ask, pickLang(txt.ask, li), '', 60); busy = false;
    if (!text) return true;
    const n = day.add(), rec = { t: Date.now(), text, seen: [] };
    save(key + '-box', [...boxList(), rec].slice(-keepN)); spawn(rec); sfx('plop', { muted });
    say(pickLang(txt.first, li)); if (onDone) onDone({ kind, n });
    return true;
  }
  function readBox() {
    const li = L(), now = Date.now(), list = boxList();
    const due = list.map((r) => [r, dueOf(r, now)]).filter(([, m]) => m >= 0).sort((p, q2) => p[0].t - q2[0].t)[0];
    if (due) { const [r, m] = due; r.seen = [...(r.seen || []), m]; save(key + '-box', list); glowT = -9; sfx('clack', { muted }); say(fill(pickLang(txt.back, li), { text: r.text, date: fmtDate(new Date(r.t), li) })); return true; }
    if (!list.length) { say(pickLang(txt.empty, li)); return true; }
    const nx = nextAt(list, now), last = list[list.length - 1];
    say(fill(pickLang(nx < Infinity ? txt.box : txt.boxDone, li), { text: last.text, date: nx < Infinity ? fmtDate(new Date(nx), li) : '' }));
    return true;
  }
  return {
    group, update, activeLetters: () => letters.length,
    pickables: [{ mesh: deskG, kind, onPick: write }, { mesh: boxG, kind: kind + 'box', onPick: readBox }],
    dispose() { for (const l of letters) freeLetter(l); letters.length = 0; parent.remove(group); PG.dispose(); UG.dispose(); paperTex.dispose(); ringTex.dispose(); cloudTex.dispose(); disposeTree(group); },
  };
}

export function createChinaExperiences(o) {
  const { T, parent, surfaceAt, notify, langIdx, ask = null, petName = null, refreshShadow, onDone, spots = {}, vegPart = null } = o;
  const SP = { ...CHINA_EXP_SPOTS, ...spots }, base = { T, parent, surfaceAt, notify, langIdx, refreshShadow, onDone };
  const ribbon = createRibbonTree({ ...base, ...SP.ribbon, ask, txt: TXT.ribbon, vegPart });
  const lantern = createFloatLanterns({
    ...base, name: 'cn-lantern', kind: 'lantern', stand: SP.lantern.stand, route: SP.lantern.route, loop: true, waterY: SP.lantern.waterY, speed: 0.11, spread: 0.7, ambient: 12,
    perDay: 3, life: 86400, key: 'psw-t5-lantern', ask, petName, txt: TXT.lantern, look: { style: 'lotus', size: 0.34, glow: 0xffc68a, rgb: '255,200,140', ink: '#2b2622' },
  });
  const letter = createLetterPond({ ...base, name: 'cn-letter', kind: 'letter', desk: SP.letter.desk, box: SP.letter.box, float: SP.letter.float, waterY: SP.letter.waterY, key: 'psw-t5-letter', ask, txt: TXT.letter });
  const parts = { ribbon, lantern, letter };
  return {
    parts, spots: SP, blocks: chinaExpBlocks(SP),
    update(t, dt) { ribbon.update(t); lantern.update(t); letter.update(t, dt); },
    pickables: [...ribbon.pickables, ...lantern.pickables, ...letter.pickables],
    dispose() { for (const p of Object.values(parts)) p.dispose(); },
  };
}
