// 테마3 별빛 궁궐 · 마당 체험 아홉 가지 court-exp.js (2026-12-26, 김민찬 대표 지시 "이제 테마3 너가 정해서 넣어줘")
// 이미 있는 연꽃등 · 까치밥 · 33번 종(palace-exp.js)과 겹치지 않게, 옛 궁궐 마당에서 하던 놀이와 물건으로 골랐음.
// 자리는 대문 안 앞마당 · 정전 앞뜰 · 연못가에 흩어 두고 추모관 문(등불 묶음) 앞 6m × 3m 는 비움.
//   A. 투호 던지기        앞마당 동쪽. 누를 때마다 화살 한 개를 항아리로 던짐(들어가면 꽂혀 쌓임)
//   B. 윷 던지기          정전 앞뜰 서쪽 멍석. 도 · 개 · 걸 · 윷 · 모 · 빽도마다 오늘의 한마디
//   C. 앙부일구           정전 앞뜰 동쪽 해시계. 지금이 열두 때 중 어느 때(자시 ~ 해시, 그 때의 동물)인지 알려 줌
//   D. 가야금             정전 앞뜰 서쪽 끝. 누를 때마다 아리랑 한 소절(세 소절이면 한 곡)
//   E. 잉어 밥 주기        연못 동쪽 물가. 밥을 뿌리면 잉어들이 모여듦(하루 세 번)
//   F. 단오 그네          앞마당 동쪽 끝 높은 그네. 앉으면 연못과 정전 쪽으로 높이 날아오름
//   G. 먹으로 이름 쓰기    앞마당 서쪽 서안. 아이 이름을 먹으로 써서 족자에 하루 걸어 둠
//   H. 팽이치기           앞마당 서쪽. 채로 칠수록 오래 돎
//   I. 두루미 한 쌍        매시 15분부터 3분 동안 산에서 날아와 연못 위를 돌다 감(시작하면 알림)
// 하지 않는 것(palace-exp 금기와 같음): 49재 · 위패 · 태우기 흉내, 개 석상, 풍등, 일본식 소품, 숫자 4. 점수 · 순위 없음.
// 실사: Tripo 사진 → 3D 모델(assets/court-exp/cx-*-v1.glb, meshopt + WebP). 가까이(60m) 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t3-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme3-palace.js): 입장 6초 뒤 createCourtExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, onDone })
//   → 매 프레임 CX.update(t, dt), 카메라 CX.camera(camera) (그네에 앉았을 때만 true), 누르기 CX.pickables, 충돌 courtExpBoxes() 를 addBox 로.
import { load, save, pickLang, fill, canvasTex, radialTex, disposeTree, sfx, siteMuted, askText } from './exp-kit.js?v=20261222s1';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';

const noPick = (m) => { m.raycast = () => {}; return m; };
// ry: 앞면(사람이 다가오는 쪽)이 보는 방향, 0 = +z(남쪽 대문 쪽). palace-exp 와 같은 규칙
export const COURT_EXP_SPOTS = {
  tuho: { x: 14.5, z: 27, ry: -Math.PI / 2 },
  yut: { x: -8.5, z: -16.5, ry: 0 },
  sundial: { x: 8, z: -17.5, ry: 0 },
  gayageum: { x: -17, z: -14.5, ry: Math.PI / 2 },
  koi: { x: 13, z: 7, ry: Math.PI / 2 },
  swing: { x: 16.5, z: 33.3, ry: Math.PI },
  brush: { x: -12.5, z: 34, ry: Math.PI },
  top: { x: -12.5, z: 25.5, ry: Math.PI / 2 },
};
// 연못: 가운데 (0, 6), 물 높이 0.06, 섬(정자) 반지름 약 4.6, 돌 테두리 안쪽 약 10.8
const POND = { cx: 0, cz: 6, y: 0.06, rIn: 5.6, rOut: 10.1 };
export const COURT_EXP_MAP = [
  { id: 'tuho', icon: '🏹', label: ['투호 던지기', 'Arrow toss (tuho)', '投壺', '投壶', '投壺'] },
  { id: 'yut', icon: '🎋', label: ['윷 던지기', 'Yut sticks', 'ユンノリ', '掷柶', '擲柶'] },
  { id: 'sundial', icon: '☀️', label: ['앙부일구 해시계', 'Angbu-ilgu sundial', '仰釜日晷', '仰釜日晷', '仰釜日晷'] },
  { id: 'gayageum', icon: '🎶', label: ['가야금 뜯기', 'Gayageum', 'カヤグム', '伽倻琴', '伽倻琴'] },
  { id: 'koi', icon: '🐟', label: ['잉어 밥 주기', 'Feed the koi', '鯉の餌やり', '喂锦鲤', '餵錦鯉'] },
  { id: 'swing', icon: '🌸', label: ['단오 그네', 'Dano swing', '端午のブランコ', '端午秋千', '端午鞦韆'] },
  { id: 'brush', icon: '🖌️', label: ['먹으로 이름 쓰기', 'Write a name in ink', '墨で名前を書く', '用墨写名字', '用墨寫名字'] },
  { id: 'top', icon: '🌀', label: ['팽이치기', 'Spinning top', 'コマ回し', '抽陀螺', '抽陀螺'] },
].map((e) => ({ ...e, x: COURT_EXP_SPOTS[e.id].x, z: COURT_EXP_SPOTS[e.id].z, ry: COURT_EXP_SPOTS[e.id].ry }));
// 사람 막기 상자 [x0, x1, z0, z1] (세계 좌표)
export function courtExpBoxes() {
  const S = COURT_EXP_SPOTS, out = [];
  const box = (s, lx, lz, hx, hz) => { const c = Math.cos(s.ry), n = Math.sin(s.ry), x = s.x + lx * c + lz * n, z = s.z - lx * n + lz * c; if (Math.abs(n) > 0.5) [hx, hz] = [hz, hx]; out.push([x - hx, x + hx, z - hz, z + hz]); };
  box(S.tuho, 0, 0, 0.3, 0.3);
  box(S.yut, 0, 0, 0.9, 0.9);
  box(S.sundial, 0, 0, 0.5, 0.5);
  box(S.gayageum, 0, -0.2, 0.95, 0.35);
  box(S.koi, 0, -0.3, 0.3, 0.3);
  box(S.swing, -1.3, 0, 0.2, 0.2); box(S.swing, 1.3, 0, 0.2, 0.2);
  box(S.brush, 0, 0, 0.5, 0.3); box(S.brush, 0, -0.75, 0.55, 0.15);
  box(S.top, 0, 0, 0.25, 0.25);
  return out;
}

