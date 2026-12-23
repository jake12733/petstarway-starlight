// 미국(PT, 테마4 '백악관 별빛 기념관') 체험 3곳 (2026-12-22, U8A1)
//  1) 🕯️ 세 촛불 밤샘(Three-Candle Vigil): 분수 잔디. 이름 → 초 3개(내 아이 · 다른 집 아이들 · 평화) → 20초 묵념. 하루 1번, 내일 이맘때까지 켜져 있음
//  2) 🎀 사진·리본 나무(Photo & Ribbon Tree): 금문교 전망 산책로. 이름 + 한 줄 태그를 리본으로 묶음. 하루 1개, 30일에 걸쳐 바램
//  3) 🎉 컨페티 소원 벽(Confetti Wish Wall): 북동 건물 묶음 앞. 소원 카드를 핀으로 꽂음. 하루 1장, 하루 지나면 컨페티가 되어 날아감
// 근거: 719S 조사 artifacts\themes\research\조사_미국.md (추천 TOP3). 금기 지킴: Rainbow Bridge 시 전문 없음, 나비 · 풍선 날리기 없음,
// 'Wish Tree' 이름 안 씀(Yoko Ono 작품), 성조기 조기 · 군 휘장 · 실존 정치인의 개 없음, 이름은 검정 글씨, 고정 글에 숫자 4 없음.
// 규격: createUsaExperiences({ T, parent, blocked, surfaceAt, notify, langIdx, loadGLTF, assetBase, player, refreshShadow, onDone, ask, spots, models })
//   → { group, spots, blocks, update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], lit, dispose() }
// 기록은 이 기기(localStorage psw-us-*)에만. 남의 글은 보여 주지 않음(남들 카드 · 리본은 글씨 없는 장식).
import { createWishRack, canvasTex, radialTex, load, save, daily, pickLang, fill, askText, sfx, wrapLines, disposeTree, part, merge, rng } from './exp-kit.js?v=20261222s1';

const langFn = (li) => () => (typeof li === 'function' ? li() : li) || 0; // 키트 x1 판에도 돌게 여기 둠
const noPick = (m) => { m.raycast = () => {}; return m; };

// ry = 앞면이 보는 방향(0 = +z)
export const USA_EXP_SPOTS = {
  vigil: { x: -8, z: 1.5, ry: -Math.PI / 2 }, // 분수(0, 2, r 3.55) 서쪽 잔디. 화단(-12.6~-5.5, 6.6~9.6 · -12.6~-9.6, -5.6~-2.5) 사이 빈 잔디. 앞면은 서쪽: 앞에 서면 촛불 뒤로 분수 · 여신상(분수 쪽을 보게 두면 카메라가 물줄기 속에 들어가 촛불을 가림)
  ribbon: { x: 33.5, z: 13.5, ry: -Math.PI / 2 }, // 금문교 전망 산책로 안쪽. 추모관 문(36.1, 3.94)에서 9.6m, 벤치(38, 18) · 가로등(40.6, 6) 피함. 내 리본은 광장(-x) 쪽 면
  wish: { x: 35, z: -33.4, ry: 0 }, // 북동 건물 묶음(z -35.4 부터 막힘) 바로 앞, 앞면이 남쪽 광장(+z)
};
const SP0 = USA_EXP_SPOTS;
export const USA_EXP_MAP = [
  { id: 'vigil', icon: '🕯️', label: ['세 촛불 밤샘', 'Three-Candle Vigil', '三本のキャンドル', '三烛守夜', '三燭守夜'], x: SP0.vigil.x, z: SP0.vigil.z, ry: SP0.vigil.ry },
  { id: 'ribbon', icon: '🎀', label: ['사진·리본 나무', 'Photo & Ribbon Tree', '写真とリボンの木', '照片丝带树', '照片絲帶樹'], x: SP0.ribbon.x, z: SP0.ribbon.z, ry: SP0.ribbon.ry },
  { id: 'wish', icon: '🎉', label: ['컨페티 소원 벽', 'Confetti Wish Wall', '紙吹雪のウィッシュウォール', '彩纸心愿墙', '彩紙心願牆'], x: SP0.wish.x, z: SP0.wish.z, ry: SP0.wish.ry },
];
// 사람이 못 들어가게 막을 원 [x, z, 반지름] (아바타 반지름은 장면이 더함)
export const usaExpBlocks = (sp = USA_EXP_SPOTS) => {
  const w = sp.wish, c = Math.cos(w.ry), s = Math.sin(w.ry);
  return [[sp.vigil.x, sp.vigil.z, 0.62], [sp.ribbon.x, sp.ribbon.z, 2.05], ...[-1.2, -0.4, 0.4, 1.2].map((k) => [w.x + k * c, w.z - k * s, 0.42])];
};
export function usaExpBlocked(x, z, r = 0, sp = USA_EXP_SPOTS) { return usaExpBlocks(sp).some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + r); }

