// 테마7 싱가포르 · 추모관 없는 명소 4곳 체험 (2026-12-22, U8A1)
// 대표 지시 '추모공간 중간중간, 각 공간에는 체험', 기준 '추모관이 없는 명소에는 체험 하나'. 자리는 benkAh0, 생각은 펫스타웨이 작업창 제안.
//   1) 🖼️ 기념 액자 벽 (머라이언 공원)      아이 이름을 담은 액자를 벽에 걺. 하루 1개, 벽에는 최근 6개(가운데 · 눈높이부터)
//   2) ⛵ 종이배 선착장 (클락 키 강변)       이름 적은 종이배를 작은 선착장에 줄로 매어 둠(떠나보내지 않음). 하루 1척, 일주일 매여 있음
//   3) 💫 다리 불빛 메시지 (이중나선 다리)   이름이 다리 난간 불빛을 따라 흐름. 하루 1개, 내일 이맘때까지
//   4) 🔭 별 찾는 망원경 (센토사 · 케이블카) 센토사 하늘의 별 하나에 이름을 붙이면 망원경이 그 별을 가리킴. 하루 1개, 하늘에는 최근 7개
// 금기(719S 안내서 · 부모 덧붙임): 머라이언 모양 · 실루엣 · 그림 없음(이름은 장소 이름으로만), 국기 · 날리기 · 떠나보내기 · 태우기 · 먹이 주기 · 실존 상표 없음,
//   이름은 먹색(밤하늘 · 불빛 글씨만 흰빛), 빨강 없음, 고정 글에 숫자 4 없음, 별 이름은 공식 등록이 아님을 밝힘. 남의 글은 보여 주지 않음(남들 액자 · 배 · 별은 글씨 없는 장식).
// 규격: createSingaporeLandmarkExperiences({ T, parent, blocked, surfaceAt, notify, langIdx, ask, player, onDone, bridge, spots })
//   → { group, spots, blocks, blocked(x, z, r), update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], dispose() }
//   blocked(x, z) 로 실제 장면에서 자리를 확인해 막혔으면 예비 자리(alt). bridge = 테마 SGL.bridge(빛 글씨 띠를 붙일 다리). player 가 있으면 160m 밖 체험은 숨김(그리기 · 움직임 절약).
//   loadGLTF · assetBase · refreshShadow 는 쓰지 않음(모델 · 그림자 없음).
//   점광원 · 그림자 없음, 14m 밖 누르기는 false(다음 물체로 넘김). 기록은 이 기기(localStorage psw-t7-lm-*)에만.
import { canvasTex, radialTex, load, save, daily, pickLang, fill, askText, sfx, wrapLines, disposeTree, part, merge, rng, noPick, langFn, pawPrint } from './exp-kit.js?v=20261222s1';

const PI = Math.PI;
// ry = 명소 쪽(benkAh0). 사람은 반대쪽에 서서 체험 너머로 명소를 봄 → 체험 앞면(+z)은 ry + π 쪽. r = 비어 있어야 할 반지름, alt = 예비 자리
export const SG_LM_EXP_SPOTS = {
  frames: { x: 66, z: -86, ry: 2.82, r: 4.0, alt: { x: 57.5, z: -91, ry: 2.5 } }, // 머라이언 공원 산책로 안쪽 잔디: 벽 너머로 머라이언 · 바다 · 도심
  boats: { x: -44, z: 90.5, ry: PI, r: 4.3, alt: { x: -39, z: 90.5, ry: PI } }, // 클락 키 꽃잎 차양 데크와 바닷가 길 사이 잔디: 배 너머로 샵하우스
  helix: { x: 17.5, z: -70.5, ry: -2.27, r: 4.0, alt: { x: -17.5, z: -70.5, ry: 2.27 } }, // 이중나선 다리 동쪽 끝 남쪽(물길 벽 · 접근로 사이): 콘솔 너머로 다리
  scope: { x: 74, z: 52, ry: 1.05, r: 4.0, alt: { x: 72, z: 46, ry: 1.05 } }, // 케이블카 정류장 남쪽 잔디: 망원경이 센토사 쪽 바다 하늘을 봄
};
const ICON = { frames: '🖼️', boats: '⛵', helix: '💫', scope: '🔭' };
const LABEL = {
  frames: ['기념 액자 벽', 'Keepsake frame wall', '記念の額縁の壁', '纪念相框墙', '紀念相框牆'],
  boats: ['종이배 선착장', 'Paper boat landing', '紙の舟の船着き場', '纸船小码头', '紙船小碼頭'],
  helix: ['다리 불빛 메시지', 'Bridge light message', '橋の光のメッセージ', '桥灯留言', '橋燈留言'],
  scope: ['별 찾는 망원경', 'Star-finding telescope', '星をさがす望遠鏡', '寻星望远镜', '尋星望遠鏡'],
};
// 공용 미니맵(theme-minimap.js) extras 용. ry = 사람이 서는 쪽(앞면, 0 = +z): 테마 miniGo 가 이쪽 3~9m 에 세우고 체험을 보게 함
export const SG_LM_EXP_MAP = Object.entries(SG_LM_EXP_SPOTS).map(([id, s]) => ({ id, icon: ICON[id], label: LABEL[id], x: s.x, z: s.z, ry: s.ry + PI }));
// 사람이 못 들어가게 막을 원 (체험 기준 [x, z, 반지름], 아바타 반지름은 장면이 더함)
const BLK = {
  frames: [[-1.38, 0, 0.5], [-0.46, 0, 0.5], [0.46, 0, 0.5], [1.38, 0, 0.5]],
  boats: [[-1.2, 0.1, 0.92], [-0.4, 0.1, 0.92], [0.4, 0.1, 0.92], [1.2, 0.1, 0.92], [-1.92, 0.95, 0.15], [1.92, 0.95, 0.15]],
  helix: [[0, -0.2, 0.55]],
  scope: [[0, 0, 0.45]],
};
const toWorld = (s, lx, lz) => { const f = s.ry + PI, c = Math.cos(f), n = Math.sin(f); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };
export const sgLmExpBlocks = (sp = SG_LM_EXP_SPOTS) => Object.keys(BLK).flatMap((k) => BLK[k].map(([lx, lz, r]) => [...toWorld(sp[k], lx, lz), r]));
// 실제 장면에서 자리 확인: 가운데 · 1.5m · 3m 둘레 17곳이 안 막히고 높이 차가 12cm 안이면 그 자리, 아니면 예비 자리
function pickSpot(s, blocked, surfaceAt) {
  const ok = (p) => { const hs = []; for (const rr of [0, 1.5, 3]) for (let i = 0; i < (rr ? 8 : 1); i++) { const x = p.x + Math.sin((i * PI) / 4) * rr, z = p.z + Math.cos((i * PI) / 4) * rr; if (blocked(x, z)) return false; hs.push(surfaceAt(x, z)); } return Math.max(...hs) - Math.min(...hs) < 0.12; };
  if (!blocked || ok(s)) return { ...s, used: 'main' };
  const a = s.alt && { ...s, ...s.alt };
  return a && ok(a) ? { ...a, used: 'alt' } : { ...s, used: 'main-blocked' };
}

