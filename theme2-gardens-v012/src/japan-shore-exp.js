// 테마6 일본 · 바닷가 체험 '이름 조개 선반' (2026-12-22, U8A1 작업자 jp-lm)
// 김민찬 대표 지시: 추모 공간 사이사이 체험, 추모관이 없는 명소에는 체험 하나 → '바닷가 · 바다 위 도리이' 몫.
// 하는 일: 선반을 누르고 아이 이름을 적으면, 이름을 먹색으로 새긴 조개껍데기가 바다 쪽 난간 선반 앞줄에 놓임. 하루 1개, 최근 5개까지 이 기기(localStorage psw-t6-shell*)에 남음.
// 뒷줄 조개는 글씨 없는 구경용 장식(남의 글은 보여 주지 않음). 선반은 바다 위 도리이(24, -176)에서 약 60m 떨어진 산책로 위:
// 도리이에 붙이거나 이름 쓰기 · 참배 흉내 · 공물 · 바다로 흘려보내기 없음. 이름 빨강 글씨 없음, 보이는 글에 숫자 4 · 9 없음(날짜도 안 새김).
// 규격: createJapanShoreExperience({ T, parent, surfaceAt, notify, langIdx, ask, onDone, spots }) → { group, spots, update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], dispose() }
//   (공통 인자 blocked · loadGLTF · assetBase · player · refreshShadow 는 받아도 안 씀: 모델 · 움직이는 것 · 그림자 없음)
//   점광원 · 그림자 없음(조개는 스스로 은은히 빛남), 그리기 최대 8번(선반 1 · 남의 조개 2 · 내 조개 5), 누르기는 14m 안만.
import { createWishRack, part, merge, wrapLines, pawPrint, rng } from './exp-kit.js?v=20261222s1';

// ry = 앞면(이름 쪽, 사람이 서는 쪽)이 보는 방향(0 = +z). π = 바다(북쪽): 도리이를 마주 보고 하는 행동이 되지 않게 사람은 바다를 등지고 선반을 봄
export const JP_SHORE_EXP_SPOTS = { shell: { x: 16, z: -117, ry: Math.PI } }; // 산책로(z -106 ~ -126) 가운데 빈 땅: 석등(16, -124.4) · 벤치(8 · 24, -122.2) · 소나무(20, -107.8) 사이
const S0 = JP_SHORE_EXP_SPOTS.shell;
export const JP_SHORE_EXP_MAP = [
  { id: 'shell', icon: '🐚', label: ['조개 선반', 'Seashell Shelf', '貝がらの棚', '贝壳架', '貝殼架'], x: S0.x, z: S0.z, ry: S0.ry },
];
// 사람을 막을 원 [x, z, 반지름] (선반 2.6m × 0.8m · 높이 1.35m, 아바타 반지름은 장면이 더함)
export const jpShoreBlocks = (sp = S0) => [-0.95, -0.32, 0.32, 0.95].map((u) => [sp.x + u * Math.cos(sp.ry) - 0.08 * Math.sin(sp.ry), sp.z - u * Math.sin(sp.ry) - 0.08 * Math.cos(sp.ry), 0.46]);

const TXT = {
  ask: ['조개에 새길 아이 이름 (12자까지)', "Your little one's name to engrave on the shell (up to 12 characters)", '貝がらに刻む、あの子の名前(12文字まで)', '刻在贝壳上的毛孩子名字(最多12个字)', '刻在貝殼上的毛孩子名字(最多12個字)'],
  first: ['🐚 아이 이름을 새긴 조개를 바다 쪽 선반 앞줄에 놓았어요. 파도 소리 곁에서 조용히 기다려 줄 거예요. 다시 오면 그 자리에 그대로 있어요.', "🐚 You set a shell engraved with your little one's name in the front row of the seaside shelf. It will rest quietly here by the waves, right where you left it.", '🐚 あの子の名前を刻んだ貝がらを、海側の棚のいちばん前に置きました。波の音のそばで、静かに待っています。また来たときも、同じ場所にあります。', '🐚 刻着毛孩子名字的贝壳，已放在海边架子的最前排。它会伴着海浪声静静等候，下次再来时还在原处。', '🐚 刻著毛孩子名字的貝殼，已放在海邊架子的最前排。它會伴著海浪聲靜靜等候，下次再來時還在原處。'],
  limit: ['🐚 조개는 하루에 하나씩 놓을 수 있어요. 오늘 놓은 조개는 선반 앞줄에 있어요. 내일 또 와 주세요.', "🐚 One shell a day. Today's shell is in the front row of the shelf. Please come again tomorrow.", '🐚 貝がらは一日にひとつです。今日の貝がらは棚のいちばん前の列にあります。また明日来てくださいね。', '🐚 贝壳每天可以放一枚。今天的贝壳在架子最前排。明天再来吧。', '🐚 貝殼每天可以放一枚。今天的貝殼在架子最前排。明天再來吧。'],
};