const TXT = {
  vigil: {
    ask: ['촛불 곁에 둘 아이 이름 (20자까지)', 'Your little one’s name for the candles (up to 20 characters)', 'キャンドルのそばに置く名前(20文字まで)', '放在烛光旁的名字(最多20字)', '放在燭光旁的名字(最多20字)'],
    first: ["🕯️ 세 촛불을 켰어요. 첫째는 '{name}', 둘째는 다른 집의 아이들, 셋째는 모두의 평화를 위한 촛불이에요. 1993년 미국 펫로스 모임에서 시작된 월요일 밤 촛불 의식이에요. 20초만 조용히 곁에 있어 주세요.", "🕯️ You lit three candles: the first for '{name}', the second for everyone else’s beloved pets, the third for peace. This comes from the Monday night candle ceremony that pet lovers in America began in 1993. Stay with them quietly for 20 seconds.", "🕯️ 三本のキャンドルを灯しました。一本目は「{name}」、二本目はほかの家の子たち、三本目はみんなの平和のために。1993年にアメリカのペットロスの集まりで始まった、月曜の夜のキャンドルの儀式です。20秒だけ、静かにそばにいてください。", '🕯️ 点亮了三支蜡烛:第一支给「{name}」,第二支给别人家的孩子们,第三支献给所有的平安。这来自1993年美国宠物主人们开始的周一夜晚烛光仪式。请静静陪伴20秒。', '🕯️ 點亮了三支蠟燭:第一支給「{name}」,第二支給別人家的孩子們,第三支獻給所有的平安。這來自1993年美國寵物主人們開始的週一夜晚燭光儀式。請靜靜陪伴20秒。'],
    done: ["🕯️ 고마워요. 촛불은 내일 이맘때까지 '{name}' 곁을 밝혀요. 미국에서는 매주 월요일 밤(동부 시간 9시, 한국은 화요일 오전)에 곳곳에서 같은 촛불을 켜요.", "🕯️ Thank you. The candles will keep shining for '{name}' until this time tomorrow. Every Monday at 9 p.m. Eastern, people across America light the same three candles.", "🕯️ ありがとう。キャンドルは明日の今ごろまで「{name}」のそばを照らします。アメリカでは毎週月曜の夜9時(東部時間、日本は火曜の午前)に、各地で同じキャンドルを灯します。", "🕯️ 谢谢你。烛光会陪着「{name}」到明天这个时候。在美国,每周一晚上9点(东部时间)各地都会点亮同样的三支蜡烛。", "🕯️ 謝謝你。燭光會陪著「{name}」到明天這個時候。在美國,每週一晚上9點(東部時間)各地都會點亮同樣的三支蠟燭。"],
    wait: ['🕯️ 지금은 조용히 촛불 곁에 있어 주세요.', '🕯️ Stay quietly with the candles for a moment.', '🕯️ いまは静かにキャンドルのそばにいてください。', '🕯️ 现在请静静陪在烛光旁。', '🕯️ 現在請靜靜陪在燭光旁。'],
    limit: ["🕯️ 오늘 촛불은 '{name}' 곁에서 켜져 있어요. 내일 다시 켜 주세요.", "🕯️ Today’s candles are already shining for '{name}'. Come back tomorrow to light them again.", '🕯️ 今日のキャンドルは「{name}」のそばで灯っています。また明日灯してください。', '🕯️ 今天的蜡烛正为「{name}」亮着。明天再来点吧。', '🕯️ 今天的蠟燭正為「{name}」亮著。明天再來點吧。'],
    noname: ['우리 아이', 'my little one', 'うちの子', '我的毛孩子', '我的毛孩子'],
  },
  ribbon: {
    ask: ['리본 태그에 적을 이름과 한 줄 (30자까지)', 'Name and one line for your ribbon tag (up to 30 characters)', 'リボンのタグに書く名前とひとこと(30文字まで)', '写在丝带吊牌上的名字和一句话(最多30字)', '寫在絲帶吊牌上的名字和一句話(最多30字)'],
    first: ['🎀 리본 태그를 나무에 묶었어요. 뉴욕 센트럴파크에는 1980년대부터 해마다 반려동물 사진을 다는 추모 나무가 있어요. 내 리본은 30일 동안 걸려 있으며 조금씩 바래요. 바래면 다시 와서 새로 묶어 주세요.', '🎀 You tied your ribbon tag to the tree. In New York’s Central Park, people have hung photos of their pets on a memorial tree every holiday season since the 1980s. Your ribbon stays for 30 days and slowly fades. Come back and tie a fresh one.', '🎀 リボンのタグを木に結びました。ニューヨークのセントラルパークには、1980年代から毎年ペットの写真を飾る追悼の木があります。リボンは30日間結ばれていて、少しずつ色あせます。色あせたら、また結びに来てください。', '🎀 丝带吊牌已系在树上。纽约中央公园从1980年代起,每年都有人在一棵纪念树上挂宠物的照片。你的丝带会挂30天,慢慢褪色。褪色了,再来系一条新的吧。', '🎀 絲帶吊牌已繫在樹上。紐約中央公園從1980年代起,每年都有人在一棵紀念樹上掛寵物的照片。你的絲帶會掛30天,慢慢褪色。褪色了,再來繫一條新的吧。'],
    more: ['🎀 리본을 하나 더 묶었어요. 지금 내 리본은 {n}개예요.', '🎀 You tied another ribbon. You have {n} ribbons on the tree.', '🎀 リボンをもう一つ結びました。あなたのリボンは{n}本です。', '🎀 又系了一条丝带,你的丝带共有{n}条。', '🎀 又繫了一條絲帶,你的絲帶共有{n}條。'],
    limit: ['🎀 리본은 하루에 하나예요. 오늘 묶은 리본은 나무를 두른 흰 울타리에 있어요. 내일 또 와 주세요.', '🎀 One ribbon a day. Today’s ribbon is tied to the white fence around the tree. See you tomorrow.', '🎀 リボンは一日ひとつです。今日のリボンは木を囲む白い柵に結んであります。また明日来てください。', '🎀 丝带每天一条。今天系的丝带在树周围的白色栅栏上。明天再来吧。', '🎀 絲帶每天一條。今天繫的絲帶在樹周圍的白色柵欄上。明天再來吧。'],
  },
  wish: {
    ask: ['소원 카드에 적을 말 (30자까지)', 'Your wish for the card (up to 30 characters)', 'ウィッシュカードに書くことば(30文字まで)', '写在心愿卡上的话(最多30字)', '寫在心願卡上的話(最多30字)'],
    first: ['🎉 소원 카드를 벽에 꽂았어요. 뉴욕 타임스스퀘어에서는 12월에 모은 소원 카드를 새해 자정에 컨페티로 뿌려요. 여기서는 하루가 지나면 그날의 카드가 컨페티가 되어 하늘로 날아가요. 내일 또 한 장 써 주세요.', '🎉 You pinned your wish to the wall. In Times Square, wishes collected in December are showered as confetti at midnight on New Year’s Eve. Here, each card turns into confetti and flies off after a day. Write another one tomorrow.', '🎉 ウィッシュカードを壁に留めました。ニューヨークのタイムズスクエアでは、12月に集めた願いのカードを新年の0時に紙吹雪にして降らせます。ここでは一日たつと、その日のカードが紙吹雪になって空へ舞います。また明日一枚書いてね。', '🎉 心愿卡已钉在墙上。纽约时代广场会把12月收集的心愿卡在新年零点化作彩纸撒下。在这里,一天之后,当天的卡片会变成彩纸飞向天空。明天再写一张吧。', '🎉 心願卡已釘在牆上。紐約時代廣場會把12月收集的心願卡在新年零點化作彩紙撒下。在這裡,一天之後,當天的卡片會變成彩紙飛向天空。明天再寫一張吧。'],
    more: ['🎉 소원 카드를 한 장 더 꽂았어요.', '🎉 You pinned another wish.', '🎉 カードをもう一枚留めました。', '🎉 又钉上了一张心愿卡。', '🎉 又釘上了一張心願卡。'],
    limit: ['🎉 소원 카드는 하루에 한 장이에요. 오늘 카드는 벽 가운데쯤에 있어요. 내일 또 써 주세요.', '🎉 One wish a day. Today’s card is near the middle of the wall. Write again tomorrow.', '🎉 カードは一日一枚です。今日のカードは壁のまんなかあたりにあります。また明日書いてね。', '🎉 心愿卡每天一张。今天的卡片在墙中间附近。明天再写吧。', '🎉 心願卡每天一張。今天的卡片在牆中間附近。明天再寫吧。'],
    flew: ['🎊 지난 소원 카드가 컨페티가 되어 날아갔어요. 지금까지 보낸 소원은 {n}장이에요.', '🎊 Your earlier wish has flown off as confetti. Wishes sent so far: {n}.', '🎊 前のカードが紙吹雪になって舞い上がりました。これまでに送った願いは{n}枚です。', '🎊 之前的心愿卡化作彩纸飞走了。至今送出的心愿共{n}张。', '🎊 之前的心願卡化作彩紙飛走了。至今送出的心願共{n}張。'],
  },
};
const M4 = (T, x, y, z, ry = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));
const SANS = '"Helvetica Neue",Arial,"Noto Sans KR","Noto Sans JP","Noto Sans SC",sans-serif';
const tagDate = (d) => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`; // 미국식 날짜
// 나중에 실사 모델(glb)을 꽂는 자리: 받으면 코드 모양을 숨기고 그 자리에 둠, 못 받으면 코드 모양 그대로
function swapModel(o, url, holder, codeObj, scale = 1) {
  if (!o.loadGLTF || !url) return;
  Promise.resolve().then(() => o.loadGLTF((o.assetBase || '') + url)).then((g) => { const s = g && (g.scene || g); if (!s || holder.userData.gone) return; s.scale.setScalar(scale); s.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); holder.add(s); codeObj.visible = false; o.refreshShadow && o.refreshShadow(); }).catch(() => {});
}

// ---------- 1) 세 촛불 밤샘 ----------
function createVigil(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, onDone = null, x, z, ry } = o;
  const L = langFn(langIdx), say = (s) => s && notify(s), day = daily('psw-us-vigil'), KEY = 'psw-us-vigil-lit', LIFE = 86400e3;
  const G = new T.Group(); G.name = 'us-vigil'; G.position.set(x, surfaceAt(x, z), z); G.rotation.y = ry; parent.add(G);
  // 받침대(호두나무 낮은 탁자) + 황동 쟁반 + 유리 랜턴 3개 + 아이보리 기둥초 3개(키 다름)
  const H = [0.12, 0.16, 0.2], X = [-0.17, 0, 0.17], TOP = 0.72;
  const P = [part(T, new T.BoxGeometry(0.62, 0.06, 0.36), 0x4a3324, M4(T, 0, TOP - 0.03, 0))];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push(part(T, new T.BoxGeometry(0.05, TOP - 0.06, 0.05), 0x3e2a1d, M4(T, sx * 0.26, (TOP - 0.06) / 2, sz * 0.13)));
  P.push(part(T, new T.BoxGeometry(0.5, 0.015, 0.16), 0xb8913f, M4(T, 0, TOP + 0.008, 0)));
  X.forEach((cx, i) => { P.push(part(T, new T.CylinderGeometry(0.04, 0.04, H[i], 16), 0xf3ead6, M4(T, cx, TOP + 0.015 + H[i] / 2, 0))); P.push(part(T, new T.CylinderGeometry(0.004, 0.004, 0.015, 5), 0x222222, M4(T, cx, TOP + 0.022 + H[i], 0))); });
  const base = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 })); base.name = 'us-vigil-stand'; base.castShadow = base.receiveShadow = true; G.add(base);
  const glassM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false });
  const glass = new T.Mesh(merge(T, X.map((cx, i) => part(T, new T.CylinderGeometry(0.065, 0.06, H[i] + 0.12, 18, 1, true), 0xffffff, M4(T, cx, TOP + 0.015 + (H[i] + 0.12) / 2, 0)))), glassM);
  glass.material.vertexColors = true; glass.renderOrder = 3; G.add(noPick(glass));
  // 불꽃 = 빛나는 판(점광원 없음). 꺼져 있을 땐 숨김
  const fm = new T.SpriteMaterial({ map: radialTex(T, '255,196,120'), color: 0xffd9a0, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const flames = X.map((cx, i) => { const s = new T.Sprite(fm); s.position.set(cx, TOP + 0.05 + H[i], 0); s.scale.set(0.06, 0.1, 1); s.visible = false; G.add(noPick(s)); return s; });
  const halo = new T.Sprite(new T.SpriteMaterial({ map: fm.map, color: 0xffb870, transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending })); halo.position.set(0, TOP + 0.2, 0); halo.scale.set(0.9, 0.7, 1); halo.visible = false; G.add(noPick(halo));
  // 작은 황동 이름표(먹색 글씨): 켜졌을 때 이름
  let plateTex = null; const plate = new T.Mesh(new T.PlaneGeometry(0.26, 0.06), new T.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.4, metalness: 0.4 }));
  plate.position.set(0, TOP - 0.03, 0.181); G.add(plate);
  const setPlate = (name) => { if (plateTex) plateTex.dispose(); plateTex = canvasTex(T, 256, 60, (g, w, h) => { g.fillStyle = '#d8b25a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e1a15'; g.font = `600 30px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name || '', w / 2, h / 2 + 1, w - 16); }); plate.material.map = plateTex; plate.material.color.set(0xffffff); plate.material.needsUpdate = true; };
  let lit = load(KEY, null); if (lit && !(Date.now() - lit.at < LIFE)) lit = null;
  let quietUntil = 0, quietName = '', busy = false;
  const show = (on) => { flames.forEach((f) => (f.visible = on)); halo.visible = on; if (on) setPlate(lit.name); };
  if (lit) show(true);
  async function onPick() {
    const li = L();
    if (busy) return true;
    if (performance.now() < quietUntil) { say(pickLang(TXT.vigil.wait, li)); return true; }
    if (day.n >= 1 && lit) { say(fill(pickLang(TXT.vigil.limit, li), { name: lit.name })); return true; }
    busy = true;
    const name = (await askText(ask, pickLang(TXT.vigil.ask, li), lit?.name || '', 20)) ?? null; busy = false;
    if (name == null) return true;
    lit = { at: Date.now(), name: name || pickLang(TXT.vigil.noname, li) }; save(KEY, lit); day.add();
    show(true); sfx('clack', { vol: 0.12 }); sfx('bell', { f0: 520, vol: 0.05, long: 2 });
    say(fill(pickLang(TXT.vigil.first, li), { name: lit.name })); quietUntil = performance.now() + 20000; quietName = lit.name;
    if (onDone) onDone({ kind: 'vigil', n: 1 });
    return true;
  }
  const rnd = rng(9);
  return {
    group: G, get lit() { return lit ? 1 : 0; },
    pickables: [{ mesh: G, kind: 'vigil', onPick }],
    update(t) {
      if (quietUntil && performance.now() >= quietUntil) { quietUntil = 0; say(fill(pickLang(TXT.vigil.done, L()), { name: quietName })); }
      if (lit && Date.now() - lit.at >= LIFE) { lit = null; show(false); }
      if (!halo.visible) return;
      flames.forEach((f, i) => { const k = 1 + Math.sin(t * 9 + i * 2.1) * 0.07 + (rnd() - 0.5) * 0.04; f.scale.set(0.06 * (2 - k), 0.1 * k, 1); });
      halo.material.opacity = 0.3 + Math.sin(t * 3.1) * 0.04;
    },
    dispose() { parent.remove(G); if (plateTex) plateTex.dispose(); fm.map.dispose(); disposeTree(G); },
  };
}

