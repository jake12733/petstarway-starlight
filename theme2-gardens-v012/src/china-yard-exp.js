// 테마5 중국 명소 성곽 · 체험 아홉 가지 china-yard-exp.js (2026-12-26, 김민찬 대표 지시 "테마 4~8까지 한 테마씩 체험요소 알아서 정해서 적용")
// 이미 있는 노란 리본 추모나무 · 연꽃 등 · 물에 녹는 편지(china-exp.js)와 겹치지 않게, 중국 공원 · 골목에서 아이와 함께하던 놀이 · 소리 · 물건으로 골랐음.
// 천안문 광장(정치 민감) · 향 피우는 곳 근처에는 두지 않음. 불 · 태우기 · 날려 보내기 없음(연줄은 늘 매여 있음). 고정 글에 숫자 4 없음. 점수 · 순위 없음.
//   A. 제기차기(毽子)        가운데 길 동쪽(천안문 뒤). 누르면 제기가 톡톡 몇 번 튀어 오름
//   B. 물 붓글씨(地书)       가운데 길 서쪽. 바닥에 물로 念 · 安 · 爱 … 한 글자를 쓰고, 천천히 말라 사라짐
//   C. 돌탁자 차 한 잔(功夫茶) 이화원 남쪽 잔디. 앉으면 호수 너머 자금성을 보며 차를 따름(아이 몫 잔은 하루 세 잔까지 남음)
//   D. 설탕 그림(糖画)        이화원 남쪽 잔디 동쪽. 바퀴를 돌리면 멈춘 칸의 그림을 금빛 설탕으로 그려 꽂아 둠(하루 세 개까지)
//   E. 공죽(空竹)            자금성 서북 마당. 누르면 윙윙 돌다 높이 던졌다 받음
//   F. 편종(编钟)            천단 남쪽. 옛 민요 모리화(茉莉花) 한 소절
//   G. 제비 연(沙燕风筝)      자금성 북쪽 마당 서쪽. 늘 떠 있고, 누르면 높이 오름
//   H. 새장 화미새(画眉鸟笼)   자금성 북쪽 마당 동쪽. 누르면 새가 노래함
//   I. 까치 다리(鹊桥)        매시 35분부터 3분, 까치 떼가 쿤밍호 위에 다리를 놓았다 흩어짐(시작하면 알림)
// 실사: Tripo 사진 → 3D 모델(assets/cn-yard-exp/cy-*-v1.glb). 가까이 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t5-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme5-china.js): 입장 6초 뒤 createChinaYardExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, onDone })
//   → 매 프레임 CY.update(t, dt), 카메라 CY.camera(camera)(앉았을 때만 true), 누르기 CY.pickables(onPick 있음), 충돌 cnYardBlocks() 원 [x, z, r].
import { load, save, canvasTex, radialTex, sfx } from './exp-kit.js?v=20261222s1';
import { createStage, noPick, hourly, playNotes } from './exp-stage.js?v=20261226px1';

export const CN_YARD_SPOTS = {
  jianzi: { x: 10.6, z: 15.5, ry: -Math.PI / 2 }, // 가운데 길 동쪽, 천안문 뒤(가로등 (7.6, 18) 남쪽). 앞이 서쪽(길 가운데)
  calli: { x: -11, z: 15.2, ry: Math.PI / 2 }, // 가운데 길 서쪽(병마용 난간 x -12 앞). 글씨는 앞쪽 1.9m 바닥에 세 칸
  tea: { x: 15.5, z: 18.2, ry: 0 }, // 이화원 남쪽 잔디. 남쪽 의자에 앉으면 북쪽(호수 · 자금성)을 봄
  sugar: { x: 28.2, z: 19.2, ry: -Math.PI / 2 }, // 이화원 남쪽 잔디 동쪽. 앞이 서쪽(가운데 길)
  diabolo: { x: -26, z: -25.5, ry: Math.PI / 2 }, // 자금성 서북 마당. 앞이 동쪽
  bells: { x: -29.5, z: -45, ry: Math.PI / 2 }, // 천단 남쪽(기년전 둘레 z -51 밖). 앞이 동쪽
  kite: { x: -24.5, z: -90.5, ry: 0 }, // 자금성 북쪽 마당 서쪽(전각 뒷벽 z -81 에서 9m 떨어져 카메라가 전각에 묻히지 않게). 연은 북서쪽 하늘
  cage: { x: 26, z: -89, ry: 0 }, // 자금성 북쪽 마당 동쪽(용 꼬리 x 16 과 바위 무리를 피함)
};
export const CN_YARD_MAP = [
  { id: 'jianzi', icon: '🪶', label: ['제기차기', 'Jianzi kick', '毽子けり', '踢毽子', '踢毽子'] },
  { id: 'calli', icon: '🖌️', label: ['물 붓글씨', 'Water calligraphy', '地面の水書道', '地书', '地書'] },
  { id: 'tea', icon: '🍵', label: ['돌탁자 차 한 잔', 'Tea at the stone table', '石卓でお茶', '石桌品茶', '石桌品茶'] },
  { id: 'sugar', icon: '🍭', label: ['설탕 그림', 'Sugar painting', '飴細工(糖画)', '糖画', '糖畫'] },
  { id: 'diabolo', icon: '🪀', label: ['공죽', 'Chinese yo-yo', '空竹', '抖空竹', '抖空竹'] },
  { id: 'bells', icon: '🔔', label: ['편종', 'Bronze chime bells', '編鐘', '编钟', '編鐘'] },
  { id: 'kite', icon: '🪁', label: ['제비 연', 'Swallow kite', '燕の凧', '沙燕风筝', '沙燕風箏'] },
  { id: 'cage', icon: '🐦', label: ['새장 화미새', 'Songbird cage', '画眉の鳥かご', '画眉鸟笼', '畫眉鳥籠'] },
].map((e) => ({ ...e, x: CN_YARD_SPOTS[e.id].x, z: CN_YARD_SPOTS[e.id].z, ry: CN_YARD_SPOTS[e.id].ry }));
// 사람 막기: 원 [x, z, r] (테마 circ() 에 그대로 넣음)
export function cnYardBlocks(S = CN_YARD_SPOTS) {
  const at = (s, lx, lz) => { const c = Math.cos(s.ry), n = Math.sin(s.ry); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };
  return [
    [S.jianzi.x, S.jianzi.z, 0.34], [S.calli.x, S.calli.z, 0.4], [S.tea.x, S.tea.z, 1.2],
    [...at(S.sugar, -0.5, 0), 0.6], [...at(S.sugar, 0.5, 0), 0.6], [S.diabolo.x, S.diabolo.z, 0.42],
    [...at(S.bells, -0.8, 0), 0.38], [...at(S.bells, 0, 0), 0.38], [...at(S.bells, 0.8, 0), 0.38], [S.kite.x, S.kite.z, 0.3], [S.cage.x, S.cage.z, 0.4],
  ];
}

