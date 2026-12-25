// 테마4 백악관 광장 · 체험 아홉 가지 plaza-exp.js (2026-12-26, 김민찬 대표 지시 "테마 4~8까지 한 테마씩 체험요소 알아서 정해서 적용")
// 이미 있는 세 촛불 밤샘 · 사진·리본 나무 · 컨페티 소원 벽(usa-exp.js)과 겹치지 않게, 미국 집 앞 · 동네 광장에서 아이와 함께하던 놀이와 물건으로 골랐음.
// 비어 있던 남쪽 광장(입구에서 백악관으로 가는 가운데 길은 비움)과 동쪽 바닷가 산책로에 둠. 추모관 문 앞 6m × 3m 는 비움.
//   A. 원반 던지기      동쪽 빈 광장. 바구니를 누를 때마다 원반 하나가 보는 쪽 비스듬히 날아감(광장 밖으로는 안 감)
//   B. 농구 골대        남쪽 광장 서쪽. 누를 때마다 공 하나를 던짐
//   C. 주크박스         남쪽 광장 동쪽. 옛 미국 노래 세 곡 한 소절씩(Take Me Out to the Ball Game · Row, Row, Row Your Boat · Yankee Doodle, 모두 저작권이 끝난 곡)
//   D. 레모네이드 가판대  광장 서쪽 길가. 누르면 잔에 레모네이드를 따름(하루 세 잔까지 가판대에 남음)
//   E. 현관 흔들의자     동쪽 바닷가 산책로. 앉으면 바다 건너 자유의 여신상 · 금문교를 보며 천천히 흔들림
//   F. 스노볼           입구 길 동쪽. 흔들면 작은 백악관 위로 눈이 내림
//   G. 분필 그림         입구 길 서쪽 바닥. 누를 때마다 발자국 · 하트 · 별 · 뼈다귀 · 물고기 · 해 · 꽃 · 공 · 집 중 하나를 그림(하루 동안 남음)
//   H. 회전목마         남쪽 광장 서쪽. 누르면 음악과 함께 돌고, 목마에 앉은 시점으로 광장을 봄
//   I. 기러기 떼         매시 45분부터 3분 동안 V자로 광장 위를 돌다 감(시작하면 알림)
// 금기(usa-exp.js 와 같음): Rainbow Bridge 시 · 무지개 다리 문구 없음, 나비 · 풍선 날리기 없음, 성조기 조기 · 군 휘장 없음, 고정 글에 숫자 4 없음. 점수 · 순위 없음.
// 실사: Tripo 사진 → 3D 모델(assets/plaza-exp/px-*-v1.glb, meshopt + WebP). 가까이(70m) 오면 받고, 받기 전 · 못 받으면 코드 모양이 보임.
// 기록은 이 기기(localStorage psw-t4-*)에만. 글은 한국어 · 영어(나머지 말은 영어로 보임).
// 넣는 법(starlight-theme4-usa.js): 입장 6초 뒤 createPlazaExperiences({ T, parent: scene, surfaceAt, notify, langIdx, player, yaw, onDone })
//   → 매 프레임 AX.update(t, dt), 카메라 AX.camera(camera) (앉거나 탔을 때만 true), 누르기 AX.pickables, 충돌 plazaExpBlocked(x, z, r).
import { load, save, canvasTex, radialTex, sfx } from './exp-kit.js?v=20261222s1';
import { createStage, noPick, spotBox, hourly, playNotes } from './exp-stage.js?v=20261226px1';

export const PLAZA_EXP_SPOTS = {
  frisbee: { x: 25, z: 29, ry: -Math.PI / 2 }, // 동쪽 빈 광장. 어느 쪽에서 와도 앞이 트여 있어요
  hoop: { x: -17, z: 37.6, ry: Math.PI }, // 기둥 자리. 림은 북쪽(광장 쪽) 1.5m
  jukebox: { x: 21.5, z: 37.2, ry: Math.PI },
  lemonade: { x: -38.5, z: 20, ry: Math.PI / 2 },
  rocker: { x: 37.6, z: -13, ry: Math.PI / 2 },
  globe: { x: 8, z: 31, ry: -Math.PI / 2 }, // 입구(0, 26) 동쪽
  chalk: { x: -8, z: 31.5, ry: 0 }, // 입구 서쪽 바닥 3 × 3 칸
  carousel: { x: -27, z: 33, ry: 0 },
};
export const PLAZA_EXP_MAP = [
  { id: 'frisbee', icon: '🥏', label: ['원반 던지기', 'Frisbee toss', 'フリスビー', '飞盘', '飛盤'] },
  { id: 'hoop', icon: '🏀', label: ['농구 골대', 'Backyard hoop', 'バスケットゴール', '篮球架', '籃球架'] },
  { id: 'jukebox', icon: '🎵', label: ['주크박스', 'Jukebox', 'ジュークボックス', '点唱机', '點唱機'] },
  { id: 'lemonade', icon: '🍋', label: ['레모네이드 가판대', 'Lemonade stand', 'レモネードスタンド', '柠檬水小摊', '檸檬水小攤'] },
  { id: 'rocker', icon: '🪑', label: ['현관 흔들의자', 'Porch rocking chairs', 'ロッキングチェア', '门廊摇椅', '門廊搖椅'] },
  { id: 'globe', icon: '🔮', label: ['스노볼', 'Snow globe', 'スノードーム', '雪花水晶球', '雪花水晶球'] },
  { id: 'chalk', icon: '🖍️', label: ['분필 그림', 'Sidewalk chalk', 'チョークアート', '粉笔画', '粉筆畫'] },
  { id: 'carousel', icon: '🎠', label: ['회전목마', 'Carousel', 'メリーゴーランド', '旋转木马', '旋轉木馬'] },
].map((e) => ({ ...e, x: PLAZA_EXP_SPOTS[e.id].x, z: PLAZA_EXP_SPOTS[e.id].z, ry: PLAZA_EXP_SPOTS[e.id].ry }));

// 사람 막기: 원 [x, z, r] · 상자 [x0, x1, z0, z1]
const CA_R = 2.6;
const BLOCKS = (() => {
  const S = PLAZA_EXP_SPOTS, c = [], b = [];
  const at = (s, lx, lz) => { const co = Math.cos(s.ry), n = Math.sin(s.ry); return [s.x + lx * co + lz * n, s.z - lx * n + lz * co]; };
  c.push([...at(S.frisbee, 0, 0), 0.38], [...at(S.hoop, 0, 0), 0.45], [...at(S.globe, 0, 0), 0.45], [S.carousel.x, S.carousel.z, CA_R]);
  c.push([...at(S.rocker, -0.75, 0), 0.5], [...at(S.rocker, 0.75, 0), 0.5], [...at(S.rocker, 0, 0.1), 0.3]);
  b.push(spotBox(S.jukebox, 0, 0, 0.45, 0.35), spotBox(S.lemonade, 0, 0, 0.95, 0.5));
  return { c, b };
})();
export function plazaExpBlocked(x, z, r = 0.32) {
  for (const [cx, cz, cr] of BLOCKS.c) if (Math.hypot(x - cx, z - cz) < cr + r) return true;
  for (const [x0, x1, z0, z1] of BLOCKS.b) if (x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r) return true;
  return false;
}

