// 테마2 등대섬 · 바닷가 체험 아홉 가지 shore-exp.js (2026-12-26, 김민찬 대표 지시 "그렇게 넣어": 제안 A~I 그대로)
// 자리는 모두 본섬 바닷가 둘레(밧줄 울타리 안쪽 · 바로 밖 모래)에서 다리 9개와 추모관 문 사이사이에 흩어 둠. 추모하다 바다 쪽으로 걸어 나오면 만나게.
//   A. 조개 · 바다 유리 줍기  울타리 너머 모래에 오늘의 조개 · 바다 유리 다섯 개가 반짝임. 누르면 주움. 날마다 숨는 자리가 바뀜
//   B. 바다 유리 풍경        입구 다리 옆 유목 풍경대. A 에서 모은 바다 유리가 하나씩 달려 바람에 울림
//   C. 소라 귀에 대기        서북쪽 모래 바위 위 큰 소라. 누르면 파도 소리와 날마다 다른 한 줄
//   D. 갯바위 물웅덩이       북쪽 모래 위 물웅덩이. 누르면 게 · 불가사리 · 소라게 · 망둥어 · 말미잘 중 하나를 만나 수첩에 적힘
//   E. 망원경으로 바다 보기   북쪽 노을 쪽 절벽 끝 동전 망원경. 들여다보면 먼 돛단배 · 갈매기 · 고래 물줄기, 드물게 무지개
//   F. 물수제비             동남쪽 납작돌 더미. 누르면 돌이 바다 위를 통통 튐(오늘 가장 많이 튄 수만 기억)
//   G. 연 날리기            서쪽 말뚝에 줄로 묶인 연. 아이 이름을 적으면 꼬리 띠에 이름이 실려 바다 위로 오름
//   H. 바닷가 그네          북쪽 바다로 기운 소나무 그네. 앉으면 노을 바다를 보며 천천히 흔들림
//   I. 노을 고래            매시 30분부터 3분 동안 노을 바다에 고래 가족이 지나감(시작하면 알림)
// 하지 않는 것(조사 2장 C절 · 대표 지시): 병 편지, 갈매기 먹이, 돌탑, 풍선 · 나비 날리기, 반려동물 동행, 등대 점등 비슷한 것. 점수 · 순위 없음.
// 실사: Tripo 사진→3D 모델(assets/shore-exp/sx-*-v1.glb, meshopt + WebP). 가까이(45m) 와야 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-lh-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-lighthouse-library.js): 입장 4초 뒤 createShoreExperiences({ T, parent: scene, surfaceAt, beachAt, notify, langIdx, player, seaY, onDone })
//   → 매 프레임 SHX.update(t, dt), 카메라 SHX.camera(camera) (망원경 · 그네 때만 true), 누르기 SHX.pickables, 충돌 shoreExpBlocked(x, z).
import { load, save, pickLang, fill, rng, canvasTex, radialTex, disposeTree, sfx, siteMuted, askText } from './exp-kit.js?v=20261222s1';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';

const D2R = Math.PI / 180;
const P = (deg, r) => [Math.sin(deg * D2R) * r, Math.cos(deg * D2R) * r]; // 0° = +z(남쪽 다리), 섬 배치와 같은 각도
const at = (deg, r) => { const [x, z] = P(deg, r); return { x, z, ry: deg * D2R, a: deg }; }; // ry: 앞면이 바다(바깥)를 봄
const noPick = (m) => { m.raycast = () => {}; return m; };

// 자리 (2026-12-26 점검: 다리 0 · 46 · 80 · 149 · 183 · 216 · 250 · 283 · 317°, 나무 · 화단 · 막힘을 피한 울타리 안쪽 빈칸, 모래는 울타리 밖 r 41.5~43.5)
export const SHORE_EXP_SPOTS = {
  chime: at(9, 39.5), // B. 남쪽 입구 다리 옆 (14° 둘레는 흰 꽃 무리)
  skip: at(60, 39.4), // F. 동남쪽, 다리 46° · 80° 사이
  pool: at(165, 42.7), // D. 북쪽 모래(울타리 밖, 누르기만), 다리 149° · 183° 사이, 1번 추모관(등대 뒤 노을 언덕) 가까이 (134°는 대관람차 받침이 가림)
  swing: at(193, 39.5), // H. 북쪽, 다리 183° · 216° 사이. 줄기는 울타리 안, 가지는 모래 위로
  scope: at(205, 39.7), // E. 북북서 절벽 끝, 해가 지는 쪽
  kite: at(268, 39.2), // G. 서쪽, 6번 추모관(서쪽 등대 정원) 바다 쪽
  conch: at(302, 42.4), // C. 서북쪽 모래 바위(울타리 밖, 누르기만)
  whale: at(200, 52), // I. 고래 가족이 지나는 물길(북쪽 바닷가 앞)
};
// 조개 · 바다 유리가 숨을 수 있는 모래 자리(다리 · 다른 체험에서 6° 넘게 떨어짐)
// 22 · 28 · 35° (추억 공방) · 334° (안내데스크) 는 건물 누르기 상자 안이라 누르면 건물로 들어가서 뺌 (2026-12-26 점검)
const COMB_POOL = [55, 66, 72, 92, 99, 107, 116, 124, 141, 157, 173, 203, 226, 234, 241, 259, 266, 275, 293, 309, 326, 343, 351].map((a, i) => P(a, 41.9 + (i % 3) * 0.35));
// 길 막기 [자리, 반지름] (모래 위 것은 울타리 밖이라 뺌)
const BLOCK = [['chime', 0.45], ['skip', 0.5], ['swing', 0.5], ['scope', 0.45], ['kite', 0.35]];
export function shoreExpBlocked(x, z) {
  for (const [id, r] of BLOCK) { const s = SHORE_EXP_SPOTS[id]; if ((x - s.x) ** 2 + (z - s.z) ** 2 < r * r) return true; }
  return false;
}
// 공용 미니맵 extras 용 (icon · 5개 언어 label · x · z · ry)
export const SHORE_EXP_MAP = [
  { id: 'chime', icon: '🎐', label: ['바다 유리 풍경', 'Sea Glass Chime', 'シーグラスの風鈴', '海玻璃风铃', '海玻璃風鈴'] },
  { id: 'skip', icon: '🪨', label: ['물수제비', 'Stone Skipping', '水切り', '打水漂', '打水漂'] },
  { id: 'pool', icon: '🦀', label: ['갯바위 물웅덩이', 'Tide Pool', '潮だまり', '潮池', '潮池'] },
  { id: 'swing', icon: '🌅', label: ['바닷가 그네', 'Seaside Swing', '海辺のブランコ', '海边秋千', '海邊鞦韆'] },
  { id: 'scope', icon: '🔭', label: ['망원경', 'Sea Telescope', '望遠鏡', '望远镜', '望遠鏡'] },
  { id: 'kite', icon: '🪁', label: ['연 날리기', 'Kite Flying', '凧揚げ', '放风筝', '放風箏'] },
  { id: 'conch', icon: '🐚', label: ['소라 귀에 대기', 'Listen to the Conch', '貝の音を聞く', '听海螺', '聽海螺'] },
  { id: 'whale', icon: '🐋', label: ['노을 고래', 'Sunset Whales', '夕焼けのクジラ', '晚霞鲸鱼', '晚霞鯨魚'] },
].map((e) => ({ ...e, x: SHORE_EXP_SPOTS[e.id].x, z: SHORE_EXP_SPOTS[e.id].z, ry: SHORE_EXP_SPOTS[e.id].ry }));

