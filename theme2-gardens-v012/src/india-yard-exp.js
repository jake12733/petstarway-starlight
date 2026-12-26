// 테마8 인도 명소 정원 · 체험 아홉 가지 india-yard-exp.js (2026-12-26, 김민찬 대표 지시 "테마 4~8까지 한 테마씩 체험요소 알아서 정해서 적용")
// 이미 있는 차르바그 소 무리(india-cows.js) · 기도 공간(india-puja.js) · 연 날리기 · 계단 우물 디야 · 새 물그릇 · 조용한 벤치(india-landmarks-exp.js)와
// 겹치지 않게, 인도 사람들이 아이와 함께하던 골목 · 마당 · 놀이에서 골랐음. 황금 사원 · 마하보디 · 모스크 · 강가 가트 바로 옆에는 두지 않음(15m 넘게 띄움).
// 불 · 태우기 · 날려 보내기 없음. 고정 글에 숫자 4 없음. 점수 · 순위 없음.
//   A. 차르파이 차이(chai)             대문 동쪽 잔디. 밧줄 침상에 앉으면 광장 너머 타지마할 쪽. 아이 몫 흙잔 하루 세 잔
//   B. 오토릭샤 한 바퀴(auto rickshaw)  큰 광장 서쪽 끝. 뒷자리에 타면 광장을 한 바퀴 돌고 옴(옆자리에 작은 빛)
//   C. 공작(peacock)                    암베르 성 길 동쪽 잔디. 누르면 꼬리깃을 떨며 몸을 돌려 보여 주고, 떨어진 깃털 하나(하루 한 개)
//   D. 캐롬(carrom)                     차르바그 남동 정원. 누를 때마다 말 하나를 구멍에(다 넣으면 다시 모음)
//   E. 카트푸틀리 실 인형극             하와 마할 동쪽 잔디. 누르면 실 인형 둘이 춤추고 꾸벅 인사
//   F. 물레 흙잔 빚기(potter's wheel)   아그라 성 남쪽 잔디. 누를 때마다 모양이 잡히고, 다 빚은 잔은 선반에서 마름(하루 세 개)
//   G. 크리켓 공 치기                   마이소르 궁전 남쪽 잔디. 공을 치면 작은 빛이 쫓아가 물고 돌아옴(발자국)
//   H. 타블라 장단                      차르바그 남서 정원. 누를 때마다 다른 장단(음소거면 북 가죽만 들썩)
//   I. 연꽃 물길                        매시 15분부터 3분, 차르바그 물길의 연꽃 봉오리가 피어남(시작하면 알림, 음소거가 아니면 가락)
// 실사: Tripo 사진 → 3D 모델(assets/in-yard-exp/iy-*-v1.glb). 가까이 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t8y-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme8-india.js): 명소 체험(EXPX.lm) 다음에 createIndiaYardExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, onDone })
//   → 매 프레임 IYX.update(t, dt), 카메라 IYX.camera(camera)(앉거나 탔을 때만 true), 누르기 IYX.pickables(lm: true), 충돌 inYardBlocks() 원 [x, z, r], 미니맵 IN_YARD_MAP.
import { load, save, canvasTex, radialTex, sfx, siteMuted, pawPrint } from './exp-kit.js?v=20261222s1';
import { createStage, noPick, hourly, playNotes } from './exp-stage.js?v=20261226px1';

export const IN_YARD_SPOTS = {
  chai: { x: 24, z: 68, ry: Math.atan2(-24, -158) }, // 대문 동쪽 잔디. 앞(앉아서 보는 쪽)이 북쪽: 광장 · 차르바그 너머 타지마할
  rickshaw: { x: -38, z: 56, ry: Math.PI / 2 }, // 큰 광장 서쪽 끝. 앞이 동쪽(광장 한 바퀴: 남쪽 줄로 가서 북쪽 줄로 돌아옴)
  peacock: { x: 106, z: -58, ry: -Math.PI / 2 }, // 암베르 성 길 동쪽 잔디. 앞이 서쪽(길)
  carrom: { x: 26, z: 30, ry: Math.atan2(-26, -30) }, // 차르바그 남동 정원(소 무리 반경 밖). 앞이 가운데 분수 쪽
  puppet: { x: -36, z: 78, ry: Math.atan2(0.35, -1) }, // 하와 마할 동쪽 잔디. 무대 앞이 북쪽(광장)
  pottery: { x: -78, z: -102, ry: Math.atan2(0.6, 1) }, // 아그라 성 남쪽 잔디(황금 사원 18m · 모스크 23m 넘게). 앞이 남동쪽
  cricket: { x: 54, z: 33, ry: Math.PI / 2 }, // 마이소르 궁전 남쪽 잔디. 앞(공 치는 쪽)이 동쪽
  tabla: { x: -27, z: 28, ry: Math.atan2(27, -28) }, // 차르바그 남서 정원. 앞이 가운데 분수 쪽
};
const LOTUS_SPOT = { x: 0, z: 30, ry: Math.PI / 2 }; // 미니맵: 남쪽 물길(동쪽 길에서 봄)
export const IN_YARD_MAP = [
  { id: 'chai', icon: '☕', label: ['차르파이 차이 한 잔', 'Chai on a charpai', 'チャールパーイーでチャイ', '绳床上的印度奶茶', '繩床上的印度奶茶'] },
  { id: 'rickshaw', icon: '🛺', label: ['오토릭샤 한 바퀴', 'Auto rickshaw ride', 'オートリキシャで一周', '嘟嘟车兜一圈', '嘟嘟車兜一圈'] },
  { id: 'peacock', icon: '🦚', label: ['공작의 꼬리깃', 'Peacock', 'クジャクの飾り羽', '孔雀开屏', '孔雀開屏'] },
  { id: 'carrom', icon: '🎯', label: ['캐롬 한 판', 'Carrom', 'キャロム', '克朗棋', '克朗棋'] },
  { id: 'puppet', icon: '🎭', label: ['카트푸틀리 실 인형극', 'Kathputli puppet show', 'カトプトリ人形劇', '提线木偶戏', '提線木偶戲'] },
  { id: 'pottery', icon: '🏺', label: ['물레 흙잔 빚기', "Potter's wheel", 'ろくろで素焼きカップ', '陶轮捏陶杯', '陶輪捏陶杯'] },
  { id: 'cricket', icon: '🏏', label: ['크리켓 공 치기', 'Cricket', 'クリケット', '板球', '板球'] },
  { id: 'tabla', icon: '🥁', label: ['타블라 장단', 'Tabla rhythm', 'タブラのリズム', '塔布拉鼓', '塔布拉鼓'] },
].map((e) => ({ ...e, x: IN_YARD_SPOTS[e.id].x, z: IN_YARD_SPOTS[e.id].z, ry: IN_YARD_SPOTS[e.id].ry })).concat([
  { id: 'lotus', icon: '🪷', label: ['연꽃 물길 (매시 15분)', 'Lotus channels (at :15)', '蓮の水路(毎時15分)', '莲花水渠(每小时15分)', '蓮花水渠(每小時15分)'], ...LOTUS_SPOT },
]);
// 사람 막기: 원 [x, z, r] (테마 circ() 에 그대로 넣음)
export function inYardBlocks(S = IN_YARD_SPOTS) {
  const at = (s, lx, lz) => { const c = Math.cos(s.ry), n = Math.sin(s.ry); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };
  return [
    [...at(S.chai, -0.6, 0), 0.5], [...at(S.chai, 0, 0), 0.5], [...at(S.chai, 0.6, 0), 0.5], [...at(S.chai, -0.1, 1.22), 0.24],
    [...at(S.rickshaw, 0, -0.85), 0.66], [...at(S.rickshaw, 0, 0.1), 0.66], [...at(S.rickshaw, 0, 0.95), 0.5],
    [...at(S.peacock, -0.45, 0), 0.42], [...at(S.peacock, 0.45, 0), 0.42],
    [S.carrom.x, S.carrom.z, 0.6], [...at(S.carrom, -0.85, 0), 0.22], [...at(S.carrom, 0.85, 0), 0.22],
    [...at(S.puppet, -0.65, -0.1), 0.5], [...at(S.puppet, 0, -0.1), 0.5], [...at(S.puppet, 0.65, -0.1), 0.5],
    [S.pottery.x, S.pottery.z, 0.55], [...at(S.pottery, 1.0, -0.35), 0.4], [...at(S.pottery, -0.95, -0.4), 0.36],
    [...at(S.cricket, 0, -0.7), 0.18],
    [...at(S.tabla, 0, 0.1), 0.32],
  ];
}