const TXT = {
  frisbee: {
    throw: ['🥏 원반이 바람을 타고 광장 위로 날아가요. 원반만 보면 귀를 펄럭이며 달려가던 아이가 떠올라요.', '🥏 The frisbee glides out over the plaza. It brings back how your little one raced after it, ears flapping.'],
    again: ['🥏 휘익! 오늘도 원반은 멀리멀리 날아갔어요.', '🥏 Whoosh! Off it sails, far and wide.'],
  },
  hoop: {
    in: ['🏀 슉! 깨끗하게 들어갔어요. 공만 보면 꼬리부터 흔들던 아이가 생각나요.', '🏀 Swish! Nothing but net. It reminds us how a ball always set that little tail wagging.'],
    miss: ['🏀 툭, 림에 맞고 튕겨 나왔어요. 한 번 더 던져 볼까요?', '🏀 Clank! It bounced off the rim. Shall we try once more?'],
  },
  jukebox: {
    play: ["🎵 주크박스에서 '{song}' 노래가 흘러나와요. 다시 누르면 다음 곡이에요.", "🎵 The jukebox plays '{song}'. Tap again for the next song."],
    muted: ["🔇 주크박스가 '{song}' 노래를 골랐어요. 지금은 음소거 중이라 불빛만 반짝여요. 오른쪽 위 음소거를 풀면 노래가 나와요.", "🔇 The jukebox picked '{song}'. Sound is muted, so only the lights glow. Turn sound on at the top right to hear it."],
  },
  lemonade: {
    pour: ['🍋 시원한 레모네이드를 한 잔 따랐어요. 산책 끝에 헥헥대던 아이와 나눠 마시고 싶은 날이에요.', '🍋 You poured a glass of cold lemonade. A day to share it with your little one, panting after a long walk.'],
    full: ['🍋 오늘은 가판대에 잔이 가득해요. 내일 또 한 잔 따르러 와 주세요.', '🍋 The stand is full of glasses today. Come pour another one tomorrow.'],
  },
  rocker: {
    sit: ['🪑 현관 흔들의자에 앉았어요. 천천히 흔들리며 바다 건너 자유의 여신상과 금문교를 바라봐요. 걸으면 일어나요.', '🪑 You sit in a porch rocking chair, rocking slowly as you gaze at the Statue of Liberty and the Golden Gate across the water. Walk to get up.'],
    off: ['흔들의자에서 일어나기', 'Get up from the chair'],
  },
  globe: {
    shake: ['🔮 스노볼을 흔들었어요. 작은 백악관 위로 하얀 눈이 소복소복 내려앉아요. 아이와 처음 눈을 맞던 날처럼요.', '🔮 You shook the snow globe. White snow settles softly over the little White House, just like the first snowy day with your little one.'],
  },
  chalk: {
    draw: ['🖍️ 바닥에 분필로 {what} 그림을 그렸어요. 오늘 하루 이 자리에 남아 있어요.', '🖍️ You drew a {what} in chalk on the ground. It stays here all day.'],
    full: ['🖍️ 오늘은 분필 칸이 가득 찼어요. 내일이면 비가 씻어 내고 새 칸이 생겨요.', '🖍️ The chalk squares are full today. By tomorrow the rain will wash them clean for new drawings.'],
  },
  carousel: {
    ride: ['🎠 회전목마에 올랐어요. 음악에 맞춰 빙글빙글 돌며 광장과 백악관이 천천히 지나가요. 걸으면 내려요.', '🎠 You hop on the carousel. It turns to the music as the plaza and the White House drift by. Walk to get off.'],
    off: ['회전목마에서 내리기', 'Get off the carousel'],
  },
  geese: {
    start: ['🪿 기러기 떼가 V자를 그리며 광장 위로 날아왔어요. 하늘을 올려다보세요. 기러기는 지친 동료가 내려앉으면 두 마리가 함께 내려와 곁을 지켜 준대요.', '🪿 A flock of geese flies over the plaza in a V. Look up at the sky. They say when one goose grows tired and lands, two others come down to stay by its side.'],
  },
};
// 노래(MIDI 음, 박) → 초. 모두 1923년 전 미국 노래라 저작권이 끝남
const song = (name, beat, list) => ({ name, notes: list.map(([m, b]) => [m, b * beat]) });
const SONGS = [
  song('Take Me Out to the Ball Game', 0.3, [[72, 2], [84, 1], [81, 1], [79, 1], [76, 1], [79, 3], [74, 3], [72, 2], [84, 1], [81, 1], [79, 1], [76, 1], [79, 5], [0, 1]]),
  song('Row, Row, Row Your Boat', 0.2, [[72, 3], [72, 3], [72, 2], [74, 1], [76, 3], [76, 2], [74, 1], [76, 2], [77, 1], [79, 6], [84, 1], [84, 1], [84, 1], [79, 1], [79, 1], [79, 1], [76, 1], [76, 1], [76, 1], [72, 1], [72, 1], [72, 1], [79, 2], [77, 1], [76, 2], [74, 1], [72, 6]]),
  song('Yankee Doodle', 0.21, [[72, 1], [72, 1], [74, 1], [76, 1], [72, 1], [76, 1], [74, 1], [67, 1], [72, 1], [72, 1], [74, 1], [76, 1], [72, 2], [71, 2], [72, 1], [72, 1], [74, 1], [76, 1], [77, 1], [76, 1], [74, 1], [72, 1], [71, 1], [67, 1], [69, 1], [71, 1], [72, 2], [72, 2]]),
];
const CHALK = [
  { k: 'paw', n: ['발자국', 'paw print'] }, { k: 'heart', n: ['하트', 'heart'] }, { k: 'star', n: ['별', 'star'] },
  { k: 'bone', n: ['뼈다귀', 'bone'] }, { k: 'fish', n: ['물고기', 'fish'] }, { k: 'sun', n: ['해', 'sun'] },
  { k: 'flower', n: ['꽃', 'flower'] }, { k: 'ball', n: ['공', 'ball'] }, { k: 'house', n: ['집', 'house'] },
];
const CHALK_COL = ['#f6a6c1', '#9fd3f5', '#f7e27a', '#a8e6b8', '#c9b3f0', '#f8c39a', '#f4f4f4'];
function chalkShape(g, k) {
  const P = (f) => { g.beginPath(); f(); g.stroke(); };
  if (k === 'paw') { P(() => g.ellipse(128, 160, 42, 34, 0, 0, 6.283)); for (const [x, y] of [[70, 100], [104, 72], [152, 72], [186, 100]]) P(() => g.ellipse(x, y, 17, 21, 0, 0, 6.283)); }
  else if (k === 'heart') P(() => { g.moveTo(128, 206); g.bezierCurveTo(30, 140, 50, 50, 128, 92); g.bezierCurveTo(206, 50, 226, 140, 128, 206); });
  else if (k === 'star') P(() => { for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 40 : 96; g[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * r, 132 + Math.sin(a) * r); } });
  else if (k === 'bone') { P(() => { g.moveTo(86, 114); g.lineTo(170, 114); g.moveTo(86, 142); g.lineTo(170, 142); }); for (const [x, y] of [[70, 106], [70, 150], [186, 106], [186, 150]]) P(() => g.arc(x, y, 19, 0, 6.283)); }
  else if (k === 'fish') { P(() => g.ellipse(118, 128, 66, 38, 0, 0, 6.283)); P(() => { g.moveTo(182, 128); g.lineTo(226, 92); g.lineTo(226, 164); g.closePath(); }); P(() => g.arc(86, 118, 6, 0, 6.283)); }
  else if (k === 'sun') { P(() => g.arc(128, 128, 44, 0, 6.283)); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; P(() => { g.moveTo(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62); g.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }); } }
  else if (k === 'flower') { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; P(() => g.arc(128 + Math.cos(a) * 46, 120 + Math.sin(a) * 46, 30, 0, 6.283)); } P(() => g.arc(128, 120, 18, 0, 6.283)); P(() => { g.moveTo(128, 168); g.quadraticCurveTo(120, 210, 132, 236); }); }
  else if (k === 'ball') { P(() => g.arc(128, 128, 80, 0, 6.283)); P(() => { g.moveTo(58, 92); g.quadraticCurveTo(128, 140, 198, 92); }); P(() => { g.moveTo(58, 166); g.quadraticCurveTo(128, 118, 198, 166); }); }
  else if (k === 'house') P(() => { g.moveTo(60, 200); g.lineTo(60, 116); g.lineTo(128, 58); g.lineTo(196, 116); g.lineTo(196, 200); g.closePath(); g.moveTo(110, 200); g.lineTo(110, 150); g.lineTo(146, 150); g.lineTo(146, 200); });
}

