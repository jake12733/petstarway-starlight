// 테마7 싱가포르 명소 정원 · 체험 아홉 가지 singapore-yard-exp.js (2026-12-26, 김민찬 대표 지시 "테마 4~8까지 한 테마씩 체험요소 알아서 정해서 적용")
// 이미 있는 베이 소원 구슬 · 난초 이름 · 중추절 등 회랑(singapore-exp.js), 머라이언 액자 벽 · 종이배 · 다리 불빛 · 망원경(singapore-landmark-exp.js)과
// 겹치지 않게, 싱가포르 사람들이 아이와 함께하던 거리 · 동네 · 놀이에서 골랐음. 차이나타운 사원(향) · 모스크 바로 앞에는 두지 않음(15m 넘게 띄움).
// 불 · 태우기 · 날려 보내기 없음. 고정 글에 숫자 4 없음. 점수 · 순위 없음.
//   A. 코피티암 카야 토스트(kopitiam)   샵하우스 광장 서쪽. 앉으면 분수 쪽. 맞은편 의자에 휴지로 아이 자리 맡기(chope), 아이 몫 토스트 하루 세 쪽
//   B. 수레 아이스크림(ice cream cart)  가운데 길 동쪽 야자수 사이. 무지개 식빵에 싼 아이스크림, 아이 몫은 수레 선반에(하루 세 개)
//   C. 페라나칸 타일 맞추기             샵하우스 광장 동쪽. 타일을 눌러 돌려 큰 꽃무늬를 맞춤(맞추면 다음 무늬)
//   D. 테 타릭(teh tarik)               캄퐁 글램 잔디(하지 레인 동쪽). 높이 들어 길게 따르는 차, 아이 몫 잔은 판 위에(하루 세 잔)
//   E. 수달 가족(otters)                라군 동쪽 난간. 표지판을 누르면 수달 다섯 마리가 헤엄쳐 와 바위에서 쉬었다 감
//   F. 용 놀이터(dragon playground)     가운데 길 서쪽 잔디. 작은 빛이 고리 사이를 지나 미끄럼틀을 타고, 모래에 발자국이 남음
//   G. 다섯 돌(batu seremban)           하얀 호텔 앞 잔디 두 그늘나무 사이 돌탁자. 하나 · 둘 · 셋 · 모두 줍기를 번갈아
//   H. 바틱 물들이기(batik)             가운데 길 동쪽 잔디. 누를 때마다 밀랍 선 → 노랑 → 분홍 → 초록 → 쪽빛(오늘 하루 그대로)
//   I. 가든 랩소디(Garden Rhapsody)     매시 50분부터 3분, 슈퍼트리 숲 나무 갓이 빛으로 춤춤(시작하면 알림, 음소거가 아니면 가락)
// 실사: Tripo 사진 → 3D 모델(assets/sg-yard-exp/sy-*-v1.glb). 가까이 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t7-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme7-singapore.js): 명소 체험 다음 프레임에 createSingaporeYardExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, onDone, canopies: SGT.canopies })
//   → 매 프레임 SY.update(t, dt)(슈퍼트리 갓 색을 바꾸므로 테마의 갓 틱 다음에), 카메라 SY.camera(camera)(앉았을 때만 true), 누르기 SY.pickables, 충돌 sgYardBlocks() 원 [x, z, r].
import { load, save, canvasTex, radialTex, sfx, siteMuted, pawPrint } from './exp-kit.js?v=20261222s1';
import { createStage, noPick, hourly, playNotes } from './exp-stage.js?v=20261226px1';

export const SG_YARD_SPOTS = {
  kopi: { x: -17, z: 69, ry: Math.atan2(17, 11) }, // 샵하우스 광장 서쪽, 분수 고리와 샵하우스 사이 포장길(가로등 -21.5, 65.7). 앞이 분수 쪽
  tiles: { x: 17, z: 69, ry: Math.atan2(-17, 11) }, // 샵하우스 광장 동쪽(가로등 21.5, 65.7). 앞이 분수 쪽
  ice: { x: 7.5, z: 30.6, ry: -Math.PI / 2 }, // 가운데 길 동쪽 잔디, 야자수(5.4, 26.6 · 34.6) 사이. 앞이 서쪽(길)
  teh: { x: -41, z: -66, ry: -Math.PI / 2 }, // 캄퐁 글램 잔디, 길 꺾이는 곳 동쪽(모스크 문 18m · 하지 레인 16m). 앞이 서쪽(길)
  otter: { x: 35.5, z: -32, ry: Math.PI / 2 }, // 라군 동쪽 난간 앞 산책로. 앞이 동쪽(사람), 바위는 서쪽 물 위
  dragon: { x: -22, z: 34, ry: Math.PI / 2 }, // 가운데 길 서쪽 잔디(나무 -14.5, 33.6 · -14, 29.3 에서 7m). 앞이 동쪽, 머리 · 미끄럼틀은 북쪽
  stones: { x: -50, z: 66, ry: Math.PI }, // 하얀 호텔 앞 잔디, 그늘나무(-47.3 · -54.3, 68.4) 사이. 앞이 북쪽(호텔 분수 쪽 길)
  batik: { x: 17, z: 37.5, ry: -Math.PI / 2 }, // 가운데 길 동쪽 잔디(야자 20.2, 31 · 나무 16.6, 43.9 사이). 앞이 서쪽
};
export const SG_YARD_MAP = [
  { id: 'kopi', icon: '☕', label: ['코피티암 카야 토스트', 'Kopitiam kaya toast', 'コピティアムのカヤトースト', '咖啡店咖椰吐司', '咖啡店咖椰吐司'] },
  { id: 'ice', icon: '🍦', label: ['수레 아이스크림', 'Ice cream cart', 'アイスクリーム屋台', '雪糕推车', '雪糕推車'] },
  { id: 'tiles', icon: '🌸', label: ['페라나칸 타일 맞추기', 'Peranakan tile puzzle', 'プラナカンタイル合わせ', '娘惹花砖拼图', '娘惹花磚拼圖'] },
  { id: 'teh', icon: '🫖', label: ['테 타릭 한 잔', 'Teh tarik', 'テ・タリック', '拉茶', '拉茶'] },
  { id: 'otter', icon: '🦦', label: ['수달 가족', 'Otter family', 'カワウソの家族', '水獭一家', '水獺一家'] },
  { id: 'dragon', icon: '🐉', label: ['용 놀이터', 'Dragon playground', 'ドラゴンの遊び場', '龙形游乐场', '龍形遊樂場'] },
  { id: 'stones', icon: '🔺', label: ['다섯 돌 놀이', 'Five stones', 'ファイブストーン', '抓石子', '抓石子'] },
  { id: 'batik', icon: '🎨', label: ['바틱 물들이기', 'Batik dyeing', 'バティック染め', '蜡染体验', '蠟染體驗'] },
].map((e) => ({ ...e, x: SG_YARD_SPOTS[e.id].x, z: SG_YARD_SPOTS[e.id].z, ry: SG_YARD_SPOTS[e.id].ry }));
// 사람 막기: 원 [x, z, r] (테마 circ() 에 그대로 넣음)
export function sgYardBlocks(S = SG_YARD_SPOTS) {
  const at = (s, lx, lz) => { const c = Math.cos(s.ry), n = Math.sin(s.ry); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };
  return [
    [S.kopi.x, S.kopi.z, 0.4], [...at(S.kopi, 0, -0.42), 0.2], [...at(S.kopi, 0, 0.42), 0.2],
    [...at(S.ice, -0.35, 0), 0.5], [...at(S.ice, 0.45, 0), 0.5],
    [...at(S.tiles, -0.75, 0), 0.32], [...at(S.tiles, 0, 0), 0.32], [...at(S.tiles, 0.75, 0), 0.32],
    [...at(S.teh, -0.5, -0.1), 0.45], [...at(S.teh, 0.5, -0.1), 0.45],
    [S.otter.x, S.otter.z, 0.28],
    [...at(S.dragon, -2.3, 0), 0.95], [...at(S.dragon, -1.1, 0), 0.95], [...at(S.dragon, 0.1, 0), 0.95], [...at(S.dragon, 1.3, 0), 0.8], [...at(S.dragon, 2.3, 0), 0.55],
    [S.stones.x, S.stones.z, 0.5],
    [...at(S.batik, -0.78, 0), 0.16], [...at(S.batik, 0.78, 0), 0.16], [...at(S.batik, 1.2, 0.25), 0.3],
  ];
}

