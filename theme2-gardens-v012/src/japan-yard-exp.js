// 테마6 일본 명소 성곽 · 체험 아홉 가지 japan-yard-exp.js (2026-12-26, 김민찬 대표 지시 "테마 4~8까지 한 테마씩 체험요소 알아서 정해서 적용")
// 이미 있는 사슴 센베이 · 범종 · 도로 나가시 · 에마(japan-exp.js), 이름 조개 선반(japan-shore-exp.js)과 겹치지 않게,
// 일본 거리 · 정원 · 겨울 놀이에서 아이와 함께하던 것들로 골랐음. 천 개의 도리이 · 대불전 · 오층탑 바로 앞에는 두지 않음.
// 불 · 태우기 · 날려 보내기 없음(대나무 잠자리 · 종이학은 제자리로 돌아옴). 고정 글에 숫자 4 없음. 점수 · 순위 없음.
//   A. 바닷가 붉은 평상 말차(野点)   바닷가 산책로 난간 앞. 앉으면 바다 위 도리이와 후지산을 봄. 아이 몫 경단은 하루 세 꼬치까지 남음
//   B. 따뜻한 캔 자판기(自動販売機)   입구 광장 동쪽 담 앞. 덜컹 나온 캔 하나는 손에, 아이 몫 캔은 옆 빈 캔 통 위에(하루 세 캔까지)
//   C. 시시오도시(鹿威し)            금각사 연못 남동쪽 물가. 늘 물이 졸졸 차서 기울고, 누르면 바로 기울어 '딱'
//   D. 겐다마(けん玉)                금각사 연못 남쪽 잔디(벤치 옆). 큰 접시 · 꼬챙이 받기를 번갈아
//   E. 대나무 잠자리(竹とんぼ)        입구 광장 서쪽. 빙글빙글 올라갔다가 기둥 위로 돌아옴
//   F. 눈토끼(雪うさぎ)              대나무숲 · 온천 마당 눈밭 돌 위. 하루 세 마리까지 남음
//   G. 종이학 줄(千羽鶴)             천수각 앞 광장 서쪽. 한 마리씩 접어 줄에 꿰면 이 기기에 계속 남음
//   H. 팽이(独楽)                    바닷가 산책로 서쪽. 판 위에서 윙윙 돌다가 쓰러짐
//   I. 꽃보라(花吹雪)                매시 25분부터 3분, 벚꽃잎 소용돌이가 천수각을 휘감아 올라감(시작하면 알림)
// 실사: Tripo 사진 → 3D 모델(assets/jp-yard-exp/jy-*-v1.glb). 가까이 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t6-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme6-japan.js): 입장 6초 뒤 createJapanYardExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, onDone })
//   → 매 프레임 JY.update(t, dt), 카메라 JY.camera(camera)(앉았을 때만 true), 누르기 JY.pickables(onPick 있음), 충돌 jpYardBlocks() 원 [x, z, r].
import { load, save, canvasTex, radialTex, sfx, siteMuted } from './exp-kit.js?v=20261222s1';
import { createStage, noPick, hourly } from './exp-stage.js?v=20261226px1';

export const JP_YARD_SPOTS = {
  tea: { x: -3, z: -120.6, ry: Math.PI }, // 바닷가 산책로 난간(z -125.5) 앞, 가로등(-10 · 5, -122) 사이. 앉으면 북쪽 바다: 왼쪽 후지산 · 오른쪽 바다 위 도리이
  vend: { x: 31, z: 63.2, ry: -Math.PI / 2 }, // 입구 광장 동쪽 담 앞, 깃대(30.6, 58 · 68.5) 사이. 앞이 서쪽(광장)
  shishi: { x: -13.6, z: 12.8, ry: Math.PI / 4 }, // 금각사 연못 남동쪽 물가(연못 끝 x -15.5). 앞이 남동쪽 잔디, 물그릇은 연못 쪽
  kendama: { x: -26.3, z: 16.4, ry: 0 }, // 금각사 연못 남쪽 잔디, 벤치(-29, 17) 옆. 앞이 남쪽
  tombo: { x: -26, z: 57, ry: Math.PI / 2 }, // 입구 광장 서쪽. 앞이 동쪽(가운데 길)
  usagi: { x: -11.2, z: -87.4, ry: Math.PI / 2 }, // 대나무숲 · 온천 마당 눈밭. 앞이 동쪽(자갈길)
  crane: { x: -11.5, z: -33.6, ry: 0 }, // 천수각 앞 광장 서쪽, 가운데 길 옆(벚나무 (-17.6, -33.2) · (-12.8, -24.2) 사이 빈자리). 앞이 남쪽
  koma: { x: -28, z: -114, ry: 0 }, // 바닷가 산책로 서쪽
};
export const JP_YARD_MAP = [
  { id: 'tea', icon: '🍵', label: ['바닷가 말차 한 잔', 'Matcha by the sea', '海辺の野点', '海边抹茶', '海邊抹茶'] },
  { id: 'vend', icon: '🥫', label: ['따뜻한 캔 자판기', 'Warm-drink vending machine', 'あったか自販機', '热饮自动售货机', '熱飲自動販賣機'] },
  { id: 'shishi', icon: '🎋', label: ['시시오도시', 'Shishi-odoshi', '鹿威し', '惊鹿(添水)', '驚鹿(添水)'] },
  { id: 'kendama', icon: '🪀', label: ['겐다마', 'Kendama', 'けん玉', '剑玉', '劍玉'] },
  { id: 'tombo', icon: '🍃', label: ['대나무 잠자리', 'Bamboo copter', '竹とんぼ', '竹蜻蜓', '竹蜻蜓'] },
  { id: 'usagi', icon: '🐇', label: ['눈토끼', 'Snow bunny', '雪うさぎ', '雪兔', '雪兔'] },
  { id: 'crane', icon: '🕊️', label: ['종이학 줄', 'Paper crane strings', '千羽鶴', '千纸鹤', '千紙鶴'] },
  { id: 'koma', icon: '🌀', label: ['팽이 돌리기', 'Spinning top', '独楽回し', '转陀螺', '轉陀螺'] },
].map((e) => ({ ...e, x: JP_YARD_SPOTS[e.id].x, z: JP_YARD_SPOTS[e.id].z, ry: JP_YARD_SPOTS[e.id].ry }));
// 사람 막기: 원 [x, z, r] (테마 circ() 에 그대로 넣음)
export function jpYardBlocks(S = JP_YARD_SPOTS) {
  const at = (s, lx, lz) => { const c = Math.cos(s.ry), n = Math.sin(s.ry); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };
  return [
    [...at(S.tea, -0.6, 0), 0.42], [...at(S.tea, 0, 0), 0.42], [...at(S.tea, 0.6, 0), 0.42], [...at(S.tea, 0, 0.95), 0.3],
    [...at(S.vend, 0, -0.05), 0.62], [...at(S.vend, 0.75, 0.1), 0.24], [...at(S.shishi, 0.2, -0.1), 0.62],
    [S.kendama.x, S.kendama.z, 0.28], [S.tombo.x, S.tombo.z, 0.26], [...at(S.usagi, -0.3, 0), 0.36], [...at(S.usagi, 0.3, 0), 0.36],
    [...at(S.crane, -1.05, 0), 0.22], [...at(S.crane, 1.05, 0), 0.22], [...at(S.crane, 0, 0), 0.5], [S.koma.x, S.koma.z, 0.46],
  ];
}

