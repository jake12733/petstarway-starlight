// 테마2 정원(별빛 숲) · 체험 묶음 (2026-12-22, 김민찬 대표 지시: 추모관 사이사이에 다시 오고 싶게 만드는 체험)
// 정원에는 이미 소원등 날리기 · 촛불 · 헌화 · 편지가 있어서, 글을 적지 않고 손으로 바로 하는 세 가지로 고름.
//   1. 반딧불 병 (뒤 오른쪽 잔디)  병을 열면 반딧불 12마리가 벚나무 쪽으로 돌다 하늘로 올라가 별이 됨. 하루 3병. 내 별은 정원 하늘에 계속 남음
//   2. 풍경 소리 (입구 왼쪽 잔디)  누르면 풍경이 흔들리며 울림. 하루 첫 소리에 풍경 이야기, 그 뒤로 오늘 몇 번째인지
//   3. 비눗방울 (뒤 왼쪽 잔디)     누르면 방울 8개가 바람 따라 떠다님. 떠다니는 방울을 누르면 톡 터짐. 하루 비눗물 10번
// 정원은 첫 화면 테마라 휴대폰을 아낌: 그리기 약 10번, 삼각형 약 6천, 점광원 없음, 모델 파일 없음(코드 모양).
// 넣는 법 (펫스타웨이 작업창): japan-exp.js 와 같음. 입장 4초 뒤 createGardenExperiences({ T, parent: scene, blocked, surfaceAt, notify, langIdx,
//   player: () => player, refreshShadow, onDone }) → TICKS 에서 GX.update(t, dt), pickables.push(...GX.pickables) (pick() 에서 p.onPick(h)).
import { daily, load, save, pickLang, fill, rng, canvasTex, radialTex, disposeTree, sfx, part, merge, pawPrint } from './exp-kit.js?v=20261222c1';
// 새 키트(c1)에만 있는 작은 도우미 셋은 여기 둠: 키트가 옛 판(x1)이어도 돌아가게
const langFn = (li) => () => (typeof li === 'function' ? li() : li) || 0;
const noPick = (m) => { m.raycast = () => {}; return m; };
const sayer = (notify) => (s) => { if (s) notify(s); };

// 자리: 실제 장면(?debug=1 의 __t2g.blocked)으로 반지름 2.4m 가 비어 있는 잔디를 고름. 광장 둘레길(반지름 14.8 ± 1.8) 바깥,
// 정원 10곳 가는 길과 추모관 문 사이 빈 칸(각도 148° · 212° · 340°). ry = 앞면이 정원 가운데(벚나무)를 봄.
export const GARDEN_EXP_SPOTS = {
  firefly: { x: 10.73, z: -17.17, ry: -0.5585 }, // 정원 4(131.7°)와 5(163.9°) 가는 길 사이. 추모관 문 1 · 4 에서 각각 약 11m
  chime: { x: -6.67, z: 18.32, ry: 2.7925 }, // 입구 큰길 왼쪽. 들어오면 먼저 보이고 소리가 들림. 추모관 문 7 에서 약 10m
  bubble: { x: -10.73, z: -17.17, ry: 0.5585 }, // 정원 6(196.1°)과 7(228.3°) 가는 길 사이. 추모관 문 1 · 5 에서 각각 약 11m
};
// 사이트 충돌에 더할 원 (풍경은 매달린 쪽까지 덮게 넓게)
export const GARDEN_EXP_BLOCK = [{ id: 'firefly', r: 0.45 }, { id: 'chime', r: 0.75 }, { id: 'bubble', r: 0.5 }].map((b) => ({ ...b, x: GARDEN_EXP_SPOTS[b.id].x, z: GARDEN_EXP_SPOTS[b.id].z }));
// 공용 미니맵(theme-minimap.js) extras 용 (ry 는 추모관 문과 같은 규칙, 0 = +z)
export const GARDEN_EXP_MAP = [
  { id: 'firefly', icon: '✨', label: ['반딧불 병', 'Firefly jar', 'ホタルの瓶', '萤火虫瓶', '螢火蟲瓶'], ...GARDEN_EXP_SPOTS.firefly },
  { id: 'chime', icon: '🎐', label: ['풍경 소리', 'Wind chime', '風鈴', '风铃', '風鈴'], ...GARDEN_EXP_SPOTS.chime },
  { id: 'bubble', icon: '🫧', label: ['비눗방울', 'Soap bubbles', 'しゃぼん玉', '吹泡泡', '吹泡泡'], ...GARDEN_EXP_SPOTS.bubble },
];

