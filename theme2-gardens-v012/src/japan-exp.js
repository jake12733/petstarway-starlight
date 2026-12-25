// 테마6 일본 · 체험 묶음 (2026-12-21, 김민찬 대표 지시: 추모 공간 사이사이에 다시 오고 싶게 만드는 체험)
// exp-kit.js 로 일본 풍습 4가지를 둔다. 모두 '절(불교)' 쪽 풍습으로 고름: 일본은 반려동물 공양을 절에서 하고(回向院 · 慈恵院 등),
// 신사(도리이)는 죽음을 꺼리는 '부정(穢れ)' 생각이 있어 추모 행동을 두지 않음.
//   1. 사슴 센베이 (나라 공원)   대불전 앞 사슴 공원. 사슴이 다가와 고개 숙여 인사(나라 사슴만 하는 행동) → 센베이를 먹음. 하루 10장(한 묶음)
//   2. 범종 치기 (도다이지 종루) 대불전 동쪽. 당목을 당겨 한 번. 들어올 때 한 번 치고 나갈 때는 안 치는 예절('戻り鐘'을 피함)을 알려 줌
//   3. 도로 나가시 (등불 띄우기) 금각사 연못. 이름을 적은 종이 등이 연못을 돎. 오봉 마지막 밤 떠난 이를 배웅하는 풍습. 하루 3개, 하루 동안 떠 있음
//   4. 에마 걸기                 오층탑 옆. 소원 하나만 적는 나무판. 하루 1장, 내 것은 최근 12장까지 계속 걸려 있음
// 넣는 법 (펫스타웨이 작업창):
//   const JX = createJapanExperiences({ T, parent: scene, blocked, surfaceAt, notify, langIdx, loadGLTF, assetBase: 'assets/theme6/',
//     player: () => player, ask: (q, d) => 사이트 입력창(없으면 prompt), refreshShadow: () => { renderer.shadowMap.needsUpdate = true; }, onDone: (e) => 가까운 추모관 안내 });
//   TICKS.push((t, dt) => JX.update(t, dt)); pickables.push(...JX.pickables);  // pick() 에서 hit 을 찾으면 p.onPick(h) 를 부르면 됨
//   기존 서 있는 사슴(DEER 의 'st')과 그 circ 충돌은 빼고, 누운 사슴('lie')은 그대로 둬도 됨.
// 자리는 기존 명소 좌표로 정한 제안값(spots). 추모관 7곳 문 자리가 정해지면 겹치지 않게 spots 로 바꿔 넣으면 됨.
import { createHerd, createFloatLanterns, createWishRack, createBell, quadrupedGeo, woodGrain, pawPrint } from './exp-kit.js?v=20261222s1';

export const JAPAN_EXP_SPOTS = {
  deer: { x: 21, z: 6, r: 8.5 }, // 대불전(21, -19.5) 앞뜰 = 지금 사슴 공원 (x 12~31, z -3~15). 대불전 추모관 문(18.74, -8.8)에서 6m 넘게 떨어짐
  bell: { x: 37, z: -1, ry: Math.PI }, // 대불전 동쪽 (실제 도다이지 종루도 대불전 동쪽). ry: 당목 쪽(사람이 서는 쪽)이 서쪽 사슴 공원을 봄
  toro: { stand: { x: -10.6, z: 1.6, ry: Math.PI / 2 }, cx: -21, cz: 0.6, rx: 6.2, rz: 3.0, waterY: -0.45 }, // 금각사 연못(가운데 -21, 1 · 반지름 9.6 × 10.6, 수면 -0.45) 동쪽 물가
  ema: { x: -22.5, z: -45.8, ry: -Math.PI / 2 }, // 오층탑 자리(-27, -45) 동쪽. 앞면이 서쪽(탑 가는 길)을 봄. (2026-12-25) -20.6, -47 은 혼마루 돌벽(바닥선 x -21.37) 속에 반쯤 묻혀 겹쳐 보여서 벽 앞 1.1m · 석등(-23.4, -48.4) 옆으로
};
// 공용 미니맵(theme-minimap.js) extras 용: ry = 앞면(사람이 다가오는 쪽)이 보는 방향, 추모관 문과 같은 규칙(0 = +z)
export const JAPAN_EXP_MAP = [
  { id: 'deer', icon: '🦌', label: ['사슴 센베이', 'Deer senbei', '鹿せんべい', '喂鹿仙贝', '餵鹿仙貝'], x: 21, z: 6, ry: 0 },
  { id: 'bell', icon: '🔔', label: ['범종 치기', 'Temple bell', '梵鐘をつく', '敲梵钟', '敲梵鐘'], x: 37, z: -1, ry: -Math.PI / 2 },
  { id: 'toro', icon: '🏮', label: ['등불 띄우기', 'Floating lanterns', '灯籠流し', '放灯笼', '放燈籠'], x: -10.6, z: 1.6, ry: Math.PI / 2 },
  { id: 'ema', icon: '🪵', label: ['에마 걸기', 'Ema wishes', '絵馬を掛ける', '挂绘马', '掛繪馬'], x: -22.5, z: -45.8, ry: -Math.PI / 2 },
];