const TXT = {
  comb: {
    hint: ['🐚 오늘 울타리 너머 모래에 조개와 바다 유리가 다섯 개 숨어 있어요. 바닷가를 걸으며 반짝이는 것을 눌러 보세요.', '🐚 Five shells and pieces of sea glass are hidden on the sand beyond the rope today. Walk the shore and tap whatever sparkles.'],
    shell: ['🐚 조개를 주웠어요. 결이 고운 가리비예요. 모래에 아직 더 숨어 있어요.', '🐚 You picked up a scallop shell with fine ridges. There are more hidden in the sand.'],
    glass: ['💎 바다 유리를 주웠어요. 남쪽 입구 다리 옆 풍경에 달아 둘게요.', "💎 You found a piece of sea glass. It will hang on the chime by the south bridge."],
    last: ['✨ 오늘 숨은 조개와 바다 유리를 다 찾았어요. 내일은 다른 자리에 숨어요.', '✨ You found everything hidden today. Tomorrow they hide somewhere new.'],
  },
  chime: {
    empty: ['🎐 바람이 풍경을 울려요. 바닷가 모래에서 바다 유리를 주우면 이 풍경에 하나씩 달려요.', '🎐 The wind rings the chime. Sea glass you find on the sand will be added to it, one piece at a time.'],
    some: ['🎐 바다 유리 풍경이 바람에 울려요. 그동안 모은 바다 유리가 함께 흔들려요.', '🎐 The sea glass chime rings in the wind, with every piece you have gathered.'],
    full: ['🎐 풍경이 바다 유리로 가득 찼어요. 맑은 소리가 바다까지 퍼져요.', '🎐 The chime is full of sea glass. Its clear sound carries out to sea.'],
  },
  conch: {
    muted: ['🔇 지금은 음소거 중이에요. 오른쪽 위 음소거를 풀면 소라 속 파도 소리가 들려요.', '🔇 Sound is muted. Unmute to hear the waves inside the shell.'],
    lines: [
      ['파도는 몇 번이고 같은 바닷가로 돌아와요. 그리운 마음도 그렇게 돌아와요.', 'Waves always return to the same shore. Longing returns the same way.'],
      ['바다 소리 사이로 작은 발소리가 들리는 것 같아요.', 'Between the sounds of the sea, you can almost hear little footsteps.'],
      ['노을이 바다에 내려앉으면, 함께 걷던 저녁이 떠올라요.', 'When the sunset settles on the sea, the evenings you walked together come back.'],
      ['소라 속 바다는 언제나 잔잔해요. 오늘 하루도 수고했어요.', 'The sea inside the shell is always calm. You did well today.'],
      ['멀리 있어도, 같은 바다를 보고 있을 거예요.', 'Even far apart, you are looking at the same sea.'],
      ['모래 위 발자국은 지워져도, 함께 걸은 길은 남아요.', 'Footprints fade from the sand, but the path you walked together remains.'],
      ['바람이 이름을 부르면, 파도가 대답해요.', 'When the wind calls a name, the waves answer.'],
      ['반짝이는 물결 하나하나가 인사하는 것 같아요.', 'Every glittering ripple seems to be saying hello.'],
      ['천천히 숨 쉬어 보세요. 파도도 천천히 숨 쉬고 있어요.', 'Breathe slowly. The waves are breathing slowly too.'],
      ['바다는 기억을 오래 품어요. 우리 마음처럼요.', 'The sea holds memories for a long time, just like our hearts.'],
      ['고마웠어, 그리고 지금도 사랑해.', 'Thank you, and I still love you.'],
      ['오늘 들은 파도 소리를 아이에게도 들려주고 싶어요.', 'You wish you could share today’s waves with your little one.'],
    ],
    say: ['🐚 소라에 귀를 대니 파도 소리 사이로 이런 말이 들려요. "{line}"', '🐚 You hold the conch to your ear. Through the waves you hear: "{line}"'],
  },
  pool: {
    meet: ['🦀 물웅덩이에서 {who}{josa} 만났어요. 수첩에 적어 둘게요. 만난 친구: {list}', '🦀 You met {who} in the tide pool. Added to your notebook. Friends so far: {list}'],
    again: ['🦀 {who}{josa} 다시 인사해요. 만난 친구: {list}', '🦀 {who} says hello again. Friends so far: {list}'],
    all: ['🌊 물웅덩이 친구 다섯을 모두 만났어요. 바다 친구들이 늘 여기서 기다려요.', '🌊 You have met all five tide pool friends. They will always be waiting here.'],
    names: [['작은 게', '불가사리', '소라게', '망둥어', '말미잘'], ['a little crab', 'a sea star', 'a hermit crab', 'a goby', 'a sea anemone']],
  },
  scope: {
    boat: ['🔭 멀리 돛단배가 노을을 따라 천천히 가요. 갈매기들도 그 위를 날아요.', '🔭 Far away, a sailboat drifts slowly toward the sunset, with gulls above it.'],
    spout: ['🔭 저 멀리 고래가 물을 뿜었어요! 돛단배 너머 바다를 보세요.', '🔭 A whale just spouted far out at sea! Look beyond the sailboat.'],
    rainbow: ['🌈 오늘은 바다 위에 무지개가 떴어요. 망원경으로만 보이는 귀한 날이에요.', '🌈 A rainbow over the sea today. A rare day, seen only through the telescope.'],
    whale: ['🐋 노을 고래 가족이 바로 앞을 지나가요. 천천히 따라가 보세요.', '🐋 The sunset whale family is passing right in front of you.'],
    close: ['닫기', 'Close'],
  },
  skip: {
    throw: ['🪨 납작돌이 {n}번 튀었어요! 오늘 가장 많이 튄 건 {best}번이에요.', '🪨 Your stone skipped {n} times! Today’s best is {best}.'],
    best: ['🪨 납작돌이 {n}번 튀었어요! 오늘 가장 많이 튄 기록이에요.', '🪨 Your stone skipped {n} times! That is your best today.'],
  },
  kite: {
    ask: ['연 꼬리 띠에 적을 아이 이름을 알려 주세요', 'Name to write on the kite’s tail'],
    up: ['🪁 {name}의 이름을 단 연이 바다 위로 높이 올라요. 오늘 하루 바람을 타고 날아요.', '🪁 The kite carrying {name}’s name rises high over the sea. It will fly on the wind all day.'],
    idle: ['🪁 바닷바람에 연이 날고 있어요. 말뚝을 누르면 꼬리 띠에 아이 이름을 적을 수 있어요.', '🪁 A kite is flying in the sea breeze. Tap the post to write your companion’s name on its tail.'],
    flying: ['🪁 {name}의 연이 바람을 타고 있어요. 이름을 바꾸려면 다시 눌러 주세요.', '🪁 {name}’s kite is riding the wind. Tap again to change the name.'],
  },
  swing: {
    sit: ['🌅 그네에 앉았어요. 노을 바다를 보며 잠시 쉬어 가세요. 걸으면 내려요.', '🌅 You sit on the swing. Rest a while with the sunset sea. Walk to get off.'],
    off: ['그네에서 내리기', 'Get off'],
  },
  whale: {
    start: ['🐋 노을 바다에 고래 가족이 나타났어요. 북쪽 바다(망원경 · 그네 쪽)를 보세요.', '🐋 A whale family has appeared in the sunset sea. Look north, toward the telescope and swing.'],
    when: ['🐋 매시 30분부터 3분 동안 노을 바다에 고래 가족이 지나가요.', '🐋 Every hour from half past, a whale family swims through the sunset sea for three minutes.'],
  },
};

const GAP = 199.5; // 섬 7(183°) · 8(216°) 사이 트인 바다, 해가 지는 쪽
const COMB_DAY = 5, GLASS_MAX = 12, SKIP_RIPPLES = 18, SPOUT_N = 60;
const GLASS_COLS = [0x9fd8c4, 0x7cc4d8, 0xd9b47a, 0xe8efe8, 0x4f7fc4, 0xa8d07c];
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const seedOf = (s) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
export const whaleOn = (d = new Date()) => d.getMinutes() >= 30 && d.getMinutes() < 33;

// 파도 소리(소라): 걸러 낸 잡음이 세 번 밀려왔다 빠짐. 사이트 음소거를 따름
let ac0 = null;
function waveSound() {
  if (siteMuted()) return false;
  try { ac0 ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  const ac = ac0; if (ac.state === 'suspended') ac.resume?.();
  const len = ac.sampleRate * 6, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  let b = 0; for (let i = 0; i < len; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = b * 6; }
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), t0 = ac.currentTime + 0.02;
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = 0.0001;
  for (let k = 0; k < 3; k++) { const s = t0 + k * 1.9; g.gain.exponentialRampToValueAtTime(0.32, s + 0.8); g.gain.exponentialRampToValueAtTime(0.03, s + 1.85); }
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 5.9);
  src.connect(lp); lp.connect(g); g.connect(ac.destination); src.start(t0); src.stop(t0 + 6);
  return true;
}

