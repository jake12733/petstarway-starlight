// 테마2 등대 섬(LH) · 체험 묶음 lighthouse-exp.js (2026-12-22, U8A1 작업창)
// 12-21 대표 지시(exp-kit.js 머리말): 추모 공간 사이사이에 '다시 찾아오고 싶게 만드는' 체험. 실사 모델 없이 코드 모양.
// 근거: 719S 조사 sessions\2026-12-20_719S41K3nktpOs5O\artifacts\themes\research\조사_궁궐_등대.md 2장(해안 등대 정원) 추천 TOP3.
//   (2026-12-25 대표 지시로 1번 등대 점등(일지 받침 · 배 종 · 금빛 불빛)은 없앰. 아래 두 줄은 옛 설명)
//   1. 등대 점등 (Light a Beacon)  등대 뒤 등대지기 일지에 이름 → 배 종을 치면 이름마다 1번 → 등대가 금빛으로 노을 언덕(1번 추모관) 쪽을 비춤.
//      미국 Split Rock 등대가 해마다 11/10 이름을 부르며 배 종을 치고 등을 켜는 의례(1985~). 이름은 하루 1개(같은 이름은 한 번만), 점등은 하루 1번.
//   2. 바람 전화 (Wind Phone)      북서쪽 언덕의 흰 부스. 수화기를 들고 아이에게 한 줄. 2010년 일본 오쓰치 사사키 이타루 씨의 선 없는 전화.
//      신호음 · '아이가 대답하는' 소리 없음. 적은 말은 이 기기에만(비공개). 하루 3번, 지난번에 남긴 말을 다시 보여 줌.
//   3. 모래에 이름 쓰기            동쪽 바닷가 모래톱. 유목 막대로 이름을 쓰면 24시간 뒤 밀물이 지움. 하루 3개.
// 하지 않는 것(조사 2장 C절): 병 편지 바다에 던지기, 갈매기 먹이, 돌탑 쌓기, 나비 · 풍선 날리기.
// 규격(일본 japan-exp.js 와 같음): createLighthouseExperiences({ T, parent, surfaceAt, notify, langIdx, ask, refreshShadow, onDone, spots })
//   → { group, spots, lit, update(t, dt), pickables: [{ mesh, kind, onPick(hit) }], dispose() }   (lit = 점등 불빛 0..1, 기존 회전 불빛을 줄일 때 씀)
//   길 막기는 lhExpBlocked(x, z) 를 장면 blocked() 에. 넣는 법은 등대섬_체험지점_모듈안내.md
import { canvasTex, askText, daily, load, save, pickLang, fill, sfx, disposeTree, part, merge } from './exp-kit.js?v=20261222s1';