const TXT = {
  jianzi: {
    kick: ['🪶 제기를 톡톡 차 올렸어요. 중국 공원에서는 여럿이 둥글게 서서 제기를 주고받아요. 깃털만 보면 폴짝 뛰던 아이가 생각나요.', '🪶 Tap, tap! You keep the jianzi shuttlecock bouncing. In Chinese parks people stand in a circle and pass it around. It brings back how your little one leapt at anything with feathers.'],
    again: ['🪶 톡, 톡, 톡. 제기가 하늘로 가볍게 튀어 올라요.', '🪶 Tap, tap, tap. The jianzi bounces lightly into the air.'],
  },
  calli: {
    write: ["🖌️ 물붓으로 바닥에 '{ch}'({mean}) 자를 썼어요. 물 글씨는 천천히 말라 사라지지만, 쓰는 동안의 마음은 남아요.", "🖌️ You write '{ch}' ({mean}) on the stones with a water brush. Water calligraphy slowly dries away, but the feeling you wrote it with stays."],
  },
  tea: {
    sit: ['🍵 돌탁자에 앉아 차를 따랐어요. 맞은편 잔에도 아이 몫으로 한 잔. 호수 너머 자금성 지붕이 은은하게 빛나요. 걸으면 일어나요.', '🍵 You sit at the stone table and pour tea, with a cup across the table for your little one. Beyond the lake the Forbidden City roofs softly glow. Walk to get up.'],
    more: ['🍵 아이 잔에 차를 한 잔 더 따랐어요. 따뜻한 김이 천천히 올라가요.', '🍵 You pour another cup for your little one. Warm steam rises slowly.'],
    full: ['🍵 오늘은 아이 찻잔이 모두 찼어요. 앉아서 천천히 호수를 바라봐요.', "🍵 Your little one's cups are all full today. Sit a while and watch the lake."],
    off: ['돌탁자에서 일어나기', 'Get up from the table'],
  },
  sugar: {
    draw: ["🍭 바퀴가 '{what}' 칸에 멈췄어요. 녹인 설탕으로 금빛 {what} 그림을 그려 수레에 꽂아 두었어요. 오늘 하루 그대로 있어요.", '🍭 The wheel stops on the {what}. A golden {what} is drawn in melted sugar and set on the cart. It stays there all day.'],
    full: ['🍭 오늘은 설탕 그림 꽂이가 가득 찼어요. 내일 또 바퀴를 돌리러 와 주세요.', '🍭 The sugar painting rack is full today. Come spin the wheel again tomorrow.'],
  },
  diabolo: {
    spin: ['🪀 공죽을 돌렸어요. 윙윙 바람 소리를 내며 높이 날았다가 줄 위로 돌아와요. 베이징 공원의 아침마다 들리던 소리예요.', '🪀 You spin the Chinese yo-yo. Humming, it flies high and lands back on the string, the sound of every morning in Beijing parks.'],
  },
  bells: {
    play: ["🔔 편종으로 옛 민요 '모리화(茉莉花)'를 울렸어요. 맑은 청동 소리가 천단 하늘로 퍼져요.", "🔔 You ring the old folk song 'Mo Li Hua (Jasmine Flower)' on the bronze chime bells. Clear bronze tones drift over the Temple of Heaven."],
    muted: ["🔕 편종을 울렸어요. 지금은 음소거 중이라 종만 반짝여요. 오른쪽 위 음소거를 풀면 '모리화(茉莉花)' 가락이 들려요.", "🔕 You ring the chime bells. Sound is muted, so only the bells shimmer. Turn sound on at the top right to hear 'Mo Li Hua (Jasmine Flower)'."],
  },
  kite: {
    up: ['🪁 제비 연을 높이 띄웠어요. 중국에서는 봄 청명 무렵 연을 날리며 그리운 이를 생각했대요. 연줄은 꼭 잡고 있어요.', '🪁 You send the swallow kite soaring. In China people fly kites around Qingming in spring while thinking of those they miss. The string stays safely in hand.'],
    again: ['🪁 바람을 타고 연이 다시 높이 올라가요.', '🪁 The kite rides the wind up high again.'],
  },
  cage: {
    sing: ['🐦 새장 속 화미새가 맑게 노래해요. 옛 베이징 어르신들은 아침마다 새장을 들고 공원에 나와 새소리를 들려주었대요. 아이와 걷던 아침 산책길이 생각나요.', '🐦 The hwamei songbird sings clearly in its cage. Old Beijingers carried their birdcages to the park every morning to share the song. It brings back morning walks with your little one.'],
    muted: ['🐦 화미새가 고개를 갸웃거리며 노래해요. 지금은 음소거 중이에요. 오른쪽 위 음소거를 풀면 새소리가 들려요.', '🐦 The songbird tilts its head and sings. Sound is muted. Turn sound on at the top right to hear it.'],
  },
  magpie: {
    start: ['🐦 까치들이 날아와 쿤밍호 위에 다리를 놓았어요(鹊桥). 견우와 직녀가 해마다 칠석날 이 다리에서 다시 만난대요. 언젠가 아이와도 꼭 다시 만나요.', '🐦 Magpies gather into a bridge over Kunming Lake, the Magpie Bridge. Every year on Qixi the Cowherd and the Weaver Girl meet again on it. One day you will meet your little one again too.'],
  },
};
const CALLI = [
  { ch: '念', m: ['그리워할 념', 'to miss'] }, { ch: '安', m: ['편안할 안', 'peace'] }, { ch: '爱', m: ['사랑 애', 'love'] }, { ch: '伴', m: ['곁에 있을 반', 'companion'] },
  { ch: '暖', m: ['따뜻할 난', 'warmth'] }, { ch: '乐', m: ['즐거울 락', 'joy'] }, { ch: '梦', m: ['꿈 몽', 'dream'] }, { ch: '家', m: ['집 가', 'home'] },
];
const SUGAR = [
  { k: 'dog', n: ['강아지', 'puppy'] }, { k: 'cat', n: ['고양이', 'kitty'] }, { k: 'rabbit', n: ['토끼', 'rabbit'] }, { k: 'fish', n: ['물고기', 'fish'] },
  { k: 'bird', n: ['새', 'bird'] }, { k: 'flower', n: ['꽃', 'flower'] }, { k: 'dragon', n: ['용', 'dragon'] }, { k: 'moon', n: ['달', 'moon'] },
];
// 모리화(茉莉花): 청나라 때부터 부르던 민요(저작권 없음). [MIDI 음, 박]
const MOLIHUA = [[76, 1], [76, 0.5], [79, 0.5], [81, 0.5], [84, 0.5], [84, 0.5], [81, 0.5], [79, 1], [79, 0.5], [81, 0.5], [79, 2], [76, 1], [76, 0.5], [79, 0.5], [81, 0.5], [84, 0.5], [84, 0.5], [81, 0.5], [79, 1], [79, 0.5], [81, 0.5], [79, 2], [79, 1], [79, 1], [79, 1], [76, 0.5], [79, 0.5], [81, 1], [81, 1], [79, 2], [76, 1], [74, 0.5], [76, 0.5], [79, 1], [76, 0.5], [74, 0.5], [72, 1], [72, 0.5], [74, 0.5], [72, 2]].map(([m, b]) => [m, b * 0.34]);
const BIRDSONG = [[93, 0.09], [96, 0.09], [98, 0.09], [96, 0.16], [0, 0.12], [100, 0.08], [98, 0.08], [100, 0.08], [101, 0.22], [0, 0.2], [96, 0.09], [93, 0.09], [96, 0.26], [0, 0.3], [98, 0.08], [100, 0.08], [98, 0.08], [96, 0.3]];
const HUM = [[67, 0.6], [69, 0.5], [71, 0.5], [69, 0.8]];