const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const craneOn = (d = new Date()) => d.getMinutes() >= 15 && d.getMinutes() < 18;
const ZI = [['자시', '축시', '인시', '묘시', '진시', '사시', '오시', '미시', '신시', '유시', '술시', '해시'], ['Ja', 'Chuk', 'In', 'Myo', 'Jin', 'Sa', 'O', 'Mi', 'Sin', 'Yu', 'Sul', 'Hae']];
const ANI = [['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'], ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']];
// 아리랑 세 소절 (MIDI 음, 길이 초)
const ARIRANG = [
  [[67, 0.75], [69, 0.35], [67, 0.4], [69, 0.4], [72, 0.75], [74, 0.35], [72, 0.4], [69, 0.4], [67, 0.4], [69, 0.4], [67, 0.4], [64, 0.4], [62, 1.1]],
  [[67, 0.75], [69, 0.35], [67, 0.4], [69, 0.4], [72, 0.75], [74, 0.35], [72, 0.4], [69, 0.4], [67, 0.4], [69, 0.4], [72, 1.2]],
  [[74, 0.5], [74, 0.4], [74, 0.4], [72, 0.4], [74, 0.4], [76, 0.75], [74, 0.4], [72, 0.4], [69, 0.4], [67, 0.4], [69, 0.4], [72, 0.4], [69, 0.4], [67, 0.4], [64, 0.4], [62, 1.2]],
];
const TXT = {
  tuho: {
    intro: ['🏹 투호는 옛 궁궐 사람들이 즐기던 화살 던지기예요. 누를 때마다 한 개씩 던져요.', '🏹 Tuho is an old palace game of tossing arrows into a pot. Each tap throws one arrow.'],
    in: ['🏹 쏙! 화살이 항아리에 들어갔어요. 아이도 꼬리를 흔들며 좋아했을 거예요.', '🏹 Plop! The arrow dropped into the pot. Your little one would have wagged with joy.'],
    miss: ['🏹 아깝게 빗나갔어요. 한 번 더 던져 볼까요?', '🏹 So close! Shall we try once more?'],
    full: ['🏹 항아리가 화살로 가득 찼어요. 다시 꺼내 둘게요.', '🏹 The pot is full of arrows. Let us take them out again.'],
  },
  yut: {
    intro: ['🎋 윷을 던져요. 나온 끗마다 오늘의 한마디가 있어요.', '🎋 Toss the yut sticks. Every result comes with a word for today.'],
    do: ['🎋 도! 한 걸음씩 천천히 가도 괜찮아요.', '🎋 Do! One step at a time is just fine.'],
    gae: ['🎋 개! 오늘은 강아지처럼 반가운 일이 달려올 거예요.', '🎋 Gae! Something happy will come running to you today, like a puppy.'],
    geol: ['🎋 걸! 걸음마다 아이와의 추억이 따라와요.', '🎋 Geol! Memories of your little one follow every step.'],
    yut: ['🎋 윷! 한 번 더 던질 수 있어요. 좋은 일이 겹쳐 오길 바라요.', '🎋 Yut! You get another toss. May good things come in pairs.'],
    mo: ['🎋 모! 가장 큰 끗이에요. 오늘 하루가 환하게 빛나길 바라요.', '🎋 Mo! The best result of all. May your day shine bright.'],
    back: ['🎋 빽도! 한 걸음 뒤로. 가끔은 뒤돌아 추억을 보는 것도 좋아요.', '🎋 Back-do! One step back. Sometimes it is good to look back at our memories.'],
  },
  sundial: {
    now: ['☀️ 앙부일구 그림자가 지금 {zi}, {ani}의 때를 가리켜요. 아이와 함께한 시간도 이렇게 흘러 지금 여기에 닿았어요.', '☀️ The Angbu-ilgu shadow points to the hour of {zi}, the {ani}. Our time together flowed like this and reached this very moment.'],
    dog: ['☀️ 앙부일구 그림자가 지금 {zi}, 개의 때를 가리켜요. 저녁 산책을 가장 기다리던 바로 그 시간이에요.', '☀️ The Angbu-ilgu shadow points to the hour of {zi}, the Dog. The very time we used to wait for the evening walk.'],
  },
  gayageum: {
    play: ['🎶 가야금 열두 줄이 아리랑 한 소절을 뜯어요. 한 번 더 누르면 다음 소절이에요.', '🎶 The twelve strings pluck a line of Arirang. Tap again for the next line.'],
    last: ['🎶 아리랑 한 곡을 끝까지 들려줬어요. 아이에게도 닿았을 거예요.', '🎶 You played Arirang to the end. It must have reached your little one.'],
    muted: ['🔇 지금은 음소거 중이라 줄만 떨려요. 오른쪽 위 음소거를 풀면 소리가 나요.', '🔇 Sound is muted, so only the strings tremble. Turn sound on at the top right to hear it.'],
  },
  koi: {
    feed: ['🐟 잉어 밥을 뿌렸어요. 잉어들이 꼬리를 흔들며 모여들어요.', '🐟 You scattered koi food. The koi gather, swishing their tails.'],
    done: ['🐟 오늘 밥은 넉넉히 줬어요. 잉어들도 배불러요. 내일 또 와 주세요.', '🐟 The koi have had plenty today. Please come again tomorrow.'],
  },
  swing: {
    sit: ['🌸 단오 그네에 올랐어요. 높이 날아오르면 연못과 정전이 한눈에 보여요. 걸으면 내려요.', '🌸 You are on the Dano swing. Swing high to see the pond and the throne hall. Walk to get off.'],
    off: ['그네에서 내리기', 'Get off the swing'],
  },
  brush: {
    ask: ['먹으로 쓸 아이 이름을 알려 주세요', 'Tell us your little one’s name to write in ink'],
    done: ["🖌️ 먹을 갈아 '{name}' 이름을 한 획 한 획 썼어요. 오늘 하루 족자에 걸어 둘게요.", "🖌️ You ground the ink and wrote '{name}' stroke by stroke. It will hang on the scroll all day."],
    wait: ['이름을 기다려요', 'Waiting for a name'],
  },
  top: {
    spin: ['🌀 채로 팽이를 쳤어요. 칠수록 더 오래 돌아요.', '🌀 You whipped the top. The more you whip, the longer it spins.'],
    best: ['🌀 팽이가 오늘 가장 오래 돌았어요!', '🌀 That was the longest spin today!'],
  },
  crane: {
    start: ['🕊️ 두루미 한 쌍이 산에서 날아왔어요. 연못 위 하늘을 올려다보세요. 두루미는 오래오래 함께하자는 뜻을 담은 새예요.', '🕊️ A pair of cranes has flown in from the mountains. Look up at the sky above the pond. Cranes stand for staying together for a long, long time.'],
  },
};

// 가야금 줄 뜯는 소리: 삼각파 + 한 옥타브 위 사인, 빠르게 사라짐. 사이트 음소거를 따름
let ac0 = null;
function playPhrase(notes) {
  if (siteMuted()) return false;
  try { ac0 ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  const ac = ac0; if (ac.state === 'suspended') ac.resume?.();
  const out = ac.createGain(); out.gain.value = 0.22; out.connect(ac.destination);
  let t = ac.currentTime + 0.05;
  for (const [m, d] of notes) {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    for (const [type, mul, v] of [['triangle', 1, 0.5], ['sine', 2, 0.18]]) {
      const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter();
      o.type = type; o.frequency.setValueAtTime(f * mul * 1.012, t); o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.08);
      lp.type = 'lowpass'; lp.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, d * 2.2));
      o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + Math.max(0.7, d * 2.3));
    }
    t += d;
  }
  setTimeout(() => out.disconnect(), (t - ac.currentTime + 2.5) * 1000);
  return true;
}