// 키트 구판(저장소 ?v=20261222x1)에는 없는 작은 도우미라 여기 둠 (어느 판과 붙어도 돎)
const langFn = (v) => () => (typeof v === 'function' ? v() : v) || 0;
const noPick = (m) => { m.raycast = () => {}; return m; };
const clean = (s, n) => Array.from(String(s ?? '').replace(/[\u0000-\u001f\u007f<>&"'`]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, n).join('');

// 자리 (장면 충돌 지도 collision-v21 · 높이 지도 heightmap-v2 로 반지름 2.5m 안이 비어 있는 곳). ry = 앞면이 보는 방향(0 = +z), 추모관 문과 같은 규칙
export const LH_EXP_SPOTS = {
  phone: { x: -28, z: -21, ry: 0.93 }, // 북서쪽 언덕(7번 추모관 문에서 8m). 열린 앞면이 섬 가운데, 안에서는 노을 바다를 봄
  sand: { x: 33, z: -6.5, ry: -1.38 }, // 동쪽 바닷가(3번 추모관 문에서 7.5m). 뭍 쪽에서 읽힘, 거품 줄은 바다 쪽
};
// 공용 미니맵 extras 용 (icon · 5개 언어 label · x · z · ry)
export const LH_EXP_MAP = [
  { id: 'phone', icon: '☎️', label: ['바람 전화', 'Wind Phone', '風の電話', '风之电话', '風之電話'], ...LH_EXP_SPOTS.phone },
  { id: 'sand', icon: '🏖️', label: ['모래에 이름 쓰기', 'Names in the Sand', '砂に名前を書く', '在沙滩写名字', '在沙灘寫名字'], ...LH_EXP_SPOTS.sand },
];
// 길 막기: 자리 기준 [좌우 u, 앞뒤 w, 반지름]. 모래톱은 밟고 다님
const BLOCK = { phone: [[0, 0, 0.85], [0.78, 0.5, 0.3]] };
export function lhExpBlocked(x, z, spots = LH_EXP_SPOTS) {
  for (const id in BLOCK) {
    const s = spots[id], c = Math.cos(s.ry || 0), n = Math.sin(s.ry || 0);
    for (const [u, w, r] of BLOCK[id]) { const px = s.x + u * c + w * n, pz = s.z - u * n + w * c; if ((x - px) ** 2 + (z - pz) ** 2 < r * r) return true; }
  }
  return false;
}

const TXT = {
  phone: {
    sign: ['바람 전화', 'Wind Phone', '風の電話', '风之电话', '風之電話'],
    signSub: ['선 없는 전화 · 2010 일본 오쓰치에서 시작', 'A phone with no line · from Otsuchi, Japan, 2010', '線のない電話 · 2010年 岩手県大槌町から', '没有电话线的电话 · 2010年始于日本大槌町', '沒有電話線的電話 · 2010年始於日本大槌町'],
    ask: ['수화기를 들었어요. 아이에게 하고 싶은 한마디 (40자까지)', 'You lift the receiver. One line for your little one (up to 40 characters)', '受話器を取りました。あの子に伝えたいひとこと(40文字まで)', '拿起了听筒。想对毛孩子说的一句话(最多40字)', '拿起了聽筒。想對毛孩子說的一句話(最多40字)'],
    last: ['\n(지난번에 남긴 말: {text})', '\n(Last time you said: {text})', '\n(前回のことば: {text})', '\n(上次说的话:{text})', '\n(上次說的話:{text})'],
    first: ['☎️ 바람이 대신 전해 줄 거예요. 이 전화는 선이 없어요. 2010년 일본 이와테현 오쓰치의 바닷가 언덕에 사사키 이타루 씨가 놓은 "바람 전화"에서 왔고, 지금은 17개 나라 400곳이 넘어요. 적은 말은 이 기기에만 남고 아무에게도 보이지 않아요. (모두 {total}번째 통화)', '☎️ The wind will carry it for you. This phone has no line. It comes from the "wind phone" Itaru Sasaki placed on a seaside hill in Otsuchi, Japan, in 2010; there are now over 400 in 17 countries. What you write stays only on this device, unseen by anyone. (Call #{total})', '☎️ 風が代わりに届けてくれます。この電話は線がつながっていません。2010年に佐々木格さんが岩手県大槌町の海辺の丘に置いた「風の電話」から来ていて、今は17か国400か所を超えます。書いた言葉はこの端末にだけ残り、誰にも見えません。(通算{total}回目)', '☎️ 风会替你传达。这部电话没有线。它来自2010年佐佐木格先生放在日本岩手县大槌町海边山丘上的“风之电话”,如今已遍布17个国家400多处。写下的话只留在这台设备上,任何人都看不到。(第{total}次通话)', '☎️ 風會替你傳達。這部電話沒有線。它來自2010年佐佐木格先生放在日本岩手縣大槌町海邊山丘上的「風之電話」,如今已遍布17個國家400多處。寫下的話只留在這台裝置上,任何人都看不到。(第{total}次通話)'],
    more: ['☎️ {total}번째 통화예요. 바람이 대신 전해 줄 거예요. 적은 말은 이 기기에만 남아요.', '☎️ Call #{total}. The wind will carry it. Your words stay only on this device.', '☎️ 通算{total}回目の電話です。風が代わりに届けてくれます。言葉はこの端末にだけ残ります。', '☎️ 第{total}次通话。风会替你传达。写下的话只留在这台设备上。', '☎️ 第{total}次通話。風會替你傳達。寫下的話只留在這台裝置上。'],
    limit: ['☎️ 오늘은 {max}번 통화했어요. 수화기를 내려놓고 잠시 바다를 바라봐요. 내일 다시 걸어 주세요.', "☎️ You've made {max} calls today. Hang up and look at the sea for a while. Call again tomorrow.", '☎️ 今日は{max}回電話しました。受話器を置いて、しばらく海を眺めましょう。また明日かけてください。', '☎️ 今天已经通话{max}次了。放下听筒,看一会儿大海吧。明天再打来。', '☎️ 今天已經通話{max}次了。放下聽筒,看一會兒大海吧。明天再打來。'],
  },
  sand: {
    ask: ['유목 막대로 모래에 쓸 이름 (10자까지)', 'Name to write in the sand with driftwood (up to 10 characters)', '流木で砂に書く名前(10文字まで)', '用浮木写在沙滩上的名字(最多10个字)', '用浮木寫在沙灘上的名字(最多10個字)'],
    first: ["🏖️ 유목 막대로 모래에 '{name}' 이름을 썼어요. 모래 위 이름은 24시간 뒤 밀물이 지워요. 내일 또 와서 다시 써 주세요.", "🏖️ You wrote '{name}' in the sand with driftwood. The tide will wash it away in 24 hours, so come back and write it again tomorrow.", '🏖️ 流木で砂に「{name}」と書きました。砂の名前は24時間後に満ち潮が消していきます。また明日書きに来てね。', '🏖️ 用浮木在沙滩上写下了「{name}」。24小时后潮水会把它抹去,明天再来写吧。', '🏖️ 用浮木在沙灘上寫下了「{name}」。24小時後潮水會把它抹去,明天再來寫吧。'],
    more: ["🏖️ '{name}' 이름도 썼어요. 오늘 {left}개 더 쓸 수 있어요.", "🏖️ You also wrote '{name}'. {left} more today.", '🏖️ 「{name}」も書きました。今日はあと{left}つ書けます。', '🏖️ 也写下了「{name}」。今天还能再写{left}个。', '🏖️ 也寫下了「{name}」。今天還能再寫{left}個。'],
    last: ["🏖️ '{name}' 이름까지 오늘 {max}개를 다 썼어요. 밀물이 지우면 내일 다시 써 주세요.", "🏖️ With '{name}' you've written all {max} today. When the tide clears them, write again tomorrow.", '🏖️ 「{name}」で今日の{max}つを書き終えました。潮が消したら、また明日。', '🏖️ 写完「{name}」,今天的{max}个都写好了。潮水抹去后明天再来写吧。', '🏖️ 寫完「{name}」,今天的{max}個都寫好了。潮水抹去後明天再來寫吧。'],
    limit: ['🏖️ 오늘은 이름을 {max}개 썼어요. 밀물이 지우면 내일 다시 쓸 수 있어요.', "🏖️ You've written {max} names today. Write again tomorrow after the tide.", '🏖️ 今日は名前を{max}つ書きました。潮が消したら、また明日書けます。', '🏖️ 今天已经写了{max}个名字。潮水抹去后明天再写吧。', '🏖️ 今天已經寫了{max}個名字。潮水抹去後明天再寫吧。'],
  },
};
const DAY = 86400000, P_MAX = 3, S_MAX = 3;
const FONT = '"Noto Sans KR","Noto Sans JP","Noto Sans SC",sans-serif';
function fitFont(g, text, maxW, size, weight = 700) { let s = size; do { g.font = `${weight} ${s}px ${FONT}`; s -= 4; } while (g.measureText(text).width > maxW && s > 18); }

export function createLighthouseExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, ask = null, refreshShadow = null, onDone = null, spots = {}, loadGLTF = null, assetBase = '', models = {} } = o;
  const SP = { ...LH_EXP_SPOTS, ...spots }, li = langFn(langIdx), say = (s) => { if (s) notify(s); }, L = (arr, v) => fill(pickLang(arr, li()), v);
  const root = new T.Group(); root.name = 'lh-exp'; parent.add(root);
  const texs = [], picks = [];
  const warn = (e) => console.warn('[lh-exp]', e);
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
  const vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), hit = new T.MeshBasicMaterial({ visible: false });
  const mesh = (geo, m, g, cast = false) => { const ms = new T.Mesh(geo, m); ms.castShadow = cast; ms.receiveShadow = true; g.add(ms); return ms; };
  const solid = (g, parts) => mesh(merge(T, parts), vc, g, true); // 멈춰 있는 부분은 한 덩어리 (그리기 1번)
  const box = (g, w, h, d, x, y, z) => { const ms = mesh(new T.BoxGeometry(w, h, d), hit, g); ms.position.set(x, y, z); return ms; }; // 누르기 판정 상자
  const place = (s) => { const g = new T.Group(); g.position.set(s.x, surfaceAt(s.x, s.z) || 0, s.z); g.rotation.y = s.ry || 0; root.add(g); return g; };
  const tex = (w, h, draw) => { const t = canvasTex(T, w, h, draw); texs.push(t); return t; };
  const redraw = (t, draw) => { const c = t.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; };
  const pick = (m, kind, fn) => picks.push({ mesh: m, kind, onPick: () => { try { Promise.resolve(fn()).catch(warn); } catch (e) { warn(e); } return true; } });
  const glowMat = (map, extra = {}) => new T.MeshBasicMaterial({ map, color: 0xffcf7a, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: T.AdditiveBlending, ...extra });
  const WOOD = 0x7a5636, WHITE = 0xf1eee6, BLACK = 0x1b1b1d;
  let lastT = 0, disposed = false;
  // 실사 모델 자리: models = { phone: '파일.glb', sand: '파일.glb' } 를 주면 받는 대로 코드 모양을 숨김 (원점 = 자리, 앞 = +z).
  // 움직이는 것 · 글자 있는 판(keep)은 코드 그대로 두고, 누르기 상자도 그대로.
  const swap = (g, file, keep) => {
    if (!loadGLTF || !file) return;
    loadGLTF(assetBase + file).then((m) => {
      if (disposed) return;
      for (const c of g.children) if (c.isMesh && c.material !== hit && !keep.includes(c)) c.visible = false;
      m.scene.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); g.add(m.scene);
      try { refreshShadow?.(); } catch (e) { warn(e); }
    }).catch((e) => console.warn('[lh-exp] 모델 못 받음 → 코드 모양 유지', e));
  };

  // ---------- 2) 바람 전화: 흰 부스 · 검정 다이얼 전화 · 안내판 ----------
  const pG = place(SP.phone), pKey = 'psw-lh-phone', pDay = daily('psw-lh-phone-day');
  const pp = [];
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) pp.push(part(T, new T.BoxGeometry(0.07, 2.3, 0.07), WHITE, M4(x, 1.15, z)));
  pp.push(part(T, new T.BoxGeometry(1.18, 0.09, 1.18), WHITE, M4(0, 2.34, 0)), part(T, new T.BoxGeometry(1.0, 0.08, 1.0), 0xdcd6c8, M4(0, 0.04, 0)));
  for (const y of [0.78, 1.5]) for (const [x, z, w, d] of [[0, -0.5, 0.94, 0.04], [-0.5, 0, 0.04, 0.94], [0.5, 0, 0.04, 0.94]]) pp.push(part(T, new T.BoxGeometry(w, 0.035, d), WHITE, M4(x, y, z)));
  pp.push(part(T, new T.BoxGeometry(0.52, 0.03, 0.26), WOOD, M4(0, 1.0, -0.35)), part(T, new T.BoxGeometry(0.22, 0.08, 0.17), BLACK, M4(-0.08, 1.055, -0.37))); // 선반 · 전화기
  pp.push(part(T, new T.CylinderGeometry(0.05, 0.05, 0.012, 16), WHITE, M4(-0.08, 1.1, -0.33, 0.5)), part(T, new T.BoxGeometry(0.15, 0.004, 0.2), 0xf6f0e0, M4(0.15, 1.017, -0.34))); // 다이얼 · 노트
  pp.push(part(T, new T.BoxGeometry(0.06, 1.3, 0.06), WOOD, M4(0.78, 0.65, 0.5))); // 안내판 기둥
  solid(pG, pp);
  const glass = mesh(merge(T, [[0, -0.5, 0], [-0.5, 0, Math.PI / 2], [0.5, 0, Math.PI / 2]].map(([x, z, ry]) => part(T, new T.PlaneGeometry(0.94, 2.1), WHITE, M4(x, 1.2, z, 0, ry)))),
    new T.MeshStandardMaterial({ color: 0xd4e8ef, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), pG);
  glass.receiveShadow = false; noPick(glass);
  const handset = mesh(new T.BoxGeometry(0.25, 0.04, 0.06), new T.MeshStandardMaterial({ color: BLACK, roughness: 0.45 }), pG); handset.position.set(-0.08, 1.115, -0.41); // 움직임: 그림자 없음
  const signTex = tex(512, 300, (g, w, h) => {
    g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a7b64'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2d2a26'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, pickLang(TXT.phone.sign, li()), w - 60, 64); g.fillText(pickLang(TXT.phone.sign, li()), w / 2, h * 0.38);
    g.fillStyle = '#5a5248'; fitFont(g, pickLang(TXT.phone.signSub, li()), w - 50, 26, 500); g.fillText(pickLang(TXT.phone.signSub, li()), w / 2, h * 0.72);
  });
  const sign = mesh(new T.PlaneGeometry(0.5, 0.29), new T.MeshStandardMaterial({ map: signTex, roughness: 0.8 }), pG); sign.position.set(0.78, 1.36, 0.535);
  const boothHit = box(pG, 1.1, 2.3, 1.1, 0, 1.15, 0);
  let callT = -9, calling = false;
  pick(boothHit, 'lh-phone', async () => {
    if (calling) return;
    if (pDay.n >= P_MAX) { say(L(TXT.phone.limit, { max: P_MAX })); return; }
    calling = true; callT = lastT; sfx('clack', { vol: 0.22 }); // 수화기 드는 소리만(신호음 없음)
    try {
      const v = load(pKey, []), log = Array.isArray(v) ? v : [], prev = clean(log.at(-1)?.text, 40);
      const text = await askText(ask, pickLang(TXT.phone.ask, li()) + (prev ? L(TXT.phone.last, { text: prev }) : ''), '', 40); if (!text) return;
      save(pKey, [...log, { text, at: Date.now() }].slice(-30)); pDay.add();
      const total = (+load('psw-lh-phone-total', 0) || 0) + 1; save('psw-lh-phone-total', total);
      say(L(total === 1 ? TXT.phone.first : TXT.phone.more, { total })); onDone?.({ kind: 'phone', x: SP.phone.x, z: SP.phone.z });
    } finally { calling = false; callT = lastT; }
  });

  // ---------- 3) 모래에 이름 쓰기: 모래톱 · 유목 막대 · 밀물 거품 ----------
  const sG = place(SP.sand), sKey = 'psw-lh-sand', sDay = daily('psw-lh-sand-day');
  const recent = () => { const v = load(sKey, []); return (Array.isArray(v) ? v : []).filter((e) => e && typeof e.name === 'string' && typeof e.at === 'number' && Date.now() - e.at < DAY).map((e) => ({ name: clean(e.name, 10), at: e.at })).filter((e) => e.name); };
  const drawSand = (g, w, h) => {
    g.save(); g.translate(w / 2, h / 2); g.scale(1, h / w); // 가장자리가 타원으로 흐려지는 모래 (네모 모서리 없음)
    const r = g.createRadialGradient(0, 0, w * 0.18, 0, 0, w / 2); r.addColorStop(0, 'rgba(214,190,146,1)'); r.addColorStop(0.7, 'rgba(214,190,146,.92)'); r.addColorStop(1, 'rgba(214,190,146,0)');
    g.fillStyle = r; g.fillRect(-w / 2, -w / 2, w, w); g.restore();
    g.globalCompositeOperation = 'source-atop'; // 모래 알갱이는 모래 위에만
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(120,96,60,.10)' : 'rgba(255,248,230,.12)'; g.fillRect((i * 97) % w, (i * 57 + (i >> 3) * 13) % h, 3, 3); }
    g.globalCompositeOperation = 'source-over';
    recent().slice(-6).forEach((e, i) => {
      g.save(); g.translate(w * (0.22 + (i % 3) * 0.28), h * (0.36 + Math.floor(i / 3) * 0.32)); g.rotate((((i * 37) % 9) - 4) * 0.015);
      g.textAlign = 'center'; g.textBaseline = 'middle'; fitFont(g, e.name, w * 0.26, 72); g.fillStyle = 'rgba(255,246,222,.6)'; g.fillText(e.name, 2, 3); g.fillStyle = 'rgba(98,72,42,.8)'; g.fillText(e.name, 0, 0); g.restore();
    });
  };
  const sandTex = tex(1024, 576, drawSand);
  const patch = mesh(new T.PlaneGeometry(3.2, 1.8), new T.MeshStandardMaterial({ map: sandTex, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), sG);
  patch.rotation.x = -Math.PI / 2; patch.position.y = 0.03;
  solid(sG, [part(T, new T.CylinderGeometry(0.03, 0.045, 1.1, 7), 0xa8a399, M4(1.85, 0.05, 0.55, 0, 0.5, Math.PI / 2))]); // 유목 막대
  const foamMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
  const foam = noPick(new T.Mesh(new T.PlaneGeometry(2.2, 0.12), foamMat)); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.05, -0.8); sG.add(foam); // 모래 바다 쪽 가장자리
  const sandHit = box(sG, 3.3, 0.3, 1.9, 0, 0.1, 0);
  let shown = recent().length, pruneT = 0;
  pick(sandHit, 'lh-sand', async () => {
    if (sDay.n >= S_MAX) { say(L(TXT.sand.limit, { max: S_MAX })); return; }
    const name = await askText(ask, pickLang(TXT.sand.ask, li()), '', 10); if (!name) return;
    save(sKey, [...recent(), { name, at: Date.now() }].slice(-6)); const n = sDay.add(); redraw(sandTex, drawSand); shown = recent().length; sfx('crunch', { vol: 0.18 });
    say(L(n === 1 ? TXT.sand.first : n >= S_MAX ? TXT.sand.last : TXT.sand.more, { name, left: S_MAX - n, max: S_MAX })); onDone?.({ kind: 'sand', x: SP.sand.x, z: SP.sand.z });
  });
  swap(pG, models.phone, [handset, sign]); swap(sG, models.sand, [patch, foam]);
  try { refreshShadow?.(); } catch (e) { warn(e); }

  return {
    group: root, spots: SP,
    lit: 0, // 등대 점등을 없애서 늘 0 (장면이 회전 불빛을 줄일 때 읽음)
    update(t, dt = 0.016) {
      lastT = t;
      const up = calling || t - callT < 3 ? 1 : 0, e = Math.min(1, dt * 6); handset.position.y += (1.115 + up * 0.17 - handset.position.y) * e; handset.rotation.z += (up * 0.6 - handset.rotation.z) * e;
      foam.position.z = -0.8 + Math.sin(t * 0.5) * 0.06; foamMat.opacity = 0.25 + 0.15 * Math.sin(t * 0.5 + 1);
      if (t - pruneT > 30) { pruneT = t; const n = recent().length; if (n !== shown) { shown = n; redraw(sandTex, drawSand); } } // 24시간 지난 이름은 밀물이 지움
    },
    pickables: picks,
    dispose() { disposed = true; parent.remove(root); disposeTree(root); for (const t of texs) t.dispose(); },
  };
}