const TXT = {
  chai: {
    sit: ['🫖 차르파이(밧줄을 엮어 만든 인도 침상)에 앉아 흙잔(쿨하드)에 담긴 따끈한 마살라 차이를 받았어요. 앞의 나무 받침에는 아이 몫 작은 잔도 하나 놓았어요. 인도 골목에서는 이렇게 흙으로 구운 잔에 차이를 마셔요. 걸으면 일어나요.', '🫖 You sit on a charpai, a woven rope cot, with hot masala chai in a clay kulhad cup. On the wooden stand in front of you is a small cup for your little one too. In Indian lanes, chai is served in cups of baked clay like this. Walk to stand up.'],
    again: ['🫖 차르파이에 다시 앉아 따끈한 마살라 차이를 받았어요. 앞 받침의 아이 몫 잔도 그대로 있어요. 걸으면 일어나요.', "🫖 You sit on the charpai again with hot masala chai. Your little one's cup is still on the stand in front of you. Walk to stand up."],
    more: ['🫖 아이 몫 차이를 한 잔 더 따랐어요. 생강과 카다멈 향이 은은하게 퍼져요.', '🫖 You pour one more cup of chai for your little one. The scent of ginger and cardamom drifts softly.'],
    full: ['🫖 오늘 아이 몫 흙잔 세 잔이 나란히 놓였어요. 천천히 광장 너머 타지마할 쪽을 바라봐요.', "🫖 Today's three little cups for your little one are lined up. Take your time gazing toward the Taj Mahal beyond the plaza."],
    off: ['자리에서 일어나기', 'Stand up'],
  },
  rickshaw: {
    ride: ['🛺 오토릭샤 뒷자리에 올라탔어요. 옆자리에는 작은 빛이 함께 앉았어요. 통통통, 정원 광장을 한 바퀴 돌고 올게요. 걸으면 내려요.', '🛺 You climb into the back seat of an auto rickshaw. A little light sits beside you. Putt-putt-putt, off for a loop around the garden plaza. Walk to get off.'],
    back: ["🛺 한 바퀴를 돌고 제자리로 돌아왔어요. 인도에서는 이 세 바퀴 택시를 '오토'라고 불러요.", "🛺 One loop done, and back where you started. In India, people call these three-wheeled taxis 'autos'."],
    off: ['내리기', 'Get off'],
  },
  peacock: {
    show: ['🦚 공작이 꼬리깃을 활짝 펼친 채 사르르 떨더니 천천히 몸을 돌려 보여 줘요. 공작은 인도의 나라 새예요. 풀밭에 떨어진 깃털 하나를 아이 몫으로 주워 두었어요.', "🦚 The peacock shivers its fanned tail feathers, then slowly turns to show them off. The peacock is India's national bird. You pick up a fallen feather from the grass and keep it for your little one."],
    again: ['🦚 눈 무늬 깃털이 빛을 받아 푸르게, 또 초록으로 반짝여요.', '🦚 The eye-spotted feathers shimmer blue, then green, in the light.'],
  },
  carrom: {
    start: ['🎯 손가락으로 스트라이커를 톡 튕겨 말 하나를 구멍에 넣었어요. 캐롬은 인도 집집마다 있는 손가락 당구예요. 누를 때마다 하나씩 넣어요.', '🎯 You flick the striker with a finger and pocket a piece. Carrom is the finger-flick board game found in almost every Indian home. Each tap pockets one more.'],
    again: ['🎯 톡! 또 하나 쏙 들어갔어요.', '🎯 Flick! Another one drops in.'],
    queen: ['🎯 빨간 퀸이 들어갔어요! 캐롬에서 가장 귀한 말이에요.', "🎯 The red queen drops in! It's the most prized piece in carrom."],
    done: ['🎯 판 위의 말을 모두 넣었어요. 아이와 마주 앉아 한 판 더 하듯, 말을 다시 가운데에 모아 둘게요.', '🎯 Every piece is pocketed. As if sitting across from your little one for another round, the pieces are gathered back to the center.'],
  },
  puppet: {
    show: ["🎭 라자스탄의 실 인형극 '카트푸틀리'가 시작됐어요. 실에 매달린 인형 둘이 통통 뛰며 빙글빙글 춤추고, 마지막에 꾸벅 인사해요. 하와 마할이 있는 자이푸르 둘레 마을에서 이어져 온 놀이예요.", '🎭 A Rajasthani string puppet show, kathputli, begins. Two puppets on strings hop and twirl, then take a bow. It is a tradition from the villages around Jaipur, home of the Hawa Mahal.'],
    again: ['🎭 인형들이 다시 무대에 올라 춤을 춰요.', '🎭 The puppets take the stage and dance again.'],
  },
  pottery: {
    center: ['🏺 물레를 힘껏 돌리고 진흙 덩이를 가운데로 모았어요. 누를 때마다 모양이 잡혀요.', "🏺 You spin the potter's wheel and center the lump of clay. Each tap shapes it a little more."],
    open: ['🏺 엄지로 가운데를 눌러 속을 텄어요.', '🏺 You press your thumbs into the middle to open it up.'],
    pull: ['🏺 손가락으로 벽을 살살 끌어올렸어요.', '🏺 You gently draw the walls upward with your fingers.'],
    done: ['🏺 입을 살짝 벌리니 흙잔(쿨하드)이 되었어요. 아이 몫으로 선반에 올려 햇볕에 말려요. 인도 마을의 도공(쿰하르)들은 이렇게 하루에 수백 개씩 잔을 빚어요.', '🏺 You flare the rim, and it becomes a little kulhad cup. It goes on the shelf to dry in the sun for your little one. Village potters (kumhar) in India shape hundreds of cups like this every day.'],
    full: ['🏺 오늘 아이 몫 흙잔 세 개가 선반에서 마르고 있어요. 내일 또 빚어요.', "🏺 Today's three cups for your little one are drying on the shelf. Let's shape more tomorrow."],
  },
  cricket: {
    hit: ['🏏 탁! 공이 잔디 위로 멀리 날아갔어요. 작은 빛이 쪼르르 달려가 공을 물고 돌아와요. 인도의 골목과 공터에서는 해 질 녘마다 아이들이 크리켓을 해요.', '🏏 Crack! The ball flies far across the grass. A little light dashes after it and brings it back. In Indian lanes and empty lots, children play cricket every evening.'],
    again: ['🏏 또 한 번 탁! 작은 빛이 신나게 쫓아가요.', '🏏 Another crack! The little light chases it happily.'],
    six: ['🏏 식스! 공이 높이높이 날아갔어요. 작은 빛도 힘껏 달려가요.', '🏏 A six! The ball soars high. The little light runs with all its might.'],
  },
  tabla: {
    play: ['🥁 다 · 딘 · 딘 · 다! 오른손 작은 북(다얀)은 맑게, 왼손 큰 북(바얀)은 둥둥 낮게 울려요. 타블라는 인도 음악의 장단을 잡는 한 쌍의 북이에요. 누를 때마다 다른 장단을 쳐요.', '🥁 Dha, dhin, dhin, dha! The small right-hand drum (dayan) rings clear, and the big left-hand drum (bayan) booms low. Tabla is the pair of drums that keeps the rhythm in Indian music. Each tap plays a different pattern.'],
    next: ["🥁 이번 장단은 '{bol}'.", "🥁 This time: '{bol}'."],
    muted: ['🥁 지금은 음소거라 북 가죽만 들썩여요. 소리를 켜면 장단이 들려요.', '🥁 Sound is muted, so only the drumheads bounce. Turn sound on to hear the rhythm.'],
  },
  lotus: {
    start: ['🪷 차르바그 물길에 연꽃이 피어나요. 3분 동안 물 위가 분홍빛으로 물들어요. 연꽃은 인도의 나라꽃이에요.', "🪷 Lotus flowers are blooming in the Charbagh water channels. For three minutes the water glows pink. The lotus is India's national flower."],
    muted: ['🪷 차르바그 물길에 연꽃이 피어나요. 3분 동안 물 위가 분홍빛으로 물들어요. 지금은 음소거라 꽃만 피어요.', '🪷 Lotus flowers are blooming in the Charbagh water channels. For three minutes the water glows pink. Sound is muted, so only the flowers bloom.'],
    wait: ['🪷 물 위의 연꽃 봉오리예요. 매시 15분이 되면 3분 동안 활짝 피어나요.', '🪷 Lotus buds float on the water. At quarter past every hour, they bloom for three minutes.'],
    bloom: ['🪷 연꽃이 활짝 피었어요. 물길을 따라 천천히 걸어 봐요.', '🪷 The lotuses are in full bloom. Take a slow walk along the channels.'],
  },
};
// 타블라 장단: [소리, 박] (소리: 둘 다 b · 높은 북 h · 낮은 북 l)
const BOL = { Dha: 'b', Dhin: 'b', Dhi: 'b', Tin: 'h', Ta: 'h', Na: 'h', Ti: 'h', Ra: 'h', Ki: 'h', Tak: 'h', Ge: 'l', Ka: 'l' };
const TB_PAT = [
  { bol: ['다 딘 딘 다', 'Dha dhin dhin dha'], beat: 0.3, seq: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'].map((b) => [b, 1]) },
  { bol: ['다 게 나 띠 나 까 디 나', 'Dha ge na ti na ka dhi na'], beat: 0.32, seq: ['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ka', 'Dhi', 'Na', 'Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ka', 'Dhi', 'Na'].map((b) => [b, 1]) },
  { bol: ['띠리끼따 딱', 'Tirakita tak'], beat: 0.13, seq: [['Ti', 1], ['Ra', 1], ['Ki', 1], ['Ta', 1], ['Tak', 2], ['Ti', 1], ['Ra', 1], ['Ki', 1], ['Ta', 1], ['Tak', 2], ['Ti', 1], ['Ra', 1], ['Ki', 1], ['Ta', 1], ['Tak', 2], ['Dha', 2], ['Dha', 2], ['Dha', 3]] },
].map((p) => {
  const hi = [], lo = [], ev = []; let t = 0;
  for (const [b, n] of p.seq) {
    const k = BOL[b], d = n * p.beat, hm = b === 'Tin' || b === 'Dhin' ? 76 : b === 'Ti' || b === 'Ra' || b === 'Ki' ? 79 : 74;
    hi.push([k !== 'l' ? hm : 0, d]); lo.push([k !== 'h' ? (b === 'Ka' ? 40 : 43) : 0, d]); ev.push([t, k]); t += d;
  }
  return { ...p, hi, lo, ev, len: t };
});

export function createIndiaYardExperiences(o) {
  const S = createStage(o, { name: 'india-yard-exp', TXT, SPOTS: IN_YARD_SPOTS, dir: 'in-yard-exp', prefix: 'iy-' });
  const { T, group, SP, V, M4, base, local } = S, R = Math.random;
  const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const wood = S.std(0x8a5a36, 0.75), darkWood = S.std(0x4a2f1c, 0.7), white = S.std(0xf7f4ee, 0.5);
  const brass = S.std(0xc9a14a, 0.35, { metalness: 0.6 }), clay = S.std(0xb5653a, 0.85, { side: T.DoubleSide });
  const lit = (m, k = 0.15) => { if (m.map) { m.emissive = new T.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = k; } return m; }; // 밤에도 실사 모델이 보이게
  const steamSprite = (s) => { const st = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.55, 0.18), transparent: true, depthWrite: false, opacity: 0 }))); st.scale.setScalar(s); group.add(st); return st; };
  const lathe = (pts, n = 18) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
  const kulhadGeo = lathe([[0, 0], [0.022, 0], [0.026, 0.004], [0.033, 0.05], [0.036, 0.068], [0.033, 0.07], [0.03, 0.05], [0.02, 0.008], [0, 0.006]], 16);
  const teaGeo = new T.CircleGeometry(0.031, 14).rotateX(-Math.PI / 2), teaM = S.std(0xc49a6c, 0.3);
  const makeKulhad = (p, ry = 0, s = 1) => { const g = new T.Group(); g.add(noPick(new T.Mesh(kulhadGeo, clay))); const c = noPick(new T.Mesh(teaGeo, teaM)); c.position.y = 0.058; g.add(c); g.position.copy(p); g.rotation.y = ry; g.scale.setScalar(s); group.add(g); return g; };
  const blockTex = canvasTex(T, 128, 96, (g, w, h) => { g.fillStyle = '#f3e6cc'; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 22) for (let x = 10 + ((y / 22) % 2) * 11; x < w; x += 22) { g.fillStyle = '#2d4a8a'; for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 2.6, 0, 6.283); g.fill(); } g.fillStyle = '#b8322a'; g.beginPath(); g.arc(x, y, 2.4, 0, 6.283); g.fill(); } g.strokeStyle = '#b8322a'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); });
  const pawTex = canvasTex(T, 64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); pawPrint(g, w / 2, h / 2, w * 0.4, '#ffffff'); });

  // ---------- A. 차르파이 차이 ----------
  const CA = SP.chai, CA_TRAY = 0.45, TZ = 1.22; let CA_SEAT = 0.5; // TZ: 앞 받침 거리(앉은 눈높이에서 잔이 화면 아래쪽 가운데에 보이게)
  const ropeTex = canvasTex(T, 128, 128, (g, w, h) => { g.fillStyle = '#d2b07a'; g.fillRect(0, 0, w, h); g.lineWidth = 5; for (let i = -h; i < w + h; i += 16) { g.strokeStyle = '#a87f4a'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.strokeStyle = '#b58c55'; g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); } });
  ropeTex.wrapS = ropeTex.wrapT = T.RepeatWrapping; ropeTex.repeat.set(3, 1.5);
  const charpaiCode = S.body(S.mesh(new T.BoxGeometry(1.86, 0.025, 0.86), new T.MeshStandardMaterial({ map: ropeTex, roughness: 0.95 }), base(CA).multiply(M4(0, 0.48, 0))));
  for (const z of [-0.45, 0.45]) charpaiCode.add(S.mesh(new T.BoxGeometry(1.98, 0.065, 0.065), wood, base(CA).multiply(M4(0, 0.48, z))));
  for (const x of [-0.96, 0.96]) charpaiCode.add(S.mesh(new T.BoxGeometry(0.065, 0.065, 0.96), wood, base(CA).multiply(M4(x, 0.48, 0))));
  for (const x of [-0.93, 0.93]) for (const z of [-0.42, 0.42]) charpaiCode.add(S.mesh(new T.CylinderGeometry(0.035, 0.045, 0.48, 8), darkWood, base(CA).multiply(M4(x, 0.24, z))));
  S.blob(CA, 1.15);
  // 앞의 나무 받침 · 놋쇠 쟁반 · 주전자 · 흙잔
  S.add(S.mesh(new T.CylinderGeometry(0.2, 0.18, 0.04, 20), wood, base(CA).multiply(M4(-0.1, CA_TRAY - 0.03, TZ))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.03, 0.04, CA_TRAY - 0.05, 8), darkWood, base(CA).multiply(M4(-0.1, (CA_TRAY - 0.05) / 2, TZ))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.15, 0.17, 0.02, 10), darkWood, base(CA).multiply(M4(-0.1, 0.01, TZ))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.19, 0.19, 0.012, 24), brass, base(CA).multiply(M4(-0.1, CA_TRAY - 0.004, TZ))), false);
  const alu = S.std(0xc9ccd0, 0.35, { metalness: 0.6 });
  S.add(S.mesh(lathe([[0, 0], [0.055, 0], [0.07, 0.03], [0.072, 0.07], [0.055, 0.11], [0.03, 0.125], [0.03, 0.14], [0, 0.14]]), alu, base(CA).multiply(M4(0, CA_TRAY + 0.002, TZ + 0.04))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.008, 0.012, 0.09, 6), alu, base(CA).multiply(M4(-0.075, CA_TRAY + 0.08, TZ + 0.04, 0, 0, 0.9))), false);
  makeKulhad(local(CA, -0.22, CA_TRAY + 0.006, TZ - 0.07), CA.ry);
  const kidCups = [[-0.12, -0.12], [-0.02, -0.11], [-0.2, 0.06]].map(([x, z]) => { const g = makeKulhad(local(CA, x, CA_TRAY + 0.006, TZ + z), CA.ry, 0.8); g.visible = false; return g; });
  const cush = S.add(S.mesh(new T.BoxGeometry(0.34, 0.07, 0.28), new T.MeshStandardMaterial({ map: blockTex, roughness: 0.9 })), false); // 아이 자리 방석
  const setSeat = (y) => { CA_SEAT = y; cush.position.copy(local(CA, 0.5, y + 0.035, 0.12)); cush.rotation.set(0, CA.ry + 0.15, 0); };
  setSeat(CA_SEAT);
  const chaiRec = load('psw-t8y-chai', {}); let chaiN = chaiRec.d === S.day ? Math.min(3, chaiRec.n || 0) : 0;
  kidCups.forEach((g, i) => { g.visible = i < chaiN; });
  const caSteam = steamSprite(0.1), kettleSteam = steamSprite(0.12);
  S.pick(S.hitBox(CA, 2.1, 1.0, 1.9, 0, 0.5, 0.5), 'chai', () => {
    if (S.quiet('chai', 1500)) return true;
    const seated = S.view.on && S.view.kind === 'chai';
    if (!seated) {
      if (S.view.on) S.view.end(true);
      S.view.start({ kind: 'chai', dur: 240, fov: 66, off: TXT.chai.off, at: () => local(CA, -0.2, CA_SEAT + 0.72, 0.3), look: () => local(CA, -0.2, CA_SEAT + 0.72 - 40, 100) });
    }
    let added = false;
    if (chaiN < 3 && (seated || chaiN === 0)) { kidCups[chaiN].visible = true; chaiN++; save('psw-t8y-chai', { d: S.day, n: chaiN }); sfx('plop', { vol: 0.02 }); added = true; }
    S.say(S.tx('chai', !seated ? (added ? 'sit' : 'again') : added ? 'more' : 'full'));
    return true;
  });
  function chaiTick(t) {
    caSteam.position.copy(local(CA, -0.22, CA_TRAY + 0.1 + ((t * 0.05) % 0.1), TZ - 0.07)); caSteam.material.opacity = 0.12 + Math.sin(t * 1.4) * 0.04;
    kettleSteam.position.copy(local(CA, -0.1, CA_TRAY + 0.17 + ((t * 0.06) % 0.12), TZ + 0.04)); kettleSteam.material.opacity = 0.1 + Math.sin(t * 1.1 + 1) * 0.04;
  }

  // ---------- B. 오토릭샤 한 바퀴 ----------
  const RK = SP.rickshaw, RK_Y = S.gy(RK), RIDE_L = 74;
  const rk = new T.Group(); group.add(rk);
  const rkYellow = S.std(0xf2c230, 0.55), rkGreen = S.std(0x2f7a3e, 0.5), rkBlack = S.std(0x1d1f22, 0.7);
  const rkCode = new T.Group(); rk.add(rkCode);
  rkCode.add(S.mesh(new T.BoxGeometry(1.2, 0.55, 2.2), rkGreen, M4(0, 0.6, 0)), S.mesh(new T.BoxGeometry(1.24, 0.08, 2.3), rkYellow, M4(0, 1.68, -0.05)), S.mesh(new T.BoxGeometry(1.18, 0.8, 0.05), rkBlack, M4(0, 1.25, -1.05)));
  for (const [x, z] of [[-0.58, -0.9], [0.58, -0.9], [-0.58, 0.9], [0.58, 0.9]]) rkCode.add(S.mesh(new T.CylinderGeometry(0.025, 0.025, 0.85, 6), rkBlack, M4(x, 1.25, z)));
  for (const [x, z] of [[-0.55, -0.7], [0.55, -0.7], [0, 0.95]]) rkCode.add(S.mesh(new T.CylinderGeometry(0.22, 0.22, 0.12, 14).rotateZ(Math.PI / 2), rkBlack, M4(x, 0.22, z)));
  { const b = S.blob({ x: 0, z: 0, y: 0, ry: 0 }, 1.0); rk.add(b); b.scale.set(0.75, 1, 1.4); }
  const rkCurve = (() => {
    const P = [], add = (lx, lz) => { const p = local(RK, lx, 0, lz); P.push(new T.Vector3(p.x, 0, p.z)); };
    for (let z = 0; z < RIDE_L; z += 3) add(0, z);
    for (let a = 0; a <= Math.PI + 1e-6; a += Math.PI / 12) add(3.5 - Math.cos(a) * 3.5, RIDE_L + Math.sin(a) * 3.5);
    for (let z = RIDE_L - 3; z > 0; z -= 3) add(7, z);
    for (let a = 0; a < Math.PI - 1e-6; a += Math.PI / 12) add(3.5 + Math.cos(a) * 3.5, -Math.sin(a) * 3.5);
    return new T.CatmullRomCurve3(P, true, 'centripetal');
  })();
  const rkLen = rkCurve.getLength(), RK_V = 5.5, RK_A = 2.5, RK_T = rkLen / RK_V + RK_A;
  const rkS = (e) => (e <= 0 ? 0 : e < RK_A ? (0.5 * RK_V / RK_A) * e * e : e < RK_T - RK_A ? 0.5 * RK_V * RK_A + RK_V * (e - RK_A) : e < RK_T ? rkLen - (0.5 * RK_V / RK_A) * (RK_T - e) ** 2 : rkLen);
  let rkT = -99, rkCamInit = false, rkLastE = 0;
  const rkP = V(0, 0, 0), rkTan = V(0, 0, 1), camP = V(0, 0, 0), camL = V(0, 0, 0), camW = V(0, 0, 0);
  const rkPark = () => { rk.position.set(RK.x, RK_Y, RK.z); rk.rotation.set(0, RK.ry, 0); };
  rkPark();
  const kidOrb = noPick(new T.Sprite(S.glow('255,236,190', 1, 0.25))); kidOrb.scale.setScalar(0.45); kidOrb.material.depthTest = false; kidOrb.renderOrder = 3; kidOrb.position.set(-0.3, 0.9, -0.45); rk.add(kidOrb);
  S.pick(S.hitBox(RK, 1.5, 2.0, 2.8, 0, 1.0, 0), 'rickshaw', () => {
    if (S.quiet('rickshaw', 1500) || rkT > 0) return true;
    if (S.view.on) S.view.end(true);
    rkT = S.clock; rkCamInit = false; rkLastE = 0;
    S.view.start({ kind: 'rickshaw', dur: RK_T + 1, fov: 64, off: TXT.rickshaw.off, at: () => camP, look: () => camL, onEnd: () => { rkT = -99; rkPark(); } });
    playNotes([[76, 0.12], [0, 0.08], [76, 0.2]], 'reed', 0.05, 0.6);
    S.say(S.tx('rickshaw', 'ride'));
    return true;
  });
  function rickTick(t, dt) {
    const riding = rkT > 0 && S.view.on && S.view.kind === 'rickshaw', e = S.clock - rkT;
    if (!riding) { kidOrb.material.opacity = 0; if (rkT > 0) { rkT = -99; rkPark(); } return; }
    if (e >= RK_T) { rkT = -99; rkPark(); kidOrb.material.opacity = 0; S.say(S.tx('rickshaw', 'back')); S.view.end(); return; }
    const u = rkS(e) / rkLen; rkCurve.getPointAt(u, rkP); rkCurve.getTangentAt(u, rkTan);
    const yaw = Math.atan2(rkTan.x, rkTan.z), fx = Math.sin(yaw), fz = Math.cos(yaw);
    rk.position.set(rkP.x, RK_Y + Math.abs(Math.sin(e * 21)) * 0.008, rkP.z); rk.rotation.set(0, yaw, Math.sin(e * 15) * 0.005);
    kidOrb.material.opacity = 0.75 + Math.sin(t * 3) * 0.15;
    camW.set(rkP.x - fx * 4.4 + fz * 0.9, RK_Y + 2.3, rkP.z - fz * 4.4 - fx * 0.9);
    if (!rkCamInit) { camP.copy(camW); rkCamInit = true; } else camP.lerp(camW, 1 - Math.exp(-Math.max(0, e - rkLastE) * 4));
    rkLastE = e; void dt;
    camL.set(rkP.x + fx * 4, RK_Y + 0.9, rkP.z + fz * 4);
  }

  // ---------- C. 공작 ----------
  const PC = SP.peacock, pc = new T.Group(), pcIn = new T.Group(); pc.add(pcIn); group.add(pc);
  pc.position.copy(local(PC, 0, 0, 0)); pc.rotation.y = PC.ry;
  const eyeFeather = (g, x, y, s) => { g.fillStyle = '#c9a43a'; g.beginPath(); g.ellipse(x, y, s * 1.25, s, 0, 0, 6.283); g.fill(); g.fillStyle = '#2f9c8c'; g.beginPath(); g.ellipse(x, y, s * 0.9, s * 0.72, 0, 0, 6.283); g.fill(); g.fillStyle = '#1b3f8f'; g.beginPath(); g.ellipse(x, y + s * 0.08, s * 0.5, s * 0.42, 0, 0, 6.283); g.fill(); };
  const fanTex = canvasTex(T, 256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#3f6e2e'; g.beginPath(); g.arc(w / 2, h, h * 0.98, Math.PI, 0); g.fill(); for (let r = 0.35; r < 0.95; r += 0.17) for (let k = 0; k < 13; k++) { const a = Math.PI * (0.06 + 0.88 * k / 12); eyeFeather(g, w / 2 - Math.cos(a) * h * r, h - Math.sin(a) * h * r, 6 + r * 6); } });
  const pcCode = new T.Group(); pcIn.add(pcCode);
  pcCode.add(S.mesh(new T.CircleGeometry(0.8, 28, 0, Math.PI), new T.MeshStandardMaterial({ map: fanTex, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.6 }), M4(0, 0.42, -0.08)));
  pcCode.add(S.mesh(new T.SphereGeometry(0.16, 12, 10), S.std(0x1f5fb0, 0.4), M4(0, 0.38, 0.05, 0, 0, 0, 1, 0.9, 1.5)));
  pcCode.add(S.mesh(new T.CylinderGeometry(0.035, 0.05, 0.34, 8), S.std(0x1f5fb0, 0.4), M4(0, 0.6, 0.2, 0.35, 0, 0)), S.mesh(new T.SphereGeometry(0.055, 10, 8), S.std(0x1f5fb0, 0.4), M4(0, 0.78, 0.26)));
  for (const x of [-0.05, 0.05]) pcCode.add(S.mesh(new T.CylinderGeometry(0.012, 0.012, 0.26, 6), S.std(0x8a7a5a, 0.7), M4(x, 0.13, 0.05)));
  S.blob(PC, 0.55);
  const featherTex = canvasTex(T, 32, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d9cfa8'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 10); g.stroke(); g.strokeStyle = 'rgba(96,140,70,.9)'; g.lineWidth = 1; for (let y = 20; y < h - 8; y += 3) { const s = 6 + (1 - y / h) * 8; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - s, y - 5); g.moveTo(w / 2, y); g.lineTo(w / 2 + s, y - 5); g.stroke(); } eyeFeather(g, w / 2, 26, 11); });
  const feather = noPick(new T.Mesh(new T.PlaneGeometry(0.11, 0.75).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: featherTex, transparent: true, alphaTest: 0.2, side: T.DoubleSide, roughness: 0.6 })));
  feather.position.copy(local(PC, 0.55, 0.018, 0.9)); feather.rotation.y = PC.ry + 0.7; group.add(feather);
  feather.visible = load('psw-t8y-feather', '') === S.day;
  const SHN = 12, shine = Array.from({ length: SHN }, (_, i) => { const m = noPick(new T.Sprite(S.glow(i % 2 ? '120,220,210' : '120,170,255', 1, 0.25))); m.scale.setScalar(0.14); pcIn.add(m); const a = Math.PI * (0.12 + 0.76 * (i / (SHN - 1))), r = 0.5 + (i % 3) * 0.12; m.position.set(Math.cos(a) * r, 0.42 + Math.sin(a) * r * 0.85, -0.06); return m; });
  let pcT = -99;
  S.pick(S.hitBox(PC, 1.8, 1.5, 1.0, 0, 0.75, 0), 'peacock', () => {
    if (S.quiet('peacock', 1500) || S.clock - pcT < 8.5) return true;
    pcT = S.clock; sfx('crunch', { vol: 0.015 });
    let key = 'again';
    if (!feather.visible) { feather.visible = true; save('psw-t8y-feather', S.day); key = 'show'; }
    S.say(S.tx('peacock', key)); S.later(8000, () => S.done('peacock'));
    return true;
  });
  function peacockTick(t) {
    const e = S.clock - pcT; let ry = Math.sin(t * 0.35) * 0.06, rz = 0, sx = 1, glow = 0;
    if (e >= 0 && e < 8.5) {
      glow = Math.min(1, e / 0.5, (8.5 - e) / 0.8);
      if (e < 2.4) { const k = Math.min(1, e / 0.3) * Math.max(0, Math.min(1, (2.4 - e) / 0.4)); rz = Math.sin(e * 95) * 0.02 * k; sx = 1 + Math.sin(e * 80) * 0.012 * k; }
      else { const u = (e - 2.4) / 6.1; ry += Math.sin(u * Math.PI * 2) * 0.75 * Math.sin(u * Math.PI); }
    }
    pc.rotation.set(0, PC.ry + ry, rz); pcIn.scale.set(sx, 1, 1);
    shine.forEach((m, i) => { m.material.opacity = glow * Math.max(0, Math.sin(t * 4 + i * 1.7)) * 0.8; });
  }

  // ---------- D. 캐롬 ----------
  const CR = SP.carrom; let CR_TOP = 0.47; const CR_H = 0.38; // 판 윗면 높이 · 판 안쪽 반 너비
  const boardTex = canvasTex(T, 256, 256, (g, w, h) => {
    g.fillStyle = '#ead2a0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(160,110,60,${0.04 + R() * 0.06})`; g.beginPath(); g.moveTo(0, R() * h); g.bezierCurveTo(w * 0.3, R() * h, w * 0.7, R() * h, w, R() * h); g.stroke(); }
    g.strokeStyle = '#7a2b1e'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, w * 0.12, 0, 6.283); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.025, 0, 6.283); g.stroke();
    for (const s of [-1, 1]) { g.strokeRect(w * 0.18, h / 2 + s * h * 0.33 - 5, w * 0.64, 10); g.strokeRect(w / 2 + s * w * 0.33 - 5, h * 0.18, 10, h * 0.64); }
    g.fillStyle = '#1b1410'; for (const [x, y] of [[0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]]) { g.beginPath(); g.arc(x * w, y * h, w * 0.045, 0, 6.283); g.fill(); }
  });
  const boardM = new T.MeshStandardMaterial({ map: boardTex, roughness: 0.5 });
  const carromCode = S.body(S.mesh(new T.BoxGeometry(0.9, 0.06, 0.9), darkWood, base(CR).multiply(M4(0, CR_TOP - 0.03, 0))), S.mesh(new T.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), boardM, base(CR).multiply(M4(0, CR_TOP + 0.002, 0))));
  for (const x of [-0.38, 0.38]) for (const z of [-0.38, 0.38]) carromCode.add(S.mesh(new T.BoxGeometry(0.05, CR_TOP - 0.06, 0.05), darkWood, base(CR).multiply(M4(x, (CR_TOP - 0.06) / 2, z))));
  for (const s of [-1, 1]) { S.add(S.mesh(new T.CylinderGeometry(0.16, 0.19, 0.36, 14), new T.MeshStandardMaterial({ map: ropeTex, color: 0xf0dcb8, roughness: 0.95 }), base(CR).multiply(M4(s * 0.85, 0.18, 0))), false); S.blob(CR, 0.24, s * 0.85, 0); }
  S.blob(CR, 0.7);
  const coinGeo = new T.CylinderGeometry(0.016, 0.016, 0.008, 16);
  const coinCols = [0xf4ead2, 0x2a211b, 0xf4ead2, 0xc8282e, 0x2a211b, 0xf4ead2, 0x2a211b];
  const coins = coinCols.map((c, i) => { const m = noPick(new T.Mesh(coinGeo, S.std(c, 0.4))); group.add(m); const a = (i / coinCols.length) * 6.283; return { m, home: i === 3 ? [0, 0] : [Math.cos(a) * 0.036, Math.sin(a) * 0.036], p: [0, 0], from: [0, 0], to: [0, 0], gone: false, queen: i === 3 }; });
  const striker = noPick(new T.Mesh(new T.CylinderGeometry(0.021, 0.021, 0.009, 18), S.std(0xf7f0e0, 0.3))); group.add(striker);
  const PK = CR_H - 0.03, POCKETS = [[-PK, -PK], [PK, -PK], [-PK, PK], [PK, PK]], ST0 = [0, 0.264]; // 구멍 · 기준선은 무늬 판(0.8m) 그림과 같은 자리
  coins.forEach((q) => { q.p = q.home.slice(); });
  let crT = -99, crQ = null, crI = 0, crReset = -99; const crSt = [0, 0], crHit = [0, 0];
  S.pick(S.hitBox(CR, 1.0, 0.9, 1.0, 0, 0.45, 0), 'carrom', () => {
    if (S.quiet('carrom', 900) || S.clock - crT < 1.5 || crReset > S.clock) return true;
    const q = coins.find((c) => !c.gone); if (!q) return true;
    const pk = POCKETS.reduce((b, p) => (Math.hypot(p[0] - q.p[0], p[1] - q.p[1]) < Math.hypot(b[0] - q.p[0], b[1] - q.p[1]) ? p : b));
    const dx = pk[0] - q.p[0], dz = pk[1] - q.p[1], L = Math.hypot(dx, dz) || 1;
    crHit[0] = q.p[0] - (dx / L) * 0.04; crHit[1] = q.p[1] - (dz / L) * 0.04; crSt[0] = Math.max(-0.25, Math.min(0.25, crHit[0] * 1.5)); crSt[1] = ST0[1];
    q.from = q.p.slice(); q.to = pk; crQ = q; crT = S.clock;
    S.later(330, () => sfx('clack', { vol: 0.04, f0: 900 })); S.later(900, () => sfx('plop', { vol: 0.015 }));
    const last = coins.filter((c) => !c.gone).length === 1;
    S.say(S.tx('carrom', last ? 'done' : q.queen ? 'queen' : crI++ === 0 ? 'start' : 'again'));
    if (last) { crReset = S.clock + 3.5; S.later(3500, () => { coins.forEach((c) => { c.gone = false; c.p = c.home.slice(); c.m.visible = true; }); crI = 1; }); S.later(2200, () => S.done('carrom')); }
    return true;
  });
  function carromTick() {
    const e = S.clock - crT;
    for (const q of coins) {
      let y = 0.004, s = 1;
      if (q === crQ && e >= 0 && e < 1.25) {
        if (e < 0.33) q.p = q.from.slice();
        else { const u = Math.min(1, (e - 0.33) / 0.55), k = 1 - (1 - u) * (1 - u); q.p = [q.from[0] + (q.to[0] - q.from[0]) * k, q.from[1] + (q.to[1] - q.from[1]) * k]; if (e > 0.88) { const d = Math.min(1, (e - 0.88) / 0.25); y -= d * 0.03; s = 1 - d * 0.6; } }
      } else if (q === crQ && e >= 1.25 && !q.gone) { q.gone = true; q.m.visible = false; }
      if (!q.gone) { q.m.position.copy(local(CR, q.p[0], CR_TOP + y, q.p[1])); q.m.scale.setScalar(s); }
    }
    let sx = ST0[0], sz = ST0[1];
    if (crQ && e >= 0 && e < 1.4) {
      if (e < 0.15) { const u = ease(e / 0.15); sx = ST0[0] + (crSt[0] - ST0[0]) * u; }
      else if (e < 0.33) { const u = (e - 0.15) / 0.18; sx = crSt[0] + (crHit[0] - crSt[0]) * u; sz = crSt[1] + (crHit[1] - crSt[1]) * u; }
      else { const u = ease((e - 0.33) / 1.0); sx = crHit[0] + (ST0[0] - crHit[0]) * u; sz = crHit[1] + (ST0[1] - crHit[1]) * u; }
    }
    striker.position.copy(local(CR, sx, CR_TOP + 0.0045, sz));
  }

  // ---------- E. 카트푸틀리 실 인형극 ----------
  const PP = SP.puppet, PP_FLOOR = 0.55;
  const motifTex = (bg, fg, fg2) => canvasTex(T, 128, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 24) for (let x = 8 + ((y / 24) % 2) * 12; x < w; x += 24) { g.fillStyle = fg; g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill(); g.fillStyle = fg2; g.beginPath(); g.arc(x, y, 2, 0, 6.283); g.fill(); } });
  const curtainM = new T.MeshStandardMaterial({ map: motifTex('#b3202b', '#f2c14e', '#fff3c4'), roughness: 0.95 }), skirtM = new T.MeshStandardMaterial({ map: motifTex('#1f6b4f', '#f2a13a', '#ffffff'), roughness: 0.9 }), valM = new T.MeshStandardMaterial({ map: motifTex('#f2a13a', '#b3202b', '#1d3f8f'), roughness: 0.9 });
  S.add(S.mesh(new T.BoxGeometry(1.9, PP_FLOOR, 0.9), skirtM, base(PP).multiply(M4(0, PP_FLOOR / 2, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(1.94, 0.04, 0.94), darkWood, base(PP).multiply(M4(0, PP_FLOOR + 0.02, 0))), false);
  for (const x of [-0.95, 0.95]) for (const z of [-0.4, 0.4]) S.add(S.mesh(new T.BoxGeometry(0.08, 2.5, 0.08), darkWood, base(PP).multiply(M4(x, 1.25, z))), false);
  S.add(S.mesh(new T.BoxGeometry(2.0, 0.42, 0.05), valM, base(PP).multiply(M4(0, 2.3, 0.43))), false);
  S.add(S.mesh(new T.BoxGeometry(2.0, 0.06, 0.92), darkWood, base(PP).multiply(M4(0, 2.53, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(1.86, 1.85, 0.03), curtainM, base(PP).multiply(M4(0, PP_FLOOR + 0.04 + 0.925, -0.38))), false);
  for (const s of [-1, 1]) S.add(S.mesh(new T.BoxGeometry(0.05, 1.7, 0.4), curtainM, base(PP).multiply(M4(s * 0.93, PP_FLOOR + 0.04 + 0.85, 0.05))), false);
  S.blob(PP, 1.3);
  const PUP_H = 0.62, PUPS = [-1, 1].map((s, i) => {
    const g = new T.Group(), inner = new T.Group(); g.add(inner); group.add(g);
    const dress = S.std(i ? 0xc8282e : 0x2a6fb8, 0.7), skin = S.std(0xe2b48a, 0.6), turban = S.std(i ? 0xf2c14e : 0xe0503a, 0.6);
    inner.add(S.mesh(new T.ConeGeometry(0.17, 0.32, 14, 1, true), new T.MeshStandardMaterial({ color: dress.color, roughness: 0.7, side: T.DoubleSide }), M4(0, 0.16, 0)));
    inner.add(S.mesh(new T.CylinderGeometry(0.055, 0.07, 0.18, 10), dress, M4(0, 0.38, 0)), S.mesh(new T.SphereGeometry(0.06, 12, 10), skin, M4(0, 0.52, 0)), S.mesh(new T.SphereGeometry(0.066, 12, 8, 0, 6.283, 0, 1.4), turban, M4(0, 0.55, 0)));
    for (const sx of [-1, 1]) inner.add(S.mesh(new T.CylinderGeometry(0.016, 0.016, 0.2, 6), skin, M4(sx * 0.09, 0.36, 0.02, 0, 0, sx * 0.4)));
    return { g, inner, hx: s * 0.36 };
  });
  const strPos = new Float32Array(PUPS.length * 3 * 2 * 3), strGeo = new T.BufferGeometry(); strGeo.setAttribute('position', new T.BufferAttribute(strPos, 3));
  const strings = noPick(new T.LineSegments(strGeo, new T.LineBasicMaterial({ color: 0xf3ead6, transparent: true, opacity: 0.6 }))); strings.frustumCulled = false; group.add(strings);
  const bars = PUPS.map(() => { const m = noPick(new T.Mesh(new T.BoxGeometry(0.3, 0.025, 0.025), darkWood)); group.add(m); return m; });
  const HOOK = [[0, PUP_H, 0], [-0.13, 0.4, 0.03], [0.13, 0.4, 0.03]], hw = V(0, 0, 0);
  let ppT = -99, ppN = 0;
  const ppTune = [[67, 0.4], [69, 0.4], [71, 0.4], [74, 0.8], [71, 0.4], [69, 0.4], [67, 0.8], [64, 0.4], [67, 0.4], [69, 0.8], [67, 0.4], [64, 0.4], [62, 1.2]];
  const ppDrum = Array.from({ length: 12 }, (_, i) => (i % 2 ? [[50, 0.4], [55, 0.4]] : [[50, 0.2], [50, 0.2], [55, 0.4]])).flat();
  S.pick(S.hitBox(PP, 2.0, 2.6, 1.0, 0, 1.3, 0), 'puppet', () => {
    if (S.quiet('puppet', 1500) || S.clock - ppT < 12) return true;
    ppT = S.clock; playNotes(ppTune, 'pluck', 0.09, 1.6); playNotes(ppDrum, 'wood', 0.07, 0.8);
    S.say(S.tx('puppet', ppN++ ? 'again' : 'show')); S.later(12000, () => S.done('puppet'));
    return true;
  });
  function puppetTick(t) {
    const e = S.clock - ppT, on = e >= 0 && e < 12; let w = 0;
    PUPS.forEach((q, i) => {
      const s = i ? 1 : -1; let x = q.hx, y = 0, ry = 0, rz = Math.sin(t * 0.9 + i) * 0.03, rx = 0;
      if (on) {
        const k = Math.min(1, e / 0.5, (12 - e) / 0.5);
        y = Math.abs(Math.sin(e * 5.2 + i * 1.6)) * 0.09 * k; rz += Math.sin(e * 2.6 + i) * 0.16 * k; x = q.hx - Math.sin(e * 0.9) * 0.16 * s * k;
        const sp = 3 + i * 2; if (e > sp && e < sp + 1.4) ry = ((e - sp) / 1.4) * Math.PI * 2;
        if (e > 9.6 && e < 11.6) { rx = Math.sin(((e - 9.6) / 2) * Math.PI) * 0.55; y = 0; rz = 0; }
      }
      q.g.position.copy(local(PP, x, PP_FLOOR + 0.04 + y, 0.05)); q.g.rotation.set(0, PP.ry + ry, 0); q.inner.rotation.set(rx, 0, rz); q.g.updateMatrixWorld(true);
      const bar = local(PP, x, 2.06, 0.05); bars[i].position.copy(bar); bars[i].rotation.set(0, PP.ry, rz * 0.6);
      HOOK.forEach(([hx, hy, hz], j) => { hw.set(hx, hy, hz); q.inner.localToWorld(hw); const b = local(PP, x + (j === 0 ? 0 : (j === 1 ? -0.13 : 0.13)), 2.05, 0.05); const o = (i * 3 + j) * 6; strPos[o] = b.x; strPos[o + 1] = b.y; strPos[o + 2] = b.z; strPos[o + 3] = hw.x; strPos[o + 4] = hw.y; strPos[o + 5] = hw.z; w++; });
    });
    void w; strGeo.attributes.position.needsUpdate = true;
  }

  // ---------- F. 물레 흙잔 빚기 ----------
  const PT = SP.pottery, PT_Y = 0.2;
  const stone = S.std(0x8d8780, 0.85), clayWet = S.std(0x9c5a3c, 0.55, { side: T.DoubleSide }), clayDry = S.std(0xc98a5e, 0.9, { side: T.DoubleSide });
  const wheelTex = canvasTex(T, 128, 128, (g, w, h) => { g.fillStyle = '#7d756c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5b544c'; g.lineWidth = 6; for (let k = 0; k < 8; k++) { const a = k * 0.785; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * w / 2, h / 2 + Math.sin(a) * h / 2); g.stroke(); } g.strokeStyle = '#b5653a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, w * 0.3, 0, 6.283); g.stroke(); });
  S.add(S.mesh(new T.CylinderGeometry(0.16, 0.2, PT_Y - 0.09, 14), stone, base(PT).multiply(M4(0, (PT_Y - 0.09) / 2, 0))), false);
  const wheel = noPick(new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.09, 32), [stone, new T.MeshStandardMaterial({ map: wheelTex, roughness: 0.8 }), stone]));
  wheel.position.copy(local(PT, 0, PT_Y - 0.045, 0)); group.add(wheel); S.blob(PT, 0.75);
  const PROF = [
    [[0, 0], [0.1, 0], [0.115, 0.03], [0.11, 0.06], [0.095, 0.09], [0.07, 0.11], [0.04, 0.125], [0.015, 0.13], [0, 0.13]],
    [[0, 0], [0.075, 0], [0.08, 0.04], [0.075, 0.09], [0.065, 0.14], [0.05, 0.18], [0.03, 0.2], [0.012, 0.205], [0, 0.205]],
    [[0, 0], [0.09, 0], [0.095, 0.04], [0.092, 0.08], [0.085, 0.1], [0.07, 0.105], [0.06, 0.09], [0.05, 0.035], [0, 0.03]],
    [[0, 0], [0.06, 0], [0.064, 0.06], [0.062, 0.13], [0.058, 0.17], [0.05, 0.172], [0.047, 0.15], [0.045, 0.03], [0, 0.025]],
    [[0, 0], [0.035, 0], [0.042, 0.03], [0.052, 0.09], [0.058, 0.12], [0.052, 0.123], [0.047, 0.1], [0.033, 0.015], [0, 0.012]],
  ];
  const potGeo = (a, b, u) => lathe(PROF[a].map((p, i) => [p[0] + (PROF[b][i][0] - p[0]) * u, p[1] + (PROF[b][i][1] - p[1]) * u]), 24);
  const potHome = local(PT, 0, PT_Y, 0), pot = noPick(new T.Mesh(potGeo(0, 0, 0), clayWet)); pot.position.copy(potHome); group.add(pot);
  let potKey = '0,0,0';
  const setPot = (a, b, u) => { const k = `${a},${b},${u.toFixed(3)}`; if (k === potKey) return; potKey = k; pot.geometry.dispose(); pot.geometry = potGeo(a, b, u); };
  // 선반(벽돌 위 판자) · 마르는 잔 · 물 그릇 · 진흙 더미 · 큰 항아리
  const brick = S.std(0xa4533a, 0.9);
  for (const x of [0.62, 1.38]) S.add(S.mesh(new T.BoxGeometry(0.16, 0.3, 0.2), brick, base(PT).multiply(M4(x, 0.15, -0.35))), false);
  S.add(S.mesh(new T.BoxGeometry(0.95, 0.04, 0.24), wood, base(PT).multiply(M4(1.0, 0.32, -0.35))), false);
  S.blob(PT, 0.45, 1.0, -0.35);
  const cupGeoDry = lathe(PROF[4], 20), shelfAt = (i) => local(PT, 0.75 + i * 0.25, 0.34, -0.35);
  const shelfCups = [0, 1, 2].map((i) => { const m = noPick(new T.Mesh(cupGeoDry, clayDry)); m.position.copy(shelfAt(i)); group.add(m); return m; });
  S.add(S.mesh(lathe([[0, 0], [0.1, 0], [0.16, 0.04], [0.17, 0.08], [0.16, 0.1], [0, 0.1]]), brass, base(PT).multiply(M4(0.55, 0, 0.45))), false);
  S.add(S.mesh(new T.CircleGeometry(0.15, 16).rotateX(-Math.PI / 2), S.std(0x6f8e94, 0.15), base(PT).multiply(M4(0.55, 0.085, 0.45))), false);
  S.add(S.mesh(new T.SphereGeometry(0.22, 12, 8), clayWet, base(PT).multiply(M4(-0.7, 0.04, 0.4, 0, 0, 0, 1, 0.45, 1))), false);
  const matka = lathe([[0, 0], [0.12, 0.01], [0.2, 0.09], [0.22, 0.18], [0.18, 0.28], [0.1, 0.33], [0.09, 0.37], [0.1, 0.39], [0, 0.39]], 20);
  for (const [x, z, s] of [[-0.95, -0.45, 1], [-1.15, -0.2, 0.8], [-0.8, -0.15, 0.7]]) S.add(S.mesh(matka, clayDry, base(PT).multiply(M4(x, 0, z, 0, 0, 0, s))), false);
  const potRec = load('psw-t8y-pot', {}); let potN = potRec.d === S.day ? Math.min(3, potRec.n || 0) : 0, potK = 0, potFrom = 0, potT = -99, flyT = -99, spinT = -99;
  shelfCups.forEach((m, i) => { m.visible = i < potN; });
  S.pick(S.hitBox(PT, 1.2, 0.8, 1.2, 0, 0.4, 0), 'pottery', () => {
    if (S.quiet('pottery', 900) || S.clock - potT < 1.3 || S.clock < flyT + 1.3) return true;
    spinT = S.clock;
    if (potN >= 3 && potK === 0) { S.say(S.tx('pottery', 'full')); return true; }
    potFrom = potK; potK++; potT = S.clock; sfx('plop', { vol: 0.015 });
    S.say(S.tx('pottery', ['center', 'open', 'pull', 'done'][potK - 1]));
    if (potK === 4) {
      flyT = S.clock + 1.7; const slot = potN;
      S.later(2900, () => { shelfCups[slot].visible = true; potN = Math.max(potN, slot + 1); save('psw-t8y-pot', { d: S.day, n: potN }); potK = 0; potFrom = 0; setPot(0, 0, 0); pot.material = clayWet; pot.position.copy(potHome); pot.scale.setScalar(0.01); });
      S.later(3300, () => S.done('pottery'));
    }
    return true;
  });
  function potteryTick(t, dt) {
    const se = S.clock - spinT, spin = se >= 0 && se < 2.2 ? (se < 1.4 ? 9 : (9 * (2.2 - se)) / 0.8) : 0.2;
    wheel.rotation.y += spin * dt;
    const e = S.clock - potT;
    if (e >= 0 && e < 1.25) setPot(potFrom, potK, ease(e / 1.2)); else if (potK > 0) setPot(potK, potK, 0);
    const f = S.clock - flyT;
    if (f >= 0 && f < 1.2) { const u = ease(f / 1.1), to = shelfAt(Math.min(2, potN)); pot.material = clayDry; pot.position.copy(potHome).lerp(to, u); pot.position.y += Math.sin(u * Math.PI) * 0.35; pot.rotation.y = 0; }
    else { pot.rotation.y = wheel.rotation.y; if (pot.scale.x < 1) pot.scale.setScalar(Math.min(1, pot.scale.x + dt * 2.5)); }
  }

  // ---------- G. 크리켓 공 치기 ----------
  const CK = SP.cricket, willow = S.std(0xe8d3a0, 0.6), leather = S.std(0xa3201e, 0.45);
  for (const x of [-0.11, 0, 0.11]) S.add(S.mesh(new T.CylinderGeometry(0.018, 0.018, 0.71, 8), willow, base(CK).multiply(M4(x, 0.355, -0.7))), false);
  for (const x of [-0.055, 0.055]) S.add(S.mesh(new T.CylinderGeometry(0.008, 0.008, 0.11, 6).rotateZ(Math.PI / 2), willow, base(CK).multiply(M4(x, 0.72, -0.7))), false);
  for (const z of [-0.7, 0.5]) S.add(S.mesh(new T.PlaneGeometry(2.6, 0.05).rotateX(-Math.PI / 2), white, base(CK).multiply(M4(0, 0.016, z))), false);
  const bat = new T.Group(); group.add(bat);
  bat.add(S.mesh(new T.BoxGeometry(0.11, 0.56, 0.04), willow, M4(0, -0.43, 0)), S.mesh(new T.CylinderGeometry(0.016, 0.016, 0.3, 8), S.std(0x2b2b2b, 0.8), M4(0, 0, 0)));
  const ball = noPick(new T.Mesh(new T.SphereGeometry(0.036, 12, 8), leather)); group.add(ball);
  // 방망이 자세(손잡이 끝 기준, 날은 아래로): 0 기둥에 기댐 · 1 뒤로 들기 · 2 공 맞힘 · 3 앞으로 휘두름
  const BALL0 = V(0.18, 0.036, 0.35), POSE = [[V(0.2, 0.72, -0.62), new T.Euler(0, 0, -0.25)], [V(0.3, 1.0, 0.05), new T.Euler(2.2, 0.2, 0)], [V(0.22, 0.78, 0.35), new T.Euler(0, 0, 0)], [V(0.15, 1.0, 0.3), new T.Euler(-2.0, -0.3, 0)]];
  const POSE_Q = POSE.map(([, eu]) => new T.Quaternion().setFromEuler(eu)), baseQ = new T.Quaternion(), batQ = new T.Quaternion(), batP = V(0, 0, 0);
  const setBat = (a, b, u) => { batP.copy(POSE[a][0]).lerp(POSE[b][0], u); batQ.copy(POSE_Q[a]).slerp(POSE_Q[b], u); bat.position.copy(local(CK, batP.x, batP.y, batP.z)); baseQ.setFromAxisAngle(V(0, 1, 0), CK.ry); bat.quaternion.copy(baseQ).multiply(batQ); };
  setBat(0, 0, 0); ball.position.copy(local(CK, BALL0.x, BALL0.y, BALL0.z));
  const PAWN = 40, paws = new T.InstancedMesh(new T.PlaneGeometry(0.15, 0.15).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: pawTex, color: 0x5b4a3a, transparent: true, opacity: 0.75, depthWrite: false }), PAWN);
  noPick(paws); paws.frustumCulled = false; group.add(paws);
  const pawT = new Float32Array(PAWN).fill(-99), pawY = new Float32Array(PAWN), pawP = Array.from({ length: PAWN }, () => V(0, 0, 0)), pawM = new T.Matrix4(), pawQ = new T.Quaternion(), pawE = new T.Euler(), pawS = V(1, 1, 1);
  for (let i = 0; i < PAWN; i++) paws.setMatrixAt(i, pawM.makeScale(0.0001, 0.0001, 0.0001));
  let pawI = 0;
  const putPaw = (lx, lz, dx, dz, side) => { const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const i = pawI++ % PAWN; pawP[i].copy(local(CK, lx + dz * 0.045 * side, 0.03, lz - dx * 0.045 * side)); pawY[i] = CK.ry + Math.atan2(-dx, -dz); pawT[i] = S.clock; };
  const fetchOrb = noPick(new T.Sprite(S.glow('255,236,190', 1, 0.25))); fetchOrb.scale.setScalar(0.6); group.add(fetchOrb);
  const HOME = V(0, 0, -0.35), ckLand = V(0, 0, 0), ckStop = V(0, 0, 0), bp = V(0, 0, 0), op = V(0, 0, 0);
  let ckT = -99, ckN = 0, ckFly = 1.3, ckH = 4, ckRun = 2, ckEnd = 0, ckStopT = 0, ckPick = 0, ckLast = -1;
  S.pick(S.hitBox(CK, 1.4, 1.4, 2.2, 0, 0.7, -0.1), 'cricket', () => {
    if (S.quiet('cricket', 1200) || S.clock - ckT < ckEnd) return true;
    const six = ckN > 0 && R() < 0.3, D = six ? 18 + R() * 3 : 10 + R() * 4, lat = (R() - 0.5) * 6;
    ckLand.set(lat, 0, D); ckStop.set(lat * 1.08, 0, D + (six ? 0.7 : 1.8)); ckFly = six ? 2.0 : 1.3; ckH = six ? 7 : 3 + R() * 1.5;
    ckRun = Math.hypot(ckStop.x - HOME.x, ckStop.z - HOME.z) / 6.0; ckStopT = 0.45 + ckFly + 0.8; ckPick = Math.max(0.9 + ckRun, ckStopT + 0.25); ckEnd = ckPick + ckRun + 1.0;
    ckT = S.clock; ckLast = -1; S.later(450, () => sfx('clack', { vol: 0.05, f0: 500 }));
    S.say(S.tx('cricket', ckN++ === 0 ? 'hit' : six ? 'six' : 'again'));
    S.later(ckEnd * 1000, () => S.done('cricket'));
    return true;
  });
  function cricketTick(t) {
    for (let i = 0; i < PAWN; i++) { const age = S.clock - pawT[i]; const k = age < 0 || age > 24 ? 0 : age < 0.25 ? age / 0.25 : Math.min(1, (24 - age) / 6); pawQ.setFromEuler(pawE.set(0, pawY[i], 0)); pawS.setScalar(Math.max(1e-4, k)); pawM.compose(pawP[i], pawQ, pawS); paws.setMatrixAt(i, pawM); }
    paws.instanceMatrix.needsUpdate = true;
    const e = S.clock - ckT;
    if (e < 0 || e > ckEnd) { setBat(0, 0, 0); fetchOrb.material.opacity = 0; ball.position.copy(local(CK, BALL0.x, BALL0.y, BALL0.z)); return; }
    if (e < 0.35) setBat(0, 1, ease(e / 0.35)); else if (e < 0.45) setBat(1, 2, (e - 0.35) / 0.1); else if (e < 0.55) setBat(2, 3, (e - 0.45) / 0.1); else if (e < 1.3) setBat(3, 3, 0); else if (e < 2.1) setBat(3, 0, ease((e - 1.3) / 0.8)); else setBat(0, 0, 0);
    // 공
    if (e < 0.45) bp.copy(BALL0);
    else if (e < 0.45 + ckFly) { const u = (e - 0.45) / ckFly; bp.copy(BALL0).lerp(ckLand, u); bp.y = BALL0.y + Math.sin(u * Math.PI) * ckH * (1 - u * 0.15); }
    else if (e < ckStopT) { const u = (e - 0.45 - ckFly) / 0.8; bp.copy(ckLand).lerp(ckStop, 1 - (1 - u) * (1 - u)); bp.y = 0.036 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.15 * (1 - u); }
    else if (e < ckPick) bp.copy(ckStop).setY(0.036);
    // 작은 빛: 쳐내자마자 달려가 → 공이 서면 물고 → 돌아옴
    let run = false, dx = 0, dz = 0;
    if (e < 0.9) op.copy(HOME);
    else if (e < ckPick) { const u = Math.min(1, (e - 0.9) / ckRun); op.copy(HOME).lerp(ckStop, ease(u)); run = u < 1; dx = ckStop.x - HOME.x; dz = ckStop.z - HOME.z; if (!run) { const a = (e - 0.9 - ckRun) * 4; op.x += Math.cos(a) * 0.3; op.z += Math.sin(a) * 0.3; } }
    else { const u = Math.min(1, (e - ckPick) / ckRun); op.copy(ckStop).lerp(BALL0, ease(u)); run = u < 1; dx = BALL0.x - ckStop.x; dz = BALL0.z - ckStop.z; }
    if (e >= ckPick) { bp.copy(op); bp.y = 0.25; if (e > ckPick + ckRun) bp.copy(BALL0); }
    ball.position.copy(local(CK, bp.x, bp.y, bp.z));
    if (run) { const step = Math.floor(e / 0.24); if (step !== ckLast) { ckLast = step; putPaw(op.x, op.z, dx, dz, step % 2 ? 1 : -1); } }
    fetchOrb.position.copy(local(CK, op.x, 0.22 + (run ? Math.abs(Math.sin(e * 9)) * 0.12 : 0), op.z));
    fetchOrb.material.opacity = Math.max(0, Math.min(1, (e - 0.6) / 0.3, (ckEnd - e) / 0.6)) * 0.95;
  }

  // ---------- H. 타블라 장단 ----------
  const TB = SP.tabla;
  const rugTex = canvasTex(T, 256, 192, (g, w, h) => { g.fillStyle = '#8c1f28'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c27a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = '#1d3f6e'; g.lineWidth = 4; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = '#e8c27a'; g.beginPath(); g.ellipse(w / 2, h / 2, 46, 34, 0, 0, 6.283); g.fill(); g.fillStyle = '#1d3f6e'; g.beginPath(); g.ellipse(w / 2, h / 2, 30, 20, 0, 0, 6.283); g.fill(); for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#e8c27a' : '#d9733a'; g.beginPath(); g.arc(40 + k * 19.5, 34, 4, 0, 6.283); g.arc(40 + k * 19.5, h - 34, 4, 0, 6.283); g.fill(); } });
  S.add(S.mesh(new T.PlaneGeometry(1.3, 0.95).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }), base(TB).multiply(M4(0, 0.02, 0.2))), false);
  S.add(S.mesh(new T.BoxGeometry(0.5, 0.08, 0.36), new T.MeshStandardMaterial({ map: blockTex, roughness: 0.9 }), base(TB).multiply(M4(0, 0.06, 0.52))), false);
  const headTex = (off) => canvasTex(T, 128, 128, (g, w, h) => { g.fillStyle = '#efe3c8'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 6.283); g.fill(); g.strokeStyle = '#3a2a1c'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 6.283); g.stroke(); g.fillStyle = '#1a1714'; g.beginPath(); g.arc(w / 2 + off * w, h / 2, w * 0.2, 0, 6.283); g.fill(); });
  const DRUMS = [
    { x: 0.15, shell: lathe([[0, 0], [0.085, 0], [0.095, 0.06], [0.09, 0.16], [0.078, 0.24], [0, 0.24]], 18), mat: S.std(0x7a3f22, 0.55), top: 0.24, r: 0.074, tex: headTex(0) },
    { x: -0.17, shell: lathe([[0, 0], [0.06, 0], [0.1, 0.05], [0.12, 0.12], [0.115, 0.18], [0.108, 0.2], [0, 0.2]], 20), mat: S.std(0xb87333, 0.35, { metalness: 0.65 }), top: 0.2, r: 0.106, tex: headTex(0.12) },
  ].map((d) => {
    S.add(S.mesh(new T.TorusGeometry(d.r * 0.85, 0.022, 6, 18).rotateX(Math.PI / 2), S.std(0x5b3b8a, 0.9), base(TB).multiply(M4(d.x, 0.04, 0.1))), false);
    S.add(S.mesh(d.shell, d.mat, base(TB).multiply(M4(d.x, 0.05, 0.1))), false);
    const head = noPick(new T.Mesh(new T.CircleGeometry(d.r, 22).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: d.tex, roughness: 0.6 })));
    head.position.copy(local(TB, d.x, 0.05 + d.top + 0.002, 0.1)); head.rotation.y = TB.ry; group.add(head);
    const ring = noPick(new T.Sprite(S.glow('255,226,170', 0.9, 0.35))); ring.position.copy(head.position).add(V(0, 0.04, 0)); group.add(ring);
    return { ...d, head, ring, hit: -99 };
  });
  let tbT = -99, tbK = 0, tbI = 0, tbP = null;
  S.pick(S.hitBox(TB, 1.0, 0.7, 0.9, 0, 0.35, 0.15), 'tabla', () => {
    if (S.quiet('tabla', 900) || (tbP && S.clock - tbT < tbP.len + 0.3)) return true;
    tbP = TB_PAT[tbK % TB_PAT.length]; tbI = 0; tbT = S.clock;
    const muted = siteMuted();
    if (!muted) { playNotes(tbP.hi, 'wood', 0.11, 1.4); playNotes(tbP.lo, 'box', 0.15, 1.1); }
    S.say(muted ? S.tx('tabla', 'muted') : tbK === 0 ? S.tx('tabla', 'play') : S.tx('tabla', 'next', { bol: tbP.bol[S.L() ? 1 : 0] }));
    tbK++; S.later(tbP.len * 1000 + 400, () => S.done('tabla'));
    return true;
  });
  function tablaTick() {
    const e = S.clock - tbT;
    if (tbP) while (tbI < tbP.ev.length && tbP.ev[tbI][0] <= e) { const k = tbP.ev[tbI][1]; if (k !== 'l') DRUMS[0].hit = S.clock; if (k !== 'h') DRUMS[1].hit = S.clock; tbI++; }
    for (const d of DRUMS) { const a = S.clock - d.hit, k = a >= 0 && a < 0.6 ? Math.exp(-a * 9) : 0; d.head.scale.set(1 + k * 0.06, 1, 1 + k * 0.06); d.head.position.y = local(TB, d.x, 0.05 + d.top + 0.002, 0.1).y + k * 0.008; d.ring.material.opacity = k * 0.8; d.ring.scale.setScalar(0.12 + (1 - k) * 0.3); }
  }

  // ---------- I. 연꽃 물길: 매시 15분부터 3분 ----------
  const WATER_Y = 0.065, LOT = [];
  for (const [a, b] of [[9.6, 18.4], [23.6, 36.4]]) for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) { const d = sg * (a + ((b - a) * (k + 0.5)) / 5), off = (k % 2 ? 0.42 : -0.42) * (sg > 0 ? 1 : -1); LOT.push([d, off * 0.85], [off, d]); }
  const lotN = LOT.length, OUTER = 8, INNER = 6, PET = OUTER + INNER;
  const petalGeo = (() => {
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.05, 0.03, 0.055, 0.12, 0, 0.18); sh.bezierCurveTo(-0.055, 0.12, -0.05, 0.03, 0, 0);
    const g = new T.ShapeGeometry(sh, 6), p = g.attributes.position, col = new Float32Array(p.count * 3), c0 = new T.Color(0xfff2f6), c1 = new T.Color(0xf06a9a), c = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (y / 0.18) ** 2 * 0.035 + x * x * 2.2); c.copy(c0).lerp(c1, Math.min(1, (y / 0.18) ** 1.4)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  })();
  const petalM = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55, emissive: 0xff7aa8, emissiveIntensity: 0.04 });
  const petals = new T.InstancedMesh(petalGeo, petalM, lotN * PET); noPick(petals); petals.frustumCulled = false; group.add(petals);
  const padGeo = new T.CircleGeometry(0.3, 18, 0.35, Math.PI * 2 - 0.7).rotateX(-Math.PI / 2);
  const pads = new T.InstancedMesh(padGeo, S.std(0x2f6e32, 0.85, { side: T.DoubleSide }), lotN * 2); pads.frustumCulled = false; group.add(pads);
  const pods = new T.InstancedMesh(new T.CylinderGeometry(0.032, 0.022, 0.03, 10), S.std(0xe9c94a, 0.5, { emissive: 0x6a5410, emissiveIntensity: 0.3 }), lotN); noPick(pods); pods.frustumCulled = false; group.add(pods);
  const lotYaw = LOT.map(() => R() * 6.283), lotS = LOT.map(() => 1.1 + R() * 0.35), lm = new T.Matrix4(), lq = new T.Quaternion(), le = new T.Euler(0, 0, 0, 'YXZ'), lp = V(0, 0, 0), ls = V(1, 1, 1);
  LOT.forEach(([x, z], i) => {
    for (let j = 0; j < 2; j++) { const a = lotYaw[i] + j * 2.4, r = j ? 0.38 : 0; lp.set(x + Math.cos(a) * r * (Math.abs(x) < 2 ? 0.6 : 1), WATER_Y + 0.004 + j * 0.002, z + Math.sin(a) * r * (Math.abs(z) < 2 ? 0.4 : 1)); lq.setFromEuler(le.set(0, a, 0)); ls.setScalar(lotS[i] * (j ? 0.6 : 1)); lm.compose(lp, lq, ls); pads.setMatrixAt(i * 2 + j, lm); }
  });
  pads.instanceMatrix.needsUpdate = true;
  let loU = -1;
  function setLotus(u, t) {
    LOT.forEach(([x, z], i) => {
      const sw = u > 0 ? Math.sin(t * 0.8 + i) * 0.04 * u : 0, s = lotS[i] * (0.7 + 0.3 * u), cy = WATER_Y + 0.02;
      for (let j = 0; j < PET; j++) {
        const outer = j < OUTER, n = outer ? OUTER : INNER, k = outer ? j : j - OUTER, yaw = lotYaw[i] + (k / n) * 6.283 + (outer ? 0 : 0.4);
        const tilt = outer ? 0.2 + u * 0.95 + sw : 0.1 + u * 0.55 + sw * 0.5;
        lp.set(x, cy, z); lq.setFromEuler(le.set(tilt, yaw, 0)); ls.setScalar(s * (outer ? 1 : 0.82)); lm.compose(lp, lq, ls); petals.setMatrixAt(i * PET + j, lm);
      }
      lp.set(x, cy + 0.01, z); lq.identity(); ls.setScalar(Math.max(1e-4, u) * lotS[i]); lm.compose(lp, lq, ls); pods.setMatrixAt(i, lm);
    });
    petals.instanceMatrix.needsUpdate = true; pods.instanceMatrix.needsUpdate = true; petalM.emissiveIntensity = 0.04 + u * 0.3;
  }
  const SPK = 70, spkPos = new Float32Array(SPK * 3), spkD = Array.from({ length: SPK }, (_, i) => ({ lot: i % lotN, ph: R() * 6.283, sp: 0.15 + R() * 0.25, r: 0.3 + R() * 0.8 }));
  const spkGeo = new T.BufferGeometry(); spkGeo.setAttribute('position', new T.BufferAttribute(spkPos, 3));
  const sparks = noPick(new T.Points(spkGeo, new T.PointsMaterial({ size: 0.28, map: radialTex(T, '255,190,215', 1, 0.25), color: 0xffd6e6, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })));
  sparks.frustumCulled = false; sparks.visible = false; group.add(sparks);
  let loWas = false, loTold = -1, loNext = 0;
  const raga = [[60, 0.5], [62, 0.5], [64, 0.5], [66, 0.5], [67, 1.0], [69, 0.5], [71, 0.5], [72, 1.2], [71, 0.5], [67, 0.5], [64, 0.5], [62, 0.5], [60, 1.6]];
  S.pick(pads, 'lotus', () => { if (S.quiet('lotus', 4000)) return true; S.say(S.tx('lotus', hourly(15, 3) >= 0 ? 'bloom' : 'wait')); return true; });
  function lotusTick(t) {
    const now = new Date(), s = hourly(15, 3, now), me = S.me(), dc = me ? Math.hypot(me.x, me.z) : 999;
    if (s >= 0 && !loWas && loTold !== now.getHours()) { loTold = now.getHours(); if (dc < 95) S.say(S.tx('lotus', siteMuted() ? 'muted' : 'start')); loNext = 0; }
    loWas = s >= 0;
    if (s >= 0 && dc < 60 && s >= loNext) { playNotes(raga, 'pluck', 0.07, 2.6); loNext = s + 30; }
    const u = ease(s < 0 ? 0 : Math.min(1, s / 18, (180 - s) / 15));
    if (u > 0 || loU !== 0) { setLotus(u, t); loU = u; }
    sparks.visible = u > 0.02;
    if (sparks.visible) {
      sparks.material.opacity = u * 0.85;
      for (let i = 0; i < SPK; i++) { const q = spkD[i], [x, z] = LOT[q.lot], h = ((t * q.sp + q.ph) % 1.6); spkPos[i * 3] = x + Math.cos(q.ph + t * 0.3) * q.r * 0.5; spkPos[i * 3 + 1] = WATER_Y + 0.1 + h; spkPos[i * 3 + 2] = z + Math.sin(q.ph + t * 0.3) * q.r * 0.5; }
      spkGeo.attributes.position.needsUpdate = true;
    }
  }

  // ---------- 실사 모델 ----------
  S.want(CA, () => S.model('charpai', { x: 1.95, ry: Math.PI / 2, rough: 0.85 }, (geo, mat) => {
    const p = geo.attributes.position; let seat = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.abs(x) < 0.7 && z > 0.2 && y < 0.75 && y > seat) seat = y; }
    if (seat > 0.3 && seat < 0.7) setSeat(seat);
    S.real(geo, lit(mat, 0.12), base(CA), charpaiCode);
  }), 70);
  S.want(RK, () => S.model('rickshaw', { l: 2.6, ry: Math.PI / 2, rough: 0.55 }, (geo, mat) => S.real(geo, lit(mat, 0.14), null, rkCode, rk)), 80);
  S.want(PC, () => S.model('peacock', { h: 1.35, rough: 0.5 }, (geo, mat) => S.real(geo, lit(mat, 0.16), null, pcCode, pcIn)), 80);
  S.want(CR, () => S.model('carrom', { w: 0.9, rough: 0.6 }, (geo, mat) => {
    const p = geo.attributes.position; let top = 0;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.abs(x) < 0.3 && Math.abs(z) < 0.3 && y > top) top = y; }
    if (top > 0.3 && top < 0.9) CR_TOP = top;
    S.real(geo, lit(mat, 0.12), base(CR), carromCode);
    S.add(S.mesh(new T.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), boardM, base(CR).multiply(M4(0, CR_TOP + 0.002, 0))), false); // 실사 판 위 무늬 판(구워진 말 그림을 가리고 움직이는 말만 보이게)
  }), 70);
  S.want(PP, () => S.model('puppet', { h: PUP_H, rough: 0.7 }, (geo, mat) => {
    lit(mat, 0.15); const m2 = mat.clone(); m2.color = new T.Color(0xffd9c4);
    PUPS.forEach((q, i) => { q.inner.clear(); q.inner.add(noPick(new T.Mesh(geo, i ? m2 : mat))); });
  }), 75);

  function update(t, dt) {
    S.tick(t);
    chaiTick(t); rickTick(t, dt); peacockTick(t); carromTick(); puppetTick(t); potteryTick(t, dt); cricketTick(t); tablaTick(); lotusTick(t);
  }
  function dispose() { S.dispose(); }
  return { group, spots: SP, update, pickables: S.pickables, camera: S.camera, get viewing() { return S.view.on; }, dispose };
}