export function createCourtExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, player = null, onDone = null, ask = null, spots = {} } = o;
  const SP = { ...COURT_EXP_SPOTS, ...spots }, L = () => (typeof langIdx === 'function' ? langIdx() : langIdx) || 0, R = Math.random;
  const say = (s) => { if (s) notify(s); };
  const tx = (k, s, v) => fill(pickLang(TXT[k][s], L()), v);
  const group = new T.Group(); group.name = 'court-exp'; parent.add(group);
  const HIT = new T.MeshBasicMaterial({ visible: false });
  const V = (x, y, z) => new T.Vector3(x, y, z), E = (rx, ry, rz) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(V(x, y, z), E(rx, ry, rz), V(sx, sy, sz));
  const base = (s) => M4(s.x, surfaceAt(s.x, s.z), s.z, 0, s.ry);
  const local = (s, x, y, z) => V(x, y, z).applyMatrix4(base(s));
  const add = (m, pickable = true) => { if (!pickable) noPick(m); if (m.isInstancedMesh || m.isPoints) m.frustumCulled = false; group.add(m); return m; };
  const pickables = [], pick = (mesh, kind, onPick) => { pickables.push({ mesh, kind, onPick }); return mesh; };
  const hitBox = (s, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), HIT); m.applyMatrix4(base(s).multiply(M4(x, y, z))); group.add(m); return m; };
  const std = (color, rough = 0.85, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const mesh = (geo, mat, m) => { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.receiveShadow = true; return noPick(x); };
  const me = () => (player ? player() : null);
  const timers = new Set(), later = (ms, f) => { const id = setTimeout(() => { timers.delete(id); if (!disposed) f(); }, ms); timers.add(id); };
  const day = todayKey();
  let clock = 0, disposed = false;
  const v3 = new T.Vector3(), zero = new T.Matrix4().makeScale(0, 0, 0), tm = new T.Matrix4();
  const bodies = {};
  const body = (k, ...meshes) => { const g = new T.Group(); for (const m of meshes) g.add(m); bodies[k] = g; group.add(g); return g; };
  const wood = std(0x6e4a2c, 0.8), darkWood = std(0x3e2a1c, 0.7), bronze = std(0x5a4a34, 0.45, { metalness: 0.55 }), stone = std(0x8d8a84, 0.95);
  const blobTex = radialTex(T, '0,0,0', 0.42, 0.2), blobMat = new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.55 });
  const blob = (s, r, lx = 0, lz = 0) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), blobMat); m.position.copy(local(s, lx, 0.012, lz)); m.renderOrder = 1; return add(m, false); };
  const quiet = (k, ms) => { if (busy[k] > clock) return true; busy[k] = clock + ms / 1000; return false; };
  const busy = {};

  // ---------- A. 투호 ----------
  const TU = SP.tuho, tuMouth = local(TU, 0, 0.6, 0);
  body('tuho', mesh(new T.CylinderGeometry(0.07, 0.16, 0.6, 16), bronze, base(TU).multiply(M4(0, 0.36, 0))), mesh(new T.CylinderGeometry(0.2, 0.22, 0.06, 18), darkWood, base(TU).multiply(M4(0, 0.03, 0))));
  blob(TU, 0.45);
  const arrowGeo = new T.CylinderGeometry(0.008, 0.008, 0.78, 6).translate(0, 0.0, 0), fletchGeo = new T.BoxGeometry(0.04, 0.12, 0.004).translate(0, 0.3, 0);
  const arrowMat = std(0xb89a6a, 0.7), fletchMat = std(0xb02a22, 0.8, { side: T.DoubleSide });
  const ARROWS = 9, arrows = [];
  for (let i = 0; i < ARROWS; i++) { const g = new T.Group(); g.add(noPick(new T.Mesh(arrowGeo, arrowMat)), noPick(new T.Mesh(fletchGeo, fletchMat)), noPick(new T.Mesh(fletchGeo, fletchMat).rotateY(Math.PI / 2))); g.visible = false; group.add(g); arrows.push({ g, st: 'idle', t0: 0, a: V(0, 0, 0), b: V(0, 0, 0), tilt: V(0, 0, 0) }); }
  let tuIn = 0, tuFirst = load('psw-t3-tuho', '') !== day;
  pick(hitBox(TU, 0.6, 1.2, 0.6, 0, 0.6, 0), 'tuho', () => {
    if (quiet('tuho', tuFirst ? 3300 : 1000)) return true;
    if (tuIn >= ARROWS) { for (const a of arrows) { a.g.visible = false; a.st = 'idle'; } tuIn = 0; say(tx('tuho', 'full', {})); return true; }
    const a = arrows.find((q) => q.st === 'idle' || q.st === 'down'); if (!a) return true;
    const p = me(), from = p ? V(p.x, (p.y || 0) + 1.3, p.z) : local(TU, 0, 1.3, 3);
    const d = Math.hypot(from.x - TU.x, from.z - TU.z); if (d > 5) { from.x = TU.x + ((from.x - TU.x) * 5) / d; from.z = TU.z + ((from.z - TU.z) * 5) / d; }
    const inn = R() < (d < 2.6 ? 0.62 : 0.48);
    a.st = 'fly'; a.t0 = clock; a.inn = inn; a.a.copy(from); a.g.visible = true;
    if (inn) a.b.set(tuMouth.x + (R() - 0.5) * 0.06, tuMouth.y + 0.22, tuMouth.z + (R() - 0.5) * 0.06);
    else { const an = R() * Math.PI * 2, r = 0.3 + R() * 0.4; a.b.set(TU.x + Math.cos(an) * r, surfaceAt(TU.x, TU.z) + 0.02, TU.z + Math.sin(an) * r); }
    a.tilt.set((R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.4);
    const wait = tuFirst ? 3200 : 1000;
    if (tuFirst) { tuFirst = false; save('psw-t3-tuho', day); say(tx('tuho', 'intro', {})); }
    later(wait, () => { if (inn) { tuIn++; sfx('clack', { vol: 0.08 }); say(tx('tuho', 'in', {})); onDone?.({ kind: 'tuho' }); } else say(tx('tuho', 'miss', {})); });
    return true;
  });
  const upY = V(0, 1, 0), qA = new T.Quaternion();
  function tuhoTick() {
    for (const a of arrows) {
      if (a.st === 'fly') {
        const u = Math.min(1, (clock - a.t0) / 0.9), h = 1.1;
        a.g.position.lerpVectors(a.a, a.b, u); a.g.position.y += Math.sin(Math.PI * u) * h;
        const vx = a.b.x - a.a.x, vz = a.b.z - a.a.z, vy = a.b.y - a.a.y + Math.cos(Math.PI * u) * Math.PI * h;
        qA.setFromUnitVectors(upY, v3.set(-vx, -vy, -vz).normalize()); a.g.quaternion.copy(qA);
        if (u >= 1) { if (a.inn) { a.st = 'in'; a.g.quaternion.setFromEuler(new T.Euler(a.tilt.x, 0, a.tilt.z)); } else { a.st = 'down'; a.t1 = clock; a.g.position.y = a.b.y + 0.01; a.g.quaternion.setFromEuler(new T.Euler(Math.PI / 2, R() * 6.28, 0, 'YXZ')); } }
      } else if (a.st === 'down' && clock - a.t1 > 2.6) { a.st = 'idle'; a.g.visible = false; }
    }
  }

  // ---------- B. 윷 ----------
  const YU = SP.yut, yutY = surfaceAt(YU.x, YU.z) + 0.03;
  const matTex = canvasTex(T, 256, 256, (g, w, h) => {
    g.fillStyle = '#b8955a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 6.283); g.fill();
    for (let r = 8; r < w / 2 - 4; r += 5) { g.strokeStyle = r % 10 ? 'rgba(120,88,40,.55)' : 'rgba(230,200,140,.35)'; g.lineWidth = 2.2; g.beginPath(); g.arc(w / 2, h / 2, r, 0, 6.283); g.stroke(); }
    g.strokeStyle = '#7a5428'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 5, 0, 6.283); g.stroke();
  });
  add(mesh(new T.CircleGeometry(1.05, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: matTex, roughness: 1, transparent: true }), M4(YU.x, yutY - 0.015, YU.z)), false);
  const stickGeo = new T.CylinderGeometry(0.04, 0.04, 0.5, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
  const flatGeo = new T.PlaneGeometry(0.5, 0.08).rotateX(Math.PI / 2);
  const stickMat = std(0xd7b07a, 0.6, { side: T.DoubleSide });
  const markTex = canvasTex(T, 128, 32, (g, w, h) => { g.fillStyle = '#e9cf9e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2414'; g.lineWidth = 3; for (const cx of [w * 0.5]) { g.beginPath(); g.moveTo(cx - 8, 6); g.lineTo(cx + 8, h - 6); g.moveTo(cx + 8, 6); g.lineTo(cx - 8, h - 6); g.stroke(); } });
  const flatMat = std(0xe9cf9e, 0.7, { side: T.DoubleSide }), markMat = new T.MeshStandardMaterial({ map: markTex, roughness: 0.7, side: T.DoubleSide });
  const sticks = [];
  for (let i = 0; i < 4; i++) {
    const g = new T.Group(); g.add(noPick(new T.Mesh(stickGeo, stickMat)), noPick(new T.Mesh(flatGeo, i === 0 ? markMat : flatMat)));
    const rx = YU.x + (i - 1.5) * 0.13, rz = YU.z + 0.05 * (i % 2);
    g.position.set(rx, yutY, rz); g.rotation.set(0, 0.2 * i, 0, 'YXZ'); group.add(g);
    sticks.push({ g, from: V(rx, yutY, rz), to: V(rx, yutY, rz), rx0: 0, rx1: 0, ry0: 0, ry1: 0, y0: yutY, y1: yutY, t0: -9, dur: 1 });
  }
  pick(hitBox(YU, 2.1, 0.6, 2.1, 0, 0.3, 0), 'yut', () => {
    if (quiet('yut', load('psw-t3-yut', '') !== day ? 3300 : 1600)) return true;
    const flat = sticks.map(() => R() < 0.58);
    sticks.forEach((s, i) => {
      s.from.copy(s.g.position); s.rx0 = s.g.rotation.x; s.ry0 = s.g.rotation.y;
      const an = R() * 6.283, r = 0.15 + R() * 0.55; s.to.set(YU.x + Math.cos(an) * r, yutY, YU.z + Math.sin(an) * r);
      s.y0 = s.g.position.y; s.y1 = yutY + (flat[i] ? 0.04 : 0); s.rx1 = (flat[i] ? Math.PI : 0) + Math.PI * 2 * (2 + Math.floor(R() * 2)); s.ry1 = s.ry0 + (R() - 0.5) * 8; s.t0 = clock; s.dur = 0.95 + R() * 0.2;
    });
    const n = flat.filter(Boolean).length, res = n === 0 ? 'mo' : n === 1 ? (flat[0] ? 'back' : 'do') : n === 2 ? 'gae' : n === 3 ? 'geol' : 'yut';
    sfx('clack', { vol: 0.07 });
    const first = load('psw-t3-yut', '') !== day;
    if (first) { save('psw-t3-yut', day); say(tx('yut', 'intro', {})); }
    later(first ? 3200 : 1300, () => { say(tx('yut', res, {})); onDone?.({ kind: 'yut' }); });
    return true;
  });
  function yutTick() {
    for (const s of sticks) {
      const u = (clock - s.t0) / s.dur; if (u < 0 || u > 1.2) continue;
      const k = Math.min(1, u), e = 1 - Math.pow(1 - k, 2);
      s.g.position.lerpVectors(s.from, s.to, e); s.g.position.y = s.y0 + (s.y1 - s.y0) * e + Math.sin(Math.PI * k) * 1.1;
      s.g.rotation.x = s.rx0 + (s.rx1 - s.rx0) * e; s.g.rotation.y = s.ry0 + (s.ry1 - s.ry0) * e;
      if (u >= 1) { s.g.rotation.x = s.rx1 % (Math.PI * 2); s.t0 = -9; }
    }
  }

  // ---------- C. 앙부일구 ----------
  const SU = SP.sundial;
  body('sundial', mesh(new T.BoxGeometry(0.62, 0.7, 0.62), stone, base(SU).multiply(M4(0, 0.35, 0))), mesh(new T.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bronze, base(SU).multiply(M4(0, 1.05, 0))));
  blob(SU, 0.6);
  const sunGlow = add(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,230,160', 1, 0.3), transparent: true, depthWrite: false, opacity: 0 })), false);
  sunGlow.position.copy(local(SU, 0, 1.15, 0)); sunGlow.scale.setScalar(1.1);
  let sunT = -9;
  pick(hitBox(SU, 0.8, 1.3, 0.8, 0, 0.65, 0), 'sundial', () => {
    if (quiet('sundial', 2500)) return true;
    const hh = new Date().getHours(), i = Math.floor(((hh + 1) % 24) / 2), li = L() ? 1 : 0;
    say(tx('sundial', i === 10 ? 'dog' : 'now', { zi: ZI[li][i], ani: ANI[li][i] }));
    sunT = clock; sfx('bell', { vol: 0.02, f0: 523, long: 2 }); onDone?.({ kind: 'sundial' });
    return true;
  });

  // ---------- D. 가야금 ----------
  const GA = SP.gayageum;
  body('gayageum', mesh(new T.BoxGeometry(1.6, 0.08, 0.3), std(0xa8743f, 0.6), base(GA).multiply(M4(0, 0.42, -0.2))));
  const standGeo = new T.BoxGeometry(1.5, 0.36, 0.34);
  add(mesh(standGeo, darkWood, base(GA).multiply(M4(0, 0.18, -0.2))), false);
  blob(GA, 1.0, 0, -0.2);
  const gaGlow = add(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '255,236,190', 1, 0.3), transparent: true, depthWrite: false, opacity: 0 })), false);
  gaGlow.position.copy(local(GA, 0, 0.62, -0.2)); gaGlow.scale.set(1.9, 0.7, 1);
  let gaPh = 0, gaT = -9, gaDur = 0;
  pick(hitBox(GA, 1.7, 0.8, 0.6, 0, 0.4, -0.2), 'gayageum', () => {
    if (quiet('gayageum', 2500)) return true;
    const notes = ARIRANG[gaPh % ARIRANG.length], ok = playPhrase(notes);
    gaDur = notes.reduce((s, n) => s + n[1], 0); gaT = clock;
    gaPh++;
    if (!ok && siteMuted()) say(tx('gayageum', 'muted', {}));
    else say(tx('gayageum', gaPh % ARIRANG.length === 0 ? 'last' : 'play', {}));
    if (gaPh % ARIRANG.length === 0) onDone?.({ kind: 'gayageum' });
    return true;
  });

  // ---------- E. 잉어 밥 ----------
  const KO = SP.koi;
  body('koiBox', mesh(new T.CylinderGeometry(0.05, 0.06, 0.8, 8), wood, base(KO).multiply(M4(0, 0.4, -0.3))), mesh(new T.BoxGeometry(0.42, 0.18, 0.3), darkWood, base(KO).multiply(M4(0, 0.86, -0.3))));
  blob(KO, 0.35, 0, -0.3);
  const fishBody = () => { const g = new T.Group(); const b = new T.Mesh(new T.SphereGeometry(0.5, 12, 8).scale(0.22, 0.16, 1), std(0xe8692a, 0.45)); g.add(noPick(b)); return g; };
  const koiN = 7, kois = [];
  const ang0 = Math.atan2(KO.x - POND.cx, KO.z - POND.cz), feedPt = V(POND.cx + Math.sin(ang0) * 9.4, POND.y, POND.cz + Math.cos(ang0) * 9.4);
  for (let i = 0; i < koiN; i++) {
    const g = new T.Group(); g.add(fishBody()); group.add(g);
    const a = (i / koiN) * Math.PI * 2, r = POND.rIn + 0.6 + R() * (POND.rOut - POND.rIn - 1.2);
    kois.push({ g, x: POND.cx + Math.sin(a) * r, z: POND.cz + Math.cos(a) * r, h: a + Math.PI / 2, sp: 0.35 + R() * 0.25, dir: i % 3 ? 1 : -1, r, sc: 0.45 + R() * 0.32, ph: R() * 6 });
  }
  const PEL = 18, pellets = add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(PEL * 3).fill(-99), 3)), new T.PointsMaterial({ color: 0xc89048, size: 0.05 })), false);
  const pel = Array.from({ length: PEL }, () => ({ a: V(0, 0, 0), b: V(0, 0, 0) }));
  const ringMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
  const RINGS = 8, rings = add(new T.InstancedMesh(new T.RingGeometry(0.8, 1, 28).rotateX(-Math.PI / 2), ringMat, RINGS), false), ringT = Array.from({ length: RINGS }, () => ({ t0: -9, x: 0, z: 0 }));
  for (let i = 0; i < RINGS; i++) rings.setMatrixAt(i, zero);
  let ringK = 0, feedT = -99;
  const ripple = (x, z) => { ringT[ringK] = { t0: clock, x, z }; ringK = (ringK + 1) % RINGS; };
  pick(hitBox(KO, 0.7, 1.2, 0.7, 0, 0.6, -0.3), 'koi', () => {
    if (quiet('koi', 2500)) return true;
    const rec = load('psw-t3-koi', {}), n = rec.d === day ? rec.n || 0 : 0;
    if (n >= 3) { say(tx('koi', 'done', {})); return true; }
    save('psw-t3-koi', { d: day, n: n + 1 }); feedT = clock;
    const hand = local(KO, 0, 1.0, -0.2);
    for (const q of pel) { q.a.copy(hand); q.b.set(feedPt.x + (R() - 0.5) * 1.6, POND.y + 0.01, feedPt.z + (R() - 0.5) * 1.6); }
    later(700, () => { for (let k = 0; k < 3; k++) ripple(feedPt.x + (R() - 0.5) * 1.2, feedPt.z + (R() - 0.5) * 1.2); });
    sfx('plop', { vol: 0.05 }); say(n + 1 >= 3 ? tx('koi', 'done', {}) : tx('koi', 'feed', {}));
    if (n + 1 === 1) onDone?.({ kind: 'koi' });
    return true;
  });
  function koiTick(dt, t) {
    const fed = clock - feedT < 11;
    for (const k of kois) {
      let tx2, tz2;
      if (fed) { tx2 = feedPt.x + Math.sin(k.ph * 3) * 0.7; tz2 = feedPt.z + Math.cos(k.ph * 3) * 0.7; }
      else { const a = Math.atan2(k.x - POND.cx, k.z - POND.cz) + k.dir * 0.5; tx2 = POND.cx + Math.sin(a) * k.r; tz2 = POND.cz + Math.cos(a) * k.r; }
      const want = Math.atan2(tx2 - k.x, tz2 - k.z); let dh = want - k.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      k.h += Math.max(-1.6 * dt, Math.min(1.6 * dt, dh));
      const near = Math.hypot(tx2 - k.x, tz2 - k.z), sp = fed ? (near > 0.6 ? 1.1 : 0.15) : k.sp;
      k.x += Math.sin(k.h) * sp * dt; k.z += Math.cos(k.h) * sp * dt;
      const rr = Math.hypot(k.x - POND.cx, k.z - POND.cz), cl = Math.max(POND.rIn, Math.min(POND.rOut, rr));
      if (rr !== cl) { k.x = POND.cx + ((k.x - POND.cx) * cl) / rr; k.z = POND.cz + ((k.z - POND.cz) * cl) / rr; }
      k.g.position.set(k.x, POND.y - (fed && near < 1.2 ? 0.0 : 0.04), k.z);
      k.g.rotation.set(0, k.h + Math.sin(t * (fed ? 9 : 5) + k.ph) * 0.12, 0);
      k.g.scale.setScalar(k.sc);
    }
    const pa = pellets.geometry.attributes.position, e = clock - feedT;
    for (let i = 0; i < PEL; i++) {
      const q = pel[i];
      if (e < 0 || e > 8) { pa.setXYZ(i, 0, -99, 0); continue; }
      const u = Math.min(1, e / 0.7); v3.lerpVectors(q.a, q.b, u); v3.y += Math.sin(Math.PI * u) * 0.6;
      if (e > 0.7) v3.y = POND.y + 0.01 - Math.max(0, e - 5) * 0.05;
      pa.setXYZ(i, v3.x, v3.y, v3.z);
    }
    pa.needsUpdate = true;
    for (let i = 0; i < RINGS; i++) { const r = ringT[i], a = clock - r.t0; if (a < 0 || a > 2) { rings.setMatrixAt(i, zero); continue; } const s = 0.2 + a * 0.6; tm.makeScale(s, 1, s).setPosition(r.x, POND.y + 0.02, r.z); rings.setMatrixAt(i, tm); }
    rings.instanceMatrix.needsUpdate = true; ringMat.opacity = 0.45;
    if (fed && R() < dt * 2.5) ripple(feedPt.x + (R() - 0.5) * 1.4, feedPt.z + (R() - 0.5) * 1.4);
  }

  // ---------- F. 단오 그네 ----------
  const SW = SP.swing, SW_H = 5.6, SW_L = 4.85;
  const swFrame = [
    mesh(new T.CylinderGeometry(0.12, 0.15, SW_H, 10), wood, base(SW).multiply(M4(-1.3, SW_H / 2, 0))),
    mesh(new T.CylinderGeometry(0.12, 0.15, SW_H, 10), wood, base(SW).multiply(M4(1.3, SW_H / 2, 0))),
    mesh(new T.CylinderGeometry(0.09, 0.09, 3.0, 10), wood, base(SW).multiply(M4(0, SW_H - 0.15, 0, 0, 0, Math.PI / 2))),
  ];
  for (const sx of [-1.3, 1.3]) for (const dz of [-0.9, 0.9]) swFrame.push(mesh(new T.CylinderGeometry(0.06, 0.07, 2.4, 8), wood, base(SW).multiply(M4(sx, 1.1, dz * 0.55, dz > 0 ? -0.42 : 0.42, 0, 0))));
  for (const m of swFrame) add(m, false);
  blob(SW, 0.35, -1.3, 0); blob(SW, 0.35, 1.3, 0);
  const OBANG = [0x2f5fa8, 0xc8372d, 0xf0c33c, 0xf4f1ea, 0x2a2a2a];
  const ribbons = OBANG.map((c, i) => { const m = new T.Mesh(new T.PlaneGeometry(0.12, 0.9).translate(0, -0.45, 0), new T.MeshStandardMaterial({ color: c, roughness: 0.8, side: T.DoubleSide })); m.position.copy(local(SW, -0.9 + i * 0.45, SW_H - 0.22, 0)); m.rotation.y = SW.ry; return add(m, false); });
  const swPivot = local(SW, 0, SW_H - 0.2, 0);
  const swing = new T.Group(); swing.position.copy(swPivot); swing.rotation.order = 'YXZ'; swing.rotation.y = SW.ry; group.add(swing);
  const ropeMat = std(0xc9b48a, 0.9), rope = new T.CylinderGeometry(0.018, 0.018, SW_L, 6).translate(0, -SW_L / 2, 0);
  for (const sx of [-0.36, 0.36]) { const r = new T.Mesh(rope, ropeMat); r.position.x = sx; swing.add(noPick(r)); }
  const seat = new T.Mesh(new T.BoxGeometry(0.82, 0.06, 0.26), darkWood); seat.position.y = -SW_L; swing.add(noPick(seat));
  const swHit = new T.Mesh(new T.BoxGeometry(0.95, SW_L + 0.3, 0.5), HIT); swHit.position.y = -SW_L / 2; swing.add(swHit);
  pick(swHit, 'swing', () => { startView(); return true; });
  pick(hitBox(SW, 3.0, 1.6, 0.8, 0, 0.8, 0), 'swing', () => { startView(); return true; });
  let swingAmp = 0.04, view = null, ov = null, ovBtn = null;
  function overlay() {
    if (!ov) {
      ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;display:none';
      ovBtn = document.createElement('button'); ovBtn.type = 'button';
      ovBtn.style.cssText = 'position:absolute;left:50%;bottom:96px;transform:translateX(-50%);pointer-events:auto;padding:9px 20px;border-radius:999px;border:1px solid rgba(255,230,180,.6);background:rgba(20,22,40,.78);color:#ffe9c0;font:700 14px system-ui;cursor:pointer';
      ovBtn.addEventListener('click', (e) => { e.stopPropagation(); endView(); });
      ov.append(ovBtn); document.body.append(ov);
    }
    ovBtn.textContent = pickLang(TXT.swing.off, L()); ov.style.display = 'block';
  }
  function startView() {
    if (view) { endView(); return; }
    const p = me(); view = { t0: clock, dur: 26, px: p ? p.x : 0, pz: p ? p.z : 0 };
    overlay(); say(tx('swing', 'sit', {}));
  }
  function endView() { if (!view) return; view = null; if (ov) ov.style.display = 'none'; onDone?.({ kind: 'swing' }); }
  const swFwd = V(Math.sin(SW.ry), 0, Math.cos(SW.ry)), camLook = new T.Vector3();
  const wide = (cam, f) => (2 * Math.atan(Math.tan((f * Math.PI) / 360) * Math.max(1, 0.65 / cam.aspect)) * 180) / Math.PI;
  function camera(cam) {
    if (!view) return false;
    const p = me();
    if ((p && Math.hypot(p.x - view.px, p.z - view.pz) > 1.0) || clock - view.t0 > view.dur) { endView(); return false; }
    const th = swing.rotation.x;
    v3.set(0, -SW_L + 0.78, 0).applyAxisAngle(V(1, 0, 0), th).applyAxisAngle(V(0, 1, 0), SW.ry).add(swPivot);
    cam.position.copy(v3);
    camLook.set(v3.x + swFwd.x * 40, 3 + th * 14, v3.z + swFwd.z * 40); cam.lookAt(camLook);
    const fov = wide(cam, 64); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    return true;
  }

  // ---------- G. 먹으로 이름 쓰기 ----------
  const BR = SP.brush;
  body('brush', mesh(new T.BoxGeometry(0.8, 0.06, 0.38), darkWood, base(BR).multiply(M4(0, 0.33, 0))), mesh(new T.BoxGeometry(0.7, 0.3, 0.3), darkWood, base(BR).multiply(M4(0, 0.15, 0))));
  blob(BR, 0.6);
  for (const sx of [-0.42, 0.42]) add(mesh(new T.CylinderGeometry(0.025, 0.03, 1.95, 8), darkWood, base(BR).multiply(M4(sx, 0.975, -0.75))), false);
  add(mesh(new T.CylinderGeometry(0.022, 0.022, 0.98, 8), darkWood, base(BR).multiply(M4(0, 1.92, -0.75, 0, 0, Math.PI / 2))), false);
  add(mesh(new T.BoxGeometry(0.9, 0.06, 0.24), darkWood, base(BR).multiply(M4(0, 0.03, -0.75))), false);
  const brRec = load('psw-t3-brush', {}); let brName = brRec.d === day ? String(brRec.name || '') : '', brT = brName ? -9 : -99;
  const SC_W = 256, SC_H = 600;
  const scrollTex = canvasTex(T, SC_W, SC_H, () => {});
  function drawScroll(reveal) {
    const cv = scrollTex.image, g = cv.getContext('2d'), w = cv.width, h = cv.height;
    g.fillStyle = '#2c4a52'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2e8d2'; g.fillRect(22, 46, w - 44, h - 92);
    g.fillStyle = 'rgba(160,130,90,.08)'; for (let i = 0; i < 160; i++) g.fillRect(22 + ((i * 53) % (w - 44)), 46 + ((i * 97) % (h - 92)), 2, 2);
    const chars = [...brName];
    if (!chars.length) { g.fillStyle = 'rgba(60,44,30,.45)'; g.font = '500 22px "Noto Serif KR", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pickLang(TXT.brush.wait, L()), w / 2, h / 2); scrollTex.needsUpdate = true; return; }
    const n = chars.length, fs = Math.min(150, Math.floor((h - 200) / n)), y0 = h / 2 - ((n - 1) * fs) / 2 - 20;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${fs}px "Nanum Brush Script", "Nanum Myeongjo", "Noto Serif KR", serif`;
    const shown = reveal * n;
    chars.forEach((c, i) => { const a = Math.max(0, Math.min(1, shown - i)); if (a <= 0) return; g.fillStyle = `rgba(26,20,16,${a})`; g.fillText(c, w / 2, y0 + i * fs); });
    if (reveal >= 1) { g.fillStyle = '#b3261e'; g.fillRect(w / 2 - 22, h - 128, 44, 44); g.fillStyle = '#f7e9d0'; g.font = '700 20px "Noto Serif KR", serif'; g.fillText('별빛', w / 2, h - 106); }
    scrollTex.needsUpdate = true;
  }
  drawScroll(1);
  const scrollM = add(mesh(new T.PlaneGeometry(0.66, 1.55), new T.MeshStandardMaterial({ map: scrollTex, roughness: 0.9, side: T.DoubleSide }), base(BR).multiply(M4(0, 1.08, -0.74))), false);
  add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.76, 8), darkWood, base(BR).multiply(M4(0, 0.29, -0.73, 0, 0, Math.PI / 2))), false);
  pick(hitBox(BR, 1.0, 2.0, 1.3, 0, 1.0, -0.35), 'brush', async () => {
    if (quiet('brush', 1500)) return true;
    const name = (await askText(ask, pickLang(TXT.brush.ask, L()), brName, 10) || '').trim().slice(0, 10);
    if (!name || disposed) return true;
    brName = name; save('psw-t3-brush', { d: day, name }); brT = clock;
    later(600, () => say(tx('brush', 'done', { name })));
    onDone?.({ kind: 'brush' });
    return true;
  });
  void scrollM;

  // ---------- H. 팽이치기 ----------
  const TP = SP.top, topY = surfaceAt(TP.x, TP.z);
  const topTex = canvasTex(T, 16, 128, (g, w, h) => { const cs = ['#7a4a26', '#2f5fa8', '#f0c33c', '#c8372d', '#f4f1ea', '#2f5fa8', '#7a4a26']; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / cs.length, w, h / cs.length + 1); }); });
  const prof = [[0.001, 0], [0.02, 0.012], [0.07, 0.06], [0.11, 0.1], [0.115, 0.13], [0.09, 0.15], [0.03, 0.16], [0.001, 0.165]].map(([x, y]) => new T.Vector2(x, y));
  const topMesh = noPick(new T.Mesh(new T.LatheGeometry(prof, 20), new T.MeshStandardMaterial({ map: topTex, roughness: 0.55 })));
  const topTilt = new T.Group(); topTilt.position.set(TP.x, topY, TP.z); topTilt.add(topMesh); group.add(topTilt);
  add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.62, 6), wood, M4(TP.x + 0.45, topY + 0.012, TP.z + 0.2, 0, 0.6, Math.PI / 2)), false);
  blob(TP, 0.25);
  const topRec = load('psw-t3-top', {}); let topBest = topRec.d === day ? topRec.best || 0 : 0;
  const top = { spin: 0, ang: 0, prec: 0, tilt: 0, fall: -1, t0: 0, ox: 0, oz: 0 };
  pick(hitBox(TP, 0.7, 0.6, 0.7, 0, 0.3, 0), 'top', () => {
    if (quiet('top', 350)) return true;
    if (top.fall >= 0 || top.spin <= 0) { top.fall = -1; top.tilt = 0; top.spin = 24; top.t0 = clock; say(tx('top', 'spin', {})); }
    else top.spin = Math.min(42, top.spin + 13);
    sfx('clack', { vol: 0.05 });
    return true;
  });
  function topTick(dt) {
    if (top.fall >= 0) {
      const e = clock - top.fall; top.tilt = Math.min(1.3, top.tilt + dt * 4);
      if (e > 3.5) { top.fall = -1; top.tilt = 0; top.ox = 0; top.oz = 0; }
    } else if (top.spin > 0) {
      top.spin -= (1.1 + top.spin * 0.035) * dt; top.ang += top.spin * dt; top.prec += dt * (1.5 + 18 / Math.max(3, top.spin));
      top.tilt = 0.04 + Math.max(0, (14 - top.spin) / 14) * 0.32;
      const rad = 0.04 + top.tilt * 0.25; top.ox = Math.cos(top.prec * 0.6) * rad; top.oz = Math.sin(top.prec * 0.6) * rad;
      if (top.spin < 3) {
        top.spin = 0; top.fall = clock; const dur = clock - top.t0;
        if (dur > topBest + 0.5 && topBest > 0) say(tx('top', 'best', {}));
        if (dur > topBest) { topBest = dur; save('psw-t3-top', { d: day, best: dur }); }
        onDone?.({ kind: 'top' });
      }
    }
    topTilt.position.set(TP.x + top.ox, topY + (top.fall >= 0 ? 0.02 : 0), TP.z + top.oz);
    topTilt.rotation.set(Math.cos(top.prec) * top.tilt, 0, Math.sin(top.prec) * top.tilt);
    topMesh.rotation.y = top.ang; topMesh.scale.setScalar(1.6);
  }

  // ---------- I. 두루미 한 쌍 (매시 15분부터 3분) ----------
  const craneBody = () => { const g = new T.Group(); const w = std(0xf4f2ec, 0.7, { side: T.DoubleSide }); g.add(noPick(new T.Mesh(new T.SphereGeometry(0.5, 12, 8).scale(0.22, 0.2, 1.1), w)), noPick(new T.Mesh(new T.PlaneGeometry(2.3, 0.45), w).rotateX(-Math.PI / 2))); return g; };
  const cranes = [0, 1].map((k) => { const g = new T.Group(); g.add(craneBody()); g.visible = false; group.add(g); return { g, k }; });
  const CR_R = 13, CR_W = (Math.PI * 2 * 2) / 95, CR_A0 = Math.PI * 0.85;
  const crCircle = (a, k) => V(POND.cx + Math.sin(a) * (CR_R + k * 1.6), 12 + Math.sin(a * 2) * 0.8 + k * 1.1, POND.cz + Math.cos(a) * (CR_R + k * 1.6));
  const bez = (a, c, b, u) => V((1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y, (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * c.z + u * u * b.z);
  const CR_IN = V(-35, 40, -125), CR_INC = V(-12, 28, -40), CR_OUT = V(45, 48, 125), CR_OUTC = V(30, 20, 55);
  function crPos(s, k) {
    if (s < 45) return bez(CR_IN, CR_INC, crCircle(CR_A0, k), s / 45);
    if (s < 140) return crCircle(CR_A0 + (s - 45) * CR_W, k);
    return bez(crCircle(CR_A0 + 95 * CR_W, k), CR_OUTC, CR_OUT, Math.min(1, (s - 140) / 40));
  }
  let craneTold = -1, craneWas = false;
  function craneTick() {
    const now = new Date(), on = craneOn(now);
    if (on && !craneWas && craneTold !== now.getHours()) { craneTold = now.getHours(); say(tx('crane', 'start', {})); }
    craneWas = on;
    const sec = on ? (now.getMinutes() - 15) * 60 + now.getSeconds() + now.getMilliseconds() / 1000 : -1;
    for (const c of cranes) {
      const s = sec - c.k * 3;
      if (!on || s < 0 || s > 180) { c.g.visible = false; continue; }
      c.g.visible = true;
      const p = crPos(s, c.k), q = crPos(Math.min(180, s + 0.4), c.k);
      c.g.position.copy(p); if (q.distanceToSquared(p) > 1e-6) c.g.lookAt(q);
      const inCircle = s > 45 && s < 140; c.g.rotateZ((inCircle ? 0.32 : 0.05) + Math.sin(clock * 0.9 + c.k) * 0.05);
      c.g.position.y += Math.sin(clock * 1.6 + c.k * 2) * 0.15;
    }
  }

  // ---------- 실사 모델 ----------
  const loader = new GLTFLoader(), MDL = (k) => new URL(`../assets/court-exp/cx-${k}-v1.glb`, import.meta.url).href;
  function model(k, fit, done) {
    loader.load(MDL(k), (g) => {
      if (disposed) return;
      let src = null; g.scene.updateMatrixWorld(true); g.scene.traverse((m) => { if (m.isMesh && !src) src = m; });
      if (!src) return;
      const geo = new T.BufferGeometry();
      for (const [name, a] of Object.entries(src.geometry.attributes)) { const n = a.itemSize, arr = new Float32Array(a.count * n), G = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) arr[i * n + j] = a[G[j]](i); geo.setAttribute(name, new T.BufferAttribute(arr, n)); }
      if (src.geometry.index) geo.setIndex(src.geometry.index.clone());
      geo.applyMatrix4(src.matrixWorld);
      if (fit.ry) geo.rotateY(fit.ry); if (fit.rx) geo.rotateX(fit.rx); if (fit.rz) geo.rotateZ(fit.rz);
      geo.computeBoundingBox();
      const bb = geo.boundingBox, sz = bb.getSize(V(0, 0, 0)), sc0 = fit.h ? fit.h / sz.y : fit.l ? fit.l / sz.z : fit.x ? fit.x / sz.x : fit.w / Math.max(sz.x, sz.z);
      geo.translate(-(bb.min.x + bb.max.x) / 2, fit.mid ? -(bb.min.y + bb.max.y) / 2 : -bb.min.y, -(bb.min.z + bb.max.z) / 2).scale(sc0, sc0, sc0);
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      const mat = src.material; mat.metalness = fit.metal ?? 0; mat.roughness = fit.rough ?? 0.85; if (fit.side) mat.side = T.DoubleSide;
      done(geo, mat);
    }, undefined, () => {});
  }
  const real = (geo, mat, m, k) => { const x = new T.Mesh(geo, mat); if (m) x.applyMatrix4(m); x.receiveShadow = true; noPick(x); group.add(x); if (k && bodies[k]) bodies[k].visible = false; return x; };
  const pend = [], want = (s, go, d = 60) => pend.push({ s, go, d });
  want(TU, () => model('tuho', { h: 1.05, rough: 0.5, metal: 0.3 }, (geo, mat) => real(geo, mat, base(TU), 'tuho')));
  want(SU, () => model('sundial', { h: 1.2, rough: 0.6, metal: 0.25 }, (geo, mat) => real(geo, mat, base(SU), 'sundial')));
  want(GA, () => model('gayageum', { x: 1.6, rough: 0.6 }, (geo, mat) => real(geo, mat, base(GA).multiply(M4(0, 0.36, -0.2)), 'gayageum')));
  want(BR, () => model('desk', { x: 0.82, ry: Math.PI / 2, rough: 0.6 }, (geo, mat) => real(geo, mat, base(BR), 'brush')));
  want({ x: POND.cx, z: POND.cz }, () => model('koi', { l: 1, rx: -0.45, rough: 0.45, mid: true }, (geo, mat) => { for (const k of kois) { const b = k.g.children[0]; k.g.remove(b); disposeTree(b); k.g.add(noPick(new T.Mesh(geo, mat))); } }));
  want({ x: POND.cx, z: POND.cz }, () => model('crane', { w: 3.0, ry: Math.PI / 2, rz: Math.PI / 2, rough: 0.7, mid: true, side: true }, (geo, mat) => { for (const c of cranes) { const b = c.g.children[0]; c.g.remove(b); disposeTree(b); c.g.add(noPick(new T.Mesh(geo, mat))); } }), 999);

  function update(t, dt) {
    clock = t; const p = me();
    if (p && pend.length) for (let i = pend.length - 1; i >= 0; i--) { const q = pend[i]; if (Math.hypot(p.x - q.s.x, p.z - q.s.z) < q.d) { pend.splice(i, 1); q.go(); } }
    tuhoTick(); yutTick(); koiTick(dt, t); topTick(dt); craneTick();
    sunGlow.material.opacity = Math.max(0, 1 - (clock - sunT) / 2.5) * 0.8;
    { const e = clock - gaT; gaGlow.material.opacity = e >= 0 && e < gaDur + 0.8 ? 0.35 + Math.sin(clock * 12) * 0.12 : Math.max(0, gaGlow.material.opacity - dt); }
    { const target = view ? 0.55 : 0.04; swingAmp += (target - swingAmp) * Math.min(1, dt * 0.45); swing.rotation.x = Math.sin(t * (2 * Math.PI / 4.4)) * swingAmp; }
    ribbons.forEach((r, i) => { r.rotation.x = Math.sin(t * 1.7 + i) * 0.18; });
    if (brT > -50) { const e = clock - brT; if (e >= 0 && e < 2.2) drawScroll(Math.min(1, e / 2)); else if (e >= 2.2 && e < 2.4) drawScroll(1); }
  }
  return {
    group, spots: SP, update, pickables, camera,
    get viewing() { return !!view; },
    dispose() { disposed = true; for (const id of timers) clearTimeout(id); timers.clear(); endView(); ov?.remove(); parent.remove(group); disposeTree(group); HIT.dispose(); },
  };
}