const TXT = {
  kopi: {
    sit: ["☕ 코피티암 대리석 탁자에 앉아 진한 코피 한 잔을 받았어요. 맞은편 자리에는 휴지 한 봉지를 올려 아이 자리를 맡아 두었어요. 싱가포르에서는 이렇게 자리를 맡는 걸 '초프(chope)'라고 해요. 앞 접시에는 아이 몫 카야 토스트도 한 쪽. 걸으면 일어나요.", "☕ You sit at the marble kopitiam table with a strong cup of kopi. A packet of tissues on the table across from you reserves a seat for your little one; Singaporeans call this 'chope'. On the plate is a piece of kaya toast for your little one. Walk to stand up."],
    more: ['🍞 아이 몫 카야 토스트를 한 쪽 더 놓았어요. 코코넛과 판단 잎으로 만든 달콤한 카야 잼에 차가운 버터 한 조각을 끼운 싱가포르 아침이에요.', '🍞 You set out one more piece of kaya toast for your little one: sweet coconut-and-pandan kaya jam with a slab of cold butter, a Singapore breakfast.'],
    full: ['☕ 오늘 아이 몫 카야 토스트는 세 쪽 모두 놓였어요. 천천히 광장 분수를 바라봐요.', "☕ Today's three pieces of kaya toast are all set out for your little one. Take your time watching the fountain."],
    off: ['자리에서 일어나기', 'Stand up'],
  },
  ice: {
    buy: ['🍦 수레 냉동고에서 {flavor} 아이스크림을 한 덩이 잘라 무지개 식빵에 쌌어요. 싱가포르 길거리의 오래된 간식이에요. 아이 몫도 하나 수레 선반에 올려 두었어요.', '🍦 A block of {flavor} ice cream is cut from the cart freezer and wrapped in rainbow bread, an old Singapore street treat. One more goes on the cart shelf for your little one.'],
    again: ['🍦 이번에는 {flavor}. 더운 날씨에 금방 녹으니 얼른 한 입!', '🍦 This time {flavor}. It melts fast in the heat, so take a bite quickly!'],
    full: ['🍦 {flavor} 한 입. 아이 몫은 오늘 세 개가 수레 선반에 나란히 있어요.', '🍦 A bite of {flavor}. Three are already lined up on the cart shelf for your little one today.'],
  },
  tiles: {
    start: ['🌸 페라나칸 타일 한 장을 돌렸어요. 타일을 눌러 돌려서 큰 꽃무늬를 맞춰 보세요.', '🌸 You turn one Peranakan tile. Tap the tiles to turn them until the big flower pattern lines up.'],
    done: ['🌸 무늬가 맞았어요! 페라나칸(해협 중국인) 집들은 이렇게 알록달록한 꽃 타일로 집 앞과 기둥을 꾸몄어요. 아이와 함께 걷던 골목 같아요.', '🌸 The pattern lines up! Peranakan (Straits Chinese) homes decorated their fronts and pillars with colorful flower tiles like these. It feels like a lane you once walked together.'],
    again: ['🌸 타일을 새 무늬로 섞었어요. 다시 맞춰 볼까요?', '🌸 The tiles are mixed into a new pattern. Shall we line them up again?'],
  },
  teh: {
    pour: ['🫖 높이 들어 길게, 다시 길게! 차를 몇 번 당겨 따르니 거품이 소복한 테 타릭이 되었어요. 싱가포르와 말레이시아 사람들이 즐겨 마시는 당겨 마시는 밀크티예요. 한 잔은 아이 몫으로 판 위에 올려 두었어요.', '🫖 High and long, then long again! Pulled back and forth a few times, the tea turns into frothy teh tarik, the pulled milk tea loved in Singapore and Malaysia. One glass goes on the counter for your little one.'],
    again: ['🫖 길게 이어지는 찻줄기, 이번에도 거품이 소복해요.', '🫖 A long ribbon of tea, and once again a thick head of froth.'],
    full: ['🫖 한 잔 더 당겨 따랐어요. 아이 몫 잔은 오늘 세 잔이 나란히 있어요.', '🫖 One more glass pulled. Three glasses already stand side by side for your little one today.'],
  },
  otter: {
    call: ['🦦 물결 사이로 수달 가족이 헤엄쳐 와요. 싱가포르 도심 물가에는 야생 수달 가족이 살아서, 사람들이 멀리서 조용히 지켜봐 줘요.', '🦦 An otter family swims in through the ripples. Wild otter families live along Singapore\'s city waterways, and people watch quietly from a distance.'],
    busy: ['🦦 수달 가족이 바위 위에서 몸을 말리며 쉬고 있어요. 조용히 지켜봐요.', '🦦 The otter family is resting on the rock, drying off. Let\'s watch quietly.'],
    gone: ['🦦 수달 가족이 물속으로 미끄러져 돌아갔어요. 잠시 뒤에 다시 불러 볼 수 있어요.', '🦦 The otters slip back into the water. You can call them again in a little while.'],
  },
  dragon: {
    play: ['🐉 옛 싱가포르 아파트 단지마다 있던 용 놀이터예요. 작은 빛이 고리 사이를 폴짝폴짝 지나 용 머리에 오르더니 미끄럼틀을 쓩! 모래 위에 작은 발자국이 남았어요.', '🐉 This is a dragon playground like the ones in old Singapore housing estates. A little light hops through the rings, climbs to the dragon\'s head, and whooshes down the slide! Small paw prints are left in the sand.'],
    again: ['🐉 또 한 번! 고리 사이를 달려 미끄럼틀을 타고 내려와요. 발자국이 모래 위에 동그랗게 남아요.', '🐉 Once more! Running through the rings and down the slide. The paw prints circle in the sand.'],
  },
  stones: {
    r1: ['🔺 헝겊 주머니 하나를 던져 올리고, 떨어지기 전에 탁자 위의 하나를 집어 받았어요. 다섯 돌(바투 스름반)은 싱가포르 · 말레이시아 아이들이 쌀이나 모래를 넣은 세모 주머니로 하던 놀이예요.', '🔺 You toss one little cloth pouch up and grab another from the table before catching it. Five stones (batu seremban) is a game Singapore and Malaysian children play with triangle pouches filled with rice or sand.'],
    r2: ['🔺 이번에는 던져 올린 사이에 두 개를 한꺼번에!', '🔺 This time, two at once while the pouch is in the air!'],
    r3: ['🔺 이번에는 세 개를 한꺼번에 쓸어 담았어요.', '🔺 This time you sweep up three at once.'],
    r5: ['🔺 다섯 개를 모두 던져 손등에 올렸다가 휙 받아 냈어요. 아이도 옆에서 신나게 지켜봤을 것 같아요.', '🔺 You toss all five onto the back of your hand and snatch them up. Your little one would have watched with delight.'],
  },
  batik: {
    line: ['🎨 흰 천에 밀랍으로 꽃과 잎의 선을 그었어요. 누를 때마다 한 빛깔씩 물이 들어요.', '🎨 You draw flowers and leaves on white cloth with wax. Each tap adds one more color of dye.'],
    dye: ['🎨 {color} 물을 들였어요. 밀랍 선이 막아 선 안쪽에만 물감이 스며요.', '🎨 You add the {color} dye. The wax lines hold it inside the shapes.'],
    done: ['🎨 마지막으로 짙은 쪽빛까지 들이니 바틱 천이 완성됐어요. 바틱은 밀랍 선으로 막고 물감을 차례로 들여 무늬를 내는 말레이 · 페라나칸 사람들의 천 염색이에요. 오늘 하루 이 천은 여기 걸려 있어요.', '🎨 With a final deep indigo, the batik is finished. Batik is the Malay and Peranakan art of blocking lines with wax and dyeing color after color. The cloth will hang here all day.'],
    full: ['🎨 오늘의 바틱 천이 바람에 살랑거려요. 내일은 새 무늬로 물들일 수 있어요.', "🎨 Today's batik sways in the breeze. Tomorrow you can dye a new pattern."],
  },
  rhapsody: {
    start: ['🌳 슈퍼트리 숲에서 가든 랩소디가 시작됐어요. 거대한 나무들이 3분 동안 음악에 맞춰 빛으로 물들어요. 슈퍼트리 숲 쪽 하늘을 보세요.', '🌳 Garden Rhapsody has begun in the Supertree Grove. For three minutes the giant trees glow in time with the music. Look up toward the grove.'],
    muted: ['🌳 슈퍼트리 숲에서 가든 랩소디가 시작됐어요. 거대한 나무들이 3분 동안 빛으로 물들어요. 지금은 음소거라 불빛만 춤춰요.', '🌳 Garden Rhapsody has begun in the Supertree Grove. For three minutes the giant trees glow with light. Sound is muted, so only the lights dance.'],
  },
};
const FLAVORS = [
  { n: ['두리안', 'durian'], c: 0xe9d68e }, { n: ['스위트콘', 'sweet corn'], c: 0xf4d258 }, { n: ['토란', 'yam'], c: 0xb59ad8 },
  { n: ['팥', 'red bean'], c: 0xa25a55 }, { n: ['민트 초코', 'mint chocolate'], c: 0xa4e2c8 }, { n: ['망고', 'mango'], c: 0xf6a945 },
];
const DYES = [['노란', 'yellow'], ['분홍', 'pink'], ['초록', 'green']];

