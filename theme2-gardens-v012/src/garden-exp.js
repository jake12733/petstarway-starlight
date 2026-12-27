// 테마1 별빛 숲 정원 · 체험 아홉 가지 (2026-12-26, 김민찬 대표 지시: "a~i 까지 추가해줘 테마1에", "포인트는 추모하는 중간중간에 즐길 수 있어야 해")
// 자리는 모두 안쪽 정원 10곳과 바깥 정원 10곳 사이 모래 틈(정원에서 정원으로 걷는 길목)에 고르게 흩어 둠. 입구 오른쪽 징검다리만 들어오며 만남.
//   A. 별 조각 찾기     정원 안 · 정원 사이에 빛기둥 선 별 조각 7개. 걸어가면 주움. 날마다 숨는 자리가 바뀜. 다 모으면 가운데 벚나무 위에 오늘의 별
//   B. 소리 징검다리    입구 오른쪽 얕은 물길의 돌 7개. 밟으면 맑은 음 + 물결, 다 밟으면 계절 노래 한 소절
//   C. 기억 나무        서쪽(정원 사이). 정원에 온 날마다 빛 잎이 하나씩 돋음. 100번째 날마다 · 처음 온 지 1년 되는 날 꽃이 핌
//   D. 반딧불 병        (12-22 만든 것) 병을 열면 반딧불이 하늘로 올라가 내 별이 됨. 하루 3병
//   E. 민들레 홀씨      북동쪽. 누르면 가까운 민들레 홀씨가 바람 따라 날아가고, 잠시 뒤 다시 동그랗게 차오름
//   F. 종이비행기       북서쪽. 누르면 종이비행기가 정원 위를 크게 돌다 근처에 내려앉음(오늘 가장 멀리 난 거리)
//   G. 비눗방울         (12-22 만든 것) 방울이 바람 따라 떠다니고, 누르면 톡. 하루 10번
//   H. 정각 빛 분수     동쪽. 매시 정각부터 5분 동안 음악에 맞춰 빛 물줄기 쇼. 그 밖에는 가운데 물줄기만 잔잔히
//   I. 저녁 유성우      북쪽 별 보는 벤치. 매일 밤 9시부터 10분 동안 하늘에 별똥별. 그 밖에도 가끔 하나씩
//   J. 연등 띄우기      북서쪽 안쪽 정원 사이 작은 연못(대표 지시 "연등띄우기도 포함해줘"). 돌 탁자를 누르면 아이 이름을 적은 연등이 연못을 돎. 하루 3개, 내 연등은 하루 동안 떠 있음
// 첫 화면 테마라 휴대폰을 아낌: 반복되는 것은 InstancedMesh · Points, 점광원 없음. 소리는 사이트 음소거를 따름.
// 실사(2026-12-26 대표 지시 "체험하는 공간은 퀄리티를 실사급으로"): 분수 · 벤치 · 탁자 · 반딧불 기둥 · 비눗방울 받침 · 기억 나무 · 디딤돌 · 민들레 · 물가 바위는
//   Tripo 사진→3D 모델(assets/garden-exp/gx-*-v1.glb, meshopt + WebP). 가까이(45m) 와야 받고, 받기 전 · 못 받으면 코드 모양이 그대로 보임. 물은 물결 무늬가 흐름.
// 기록은 이 기기(localStorage psw-t1-* · 옛 psw-t2-firefly/bubble)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임, D · G 는 다섯 말).
// 넣는 법(app.js): 입장 4초 뒤 createGardenExperiences({ T, parent: scene, surfaceAt: groundAt, notify, langIdx, player: () => camera.position })
//   → 매 프레임 GX.update(t, dt), 누르기 GX.pick(raycaster, 최대거리), 충돌 GARDEN_EXP_BLOCK.
import { daily, load, save, pickLang, fill, rng, canvasTex, radialTex, disposeTree, sfx, part, merge, siteMuted, createFloatLanterns } from './exp-kit.js?v=20261222s1';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
const noPick = (m) => { m.raycast = () => {}; return m; };
const P = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, Math.cos((deg * Math.PI) / 180) * r]; // 0° = +z(입구 쪽), 정원 배치와 같은 각도
const face = ([x, z]) => ({ x, z, ry: Math.atan2(-x, -z) }); // 앞면이 가운데 벚나무를 봄

// 자리: 실제 장면의 막힘(blocked) · 돌판 길을 피해 반지름 2.5m 가 빈 모래 틈 (2026-12-26 점검)
export const GARDEN_EXP_SPOTS = {
  firefly: face(P(51, 33.5)), // 안쪽 정원 67° · 35° 사이
  bubble: face(P(309, 33)), // 안쪽 정원 293° · 325° 사이
  meteor: face(P(180, 32.5)), // 북쪽, 안쪽 정원 164° · 196° 사이
  fountain: face(P(87, 45)), // 동쪽, 바깥 정원 71° · 102° 사이
  tree: face(P(273, 44.5)), // 서쪽, 바깥 정원 258° · 289° 사이
  dandelion: face(P(150, 44.5)), // 북동, 바깥 정원 133° · 164° 사이
  plane: face(P(210, 45)), // 북서, 바깥 정원 195° · 227° 사이
  stream: { x: 6.5, z: 37, ry: 0 }, // 입구 큰길 오른쪽 모래(안내데스크 앞), 물길은 z 방향
  lotus: face(P(212, 34)), // 연못 가운데. 안쪽 정원 196° · 228° 사이 넓은 모래(반지름 3.3m 빈 곳, 2026-12-26 점검)
  lotusStand: face(P(212, 30.55)), // 연등 돌 탁자: 연못에서 가운데 벚나무 쪽 물가
};
// 공용 미니맵(theme-minimap.js) extras 용 (2026-12-27): 별 조각(A)은 날마다 숨는 자리가 바뀌어 뺌. ry = 앞면이 보는 방향(0 = +z), 이름 순서 ko en ja zh-CN zh-TW es fr de vi
export const GARDEN_EXP_MAP = [
  ['stream', '🎵', '소리 징검다리', 'Singing stepping stones', '音の飛び石', '音乐踏石', '音樂踏石', 'Piedras musicales', 'Pas japonais chantants', 'Klingende Trittsteine', 'Đá bước biết hát'],
  ['tree', '🌱', '기억 나무', 'Memory tree', '思い出の木', '记忆之树', '記憶之樹', 'Árbol de los recuerdos', 'Arbre des souvenirs', 'Erinnerungsbaum', 'Cây ký ức'],
  ['firefly', '✨', '반딧불 병', 'Firefly jar', 'ホタルの瓶', '萤火虫瓶', '螢火蟲瓶', 'Frasco de luciérnagas', 'Bocal de lucioles', 'Glühwürmchenglas', 'Lọ đom đóm'],
  ['dandelion', '🌼', '민들레 홀씨', 'Dandelion seeds', 'たんぽぽの綿毛', '蒲公英种子', '蒲公英種子', 'Semillas de diente de león', 'Graines de pissenlit', 'Pusteblume', 'Hạt bồ công anh'],
  ['plane', '✈️', '종이비행기', 'Paper planes', '紙飛行機', '纸飞机', '紙飛機', 'Aviones de papel', 'Avions en papier', 'Papierflieger', 'Máy bay giấy'],
  ['bubble', '🫧', '비눗방울', 'Soap bubbles', 'シャボン玉', '肥皂泡', '肥皂泡', 'Pompas de jabón', 'Bulles de savon', 'Seifenblasen', 'Bong bóng xà phòng'],
  ['fountain', '⛲', '정각 빛 분수', 'Hourly light fountain', '正時の光の噴水', '整点光之喷泉', '整點光之噴泉', 'Fuente de luz de cada hora', 'Fontaine lumineuse de chaque heure', 'Lichtbrunnen zur vollen Stunde', 'Đài phun nước ánh sáng mỗi giờ'],
  ['lotusStand', '🏮', '연등 띄우기', 'Floating lanterns', '灯籠を浮かべる', '放莲灯', '放蓮燈', 'Farolillos flotantes', 'Lanternes flottantes', 'Schwimmende Laternen', 'Thả đèn lồng'],
  ['meteor', '🌠', '저녁 유성우', 'Evening meteor shower', '夕べの流星群', '傍晚流星雨', '傍晚流星雨', 'Lluvia de estrellas al anochecer', "Pluie d'étoiles filantes du soir", 'Abendlicher Sternschnuppenregen', 'Mưa sao băng buổi tối'],
].map(([id, icon, ...label]) => ({ id, icon, label, ...GARDEN_EXP_SPOTS[id] }));
// 별 조각이 숨을 수 있는 곳: 바깥 정원 10곳 안 · 안쪽 정원 10곳 안 · 정원 사이 틈 7곳 (모두 막힘 검사 통과)
const SHARD_POOL = [
  ...Array.from({ length: 10 }, (_, k) => P(40 + k * 31.111, 50)),
  ...Array.from({ length: 10 }, (_, k) => P(35 + k * 32.2, 27.5)),
  ...[84, 117, 147, 213, 246, 276, 16].map((a) => P(a, 34)),
];
// 사이트 충돌에 더할 원
export const GARDEN_EXP_BLOCK = [['firefly', 0.45], ['bubble', 0.5], ['fountain', 2.05], ['tree', 0.45], ['plane', 0.6], ['meteor', 0.95], ['lotus', 2.95], ['lotusStand', 0.55]].map(([id, r]) => ({ id, r, x: GARDEN_EXP_SPOTS[id].x, z: GARDEN_EXP_SPOTS[id].z }));

