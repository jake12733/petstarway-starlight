// 테마8 인도 · 명소 체험 (2026-12-22, 대표 카톡 12-21 '인디아 게이트 · 찬드 바오리처럼 각 공간에는 체험을' · 12-14 '황금 사원, 마하보디에 다른 체험' · 펫스타웨이 작업창 부탁, 719S)
// 추모관이 없는 명소 네 곳에 다시 오고 싶은 체험을 하나씩 둠. 점광원 · 그림자 없음, 멀면 숨기고 계산도 쉼(한 장면 그리기 많아야 10번).
//   1. 연(패탕) 날리기  인디아 게이트 서남쪽 잔디(아치 서남 모서리에서 20m 넘게, 아치는 연 너머 먼 배경). 하루 1개, 이름 적은 연이 내일 이맘때까지 하늘에 머물다 천천히 감겨 내려옴
//   2. 계단 우물 디야   찬드 바오리 북쪽 돌 광장. 하루 1개, 맨 윗단 난간 위 디야 곁에 흰 이름표, 7일 켜짐. 난간과 남쪽 회랑에는 다른 이들의 디야가 켜져 있음
//   3. 새 물그릇 나무   황금 사원 북동쪽 잔디(연못 · 광장 건너). 하루 한 번 이름표 단 흙 물그릇에 물을 채우면 하루 동안 참새들이 와서 마시고, 지나면 말라 다시 채우러 옴
//   4. 조용한 1분 벤치  마하보디 북쪽 큰 나무 동쪽 잔디. 하루 한 번, 벤치 곁에 1분 머물면 빛 잎에 이름이 잠깐 떴다 사라지고 옆 돌 위에 오늘의 빛 점(지난 7일)
// 황금 사원 · 마하보디(12-14 결정: 종교 상징 없는 건축 모형): 연못 · 성수에 물건이나 이름을 띄우지 않음(SGPC 안내), 기도 · 의식 흉내 없음, 먹이(곡식) · 비둘기 없음(뭄바이 2025 비둘기 먹이 금지).
//   보리수 잎 따기 · 이름 쓴 잎 남기기 · 불상 · 경전 · 기도 깃발 · 명상 자세 안내 없음. 물그릇 물은 날마다 갈기(인도 동물복지위원회 AWBI 2023 권고: 깨끗한 곳에 새 · 동물 물그릇, 물은 매일 갈기).
// 문화 주의(2026-12-22 조사): 연싸움 · 줄 끊기 · 떨어지는 연 없음(유리 가루 연줄은 금지, 새와 사람이 다치고 이별을 떠올림), 실은 면실. 한 연에 주황 · 흰 · 초록(국기 빛깔)을 함께 쓰지 않음.
//   아치 · 캐노피 · 문 아래 불꽃(군인 추모) 근처에는 이름도 불꽃도 두지 않음. 디야는 맨 윗단 난간과 회랑에만(우물 바닥 · 물 위 없음), 주둥이가 남쪽(+z)을 보지 않게(남쪽 등은 죽음의 신에게 켜는 등).
//   여신 · 사원 · 예배 동작 · 티카 · 기름 이름 없음. 이름은 밟는 바닥이 아니라 난간 위 흰 이름표에. 글에 숫자 4 · 13 을 쓰지 않음, 이름 글씨는 먹색.
// 넣는 법(starlight-theme8-india.js): 가까이 오면 createIndiaLandmarkExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, ask, petName, onDone }),
//   매 프레임 update(t, dt), pickables.push(...pickables)(lm: true, kind 'kite' · 'swdiya' · 'birdbowl' · 'quiet', 맞으면 p.onPick(h)), 충돌 indiaLandmarkBlocks() 의 [x, z, r] 를 circ 로, 미니맵 IN_LM_MAP.
import { canvasTex, load, save, daily, pickLang, fill, askText, sfx, siteMuted, wrapLines, pawPrint, part, merge, rng, langFn, sayer, noPick, smooth, disposeTree } from './exp-kit.js?v=20261222s1';

const PI = Math.PI;
// 찬드 바오리(테마8 stepwellBuild 와 같은 수): 구덩이 x 60~84 · z 58~82, 난간 = 구덩이 0.3m 바깥(윗면 0.845, 2m마다 0.42m 기둥), 남쪽 회랑 단(윗면 y) 앞쪽 z 81.3
const WELL = { x0: 60, x1: 84, z0: 58, z1: 82, off: 0.3, top: 0.845, post: 2, galZ: 81.3, galY: [-2.16, 0.94, 4.04] };
export const IN_LM_SPOTS = {
  // 인디아 게이트(아치 80, -40 · 서쪽을 봄) 서남쪽 잔디: 남쪽 님나무 줄(z -26)과 동쪽 돌 광장(x 62~) 사이. 앞면(사람 쪽) = 서남쪽 → 사람은 가게와 연, 그 너머 아치를 봄
  // wind = 연이 가는 쪽(동남동: 사람 눈에 연이 아치 오른쪽 하늘에 떠서 아치와 겹치지 않음, 아치에서 25m 넘게). slots = 내 연 자리 [바람 쪽 거리, 옆, 높이], sky = 다른 이들의 연(아치 x 74~ 위는 비움)
  kite: { x: 55.5, z: -19.5, ry: -PI / 4, wind: [0.97, 0.24], slots: [[9, -2, 8.5], [11, 1.5, 10], [7, 3.5, 7]],
    sky: [[38, 22, -30], [44, 26, -58], [62, 20, -62], [66, 24, -4], [36, 18, -6], [54, 28, -36]] },
  // 찬드 바오리 북쪽 돌 광장(z 50~57.4), 난간에서 1.5m. 앞면 = 북쪽. 내 디야 = 받침 동쪽 북쪽 난간 칸 셋(서쪽부터 2 · 3 · 4번째 칸, x 64~69)
  diya: { x: 62.7, z: 55.9, ry: PI, gaps: [2, 3, 4] },
  // 황금 사원(연못 -84~-60 · -74~-50) 북동쪽 잔디: 님나무 둘(-52, -68 · -40, -68) 사이, 남쪽 길(z -64~-60)에서 보임. 앞면(내 물그릇 · 이름표) = 남쪽
  bowl: { x: -46.5, z: -68.5, ry: 0 },
  // 마하보디 북쪽 큰 나무(보리수 -70, -28, 잎 그늘 x -64 까지) 동쪽 잔디. 벤치는 서쪽에서 20도 남쪽을 봐 큰 나무와 사원이 앞에, 기도 공간(-74, -38.5, 16m)은 뒤쪽 오른편 시야 밖. 사원 돌 난간(z -21)에서 7m
  quiet: { x: -61.5, z: -28.5, ry: -1.22 },
};
// 공용 미니맵(theme-minimap.js) extras 용. ry = 앞면이 보는 방향(0 = +z)
export const IN_LM_MAP = [
  { id: 'kite', icon: '🪁', label: ['연(패탕) 날리기', 'Kite flying (patang)', '凧(パタン)あげ', '放风筝', '放風箏'], x: IN_LM_SPOTS.kite.x, z: IN_LM_SPOTS.kite.z, ry: IN_LM_SPOTS.kite.ry },
  { id: 'diya', icon: '🪔', label: ['계단 우물 디야 밝히기', 'Light a diya at the stepwell', '階段井戸のディヤ', '阶梯井油灯', '階梯井油燈'], x: IN_LM_SPOTS.diya.x, z: IN_LM_SPOTS.diya.z, ry: IN_LM_SPOTS.diya.ry },
  { id: 'bowl', icon: '🐦', label: ['새 물그릇 나무', 'Water pots for birds', '鳥の水がめの木', '小鸟饮水罐', '小鳥飲水罐'], x: IN_LM_SPOTS.bowl.x, z: IN_LM_SPOTS.bowl.z, ry: IN_LM_SPOTS.bowl.ry },
  { id: 'quiet', icon: '🍃', label: ['조용한 1분 벤치', 'Quiet minute bench', '静かな1分のベンチ', '安静一分钟长椅', '安靜一分鐘長椅'], x: IN_LM_SPOTS.quiet.x, z: IN_LM_SPOTS.quiet.z, ry: IN_LM_SPOTS.quiet.ry },
];
// 사람이 못 들어가게 막을 원 [x, z, 반지름]: 연 가게(탁자 · 대 · 연줄 매는 긴 대) · 디야 받침 · 물그릇 나무(매단 물그릇 바깥까지) · 벤치(옆 작은 돌까지, 가운데를 돌 쪽으로 0.25m)
export const indiaLandmarkBlocks = (sp = IN_LM_SPOTS) => [[sp.kite.x, sp.kite.z, 0.95], [sp.diya.x, sp.diya.z, 0.42], [sp.bowl.x, sp.bowl.z, 1.35],
  [sp.quiet.x + Math.cos(sp.quiet.ry) * 0.25, sp.quiet.z - Math.sin(sp.quiet.ry) * 0.25, 1.15]];

