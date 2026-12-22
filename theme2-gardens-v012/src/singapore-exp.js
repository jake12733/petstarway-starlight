// 테마7 싱가포르 · 체험 묶음 (2026-12-22, 김민찬 대표 지시: 추모관 사이사이에 다시 오고 싶게 만드는 체험)
// 싱가포르는 불교 · 무종교 · 기독교 · 이슬람 · 도교 · 힌두가 섞인 나라라, 종교 의식 대신 모두가 실제로 하는 세속 풍습 3가지를 옮김.
//   1. 베이 소원 구슬 (Wishing Sphere)  마리나 베이 라군 물가. 새해맞이 때 소원 구슬 수만 개를 베이에 띄우는 풍습. 하루 1개, 내일 이맘때까지 떠다님
//   2. 난초 이름 붙이기 (VIP Orchid)     난초 정원 앞 잔디. 보타닉 가든이 귀빈 이름을 새 난초에 붙이는 전통. 매일 물을 주면 일곱 번째 날 꽃 핌, 화분 셋
//   3. 중추절 등 회랑                    슈퍼트리 숲 길 양옆. 중추절에 소원 적은 등을 거는 풍습. 하루 1개, 7일 동안 걸림
// 문화 주의: 머라이언(캐릭터 · 동상 · 실루엣)과 국기는 쓰지 않음(법으로 보호). 날리기 · 태우기 · 방생 · 야생동물 먹이 주기 없음.
//   숫자 4 를 글에 보이지 않게 함, 이름은 먹색(빨간 글씨 금지), 등은 빨강 대신 흰 · 금 · 파스텔(상중에는 빨강을 피함). 모스크 · 사원 근처에는 두지 않음.
// 넣는 법 (펫스타웨이 작업창): 중국 · 일본과 같음. 싱가포르 테마는 TICKS 를 돌림(starlight-theme7-singapore.js 의 for (const f of TICKS) f(t, dt)).
//   const SX = createSingaporeExperiences({ T, parent: scene, surfaceAt, notify, langIdx, ask, petName, refreshShadow, onDone });
//   TICKS.push((t, dt) => SX.update(t, dt)); pickables.push(...SX.pickables);  // pick() 에서 맞으면 p.onPick(h) (h.object · h.instanceId 를 씀)
//   충돌: singaporeExpBlocks(spots) 의 [x, z, r] 를 circ 로 넣음 (구슬 받침 · 난초 작업대 · 등 회랑 기둥 6개).
import { createFloatLanterns, createWishRack, canvasTex, load, save, daily, today, pickLang, fill, askText, sfx, siteMuted, pawPrint, wrapLines, part, merge, rng, langFn, sayer, noPick } from './exp-kit.js?v=20261222s1';

const ellipse = (cx, cz, a, b, n) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [+(cx + Math.sin(t) * a).toFixed(2), +(cz + Math.cos(t) * b).toFixed(2)]; });
export const SG_EXP_SPOTS = {
  // 라군(물 가운데 0, -36 · 반지름 x 34 / z 26, 수면 -0.8) 물가(z -10) 바로 바깥 산책로, 광장에서 오는 큰길 바로 서쪽. 받침대 앞면은 사람 쪽
  sphere: { stand: { x: -7.14, z: -9.34, ry: -0.2618 }, waterY: -0.8,
    route: ellipse(0, -36, 24, 19, 24) }, // 분수(0, -34, 받침 반지름 약 8)와 물가 사이를 도는 길: 분수에서 17m 넘게, 물가에서 7m 넘게 떨어짐
  // 난초 정원(둥근 화단 · 유리 정자, 가운데 40, -86) 앞 잔디. 별빛 유산 박물관 문(47.96, -69.34)에서 8m. 앞면은 라군에서 오는 길 쪽
  orchid: { x: 40, z: -71.2, ry: -0.35 },
  // 슈퍼트리 숲 길(폭 4m, x 39.4~43.5)의 z 25~34 구간 양옆에 기둥(길 밖 0.4m). 끝에서 슈퍼트리 별빛 추모관 문(42.43, 44.34)까지 10m
  lanterns: { x: 41.45, z: 29.5, ry: 0 },
};
// 공용 미니맵(theme-minimap.js) extras 용. ry = 앞면이 보는 방향(0 = +z)
export const SG_EXP_MAP = [
  { id: 'sphere', icon: '✨', label: ['베이 소원 구슬', 'Bay wishing spheres', 'ベイの願いの玉', '海湾心愿球', '海灣心願球'], x: -7.14, z: -9.34, ry: -0.2618 },
  { id: 'orchid', icon: '🌺', label: ['난초 이름 붙이기', 'Name an orchid', '蘭に名前を', '给兰花取名', '給蘭花取名'], x: 40, z: -71.2, ry: -0.35 },
  { id: 'lanterns', icon: '🏮', label: ['중추절 등 회랑', 'Mid-Autumn lantern walk', '中秋の灯籠回廊', '中秋灯笼长廊', '中秋燈籠長廊'], x: 41.45, z: 29.5, ry: 0 },
];
const LW = { half: 2.45, posts: [-4.5, 0, 4.5] }; // 등 회랑: 길 가운데에서 기둥까지, 기둥 줄(z)
const toWorld = (o, lx, lz) => { const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0); return [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };
// 사람이 못 들어가게 막을 원 [x, z, 반지름]
export const singaporeExpBlocks = (sp = SG_EXP_SPOTS) => [
  [sp.sphere.stand.x, sp.sphere.stand.z, 0.7],
  [...toWorld(sp.orchid, -0.4, -0.15), 0.62], [...toWorld(sp.orchid, 0.4, -0.15), 0.62],
  ...[-1, 1].flatMap((sx) => LW.posts.map((pz) => [...toWorld(sp.lanterns, sx * LW.half, pz), 0.2])),
];