const TXT = {
  deer: {
    first: ['🦌 사슴이 다가와 고개를 숙여요. 나라 공원 사슴은 센베이를 달라고 이렇게 인사해요. 숙이면 바로 주세요(줄 듯 말 듯 하면 사슴이 놀라요). 오늘 센베이 {left}장 남았어요.', '🦌 The deer comes over and bows. Nara Park deer bow like this to ask for shika senbei. Give it right away (teasing startles them). {left} crackers left today.', '🦌 鹿が近づいてきて、おじぎをしました。奈良公園の鹿は、こうして鹿せんべいをおねだりします。おじぎをしたらすぐにあげてね(じらすと鹿がびっくりします)。今日のせんべいは残り{left}枚。', '🦌 小鹿走过来向你鞠躬。奈良公园的鹿会这样鞠躬讨要鹿仙贝。它一鞠躬就马上喂吧(逗它会让它受惊)。今天还剩{left}片。', '🦌 小鹿走過來向你鞠躬。奈良公園的鹿會這樣鞠躬討鹿仙貝。牠一鞠躬就馬上餵吧(逗牠會讓牠受驚)。今天還剩{left}片。'],
    more: ['🦌 냠냠, 센베이를 맛있게 먹었어요. 오늘 {left}장 남았어요.', '🦌 Munch munch, the deer enjoyed its cracker. {left} left today.', '🦌 もぐもぐ、おいしそうに食べました。今日は残り{left}枚。', '🦌 吧唧吧唧,小鹿吃得很香。今天还剩{left}片。', '🦌 吧唧吧唧,小鹿吃得很香。今天還剩{left}片。'],
    last: ['🦌 오늘 마지막 센베이를 맛있게 먹었어요. 내일 또 만나요.', '🦌 That was the last cracker for today. See you tomorrow.', '🦌 今日最後のせんべいをおいしそうに食べました。また明日ね。', '🦌 今天最后一片仙贝也吃完了。明天见。', '🦌 今天最後一片仙貝也吃完了。明天見。'],
    empty: ['🤲 오늘 센베이 {max}장을 다 줬어요. 빈손을 펴 보이면 사슴도 알아듣고 돌아가요. 내일 또 만나요.', "🤲 You've given all {max} crackers today. Show your empty hands and the deer will understand. See you tomorrow.", '🤲 今日のせんべい{max}枚をあげ終わりました。手を広げて見せると、鹿もわかって帰っていきます。また明日。', '🤲 今天的{max}片鹿仙贝都喂完了。摊开空空的双手,小鹿就会明白并离开。明天见。', '🤲 今天的{max}片鹿仙貝都餵完了。攤開空空的雙手,小鹿就會明白並離開。明天見。'],
  },
  bell: {
    first: ['🔔 데에엥… 종소리가 멀리 퍼져요. 일본 절에서는 들어올 때 한 번, 마음을 담아 종을 쳐요. 나갈 때 치는 건 피해요.', '🔔 Gooong… the sound rolls far away. At Japanese temples you ring the bell once as you arrive, with a wish in your heart. Avoid ringing it as you leave.', '🔔 ゴーン…鐘の音が遠くまで響きます。お寺では、お参りの始めに心をこめて一度つきます。帰りにつく「戻り鐘」は避けましょう。', '🔔 当——钟声悠远。在日本寺院,进寺时用心敲一下钟,离开时不要再敲。', '🔔 噹——鐘聲悠遠。在日本寺院,進寺時用心敲一下鐘,離開時不要再敲。'],
    more: ['🔔 오늘 {n}번째 종소리예요. 멀리 있는 아이에게도 닿기를.', '🔔 Bell #{n} today. May it reach your little one far away.', '🔔 今日{n}回目の鐘です。遠くにいるあの子にも届きますように。', '🔔 今天第{n}声钟响。愿它传到远方的毛孩子身边。', '🔔 今天第{n}聲鐘響。願它傳到遠方的毛孩子身邊。'],
  },
  toro: {
    ask: ['등불에 적을 아이 이름이나 짧은 말 (12자까지, 비워도 돼요)', 'Name or short message for your lantern (up to 12 characters, optional)', '灯籠に書く名前や短いことば(12文字まで・空欄でも大丈夫)', '写在灯笼上的名字或短语(最多12个字,可留空)', '寫在燈籠上的名字或短語(最多12個字,可留空)'],
    first: ["🏮 '{name}' 등불이 연못 위로 천천히 흘러가요. 오봉 마지막 밤, 등불을 물에 띄워 떠난 이를 배웅하는 '도로 나가시' 풍습이에요. 내 등불은 하루 동안 이 연못에 떠 있어요.", "🏮 Your lantern '{name}' drifts slowly across the pond. Floating lanterns on the last night of Obon to see off loved ones is called tōrō nagashi. Your lantern stays on this pond for a day.", '🏮 「{name}」の灯籠が池の上をゆっくり流れていきます。お盆の最後の夜、灯籠を水に流して故人を見送る「灯籠流し」です。あなたの灯籠は一日この池に浮かんでいます。', '🏮 「{name}」灯笼在池面上缓缓漂去。盂兰盆节最后一晚把灯笼放到水上、送别逝去的亲人,这就是日本的“灯笼流”。你的灯笼会在这个池塘上漂一整天。', '🏮 「{name}」燈籠在池面上緩緩漂去。盂蘭盆節最後一晚把燈籠放到水上、送別逝去的親人,這就是日本的「燈籠流」。你的燈籠會在這個池塘上漂一整天。'],
    more: ["🏮 '{name}' 등불을 하나 더 띄웠어요. 오늘 {left}개 더 띄울 수 있어요.", "🏮 You floated another lantern, '{name}'. {left} more today.", '🏮 「{name}」の灯籠をもう一つ流しました。今日はあと{left}つ流せます。', '🏮 又放了一盏「{name}」灯笼。今天还能再放{left}盏。', '🏮 又放了一盞「{name}」燈籠。今天還能再放{left}盞。'],
    last: ["🏮 '{name}' 등불까지 오늘 {max}개를 모두 띄웠어요. 내 등불들은 하루 동안 연못에 떠 있어요.", "🏮 With '{name}', you've floated all {max} lanterns today. They will stay on the pond for a day.", '🏮 「{name}」で今日の灯籠{max}つを流し終えました。あなたの灯籠は一日池に浮かんでいます。', '🏮 「{name}」灯笼放好了,今天的{max}盏都放完了。它们会在池上漂一整天。', '🏮 「{name}」燈籠放好了,今天的{max}盞都放完了。它們會在池上漂一整天。'],
    limit: ['🏮 오늘은 등불을 {max}개 모두 띄웠어요. 지금 내 등불 {n}개가 연못에 떠 있어요. 내일 다시 띄울 수 있어요.', "🏮 You've floated all {max} lanterns today. {n} of your lanterns are on the pond now. Come back tomorrow.", '🏮 今日は灯籠を{max}つすべて流しました。今あなたの灯籠が{n}つ池に浮かんでいます。また明日どうぞ。', '🏮 今天的{max}盏灯笼都放完了。现在池上漂着你的{n}盏灯笼。明天再来吧。', '🏮 今天的{max}盞燈籠都放完了。現在池上漂著你的{n}盞燈籠。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名前なし', '无名', '無名'],
  },
  ema: {
    ask: ['에마에 적을 소원이나 아이에게 하고 싶은 말 (40자까지)', 'Your wish or a message to your little one (up to 40 characters)', '絵馬に書く願いごとや、あの子へのことば(40文字まで)', '写在绘马上的愿望,或想对毛孩子说的话(最多40字)', '寫在繪馬上的願望,或想對毛孩子說的話(最多40字)'],
    first: ['🪵 에마를 걸었어요. 에마는 소원을 하나만 적어 거는 나무판이에요. 다시 오면 내 에마가 그대로 걸려 있어요.', '🪵 You hung an ema. An ema is a wooden plaque where you write just one wish. It will still be hanging here when you come back.', '🪵 絵馬を掛けました。絵馬には願いを一つだけ書きます。また来たときも、あなたの絵馬はここに掛かっています。', '🪵 绘马挂好了。绘马是只写一个愿望的小木牌。下次再来,你的绘马还会挂在这里。', '🪵 繪馬掛好了。繪馬是只寫一個願望的小木牌。下次再來,你的繪馬還會掛在這裡。'],
    more: ['🪵 에마를 하나 더 걸었어요.', '🪵 You hung another ema.', '🪵 絵馬をもう一枚掛けました。', '🪵 又挂了一块绘马。', '🪵 又掛了一塊繪馬。'],
    limit: ['🪵 에마는 하루에 한 장이에요. 오늘 건 에마는 걸이 가운데 줄에 있어요. 내일 또 적어 주세요.', '🪵 One ema per day. Today’s ema is on the middle row. Write another tomorrow.', '🪵 絵馬は一日一枚です。今日の絵馬は真ん中の段にあります。また明日書いてくださいね。', '🪵 绘马每天一块。今天的绘马在中间一排。明天再来写吧。', '🪵 繪馬每天一塊。今天的繪馬在中間一排。明天再來寫吧。'],
  },
};