const TXT = {
  frames: {
    ask: ['액자에 적을 아이 이름 (12자까지)', 'Your little one’s name for the frame (up to 12 characters)', '額縁に書く、あの子の名前(12文字まで)', '写在相框上的毛孩子名字(最多12个字)', '寫在相框上的毛孩子名字(最多12個字)'],
    first: ["🖼️ '{name}' 액자를 벽에 걸었어요. 머라이언 공원은 싱가포르에서 손꼽히는 기념사진 명소예요. 여기서는 사진 대신 아이 이름을 담은 액자를 걸어 오늘을 함께 기억해요. 내일 또 하나 걸어 주세요.", "🖼️ You hung the '{name}' frame on the wall. Merlion Park is one of Singapore’s best-loved spots for keepsake photos. Here, instead of a photo, a frame with your little one’s name keeps today’s memory. Come back tomorrow to hang another.", '🖼️ 「{name}」の額縁を壁に掛けました。マーライオン公園は、シンガポールでも指折りの記念写真スポットです。ここでは写真の代わりに、あの子の名前を入れた額縁を掛けて、今日を一緒に覚えておきます。また明日、もうひとつ掛けに来てください。', '🖼️ 「{name}」的相框已挂上墙。鱼尾狮公园是新加坡数一数二的纪念照胜地。在这里,用写着毛孩子名字的相框代替照片,一起记住今天。明天再来挂一个吧。', '🖼️ 「{name}」的相框已掛上牆。魚尾獅公園是新加坡數一數二的紀念照勝地。在這裡,用寫著毛孩子名字的相框代替照片,一起記住今天。明天再來掛一個吧。'],
    more: ["🖼️ '{name}' 액자를 하나 더 걸었어요. 내 액자는 벽 가운데부터 걸려요.", "🖼️ You hung another frame, '{name}'. Your frames go up from the middle of the wall.", '🖼️ 「{name}」の額縁をもうひとつ掛けました。あなたの額縁は壁のまんなかから並びます。', '🖼️ 又挂上了「{name}」的相框。你的相框会从墙中间开始挂。', '🖼️ 又掛上了「{name}」的相框。你的相框會從牆中間開始掛。'],
    swap: [" 벽이 가득 차서 가장 오래된 '{old}' 액자 자리에 걸었어요.", " The wall was full, so it took the place of the oldest frame, '{old}'.", ' 壁がいっぱいなので、いちばん古い「{old}」の場所に掛けました。', ' 墙已挂满,挂在了最早的「{old}」相框的位置。', ' 牆已掛滿,掛在了最早的「{old}」相框的位置。'],
    limit: ["🖼️ 액자는 하루에 하나예요. 오늘 건 '{name}' 액자가 벽에 걸려 있어요. 내일 또 와 주세요.", "🖼️ One frame a day. Today’s frame, '{name}', is on the wall. See you tomorrow.", '🖼️ 額縁は一日ひとつです。今日の「{name}」の額縁が壁に掛かっています。また明日来てください。', '🖼️ 相框每天一个。今天的「{name}」相框正挂在墙上。明天再来吧。', '🖼️ 相框每天一個。今天的「{name}」相框正掛在牆上。明天再來吧。'],
  },
  boats: {
    ask: ['종이배에 적을 아이 이름 (12자까지)', 'Your little one’s name for the paper boat (up to 12 characters)', '紙の舟に書く、あの子の名前(12文字まで)', '写在纸船上的毛孩子名字(最多12个字)', '寫在紙船上的毛孩子名字(最多12個字)'],
    first: ["⛵ '{name}' 종이배를 작은 선착장에 매어 두었어요. 클락 키는 옛날 싱가포르 강을 오가던 작은 배들이 짐을 내리던 부두였어요. 종이배는 떠나보내지 않고 줄로 매어 두어서, 일주일 동안 이 자리에서 잔잔히 흔들려요. 내일 또 하나 매어 주세요.", "⛵ You moored the '{name}' paper boat at the little landing. Clarke Quay was once the wharf where small boats on the Singapore River unloaded their cargo. Your boat isn’t sent off; it stays tied here, rocking gently for a week. Come back tomorrow to moor another.", '⛵ 「{name}」の紙の舟を小さな船着き場につなぎました。クラーク・キーは、昔シンガポール川を行き来した小舟が荷を下ろした波止場です。紙の舟は流さずにひもでつないでおくので、一週間ここで静かに揺れています。また明日、もうひとつつなぎに来てください。', '⛵ 「{name}」纸船已系在小码头边。克拉码头从前是新加坡河上小船卸货的码头。纸船不放走,用绳子系在这里,会在原地轻轻摇晃一个星期。明天再来系一只吧。', '⛵ 「{name}」紙船已繫在小碼頭邊。克拉碼頭從前是新加坡河上小船卸貨的碼頭。紙船不放走,用繩子繫在這裡,會在原地輕輕搖晃一個星期。明天再來繫一隻吧。'],
    more: ["⛵ '{name}' 종이배를 매어 두었어요. 일주일 동안 이 자리에서 흔들려요.", "⛵ You moored '{name}'. It will rock gently here for a week.", '⛵ 「{name}」の舟をつなぎました。一週間ここで揺れています。', '⛵ 「{name}」纸船系好了,会在这里轻轻摇晃一个星期。', '⛵ 「{name}」紙船繫好了,會在這裡輕輕搖晃一個星期。'],
    limit: ["⛵ 종이배는 하루에 하나예요. 오늘 맨 '{name}' 배가 선착장에서 흔들리고 있어요. 내일 또 와 주세요.", "⛵ One paper boat a day. Today’s boat, '{name}', is rocking at the landing. See you tomorrow.", '⛵ 紙の舟は一日ひとつです。今日の「{name}」が船着き場で揺れています。また明日来てください。', '⛵ 纸船每天一只。今天的「{name}」正在码头边摇晃。明天再来吧。', '⛵ 紙船每天一隻。今天的「{name}」正在碼頭邊搖晃。明天再來吧。'],
  },
  helix: {
    ask: ['다리 불빛에 흐를 아이 이름 (12자까지)', 'Your little one’s name to flow in the bridge lights (up to 12 characters)', '橋の灯りに流す、あの子の名前(12文字まで)', '在桥灯中流动的毛孩子名字(最多12个字)', '在橋燈中流動的毛孩子名字(最多12個字)'],
    first: ["💫 '{name}' 이름이 이중나선 다리 불빛을 따라 흐르기 시작했어요. 실제 다리도 밤이면 나선을 따라 불이 켜져 물 위를 밝혀요. 이 빛 메시지는 내일 이맘때까지 다리 위를 흘러요. 내일 또 켜 주세요.", "💫 '{name}' is now flowing along the lights of the Double Helix Bridge. The real bridge also lights up along its spirals at night, glowing over the water. Your light message will flow across the bridge until this time tomorrow. Come back tomorrow to light it again.", '💫 「{name}」の名前が二重らせんの橋の灯りに沿って流れはじめました。本物の橋も、夜になるとらせんに沿って明かりがともり、水の上を照らします。この光のメッセージは明日の今ごろまで橋の上を流れます。また明日ともしに来てください。', '💫 「{name}」的名字开始沿着双螺旋桥的灯光流动。真正的桥在夜里也会沿着螺旋亮起灯光,照亮水面。这条光的留言会在桥上流动到明天这个时候。明天再来点亮吧。', '💫 「{name}」的名字開始沿著雙螺旋橋的燈光流動。真正的橋在夜裡也會沿著螺旋亮起燈光,照亮水面。這條光的留言會在橋上流動到明天這個時候。明天再來點亮吧。'],
    more: ["💫 '{name}' 이름이 다시 다리 불빛을 따라 흘러요. 내일 이맘때까지 빛나요.", "💫 '{name}' is flowing along the bridge lights again, until this time tomorrow.", '💫 「{name}」の名前がまた橋の灯りに沿って流れています。明日の今ごろまで光ります。', '💫 「{name}」的名字又沿着桥灯流动了,会亮到明天这个时候。', '💫 「{name}」的名字又沿著橋燈流動了,會亮到明天這個時候。'],
    limit: ["💫 빛 메시지는 하루에 하나예요. 지금 '{name}' 이름이 다리 위를 흐르고 있어요. 내일 또 와 주세요.", "💫 One light message a day. '{name}' is flowing across the bridge right now. See you tomorrow.", '💫 光のメッセージは一日ひとつです。いま「{name}」の名前が橋の上を流れています。また明日来てください。', '💫 光的留言每天一条。「{name}」正在桥上流动。明天再来吧。', '💫 光的留言每天一條。「{name}」正在橋上流動。明天再來吧。'],
  },
  scope: {
    ask: ['별에 붙일 아이 이름 (12자까지)', 'A name for your star (up to 12 characters)', '星につける、あの子の名前(12文字まで)', '给星星取的毛孩子名字(最多12个字)', '給星星取的毛孩子名字(最多12個字)'],
    first: ["🔭 망원경 너머 센토사 하늘의 별 하나에 '{name}' 이름을 붙였어요. 망원경이 그 별을 가리키고, 밤하늘에서 아이 이름이 은은하게 빛나요. 실제 공식 별 이름 등록은 아니에요. 내일 또 와서 별을 하나 더 찾아 주세요.", "🔭 Through the telescope, you named a star over Sentosa '{name}'. The telescope points to it, and your little one’s name glows softly in the night sky. This is not an official star registration. Come back tomorrow to find another star.", '🔭 望遠鏡の向こう、セントーサの空の星ひとつに「{name}」と名前をつけました。望遠鏡がその星を指し、夜空であの子の名前がやさしく光ります。公式な星の名前の登録ではありません。また明日、もうひとつ星を探しに来てください。', '🔭 透过望远镜,给圣淘沙上空的一颗星星取名为「{name}」。望远镜正指着它,毛孩子的名字在夜空中柔柔发光。这并非正式的星星命名登记。明天再来找一颗吧。', '🔭 透過望遠鏡,給聖淘沙上空的一顆星星取名為「{name}」。望遠鏡正指著它,毛孩子的名字在夜空中柔柔發光。這並非正式的星星命名登記。明天再來找一顆吧。'],
    more: ["🔭 '{name}' 별을 찾았어요. 지난 별들도 그 곁에서 반짝여요. 실제 공식 별 이름 등록은 아니에요.", "🔭 You found and named '{name}'. Your earlier stars are twinkling nearby. This is not an official star registration.", '🔭 「{name}」の星を見つけました。前の星たちもそばで瞬いています。公式な星の名前の登録ではありません。', '🔭 找到了「{name}」星,之前的星星也在旁边闪烁。这并非正式的星星命名登记。', '🔭 找到了「{name}」星,之前的星星也在旁邊閃爍。這並非正式的星星命名登記。'],
    limit: ["🔭 별 이름은 하루에 하나예요. 망원경이 오늘의 '{name}' 별을 가리키고 있어요. 내일 또 와 주세요.", "🔭 One star a day. The telescope is pointing at today’s star, '{name}'. See you tomorrow.", '🔭 星の名前は一日ひとつです。望遠鏡が今日の「{name}」の星を指しています。また明日来てください。', '🔭 星星每天取名一颗。望远镜正指着今天的「{name}」。明天再来吧。', '🔭 星星每天取名一顆。望遠鏡正指著今天的「{name}」。明天再來吧。'],
  },
};