const TXT = {
  firefly: {
    first: ['✨ 병을 열자 반딧불 12마리가 벚나무 쪽으로 날아가요. 빙글빙글 돌다가 하늘로 올라가 작은 별이 돼요. 오늘 {left}병 남았어요.', '✨ You open the jar and 12 fireflies drift toward the cherry tree. They circle, then rise into the sky and become a little star. {left} jars left today.', '✨ 瓶を開けると、ホタルが12匹、桜の木のほうへ飛んでいきます。くるくる回ってから空へのぼり、小さな星になります。今日は残り{left}瓶。', '✨ 打开瓶子,12只萤火虫飞向樱花树。它们绕着转圈,再升上天空,变成一颗小星星。今天还剩{left}瓶。', '✨ 打開瓶子,12隻螢火蟲飛向櫻花樹。牠們繞著轉圈,再升上天空,變成一顆小星星。今天還剩{left}瓶。'],
    more: ['✨ 반딧불이 또 별이 되러 올라가요. 지금까지 {total}마리가 별이 됐어요. 오늘 {left}병 남았어요.', '✨ More fireflies rise to become a star. {total} have become stars so far. {left} jars left today.', '✨ またホタルが星になりにのぼっていきます。これまでに{total}匹が星になりました。今日は残り{left}瓶。', '✨ 萤火虫又飞上去变成星星了。到现在共有{total}只变成了星星。今天还剩{left}瓶。', '✨ 螢火蟲又飛上去變成星星了。到現在共有{total}隻變成了星星。今天還剩{left}瓶。'],
    last: ['✨ 오늘 마지막 병이에요. 지금까지 {total}마리가 별이 됐어요. 벚나무 위 하늘에서 내 별 {stars}개를 찾아보세요. 내일 새 병이 채워져요.', "✨ That was today's last jar. {total} fireflies have become stars. Look for your {stars} stars above the cherry tree. New jars tomorrow.", '✨ 今日最後の瓶です。これまでに{total}匹が星になりました。桜の木の上の空で、あなたの星{stars}つを探してみて。明日また新しい瓶が届きます。', '✨ 这是今天最后一瓶。到现在共有{total}只变成了星星。在樱花树上方的天空找找你的{stars}颗星吧。明天会有新的瓶子。', '✨ 這是今天最後一瓶。到現在共有{total}隻變成了星星。在櫻花樹上方的天空找找你的{stars}顆星吧。明天會有新的瓶子。'],
    limit: ['✨ 오늘은 반딧불 {max}병을 다 날렸어요. 정원 하늘에 내 별 {stars}개가 떠 있어요. 내일 새 병이 채워져요.', "✨ You've released all {max} jars today. {stars} of your stars shine above the garden. New jars tomorrow.", '✨ 今日のホタル{max}瓶はぜんぶ放しました。庭の空にはあなたの星が{stars}つ。明日また新しい瓶が届きます。', '✨ 今天的{max}瓶萤火虫都放完了。花园上空有你的{stars}颗星星。明天会有新的瓶子。', '✨ 今天的{max}瓶螢火蟲都放完了。花園上空有你的{stars}顆星星。明天會有新的瓶子。'],
  },
  chime: {
    first: ['🎐 딸랑딸랑… 풍경이 흔들려요. 풍경은 바람이 지나간 길을 소리로 알려 줘요. 아이 이름을 한 번 불러 보세요. 바람이 데려다줄 거예요.', "🎐 Ting-a-ling… the wind chime sways. A chime tells you, by sound, where the wind has passed. Say your little one's name once and let the wind carry it.", '🎐 チリンチリン…風鈴がゆれています。風鈴は、風が通った道を音で教えてくれます。あの子の名前を一度呼んでみて。風が届けてくれます。', '🎐 叮铃叮铃…风铃轻轻摇晃。风铃用声音告诉我们风经过的路。轻声唤一次毛孩子的名字吧,风会把它带过去。', '🎐 叮鈴叮鈴…風鈴輕輕搖晃。風鈴用聲音告訴我們風經過的路。輕聲喚一次毛孩子的名字吧,風會把它帶過去。'],
    more: ['🎐 오늘 {n}번째 풍경 소리예요.', '🎐 Chime #{n} today.', '🎐 今日{n}回目の風鈴の音です。', '🎐 今天第{n}声风铃。', '🎐 今天第{n}聲風鈴。'],
  },
  bubble: {
    first: ['🫧 후~ 비눗방울이 바람을 타고 떠올라요. 방울을 쫓아 뛰던 아이 모습이 떠오르나요? 떠다니는 방울을 눌러 터뜨려 보세요. 오늘 비눗물 {left}번 남았어요.', '🫧 Whoosh, bubbles float off on the breeze. Remember your little one chasing bubbles? Tap a floating bubble to pop it. {left} blows left today.', '🫧 ふ~っ、しゃぼん玉が風にのってふわり。しゃぼん玉を追いかけていたあの子を思い出しますか?浮かんでいる玉をタップして割ってみて。今日は残り{left}回。', '🫧 呼~泡泡随风飘起来了。还记得毛孩子追着泡泡跑的样子吗?点一下飘着的泡泡把它戳破吧。今天还能吹{left}次。', '🫧 呼~泡泡隨風飄起來了。還記得毛孩子追著泡泡跑的樣子嗎?點一下飄著的泡泡把它戳破吧。今天還能吹{left}次。'],
    more: ['🫧 후~ 방울이 또 떠올라요. 오늘 {left}번 남았어요.', '🫧 Whoosh, more bubbles. {left} blows left today.', '🫧 ふ~っ、またしゃぼん玉。今日は残り{left}回。', '🫧 呼~又吹出一串泡泡。今天还能吹{left}次。', '🫧 呼~又吹出一串泡泡。今天還能吹{left}次。'],
    last: ['🫧 오늘 비눗물을 다 썼어요. 떠 있는 방울을 마저 터뜨려 보세요. 내일 새로 채워 둘게요.', "🫧 That's all the bubble soap for today. Pop the ones still floating. It will be refilled tomorrow.", '🫧 今日のしゃぼん液はおしまい。浮かんでいる玉を割ってみて。明日また入れておきます。', '🫧 今天的泡泡水用完了。把还在飘的泡泡戳破吧。明天会再装满。', '🫧 今天的泡泡水用完了。把還在飄的泡泡戳破吧。明天會再裝滿。'],
    limit: ['🫧 오늘 비눗물 {max}번을 다 썼어요. 내일 새로 채워 둘게요.', "🫧 You've used all {max} blows today. It will be refilled tomorrow.", '🫧 今日のしゃぼん液{max}回分を使い切りました。明日また入れておきます。', '🫧 今天的{max}次泡泡水都用完了。明天会再装满。', '🫧 今天的{max}次泡泡水都用完了。明天會再裝滿。'],
    pop: ['🫧 톡! 앞발로 방울을 잡으려던 그 모습처럼요.', '🫧 Pop! Just like those little paws reaching for bubbles.', '🫧 パチン!前足でしゃぼん玉をつかもうとした、あの姿みたいに。', '🫧 啪!就像它伸出小爪子去抓泡泡的样子。', '🫧 啪!就像牠伸出小爪子去抓泡泡的樣子。'],
    pops: ['🫧 오늘 방울 {n}개를 터뜨렸어요.', '🫧 {n} bubbles popped today.', '🫧 今日は{n}個のしゃぼん玉を割りました。', '🫧 今天戳破了{n}个泡泡。', '🫧 今天戳破了{n}個泡泡。'],
  },
};