export function createSingaporeYardExperiences(o) {
  const S = createStage(o, { name: 'singapore-yard-exp', TXT, SPOTS: SG_YARD_SPOTS, dir: 'sg-yard-exp', prefix: 'sy-' });
  const { T, group, SP, V, M4, base, local } = S, R = Math.random;
  const v3 = new T.Vector3(), up = new T.Vector3(0, 1, 0), ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const lineBetween = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); v3.copy(b).sub(a); const L = v3.length() || 1e-3; m.quaternion.setFromUnitVectors(up, v3.multiplyScalar(1 / L)); m.scale.set(1, L, 1); };
  const wood = S.std(0x8a5a36, 0.75), darkWood = S.std(0x4a2f1c, 0.7), steel = S.std(0xd5d9de, 0.35, { metalness: 0.55 }), white = S.std(0xf7f4ee, 0.5);
  const lit = (m, k = 0.15) => { if (m.map) { m.emissive = new T.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k; } return m; }; // 밤에도 실사 모델이 보이게
  const steamSprite = (s) => { const st = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.55, 0.18), transparent: true, depthWrite: false, opacity: 0 }))); st.scale.setScalar(s); group.add(st); return st; };

  // ---------- A. 코피티암 카야 토스트 ----------
  const KP = SP.kopi; let KP_TOP = 0.76, KP_SEAT = 0.45, KP_STOOL = 0.42;
  const marble = S.std(0xf1efea, 0.3), ironG = S.std(0x2f4a3a, 0.5, { metalness: 0.3 }), stoolW = S.std(0x6b4127, 0.7);
  const kopiCode = S.body(
    S.mesh(new T.CylinderGeometry(0.34, 0.34, 0.035, 28), marble, base(KP).multiply(M4(0, 0.742, 0))),
    S.mesh(new T.CylinderGeometry(0.035, 0.05, 0.72, 10), ironG, base(KP).multiply(M4(0, 0.37, 0))),
    S.mesh(new T.CylinderGeometry(0.22, 0.25, 0.04, 16), ironG, base(KP).multiply(M4(0, 0.02, 0))),
  );
  for (const z of [-0.42, 0.42]) {
    kopiCode.add(S.mesh(new T.CylinderGeometry(0.15, 0.15, 0.04, 18), stoolW, base(KP).multiply(M4(0, 0.43, z))));
    for (let k = 0; k < 3; k++) { const a = k * 2.094; kopiCode.add(S.mesh(new T.CylinderGeometry(0.016, 0.02, 0.42, 6), stoolW, base(KP).multiply(M4(Math.cos(a) * 0.1, 0.21, z + Math.sin(a) * 0.1)))); }
  }
  S.blob(KP, 0.85);
  const kopiItems = new T.Group(); group.add(kopiItems); // 탁자 윗면 높이가 정해지면 함께 올림
  const cupMat = S.std(0xfaf7f0, 0.35), plateMat = S.std(0xf7f4ec, 0.35);
  const cupGeo = new T.LatheGeometry([[0, 0], [0.026, 0], [0.03, 0.006], [0.036, 0.03], [0.04, 0.058], [0.041, 0.064]].map(([x, y]) => new T.Vector2(x, y)), 20);
  const addItem = (geo, mat, lx, ly, lz) => { const m = noPick(new T.Mesh(geo, mat)); m.position.copy(local(KP, lx, ly, lz)); m.rotation.y = KP.ry; kopiItems.add(m); return m; };
  addItem(new T.CylinderGeometry(0.075, 0.068, 0.008, 22), cupMat, 0.1, 0.004, -0.17);
  addItem(cupGeo, new T.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.35, side: T.DoubleSide }), 0.1, 0.008, -0.17);
  addItem(new T.CircleGeometry(0.037, 18).rotateX(-Math.PI / 2), S.std(0x3b2415, 0.25), 0.1, 0.06, -0.17);
  const kopiSteam = steamSprite(0.12);
  addItem(new T.CylinderGeometry(0.11, 0.1, 0.01, 24), plateMat, -0.02, 0.005, 0.13);
  addItem(new T.TorusGeometry(0.104, 0.006, 5, 28).rotateX(Math.PI / 2), S.std(0x4f9a6a, 0.5), -0.02, 0.011, 0.13);
  const triGeo = (h) => { const sh = new T.Shape(); sh.moveTo(-0.045, -0.026); sh.lineTo(0.045, -0.026); sh.lineTo(0, 0.052); sh.closePath(); return new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2); };
  const breadMat = S.std(0xc98a4c, 0.8), kayaMat = S.std(0x8c6a2c, 0.5), butterMat = S.std(0xf3e2a1, 0.4);
  const toasts = [0, 1, 2].map((i) => {
    const g = new T.Group();
    let y = 0; for (const [h, m] of [[0.008, breadMat], [0.003, kayaMat], [0.005, butterMat], [0.003, kayaMat], [0.008, breadMat]]) { const p = noPick(new T.Mesh(triGeo(h), m)); p.position.y = y; g.add(p); y += h; }
    g.position.copy(local(KP, -0.02 + [-0.035, 0.04, 0][i], 0.011, 0.13 + [0.02, 0.01, -0.035][i])); g.rotation.y = KP.ry + [0.4, -0.9, 2.3][i]; g.visible = false; kopiItems.add(g); return g;
  });
  const tissueTex = canvasTex(T, 64, 32, (g, w, h) => { g.fillStyle = '#fbf6f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fd3c0'; g.fillRect(0, h - 6, w, 6); for (const [x, y, c] of [[10, 9, '#f2a7bd'], [27, 17, '#f6cf7a'], [44, 8, '#f2a7bd'], [56, 19, '#b9a6e3'], [17, 22, '#b9a6e3'], [36, 4, '#f6cf7a']]) { g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2, 0, 6.283); g.fill(); } } });
  const chope = noPick(new T.Mesh(new T.BoxGeometry(0.11, 0.028, 0.07), [white, white, new T.MeshStandardMaterial({ map: tissueTex, roughness: 0.7 }), white, white, white]));
  group.add(chope); chope.visible = load('psw-t7-chope', '') === S.day;
  const placeChope = () => { chope.position.copy(local(KP, 0.15, KP_TOP + 0.014, 0.18)); chope.rotation.y = KP.ry + 0.5; }; // 아이 쪽 탁자 위(앉은 시점에서 보이게)
  placeChope();
  const kayaRec = load('psw-t7-kaya', {}); let kayaN = kayaRec.d === S.day ? Math.min(3, kayaRec.n || 0) : 0;
  toasts.forEach((g, i) => { g.visible = i < kayaN; });
  const setTop = (y) => { KP_TOP = y; kopiItems.position.set(0, y, 0); };
  setTop(KP_TOP);
  S.pick(S.hitBox(KP, 1.3, 1.0, 1.1), 'kopi', () => {
    if (S.quiet('kopi', 1500)) return true;
    const seated = S.view.on && S.view.kind === 'kopi';
    if (!seated) {
      if (S.view.on) S.view.end(true);
      S.view.start({ kind: 'kopi', dur: 240, fov: 66, off: TXT.kopi.off, at: () => local(KP, 0, KP_SEAT + 0.74, -KP_STOOL - 0.2), look: () => local(KP, 0, KP_SEAT + 0.74 - 36, 100) });
      if (!chope.visible) { chope.visible = true; save('psw-t7-chope', S.day); }
    }
    let added = false;
    if (kayaN < 3 && (seated || kayaN === 0)) { toasts[kayaN].visible = true; kayaN++; save('psw-t7-kaya', { d: S.day, n: kayaN }); sfx('plop', { vol: 0.02 }); added = true; }
    S.say(S.tx('kopi', !seated ? 'sit' : added ? 'more' : 'full'));
    return true;
  });
  function kopiTick(t) { kopiSteam.position.copy(local(KP, 0.1, KP_TOP + 0.1 + ((t * 0.05) % 0.1), -0.17)); kopiSteam.material.opacity = 0.12 + Math.sin(t * 1.4) * 0.04; }

  // ---------- B. 수레 아이스크림 ----------
  const IC = SP.ice, cartBlue = S.std(0x8cbfe0, 0.6), rubber = S.std(0x222428, 0.8);
  const iceCode = S.body(S.mesh(new T.BoxGeometry(1.3, 0.55, 0.62), cartBlue, base(IC).multiply(M4(0, 0.62, 0))), S.mesh(new T.BoxGeometry(1.32, 0.03, 0.64), steel, base(IC).multiply(M4(0, 0.905, 0))));
  for (const z of [-0.36, 0.36]) iceCode.add(S.mesh(new T.TorusGeometry(0.33, 0.03, 6, 24), rubber, base(IC).multiply(M4(0.05, 0.36, z))));
  iceCode.add(S.mesh(new T.CylinderGeometry(0.018, 0.018, 1.4, 8), steel, base(IC).multiply(M4(-0.05, 1.6, 0))), S.mesh(new T.ConeGeometry(0.95, 0.32, 16, 1, true), S.std(0xd8433a, 0.6, { side: T.DoubleSide }), base(IC).multiply(M4(-0.05, 2.22, 0))));
  S.blob(IC, 1.0);
  const shelf = S.add(S.mesh(new T.BoxGeometry(0.5, 0.022, 0.15), white, base(IC).multiply(M4(-0.2, 0.8, 0.43))), false);
  for (const x of [-0.4, 0]) S.add(S.mesh(new T.BoxGeometry(0.02, 0.12, 0.12), steel, base(IC).multiply(M4(x, 0.74, 0.41, 0.6, 0, 0))), false);
  void shelf;
  const breadTex = canvasTex(T, 64, 64, (g, w, h) => { const cols = ['#f6b4c8', '#f8e7a1', '#b9e0a8', '#f6b4c8']; for (let i = 0; i < 4; i++) { g.fillStyle = cols[i]; g.fillRect(0, (i * h) / 4, w, h / 4 + 1); } g.strokeStyle = '#d9a46b'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
  const breadM = new T.MeshStandardMaterial({ map: breadTex, roughness: 0.8 }), flavorM = FLAVORS.map((f) => S.std(f.c, 0.45));
  const makeSandwich = () => {
    const g = new T.Group(), blk = noPick(new T.Mesh(new T.BoxGeometry(0.085, 0.05, 0.03), flavorM[0]));
    g.add(blk); for (const s of [-1, 1]) { const b = noPick(new T.Mesh(new T.BoxGeometry(0.1, 0.075, 0.005), breadM)); b.position.z = s * 0.018; g.add(b); }
    g.userData.blk = blk; group.add(g); return g;
  };
  const handIce = makeSandwich(); handIce.visible = false;
  const shelfIce = [0, 1, 2].map((i) => { const g = makeSandwich(); g.position.copy(local(IC, -0.36 + i * 0.15, 0.86, 0.43)); g.rotation.y = IC.ry; g.scale.setScalar(1.3); g.visible = false; return g; });
  const iceRec = load('psw-t7-ice', {}); let iceK = iceRec.d === S.day ? (iceRec.k || []).slice(0, 3) : [], iceAll = load('psw-t7-ice-all', 0) | 0, iceT = -99;
  iceK.forEach((k, i) => { shelfIce[i].userData.blk.material = flavorM[k % FLAVORS.length]; shelfIce[i].visible = true; });
  S.pick(S.hitBox(IC, 1.7, 2.3, 1.1), 'ice', () => {
    if (S.quiet('ice', 2600) || S.clock - iceT < 6.5) return true;
    const k = iceAll++ % FLAVORS.length; save('psw-t7-ice-all', iceAll);
    handIce.userData.blk.material = flavorM[k]; iceT = S.clock; sfx('clack', { vol: 0.04, f0: 300 });
    let key = iceAll === 1 ? 'buy' : 'again';
    if (iceK.length < 3) { const kk = (k + 3) % FLAVORS.length, i = iceK.length; shelfIce[i].userData.blk.material = flavorM[kk]; shelfIce[i].visible = true; iceK.push(kk); save('psw-t7-ice', { d: S.day, k: iceK }); if (i === 0) key = 'buy'; }
    else key = 'full';
    S.say(S.tx('ice', key, { flavor: FLAVORS[k].n[S.L() ? 1 : 0] }));
    S.later(2800, () => S.done('ice'));
    return true;
  });
  function iceTick() {
    const e = S.clock - iceT;
    if (e < 0 || e > 7) { handIce.visible = false; return; }
    const u = ease(Math.min(1, Math.max(0, (e - 0.5) / 1.0)));
    handIce.visible = e > 0.5; handIce.position.copy(local(IC, 0.1, 0.98 + u * 0.12, 0.1 + u * 0.75)); handIce.rotation.set(0, IC.ry + e * 0.3, 0);
    handIce.scale.setScalar(e > 6.4 ? Math.max(0.01, (7 - e) / 0.6) : 1.3);
  }

  // ---------- C. 페라나칸 타일 맞추기 ----------
  const TL = SP.tiles, TN = 3, TS = 0.31, TGAP = 0.008, TY0 = 1.12;
  const plaster = S.std(0xf3d9df, 0.85), trim = S.std(0xfbf8f2, 0.6);
  S.add(S.mesh(new T.BoxGeometry(2.1, 1.7, 0.24), plaster, base(TL).multiply(M4(0, 0.95, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(2.26, 0.12, 0.32), trim, base(TL).multiply(M4(0, 1.86, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(2.2, 0.1, 0.3), trim, base(TL).multiply(M4(0, 0.05, 0))), false);
  for (const s of [-1, 1]) S.add(S.mesh(new T.BoxGeometry(0.16, 1.7, 0.3), trim, base(TL).multiply(M4(s * 0.98, 0.95, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(1.1, 1.1, 0.02), S.std(0x2b4a6b, 0.6), base(TL).multiply(M4(0, TY0, 0.125))), false);
  S.blob(TL, 1.2);
  const tileTex = canvasTex(T, 384, 384, () => {});
  const tileMat = new T.MeshStandardMaterial({ map: tileTex, roughness: 0.35, emissive: 0xffffff, emissiveMap: tileTex, emissiveIntensity: 0.22 });
  function drawTiles(d) {
    const cv = tileTex.image, g = cv.getContext('2d'), w = cv.width, h = cv.height;
    const P = [
      { bg: '#f6f1e6', a: '#2f6fb3', b: '#e0718b', c: '#8cc9a6', d: '#f2c14e', e: '#3e8a5f', ln: '#1f3f6e' },
      { bg: '#eef6f2', a: '#c9466c', b: '#5aa3c9', c: '#f6d59a', d: '#f0a43a', e: '#2f7d6a', ln: '#26475a' },
      { bg: '#fbf2e6', a: '#6a54b8', b: '#e98aa8', c: '#bfe3d0', d: '#f6d36b', e: '#4c9a72', ln: '#3c2f6b' },
    ][d % 3];
    g.fillStyle = P.bg; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    g.fillStyle = P.a; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, 22, h); g.fillRect(w - 22, 0, 22, h);
    g.fillStyle = P.d; for (let i = 0; i < 16; i++) { const t = 11 + i * ((w - 22) / 15); for (const [x, y] of [[t, 11], [t, h - 11], [11, t], [w - 11, t]]) { g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath(); g.fill(); } }
    g.fillStyle = P.c; g.beginPath(); g.arc(cx, cy, w * 0.36, 0, 6.283); g.fill(); g.strokeStyle = P.ln; g.lineWidth = 3; g.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283 + (d === 1 ? Math.PI / 8 : 0);
      g.save(); g.translate(cx + Math.cos(a) * w * 0.17, cy + Math.sin(a) * w * 0.17); g.rotate(a);
      g.fillStyle = k % 2 ? P.b : P.a; g.beginPath(); g.ellipse(0, 0, w * 0.13, w * 0.055, 0, 0, 6.283); g.fill(); g.strokeStyle = P.ln; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-w * 0.09, 0); g.lineTo(w * 0.09, 0); g.stroke(); g.restore();
      const b2 = a + Math.PI / 8; g.save(); g.translate(cx + Math.cos(b2) * w * 0.3, cy + Math.sin(b2) * w * 0.3); g.rotate(b2);
      g.fillStyle = P.e; g.beginPath(); g.ellipse(0, 0, w * 0.06, w * 0.022, 0, 0, 6.283); g.fill(); g.restore();
    }
    g.fillStyle = P.d; g.beginPath(); g.arc(cx, cy, w * 0.07, 0, 6.283); g.fill(); g.strokeStyle = P.a; g.lineWidth = 5; g.stroke();
    const corner = (x, y, rot) => {
      g.save(); g.translate(x, y); g.rotate(rot);
      for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; g.fillStyle = k % 2 ? P.b : P.a; g.beginPath(); g.ellipse(Math.cos(a) * 16, Math.sin(a) * 16, 15, 8, a, 0, 6.283); g.fill(); }
      g.fillStyle = P.d; g.beginPath(); g.arc(0, 0, 7, 0, 6.283); g.fill();
      g.fillStyle = P.e; g.beginPath(); g.ellipse(30, 30, 16, 6, Math.PI / 4, 0, 6.283); g.fill(); g.restore();
    };
    corner(54, 54, 0); corner(w - 54, 54, Math.PI / 2); corner(w - 54, h - 54, Math.PI); corner(54, h - 54, -Math.PI / 2);
    g.fillStyle = P.b; for (const [x, y] of [[cx, 46], [cx, h - 46], [46, cy], [w - 46, cy]]) { g.beginPath(); g.arc(x, y, 12, 0, 6.283); g.fill(); g.strokeStyle = P.ln; g.lineWidth = 2; g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (const f of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(f * w, 0); g.lineTo(f * w, h); g.moveTo(0, f * h); g.lineTo(w, f * h); g.stroke(); }
    tileTex.needsUpdate = true;
  }
  const tiles = [];
  for (let r = 0; r < TN; r++) for (let c = 0; c < TN; c++) {
    const geo = new T.PlaneGeometry(TS, TS), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (c + uv.getX(i)) / TN, 1 - (r + 1 - uv.getY(i)) / TN);
    const holder = new T.Group(); holder.position.copy(local(TL, (c - 1) * (TS + TGAP), TY0 + (1 - r) * (TS + TGAP), 0.138)); holder.rotation.y = TL.ry; group.add(holder);
    const m = new T.Mesh(geo, tileMat); holder.add(m);
    const tile = { m, a: 0, shown: 0, center: r === 1 && c === 1 };
    tiles.push(tile);
    S.pick(m, 'tiles', () => turnTile(tile));
  }
  const tlRec = load('psw-t7-tiles', {}); let tlDone = tlRec.d === S.day ? tlRec.n | 0 : 0, tlDesign = 0, tlSolved = false, tlT = -99, tlSaid = false;
  function shuffleTiles(d) {
    tlDesign = d; drawTiles(d); tlSolved = false;
    const free = tiles.filter((q) => !q.center); for (const q of tiles) q.a = 0;
    const pick = free.slice().sort(() => R() - 0.5).slice(0, 5); for (const q of pick) q.a = 1 + Math.floor(R() * 3);
  }
  if (tlDone > 0) { tlDesign = (tlDone - 1) % 3; drawTiles(tlDesign); tlSolved = true; } else shuffleTiles(0);
  for (const q of tiles) q.shown = q.a;
  function turnTile(q) {
    if (S.quiet('tiles', 220)) return true;
    if (tlSolved) { shuffleTiles(tlDone % 3); S.say(S.tx('tiles', 'again')); return true; }
    if (q.center) { const w = tiles.find((x) => x.a); if (!w) return true; q = w; }
    q.a = (q.a + 1) % 4; sfx('clack', { vol: 0.03, f0: 520 });
    if (!tlSaid) { tlSaid = true; S.say(S.tx('tiles', 'start')); }
    if (tiles.every((x) => x.a === 0)) {
      tlSolved = true; tlT = S.clock; tlDone++; save('psw-t7-tiles', { d: S.day, n: tlDone });
      S.later(400, () => { playNotes([[72, 0.18], [76, 0.18], [79, 0.18], [84, 0.5]], 'bell', 0.12, 1.6); S.say(S.tx('tiles', 'done')); });
      S.later(3200, () => S.done('tiles'));
    }
    return true;
  }
  function tilesTick(dt) {
    for (const q of tiles) { const want = q.a < q.shown ? q.a + 4 : q.a; if (q.shown !== want) { q.shown = Math.min(want, q.shown + dt * 5); if (q.shown >= want) q.shown = q.a; } q.m.rotation.z = -q.shown * Math.PI / 2; }
    const e = S.clock - tlT; tileMat.emissiveIntensity = e >= 0 && e < 2.4 ? 0.22 + 0.7 * Math.sin(Math.PI * e / 2.4) : 0.22;
  }

  // ---------- D. 테 타릭 ----------
  const TH = SP.teh;
  const stallTex = canvasTex(T, 256, 96, (g, w, h) => { g.fillStyle = '#1f6b4f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2d16b'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#fff4d6'; g.font = 'bold 40px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TEH TARIK', w / 2, h / 2 + 2); });
  S.add(S.mesh(new T.BoxGeometry(1.5, 0.95, 0.6), wood, base(TH).multiply(M4(0, 0.475, -0.1))), false);
  S.add(S.mesh(new T.BoxGeometry(1.56, 0.035, 0.66), steel, base(TH).multiply(M4(0, 0.968, -0.1))), false);
  S.add(S.mesh(new T.PlaneGeometry(1.2, 0.45), new T.MeshStandardMaterial({ map: stallTex, emissive: 0xffffff, emissiveMap: stallTex, emissiveIntensity: 0.35, roughness: 0.6 }), base(TH).multiply(M4(0, 0.55, 0.202))), false);
  for (const s of [-1, 1]) S.add(S.mesh(new T.CylinderGeometry(0.025, 0.025, 2.42, 8), darkWood, base(TH).multiply(M4(s * 0.72, 1.21, -0.38))), false);
  const awnTex = canvasTex(T, 128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f7f1e3' : '#2f8a5f'; g.fillRect((i * w) / 8, 0, w / 8 + 1, h); } });
  S.add(S.mesh(new T.PlaneGeometry(1.7, 0.9), new T.MeshStandardMaterial({ map: awnTex, side: T.DoubleSide, roughness: 0.8 }), base(TH).multiply(M4(0, 2.3, 0.0, -1.2, 0, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.1, 0.11, 0.24, 18), steel, base(TH).multiply(M4(0.5, 1.1, -0.2))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.012, 0.018, 0.2, 8), steel, base(TH).multiply(M4(0.39, 1.15, -0.2, 0, 0, 1.0))), false);
  S.blob(TH, 1.0);
  const glassM = new T.MeshStandardMaterial({ color: 0xe8f2f6, roughness: 0.1, transparent: true, opacity: 0.45, depthWrite: false }), teaM = S.std(0xb47a46, 0.4), foamM = S.std(0xf3e8d2, 0.7);
  const mugGeo = new T.CylinderGeometry(0.045, 0.04, 0.12, 16, 1, true), mugBase = new T.CircleGeometry(0.04, 16).rotateX(-Math.PI / 2);
  const makeMug = (metal) => { const g = new T.Group(); g.add(noPick(new T.Mesh(mugGeo, metal ? new T.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.3, metalness: 0.6, side: T.DoubleSide }) : glassM))); const b = noPick(new T.Mesh(mugBase, metal ? steel : glassM)); b.position.y = -0.06; g.add(b); group.add(g); return g; };
  const mugHi = makeMug(true), mugLo = makeMug(true); mugHi.visible = mugLo.visible = false;
  const stream = noPick(new T.Mesh(new T.CylinderGeometry(0.007, 0.012, 1, 6), new T.MeshStandardMaterial({ color: 0xb47a46, roughness: 0.3, transparent: true, opacity: 0.88 }))); stream.visible = false; group.add(stream);
  const cups = [0, 1, 2].map((i) => { const g = makeMug(false); const tea = noPick(new T.Mesh(new T.CylinderGeometry(0.041, 0.038, 0.085, 14), teaM)); tea.position.y = -0.015; g.add(tea); const fo = noPick(new T.Mesh(new T.CylinderGeometry(0.042, 0.041, 0.022, 14), foamM)); fo.position.y = 0.04; g.add(fo); g.position.copy(local(TH, -0.45 + i * 0.16, 1.046, 0.08)); g.visible = false; return g; });
  const tehRec = load('psw-t7-teh', {}); let tehN = tehRec.d === S.day ? Math.min(3, tehRec.n || 0) : 0, tehAll = 0, tehT = -99;
  cups.forEach((g, i) => { g.visible = i < tehN; });
  S.pick(S.hitBox(TH, 1.7, 2.2, 1.0, 0, 1.1, -0.1), 'teh', () => {
    if (S.quiet('teh', 1500) || S.clock - tehT < 7.2) return true;
    tehT = S.clock; tehAll++;
    let key = tehAll === 1 ? 'pour' : 'again';
    if (tehN < 3) { S.later(6200, () => { cups[tehN].visible = true; tehN++; save('psw-t7-teh', { d: S.day, n: tehN }); sfx('clack', { vol: 0.03, f0: 900 }); }); if (tehN === 0) key = 'pour'; }
    else key = 'full';
    S.later(5600, () => S.say(S.tx('teh', key)));
    S.later(8200, () => S.done('teh'));
    return true;
  });
  const TH_LO = local(TH, -0.08, 1.1, 0.05);
  function tehTick(t) {
    const e = S.clock - tehT;
    if (e < 0 || e > 7.2) { mugHi.visible = mugLo.visible = stream.visible = false; return; }
    mugHi.visible = mugLo.visible = true;
    const rise = ease(Math.min(1, e / 0.6)), down = ease(Math.max(0, (e - 6.4) / 0.8));
    const pull = e > 0.6 && e < 5.6 ? Math.sin(((e - 0.6) / 5.0) * Math.PI * 3) : 0, hiY = 1.22 + (0.25 + Math.abs(pull) * 0.45) * rise * (1 - down);
    const a = local(TH, 0.06, hiY, -0.12), b = TH_LO.clone(); b.y = local(TH, 0, 1.1 + 0.02 * rise, 0).y;
    mugHi.position.copy(a); mugLo.position.copy(b);
    mugHi.rotation.set(0, 0, 0.7 * rise * (1 - down)); mugLo.rotation.set(0, 0, 0);
    stream.visible = e > 0.7 && e < 5.5;
    if (stream.visible) { const lip = a.clone(); lip.x += 0.03 * Math.sin(t * 7); lineBetween(stream, lip, V(b.x, b.y + 0.06, b.z)); }
  }

  // ---------- E. 수달 가족 ----------
  const OT = SP.otter, WATER_Y = -0.8, ROCK = V(30.6, WATER_Y, -32);
  const signTex = canvasTex(T, 128, 96, (g, w, h) => {
    g.fillStyle = '#20473f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9d9a6'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#9a6a43'; g.beginPath(); g.ellipse(64, 56, 34, 13, 0, 0, 6.283); g.fill(); g.beginPath(); g.arc(98, 47, 11, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(32, 56); g.lineTo(10, 66); g.lineTo(32, 62); g.fill();
    g.fillStyle = '#e9d9a6'; g.font = 'bold 16px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('OTTERS', 64, 22);
    g.strokeStyle = 'rgba(180,220,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(16, 80 + i * 4); g.bezierCurveTo(48, 74 + i * 4, 80, 86 + i * 4, 112, 80 + i * 4); g.stroke(); }
  });
  S.add(S.mesh(new T.CylinderGeometry(0.035, 0.04, 0.95, 8), darkWood, base(OT).multiply(M4(0, 0.475, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(0.5, 0.36, 0.03), darkWood, base(OT).multiply(M4(0, 1.02, 0, -0.5, 0, 0))), false);
  S.add(S.mesh(new T.PlaneGeometry(0.46, 0.33), new T.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.3, roughness: 0.6 }), base(OT).multiply(M4(0, 1.03, 0.017, -0.5, 0, 0))), false);
  S.blob(OT, 0.22);
  const rockM = S.std(0x9a9488, 0.9, { emissive: 0x2c2a26 });
  S.add(S.mesh(new T.IcosahedronGeometry(1, 1).scale(1.4, 0.62, 1.1), rockM, M4(ROCK.x, WATER_Y - 0.12, ROCK.z)), false);
  S.add(S.mesh(new T.RingGeometry(0.93, 1.12, 40).rotateX(-Math.PI / 2).scale(1.4, 1, 1.1), new T.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.22, depthWrite: false }), M4(ROCK.x, WATER_Y + 0.015, ROCK.z)), false);
  S.add(S.mesh(new T.DodecahedronGeometry(0.42, 0).scale(1, 0.55, 0.9), rockM, M4(ROCK.x + 0.9, WATER_Y - 0.05, ROCK.z - 0.75, 0, 1.1, 0)), false);
  const rockY = (dx, dz) => WATER_Y - 0.12 + 0.57 * Math.sqrt(Math.max(0, 1 - (dx / 1.4) ** 2 - (dz / 1.1) ** 2));
  const otterCode = () => {
    const g = new T.Group(), fur = S.std(0x5a4030, 0.7), belly = S.std(0xa58566, 0.7);
    const body = noPick(new T.Mesh(new T.CapsuleGeometry(0.085, 0.42, 4, 10).rotateX(Math.PI / 2), fur)); body.position.set(0, 0.16, 0); g.add(body);
    const head = noPick(new T.Mesh(new T.SphereGeometry(0.075, 12, 10).scale(1, 0.85, 1.15), fur)); head.position.set(0, 0.22, 0.34); g.add(head);
    const muzzle = noPick(new T.Mesh(new T.SphereGeometry(0.04, 10, 8), belly)); muzzle.position.set(0, 0.2, 0.41); g.add(muzzle);
    const tail = noPick(new T.Mesh(new T.ConeGeometry(0.05, 0.42, 8).rotateX(-Math.PI / 2), fur)); tail.position.set(0, 0.12, -0.45); g.add(tail);
    return g;
  };
  const OTTERS = [{ s: 1.0, d: 0 }, { s: 0.62, d: 0.8 }, { s: 0.6, d: 1.5 }, { s: 0.64, d: 2.2 }, { s: 0.95, d: 3.0 }].map((q, i) => {
    const g = new T.Group(); g.add(otterCode()); g.scale.setScalar(q.s); g.visible = false; group.add(g);
    const wake = noPick(new T.Mesh(new T.RingGeometry(0.16, 0.22, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0, depthWrite: false }))); group.add(wake);
    const seat = [[0.35, -0.2, 2.2], [-0.25, 0.3, -0.6], [0.55, 0.35, 1.2], [-0.05, -0.45, 3.4], [-0.55, -0.05, 0.4]][i];
    return { ...q, g, wake, seat, side: (i % 2 ? 1 : -1) * (0.4 + i * 0.25) };
  });
  const IN0 = V(16, 0, -45), IN1 = V(24, 0, -38), OUT1 = V(24, 0, -25), OUT2 = V(15, 0, -19);
  let otT = -999;
  S.pick(S.hitBox(OT, 0.8, 1.4, 0.6), 'otter', () => {
    if (S.quiet('otter', 1500)) return true;
    const e = S.clock - otT;
    if (e < 40) { S.say(S.tx('otter', e < 30 ? 'busy' : 'gone')); return true; }
    otT = S.clock; sfx('plop', { vol: 0.025 });
    S.say(S.tx('otter', 'call')); S.later(30000, () => S.done('otter'));
    return true;
  });
  const bez = (a, b, c, u, out) => out.set((1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * b.x + u * u * c.x, 0, (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * b.z + u * u * c.z);
  const oP = V(0, 0, 0), oP2 = V(0, 0, 0);
  function otterTick(t) {
    for (const q of OTTERS) {
      const e = S.clock - otT - q.d;
      if (e < 0 || e > 38) { q.g.visible = false; q.wake.material.opacity = 0; continue; }
      q.g.visible = true;
      const seatW = V(ROCK.x + q.seat[0], rockY(q.seat[0], q.seat[1]), ROCK.z + q.seat[1]), edge = V(ROCK.x - 1.25, 0, ROCK.z + q.seat[1] * 0.6);
      const inA = V(IN0.x + q.side, 0, IN0.z), inB = V(IN1.x, 0, IN1.z + q.side);
      let swim = true, y = WATER_Y - 0.2 * q.s, yaw = 0;
      if (e < 13) { const u = ease(e / 13); bez(inA, inB, edge, u, oP); bez(inA, inB, edge, Math.min(1, u + 0.02), oP2); y += Math.sin(t * 3 + q.d) * 0.02; }
      else if (e < 14.2) { const u = ease((e - 13) / 1.2); oP.copy(edge).lerp(seatW, u); oP2.copy(seatW); y = WATER_Y - 0.2 * q.s + (seatW.y - WATER_Y + 0.2 * q.s) * u; swim = u < 0.5; }
      else if (e < 24) { oP.copy(seatW); y = seatW.y; swim = false; yaw = q.seat[2] + Math.sin(t * 0.7 + q.d) * 0.15 + (q.s < 0.7 && e > 18 && e < 20 ? Math.sin((e - 18) * 9) * 0.5 : 0); }
      else if (e < 25.2) { const u = ease((e - 24) / 1.2); const out0 = V(ROCK.x - 1.3, 0, ROCK.z - 0.8 + q.side * 0.3); oP.copy(seatW).lerp(out0, u); oP2.copy(out0); y = seatW.y + (WATER_Y - 0.2 * q.s - seatW.y) * u; }
      else { const u = ease((e - 25.2) / 12.8), out0 = V(ROCK.x - 1.3, 0, ROCK.z - 0.8 + q.side * 0.3), o1 = V(OUT1.x + q.side, 0, OUT1.z), o2 = V(OUT2.x, 0, OUT2.z + q.side); bez(out0, o1, o2, u, oP); bez(out0, o1, o2, Math.min(1, u + 0.02), oP2); y = WATER_Y - 0.2 * q.s - Math.max(0, (e - 34) / 4) * 0.6 * q.s + Math.sin(t * 3 + q.d) * 0.02; }
      q.g.position.set(oP.x, y, oP.z);
      if (swim || e >= 24) yaw = Math.atan2(oP2.x - oP.x, oP2.z - oP.z) || q.g.rotation.y;
      q.g.rotation.set(swim ? -0.08 : 0, yaw, 0);
      const wk = swim && (e < 13 || e > 25.2) ? 0.35 : 0; q.wake.material.opacity = wk * (0.6 + 0.4 * Math.sin(t * 4 + q.d)); q.wake.position.set(oP.x, WATER_Y + 0.01, oP.z); q.wake.scale.setScalar(q.s * (1.2 + 0.3 * Math.sin(t * 4 + q.d)));
    }
  }

  // ---------- F. 용 놀이터 ----------
  const DR = SP.dragon;
  const sandTex = canvasTex(T, 128, 64, (g, w, h) => { g.fillStyle = '#e4d1a5'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + R() * 60},${120 + R() * 50},${80 + R() * 40},${0.25 + R() * 0.3})`; g.fillRect(R() * w, R() * h, 1.2, 1.2); } });
  const sandM = new T.MeshStandardMaterial({ map: sandTex, roughness: 1, transparent: true, opacity: 0.98 });
  S.add(S.mesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(3.6, 1, 1.75), sandM, base(DR).multiply(M4(0.1, 0.02, 0))), false);
  const dragonCode = S.body(S.mesh(new T.BoxGeometry(1.0, 1.5, 1.0), S.std(0xc8402e, 0.6), base(DR).multiply(M4(1.0, 0.95, 0))), S.mesh(new T.BoxGeometry(1.6, 0.06, 0.45), S.std(0xc8402e, 0.5), base(DR).multiply(M4(2.0, 0.5, 0, 0, 0, -0.45))));
  for (let k = 0; k < 5; k++) dragonCode.add(S.mesh(new T.TorusGeometry(0.85, 0.04, 6, 24, Math.PI), S.std([0xf2c24b, 0xc8402e, 0x3f8f4f][k % 3], 0.5), base(DR).multiply(M4(-0.4 - k * 0.5, 0, 0, 0, Math.PI / 2, 0))));
  const pawTex = canvasTex(T, 64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); pawPrint(g, w / 2, h / 2, w * 0.4, '#ffffff'); });
  const PAWN = 48, paws = new T.InstancedMesh(new T.PlaneGeometry(0.2, 0.2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: pawTex, color: 0x7a5c3c, transparent: true, opacity: 0.85, depthWrite: false }), PAWN);
  noPick(paws); paws.frustumCulled = false; group.add(paws);
  const pawT = new Float32Array(PAWN).fill(-99), pawY = new Float32Array(PAWN), pawP = Array.from({ length: PAWN }, () => V(0, 0, 0)), pawM = new T.Matrix4(), pawQ = new T.Quaternion(), pawE = new T.Euler(), pawS = V(1, 1, 1);
  for (let i = 0; i < PAWN; i++) paws.setMatrixAt(i, pawM.makeScale(0.0001, 0.0001, 0.0001));
  let pawI = 0;
  const putPaw = (lx, lz, dx, dz, side) => { const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const i = pawI++ % PAWN; pawP[i].copy(local(DR, lx + dz * 0.05 * side, 0.03, lz - dx * 0.05 * side)); pawY[i] = DR.ry + Math.atan2(-dx, -dz); pawT[i] = S.clock; }; // 발가락이 (dx, dz) 쪽
  const orb = noPick(new T.Sprite(S.glow('255,236,190', 1, 0.25))); orb.scale.setScalar(0.75); group.add(orb);
  let drT = -99, drN = 0, drLast = -1;
  S.pick(S.hitBox(DR, 5.8, 2.6, 2.4), 'dragon', () => {
    if (S.quiet('dragon', 1200) || S.clock - drT < 7.5) return true;
    drT = S.clock; drLast = -1; sfx('plop', { vol: 0.02 });
    S.say(S.tx('dragon', drN++ ? 'again' : 'play')); S.later(6500, () => S.done('dragon'));
    return true;
  });
  // 빛 길(로컬, 꼬리 → 머리 → 미끄럼틀 → 모래 원): [시각, x, y, z]
  const DR_PATH = [[0, -2.7, 0.25, 0], [0.5, -2.2, 0.55, 0.15], [1.0, -1.6, 0.3, -0.1], [1.5, -1.0, 0.6, 0.12], [2.0, -0.4, 0.35, -0.08], [2.5, 0.2, 0.7, 0.05], [3.0, 0.7, 1.45, 0], [3.4, 0.95, 1.6, 0], [3.7, 1.25, 1.25, 0], [4.3, 2.7, 0.2, 0]];
  const drPos = (e, out) => { for (let k = 1; k < DR_PATH.length; k++) { const a = DR_PATH[k - 1], b = DR_PATH[k]; if (e <= b[0]) { const u = (e - a[0]) / (b[0] - a[0]); return out.set(a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u); } } return null; };
  const dP = V(0, 0, 0);
  function dragonTick(t) {
    const e = S.clock - drT;
    for (let i = 0; i < PAWN; i++) { const age = S.clock - pawT[i]; const k = age < 0 || age > 26 ? 0 : age < 0.25 ? age / 0.25 : Math.min(1, (26 - age) / 6); pawQ.setFromEuler(pawE.set(0, pawY[i], 0)); pawS.setScalar(Math.max(1e-4, k)); pawM.compose(pawP[i], pawQ, pawS); paws.setMatrixAt(i, pawM); }
    paws.instanceMatrix.needsUpdate = true;
    if (e < 0 || e > 7.5) { orb.material.opacity = 0; return; }
    let lx, ly, lz;
    if (e < 4.3) { drPos(e, dP); lx = dP.x; ly = dP.y + (e < 3 ? Math.abs(Math.sin(e * 6.3)) * 0.18 : 0); lz = dP.z; const step = Math.floor(e / 0.28); if (step !== drLast && (e < 2.6 || e > 4.2)) { drLast = step; putPaw(lx, lz, 1, 0, step % 2 ? 1 : -1); } }
    else { const u = Math.min(1, (e - 4.3) / 2.2), a = u * 5.2; lx = 3.05 - Math.cos(a) * 0.4; lz = Math.sin(a) * 0.4; ly = 0.22 + Math.abs(Math.sin(e * 7)) * 0.1; const step = Math.floor(e / 0.26); if (step !== drLast && u < 1) { drLast = step; putPaw(lx, lz, Math.sin(a), Math.cos(a), step % 2 ? 1 : -1); } }
    orb.position.copy(local(DR, lx, ly + 0.15, lz)); orb.material.opacity = Math.min(1, e / 0.4) * (e > 6.5 ? Math.max(0, (7.5 - e)) : 1);
  }

  // ---------- G. 다섯 돌 ----------
  const ST = SP.stones, granite = S.std(0x9a9a96, 0.8);
  S.add(S.mesh(new T.CylinderGeometry(0.48, 0.48, 0.06, 28), granite, base(ST).multiply(M4(0, 0.6, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.12, 0.2, 0.57, 14), granite, base(ST).multiply(M4(0, 0.285, 0))), false);
  for (const a of [0.6, 2.6, 4.4]) S.add(S.mesh(new T.CylinderGeometry(0.17, 0.19, 0.4, 14), granite, base(ST).multiply(M4(Math.cos(a) * 0.78, 0.2, Math.sin(a) * 0.78))), false);
  S.blob(ST, 0.7);
  const ST_TOP = 0.63, pouchCols = [0xd9433a, 0xf2c14e, 0x3d8fd0, 0x4fa36a, 0xe98aa8];
  const pouches = pouchCols.map((c, i) => { const m = noPick(new T.Mesh(new T.TetrahedronGeometry(0.05, 0), S.std(c, 0.85))); group.add(m); return { m, home: V(0, 0, 0), from: V(0, 0, 0), i }; });
  const scatter = () => { for (const p of pouches) { const a = R() * 6.283, r = 0.08 + R() * 0.26; p.home.set(Math.cos(a) * r, ST_TOP + 0.03, Math.sin(a) * r); } };
  scatter();
  const HANDS = pouches.map((p, i) => V(0.12 + (i - 2) * 0.035, ST_TOP + 0.12 + (i % 2) * 0.02, 0.3));
  let stT = -99, stRound = 0, stK = 1;
  S.pick(S.hitBox(ST, 1.1, 0.9, 1.1), 'stones', () => {
    if (S.quiet('stones', 900) || S.clock - stT < 2.4) return true;
    stT = S.clock; stK = [1, 2, 3, 5][stRound % 4]; for (const p of pouches) p.from.copy(p.home); scatter();
    S.say(S.tx('stones', ['r1', 'r2', 'r3', 'r5'][stRound % 4])); stRound++;
    S.later(700, () => sfx('clack', { vol: 0.03, f0: 700 })); S.later(1500, () => sfx('clack', { vol: 0.03, f0: 600 }));
    S.later(2200, () => S.done('stones'));
    return true;
  });
  const sp = V(0, 0, 0);
  function stonesTick(t) {
    const e = S.clock - stT;
    pouches.forEach((p, i) => {
      let lp;
      const HAND = HANDS[i];
      if (e < 0 || e > 2.4) lp = p.home;
      else if (stK === 5) { lp = sp.copy(p.from).lerp(HAND, ease(Math.min(1, e / 0.3))); if (e > 0.3 && e < 1.6) lp.y += Math.sin(Math.PI * (e - 0.3) / 1.3) * 0.5; if (e > 2.0) lp.lerp(p.home, ease((e - 2.0) / 0.4)); }
      else if (i === 0) { lp = sp.copy(p.from).lerp(HAND, ease(Math.min(1, e / 0.2))); if (e > 0.2 && e < 1.6) lp.y += Math.sin(Math.PI * (e - 0.2) / 1.4) * 0.55; if (e > 1.9) lp.lerp(p.home, ease((e - 1.9) / 0.5)); }
      else if (i <= stK) { lp = sp.copy(p.from).lerp(HAND, ease(Math.min(1, Math.max(0, (e - 0.35) / 0.5)))); if (e > 1.9) lp.lerp(p.home, ease((e - 1.9) / 0.5)); }
      else { lp = sp.copy(p.from); if (e > 1.9) lp.lerp(p.home, ease((e - 1.9) / 0.5)); }
      p.m.position.copy(local(ST, lp.x, lp.y, lp.z)); p.m.rotation.set(0.3 + i, (e > 0 && e < 2.4 ? e * 6 : 0) + i * 1.3, 0.2 * i);
    });
  }

  // ---------- H. 바틱 물들이기 ----------
  const BT = SP.batik, CW = 1.4, CH = 1.1, CY = 1.12;
  for (const s of [-1, 1]) S.add(S.mesh(new T.BoxGeometry(0.06, 1.95, 0.06), darkWood, base(BT).multiply(M4(s * 0.78, 0.975, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.025, 0.025, 1.7, 8).rotateZ(Math.PI / 2), darkWood, base(BT).multiply(M4(0, 1.71, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.022, 0.022, 1.6, 8).rotateZ(Math.PI / 2), darkWood, base(BT).multiply(M4(0, 0.54, 0))), false);
  for (const s of [-1, 1]) S.blob(BT, 0.14, s * 0.78, 0);
  S.add(S.mesh(new T.BoxGeometry(0.5, 0.05, 0.36), wood, base(BT).multiply(M4(1.2, 0.62, 0.25))), false);
  for (const [x, z] of [[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.14], [0.2, 0.14]]) S.add(S.mesh(new T.BoxGeometry(0.03, 0.6, 0.03), darkWood, base(BT).multiply(M4(1.2 + x, 0.3, 0.25 + z))), false);
  [0xf2c14e, 0xd9486a, 0x4f9a6a, 0x2b3a67].forEach((c, i) => { S.add(S.mesh(new T.CylinderGeometry(0.055, 0.045, 0.06, 14), S.std(0xe7dfcf, 0.6), base(BT).multiply(M4(1.04 + i * 0.105, 0.675, 0.3))), false); S.add(S.mesh(new T.CircleGeometry(0.048, 14).rotateX(-Math.PI / 2), S.std(c, 0.3), base(BT).multiply(M4(1.04 + i * 0.105, 0.7, 0.3))), false); });
  S.blob(BT, 0.35, 1.2, 0.25);
  const btTex = canvasTex(T, 448, 352, () => {}), btCv = btTex.image;
  const clothGeo = new T.PlaneGeometry(CW, CH, 14, 10), clothBase = Float32Array.from(clothGeo.attributes.position.array);
  const cloth = noPick(new T.Mesh(clothGeo, new T.MeshStandardMaterial({ map: btTex, side: T.DoubleSide, roughness: 0.85, emissive: 0xffffff, emissiveMap: btTex, emissiveIntensity: 0.2 })));
  cloth.position.copy(local(BT, 0, CY, 0.01)); cloth.rotation.y = BT.ry; group.add(cloth);
  const dayN = Math.floor(Date.now() / 864e5), MOT = [];
  { let s = (dayN * 2654435761) >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 7; i++) MOT.push({ k: 'f', x: 0.12 + r() * 0.76, y: 0.14 + r() * 0.72, r: 0.07 + r() * 0.05, rot: r() * 6.283, pink: i % 3 !== 1 });
    for (let i = 0; i < 9; i++) MOT.push({ k: 'l', x: 0.08 + r() * 0.84, y: 0.08 + r() * 0.84, r: 0.05 + r() * 0.03, rot: r() * 6.283 }); }
  function drawBatik(g, k) {
    const w = btCv.width, h = btCv.height, S2 = Math.min(w, h);
    g.fillStyle = k >= 5 ? '#26345f' : '#f4eddc'; g.fillRect(0, 0, w, h);
    const petals = (m, fill, stroke) => { for (let j = 0; j < 5; j++) { const a = m.rot + (j / 5) * 6.283; g.beginPath(); g.ellipse(m.x * w + Math.cos(a) * m.r * S2 * 0.55, m.y * h + Math.sin(a) * m.r * S2 * 0.55, m.r * S2 * 0.55, m.r * S2 * 0.3, a, 0, 6.283); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } } };
    const leaf = (m, fill, stroke) => { g.save(); g.translate(m.x * w, m.y * h); g.rotate(m.rot); g.beginPath(); g.moveTo(-m.r * S2, 0); g.quadraticCurveTo(0, -m.r * S2 * 0.6, m.r * S2, 0); g.quadraticCurveTo(0, m.r * S2 * 0.6, -m.r * S2, 0); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); g.beginPath(); g.moveTo(-m.r * S2 * 0.8, 0); g.lineTo(m.r * S2 * 0.8, 0); g.stroke(); } g.restore(); };
    for (const m of MOT) {
      if (m.k === 'l') { if (k >= 4) leaf(m, '#4f9a6a', null); }
      else { if (k >= 3 && m.pink) petals(m, '#d9486a', null); if (k >= 2 && !m.pink) petals(m, '#f2c14e', null); if (k >= 2) { g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(m.x * w, m.y * h, m.r * S2 * 0.22, 0, 6.283); g.fill(); } }
    }
    if (k >= 1) {
      g.lineWidth = 2.2; const ln = k >= 5 ? 'rgba(246,238,220,.95)' : 'rgba(196,164,104,.95)';
      for (const m of MOT) { if (m.k === 'l') leaf(m, null, ln); else { petals(m, null, ln); g.strokeStyle = ln; g.beginPath(); g.arc(m.x * w, m.y * h, m.r * S2 * 0.22, 0, 6.283); g.stroke(); } }
      g.strokeStyle = ln; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
      if (k >= 5) { g.strokeStyle = 'rgba(246,238,220,.25)'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22 * Math.cos(i), y + 22 * Math.sin(i)); g.stroke(); } }
    }
  }
  const btRec = load('psw-t7-batik', {}); let btK = btRec.d === S.day ? Math.min(5, btRec.k | 0) : 0, btT = -99, btFrom = null, btTo = null;
  drawBatik(btCv.getContext('2d'), btK); btTex.needsUpdate = true;
  const mkCanvas = (k) => { const c = document.createElement('canvas'); c.width = btCv.width; c.height = btCv.height; drawBatik(c.getContext('2d'), k); return c; };
  S.pick(S.hitBox(BT, 1.7, 2.0, 0.6), 'batik', () => {
    if (S.quiet('batik', 1200) || S.clock - btT < 1.6) return true;
    if (btK >= 5) { S.say(S.tx('batik', 'full')); return true; }
    btFrom = mkCanvas(btK); btK++; btTo = mkCanvas(btK); btT = S.clock; save('psw-t7-batik', { d: S.day, k: btK });
    sfx('plop', { vol: 0.02 });
    if (btK === 1) S.say(S.tx('batik', 'line')); else if (btK < 5) S.say(S.tx('batik', 'dye', { color: DYES[btK - 2][S.L() ? 1 : 0] })); else { S.say(S.tx('batik', 'done')); S.later(3000, () => S.done('batik')); }
    return true;
  });
  const cp = clothGeo.attributes.position;
  function batikTick(t) {
    for (let i = 0; i < cp.count; i++) { const x = clothBase[i * 3], y = clothBase[i * 3 + 1], k = (CH / 2 - y) / CH; cp.setZ(i, Math.sin(t * 1.3 + x * 3.2 + y * 1.5) * 0.025 * k); }
    cp.needsUpdate = true;
    const e = S.clock - btT;
    if (btFrom && e >= 0 && e < 1.4) {
      const g = btCv.getContext('2d'), w = btCv.width, h = btCv.height, rr = Math.hypot(w, h) * ease(e / 1.3);
      g.drawImage(btFrom, 0, 0); g.save(); g.beginPath(); g.arc(w * 0.5, h * 0.5, rr, 0, 6.283); g.clip(); g.drawImage(btTo, 0, 0); g.restore(); btTex.needsUpdate = true;
    } else if (btFrom && e >= 1.4) { btCv.getContext('2d').drawImage(btTo, 0, 0); btTex.needsUpdate = true; btFrom = btTo = null; }
  }

  // ---------- I. 가든 랩소디: 매시 50분부터 3분 ----------
  const canopies = Array.isArray(o.canopies) ? o.canopies : [], rhBase = canopies.map((c) => c.m.emissiveIntensity), GROVE = V(52, 0, 26);
  const SPN = 180, spPos = new Float32Array(SPN * 3), spCol = new Float32Array(SPN * 3), spD = [];
  const sparkGeo = new T.BufferGeometry(); sparkGeo.setAttribute('position', new T.BufferAttribute(spPos, 3)); sparkGeo.setAttribute('color', new T.BufferAttribute(spCol, 3));
  const sparks = noPick(new T.Points(sparkGeo, new T.PointsMaterial({ size: 1.3, map: radialTex(T, '255,255,255', 1, 0.2), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
  sparks.visible = false; sparks.frustumCulled = false; group.add(sparks);
  for (let i = 0; i < SPN; i++) spD.push({ a: R() * 6.283, r: 2 + R() * 22, y: 3 + R() * 20, sp: 0.1 + R() * 0.3, ph: R() * 6.283, h: R() });
  let rhWas = false, rhTold = -1, rhNext = 0; const rhC = new T.Color();
  const tune = [[67, 0.3], [71, 0.3], [74, 0.3], [79, 0.6], [76, 0.3], [74, 0.3], [71, 0.6], [72, 0.3], [76, 0.3], [79, 0.3], [84, 0.9]];
  function rhapsodyTick() {
    const now = new Date(), s = hourly(50, 3, now), on = s >= 0 && canopies.length > 0;
    if (!on) { if (rhWas) { canopies.forEach((c, i) => { c.m.emissiveIntensity = rhBase[i]; }); sparks.visible = false; } rhWas = false; return; }
    if (!rhWas && rhTold !== now.getHours()) { rhTold = now.getHours(); S.say(S.tx('rhapsody', siteMuted() ? 'muted' : 'start')); rhNext = 0; }
    rhWas = true; sparks.visible = true;
    const me = S.me(), near = me ? Math.hypot(me.x - GROVE.x, me.z - GROVE.z) < 75 : false;
    if (near && s >= rhNext) { playNotes(tune, 'box', 0.1, 2.4); rhNext = s + 30; }
    const k = Math.min(1, s / 4, (180 - s) / 6), beat = Math.pow(Math.max(0, Math.sin(s * Math.PI * 1.6)), 6);
    canopies.forEach((c, i) => {
      let h, l, boost;
      if (s < 60) { h = (s * 0.02 + i * 0.13) % 1; l = 0.55; boost = 0.5 + 0.3 * Math.sin(s * 1.1 + i); }
      else if (s < 120) { const on2 = (Math.floor(s * 1.6) + i) % 2 === 0; h = on2 ? 0.92 : 0.55; l = 0.55; boost = on2 ? 0.6 + beat * 0.9 : 0.25; }
      else { h = (0.12 + Math.sin(s * 0.4 + i * 0.8) * 0.05 + 1) % 1; l = 0.6 + 0.1 * Math.sin(s * 2 + i); boost = 0.7 + 0.4 * Math.sin(s * 3 + i * 1.7); }
      rhC.setHSL(h, 0.9, l); c.m.emissive.lerp(rhC, k); c.m.emissiveIntensity = rhBase[i] + boost * k;
    });
    for (let i = 0; i < SPN; i++) {
      const q = spD[i], a = q.a + s * q.sp;
      spPos[i * 3] = GROVE.x + Math.cos(a) * q.r; spPos[i * 3 + 1] = q.y + Math.sin(s * 0.5 + q.ph) * 0.6; spPos[i * 3 + 2] = GROVE.z + Math.sin(a) * q.r;
      const tw = Math.max(0, Math.sin(s * 3 + q.ph)) * k; rhC.setHSL((q.h + s * 0.03) % 1, 0.8, 0.6); spCol[i * 3] = rhC.r * tw; spCol[i * 3 + 1] = rhC.g * tw; spCol[i * 3 + 2] = rhC.b * tw;
    }
    sparkGeo.attributes.position.needsUpdate = true; sparkGeo.attributes.color.needsUpdate = true;
  }

  // ---------- 실사 모델 ----------
  S.want(KP, () => S.model('kopi', { h: 0.76, ry: Math.PI / 2, rough: 0.6 }, (geo, mat) => {
    const p = geo.attributes.position; let top = 0, seat = 0, sz = 0, sn = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 0.2 && y > top) top = y; if (Math.abs(z) > 0.3 && y < 0.6 && y > seat) seat = y; }
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (z < -0.25 && y > seat - 0.03 && y < 0.6) { sz += z; sn++; } }
    if (top > 0.6 && top < 0.9) setTop(top); if (seat > 0.35 && seat < 0.6) KP_SEAT = seat; if (sn) KP_STOOL = Math.min(0.55, Math.max(0.3, -sz / sn));
    placeChope(); S.real(geo, lit(mat, 0.12), base(KP), kopiCode);
  }), 70);
  S.want(IC, () => S.model('icecart', { h: 2.3, rough: 0.6 }, (geo, mat) => S.real(geo, lit(mat, 0.14), base(IC), iceCode)), 70);
  S.want(DR, () => S.model('dragon', { x: 5.5, ry: Math.PI / 2, rough: 0.6, side: true }, (geo, mat) => S.real(geo, lit(mat, 0.14), base(DR), dragonCode)), 75);
  S.want(OT, () => S.model('otter', { l: 1.05, rough: 0.7 }, (geo, mat) => { lit(mat, 0.22); for (const q of OTTERS) { q.g.clear(); q.g.add(noPick(new T.Mesh(geo, mat))); } }), 80);

  function update(t, dt) {
    S.tick(t);
    kopiTick(t); iceTick(); tilesTick(dt); tehTick(t); otterTick(t); dragonTick(t); stonesTick(t); batikTick(t); rhapsodyTick();
  }
  function dispose() { canopies.forEach((c, i) => { c.m.emissiveIntensity = rhBase[i]; }); S.dispose(); }
  return { group, spots: SP, update, pickables: S.pickables, camera: S.camera, get viewing() { return S.view.on; }, dispose };
}