const TXT = {
  kite: {
    ask: ['연에 적을 아이 이름 (12자까지, 비워도 돼요)', 'Name to write on your kite (up to 12 characters, optional)', '凧に書く、あの子の名前(12文字まで・空欄でも大丈夫)', '写在风筝上的名字(最多12个字,可留空)', '寫在風箏上的名字(最多12個字,可留空)'],
    first: ["🪁 '{name}' 연이 바람을 타고 하늘로 올랐어요. 델리에서는 8월이면 옥상과 공원마다 연(패탕)이 하늘을 채워요. 여기서는 줄을 끊는 연싸움 없이 부드러운 면실로만 날려요. 연은 내일 이맘때까지 하늘에 머물다가 천천히 감겨 내려와요. 하늘을 올려다보세요.", "🪁 Your kite '{name}' has caught the wind and risen into the sky. In Delhi, every August the rooftops and parks fill the sky with kites (patang). Here we fly with soft cotton string only, with no kite fights or cut lines. Your kite stays up until this time tomorrow, then is gently reeled back in. Look up at the sky.", '🪁 「{name}」の凧が風に乗って空へ上がりました。デリーでは8月になると、屋上や公園の空が凧(パタン)でいっぱいになります。ここでは糸を切り合う凧合戦はせず、やわらかい木綿の糸だけで揚げます。凧は明日の今ごろまで空にとどまり、そのあとゆっくり巻き取られます。空を見上げてみてください。', '🪁 「{name}」风筝乘着风飞上了天空。在德里,每到八月,屋顶和公园的上空都飞满了风筝(帕唐)。这里不比赛割线,只用柔软的棉线放飞。风筝会在空中停留到明天这个时候,然后被慢慢收回。抬头看看天空吧。', '🪁 「{name}」風箏乘著風飛上了天空。在德里,每到八月,屋頂和公園的上空都飛滿了風箏(帕唐)。這裡不比賽割線,只用柔軟的棉線放飛。風箏會在空中停留到明天這個時候,然後被慢慢收回。抬頭看看天空吧。'],
    limit: ['🪁 연은 하루에 하나예요. 오늘 날린 연이 하늘에서 바람을 타고 있어요. 내일 또 와 주세요.', "🪁 One kite a day. Today's kite is riding the wind up there. See you tomorrow.", '🪁 凧は一日ひとつです。今日の凧が空で風に乗っています。また明日来てください。', '🪁 风筝每天一只。今天放的风筝正在天上乘风飞翔。明天再来吧。', '🪁 風箏每天一隻。今天放的風箏正在天上乘風飛翔。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名なし', '无名', '無名'],
  },
  diya: {
    ask: ['디야 곁 이름표에 적을 아이 이름 (12자까지, 비워도 돼요)', 'Name for the little card beside your diya (up to 12 characters, optional)', 'ディヤのそばの名札に書く、あの子の名前(12文字まで・空欄でも大丈夫)', '写在油灯旁小名牌上的名字(最多12个字,可留空)', '寫在油燈旁小名牌上的名字(最多12個字,可留空)'],
    first: ["🪔 '{name}' 디야를 계단 우물 맨 윗단 난간에 밝혔어요. 찬드 바오리는 천 년이 넘은 라자스탄의 계단 우물이에요. 아바네리 축제 때면 불빛과 장식이 우물 곳곳을 밝혀요. 아이 이름을 한 번 불러 주고, 잠시 조용히 불빛을 바라봐요. 이 디야는 7일 동안 켜져 있어요. 내일 또 와 주세요.", "🪔 You lit a diya for '{name}' on the top railing of the stepwell. Chand Baori in Rajasthan is more than a thousand years old, and during the Abhaneri Festival lights and decorations bring it alive. Say your companion's name once, then watch the small flame quietly for a moment. This diya stays lit for 7 days. Come again tomorrow.", '🪔 「{name}」のディヤを階段井戸のいちばん上の手すりに灯しました。チャンド・バオリはラージャスターンにある千年以上前の階段井戸で、アバネリ祭りのときには明かりと飾りが井戸を彩ります。あの子の名前を一度呼んで、しばらく静かに灯りを見つめましょう。このディヤは7日間灯っています。また明日来てください。', '🪔 你在阶梯井最上层的栏杆上为「{name}」点亮了一盏油灯(迪亚)。月亮阶梯井(Chand Baori)位于拉贾斯坦邦,已有一千多年历史,每逢阿巴内里节,灯光和装饰会点亮整座阶梯井。轻轻唤一声它的名字,再安静地看一会儿灯火吧。这盏灯会亮7天。明天再来吧。', '🪔 你在階梯井最上層的欄杆上為「{name}」點亮了一盞油燈(迪亞)。月亮階梯井(Chand Baori)位於拉賈斯坦邦,已有一千多年歷史,每逢阿巴內里節,燈光和裝飾會點亮整座階梯井。輕輕喚一聲牠的名字,再安靜地看一會兒燈火吧。這盞燈會亮7天。明天再來吧。'],
    limit: ['🪔 디야는 하루에 하나예요. 오늘 밝힌 디야가 난간에서 빛나고 있어요. 내일 또 와 주세요.', "🪔 One diya a day. Today's diya is glowing on the railing. See you tomorrow.", '🪔 ディヤは一日ひとつです。今日灯したディヤが手すりで光っています。また明日来てください。', '🪔 油灯每天一盏。今天点亮的油灯正在栏杆上发光。明天再来吧。', '🪔 油燈每天一盞。今天點亮的油燈正在欄杆上發光。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名なし', '无名', '無名'],
  },
  bowl: {
    ask: ['물그릇 이름표에 적을 아이 이름 (12자까지, 비워도 돼요)', 'Name for the tag on your water pot (up to 12 characters, optional)', '水がめの名札に書く、あの子の名前(12文字まで・空欄でも大丈夫)', '写在水罐名牌上的名字(最多12个字,可留空)', '寫在水罐名牌上的名字(最多12個字,可留空)'],
    first: ["🐦 '{name}' 이름표를 단 물그릇에 맑은 물을 채웠어요. 인도에서는 더운 날이면 새와 길 위의 동물들이 마실 수 있게 깨끗한 곳에 물그릇을 내놓고, 물은 날마다 갈아 줘요. 이 물은 하루가 지나면 말라요. 아이에게 물을 갈아 주던 마음으로 내일 또 채워 주세요.", "🐦 You filled the pot tagged '{name}' with fresh water. In India, people set out water bowls in clean places on hot days so birds and street animals can drink, and change the water every day. This water dries up after a day. Come back tomorrow and refill it, the way you used to change your companion's water.", '🐦 「{name}」の名札をつけた水がめに、きれいな水を満たしました。インドでは暑い日、鳥や道ばたの動物が飲めるよう清潔な場所に水の器を置き、水は毎日替えます。この水は一日たつと乾いてしまいます。あの子の水を替えてあげた気持ちで、また明日満たしてください。', '🐦 你在挂着「{name}」名牌的水罐里装满了清水。在印度，炎热的日子里人们会在干净的地方放上水碗，让鸟儿和街头的动物喝水，并且每天换水。这些水过一天就会干。像当年给它换水那样，明天再来添水吧。', '🐦 你在掛著「{name}」名牌的水罐裡裝滿了清水。在印度，炎熱的日子裡人們會在乾淨的地方放上水碗，讓鳥兒和街頭的動物喝水，並且每天換水。這些水過一天就會乾。像當年給牠換水那樣，明天再來添水吧。'],
    again: ["🐦 '{name}' 물그릇에 새 물을 채웠어요. 참새들이 곧 마시러 와요. 내일 또 갈아 주세요.", "🐦 Fresh water in the pot for '{name}'. The sparrows will come to drink soon. Change it again tomorrow.", '🐦 「{name}」の水がめに新しい水を入れました。スズメたちがすぐ飲みに来ます。また明日替えてください。', '🐦 给「{name}」的水罐换上了新水。麻雀很快就会来喝。明天再来换吧。', '🐦 給「{name}」的水罐換上了新水。麻雀很快就會來喝。明天再來換吧。'],
    limit: ['🐦 물은 하루에 한 번 갈아 주면 충분해요. 오늘 채운 물그릇에 참새들이 다녀가요. 내일 또 와 주세요.', '🐦 Fresh water once a day is enough. Sparrows are visiting the pot you filled today. See you tomorrow.', '🐦 水は一日一回替えれば十分です。今日満たした水がめにスズメたちが来ています。また明日来てください。', '🐦 水每天换一次就够了。麻雀正飞到你今天添满的水罐边。明天再来吧。', '🐦 水每天換一次就夠了。麻雀正飛到你今天添滿的水罐邊。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名なし', '无名', '無名'],
  },
  quiet: {
    ask: ['잠시 마음에 둘 아이 이름 (12자까지, 비워도 돼요)', 'Name to hold in your heart for a moment (up to 12 characters, optional)', 'しばらく心に置く、あの子の名前(12文字まで・空欄でも大丈夫)', '静静放在心里的名字(最多12个字,可留空)', '靜靜放在心裡的名字(最多12個字,可留空)'],
    start: ["🍃 '{name}' 이름을 마음에 두고 1분 동안 벤치 곁에 조용히 머물러요. 벤치 곁을 떠나면 멈춰요.", "🍃 Hold '{name}' in your heart and stay quietly by the bench for one minute. It stops if you walk away.", '🍃 「{name}」の名前を心に置いて、1分間ベンチのそばで静かに過ごしましょう。ベンチを離れると止まります。', '🍃 把「{name}」放在心里，在长椅旁安静地待上1分钟。离开长椅就会停止。', '🍃 把「{name}」放在心裡，在長椅旁安靜地待上1分鐘。離開長椅就會停止。'],
    during: ['🍃 지금 조용한 1분을 보내는 중이에요. 조금만 더 함께 있어요.', '🍃 Your quiet minute is under way. Stay a little longer.', '🍃 いま静かな1分の途中です。もう少しだけ一緒にいましょう。', '🍃 安静的一分钟还在进行，再多待一会儿吧。', '🍃 安靜的一分鐘還在進行，再多待一會兒吧。'],
    stop: ['🍃 괜찮아요. 다음에 다시 벤치에 들러 잠시 쉬어 가요.', '🍃 That is all right. Stop by the bench again another time.', '🍃 大丈夫です。またベンチに寄って、ひと休みしてください。', '🍃 没关系，下次再来长椅坐一会儿吧。', '🍃 沒關係，下次再來長椅坐一會兒吧。'],
    far: ['🍃 벤치 곁으로 다가와 다시 눌러 주세요.', '🍃 Come closer to the bench and tap it again.', '🍃 ベンチのそばまで来て、もう一度押してください。', '🍃 走近长椅后再点一次吧。', '🍃 走近長椅後再點一次吧。'],
    done: ["🍃 1분이 지났어요. 빛 잎 하나에 '{name}' 이름이 잠깐 떠올랐다가 사라져요. 마하보디 사원을 찾는 사람들은 큰 나무 곁에서 말없이 머물다 가요. 오늘의 고요는 옆 돌 위에 작은 빛 하나로 남았어요. 내일 또 와 주세요.", "🍃 A minute has passed. '{name}' appears for a moment on a leaf of light, then fades away. People who visit the Mahabodhi Temple linger in silence beside the great tree. Today's quiet stays as a small light on the stone beside the bench. Come again tomorrow.", '🍃 1分たちました。光の葉に「{name}」の名前が一瞬浮かび、消えていきます。マハーボーディ寺院を訪れる人は、大きな木のそばで黙ってしばらく過ごします。今日の静けさは、となりの石の上に小さな光として残りました。また明日来てください。', '🍃 一分钟过去了。「{name}」的名字在一片光叶上浮现片刻，然后慢慢消失。来到摩诃菩提寺的人们会在大树旁静静地待一会儿。今天的宁静化作一点小光，留在旁边的石头上。明天再来吧。', '🍃 一分鐘過去了。「{name}」的名字在一片光葉上浮現片刻，然後慢慢消失。來到摩訶菩提寺的人們會在大樹旁靜靜地待一會兒。今天的寧靜化作一點小光，留在旁邊的石頭上。明天再來吧。'],
    limit: ['🍃 조용한 1분은 하루에 한 번이에요. 오늘의 빛은 옆 돌 위에 남아 있어요. 내일 또 와 주세요.', "🍃 One quiet minute a day. Today's light stays on the stone. See you tomorrow.", '🍃 静かな1分は一日一回です。今日の光はとなりの石の上に残っています。また明日来てください。', '🍃 安静的一分钟每天一次。今天的光留在旁边的石头上。明天再来吧。', '🍃 安靜的一分鐘每天一次。今天的光留在旁邊的石頭上。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名なし', '无名', '無名'],
  },
};