// 비스듬한 진열판(약 26°): 서서 봐도 이름이 보이게 조개 면이 사람 쪽으로 기움. 앞 끝 = (z 0.3, 높이 0.78)
const TILT = 0.45, SIN = Math.sin(TILT), COS = Math.cos(TILT), Z0 = 0.3, Y0 = 0.78, SL = 0.84;
const onBoard = (s) => [Y0 + s * SIN + 0.004, Z0 - s * COS]; // 앞 끝에서 판을 따라 s m 올라간 곳 [높이, z]
// 가리비 모양: 경첩이 앞(+z) 가운데, 둥근 부채가 뒤(-z). 바닥 테두리 = 판 면(TILT 만큼 기움). 재질 묶음 0(그림) 하나라 조개 하나 = 그리기 1번
function shellGeo(T, LK) {
  const W = LK.w, H = LK.h, R = W / 2, d = H - R, NR = 5, NA = 28, P = [], UV = [], I = []; // 반지름 R 원의 가장자리에 경첩이 있는 모양(귀 = 경첩 양옆)
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = i / NR, a = -Math.PI / 2 + (j / NA) * Math.PI, rho = d * Math.cos(a) + Math.sqrt(R * R - d * d * Math.sin(a) ** 2);
    const x = Math.sin(a) * rho * r, z = H / 2 - Math.cos(a) * rho * r;
    P.push(x, LK.dome * ((1 - r * r) * (0.35 + 0.65 * Math.sqrt(r)) * 1.55 + (j % 2) * 0.18 * r), z); UV.push(x / W + 0.5, 0.5 - z / H); // 볼록 + 부챗살 주름
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + 1, c = a + NA + 1; I.push(a, b, c, b, c + 1, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  g.computeVertexNormals(); g.rotateX(TILT); g.addGroup(0, I.length, 0); g.computeBoundingSphere(); return g;
}
// 조개 그림: 경첩(그림 아래 가운데)에서 퍼지는 부챗살 + 자람 띠. 빨강 없음
function shellBase(g, w, h, base, band) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.strokeStyle = band; for (const [k, lw] of [[0.4, 7], [0.6, 5], [0.78, 8], [0.92, 4]]) { g.lineWidth = lw; g.beginPath(); g.arc(w / 2, h, h * k, Math.PI, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(110,75,45,.26)'; g.lineWidth = 3;
  for (let j = 1; j < 14; j++) { const a = Math.PI + (j / 14) * Math.PI; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2 + Math.cos(a) * h * 1.2, h + Math.sin(a) * h * 1.2); g.stroke(); }
}
// 남의 조개(구경용): 0 = 상아 + 살구 띠, 1 = 연분홍 + 작은 발자국
function shellArt(g, w, h, k) {
  if (k) { shellBase(g, w, h, '#efcfc6', '#d8a29a'); pawPrint(g, w / 2, h * 0.52, 22, 'rgba(110,80,60,.4)'); } else shellBase(g, w, h, '#eed8bd', '#d8a878');
}
// 내 조개: 이름은 먹색(빨강 금지) + 밝은 그림자로 새긴 느낌. 날짜는 안 새김(4 · 9 가 보일 수 있어서)
function shellMine(g, w, h, { text }) {
  shellBase(g, w, h, '#f8f0e2', '#e6cfac');
  g.fillStyle = 'rgba(255,252,246,.8)'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.4, h * 0.25, 0, 0, Math.PI * 2); g.fill(); // 이름 새길 자리는 매끄럽게
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = 62, lines; // 짧은 이름은 크게, 길면 두 줄에 들어갈 때까지 줄임(잘리면 wrapLines 가 … 를 붙임)
  do { px -= 4; g.font = `700 ${px}px "Noto Serif KR","Noto Serif JP",serif`; lines = wrapLines(g, text || '', w * 0.74, 2); } while (px > 26 && lines.some((l) => l.endsWith('…')));
  const lh = px + 6; lines.forEach((ln, i) => { const y = h * 0.5 + (i - (lines.length - 1) / 2) * lh; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(ln, w / 2 + 1.5, y + 1.5); g.fillStyle = '#231e1a'; g.fillText(ln, w / 2, y); });
  pawPrint(g, w / 2, h * 0.84, 11, 'rgba(90,70,55,.5)');
}
// 바다 쪽 난간 선반 (가로 2.6m): 비스듬한 진열판(앞 0.78m → 뒤 1.15m) + 앞 턱 + 뒤 난간 1.3m. 성곽 나무색(M.wood · woodL), 한 덩어리
function shelfGeo(T) {
  const B = (w, h, d, x, y, z, c, rx = 0) => part(T, new T.BoxGeometry(w, h, d), c, new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)), new T.Vector3(1, 1, 1)));
  const [ym, zm] = onBoard(SL / 2), P = [B(2.5, 0.03, SL, 0, ym - 0.019 * COS, zm - 0.019 * SIN, 0x6b4a30, TILT), B(2.5, 0.05, 0.025, 0, Y0 + 0.012, Z0 + 0.012, 0x5a3c26)];
  for (const x of [-1.2, 1.2]) P.push(B(0.08, 1.32, 0.08, x, 0.66, -0.43, 0x4a2c1c), B(0.08, Y0, 0.08, x, Y0 / 2, 0.26, 0x4a2c1c));
  P.push(B(2.62, 0.07, 0.09, 0, 1.3, -0.43, 0x4a2c1c), B(2.5, 0.05, 0.05, 0, 0.45, -0.43, 0x4a2c1c), B(2.5, 0.05, 0.05, 0, 0.4, 0.26, 0x4a2c1c));
  // (2026-12-22) 뒷면(땅 쪽): 진열판 밑면이 어두운 판으로만 보여서, 세로 널 10장(두 가지 나뭇결 색) + 위아래 띠 + 작은 조개 3개를 붙임. 같은 덩어리라 그리기 그대로
  for (let i = 0; i < 10; i++) P.push(B(0.24, 0.6, 0.02, -1.125 + i * 0.25, 0.82, -0.48, i % 2 ? 0x7c5536 : 0x8a6240));
  P.push(B(2.5, 0.04, 0.03, 0, 1.12, -0.49, 0x4a2c1c), B(2.5, 0.04, 0.03, 0, 0.52, -0.49, 0x4a2c1c));
  for (const [x, c] of [[-0.75, 0xeed8bd], [0, 0xefcfc6], [0.75, 0xeed8bd]]) P.push(part(T, new T.SphereGeometry(0.09, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), c, new T.Matrix4().compose(new T.Vector3(x, 0.84, -0.5), new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), new T.Vector3(1.1, 0.4, 0.95)))); // 납작한 둥근 조개(뒤로 0.036m 볼록)
  return merge(T, P);
}