export function createShoreExperiences(o) {
  const { T, parent, surfaceAt = () => 0, beachAt = null, notify = () => {}, langIdx = 0, player = null, cam = null, seaY = -2.7, onDone = null, ask = null, spots = {} } = o;
  const SP = { ...SHORE_EXP_SPOTS, ...spots }, L = () => (typeof langIdx === 'function' ? langIdx() : langIdx) || 0, R = rng(31);
  const say = (s) => { if (s) notify(s); };
  const tx = (k, s, v) => fill(pickLang(TXT[k][s], L()), v);
  const group = new T.Group(); group.name = 'shore-exp'; parent.add(group);
  const HIT = new T.MeshBasicMaterial({ visible: false });
  const V = (x, y, z) => new T.Vector3(x, y, z), E = (rx, ry, rz) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), E(rx, ry, rz), V(sx, sy, sz));
  const groundY = (x, z) => (Math.hypot(x, z) > 40.6 && beachAt ? beachAt(x, z) : surfaceAt(x, z));
  const base = (s) => M4(s.x, groundY(s.x, s.z), s.z, 0, s.ry);
  const local = (s, x, y, z) => V(x, y, z).applyMatrix4(base(s));
  const add = (m, pickable = true) => { if (!pickable) noPick(m); if (m.isInstancedMesh || m.isPoints || m.isLine) m.frustumCulled = false; group.add(m); return m; }; // 꼭짓점이 세계 좌표인 묶음은 화면 잘림 검사를 끔
  const pickables = [], pick = (mesh, kind, onPick) => { pickables.push({ mesh, kind, onPick }); return mesh; };
  const hitBox = (s, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), HIT); m.applyMatrix4(base(s).multiply(M4(x, y, z))); group.add(m); return m; };
  const std = (color, rough = 0.85, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const zero = new T.Matrix4().makeScale(0, 0, 0), tm = new T.Matrix4(), v3 = new T.Vector3(), v4 = new T.Vector3(), col = new T.Color();
  const me = () => (player ? player() : null);
  const timers = new Set(), later = (ms, f) => { const id = setTimeout(() => { timers.delete(id); if (!disposed) f(); }, ms); timers.add(id); };
  const day = todayKey();
  let clock = 0, disposed = false;
  const camQ = new T.Quaternion();
  const bodies = {}; // 코드 모양(실사 모델이 오면 숨김)
  const body = (k, ...meshes) => { const g = new T.Group(); for (const m of meshes) g.add(m); bodies[k] = g; group.add(g); return g; };
  const mesh = (geo, mat, m) => { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.castShadow = false; x.receiveShadow = true; return noPick(x); };

  // ---------- A. 조개 · 바다 유리 줍기 ----------
  const combRec = load('psw-lh-comb', {}), combGot = new Set(combRec.d === day ? combRec.got || [] : []);
  const combs = (() => {
    const r = rng(seedOf('comb' + day)), pool = COMB_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, COMB_DAY).map(([x, z], i) => ({ x, z, y: groundY(x, z), glass: i === 1 || i === 3, color: GLASS_COLS[Math.floor(r() * GLASS_COLS.length)], ry: r() * 6.28, t0: -1 }));
  })();
  const shellMat = std(0xf0c9a4, 0.6), glassMat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.88, emissive: c, emissiveIntensity: 0.35 });
  const shellGeo0 = new T.SphereGeometry(0.07, 12, 8).scale(1, 0.32, 0.9), glassGeo = new T.DodecahedronGeometry(0.075, 1).scale(1.2, 0.55, 0.9);
  const combMesh = combs.map((c, i) => {
    const m = add(new T.Mesh(c.glass ? glassGeo : shellGeo0.clone(), c.glass ? glassMat(c.color) : shellMat), false);
    m.position.set(c.x, c.y + 0.03, c.z); m.rotation.y = c.ry; m.visible = !combGot.has(i);
    const h = add(new T.Mesh(new T.SphereGeometry(0.7, 8, 6), HIT)); h.position.copy(m.position); if (combGot.has(i)) noPick(h);
    pick(h, 'comb', () => collectComb(i));
    return { m, h };
  });
  const glintTex = radialTex(T, '255,240,210', 1, 0.4);
  const glint = add(new T.InstancedMesh(new T.PlaneGeometry(0.85, 0.85), new T.MeshBasicMaterial({ map: glintTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), COMB_DAY), false);
  function collectComb(i) {
    if (combGot.has(i)) return false;
    combGot.add(i); save('psw-lh-comb', { d: day, got: [...combGot] }); combs[i].t0 = clock; noPick(combMesh[i].h);
    sfx('bell', { f0: 1568, vol: 0.04, long: 1.2 });
    if (combs[i].glass) { const g = load('psw-lh-glass', { cols: [] }); g.cols = [...(g.cols || []), combs[i].color].slice(-GLASS_MAX); save('psw-lh-glass', g); buildChimeGlass(); }
    if (combGot.size >= COMB_DAY) { say(tx('comb', 'last', {})); onDone?.({ kind: 'comb' }); }
    else say(tx('comb', combs[i].glass ? 'glass' : 'shell', {}));
    return true;
  }
  later(9000, () => { if (combGot.size < COMB_DAY && load('psw-lh-comb-hint', '') !== day) { save('psw-lh-comb-hint', day); say(tx('comb', 'hint', {})); } });

  // ---------- B. 바다 유리 풍경 ----------
  const CH = SP.chime;
  body('chime',
    mesh(new T.CylinderGeometry(0.06, 0.08, 2.1, 8), std(0xa89f92), base(CH).multiply(M4(0, 1.05, 0))),
    mesh(new T.CylinderGeometry(0.04, 0.04, 0.95, 6), std(0xa89f92), base(CH).multiply(M4(0, 1.98, 0, 0, 0, Math.PI / 2))));
  const chimeG = new T.Group(); chimeG.applyMatrix4(base(CH)); group.add(chimeG);
  const chimeBar = { y: 1.95, half: 0.42 }; // 가로대 높이 · 반 길이 (모델이 오면 맞춤)
  let chimeParts = [], chimeSwing = 0;
  function buildChimeGlass() {
    for (const p of chimeParts) { chimeG.remove(p.g); p.g.traverse((m) => m.geometry?.dispose()); }
    chimeParts = [];
    const cols = [0xcfe8dc, 0x8fc9d6, ...(load('psw-lh-glass', { cols: [] }).cols || [])].slice(0, GLASS_MAX);
    cols.forEach((c, i) => {
      const n = cols.length, u = n === 1 ? 0 : -chimeBar.half + (2 * chimeBar.half * i) / (n - 1), len = 0.42 + ((i * 7) % 5) * 0.09;
      const g = new T.Group(); g.position.set(u * 0.98, chimeBar.y - 0.02, ((i % 2) - 0.5) * 0.05);
      const str = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, len, 3), std(0xd8d2c4)); str.position.y = -len / 2; g.add(noPick(str));
      const gl = new T.Mesh(glassGeo, glassMat(c)); gl.scale.set(1.1, 2.0, 1.1); gl.rotation.x = Math.PI / 2; gl.position.y = -len - 0.04; g.add(noPick(gl));
      chimeG.add(g); chimeParts.push({ g, ph: i * 1.3 });
    });
  }
  buildChimeGlass();
  pick(hitBox(CH, 1.1, 2.3, 0.6, 0, 1.15, 0), 'chime', () => {
    chimeSwing = 1; const n = (load('psw-lh-glass', { cols: [] }).cols || []).length;
    const ac = [2093, 2349, 2637, 3136, 2794];
    for (let k = 0; k < 5; k++) later(k * 140 + R() * 80, () => sfx('bell', { f0: ac[(k * 3 + n) % ac.length], vol: 0.025, long: 1.6 }));
    say(tx('chime', n === 0 ? 'empty' : n + 2 >= GLASS_MAX ? 'full' : 'some', {}));
    return true;
  });

  // ---------- C. 소라 귀에 대기 ----------
  const CO = SP.conch, coY = groundY(CO.x, CO.z);
  body('conchRock', mesh(new T.DodecahedronGeometry(0.62, 1).scale(1.2, 0.55, 1), std(0x55524e, 0.95), M4(CO.x, coY + 0.2, CO.z)));
  body('conch', mesh(new T.ConeGeometry(0.16, 0.42, 9).rotateZ(Math.PI / 2), std(0xe8c9a0, 0.6), M4(CO.x, coY + 0.6, CO.z, 0, CO.ry)));
  let conchTop = coY + 0.48; // 바위 윗면 (모델이 오면 맞춤)
  const conchHit = add(new T.Mesh(new T.SphereGeometry(0.8, 8, 6), HIT)); conchHit.position.set(CO.x, coY + 0.6, CO.z);
  pick(conchHit, 'conch', () => {
    const lines = TXT.conch.lines, k = (seedOf(day) + Math.floor(clock / 9)) % lines.length; // 날마다 다른 문장(같은 날 여러 번 누르면 이어서)
    const heard = waveSound();
    say(tx('conch', 'say', { line: pickLang(lines[k], L()) }));
    if (!heard && load('psw-lh-conch-mute', '') !== day) { save('psw-lh-conch-mute', day); later(2600, () => say(tx('conch', 'muted', {}))); }
    return true;
  });

  // ---------- D. 갯바위 물웅덩이 ----------
  const PO = SP.pool, poY = groundY(PO.x, PO.z);
  body('pool', mesh(new T.CylinderGeometry(1.1, 1.25, 0.42, 14), std(0x4a4844, 0.95), base(PO).multiply(M4(0, 0.21, 0))));
  const waveTex = new T.TextureLoader().load(new URL('../assets/theme3/tex/waternormals.webp', import.meta.url).href); waveTex.wrapS = waveTex.wrapT = T.RepeatWrapping; waveTex.repeat.set(0.8, 0.8);
  const poolWater = add(new T.Mesh(new T.CircleGeometry(0.72, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x1d3f48, roughness: 0.12, metalness: 0, normalMap: waveTex, normalScale: new T.Vector2(0.4, 0.4), transparent: true, opacity: 0.78 })), false);
  let poolWaterY = 0.38;
  const setPoolWater = () => { poolWater.position.copy(local(PO, 0, poolWaterY, 0)); poolWater.rotation.set(0, PO.ry, 0); };
  setPoolWater();
  const friends = []; // 0 게 · 1 불가사리 · 2 소라게 · 3 망둥어 · 4 말미잘
  const fr = (k, m) => { const g = new T.Group(); g.add(m); group.add(g); friends[k] = { g, show: 0, t0: -9 }; return g; };
  fr(0, mesh(new T.SphereGeometry(0.09, 10, 6).scale(1.3, 0.5, 1), std(0xc4502a, 0.6)));
  fr(1, mesh(new T.CylinderGeometry(0.11, 0.11, 0.02, 5), std(0xe07a34, 0.8)));
  fr(2, mesh(new T.ConeGeometry(0.05, 0.12, 8).rotateZ(Math.PI / 2), std(0xd9b48a, 0.6)));
  fr(3, mesh(new T.SphereGeometry(0.05, 8, 6).scale(2.2, 0.7, 0.8), std(0x6b6150, 0.7)));
  { const g = new T.Group(); for (let i = 0; i < 9; i++) { const c = new T.Mesh(new T.ConeGeometry(0.012, 0.11, 4), std(0xe58ca8, 0.7)); c.position.set(Math.cos(i * 0.7) * 0.03, 0.055, Math.sin(i * 0.7) * 0.03); c.rotation.set(Math.sin(i) * 0.4, 0, Math.cos(i) * 0.4); g.add(noPick(c)); } fr(4, g); }
  const friendHome = [[-0.32, 0.18], [0.28, -0.25], [0.12, 0.34], [-0.1, -0.1], [0.38, 0.12]]; // 웅덩이 가운데 기준
  const placeFriends = () => friends.forEach((f, k) => { const [u, w] = friendHome[k]; const p = local(PO, u, poolWaterY - (k === 3 ? 0.08 : 0.02), w); f.g.position.copy(p); f.home = p.clone(); f.g.rotation.y = PO.ry + k; });
  placeFriends();
  const poolRec = load('psw-lh-pool', { met: [] });
  pick(hitBox(PO, 2.4, 1.0, 2.4, 0, 0.4, 0), 'pool', () => {
    const met = new Set(poolRec.met || []), seen = load('psw-lh-pool-day', {}), todayMet = new Set(seen.d === day ? seen.k || [] : []);
    let k = [0, 1, 2, 3, 4].find((i) => !met.has(i)); if (k == null) { const left = [0, 1, 2, 3, 4].filter((i) => !todayMet.has(i)); k = (left.length ? left : [0, 1, 2, 3, 4])[Math.floor(R() * (left.length || 5))]; }
    const isNew = !met.has(k); met.add(k); todayMet.add(k); poolRec.met = [...met]; save('psw-lh-pool', poolRec); save('psw-lh-pool-day', { d: day, k: [...todayMet] });
    friends[k].t0 = clock; sfx('plop', { vol: 0.12 });
    const names = pickLang(TXT.pool.names, L()), who = names[k], list = [...met].sort().map((i) => names[i]).join(' · ');
    const jong = /[가-힣]$/.test(who) && (who.charCodeAt(who.length - 1) - 0xac00) % 28 > 0; // 받침이 있으면 을/이, 없으면 를/가
    const josa = L() ? '' : isNew ? (jong ? '을' : '를') : jong ? '이' : '가';
    say(tx('pool', isNew ? 'meet' : 'again', { who, josa, list }));
    if (isNew && met.size === 5) later(3200, () => say(tx('pool', 'all', {})));
    return true;
  });

  // ---------- E. 망원경 ----------
  const SC = SP.scope;
  // 망원경이 보는 줄: 섬 7 · 8 가운데 틈(두 섬 중심의 가운데)을 지나 해가 지는 먼바다. 돛단배 · 먼 물줄기 · 무지개도 이 줄 위에 둠
  const scDir = (() => { const [ax, az] = P(GAP - 16.5, 80), [bx, bz] = P(GAP + 16.5, 80); return V((ax + bx) / 2 - SC.x, 0, (az + bz) / 2 - SC.z).normalize(); })();
  body('scope', mesh(new T.CylinderGeometry(0.06, 0.09, 1.2, 8), std(0x3f6b62, 0.6), base(SC).multiply(M4(0, 0.6, 0))),
    mesh(new T.BoxGeometry(0.34, 0.2, 0.36), std(0x3f6b62, 0.55), base(SC).multiply(M4(0, 1.32, 0))));
  pick(hitBox(SC, 0.7, 1.7, 0.7, 0, 0.85, 0), 'scope', () => { startView('scope'); return true; });
  // 먼 돛단배 · 갈매기(늘 있음), 먼 고래 물줄기 · 무지개(망원경을 볼 때만)
  const boat = new T.Group(); group.add(boat);
  boat.add(mesh(new T.BoxGeometry(1.2, 0.5, 5).translate(0, 0.25, 0), std(0x6a4a34, 0.8)));
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0, 6); s.lineTo(2.6, 0.4); s.lineTo(0, 0); const sail = mesh(new T.ShapeGeometry(s), std(0xf4e8da, 0.9, { side: T.DoubleSide, emissive: 0x3a2a1a, emissiveIntensity: 0.25 })); sail.rotation.y = Math.PI / 2; sail.position.set(0, 0.6, -0.2); boat.add(sail); boat.add(mesh(new T.CylinderGeometry(0.05, 0.05, 6.4, 5).translate(0, 3.6, 0), std(0x4a3526))); }
  const gullGeo = new T.BufferGeometry(); gullGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.55, 0.12, -0.08, 0, 0, -0.16, 0, 0, 0, 0, 0, -0.16, 0.55, 0.12, -0.08], 3)); gullGeo.computeVertexNormals();
  const gulls = add(new T.InstancedMesh(gullGeo, new T.MeshBasicMaterial({ color: 0x2a2630, side: T.DoubleSide, fog: false }), 5), false);
  const rainbowDay = seedOf('rainbow' + day) % 5 === 0;
  const rainbow = add(new T.Mesh(new T.TorusGeometry(95, 4.5, 6, 48, Math.PI), new T.MeshBasicMaterial({ map: canvasTex(T, 4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); ['#ff6a6a', '#ffb25c', '#ffe86a', '#7be07b', '#6ab8ff', '#9b7bff'].forEach((c, i) => gr.addColorStop(i / 5, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, opacity: 0, depthWrite: false, fog: false })), false);
  { rainbow.position.set(SC.x + scDir.x * 330, -18, SC.z + scDir.z * 330); rainbow.lookAt(SC.x, -18, SC.z); rainbow.visible = false; }
  const farSpout = add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(SPOUT_N * 3), 3)), new T.PointsMaterial({ size: 0.9, map: radialTex(T, '235,245,255', 1, 0.4), transparent: true, depthWrite: false, opacity: 0.85, fog: false })), false);
  farSpout.visible = false; let farSpoutT = -9;

  // ---------- F. 물수제비 ----------
  const SK = SP.skip;
  const flatStone = new T.SphereGeometry(0.09, 10, 6).scale(1, 0.28, 0.8), stoneMat = std(0x8c8780, 0.75);
  { const g = []; for (let i = 0; i < 7; i++) g.push(mesh(flatStone, stoneMat, base(SK).multiply(M4(Math.cos(i * 2.1) * 0.16, 0.03 + (i > 4 ? 0.05 : 0), Math.sin(i * 2.1) * 0.16 - 0.1, 0, i, 0, 1.6)))); body('skipPile', ...g); }
  const flying = add(new T.Mesh(flatStone, stoneMat), false); flying.visible = false; flying.scale.setScalar(2.2);
  const ripples = add(new T.InstancedMesh(new T.RingGeometry(0.72, 1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), SKIP_RIPPLES), false);
  for (let i = 0; i < SKIP_RIPPLES; i++) ripples.setMatrixAt(i, zero);
  const rip = Array.from({ length: SKIP_RIPPLES }, () => ({ t0: -9, x: 0, z: 0, s: 1 })); let ripK = 0;
  const ripple = (x, z, s = 1) => { rip[ripK] = { t0: clock, x, z, s }; ripK = (ripK + 1) % SKIP_RIPPLES; };
  let throwS = null;
  pick(hitBox(SK, 0.9, 0.6, 0.9, 0, 0.3, 0), 'skip', () => {
    if (throwS) return true;
    let n = 2 + Math.floor(Math.pow(R(), 1.6) * 14); if (n === 4 || n === 14) n += 1; // 2~15번
    const p = me(), yaw = SK.ry + (R() - 0.5) * 0.25, dir = V(Math.sin(yaw), 0, Math.cos(yaw));
    const start = p ? V(p.x, (p.y ?? 0) + 1.1, p.z) : local(SK, 0, 1.1, 0);
    const hops = []; let x = start.x + dir.x * 7.5, z = start.z + dir.z * 7.5, len = 4.2; // 첫 물: 모래 끝(r≈46) 너머
    { const r = Math.hypot(x, z); if (r < 47) { x *= 47 / r; z *= 47 / r; } }
    hops.push({ x, z, a: 0, b: 0.85, h: 2.6 });
    for (let k = 1; k < n; k++) { const nx = x + dir.x * len, nz = z + dir.z * len; hops.push({ x: nx, z: nz, b: 0.45 * Math.pow(0.88, k), h: 0.65 * Math.pow(0.86, k) }); x = nx; z = nz; len *= 0.84; }
    let tt = 0; hops.forEach((h) => { h.t0 = tt; h.dur = h.b; tt += h.dur; });
    throwS = { start, hops, t0: clock, n, end: tt };
    const rec = load('psw-lh-skip', {}), best = Math.max(rec.d === day ? rec.best || 0 : 0, n), isBest = n >= best;
    save('psw-lh-skip', { d: day, best });
    later(Math.round(tt * 1000) + 300, () => say(tx('skip', isBest ? 'best' : 'throw', { n, best })));
    sfx('clack', { vol: 0.08 });
    return true;
  });

  // ---------- G. 연 날리기 ----------
  const KI = SP.kite, kiteAnchor = local(KI, 0, 1.05, 0.1);
  body('kitePost', mesh(new T.CylinderGeometry(0.06, 0.08, 1.15, 8), std(0x7a5a3c), base(KI).multiply(M4(0, 0.575, 0))));
  const kiteRec = load('psw-lh-kite', {}); let kiteName = kiteRec.d === day ? kiteRec.name || '' : '';
  const kite = new T.Group(); group.add(kite);
  const kiteTex = canvasTex(T, 128, 160, (g, w, h) => { g.fillStyle = '#e45a4a'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, h * 0.38); g.lineTo(w / 2, h); g.lineTo(0, h * 0.38); g.closePath(); g.fill(); g.fillStyle = '#f6d36a'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, h * 0.38); g.lineTo(w / 2, h * 0.38); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, h * 0.38); g.lineTo(w / 2, h * 0.38); g.lineTo(w / 2, h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,30,20,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.38); g.lineTo(w, h * 0.38); g.stroke(); });
  { const s = new T.Shape(); s.moveTo(0, 0.8); s.lineTo(0.62, 0.19); s.lineTo(0, -0.8); s.lineTo(-0.62, 0.19); s.lineTo(0, 0.8); const geo = new T.ShapeGeometry(s); const uv = geo.attributes.uv, pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) uv.setXY(i, (pa.getX(i) + 0.62) / 1.24, (pa.getY(i) + 0.8) / 1.6); kite.add(mesh(geo, new T.MeshStandardMaterial({ map: kiteTex, side: T.DoubleSide, roughness: 0.8, emissive: 0x3a1a10, emissiveIntensity: 0.3 }))); }
  const TAIL = 14, tailGeo = new T.PlaneGeometry(0.34, 4.2, 1, TAIL); tailGeo.translate(0, -2.1 - 0.8, 0);
  const drawTail = (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff3d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e45a4a'; for (let y = 0; y < h; y += 48) g.fillRect(0, y, w, 6); if (kiteName) { g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.fillStyle = '#5a2c22'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kiteName, 0, 0); g.restore(); } };
  const tailTex = canvasTex(T, 48, 512, drawTail);
  const tail = new T.Mesh(tailGeo, new T.MeshStandardMaterial({ map: tailTex, side: T.DoubleSide, roughness: 0.9, emissive: 0x2a2018, emissiveIntensity: 0.35 })); kite.add(noPick(tail));
  const tailRest = tailGeo.attributes.position.array.slice();
  const lineGeo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(24 * 3), 3));
  const kiteLine = add(new T.Line(lineGeo, new T.LineBasicMaterial({ color: 0xf2eadc, transparent: true, opacity: 0.75 })), false);
  let kiteLift = kiteName ? 1 : 0.55, kiteBoost = 0;
  pick(hitBox(KI, 0.8, 1.4, 0.8, 0, 0.7, 0), 'kite', async () => {
    if (!kiteName && load('psw-lh-kite-hint', '') !== day) { save('psw-lh-kite-hint', day); say(tx('kite', 'idle', {})); }
    const name = await askText(ask, pickLang(TXT.kite.ask, L()), kiteName, 10); if (!name || disposed) { if (kiteName) say(tx('kite', 'flying', { name: kiteName })); return true; }
    kiteName = name; save('psw-lh-kite', { d: day, name }); tailTex.image && drawTail(tailTex.image.getContext('2d'), tailTex.image.width, tailTex.image.height); tailTex.needsUpdate = true;
    kiteBoost = 1; say(tx('kite', 'up', { name })); onDone?.({ kind: 'kite' });
    return true;
  });

  // ---------- H. 바닷가 그네 ----------
  const SW = SP.swing, swOut = V(Math.sin(SW.ry), 0, Math.cos(SW.ry));
  const swPivot = local(SW, 0, 3.05, 1.75); let swLen = 2.45;
  body('swingTree', mesh(new T.CylinderGeometry(0.16, 0.24, 3.2, 8), std(0x5a4030), base(SW).multiply(M4(0, 1.5, 0.5, 0.35, 0, 0))),
    mesh(new T.SphereGeometry(1.4, 10, 8).scale(1.4, 0.6, 1.2), std(0x2f4a2a), base(SW).multiply(M4(0, 3.4, 1.4))));
  const swing = new T.Group(); swing.position.copy(swPivot); swing.rotation.y = SW.ry; group.add(swing);
  const ropeMat = std(0xcbb894, 0.9), seatMat = std(0x8a6440, 0.8);
  const swingHit = new T.Mesh(new T.BoxGeometry(0.9, 1, 0.6), HIT); pick(swingHit, 'swing', () => { startView('swing'); return true; });
  function buildSwing() { // 줄 길이가 바뀌면(모델 가지 높이) 다시 만듦
    for (const c of [...swing.children]) { swing.remove(c); if (c !== swingHit) c.geometry.dispose(); }
    const rope = new T.CylinderGeometry(0.015, 0.015, swLen, 4).translate(0, -swLen / 2, 0);
    for (const sx of [-0.28, 0.28]) { const r = new T.Mesh(rope, ropeMat); r.position.x = sx; swing.add(noPick(r)); }
    const seat = new T.Mesh(new T.BoxGeometry(0.7, 0.05, 0.24), seatMat); seat.position.y = -swLen; swing.add(noPick(seat));
    swingHit.scale.y = swLen + 0.4; swingHit.position.y = -swLen / 2; swing.add(swingHit);
  }
  buildSwing();
  pick(hitBox(SW, 1.0, 3.2, 1.0, 0, 1.6, 0.4), 'swing', () => { startView('swing'); return true; });
  let swingAmp = 0.05;

  // ---------- I. 노을 고래 ----------
  const WH = SP.whale, whales = [];
  const whaleBody = () => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(0.5, 14, 10).scale(0.22, 0.17, 1), std(0x2c3138, 0.55))); return g; }; // 길이 1 · 가운데가 원점 (모델도 같게 맞춤, 머리 = +z)
  for (const [k, sc, lag, off] of [[0, 1, 0, 0], [1, 0.5, 3.5, 2.6], [2, 0.88, 9, -3.4]]) { const g = new T.Group(); g.add(whaleBody()); g.visible = false; group.add(g); whales.push({ g, sc, lag, off, k }); }
  const spout = add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(SPOUT_N * 3 * 3), 3)), new T.PointsMaterial({ size: 0.7, map: radialTex(T, '240,248,255', 1, 0.4), transparent: true, depthWrite: false, opacity: 0.8, fog: false })), false);
  const spoutT = [-9, -9, -9], splash = { t0: -9, x: 0, z: 0 };
  let whaleTold = -1, whaleWasOn = false;
  // 본섬과 섬 고리 사이 물길(r 46~59)을 따라 북쪽 바닷가 앞을 지나감 (172° → 228°, 가운데쯤 그네 앞에서 한 번 뛰어오름)
  const whaleArc = (u, off) => { const r = 52 + off, a = (172 + u * 56) * D2R; return V(Math.sin(a) * r, 0, Math.cos(a) * r); };

  // ---------- 망원경 · 그네 보기 (카메라를 잠시 빌림) ----------
  let view = null, ov = null, ovBtn = null;
  function overlay(kind) {
    if (!ov) {
      ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
      ovBtn = document.createElement('button'); ovBtn.type = 'button';
      ovBtn.style.cssText = 'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);pointer-events:auto;padding:9px 20px;border-radius:999px;border:1px solid rgba(255,230,180,.6);background:rgba(20,22,40,.78);color:#ffe9c0;font:700 14px system-ui;cursor:pointer';
      ovBtn.addEventListener('click', (e) => { e.stopPropagation(); endView(); });
      ov.append(ovBtn); document.body.append(ov);
    }
    ov.style.background = kind === 'scope' ? 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 0, rgba(0,0,0,0) 31vmin, rgba(4,6,12,.55) 33vmin, rgba(4,6,12,.97) 35vmin)' : 'none';
    ovBtn.textContent = pickLang(kind === 'scope' ? TXT.scope.close : TXT.swing.off, L());
    ov.style.display = 'block';
  }
  // 그네에 앉으면 머리 위 소나무 줄기 · 잎이 바다 노을을 가려 잠시 숨김
  let swTreeM = null;
  const treeHide = (h) => { if (swTreeM) swTreeM.visible = !h; else if (bodies.swingTree) bodies.swingTree.visible = !h; };
  function startView(kind) {
    if (view) { endView(); return; }
    const p = me(); view = { kind, t0: clock, dur: kind === 'scope' ? 14 : 24, px: p ? p.x : 0, pz: p ? p.z : 0 };
    overlay(kind);
    if (kind === 'scope') {
      const show = whaleOn();
      if (show) say(tx('scope', 'whale', {}));
      else if (rainbowDay) { rainbow.visible = true; say(tx('scope', 'rainbow', {})); }
      else if (R() < 0.5) { farSpoutT = clock + 2.5; say(tx('scope', 'spout', {})); }
      else say(tx('scope', 'boat', {}));
      sfx('clack', { vol: 0.06 });
    } else { swingAmp = 0.36; treeHide(true); say(tx('swing', 'sit', {})); }
  }
  function endView() {
    if (!view) return;
    treeHide(false); if (view.kind === 'swing') { swingAmp = 0.05; onDone?.({ kind: 'swing' }); }
    view = null; rainbow.visible = false; if (ov) ov.style.display = 'none';
  }
  const scopeEye = local(SC, 0, 1.5, 0.35), camLook = new T.Vector3();
  const wide = (cam, f) => (2 * Math.atan(Math.tan((f * Math.PI) / 360) * Math.max(1, 0.65 / cam.aspect)) * 180) / Math.PI; // 세로 화면(휴대폰)은 장면 카메라와 같이 위아래를 넓힘
  function camera(cam) {
    if (!view) return false;
    const p = me();
    if ((p && Math.hypot(p.x - view.px, p.z - view.pz) > 1.0) || clock - view.t0 > view.dur) { endView(); return false; }
    const k = clock - view.t0;
    if (view.kind === 'scope') {
      const show = whales[0].g.visible;
      // 고래 볼 때는 울타리 · 그네 소나무 너머로 (처음엔 고래가 그네 쪽에서 옴)
      cam.position.copy(scopeEye); if (show) { cam.position.addScaledVector(scDir, 1.4); cam.position.y += 1.0; } treeHide(show);
      if (show) camLook.copy(whales[0].g.position).setY(seaY + 0.3);
      else { const sw = Math.sin(k * 0.25) * 5; camLook.set(SC.x + scDir.x * 300 + scDir.z * sw, seaY + 6 + Math.sin(k * 0.4), SC.z + scDir.z * 300 - scDir.x * sw); } // 섬 7 · 8 사이 틈으로 트인 먼바다
      cam.lookAt(camLook);
      const fov = wide(cam, show ? 36 : 13); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    } else {
      const th = swing.rotation.x; // 그네 흔들림 각
      v3.set(0, -swLen + 0.95, 0).applyAxisAngle(V(1, 0, 0), th).applyAxisAngle(V(0, 1, 0), SW.ry).add(swPivot);
      cam.position.copy(v3);
      const a = SW.ry + 0.12; camLook.set(v3.x + Math.sin(a) * 40, seaY + 3.5, v3.z + Math.cos(a) * 40); cam.lookAt(camLook);
      const fov = wide(cam, 62); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    }
    return true;
  }

  // ---------- 실사 모델 ----------
  const loader = new GLTFLoader(), MDL = (k) => new URL(`../assets/shore-exp/sx-${k}-v1.glb`, import.meta.url).href;
  function model(k, fit, done) {
    loader.load(MDL(k), (g) => {
      if (disposed) return;
      let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse((m) => { if (m.isMesh && !src) src = m; });
      if (!src) return;
      const geo = new T.BufferGeometry(); // 압축본은 좌표가 정수(양자화)라 크기를 바꾸면 잘림 → 실수로 옮겨 담음
      for (const [name, a] of Object.entries(src.geometry.attributes)) { const k = a.itemSize, arr = new Float32Array(a.count * k), G = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) arr[i * k + j] = a[G[j]](i); geo.setAttribute(name, new T.BufferAttribute(arr, k)); }
      if (src.geometry.index) geo.setIndex(src.geometry.index.clone());
      geo.applyMatrix4(src.matrixWorld);
      if (fit.ry) geo.rotateY(fit.ry); if (fit.rx) geo.rotateX(fit.rx); if (fit.rz) geo.rotateZ(fit.rz);
      geo.computeBoundingBox();
      const bb = geo.boundingBox, sz = bb.getSize(V(0, 0, 0)), sc0 = fit.h ? fit.h / sz.y : fit.l ? fit.l / sz.z : fit.w / Math.max(sz.x, sz.z);
      geo.translate(-(bb.min.x + bb.max.x) / 2, fit.mid ? -(bb.min.y + bb.max.y) / 2 : -bb.min.y, -(bb.min.z + bb.max.z) / 2).scale(sc0, sc0, sc0);
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const mat = src.material; mat.metalness = fit.metal ?? 0; mat.roughness = fit.rough ?? 0.85; if (fit.side) mat.side = T.DoubleSide;
      done(geo, mat);
    }, undefined, () => {});
  }
  const real = (geo, mat, m, k) => { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.receiveShadow = true; noPick(x); group.add(x); if (k && bodies[k]) bodies[k].visible = false; return x; };
  const pend = [], want = (s, go, d = 45) => pend.push({ s, go, d });
  want(CH, () => model('chime', { h: 2.25, ry: Math.PI / 2 }, (geo, mat) => {
    real(geo, mat, base(CH), 'chime');
    const bb = geo.boundingBox; chimeBar.y = bb.max.y - 0.12; chimeBar.half = Math.min(0.42, (bb.max.x - bb.min.x) / 2 - 0.06); buildChimeGlass();
  }));
  want(CO, () => {
    model('pool', { w: 1.2, rough: 0.95 }, (geo, mat) => { real(geo, mat, M4(CO.x, coY - 0.08, CO.z, 0, CO.ry + 1.2, 0, 1, 0.7, 1), 'conchRock'); conchTop = coY - 0.08 + geo.boundingBox.max.y * 0.7 - 0.06; });
    model('conch', { w: 0.68, rough: 0.55 }, (geo, mat) => { real(geo, mat, M4(CO.x, conchTop, CO.z, 0, CO.ry + 2.4), 'conch'); });
  });
  want(PO, () => {
    model('pool', { w: 2.4, rough: 0.95 }, (geo, mat) => { real(geo, mat, base(PO).multiply(M4(0, -0.05, 0)), 'pool'); poolWaterY = geo.boundingBox.max.y * 0.62; setPoolWater(); placeFriends(); });
    model('crab', { w: 0.26, rough: 0.6 }, (geo, mat) => { const f = friends[0]; f.g.clear(); f.g.add(noPick(new T.Mesh(geo, mat))); });
    model('star', { w: 0.24, rough: 0.8 }, (geo, mat) => { const f = friends[1]; f.g.clear(); f.g.add(noPick(new T.Mesh(geo, mat))); });
    model('conch', { w: 0.13, rough: 0.6 }, (geo, mat) => { const f = friends[2]; f.g.clear(); f.g.add(noPick(new T.Mesh(geo, mat))); });
  });
  want(SC, () => model('scope', { h: 1.6, rough: 0.55, metal: 0.25 }, (geo, mat) => real(geo, mat, base(SC), 'scope')));
  want(SW, () => model('tree', { h: 5.4, side: true, ry: Math.PI / 2 }, (geo, mat) => {
    // 줄기 밑동을 자리에 맞추고, 바다 쪽(+z)으로 뻗은 가지 아래에 그네를 매닮
    const pa = geo.attributes.position, n = pa.count; let tx = 0, tz = 0, tn = 0, maxZ = -9;
    for (let i = 0; i < n; i++) { const y = pa.getY(i); if (y < 0.35) { tx += pa.getX(i); tz += pa.getZ(i); tn++; } maxZ = Math.max(maxZ, pa.getZ(i)); }
    if (tn) { geo.translate(-tx / tn, 0, -tz / tn); maxZ -= tz / tn; }
    let py = 9, px = 0, pn = 0; const z0 = maxZ * 0.45, z1 = maxZ * 0.75;
    for (let i = 0; i < n; i++) { const z = pa.getZ(i), y = pa.getY(i); if (z > z0 && z < z1 && y > 1.9) { py = Math.min(py, y); px += pa.getX(i); pn++; } }
    swTreeM = real(geo, mat, base(SW), 'swingTree');
    if (pn && py < 9) { const pz = (z0 + z1) / 2; swPivot.copy(local(SW, px / pn, py - 0.05, pz)); swing.position.copy(swPivot); const gy = groundY(swPivot.x, swPivot.z); swLen = Math.max(1.2, swPivot.y - gy - 0.5); buildSwing(); }
  }));
  want(combs[0], () => model('shell', { w: 0.19, rough: 0.55 }, (geo, mat) => combs.forEach((c, i) => { if (c.glass) return; const m = combMesh[i].m; m.geometry.dispose(); m.geometry = geo; m.material = mat; })), 999);
  want(WH, () => model('whale', { l: 1, rough: 0.5, ry: -Math.PI / 2, rx: -0.3, mid: true }, (geo, mat) => { for (const w of whales) { w.g.clear(); w.g.add(noPick(new T.Mesh(geo, mat))); } }), 999);

  // ---------- 매 프레임 ----------
  function update(t, dt = 0.016) {
    clock = t;
    const p = me();
    if (pend.length && p) for (let i = pend.length - 1; i >= 0; i--) { const w = pend[i]; if (Math.hypot(p.x - w.s.x, p.z - w.s.z) < w.d) { pend.splice(i, 1); w.go(); } }
    // A. 반짝임 · 주운 것 날아오름
    for (let i = 0; i < COMB_DAY; i++) {
      const c = combs[i], m = combMesh[i].m;
      if (combGot.has(i)) {
        glint.setMatrixAt(i, zero);
        if (c.t0 >= 0 && t - c.t0 < 1) { const k = t - c.t0; m.visible = true; m.position.y = c.y + 0.03 + k * 1.2; m.scale.setScalar(1 - k); } else m.visible = false;
        continue;
      }
      const tw = 0.35 + Math.max(0, Math.sin(t * 2.3 + i * 1.7)) * 0.9;
      tm.makeRotationFromQuaternion(cam?.()?.quaternion || camQ).scale(v4.set(tw, tw, tw)).setPosition(c.x, c.y + 0.18, c.z); glint.setMatrixAt(i, tm);
    }
    glint.instanceMatrix.needsUpdate = true;
    // B. 풍경 흔들림
    chimeSwing = Math.max(0, chimeSwing - dt * 0.35);
    for (const cp of chimeParts) { cp.g.rotation.z = Math.sin(t * 1.7 + cp.ph) * (0.05 + chimeSwing * 0.35); cp.g.rotation.x = Math.sin(t * 1.3 + cp.ph * 0.7) * (0.04 + chimeSwing * 0.2); }
    if (chimeSwing <= 0 && p && Math.hypot(p.x - CH.x, p.z - CH.z) < 9 && Math.sin(t * 0.21) > 0.995) chimeSwing = 0.25; // 가끔 바람
    // D. 물웅덩이 친구들
    poolWater.material.normalMap.offset.set(t * 0.01, t * 0.007);
    friends.forEach((f, k) => {
      if (!f.home) return; const e = t - f.t0, act = e >= 0 && e < 3.5;
      f.g.position.copy(f.home);
      if (k === 0) { f.g.position.addScaledVector(V(Math.cos(PO.ry), 0, -Math.sin(PO.ry)), act ? Math.sin(e * 2.2) * 0.25 : Math.sin(t * 0.3) * 0.03); }
      else if (k === 1) f.g.rotation.y = PO.ry + 1 + (act ? e * 0.8 : 0);
      else if (k === 2) { f.g.position.addScaledVector(V(Math.sin(PO.ry), 0, Math.cos(PO.ry)), act ? Math.min(e, 1.5) * 0.12 : 0); f.g.position.y += act ? Math.abs(Math.sin(e * 6)) * 0.02 : 0; }
      else if (k === 3) { const a = act ? e * 3 : t * 0.4; f.g.position.x += Math.cos(a) * 0.18; f.g.position.z += Math.sin(a) * 0.18; f.g.rotation.y = -a; }
      else if (k === 4) { const s = act ? 1 + Math.sin(e * 3) * 0.25 : 1 + Math.sin(t * 1.1) * 0.06; f.g.scale.set(s, 1 / s, s); }
    });
    // E. 돛단배 · 갈매기 · 먼 물줄기 · 무지개
    { const sw = Math.sin(t * 0.004) * 9; boat.position.set(SC.x + scDir.x * 175 + scDir.z * sw, seaY + Math.sin(t * 0.8) * 0.12, SC.z + scDir.z * 175 - scDir.x * sw); boat.rotation.set(Math.sin(t * 0.7) * 0.03, Math.atan2(scDir.x, scDir.z) + Math.PI / 2, Math.sin(t * 0.9) * 0.04); }
    for (let i = 0; i < 5; i++) { const a = (200 + i * 6) * D2R + t * 0.05 * (i % 2 ? 1 : -1), r = 58 + i * 7, hgt = 11 + i * 1.3 + Math.sin(t * 0.6 + i) * 1.2, flap = Math.sin(t * 6 + i * 2) * 0.5; tm.compose(V(Math.sin(a) * r, hgt, Math.cos(a) * r), E(flap * 0.3, a + (i % 2 ? Math.PI / 2 : -Math.PI / 2), 0), V(1.6, 1.6 + flap, 1.6)); gulls.setMatrixAt(i, tm); }
    gulls.instanceMatrix.needsUpdate = true;
    if (rainbow.visible) rainbow.material.opacity = Math.min(0.42, rainbow.material.opacity + dt * 0.25); else rainbow.material.opacity = 0;
    { const e = t - farSpoutT; farSpout.visible = e >= 0 && e < 4; if (farSpout.visible) { const bx = SC.x + scDir.x * 150 - scDir.z * 6, bz = SC.z + scDir.z * 150 + scDir.x * 6, pa = farSpout.geometry.attributes.position; for (let i = 0; i < SPOUT_N; i++) { const q = ((i / SPOUT_N) + e * 0.6) % 1, h = q * 7 * Math.max(0, 1 - e / 4.5); pa.setXYZ(i, bx + Math.sin(i * 2.4) * q * 1.4, seaY + h, bz + Math.cos(i * 2.4) * q * 1.4); } pa.needsUpdate = true; farSpout.material.opacity = 0.85 * Math.max(0, 1 - e / 4); } }
    // F. 날아가는 돌 · 물결
    if (throwS) {
      const e = t - throwS.t0, hs = throwS.hops;
      if (e >= throwS.end) { throwS = null; flying.visible = false; sfx('plop', { vol: 0.08 }); }
      else {
        let k = 0; while (k < hs.length - 1 && e > hs[k].t0 + hs[k].dur) k++;
        const h = hs[k], u = (e - h.t0) / h.dur, a = k === 0 ? throwS.start : V(hs[k - 1].x, seaY, hs[k - 1].z);
        flying.visible = true; flying.position.set(a.x + (h.x - a.x) * u, (k === 0 ? a.y + (seaY - a.y) * u : seaY) + Math.sin(Math.PI * u) * h.h, a.z + (h.z - a.z) * u); flying.rotation.y = e * 20;
        if (!h.hit && u > 0.98) { h.hit = true; ripple(h.x, h.z, 0.6 + k * 0.05); if (k < hs.length - 1) sfx('plop', { vol: 0.03 }); }
      }
    }
    for (let i = 0; i < SKIP_RIPPLES; i++) { const r = rip[i], e = t - r.t0; if (e < 0 || e > 2.2) { ripples.setMatrixAt(i, zero); continue; } const s = r.s * (0.3 + e * 1.3); tm.makeScale(s, 1, s).setPosition(r.x, seaY + 0.06, r.z); ripples.setMatrixAt(i, tm); ripples.setColorAt(i, col.setScalar((0.95 * (1 - e / 2.2)) / Math.max(1, r.s * 0.7))); }
    ripples.instanceMatrix.needsUpdate = true; if (ripples.instanceColor) ripples.instanceColor.needsUpdate = true;
    // G. 연: 바다 쪽 하늘에서 바람 따라 흔들림, 꼬리는 물결치고 줄은 처짐
    kiteBoost = Math.max(0, kiteBoost - dt * 0.12); kiteLift += ((kiteName ? 1 : 0.6) + kiteBoost * 0.25 - kiteLift) * Math.min(1, dt * 0.6);
    { const out = V(Math.sin(KI.ry), 0, Math.cos(KI.ry)), side = V(Math.cos(KI.ry), 0, -Math.sin(KI.ry)), sw = Math.sin(t * 0.5) * 2.2 + Math.sin(t * 1.3) * 0.6;
      kite.position.copy(kiteAnchor).addScaledVector(out, 9 + kiteLift * 6).addScaledVector(side, sw); kite.position.y = kiteAnchor.y + 5 + kiteLift * 9 + Math.sin(t * 0.8) * 0.6;
      kite.lookAt(kiteAnchor.x, kite.position.y - 4, kiteAnchor.z); kite.rotateZ(Math.sin(t * 0.9) * 0.25);
      const pa = tailGeo.attributes.position; for (let i = 0; i < pa.count; i++) { const y0 = tailRest[i * 3 + 1], d = -(y0 + 0.8); pa.setX(i, tailRest[i * 3] + Math.sin(t * 3 + d * 1.6) * d * 0.08); pa.setZ(i, Math.sin(t * 2.2 + d * 1.2) * d * 0.06); } pa.needsUpdate = true;
      const lp = lineGeo.attributes.position; for (let i = 0; i < 24; i++) { const u = i / 23; v3.lerpVectors(kiteAnchor, kite.position, u); v3.y -= Math.sin(Math.PI * u) * 1.6; lp.setXYZ(i, v3.x, v3.y, v3.z); } lp.needsUpdate = true; lineGeo.computeBoundingSphere(); }
    // H. 그네
    { const target = view?.kind === 'swing' ? 0.36 : 0.05; swingAmp += (target - swingAmp) * Math.min(1, dt * 0.5); swing.rotation.x = Math.sin(t * (2 * Math.PI / 3.4)) * swingAmp; }
    // I. 노을 고래 (매시 30분부터 3분)
    const now = new Date(), on = whaleOn(now);
    if (on && !whaleWasOn && whaleTold !== now.getHours() && p && Math.hypot(p.x, p.z) < 160) { whaleTold = now.getHours(); say(tx('whale', 'start', {})); }
    whaleWasOn = on;
    const sec = on ? (now.getMinutes() - 30) * 60 + now.getSeconds() + now.getMilliseconds() / 1000 : -1, sp = spout.geometry.attributes.position;
    for (const w of whales) {
      const u = (sec - w.lag) / 170;
      if (!on || u < 0 || u > 1) { w.g.visible = false; continue; }
      w.g.visible = true;
      const pos = whaleArc(u, w.off), ahead = whaleArc(Math.min(1, u + 0.01), w.off), ph = (sec - w.lag) * (2 * Math.PI / 16) + w.k;
      const surf = Math.sin(ph), len = 11 * w.sc;
      const fade = Math.min(1, u / 0.04, (1 - u) / 0.05); // 처음 · 끝은 물속에서 떠오르고 잠김
      let y = seaY - len * (0.06 + 0.12 * (1 - surf)) - (1 - fade) * 0.3 * len, pitch = -Math.cos(ph) * 0.12; // 가운데 기준: 숨 쉴 때 등만 물 위로
      if (w.k === 0) { const be = sec - 85; if (be > 0 && be < 4.5) { const q = be / 4.5; y = seaY - 0.3 * len + Math.sin(Math.PI * q) * 0.75 * len; pitch = -(0.9 - q * 1.8); if (q > 0.92 && splash.t0 < t - 5) { splash.t0 = t; splash.x = pos.x; splash.z = pos.z; for (let r = 0; r < 4; r++) ripple(pos.x + (R() - 0.5) * 3, pos.z + (R() - 0.5) * 3, 3 + r); } } }
      w.g.position.set(pos.x, y, pos.z); w.g.lookAt(ahead.x, y, ahead.z); w.g.rotateX(pitch); w.g.scale.setScalar(len);
      if (surf > 0.92 && t - spoutT[w.k] > 6) spoutT[w.k] = t;
      const e = t - spoutT[w.k];
      for (let i = 0; i < SPOUT_N; i++) { const j = w.k * SPOUT_N + i; if (e > 3.2) { sp.setXYZ(j, 0, -99, 0); continue; } const q = ((i / SPOUT_N) + e * 0.7) % 1, h = q * 4.5 * w.sc * Math.max(0, 1 - e / 3.5); v3.set(0, 0, 0.32).applyMatrix4(tm.compose(w.g.position, w.g.quaternion, w.g.scale)); sp.setXYZ(j, v3.x + Math.sin(i * 2.4) * q * 0.9 * w.sc, y + 0.1 * len + h, v3.z + Math.cos(i * 2.4) * q * 0.9 * w.sc); }
    }
    if (!on) for (let j = 0; j < SPOUT_N * 3; j++) sp.setXYZ(j, 0, -99, 0);
    sp.needsUpdate = true; spout.visible = on;
  }
  return {
    group, spots: SP, update, pickables, camera,
    get viewing() { return !!view; },
    dispose() { disposed = true; for (const id of timers) clearTimeout(id); timers.clear(); endView(); ov?.remove(); parent.remove(group); disposeTree(group); HIT.dispose(); },
  };
}