const Mq = (T, x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
// 누르기 상자(안 보임): 가게 · 받침의 빈틈(탁자 위 · 대 사이)을 눌러도 눌리게. 보이지 않아도 광선은 맞음(그리기 없음)
const hitBox = (T, w, h, d, y) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial()); m.position.y = y; m.visible = false; m.name = 'in-lm-hit'; return m; };
const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans SC",sans-serif';
// 이름 넣기: 큰 글씨부터 줄여 한 줄에 들면 한 줄, 안 되면 두 줄(가운데에 가까운 띄어쓰기에서 끊고, 띄어쓰기가 없으면 글자에서)
function fitLines(g, text, maxW, fs, min, weight = 600) {
  const font = (f) => { g.font = `${weight} ${f}px ${FONT}`; }, fits = (s) => g.measureText(s).width <= maxW;
  for (let f = fs; f >= min; f -= 2) { font(f); if (fits(text)) return { fs: f, lines: [text] }; }
  const sp = [...text.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0];
  const two = sp != null ? [text.slice(0, sp), text.slice(sp + 1)] : null;
  for (let f = fs; f >= min; f -= 2) { font(f); if (two && two.every(fits)) return { fs: f, lines: two }; if (!two && wrapLines(g, text, maxW, 3).length <= 2) break; }
  return { fs: Math.max(min, Number(g.font.match(/(\d+)px/)[1])), lines: wrapLines(g, text, maxW, 2) };
}