export function createJapanShoreExperience(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, onDone = null, spots = {} } = o;
  const SP = { shell: { ...S0, ...spots.shell } }, s = SP.shell, rnd = rng(37), slots = [];
  const row = (s, xs, turn) => { const [y, z] = onBoard(s); for (const x of xs) slots.push([x, y, z, 1, turn ? (rnd() - 0.5) * 0.4 : 0]); };
  row(0.16, [-0.99, -0.66, -0.33, 0, 0.33, 0.66, 0.99], false); // 앞줄 7칸: 키트가 가운데 5칸을 내 조개 자리로 비워 둠(가장 낮은 줄 = h0)
  row(0.43, [-0.825, -0.495, -0.165, 0.165, 0.495, 0.825], true); row(0.7, [-0.99, -0.66, -0.33, 0, 0.33, 0.66, 0.99], true); // 뒷줄 둘: 남의 조개
  const rack = createWishRack({
    T, parent, surfaceAt, notify, langIdx, ask, onDone, refreshShadow: () => {}, name: 'jp-shell', kind: 'shell', x: s.x, z: s.z, ry: s.ry,
    slots, rows: 1, h0: slots[0][1], dh: 0, fillRatio: 0.8, keep: 5, key: 'psw-t6-shell', perDay: 1, txt: TXT, seed: 29,
    look: { shape: 'card', w: 0.26, h: 0.25, dome: 0.034, geo: shellGeo, art: shellArt, mine: shellMine, maxChars: 12, glow: 0xffffff, glowI: 0.22 },
  });
  const G = rack.group, shelf = new T.Mesh(shelfGeo(T), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
  shelf.name = 'jp-shell-shelf'; shelf.receiveShadow = true; G.add(shelf);
  // 그림자 없음(그림자 맵 다시 그리기 없음). 조개는 놓인 뒤 안 움직여서 화면 밖이면 안 그림(키트 기본은 흔들리는 판이라 늘 그림)
  const quiet = () => G.traverse((m) => { if (m.isMesh) m.castShadow = false; if (m.isInstancedMesh) m.frustumCulled = true; });
  quiet();
  const kitPick = rack.pickables[0].onPick;
  const onPick = (h) => (h && h.distance > 14 ? false : Promise.resolve(kitPick(h)).then((r) => { quiet(); return r; }));
  return { group: G, spots: SP, mineCount: rack.mineCount, update() {}, pickables: [{ mesh: G, kind: 'shell', onPick }], dispose() { rack.dispose(); } };
}