// ---------- 작은 도우미 ----------
const INK = '#2b2622', SANS = '"Noto Sans KR","Noto Sans SC","Noto Sans JP",sans-serif'; // 이름은 먹색(빨간 글씨 금지)
const M4 = (T, x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z);
const cellUV = (W, H, [x, y, w, h]) => [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H]; // 캔버스 칸 → uv [u0, v0, u1, v1]
function fitText(g, text, maxW, size, min) { let s = size; for (; s > min; s -= 2) { g.font = `700 ${s}px ${SANS}`; if (g.measureText(text).width <= maxW) return s; } g.font = `700 ${min}px ${SANS}`; return min; }
function star(g, cx, cy, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.fill(); }
// 네모 판 여러 장을 한 덩어리로: { c 가운데, r 가로 방향, u 세로 방향, w, h, uv [u0, v0, u1, v1] }
function quads(T, list) {
  const P = [], N = [], U = [], I = [];
  list.forEach((q, k) => {
    const n = [q.r[1] * q.u[2] - q.r[2] * q.u[1], q.r[2] * q.u[0] - q.r[0] * q.u[2], q.r[0] * q.u[1] - q.r[1] * q.u[0]];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let i = 0; i < 3; i++) P.push(q.c[i] + (q.r[i] * sx * q.w) / 2 + (q.u[i] * sy * q.h) / 2); N.push(...n); U.push(sx < 0 ? q.uv[0] : q.uv[2], sy < 0 ? q.uv[1] : q.uv[3]); }
    I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
const rod = (T, a, b, r, color) => { const d = new T.Vector3().subVectors(b, a), len = d.length(), g = new T.CylinderGeometry(r, r, len, 5); g.translate(0, len / 2, 0); return part(T, g, color, new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); };
// 이 기기 기록 { n: 지금까지 한 수, list: 최근 max 개 }. add 는 밀려난 옛 기록을 돌려줌
function record(key, max) {
  const v = load(key, null), st = v && Array.isArray(v.list) ? v : { n: 0, list: [] };
  return { st, add(rec) { st.n = (st.n || 0) + 1; st.list.push(rec); const out = st.list.length > max ? st.list.shift() : null; save(key, st); return out; } };
}
// 누르기: 14m 밖이면 false(테마가 다음 물체를 봄), 이름을 묻는 동안 또 눌러도 한 번만
function tapper(kind, run) {
  let busy = false;
  return (h) => { if (h && h.distance > 14) return false; if (busy) return true; busy = true; Promise.resolve().then(run).catch((e) => console.warn('[sg-lm] ' + kind, e)).finally(() => { busy = false; }); return true; };
}
const lastOf = (st) => st.list[st.list.length - 1] || null;

// ---------- 1) 기념 액자 벽 (머라이언 공원) ----------
const FW = { W: 3.7, H: 2.0, T: 0.2, PL: 0.22 }; // 벽 너비 · 처마 아래 높이 · 두께 · 받침 높이
const FSLOT = [ // [x, y, w, h] 앞면 액자 자리: 위 줄 5 · 아래 줄 5
  [-1.36, 1.55, 0.46, 0.4], [-0.68, 1.55, 0.44, 0.54], [0, 1.55, 0.56, 0.46], [0.68, 1.55, 0.44, 0.54], [1.36, 1.55, 0.46, 0.4],
  [-1.36, 0.9, 0.44, 0.54], [-0.68, 0.9, 0.52, 0.42], [0, 0.9, 0.46, 0.56], [0.68, 0.9, 0.52, 0.42], [1.36, 0.9, 0.44, 0.54],
];
const FMINE = [2, 7, 1, 3, 6, 8]; // 내 액자 자리 차례(가운데 · 눈높이부터). 일곱째부터는 가장 오래된 자리에
const FSTY = [['#e3c473', '#8f6d2b'], ['#7a5634', '#3f2a19'], ['#f4efe4', '#b9b0a0'], ['#d2c3a3', '#7f6f54']]; // 금 · 호두 · 흰 · 샴페인 테
const FA = { W: 1024, H: 512, cw: 204, ch: 256 }; // 액자 그림 한 장(칸 5 × 2)
function frameEdge(g, x, y, w, h, sty) {
  const b = Math.min(w, h) * 0.1, gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, sty[0]); gr.addColorStop(0.5, sty[1]); gr.addColorStop(1, sty[0]);
  g.fillStyle = gr; g.fillRect(x, y, w, h); return [x + b, y + b, w - 2 * b, h - 2 * b];
}
function frameArt(g, x, y, w, h, k) { // 남들 액자: 글씨 없는 그림 6가지(머라이언 · 실존 건물 · 국기 없음)
  const [ix, iy, iw, ih] = frameEdge(g, x, y, w, h, FSTY[k % 4]), art = k % 6;
  const sky = (a, c) => { const s = g.createLinearGradient(0, iy, 0, iy + ih); s.addColorStop(0, a); s.addColorStop(1, c); g.fillStyle = s; g.fillRect(ix, iy, iw, ih); };
  const dot = (cx, cy, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); };
  g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  if (art === 0) { // 노을 바다와 야자수
    sky('#f6c28f', '#f8e3c2'); dot(ix + iw * 0.62, iy + ih * 0.56, iw * 0.12, '#ffe8b5'); g.fillStyle = '#6d9cbc'; g.fillRect(ix, iy + ih * 0.62, iw, ih * 0.38);
    g.strokeStyle = '#3d3a34'; g.lineWidth = Math.max(2, iw * 0.025); g.beginPath(); g.moveTo(ix + iw * 0.25, iy + ih); g.quadraticCurveTo(ix + iw * 0.2, iy + ih * 0.6, ix + iw * 0.3, iy + ih * 0.3); g.stroke();
    g.fillStyle = '#3d3a34'; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.9; g.beginPath(); g.ellipse(ix + iw * 0.3 + Math.cos(a) * iw * 0.12, iy + ih * 0.3 + Math.sin(a) * ih * 0.06, iw * 0.13, ih * 0.025, a, 0, 7); g.fill(); }
  } else if (art === 1) { // 별밤과 초승달
    sky('#1f2c55', '#41557f'); dot(ix + iw * 0.68, iy + ih * 0.3, iw * 0.14, '#f2e2ae'); dot(ix + iw * 0.74, iy + ih * 0.26, iw * 0.13, '#27355f');
    const r = rng(7); for (let i = 0; i < 26; i++) dot(ix + r() * iw, iy + r() * ih * 0.8, 1 + r() * 1.6, 'rgba(255,248,225,.9)');
  } else if (art === 2) { // 난초
    sky('#e6f2e3', '#cfe5cc'); g.strokeStyle = '#5f8a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(ix + iw * 0.3, iy + ih); g.quadraticCurveTo(ix + iw * 0.35, iy + ih * 0.5, ix + iw * 0.62, iy + ih * 0.3); g.stroke();
    for (const [u, v, col] of [[0.42, 0.52, '#b66fd6'], [0.55, 0.38, '#f4eef8'], [0.66, 0.26, '#d9a3e8']]) { for (let p = 0; p < 5; p++) { const a = (p / 5) * PI * 2; g.fillStyle = col; g.beginPath(); g.ellipse(ix + iw * u + Math.cos(a) * iw * 0.05, iy + ih * v + Math.sin(a) * iw * 0.05, iw * 0.055, iw * 0.03, a, 0, 7); g.fill(); } dot(ix + iw * u, iy + ih * v, iw * 0.022, '#f2d470'); }
  } else if (art === 3) { // 발자국과 금빛 하트
    sky('#fbe9da', '#f4dccb'); pawPrint(g, ix + iw * 0.48, iy + ih * 0.56, Math.min(iw, ih) * 0.42, 'rgba(150,104,72,.72)');
    const hx = ix + iw * 0.76, hy = iy + ih * 0.24, hs = iw * 0.07; g.fillStyle = '#e2b866'; g.beginPath(); g.moveTo(hx, hy + hs); g.bezierCurveTo(hx - hs * 2, hy - hs * 0.4, hx - hs * 0.6, hy - hs * 1.6, hx, hy - hs * 0.5); g.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.6, hx + hs * 2, hy - hs * 0.4, hx, hy + hs); g.fill();
  } else if (art === 4) { // 바다의 작은 돛배
    sky('#cfe5f4', '#edf6fb'); g.fillStyle = '#7fb2d0'; g.fillRect(ix, iy + ih * 0.64, iw, ih * 0.36);
    g.fillStyle = '#f9f9f6'; g.beginPath(); g.moveTo(ix + iw * 0.5, iy + ih * 0.22); g.lineTo(ix + iw * 0.5, iy + ih * 0.6); g.lineTo(ix + iw * 0.7, iy + ih * 0.6); g.fill();
    g.fillStyle = '#8a6646'; g.beginPath(); g.moveTo(ix + iw * 0.34, iy + ih * 0.62); g.lineTo(ix + iw * 0.76, iy + ih * 0.62); g.lineTo(ix + iw * 0.7, iy + ih * 0.7); g.lineTo(ix + iw * 0.4, iy + ih * 0.7); g.fill();
  } else { // 언덕과 해
    sky('#dcefff', '#f7f1df'); dot(ix + iw * 0.3, iy + ih * 0.3, iw * 0.1, '#ffe39b');
    g.fillStyle = '#93c99c'; g.beginPath(); g.ellipse(ix + iw * 0.3, iy + ih * 1.02, iw * 0.6, ih * 0.38, 0, 0, 7); g.fill();
    g.fillStyle = '#6faa7e'; g.beginPath(); g.ellipse(ix + iw * 0.85, iy + ih * 1.05, iw * 0.55, ih * 0.42, 0, 0, 7); g.fill();
  }
  g.restore(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(ix - 1, iy - 1, iw + 2, ih + 2);
}
function frameMine(g, x, y, w, h, name) { // 내 액자: 금테 · 크림 매트 · 옅은 하늘빛 · 발자국 무늬 · 금 별 · 먹색 이름
  const [ix, iy, iw, ih] = frameEdge(g, x, y, w, h, ['#f0d27e', '#a57c2f']), m = Math.min(iw, ih) * 0.07;
  g.fillStyle = '#f6f0e2'; g.fillRect(ix, iy, iw, ih);
  const s = g.createLinearGradient(0, iy + m, 0, iy + ih - m); s.addColorStop(0, '#e4eef6'); s.addColorStop(1, '#fbf1e2'); g.fillStyle = s; g.fillRect(ix + m, iy + m, iw - 2 * m, ih - 2 * m);
  pawPrint(g, ix + iw / 2, iy + ih * 0.6, Math.min(iw, ih) * 0.46, 'rgba(190,160,120,.2)');
  g.fillStyle = '#d4a93c'; star(g, ix + iw / 2, iy + ih * 0.25, Math.min(iw, ih) * 0.065);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const maxW = iw - 2 * m - 8, size = fitText(g, name, maxW, Math.round(ih * 0.2), Math.round(ih * 0.11));
  const lines = g.measureText(name).width > maxW ? wrapLines(g, name, maxW, 2) : [name];
  lines.forEach((ln, i) => g.fillText(ln, ix + iw / 2, iy + ih * 0.6 + (i - (lines.length - 1) / 2) * size * 1.1));
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(ix - 1, iy - 1, iw + 2, ih + 2);
}
function createFrameWall(c) {
  const { T, parent, s, say, L, ask, onDone } = c;
  const G = new T.Group(); G.name = 'sg-lm-frames'; G.position.set(s.x, c.surfaceAt(s.x, s.z), s.z); G.rotation.y = s.ry + PI; parent.add(G);
  // 흰 회벽 · 청록 처마 · 돌 받침 · 기둥 둘(금 구슬) · 액자 두께(테 옆면): 한 덩어리
  const P = [part(T, new T.BoxGeometry(FW.W + 0.16, FW.PL, FW.T + 0.14), 0x9d968a, M4(T, 0, FW.PL / 2, 0)), part(T, new T.BoxGeometry(FW.W, FW.H - FW.PL, FW.T), 0xf1ece1, M4(T, 0, FW.PL + (FW.H - FW.PL) / 2, 0)),
    part(T, new T.BoxGeometry(FW.W + 0.22, 0.1, FW.T + 0.16), 0x2f7d76, M4(T, 0, FW.H + 0.05, 0)), part(T, new T.BoxGeometry(FW.W + 0.28, 0.04, FW.T + 0.22), 0xe8e2d4, M4(T, 0, FW.H + 0.12, 0))];
  for (const sx of [-1, 1]) { P.push(part(T, new T.BoxGeometry(0.18, FW.H - FW.PL, FW.T + 0.08), 0xe7e1d5, M4(T, sx * (FW.W / 2 - 0.09), FW.PL + (FW.H - FW.PL) / 2, 0))); P.push(part(T, new T.SphereGeometry(0.075, 12, 8), 0xc9a24a, M4(T, sx * (FW.W / 2 - 0.09), FW.H + 0.22, 0))); }
  for (const [x, y, w, h] of FSLOT) P.push(part(T, new T.BoxGeometry(w, h, 0.04), 0x8a6a35, M4(T, x, y, FW.T / 2 + 0.02)));
  const wall = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, emissive: 0x2a2722, emissiveIntensity: 0.55 })); wall.name = 'sg-lm-frames-wall'; G.add(wall);
  // 벽을 비추는 은은한 빛(액자 뒤, 액자 판이 가림)
  const glowM = new T.MeshBasicMaterial({ map: radialTex(T, '255,226,170', 0.6, 0.25), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.45 });
  const glow = noPick(new T.Mesh(new T.PlaneGeometry(FW.W - 0.36, FW.H - FW.PL), glowM)); glow.position.set(0, FW.PL + (FW.H - FW.PL) / 2, FW.T / 2 + 0.008); G.add(glow);
  // 액자 그림: 자리마다 한 칸(칸 비율 = 액자 비율), 판 10장 한 덩어리
  const rect = FSLOT.map(([, , w, h], k) => { const cx = (k % 5) * FA.cw, cy = Math.floor(k / 5) * FA.ch, a = w / h; let rw = FA.cw - 10, rh = rw / a; if (rh > FA.ch - 10) { rh = FA.ch - 10; rw = rh * a; } return [cx + (FA.cw - rw) / 2, cy + (FA.ch - rh) / 2, rw, rh]; });
  const tex = canvasTex(T, FA.W, FA.H, (g) => { g.fillStyle = '#8a6a35'; g.fillRect(0, 0, FA.W, FA.H); });
  const frames = new T.Mesh(quads(T, FSLOT.map(([x, y, w, h], k) => ({ c: [x, y, FW.T / 2 + 0.042], r: [1, 0, 0], u: [0, 1, 0], w, h, uv: cellUV(FA.W, FA.H, rect[k]) }))), new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.42, roughness: 0.6 }));
  frames.name = 'sg-lm-frames-art'; G.add(frames);
  const rec = record('psw-t7-lm-frames', FMINE.length), day = daily('psw-t7-lm-frames-day');
  function paint() { // j 번째로 건 액자는 늘 FMINE[j % 6] 자리(다시 열어도 같은 자리)
    const g = tex.image.getContext('2d'), st = rec.st, own = new Map(st.list.map((r, i) => [FMINE[(st.n - st.list.length + i) % FMINE.length], r.name]));
    rect.forEach((r, k) => (own.has(k) ? frameMine(g, ...r, own.get(k)) : frameArt(g, ...r, k)));
    tex.needsUpdate = true;
  }
  paint();
  let flash = 0;
  const onPick = tapper('frames', async () => {
    const li = L(), last = lastOf(rec.st);
    if (day.n >= 1 && last) { say(fill(pickLang(TXT.frames.limit, li), { name: last.name })); flash = 1; return; }
    const name = await askText(ask, pickLang(TXT.frames.ask, li), last ? last.name : '', 12); if (!name) return;
    const old = rec.add({ t: Date.now(), name }); day.add(); paint(); flash = 1; sfx('clack');
    say(fill(pickLang(rec.st.n === 1 ? TXT.frames.first : TXT.frames.more, li), { name }) + (old ? fill(pickLang(TXT.frames.swap, li), { old: old.name }) : ''));
    if (onDone) onDone({ kind: 'frames', n: rec.st.n });
  });
  return {
    group: G, pick: { mesh: G, kind: 'frames', onPick }, count: () => rec.st.list.length,
    update(t, dt) { if (flash > 0) { flash = Math.max(0, flash - (dt || 0.016) * 0.7); glowM.opacity = 0.45 + flash * 0.5; } },
  };
}