const TXT = {
  sphere: {
    ask: ['소원 구슬에 적을 아이 이름이나 짧은 말 (12자까지, 비워도 돼요)', 'Name or short wish for your sphere (up to 12 characters, optional)', '願いの玉に書く名前や短いことば(12文字まで・空欄でも大丈夫)', '写在心愿球上的名字或短语(最多12个字,可留空)', '寫在心願球上的名字或短語(最多12個字,可留空)'],
    first: ["✨ '{name}' 소원 구슬을 베이에 띄웠어요. 싱가포르에서는 새해를 맞을 때 소원을 적은 구슬 수만 개를 마리나 베이에 띄워요. 내 구슬은 내일 이맘때까지 은은하게 빛나며 떠다녀요. 내일 또 띄우러 와 주세요.", "✨ Your wishing sphere '{name}' is floating on the bay. At New Year in Singapore, tens of thousands of spheres carrying wishes float on Marina Bay. Yours will glow softly on the water until this time tomorrow. Come back tomorrow to float another.", '✨ 「{name}」の願いの玉をベイに浮かべました。シンガポールでは新年を迎えるとき、願いを書いた何万もの玉をマリーナ・ベイに浮かべます。あなたの玉は明日の今ごろまで、やさしく光りながら漂います。また明日浮かべに来てください。', '✨ 「{name}」心愿球已漂在海湾上。新加坡迎接新年时,会把写着心愿的数万颗心愿球放到滨海湾上。你的心愿球会柔柔地发光,一直漂到明天这个时候。明天再来放一颗吧。', '✨ 「{name}」心願球已漂在海灣上。新加坡迎接新年時,會把寫著心願的數萬顆心願球放到濱海灣上。你的心願球會柔柔地發光,一直漂到明天這個時候。明天再來放一顆吧。'],
    limit: ['✨ 소원 구슬은 하루에 하나예요. 오늘 띄운 구슬이 베이 위에서 빛나고 있어요. 내일 또 와 주세요.', "✨ One wishing sphere a day. Today's sphere is glowing on the bay. See you tomorrow.", '✨ 願いの玉は一日ひとつです。今日の玉がベイの上で光っています。また明日来てください。', '✨ 心愿球每天一颗。今天放的心愿球正在海湾上发光。明天再来吧。', '✨ 心願球每天一顆。今天放的心願球正在海灣上發光。明天再來吧。'],
    noname: ['이름 없는', 'nameless', '名前なし', '无名', '無名'],
  },
  orchid: {
    ask: ['난초에 붙일 아이 이름 (12자까지)', 'A name for your orchid (up to 12 characters)', '蘭につける、あの子の名前(12文字まで)', '给兰花取的名字(最多12个字)', '給蘭花取的名字(最多12個字)'],
    askFull: ["화분 자리는 셋이에요. 가장 오래된 '{old}' 자리에 새 난초를 심어요. ", "There are three pots. The new orchid takes the place of '{old}', the oldest. ", '鉢は三つです。いちばん古い「{old}」の場所に新しい蘭を植えます。', '花盆只有三个。新的兰花会种在最早的「{old}」的位置。', '花盆只有三個。新的蘭花會種在最早的「{old}」的位置。'],
    first: ["🌺 'Dendrobium {name}' 난초를 심었어요. 싱가포르 보타닉 가든은 나라를 찾은 귀한 손님의 이름을 새로 키운 난초에 붙여 기려요. 여기서는 아이 이름을 붙여 키워요(실제 공식 등록 이름은 아니에요). 매일 와서 화분을 눌러 물을 주면 일곱 번째 물을 준 날 꽃이 펴요.", "🌺 You planted 'Dendrobium {name}'. Singapore Botanic Gardens honours distinguished visitors by naming new orchid hybrids after them. Here, your little one's name goes on the orchid (it is not an official registration). Come back each day and tap the pot to water it. It blooms on the seventh day you water it.", '🌺 「Dendrobium {name}」を植えました。シンガポール植物園では、国を訪れた大切なお客さまの名前を新しい蘭につけて称えます。ここでは、あの子の名前をつけて育てます(公式な登録名ではありません)。毎日来て鉢を押して水をあげると、七回目に水をあげた日に花が咲きます。', '🌺 种下了「Dendrobium {name}」。新加坡植物园会用来访贵宾的名字为新培育的兰花命名。在这里,用毛孩子的名字养一株兰花(并非正式登记的名称)。每天来点一下花盆浇水,浇到第七天就会开花。', '🌺 種下了「Dendrobium {name}」。新加坡植物園會用來訪貴賓的名字為新培育的蘭花命名。在這裡,用毛孩子的名字養一株蘭花(並非正式登記的名稱)。每天來點一下花盆澆水,澆到第七天就會開花。'],
    planted: ["🌺 'Dendrobium {name}' 난초를 심었어요. 매일 물을 주면 일곱 번째 날 꽃이 펴요.", "🌺 You planted 'Dendrobium {name}'. Water it each day and it blooms on the seventh.", '🌺 「Dendrobium {name}」を植えました。毎日水をあげると、七回目の日に花が咲きます。', '🌺 种下了「Dendrobium {name}」。每天浇水,第七天就会开花。', '🌺 種下了「Dendrobium {name}」。每天澆水,第七天就會開花。'],
    watered: ['💧 {names}에게 물을 줬어요.', '💧 You watered {names}.', '💧 {names}に水をあげました。', '💧 给{names}浇了水。', '💧 給{names}澆了水。'],
    leaf: [' 잎이 자라고 있어요.', ' New leaves are growing.', ' 葉が育っています。', ' 叶子在慢慢长大。', ' 葉子在慢慢長大。'],
    spike: [' {name}의 꽃대가 올라오고 있어요.', ' A flower spike is rising on {name}.', ' {name}の花茎が伸びてきました。', ' {name}长出了花茎。', ' {name}長出了花莖。'],
    bud: [' {name}에 봉오리가 맺혔어요. 내일 물을 주면 꽃이 필 거예요.', ' {name} has buds. Water it tomorrow and it will bloom.', ' {name}につぼみがつきました。明日水をあげると花が咲きます。', ' {name}结出了花苞。明天再浇水就会开花。', ' {name}結出了花苞。明天再澆水就會開花。'],
    bloom: [' 🌸 {name} 난초가 꽃을 피웠어요. 이 꽃은 이제 늘 피어 있어요.', ' 🌸 {name} has bloomed. It will stay in flower from now on.', ' 🌸 {name}が花を咲かせました。これからはずっと咲いています。', ' 🌸 {name}开花了。从今以后会一直开着。', ' 🌸 {name}開花了。從今以後會一直開著。'],
    bloomed: [' 꽃이 오늘도 곱게 피어 있어요.', ' The flowers look lovely today, too.', ' 今日もきれいに咲いています。', ' 今天也开得很美。', ' 今天也開得很美。'],
    already: ['💧 {name}에게는 오늘 물을 줬어요. 내일 또 와 주세요.', '💧 You already watered {name} today. See you tomorrow.', '💧 {name}には今日もう水をあげました。また明日来てください。', '💧 今天已经给{name}浇过水了。明天再来吧。', '💧 今天已經給{name}澆過水了。明天再來吧。'],
    done: ['🌺 오늘은 물도 다 주고 새 난초도 심었어요. 내일 또 와 주세요.', '🌺 Everything is watered and planted for today. See you tomorrow.', '🌺 今日は水やりも植えつけも終わりました。また明日来てください。', '🌺 今天已经浇完水,也种下了新的兰花。明天再来吧。', '🌺 今天已經澆完水,也種下了新的蘭花。明天再來吧。'],
  },
  lanterns: {
    ask: ['등에 적을 아이 이름이나 짧은 말 (12자까지)', 'Name or short message for your lantern (up to 12 characters)', '灯籠に書く名前や短いことば(12文字まで)', '写在灯笼上的名字或短语(最多12个字)', '寫在燈籠上的名字或短語(最多12個字)'],
    first: ['🏮 등을 회랑에 걸었어요. 중추절은 멀리 있는 그리운 이를 떠올리는 재회의 날이에요. 싱가포르 사람들은 중추절이면 소원을 적은 등을 걸어요. 내 등은 7일 동안 회랑을 밝혀요. 다음 등은 내일 걸 수 있어요.', '🏮 You hung your lantern in the walk. The Mid-Autumn Festival is a day of reunion, of thinking of loved ones far away. In Singapore, people hang lanterns with wishes written on them for the festival. Your lantern will light the walk for 7 days. You can hang another tomorrow.', '🏮 灯籠を回廊に掛けました。中秋節は、遠くにいる大切な人を想う団らんの日です。シンガポールでは中秋節に、願いを書いた灯籠を掛けます。あなたの灯籠は7日間、回廊を照らします。次の灯籠は明日掛けられます。', '🏮 灯笼挂上长廊了。中秋是思念远方亲人的团圆节。在新加坡,人们会在中秋挂起写着心愿的灯笼。你的灯笼会照亮长廊7天。明天还可以再挂一盏。', '🏮 燈籠掛上長廊了。中秋是思念遠方親人的團圓節。在新加坡,人們會在中秋掛起寫著心願的燈籠。你的燈籠會照亮長廊7天。明天還可以再掛一盞。'],
    limit: ['🏮 등은 하루에 하나예요. 오늘 건 등이 회랑을 밝히고 있어요. 내일 또 와 주세요.', "🏮 One lantern a day. Today's lantern is lighting the walk. See you tomorrow.", '🏮 灯籠は一日ひとつです。今日の灯籠が回廊を照らしています。また明日来てください。', '🏮 灯笼每天一盏。今天挂的灯笼正照亮长廊。明天再来吧。', '🏮 燈籠每天一盞。今天掛的燈籠正照亮長廊。明天再來吧。'],
  },
};
const SANS = '"Noto Sans KR","Noto Sans SC","Noto Sans JP",sans-serif';
const Mq = (T, x, y, z, rx = 0, ry = 0, rz = 0, o = 'XYZ') => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, o)), new T.Vector3(1, 1, 1));
const qn = (s, li) => (li >= 2 && li <= 4 ? `「${s}」` : `'${s}'`);