const TXT = {
  tea: {
    sit: ['🍵 붉은 평상에 앉아 말차 한 잔을 받았어요. 앞 쟁반에는 아이 몫 경단도 한 꼬치. 바다 위 도리이 너머, 왼쪽 멀리 후지산이 보여요. 걸으면 일어나요.', '🍵 You sit on the red bench and receive a bowl of matcha. On the tray in front is a skewer of dango for your little one. Beyond the torii in the sea, Mount Fuji rises far to the left. Walk to stand up.'],
    more: ['🍡 아이 몫 경단을 한 꼬치 더 놓았어요. 봄이면 벚꽃 아래서 먹던 세 빛깔 하나미 경단이에요.', '🍡 You set out one more skewer of dango for your little one, the three-colored hanami dango eaten under cherry blossoms.'],
    full: ['🍵 오늘 아이 몫 경단은 세 꼬치 모두 놓였어요. 천천히 바다를 바라봐요.', "🍵 Today's three skewers of dango are all set out for your little one. Take your time looking at the sea."],
    off: ['평상에서 일어나기', 'Stand up'],
  },
  vend: {
    buy: ["🥫 덜컹! 따뜻한 {drink} 캔이 나왔어요. 일본 자판기는 겨울이면 빨간 '따뜻한(あったか~い)' 칸이 생겨요. 한 캔 더 뽑아 아이 몫으로 옆 통 위에 올려 두었어요.", '🥫 Clunk! A warm can of {drink} drops out. In winter, Japanese vending machines add a red "warm" row. You buy one more and set it on the bin beside you for your little one.'],
    again: ['🥫 덜컹! 이번에는 따뜻한 {drink}. 두 손이 금세 따뜻해져요.', '🥫 Clunk! This time a warm {drink}. Both hands warm up right away.'],
    full: ['🥫 덜컹! 따뜻한 {drink}. 아이 몫 캔은 오늘 세 개가 나란히 놓여 있어요.', "🥫 Clunk! A warm {drink}. Three cans already stand side by side for your little one today."],
  },
  shishi: {
    clack: ["🎋 대나무 통에 물이 차서 기울더니 '딱!' 하고 돌을 쳤어요. 시시오도시는 원래 정원에 내려오는 사슴과 멧돼지를 쫓던 소리였는데, 지금은 고요함을 더 깊게 들려주는 소리예요.", "🎋 The bamboo tube fills, tips, and strikes the stone with a crisp 'tok!'. The shishi-odoshi once scared deer and boar from gardens; now its sound makes the stillness feel deeper."],
    muted: ["🎋 대나무 통이 기울어 돌을 쳤어요. 지금은 음소거 중이라 물만 졸졸 흘러요. 오른쪽 위 음소거를 풀면 '딱' 소리가 들려요.", "🎋 The bamboo tube tips and strikes the stone. Sound is muted, so only the water trickles. Turn sound on at the top right to hear the 'tok'."],
  },
  kendama: {
    cup: ['🪀 겐다마를 휙! 공이 크게 돌아 큰 접시에 쏙 올라앉았어요. 일본 아이들이 학교 운동장에서 즐겨 하던 놀이예요.', '🪀 Swing! The ball loops up and settles into the big cup. Japanese children have long played kendama in schoolyards.'],
    spike: ['🪀 이번에는 공 구멍이 꼬챙이에 쏙! 아이가 옆에서 눈을 반짝이며 봐 줄 것 같아요.', '🪀 This time the ball lands right on the spike! You can almost see your little one watching with bright eyes.'],
  },
  tombo: {
    fly: ['🍃 두 손바닥으로 비벼 대나무 잠자리를 띄웠어요. 빙글빙글 높이 올라갔다가 살랑살랑 기둥 위로 돌아와요. 옛 일본 아이들이 손수 깎아 만들던 장난감이에요.', '🍃 You spin the bamboo copter between your palms. It whirls up high, then flutters back down onto its post. Children in old Japan carved these by hand.'],
    again: ['🍃 빙글빙글, 대나무 잠자리가 바람을 타고 올라갔다 내려와요.', '🍃 Round and round, the bamboo copter rides the breeze up and back down.'],
  },
  usagi: {
    make: ['🐇 눈을 뭉쳐 눈토끼를 만들었어요. 빨간 남천 열매로 눈을, 초록 잎으로 귀를 달았어요. 오늘 하루 여기 그대로 있어요.', '🐇 You pat snow into a little snow bunny, with red nandina berries for eyes and green leaves for ears. It will stay here all day.'],
    full: ['🐇 오늘은 눈토끼 세 마리가 나란히 앉아 있어요. 아이와 함께 눈밭을 걷던 날이 생각나요.', '🐇 Three snow bunnies sit side by side today. It brings back the days you walked through the snow together.'],
  },
  crane: {
    fold: ['🕊️ 종이학 한 마리를 접어 줄에 꿰었어요. 일본에서는 종이학 천 마리를 접으면 소원이 이루어진다고 믿어요(센바즈루). 아이를 생각하며 접은 학은 이 줄에 계속 남아요.', '🕊️ You fold a paper crane and thread it onto a string. In Japan people believe a thousand folded cranes make a wish come true (senbazuru). The cranes you fold for your little one stay on these strings.'],
    again: ['🕊️ 한 마리 더 접어 꿰었어요. 줄이 조금씩 채워지고 있어요.', '🕊️ You fold and thread one more. The strings are slowly filling up.'],
    full: ['🕊️ 줄이 가득 찼어요. 그래도 학을 접는 마음은 계속 이어져요.', '🕊️ The strings are full, but the folding goes on in your heart.'],
  },
  koma: {
    spin: ['🌀 팽이 끈을 감아 휙 던졌어요. 팽이가 판 위에서 윙윙 돌아요. 일본에서는 설날에 팽이를 돌리며 새해가 술술 잘 돌아가기를 바란대요.', '🌀 You wind the cord and throw. The top hums as it spins on the board. In Japan people spin tops at New Year, hoping the year ahead turns smoothly.'],
    again: ['🌀 윙윙, 팽이가 오래오래 돌아요.', '🌀 Hmmm, the top keeps spinning on and on.'],
  },
  sakura: {
    start: ['🌸 봄바람이 불어 벚꽃잎이 천수각을 휘감으며 올라가요. 일본에서는 이런 꽃잎 바람을 하나후부키(꽃보라)라고 불러요. 하늘을 올려다보세요.', '🌸 A spring wind sweeps cherry petals up around the castle keep. In Japan this is called hanafubuki, a blizzard of blossoms. Look up at the sky.'],
  },
};
const DRINKS = [
  { n: ['코코아', 'cocoa'], c: 0x7a4a2b }, { n: ['보리차', 'barley tea'], c: 0xc9a14a }, { n: ['옥수수 수프', 'corn soup'], c: 0xf0c23a },
  { n: ['단팥죽(오시루코)', 'sweet red bean soup (oshiruko)'], c: 0x8e2b35 }, { n: ['밀크티', 'milk tea'], c: 0xd9b48a }, { n: ['녹차', 'green tea'], c: 0x4f8a3c },
];
const CRANE_COL = [0xd9433a, 0xf2a6b5, 0xf6d66b, 0x7cc4b8, 0x8fb6e8, 0xf7f4ee, 0xb89ad6, 0xf39a4b, 0x9ccf7a];