// ---------- 2) 종이배 선착장 (클락 키 강변) ----------
const BB = { X: 3.4, Z: 1.7, H: 0.4, R: 0.16, WY: 0.32, L: 0.6, HH: 0.13 }; // 돌 물받이: 바깥 가로 · 세로 · 높이 · 테 두께 · 물 높이, 종이배 길이 · 뱃전 높이
const BSLOT = [[-1.08, 0.3, 0.08], [-0.36, 0.3, -0.05], [0.36, 0.3, 0.1], [1.08, 0.3, -0.07], [-0.72, -0.32, 0.06], [0, -0.32, -0.09], [0.72, -0.32, 0.04]]; // [x, z, 돌림] 앞 줄(사람 쪽) 4 · 뒤 줄 3
const BMINE = [1, 2, 0, 3, 5, 4, 6]; // 내 배 자리 차례(앞 줄 가운데부터): 일주일 = 최대 7척
const PAPER = ['#fbf8f0', '#dcebf7', '#f8efc8', '#dcf1e4', '#e9e1f5', '#f5eee2']; // 흰 · 하늘 · 노랑 · 민트 · 연보라 · 크림(빨강 없음)
const BA = { W: 512, H: 512, cw: 256, ch: 64 }; // 종이 그림(칸 2 × 8): 0~3 남들 배, 4~10 내 배
const bCell = (k) => [(k % 2) * BA.cw, Math.floor(k / 2) * BA.ch, BA.cw, BA.ch];
// 종이배 한 척(뱃머리 +x, 물선 y 0): 양옆 뱃전(이름 칸) · 가운데 세모 돛 · 윗면. [x, y, z] 와 uv (세모 단위)
function boatTris(uv) {
  const a = BB.L / 2, b = BB.L * 0.27, w = 0.075, top = BB.HH, tip = BB.HH * 1.08, m = BB.L * 0.17, wm = 0.11, P = [], U = [];
  const su = (x, y, sd) => [uv[0] + ((sd > 0 ? x + a : a - x) / BB.L) * (uv[2] - uv[0]), uv[1] + (y / tip) * (uv[3] - uv[1])]; // 뒤쪽 뱃전도 글씨가 바로 읽히게 좌우를 뒤집음
  const plain = [uv[0] + 0.02 * (uv[2] - uv[0]), uv[1] + 0.5 * (uv[3] - uv[1])];
  const tri = (p, q, r, sd = 0) => { for (const v of [p, q, r]) { P.push(...v); U.push(...(sd ? su(v[0], v[1], sd) : plain)); } };
  for (const sd of [1, -1]) {
    const Tb = [-a, tip, 0], B1 = [-b, 0, sd * w], B2 = [b, 0, sd * w], Tf = [a, tip, 0], M2 = [m, top, sd * wm], M1 = [-m, top, sd * wm];
    const f = (p, q, r) => (sd > 0 ? tri(p, q, r, sd) : tri(p, r, q, sd));
    f(Tb, B1, M1); f(B1, B2, M1); f(B2, M2, M1); f(B2, Tf, M2);
  }
  const s0 = [-m * 0.9, top, 0], s1 = [m * 0.9, top, 0], s2 = [0, top + BB.L * 0.28, 0]; tri(s0, s1, s2); tri(s0, s2, s1); // 가운데 세모(양면)
  const c = top - 0.004, Tb = [-a, tip - 0.006, 0], Tf = [a, tip - 0.006, 0], A1 = [-m, c, wm], A2 = [m, c, wm], C1 = [-m, c, -wm], C2 = [m, c, -wm];
  for (const [p, q, r] of [[Tb, A1, C1], [A1, A2, C2], [A1, C2, C1], [A2, Tf, C2]]) { tri(p, q, r); tri(p, r, q); } // 윗면(양면)
  return { P, U };
}
function boatCell(g, k, paper, name) {
  const [x, y, w, h] = bCell(k);
  g.fillStyle = paper; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(120,110,95,.16)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 36, y + h); g.lineTo(x + w / 2, y + 3); g.lineTo(x + w - 36, y + h); g.stroke(); // 접은 자국
  if (name) { g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, name, w * 0.6, 34, 14); g.fillText(name, x + w / 2, y + h * 0.56); }
  else pawPrint(g, x + w / 2, y + h * 0.56, 16, 'rgba(140,120,95,.32)');
}
function rippleTex(T) {
  const t = canvasTex(T, 256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a6577'); gr.addColorStop(1, '#1d4f60'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(29); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 30; g.strokeStyle = `rgba(190,232,244,${0.08 + r() * 0.22})`; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2 - r() * 3, x + l, y); g.stroke(); }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2.2, 1.1); return t;
}
function createBoatLanding(c) {
  const { T, parent, s, say, L, ask, onDone } = c, LIFE = 7 * 86400e3;
  const G = new T.Group(); G.name = 'sg-lm-boats'; G.position.set(s.x, c.surfaceAt(s.x, s.z), s.z); G.rotation.y = s.ry + PI; parent.add(G);
  const V = (x, y, z) => new T.Vector3(x, y, z), X2 = BB.X / 2, Z2 = BB.Z / 2, P = [];
  // 돌 물받이(테 넷 · 갓돌) + 사람 쪽 나무 선착장(널 셋 · 다리) + 말뚝 · 고리 + 배를 맨 줄 + 등 기둥 둘: 한 덩어리
  for (const sz of [-1, 1]) P.push(part(T, new T.BoxGeometry(BB.X, BB.H, BB.R), 0xa8a196, M4(T, 0, BB.H / 2, sz * (Z2 - BB.R / 2))));
  for (const sx of [-1, 1]) { P.push(part(T, new T.BoxGeometry(BB.R, BB.H, BB.Z - 2 * BB.R), 0xa8a196, M4(T, sx * (X2 - BB.R / 2), BB.H / 2, 0))); P.push(part(T, new T.BoxGeometry(BB.R + 0.06, 0.05, BB.Z + 0.06), 0xd2cbbd, M4(T, sx * (X2 - BB.R / 2), BB.H + 0.025, 0))); }
  P.push(part(T, new T.BoxGeometry(BB.X + 0.06, 0.05, BB.R + 0.06), 0xd2cbbd, M4(T, 0, BB.H + 0.025, -(Z2 - BB.R / 2))));
  for (const [k, z] of [[0, 0.71], [1, 0.87], [2, 1.03]]) P.push(part(T, new T.BoxGeometry(BB.X + 0.1, 0.05, 0.15), k % 2 ? 0x8a5f3c : 0x7a5233, M4(T, 0, BB.H + 0.055, z)));
  for (const x of [-1.5, 0, 1.5]) P.push(part(T, new T.BoxGeometry(0.08, BB.H + 0.03, 0.08), 0x5a3d26, M4(T, x, (BB.H + 0.03) / 2, 1.06)));
  const knots = [];
  BSLOT.forEach(([sx, sz, yaw], j) => {
    const bow = V(sx + (BB.L / 2) * Math.cos(yaw), BB.WY - 0.02 + BB.HH, sz - (BB.L / 2) * Math.sin(yaw)), front = sz > 0;
    const post = front ? V(sx + 0.3, 0.76, 0.84) : V(sx + 0.3, 0.55, -(Z2 - BB.R / 2));
    P.push(part(T, new T.CylinderGeometry(0.035, 0.04, front ? 0.34 : 0.16, 8), 0x4a3020, M4(T, post.x, front ? 0.62 : 0.5, post.z)));
    P.push(part(T, new T.TorusGeometry(0.045, 0.01, 5, 12), 0xd9cfb8, M4(T, post.x, post.y - 0.04, post.z, PI / 2)));
    const mid = bow.clone().lerp(post, 0.5); mid.y -= 0.05; P.push(rod(T, bow, mid, 0.005, 0xd9cfb8), rod(T, mid, post, 0.005, 0xd9cfb8)); // 뱃머리 → 말뚝(떠나지 않게 매어 둠)
    knots.push(j);
  });
  for (const sx of [-1, 1]) { P.push(rod(T, V(sx * 1.92, 0, 0.95), V(sx * 1.92, 1.16, 0.95), 0.035, 0x2c2a28)); P.push(part(T, new T.BoxGeometry(0.13, 0.13, 0.13), 0xf6e3b4, M4(T, sx * 1.92, 1.22, 0.95))); P.push(part(T, new T.ConeGeometry(0.11, 0.08, 4), 0x2c2a28, M4(T, sx * 1.92, 1.32, 0.95, 0, PI / 4))); }
  const frame = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, emissive: 0x1c1915, emissiveIntensity: 0.6 })); frame.name = 'sg-lm-boats-landing'; G.add(frame);
  const lampTex = radialTex(T, '255,214,150', 0.95, 0.4), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute([-1.92, 1.22, 0.95, 1.92, 1.22, 0.95], 3));
  G.add(noPick(new T.Points(lg, new T.PointsMaterial({ size: 0.75, map: lampTex, color: 0xffe2b0, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))));
  // 물(잔물결이 천천히 흐름 = 강물)
  const rip = rippleTex(T), water = new T.Mesh(new T.PlaneGeometry(BB.X - 2 * BB.R + 0.02, BB.Z - 2 * BB.R + 0.02), new T.MeshStandardMaterial({ map: rip, roughness: 0.2, metalness: 0.1, emissive: 0xffffff, emissiveMap: rip, emissiveIntensity: 0.3 }));
  water.rotation.x = -PI / 2; water.position.y = BB.WY; water.name = 'sg-lm-boats-water'; G.add(water);
  // 종이배 7척: 한 덩어리(칸 그림 한 장), 배마다 따로 출렁임(꼭짓점을 매 프레임 옮김)
  const tex = canvasTex(T, BA.W, BA.H, (g) => { for (let k = 0; k < 4; k++) boatCell(g, k, PAPER[k], ''); });
  const boatsM = new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.4, roughness: 0.85, side: T.DoubleSide });
  let boats = null, base = null, who = null;
  const rec = record('psw-t7-lm-boats', BMINE.length), day = daily('psw-t7-lm-boats-day');
  const alive = () => rec.st.list.filter((r) => Date.now() - r.t < LIFE);
  function build() {
    const g = tex.image.getContext('2d'), own = alive().slice(-BMINE.length).reverse(), cell = BSLOT.map((_, j) => j % 4); // 가장 최근 배가 앞 줄 가운데
    own.forEach((r, i) => { cell[BMINE[i]] = 4 + i; boatCell(g, 4 + i, PAPER[(r.c || 0) % PAPER.length], r.name); }); tex.needsUpdate = true;
    const Pp = [], Uu = [], Ww = [];
    BSLOT.forEach(([sx, sz, yaw], j) => { const b = boatTris(cellUV(BA.W, BA.H, bCell(cell[j]))), co = Math.cos(yaw), si = Math.sin(yaw); for (let i = 0; i < b.P.length; i += 3) { const x = b.P[i], y = b.P[i + 1], z = b.P[i + 2]; Pp.push(sx + x * co + z * si, BB.WY - 0.02 + y, sz - x * si + z * co); Ww.push(j); } Uu.push(...b.U); });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(Pp, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(Uu, 2)); geo.computeVertexNormals(); geo.computeBoundingSphere();
    if (boats) { boats.geometry.dispose(); boats.geometry = geo; } else { boats = new T.Mesh(geo, boatsM); boats.name = 'sg-lm-boats-paper'; G.add(boats); }
    base = Float32Array.from(Pp); who = Ww;
  }
  build();
  const ringM = new T.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const ring = noPick(new T.Mesh(new T.RingGeometry(0.2, 0.25, 36), ringM)); ring.rotation.x = -PI / 2; ring.visible = false; G.add(ring);
  let ringT = -1, clock = 0;
  const onPick = tapper('boats', async () => {
    const li = L(), last = lastOf(rec.st);
    if (day.n >= 1 && last) { say(fill(pickLang(TXT.boats.limit, li), { name: last.name })); return; }
    const name = await askText(ask, pickLang(TXT.boats.ask, li), last ? last.name : '', 12); if (!name) return;
    rec.add({ t: Date.now(), name, c: rec.st.n % PAPER.length }); day.add(); build(); sfx('plop');
    const [sx, sz] = BSLOT[BMINE[0]]; ring.position.set(sx, BB.WY + 0.012, sz); ringT = clock;
    say(fill(pickLang(rec.st.n === 1 ? TXT.boats.first : TXT.boats.more, li), { name }));
    if (onDone) onDone({ kind: 'boats', n: rec.st.n });
  });
  const ph = BSLOT.map((_, j) => j * 1.7 + 0.4);
  return {
    group: G, pick: { mesh: G, kind: 'boats', onPick }, count: () => alive().length,
    update(t) {
      clock = t; rip.offset.x = (t * 0.018) % 1; // 물결이 한쪽으로 천천히 흐름
      const pos = boats.geometry.attributes.position, a = pos.array, dy = ph.map((p) => Math.sin(t * 1.25 + p) * 0.01), dx = ph.map((p) => Math.sin(t * 0.6 + p * 1.7) * 0.012);
      for (let i = 0, v = 0; i < a.length; i += 3, v++) { const j = who[v]; a[i] = base[i] + dx[j]; a[i + 1] = base[i + 1] + dy[j]; }
      pos.needsUpdate = true;
      if (ringT >= 0) { const k = (t - ringT) / 1.6; if (k > 1) { ringT = -1; ring.visible = false; } else { ring.visible = true; ring.scale.setScalar(1 + k * 3); ringM.opacity = 0.6 * (1 - k); } }
    },
  };
}