// ---------- 2) 난초 이름 붙이기 ----------
const OC = [0xb66fd6, 0xf3eef7, 0xf0cf58, 0xd9a3e8]; // 보라 · 흰 · 노랑 · 연보라 (빨강 없음)
const BLOOM = 7; // 일곱 번째 물 준 날 꽃 핌
const SLOT_X = [-0.45, 0, 0.45], TOP_Y = 0.745, DECO = [[-0.6, 0], [-0.3, 1], [0, 3], [0.3, 2], [0.6, 1]];
// 셀라돈 화분 + 난초 한 포기(화분 바닥 = 원점, 앞 = +z). stage = 물 준 날 수. 꽃 자리는 fl 에 [x, y, z, 돌림] 으로 넣음(꽃은 따로 그림). stake = 이름표 막대
function orchidGeo(T, stage, color, seed, fl, stake) {
  const r = rng(seed), P = [], s = Math.min(stage, BLOOM);
  const pot = [[0, 0], [0.075, 0], [0.083, 0.012], [0.11, 0.17], [0.124, 0.19], [0.12, 0.2], [0.104, 0.192]].map(([x, y]) => new T.Vector2(x, y));
  P.push(part(T, new T.LatheGeometry(pot, 14), 0x9cc0a8));
  P.push(part(T, new T.CircleGeometry(0.104, 14), 0x4a3426, Mq(T, 0, 0.186, 0, -Math.PI / 2)));
  if (stake) P.push(part(T, new T.BoxGeometry(0.006, 0.13, 0.004), 0xe8e6df, Mq(T, 0, 0.2, 0.095, -0.3)));
  if (s > 0) {
    const nC = s >= 3 ? 3 : 2, caneH = 0.1 + 0.03 * Math.min(s, 5); let top = null;
    for (let i = 0; i < nC; i++) { // 줄기(가짜 알뿌리) + 잎
      const a = i * 2.1 + r() * 0.5, tilt = 0.06 + r() * 0.08, h = caneH * (i ? 0.78 + r() * 0.15 : 1);
      const base = Mq(T, Math.sin(a) * 0.035, 0.186, Math.cos(a) * 0.035, Math.cos(a) * tilt, 0, -Math.sin(a) * tilt);
      const cg = new T.CylinderGeometry(0.008, 0.012, h, 6); cg.translate(0, h / 2, 0); P.push(part(T, cg, 0x9da54c, base));
      if (!i) top = new T.Vector3(0, h, 0).applyMatrix4(base);
      for (let j = 0, nL = Math.min(3, 1 + (s >> 1)); j < nL; j++) {
        const len = 0.06 + 0.012 * Math.min(s, 5), lg = new T.SphereGeometry(1, 8, 5); lg.scale(0.017, 0.003, len / 2); lg.translate(0, 0, len / 2);
        P.push(part(T, lg, 0x4d7d34, base.clone().multiply(Mq(T, 0, h * (0.5 + 0.2 * j), 0, -0.6 - r() * 0.3, a + j * 2.3 + r() * 0.5, 0, 'YXZ'))));
      }
    }
    if (s >= 4 && top) { // 꽃대: 가장 큰 줄기 끝에서 앞(+z)으로 휘어 나감
      const Ls = s === 4 ? 0.12 : s === 5 ? 0.24 : 0.34, U = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
      const p1 = top.clone().add(new T.Vector3(0, 0.55 * Ls, 0.18 * Ls)), p2 = top.clone().add(new T.Vector3(0, 0.3 * Ls, 0.8 * Ls));
      const bez = (u) => top.clone().multiplyScalar((1 - u) ** 2).addScaledVector(p1, 2 * u * (1 - u)).addScaledVector(p2, u * u);
      let prev = bez(0);
      for (let k = 1; k <= 7; k++) {
        const cur = bez(k / 7), d = cur.clone().sub(prev), len = d.length(), cg = new T.CylinderGeometry(0.0035, 0.0045, len, 5); cg.translate(0, len / 2, 0);
        P.push(part(T, cg, 0x7c8a3c, new T.Matrix4().compose(prev, new T.Quaternion().setFromUnitVectors(U, d.normalize()), one))); prev = cur;
      }
      const light = new T.Color(color).lerp(new T.Color(0xffffff), 0.45).getHex();
      if (s < BLOOM) { const nb = s === 6 ? 5 : 2; for (let k = 0; k < nb; k++) { const p = bez(0.55 + (0.45 * (k + 0.5)) / nb); P.push(part(T, new T.SphereGeometry(s === 6 ? 0.013 : 0.008, 7, 5), s === 6 ? light : 0x9fb15a, Mq(T, p.x, p.y - 0.008, p.z))); } }
      else {
        for (let k = 0; k < 7; k++) { const p = bez(0.32 + 0.1 * k), sd = k % 2 ? 1 : -1; fl.push([p.x + sd * 0.028, p.y - 0.018, p.z + 0.01, sd * 0.35 + (r() - 0.5) * 0.3]); }
        for (const u of [0.96, 1]) { const p = bez(u); P.push(part(T, new T.SphereGeometry(0.009, 7, 5), light, Mq(T, p.x, p.y - 0.006, p.z))); }
      }
    }
  }
  return merge(T, P);
}
// 꽃 한 송이(흰 바탕, 색은 인스턴스 색으로 입힘): 꽃받침 셋 + 넓은 꽃잎 둘 + 가운데 입술
function flowerTex(T) {
  return canvasTex(T, 128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const petal = (ang, len, wid) => { g.save(); g.translate(w / 2, h / 2); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, -len); gr.addColorStop(0, '#efe6ef'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -len / 2, wid, len / 2, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
    petal(0, 56, 12); petal(2.45, 52, 12); petal(-2.45, 52, 12); petal(1.3, 54, 20); petal(-1.3, 54, 20);
    g.fillStyle = '#8f6f9c'; g.beginPath(); g.ellipse(w / 2, h / 2 + 15, 13, 17, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2d470'; g.beginPath(); g.arc(w / 2, h / 2 + 2, 5, 0, Math.PI * 2); g.fill();
  });
}
// 티크 작업대(앞 판: 내 화분 셋) + 한 단 높은 뒤 선반(다른 사람 난초 다섯) + 땅 위 구리 물뿌리개
function benchGeo(T) {
  const P = [], W = 0x8a5a33, D = 0x6a4326, CU = 0xb0703a;
  P.push(part(T, new T.BoxGeometry(1.5, 0.05, 0.5), W, Mq(T, 0, TOP_Y - 0.025, 0)));
  for (const [x, z] of [[-0.7, -0.21], [0.7, -0.21], [-0.7, 0.21], [0.7, 0.21]]) P.push(part(T, new T.BoxGeometry(0.06, TOP_Y - 0.05, 0.06), D, Mq(T, x, (TOP_Y - 0.05) / 2, z)));
  P.push(part(T, new T.BoxGeometry(1.42, 0.03, 0.44), D, Mq(T, 0, 0.2, 0)));
  P.push(part(T, new T.BoxGeometry(1.5, 0.04, 0.3), W, Mq(T, 0, 0.96, -0.42)));
  for (const x of [-0.7, 0.7]) for (const z of [-0.31, -0.53]) P.push(part(T, new T.BoxGeometry(0.05, 0.94, 0.05), D, Mq(T, x, 0.47, z)));
  P.push(part(T, new T.CylinderGeometry(0.07, 0.08, 0.17, 12), CU, Mq(T, 0.98, 0.085, 0.12)));
  P.push(part(T, new T.CylinderGeometry(0.008, 0.013, 0.24, 6), CU, Mq(T, 1.1, 0.16, 0.12, 0, 0, -0.95)));
  P.push(part(T, new T.TorusGeometry(0.055, 0.009, 6, 12, Math.PI), CU, Mq(T, 0.98, 0.17, 0.12)));
  return merge(T, P);
}
// 작업대 앞 작은 그림 판(말 없이): 난초 · 물방울 · 발자국
function signTex(T) {
  return canvasTex(T, 256, 72, (g, w, h) => {
    g.fillStyle = '#f4efe3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8864e'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.save(); g.translate(w * 0.22, h / 2); for (let k = 0; k < 5; k++) { g.rotate((Math.PI * 2) / 5); g.fillStyle = '#b66fd6'; g.beginPath(); g.ellipse(0, -11, 6, 11, 0, 0, Math.PI * 2); g.fill(); } g.fillStyle = '#f2d470'; g.beginPath(); g.arc(0, 0, 4, 0, 6.283); g.fill(); g.restore();
    g.fillStyle = '#6fb6e6'; g.beginPath(); g.moveTo(w * 0.5, h * 0.2); g.quadraticCurveTo(w * 0.5 + 14, h * 0.55, w * 0.5, h * 0.78); g.quadraticCurveTo(w * 0.5 - 14, h * 0.55, w * 0.5, h * 0.2); g.fill();
    pawPrint(g, w * 0.78, h * 0.52, 26, 'rgba(120,90,60,.8)');
  });
}
function tagTex(T, nm) {
  return canvasTex(T, 256, 96, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a9a92'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5c5a55'; g.font = 'italic 22px Georgia,"Times New Roman",serif'; g.fillText('Dendrobium', w / 2, h * 0.3);
    g.fillStyle = '#1e1a15'; g.font = `700 32px ${SANS}`; g.fillText(wrapLines(g, nm, w * 0.9, 1)[0] || '', w / 2, h * 0.68); // 이름은 검정(빨간 글씨 금지)
  });
}
export function createOrchidNursery(o) {
  const { T, parent, notify = () => {}, langIdx = 0, surfaceAt = () => 0, refreshShadow = () => {}, onDone = null, ask = null, petName = null,
    x = 0, z = 0, ry = 0, key = 'psw-t7-orchid', txt = {}, name = 'sg-orchid', kind = 'orchid', muted = siteMuted } = o;
  const L = langFn(langIdx), say = sayer(notify), plantDay = daily(key + '-plant');
  const G = new T.Group(); G.name = name; G.position.set(x, surfaceAt(x, z), z); G.rotation.y = ry; parent.add(G);
  const vmat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 });
  const bench = new T.Mesh(benchGeo(T), vmat); bench.name = name + '-bench'; bench.castShadow = bench.receiveShadow = true; G.add(bench);
  const sign = new T.Mesh(new T.PlaneGeometry(0.46, 0.13), new T.MeshStandardMaterial({ map: signTex(T), roughness: 0.8 })); sign.position.set(0, TOP_Y - 0.12, 0.253); sign.name = name + '-sign'; G.add(sign);
  // 다른 사람 난초(꽃 핀 것 다섯, 장식): 한 덩어리
  const decoFl = [], DP = [];
  DECO.forEach(([dx, c], i) => {
    const fl = [], m = Mq(T, dx, 0.98, -0.42, 0, (i - 2) * 0.12), g = orchidGeo(T, BLOOM, OC[c], 301 + i * 17, fl); g.applyMatrix4(m); DP.push(g);
    for (const f of fl) decoFl.push({ p: new T.Vector3(f[0], f[1], f[2]).applyMatrix4(m), yaw: f[3] + (i - 2) * 0.12, c: OC[c], owner: -1 });
  });
  const deco = new T.Mesh(merge(T, DP), vmat); deco.name = name + '-deco'; deco.castShadow = deco.receiveShadow = true; G.add(deco);
  const fTex = flowerTex(T), MAXF = (DECO.length + SLOT_X.length) * 7;
  // 꽃은 빛을 안 받는 재질(테마 화단 꽃처럼 밤에도 제 색): 흰 그림 × 인스턴스 색
  const flowers = new T.InstancedMesh(new T.PlaneGeometry(0.088, 0.088), new T.MeshBasicMaterial({ map: fTex, alphaTest: 0.5, side: T.DoubleSide }), MAXF);
  flowers.name = name + '-flowers'; flowers.frustumCulled = false; G.add(flowers);
  let flowerOwner = [];
  // 물방울(물 줄 때 잠깐)
  const drops = noPick(new T.InstancedMesh(new T.SphereGeometry(0.007, 5, 4), new T.MeshBasicMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.85 }), 18)); drops.count = 0; drops.frustumCulled = false; G.add(drops);
  const rain = []; let clock = 0;

  const st = load(key, null), S = st && Array.isArray(st.list) ? st : { list: [], n: 0 };
  const persist = () => save(key, S);
  let mine = [];
  const fm = new T.Matrix4(), fq = new T.Quaternion(), fe = new T.Euler(), one = new T.Vector3(1, 1, 1), fc = new T.Color();
  function refresh() {
    for (const m of mine) { G.remove(m); m.geometry.dispose(); if (m.material !== vmat) { m.material.map.dispose(); m.material.dispose(); } }
    mine = [];
    const fls = decoFl.slice();
    for (const it of S.list) {
      const fl = [], px = SLOT_X[it.slot], c = OC[it.c % OC.length];
      const m = new T.Mesh(orchidGeo(T, it.days.length, c, (it.t % 99991) + 7, fl, true), vmat); m.position.set(px, TOP_Y, 0.02); m.userData.orchidSlot = it.slot; m.name = name + '-mine'; m.castShadow = m.receiveShadow = true; G.add(m); mine.push(m);
      const tag = new T.Mesh(new T.PlaneGeometry(0.15, 0.056), new T.MeshStandardMaterial({ map: tagTex(T, it.name), roughness: 0.7 })); tag.position.set(px, TOP_Y + 0.3, 0.135); tag.rotation.x = -0.3; tag.userData.orchidSlot = it.slot; tag.name = name + '-tag'; G.add(tag); mine.push(tag);
      for (const f of fl) fls.push({ p: new T.Vector3(f[0] + px, f[1] + TOP_Y, f[2] + 0.02), yaw: f[3], c, owner: it.slot });
    }
    fls.forEach((f, i) => { flowers.setMatrixAt(i, fm.compose(f.p, fq.setFromEuler(fe.set(-0.2, f.yaw, 0, 'YXZ')), one)); flowers.setColorAt(i, fc.setHex(f.c)); });
    flowers.count = fls.length; flowers.instanceMatrix.needsUpdate = true; if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true; flowers.boundingSphere = null;
    flowerOwner = fls.map((f) => f.owner);
    refreshShadow();
  }
  refresh();
  const slotOf = (hit) => { const ob = hit && hit.object; if (!ob) return -1; if (ob === flowers && hit.instanceId != null) return flowerOwner[hit.instanceId] ?? -1; return ob.userData && ob.userData.orchidSlot != null ? ob.userData.orchidSlot : -1; };
  const stageOf = (it) => Math.min(BLOOM, it.days.length);
  function water(items, li) {
    const td = today();
    for (const it of items) { it.days.push(td); if (it.days.length > BLOOM + 1) it.days = it.days.slice(-(BLOOM + 1)); rain.push({ x: SLOT_X[it.slot], t0: clock }); }
    persist(); refresh(); sfx('plop', { muted });
    // 가장 눈에 띄는 변화 하나만 덧붙임: 꽃 핌 > 봉오리 > 꽃대 > 잎 > 이미 핀 꽃
    const rank = (it) => (it.days.length === BLOOM ? 5 : stageOf(it) === 6 ? 4 : stageOf(it) >= 4 && stageOf(it) < BLOOM ? 3 : stageOf(it) >= 2 && stageOf(it) < BLOOM ? 2 : 1);
    const top = items.reduce((a, b) => (rank(b) > rank(a) ? b : a)), note = [, 'bloomed', 'leaf', 'spike', 'bud', 'bloom'][rank(top)];
    const names = items.map((it) => qn(it.name, li)).join(li >= 2 && li <= 4 ? '、' : ', ');
    say(fill(pickLang(txt.watered, li), { names }) + fill(pickLang(txt[note], li), { name: qn(top.name, li) }));
    if (onDone) onDone({ kind, n: items.length });
  }
  let busy = false;
  async function plant(li) {
    const full = S.list.length >= SLOT_X.length, old = full ? S.list.reduce((a, b) => (a.t <= b.t ? a : b)) : null;
    const q = (full ? fill(pickLang(txt.askFull, li), { old: old.name }) : '') + pickLang(txt.ask, li);
    busy = true; const nm = await askText(ask, q, petName ? petName() || '' : '', 12); busy = false;
    if (!nm) return true; // 취소 · 빈 이름
    const slot = full ? old.slot : SLOT_X.findIndex((_, k) => !S.list.some((it) => it.slot === k));
    if (full) S.list = S.list.filter((it) => it !== old);
    S.n = (S.n || 0) + 1;
    const it = { slot, name: nm, c: (S.n - 1) % OC.length, t: Date.now(), days: [today()] }; // 심는 날이 첫 물 준 날
    S.list.push(it); persist(); plantDay.add(); rain.push({ x: SLOT_X[slot], t0: clock }); refresh(); sfx('plop', { muted });
    say(fill(pickLang(S.n === 1 ? txt.first : txt.planted, li), { name: nm }));
    if (onDone) onDone({ kind, n: 1 });
    return true;
  }
  async function onPick(hit) {
    if (busy) return true; const li = L(), td = today();
    const k = slotOf(hit), it = k >= 0 ? S.list.find((r) => r.slot === k) : null;
    if (it) { // 내 화분을 누름: 그 화분에 물
      if (it.days.includes(td)) { say(fill(pickLang(txt.already, li), { name: qn(it.name, li) })); return true; }
      water([it], li); return true;
    }
    const dry = S.list.filter((r) => !r.days.includes(td)); // 작업대 · 다른 곳: 오늘 물 안 준 화분 모두에 물 → 다 줬으면 새로 심기
    if (dry.length) { water(dry, li); return true; }
    if (plantDay.n < 1) return plant(li);
    say(pickLang(txt.done, li)); return true;
  }
  function update(t) {
    clock = t; let n = 0;
    for (let i = rain.length - 1; i >= 0; i--) if (t - rain[i].t0 > 1.2) rain.splice(i, 1);
    for (const r of rain) for (let i = 0; i < 6 && n < 18; i++) {
      const a = t - r.t0 - i * 0.08; if (a < 0 || a > 0.5) continue;
      drops.setMatrixAt(n++, fm.compose(new T.Vector3(r.x + (((i * 37) % 7) - 3) * 0.014, TOP_Y + 0.62 - (a / 0.5) * 0.42, 0.02 + (((i * 53) % 5) - 2) * 0.014), fq.identity(), one));
    }
    drops.count = n; drops.instanceMatrix.needsUpdate = true;
  }
  return {
    group: G, update, pickables: [{ mesh: G, kind, onPick }],
    count: () => S.list.length, state: () => S.list.map((r) => ({ slot: r.slot, name: r.name, stage: stageOf(r) })), // 시험용
    dispose() { parent.remove(G); for (const m of mine) { m.geometry.dispose(); if (m.material !== vmat) { m.material.map.dispose(); m.material.dispose(); } } for (const m of [bench, deco, sign, flowers, drops]) m.geometry.dispose(); sign.material.map.dispose(); sign.material.dispose(); fTex.dispose(); flowers.material.dispose(); drops.material.dispose(); vmat.dispose(); },
  };
}