function sugarShape(g, k) {
  const P = (f) => { g.beginPath(); f(); g.stroke(); };
  if (k === 'dog') { P(() => g.arc(128, 140, 58, 0, 6.283)); P(() => g.ellipse(72, 118, 20, 44, 0.35, 0, 6.283)); P(() => g.ellipse(184, 118, 20, 44, -0.35, 0, 6.283)); P(() => g.arc(106, 130, 5, 0, 6.283)); P(() => g.arc(150, 130, 5, 0, 6.283)); P(() => g.ellipse(128, 156, 12, 9, 0, 0, 6.283)); P(() => { g.moveTo(128, 165); g.quadraticCurveTo(116, 182, 104, 172); g.moveTo(128, 165); g.quadraticCurveTo(140, 182, 152, 172); }); }
  else if (k === 'cat') { P(() => g.arc(128, 146, 58, 0, 6.283)); P(() => { g.moveTo(80, 112); g.lineTo(84, 52); g.lineTo(118, 92); g.moveTo(176, 112); g.lineTo(172, 52); g.lineTo(138, 92); }); P(() => g.arc(106, 138, 5, 0, 6.283)); P(() => g.arc(150, 138, 5, 0, 6.283)); for (const s of [-1, 1]) P(() => { g.moveTo(128 + s * 18, 160); g.lineTo(128 + s * 64, 150); g.moveTo(128 + s * 18, 166); g.lineTo(128 + s * 64, 172); }); }
  else if (k === 'rabbit') { P(() => g.arc(128, 160, 52, 0, 6.283)); P(() => g.ellipse(104, 68, 16, 46, -0.12, 0, 6.283)); P(() => g.ellipse(152, 68, 16, 46, 0.12, 0, 6.283)); P(() => g.arc(110, 152, 5, 0, 6.283)); P(() => g.arc(146, 152, 5, 0, 6.283)); P(() => { g.moveTo(128, 170); g.lineTo(120, 180); g.moveTo(128, 170); g.lineTo(136, 180); }); }
  else if (k === 'fish') { P(() => g.ellipse(118, 128, 66, 38, 0, 0, 6.283)); P(() => { g.moveTo(182, 128); g.lineTo(226, 92); g.lineTo(226, 164); g.closePath(); }); P(() => g.arc(86, 118, 6, 0, 6.283)); P(() => { g.moveTo(120, 96); g.quadraticCurveTo(108, 128, 120, 160); }); }
  else if (k === 'bird') { P(() => g.ellipse(132, 140, 56, 36, -0.15, 0, 6.283)); P(() => g.arc(76, 112, 24, 0, 6.283)); P(() => { g.moveTo(54, 110); g.lineTo(32, 118); g.lineTo(54, 120); }); P(() => { g.moveTo(112, 128); g.quadraticCurveTo(150, 84, 196, 104); g.quadraticCurveTo(160, 132, 112, 128); }); P(() => { g.moveTo(184, 148); g.lineTo(228, 166); g.moveTo(184, 154); g.lineTo(222, 184); }); P(() => g.arc(72, 108, 4, 0, 6.283)); }
  else if (k === 'flower') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; P(() => g.arc(128 + Math.cos(a) * 46, 116 + Math.sin(a) * 46, 30, 0, 6.283)); } P(() => g.arc(128, 116, 18, 0, 6.283)); P(() => { g.moveTo(128, 164); g.quadraticCurveTo(120, 206, 132, 236); }); }
  else if (k === 'dragon') { P(() => { g.moveTo(54, 74); g.bezierCurveTo(140, 30, 60, 150, 140, 136); g.bezierCurveTo(210, 124, 190, 220, 120, 214); }); P(() => g.arc(48, 76, 16, 0, 6.283)); P(() => { g.moveTo(42, 60); g.lineTo(32, 40); g.moveTo(56, 60); g.lineTo(62, 38); }); for (const [x, y] of [[96, 62], [104, 100], [128, 132], [172, 140], [186, 176], [160, 206]]) P(() => { g.moveTo(x, y); g.lineTo(x + 8, y - 14); }); }
  else if (k === 'moon') { P(() => { g.arc(124, 128, 78, 0.6, 5.68); g.arc(156, 128, 62, 5.1, 1.18, true); }); P(() => { for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 22; g[i ? 'lineTo' : 'moveTo'](196 + Math.cos(a) * r, 70 + Math.sin(a) * r); } }); }
}
function sugarDraw(g, k, u = 1) {
  g.clearRect(0, 0, 256, 256); g.save(); g.beginPath(); g.rect(0, 0, 256, 256 * u); g.clip(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, c] of [[12, 'rgba(140,76,10,0.95)'], [7, 'rgba(242,186,64,1)'], [2.4, 'rgba(255,242,196,0.95)']]) { g.lineWidth = w; g.strokeStyle = c; sugarShape(g, k); }
  g.restore();
}
function swallowKite(g, w, h) {
  g.clearRect(0, 0, w, h); g.lineJoin = 'round';
  const wing = (s) => { g.beginPath(); g.moveTo(128, 92); g.bezierCurveTo(128 + s * 40, 52, 128 + s * 104, 52, 128 + s * 124, 84); g.bezierCurveTo(128 + s * 96, 104, 128 + s * 60, 126, 128 + s * 20, 150); g.closePath(); };
  for (const s of [-1, 1]) { wing(s); g.fillStyle = '#f7f3ea'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1b1b1b'; g.stroke(); g.fillStyle = '#2f6fb3'; g.beginPath(); g.ellipse(128 + s * 74, 82, 18, 9, s * -0.3, 0, 6.283); g.fill(); g.fillStyle = '#c8402e'; g.beginPath(); g.arc(128 + s * 44, 104, 8, 0, 6.283); g.fill(); }
  g.beginPath(); g.moveTo(128, 46); g.bezierCurveTo(150, 52, 152, 110, 138, 168); g.lineTo(162, 236); g.lineTo(128, 196); g.lineTo(94, 236); g.lineTo(118, 168); g.bezierCurveTo(104, 110, 106, 52, 128, 46); g.closePath(); g.fillStyle = '#f7f3ea'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1b1b1b'; g.stroke();
  g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(128, 66, 15, 0, 6.283); g.fill(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 6, 64, 4, 0, 6.283); g.fill(); }
  g.fillStyle = '#c8402e'; g.beginPath(); g.moveTo(128, 120); g.bezierCurveTo(112, 104, 104, 128, 128, 144); g.bezierCurveTo(152, 128, 144, 104, 128, 120); g.fill();
}