// ---------- 3) 다리 불빛 메시지 (이중나선 다리) ----------
function tickerPaint(g, w, h, name, panel) { // 흐르는 빛 글씨: 이름은 흰빛(빨강 금지), 이름이 없으면 작은 빛 점만
  if (panel) { g.fillStyle = '#0b1430'; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,214,150,.95)';
  if (name) {
    const reps = panel ? [w / 2] : [w * 0.25, w * 0.75]; fitText(g, name, (w / reps.length) * 0.82, Math.round(h * 0.62), Math.round(h * 0.3));
    g.shadowBlur = panel ? 10 : 18; g.fillStyle = '#fff6e2'; for (const cx of reps) g.fillText(name, cx, h / 2 + 3);
    g.fillStyle = '#ffe6ad'; g.shadowBlur = 8; for (const cx of panel ? [0, w] : [0, w / 2, w]) star(g, cx, h / 2, h * 0.13);
  } else { g.shadowBlur = 6; g.fillStyle = 'rgba(255,240,214,.55)'; for (let i = 0; i < 16; i++) { const cx = ((i + 0.5) * w) / 16; if (i % 4 === 1) star(g, cx, h / 2, h * 0.09); else { g.beginPath(); g.arc(cx, h / 2, h * 0.035, 0, 7); g.fill(); } } }
  g.shadowBlur = 0;
}
function createHelixMessage(c) {
  const { T, parent, s, say, L, ask, onDone, bridge } = c, LIFE = 86400e3;
  const G = new T.Group(); G.name = 'sg-lm-helix'; G.position.set(s.x, c.surfaceAt(s.x, s.z), s.z); G.rotation.y = s.ry + PI; parent.add(G); // 앞면(+z) = 사람 쪽, -z = 다리 쪽
  const TILT = 0.62, P = [part(T, new T.CylinderGeometry(0.36, 0.4, 0.06, 28), 0x8f99a3, M4(T, 0, 0.03, 0)), part(T, new T.BoxGeometry(0.22, 0.86, 0.16), 0xe8edf1, M4(T, 0, 0.49, 0.05)),
    part(T, new T.BoxGeometry(0.62, 0.05, 0.4), 0xdfe5ea, M4(T, 0, 0.95, 0.08, TILT)), part(T, new T.BoxGeometry(0.56, 0.012, 0.34), 0x101a33, M4(T, 0, 0.95 + 0.03 * Math.cos(TILT), 0.08 + 0.03 * Math.sin(TILT), TILT))];
  // 작은 이중나선 조형(콘솔 뒤): 흰 강관 두 가닥이 서로 감김 + 받침 · 꼭지
  const HZ = -0.42, HR = 0.16, led = [];
  for (const k of [0, 1]) {
    const pts = []; for (let i = 0; i <= 48; i++) { const u = i / 48, a = u * PI * 2 * 2.2 + k * PI; pts.push(new T.Vector3(Math.cos(a) * HR, 0.12 + u * 1.85, HZ + Math.sin(a) * HR)); if (i % 2 === 0) led.push(pts[i].x * 1.18, pts[i].y, HZ + (pts[i].z - HZ) * 1.18, u); }
    P.push(part(T, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 72, 0.018, 6), 0xf0f4f8));
  }
  P.push(part(T, new T.CylinderGeometry(0.22, 0.25, 0.1, 20), 0x8f99a3, M4(T, 0, 0.05, HZ)), part(T, new T.SphereGeometry(0.05, 12, 8), 0xe9eef3, M4(T, 0, 2.02, HZ)));
  const body = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.35, emissive: 0x1e2228, emissiveIntensity: 0.6 })); body.name = 'sg-lm-helix-console'; G.add(body);
  // 나선을 타고 오르는 빛 점(흰빛 · 얼음빛 · 연보라, 빨강 없음)
  const NL = led.length / 4, lp = [], lu = [], lc = new Float32Array(NL * 3), base = [[1, 0.95, 0.86], [0.86, 0.92, 1], [0.94, 0.89, 1]];
  for (let i = 0; i < NL; i++) { lp.push(led[i * 4], led[i * 4 + 1], led[i * 4 + 2]); lu.push(led[i * 4 + 3]); }
  const lgeo = new T.BufferGeometry(); lgeo.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lgeo.setAttribute('color', new T.BufferAttribute(lc, 3));
  const leds = noPick(new T.Points(lgeo, new T.PointsMaterial({ size: 0.09, map: radialTex(T, '255,255,255', 1, 0.5), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))); G.add(leds);
  // 콘솔 화면: 이름이 흐르는 띠
  const ptex = canvasTex(T, 512, 128, (g, w, h) => tickerPaint(g, w, h, '', true)); ptex.wrapS = T.RepeatWrapping; ptex.repeat.x = 1.2;
  const panel = new T.Mesh(new T.PlaneGeometry(0.5, 0.125), new T.MeshBasicMaterial({ map: ptex })); panel.rotation.x = TILT - PI / 2;
  panel.position.set(0, 0.95 + 0.037 * Math.cos(TILT), 0.08 + 0.037 * Math.sin(TILT)); panel.name = 'sg-lm-helix-panel'; G.add(panel);
  // 다리 난간 빛 글씨 띠: 콘솔 쪽 난간 바깥, 갑판 높이(surfaceAt)를 따라 휨. 누르기에서 뺌
  let rtex = null, ribbon = null;
  if (bridge) {
    const sd = s.z > bridge.z ? 1 : -1, z = bridge.z + sd * (bridge.w / 2 - 0.07), xa = bridge.x0 + 0.4, xb = bridge.x1 - 0.4, len = xb - xa, N = 48, Pp = [], Uu = [], I = [];
    for (let i = 0; i <= N; i++) { const x = xa + (len * i) / N, d = c.surfaceAt(x, bridge.z), u = sd > 0 ? i / N : 1 - i / N; Pp.push(x, d + 0.2, z, x, d + 0.8, z); Uu.push(u, 0, u, 1); if (i < N) { const k = i * 2; if (sd > 0) I.push(k, k + 2, k + 3, k, k + 3, k + 1); else I.push(k, k + 3, k + 2, k, k + 1, k + 3); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(Pp, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(Uu, 2)); geo.setIndex(I); geo.computeBoundingSphere();
    rtex = canvasTex(T, 2048, 128, (g, w, h) => tickerPaint(g, w, h, '', false)); rtex.wrapS = T.RepeatWrapping; rtex.repeat.x = len / ((2048 / 128) * 0.6); // 글자 비율 그대로(띠 높이 0.6m = 128px)
    ribbon = noPick(new T.Mesh(geo, new T.MeshBasicMaterial({ map: rtex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.85 }))); ribbon.name = 'sg-lm-helix-ribbon'; parent.add(ribbon);
  }
  const rec = record('psw-t7-lm-helix', 3), day = daily('psw-t7-lm-helix-day');
  const active = () => { const r = lastOf(rec.st); return r && Date.now() - r.t < LIFE ? r : null; };
  let shown, boost = 0, nextCheck = 0;
  function paint() { const r = active(), nm = r ? r.name : ''; if (nm === shown) return; shown = nm; tickerPaint(ptex.image.getContext('2d'), 512, 128, nm, true); ptex.needsUpdate = true; if (rtex) { tickerPaint(rtex.image.getContext('2d'), 2048, 128, nm, false); rtex.needsUpdate = true; } }
  paint();
  const onPick = tapper('helix', async () => {
    const li = L(), cur = active(), last = lastOf(rec.st);
    if (day.n >= 1 && cur) { say(fill(pickLang(TXT.helix.limit, li), { name: cur.name })); boost = 1; return; }
    const name = await askText(ask, pickLang(TXT.helix.ask, li), last ? last.name : '', 12); if (!name) return;
    rec.add({ t: Date.now(), name }); day.add(); paint(); boost = 1; sfx('bell', { f0: 660, vol: 0.05, long: 2.5 });
    say(fill(pickLang(rec.st.n === 1 ? TXT.helix.first : TXT.helix.more, li), { name }));
    if (onDone) onDone({ kind: 'helix', n: rec.st.n });
  });
  let ledT = -1;
  return {
    group: G, pick: { mesh: G, kind: 'helix', onPick }, active, ribbon,
    update(t, dt = 0.016) {
      ptex.offset.x = (t * 0.09) % 1; if (rtex) rtex.offset.x = (t * 0.045) % 1; // 오른쪽에서 왼쪽으로 흐름
      if (boost > 0) boost = Math.max(0, boost - dt * 0.35);
      if (t > nextCheck) { nextCheck = t + 20; paint(); } // 내일 이맘때가 지나면 이름이 빠짐
      if (t - ledT < 0.05) return; ledT = t;
      for (let i = 0; i < NL; i++) { const q = Math.cos(PI * 2 * (lu[i] * 3 - t * 0.35)), k = Math.min(1, 0.3 + 0.7 * Math.max(0, q) ** 4 + boost * 0.5), b = base[i % 3]; lc[i * 3] = b[0] * k; lc[i * 3 + 1] = b[1] * k; lc[i * 3 + 2] = b[2] * k; }
      lgeo.attributes.color.needsUpdate = true;
    },
  };
}

// ---------- 4) 별 찾는 망원경 (센토사 · 케이블카) ----------
const SC = { PY: 1.2, D: 64, LH: 2.2 }; // 망원경 회전축 높이, 별까지 거리, 하늘 이름표 높이(m)
const LA = { W: 512, H: 512, ch: 64 }; // 하늘 이름표 그림(한 줄씩 8칸)
const skyPos = (a, e, d = SC.D) => [Math.sin(a) * Math.cos(e) * d, SC.PY + Math.sin(e) * d, -Math.cos(a) * Math.cos(e) * d]; // a = 망원경 정면(-z)에서 옆으로, e = 올려본 각
function createStarScope(c) {
  const { T, parent, s, say, L, ask, onDone } = c;
  const G = new T.Group(); G.name = 'sg-lm-scope'; G.position.set(s.x, c.surfaceAt(s.x, s.z), s.z); G.rotation.y = s.ry + PI; parent.add(G); // -z = 센토사 쪽 하늘, +z = 사람 쪽
  const NAVY = 0x23364a, BRASS = 0xb8923f, std = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.45, emissive: 0x1c1c1a, emissiveIntensity: 0.6 });
  const stand = new T.Mesh(merge(T, [part(T, new T.CylinderGeometry(0.3, 0.36, 0.08, 20), NAVY, M4(T, 0, 0.04, 0)), part(T, new T.CylinderGeometry(0.06, 0.085, 1.02, 14), NAVY, M4(T, 0, 0.59, 0)),
    part(T, new T.CylinderGeometry(0.09, 0.09, 0.05, 14), BRASS, M4(T, 0, 1.08, 0)), part(T, new T.BoxGeometry(0.03, 0.16, 0.05), BRASS, M4(T, -0.105, 1.18, 0)), part(T, new T.BoxGeometry(0.03, 0.16, 0.05), BRASS, M4(T, 0.105, 1.18, 0))]), std());
  stand.name = 'sg-lm-scope-stand'; G.add(stand);
  const piv = new T.Object3D(); piv.position.y = SC.PY; piv.rotation.order = 'YXZ'; G.add(piv);
  const tube = new T.Mesh(merge(T, [part(T, new T.CylinderGeometry(0.075, 0.09, 0.78, 18), NAVY, M4(T, 0, 0, -0.09, PI / 2)), part(T, new T.CylinderGeometry(0.095, 0.095, 0.05, 18), BRASS, M4(T, 0, 0, -0.47, PI / 2)),
    part(T, new T.CylinderGeometry(0.08, 0.08, 0.04, 18), BRASS, M4(T, 0, 0, 0.12, PI / 2)), part(T, new T.CylinderGeometry(0.03, 0.035, 0.14, 12), BRASS, M4(T, 0, 0, 0.36, PI / 2)), part(T, new T.CircleGeometry(0.078, 18), 0x15283a, M4(T, 0, 0, -0.496, 0, PI))]), std());
  tube.name = 'sg-lm-scope-tube'; piv.add(tube);
  // 받침 앞 놋쇠 명패: 오늘(가장 최근) 별 이름을 먹색으로
  const plTex = canvasTex(T, 256, 96, () => {}), plate = new T.Mesh(new T.PlaneGeometry(0.22, 0.0825), new T.MeshStandardMaterial({ map: plTex, roughness: 0.4, metalness: 0.3, emissive: 0xffffff, emissiveMap: plTex, emissiveIntensity: 0.25 }));
  plate.position.set(0, 0.86, 0.088); plate.rotation.x = -0.12; plate.name = 'sg-lm-scope-plate'; G.add(plate);
  const paintPlate = (nm) => { const g = plTex.image.getContext('2d'), w = 256, h = 96, gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e2c27a'); gr.addColorStop(1, '#a9843c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(70,50,20,.6)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = INK; star(g, 34, h / 2, 14);
    if (nm) { g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, nm, w - 84, 34, 14); g.fillText(nm, w / 2 + 16, h / 2 + 2); } else pawPrint(g, w / 2 + 16, h / 2, 22, 'rgba(43,38,34,.55)');
    plTex.needsUpdate = true; };
  // 하늘: 장식 별(희미, 반짝임) + 내 별(밝음) + 내 별 이름표(흰빛) + 찾을 때 둘레 빛 고리
  const starTex = radialTex(T, '255,255,255', 1, 0.42), rs = rng(53), AMB = [];
  for (let i = 0; i < 26; i++) AMB.push(skyPos((rs() - 0.5) * 1.2, 0.32 + rs() * 0.46, SC.D * (1 + rs() * 0.15)));
  const ac = new Float32Array(AMB.length * 3), ag = new T.BufferGeometry(); ag.setAttribute('position', new T.Float32BufferAttribute(AMB.flat(), 3)); ag.setAttribute('color', new T.BufferAttribute(ac, 3));
  const sky = (geo, size) => { const p = noPick(new T.Points(geo, new T.PointsMaterial({ size, map: starTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))); p.frustumCulled = false; G.add(p); return p; };
  sky(ag, 1.3);
  const og = new T.BufferGeometry(), own = sky(og, 3.2);
  const ltex = canvasTex(T, LA.W, LA.H, () => {}), labels = noPick(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: ltex, transparent: true, depthWrite: false, fog: false })));
  labels.frustumCulled = false; G.add(labels);
  const ringM = new T.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide });
  const ring = noPick(new T.Mesh(new T.RingGeometry(1.5, 1.85, 48), ringM)); ring.visible = false; G.add(ring);
  const rec = record('psw-t7-lm-scope', 7), day = daily('psw-t7-lm-scope-day'), EYE = new T.Vector3(0, SC.PY + 0.4, 2.5);
  function build() {
    const list = rec.st.list, g = ltex.image.getContext('2d'), pos = [], col = [], Q = [], up = new T.Vector3(0, 1, 0);
    g.clearRect(0, 0, LA.W, LA.H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,220,160,.9)'; g.shadowBlur = 12; g.fillStyle = '#fff4dc'; // 밤하늘 이름은 흰빛(먹색은 하늘에서 안 보임, 빨강 없음)
    list.forEach((r, i) => {
      const p = skyPos(r.a, r.e); pos.push(...p); col.push(1, 0.95, 0.82);
      fitText(g, r.name, LA.W - 40, 44, 18); g.fillText(r.name, LA.W / 2, i * LA.ch + LA.ch / 2 + 2);
      const cpos = new T.Vector3(p[0], p[1] - 2.6, p[2]), n = EYE.clone().sub(cpos).normalize(), rr = new T.Vector3().crossVectors(up, n).normalize(), uu = new T.Vector3().crossVectors(n, rr);
      Q.push({ c: cpos.toArray(), r: rr.toArray(), u: uu.toArray(), w: SC.LH * (LA.W / LA.ch), h: SC.LH, uv: cellUV(LA.W, LA.H, [0, i * LA.ch, LA.W, LA.ch]) });
    });
    g.shadowBlur = 0; ltex.needsUpdate = true;
    og.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); og.setAttribute('color', new T.Float32BufferAttribute(col, 3)); og.computeBoundingSphere();
    labels.geometry.dispose(); labels.geometry = Q.length ? quads(T, Q) : new T.BufferGeometry();
    const last = lastOf(rec.st); paintPlate(last ? last.name : '');
  }
  build();
  let aim = { y: 0, x: 0.21 }, ringT = -1, ringAt = null, clock = 0, twT = -1;
  const look = (r) => { if (!r) return; aim = { y: -r.a, x: r.e }; ringAt = r; ringT = clock; }; // 망원경이 별을 가리키고 별 둘레에 빛 고리
  const last0 = lastOf(rec.st); if (last0) { aim = { y: -last0.a, x: last0.e }; piv.rotation.set(aim.x, aim.y, 0); } else piv.rotation.set(aim.x, 0, 0);
  function newStar(seed) { // 다른 내 별 · 이름표와 겹치지 않는 자리(센토사 쪽 하늘, 20~40도 위)
    const r = rng(seed), list = rec.st.list; let best = null;
    for (let k = 0; k < 30; k++) { const a = (r() - 0.5) * 1.0, e = 0.34 + r() * 0.36; best = { a, e }; if (list.every((q) => Math.abs(q.a - a) > 0.2 || Math.abs(q.e - e) > 0.09)) break; }
    return best;
  }
  const onPick = tapper('scope', async () => {
    const li = L(), last = lastOf(rec.st);
    if (day.n >= 1 && last) { look(last); say(fill(pickLang(TXT.scope.limit, li), { name: last.name })); return; }
    const name = await askText(ask, pickLang(TXT.scope.ask, li), last ? last.name : '', 12); if (!name) return;
    const t0 = Date.now(), at = newStar(t0 % 2147483647); rec.add({ t: t0, name, ...at }); day.add(); build(); look(lastOf(rec.st)); sfx('bell', { f0: 880, vol: 0.04, long: 2 });
    say(fill(pickLang(rec.st.n === 1 ? TXT.scope.first : TXT.scope.more, li), { name }));
    if (onDone) onDone({ kind: 'scope', n: rec.st.n });
  });
  return {
    group: G, pick: { mesh: G, kind: 'scope', onPick }, count: () => rec.st.list.length,
    update(t, dt = 0.016) {
      clock = t; const k = Math.min(1, dt * 2.5);
      piv.rotation.y += (aim.y - piv.rotation.y) * k; piv.rotation.x += (aim.x - piv.rotation.x) * k;
      if (ringT >= 0 && ringAt) { const q = (t - ringT) / 2.2; if (q > 1) { ringT = -1; ring.visible = false; } else { const p = skyPos(ringAt.a, ringAt.e); ring.visible = true; ring.position.set(p[0], p[1], p[2]); ring.lookAt(EYE.clone().applyMatrix4(G.matrixWorld)); ring.scale.setScalar(0.6 + q * 1.2); ringM.opacity = 0.8 * Math.sin(PI * q); } }
      if (t - twT < 0.1) return; twT = t; // 장식 별 반짝임
      for (let i = 0; i < AMB.length; i++) { const b = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.37) + i * 1.9)); ac[i * 3] = b; ac[i * 3 + 1] = b * (i % 3 ? 0.97 : 0.9); ac[i * 3 + 2] = b * (i % 3 ? 0.9 : 1); }
      ag.attributes.color.needsUpdate = true;
    },
  };
}