const FF_PER = 12, FF_DAY = 3, FF_AMB = 6, FF_STARS = 30, BB_N = 24, BB_PER = 8, BB_DAY = 10;
const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880]; // 다섯 음(도레미솔라): 아무렇게 울려도 어울림

export function createGardenExperiences(o) {
  const { T, parent, surfaceAt = () => 0, notify = () => {}, langIdx = 0, refreshShadow = () => {}, onDone = null, spots = {}, loadGLTF = null, assetBase = '', models = {} } = o;
  const SP = { ...GARDEN_EXP_SPOTS, ...spots }, L = langFn(langIdx), say = sayer(notify), R = rng(22);
  const tx = (k, s, v) => fill(pickLang(TXT[k][s], L()), v);
  const group = new T.Group(); group.name = 'garden-exp'; parent.add(group);
  const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), HIT = new T.MeshBasicMaterial({ visible: false });
  const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s));
  const stand = (s) => { const g = new T.Group(); g.position.set(s.x, surfaceAt(s.x, s.z), s.z); g.rotation.y = s.ry; group.add(g); return g; };
  const body = (g, parts) => { const m = new T.Mesh(merge(T, parts), solid); m.castShadow = true; g.add(m); return m; };
  const hit = (g, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), HIT); m.position.set(x, y, z); g.add(m); return m; };
  const timers = new Set(), later = (ms, f) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };
  let disposed = false;
  // 나중에 실사 모델을 받으면 멈춰 있는 받침만 바꿔 끼움 (models: { firefly: 't2-firefly.dr.glb', ... }). 움직이는 것은 코드 그대로
  const swap = (g, code, file) => { if (!loadGLTF || !file) return; loadGLTF(assetBase + file).then((m) => { if (disposed) return; m.scene.traverse((n) => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); g.add(m.scene); g.remove(code); code.geometry.dispose(); refreshShadow(); }).catch((e) => console.warn('[garden-exp] 모델', file, e)); };
  const WOOD = 0x8a6440, DARK = 0x4a3526, STONE = 0x9c968a;

  // ---------- 1. 반딧불 병 ----------
  const ffG = stand(SP.firefly);
  const ffBody = body(ffG, [
    part(T, new T.CylinderGeometry(0.3, 0.34, 0.12, 14), STONE, M4(0, 0.06, 0)),
    part(T, new T.CylinderGeometry(0.05, 0.06, 0.86, 8), WOOD, M4(0, 0.55, 0)),
    part(T, new T.CylinderGeometry(0.17, 0.17, 0.04, 14), WOOD, M4(0, 0.99, 0)),
    part(T, new T.CylinderGeometry(0.085, 0.085, 0.04, 12), DARK, M4(0, 1.27, 0)),
  ]);
  const jar = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.24, 14, 1, true), new T.MeshStandardMaterial({ color: 0xdff3e6, transparent: true, opacity: 0.32, roughness: 0.1, emissive: 0x9cd66a, emissiveIntensity: 0.35, depthWrite: false, side: T.DoubleSide }));
  jar.position.y = 1.13; ffG.add(jar);
  const glow = noPick(new T.Sprite(new T.SpriteMaterial({ map: radialTex(T, '200,255,130', 0.9, 0.35), transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
  glow.position.y = 1.13; glow.scale.setScalar(0.7); ffG.add(glow);
  const ffHit = hit(ffG, 0.5, 0.6, 0.5, 0, 1.1, 0);
  // 반딧불 · 내 별: 점 하나 묶음(그리기 1번). 밝기 = 꼭짓점 색(더하기 섞기라 어두우면 안 보임)
  const NP = FF_AMB + FF_PER * FF_DAY + FF_STARS, fPos = new Float32Array(NP * 3), fCol = new Float32Array(NP * 3);
  const fGeo = new T.BufferGeometry(); fGeo.setAttribute('position', new T.BufferAttribute(fPos, 3)); fGeo.setAttribute('color', new T.BufferAttribute(fCol, 3));
  const flies = noPick(new T.Points(fGeo, new T.PointsMaterial({ size: 7, sizeAttenuation: false, fog: false, map: radialTex(T, '255,255,255', 1, 0.5), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }) /* 화면 점 7px: 멀리 있는 내 별도 보이고 안개에 안 묻힘 */));
  flies.frustumCulled = false; group.add(flies);
  ffG.updateMatrix(); const jarW = jar.position.clone().applyMatrix4(ffG.matrix); // group 기준 자리
  const swarm = []; // { t0, ph, sp }
  const ffRec = () => { const r = load('psw-t2-firefly', {}); return { total: +r.total || 0, stars: +r.stars || 0 }; }, ffDay = daily('psw-t2-firefly-day');
  const STAR_POS = Array.from({ length: FF_STARS }, (_, i) => { const r = rng(900 + i * 7); const a = r() * Math.PI * 2, d = 3 + r() * 14; return [Math.sin(a) * d, 17 + r() * 8, Math.cos(a) * d]; }); // 내 별 자리(늘 같음)
  let starsN = Math.min(FF_STARS, ffRec().stars);
  let ffLast = -9;
  function releaseFireflies(now) {
    if (now - ffLast < 2) return true; ffLast = now; // 두 번 눌림으로 하루 몫이 줄지 않게
    if (ffDay.n >= FF_DAY) { say(tx('firefly', 'limit', { max: FF_DAY, stars: ffRec().stars })); return true; }
    const n = ffDay.add(), rec = ffRec(); rec.total += FF_PER; rec.stars = Math.min(FF_STARS, rec.stars + 1); save('psw-t2-firefly', rec); starsN = rec.stars;
    for (let k = 0; k < FF_PER; k++) swarm.push({ t0: now, ph: R() * 6.283, sp: 0.7 + R() * 0.6, slot: ((n - 1) % FF_DAY) * FF_PER + k });
    say(tx('firefly', n === 1 ? 'first' : n >= FF_DAY ? 'last' : 'more', { left: FF_DAY - n, total: rec.total, stars: rec.stars }));
    sfx('plop', { vol: 0.08 }); if (onDone) onDone({ kind: 'firefly', n });
    return true;
  }

  // ---------- 2. 풍경 ----------
  const chG = stand(SP.chime);
  const chBody = body(chG, [
    part(T, new T.CylinderGeometry(0.22, 0.26, 0.1, 12), STONE, M4(0, 0.05, 0)),
    part(T, new T.CylinderGeometry(0.045, 0.055, 2.1, 8), WOOD, M4(0, 1.1, 0)),
    part(T, new T.BoxGeometry(0.62, 0.06, 0.06), WOOD, M4(0.28, 2.12, 0)),
  ]);
  const swing = new T.Group(); swing.position.set(0.5, 2.09, 0); chG.add(swing);
  const metal = new T.MeshStandardMaterial({ color: 0xc9b98c, metalness: 0.75, roughness: 0.3, emissive: 0x3a3020, emissiveIntensity: 0.3 });
  const top = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.025, 14), metal); top.position.y = -0.08; swing.add(top);
  const tubes = new T.InstancedMesh(new T.CylinderGeometry(0.016, 0.016, 1, 8), metal, 5); swing.add(tubes);
  const tubeLen = [0.5, 0.44, 0.38, 0.33, 0.28], tubeAng = tubeLen.map((_, i) => (i / 5) * Math.PI * 2), tubeSw = tubeLen.map(() => ({ a: 0, v: 0, b: 0, w: 0 }));
  const sail = new T.Mesh(new T.PlaneGeometry(0.13, 0.2), new T.MeshStandardMaterial({ map: canvasTex(T, 64, 96, (g, w, h) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a3b5'; g.fillRect(0, 0, w, 10); pawPrint(g, w / 2, h * 0.58, 20, 'rgba(120,80,90,.75)'); }), side: T.DoubleSide, roughness: 0.9 }));
  sail.position.y = -0.66; swing.add(sail);
  const chHit = hit(chG, 0.5, 0.95, 0.5, 0.5, 1.7, 0);
  const sw = { ax: 0, vx: 0, az: 0, vz: 0 }, chDay = daily('psw-t2-chime-day'); let chLast = -9;
  const tm = new T.Matrix4();
  function setTubes() { for (let i = 0; i < 5; i++) { const s = tubeSw[i], a = tubeAng[i], x = Math.cos(a) * 0.07, z = Math.sin(a) * 0.07; tm.compose(new T.Vector3(x + Math.sin(s.a) * tubeLen[i] * 0.5, -0.1 - Math.cos(s.a) * tubeLen[i] * 0.5, z + Math.sin(s.b) * tubeLen[i] * 0.5), new T.Quaternion().setFromEuler(new T.Euler(-s.b, 0, s.a)), new T.Vector3(1, tubeLen[i], 1)); tubes.setMatrixAt(i, tm); } tubes.instanceMatrix.needsUpdate = true; } // 윗끝이 걸이에 붙은 채 아랫끝이 흔들림
  setTubes();
  function ringChime(now) {
    if (now - chLast < 1.2) return true; chLast = now;
    sw.vx += 1.6 * (R() < 0.5 ? 1 : -1); sw.vz += 1.2 * (R() - 0.5); for (const s of tubeSw) { s.v += (R() - 0.5) * 5; s.w += (R() - 0.5) * 4; }
    const notes = [...CHIME_NOTES].sort(() => R() - 0.5).slice(0, 3);
    notes.forEach((f, i) => later(i * 190 + R() * 60, () => sfx('bell', { f0: f, vol: 0.08, long: 2.4 })));
    const n = chDay.add(); say(tx('chime', n === 1 ? 'first' : 'more', { n })); if (onDone) onDone({ kind: 'chime', n });
    return true;
  }

  // ---------- 3. 비눗방울 ----------
  const bbG = stand(SP.bubble);
  const bbBody = body(bbG, [
    part(T, new T.BoxGeometry(0.56, 0.36, 0.38), WOOD, M4(0, 0.18, 0)),
    part(T, new T.CylinderGeometry(0.21, 0.18, 0.15, 16), 0xb8c7cf, M4(0, 0.44, 0)),
    part(T, new T.CylinderGeometry(0.19, 0.19, 0.01, 16), 0xe3f2fb, M4(0, 0.5, 0)),
    part(T, new T.TorusGeometry(0.075, 0.01, 6, 16), 0xe7c35a, M4(0.1, 0.7, 0.02, 0, 0, -0.35)),
    part(T, new T.CylinderGeometry(0.008, 0.008, 0.3, 6), 0xe7c35a, M4(0.15, 0.5, 0.02, 0, 0, -0.35)),
  ]);
  const bubbles = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.35, emissive: 0x445566, emissiveIntensity: 0.35, depthWrite: false }), BB_N);
  bubbles.frustumCulled = false; bubbles.boundingSphere = new T.Sphere(new T.Vector3(0, 6, 0), 70); group.add(bubbles); // 움직여서 경계 구를 정원 전체로 둠(누르기 판정용)
  const bb = Array.from({ length: BB_N }, (_, i) => { bubbles.setColorAt(i, new T.Color().setHSL(i / BB_N, 0.6, 0.82)); return { on: false, p: new T.Vector3(), v: new T.Vector3(), r: 0.1, t0: 0, life: 9, pop: -1 }; });
  bubbles.instanceColor.needsUpdate = true;
  const zero = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < BB_N; i++) bubbles.setMatrixAt(i, zero);
  const bbHit = hit(bbG, 0.7, 0.85, 0.55, 0, 0.42, 0);
  bbG.updateMatrix(); const wandW = new T.Vector3(0.1, 0.75, 0.05).applyMatrix4(bbG.matrix), fwd = new T.Vector3(Math.sin(SP.bubble.ry), 0, Math.cos(SP.bubble.ry)), bbFloor = bbG.position.y;
  const bbDay = daily('psw-t2-bubble-day'), popDay = daily('psw-t2-bubble-pop');
  let bbLast = -9;
  function blowBubbles(now) {
    if (now - bbLast < 1.5) return true; bbLast = now;
    if (bbDay.n >= BB_DAY) { say(tx('bubble', 'limit', { max: BB_DAY })); return true; }
    let made = 0;
    for (const b of bb) { if (b.on || made >= BB_PER) continue; made++; b.on = true; b.pop = -1; b.t0 = now + made * 0.12; b.life = 7 + R() * 5; b.r = 0.07 + R() * 0.09; b.p.copy(wandW); b.v.set(fwd.x * (0.5 + R() * 0.6) + (R() - 0.5) * 0.5, 0.25 + R() * 0.35, fwd.z * (0.5 + R() * 0.6) + (R() - 0.5) * 0.5); }
    if (!made) return true; // 방울이 아직 다 떠 있으면 하루 몫을 쓰지 않음
    const n = bbDay.add(); say(tx('bubble', n === 1 ? 'first' : n >= BB_DAY ? 'last' : 'more', { left: BB_DAY - n }));
    sfx('plop', { vol: 0.05 }); if (onDone) onDone({ kind: 'bubble', n });
    return true;
  }
  function popBubble(i, now) {
    const b = bb[i]; if (!b || !b.on || b.pop >= 0 || now < b.t0) return false;
    b.pop = now; sfx('clack', { vol: 0.05 }); const n = popDay.add();
    if (n === 1) say(tx('bubble', 'pop', {})); else if (n % 10 === 0) say(tx('bubble', 'pops', { n }));
    return true;
  }

  let clock = 0;
  const pickables = [
    { mesh: ffHit, kind: 'firefly', onPick: () => releaseFireflies(clock) },
    { mesh: jar, kind: 'firefly', onPick: () => releaseFireflies(clock) },
    { mesh: chHit, kind: 'chime', onPick: () => ringChime(clock) },
    { mesh: bbHit, kind: 'bubble', onPick: () => blowBubbles(clock) },
    { mesh: bubbles, kind: 'bubble-one', onPick: (h) => popBubble(h?.instanceId, clock) },
  ];
  // 다 만든 뒤 멈춘 것(받침 · 기둥)의 그림자를 한 번 다시 그림. 움직이는 것은 그림자 없음
  for (const m of [jar, top, tubes, sail, bubbles]) m.castShadow = false;
  bubbles.count = 0;
  refreshShadow();
  swap(ffG, ffBody, models.firefly); swap(chG, chBody, models.chime); swap(bbG, bbBody, models.bubble);

  const v3 = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
  function update(t, dt) {
    clock = t; dt = Math.min(Math.max(dt || 0.016, 0), 0.05);
    // 반딧불: 병 둘레 6마리 + 날아가는 것 + 내 별
    glow.material.opacity = 0.55 + 0.25 * Math.sin(t * 2.1);
    for (let i = 0; i < FF_AMB; i++) { const a = t * (0.35 + i * 0.07) + i * 1.7, r = 0.8 + 0.5 * Math.sin(t * 0.5 + i); fPos.set([jarW.x + Math.cos(a) * r, jarW.y - 0.2 + 0.5 * Math.sin(t * 0.9 + i * 2), jarW.z + Math.sin(a) * r], i * 3); const b = 0.35 + 0.45 * Math.max(0, Math.sin(t * 2.3 + i * 1.3)); fCol.set([b * 0.8, b, b * 0.45], i * 3); }
    for (let i = FF_AMB; i < FF_AMB + FF_PER * FF_DAY; i++) fCol.set([0, 0, 0], i * 3);
    for (let k = swarm.length - 1; k >= 0; k--) {
      const f = swarm[k], age = (t - f.t0) * f.sp, i = (FF_AMB + f.slot) * 3;
      if (age > 12) { swarm.splice(k, 1); continue; }
      const out = Math.min(1, age / 4), rise = Math.max(0, age - 4); // 0~4초: 벚나무 쪽으로 돌며 퍼짐, 그 뒤 하늘로
      const cx = jarW.x * (1 - out * 0.55), cz = jarW.z * (1 - out * 0.55), rr = 0.3 + out * 2.2, a = f.ph + age * 1.3;
      fPos[i] = cx + Math.cos(a) * rr; fPos[i + 1] = jarW.y + out * 1.2 + rise * rise * 0.28 + 0.3 * Math.sin(age * 3 + f.ph); fPos[i + 2] = cz + Math.sin(a) * rr;
      const b = (age < 0.3 ? age / 0.3 : 1) * (age > 9 ? Math.max(0, (12 - age) / 3) : 1) * (0.6 + 0.4 * Math.sin(age * 6 + f.ph));
      fCol[i] = b * 0.85; fCol[i + 1] = b; fCol[i + 2] = b * 0.5;
    }
    for (let s = 0; s < FF_STARS; s++) { const i = (FF_AMB + FF_PER * FF_DAY + s) * 3; if (s < starsN) { fPos.set(STAR_POS[s], i); const b = 0.55 + 0.3 * Math.sin(t * 1.7 + s * 2.1); fCol.set([b, b * 0.95, b * 0.75], i); } else fCol.set([0, 0, 0], i); }
    fGeo.attributes.position.needsUpdate = true; fGeo.attributes.color.needsUpdate = true;
    // 풍경: 용수철처럼 흔들리다 잦아듦 + 늘 부는 약한 바람
    const wind = 0.035 * Math.sin(t * 0.8) + 0.02 * Math.sin(t * 2.3);
    sw.vx += (-6 * sw.ax - 1.2 * sw.vx + wind * 4) * dt; sw.ax += sw.vx * dt; sw.vz += (-6 * sw.az - 1.2 * sw.vz) * dt; sw.az += sw.vz * dt;
    swing.rotation.set(sw.az * 0.35, 0, sw.ax * 0.35);
    for (const s of tubeSw) { s.v += (-30 * s.a - 2.2 * s.v + wind * 2) * dt; s.a += s.v * dt; s.w += (-30 * s.b - 2.2 * s.w) * dt; s.b += s.w * dt; s.a = Math.max(-0.5, Math.min(0.5, s.a)); s.b = Math.max(-0.5, Math.min(0.5, s.b)); }
    setTubes();
    // 비눗방울: 떠오르며 바람 따라 흔들리다 수명이 다하거나 누르면 톡
    let moved = false, hi = 0;
    for (let i = 0; i < BB_N; i++) {
      const b = bb[i]; if (!b.on) continue; moved = true; hi = i + 1;
      if (t < b.t0) { bubbles.setMatrixAt(i, zero); continue; }
      const age = t - b.t0;
      if (b.pop < 0 && age > b.life) b.pop = t;
      if (b.pop >= 0) { const k = (t - b.pop) / 0.12; if (k >= 1) { b.on = false; bubbles.setMatrixAt(i, zero); continue; } sc.setScalar(b.r * (1 + k * 0.35)); bubbles.setMatrixAt(i, tm.compose(b.p, q.identity(), sc)); continue; }
      b.v.x += (Math.sin(t * 0.7 + i) * 0.25 - b.v.x * 0.6) * dt; b.v.z += (Math.cos(t * 0.6 + i * 1.3) * 0.25 - b.v.z * 0.6) * dt; b.v.y += (0.06 - b.v.y * 0.5) * dt;
      b.p.addScaledVector(b.v, dt); if (b.p.y < bbFloor + b.r) { b.p.y = bbFloor + b.r; b.v.y = Math.abs(b.v.y); } // 방울은 늘 떠오르니 바닥은 받침 높이로 충분
      const g = age < 0.25 ? age / 0.25 : 1, wob = 1 + 0.06 * Math.sin(age * 9 + i);
      bubbles.setMatrixAt(i, tm.compose(b.p, q.identity(), v3.set(b.r * g * wob, b.r * g / wob, b.r * g * wob)));
    }
    if (moved) bubbles.instanceMatrix.needsUpdate = true;
    bubbles.count = hi; // 떠 있는 방울까지만 그림 (없으면 0)
  }

  return {
    group, spots: SP, update, pickables,
    // 사이트 누르기에 한 줄로 붙이기: if (GX?.pick(raycaster)) return;  (30m 안만)
    pick(ray, maxD = 30) { const h = ray.intersectObjects(pickables.map((p) => p.mesh), false)[0]; if (!h || h.distance > maxD) return false; const p = pickables.find((q) => q.mesh === h.object); return !!(p && p.onPick(h)); },
    dispose() { disposed = true; for (const id of timers) clearTimeout(id); timers.clear(); parent.remove(group); disposeTree(group); HIT.dispose(); },
  };
}