// ---------- 2) 사진·리본 나무 ----------
const RIB = ['#f6f1e7', '#f3c6cf', '#bcd7f2', '#f6dc8c', '#c9e4c5', '#d7c6ef']; // 새틴 리본 6색(빨강 없음)
function tagArt(g, w, h, k) { // 남들 태그: 글씨 없이 발자국 · 하트 + 흐린 줄
  g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, w, h); g.strokeStyle = RIB[(k * 3 + 1) % 6]; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = 'rgba(120,100,80,.35)'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.14, 0, 6.283); g.fill();
  g.strokeStyle = 'rgba(70,60,50,.3)'; g.lineWidth = 4; for (const y of [0.66, 0.78]) { g.beginPath(); g.moveTo(w * 0.22, h * y); g.lineTo(w * 0.78, h * y); g.stroke(); }
}
function tagMine(g, w, h, { text, date }) {
  g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24b'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#1e1a15'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 26px ${SANS}`; // 이름은 검정(빨간 글씨 금지)
  const lines = wrapLines(g, text || '', w * 0.8, 4); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.45 + (i - (lines.length - 1) / 2) * 30));
  g.font = `18px ${SANS}`; g.fillStyle = '#7a6440'; g.fillText(tagDate(date), w / 2, h * 0.88);
}
// (2026-12-23 대표 의견: 원뿔을 쌓은 만화풍 → 주변 실사 나무와 어울리게) 실제 전나무처럼 층층이 처진 가지 + 솔잎 그림 카드. 키 1m 기준, 바깥 둘레는 env(y)
const firEnv = (y) => Math.max(0.03, 0.36 - (y - 0.26) * 0.42);
function needleTex(T) { // 가지 하나: 왼쪽 가운데에서 오른쪽 끝으로 뻗는 잔가지 + 짧은 솔잎(배경 투명)
  return canvasTex(T, 256, 128, (g, w, h) => {
    const r = rng(7), G = ['#1f3d27', '#24482c', '#2c5434', '#33603b', '#3d6c45', '#4a7a4f'];
    const twig = (x0, y0, x1, y1, n, len) => {
      g.strokeStyle = '#4a3b2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      for (let i = 0; i < n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, l = len * (1 - k * 0.55), a = Math.atan2(y1 - y0, x1 - x0);
        for (const sd of [-1, 1]) { const b = a + sd * (0.75 + r() * 0.5); g.strokeStyle = G[(r() * G.length) | 0]; g.lineWidth = 1.6 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } }
    };
    g.lineCap = 'round'; twig(4, h / 2, w - 6, h / 2, 70, 22);
    for (let i = 0; i < 9; i++) { const k = 0.12 + i * 0.09, x = w * k, sd = i % 2 ? -1 : 1, L = (1 - k) * h * 0.48; twig(x, h / 2, x + L * 0.75, h / 2 + sd * L * 0.8, 22, 14 * (1 - k * 0.5)); }
  });
}
function codeFir(T, rnd = rng(5)) {
  const core = merge(T, [part(T, new T.CylinderGeometry(0.008, 0.035, 0.98, 7), 0x4a3426, M4(T, 0, 0.49, 0)), part(T, new T.ConeGeometry(0.15, 0.66, 9), 0x24432c, M4(T, 0, 0.6, 0))]);
  const P = [], N = [], UV = [], C = [], m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  const card = new T.PlaneGeometry(1, 1).translate(0.5, 0, 0).toNonIndexed(), cp = card.attributes.position, cu = card.attributes.uv;
  const add = (y, a, len, droop, roll, shade) => {
    m.compose(v.set(Math.sin(a) * 0.02, y, Math.cos(a) * 0.02), q.setFromEuler(e.set(roll, a - Math.PI / 2, -droop, 'YZX')), one).multiply(new T.Matrix4().makeScale(len, Math.max(0.05, len * 0.6), 1));
    for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i).applyMatrix4(m); P.push(v.x, v.y, v.z); const n = new T.Vector3(v.x, (v.y - 0.45) * 0.6 + 0.35, v.z).normalize(); N.push(n.x, n.y, n.z); UV.push(cu.getX(i), cu.getY(i)); C.push(shade, shade, shade); }
  };
  for (let y = 0.25; y < 0.95; y += 0.045 + rnd() * 0.02) { // 맨 아래 가지는 흰 울타리(반지름 1.8m) 안쪽에서 끝나게
    const env = firEnv(y), nb = Math.max(5, Math.round(6 + env * 14)), a0 = rnd() * 6.28, low = 1 - (y - 0.25) / 0.7;
    for (let b = 0; b < nb; b++) {
      const a = a0 + (b / nb) * 6.28 + (rnd() - 0.5) * 0.4, droop = 0.18 + low * 0.28 + rnd() * 0.1, len = Math.min(env, 0.33) * (0.92 + rnd() * 0.12) / Math.cos(droop), sh = 0.72 + rnd() * 0.3 + (1 - low) * 0.08;
      add(y, a, len, droop, 1.0, sh); add(y, a, len * 0.92, droop + 0.05, -1.0, sh * 0.9);
    }
  }
  for (let k = 0; k < 3; k++) add(0.93, k * 2.09, 0.1, -1.25, 0.6, 1); // 꼭대기 새순
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeBoundingSphere(); card.dispose();
  const tex = needleTex(T), G = new T.Group();
  G.add(new T.Mesh(core, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: 0x1e3c28, emissiveIntensity: 0.6 })));
  G.add(new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, alphaTest: 0.4, side: T.DoubleSide, vertexColors: true, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.32 }))); // 밤에 검게 뭉개지지 않게 잎 자체 밝기 조금
  return G;
}
function fairyLights(T, rnd) { // (2026-12-22) 꼬마전구: 가지 바깥 둘레를 따라 따뜻한 흰빛·금빛, 천천히 반짝임. 점 한 번 그리기, 점광원 없음
  const P = [], B = [];
  for (let i = 0; i < 74; i++) { const y = 0.25 + rnd() * 0.65, rr = Math.min(firEnv(y), 0.33) * (0.82 + rnd() * 0.2), a = rnd() * Math.PI * 2; P.push(Math.sin(a) * rr, y - 0.04, Math.cos(a) * rr); B.push(rnd() < 0.3 ? [1, 0.74, 0.36] : [1, 0.88, 0.66], rnd() * 6.28, 1.1 + rnd() * 1.6); }
  const g = new T.BufferGeometry(), col = new Float32Array(P.length); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  const points = noPick(new T.Points(g, new T.PointsMaterial({ size: 0.2, map: radialTex(T, '255,226,170'), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }))); points.name = 'us-ribbon-lights';
  let last = -1; const tick = (t) => { if (t - last < 0.08) return; last = t; for (let i = 0; i < B.length; i += 3) { const k = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * B[i + 2] + B[i + 1])), c = B[i]; col[i] = c[0] * k; col[i + 1] = c[1] * k; col[i + 2] = c[2] * k; } g.attributes.color.needsUpdate = true; };
  tick(0); return { points, tick };
}
function createRibbonTree(o) {
  const { T, x, z, ry, models = {} } = o;
  const R = 1.8, SIDES = 10, RAILS = [0.55, 0.85], PER = 4, AP = R * Math.cos(Math.PI / SIDES), SIDE = 2 * R * Math.sin(Math.PI / SIDES);
  const slots = [];
  for (let j = 0; j < SIDES; j++) {
    const th = (j * Math.PI * 2) / SIDES, nx = Math.sin(th), nz = Math.cos(th), tx = Math.cos(th), tz = -Math.sin(th), front = nz > -0.01;
    for (const y of RAILS) for (let i = 0; i < PER; i++) { const u = ((i + 0.5) / PER - 0.5) * SIDE * 0.9; slots.push([nx * (AP + 0.04) + tx * u, y, nz * (AP + 0.04) + tz * u, front ? 1 : -1, front ? th : th - Math.PI]); }
  }
  const rack = createWishRack({
    ...o, name: 'us-ribbon', kind: 'ribbon', x, z, ry, slots, rows: 1, h0: RAILS[1], dh: 0, fillRatio: 0.55, keep: 7, life: 30 * 86400, key: 'psw-us-ribbon', perDay: 1, txt: TXT.ribbon,
    look: { shape: 'card', w: 0.11, h: 0.15, cord: 0.05, cordColor: 0xf3c6cf, ribbon: 0.03, art: tagArt, mine: tagMine, maxChars: 30 },
  });
  const G = rack.group, P = [];
  // 흰 말뚝 울타리(10각) + 흙
  for (let j = 0; j < SIDES; j++) {
    const th = (j * Math.PI * 2) / SIDES, a = th + Math.PI / SIDES;
    P.push(part(T, new T.BoxGeometry(0.07, 1.0, 0.04), 0xf4f1ea, M4(T, Math.sin(a) * R, 0.5, Math.cos(a) * R, a)));
    P.push(part(T, new T.ConeGeometry(0.05, 0.08, 4), 0xf4f1ea, M4(T, Math.sin(a) * R, 1.04, Math.cos(a) * R, a + Math.PI / 4)));
    for (const y of RAILS) P.push(part(T, new T.BoxGeometry(SIDE, 0.05, 0.03), 0xf4f1ea, M4(T, Math.sin(th) * AP, y, Math.cos(th) * AP, th)));
  }
  P.push(part(T, new T.CylinderGeometry(1.5, 1.55, 0.08, 20), 0x4e3d2c, M4(T, 0, 0.04, 0)));
  const fence = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); fence.name = 'us-ribbon-fence'; fence.castShadow = fence.receiveShadow = true; G.add(fence);
  const tree = codeFir(T); tree.scale.setScalar(5); tree.position.y = 0.06; tree.name = 'us-ribbon-tree'; for (const c of tree.children) c.castShadow = c.receiveShadow = true; G.add(tree);
  const lights = fairyLights(T, rng(47)); tree.add(lights.points); // (2026-12-22) 밤에 검은 원뿔로 보여서(펫스타웨이 창 의견) 잎 자체 밝기 + 꼬마전구. 실사 모델로 바뀌면 나무와 같이 숨음
  const holder = new T.Group(); G.add(holder); swapModel(o, models.tree, holder, tree, 1);
  // 나무에 묶인 리본(장식, 누르기 없음): 6색이 바람에 살짝 흔들림
  const NR = 30, rnd = rng(31), RB = [];
  const ribGeo = (() => { const g = new T.BoxGeometry(0.03, 0.36, 0.003); g.translate(0, -0.18, 0); return g; })();
  const rib = noPick(new T.InstancedMesh(ribGeo, new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1, side: T.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.16 }), NR)); rib.frustumCulled = false; rib.castShadow = false; G.add(rib);
  for (let i = 0; i < NR; i++) { const y = 1.3 + rnd() * 1.6, rr = Math.min(firEnv(y / 5), 0.33) * 5 * 0.95 + 0.03, a = i * 2.39996; RB.push({ a, y, r: Math.max(0.35, rr), ph: rnd() * 6.28 }); rib.setColorAt(i, new T.Color(RIB[i % 6])); }
  rib.instanceColor.needsUpdate = true;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  const pose = (t) => { RB.forEach((b, i) => { v.set(Math.sin(b.a) * b.r, b.y, Math.cos(b.a) * b.r); q.setFromEuler(e.set(Math.sin(t * 1.7 + b.ph) * 0.12, b.a, Math.sin(t * 1.3 + b.ph) * 0.08)); rib.setMatrixAt(i, m4.compose(v, q, one)); }); rib.instanceMatrix.needsUpdate = true; };
  pose(0);
  return { group: G, mineCount: rack.mineCount, pickables: rack.pickables, update(t) { rack.update(t); pose(t); lights.tick(t); }, dispose() { holder.userData.gone = true; ribGeo.dispose(); rack.dispose(); } };
}

// ---------- 3) 컨페티 소원 벽 ----------
const CARD = ['#fff3b0', '#ffd6e0', '#cfe8ff', '#d9f5d0', '#ffe2c2', '#e6dcff'];
function cardArt(g, w, h, k) { g.fillStyle = CARD[(k * 5 + 2) % 6]; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,50,40,.28)'; g.lineWidth = 4; for (const y of [0.4, 0.58, 0.76]) { g.beginPath(); g.moveTo(w * 0.15, h * y); g.lineTo(w * 0.85, h * y); g.stroke(); } }
function cardMine(g, w, h, { text, date }) {
  g.fillStyle = '#fffdf3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4a93c'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#1e1a15'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 22px ${SANS}`;
  const lines = wrapLines(g, text || '', w * 0.84, 3); lines.forEach((ln, i) => g.fillText(ln, w / 2, h * 0.46 + (i - (lines.length - 1) / 2) * 25));
  g.font = `15px ${SANS}`; g.fillStyle = '#7a6440'; g.fillText(tagDate(date), w / 2, h * 0.87);
}
function createWishWall(o) {
  const { T, x, z, ry, notify = () => {}, langIdx = 0, models = {} } = o;
  const L = langFn(langIdx), BW = 3, BH = 2, BY = 0.55, COLS = 9, ROWS = 5;
  const slots = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) slots.push([-BW / 2 + ((c + 0.5) * BW) / COLS + (r % 2 ? 0.05 : -0.05), BY + BH - 0.12 - r * 0.38, 0.06, 1, 0]);
  const rack = createWishRack({
    ...o, name: 'us-wish', kind: 'wish', x, z, ry, slots, rows: 1, h0: BY + BH, dh: 0, fillRatio: 0.62, keep: 5, life: 86400, key: 'psw-us-wish', perDay: 1, txt: TXT.wish,
    look: { shape: 'card', w: 0.24, h: 0.17, cord: 0.012, cordColor: 0xc23b2e, ribbon: 0, art: cardArt, mine: cardMine, maxChars: 30 },
  });
  const G = rack.group;
  // 코르크 판 + 검은 틀 + 기둥 2 + 위 전광판(가상 이름 STARLIGHT WISHES)
  const cork = canvasTex(T, 512, 344, (g, w, h) => { g.fillStyle = '#b98a56'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${90 + r() * 60 | 0},${60 + r() * 40 | 0},${30 + r() * 20 | 0},.35)`; g.fillRect(r() * w, r() * h, 2, 2); } });
  const board = new T.Mesh(new T.BoxGeometry(BW, BH, 0.06), [0, 1, 2, 3].map(() => new T.MeshStandardMaterial({ color: 0x1d1d22, roughness: 0.6 })).concat([new T.MeshStandardMaterial({ map: cork, roughness: 0.9 }), new T.MeshStandardMaterial({ color: 0x1d1d22, roughness: 0.6 })]));
  board.position.set(0, BY + BH / 2, 0); board.castShadow = board.receiveShadow = true; G.add(board);
  const P = []; for (const s of [-1, 1]) P.push(part(T, new T.BoxGeometry(0.12, BY + BH + 0.75, 0.12), 0x2a2a30, M4(T, s * (BW / 2 + 0.08), (BY + BH + 0.75) / 2, -0.02)));
  P.push(part(T, new T.BoxGeometry(BW + 0.4, 0.5, 0.16), 0x15151a, M4(T, 0, BY + BH + 0.38, -0.02)));
  const frame = new T.Mesh(merge(T, P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 })); frame.castShadow = frame.receiveShadow = true; G.add(frame);
  const signTex = canvasTex(T, 1024, 128, (g, w, h) => { g.fillStyle = '#07070c'; g.fillRect(0, 0, w, h); g.font = `800 64px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd66b'; g.shadowColor = '#ffb347'; g.shadowBlur = 18; g.fillText('★ STARLIGHT WISHES ★', w / 2, h / 2 + 2); });
  const sign = new T.Mesh(new T.PlaneGeometry(BW + 0.3, 0.42), new T.MeshBasicMaterial({ map: signTex })); sign.position.set(0, BY + BH + 0.38, 0.065); G.add(noPick(sign));
  const holder = new T.Group(); G.add(holder); swapModel(o, models.wall, holder, frame, 1);
  // 컨페티(움직이는 것이라 그림자 끔): 내 카드가 날아갈 때 · 꽂을 때 한 번
  const N = 160, conf = noPick(new T.InstancedMesh(new T.PlaneGeometry(0.035, 0.022), new T.MeshBasicMaterial({ side: T.DoubleSide }), N)); conf.frustumCulled = false; conf.castShadow = false; conf.visible = false; G.add(conf);
  const cr = rng(17), CP = []; for (let i = 0; i < N; i++) { CP.push({}); conf.setColorAt(i, new T.Color(['#ffd34d', '#ff8fb1', '#7cc7ff', '#9be08a', '#ffffff', '#c7a6ff'][i % 6])); } conf.instanceColor.needsUpdate = true;
  let burstT = -1;
  const burst = (t) => { burstT = t; conf.visible = true; CP.forEach((p) => { p.x = (cr() - 0.5) * BW; p.y = BY + BH + 0.2 + cr() * 0.4; p.z = 0.15 + cr() * 0.3; p.vx = (cr() - 0.5) * 1.2; p.vy = 1.2 + cr() * 1.6; p.vz = 0.3 + cr() * 0.8; p.r = cr() * 6; p.w = 3 + cr() * 6; }); };
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  // 날아간 카드 세기: 꽂은 날이 오늘이 아니면 '날아감'(키트 life 86400 초가 지나면 판에서 빠짐)
  const SENT = 'psw-us-wish-sent', st = load(SENT, { n: 0, last: null });
  let pendingFly = !!(st.last && st.last !== new Date().toDateString());
  const orig = rack.pickables[0].onPick;
  const onPick = (h) => {
    if (pendingFly) { pendingFly = false; st.n += 1; st.last = null; save(SENT, st); burst(performance.now() / 1000); notify(fill(pickLang(TXT.wish.flew, L()), { n: st.n })); return true; }
    const before = rack.mineCount();
    return Promise.resolve(orig(h)).then((r) => { if (rack.mineCount() > before) { st.last = new Date().toDateString(); save(SENT, st); burst(performance.now() / 1000); } return r; });
  };
  return {
    group: G, mineCount: rack.mineCount, pickables: [{ mesh: G, kind: 'wish', onPick }],
    update(t, dt = 1 / 60) {
      rack.update(t);
      if (burstT < 0) return;
      const now = performance.now() / 1000, age = now - burstT;
      if (age > 6) { burstT = -1; conf.visible = false; return; }
      const d = Math.min(dt || 1 / 60, 0.05);
      CP.forEach((p, i) => { p.vy -= 2.2 * d; p.vx *= 0.99; p.vz *= 0.99; if (p.vy < -0.6) p.vy = -0.6; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; p.r += p.w * d; v.set(p.x, Math.max(0.02, p.y), p.z); q.setFromEuler(e.set(p.r, p.r * 0.7, p.r * 0.3)); conf.setMatrixAt(i, m4.compose(v, q, one)); });
      conf.instanceMatrix.needsUpdate = true;
    },
    dispose() { holder.userData.gone = true; cork.dispose(); signTex.dispose(); rack.dispose(); },
  };
}