// ---------- 묶음 ----------
export function createSingaporeLandmarkExperiences(o) {
  const { T, parent, blocked = null, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, player = null, onDone = null, bridge = null, spots = {} } = o;
  const SP = {}; for (const k of Object.keys(SG_LM_EXP_SPOTS)) SP[k] = pickSpot({ ...SG_LM_EXP_SPOTS[k], ...spots[k] }, blocked, surfaceAt);
  const group = new T.Group(); group.name = 'sg-lm-exp'; group.userData.spots = SP; parent.add(group); // userData.spots: 어느 자리를 썼는지(main · alt)
  const base = { T, parent: group, surfaceAt, say: (s) => s && notify(s), L: langFn(langIdx), ask, onDone };
  const parts = { frames: createFrameWall({ ...base, s: SP.frames }), boats: createBoatLanding({ ...base, s: SP.boats }), helix: createHelixMessage({ ...base, s: SP.helix, bridge }), scope: createStarScope({ ...base, s: SP.scope }) };
  const blocks = sgLmExpBlocks(SP), VIS = 160;
  let visT = -1;
  return {
    group, spots: SP, blocks, parts,
    blocked: (x, z, r = 0) => blocks.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + r),
    update(t, dt) {
      if (player && !(t - visT < 0.5)) { visT = t; for (const k in parts) { const v = Math.hypot(player.x - SP[k].x, player.z - SP[k].z) < VIS, p = parts[k]; p.group.visible = v; if (p.ribbon) p.ribbon.visible = v; } } // 멀면 숨김(누르기는 14m 안이라 상관없음)
      for (const p of Object.values(parts)) if (p.group.visible) p.update(t, dt);
    },
    pickables: Object.values(parts).map((p) => p.pick),
    dispose() { parent.remove(group); disposeTree(group); },
  };
}