const TXT = {
  shard: {
    hint: ['✦ 오늘 정원 곳곳에 별 조각 7개가 숨어 있어요. 하늘로 솟은 빛기둥을 따라 정원 사이를 걸어 보세요.', '✦ Seven star shards are hidden around the gardens today. Follow the pillars of light as you walk between the gardens.'],
    got: ['✦ 별 조각을 찾았어요 ({n}/7). 남은 조각도 정원 사이사이에 있어요.', '✦ You found a star shard ({n}/7). The rest are hidden among the gardens.'],
    all: ['🌟 별 조각 7개를 다 모았어요! 가운데 벚나무 위로 오늘의 별이 떠올랐어요. 내일은 조각들이 다른 곳에 숨어요.', "🌟 All seven star shards found! Today's star rises above the cherry tree. Tomorrow they hide somewhere new."],
  },
  stream: {
    first: ['🎵 징검다리를 밟으면 맑은 소리가 나요. 돌 7개를 다 밟으면 {season} 노래 한 소절이 완성돼요.', '🎵 Each stepping stone rings a note. Step on all seven to finish a line of the {season} song.'],
    muted: ['🔇 지금은 음소거 중이라 물결만 퍼져요. 오른쪽 위 음소거를 풀면 소리가 나요.', '🔇 Sound is muted, so only ripples spread. Unmute to hear the notes.'],
    song: ['🎶 {season} 노래 한 소절이 완성됐어요. 오늘 {n}번째 노래예요.', '🎶 You finished a line of the {season} song. Song #{n} today.'],
    season: [['봄', '여름', '가을', '겨울'], ['spring', 'summer', 'autumn', 'winter']],
  },
  tree: {
    tap: ['🌱 기억 나무에 오늘의 잎이 돋았어요. 지금까지 {n}번 찾아왔어요. 100번째 날에는 꽃이 펴요({d}번 남음).', "🌱 Today's leaf has sprouted on the memory tree. Visits so far: {n}. It blossoms on your 100th visit ({d} to go)."],
    bloom: ['🌸 오늘은 기억 나무에 꽃이 폈어요. {n}번째로 찾아온 날이에요. 다시 와 줘서 고마워요.', '🌸 The memory tree is in bloom today: visit #{n}. Thank you for coming back.'],
    year: ['🌸 처음 찾아온 지 1년 되는 날이라 기억 나무에 꽃이 폈어요.', '🌸 It has been a year since your first visit, so the memory tree is in bloom.'],
  },
  firefly: {
    first: ['✨ 병을 열자 반딧불 12마리가 벚나무 쪽으로 날아가요. 빙글빙글 돌다가 하늘로 올라가 작은 별이 돼요. 오늘 {left}병 남았어요.', '✨ You open the jar and 12 fireflies drift toward the cherry tree. They circle, then rise into the sky and become a little star. {left} jars left today.', '✨ 瓶を開けると、ホタルが12匹、桜の木のほうへ飛んでいきます。くるくる回ってから空へのぼり、小さな星になります。今日は残り{left}瓶。', '✨ 打开瓶子,12只萤火虫飞向樱花树。它们绕着转圈,再升上天空,变成一颗小星星。今天还剩{left}瓶。', '✨ 打開瓶子,12隻螢火蟲飛向櫻花樹。牠們繞著轉圈,再升上天空,變成一顆小星星。今天還剩{left}瓶。'],
    more: ['✨ 반딧불이 또 별이 되러 올라가요. 지금까지 {total}마리가 별이 됐어요. 오늘 {left}병 남았어요.', '✨ More fireflies rise to become a star. {total} have become stars so far. {left} jars left today.', '✨ またホタルが星になりにのぼっていきます。これまでに{total}匹が星になりました。今日は残り{left}瓶。', '✨ 萤火虫又飞上去变成星星了。到现在共有{total}只变成了星星。今天还剩{left}瓶。', '✨ 螢火蟲又飛上去變成星星了。到現在共有{total}隻變成了星星。今天還剩{left}瓶。'],
    last: ['✨ 오늘 마지막 병이에요. 지금까지 {total}마리가 별이 됐어요. 벚나무 위 하늘에서 내 별 {stars}개를 찾아보세요. 내일 새 병이 채워져요.', "✨ That was today's last jar. {total} fireflies have become stars. Look for your {stars} stars above the cherry tree. New jars tomorrow.", '✨ 今日最後の瓶です。これまでに{total}匹が星になりました。桜の木の上の空で、あなたの星{stars}つを探してみて。明日また新しい瓶が届きます。', '✨ 这是今天最后一瓶。到现在共有{total}只变成了星星。在樱花树上方的天空找找你的{stars}颗星吧。明天会有新的瓶子。', '✨ 這是今天最後一瓶。到現在共有{total}隻變成了星星。在櫻花樹上方的天空找找你的{stars}顆星吧。明天會有新的瓶子。'],
    limit: ['✨ 오늘은 반딧불 {max}병을 다 날렸어요. 정원 하늘에 내 별 {stars}개가 떠 있어요. 내일 새 병이 채워져요.', "✨ You've released all {max} jars today. {stars} of your stars shine above the garden. New jars tomorrow.", '✨ 今日のホタル{max}瓶はぜんぶ放しました。庭の空にはあなたの星が{stars}つ。明日また新しい瓶が届きます。', '✨ 今天的{max}瓶萤火虫都放完了。花园上空有你的{stars}颗星星。明天会有新的瓶子。', '✨ 今天的{max}瓶螢火蟲都放完了。花園上空有你的{stars}顆星星。明天會有新的瓶子。'],
  },
  dandelion: {
    first: ['🌼 후~ 민들레 홀씨가 바람을 타고 정원 위로 날아가요. 꽃이 다시 동그랗게 차오르면 또 불 수 있어요.', '🌼 Whoosh, dandelion seeds ride the breeze over the garden. When the puff grows back you can blow it again.'],
    more: ['🌼 홀씨가 또 날아올라요. 오늘 {n}송이를 불었어요.', '🌼 More seeds take flight. {n} puffs blown today.'],
    wait: ['🌼 민들레가 다시 차오르는 중이에요. 조금 뒤에 불어 보세요.', '🌼 The dandelions are growing back. Try again in a moment.'],
  },
  plane: {
    fly: ['✈️ 종이비행기가 정원 위를 크게 돌아요. 오늘 {n}번째 비행이에요.', '✈️ The paper plane circles high over the garden. Flight #{n} today.'],
    land: ['✈️ {d}m를 날아 사뿐히 내려앉았어요. 오늘 가장 멀리 난 거리는 {best}m예요.', "✈️ It flew {d} m and landed softly. Today's longest flight: {best} m."],
    best: ['✈️ {d}m! 오늘 가장 멀리 날았어요.', "✈️ {d} m! That's today's longest flight."],
  },
  bubble: {
    first: ['🫧 후~ 비눗방울이 바람을 타고 떠올라요. 방울을 쫓아 뛰던 아이 모습이 떠오르나요? 떠다니는 방울을 눌러 터뜨려 보세요. 오늘 비눗물 {left}번 남았어요.', '🫧 Whoosh, bubbles float off on the breeze. Remember your little one chasing bubbles? Tap a floating bubble to pop it. {left} blows left today.', '🫧 ふ~っ、しゃぼん玉が風にのってふわり。しゃぼん玉を追いかけていたあの子を思い出しますか?浮かんでいる玉をタップして割ってみて。今日は残り{left}回。', '🫧 呼~泡泡随风飘起来了。还记得毛孩子追着泡泡跑的样子吗?点一下飘着的泡泡把它戳破吧。今天还能吹{left}次。', '🫧 呼~泡泡隨風飄起來了。還記得毛孩子追著泡泡跑的樣子嗎?點一下飄著的泡泡把它戳破吧。今天還能吹{left}次。'],
    more: ['🫧 후~ 방울이 또 떠올라요. 오늘 {left}번 남았어요.', '🫧 Whoosh, more bubbles. {left} blows left today.', '🫧 ふ~っ、またしゃぼん玉。今日は残り{left}回。', '🫧 呼~又吹出一串泡泡。今天还能吹{left}次。', '🫧 呼~又吹出一串泡泡。今天還能吹{left}次。'],
    last: ['🫧 오늘 비눗물을 다 썼어요. 떠 있는 방울을 마저 터뜨려 보세요. 내일 새로 채워 둘게요.', "🫧 That's all the bubble soap for today. Pop the ones still floating. It will be refilled tomorrow.", '🫧 今日のしゃぼん液はおしまい。浮かんでいる玉を割ってみて。明日また入れておきます。', '🫧 今天的泡泡水用完了。把还在飘的泡泡戳破吧。明天会再装满。', '🫧 今天的泡泡水用完了。把還在飄的泡泡戳破吧。明天會再裝滿。'],
    limit: ['🫧 오늘 비눗물 {max}번을 다 썼어요. 내일 새로 채워 둘게요.', "🫧 You've used all {max} blows today. It will be refilled tomorrow.", '🫧 今日のしゃぼん液{max}回分を使い切りました。明日また入れておきます。', '🫧 今天的{max}次泡泡水都用完了。明天会再装满。', '🫧 今天的{max}次泡泡水都用完了。明天會再裝滿。'],
    pop: ['🫧 톡! 앞발로 방울을 잡으려던 그 모습처럼요.', '🫧 Pop! Just like those little paws reaching for bubbles.', '🫧 パチン!前足でしゃぼん玉をつかもうとした、あの姿みたいに。', '🫧 啪!就像它伸出小爪子去抓泡泡的样子。', '🫧 啪!就像牠伸出小爪子去抓泡泡的樣子。'],
    pops: ['🫧 오늘 방울 {n}개를 터뜨렸어요.', '🫧 {n} bubbles popped today.', '🫧 今日は{n}個のしゃぼん玉を割りました。', '🫧 今天戳破了{n}个泡泡。', '🫧 今天戳破了{n}個泡泡。'],
  },
  fountain: {
    idle: ['⛲ 매시 정각부터 5분 동안 빛 분수 쇼가 열려요. 다음 쇼까지 {m}분 남았어요.', '⛲ A light-and-water show plays for five minutes at the top of every hour. Next show in {m} min.'],
    show: ['⛲ 지금 빛 분수 쇼가 열리고 있어요. 음악에 맞춰 물줄기가 춤춰요.', '⛲ The light fountain show is on now. The water dances to the music.'],
    start: ['⛲ 빛 분수 쇼가 시작됐어요. 정원 동쪽 분수로 와 보세요.', '⛲ The light fountain show has begun. Come to the fountain on the east side of the garden.'],
  },
  lotus: {
    ask: ['연등에 적을 아이 이름을 써 주세요 (12자까지)', "Write your companion's name on the lotus lantern (up to 12 characters)", '灯籠に書くあの子の名前を入れてください(12文字まで)', '请写下要写在莲花灯上的毛孩子名字(最多12个字)', '請寫下要寫在蓮花燈上的毛孩子名字(最多12個字)'],
    first: ['🏮 {name}의 연등이 연못 위로 천천히 떠가요. 오늘 하루 동안 이 연못을 돌며 불을 밝혀요. 오늘 {left}번 더 띄울 수 있어요.', "🏮 {name}'s lotus lantern drifts slowly across the pond. It will glow here all day. {left} more today.", '🏮 {name}の灯籠が池の上をゆっくり流れていきます。今日一日、この池をめぐって灯りをともします。今日はあと{left}回。', '🏮 {name}的莲花灯慢慢漂过池塘。今天一整天都会在这里绕着池塘发光。今天还能放{left}次。', '🏮 {name}的蓮花燈慢慢漂過池塘。今天一整天都會在這裡繞著池塘發光。今天還能放{left}次。'],
    more: ['🏮 {name}의 연등이 다른 연등들과 함께 떠가요. 오늘 {left}번 더 띄울 수 있어요.', "🏮 {name}'s lantern joins the others on the pond. {left} more today.", '🏮 {name}の灯籠がほかの灯籠と一緒に流れていきます。今日はあと{left}回。', '🏮 {name}的莲花灯和其他灯一起漂着。今天还能放{left}次。', '🏮 {name}的蓮花燈和其他燈一起漂著。今天還能放{left}次。'],
    last: ['🏮 {name}의 연등을 띄웠어요. 오늘 띄울 연등은 여기까지예요. 내일 다시 와 주세요.', "🏮 {name}'s lantern is on the water. That's all for today. Please come again tomorrow.", '🏮 {name}の灯籠を流しました。今日の灯籠はここまで。また明日来てください。', '🏮 {name}的莲花灯放好了。今天就到这里,明天再来吧。', '🏮 {name}的蓮花燈放好了。今天就到這裡,明天再來吧。'],
    limit: ['🏮 오늘은 연등 {max}개를 다 띄웠어요. 연못 위에 내 연등 {n}개가 떠 있어요. 내일 또 띄울 수 있어요.', "🏮 You've floated all {max} lanterns today. {n} of yours are glowing on the pond. You can float more tomorrow.", '🏮 今日の灯籠{max}つはすべて流しました。池にはあなたの灯籠が{n}つ。また明日。', '🏮 今天的{max}盏莲花灯都放完了。池塘上有你的{n}盏灯。明天还能再放。', '🏮 今天的{max}盞蓮花燈都放完了。池塘上有你的{n}盞燈。明天還能再放。'],
    noname: ['우리 아이', 'my companion', 'うちの子', '我的毛孩子', '我的毛孩子'],
  },
  meteor: {
    idle: ['🌠 매일 밤 9시부터 10분 동안 정원 하늘에 유성우가 내려요. {h}시간 {m}분 남았어요.', '🌠 Every night from 9 pm, a meteor shower falls over the garden for ten minutes. Starts in {h} h {m} min.'],
    now: ['🌠 지금 유성우가 내리고 있어요. 하늘을 올려다보세요.', '🌠 The meteor shower is falling now. Look up at the sky.'],
    start: ['🌠 정원 하늘에 유성우가 시작됐어요. 고개를 들어 보세요.', '🌠 A meteor shower has begun over the garden. Look up.'],
  },
};