// ---------- 1) 연(패탕) 날리기 ----------
// 패탕: 위가 조금 긴 마름모 + 아래 작은 세모 꼬리. 앞면 +z, 원점 = 실 매는 가운데(뒤로 살짝 휨). uv = (x + 0.5, (y + 0.66) / 1.22), half 1 = 위 반 · 2 = 아래 반과 꼬리
const KV = { t: [0, 0.56], r: [0.5, 0.06], b: [0, -0.46], l: [-0.5, 0.06], c: [0, 0.06] };
function kiteGeo(T, S, half = 0) {
  const P = [], U = [], tri = (...ps) => { for (const p of ps) { P.push(p[0] * S, p[1] * S, p === KV.c ? -0.05 * S : 0); U.push(p[0] + 0.5, (p[1] + 0.66) / 1.22); } };
  if (half !== 2) { tri(KV.t, KV.l, KV.c); tri(KV.t, KV.c, KV.r); }
  if (half !== 1) { tri(KV.l, KV.b, KV.c); tri(KV.c, KV.b, KV.r); tri(KV.b, [-0.13, -0.66], [0.13, -0.66]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
const KCOL = [['#e8749a', '#5aa9e0'], ['#f2c84b', '#9b72d4'], ['#5aa9e0', '#f2c84b'], ['#c9559b', '#f6d36b'], ['#9b72d4', '#7cc3ea']]; // 분홍 · 하늘 · 노랑 · 보라 (주황 · 초록 없음)
const SKY_TINT = [0xe8749a, 0x5aa9e0, 0xf2c84b, 0x9b72d4, 0xc9559b, 0x7cc3ea];
function kiteFace(g, w, h, a, b) { // 위 · 아래 두 빛깔 + 대(세로) · 활대(휜 가로)
  g.fillStyle = a; g.fillRect(0, 0, w, h * 0.41); g.fillStyle = b; g.fillRect(0, h * 0.41, w, h * 0.59);
  g.strokeStyle = 'rgba(60,42,28,.5)'; g.lineWidth = w / 90;
  g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * 0.84); g.stroke();
  g.beginPath(); g.moveTo(0, h * 0.41); g.quadraticCurveTo(w / 2, h * 0.27, w, h * 0.41); g.stroke();
}
const ownKiteTex = (T, label, k) => canvasTex(T, 512, 512, (g, w, h) => {
  const [a, b] = KCOL[k % KCOL.length]; kiteFace(g, w, h, a, b);
  const x0 = w * 0.17, y0 = h * 0.29, bw = w * 0.66, bh = h * 0.27;
  g.fillStyle = 'rgba(251,247,236,.96)'; g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, bw, bh, w * 0.03); else g.rect(x0, y0, bw, bh); g.fill();
  if (!label) { pawPrint(g, w / 2, y0 + bh * 0.5, bh * 0.5, 'rgba(43,38,34,.55)'); return; }
  const { fs, lines } = fitLines(g, label, bw * 0.9, 64, 40, 700);
  g.fillStyle = '#2b2622'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => g.fillText(ln, w / 2, y0 + bh / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
});
function kiteStall(T) { // 연 가게(코드, 한 덩어리): 나무 탁자 + 얼레(차르키) 셋 + 대나무 틀에 걸린 연 셋 + 연줄 매는 긴 대(오른쪽, 꼭대기 = 내 연줄 시작)
  const P = [], wood = 0x6b4a2e, bam = 0xcaa86c, rim = 0x8a5a32;
  P.push(part(T, new T.BoxGeometry(1.3, 0.05, 0.55), wood, Mq(T, 0, 0.72, 0.05)));
  for (const [lx, lz] of [[-0.6, -0.18], [0.6, -0.18], [-0.6, 0.28], [0.6, 0.28]]) P.push(part(T, new T.BoxGeometry(0.05, 0.7, 0.05), wood, Mq(T, lx, 0.35, lz)));
  for (const [lx, col] of [[-0.38, 0xf3ecd8], [0, 0xf2b8c8], [0.38, 0xbcd9f0]]) { // 얼레: 실 감긴 몸통 + 양옆 테 + 손잡이
    P.push(part(T, new T.CylinderGeometry(0.06, 0.06, 0.18, 12), col, Mq(T, lx, 0.81, 0.1, 0, 0, PI / 2)));
    for (const s of [-1, 1]) P.push(part(T, new T.CylinderGeometry(0.085, 0.085, 0.015, 12), rim, Mq(T, lx + s * 0.095, 0.81, 0.1, 0, 0, PI / 2)));
    P.push(part(T, new T.CylinderGeometry(0.012, 0.012, 0.36, 6), rim, Mq(T, lx, 0.81, 0.1, 0, 0, PI / 2)));
  }
  for (const s of [-1, 1]) P.push(part(T, new T.CylinderGeometry(0.03, 0.035, 2.3, 8), bam, Mq(T, s * 0.66, 1.15, -0.24)));
  P.push(part(T, new T.CylinderGeometry(0.025, 0.025, 1.5, 8), bam, Mq(T, 0, 2.15, -0.24, 0, 0, PI / 2)));
  [-0.42, 0, 0.42].forEach((lx, k) => { const [a, b] = KCOL[k]; P.push(part(T, kiteGeo(T, 0.5, 1), a, Mq(T, lx, 1.72, -0.2)), part(T, kiteGeo(T, 0.5, 2), b, Mq(T, lx, 1.72, -0.2)), part(T, new T.BoxGeometry(0.006, 0.17, 0.006), 0x3a2a1e, Mq(T, lx, 2.06, -0.22))); });
  P.push(part(T, new T.CylinderGeometry(0.035, 0.045, 3.0, 8), bam, Mq(T, 0.85, 1.5, 0.1)), part(T, new T.CylinderGeometry(0.06, 0.06, 0.1, 10), 0xf3ecd8, Mq(T, 0.85, 2.92, 0.1)));
  return merge(T, P);
}
function createKites(o) {
  const { T, parent, notify, langIdx, surfaceAt, x, z, ry, wind, slots, sky, key = 'psw-t8-kite', perDay = 1, life = 86400, ask, petName, txt, onDone, muted = siteMuted, seed = 83 } = o;
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), MAXOWN = 3, kind = 'kite';
  const group = new T.Group(); group.name = 'in-kite'; parent.add(group);
  const gy = surfaceAt(x, z), c = Math.cos(ry), s = Math.sin(ry);
  const stall = new T.Mesh(kiteStall(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: T.DoubleSide }));
  stall.name = 'in-kite-stall'; stall.position.set(x, gy, z); stall.rotation.y = ry; stall.add(hitBox(T, 1.6, 2.3, 0.8, 1.15)); group.add(stall);
  const anchor = new T.Vector3(x + 0.85 * c + 0.1 * s, gy + 2.95, z - 0.85 * s + 0.1 * c); // 긴 대 꼭대기 = 내 연줄 시작
  const W = new T.Vector2(wind[0], wind[1]).normalize(), N = new T.Vector2(-W.y, W.x);
  const slotPos = (i, out) => { const [d, l, h] = slots[i % slots.length]; return out.set(x + W.x * d + N.x * l, gy + h, z + W.y * d + N.y * l); };
  // 다른 이들의 연(한 번 그리기, 빛깔은 인스턴스마다)
  const skyKites = new T.InstancedMesh(kiteGeo(T, 1.1), new T.MeshBasicMaterial({ map: canvasTex(T, 128, 128, (g, w, h) => { kiteFace(g, w, h, '#ffffff', '#c8c8c8'); g.fillStyle = '#ececec'; g.beginPath(); g.arc(w / 2, h * 0.41, w * 0.13, 0, PI * 2); g.fill(); }), side: T.DoubleSide }), sky.length);
  skyKites.name = 'in-kite-sky'; sky.forEach((p, i) => skyKites.setColorAt(i, new T.Color(SKY_TINT[i % SKY_TINT.length]))); group.add(noPick(skyKites));
  // 내 연(이름이 저마다 달라 따로) + 내 연줄(한 번 그리기)
  const ownGeo = kiteGeo(T, 1.8), own = [], SEG = 10;
  const sPos = new Float32Array(MAXOWN * SEG * 6), sGeo = new T.BufferGeometry(); sGeo.setAttribute('position', new T.BufferAttribute(sPos, 3));
  const strings = noPick(new T.LineSegments(sGeo, new T.LineBasicMaterial({ color: 0xf1e8d2, transparent: true, opacity: 0.85 }))); strings.name = 'in-kite-strings'; strings.frustumCulled = false; group.add(strings);
  const keepList = () => load(key + '-list', []).filter((r) => r && r.t && Date.now() - r.t < life * 1000);
  function addOwn(r) { const mesh = new T.Mesh(ownGeo, new T.MeshBasicMaterial({ map: ownKiteTex(T, r.name || '', r.k || 0), side: T.DoubleSide })); mesh.name = 'in-kite-mine'; noPick(mesh); group.add(mesh); own.push({ r, mesh, ph: rnd() * 6.283 }); }
  function freeOwn(p) { group.remove(p.mesh); p.mesh.material.map.dispose(); p.mesh.material.dispose(); }
  for (const r of keepList().slice(-MAXOWN)) addOwn(r);
  const e = new T.Euler(0, 0, 0, 'YXZ'), q = new T.Quaternion(), m4 = new T.Matrix4(), v = new T.Vector3(), sl = new T.Vector3(), sc = new T.Vector3(), skyYaw = Math.atan2(-W.x, -W.y);
  function update(t) {
    sky.forEach((p, i) => { // 바람 불어오는 쪽(서남서)을 보고 천천히 흔들림
      v.set(p[0] + Math.sin(t * 0.25 + i) * 1.2, p[1] + Math.sin(t * 0.4 + i * 2) * 0.8, p[2] + Math.cos(t * 0.2 + i) * 1.0);
      skyKites.setMatrixAt(i, m4.compose(v, q.setFromEuler(e.set(0.4 + Math.sin(t * 0.6 + i) * 0.05, skyYaw, Math.sin(t * 0.9 + i * 1.7) * 0.25)), sc.set(1, 1, 1)));
    });
    skyKites.instanceMatrix.needsUpdate = true;
    const now = Date.now(); let nv = 0;
    for (let j = own.length - 1; j >= 0; j--) if (now - own[j].r.t >= life * 1000) freeOwn(own.splice(j, 1)[0]); // 하루 지나면 거둠
    for (const p of own) {
      const age = (now - p.r.t) / 1000, k = Math.min(smooth(age / 8), smooth((life - age) / 40)); // 8초 동안 오르고, 끝 40초 동안 천천히 감겨 내려옴
      slotPos(p.r.sl || 0, sl); v.lerpVectors(anchor, sl, k);
      v.x += Math.sin(t * 0.6 + p.ph) * 0.5 * k; v.y += Math.sin(t * 0.9 + p.ph * 1.3) * 0.3 * k; v.z += Math.cos(t * 0.5 + p.ph) * 0.4 * k;
      p.mesh.position.copy(v); p.mesh.scale.setScalar(0.35 + 0.65 * k);
      p.mesh.quaternion.setFromEuler(e.set(0.45 + Math.sin(t * 0.7 + p.ph) * 0.05, Math.atan2(anchor.x - v.x, anchor.z - v.z), Math.sin(t * 1.1 + p.ph) * 0.2)); // 앞면이 연줄 쪽(아래)을 봄
      const len = anchor.distanceTo(v), sag = 0.06 * len;
      for (let i = 0; i < SEG; i++) for (const u of [i / SEG, (i + 1) / SEG]) { sPos[nv++] = anchor.x + (v.x - anchor.x) * u; sPos[nv++] = anchor.y + (v.y - anchor.y) * u - sag * Math.sin(PI * u); sPos[nv++] = anchor.z + (v.z - anchor.z) * u; }
    }
    sGeo.setDrawRange(0, nv / 3); sGeo.attributes.position.needsUpdate = true; strings.visible = nv > 0;
  }
  update(0);
  let busy = false;
  async function onPick() {
    if (busy) return true; const li = L();
    if (perDay && day.n >= perDay) { say(pickLang(txt.limit, li)); return true; }
    busy = true; const label = await askText(ask, pickLang(txt.ask, li), petName ? petName() || '' : '', 12); busy = false;
    if (label == null) return true; // 취소
    const alive = keepList().slice(-(MAXOWN - 1)), used = new Set(alive.map((r) => r.sl)); let si = 0; while (used.has(si) && si < slots.length - 1) si++;
    const rec = { t: Date.now(), name: label, k: Math.floor(Date.now() / 86400000) % KCOL.length, sl: si };
    const n = day.add(); save(key + '-list', [...alive, rec]);
    while (own.length >= MAXOWN) freeOwn(own.shift());
    addOwn(rec); sfx('crunch', { muted });
    say(fill(pickLang(txt.first, li), { name: label || pickLang(txt.noname, li) }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, ownCount: () => own.length, anchor,
    pickables: [{ mesh: stall, kind, onPick }],
    dispose() { parent.remove(group); for (const p of own) { p.mesh.material.map.dispose(); p.mesh.material.dispose(); } disposeTree(group); },
  };
}

// ---------- 2) 계단 우물 디야 ----------
function diyaGeo(T) { // 흙 디야(지름 약 12cm): 낮은 그릇, 한쪽(+x)이 주둥이로 길쭉
  const pr = [[0.001, 0], [0.034, 0.002], [0.052, 0.014], [0.06, 0.03], [0.054, 0.034], [0.036, 0.024], [0.001, 0.02]].map(([r, y]) => new T.Vector2(r, y));
  const g = new T.LatheGeometry(pr, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i), k = Math.pow(Math.max(0, Math.cos(Math.atan2(pz, px))), 6); p.setXYZ(i, px * (1 + 0.6 * k), p.getY(i), pz * (1 - 0.3 * k)); }
  g.computeVertexNormals(); return g;
}
function diyaStand(T) { // 디야 받침(코드, 한 덩어리): 난간과 같은 붉은 사암 받침대(윗단에 처마 돌) + 얕은 나무 상자에 켜지 않은 흙 디야 여섯(주둥이 = 앞)
  const P = [], sand = 0xb0573a, sandD = 0x8e4630, eave = 0xc47a5a, wood = 0x8a6440, clay = 0xb06a44;
  P.push(part(T, new T.BoxGeometry(0.5, 0.06, 0.5), sandD, Mq(T, 0, 0.03, 0)), part(T, new T.BoxGeometry(0.4, 0.56, 0.4), sand, Mq(T, 0, 0.34, 0)), part(T, new T.BoxGeometry(0.5, 0.04, 0.5), eave, Mq(T, 0, 0.64, 0)), part(T, new T.BoxGeometry(0.56, 0.05, 0.56), sandD, Mq(T, 0, 0.685, 0)));
  P.push(part(T, new T.BoxGeometry(0.46, 0.02, 0.36), wood, Mq(T, 0, 0.72, 0)));
  for (const [sx, sz, w, d] of [[0, -0.17, 0.46, 0.02], [0, 0.17, 0.46, 0.02], [-0.22, 0, 0.02, 0.36], [0.22, 0, 0.02, 0.36]]) P.push(part(T, new T.BoxGeometry(w, 0.05, d), wood, Mq(T, sx, 0.745, sz)));
  for (const lx of [-0.13, 0, 0.13]) for (const lz of [-0.07, 0.07]) P.push(part(T, diyaGeo(T), clay, Mq(T, lx, 0.73, lz, 0, -PI / 2)));
  return merge(T, P);
}
const flameTex = (T) => canvasTex(T, 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.56, 0, w / 2, h * 0.56, w / 2); r.addColorStop(0, 'rgba(255,253,244,1)'); r.addColorStop(0.16, 'rgba(255,240,205,.95)'); r.addColorStop(0.42, 'rgba(255,214,150,.32)'); r.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function createStepwellDiyas(o) {
  const { T, parent, notify, langIdx, surfaceAt, x, z, ry, gaps, key = 'psw-t8-swdiya', perDay = 1, life = 7 * 86400, ask, petName, txt, onDone, muted = siteMuted, seed = 97 } = o;
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), OWN_MAX = 7, kind = 'swdiya';
  const group = new T.Group(); group.name = 'in-swdiya'; parent.add(group);
  const stand = new T.Mesh(diyaStand(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  stand.name = 'in-swdiya-stand'; stand.position.set(x, surfaceAt(x, z), z); stand.rotation.y = ry; stand.add(hitBox(T, 0.6, 0.9, 0.6, 0.45)); group.add(stand);
  // 디야 자리 [x, y, z, 주둥이 방향(+x 를 돌린 각, π/2 = 북쪽)]: 북쪽 난간(내 칸 셋 빼고) · 서쪽 · 동쪽 난간(바깥 쪽) · 남쪽 회랑 단 셋(북쪽). 남쪽(+z)을 보는 주둥이 없음
  const NZ = WELL.z0 - WELL.off, WX = WELL.x0 - WELL.off, EX = WELL.x1 + WELL.off, TOP = WELL.top, nG = Math.floor((EX - WX) / WELL.post), gapMid = (k) => WX + WELL.post * (k + 0.5);
  const D = [];
  for (let k = 0; k < nG; k++) if (!gaps.includes(k)) for (const dx of [-0.4, 0.4]) D.push([gapMid(k) + dx, TOP, NZ - 0.06, PI / 2]);
  for (let k = 0; k < nG; k++) { const zz = NZ + WELL.post * (k + 0.5); D.push([WX - 0.06, TOP, zz, PI], [EX + 0.06, TOP, zz, 0]); }
  for (const yy of WELL.galY) for (let i = 0; i < 15; i++) D.push([WELL.x0 + 1 + i * 1.6, yy, WELL.galZ, PI / 2]);
  const OWN = []; for (const k of gaps) for (const dx of [-0.5, 0, 0.5]) OWN.push(gapMid(k) + dx); // 내 디야 x(받침에서 가까운 칸부터)
  const AMB = D.length, NMAX = AMB + OWN_MAX;
  const bodies = new T.InstancedMesh(diyaGeo(T), new T.MeshStandardMaterial({ color: 0xb06a44, roughness: 0.9 }), NMAX); bodies.name = 'in-swdiya-diyas'; noPick(bodies); group.add(bodies);
  const fPos = new Float32Array(NMAX * 3), fCol = new Float32Array(NMAX * 3), fPh = Array.from({ length: NMAX }, () => rnd() * 6.283);
  const fSz = new Float32Array(NMAX).fill(1); D.forEach((d, i) => { if (d[2] > WELL.z1 - 1) fSz[i] = 2.4; }); // 회랑(25m 넘게 떨어져 보임) 불꽃은 크게, 줄지어 켜진 게 보이게
  const fGeo = new T.BufferGeometry(); fGeo.setAttribute('position', new T.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new T.BufferAttribute(fCol, 3)); fGeo.setAttribute('psize', new T.BufferAttribute(fSz, 1));
  const fMat = new T.PointsMaterial({ size: 0.2, map: flameTex(T), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  fMat.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float psize;\n' + sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * psize;'); }; // 점마다 크기(한 번 그리기)
  const flames = noPick(new T.Points(fGeo, fMat)); flames.name = 'in-swdiya-flames'; flames.renderOrder = 2; group.add(flames);
  // 내 이름표: 512 그림 한 장(256×128 칸 8개)에 모아 그리고, 표는 네모 여러 장을 한 덩어리로(한 번 그리기)
  const atlas = canvasTex(T, 512, 512, () => {}), ag = atlas.image.getContext('2d');
  const cards = noPick(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: atlas }))); cards.name = 'in-swdiya-cards'; cards.visible = false; group.add(cards);
  function drawCard(i, label) {
    const cx = (i % 2) * 256, cy = Math.floor(i / 2) * 128;
    ag.fillStyle = '#fbf8f1'; ag.fillRect(cx, cy, 256, 128); ag.strokeStyle = '#cdbb94'; ag.lineWidth = 6; ag.strokeRect(cx + 5, cy + 5, 246, 118);
    if (!label) { pawPrint(ag, cx + 128, cy + 66, 44, 'rgba(43,38,34,.5)'); return; }
    const { fs, lines } = fitLines(ag, label, 224, 46, 30);
    ag.fillStyle = '#2b2622'; ag.textAlign = 'center'; ag.textBaseline = 'middle';
    lines.forEach((ln, j) => ag.fillText(ln, cx + 128, cy + 66 + (j - (lines.length - 1) / 2) * fs * 1.05));
  }
  function cardGeo(n) { // 디야 바로 뒤(우물 쪽)에 서서 북쪽(광장)을 봄, 위가 살짝 뒤로 기욺. 보는 사람 왼쪽 = +x
    const P = [], U = [], I = [], CW = 0.26, CH = 0.13, y0 = TOP + 0.012, zc = NZ + 0.1;
    for (let i = 0; i < n; i++) {
      const sx = OWN[i], u0 = (i % 2) * 0.5, v0 = 1 - (Math.floor(i / 2) + 1) * 0.25, b = i * 4;
      P.push(sx + CW / 2, y0, zc, sx - CW / 2, y0, zc, sx - CW / 2, y0 + CH, zc + 0.02, sx + CW / 2, y0 + CH, zc + 0.02);
      U.push(u0, v0, u0 + 0.5, v0, u0 + 0.5, v0 + 0.25, u0, v0 + 0.25); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), UP = new T.Vector3(0, 1, 0);
  const setDiya = (i, [px, py, pz, yaw]) => { bodies.setMatrixAt(i, m4.compose(v.set(px, py, pz), q.setFromAxisAngle(UP, yaw), one)); fPos.set([px + Math.cos(yaw) * 0.085, py + 0.055, pz - Math.sin(yaw) * 0.085], i * 3); };
  D.forEach((d, i) => setDiya(i, d));
  const keepList = () => load(key + '-list', []).filter((r) => r && r.t && Date.now() - r.t < life * 1000).slice(-OWN_MAX);
  let mine = [];
  function rebuild() {
    mine = keepList();
    mine.forEach((r, i) => { setDiya(AMB + i, [OWN[i], TOP, NZ - 0.08, PI / 2]); drawCard(i, r.name); });
    bodies.count = AMB + mine.length; bodies.instanceMatrix.needsUpdate = true; bodies.computeBoundingSphere();
    fGeo.setDrawRange(0, AMB + mine.length); fGeo.attributes.position.needsUpdate = true; fGeo.computeBoundingSphere();
    cards.geometry.dispose(); cards.geometry = cardGeo(mine.length); cards.visible = mine.length > 0; atlas.needsUpdate = true;
  }
  rebuild();
  let checked = -1e9;
  function update(t) {
    const n = AMB + mine.length;
    for (let i = 0; i < n; i++) { const b = 0.8 + 0.2 * Math.sin(t * 8.3 + fPh[i]) * Math.sin(t * 3.1 + fPh[i] * 1.7); fCol[i * 3] = b; fCol[i * 3 + 1] = b * 0.95; fCol[i * 3 + 2] = b * 0.84; } // 흰빛에 가까운 불꽃이 가만히 일렁임
    fGeo.attributes.color.needsUpdate = true;
    if (t - checked > 60) { checked = t; if (mine.some((r) => Date.now() - r.t >= life * 1000)) rebuild(); } // 7일 지난 디야는 1분 안에 꺼짐
  }
  update(0);
  let busy = false;
  async function onPick() {
    if (busy) return true; const li = L();
    if (perDay && day.n >= perDay) { say(pickLang(txt.limit, li)); return true; }
    busy = true; const label = await askText(ask, pickLang(txt.ask, li), petName ? petName() || '' : '', 12); busy = false;
    if (label == null) return true; // 취소
    const n = day.add(); save(key + '-list', [...keepList(), { t: Date.now(), name: label }].slice(-OWN_MAX)); rebuild(); sfx('clack', { muted });
    say(fill(pickLang(txt.first, li), { name: label || pickLang(txt.noname, li) }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, mineCount: () => mine.length, ownX: OWN,
    pickables: [{ mesh: stand, kind, onPick }],
    dispose() { parent.remove(group); disposeTree(group); },
  };
}

// ---------- 3) 새 물그릇 나무 ----------
// 님나무(코드) 가지 셋에 흙 물그릇 여섯이 줄에 매달림: 다른 이들의 셋 + 내 것 셋까지(앞쪽, 나무 이름표). 하루 한 번 물을 채우면 하루 동안 참새 다섯이
// 잎 가장자리 · 잔디 · 물 찬 물그릇 테를 오가며 마심(물그릇 하나에 한 마리씩). 하루 지나면 내 물그릇은 말라서 새가 안 옴. 곡식 먹이 · 비둘기 · 연못 · 사원 요소 없음
const BR_TH = [-0.9, 0.9, PI], BR_EL = 0.42, BR_Y = 1.95; // 가지 방향(앞 +z 에서 돌린 각) · 오르는 각 · 줄기에서 갈라지는 높이
const BOWL_SLOTS = BR_TH.flatMap((th) => [0.85, 1.5].map((s) => [Math.sin(th) * Math.cos(BR_EL) * s, BR_Y + Math.sin(BR_EL) * s, Math.cos(th) * Math.cos(BR_EL) * s])); // 줄 꼭대기(가지 위) 여섯
const MY_SLOTS = [1, 3, 0], OTHER_SLOTS = [2, 4, 5]; // 내 것 = 앞 두 가지 바깥 둘 + 앞 왼 안, 다른 이들 = 앞 오른 안 + 뒤 가지 둘
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); // 이 기기 날짜(자정에 바뀜)
function rod(T, a, b, r0, r1, color, seg = 7) { // a → b 원기둥(굵기 r0 → r1)
  const d = new T.Vector3().subVectors(b, a), L = d.length(), g = new T.CylinderGeometry(r1, r0, L, seg); g.translate(0, L / 2, 0);
  return part(T, g, color, new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1)));
}
function neemTree(T) { // 줄기 + 가지 셋 + 잎 덩어리 여섯(한 덩어리, 각진 잎). 바깥 줄은 잎 속, 안쪽 줄은 가지에서 보이게 내려옴
  const P = [], bark = 0x6e5a48, leaf = [0x4e7a3c, 0x5b8a45, 0x67964e], V = (x, y, z) => new T.Vector3(x, y, z), tips = [];
  P.push(rod(T, V(0, 0, 0), V(0.05, 2.3, 0.02), 0.2, 0.12, bark, 9), rod(T, V(0.05, 2.25, 0.02), V(0.1, 3.4, -0.1), 0.11, 0.06, bark));
  for (const th of BR_TH) { const a = V(0, BR_Y, 0), b = a.clone().add(V(Math.sin(th) * Math.cos(BR_EL), Math.sin(BR_EL), Math.cos(th) * Math.cos(BR_EL)).multiplyScalar(1.75)); P.push(rod(T, a, b, 0.085, 0.045, bark)); tips.push(b); }
  const blobs = [...tips.map((b) => [b.x * 0.92, 3.2, b.z * 0.92, 1.15]), [0, 3.85, 0, 1.35], [0.25, 3.45, 0.85, 1.0], [-0.55, 3.4, -0.75, 1.05]];
  blobs.forEach(([bx, by, bz, r], i) => { const g = new T.IcosahedronGeometry(r, 1); g.scale(1, 0.78, 1); P.push(part(T, g, leaf[i % 3], Mq(T, bx, by, bz))); });
  return { geo: merge(T, P), blobs };
}
const PS = 1.3, RIM_Y = -1.04 + 0.12 * PS; // 물그릇 크기(멀리서도 보이게 1.3배, 줄 길이는 그대로) · 테 높이
function potGeo(T) { // 줄 꼭대기 = 원점. 흙 물그릇(지름 48cm) 바닥 y -1.04 · 테 y RIM_Y, 줄은 0.5m 내려와 셋으로 갈라져 테에 묶임
  const P = [], V = (x, y, z) => new T.Vector3(x, y, z), rope = 0xd9c9a3;
  const pr = [[0.001, 0], [0.09, 0], [0.14, 0.025], [0.172, 0.07], [0.186, 0.12], [0.168, 0.12], [0.156, 0.078], [0.12, 0.04], [0.001, 0.035]].map(([r, y]) => new T.Vector2(r * PS, y * PS));
  P.push(part(T, new T.LatheGeometry(pr, 16), 0xb5653d, Mq(T, 0, -1.04, 0)), rod(T, V(0, -0.5, 0), V(0, 0, 0), 0.006, 0.006, rope, 4));
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; P.push(rod(T, V(Math.cos(a) * 0.176 * PS, RIM_Y, Math.sin(a) * 0.176 * PS), V(0, -0.5, 0), 0.005, 0.005, rope, 4)); }
  return merge(T, P);
}
function birdGeo(T) { // 참새(부리 끝까지 22cm, 앞 = +z, 발 = y 0). 날개는 따로(날 때만 보임)
  const P = [], s = (r, sx, sy, sz, c, x, y, z, rx = 0) => { const g = new T.SphereGeometry(r, 9, 6); g.scale(sx, sy, sz); return part(T, g, c, Mq(T, x, y, z, rx)); };
  P.push(s(0.06, 0.85, 0.8, 1.3, 0x8b6a48, 0, 0.07, 0), s(0.052, 0.78, 0.62, 1.05, 0xd8ccb4, 0, 0.055, 0.012), s(0.04, 1, 1, 1, 0x75604a, 0, 0.115, 0.07), s(0.03, 1.1, 0.5, 1.5, 0x5d4632, 0, 0.085, -0.1, -0.35));
  P.push(part(T, new T.ConeGeometry(0.012, 0.032, 6).rotateX(PI / 2), 0x3a302a, Mq(T, 0, 0.11, 0.118)));
  for (const sx of [-1, 1]) P.push(part(T, new T.CylinderGeometry(0.004, 0.004, 0.04, 4), 0x3a302a, Mq(T, sx * 0.02, 0.02, 0)));
  return merge(T, P);
}
const wingGeo = (T) => { const g = new T.SphereGeometry(0.06, 8, 4); g.scale(1.25, 0.14, 0.6); g.translate(0.07, 0, -0.01); return merge(T, [part(T, g, 0x6f5236)]); };
function createBirdBowls(o) {
  const { T, parent, notify, langIdx, surfaceAt, x, z, ry, key = 'psw-t8-birdbowl', perDay = 1, wet = 86400, ask, petName, txt, onDone, muted = siteMuted, seed = 61 } = o;
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), MAXOWN = 3, kind = 'birdbowl';
  const group = new T.Group(); group.name = 'in-birdbowl'; parent.add(group);
  const root = new T.Group(); root.position.set(x, surfaceAt(x, z), z); root.rotation.y = ry; group.add(root);
  const { geo, blobs } = neemTree(T);
  const tree = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })); tree.name = 'in-birdbowl-tree'; tree.add(hitBox(T, 2.9, 2.4, 2.9, 1.2)); root.add(tree);
  const pots = noPick(new T.InstancedMesh(potGeo(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 6)); pots.name = 'in-birdbowl-pots';
  const rimG = new T.TorusGeometry(0.177 * PS, 0.012, 6, 24); rimG.rotateX(PI / 2); rimG.translate(0, RIM_Y, 0); // 놋쇠 테(옅게 반짝임)
  const rimM = new T.MeshStandardMaterial({ color: 0xd9b45f, metalness: 0.6, roughness: 0.3, emissive: 0x6b4a16, emissiveIntensity: 0.25 });
  const rims = noPick(new T.InstancedMesh(rimG, rimM, 6)); rims.name = 'in-birdbowl-rims'; root.add(rims);
  const wg = new T.CircleGeometry(0.152 * PS, 16); wg.rotateX(-PI / 2);
  const waters = noPick(new T.InstancedMesh(wg, new T.MeshBasicMaterial({ map: canvasTex(T, 64, 64, (g, w, h) => { const r = g.createRadialGradient(w * 0.4, h * 0.4, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#e6f6fa'); r.addColorStop(0.45, '#a9d4e2'); r.addColorStop(1, '#6a9fb4'); g.fillStyle = r; g.fillRect(0, 0, w, h); }) }), 6));
  waters.name = 'in-birdbowl-water'; root.add(pots, waters);
  // 내 이름표: 512×256 그림 한 장(256×128 칸)에 모아 그리고 네모 여러 장을 한 덩어리로(한 번 그리기)
  const atlas = canvasTex(T, 512, 256, () => {}), ag = atlas.image.getContext('2d');
  const tags = noPick(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: atlas }))); tags.name = 'in-birdbowl-tags'; tags.visible = false; root.add(tags);
  function drawTag(i, label) {
    const cx = (i % 2) * 256, cy = Math.floor(i / 2) * 128;
    ag.fillStyle = '#efe0bf'; ag.fillRect(cx, cy, 256, 128); ag.strokeStyle = '#a8814f'; ag.lineWidth = 6; ag.strokeRect(cx + 5, cy + 5, 246, 118);
    if (!label) { pawPrint(ag, cx + 128, cy + 66, 44, 'rgba(43,38,34,.5)'); return; }
    const { fs, lines } = fitLines(ag, label, 224, 46, 30);
    ag.fillStyle = '#2b2622'; ag.textAlign = 'center'; ag.textBaseline = 'middle';
    lines.forEach((ln, j) => ag.fillText(ln, cx + 128, cy + 66 + (j - (lines.length - 1) / 2) * fs * 1.05));
  }
  function tagGeo(list) { // 물그릇 바로 아래 앞(+z)에 매단 이름표, 앞을 봄
    const P = [], U = [], I = [], W = 0.3, H = 0.15;
    list.forEach((r, i) => {
      const [sx, sy, sz] = BOWL_SLOTS[MY_SLOTS[r.s]], y0 = sy - 1.02 - H, zc = sz + 0.27, u0 = (i % 2) * 0.5, v0 = 1 - (Math.floor(i / 2) + 1) * 0.5, b = i * 4;
      P.push(sx - W / 2, y0, zc, sx + W / 2, y0, zc, sx + W / 2, y0 + H, zc - 0.01, sx - W / 2, y0 + H, zc - 0.01);
      U.push(u0, v0, u0 + 0.5, v0, u0 + 0.5, v0 + 0.5, u0, v0 + 0.5); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  const m4 = new T.Matrix4(), v = new T.Vector3(), q0 = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
  const keep = () => load(key + '-list', []).filter((r) => r && r.t && r.s >= 0 && r.s < MAXOWN).slice(-MAXOWN);
  let mine = [], wetSlots = [], lastDn = dayNo();
  function rebuild() {
    mine = keep(); const now = Date.now(), dn = dayNo(), slots = [...OTHER_SLOTS, ...mine.map((r) => MY_SLOTS[r.s])];
    slots.forEach((s, i) => pots.setMatrixAt(i, m4.compose(v.set(...BOWL_SLOTS[s]), q0, one)));
    pots.count = slots.length; pots.instanceMatrix.needsUpdate = true; pots.computeBoundingSphere();
    rims.instanceMatrix.array.set(pots.instanceMatrix.array); rims.count = pots.count; rims.instanceMatrix.needsUpdate = true; rims.computeBoundingSphere();
    wetSlots = [OTHER_SLOTS[0], ...OTHER_SLOTS.slice(1).filter((s, k) => (dn + k) % 3 !== 0), ...mine.filter((r) => now - r.t < wet * 1000).map((r) => MY_SLOTS[r.s])]; // 다른 이들 것은 날마다 둘이나 셋이 차 있음
    wetSlots.forEach((s, i) => { const [sx, sy, sz] = BOWL_SLOTS[s]; waters.setMatrixAt(i, m4.compose(v.set(sx, sy - 1.04 + 0.095 * PS, sz), q0, one)); });
    waters.count = wetSlots.length; waters.instanceMatrix.needsUpdate = true; waters.computeBoundingSphere();
    mine.forEach((r, i) => drawTag(i, r.name)); tags.geometry.dispose(); tags.geometry = tagGeo(mine); tags.visible = mine.length > 0; atlas.needsUpdate = true;
  }
  rebuild();
  // 참새: 잎 가장자리(앉음) · 잔디(콩콩) · 물 찬 물그릇 테(고개 숙여 마심) 사이를 날아다님. 몸 한 번 + 날개 한 번 그리기(날개는 날 때만)
  const NB = 5, birds = noPick(new T.InstancedMesh(birdGeo(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), NB));
  const wings = noPick(new T.InstancedMesh(wingGeo(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }), NB * 2));
  birds.name = 'in-birdbowl-birds'; wings.name = 'in-birdbowl-wings'; birds.frustumCulled = wings.frustumCulled = false; root.add(birds, wings);
  const PERCH = blobs.filter(([bx, , bz]) => Math.hypot(bx, bz) > 0.5).map(([bx, by, bz, r]) => { const d = Math.hypot(bx, bz); return [bx + bx / d * r * 0.95, by - 0.25, bz + bz / d * r * 0.95, Math.atan2(bx, bz)]; });
  const DRINK = BOWL_SLOTS.map(([sx, sy, sz]) => { const d = Math.hypot(sx, sz); return [sx + sx / d * 0.176 * PS, sy + RIM_Y, sz + sz / d * 0.176 * PS, Math.atan2(-sx, -sz)]; });
  const ground = () => { const a = rnd() * 6.283, r = 1.7 + rnd() * 0.9; return [Math.sin(a) * r, 0, Math.cos(a) * r, rnd() * 6.283]; };
  const B = Array.from({ length: NB }, (_, i) => ({ st: 'perch', t0: 0, dur: 1 + i * 0.7, a: new T.Vector3(), b: new T.Vector3(...PERCH[i % PERCH.length].slice(0, 3)), c: new T.Vector3(), next: 'perch', slot: -1, endYaw: 0, yaw: PERCH[i % PERCH.length][3], ph: rnd() * 6.283 }));
  const pos = B.map((bd) => bd.b.clone());
  function choose(bd, i, t) {
    const taken = new Set(B.filter((o2) => o2 !== bd && o2.slot >= 0).map((o2) => o2.slot)), free = wetSlots.filter((s) => !taken.has(s));
    let spot, next = 'perch', slot = -1;
    if (bd.st !== 'drink' && free.length && rnd() < 0.7) { slot = free[Math.floor(rnd() * free.length)]; spot = DRINK[slot]; next = 'drink'; }
    else if (rnd() < 0.4) { spot = ground(); next = 'ground'; } else spot = PERCH[Math.floor(rnd() * PERCH.length)];
    bd.a.copy(pos[i]); bd.b.set(spot[0], spot[1], spot[2]); const d = bd.a.distanceTo(bd.b);
    bd.c.addVectors(bd.a, bd.b).multiplyScalar(0.5).y += 0.5 + d * 0.25;
    bd.st = 'fly'; bd.next = next; bd.slot = slot; bd.endYaw = spot[3]; bd.t0 = t; bd.dur = Math.min(2.4, Math.max(0.8, d / 2.2));
  }
  const e = new T.Euler(0, 0, 0, 'YXZ'), qb = new T.Quaternion(), sB = new T.Vector3(1.25, 1.25, 1.25), mb = new T.Matrix4(), mw = new T.Matrix4(), ow = new T.Vector3(), qw = new T.Quaternion(), sw = new T.Vector3(), zA = new T.Vector3(0, 0, 1), prev = new T.Vector3(), zero = new T.Matrix4().makeScale(0, 0, 0);
  function updBirds(t) {
    B.forEach((bd, i) => {
      if (t - bd.t0 >= bd.dur) {
        if (bd.st === 'fly') { bd.st = bd.next; bd.t0 = t; bd.dur = bd.st === 'drink' ? 3 + rnd() * 2 : 2.5 + rnd() * 3.5; pos[i].copy(bd.b); bd.yaw = bd.endYaw; if (bd.st === 'drink' && !wetSlots.includes(bd.slot)) bd.dur = 0.3; }
        else choose(bd, i, t);
      }
      const p = pos[i]; let pitch = 0, flap = null;
      if (bd.st === 'fly') { const u = smooth((t - bd.t0) / bd.dur); prev.copy(p); const w = 1 - u; p.set(w * w * bd.a.x + 2 * w * u * bd.c.x + u * u * bd.b.x, w * w * bd.a.y + 2 * w * u * bd.c.y + u * u * bd.b.y, w * w * bd.a.z + 2 * w * u * bd.c.z + u * u * bd.b.z); if (p.distanceToSquared(prev) > 1e-8) bd.yaw = Math.atan2(p.x - prev.x, p.z - prev.z); flap = Math.sin(t * 30 + bd.ph) * 0.9; pitch = -0.15; }
      else if (bd.st === 'drink') pitch = 0.65 * Math.pow(Math.max(0, Math.sin((t - bd.t0) * 3.2 + bd.ph)), 3); // 고개를 숙여 마심
      else if (bd.st === 'ground') { const hp = Math.max(0, Math.sin((t - bd.t0) * 5 + bd.ph)); p.y = bd.b.y + 0.05 * hp * hp; }
      else p.y = bd.b.y + Math.sin(t * 2 + bd.ph) * 0.004;
      birds.setMatrixAt(i, mb.compose(p, qb.setFromEuler(e.set(pitch, bd.yaw, 0)), sB));
      for (const sd of [-1, 1]) { const k = i * 2 + (sd > 0 ? 1 : 0); if (flap === null) wings.setMatrixAt(k, zero); else wings.setMatrixAt(k, mw.compose(ow.set(sd * 0.04, 0.085, -0.005), qw.setFromAxisAngle(zA, sd * flap), sw.set(sd, 1, 1)).premultiply(mb)); }
    });
    birds.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true;
  }
  let checked = -1e9;
  function update(t) {
    if (t - checked > 20) { checked = t; const now = Date.now(); if (dayNo() !== lastDn || mine.some((r) => now - r.t >= wet * 1000 && wetSlots.includes(MY_SLOTS[r.s]))) { lastDn = dayNo(); rebuild(); } } // 날이 바뀌거나 내 물이 마르면 다시 그림
    updBirds(t); rimM.emissiveIntensity = 0.25 + 0.35 * Math.pow(Math.max(0, Math.sin(t * 0.9)), 8); // 몇 초마다 한 번 옅게 반짝
  }
  update(0);
  let busy = false;
  async function onPick() {
    if (busy) return true; const li = L();
    if (perDay && day.n >= perDay) { say(pickLang(txt.limit, li)); return true; }
    busy = true; const last = keep().slice(-1)[0], label = await askText(ask, pickLang(txt.ask, li), (petName && petName()) || (last && last.name) || '', 12); busy = false;
    if (label == null) return true; // 취소
    let list = keep(), rec = list.find((r) => r.name === label); const again = !!rec;
    if (rec) rec.t = Date.now();
    else { const used = new Set(list.map((r) => r.s)); let s = [0, 1, 2].find((k) => !used.has(k)); if (s == null) { const old = list.reduce((a, b) => (a.t <= b.t ? a : b)); s = old.s; list = list.filter((r) => r !== old); } rec = { t: Date.now(), name: label, s }; list.push(rec); }
    const n = day.add(); save(key + '-list', list); rebuild(); sfx('plop', { muted });
    say(fill(pickLang(again ? txt.again : txt.first, li), { name: label || pickLang(txt.noname, li) }));
    if (onDone) onDone({ kind, n });
    return true;
  }
  return {
    group, update, mineCount: () => mine.length, wetCount: () => wetSlots.length,
    pickables: [{ mesh: tree, kind, onPick }],
    dispose() { parent.remove(group); disposeTree(group); },
  };
}

// ---------- 4) 조용한 1분 벤치 ----------
// 등받이 없는 사암 벤치 + 옆 작은 돌(윗면에 빛 점 일곱 = 지난 7일, 오른쪽 끝이 오늘). 누르면 이름을 묻고 1분 동안 벤치 곁(5.5m 안)에 머물면 끝:
// 하트 모양 빛 잎(어느 나무 잎인지 밝히지 않음)이 내려와 이름이 잠깐 떴다가 사라짐. 이름은 어디에도 남기지 않음(돌에는 빛 점만). 떠나면 조용히 멈추고 하루 횟수도 안 씀
// 꿀빛 사암(옆 정자와 같은 결) 한 덩어리: 앉는 판 + 앞 처마 단 · 다리 위 바깥이 둥근 받침돌 · 발밑 돌판 · 왼쪽 끝 연꽃잎 테 돌 화분(풀만, 물 · 꽃 · 등 없음: 공양 그릇으로 안 보이게)
const FRONT_Z = 0.245, FRONT_Y = 0.465; // 앞 처마 단 앞면(점 무늬 둘째 줄 자리)
function benchGeo(T) {
  const P = [], st = 0xc9924f, stD = 0xb07b3e, pl = 0xbd8a4c, slab = 0xa98463;
  P.push(part(T, new T.BoxGeometry(1.6, 0.09, 0.42), st, Mq(T, 0, 0.455, 0)), part(T, new T.BoxGeometry(1.66, 0.07, 0.035), stD, Mq(T, 0, FRONT_Y, FRONT_Z - 0.0175)));
  for (const lx of [-0.6, 0.6]) {
    const sx = Math.sign(lx);
    P.push(part(T, new T.BoxGeometry(0.16, 0.41, 0.34), stD, Mq(T, lx, 0.205, 0)), part(T, new T.CylinderGeometry(0.12, 0.12, 0.34, 8, 1, false, sx > 0 ? PI / 2 : PI, PI / 2), stD, Mq(T, lx + sx * 0.08, 0.41, 0, -PI / 2)));
  }
  P.push(part(T, new T.BoxGeometry(1.6, 0.03, 0.8), slab, Mq(T, 0, 0.015, 0.2)));
  P.push(part(T, new T.BoxGeometry(0.48, 0.06, 0.22), stD, Mq(T, 1.1, 0.03, 0.04)), part(T, new T.BoxGeometry(0.42, 0.46, 0.14), pl, Mq(T, 1.1, 0.29, 0.04)), part(T, new T.BoxGeometry(0.47, 0.05, 0.19), stD, Mq(T, 1.1, 0.545, 0.04)));
  const px = -1.06, pz = 0.04, bowl = [[0.001, 0], [0.1, 0], [0.16, 0.05], [0.19, 0.13], [0.17, 0.13], [0.14, 0.06], [0.001, 0.05]].map(([r, y]) => new T.Vector2(r, y));
  P.push(part(T, new T.CylinderGeometry(0.1, 0.13, 0.16, 10), stD, Mq(T, px, 0.08, pz)), part(T, new T.LatheGeometry(bowl, 12), pl, Mq(T, px, 0.16, pz)));
  for (let k = 0; k < 8; k++) { const a = k * PI / 4 + 0.2, g = new T.SphereGeometry(0.07, 6, 4); g.scale(0.6, 0.22, 1); P.push(part(T, g, st, new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeRotationX(-0.55)).setPosition(px + Math.sin(a) * 0.16, 0.25, pz + Math.cos(a) * 0.16))); }
  const herb = new T.IcosahedronGeometry(0.13, 1); herb.scale(1, 0.62, 1); P.push(part(T, herb, 0x5d8a44, Mq(T, px, 0.3, pz)));
  return merge(T, P);
}
const leafTex = (T, label) => canvasTex(T, 512, 512, (g) => { // 하트 모양 빛 잎 + 이름(먹색)
  g.save(); g.shadowColor = 'rgba(255,238,190,.95)'; g.shadowBlur = 40;
  g.beginPath(); g.moveTo(256, 470); g.bezierCurveTo(150, 380, 40, 300, 60, 180); g.bezierCurveTo(80, 70, 210, 50, 256, 150); g.bezierCurveTo(302, 50, 432, 70, 452, 180); g.bezierCurveTo(472, 300, 362, 380, 256, 470); g.closePath();
  const r = g.createRadialGradient(256, 250, 20, 256, 260, 240); r.addColorStop(0, 'rgba(255,252,240,.97)'); r.addColorStop(1, 'rgba(246,230,186,.9)'); g.fillStyle = r; g.fill(); g.restore();
  g.strokeStyle = 'rgba(200,178,128,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 455); g.lineTo(256, 370); g.stroke();
  if (!label) { pawPrint(g, 256, 290, 90, 'rgba(43,38,34,.55)'); return; }
  const { fs, lines } = fitLines(g, label, 300, 70, 40, 700);
  g.fillStyle = '#2b2622'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => g.fillText(ln, 256, 280 + (i - (lines.length - 1) / 2) * fs * 1.1));
});
function createQuietBench(o) {
  const { T, parent, notify, langIdx, surfaceAt, x, z, ry, key = 'psw-t8-quiet', perDay = 1, sec = 60, startR = 4.5, stayR = 5.5, ask, petName, txt, onDone, player = null, seed = 29 } = o;
  const L = langFn(langIdx), say = sayer(notify), rnd = rng(seed), day = daily(key), kind = 'quiet', DAYS = key + '-days';
  const group = new T.Group(); group.name = 'in-quiet'; parent.add(group);
  const root = new T.Group(); root.position.set(x, surfaceAt(x, z), z); root.rotation.y = ry; group.add(root);
  const bench = new T.Mesh(benchGeo(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); bench.name = 'in-quiet-bench';
  const hb = hitBox(T, 2.7, 1.0, 0.9, 0.45); hb.position.set(0.05, 0.45, 0.1); bench.add(hb); root.add(bench);
  // 빛 점 일곱 = 지난 7일(오른쪽 끝이 오늘): 옆 돌 윗면 한 줄 + 앞 처마 단 앞면 한 줄(서서도 보이게). 한 번 그리기
  const dots = noPick(new T.InstancedMesh(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial(), 14)); dots.name = 'in-quiet-dots'; root.add(dots);
  for (let k = 0; k < 7; k++) {
    dots.setMatrixAt(k, new T.Matrix4().compose(new T.Vector3(1.1 + (k - 3) * 0.055, 0.572, 0.04), new T.Quaternion(), new T.Vector3(1.25, 1.25, 1.25)));
    dots.setMatrixAt(k + 7, new T.Matrix4().compose(new T.Vector3((k - 3) * 0.18, FRONT_Y, FRONT_Z), new T.Quaternion(), new T.Vector3(1.2, 1.2, 0.55)));
  }
  const cOn = new T.Color(0xfff1cf), cOff = new T.Color(0x6e5c49);
  function paintDots() { const got = new Set(load(DAYS, [])), dn = dayNo(); for (let k = 0; k < 7; k++) { const c = got.has(dn - 6 + k) ? cOn : cOff; dots.setColorAt(k, c); dots.setColorAt(k + 7, c); } dots.instanceColor.needsUpdate = true; }
  paintDots();
  const ringG = new T.RingGeometry(1.4, 1.52, 64, 1, -PI / 2, PI * 2); ringG.rotateX(-PI / 2); // 1분 동안 땅 위 고리가 한 바퀴 차오름(풀잎 위로 보이게 살짝 띄움)
  const ring = noPick(new T.Mesh(ringG, new T.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.75, depthWrite: false }))); ring.name = 'in-quiet-ring'; ring.position.set(0.15, 0.08, 0); ring.renderOrder = 2; ring.visible = false; root.add(ring);
  const NM = 18, mPos = new Float32Array(NM * 3), mAnc = Array.from({ length: NM }, () => [(rnd() - 0.5) * 4, 0.4 + rnd() * 2, (rnd() - 0.5) * 4, rnd() * 6.283]);
  const mGeo = new T.BufferGeometry(); mGeo.setAttribute('position', new T.BufferAttribute(mPos, 3));
  const motes = noPick(new T.Points(mGeo, new T.PointsMaterial({ size: 0.09, map: flameTex(T), color: 0xfff6e2, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }))); // 벤치 둘레를 맴도는 옅은 빛 먼지(날아가지 않음)
  motes.name = 'in-quiet-motes'; motes.visible = false; motes.frustumCulled = false; root.add(motes);
  const leaf = noPick(new T.Mesh(new T.PlaneGeometry(0.7, 0.7), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide }))); leaf.name = 'in-quiet-leaf'; leaf.visible = false; root.add(leaf);
  const st = { on: false, acc: 0, name: '' }, lf = { on: false, t0: 0 }, lp = new T.Vector3();
  const dist = () => (player ? Math.hypot(player.x - x, player.z - z) : 0);
  function stop(silent) { st.on = false; ring.visible = motes.visible = false; if (!silent) say(pickLang(txt.stop, L())); }
  function finish(t) {
    stop(true); const n = day.add(), dn = dayNo(); save(DAYS, [...new Set([...load(DAYS, []), dn])].filter((d) => d > dn - 7)); paintDots();
    if (leaf.material.map) leaf.material.map.dispose(); leaf.material.map = leafTex(T, st.name); leaf.material.needsUpdate = true; lf.on = true; lf.t0 = t; leaf.visible = true;
    say(fill(pickLang(txt.done, L()), { name: st.name || pickLang(txt.noname, L()) }));
    if (onDone) onDone({ kind, n });
  }
  let checked = -1e9, lastDn = dayNo();
  function update(t, dt) {
    if (t - checked > 20) { checked = t; if (dayNo() !== lastDn) { lastDn = dayNo(); paintDots(); } }
    if (st.on) {
      if (dist() > stayR) stop(false);
      else {
        st.acc += Math.min(Math.max(dt || 0, 0), 0.25); // 다른 탭에 갔다 오면 그동안은 세지 않음
        ringG.setDrawRange(0, Math.floor(64 * Math.min(1, st.acc / sec)) * 6); motes.material.opacity = 0.75 * Math.min(1, st.acc / 3);
        mAnc.forEach(([ax, ay, az, ph], i) => mPos.set([ax + Math.sin(t * 0.3 + ph) * 0.35, ay + Math.sin(t * 0.22 + ph * 1.7) * 0.25, az + Math.cos(t * 0.27 + ph) * 0.35], i * 3));
        mGeo.attributes.position.needsUpdate = true;
        if (st.acc >= sec) finish(t);
      }
    }
    if (lf.on) { // 빛 잎: 3.5초 동안 흔들리며 내려와 6초 머물고 3초 동안 사라짐. 사람 쪽을 봄
      const a = t - lf.t0; if (a > 12.5) { lf.on = false; leaf.visible = false; return; }
      const k = smooth(a / 3.5); leaf.position.set(Math.sin(a * 1.3) * 0.25 * (1 - k), 2.5 - 1.15 * k, 0.5);
      leaf.material.opacity = Math.min(1, a / 1.2) * (a > 9.5 ? Math.max(0, 1 - (a - 9.5) / 3) : 1);
      let yaw = 0; if (player) { root.worldToLocal(lp.set(player.x, root.position.y, player.z)); yaw = Math.atan2(lp.x - leaf.position.x, lp.z - leaf.position.z); }
      leaf.rotation.set(0, yaw, Math.sin(a * 1.1) * 0.08 * (1 - k));
    }
  }
  let busy = false;
  async function onPick() {
    const li = L();
    if (st.on) { say(pickLang(txt.during, li)); return true; }
    if (busy) return true;
    if (perDay && day.n >= perDay) { say(pickLang(txt.limit, li)); return true; }
    if (dist() > startR) { say(pickLang(txt.far, li)); return true; }
    busy = true; const label = await askText(ask, pickLang(txt.ask, li), petName ? petName() || '' : '', 12); busy = false;
    if (label == null) return true; // 취소
    st.on = true; st.acc = 0; st.name = label; ringG.setDrawRange(0, 0); motes.material.opacity = 0; ring.visible = motes.visible = true;
    say(fill(pickLang(txt.start, li), { name: label || pickLang(txt.noname, li) }));
    return true;
  }
  return {
    group, update, idle() { if (st.on) stop(true); }, state: () => ({ on: st.on, acc: st.acc, leaf: lf.on }),
    pickables: [{ mesh: bench, kind, onPick }],
    dispose() { parent.remove(group); disposeTree(group); },
  };
}

// ---------- 묶음 ----------
// 멀면(VIEW m 넘게) 그 체험은 숨기고 계산도 쉼: 한 장면에서 늘어나는 그리기를 10번 안쪽으로. player 가 없으면(시험 틀) 모두 보임
const VIEW = { kite: 95, diya: 75, bowl: 65, quiet: 60 };
export function createIndiaLandmarkExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, petName = null, onDone = null, spots = {}, player = null } = o;
  const SP = { ...IN_LM_SPOTS, ...spots }, base = { T, parent, surfaceAt, notify, langIdx, ask, petName, onDone };
  const parts = {
    kite: createKites({ ...base, ...SP.kite, txt: TXT.kite }),
    diya: createStepwellDiyas({ ...base, ...SP.diya, txt: TXT.diya }),
    bowl: createBirdBowls({ ...base, ...SP.bowl, txt: TXT.bowl }),
    quiet: createQuietBench({ ...base, ...SP.quiet, txt: TXT.quiet, player }),
  };
  const list = Object.entries(parts);
  return {
    parts, spots: SP, blocks: indiaLandmarkBlocks(SP),
    update(t, dt) {
      for (const [k, p] of list) {
        const on = !player || Math.hypot(player.x - SP[k].x, player.z - SP[k].z) < VIEW[k];
        if (p.group.visible !== on) { p.group.visible = on; if (!on && p.idle) p.idle(); }
        if (on) p.update(t, dt);
      }
    },
    pickables: list.flatMap(([, p]) => p.pickables).map((p) => ({ ...p, lm: true })),
    dispose() { for (const [, p] of list) p.dispose(); },
  };
}