// 에마 앞면 그림: 0 = 사슴과 단풍잎(나라), 1 = 벚꽃과 발자국
function emaArt(g, w, h, k) {
  woodGrain(g, w, h, '#d2a86f', 11 + k);
  g.strokeStyle = 'rgba(70,40,20,.55)'; g.lineWidth = 3; g.strokeRect(10, h * 0.3, w - 20, h * 0.64);
  if (k === 0) {
    g.fillStyle = '#6b3d22'; // 사슴 옆모습
    g.beginPath(); g.ellipse(w * 0.46, h * 0.62, w * 0.17, h * 0.09, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(w * 0.58, h * 0.58); g.lineTo(w * 0.66, h * 0.42); g.lineTo(w * 0.7, h * 0.45); g.lineTo(w * 0.64, h * 0.62); g.fill();
    g.beginPath(); g.ellipse(w * 0.69, h * 0.42, w * 0.05, h * 0.035, -0.4, 0, Math.PI * 2); g.fill();
    g.fillRect(w * 0.66, h * 0.33, 3, h * 0.07); g.fillRect(w * 0.7, h * 0.34, 3, h * 0.06);
    for (const lx of [0.34, 0.4, 0.52, 0.57]) g.fillRect(w * lx, h * 0.68, 4, h * 0.17);
    g.fillStyle = '#f5ead8'; for (const [sx, sy] of [[0.4, 0.58], [0.45, 0.56], [0.5, 0.59], [0.43, 0.62]]) { g.beginPath(); g.arc(w * sx, h * sy, 2.5, 0, 6.283); g.fill(); }
    g.fillStyle = '#c4342a'; g.save(); g.translate(w * 0.2, h * 0.45); for (let i = 0; i < 5; i++) { g.rotate((Math.PI * 2) / 5); g.beginPath(); g.ellipse(0, -h * 0.05, w * 0.018, h * 0.05, 0, 0, Math.PI * 2); g.fill(); } g.restore();
  } else {
    for (const [cx, cy, s] of [[0.27, 0.5, 1], [0.7, 0.58, 0.8], [0.5, 0.78, 0.7]]) {
      g.save(); g.translate(w * cx, h * cy); g.fillStyle = '#f2b5c4';
      for (let i = 0; i < 5; i++) { g.rotate((Math.PI * 2) / 5); g.beginPath(); g.ellipse(0, -h * 0.06 * s, w * 0.03 * s, h * 0.06 * s, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#c94f6d'; g.beginPath(); g.arc(0, 0, w * 0.012 * s + 2, 0, 6.283); g.fill(); g.restore();
    }
    pawPrint(g, w * 0.5, h * 0.52, h * 0.12, 'rgba(110,60,40,.7)');
  }
}
function emaMine(g, w, h, { text, date }) {
  woodGrain(g, w, h, '#dcb37b', 17);
  g.strokeStyle = 'rgba(70,40,20,.5)'; g.lineWidth = 3; g.strokeRect(10, h * 0.3, w - 20, h * 0.64);
  g.fillStyle = '#2b1d14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 25px "Noto Sans KR","Noto Sans JP",sans-serif';
  const lines = []; let cur = '';
  for (const ch of Array.from(text || '')) { const t = cur + ch; if (g.measureText(t).width > w * 0.8 && cur) { lines.push(cur); cur = ch; } else cur = t; }
  if (cur) lines.push(cur); lines.length = Math.min(lines.length, 3);
  lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.58 + (i - (lines.length - 1) / 2) * 29));
  g.font = '17px sans-serif'; g.fillStyle = 'rgba(43,29,20,.7)'; g.fillText(`${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`, w * 0.5, h * 0.88);
  pawPrint(g, w * 0.86, h * 0.86, 12, 'rgba(160,50,50,.8)');
  g.fillStyle = '#3a2a1e'; g.beginPath(); g.arc(w / 2, h * 0.16, 5, 0, 6.283); g.fill();
}

export function createJapanExperiences(o) {
  const { T, parent, blocked, surfaceAt, notify, langIdx, loadGLTF = null, assetBase = 'assets/theme6/', player = null, ask = null, petName = null, refreshShadow, onDone, spots = {} } = o;
  const SP = { ...JAPAN_EXP_SPOTS, ...spots }, base = { T, parent, blocked, surfaceAt, notify, langIdx, refreshShadow, onDone };
  const deer = createHerd({
    ...base, name: 'jp-deer', kind: 'deer', loadGLTF, assetBase, model: 'jp-deer.dr.glb', center: { x: SP.deer.x, z: SP.deer.z }, radius: SP.deer.r, count: 6, seed: 61,
    len: 1.4, wid: 0.42, speed: 0.55, turn: 1.6, near: 1.7, graze: [0.8, 0.75], bowAng: [0.45, 0.45], player, key: 'psw-t6-senbei', perDay: 10, txt: TXT.deer,
    neckRe: /^bone_6$/, headRe: /^bone_7$/, // Tripo '기타' 뼈대: 이름이 몸 위치와 안 맞음(Head_0 = 엉덩이). 뼈 위치로 찾음: bone_6 = 목 밑동, bone_7 = 목 가운데(머리 bone_8 은 굽히면 갈고리처럼 보여서 목을 나눠 굽힘)
    fallback: (TT) => quadrupedGeo(TT, { len: 1.25, h: 1.25, color: 0x9a5f33, belly: 0xe9dcc6, dark: 0x2b211b, headLen: 0.28, ear: 0.14, spots: 18, rump: 0xf4efe6 }),
  });
  const bell = createBell({
    ...base, name: 'jp-bell', kind: 'bell', loadGLTF, assetBase, towerModel: 'jp-shoro.dr.glb', bellModel: 'jp-bell.dr.glb',
    x: SP.bell.x, z: SP.bell.z, ry: SP.bell.ry, bellH: 1.6, bellR: 0.46, hangY: 2.77, towerW: 2.2, key: 'psw-t6-bell', txt: TXT.bell, f0: 98, long: 10, // 종루 모델: 가로 4m, 기단 윗면 0.63m, 천장 2.77m, 기둥 ±1.07 × ±0.96
  });
  const route = []; for (let k = 0; k < 36; k++) { const a = (k / 36) * Math.PI * 2; route.push([SP.toro.cx + Math.cos(a) * SP.toro.rx, SP.toro.cz + Math.sin(a) * SP.toro.rz]); }
  const toro = createFloatLanterns({
    ...base, name: 'jp-toro', kind: 'toro', stand: SP.toro.stand, route, loop: true, waterY: SP.toro.waterY, speed: 0.1, spread: 0.7, ambient: 9,
    perDay: 3, life: 86400, key: 'psw-t6-toro', ask, petName, txt: TXT.toro, look: { style: 'toro', size: 0.32, band: '#b3262c' },
  });
  const ema = createWishRack({
    ...base, name: 'jp-ema', kind: 'ema', x: SP.ema.x, z: SP.ema.z, ry: SP.ema.ry, cols: 12, rows: 3, width: 2.4, h0: 1.0, dh: 0.4, fillRatio: 0.72, keep: 12,
    key: 'psw-t6-ema', perDay: 1, ask, txt: TXT.ema, look: { shape: 'ema', w: 0.15, h: 0.105, cord: 0.07, cordColor: 0xc8372d, wood: 0x5a3a22, roof: 0x4a5a4e, art: emaArt, mine: emaMine, maxChars: 40 },
  });
  const parts = { deer, bell, toro, ema };
  return {
    parts, spots: SP,
    update(t, dt) { deer.update(t, dt); bell.update(t); toro.update(t); ema.update(t); },
    pickables: [...deer.pickables, ...bell.pickables, ...toro.pickables, ...ema.pickables],
    dispose() { for (const p of Object.values(parts)) p.dispose(); },
  };
}
