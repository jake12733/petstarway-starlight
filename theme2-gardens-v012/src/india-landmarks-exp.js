// 테마8 인도 · 명소 체험 (2026-12-22, 대표 카톡 12-21 '인디아 게이트 · 찬드 바오리처럼 각 공간에는 체험을' · 펫스타웨이 작업창 부탁, 719S)
// 추모관이 없는 명소 두 곳에 다시 오고 싶은 체험을 하나씩 둠. 점광원 · 그림자 없음, 그리기 많아야 10번(보통 8번).
//   1. 연(패탕) 날리기  인디아 게이트 서남쪽 잔디(아치 서남 모서리에서 20m 넘게, 아치는 연 너머 먼 배경). 하루 1개, 이름 적은 연이 내일 이맘때까지 하늘에 머물다 천천히 감겨 내려옴
//   2. 계단 우물 디야   찬드 바오리 북쪽 돌 광장. 하루 1개, 맨 윗단 난간 위 디야 곁에 흰 이름표, 7일 켜짐. 난간과 남쪽 회랑에는 다른 이들의 디야가 켜져 있음
// 문화 주의(2026-12-22 조사): 연싸움 · 줄 끊기 · 떨어지는 연 없음(유리 가루 연줄은 금지, 새와 사람이 다치고 이별을 떠올림), 실은 면실. 한 연에 주황 · 흰 · 초록(국기 빛깔)을 함께 쓰지 않음.
//   아치 · 캐노피 · 문 아래 불꽃(군인 추모) 근처에는 이름도 불꽃도 두지 않음. 디야는 맨 윗단 난간과 회랑에만(우물 바닥 · 물 위 없음), 주둥이가 남쪽(+z)을 보지 않게(남쪽 등은 죽음의 신에게 켜는 등).
//   여신 · 사원 · 예배 동작 · 티카 · 기름 이름 없음. 이름은 밟는 바닥이 아니라 난간 위 흰 이름표에. 글에 숫자 4 · 13 을 쓰지 않음, 이름 글씨는 먹색.
// 넣는 법(starlight-theme8-india.js): 가까이 오면 createIndiaLandmarkExperiences({ T, parent: scene, surfaceAt, notify, langIdx, ask, petName, onDone }),
//   매 프레임 update(t, dt), pickables.push(...pickables)(kind 'kite' · 'swdiya', 맞으면 p.onPick(h)), 충돌 indiaLandmarkBlocks() 의 [x, z, r] 를 circ 로, 미니맵 IN_LM_MAP.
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
};
// 공용 미니맵(theme-minimap.js) extras 용. ry = 앞면이 보는 방향(0 = +z)
export const IN_LM_MAP = [
  { id: 'kite', icon: '🪁', label: ['연(패탕) 날리기', 'Kite flying (patang)', '凧(パタン)あげ', '放风筝', '放風箏'], x: IN_LM_SPOTS.kite.x, z: IN_LM_SPOTS.kite.z, ry: IN_LM_SPOTS.kite.ry },
  { id: 'diya', icon: '🪔', label: ['계단 우물 디야 밝히기', 'Light a diya at the stepwell', '階段井戸のディヤ', '阶梯井油灯', '階梯井油燈'], x: IN_LM_SPOTS.diya.x, z: IN_LM_SPOTS.diya.z, ry: IN_LM_SPOTS.diya.ry },
];
// 사람이 못 들어가게 막을 원 [x, z, 반지름]: 연 가게(탁자 · 대 · 연줄 매는 긴 대) · 디야 받침
export const indiaLandmarkBlocks = (sp = IN_LM_SPOTS) => [[sp.kite.x, sp.kite.z, 0.95], [sp.diya.x, sp.diya.z, 0.42]];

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
function diyaStand(T) { // 디야 받침(코드, 한 덩어리): 사암 받침대 + 얕은 나무 상자에 켜지 않은 흙 디야 여섯(주둥이 = 앞)
  const P = [], sand = 0xd6b088, sandD = 0xb98f66, wood = 0x7a5536, clay = 0xb06a44;
  P.push(part(T, new T.BoxGeometry(0.5, 0.06, 0.5), sandD, Mq(T, 0, 0.03, 0)), part(T, new T.BoxGeometry(0.4, 0.6, 0.4), sand, Mq(T, 0, 0.36, 0)), part(T, new T.BoxGeometry(0.52, 0.05, 0.52), sandD, Mq(T, 0, 0.685, 0)));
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

// ---------- 묶음 ----------
export function createIndiaLandmarkExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, petName = null, onDone = null, spots = {} } = o;
  const SP = { ...IN_LM_SPOTS, ...spots }, base = { T, parent, surfaceAt, notify, langIdx, ask, petName, onDone };
  const kite = createKites({ ...base, ...SP.kite, txt: TXT.kite });
  const diya = createStepwellDiyas({ ...base, ...SP.diya, txt: TXT.diya });
  const parts = { kite, diya };
  return {
    parts, spots: SP, blocks: indiaLandmarkBlocks(SP),
    update(t, dt) { kite.update(t, dt); diya.update(t, dt); },
    pickables: [...kite.pickables, ...diya.pickables],
    dispose() { kite.dispose(); diya.dispose(); },
  };
}