export function createPlazaExperiences(o) {
  const S = createStage(o, { name: 'plaza-exp', TXT, SPOTS: PLAZA_EXP_SPOTS, dir: 'plaza-exp', prefix: 'px-' });
  const { T, group, SP, V, M4, base, local, surfaceAt } = S, R = Math.random;
  const v3 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const wood = S.std(0x8a6038, 0.75), white = S.std(0xf2efe8, 0.6), steel = S.std(0x30343a, 0.45, { metalness: 0.5 });

  // ---------- A. 원반 던지기 ----------
  const FR = SP.frisbee;
  const netTex = canvasTex(T, 128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d7dde4'; g.lineWidth = 5; for (let i = -w; i < w * 2; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } });
  netTex.wrapS = netTex.wrapT = T.RepeatWrapping; netTex.repeat.set(4, 2);
  const frBody = S.body(
    S.mesh(new T.CylinderGeometry(0.3, 0.25, 0.55, 20, 1, true), new T.MeshStandardMaterial({ map: netTex, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.5, metalness: 0.4, color: 0x9aa6b4 }), base(FR).multiply(M4(0, 0.4, 0))),
    S.mesh(new T.TorusGeometry(0.3, 0.015, 6, 28).rotateX(Math.PI / 2), steel, base(FR).multiply(M4(0, 0.675, 0))),
    S.mesh(new T.CylinderGeometry(0.25, 0.25, 0.02, 20), steel, base(FR).multiply(M4(0, 0.13, 0))),
  );
  for (const a of [0.4, 2.5, 4.6]) frBody.add(S.mesh(new T.CylinderGeometry(0.018, 0.018, 0.14, 6), steel, base(FR).multiply(M4(Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2))));
  S.blob(FR, 0.42);
  const V2 = (x, y) => new T.Vector2(x, y);
  const discGeo = new T.LatheGeometry([V2(0.001, 0.022), V2(0.1, 0.02), V2(0.13, 0.012), V2(0.137, 0), V2(0.132, -0.012), V2(0.12, -0.014)], 28);
  const DISC_COL = [0xe8533a, 0x3a8fe8, 0xf2c230];
  DISC_COL.forEach((c, i) => frBody.add(S.mesh(discGeo, S.std(c, 0.5, { side: T.DoubleSide, emissive: c, emissiveIntensity: 0.3 }), base(FR).multiply(M4((i - 1) * 0.11, 0.7, (i - 1) * 0.03, 1.25, 0, (i - 1) * 0.45)))));
  const discs = DISC_COL.map((c) => { const m = noPick(new T.Mesh(discGeo, S.std(c, 0.5, { side: T.DoubleSide, transparent: true, emissive: c, emissiveIntensity: 0.55 }))); m.visible = false; m.rotation.order = 'XZY'; m.scale.setScalar(1.45); group.add(m); return { m, st: 'idle', t0: -9, a: V(0, 0, 0), b: V(0, 0, 0), fx: 0, fz: 1, side: 1, spin: 0 }; });
  let thrown = 0;
  S.pick(S.hitBox(FR, 0.8, 1.0, 0.8), 'frisbee', () => {
    if (S.quiet('frisbee', 600)) return true;
    const d = discs.find((q) => q.st === 'idle') || discs.reduce((a, q) => (q.t0 < a.t0 ? q : a));
    const p = S.me(), yaw = o.yaw ? o.yaw() : null;
    // 화면 안에 오래 보이게: 보는 쪽에서 비스듬히(25도부터) 던지고, 떨어질 곳이 광장(백악관 앞 z -6 부터 찻길 앞 z 37.5 까지) 밖이면 각도를 넓혀요
    const from = p ? V(p.x, (p.y || 0) + 1.15, p.z) : local(FR, 0, 1.15, 1.2), dist = 9 + R() * 4;
    const inPlaza = (x, z) => x > -44 && x < 38 && z > -6 && z < 37.5;
    let fx = Math.sin(FR.ry), fz = Math.cos(FR.ry);
    if (yaw != null && Number.isFinite(yaw)) {
      const sd0 = R() < 0.5 ? 1 : -1; let ok = false;
      for (const deg of [25, 45, 70, 100, 140, 180]) {
        for (const sd of [sd0, -sd0]) { const a = yaw + (sd * deg * Math.PI) / 180, dx = -Math.sin(a), dz = -Math.cos(a); if (inPlaza(from.x + dx * dist, from.z + dz * dist)) { fx = dx; fz = dz; ok = true; break; } }
        if (ok) break;
      }
    }
    from.x += fx * 0.4; from.z += fz * 0.4;
    const tx = from.x + fx * dist, tz = from.z + fz * dist;
    d.a.copy(from); d.b.set(tx, surfaceAt(tx, tz) + 0.03, tz); d.fx = fx; d.fz = fz; d.side = R() < 0.5 ? -1 : 1; d.st = 'fly'; d.t0 = S.clock; d.m.visible = true; d.m.material.opacity = 1;
    S.say(S.tx('frisbee', thrown++ ? 'again' : 'throw'));
    S.later(2200, () => S.done('frisbee'));
    return true;
  });
  function frisbeeTick(dt) {
    for (const d of discs) {
      if (d.st === 'idle') continue;
      const e = S.clock - d.t0;
      if (d.st === 'fly') {
        const u = Math.min(1, e / 1.9), k = 1 - Math.pow(1 - u, 1.5), lat = Math.sin(Math.PI * u) * 1.8 * d.side;
        d.m.position.set(d.a.x + (d.b.x - d.a.x) * k - d.fz * lat, d.a.y + (d.b.y - d.a.y) * u * u + Math.sin(Math.PI * u) * 1.8, d.a.z + (d.b.z - d.a.z) * k + d.fx * lat);
        d.spin += dt * 22; d.m.rotation.set(0.25 * d.side * (1 - u) * d.fz, d.spin, -0.25 * d.side * (1 - u) * d.fx);
        if (u >= 1) { d.st = 'land'; d.t1 = S.clock; }
      } else {
        const f = S.clock - d.t1;
        if (f < 0.45) { d.m.position.x += d.fx * dt * 1.4 * (1 - f / 0.45); d.m.position.z += d.fz * dt * 1.4 * (1 - f / 0.45); d.spin += dt * 8 * (1 - f / 0.45); }
        d.m.position.y = surfaceAt(d.m.position.x, d.m.position.z) + 0.03; d.m.rotation.set(0, d.spin, 0);
        if (f > 5) d.m.material.opacity = Math.max(0, 1 - (f - 5));
        if (f > 6) { d.st = 'idle'; d.m.visible = false; }
      }
    }
  }

  // ---------- B. 농구 골대 ----------
  const HO = SP.hoop, RIM_Y = 2.62, RIM_Z = 1.5, RIM = local(HO, 0, RIM_Y, RIM_Z), RIM_R = 0.23;
  const orange = S.std(0xe0661e, 0.5, { metalness: 0.3 });
  const hoBody = S.body(
    S.mesh(new T.CylinderGeometry(0.08, 0.09, 3.0, 12), steel, base(HO).multiply(M4(0, 1.5, 0))),
    S.mesh(new T.CylinderGeometry(0.35, 0.4, 0.2, 16), steel, base(HO).multiply(M4(0, 0.1, 0))),
    S.mesh(new T.BoxGeometry(0.07, 0.07, 1.2), steel, base(HO).multiply(M4(0, 2.95, 0.6))),
    S.mesh(new T.BoxGeometry(1.2, 0.8, 0.04), new T.MeshStandardMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.45, roughness: 0.1 }), base(HO).multiply(M4(0, 2.95, 1.2))),
    S.mesh(new T.TorusGeometry(RIM_R, 0.012, 6, 24).rotateX(Math.PI / 2), orange, base(HO).multiply(M4(0, RIM_Y, RIM_Z))),
    S.mesh(new T.CylinderGeometry(RIM_R, 0.15, 0.4, 16, 1, true), new T.MeshStandardMaterial({ map: netTex, alphaTest: 0.4, side: T.DoubleSide, color: 0xffffff }), base(HO).multiply(M4(0, RIM_Y - 0.2, RIM_Z))),
  );
  S.blob(HO, 0.5);
  const ballTex = canvasTex(T, 128, 64, (g, w, h) => { g.fillStyle = '#d9621f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1408'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.moveTo(w / 4, 0); g.lineTo(w / 4, h); g.moveTo((3 * w) / 4, 0); g.lineTo((3 * w) / 4, h); g.stroke(); });
  const ball = { m: noPick(new T.Mesh(new T.SphereGeometry(0.12, 18, 12), new T.MeshStandardMaterial({ map: ballTex, roughness: 0.7, transparent: true, emissive: 0xffffff, emissiveMap: ballTex, emissiveIntensity: 0.4 }))), st: 'idle', t0: 0, a: V(0, 0, 0), b: V(0, 0, 0), v: V(0, 0, 0), dur: 1, inn: false, arc: 1.2 };
  ball.m.visible = false; group.add(ball.m);
  S.pick(S.hitBox(HO, 1.5, 3.7, 2.2, 0, 1.85, 0.8), 'hoop', () => {
    if (S.quiet('hoop', 1500)) return true;
    const p = S.me(); const from = p ? V(p.x, (p.y || 0) + 1.35, p.z) : local(HO, 0, 1.35, 4);
    let d = Math.hypot(from.x - RIM.x, from.z - RIM.z);
    if (d > 6.5) { from.x = RIM.x + ((from.x - RIM.x) * 6.5) / d; from.z = RIM.z + ((from.z - RIM.z) * 6.5) / d; d = 6.5; }
    if (d < 1.2) { const q = local(HO, 0, 1.35, 3.2); from.x = q.x; from.z = q.z; d = 2.15; }
    const inn = R() < (d < 4.5 ? 0.62 : 0.48);
    ball.st = 'fly'; ball.t0 = S.clock; ball.a.copy(from); ball.inn = inn; ball.dur = 0.8 + d * 0.06; ball.arc = 0.9 + d * 0.18; ball.m.visible = true; ball.m.material.opacity = 1;
    if (inn) ball.b.set(RIM.x, RIM.y + 0.12, RIM.z);
    else { const an = R() * 6.283; ball.b.set(RIM.x + Math.cos(an) * RIM_R * 1.1, RIM.y + 0.12, RIM.z + Math.sin(an) * RIM_R * 1.1); }
    S.later(ball.dur * 1000 + 120, () => { if (inn) { sfx('plop', { vol: 0.06 }); S.done('hoop'); } else sfx('clack', { vol: 0.07 }); S.say(S.tx('hoop', inn ? 'in' : 'miss')); });
    return true;
  });
  function hoopTick(dt) {
    const b = ball; if (b.st === 'idle') return;
    const e = S.clock - b.t0;
    if (b.st === 'fly') {
      const u = Math.min(1, e / b.dur); b.m.position.lerpVectors(b.a, b.b, u); b.m.position.y += Math.sin(Math.PI * u) * b.arc;
      if (u >= 1) {
        b.st = 'fall'; b.t0 = S.clock;
        const fx = b.a.x - RIM.x, fz = b.a.z - RIM.z, L = Math.hypot(fx, fz) || 1;
        if (b.inn) b.v.set((fx / L) * 0.5, -2.2, (fz / L) * 0.5);
        else { const ox = b.b.x - RIM.x, oz = b.b.z - RIM.z, M = Math.hypot(ox, oz) || 1; b.v.set((ox / M) * 1.6 + (fx / L) * 0.8, 1.6, (oz / M) * 1.6 + (fz / L) * 0.8); }
      }
    } else {
      b.v.y -= 9.8 * dt; b.m.position.addScaledVector(b.v, dt);
      const g = surfaceAt(b.m.position.x, b.m.position.z) + 0.12;
      if (b.m.position.y < g) { b.m.position.y = g; b.v.y = Math.abs(b.v.y) > 0.6 ? Math.abs(b.v.y) * 0.58 : 0; b.v.x *= 0.82; b.v.z *= 0.82; }
      if (e > 3.5) b.m.material.opacity = Math.max(0, 1 - (e - 3.5));
      if (e > 4.5) { b.st = 'idle'; b.m.visible = false; }
    }
    b.m.rotation.x += dt * 7;
  }

  // ---------- C. 주크박스 ----------
  const JU = SP.jukebox;
  const juBody = S.body(
    S.mesh(new T.BoxGeometry(0.9, 1.05, 0.6), S.std(0x7a4a26, 0.5), base(JU).multiply(M4(0, 0.525, 0))),
    S.mesh(new T.CylinderGeometry(0.45, 0.45, 0.6, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), S.std(0xf0b04a, 0.4, { emissive: 0x6a3a08, emissiveIntensity: 0.6 }), base(JU).multiply(M4(0, 1.05, 0))),
  );
  S.blob(JU, 0.6);
  const juGlow = S.add(new T.Sprite(S.glow('255,190,90', 1, 0.25)), false); juGlow.position.copy(local(JU, 0, 1.25, 0.35)); juGlow.scale.set(1.4, 1.2, 1);
  const juGlow2 = S.add(new T.Sprite(S.glow('255,120,160', 1, 0.3)), false); juGlow2.position.copy(local(JU, 0, 0.55, 0.36)); juGlow2.scale.set(1.1, 0.9, 1);
  let songIdx = load('psw-t4-song', 0) % SONGS.length, juT = -99, juDur = 0;
  S.pick(S.hitBox(JU, 0.95, 1.6, 0.75), 'jukebox', () => {
    if (S.quiet('jukebox', 1500)) return true;
    const sg = SONGS[songIdx]; songIdx = (songIdx + 1) % SONGS.length; save('psw-t4-song', songIdx);
    const d = playNotes(sg.notes, 'organ', 0.17, 1.25);
    juT = S.clock; juDur = d || sg.notes.reduce((a, n) => a + n[1], 0);
    S.say(S.tx('jukebox', d ? 'play' : 'muted', { song: sg.name }));
    S.later(Math.max(2500, juDur * 1000), () => S.done('jukebox'));
    return true;
  });

  // ---------- D. 레모네이드 가판대 ----------
  const LE = SP.lemonade, COUNTER = 0.95;
  const leBody = S.body(
    S.mesh(new T.BoxGeometry(1.7, COUNTER, 0.7), white, base(LE).multiply(M4(0, COUNTER / 2, 0))),
    S.mesh(new T.BoxGeometry(1.8, 0.05, 0.8), S.std(0xf3e27a, 0.6), base(LE).multiply(M4(0, COUNTER + 0.025, 0))),
    S.mesh(new T.BoxGeometry(0.07, 1.3, 0.07), white, base(LE).multiply(M4(-0.8, COUNTER + 0.65, -0.3))),
    S.mesh(new T.BoxGeometry(0.07, 1.3, 0.07), white, base(LE).multiply(M4(0.8, COUNTER + 0.65, -0.3))),
    S.mesh(new T.BoxGeometry(1.9, 0.06, 0.9), S.std(0xf6d65a, 0.7), base(LE).multiply(M4(0, COUNTER + 1.32, -0.05, -0.12))),
  );
  S.blob(LE, 1.0);
  const leRec = load('psw-t4-lemon', {}); let glasses = leRec.d === S.day ? Math.min(3, leRec.n || 0) : 0, leT = -99, leIdx = -1;
  const glassMat = new T.MeshStandardMaterial({ color: 0xe8f4f8, transparent: true, opacity: 0.28, roughness: 0.08, depthWrite: false });
  const liqMat = S.std(0xf4d24e, 0.3, { emissive: 0x3a2c00, emissiveIntensity: 0.25 });
  const liqGeo = new T.CylinderGeometry(0.036, 0.031, 0.11, 14).translate(0, 0.055, 0);
  const cups = [0, 1, 2].map((i) => {
    const g = new T.Group(); const gl = noPick(new T.Mesh(new T.CylinderGeometry(0.042, 0.035, 0.13, 14, 1, true), glassMat)); gl.position.y = 0.065; gl.renderOrder = 3;
    const lq = noPick(new T.Mesh(liqGeo, liqMat)); lq.position.y = 0.006; lq.scale.y = i < glasses ? 0.85 : 0.01;
    const ice = noPick(new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.03), S.std(0xffffff, 0.1, { transparent: true, opacity: 0.6 }))); ice.position.set(0.008, 0.085, 0.004); ice.rotation.set(0.4, 0.6, 0.2);
    g.add(gl, lq, ice); g.position.copy(local(LE, -0.52 + i * 0.14, COUNTER + 0.01, 0.17)); g.visible = i < glasses; group.add(g); return { g, lq, ice };
  });
  const stream = noPick(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.32, 6).translate(0, 0.16, 0), liqMat)); stream.visible = false; group.add(stream);
  S.pick(S.hitBox(LE, 2.0, 2.3, 1.1, 0, 1.15, 0), 'lemonade', () => {
    if (S.quiet('lemonade', 1800)) return true;
    if (glasses >= 3) { S.say(S.tx('lemonade', 'full')); return true; }
    leIdx = glasses; const c = cups[leIdx]; c.g.visible = true; c.lq.scale.y = 0.01; c.ice.visible = false; leT = S.clock; glasses++;
    save('psw-t4-lemon', { d: S.day, n: glasses }); sfx('plop', { vol: 0.04 });
    stream.position.copy(c.g.position).add(v3.set(0, 0.12, 0)); stream.visible = true;
    S.say(S.tx('lemonade', 'pour')); S.later(1800, () => S.done('lemonade'));
    return true;
  });
  function lemonTick() {
    if (leIdx < 0) return;
    const u = (S.clock - leT) / 1.4, c = cups[leIdx];
    c.lq.scale.y = Math.max(0.01, Math.min(0.85, u * 0.85)); stream.visible = u < 1;
    if (u >= 1) { c.ice.visible = true; leIdx = -1; }
  }

  // ---------- E. 현관 흔들의자 ----------
  const RO = SP.rocker, fwd = (s) => V(Math.sin(s.ry), 0, Math.cos(s.ry));
  const chairs = [-0.75, 0.75].map((lx, i) => {
    const g = new T.Group(); g.position.copy(local(RO, lx, 0, 0)); g.rotation.order = 'YXZ'; g.rotation.y = RO.ry; group.add(g);
    const code = new T.Group(); g.add(code);
    code.add(S.mesh(new T.BoxGeometry(0.55, 0.05, 0.5), white, M4(0, 0.45, 0)), S.mesh(new T.BoxGeometry(0.55, 0.65, 0.05), white, M4(0, 0.8, -0.24, -0.12)));
    for (const sx of [-0.27, 0.27]) code.add(S.mesh(new T.TorusGeometry(0.9, 0.025, 6, 20, 0.9).rotateY(Math.PI / 2).rotateX(Math.PI / 2 + 0.45), white, M4(sx, 0.92, 0.05)));
    S.blob({ x: g.position.x, z: g.position.z, ry: 0 }, 0.45);
    return { g, code, lx, ph: i * 2.1, k: 0 };
  });
  S.add(S.mesh(new T.CylinderGeometry(0.22, 0.22, 0.04, 16), wood, base(RO).multiply(M4(0, 0.55, 0.1))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.03, 0.04, 0.55, 8), wood, base(RO).multiply(M4(0, 0.275, 0.1))), false);
  let sitChair = null;
  S.pick(S.hitBox(RO, 2.6, 1.3, 1.2), 'rocker', (hit) => {
    const pt = hit?.point || local(RO, 0, 0, 0);
    const c = chairs.reduce((a, q) => (q.g.position.distanceToSquared(pt) < a.g.position.distanceToSquared(pt) ? q : a));
    if (S.view.on) { S.view.end(); return true; }
    sitChair = c; const F = fwd(RO);
    S.view.start({
      kind: 'rocker', dur: 120, fov: 58, off: TXT.rocker.off, onEnd: () => { sitChair = null; },
      at: () => { const a = c.g.rotation.x; return v3.copy(c.g.position).add(new T.Vector3(F.x * (-0.08 - a * 0.5), 1.12 + a * 0.15, F.z * (-0.08 - a * 0.5))); },
      look: () => new T.Vector3(c.g.position.x + F.x * 30, 1.6 + c.g.rotation.x * 4, c.g.position.z + F.z * 30),
    });
    S.say(S.tx('rocker', 'sit'));
    return true;
  });
  function rockerTick(dt, t) {
    for (const c of chairs) { const target = sitChair === c ? 1 : 0; c.k += (target - c.k) * Math.min(1, dt * 1.5); c.g.rotation.x = Math.sin(t * 1.25 + c.ph) * (0.012 + c.k * 0.1); }
  }

  // ---------- F. 스노볼 ----------
  const GL = SP.globe, GR = 0.4, GC = local(GL, 0, 1.47, 0);
  S.add(S.mesh(new T.CylinderGeometry(0.3, 0.38, 0.92, 8), S.std(0xe4ddcf, 0.85), base(GL).multiply(M4(0, 0.46, 0))), false);
  S.add(S.mesh(new T.CylinderGeometry(0.4, 0.4, 0.06, 8), S.std(0xb6bcc4, 0.8), base(GL).multiply(M4(0, 0.95, 0))), false);
  S.blob(GL, 0.5);
  const globe = new T.Group(); globe.position.copy(GC); globe.rotation.y = GL.ry; group.add(globe);
  globe.add(S.mesh(new T.CylinderGeometry(0.33, 0.39, 0.16, 32), S.std(0x4a2c1a, 0.45), M4(0, -GR - 0.02, 0)));
  globe.add(S.mesh(new T.CylinderGeometry(0.33, 0.33, 0.012, 32), S.std(0xeef3f6, 0.9), M4(0, -GR * 0.72, 0)));
  { // 작은 백악관 · 나무
    const wh = S.std(0xf7f5ef, 0.6, { emissive: 0xffe6b8, emissiveIntensity: 0.45 }), y0 = -GR * 0.72 + 0.006;
    globe.add(S.mesh(new T.BoxGeometry(0.34, 0.1, 0.12), wh, M4(0, y0 + 0.05, -0.04)));
    globe.add(S.mesh(new T.BoxGeometry(0.36, 0.015, 0.14), wh, M4(0, y0 + 0.105, -0.04)));
    globe.add(S.mesh(new T.CylinderGeometry(0.065, 0.065, 0.1, 16, 1, false, 0, Math.PI), wh, M4(0, y0 + 0.05, 0.02)));
    for (let i = 0; i < 6; i++) globe.add(S.mesh(new T.CylinderGeometry(0.006, 0.006, 0.09, 6), wh, M4(-0.05 + i * 0.02, y0 + 0.05, 0.085)));
    globe.add(S.mesh(new T.ConeGeometry(0.035, 0.1, 8), S.std(0x2f6b3c, 0.8), M4(0.2, y0 + 0.06, 0.08)), S.mesh(new T.ConeGeometry(0.03, 0.09, 8), S.std(0x2f6b3c, 0.8), M4(-0.19, y0 + 0.05, 0.1)));
  }
  const glass = noPick(new T.Mesh(new T.SphereGeometry(GR, 32, 20), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.2, depthWrite: false })));
  glass.renderOrder = 4; globe.add(glass);
  // 밤에도 유리공이 보이게: 늘 이쪽을 보는 테두리 빛(가장자리 밝고 가운데 투명) + 왼쪽 위 반짝임
  const rimTex = canvasTex(T, 128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const r = w / 2, gr = g.createRadialGradient(r, r, r * 0.62, r, r, r * 0.98); gr.addColorStop(0, 'rgba(200,225,255,0)'); gr.addColorStop(0.8, 'rgba(215,235,255,0.42)'); gr.addColorStop(1, 'rgba(215,235,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const hl = g.createRadialGradient(r * 0.62, r * 0.55, 0, r * 0.62, r * 0.55, r * 0.2); hl.addColorStop(0, 'rgba(255,255,255,0.75)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(0, 0, w, h); });
  const rim = noPick(new T.Sprite(new T.SpriteMaterial({ map: rimTex, transparent: true, depthWrite: false }))); rim.scale.setScalar(GR * 2.04); rim.renderOrder = 5; globe.add(rim);
  const FL = 240, flakeBase = new Float32Array(FL * 3), flakeVel = new Float32Array(FL * 3), flakePos = new Float32Array(FL * 3);
  const floorY = -GR * 0.72 + 0.012;
  for (let i = 0; i < FL; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 0.3; flakeBase.set([Math.cos(a) * r, floorY + R() * 0.01, Math.sin(a) * r], i * 3); }
  flakePos.set(flakeBase);
  const flakeGeo = new T.BufferGeometry(); flakeGeo.setAttribute('position', new T.BufferAttribute(flakePos, 3));
  const flakes = noPick(new T.Points(flakeGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.022, map: radialTex(T, '255,255,255', 1, 0.5), transparent: true, depthWrite: false })));
  flakes.renderOrder = 3; flakes.frustumCulled = false; globe.add(flakes);
  let shakeT = -99, snowing = false;
  S.pick(S.hitBox(GL, 0.9, 1.9, 0.9, 0, 0.95, 0), 'globe', () => {
    if (S.quiet('globe', 1200)) return true;
    shakeT = S.clock; snowing = true;
    for (let i = 0; i < FL; i++) { const a = R() * 6.283; flakeVel.set([Math.cos(a) * (0.3 + R() * 0.5), 0.6 + R() * 0.9, Math.sin(a) * (0.3 + R() * 0.5)], i * 3); }
    S.say(S.tx('globe', 'shake')); S.later(3000, () => S.done('globe'));
    return true;
  });
  function globeTick(dt, t) {
    const e = S.clock - shakeT;
    globe.rotation.z = e < 0.9 ? Math.sin(e * 22) * 0.12 * (1 - e / 0.9) : 0;
    if (!snowing) return;
    let moving = 0; const swirl = Math.max(0, 1 - e / 2.5);
    for (let i = 0; i < FL; i++) {
      const j = i * 3; let x = flakePos[j], y = flakePos[j + 1], z = flakePos[j + 2];
      let vx = flakeVel[j], vy = flakeVel[j + 1], vz = flakeVel[j + 2];
      vx += (-z * 1.4 * swirl - vx * 0.9) * dt; vz += (x * 1.4 * swirl - vz * 0.9) * dt; vy += (-0.06 - vy * 1.6) * dt;
      x += vx * dt; y += vy * dt; z += vz * dt;
      const r = Math.hypot(x, y, z); if (r > GR * 0.93) { const k = (GR * 0.93) / r; x *= k; y *= k; z *= k; vx *= -0.3; vz *= -0.3; }
      if (y < flakeBase[j + 1] && e > 1) { y = flakeBase[j + 1]; vx = vz = vy = 0; } else moving++;
      flakePos[j] = x; flakePos[j + 1] = y; flakePos[j + 2] = z; flakeVel[j] = vx; flakeVel[j + 1] = vy; flakeVel[j + 2] = vz;
    }
    flakeGeo.attributes.position.needsUpdate = true;
    if (!moving && e > 3) snowing = false;
    void t;
  }

  // ---------- G. 분필 그림 ----------
  const CHs = SP.chalk, SLOT = 1.25;
  const chRec = load('psw-t4-chalk', {}); const drawn = chRec.d === S.day && Array.isArray(chRec.s) ? chRec.s.slice(0, 9) : [];
  const slots = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const tex = canvasTex(T, 256, 256, (g, w, h) => g.clearRect(0, 0, w, h));
    const m = noPick(new T.Mesh(new T.PlaneGeometry(SLOT * 0.92, SLOT * 0.92).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: 0.9 })));
    m.position.copy(local(CHs, (i - 1) * SLOT, 0.012, (j - 1) * SLOT)); m.rotation.y = CHs.ry; m.renderOrder = 2; group.add(m);
    slots.push({ m, tex, rev: -1, t0: 0, k: null, col: null });
  }
  function drawChalk(sl, reveal) {
    const g = sl.tex.image.getContext('2d'); g.clearRect(0, 0, 256, 256); if (!sl.k) { sl.tex.needsUpdate = true; return; }
    g.save(); if (reveal < 1) { g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 200, -Math.PI / 2, -Math.PI / 2 + reveal * 6.283); g.closePath(); g.clip(); }
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = sl.col; g.lineWidth = 11; chalkShape(g, sl.k);
    g.restore();
    g.globalCompositeOperation = 'destination-out'; const rr = (x) => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
    for (let q = 0; q < 700; q++) { g.fillStyle = `rgba(0,0,0,${0.25 + rr(q + 0.3) * 0.5})`; g.fillRect(rr(q) * 256, rr(q + 7.1) * 256, 2 + rr(q + 3.3) * 3, 1.5); }
    g.globalCompositeOperation = 'source-over'; sl.tex.needsUpdate = true;
  }
  drawn.forEach(([k, c], i) => { const sl = slots[i]; if (!sl || !CHALK.find((q) => q.k === k)) return; sl.k = k; sl.col = CHALK_COL[c % CHALK_COL.length]; drawChalk(sl, 1); });
  // 분필 통
  const pail = S.body(S.mesh(new T.CylinderGeometry(0.16, 0.13, 0.22, 16, 1, true), S.std(0x4f8fd1, 0.6, { side: T.DoubleSide }), base(CHs).multiply(M4(2.25, 0.11, 1.5))));
  CHALK_COL.slice(0, 5).forEach((c, i) => pail.add(S.mesh(new T.CylinderGeometry(0.022, 0.022, 0.16, 8), S.std(new T.Color(c).getHex(), 0.9), base(CHs).multiply(M4(2.25 - 0.06 + (i % 3) * 0.05, 0.22, 1.5 - 0.03 + Math.floor(i / 3) * 0.06, 0.25 * (i - 2), 0, 0.2)))));
  S.pick(S.hitBox(CHs, SLOT * 3 + 0.4, 0.35, SLOT * 3 + 0.4, 0, 0.17, 0), 'chalk', () => chalkTap());
  S.pick(S.hitBox(CHs, 0.5, 0.5, 0.5, 2.25, 0.25, 1.5), 'chalk', () => chalkTap());
  let chalkAnim = null;
  function chalkTap() {
    if (S.quiet('chalk', 1600)) return true;
    const n = slots.filter((s) => s.k).length;
    if (n >= 9) { S.say(S.tx('chalk', 'full')); return true; }
    const sl = slots.find((s) => !s.k), seed = [...S.day].reduce((a, c) => a + c.charCodeAt(0), 0);
    const shape = CHALK[(n + seed) % CHALK.length], ci = Math.floor(R() * CHALK_COL.length);
    sl.k = shape.k; sl.col = CHALK_COL[ci]; drawn.push([shape.k, ci]); save('psw-t4-chalk', { d: S.day, s: drawn });
    chalkAnim = { sl, t0: S.clock }; sfx('clack', { vol: 0.03 });
    S.say(S.tx('chalk', 'draw', { what: shape.n[S.L() ? 1 : 0] })); S.later(1800, () => S.done('chalk'));
    return true;
  }
  function chalkTick() { if (!chalkAnim) return; const u = Math.min(1, (S.clock - chalkAnim.t0) / 1.4); drawChalk(chalkAnim.sl, u); if (u >= 1) chalkAnim = null; }

  // ---------- H. 회전목마 ----------
  const CA = SP.carousel;
  const caG = new T.Group(); caG.position.copy(local(CA, 0, 0, 0)); group.add(caG);
  const caCode = new T.Group(); caG.add(caCode);
  caCode.add(S.mesh(new T.CylinderGeometry(2.25, 2.3, 0.32, 32), S.std(0x8a3a2c, 0.6), M4(0, 0.16, 0)));
  caCode.add(S.mesh(new T.CylinderGeometry(0.28, 0.28, 3.4, 16), S.std(0xe8d6a8, 0.4, { metalness: 0.3 }), M4(0, 1.9, 0)));
  caCode.add(S.mesh(new T.ConeGeometry(2.5, 0.9, 24), S.std(0xf1e6d0, 0.7), M4(0, 3.95, 0)));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; caCode.add(S.mesh(new T.CylinderGeometry(0.03, 0.03, 3.2, 6), S.std(0xd8b04a, 0.3, { metalness: 0.7 }), M4(Math.sin(a) * 1.75, 1.9, Math.cos(a) * 1.75))); caCode.add(S.mesh(new T.BoxGeometry(0.28, 0.45, 0.95), S.std(0xf3ede4, 0.6), M4(Math.sin(a) * 1.75, 1.15, Math.cos(a) * 1.75, 0, a + Math.PI / 2))); }
  S.blob({ x: CA.x, z: CA.z, ry: 0 }, 2.6);
  const bulbMat = S.glow('255,220,150', 1, 0.35), bulbs = [];
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, s = new T.Sprite(bulbMat); s.position.set(Math.sin(a) * 2.42, 2.55, Math.cos(a) * 2.42); s.scale.setScalar(0.28); noPick(s); caG.add(s); bulbs.push(s); }
  let caSpd = 0, caRide = false, caSong = 0, caNext = 0, caSeat = 0;
  const RIDE_R = 1.8, RIDE_Y = 1.95;
  S.pick(S.hitBox({ x: CA.x, z: CA.z, ry: 0 }, 4.9, 4.2, 4.9, 0, 2.1, 0), 'carousel', () => {
    if (S.view.on && S.view.kind === 'carousel') { S.view.end(); return true; }
    if (S.quiet('carousel', 1200)) return true;
    const p = S.me(); caSeat = p ? Math.atan2(p.x - CA.x, p.z - CA.z) - caG.rotation.y : 0;
    caRide = true; caNext = S.clock;
    S.view.start({
      kind: 'carousel', dur: 60, fov: 66, off: TXT.carousel.off, onEnd: () => { caRide = false; },
      at: () => { const a = caG.rotation.y + caSeat; return v3.set(CA.x + Math.sin(a) * RIDE_R, caG.position.y + RIDE_Y + Math.sin(S.clock * 2.2) * 0.12, CA.z + Math.cos(a) * RIDE_R); },
      look: () => { const a = caG.rotation.y + caSeat + 0.5; return new T.Vector3(CA.x + Math.sin(a) * 14, caG.position.y + 2.2, CA.z + Math.cos(a) * 14); },
    });
    S.say(S.tx('carousel', 'ride'));
    return true;
  });
  function carouselTick(dt, t) {
    const target = caRide ? 0.42 : 0; caSpd += (target - caSpd) * Math.min(1, dt * (caRide ? 0.5 : 0.35));
    caG.rotation.y += caSpd * dt;
    const on = caSpd > 0.03; bulbMat.opacity = on ? 0.55 + Math.sin(t * 6) * 0.15 : Math.max(0, bulbMat.opacity - dt);
    if (caRide && S.clock >= caNext) { const sg = SONGS[caSong % SONGS.length]; caSong++; const d = playNotes(sg.notes, 'organ', 0.12, 1.1); caNext = S.clock + (d || 6) + 0.8; }
  }

  // ---------- I. 기러기 떼 ----------
  const GOOSE_N = 7, geese = [];
  const gooseCode = () => { const g = new T.Group(); const m = S.std(0x6b5a48, 0.8, { side: T.DoubleSide }); g.add(noPick(new T.Mesh(new T.SphereGeometry(0.5, 10, 8).scale(0.25, 0.22, 0.9), m)), noPick(new T.Mesh(new T.PlaneGeometry(1.7, 0.4), m).rotateX(-Math.PI / 2))); return g; };
  for (let i = 0; i < GOOSE_N; i++) { const g = new T.Group(); g.add(gooseCode()); g.visible = false; group.add(g); const k = Math.ceil(i / 2), sd = i === 0 ? 0 : i % 2 ? -1 : 1; geese.push({ g, ox: sd * k * 3.4, oz: -k * 3.6, ph: i * 0.7 }); }
  // 바다(동쪽)에서 들어와 광장 위를 낮게 두 바퀴 돌고 다시 바다 쪽으로 감. 둘레 건물(서쪽 x -48 너머)과 백악관 지붕(12.7m)을 피한 타원
  const GC0 = V(8, 0, 16), G_RX = 32, G_RZ = 20, G_Y = 15;
  const bez = (a, c, b, u) => V((1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y, (1 - u) * (1 - u) * a.z + 2 * (1 - u) * u * c.z + u * u * b.z);
  const circ = (a) => V(GC0.x + Math.sin(a) * G_RX, G_Y + Math.sin(a * 2) * 1.0, GC0.z + Math.cos(a) * G_RZ);
  const GA0 = Math.PI / 2, GW = (Math.PI * 4) / 110, G_IN = V(78, 55, 140), G_INC = V(50, 24, 62), G_OUT = V(78, 60, -150), G_OUTC = V(50, 26, -40);
  const gPos = (s) => (s < 40 ? bez(G_IN, G_INC, circ(GA0), s / 40) : s < 150 ? circ(GA0 + (s - 40) * GW) : bez(circ(GA0 + 110 * GW), G_OUTC, G_OUT, Math.min(1, (s - 150) / 30)));
  let geeseTold = -1, geeseWas = false; const gq = new T.Quaternion(), gm = new T.Matrix4();
  function geeseTick(t) {
    const now = new Date(), s = hourly(45, 3, now), on = s >= 0;
    if (on && !geeseWas && geeseTold !== now.getHours()) { geeseTold = now.getHours(); S.say(S.tx('geese', 'start')); }
    geeseWas = on;
    if (!on) { for (const q of geese) q.g.visible = false; return; }
    const p = gPos(s), n = gPos(Math.min(180, s + 0.5)), dir = v3.copy(n).sub(p); if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0); dir.normalize();
    const side = new T.Vector3().crossVectors(up, dir).normalize();
    gm.lookAt(V(0, 0, 0), dir, up); gq.setFromRotationMatrix(gm);
    const roll = s > 40 && s < 150 ? 0.28 : 0.04;
    for (const q of geese) {
      q.g.visible = true;
      q.g.position.copy(p).addScaledVector(side, q.ox).addScaledVector(dir, q.oz); q.g.position.y += Math.sin(t * 1.7 + q.ph) * 0.25;
      q.g.quaternion.copy(gq); q.g.rotateZ(-roll + Math.sin(t * 0.9 + q.ph) * 0.05); q.g.rotateY(Math.PI);
    }
  }

  // ---------- 실사 모델 ----------
  S.want(JU, () => S.model('jukebox', { h: 1.6, rough: 0.45, metal: 0.2 }, (geo, mat) => S.real(geo, mat, base(JU), juBody)), 70);
  S.want(LE, () => S.model('lemonade', { h: 2.3, rough: 0.7 }, (geo, mat) => S.real(geo, mat, base(LE), leBody)), 70);
  S.want(HO, () => S.model('hoop', { h: 3.55, ry: -Math.PI / 2, rough: 0.5, metal: 0.3 }, (geo, mat) => S.real(geo, mat, base(HO).multiply(M4(0, 0, 0.71)), hoBody)), 70);
  S.want(RO, () => S.model('rocker', { h: 1.15, ry: -Math.PI / 2, rough: 0.65 }, (geo, mat) => { for (const c of chairs) { c.code.visible = false; c.g.add(noPick(new T.Mesh(geo, mat))); } }), 70);
  S.want(CA, () => S.model('carousel', { w: 4.8, rough: 0.55, metal: 0.15 }, (geo, mat) => { caCode.visible = false; const m = noPick(new T.Mesh(geo, mat)); m.receiveShadow = true; caG.add(m); }), 90);
  S.want({ x: 0, z: 0 }, () => S.model('goose', { w: 2.6, ry: -Math.PI / 2, rough: 0.8, mid: true, side: true }, (geo, mat) => { if (mat.map) { mat.emissive.set(0xffffff); mat.emissiveMap = mat.map; mat.emissiveIntensity = 0.55; } for (const q of geese) { const b = q.g.children[0]; q.g.remove(b); q.g.add(noPick(new T.Mesh(geo, mat))); } }), 999);

  function update(t, dt) {
    S.tick(t);
    frisbeeTick(dt); hoopTick(dt); lemonTick(); rockerTick(dt, t); globeTick(dt, t); chalkTick(); carouselTick(dt, t); geeseTick(t);
    { const e = S.clock - juT, on = e >= 0 && e < juDur + 0.6; juGlow.material.opacity = on ? 0.55 + Math.sin(S.clock * 9) * 0.2 : Math.max(0.18, juGlow.material.opacity - dt); juGlow2.material.opacity = on ? 0.45 + Math.sin(S.clock * 7 + 1) * 0.2 : Math.max(0.12, juGlow2.material.opacity - dt); }
  }
  return { group, spots: SP, update, pickables: S.pickables, camera: S.camera, get viewing() { return S.view.on; }, dispose: S.dispose };
}