export function createJapanYardExperiences(o) {
  const S = createStage(o, { name: 'japan-yard-exp', TXT, SPOTS: JP_YARD_SPOTS, dir: 'jp-yard-exp', prefix: 'jy-' });
  const { T, group, SP, V, M4, base, local } = S, R = Math.random;
  const v3 = new T.Vector3(), up = new T.Vector3(0, 1, 0), ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const wood = S.std(0x8a6038, 0.75), darkWood = S.std(0x4a2f1c, 0.7), stone = S.std(0x8d9096, 0.92), felt = S.std(0xb3261e, 0.85);
  const bambooG = S.std(0x8fa85a, 0.5), bambooY = S.std(0xc8b071, 0.6), snowM = S.std(0xf6f8fc, 0.95), waterM = S.std(0xcfe8ff, 0.08, { transparent: true, opacity: 0.6, depthWrite: false });
  const lineBetween = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); v3.copy(b).sub(a); const L = v3.length() || 1e-3; m.quaternion.setFromUnitVectors(up, v3.multiplyScalar(1 / L)); m.scale.set(1, L, 1); };
  const steamSprite = (s) => { const st = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.55, 0.18), transparent: true, depthWrite: false, opacity: 0 }))); st.scale.setScalar(s); group.add(st); return st; };

  // ---------- A. 바닷가 붉은 평상 말차(野点) ----------
  const TE = SP.tea; let BENCH_H = 0.46;
  const teaCode = S.body(S.mesh(new T.BoxGeometry(1.8, 0.07, 0.62), felt, base(TE).multiply(M4(0, 0.43, 0))));
  for (const [lx, lz] of [[-0.8, -0.24], [0.8, -0.24], [-0.8, 0.24], [0.8, 0.24]]) teaCode.add(S.mesh(new T.BoxGeometry(0.06, 0.4, 0.06), darkWood, base(TE).multiply(M4(lx, 0.2, lz))));
  teaCode.add(S.mesh(new T.CylinderGeometry(0.018, 0.022, 2.3, 8), bambooY, base(TE).multiply(M4(0.62, 1.15, -0.42))), S.mesh(new T.ConeGeometry(1.25, 0.42, 28, 1, true), S.std(0xc4302b, 0.7, { side: T.DoubleSide }), base(TE).multiply(M4(0.62, 2.18, -0.42))));
  S.blob(TE, 1.1);
  const TX = 0.3, TZ = 1.25, TY = 0.45; // 앉은 눈에 보이게 앞 오른쪽 작은 상
  const tray = S.body(S.mesh(new T.BoxGeometry(0.56, 0.035, 0.36), wood, base(TE).multiply(M4(TX, TY, TZ))));
  for (const [lx, lz] of [[-0.24, -0.14], [0.24, -0.14], [-0.24, 0.14], [0.24, 0.14]]) tray.add(S.mesh(new T.BoxGeometry(0.03, TY - 0.01, 0.03), darkWood, base(TE).multiply(M4(TX + lx, (TY - 0.01) / 2, TZ + lz))));
  const bowlGeo = new T.LatheGeometry([[0, 0], [0.034, 0], [0.04, 0.008], [0.056, 0.022], [0.063, 0.05], [0.064, 0.064]].map(([x, y]) => new T.Vector2(x, y)), 20);
  S.add(S.mesh(bowlGeo, S.std(0x3b2f2a, 0.45, { side: T.DoubleSide }), base(TE).multiply(M4(TX - 0.13, TY + 0.018, TZ))), false);
  S.add(S.mesh(new T.CircleGeometry(0.058, 20).rotateX(-Math.PI / 2), S.std(0x86a83f, 0.35), base(TE).multiply(M4(TX - 0.13, TY + 0.068, TZ))), false);
  const teaSteam = steamSprite(0.16); teaSteam.position.copy(local(TE, TX - 0.13, TY + 0.15, TZ));
  S.add(S.mesh(new T.CylinderGeometry(0.09, 0.08, 0.012, 20), S.std(0xf3efe6, 0.35), base(TE).multiply(M4(TX + 0.13, TY + 0.024, TZ))), false);
  const dangoMat = [S.std(0xf2a3b6, 0.6), S.std(0xf7f2e6, 0.6), S.std(0x9fc47c, 0.6)], stickMat = S.std(0xd8c08a, 0.7), ballGeo = new T.SphereGeometry(0.017, 12, 8);
  const skewers = [-0.035, 0, 0.035].map((dz, i) => {
    const g = new T.Group(); g.add(noPick(new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.15, 5).rotateZ(Math.PI / 2), stickMat)));
    for (let k = 0; k < 3; k++) { const b = noPick(new T.Mesh(ballGeo, dangoMat[k])); b.position.x = -0.035 + k * 0.034; g.add(b); }
    g.position.copy(local(TE, TX + 0.13, TY + 0.048, TZ + dz)); g.rotation.y = TE.ry + 0.15 * (i - 1); g.visible = false; group.add(g); return g;
  });
  const dangoRec = load('psw-t6-dango', {}); let dangoN = dangoRec.d === S.day ? Math.min(3, dangoRec.n || 0) : 0;
  skewers.forEach((g, i) => { g.visible = i < dangoN; });
  S.pick(S.hitBox(TE, 2.0, 1.0, 1.0), 'tea', () => {
    if (S.quiet('tea', 1500)) return true;
    const seated = S.view.on && S.view.kind === 'tea';
    if (!seated) {
      if (S.view.on) S.view.end(true);
      S.view.start({ kind: 'tea', dur: 240, fov: 60, off: TXT.tea.off, at: () => local(TE, 0, BENCH_H + 0.72, -0.08), look: () => local(TE, 0, BENCH_H + 0.72 - 20, 100) });
    }
    let added = false;
    if (dangoN < 3 && (seated || dangoN === 0)) { skewers[dangoN].visible = true; dangoN++; save('psw-t6-dango', { d: S.day, n: dangoN }); sfx('plop', { vol: 0.025 }); added = true; }
    S.say(S.tx('tea', !seated ? 'sit' : added ? 'more' : 'full'));
    return true;
  });
  function teaTick(t) { teaSteam.material.opacity = 0.13 + Math.sin(t * 1.3) * 0.05; teaSteam.position.y = local(TE, 0, TY + 0.15, 0).y + ((t * 0.05) % 0.12); }

  // ---------- B. 따뜻한 캔 자판기 ----------
  const VE = SP.vend;
  const vendTex = canvasTex(T, 128, 256, (g, w, h) => {
    g.fillStyle = '#f4f6f9'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f5fae'; g.fillRect(0, 0, w, 30); g.fillStyle = '#cfe2ff'; g.fillRect(8, 6, w - 16, 18);
    g.fillStyle = '#20242c'; g.fillRect(8, 36, w - 16, 118);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { g.fillStyle = ['#c8402e', '#f0c23a', '#7a4a2b', '#4f8a3c', '#d9b48a', '#2f6fb3'][(c + r * 2) % 6]; g.fillRect(14 + c * 17, 46 + r * 54, 12, 30); g.fillStyle = r ? '#2f6fb3' : '#d23a2e'; g.fillRect(12 + c * 17, 82 + r * 54, 16, 6); g.fillStyle = '#fafafa'; g.beginPath(); g.arc(20 + c * 17, 94 + r * 54, 3, 0, 6.283); g.fill(); }
    g.fillStyle = '#9aa3ad'; g.fillRect(96, 166, 20, 34); g.fillStyle = '#1c2026'; g.fillRect(16, 214, w - 32, 26);
  });
  const vendCode = S.body(S.mesh(new T.BoxGeometry(1.0, 1.83, 0.72), S.std(0xf2f4f7, 0.5), base(VE).multiply(M4(0, 0.915, 0))), S.mesh(new T.PlaneGeometry(0.92, 1.72), new T.MeshStandardMaterial({ map: vendTex, emissive: 0xffffff, emissiveMap: vendTex, emissiveIntensity: 0.4, roughness: 0.4 }), base(VE).multiply(M4(0, 0.92, 0.362))));
  S.blob(VE, 0.75);
  S.add(S.mesh(new T.CylinderGeometry(0.2, 0.18, 0.62, 18), S.std(0x2f6fb3, 0.55), base(VE).multiply(M4(0.75, 0.31, 0.1))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.205, 0.205, 0.03, 18), S.std(0x24508f, 0.5), base(VE).multiply(M4(0.75, 0.625, 0.1))), false);
  S.add(S.mesh(new T.CircleGeometry(0.05, 14).rotateX(-Math.PI / 2), S.std(0x101418, 0.9), base(VE).multiply(M4(0.75, 0.642, 0.1))), false);
  S.blob(VE, 0.26, 0.75, 0.1);
  const canGeo = new T.CylinderGeometry(0.033, 0.033, 0.122, 16), canMats = DRINKS.map((d) => S.std(d.c, 0.35, { metalness: 0.45 }));
  const handCan = noPick(new T.Mesh(canGeo, canMats[0])); handCan.visible = false; group.add(handCan); const handSteam = steamSprite(0.12);
  const binCans = [-0.1, 0, 0.1].map((dx) => { const m = noPick(new T.Mesh(canGeo, canMats[0])); m.position.copy(local(VE, 0.75 + dx, 0.701, 0.1 + (dx ? 0.06 : -0.05))); m.visible = false; group.add(m); return m; });
  const vendRec = load('psw-t6-vend', {}); let vendN = vendRec.d === S.day ? Math.min(3, (vendRec.k || []).length) : 0, vendK = vendRec.d === S.day ? (vendRec.k || []).slice(0, 3) : [], vendAll = load('psw-t6-vend-all', 0) | 0, canT = -99;
  vendK.forEach((k, i) => { binCans[i].material = canMats[k % DRINKS.length]; binCans[i].visible = true; });
  S.pick(S.hitBox(VE, 1.1, 1.9, 0.85), 'vend', () => {
    if (S.quiet('vend', 2600) || S.clock - canT < 6.5) return true;
    const k = vendAll++ % DRINKS.length, d = DRINKS[k]; save('psw-t6-vend-all', vendAll);
    handCan.material = canMats[k]; canT = S.clock; sfx('clack', { vol: 0.06, f0: 170 }); S.later(260, () => sfx('clack', { vol: 0.04, f0: 240 }));
    let key = vendAll === 1 ? 'buy' : 'again';
    if (vendN < 3) { const kk = (k + 2) % DRINKS.length; binCans[vendN].material = canMats[kk]; binCans[vendN].visible = true; vendK.push(kk); vendN++; save('psw-t6-vend', { d: S.day, k: vendK }); if (vendN === 1) key = 'buy'; }
    else key = 'full';
    S.say(S.tx('vend', key, { drink: d.n[S.L() ? 1 : 0] }));
    S.later(2600, () => S.done('vend'));
    return true;
  });
  function vendTick(t) {
    const e = S.clock - canT;
    if (e < 0 || e > 7) { handCan.visible = false; handSteam.material.opacity = 0; return; }
    const u = ease(Math.min(1, Math.max(0, (e - 0.45) / 0.9)));
    handCan.visible = e > 0.45; handCan.position.copy(local(VE, 0, 0.24 + u * 0.82, 0.42 + u * 0.38)); handCan.rotation.y = e * 0.4;
    handSteam.position.copy(handCan.position).y += 0.12 + ((t * 0.06) % 0.1); handSteam.material.opacity = handCan.visible && e < 6.2 ? 0.16 : 0;
    if (e > 6.4) handCan.scale.setScalar(Math.max(0.01, (7 - e) / 0.6)); else handCan.scale.setScalar(1);
  }

  // ---------- C. 시시오도시(鹿威し) ----------
  const SH = SP.shishi, PIV = V(0, 0.6, 0), A_REST = 0.67, A_TIP = -0.5;
  const basinCode = S.body(S.mesh(new T.CylinderGeometry(0.3, 0.34, 0.3, 18), stone, base(SH).multiply(M4(0.62, 0.15, -0.05))));
  const basinWater = S.mesh(new T.CircleGeometry(0.2, 18).rotateX(-Math.PI / 2), waterM, base(SH).multiply(M4(0.62, 0.292, -0.05))); S.add(basinWater, false);
  S.add(S.mesh(new T.DodecahedronGeometry(0.16, 0).scale(1.15, 0.95, 0.9), stone, base(SH).multiply(M4(-0.42, 0.15, 0, 0.3, 0.4, 0.1))), false);
  for (const [x, z, r] of [[-0.2, 0.25, 0.06], [0.15, 0.3, 0.05], [0.95, 0.22, 0.07], [-0.55, -0.2, 0.05]]) S.add(S.mesh(new T.DodecahedronGeometry(r, 0).scale(1, 0.6, 1), stone, base(SH).multiply(M4(x, r * 0.3, z, 0, x * 3, 0))), false);
  for (const z of [-0.075, 0.075]) S.add(S.mesh(new T.CylinderGeometry(0.028, 0.032, 0.7, 8), bambooY, base(SH).multiply(M4(0, 0.35, z))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.006, 0.006, 0.17, 6).rotateX(Math.PI / 2), darkWood, base(SH).multiply(M4(0, 0.6, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.028, 0.03, 1.15, 8), bambooY, base(SH).multiply(M4(0.95, 0.575, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.024, 0.024, 0.5, 8).rotateZ(Math.PI / 2), bambooG, base(SH).multiply(M4(0.72, 1.1, 0))), false);
  S.blob(SH, 0.55, 0.25, 0);
  const tubeG = new T.Group(); tubeG.position.copy(local(SH, PIV.x, PIV.y, PIV.z)); tubeG.rotation.y = SH.ry; group.add(tubeG);
  const tubeR = new T.Group(); tubeG.add(tubeR);
  tubeR.add(noPick(new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.0, 12, 1, true).rotateZ(Math.PI / 2).translate(0.05, 0, 0), new T.MeshStandardMaterial({ color: 0x9db06a, roughness: 0.5, side: T.DoubleSide }))));
  tubeR.add(noPick(new T.Mesh(new T.CircleGeometry(0.045, 12).rotateY(-Math.PI / 2).translate(-0.45, 0, 0), bambooG)));
  for (const x of [-0.2, 0.25]) tubeR.add(noPick(new T.Mesh(new T.TorusGeometry(0.046, 0.006, 5, 14).rotateY(Math.PI / 2).translate(x, 0, 0), bambooY)));
  const MOUTH = V(0.55, 0, 0), streamIn = noPick(new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 1, 5), waterM)), streamOut = noPick(new T.Mesh(new T.CylinderGeometry(0.012, 0.02, 1, 6), waterM));
  group.add(streamIn, streamOut); streamOut.visible = false;
  const SPOUT = local(SH, 0.47, 1.1, 0);
  const ripple = noPick(new T.Mesh(new T.RingGeometry(0.04, 0.06, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }))); ripple.position.copy(local(SH, 0.62, 0.3, -0.05)); group.add(ripple);
  let shPhase = 'fill', shT = 0, shFill = 0, shLoud = false;
  S.pick(S.hitBox(SH, 1.6, 1.3, 0.9, 0.3, 0.65, 0), 'shishi', () => {
    if (S.quiet('shishi', 2600)) return true;
    if (shPhase === 'fill') shFill = Math.max(shFill, 0.86);
    shLoud = true;
    S.later(1500, () => S.say(S.tx('shishi', siteMuted() ? 'muted' : 'clack')));
    S.later(4200, () => S.done('shishi'));
    return true;
  });
  function shishiTick(dt) {
    shT += dt; let a = A_REST;
    if (shPhase === 'fill') { shFill += dt / (shLoud ? 0.9 : 11); a = A_REST - shFill * 0.08; if (shFill >= 1) { shPhase = 'tip'; shT = 0; } }
    else if (shPhase === 'tip') { const u = Math.min(1, shT / 0.32); a = A_REST + (A_TIP - A_REST) * u * u; if (u >= 1) { shPhase = 'pour'; shT = 0; } }
    else if (shPhase === 'pour') { a = A_TIP + Math.sin(shT * 9) * 0.02; if (shT > 0.75) { shPhase = 'back'; shT = 0; } }
    else { const u = Math.min(1, shT / 0.3); a = A_TIP + (A_REST - A_TIP) * u * u; if (u >= 1) { shPhase = 'fill'; shT = 0; shFill = 0; if (shLoud) sfx('clack', { vol: 0.07, f0: 760 }); shLoud = false; ripple.material.opacity = 0.5; ripple.scale.setScalar(1); } }
    tubeR.rotation.z = a;
    tubeR.updateMatrixWorld(true);
    const mouth = tubeR.localToWorld(MOUTH.clone());
    streamIn.visible = shPhase === 'fill'; if (streamIn.visible) lineBetween(streamIn, SPOUT, V(mouth.x, mouth.y + 0.02, mouth.z));
    streamOut.visible = shPhase === 'pour'; if (streamOut.visible) lineBetween(streamOut, mouth, V(mouth.x, local(SH, 0, 0.3, 0).y, mouth.z));
    if (shPhase === 'pour') { ripple.material.opacity = 0.55; ripple.scale.setScalar(1 + shT * 2.2); }
    else if (ripple.material.opacity > 0) { ripple.material.opacity = Math.max(0, ripple.material.opacity - dt * 0.7); ripple.scale.multiplyScalar(1 + dt * 1.4); }
  }

  // ---------- D. 겐다마(けん玉) ----------
  const KD = SP.kendama;
  S.add(S.mesh(new T.CylinderGeometry(0.16, 0.18, 0.7, 14), wood, base(KD).multiply(M4(0, 0.35, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.19, 0.19, 0.04, 16), darkWood, base(KD).multiply(M4(0, 0.72, 0))), false);
  S.blob(KD, 0.26);
  const kdWood = S.std(0xd8b27c, 0.55), kdRed = S.std(0xc8302c, 0.35);
  const cupGeo = (r, d) => new T.LatheGeometry([[0.008, 0], [r * 0.6, 0.002], [r, d]].map(([x, y]) => new T.Vector2(x, y)), 16);
  const kd = new T.Group(); group.add(kd);
  kd.add(noPick(new T.Mesh(new T.CylinderGeometry(0.012, 0.014, 0.19, 10), kdWood)), noPick(new T.Mesh(new T.ConeGeometry(0.011, 0.035, 10).translate(0, 0.112, 0), kdWood)));
  kd.add(noPick(new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 0.1, 10).rotateZ(Math.PI / 2).translate(0, 0.04, 0), kdWood)));
  const bigCup = noPick(new T.Mesh(cupGeo(0.026, 0.016).rotateZ(Math.PI / 2).translate(-0.05, 0.04, 0), kdWood)), smallCup = noPick(new T.Mesh(cupGeo(0.021, 0.013).rotateZ(-Math.PI / 2).translate(0.05, 0.04, 0), kdWood));
  bigCup.material = bigCup.material.clone(); bigCup.material.side = T.DoubleSide; smallCup.material = bigCup.material;
  kd.add(bigCup, smallCup, noPick(new T.Mesh(cupGeo(0.024, 0.012).rotateX(Math.PI).translate(0, -0.095, 0), bigCup.material)));
  const kball = noPick(new T.Mesh(new T.SphereGeometry(0.03, 16, 12), kdRed)); group.add(kball);
  const kstr = noPick(new T.Mesh(new T.CylinderGeometry(0.0016, 0.0016, 1, 4), S.std(0xf2efe6, 0.8))); group.add(kstr);
  const KD_REST = local(KD, 0, 0.77, 0), KD_HAND = local(KD, 0, 1.12, 0.32), BIG_CUP = V(-0.074, 0.04, 0), SPIKE = V(0, 0.155, 0), STR_AT = V(0, 0.04, 0);
  let kdT = -99, kdTrick = 0, kdN = 0;
  S.pick(S.hitBox(KD, 0.6, 1.2, 0.6), 'kendama', () => {
    if (S.quiet('kendama', 900) || S.clock - kdT < 3.4) return true;
    kdT = S.clock; kdTrick = kdN++ % 2;
    S.later(1500, () => sfx('clack', { vol: 0.045, f0: 640 }));
    S.say(S.tx('kendama', kdTrick ? 'spike' : 'cup'));
    S.later(2600, () => S.done('kendama'));
    return true;
  });
  function kendamaTick(t) {
    const e = S.clock - kdT, act = e >= 0 && e < 3.4;
    const lift = act ? ease(Math.min(1, e / 0.4)) * (1 - ease(Math.max(0, (e - 2.9) / 0.5))) : 0;
    kd.position.lerpVectors(KD_REST, KD_HAND, lift);
    const wantZ = kdTrick ? 0 : -Math.PI / 2;
    kd.rotation.set(0, KD.ry, -Math.PI / 2 + (wantZ + Math.PI / 2) * lift);
    kd.updateMatrixWorld(true);
    const sAt = kd.localToWorld(STR_AT.clone()), hang = V(sAt.x, sAt.y - 0.3, sAt.z);
    let bp = hang;
    if (act && e > 0.5) {
      const tgt = kd.localToWorld((kdTrick ? SPIKE : BIG_CUP).clone()); tgt.y += kdTrick ? 0.028 : 0.024;
      if (e < 1.5) { const u = ease((e - 0.5) / 1.0), c = V((hang.x + tgt.x) / 2, Math.max(hang.y, tgt.y) + 0.42, (hang.z + tgt.z) / 2); bp = V((1 - u) * (1 - u) * hang.x + 2 * (1 - u) * u * c.x + u * u * tgt.x, (1 - u) * (1 - u) * hang.y + 2 * (1 - u) * u * c.y + u * u * tgt.y, (1 - u) * (1 - u) * hang.z + 2 * (1 - u) * u * c.z + u * u * tgt.z); }
      else if (e < 2.6) bp = tgt;
      else { const u = ease(Math.min(1, (e - 2.6) / 0.3)); bp = tgt.clone().lerp(hang, u); }
    } else if (act) { const sw = Math.sin(e * 9) * 0.06 * (e / 0.5); bp = V(hang.x + sw, hang.y, hang.z); }
    else bp = local(KD, 0.09, 0.77, 0.05);
    kball.position.copy(bp);
    lineBetween(kstr, sAt, bp);
  }

  // ---------- E. 대나무 잠자리(竹とんぼ) ----------
  const TB = SP.tombo;
  S.add(S.mesh(new T.CylinderGeometry(0.032, 0.038, 0.95, 10), bambooY, base(TB).multiply(M4(0, 0.475, 0))), false);
  for (const y of [0.3, 0.62]) S.add(S.mesh(new T.TorusGeometry(0.035, 0.006, 5, 12).rotateX(Math.PI / 2), bambooG, base(TB).multiply(M4(0, y, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.04, 0.03, 0.05, 10, 1, true), bambooG, base(TB).multiply(M4(0, 0.97, 0))), false);
  S.blob(TB, 0.24);
  const tombo = new T.Group(); group.add(tombo);
  tombo.add(noPick(new T.Mesh(new T.CylinderGeometry(0.005, 0.006, 0.19, 6).translate(0, 0.095, 0), bambooY)));
  for (const s of [-1, 1]) { const b = noPick(new T.Mesh(new T.BoxGeometry(0.16, 0.006, 0.034), S.std(0xd9c28c, 0.55))); b.position.set(s * 0.082, 0.19, 0); b.rotation.x = s * 0.28; tombo.add(b); }
  const TB_REST = local(TB, 0, 0.93, 0); tombo.position.copy(TB_REST);
  let tbT = -99, tbN = 0, tbSpin = 0, tbW = 0, tbDx = 0, tbDz = 0;
  S.pick(S.hitBox(TB, 0.6, 1.3, 0.6), 'tombo', () => {
    if (S.quiet('tombo', 900) || S.clock - tbT < 6.2) return true;
    tbT = S.clock; tbDx = (R() - 0.5) * 1.6; tbDz = (R() - 0.5) * 1.6;
    sfx('plop', { vol: 0.02 });
    S.say(S.tx('tombo', tbN++ ? 'again' : 'fly'));
    S.later(5200, () => S.done('tombo'));
    return true;
  });
  function tomboTick(dt) {
    const e = S.clock - tbT;
    if (e < 0 || e > 6.2) { tombo.position.copy(TB_REST); tbW = 0; tombo.rotation.set(0, tbSpin, 0); return; }
    let y, k;
    if (e < 2.2) { k = 1 - Math.pow(1 - e / 2.2, 2.2); y = k * 7.2; tbW = 34 - e * 6; }
    else if (e < 2.8) { k = 1; y = 7.2 + Math.sin((e - 2.2) * 5) * 0.06; tbW = 20; }
    else { const u = (e - 2.8) / 3.4; k = 1 - ease(u); y = 7.2 * (1 - ease(u)); tbW = 18 - u * 13; }
    tbSpin += tbW * dt;
    tombo.position.set(TB_REST.x + tbDx * Math.sin(Math.PI * Math.min(1, e / 6.2)) + Math.sin(e * 2.3) * 0.12 * k, TB_REST.y + y, TB_REST.z + tbDz * Math.sin(Math.PI * Math.min(1, e / 6.2)) + Math.cos(e * 1.9) * 0.12 * k);
    tombo.rotation.set(Math.sin(e * 3.1) * 0.08 * k, tbSpin, Math.cos(e * 2.7) * 0.08 * k);
  }

  // ---------- F. 눈토끼(雪うさぎ) ----------
  const US = SP.usagi;
  S.add(S.mesh(new T.IcosahedronGeometry(0.5, 1).scale(1.08, 0.26, 0.56), stone, base(US).multiply(M4(0, 0.1, 0))), false);
  S.add(S.mesh(new T.SphereGeometry(0.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.0, 0.07, 0.5), snowM, base(US).multiply(M4(0, 0.225, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.07, 0.06, 0.012, 14), S.std(0x3f7d3a, 0.6), base(US).multiply(M4(0.44, 0.24, 0.1))), false);
  for (const [x, z] of [[0.42, 0.08], [0.455, 0.1], [0.44, 0.125], [0.47, 0.075]]) S.add(S.mesh(new T.SphereGeometry(0.012, 8, 6), S.std(0xd8202a, 0.3, { emissive: 0x5a0000, emissiveIntensity: 0.4 }), base(US).multiply(M4(x, 0.256, z))), false);
  S.blob(US, 0.6);
  const leafTex = canvasTex(T, 32, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#3f7d3a'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.42, h * 0.48, 0, 0, 6.283); g.fill(); g.strokeStyle = 'rgba(200,235,170,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h * 0.08); g.lineTo(w / 2, h * 0.92); g.stroke(); });
  const leafMat = new T.MeshStandardMaterial({ map: leafTex, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.6 }), berryMat = S.std(0xd8202a, 0.3, { emissive: 0x5a0000, emissiveIntensity: 0.4 });
  const makeBunny = () => {
    const g = new T.Group();
    g.add(noPick(new T.Mesh(new T.SphereGeometry(0.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(0.78, 0.62, 1.22), snowM)));
    for (const s of [-1, 1]) {
      const eye = noPick(new T.Mesh(new T.SphereGeometry(0.012, 8, 6), berryMat)); eye.position.set(s * 0.036, 0.04, 0.075); g.add(eye);
      const ear = noPick(new T.Mesh(new T.PlaneGeometry(0.045, 0.11).translate(0, 0.05, 0), leafMat)); ear.position.set(s * 0.024, 0.055, 0.02); ear.rotation.set(-0.55, 0, -s * 0.22); g.add(ear);
    }
    g.visible = false; group.add(g); return g;
  };
  const bunnies = [-0.3, -0.02, 0.26].map((lx) => { const b = makeBunny(); b.position.copy(local(US, lx, 0.25, 0.0)); b.rotation.y = US.ry; return { g: b, t0: -99 }; });
  const puff = []; for (let i = 0; i < 10; i++) { const p = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,255,255', 0.9, 0.4), transparent: true, depthWrite: false, opacity: 0 }))); p.scale.setScalar(0.06); group.add(p); puff.push({ p, v: V(0, 0, 0), t0: -99 }); }
  const usRec = load('psw-t6-usagi', {}); let usN = usRec.d === S.day ? Math.min(3, usRec.n || 0) : 0;
  bunnies.forEach((b, i) => { b.g.visible = i < usN; });
  S.pick(S.hitBox(US, 1.2, 0.7, 0.7), 'usagi', () => {
    if (S.quiet('usagi', 1400)) return true;
    if (usN >= 3) { for (const b of bunnies) b.t0 = S.clock - 0.45; S.say(S.tx('usagi', 'full')); S.later(2200, () => S.done('usagi')); return true; }
    const b = bunnies[usN]; b.g.visible = true; b.t0 = S.clock; usN++; save('psw-t6-usagi', { d: S.day, n: usN });
    for (const q of puff) { q.t0 = S.clock; q.p.position.copy(b.g.position); q.v.set((R() - 0.5) * 0.6, 0.4 + R() * 0.5, (R() - 0.5) * 0.6); }
    sfx('crunch', { vol: 0.04 });
    S.say(S.tx('usagi', 'make')); S.later(2400, () => S.done('usagi'));
    return true;
  });
  function usagiTick(dt) {
    for (const b of bunnies) { const e = S.clock - b.t0; if (e >= 0 && e < 0.9) { const u = e / 0.9, s = u < 0.6 ? ease(u / 0.6) * 1.12 : 1.12 - 0.12 * ease((u - 0.6) / 0.4); b.g.scale.set(s, u < 0.6 ? s * 0.8 : s, s); } else b.g.scale.setScalar(1); }
    for (const q of puff) { const e = S.clock - q.t0; if (e < 0 || e > 0.9) { q.p.material.opacity = 0; continue; } q.p.position.addScaledVector(q.v, dt); q.v.y -= dt * 1.2; q.p.material.opacity = 0.7 * (1 - e / 0.9); }
  }

  // ---------- G. 종이학 줄(千羽鶴) ----------
  const CR = SP.crane, CR_STR = 6, CR_SLOT = 12, CR_BASE = 5;
  S.add(S.mesh(new T.BoxGeometry(0.08, 2.12, 0.08), darkWood, base(CR).multiply(M4(-1.05, 1.06, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(0.08, 2.12, 0.08), darkWood, base(CR).multiply(M4(1.05, 1.06, 0))), false);
  S.add(S.mesh(new T.BoxGeometry(2.3, 0.08, 0.1), darkWood, base(CR).multiply(M4(0, 2.07, 0))), false);
  for (const s of [-1, 1]) S.add(S.mesh(new T.BoxGeometry(2.5, 0.03, 0.4), S.std(0x3d4a45, 0.7), base(CR).multiply(M4(0, 2.22, s * 0.17, s * 0.42, 0, 0))), false);
  for (const s of [-1, 1]) S.blob(CR, 0.18, s * 1.05, 0);
  const strMat = S.std(0xf3efe6, 0.8), tasMat = [S.std(0xc8302c, 0.6), S.std(0xd9a441, 0.5, { metalness: 0.3 })];
  const slotPos = [];
  for (let i = 0; i < CR_STR; i++) {
    const lx = -0.75 + i * 0.3;
    S.add(S.mesh(new T.CylinderGeometry(0.0022, 0.0022, 1.32, 4), strMat, base(CR).multiply(M4(lx, 1.37, 0))), false);
    S.add(S.mesh(new T.ConeGeometry(0.022, 0.09, 8), tasMat[i % 2], base(CR).multiply(M4(lx, 0.68, 0))), false);
    for (let k = 0; k < CR_SLOT; k++) slotPos.push({ str: i, k, lx, ly: 0.8 + k * 0.1 });
  }
  slotPos.sort((a, b) => a.k - b.k || a.str - b.str);
  const craneShape = () => {
    const P = [0, 0, 0.022, 0, 0, -0.022, -0.065, 0.012, 0, 0, 0, 0.022, 0.065, 0.012, 0, 0, 0, -0.022, 0, -0.004, 0.004, 0, 0.006, 0.018, 0, 0.056, 0.05, 0, 0.056, 0.05, 0, 0.05, 0.068, 0, 0.046, 0.048, 0, -0.004, -0.004, 0, 0.006, -0.018, 0, 0.052, -0.058, 0, 0, 0.028, 0, -0.026, 0, 0, 0, -0.028];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  };
  const craneMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: T.DoubleSide });
  const craneN = CR_STR * CR_SLOT, cranes = new T.InstancedMesh(craneShape(), craneMat, craneN); noPick(cranes); cranes.frustumCulled = false; group.add(cranes);
  const crCol = new T.Color(), crM = new T.Matrix4(), crS = V(2, 2, 2);
  let crSeed = 7; const crR = () => ((crSeed = (crSeed * 1664525 + 1013904223) >>> 0) / 4294967296);
  slotPos.forEach((sp, i) => { crM.compose(local(CR, sp.lx, sp.ly, 0), new T.Quaternion().setFromEuler(new T.Euler(0, CR.ry + (crR() - 0.5) * 0.9, 0)), crS); cranes.setMatrixAt(i, crM); cranes.setColorAt(i, crCol.setHex(CRANE_COL[Math.floor(crR() * CRANE_COL.length)])); });
  let crMine = Math.max(0, load('psw-t6-crane', 0) | 0);
  const crShown = () => Math.min(craneN, CR_STR * CR_BASE + crMine);
  cranes.count = crShown(); cranes.instanceMatrix.needsUpdate = true; if (cranes.instanceColor) cranes.instanceColor.needsUpdate = true;
  const flyCrane = noPick(new T.Mesh(cranes.geometry, new T.MeshStandardMaterial({ color: 0xd9433a, roughness: 0.8, side: T.DoubleSide, emissive: 0x401010, emissiveIntensity: 0.4 }))); flyCrane.visible = false; group.add(flyCrane);
  let crT = -99, crTo = null, crIdx = -1;
  S.pick(S.hitBox(CR, 2.3, 2.3, 0.8), 'crane', () => {
    if (S.quiet('crane', 1200) || S.clock - crT < 2.8) return true;
    const idx = crShown();
    if (idx >= craneN) { S.say(S.tx('crane', 'full')); S.later(2200, () => S.done('crane')); return true; }
    crIdx = idx; crTo = local(CR, slotPos[idx].lx, slotPos[idx].ly, 0); crT = S.clock;
    cranes.getColorAt?.(idx, crCol); flyCrane.material.color.copy(crCol); flyCrane.visible = true;
    crMine++; save('psw-t6-crane', crMine);
    sfx('plop', { vol: 0.02 });
    S.say(S.tx('crane', crMine === 1 ? 'fold' : 'again')); S.later(2800, () => S.done('crane'));
    return true;
  });
  function craneTick(t) {
    if (!flyCrane.visible) return;
    const e = S.clock - crT, from = local(CR, 0, 1.25, 0.75);
    if (e < 1.0) { const u = ease(e); flyCrane.position.copy(from); flyCrane.scale.setScalar(2 * u); flyCrane.rotation.set(0, CR.ry + (1 - u) * 6.283, (1 - u) * 1.2); }
    else if (e < 2.4) { const u = ease((e - 1.0) / 1.4); flyCrane.position.copy(from).lerp(crTo, u); flyCrane.position.y += Math.sin(Math.PI * u) * 0.35; flyCrane.scale.setScalar(2); flyCrane.rotation.set(Math.sin(e * 9) * 0.25, CR.ry, Math.sin(e * 12) * 0.2); }
    else { flyCrane.visible = false; cranes.count = Math.max(cranes.count, crIdx + 1); }
  }

  // ---------- H. 팽이(独楽) ----------
  const KO = SP.koma;
  S.add(S.mesh(new T.CylinderGeometry(0.42, 0.44, 0.06, 28), wood, base(KO).multiply(M4(0, 0.03, 0))), false);
  S.add(S.mesh(new T.TorusGeometry(0.425, 0.016, 6, 32).rotateX(Math.PI / 2), darkWood, base(KO).multiply(M4(0, 0.065, 0))), false);
  S.blob(KO, 0.5);
  const komaTex = canvasTex(T, 128, 64, (g, w, h) => {
    const bands = [['#5b3a22', 0, 14], ['#c8302c', 14, 26], ['#f2c84b', 26, 34], ['#2f7d5c', 34, 44], ['#2f5fae', 44, 54], ['#e9dcc0', 54, 64]];
    for (const [c, a, b] of bands) { g.fillStyle = c; g.fillRect(0, a, w, b - a); }
    g.fillStyle = 'rgba(20,14,10,.55)'; for (let i = 0; i < 6; i++) g.fillRect(i * (w / 6), 14, 4, 40);
  });
  const komaGeo = new T.LatheGeometry([[0, 0], [0.006, 0.002], [0.01, 0.014], [0.05, 0.04], [0.078, 0.058], [0.08, 0.068], [0.074, 0.078], [0.05, 0.088], [0.014, 0.094], [0.012, 0.13], [0, 0.132]].map(([x, y]) => new T.Vector2(x * 1.6, y * 1.6)), 28);
  const koma = new T.Group(); group.add(koma);
  const komaBody = noPick(new T.Mesh(komaGeo, new T.MeshStandardMaterial({ map: komaTex, roughness: 0.45 }))); koma.add(komaBody);
  const KO_C = local(KO, 0, 0.06, 0), TIP_REST = 1.22;
  let koT = -99, koN = 0, koSpin = 0, koPre = 0, koW = 0;
  S.pick(S.hitBox(KO, 0.9, 0.5, 0.9), 'koma', () => {
    if (S.quiet('koma', 900) || S.clock - koT < 8.2) return true;
    koT = S.clock; koW = 46;
    sfx('clack', { vol: 0.035, f0: 420 });
    S.say(S.tx('koma', koN++ ? 'again' : 'spin'));
    S.later(4500, () => S.done('koma'));
    return true;
  });
  function komaTick(dt) {
    const e = S.clock - koT;
    let tilt, lift = 0;
    if (e < 0 || e > 8.2) { tilt = TIP_REST; koW = 0; }
    else if (e < 0.35) { const u = ease(e / 0.35); tilt = TIP_REST * (1 - u); lift = Math.sin(Math.PI * u) * 0.12; }
    else if (e < 7.4) { koW = Math.max(9, 46 - (e - 0.35) * 5.2); const w = Math.max(0, (e - 5.2) / 2.2); tilt = 0.035 + 0.3 * w * w; koPre += dt * (2.2 + w * 4); }
    else { const u = ease((e - 7.4) / 0.4); tilt = 0.335 + (TIP_REST - 0.335) * u; koW *= 0.9; if (e - dt < 7.8 && e >= 7.8) sfx('clack', { vol: 0.03, f0: 300 }); }
    koSpin += koW * dt;
    koma.position.copy(KO_C); koma.position.y += lift;
    koma.position.y += Math.max(0, 0.128 * Math.sin(tilt) - 0.1 * Math.cos(tilt));
    koma.rotation.set(0, 0, 0); koma.rotateY(koPre); koma.rotateZ(tilt); komaBody.rotation.y = koSpin;
  }

  // ---------- I. 꽃보라(花吹雪): 매시 25분부터 3분 ----------
  const PN = 520, KEEP = V(0, 0, -62);
  const petalTex = canvasTex(T, 64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * 0.72, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fff6f8'); gr.addColorStop(1, '#f4a9bf'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(w / 2, h * 0.96); g.bezierCurveTo(w * 0.02, h * 0.62, w * 0.16, h * 0.04, w * 0.42, h * 0.1); g.lineTo(w / 2, h * 0.24); g.lineTo(w * 0.58, h * 0.1); g.bezierCurveTo(w * 0.84, h * 0.04, w * 0.98, h * 0.62, w / 2, h * 0.96); g.fill();
  });
  const petals = new T.InstancedMesh(new T.PlaneGeometry(0.8, 0.8), new T.MeshStandardMaterial({ map: petalTex, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.8, emissive: 0xffd2dc, emissiveMap: petalTex, emissiveIntensity: 0.45 }), PN);
  noPick(petals); petals.frustumCulled = false; petals.visible = false; group.add(petals);
  const PD = []; for (let i = 0; i < PN; i++) PD.push({ a: R() * 6.283, r: 9 + R() * 22, h: R(), sp: 0.22 + R() * 0.26, rise: 0.7 + R() * 0.9, ph: R() * 6.283, rx: (R() - 0.5) * 5, ry: (R() - 0.5) * 4, rz: (R() - 0.5) * 5 });
  const pM = new T.Matrix4(), pQ = new T.Quaternion(), pE = new T.Euler(), pS = V(1, 1, 1), pP = V(0, 0, 0);
  let pkTold = -1, pkWas = false;
  function sakuraTick() {
    const now = new Date(), s = hourly(25, 3, now), on = s >= 0;
    if (on && !pkWas && pkTold !== now.getHours()) { pkTold = now.getHours(); S.say(S.tx('sakura', 'start')); }
    pkWas = on; petals.visible = on; if (!on) return;
    const k = Math.min(1, s / 6, (180 - s) / 12);
    for (let i = 0; i < PN; i++) {
      const q = PD[i], y = 2 + ((q.h * 44 + q.rise * s) % 44), r = q.r * (0.75 + 0.5 * (y - 2) / 44) * (0.9 + 0.12 * Math.sin(s * 0.3 + q.ph)), a = q.a + q.sp * s * (1 + 9 / q.r);
      pP.set(KEEP.x + Math.cos(a) * r, y, KEEP.z + Math.sin(a) * r);
      pQ.setFromEuler(pE.set(q.ph + s * q.rx * 0.3, s * q.ry * 0.3, s * q.rz * 0.3)); pS.setScalar(Math.max(0.001, k));
      pM.compose(pP, pQ, pS); petals.setMatrixAt(i, pM);
    }
    petals.instanceMatrix.needsUpdate = true;
  }

  // ---------- 실사 모델 ----------
  // 평상 모델은 양산이 짧게 나와서(평상 높이의 두 배쯤) 양산 부분만 1.3m 올리고 갓을 가로로 2.1배 넓힘: 아래 0.42H 평상 · 0.42~0.5H 대 · 그 위 갓.
  // 늘린 대가 꺾여 보여서 평상 윗면과 갓 테두리 사이 삼각형(원래 대)은 지우고 곧은 대나무 대를 새로 세움
  S.want(TE, () => S.model('bench', { x: 1.4, ry: Math.PI / 2, rough: 0.8, side: true }, (geo, mat) => {
    const p = geo.attributes.position; geo.computeBoundingBox(); const H = geo.boundingBox.max.y, split = H * 0.42, cap = H * 0.5;
    let cx = 0, cz = 0, n = 0, top = 0;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > H * 0.9) { cx += p.getX(i); cz += p.getZ(i); n++; } else if (y < split && y > top) top = y; }
    if (n) { cx /= n; cz /= n; }
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y <= split) continue; if (y > cap) { p.setX(i, cx + (p.getX(i) - cx) * 2.1); p.setZ(i, cz + (p.getZ(i) - cz) * 2.1); } p.setY(i, y + 1.3); }
    let rim = Infinity, tipY = 0, bx = cx, bz = cz;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > tipY) tipY = y; if (y > cap + 1.3 && y < rim && Math.hypot(p.getX(i) - cx, p.getZ(i) - cz) > 0.3) rim = y; }
    if (geo.index && rim < Infinity) {
      const ix = geo.index.array, keep = []; let sx = 0, sz = 0, sn = 0;
      for (let t = 0; t < ix.length; t += 3) {
        const tri = [ix[t], ix[t + 1], ix[t + 2]], ys = tri.map((v) => p.getY(v)), lo = Math.min(...ys), hi = Math.max(...ys);
        if (hi > top + 0.02 && lo < rim - 0.02) { for (const v of tri) if (p.getY(v) <= top + 0.02) { sx += p.getX(v); sz += p.getZ(v); sn++; } continue; }
        keep.push(tri[0], tri[1], tri[2]);
      }
      geo.setIndex(keep); if (sn) { bx = sx / sn; bz = sz / sn; }
    }
    p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
    if (top > 0.3 && top < 0.8) BENCH_H = top;
    S.real(geo, mat, base(TE), teaCode);
    const pole = noPick(new T.Mesh(new T.CylinderGeometry(0.02, 0.024, 1, 8), bambooY)); lineBetween(pole, local(TE, bx, top - 0.03, bz), local(TE, cx, tipY - 0.02, cz)); group.add(pole);
  }), 70);
  S.want(VE, () => S.model('vending', { h: 1.83, rough: 0.45 }, (geo, mat) => { if (mat.map) { mat.emissive = new T.Color(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.22; } S.real(geo, mat, base(VE), vendCode); }), 70);
  S.want(SH, () => S.model('basin', { w: 0.66, rough: 0.9 }, (geo, mat) => { geo.computeBoundingBox(); const top = geo.boundingBox.max.y; basinWater.position.y = local(SH, 0, top - 0.035, 0).y; ripple.position.y = basinWater.position.y + 0.006; S.real(geo, mat, base(SH).multiply(M4(0.62, 0, -0.05)), basinCode); }), 60);
  S.want(CR, () => S.model('crane', { w: 0.13, side: true, rough: 0.8 }, (geo) => { const old = cranes.geometry; cranes.geometry = geo; flyCrane.geometry = geo; old.dispose(); }), 60);

  function update(t, dt) {
    S.tick(t);
    teaTick(t); vendTick(t); shishiTick(dt); kendamaTick(t); tomboTick(dt); usagiTick(dt); craneTick(t); komaTick(dt); sakuraTick();
  }
  return { group, spots: SP, update, pickables: S.pickables, camera: S.camera, get viewing() { return S.view.on; }, dispose: S.dispose };
}