export function createChinaYardExperiences(o) {
  const S = createStage(o, { name: 'china-yard-exp', TXT, SPOTS: CN_YARD_SPOTS, dir: 'cn-yard-exp', prefix: 'cy-' });
  const { T, group, SP, V, M4, base, local } = S, R = Math.random;
  const v3 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const wood = S.std(0x7a5232, 0.75), darkWood = S.std(0x4a2f1c, 0.7), stone = S.std(0x8d9096, 0.92), gold = S.std(0xd9a441, 0.35, { metalness: 0.6 }), lacquer = S.std(0x8c2a22, 0.45);
  const lineBetween = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); v3.copy(b).sub(a); const L = v3.length() || 1e-3; m.quaternion.setFromUnitVectors(up, v3.multiplyScalar(1 / L)); m.scale.set(1, L, 1); };

  // ---------- A. 제기차기 ----------
  const JZ = SP.jianzi;
  const featherTex = (c1, c2) => canvasTex(T, 64, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2, h); g.bezierCurveTo(w * 0.04, h * 0.7, w * 0.1, h * 0.12, w / 2, 0); g.bezierCurveTo(w * 0.9, h * 0.12, w * 0.96, h * 0.7, w / 2, h); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 6); g.stroke(); });
  const JZ_COL = [['#c9302c', '#f6d36b'], ['#2f7d8c', '#e8f4f2'], ['#f2f2f2', '#d24d57']];
  const makeJz = (i, glow) => {
    const g = new T.Group(), [c1, c2] = JZ_COL[i % JZ_COL.length], tex = featherTex(c1, c2);
    const m = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.8 });
    if (glow) { m.emissive = new T.Color(0xffffff); m.emissiveMap = tex; m.emissiveIntensity = 0.4; }
    for (let k = 0; k < 3; k++) { const q = new T.Group(); q.rotation.y = (k * Math.PI) / 3; const p = noPick(new T.Mesh(new T.PlaneGeometry(0.07, 0.15), m)); p.position.y = 0.085; q.add(p); g.add(q); }
    g.add(noPick(new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.012, 14), gold)));
    return g;
  };
  S.add(S.mesh(new T.CylinderGeometry(0.2, 0.22, 0.45, 16), wood, base(JZ).multiply(M4(0, 0.225, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.23, 0.23, 0.03, 16), darkWood, base(JZ).multiply(M4(0, 0.46, 0))), false);
  for (let i = 0; i < 2; i++) { const j = makeJz(i + 1, false); j.position.copy(local(JZ, -0.08 + i * 0.16, 0.48, 0.03 * i)); j.rotation.set(0.3 * (i ? 1 : -1), i * 1.3, 0.35 * (i ? -1 : 1)); S.add(j, false); }
  const jz = makeJz(0, true); jz.scale.setScalar(1.8); jz.visible = false; group.add(jz);
  S.blob(JZ, 0.3);
  let jzHops = [], jzT = -99, jzDur = 0, jzLast = -1, jzKicks = 0;
  S.pick(S.hitBox(JZ, 0.7, 1.0, 0.7), 'jianzi', () => {
    if (S.quiet('jianzi', 700) || jz.visible) return true;
    const n = 5 + Math.floor(R() * 3), pts = [local(JZ, 0, 0.5, 0)];
    for (let i = 0; i < n; i++) pts.push(local(JZ, (R() - 0.5) * 0.6, 0.35, 0.6 + R() * 0.5));
    pts.push(local(JZ, 0, 0.5, 0));
    jzHops = pts; jzT = S.clock; jzDur = (n + 1) * 0.62; jzLast = -1; jz.visible = true;
    S.say(S.tx('jianzi', jzKicks++ ? 'again' : 'kick'));
    S.later(jzDur * 1000 + 300, () => S.done('jianzi'));
    return true;
  });
  function jianziTick() {
    if (!jz.visible) return;
    const e = S.clock - jzT, hd = jzDur / (jzHops.length - 1), i = Math.min(jzHops.length - 2, Math.floor(e / hd)), u = Math.min(1, (e - i * hd) / hd);
    if (i !== jzLast) { jzLast = i; if (i > 0) sfx('clack', { vol: 0.05, f0: 520 }); }
    const a = jzHops[i], b = jzHops[i + 1], hgt = i === 0 || i === jzHops.length - 2 ? 0.9 : 1.45 + (i % 2) * 0.35;
    jz.position.lerpVectors(a, b, u); jz.position.y += Math.sin(Math.PI * u) * hgt;
    jz.rotation.set(Math.sin(e * 7) * 0.22, e * 2.6, Math.cos(e * 6) * 0.18);
    if (e >= jzDur) { jz.visible = false; jzLast = -1; }
  }

  // ---------- B. 물 붓글씨 ----------
  const CA = SP.calli;
  S.add(S.mesh(new T.CylinderGeometry(0.2, 0.17, 0.36, 18, 1, true), S.std(0x6d4c32, 0.7, { side: T.DoubleSide }), base(CA).multiply(M4(0, 0.18, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.17, 0.17, 0.02, 18), S.std(0x4b3a2a, 0.8), base(CA).multiply(M4(0, 0.01, 0))), false);
  S.add(S.mesh(new T.CircleGeometry(0.185, 18).rotateX(-Math.PI / 2), S.std(0x2b3f4d, 0.12, { metalness: 0.2 }), base(CA).multiply(M4(0, 0.3, 0))), false);
  for (const y of [0.06, 0.3]) S.add(S.mesh(new T.TorusGeometry(0.195, 0.012, 6, 20).rotateX(Math.PI / 2), S.std(0x2a2a2a, 0.5, { metalness: 0.5 }), base(CA).multiply(M4(0, y, 0))), false);
  { const b = new T.Group(); b.add(S.mesh(new T.CylinderGeometry(0.014, 0.016, 1.3, 8), S.std(0xc9a26b, 0.6), M4(0, 0.65, 0)), S.mesh(new T.CylinderGeometry(0.036, 0.012, 0.16, 10), S.std(0xe8e2d4, 0.9), M4(0, 0.02, 0))); b.applyMatrix4(base(CA).multiply(M4(0.05, 0.16, 0.02, 0.32, 0, -0.2))); S.add(b, false); }
  S.blob(CA, 0.32);
  const CALLI_FONT = '"STKaiti","KaiTi","Kaiti SC","Kaiti TC","BiauKai","DFKai-SB","Noto Serif SC","Noto Serif CJK SC","Songti SC","SimSun",serif';
  const wet = [0, 1, 2].map(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const m = noPick(new T.Mesh(new T.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })));
    m.renderOrder = 2; m.visible = false; group.add(m); return { m, c, tex, t0: -99, ch: '', full: false };
  });
  const drawCh = (w, u) => { const g = w.c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.save(); g.beginPath(); g.rect(0, 0, 256, 256 * u); g.clip(); g.fillStyle = 'rgba(14,20,26,0.95)'; g.font = `196px ${CALLI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.ch, 128, 138); g.restore(); w.tex.needsUpdate = true; };
  let wetI = 0, calliN = load('psw-t5-calli', 0) | 0;
  S.pick(S.hitBox(CA, 0.8, 1.2, 0.8), 'calli', () => {
    if (S.quiet('calli', 1600)) return true;
    const k = wetI++ % wet.length, w = wet[k], c = CALLI[calliN++ % CALLI.length]; save('psw-t5-calli', calliN);
    w.ch = c.ch; w.t0 = S.clock; w.full = false; w.m.visible = true; w.m.material.opacity = 0.66; drawCh(w, 0);
    w.m.position.copy(local(CA, (k - 1) * 1.3, 0.045, 1.9)); w.m.rotation.y = CA.ry;
    sfx('plop', { vol: 0.03 });
    S.say(S.tx('calli', 'write', { ch: c.ch, mean: c.m[S.L() ? 1 : 0] }));
    S.later(2200, () => S.done('calli'));
    return true;
  });
  function calliTick() {
    for (const w of wet) {
      if (!w.m.visible) continue;
      const e = S.clock - w.t0;
      if (e < 1.6) drawCh(w, e / 1.6); else if (!w.full) { drawCh(w, 1); w.full = true; }
      w.m.material.opacity = e < 10 ? 0.66 : Math.max(0, 0.66 * (1 - (e - 10) / 50));
      if (e > 60) w.m.visible = false;
    }
  }

  // ---------- C. 돌탁자 차 한 잔 ----------
  const TE = SP.tea; let TOP = 0.78;
  const teaCode = S.body(S.mesh(new T.CylinderGeometry(0.55, 0.52, 0.1, 24), stone, base(TE).multiply(M4(0, 0.73, 0))), S.mesh(new T.CylinderGeometry(0.15, 0.22, 0.68, 16), stone, base(TE).multiply(M4(0, 0.34, 0))));
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; teaCode.add(S.mesh(new T.CylinderGeometry(0.17, 0.17, 0.42, 14), stone, base(TE).multiply(M4(Math.sin(a) * 0.88, 0.21, Math.cos(a) * 0.88)))); }
  S.blob(TE, 1.1);
  const clay = S.std(0x6b3526, 0.55), porcelain = S.std(0xf4f1ea, 0.3);
  const potYaw = new T.Group(), potTilt = new T.Group(); potYaw.add(potTilt); group.add(potYaw);
  potTilt.add(S.mesh(new T.SphereGeometry(0.075, 18, 12).scale(1, 0.78, 1), clay, M4(0, 0.058, 0)), S.mesh(new T.CylinderGeometry(0.035, 0.04, 0.02, 14), clay, M4(0, 0.118, 0)), S.mesh(new T.SphereGeometry(0.014, 8, 6), clay, M4(0, 0.136, 0)));
  potTilt.add(S.mesh(new T.CylinderGeometry(0.009, 0.014, 0.09, 8), clay, M4(0, 0.07, 0.09, 0.95, 0, 0)), S.mesh(new T.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), clay, M4(0, 0.06, -0.075, 0, Math.PI / 2, Math.PI / 2)));
  const spoutTip = V(0, 0.105, 0.13);
  const cupGeo = new T.CylinderGeometry(0.032, 0.024, 0.038, 14, 1, true), lqGeo = new T.CylinderGeometry(0.029, 0.023, 0.03, 14), lqMat = S.std(0xb7782f, 0.15, { transparent: true, opacity: 0.92 });
  const steamMat = new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.55, 0.18), transparent: true, depthWrite: false, opacity: 0 });
  const mkCup = (lx, lz) => { const g = new T.Group(); g.add(noPick(new T.Mesh(cupGeo, porcelain.clone()))); g.children[0].material.side = T.DoubleSide; g.children[0].position.y = 0.019; const lq = noPick(new T.Mesh(lqGeo, lqMat)); lq.position.y = 0.016; lq.scale.y = 0.01; g.add(lq); const st = noPick(new T.Sprite(steamMat.clone())); st.scale.setScalar(0.12); st.position.y = 0.08; g.add(st); group.add(g); return { g, lq, st, lx, lz, on: false }; };
  const own = mkCup(0.06, 0.28), petCups = [[-0.16, -0.24], [0, -0.3], [0.16, -0.24]].map(([lx, lz]) => mkCup(lx, lz)), stream = noPick(new T.Mesh(new T.CylinderGeometry(0.004, 0.004, 1, 5), lqMat));
  stream.visible = false; group.add(stream);
  const placeTea = () => { potYaw.position.copy(local(TE, -0.06, TOP, 0)); potYaw.rotation.y = TE.ry; for (const c of [own, ...petCups]) c.g.position.copy(local(TE, c.lx, TOP, c.lz)); };
  placeTea();
  const teaRec = load('psw-t5-tea', {}); let teaN = teaRec.d === S.day ? Math.min(3, teaRec.n || 0) : 0, pourT = -99, pourC = null;
  petCups.forEach((c, i) => { if (i < teaN) { c.lq.scale.y = 1; c.on = true; } });
  const pour = (c) => { pourC = c; pourT = S.clock; sfx('plop', { vol: 0.03 }); };
  S.pick(S.hitBox(TE, 2.0, 1.1, 2.0), 'tea', () => {
    if (S.quiet('tea', 1700)) return true;
    const seated = S.view.on && S.view.kind === 'tea';
    if (!seated) {
      if (S.view.on) S.view.end(true);
      S.view.start({ kind: 'tea', dur: 240, fov: 58, off: TXT.tea.off, at: () => local(TE, 0, 1.12, 0.96), look: () => V(10, 3.2, -40) });
    }
    if (teaN < 3) { const c = petCups[teaN]; teaN++; save('psw-t5-tea', { d: S.day, n: teaN }); pour(c); S.say(S.tx('tea', seated ? 'more' : 'sit')); }
    else { if (!seated) pour(own); S.say(S.tx('tea', seated ? 'full' : 'sit')); }
    return true;
  });
  function teaTick(dt, t) {
    const u = (S.clock - pourT) / 1.7;
    if (pourC && u >= 0 && u <= 1) {
      const c = pourC, dx = c.g.position.x - potYaw.position.x, dz = c.g.position.z - potYaw.position.z, k = Math.sin(Math.PI * Math.min(1, u * 1.15));
      potYaw.rotation.y = Math.atan2(dx, dz); potTilt.rotation.x = k * 0.85; potYaw.position.y = c.g.position.y + k * 0.06;
      const tip = potTilt.localToWorld(spoutTip.clone()), cupTop = V(c.g.position.x, c.g.position.y + 0.04, c.g.position.z);
      stream.visible = k > 0.55; if (stream.visible) lineBetween(stream, cupTop, tip);
      c.lq.scale.y = Math.max(c.lq.scale.y, Math.min(1, Math.max(0.01, (u - 0.25) / 0.6))); c.on = true;
    } else if (pourC) { pourC = null; stream.visible = false; potTilt.rotation.x = 0; potYaw.position.y = local(TE, 0, TOP, 0).y; }
    for (const [i, c] of [own, ...petCups].entries()) { c.st.material.opacity = c.on ? 0.16 + Math.sin(t * 1.3 + i) * 0.06 : 0; c.st.position.y = 0.08 + ((t * 0.05 + i * 0.3) % 0.12); }
  }

  // ---------- D. 설탕 그림 ----------
  const SU = SP.sugar; let SU_TOP = 0.95;
  const suCode = S.body(
    S.mesh(new T.BoxGeometry(1.25, 0.42, 0.62), wood, base(SU).multiply(M4(0, 0.7, 0))),
    S.mesh(new T.BoxGeometry(1.3, 0.04, 0.66), S.std(0xece9e2, 0.25), base(SU).multiply(M4(0, 0.93, 0))),
    S.mesh(new T.TorusGeometry(0.3, 0.03, 6, 20), darkWood, base(SU).multiply(M4(0.35, 0.32, 0.34))),
    S.mesh(new T.TorusGeometry(0.3, 0.03, 6, 20), darkWood, base(SU).multiply(M4(0.35, 0.32, -0.34))),
  );
  S.blob(SU, 0.9);
  const sectors = SUGAR.length, wheelTex = canvasTex(T, 512, 512, (g, w) => {
    const r = w / 2; g.clearRect(0, 0, w, w);
    for (let i = 0; i < sectors; i++) { const a0 = (i / sectors) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / sectors) * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(r, r); g.arc(r, r, r - 6, a0, a1); g.closePath(); g.fillStyle = i % 2 ? '#f3e3c3' : '#e9cf9c'; g.fill(); g.strokeStyle = '#7a4a1c'; g.lineWidth = 4; g.stroke(); const am = (a0 + a1) / 2, c = document.createElement('canvas'); c.width = c.height = 256; sugarDraw(c.getContext('2d'), SUGAR[i].k); g.save(); g.translate(r + Math.cos(am) * r * 0.62, r + Math.sin(am) * r * 0.62); g.rotate(am + Math.PI / 2); g.drawImage(c, -46, -46, 92, 92); g.restore(); }
    g.beginPath(); g.arc(r, r, r - 4, 0, 6.283); g.lineWidth = 8; g.strokeStyle = '#5a3412'; g.stroke();
  });
  const wheel = new T.Group(); group.add(wheel);
  wheel.add(noPick(new T.Mesh(new T.CircleGeometry(0.3, 40), new T.MeshStandardMaterial({ map: wheelTex, roughness: 0.6, emissive: 0xffffff, emissiveMap: wheelTex, emissiveIntensity: 0.18 }))));
  const pointer = new T.Group(); wheel.add(pointer);
  pointer.add(S.mesh(new T.BoxGeometry(0.03, 0.24, 0.01), gold, M4(0, 0.1, 0.012)), S.mesh(new T.ConeGeometry(0.03, 0.06, 3), gold, M4(0, 0.24, 0.012)), S.mesh(new T.CylinderGeometry(0.022, 0.022, 0.02, 12).rotateX(Math.PI / 2), darkWood, M4(0, 0, 0.012)));
  const holder = S.mesh(new T.BoxGeometry(0.42, 0.07, 0.1), darkWood, null); group.add(holder);
  const suMat = () => new T.MeshStandardMaterial({ transparent: true, alphaTest: 0.08, side: T.DoubleSide, roughness: 0.3, metalness: 0.2, emissive: 0xffc860, emissiveIntensity: 0.35 });
  const pops = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const mat = suMat(); mat.map = tex; mat.emissiveMap = tex; const g = new T.Group(); g.add(noPick(new T.Mesh(new T.PlaneGeometry(0.3, 0.3), mat))); g.children[0].position.y = 0.36; g.add(S.mesh(new T.CylinderGeometry(0.005, 0.005, 0.26, 5), S.std(0xe8d8b0, 0.6), M4(0, 0.13, 0))); g.visible = false; group.add(g); return { g, c, tex, k: '', t0: -99 }; });
  const placeSugar = () => {
    wheel.position.copy(local(SU, 0.32, SU_TOP + 0.24, 0.08)); wheel.rotation.set(0, 0, 0); wheel.rotateY(SU.ry); wheel.rotateX(-0.75);
    holder.position.copy(local(SU, -0.36, SU_TOP + 0.035, 0.02)); holder.rotation.y = SU.ry;
    pops.forEach((p, i) => { p.g.position.copy(local(SU, -0.5 + i * 0.14, SU_TOP + 0.06, 0.02)); p.g.rotation.y = SU.ry; });
  };
  placeSugar();
  const suRec = load('psw-t5-sugar', {}); let suList = suRec.d === S.day && Array.isArray(suRec.l) ? suRec.l.slice(0, 3) : [], spinT = -99, spinFrom = 0, spinTo = 0, spinPick = -1;
  suList.forEach((k, i) => { const p = pops[i], it = SUGAR[k]; if (!it) return; p.k = it.k; sugarDraw(p.c.getContext('2d'), it.k); p.tex.needsUpdate = true; p.g.visible = true; p.t0 = -99; });
  S.pick(S.hitBox(SU, 1.5, 1.5, 0.9), 'sugar', () => {
    if (S.quiet('sugar', 600)) return true;
    if (spinPick >= 0) return true;
    if (suList.length >= 3) { S.say(S.tx('sugar', 'full')); return true; }
    spinPick = Math.floor(R() * sectors); spinT = S.clock; spinFrom = pointer.rotation.z;
    const target = -((spinPick + 0.5) / sectors) * Math.PI * 2; let d = target - (spinFrom % (Math.PI * 2)); while (d > -Math.PI * 2 * 3) d -= Math.PI * 2; spinTo = spinFrom + d;
    sfx('clack', { vol: 0.04, f0: 300 });
    return true;
  });
  function sugarTick() {
    if (spinPick >= 0) {
      const u = Math.min(1, (S.clock - spinT) / 2.6), k = 1 - Math.pow(1 - u, 3); pointer.rotation.z = spinFrom + (spinTo - spinFrom) * k;
      if (u >= 1) {
        const it = SUGAR[spinPick], p = pops[suList.length]; suList.push(spinPick); save('psw-t5-sugar', { d: S.day, l: suList });
        p.k = it.k; p.t0 = S.clock; p.g.visible = true; sugarDraw(p.c.getContext('2d'), it.k, 0); p.tex.needsUpdate = true;
        const nm = it.n[S.L() ? 1 : 0]; S.say(S.tx('sugar', 'draw', { what: nm })); S.later(2500, () => S.done('sugar')); spinPick = -1;
      }
    }
    for (const p of pops) if (p.g.visible && p.t0 > 0) { const u = (S.clock - p.t0) / 1.8; sugarDraw(p.c.getContext('2d'), p.k, Math.min(1, u)); p.tex.needsUpdate = true; if (u >= 1) p.t0 = -99; }
  }

  // ---------- E. 공죽 ----------
  const DI = SP.diabolo;
  S.add(S.mesh(new T.BoxGeometry(0.7, 0.05, 0.4), darkWood, base(DI).multiply(M4(0, 0.025, 0))), false);
  const stickL = local(DI, -0.42, 1.12, 0), stickR = local(DI, 0.42, 1.12, 0);
  for (const [s, tip] of [[-1, stickL], [1, stickR]]) {
    const foot = local(DI, s * 0.08, 0.05, 0), st = S.mesh(new T.CylinderGeometry(0.014, 0.018, 1, 8), lacquer, null); lineBetween(st, foot, tip); group.add(st);
    const cap = S.mesh(new T.SphereGeometry(0.025, 8, 6), gold, null); cap.position.copy(tip); group.add(cap);
  }
  const strPts = new Float32Array(17 * 3), strGeo = new T.BufferGeometry(); strGeo.setAttribute('position', new T.BufferAttribute(strPts, 3));
  const strLine = noPick(new T.Line(strGeo, new T.LineBasicMaterial({ color: 0xf2eee6, transparent: true, opacity: 0.85 }))); strLine.frustumCulled = false; group.add(strLine);
  const diab = new T.Group(); group.add(diab);
  { const prof = [[0.006, 0], [0.012, 0.004], [0.05, 0.02], [0.07, 0.055], [0.072, 0.07], [0.064, 0.072]].map(([x, y]) => new T.Vector2(x, y)), cup = new T.LatheGeometry(prof, 20);
    const mr = S.std(0xc23a2e, 0.4, { emissive: 0x401010, emissiveIntensity: 0.6 }), mb = S.std(0x2f5fa8, 0.4, { emissive: 0x101c40, emissiveIntensity: 0.6 });
    const a = noPick(new T.Mesh(cup, mr)), b = noPick(new T.Mesh(cup, mb)); b.rotation.x = Math.PI; diab.add(a, b);
    diab.add(noPick(new T.Mesh(new T.TorusGeometry(0.071, 0.006, 6, 20).rotateX(Math.PI / 2), gold)).translateY(0.07), noPick(new T.Mesh(new T.TorusGeometry(0.071, 0.006, 6, 20).rotateX(Math.PI / 2), gold)).translateY(-0.07)); }
  const diabSpin = new T.Group(); group.add(diabSpin); diabSpin.add(diab);
  const blurDisc = noPick(new T.Mesh(new T.CircleGeometry(0.075, 20), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }))); group.add(blurDisc);
  const DI_FWD = V(Math.sin(DI.ry), 0, Math.cos(DI.ry)), DI_SIDE = V(Math.cos(DI.ry), 0, -Math.sin(DI.ry));
  let diT = -99, diSpin = 0.6, diAng = 0;
  S.pick(S.hitBox(DI, 1.0, 1.4, 0.7), 'diabolo', () => {
    if (S.quiet('diabolo', 800) || S.clock - diT < 5.4) return true;
    diT = S.clock; playNotes(HUM, 'reed', 0.07, 1.3); S.say(S.tx('diabolo', 'spin')); S.later(5600, () => S.done('diabolo'));
    return true;
  });
  function diaboloTick(dt, t) {
    const e = S.clock - diT; let lift = 0, sag = 0.3;
    if (e >= 0 && e < 5.4) {
      diSpin = Math.min(26, diSpin + dt * 30);
      const toss = (a, b) => (e > a && e < b ? Math.sin((Math.PI * (e - a)) / (b - a)) : 0);
      lift = toss(1.1, 2.6) * 3.0 + toss(3.1, 4.4) * 2.2; sag = 0.3 - Math.min(0.12, e * 0.1) + (lift > 0 ? 0.1 : 0);
    } else diSpin = Math.max(0.6, diSpin - dt * 5);
    diAng += diSpin * dt;
    const mid = V((stickL.x + stickR.x) / 2, (stickL.y + stickR.y) / 2 - sag, (stickL.z + stickR.z) / 2);
    for (let i = 0; i <= 16; i++) { const u = i / 16, p = v3.copy(stickL).lerp(stickR, u); p.y -= Math.sin(Math.PI * u) * sag * (lift > 0.05 ? 0.4 : 1); strPts.set([p.x, p.y, p.z], i * 3); }
    strGeo.attributes.position.needsUpdate = true;
    diabSpin.position.copy(mid).addScaledVector(up, 0.07 + lift); diabSpin.rotation.set(0, DI.ry, Math.PI / 2); diab.rotation.y = diAng;
    diabSpin.position.addScaledVector(DI_FWD, lift > 0 ? Math.sin(t * 2) * 0.05 : 0);
    blurDisc.position.copy(diabSpin.position).addScaledVector(DI_SIDE, 0.075); blurDisc.lookAt(blurDisc.position.clone().add(DI_SIDE)); blurDisc.material.opacity = Math.min(0.35, (diSpin - 4) / 40);
  }

  // ---------- F. 편종 ----------
  const BE = SP.bells;
  const beCode = new T.Group(); group.add(beCode); beCode.applyMatrix4(base(BE));
  { const frameM = lacquer; beCode.add(S.mesh(new T.BoxGeometry(2.1, 0.08, 0.1), frameM, M4(0, 1.75, 0)), S.mesh(new T.BoxGeometry(2.1, 0.08, 0.1), frameM, M4(0, 1.2, 0)));
    for (const sx of [-1, 1]) beCode.add(S.mesh(new T.BoxGeometry(0.1, 1.85, 0.1), frameM, M4(sx * 1.0, 0.92, 0)), S.mesh(new T.BoxGeometry(0.16, 0.1, 0.5), frameM, M4(sx * 1.0, 0.05, 0)));
    const bellG = new T.LatheGeometry([[0.0, 0], [0.06, 0.005], [0.075, 0.05], [0.07, 0.15], [0.05, 0.2], [0.012, 0.21]].map(([x, y]) => new T.Vector2(x, y)), 12).translate(0, -0.21, 0), bz = S.std(0x4f6b55, 0.5, { metalness: 0.5 });
    for (let i = 0; i < 7; i++) { const s = 1.25 - i * 0.07; beCode.add(S.mesh(bellG, bz, M4(-0.85 + i * 0.28, 1.7, 0, 0, 0, 0, s * 1.3))); beCode.add(S.mesh(bellG, bz, M4(-0.85 + i * 0.28, 1.14, 0, 0, 0, 0, s * 1.7))); } }
  S.blob(BE, 1.1);
  const bellGlows = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const sp = new T.Sprite(S.glow('255,226,160', 0.9, 0.25)); sp.position.copy(local(BE, -0.75 + i * 0.3, r ? 0.86 : 1.48, 0.08)); sp.scale.setScalar(r ? 0.42 : 0.3); group.add(noPick(sp)); bellGlows.push({ sp, t: -99 }); }
  let bellBusy = -99;
  S.pick(S.hitBox(BE, 2.3, 2.0, 0.8), 'bells', () => {
    if (S.quiet('bells', 900)) return true;
    const dur = MOLIHUA.reduce((a, n) => a + n[1], 0);
    if (S.clock - bellBusy < dur) return true;
    bellBusy = S.clock; const len = playNotes(MOLIHUA, 'bell', 0.2, 1.6); let at = 0;
    for (const [m, d] of MOLIHUA) { if (m > 0) { const idx = Math.max(0, Math.min(11, Math.round(((84 - m) / 12) * 11))); S.later(at * 1000 + 50, () => { bellGlows[idx].t = S.clock; }); } at += d; }
    S.say(S.tx('bells', len ? 'play' : 'muted')); S.later(dur * 1000 + 400, () => S.done('bells'));
    return true;
  });
  function bellsTick() { for (const g of bellGlows) { const e = S.clock - g.t; g.sp.material.opacity = e >= 0 && e < 0.9 ? 0.85 * (1 - e / 0.9) : 0; } }

  // ---------- G. 제비 연 ----------
  const KI = SP.kite, anchor = local(KI, 0, 1.05, 0);
  S.add(S.mesh(new T.CylinderGeometry(0.035, 0.045, 1.05, 8), wood, base(KI).multiply(M4(0, 0.52, 0))), false);
  S.add(S.mesh(new T.TorusGeometry(0.09, 0.02, 6, 16), lacquer, base(KI).multiply(M4(0, 1.0, 0.05))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.06, 0.06, 0.06, 12).rotateX(Math.PI / 2), S.std(0xe9dfc6, 0.8), base(KI).multiply(M4(0, 1.0, 0.05))), false);
  S.blob(KI, 0.25);
  const kiteTex = canvasTex(T, 256, 256, swallowKite), kite = new T.Group(); group.add(kite);
  const kiteMat = new T.MeshStandardMaterial({ map: kiteTex, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: kiteTex, emissiveIntensity: 0.32 });
  kite.add(noPick(new T.Mesh(new T.PlaneGeometry(1.8, 1.8), kiteMat)));
  const tails = [-0.18, 0.18].map((x) => { const m = noPick(new T.Mesh(new T.PlaneGeometry(0.07, 2.6).translate(0, -1.3, 0), S.std(0xc8402e, 0.7, { side: T.DoubleSide, emissive: 0x501008, emissiveIntensity: 0.6 }))); m.position.set(x, -0.75, 0); kite.add(m); return m; });
  const kPts = new Float32Array(25 * 3), kGeo = new T.BufferGeometry(); kGeo.setAttribute('position', new T.BufferAttribute(kPts, 3));
  const kLine = noPick(new T.Line(kGeo, new T.LineBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: 0.6 }))); kLine.frustumCulled = false; group.add(kLine);
  let kiteH = 11, kiteUpT = -999, kiteN = 0;
  S.pick(S.hitBox(KI, 0.8, 1.3, 0.8), 'kite', () => {
    if (S.quiet('kite', 1500)) return true;
    kiteUpT = S.clock; S.say(S.tx('kite', kiteN++ ? 'again' : 'up')); S.later(3500, () => S.done('kite'));
    return true;
  });
  function kiteTick(dt, t) {
    const e = S.clock - kiteUpT, want = e >= 0 && e < 70 ? 21 : 11; kiteH += (want - kiteH) * Math.min(1, dt * (want > kiteH ? 0.6 : 0.15));
    const swoop = e >= 0 && e < 6 ? Math.sin((e / 6) * Math.PI * 2) * 3 : 0;
    const kp = V(anchor.x - 4 + Math.sin(t * 0.5) * 1.4 + swoop, anchor.y + kiteH + Math.sin(t * 0.9) * 0.6, anchor.z - 12 + Math.cos(t * 0.4) * 0.8);
    kite.position.copy(kp); kite.lookAt(anchor.x, anchor.y + kiteH * 0.35, anchor.z + 6); kite.rotateZ(Math.sin(t * 0.8) * 0.12 + swoop * 0.05);
    tails.forEach((m, i) => { m.rotation.x = 0.35 + Math.sin(t * 3 + i) * 0.18; m.rotation.z = Math.sin(t * 2.2 + i * 1.7) * 0.12; });
    const L = kp.distanceTo(anchor), sag = L * 0.08;
    for (let i = 0; i <= 24; i++) { const u = i / 24, p = v3.copy(anchor).lerp(kp, u); p.y -= Math.sin(Math.PI * u) * sag; kPts.set([p.x, p.y, p.z], i * 3); }
    kGeo.attributes.position.needsUpdate = true;
  }

  // ---------- H. 새장 화미새 ----------
  const CG = SP.cage, HOOK = local(CG, 0.55, 1.95, 0);
  S.add(S.mesh(new T.CylinderGeometry(0.035, 0.05, 2.1, 8), darkWood, base(CG).multiply(M4(0, 1.05, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(0.62, 0.04, 0.04), darkWood, base(CG).multiply(M4(0.29, 2.06, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.2, 0.24, 0.05, 12), darkWood, base(CG).multiply(M4(0, 0.025, 0))), false);
  S.blob(CG, 0.3); S.blob(CG, 0.32, 0.55, 0);
  const cageG = new T.Group(); cageG.position.copy(HOOK); cageG.rotation.y = CG.ry; group.add(cageG);
  const barTex = canvasTex(T, 256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#5a3a1e'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); });
  barTex.wrapS = T.RepeatWrapping; barTex.repeat.set(2, 1);
  const cageCode = new T.Group(); cageG.add(cageCode);
  cageCode.add(S.mesh(new T.CylinderGeometry(0.2, 0.2, 0.36, 24, 1, true), new T.MeshStandardMaterial({ map: barTex, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.6 }), M4(0, -0.34, 0)), S.mesh(new T.SphereGeometry(0.2, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ map: barTex, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.6 }), M4(0, -0.16, 0)), S.mesh(new T.CylinderGeometry(0.21, 0.21, 0.03, 24), darkWood, M4(0, -0.52, 0)), S.mesh(new T.TorusGeometry(0.03, 0.006, 6, 12), gold, M4(0, 0.06, 0)));
  const bird = new T.Group(); cageG.add(bird);
  { const br = S.std(0x8a6a3a, 0.8), wh = S.std(0xf2efe6, 0.6);
    bird.add(S.mesh(new T.SphereGeometry(0.035, 10, 8).scale(0.85, 0.85, 1.35), br, M4(0, 0, 0)), S.mesh(new T.SphereGeometry(0.024, 10, 8), br, M4(0, 0.028, 0.035)), S.mesh(new T.ConeGeometry(0.008, 0.024, 6).rotateX(Math.PI / 2), S.std(0xd8b04a, 0.5), M4(0, 0.026, 0.062)));
    for (const s of [-1, 1]) bird.add(S.mesh(new T.SphereGeometry(0.0065, 6, 4), wh, M4(s * 0.017, 0.035, 0.045)));
    bird.add(S.mesh(new T.BoxGeometry(0.03, 0.006, 0.06), br, M4(0, -0.004, -0.06, 0.35))); }
  cageG.add(S.mesh(new T.CylinderGeometry(0.005, 0.005, 0.34, 6).rotateZ(Math.PI / 2), S.std(0xc9a26b, 0.6), M4(0, -0.38, 0)));
  const noteTex = canvasTex(T, 64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffe7b0'; g.font = 'bold 48px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♪', w / 2, h / 2 + 2); });
  const notes = [0, 1, 2].map(() => { const s = noPick(new T.Sprite(new T.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false, opacity: 0 }))); s.scale.setScalar(0.14); group.add(s); return { s, t: -99 }; });
  let birdX = 0, birdTo = 0, birdHopT = 0, singT = -99, singN = 0;
  S.pick(S.hitBox(CG, 1.4, 2.2, 0.9, 0.3, 1.1, 0), 'cage', () => {
    if (S.quiet('cage', 1200) || S.clock - singT < 3) return true;
    singT = S.clock; const len = playNotes(BIRDSONG, 'box', 0.1, 0.7);
    notes.forEach((n, i) => { n.t = S.clock + i * 0.5; });
    S.say(S.tx('cage', len ? 'sing' : 'muted')); S.later(3200, () => S.done('cage')); singN++;
    return true;
  });
  function cageTick(dt, t) {
    cageG.rotation.z = Math.sin(t * 0.9) * 0.02; cageG.rotation.x = Math.sin(t * 0.7 + 1) * 0.015;
    if (S.clock > birdHopT) { birdTo = (R() - 0.5) * 0.2; birdHopT = S.clock + 2 + R() * 3; }
    birdX += (birdTo - birdX) * Math.min(1, dt * 8);
    const singing = S.clock - singT < 3;
    bird.position.set(birdX, -0.355 + Math.abs(Math.sin((birdTo - birdX) * 30)) * 0.02, 0);
    bird.rotation.set(singing ? -0.35 + Math.sin(t * 18) * 0.12 : 0, Math.sin(t * 0.6) * 0.8, 0);
    for (const n of notes) { const e = S.clock - n.t; if (e >= 0 && e < 2) { n.s.material.opacity = Math.sin((e / 2) * Math.PI) * 0.9; n.s.position.copy(HOOK).add(v3.set(Math.sin(e * 3 + n.t) * 0.12, -0.2 + e * 0.35, 0.1)); } else n.s.material.opacity = 0; }
  }

  // ---------- I. 까치 다리 ----------
  const MP_N = 22, magpies = [], BR0 = V(14.2, 4.6, 1.2), BR1 = V(26.6, 4.6, 1.2), BR_H = 3.6;
  const mpCode = () => { const g = new T.Group(), bk = S.std(0x1d2128, 0.6, { side: T.DoubleSide, emissive: 0x30343c, emissiveIntensity: 0.5 }), wh = S.std(0xf0f0ee, 0.6, { emissive: 0x606060, emissiveIntensity: 0.5 }); g.add(noPick(new T.Mesh(new T.SphereGeometry(0.07, 8, 6).scale(0.8, 0.7, 1.6), wh)), noPick(new T.Mesh(new T.PlaneGeometry(0.85, 0.16).rotateX(-Math.PI / 2), bk)), noPick(new T.Mesh(new T.PlaneGeometry(0.06, 0.3).rotateX(-Math.PI / 2).translate(0, 0, -0.24), bk))); return g; };
  for (let i = 0; i < MP_N; i++) {
    const g = new T.Group(); g.add(mpCode()); g.visible = false; g.scale.setScalar(1.18); group.add(g);
    const u = (i + 0.5) / MP_N, slot = v3.copy(BR0).lerp(BR1, u).clone(); slot.y += Math.sin(Math.PI * u) * BR_H; slot.z += (i % 2 ? 0.32 : -0.32);
    const from = V(95 + R() * 20, 26 + R() * 8, -28 + R() * 16), to = V(-70 - R() * 20, 30 + R() * 10, -60 + R() * 20);
    magpies.push({ g, slot, from, to, t0: i * 0.55, t1: 150 + i * 0.35, ph: R() * 6, side: i % 2 ? 1 : -1 });
  }
  const sparkles = []; for (let i = 0; i < 18; i++) { const sp = noPick(new T.Sprite(S.glow('210,225,255', 1, 0.3))); const u = (i + 0.5) / 18; sp.position.copy(BR0).lerp(BR1, u); sp.position.y += Math.sin(Math.PI * u) * BR_H + 0.35; sp.scale.setScalar(0.5); group.add(sp); sparkles.push({ sp, ph: R() * 6 }); }
  const arcPts = []; for (let k = 0; k <= 32; k++) { const u = k / 32, p = BR0.clone().lerp(BR1, u); p.y += Math.sin(Math.PI * u) * BR_H - 0.1; arcPts.push(p); }
  const ribbon = noPick(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arcPts), 64, 0.08, 6, false), new T.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }))); ribbon.visible = false; group.add(ribbon); // 까치가 다 모이면 다리 모양이 은은하게 빛나요
  const bez = (a, c, b, u) => V((1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y, (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * c.z + u * u * b.z);
  let mpTold = -1, mpWas = false; const mq = new T.Quaternion(), mm = new T.Matrix4();
  function magpieTick(t) {
    const now = new Date(), s = hourly(35, 3, now), on = s >= 0;
    if (on && !mpWas && mpTold !== now.getHours()) { mpTold = now.getHours(); S.say(S.tx('magpie', 'start')); }
    mpWas = on;
    if (!on) { for (const q of magpies) q.g.visible = false; for (const p of sparkles) p.sp.material.opacity = 0; ribbon.visible = false; return; }
    let held = 0;
    for (const q of magpies) {
      let p, nx;
      if (s < q.t0) { q.g.visible = false; continue; }
      if (s < q.t0 + 16) { const u = (s - q.t0) / 16, k = u * u * (3 - 2 * u), c = V((q.from.x + q.slot.x) / 2, q.slot.y + 6, (q.from.z + q.slot.z) / 2 + 6); p = bez(q.from, c, q.slot, k); nx = bez(q.from, c, q.slot, Math.min(1, k + 0.02)); }
      else if (s < q.t1) { held++; p = q.slot.clone(); p.y += Math.sin(t * 2.2 + q.ph) * 0.07; nx = p.clone().add(V(q.side, 0, 0)); }
      else { const u = Math.min(1, (s - q.t1) / 22), c = V(q.slot.x - 10, q.slot.y + 8, q.slot.z - 6); p = bez(q.slot, c, q.to, u * u); nx = bez(q.slot, c, q.to, Math.min(1, u * u + 0.02)); if (u >= 1) { q.g.visible = false; continue; } }
      q.g.visible = true; q.g.position.copy(p);
      const dir = v3.copy(nx).sub(p); if (dir.lengthSq() < 1e-8) dir.set(q.side, 0, 0); dir.normalize();
      mm.lookAt(V(0, 0, 0), dir, up); mq.setFromRotationMatrix(mm); q.g.quaternion.copy(mq); q.g.rotateY(Math.PI); q.g.rotateZ(Math.sin(t * 6 + q.ph) * 0.12);
    }
    const sp = held / MP_N; for (const p of sparkles) p.sp.material.opacity = sp * (0.35 + Math.sin(t * 2 + p.ph) * 0.25);
    ribbon.visible = sp > 0; ribbon.material.opacity = sp * 0.32;
  }

  // ---------- 실사 모델 ----------
  S.want(BE, () => S.model('bells', { w: 2.3, rough: 0.5, metal: 0.35 }, (geo, mat) => S.real(geo, mat, base(BE), beCode)), 70);
  S.want(TE, () => S.model('table', { w: 1.95, rough: 0.9 }, (geo, mat) => { const p = geo.attributes.position; let top = 0; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (x * x + z * z < 0.09) top = Math.max(top, p.getY(i)); } if (top > 0.4 && top < 1.2) { TOP = top; placeTea(); } S.real(geo, mat, base(TE), teaCode); }), 70);
  S.want(SU, () => S.model('sugarcart', { w: 1.7, rough: 0.7 }, (geo, mat) => S.real(geo, mat, base(SU), suCode)), 70);
  S.want(CG, () => S.model('cage', { h: 0.62, rough: 0.6 }, (geo, mat) => { cageCode.visible = false; const m = noPick(new T.Mesh(geo, mat)); m.position.y = -0.6; cageG.add(m); }), 70);
  S.want({ x: 20, z: 0 }, () => S.model('magpie', { w: 0.85, ry: Math.PI, mid: true, side: true, rough: 0.7 }, (geo, mat) => { if (mat.map) { mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.5; } for (const q of magpies) { const b = q.g.children[0]; q.g.remove(b); q.g.add(noPick(new T.Mesh(geo, mat))); } }), 999);

  function update(t, dt) {
    S.tick(t);
    jianziTick(); calliTick(); teaTick(dt, t); sugarTick(); diaboloTick(dt, t); bellsTick(); kiteTick(dt, t); cageTick(dt, t); magpieTick(t);
  }
  return { group, spots: SP, update, pickables: S.pickables, camera: S.camera, get viewing() { return S.view.on; }, dispose: S.dispose };
}