export function createUsaExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, refreshShadow = () => {}, onDone = null, spots = {}, loadGLTF = null, assetBase = '', models = {} } = o;
  const SP = { vigil: { ...SP0.vigil, ...spots.vigil }, ribbon: { ...SP0.ribbon, ...spots.ribbon }, wish: { ...SP0.wish, ...spots.wish } };
  const group = new T.Group(); group.name = 'us-exp'; parent.add(group);
  const base = { T, parent: group, surfaceAt, notify, langIdx, ask, refreshShadow, onDone, loadGLTF, assetBase, models };
  const vigil = createVigil({ ...base, ...SP.vigil });
  const ribbon = createRibbonTree({ ...base, ...SP.ribbon });
  const wish = createWishWall({ ...base, ...SP.wish });
  refreshShadow();
  return {
    group, spots: SP, blocks: usaExpBlocks(SP), parts: { vigil, ribbon, wish },
    get lit() { return vigil.lit; }, // 오늘 촛불이 켜져 있으면 1 (장면이 자유의 여신상 횃불을 조금 밝힐 때 씀)
    update(t, dt) { vigil.update(t); ribbon.update(t); wish.update(t, dt); },
    pickables: [...vigil.pickables, ...ribbon.pickables, ...wish.pickables],
    dispose() { vigil.dispose(); ribbon.dispose(); wish.dispose(); parent.remove(group); },
  };
}