// ---------- 3) 중추절 등 회랑 ----------
// 둥근 종이 등(지름 40cm): 재질 묶음 0 종이(그림) · 1 위아래 테(나무) · 2 끈 · 술, 걸리는 곳 = y 0. 그림 가운데(u 0.5)가 앞(+z)
const LR = 0.2, LH = 0.34, LCORD = 0.12, LCAP = 0.035;
function joinG(T, geos) { // 키트 joinGroups 와 같음(키트는 내보내지 않음): 재질 묶음을 순서대로 붙임
  const pos = [], nor = [], uv = [], idx = [], out = new T.BufferGeometry(); let base = 0, start = 0;
  geos.forEach((g, k) => {
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array);
    const ix = g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i);
    idx.push(...ix.map((i) => i + base)); out.addGroup(start, ix.length, k); start += ix.length; base += g.attributes.position.count; g.dispose();
  });
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); out.setIndex(idx);
  out.computeBoundingSphere(); return out;
}
function lanternGeo(T) {
  const top = -LCORD - LCAP, bot = top - LH, prof = [];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI; prof.push(new T.Vector2(0.06 + (LR - 0.06) * Math.cos(a), (top + bot) / 2 + (Math.sin(a) * LH) / 2)); }
  const body = new T.LatheGeometry(prof, 16, Math.PI, Math.PI * 2);
  const capT = new T.CylinderGeometry(0.068, 0.068, LCAP, 14); capT.translate(0, top + LCAP / 2, 0);
  const capB = new T.CylinderGeometry(0.068, 0.068, LCAP, 14); capB.translate(0, bot - LCAP / 2, 0);
  const cord = new T.CylinderGeometry(0.004, 0.004, LCORD, 4); cord.translate(0, -LCORD / 2, 0);
  const tassel = new T.CylinderGeometry(0.012, 0.022, 0.12, 6); tassel.translate(0, bot - LCAP - 0.06, 0);
  return joinG(T, [body, joinG(T, [capT, capB]), joinG(T, [cord, tassel])]);
}
const ribs = (g, w, h) => { g.strokeStyle = 'rgba(150,120,80,.18)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = ((i + 0.5) * w) / 16; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } };
const bands = (g, w, h) => { g.fillStyle = '#e2c27c'; g.fillRect(0, 0, w, h * 0.09); g.fillRect(0, h * 0.91, w, h * 0.09); };
function moonRabbit(g, cx, cy, s) {
  g.fillStyle = '#f0d48a'; g.beginPath(); g.arc(cx, cy, s * 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(120,100,80,.75)'; g.beginPath(); g.ellipse(cx + s * 0.05, cy + s * 0.16, s * 0.2, s * 0.13, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx - s * 0.13, cy + s * 0.02, s * 0.1, 0, Math.PI * 2); g.fill();
  for (const dx of [-0.17, -0.1]) { g.beginPath(); g.ellipse(cx + dx * s, cy - s * 0.15, s * 0.03, s * 0.11, -0.2, 0, Math.PI * 2); g.fill(); }
}
// 남들 등: 0 = 따뜻한 흰 종이 + 달과 토끼, 1 = 옅은 금빛 종이 + 발자국 (남의 글은 보여 주지 않음)
function lanternArt(g, w, h, k) {
  g.fillStyle = k ? '#f5e2ad' : '#fbf3e2'; g.fillRect(0, 0, w, h); ribs(g, w, h); bands(g, w, h);
  for (const cx of [w / 2, 0, w]) { if (k) pawPrint(g, cx, h * 0.52, h * 0.3, 'rgba(140,100,60,.55)'); else moonRabbit(g, cx, h * 0.5, h * 0.62); }
}
function lanternMine(g, w, h, { text }) {
  g.fillStyle = '#fff8ea'; g.fillRect(0, 0, w, h); ribs(g, w, h); bands(g, w, h);
  g.fillStyle = '#2b2622'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 30px ${SANS}`; // 이름은 먹색(빨간 글씨 금지)
  const lines = wrapLines(g, text || '', w * 0.26, 2); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.46 + (i - (lines.length - 1) / 2) * 34));
  pawPrint(g, w / 2, h * 0.78, 16, 'rgba(160,120,60,.75)');
  for (const cx of [0, w]) pawPrint(g, cx, h * 0.5, 26, 'rgba(160,120,60,.55)'); // 뒤에서 봐도 내 등
}
export function createLanternWalk(o) {
  const { T, x = 0, z = 0, ry = 0, name = 'sg-lanterns', ...rest } = o;
  const H = LW.half, PZ = LW.posts, POST = 2.9, SIDE_Y = 2.5, SIDE_SAG = 0.3, CROSS_Y = 2.88, CROSS_SAG = 0.14, PER = 7, CROSS_PER = 5;
  const sag = (y0, s, u) => y0 - s * Math.sin(Math.PI * u);
  // 등 자리 [x, y, z, 앞, 돌림]: 양옆 줄 = 길 쪽을 봄(가장 낮은 가운데가 내 등 자리), 길 위 가로줄 = +z 를 봄(사람 머리 위 2m 넘게)
  const slots = [];
  for (const sx of [-1, 1]) for (let j = 0; j < PZ.length - 1; j++) for (let i = 0; i < PER; i++) { const u = (i + 0.5) / PER; slots.push([sx * H, sag(SIDE_Y, SIDE_SAG, u), PZ[j] + (PZ[j + 1] - PZ[j]) * u, 1, (-sx * Math.PI) / 2]); }
  for (const pz of PZ) for (let i = 0; i < CROSS_PER; i++) { const u = (i + 0.5) / CROSS_PER; slots.push([-H + 2 * H * u, sag(CROSS_Y, CROSS_SAG, u), pz, 1, 0]); }
  const rack = createWishRack({
    T, ...rest, name, kind: rest.kind || 'lantern', x, z, ry, slots, rows: 1, h0: SIDE_Y - SIDE_SAG, dh: 0, fillRatio: 0.85, keep: 7, life: 7 * 86400, key: rest.key || 'psw-t7-lantern', perDay: 1, seed: 47,
    look: { geo: lanternGeo, w: 2 * Math.PI * LR, h: 0.49, px: 512, cord: LCORD, cordColor: 0x8a6d2f, art: lanternArt, mine: lanternMine, maxChars: 12, glow: 0xffe2b0, glowI: 0.85 },
  });
  // 기둥 6(받침돌 · 금빛 꼭지) + 처진 줄(양옆 · 길 위): 한 덩어리
  const P = [], UP = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1);
  for (const sx of [-1, 1]) for (const pz of PZ) {
    P.push(part(T, new T.CylinderGeometry(0.05, 0.065, POST, 8), 0x3d2b20, Mq(T, sx * H, POST / 2, pz)));
    P.push(part(T, new T.SphereGeometry(0.075, 10, 8), 0xc9a24a, Mq(T, sx * H, POST + 0.05, pz)));
    P.push(part(T, new T.CylinderGeometry(0.14, 0.16, 0.08, 10), 0x6b6258, Mq(T, sx * H, 0.04, pz)));
  }
  const rope = (a, b) => { const d = b.clone().sub(a), len = d.length(), g = new T.CylinderGeometry(0.008, 0.008, len, 4); g.translate(0, len / 2, 0); P.push(part(T, g, 0x2a2520, new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(UP, d.normalize()), ONE))); };
  const line = (f) => { let prev = null; for (let k = 0; k <= 10; k++) { const p = f(k / 10); if (prev) rope(prev, p); prev = p; } };
  for (const sx of [-1, 1]) for (let j = 0; j < PZ.length - 1; j++) line((u) => new T.Vector3(sx * H, sag(SIDE_Y, SIDE_SAG, u), PZ[j] + (PZ[j + 1] - PZ[j]) * u));
  for (const pz of PZ) line((u) => new T.Vector3(-H + 2 * H * u, sag(CROSS_Y, CROSS_SAG, u), pz));
  const frame = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); frame.name = name + '-frame'; frame.castShadow = frame.receiveShadow = true; rack.group.add(frame);
  if (rest.refreshShadow) rest.refreshShadow();
  return { group: rack.group, update: rack.update, mineCount: rack.mineCount, pickables: rack.pickables, dispose: rack.dispose };
}

// ---------- 묶음 ----------
export function createSingaporeExperiences(o) {
  const { T, parent, surfaceAt, notify, langIdx, ask = null, petName = null, refreshShadow, onDone, spots = {} } = o;
  const SP = { ...SG_EXP_SPOTS, ...spots }, base = { T, parent, surfaceAt, notify, langIdx, refreshShadow, onDone };
  const sphere = createFloatLanterns({
    ...base, name: 'sg-sphere', kind: 'sphere', stand: SP.sphere.stand, route: SP.sphere.route, loop: true, waterY: SP.sphere.waterY, speed: 0.07, spread: 1.4, ambient: 18,
    perDay: 1, life: 86400, key: 'psw-t7-sphere', ask, petName, txt: TXT.sphere, seed: 71,
    look: { style: 'sphere', size: 0.45, paper: '#fbf8f1', glow: 0xfff0d8, rgb: '255,238,210', ink: '#2b2622' },
  });
  const orchid = createOrchidNursery({ ...base, ...SP.orchid, ask, petName, txt: TXT.orchid, key: 'psw-t7-orchid' });
  const lanterns = createLanternWalk({ ...base, ...SP.lanterns, ask, txt: TXT.lanterns, key: 'psw-t7-lantern' });
  const parts = { sphere, orchid, lanterns };
  return {
    parts, spots: SP, blocks: singaporeExpBlocks(SP),
    update(t, dt) { sphere.update(t); orchid.update(t, dt); lanterns.update(t); },
    pickables: [...sphere.pickables, ...orchid.pickables, ...lanterns.pickables],
    dispose() { for (const p of Object.values(parts)) p.dispose(); },
  };
}