const FF_PER = 12, FF_DAY = 3, FF_AMB = 6, FF_STARS = 30, BB_N = 24, BB_PER = 8, BB_DAY = 10;
const SHARDS = 7, STONES = 7, LEAVES = 120, FLOWERS = 36, PUFFS = 9, SEEDS = 36, PLANES = 3, METEORS = 16, JETS = 8, DROPS = 420;
// 계절 노래(다섯 음 음계라 어느 돌부터 밟아도 어울림): 봄 · 여름 · 가을 · 겨울
const SONGS = [[523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25], [587.33, 659.25, 783.99, 880, 783.99, 659.25, 783.99], [440, 523.25, 587.33, 659.25, 587.33, 523.25, 440], [659.25, 587.33, 523.25, 440, 523.25, 587.33, 659.25]];
const SHOW_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const seedOf = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

export function createGardenExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, player = null, spots = {} } = o;
  const SP = { ...GARDEN_EXP_SPOTS, ...spots }, L = () => (typeof langIdx === 'function' ? langIdx() : langIdx) || 0, R = rng(26);
  const say = (s) => { if (s) notify(s); };
  const tx = (k, s, v) => fill(pickLang(TXT[k][s], L()), v);
  const group = new T.Group(); group.name = 'garden-exp'; parent.add(group);
  const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), HIT = new T.MeshBasicMaterial({ visible: false });
  const V = (x, y, z) => new T.Vector3(x, y, z), E = (rx, ry, rz) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz));
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), E(rx, ry, rz), V(sx, sy, sz));
  const base = (s) => M4(s.x, surfaceAt(s.x, s.z), s.z, 0, s.ry); // 자리 → 세계 행렬
  const keyOf = new Map(Object.entries(SP).map(([k, v]) => [v, k])), partsBy = {};
  const put = (s, geo, color, m, tag) => (partsBy[tag || keyOf.get(s) || 'misc'] ||= []).push(part(T, geo, color, base(s).multiply(m || new T.Matrix4())));
  const local = (s, x, y, z) => V(x, y, z).applyMatrix4(base(s)); // 자리 기준 점 → 세계
  const hit = (s, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), HIT); m.applyMatrix4(base(s).multiply(M4(x, y, z))); group.add(m); return m; };
  const add = (m, pickable = true) => { if (!pickable) noPick(m); m.frustumCulled = false; group.add(m); return m; };
  const glowMat = (rgb, size, att = true) => new T.PointsMaterial({ size, sizeAttenuation: att, fog: false, map: radialTex(T, rgb, 1, 0.45), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const points = (n, mat) => { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); const p = add(new T.Points(g, mat), false); return { p, pos, col, g, dirty() { g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; } }; };
  const zero = new T.Matrix4().makeScale(0, 0, 0), tm = new T.Matrix4(), v3 = new T.Vector3(), v4 = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3(), col = new T.Color();
  const me = () => (player ? player() : null);
  const near = (s, d) => { const p = me(); return !!p && Math.hypot(p.x - s.x, p.z - s.z) < d; };
  const timers = new Set(), later = (ms, f) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };
  const WOOD = 0x8a6440, DARK = 0x4a3526, STONE = 0x9c968a, PALE = 0xd8d2c4;
  let clock = 0;

  // ---------- A. 별 조각 찾기 ----------
  const day = todayKey(), shardRec = load('psw-t1-shard', {}), got = new Set(shardRec.d === day ? shardRec.got || [] : []);
  const shardAt = (() => { const r = rng(seedOf('shard' + day)), pool = SHARD_POOL.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } return pool.slice(0, SHARDS).map(([x, z]) => V(x, surfaceAt(x, z) + 1.15, z)); })();
  const gemMat = new T.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffc861, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.3 });
  const gems = add(new T.InstancedMesh(new T.OctahedronGeometry(0.22, 0), gemMat, SHARDS));
  const beamTex = canvasTex(T, 8, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,230,160,0)'); gr.addColorStop(0.7, 'rgba(255,230,160,.55)'); gr.addColorStop(1, 'rgba(255,240,200,.9)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const beams = add(new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.22, 9, 8, 1, true), new T.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), SHARDS), false);
  const shardGlow = points(SHARDS, glowMat('255,220,140', 1.6));
  const starTex = canvasTex(T, 128, 128, (g, w) => { const c = w / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.25, 'rgba(255,225,150,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,252,235,1)'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 11 : 30; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.closePath(); g.fill(); });
  const dayStar = add(new T.Sprite(new T.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })), false);
  dayStar.position.set(0, 26, 0); dayStar.scale.setScalar(7); dayStar.visible = got.size >= SHARDS;
  let starRise = -1;
  function collect(i) {
    if (got.has(i)) return false;
    got.add(i); save('psw-t1-shard', { d: day, got: [...got] }); sfx('bell', { f0: 1046.5, vol: 0.05, long: 1.6 });
    if (got.size >= SHARDS) { say(tx('shard', 'all', {})); dayStar.visible = true; starRise = clock; later(500, () => sfx('bell', { f0: 1318.5, vol: 0.05, long: 2.2 })); }
    else say(tx('shard', 'got', { n: got.size }));
    return true;
  }
  later(6000, () => { if (!disposed && got.size < SHARDS && daily('psw-t1-shard-hint').n === 0) { daily('psw-t1-shard-hint').add(); say(tx('shard', 'hint', {})); } });

  // ---------- B. 소리 징검다리 ----------
  const ST = SP.stream, stY = surfaceAt(ST.x, ST.z);
  const capsule = (hl, hw) => { const s = new T.Shape(); s.moveTo(-hw, -hl); s.lineTo(hw, -hl); s.absarc(0, hl, hw, 0, Math.PI, false); s.lineTo(-hw, -hl); s.absarc(0, -hl, hw, Math.PI, Math.PI * 2, false); return s; };
  put(ST, new T.ShapeGeometry(capsule(4.55, 1.08), 12), STONE, M4(0, 0.03, 0, -Math.PI / 2)); /* 돌 테두리 판, 물은 그 위 */
  const waveTex = new T.TextureLoader().load(new URL('../assets/theme3/tex/waternormals.webp', import.meta.url).href); waveTex.wrapS = waveTex.wrapT = T.RepeatWrapping; waveTex.repeat.set(0.6, 0.6);
  const waterMat = (emi, k) => new T.MeshStandardMaterial({ color: 0x1b3d4a, roughness: 0.16, metalness: 0, emissive: emi, emissiveIntensity: k * 0.6, normalMap: waveTex, normalScale: new T.Vector2(0.5, 0.5) });
  const water = add(new T.Mesh(new T.ShapeGeometry(capsule(4.55, 0.88), 12), waterMat(0x0a1c2c, 0.8)), false);
  water.applyMatrix4(base(ST).multiply(M4(0, 0.05, 0, -Math.PI / 2)));
  const stoneW = Array.from({ length: STONES }, (_, i) => local(ST, i % 2 ? 0.24 : -0.24, 0.07, -3.85 + i * 1.283));
  const stones = add(new T.InstancedMesh(new T.CylinderGeometry(0.34, 0.39, 0.09, 14), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), STONES));
  const stoneBase = new T.Color(0xb8b2a6), stoneLit = new T.Color(0xffe2a0), stoneGlow = new Float32Array(STONES);
  stoneW.forEach((p, i) => { stones.setMatrixAt(i, M4(p.x, stY + 0.045, p.z, 0, i * 1.7)); stones.setColorAt(i, stoneBase); });
  const ripples = add(new T.InstancedMesh(new T.RingGeometry(0.86, 1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 8), false);
  const rip = Array.from({ length: 8 }, () => ({ t0: -9, x: 0, z: 0 })); let ripK = 0;
  for (let i = 0; i < 8; i++) ripples.setMatrixAt(i, zero);
  const season = (() => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3; })();
  const seasonName = () => pickLang(TXT.stream.season, L())[season];
  const stepped = new Map(); let onStone = -1, stLast = -9, toldMute = false;
  const songDay = daily('psw-t1-stream-song'), stoneDay = daily('psw-t1-stream-first');
  function stepStone(i, now) {
    stoneGlow[i] = 1; const r = rip[ripK++ % 8]; r.t0 = now; r.x = stoneW[i].x; r.z = stoneW[i].z;
    sfx('bell', { f0: SONGS[season][i], vol: 0.05, long: 1.4 });
    if (stoneDay.n === 0) { stoneDay.add(); say(tx('stream', 'first', { season: seasonName() })); }
    else if (siteMuted() && !toldMute) { toldMute = true; say(tx('stream', 'muted', {})); }
    stepped.set(i, now); for (const [k, t] of stepped) if (now - t > 14) stepped.delete(k);
    if (stepped.size >= STONES) { stepped.clear(); later(700, () => { SONGS[season].forEach((f, k) => later(k * 330, () => sfx('bell', { f0: f, vol: 0.05, long: 1.6 }))); say(tx('stream', 'song', { season: seasonName(), n: songDay.add() })); }); }
    stLast = now;
  }

  // ---------- C. 기억 나무 ----------
  const TR = SP.tree, visit = load('psw-t1-visit', {});
  if (visit.last !== day) { visit.n = (+visit.n || 0) + 1; visit.last = day; visit.first = visit.first || day; save('psw-t1-visit', visit); }
  const visits = visit.n, yearDay = visit.first && visit.first !== day && visit.first.slice(5) === day.slice(5);
  const bloom = visits % 100 === 0 || yearDay;
  put(TR, new T.CylinderGeometry(1.05, 1.15, 0.16, 18), STONE, M4(0, 0.08, 0));
  put(TR, new T.CylinderGeometry(0.11, 0.2, 2.3, 9), DARK, M4(0, 1.3, 0));
  for (const [a, tilt, len] of [[0.3, 0.75, 1.1], [2.4, 0.7, 1.0], [4.3, 0.8, 0.95], [1.4, 0.35, 0.9]]) put(TR, new T.CylinderGeometry(0.04, 0.08, len, 6), DARK, base0(a, tilt, len));
  function base0(a, tilt, len) { const m = M4(0, 2.2, 0, 0, a, 0).multiply(M4(0, 0, 0, tilt, 0, 0)).multiply(M4(0, len / 2, 0)); return m; }
  const leafPos = Array.from({ length: LEAVES }, (_, i) => { const r = rng(500 + i * 13); const a = r() * Math.PI * 2, y = r() * 2 - 1, k = Math.sqrt(1 - y * y) * (0.75 + r() * 0.3); return local(TR, Math.cos(a) * k * 1.3, 2.75 + y * 0.8, Math.sin(a) * k * 1.3); });
  // 아직 켜지지 않은 잎은 어두운 초록(나무가 비어 보이지 않게), 찾아온 날만큼 빛 잎(빛을 받지 않는 재질이라 밤에도 또렷), 오늘 잎은 금빛
  const leafGeo = new T.OctahedronGeometry(0.15, 0).scale(1, 0.45, 1.6), leafN = Math.min(LEAVES, visits);
  const dimLeaves = add(new T.InstancedMesh(leafGeo, new T.MeshStandardMaterial({ color: 0x4f7a4c, roughness: 0.8 }), LEAVES), false);
  const leaves = add(new T.InstancedMesh(leafGeo, new T.MeshBasicMaterial({ color: 0xffffff }), LEAVES));
  for (let i = 0, a = 0, b = 0; i < LEAVES; i++) { const p = leafPos[i], m = M4(p.x, p.y, p.z, R() * 3, R() * 6, R() * 3); if (i < leafN) { leaves.setMatrixAt(a, m); leaves.setColorAt(a++, col.setHex(i === leafN - 1 ? 0xffe08a : 0xa6f0b2)); } else dimLeaves.setMatrixAt(b++, m); }
  leaves.count = leafN; dimLeaves.count = LEAVES - leafN;
  const flowers = add(new T.InstancedMesh(new T.IcosahedronGeometry(0.1, 0), new T.MeshStandardMaterial({ color: 0xffc4dc, emissive: 0xff8fbd, emissiveIntensity: 0.6, roughness: 0.5 }), FLOWERS), false);
  for (let i = 0; i < FLOWERS; i++) { const p = leafPos[(i * 7) % LEAVES]; flowers.setMatrixAt(i, M4(p.x, p.y + 0.06, p.z)); }
  flowers.visible = bloom;
  const treeHit = hit(TR, 2.8, 3.8, 2.8, 0, 1.9, 0);
  let trLast = -9;
  function tapTree(now) { if (now - trLast < 2) return true; trLast = now; say(bloom ? tx('tree', yearDay ? 'year' : 'bloom', { n: visits }) : tx('tree', 'tap', { n: visits, d: 100 - (visits % 100) })); sfx('bell', { f0: 783.99, vol: 0.03, long: 1.2 }); return true; }

  // ---------- D. 반딧불 병 ----------
  const FS = SP.firefly;
  put(FS, new T.CylinderGeometry(0.3, 0.34, 0.12, 14), STONE, M4(0, 0.06, 0));
  put(FS, new T.CylinderGeometry(0.05, 0.06, 0.86, 8), WOOD, M4(0, 0.55, 0));
  put(FS, new T.CylinderGeometry(0.17, 0.17, 0.04, 14), WOOD, M4(0, 0.99, 0));
  put(FS, new T.CylinderGeometry(0.085, 0.085, 0.04, 12), DARK, M4(0, 1.27, 0));
  const jarW = local(FS, 0, 1.13, 0);
  const jar = add(new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.24, 14, 1, true), new T.MeshStandardMaterial({ color: 0xdff3e6, transparent: true, opacity: 0.32, roughness: 0.1, emissive: 0x9cd66a, emissiveIntensity: 0.35, depthWrite: false, side: T.DoubleSide })));
  jar.position.copy(jarW);
  const glow = add(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '200,255,130', 0.9, 0.35), transparent: true, depthWrite: false, blending: T.AdditiveBlending })), false);
  glow.position.copy(jarW); glow.scale.setScalar(0.7);
  const ffHit = hit(FS, 0.5, 0.6, 0.5, 0, 1.1, 0);
  const NP = FF_AMB + FF_PER * FF_DAY + FF_STARS, ff = points(NP, glowMat('255,255,255', 7, false)); // 화면 점 7px: 멀리 있는 내 별도 보이고 안개에 안 묻힘
  const swarm = [];
  const ffRec = () => { const r = load('psw-t2-firefly', {}); return { total: +r.total || 0, stars: +r.stars || 0 }; }, ffDay = daily('psw-t2-firefly-day');
  const STAR_POS = Array.from({ length: FF_STARS }, (_, i) => { const r = rng(900 + i * 7); const a = r() * Math.PI * 2, d = 3 + r() * 14; return [Math.sin(a) * d, 17 + r() * 8, Math.cos(a) * d]; });
  let starsN = Math.min(FF_STARS, ffRec().stars), ffLast = -9;
  function releaseFireflies(now) {
    if (now - ffLast < 2) return true; ffLast = now;
    if (ffDay.n >= FF_DAY) { say(tx('firefly', 'limit', { max: FF_DAY, stars: ffRec().stars })); return true; }
    const n = ffDay.add(), rec = ffRec(); rec.total += FF_PER; rec.stars = Math.min(FF_STARS, rec.stars + 1); save('psw-t2-firefly', rec); starsN = rec.stars;
    for (let k = 0; k < FF_PER; k++) swarm.push({ t0: now, ph: R() * 6.283, sp: 0.7 + R() * 0.6, slot: ((n - 1) % FF_DAY) * FF_PER + k });
    say(tx('firefly', n === 1 ? 'first' : n >= FF_DAY ? 'last' : 'more', { left: FF_DAY - n, total: rec.total, stars: rec.stars }));
    sfx('plop', { vol: 0.08 }); return true;
  }

  // ---------- E. 민들레 홀씨 ----------
  const DS = SP.dandelion, puffAt = Array.from({ length: PUFFS }, (_, i) => { const a = i * 2.4 + 0.3, r = 0.35 + (i % 3) * 0.5; const h = 0.42 + ((i * 37) % 10) * 0.025; return local(DS, Math.cos(a) * r, h, Math.sin(a) * r); });
  puffAt.forEach((p) => { const gy = surfaceAt(p.x, p.z); (partsBy.dandelion ||= []).push(part(T, new T.CylinderGeometry(0.008, 0.011, p.y - gy, 5), 0x6c8a4a, M4(p.x, gy + (p.y - gy) / 2, p.z))); for (let k = 0; k < 3; k++) partsBy.dandelion.push(part(T, new T.ConeGeometry(0.05, 0.22, 4), 0x5f7f3e, M4(p.x + Math.cos(k * 2.1) * 0.07, gy + 0.03, p.z + Math.sin(k * 2.1) * 0.07, Math.PI / 2 - 0.25, -k * 2.1 + Math.PI / 2, 0))); });
  const seeds = points(PUFFS * SEEDS, new T.PointsMaterial({ size: 0.045, color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, map: radialTex(T, '255,255,255', 1, 0.6) }));
  const seedOff = Array.from({ length: SEEDS }, (_, k) => { const y = 1 - (2 * (k + 0.5)) / SEEDS, rr = Math.sqrt(1 - y * y), a = k * 2.39996; return [Math.cos(a) * rr * 0.085, y * 0.085, Math.sin(a) * rr * 0.085]; });
  const puff = puffAt.map(() => ({ blown: -99, vel: Array.from({ length: SEEDS }, () => V(0, 0, 0)) }));
  const dandHit = hit(DS, 3.2, 0.9, 3.2, 0, 0.45, 0);
  const dandDay = daily('psw-t1-dandelion'); let dnLast = -9;
  const REGROW = 35;
  function blowDandelion(pt, now) {
    if (now - dnLast < 0.8) return true; dnLast = now;
    let best = -1, bd = 1e9; puffAt.forEach((p, i) => { if (now - puff[i].blown < REGROW) return; const d = pt ? p.distanceTo(pt) : i; if (d < bd) { bd = d; best = i; } });
    if (best < 0) { say(tx('dandelion', 'wait', {})); return true; }
    const p = me(), from = puffAt[best], wx = from.x - (p ? p.x : SP.dandelion.x * 0.9), wz = from.z - (p ? p.z : SP.dandelion.z * 0.9), wl = Math.hypot(wx, wz) || 1;
    puff[best].blown = now; puff[best].vel.forEach((v) => v.set((wx / wl) * (0.6 + R() * 0.9) + (R() - 0.5) * 0.5, 0.35 + R() * 0.55, (wz / wl) * (0.6 + R() * 0.9) + (R() - 0.5) * 0.5));
    const n = dandDay.add(); say(tx('dandelion', n === 1 ? 'first' : 'more', { n })); sfx('plop', { vol: 0.025 });
    return true;
  }

  // ---------- F. 종이비행기 ----------
  const PS = SP.plane;
  put(PS, new T.BoxGeometry(0.9, 0.06, 0.55), WOOD, M4(0, 0.78, 0));
  for (const [x, z] of [[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.2], [0.38, 0.2]]) put(PS, new T.CylinderGeometry(0.025, 0.03, 0.76, 6), DARK, M4(x, 0.38, z));
  for (let k = 0; k < 3; k++) put(PS, new T.ConeGeometry(0.1, 0.32, 3), 0xf4f1ea, M4(-0.18 + k * 0.18, 0.84 + k * 0.012, 0, -Math.PI / 2, 0, 0, 1, 1, 0.25));
  const planeGeo = (() => { const g = new T.BufferGeometry(); const v = [0, 0, 0.32, -0.2, 0.02, -0.18, 0, -0.03, -0.18, 0, 0, 0.32, 0, -0.03, -0.18, 0.2, 0.02, -0.18]; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })();
  const planes = add(new T.InstancedMesh(planeGeo, new T.MeshStandardMaterial({ color: 0xfbf8f0, roughness: 0.7, side: T.DoubleSide, emissive: 0x2a2a30, emissiveIntensity: 0.4 }), PLANES), false);
  const flights = Array.from({ length: PLANES }, () => ({ curve: null, t0: -99, dur: 1, landed: null, len: 0 })); let flK = 0, plLast = -9;
  for (let i = 0; i < PLANES; i++) planes.setMatrixAt(i, zero);
  const planeHit = hit(PS, 1.0, 1.0, 0.7, 0, 0.6, 0);
  const plDay = daily('psw-t1-plane'), plBest = () => { const r = load('psw-t1-plane-best', {}); return r.d === day ? +r.m || 0 : 0; };
  const blockedNear = o.blocked || (() => false);
  function throwPlane(now) {
    if (now - plLast < 3) return true; plLast = now;
    const f = flights[flK++ % PLANES], s0 = local(PS, 0, 1.15, 0.3), fwd = V(Math.sin(PS.ry), 0, Math.cos(PS.ry));
    const R0 = 7 + R() * 6, h = 6 + R() * 4, c = s0.clone().addScaledVector(fwd, R0 + 2), ang0 = Math.atan2(s0.x - c.x, s0.z - c.z), dir = R() < 0.5 ? 1 : -1;
    const pts = [s0, s0.clone().addScaledVector(fwd, 2).setY(s0.y + 1.5)];
    for (let k = 1; k <= 7; k++) { const a = ang0 + dir * (k / 7) * Math.PI * 2 * 0.92; pts.push(V(c.x + Math.sin(a) * R0, s0.y + h * Math.sin((k / 7) * Math.PI * 0.8 + 0.3), c.z + Math.cos(a) * R0)); }
    let land = null; for (let k = 0; k < 12 && !land; k++) { const a = R() * Math.PI * 2, d = 3 + R() * 5, x = s0.x + Math.sin(a) * d, z = s0.z + Math.cos(a) * d; if (!blockedNear(x, z)) land = V(x, surfaceAt(x, z) + 0.03, z); }
    land = land || V(s0.x + fwd.x * 2.5, surfaceAt(s0.x + fwd.x * 2.5, s0.z + fwd.z * 2.5) + 0.03, s0.z + fwd.z * 2.5);
    pts.push(land.clone().setY(land.y + 1.2).add(V(R() - 0.5, 0, R() - 0.5)), land);
    f.curve = new T.CatmullRomCurve3(pts, false, 'centripetal'); f.len = f.curve.getLength(); f.dur = f.len / 5.5; f.t0 = now; f.landed = null;
    say(tx('plane', 'fly', { n: plDay.add() })); sfx('clack', { vol: 0.03 });
    return true;
  }
  function landPlane(f) {
    const d = Math.round(f.len), best = plBest();
    if (d > best) { save('psw-t1-plane-best', { d: day, m: d }); say(best ? tx('plane', 'best', { d }) : tx('plane', 'land', { d, best: d })); }
    else say(tx('plane', 'land', { d, best }));
  }

  // ---------- G. 비눗방울 ----------
  const BS = SP.bubble;
  put(BS, new T.BoxGeometry(0.56, 0.36, 0.38), WOOD, M4(0, 0.18, 0));
  put(BS, new T.CylinderGeometry(0.21, 0.18, 0.15, 16), 0xb8c7cf, M4(0, 0.44, 0));
  put(BS, new T.CylinderGeometry(0.19, 0.19, 0.01, 16), 0xe3f2fb, M4(0, 0.5, 0));
  put(BS, new T.TorusGeometry(0.075, 0.01, 6, 16), 0xe7c35a, M4(0.1, 0.7, 0.02, 0, 0, -0.35));
  put(BS, new T.CylinderGeometry(0.008, 0.008, 0.3, 6), 0xe7c35a, M4(0.15, 0.5, 0.02, 0, 0, -0.35));
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.35, emissive: 0x445566, emissiveIntensity: 0.35, depthWrite: false }), BB_N);
  bubbles.boundingSphere = new T.Sphere(V(0, 6, 0), 90); add(bubbles);
  const bb = Array.from({ length: BB_N }, (_, i) => { bubbles.setColorAt(i, new T.Color().setHSL(i / BB_N, 0.6, 0.82)); return { on: false, p: V(0, 0, 0), v: V(0, 0, 0), r: 0.1, t0: 0, life: 9, pop: -1 }; });
  for (let i = 0; i < BB_N; i++) bubbles.setMatrixAt(i, zero);
  const bbHit = hit(BS, 0.7, 0.85, 0.55, 0, 0.42, 0);
  const wandW = local(BS, 0.1, 0.75, 0.05), bfwd = V(Math.sin(BS.ry), 0, Math.cos(BS.ry)), bbFloor = surfaceAt(BS.x, BS.z);
  const bbDay = daily('psw-t2-bubble-day'), popDay = daily('psw-t2-bubble-pop'); let bbLast = -9;
  function blowBubbles(now) {
    if (now - bbLast < 1.5) return true; bbLast = now;
    if (bbDay.n >= BB_DAY) { say(tx('bubble', 'limit', { max: BB_DAY })); return true; }
    let made = 0;
    for (const b of bb) { if (b.on || made >= BB_PER) continue; made++; b.on = true; b.pop = -1; b.t0 = now + made * 0.12; b.life = 7 + R() * 5; b.r = 0.07 + R() * 0.09; b.p.copy(wandW); b.v.set(bfwd.x * (0.5 + R() * 0.6) + (R() - 0.5) * 0.5, 0.25 + R() * 0.35, bfwd.z * (0.5 + R() * 0.6) + (R() - 0.5) * 0.5); }
    if (!made) return true; // 방울이 아직 다 떠 있으면 하루 몫을 쓰지 않음
    const n = bbDay.add(); say(tx('bubble', n === 1 ? 'first' : n >= BB_DAY ? 'last' : 'more', { left: BB_DAY - n })); sfx('plop', { vol: 0.05 });
    return true;
  }
  function popBubble(i, now) {
    const b = bb[i]; if (!b || !b.on || b.pop >= 0 || now < b.t0) return false;
    b.pop = now; sfx('clack', { vol: 0.05 }); const n = popDay.add();
    if (n === 1) say(tx('bubble', 'pop', {})); else if (n % 10 === 0) say(tx('bubble', 'pops', { n }));
    return true;
  }

  // ---------- H. 정각 빛 분수 ----------
  const FT = SP.fountain, ftY = surfaceAt(FT.x, FT.z);
  put(FT, new T.CylinderGeometry(1.95, 2.05, 0.42, 32), PALE, M4(0, 0.21, 0));
  put(FT, new T.TorusGeometry(1.86, 0.1, 6, 40), 0xe9e4d8, M4(0, 0.43, 0, Math.PI / 2));
  put(FT, new T.CylinderGeometry(0.2, 0.28, 0.95, 12), PALE, M4(0, 0.85, 0));
  put(FT, new T.CylinderGeometry(0.56, 0.3, 0.16, 18), 0xe9e4d8, M4(0, 1.36, 0));
  for (let k = 0; k < JETS; k++) { const a = (k / JETS) * Math.PI * 2; put(FT, new T.CylinderGeometry(0.06, 0.08, 0.1, 8), 0x8d8a80, M4(Math.cos(a) * 1.25, 0.47, Math.sin(a) * 1.25)); }
  const ftWater = add(new T.Mesh(new T.CircleGeometry(1.8, 32).rotateX(-Math.PI / 2), waterMat(0x0f2436, 0.6)), false);
  // 가운데 물줄기 나오는 높이 · 둘레 물줄기(물 표면) 높이. 모델이 오면 모델에 맞춤
  let ftTop = 1.45, ftRing = 0.5;
  ftWater.position.set(FT.x, ftY + 0.44, FT.z);
  const drops = points(DROPS, glowMat('255,255,255', 0.17));
  const dropS = Array.from({ length: DROPS }, (_, i) => ({ jet: i < 60 ? -1 : (i - 60) % (JETS + 1), t0: -9, life: 1, p: V(0, -99, 0), v: V(0, 0, 0) }));
  const ftGlow = add(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.8, 0.3), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })), false);
  ftGlow.position.set(FT.x, ftY + 1.6, FT.z); ftGlow.scale.setScalar(6);
  const ftHit = hit(FT, 4.1, 1.6, 4.1, 0, 0.8, 0);
  const showOn = (d = new Date()) => d.getMinutes() < 5;
  let ftStep = -1, ftToldHour = -1, ftPulse = 0;
  const showSong = (h) => { const r = rng(seedOf('show' + h)); return Array.from({ length: 16 }, (_, k) => (k % 8 === 7 ? -1 : Math.floor(r() * SHOW_NOTES.length))); };
  let song = showSong(new Date().getHours());
  function tapFountain() { const d = new Date(); say(showOn(d) ? tx('fountain', 'show', {}) : tx('fountain', 'idle', { m: 60 - d.getMinutes() })); return true; }

  // ---------- I. 저녁 유성우 ----------
  const MS = SP.meteor;
  put(MS, new T.BoxGeometry(1.7, 0.07, 0.48), WOOD, M4(0, 0.46, 0));
  put(MS, new T.BoxGeometry(1.7, 0.42, 0.06), WOOD, M4(0, 0.78, -0.24, -0.35));
  for (const x of [-0.72, 0.72]) { put(MS, new T.BoxGeometry(0.08, 0.44, 0.44), DARK, M4(x, 0.22, 0)); }
  put(MS, new T.CylinderGeometry(0.035, 0.04, 1.3, 6), DARK, M4(1.15, 0.65, 0.05), 'sign');
  put(MS, new T.BoxGeometry(0.46, 0.34, 0.04), 0x2c3550, M4(1.15, 1.32, 0.05), 'sign');
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; put(MS, new T.BoxGeometry(0.03, 0.12, 0.012), 0xffe9a8, M4(1.15 + Math.cos(a) * 0.06, 1.32 - Math.sin(a) * 0.06, 0.075, 0, 0, a + Math.PI / 2), 'sign'); }
  const meteorTex = canvasTex(T, 128, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(210,225,255,.7)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const meteors = add(new T.InstancedMesh(new T.PlaneGeometry(1, 1).translate(0.5, 0, 0), new T.MeshBasicMaterial({ map: meteorTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), METEORS), false);
  const mt = Array.from({ length: METEORS }, () => ({ t0: -99, life: 1, p: V(0, 0, 0), d: V(0, 0, 0), sp: 60, len: 18 }));
  for (let i = 0; i < METEORS; i++) { meteors.setMatrixAt(i, zero); meteors.setColorAt(i, col.setRGB(0, 0, 0)); }
  const benchHit = hit(MS, 1.8, 1.1, 0.7, 0.2, 0.55, 0);
  const meteorOn = (d = new Date()) => d.getHours() === 21 && d.getMinutes() < 10;
  let mtNext = 0, mtK = 0, mtTold = '';
  function spawnMeteor(now, cam) {
    const m = mt[mtK++ % METEORS], a = R() * Math.PI * 2, d = 90 + R() * 60, h = 55 + R() * 45, cx = cam ? cam.x : 0, cz = cam ? cam.z : 0;
    m.p.set(cx + Math.sin(a) * d, h, cz + Math.cos(a) * d); const b = a + Math.PI * (0.6 + R() * 0.8); m.d.set(Math.sin(b), -0.35 - R() * 0.3, Math.cos(b)).normalize();
    m.t0 = now; m.life = 0.8 + R() * 0.7; m.sp = 55 + R() * 40; m.len = 18 + R() * 14;
  }
  function tapBench() { const d = new Date(); if (meteorOn(d)) return say(tx('meteor', 'now', {})), true; let mins = (21 * 60 - (d.getHours() * 60 + d.getMinutes()) + 1440) % 1440; say(tx('meteor', 'idle', { h: Math.floor(mins / 60), m: mins % 60 })); return true; }

  // ---------- J. 연등 띄우기 ----------
  // 모래 위에 얕은 연못(물 높이 = 땅 + 7cm, 둘레는 실사 바위가 덮음). 연등은 공용 키트(물 위 등불, 연꽃 모양)
  const LT = SP.lotus, LTS = SP.lotusStand, ltY = surfaceAt(LT.x, LT.z), PR = 2.6, ltWaterY = ltY + 0.07;
  put(LT, new T.CircleGeometry(PR + 0.22, 40), 0x5d5a52, M4(0, 0.03, 0, -Math.PI / 2));
  const pond = add(new T.Mesh(new T.CircleGeometry(PR, 48).rotateX(-Math.PI / 2), waterMat(0x08161f, 0.7)), false);
  pond.position.set(LT.x, ltWaterY, LT.z);
  const lotusRoute = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return [LT.x + Math.cos(a) * 1.4, LT.z + Math.sin(a) * 1.4]; });
  const lotusKit = createFloatLanterns({ T, parent: group, notify, langIdx: L, surfaceAt, name: 'gx-lotus', kind: 'lotus', stand: { x: LTS.x, z: LTS.z, ry: LTS.ry }, route: lotusRoute, loop: true, waterY: ltWaterY, speed: 0.1, spread: 0.3, ambient: 7, perDay: 3, life: 86400, key: 'psw-t1-lotus', txt: TXT.lotus, seed: 31, look: { style: 'lotus', size: 0.34, ink: '#2b2622' } });
  const lotusHit = hit(LTS, 1.3, 1.0, 0.8, 0, 0.5, 0);

  // ---------- 멈춘 몸체 한 덩어리 ----------
  const bodies = {};
  for (const [k, ps] of Object.entries(partsBy)) { const b = new T.Mesh(merge(T, ps), solid); b.receiveShadow = true; noPick(b); group.add(b); bodies[k] = b; }

  // ---------- 실사 모델 ----------
  // 모델 하나 = 그물 하나(그리기 1번). 위치 · 크기는 여기서 맞추고(fit: h 높이 · w 가로 · sy 높이 배율 · ry 돌림 · dx/dz 중심 옮김), 자리 행렬로 놓음
  const loader = new GLTFLoader(), MDL = (k) => new URL(`../assets/garden-exp/gx-${k}-v1.glb`, import.meta.url).href;
  const GET = ['getX', 'getY', 'getZ', 'getW'];
  const flat = (src) => { const idx = src.index, n = idx ? idx.count : src.attributes.position.count, g = new T.BufferGeometry(); for (const [name, a] of Object.entries(src.attributes)) { const k = a.itemSize, arr = new Float32Array(n * k); for (let i = 0; i < n; i++) { const v = idx ? idx.getX(i) : i; for (let c = 0; c < k; c++) arr[i * k + c] = a[GET[c]](v); } g.setAttribute(name, new T.BufferAttribute(arr, k)); } return g; };
  function model(k, fit, done) {
    loader.load(MDL(k), (g) => {
      if (disposed) return;
      let mesh = null; g.scene.updateMatrixWorld(true); g.scene.traverse((m) => { if (m.isMesh && !mesh) mesh = m; });
      if (!mesh) return;
      const geo = flat(mesh.geometry).applyMatrix4(mesh.matrixWorld); geo.computeBoundingBox();
      const bb = geo.boundingBox, sz = bb.getSize(V(0, 0, 0)), sc0 = fit.h ? fit.h / sz.y : fit.w / Math.max(sz.x, sz.z);
      geo.translate(-(bb.min.x + bb.max.x) / 2 - (fit.dx || 0), -bb.min.y, -(bb.min.z + bb.max.z) / 2 - (fit.dz || 0)).scale(sc0, sc0 * (fit.sy || 1), sc0);
      if (fit.ry) geo.rotateY(fit.ry);
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const mat = mesh.material; mat.metalness = 0; mat.roughness = fit.rough ?? 0.85;
      done(geo, mat);
    }, undefined, () => {});
  }
  const dropBits = (geo, minFrac) => {
    const pa = geo.attributes.position, n = pa.count, par = new Int32Array(n), key = new Map();
    const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
    for (let i = 0; i < n; i++) { const kk = Math.round(pa.getX(i) * 1e3) + ',' + Math.round(pa.getY(i) * 1e3) + ',' + Math.round(pa.getZ(i) * 1e3); const o = key.get(kk); par[i] = i; if (o !== undefined) par[find(i)] = find(o); else key.set(kk, i); }
    for (let i = 0; i < n; i += 3) { const a = find(i); par[find(i + 1)] = a; par[find(i + 2)] = a; }
    const size = new Map(); for (let i = 0; i < n; i += 3) { const r = find(i); size.set(r, (size.get(r) || 0) + 1); }
    const keep = []; for (let i = 0; i < n; i += 3) if (size.get(find(i)) >= (n / 3) * minFrac) keep.push(i);
    if (keep.length * 3 === n) return geo;
    const g2 = new T.BufferGeometry(); for (const [name, a] of Object.entries(geo.attributes)) { const k = a.itemSize, arr = new Float32Array(keep.length * 3 * k); keep.forEach((v, j) => arr.set(a.array.subarray(v * k, (v + 3) * k), j * 3 * k)); g2.setAttribute(name, new T.BufferAttribute(arr, k)); }
    geo.dispose(); g2.computeBoundingBox(); g2.computeBoundingSphere(); return g2;
  };
  const place = (k, s, fit, after) => model(k, fit, (geo, mat) => { if (fit.clean) geo = dropBits(geo, fit.clean); const m = new T.Mesh(geo, mat); m.applyMatrix4(base(s)); m.receiveShadow = true; noPick(m); group.add(m); if (bodies[k]) bodies[k].visible = false; if (after) after(m, geo); });
  // 가까이 와야 받음(휴대폰 첫 화면 무게를 아낌). 징검다리는 입구 바로 옆이라 바로 받음
  const pend = [];
  const want = (s, go) => pend.push({ s, go });
  want(SP.fountain, () => place('fountain', FT, { w: 4.1, sy: 0.6, rough: 0.9 }, (m, geo) => {
    const pa = geo.attributes.position, top = geo.boundingBox.max.y; let rim = 0;
    for (let i = 0; i < pa.count; i++) if (Math.hypot(pa.getX(i), pa.getZ(i)) > 1.75) rim = Math.max(rim, pa.getY(i));
    ftRing = Math.max(0.3, rim - 0.07); ftTop = top - 0.08;
    ftWater.position.y = ftY + ftRing; ftWater.scale.setScalar(0.95); ftGlow.position.y = ftY + top;
  }));
  want(SP.meteor, () => place('bench', MS, { w: 1.75, ry: -Math.PI / 2 }));
  want(SP.plane, () => place('table', PS, { h: 1.0 }));
  want(SP.firefly, () => place('lantern', FS, { h: 1.35, dx: 0.025, ry: Math.PI / 2 }, () => {
    jarW.copy(local(FS, 0, 0.945, 0.17)); jar.position.copy(jarW); jar.scale.setScalar(0.6); jar.material.opacity = 0.18; glow.position.copy(jarW); glow.scale.setScalar(0.55);
  }));
  want(SP.bubble, () => place('bubble', BS, { h: 0.62 }, () => wandW.copy(local(BS, 0, 0.6, 0))));
  want(SP.tree, () => place('tree', TR, { h: 3.8, clean: 0.004 }, () => { dimLeaves.visible = false; }));
  want(SP.dandelion, () => model('dandelion', { h: 1, dz: 0.04 }, (geo, mat) => {
    // 동그란 홀씨 머리는 빼고(홀씨는 점으로 날아감) 잎과 줄기만
    const pa = geo.attributes.position, keep = []; for (let i = 0; i < pa.count; i += 3) if (Math.min(pa.getY(i), pa.getY(i + 1), pa.getY(i + 2)) < 0.74) keep.push(i);
    const g2 = new T.BufferGeometry(); for (const [name, a] of Object.entries(geo.attributes)) { const k = a.itemSize, arr = new Float32Array(keep.length * 3 * k); keep.forEach((v, j) => arr.set(a.array.subarray(v * k, (v + 3) * k), j * 3 * k)); g2.setAttribute(name, new T.BufferAttribute(arr, k)); }
    geo.dispose(); mat.side = T.DoubleSide;
    const dm = add(new T.InstancedMesh(g2, mat, PUFFS), false);
    puffAt.forEach((p, i) => { const gy = surfaceAt(p.x, p.z), k = (p.y - gy) / 0.88; dm.setMatrixAt(i, M4(p.x, gy, p.z, 0, i * 2.4, 0, k * 0.8, k, k * 0.8)); });
    dm.instanceMatrix.needsUpdate = true; if (bodies.dandelion) bodies.dandelion.visible = false;
  }));
  want(SP.lotus, () => {
    // 키트의 나무 탁자 대신 실사 돌 탁자(위에 놓인 연등 3개는 그대로)
    place('altar', LTS, { h: 0.62 }, () => { const st = group.getObjectByName('gx-lotus-stand'); if (st) st.children.forEach((c) => { if (!c.isInstancedMesh) c.visible = false; }); });
    model('lotusf', { w: 0.95 }, (geo, mat) => {
      mat.side = T.DoubleSide; const at = [[0, 0, 1.15, 0.3], [2.15, 1.2, 0.85, 1.7], [2.2, 3.9, 0.9, 3.1]];
      const lf = new T.InstancedMesh(geo, mat, at.length);
      at.forEach(([r, a, k, ry], i) => lf.setMatrixAt(i, M4(LT.x + Math.cos(a) * r, ltWaterY - 0.02, LT.z + Math.sin(a) * r, 0, ry, 0, k)));
      add(lf, false);
    });
  });
  // 징검다리: 돌 7개를 진짜 돌판으로, 물가에 둥근 바위를 빙 둘러 놓음
  model('stone', { w: 0.78 }, (geo, mat) => {
    stones.geometry.dispose(); stones.geometry = geo; mat.color.setHex(0xffffff); stones.material = mat; stones.boundingSphere = null;
    stoneBase.setHex(0x726d66); stoneW.forEach((p, i) => { stones.setMatrixAt(i, M4(p.x, stY + 0.02, p.z, 0, i * 1.7)); stones.setColorAt(i, stoneBase); });
    stones.instanceMatrix.needsUpdate = true; stones.instanceColor.needsUpdate = true;
  });
  model('rock', { w: 1 }, (geo, mat) => {
    const pts = [], hw = 0.99, hl = 4.55, per = 4 * hl + 2 * Math.PI * hw, N = 40, rr = rng(77);
    for (let i = 0; i < N; i++) { let d = (i + rr() * 0.4) / N * per, x, z; if (d < 2 * hl) { x = hw; z = -hl + d; } else if ((d -= 2 * hl) < Math.PI * hw) { x = hw * Math.cos(d / hw); z = hl + hw * Math.sin(d / hw); } else if ((d -= Math.PI * hw) < 2 * hl) { x = -hw; z = hl - d; } else { d -= 2 * hl; x = -hw * Math.cos(d / hw); z = -hl - hw * Math.sin(d / hw); } pts.push(local(ST, x, 0, z)); }
    mat.color.setHex(0xffffff); const rk = new T.InstancedMesh(geo, mat, N);
    pts.forEach((p, i) => { const k = 0.26 + rr() * 0.26, g = 0.11 + rr() * 0.08; rk.setMatrixAt(i, M4(p.x, stY - 0.03, p.z, 0, rr() * 6.3, 0, k, k * (0.8 + rr() * 0.6), k * (0.75 + rr() * 0.4))); rk.setColorAt(i, col.setRGB(g, g * 0.97, g * 0.92)); });
    add(rk, false); /* 색을 정한 뒤 넣어야 색이 먹음 */
    const PN = 30, pk = new T.InstancedMesh(geo, mat, PN);
    for (let i = 0; i < PN; i++) { const a = (i + rr() * 0.5) / PN * Math.PI * 2, r = PR + 0.1 + rr() * 0.08, k = 0.3 + rr() * 0.28, g = 0.11 + rr() * 0.08; pk.setMatrixAt(i, M4(LT.x + Math.cos(a) * r, ltY - 0.03, LT.z + Math.sin(a) * r, 0, rr() * 6.3, 0, k, k * (0.8 + rr() * 0.6), k * (0.75 + rr() * 0.4))); pk.setColorAt(i, col.setRGB(g, g * 0.97, g * 0.92)); }
    add(pk, false);
  });
  for (const m of [stones, leaves, dimLeaves, gems]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  bubbles.count = 0; bubbles.instanceColor.needsUpdate = true;

  const pickables = [
    { mesh: gems, kind: 'shard', onPick: (h) => collect(h?.instanceId) },
    { mesh: stones, kind: 'stone', onPick: (h) => (h?.instanceId != null ? (stepStone(h.instanceId, clock), true) : false) },
    { mesh: treeHit, kind: 'tree', onPick: () => tapTree(clock) },
    { mesh: leaves, kind: 'tree', onPick: () => tapTree(clock) },
    { mesh: ffHit, kind: 'firefly', onPick: () => releaseFireflies(clock) },
    { mesh: jar, kind: 'firefly', onPick: () => releaseFireflies(clock) },
    { mesh: dandHit, kind: 'dandelion', onPick: (h) => blowDandelion(h?.point, clock) },
    { mesh: planeHit, kind: 'plane', onPick: () => throwPlane(clock) },
    { mesh: bbHit, kind: 'bubble', onPick: () => blowBubbles(clock) },
    { mesh: bubbles, kind: 'bubble-one', onPick: (h) => popBubble(h?.instanceId, clock) },
    { mesh: ftHit, kind: 'fountain', onPick: () => tapFountain() },
    { mesh: benchHit, kind: 'meteor', onPick: () => tapBench() },
    { mesh: lotusHit, kind: 'lotus', onPick: () => { lotusKit.pickables[0].onPick(); return true; } },
  ];
  let disposed = false;

  const up = V(0, 1, 0), side = V(0, 0, 0), nrm = V(0, 0, 0), xa = V(0, 0, 0), zA = V(0, 0, 0), camF = V(0, 2, 0);
  function update(t, dt) {
    clock = t; dt = Math.min(Math.max(dt || 0.016, 0), 0.05);
    const p = me(), date = new Date();
    waveTex.offset.x = t * 0.012; waveTex.offset.y = t * 0.02;
    if (pend.length && p) for (let i = pend.length - 1; i >= 0; i--) if (Math.hypot(p.x - pend[i].s.x, p.z - pend[i].s.z) < 45) pend.splice(i, 1)[0].go();
    // A. 별 조각: 천천히 돌며 오르내림, 가까이 오면 주움
    for (let i = 0; i < SHARDS; i++) {
      const s = shardAt[i], on = !got.has(i);
      if (on && p && Math.hypot(p.x - s.x, p.z - s.z) < 1.7) collect(i);
      gems.setMatrixAt(i, on ? tm.compose(v3.set(s.x, s.y + 0.15 * Math.sin(t * 1.6 + i), s.z), q.setFromEuler(new T.Euler(0, t * 1.2 + i, 0)), sc.set(1, 1.4, 1)) : zero);
      beams.setMatrixAt(i, on ? tm.compose(v3.set(s.x, s.y + 3.6, s.z), q.identity(), sc.set(1, 1, 1)) : zero);
      shardGlow.pos.set([s.x, s.y + 0.15 * Math.sin(t * 1.6 + i), s.z], i * 3); const b = on ? 0.7 + 0.3 * Math.sin(t * 2.4 + i) : 0; shardGlow.col.set([b, b * 0.9, b * 0.6], i * 3);
    }
    gems.instanceMatrix.needsUpdate = true; beams.instanceMatrix.needsUpdate = true; shardGlow.dirty();
    if (dayStar.visible) { const k = starRise < 0 ? 1 : Math.min(1, (t - starRise) / 4); dayStar.position.y = 9 + 17 * (1 - (1 - k) ** 3); dayStar.material.opacity = 0.85 + 0.15 * Math.sin(t * 1.3); dayStar.material.rotation = t * 0.08; }
    // B. 징검다리: 올라선 돌을 찾음 (같은 돌에서는 한 번만)
    if (p) { let cur = -1; for (let i = 0; i < STONES; i++) if (Math.hypot(p.x - stoneW[i].x, p.z - stoneW[i].z) < 0.5) cur = i; if (cur >= 0 && cur !== onStone) stepStone(cur, t); onStone = cur; }
    let lit = false; for (let i = 0; i < STONES; i++) { if (stoneGlow[i] > 0) { stoneGlow[i] = Math.max(0, stoneGlow[i] - dt * 0.8); stones.setColorAt(i, col.copy(stoneBase).lerp(stoneLit, stoneGlow[i])); lit = true; } }
    if (lit) stones.instanceColor.needsUpdate = true;
    for (let i = 0; i < 8; i++) { const r = rip[i], k = (t - r.t0) / 1.8; ripples.setMatrixAt(i, k >= 0 && k < 1 ? tm.compose(v3.set(r.x, stY + 0.04, r.z), q.identity(), sc.setScalar(0.35 + k * 1.1)) : zero); ripples.setColorAt(i, col.setScalar(k >= 0 && k < 1 ? (1 - k) * 0.55 : 0)); }
    ripples.instanceMatrix.needsUpdate = true; ripples.instanceColor.needsUpdate = true;
    // D. 반딧불: 병 둘레 6마리 + 날아가는 것 + 내 별
    glow.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.1);
    const fPos = ff.pos, fCol = ff.col;
    for (let i = 0; i < FF_AMB; i++) { const a = t * (0.35 + i * 0.07) + i * 1.7, r = 0.8 + 0.5 * Math.sin(t * 0.5 + i); fPos.set([jarW.x + Math.cos(a) * r, jarW.y - 0.2 + 0.5 * Math.sin(t * 0.9 + i * 2), jarW.z + Math.sin(a) * r], i * 3); const b = 0.35 + 0.45 * Math.max(0, Math.sin(t * 2.3 + i * 1.3)); fCol.set([b * 0.8, b, b * 0.45], i * 3); }
    for (let i = FF_AMB; i < FF_AMB + FF_PER * FF_DAY; i++) fCol.set([0, 0, 0], i * 3);
    for (let k = swarm.length - 1; k >= 0; k--) {
      const f = swarm[k], age = (t - f.t0) * f.sp, i = (FF_AMB + f.slot) * 3;
      if (age > 12) { swarm.splice(k, 1); continue; }
      const out = Math.min(1, age / 4), rise = Math.max(0, age - 4);
      const cx = jarW.x * (1 - out * 0.55), cz = jarW.z * (1 - out * 0.55), rr = 0.3 + out * 2.2, a = f.ph + age * 1.3;
      fPos[i] = cx + Math.cos(a) * rr; fPos[i + 1] = jarW.y + out * 1.2 + rise * rise * 0.28 + 0.3 * Math.sin(age * 3 + f.ph); fPos[i + 2] = cz + Math.sin(a) * rr;
      const b = (age < 0.3 ? age / 0.3 : 1) * (age > 9 ? Math.max(0, (12 - age) / 3) : 1) * (0.6 + 0.4 * Math.sin(age * 6 + f.ph));
      fCol[i] = b * 0.85; fCol[i + 1] = b; fCol[i + 2] = b * 0.5;
    }
    for (let s = 0; s < FF_STARS; s++) { const i = (FF_AMB + FF_PER * FF_DAY + s) * 3; if (s < starsN) { fPos.set(STAR_POS[s], i); const b = 0.55 + 0.3 * Math.sin(t * 1.7 + s * 2.1); fCol.set([b, b * 0.95, b * 0.75], i); } else fCol.set([0, 0, 0], i); }
    ff.dirty();
    // E. 민들레: 날아가는 홀씨 → 잠시 뒤 다시 차오름
    for (let i = 0; i < PUFFS; i++) {
      const pf = puff[i], c = puffAt[i], age = t - pf.blown;
      for (let k = 0; k < SEEDS; k++) {
        const j = (i * SEEDS + k) * 3, so = seedOff[k];
        if (age < 12) { const v = pf.vel[k]; seeds.pos[j] = c.x + so[0] + v.x * age + 0.25 * Math.sin(age * 1.7 + k); seeds.pos[j + 1] = c.y + so[1] + v.y * age; seeds.pos[j + 2] = c.z + so[2] + v.z * age + 0.25 * Math.cos(age * 1.3 + k); const b = Math.max(0, 1 - age / 12); seeds.col.set([b, b, b], j); }
        else { const g = age < REGROW ? 0 : Math.min(1, (age - REGROW) / 3); seeds.pos[j] = c.x + so[0] * g; seeds.pos[j + 1] = c.y + so[1] * g; seeds.pos[j + 2] = c.z + so[2] * g; seeds.col.set([g * 0.92, g * 0.92, g * 0.9], j); }
      }
    }
    seeds.dirty();
    // F. 종이비행기
    let plMoved = false;
    for (let i = 0; i < PLANES; i++) {
      const f = flights[i]; if (!f.curve) continue; plMoved = true;
      const u = Math.min(1, (t - f.t0) / f.dur);
      if (u >= 1 && !f.landed) { f.landed = f.curve.getPointAt(1).clone(); landPlane(f); }
      const uu = u >= 1 ? 1 : u, pos = f.curve.getPointAt(uu), tan = f.curve.getTangentAt(Math.min(0.999, uu));
      if (u >= 1) tan.setY(0).normalize();
      tm.lookAt(v3.copy(pos), v4.copy(pos).sub(tan), up); q.setFromRotationMatrix(tm);
      planes.setMatrixAt(i, tm.compose(pos, q, sc.setScalar(1.6)));
    }
    if (plMoved) planes.instanceMatrix.needsUpdate = true;
    // G. 비눗방울
    let moved = false, hi = 0;
    for (let i = 0; i < BB_N; i++) {
      const b = bb[i]; if (!b.on) continue; moved = true; hi = i + 1;
      if (t < b.t0) { bubbles.setMatrixAt(i, zero); continue; }
      const age = t - b.t0;
      if (b.pop < 0 && age > b.life) b.pop = t;
      if (b.pop >= 0) { const k = (t - b.pop) / 0.12; if (k >= 1) { b.on = false; bubbles.setMatrixAt(i, zero); continue; } sc.setScalar(b.r * (1 + k * 0.35)); bubbles.setMatrixAt(i, tm.compose(b.p, q.identity(), sc)); continue; }
      b.v.x += (Math.sin(t * 0.7 + i) * 0.25 - b.v.x * 0.6) * dt; b.v.z += (Math.cos(t * 0.6 + i * 1.3) * 0.25 - b.v.z * 0.6) * dt; b.v.y += (0.06 - b.v.y * 0.5) * dt;
      b.p.addScaledVector(b.v, dt); if (b.p.y < bbFloor + b.r) { b.p.y = bbFloor + b.r; b.v.y = Math.abs(b.v.y); }
      const g = age < 0.25 ? age / 0.25 : 1, wob = 1 + 0.06 * Math.sin(age * 9 + i);
      bubbles.setMatrixAt(i, tm.compose(b.p, q.identity(), v3.set(b.r * g * wob, b.r * g / wob, b.r * g * wob)));
    }
    if (moved) bubbles.instanceMatrix.needsUpdate = true;
    bubbles.count = hi;
    // H. 분수: 쇼(정각 5분) = 둘레 물줄기 8개 + 가운데 높은 물줄기, 박자마다 솟고 빛이 돎. 그 밖에는 가운데만 잔잔히
    const show = showOn(date), step = Math.floor(t / 0.42);
    if (show && step !== ftStep) {
      ftStep = step; const n = song[step % song.length];
      if (n >= 0) { ftPulse = 1; if (near(FT, 45)) sfx('bell', { f0: SHOW_NOTES[n], vol: 0.035, long: 1.5 }); }
      if (step % 16 === 0) song = showSong(date.getHours() * 100 + Math.floor(step / 16));
    }
    if (show && ftToldHour !== date.getHours() && p && Math.hypot(p.x, p.z) < 80) { ftToldHour = date.getHours(); say(tx('fountain', 'start', {})); }
    ftPulse = Math.max(0, ftPulse - dt * 2.5);
    const hue = (t * 0.07) % 1;
    ftWater.material.emissive.setHSL(show ? hue : 0.58, show ? 0.7 : 0.5, show ? 0.18 + ftPulse * 0.12 : 0.12);
    ftGlow.material.opacity = show ? 0.25 + ftPulse * 0.35 : 0; ftGlow.material.color.setHSL(hue, 0.8, 0.7);
    for (let i = 0; i < DROPS; i++) {
      const d = dropS[i], j = i * 3, active = d.jet < 0 || show;
      if (t - d.t0 > d.life) {
        if (!active) { d.p.y = -99; } else {
          d.t0 = t + R() * 0.15; d.life = 0.9 + R() * 0.7;
          if (d.jet < 0 || d.jet === JETS) { d.p.set(FT.x, ftY + ftTop, FT.z); const pw = d.jet < 0 ? 3.4 : 6 + ftPulse * 3.5; d.v.set((R() - 0.5) * 0.5, pw * (0.85 + R() * 0.2), (R() - 0.5) * 0.5); }
          else { const a = (d.jet / JETS) * Math.PI * 2; d.p.set(FT.x + Math.cos(a) * 1.25, ftY + ftRing, FT.z + Math.sin(a) * 1.25); const pw = 4.6 + ftPulse * 2.8 * (d.jet % 2 ? 1 : 0.55); d.v.set(-Math.cos(a) * 0.32 + (R() - 0.5) * 0.12, pw, -Math.sin(a) * 0.32 + (R() - 0.5) * 0.12); }
        }
      }
      const age = t - d.t0;
      if (d.p.y < -50 || age < 0) { drops.pos.set([0, -99, 0], j); drops.col.set([0, 0, 0], j); continue; }
      drops.pos.set([d.p.x + d.v.x * age, d.p.y + d.v.y * age - 4.9 * age * age, d.p.z + d.v.z * age], j);
      if (drops.pos[j + 1] < ftY + ftRing - 0.08) { drops.pos[j + 1] = -99; }
      if (show) col.setHSL((hue + (d.jet + 1) * 0.09) % 1, 0.75, 0.62); else col.setRGB(0.55, 0.68, 0.8);
      const b = show ? 0.9 : 0.75; drops.col.set([col.r * b, col.g * b, col.b * b], j);
    }
    drops.dirty();
    // I. 유성우: 밤 9시부터 10분은 자주, 그 밖에는 가끔 하나
    const mOn = meteorOn(date);
    if (mOn && mtTold !== day && p && Math.hypot(p.x, p.z) < 80) { mtTold = day; say(tx('meteor', 'start', {})); }
    if (t > mtNext || (mOn && mtNext - t > 1.2)) { spawnMeteor(t, p); mtNext = t + (mOn ? 0.35 + R() * 0.7 : 25 + R() * 30); }
    const cam = p || camF;
    for (let i = 0; i < METEORS; i++) {
      const m = mt[i], k = (t - m.t0) / m.life;
      if (k < 0 || k >= 1) { meteors.setMatrixAt(i, zero); continue; }
      v3.copy(m.p).addScaledVector(m.d, m.sp * (t - m.t0));
      nrm.copy(cam).sub(v3).normalize(); side.crossVectors(m.d, nrm).normalize();
      xa.copy(m.d).multiplyScalar(-m.len * Math.min(1, k * 3)); zA.crossVectors(m.d, side).normalize();
      tm.makeBasis(xa, side.multiplyScalar(0.9), zA).setPosition(v3); meteors.setMatrixAt(i, tm);
      meteors.setColorAt(i, col.setScalar(Math.sin(Math.PI * k) * 0.95));
    }
    meteors.instanceMatrix.needsUpdate = true; meteors.instanceColor.needsUpdate = true;
    // J. 연등
    lotusKit.update(t);
  }

  return {
    group, spots: SP, update, pickables,
    // 사이트 누르기에 한 줄로 붙이기: if (GX?.pick(raycaster, 14)) return;
    pick(ray, maxD = 30) { const h = ray.intersectObjects(pickables.map((pk) => pk.mesh), false)[0]; if (!h || h.distance > maxD) return false; const pk = pickables.find((x) => x.mesh === h.object); return !!(pk && pk.onPick(h)); },
    dispose() { disposed = true; for (const id of timers) clearTimeout(id); timers.clear(); parent.remove(group); disposeTree(group); HIT.dispose(); },
  };
}
