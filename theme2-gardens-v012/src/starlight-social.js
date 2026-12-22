/**
 * PetStarWay · Light a Paw 영감 실시간 공동 추모 · 순간이동 · 쌍방향 포옹 & 포옹 동영상 카드 · 묘지 사진 갤러리 촛불 모듈
 * - Strict CSP 준수 (외부 CDN/인라인 스타일 없음, 동일 출처 SSE / Canvas / MediaRecorder)
 */

import { makeNiche, disposeNiche, NICHE } from './niche-model.js';
import { detailOrbit, nicheFit } from './niche-controls.js';
import { applyKoMapToTree, trMap } from './starlight-i18n.js?v=20261215bh1506';
import { SOCIAL_KO_MAP } from './starlight-social-i18n.js?v=20261130bd';
import {
  SOMANG_SEAT_ID,
  SOMANG_PROFILE,
  SOMANG_PHOTOS,
  loadSavedPetAlbum,
  removePhotoFromPetAlbum,
  drawCoverPhotoWithMotion,
} from './starlight-pet-albums.js';
import { getCurrentFloor, getFloorHeroWallShowcase } from './starlight-floors.js?v=20261215bh1506';

function getRealisticPhotoForSpecies(species = '', petId = '') {
  const s = `${species} ${petId}`;
  if (/고양이|숏헤어|러시안|샴|치즈|코코|나비|coco/i.test(s)) return 'assets/hd/cat.webp';
  if (/토끼|롭이어|몽실/i.test(s)) return 'assets/hd/rabbit.webp';
  if (/거북이/i.test(s)) return 'assets/hd/turtle.webp';
  if (/새|앵무새|문조/i.test(s)) return 'assets/hd/bird.webp';
  if (/파충류|게코|도마뱀/i.test(s)) return 'assets/hd/reptile.webp';
  if (/비숑|두부|dubu|말티즈|보리|bori/i.test(s)) return 'assets/hd/sample-dog.webp';
  return 'assets/hd/dog.webp';
}

function makeMiniCarrotBundle(T) {
  const g = new T.Group();
  const orange = new T.MeshStandardMaterial({ color: 0xe66a22, roughness: 0.62 });
  const leaf = new T.MeshStandardMaterial({ color: 0x3b7d34, roughness: 0.72 });
  const specs = [
    { x: 0, y: 0.022, z: 0, rx: 0, ry: 0.18, rz: Math.PI * 0.48, s: 1.0 },
    { x: 0.014, y: 0.044, z: -0.026, rx: 0.22, ry: -0.35, rz: Math.PI * 0.44, s: 0.88 },
    { x: -0.018, y: 0.018, z: 0.028, rx: -0.12, ry: 0.52, rz: Math.PI * 0.5, s: 0.82 },
  ];
  for (const sp of specs) {
    const unit = new T.Group();
    const body = new T.Mesh(new T.ConeGeometry(0.024 * sp.s, 0.125 * sp.s, 14), orange);
    body.castShadow = body.receiveShadow = true;
    unit.add(body);
    for (let i = 0; i < 3; i++) {
      const frond = new T.Mesh(new T.ConeGeometry(0.009 * sp.s, 0.038 * sp.s, 8), leaf);
      frond.position.set((i - 1) * 0.008, -0.072 * sp.s, (i % 2 ? 0.005 : -0.005));
      frond.rotation.z = Math.PI + (i - 1) * 0.32;
      unit.add(frond);
    }
    unit.position.set(sp.x, sp.y, sp.z);
    unit.rotation.set(sp.rx, sp.ry, sp.rz);
    g.add(unit);
  }
  g.position.set(-0.015, 0.004, -0.085);
  return g;
}

const PET_ALBUM_THEMES = {
  'w-bori': {
    palette: ['#f5d5a7', '#e8a87c', '#7c5295'],
    coat: '#fff6e8',
    ear: '#e7cfa8',
    photos: [
      { title: '낙엽 밟던 가을 산책길', caption: '바스락 소리에 귀를 쫑긋 세우던 보리', skyA: '#3a2d5c', skyB: '#e89b72', accent: '#ffd37a', mood: 'walk' },
      { title: '창가 햇볕 아래 낮잠', caption: '포근한 담요 위에서 새근새근', skyA: '#4e3c6b', skyB: '#f2b880', accent: '#ffe7b3', mood: 'nap' },
      { title: '10번째 생일 파티', caption: '고구마 케이크 앞에서 반짝이던 눈빛', skyA: '#3d2859', skyB: '#d97ba8', accent: '#ffcf77', mood: 'cake' },
      { title: '별빛 숲에서의 약속', caption: '다시 만날 날까지 아프지 말고 뛰어놀아', skyA: '#172042', skyB: '#4a3572', accent: '#ffe4a8', mood: 'star' },
    ],
  },
  'w-coco': {
    palette: ['#ffd6a5', '#f4a261', '#5a4e8c'],
    coat: '#f6d198',
    ear: '#d89b56',
    photos: [
      { title: '창가 햇볕 골골송', caption: '오후 3시 햇살을 제일 좋아하던 코코', skyA: '#342c54', skyB: '#e6a57e', accent: '#ffe19c', mood: 'nap' },
      { title: '솜방망이 장난감 놀이', caption: '깃털만 흔들면 폴짝 뛰어오르던 모습', skyA: '#2a2450', skyB: '#8e6bb8', accent: '#ffc2e2', mood: 'walk' },
      { title: '무릎 위 따뜻한 저녁', caption: '항상 내 옆자리를 지켜주던 작은 천사', skyA: '#231e42', skyB: '#5c3f7a', accent: '#ffd89b', mood: 'cake' },
      { title: '별빛 정원 수국 아래', caption: '수국 꽃잎 사이로 보내는 인사', skyA: '#161e3e', skyB: '#3b4e8a', accent: '#9cc2ff', mood: 'star' },
    ],
  },
  'w-maru': {
    palette: ['#f2c28b', '#d98c4a', '#4d3a70'],
    coat: '#e6a564',
    ear: '#c67d3b',
    photos: [
      { title: '현관 앞 꼬리 헬리콥터', caption: '퇴근할 때마다 제일 먼저 달려오던 마루', skyA: '#2f2952', skyB: '#d68963', accent: '#ffda88', mood: 'walk' },
      { title: '벚꽃 흩날리던 봄 산책', caption: '코 끝에 분홍 꽃잎이 내려앉은 날', skyA: '#3a244e', skyB: '#c9729e', accent: '#ffc6e0', mood: 'cake' },
      { title: '공원에서 공놀이', caption: '세상에서 제일 든든했던 우리 친구', skyA: '#223055', skyB: '#6a82b5', accent: '#ffe89e', mood: 'nap' },
      { title: '별빛 숲 벚꽃 전망', caption: '오늘도 별빛 아래서 너를 불러봐', skyA: '#151c3c', skyB: '#4d3069', accent: '#ffd68a', mood: 'star' },
    ],
  },
  'w-dubu': {
    palette: ['#ffffff', '#e6dcfa', '#685094'],
    coat: '#ffffff',
    ear: '#efe6dc',
    photos: [
      { title: '눈송이 같던 첫 만남', caption: '품 안에 쏙 들어오던 하얀 솜뭉치 두부', skyA: '#2a2b58', skyB: '#7a75b8', accent: '#fff4d6', mood: 'nap' },
      { title: '14년의 따뜻한 선물', caption: '계절이 바뀌어도 늘 함께 걸었던 길', skyA: '#362a58', skyB: '#b97fa8', accent: '#ffe4ba', mood: 'walk' },
      { title: '간식 기다리는 동그란 눈', caption: '고개 갸웃하며 웃어주던 순간', skyA: '#282148', skyB: '#795296', accent: '#ffcf88', mood: 'cake' },
      { title: '등나무 아래 별빛 쉼터', caption: '평온하고 따스한 밤하늘에서 쉬어요', skyA: '#141b38', skyB: '#3f346e', accent: '#d9c6ff', mood: 'star' },
    ],
  },
};

const FELLOW_GUARDIANS = [
  { id: 'fg-1', name: '달빛산책', petName: '보리', x: 2.15, z: 33.4, coatColor: 0x7c8cc4, hairColor: 0x3b2c26 },
  { id: 'fg-2', name: '봄날의기억', petName: '코코', x: -2.4, z: 9.8, coatColor: 0xc98aa8, hairColor: 0x4b352a },
  { id: 'fg-3', name: '별하늘가족', petName: '마루', x: 8.4, z: 24.5, coatColor: 0x7aa894, hairColor: 0x2c2420 },
];

const memoryPhotoCache = new Map();

function renderIllustratedPetPhoto(petId, petName, photoSpec, idx = 0) {
  const key = `${petId}:${petName}:${idx}:${photoSpec.title}`;
  if (memoryPhotoCache.has(key)) return memoryPhotoCache.get(key);
  const theme = PET_ALBUM_THEMES[petId] || PET_ALBUM_THEMES['w-bori'];
  const cv = document.createElement('canvas');
  cv.width = 480;
  cv.height = 360;
  const ctx = cv.getContext('2d');

  // 배경 밤하늘 / 노을 그라데이션
  const grad = ctx.createLinearGradient(0, 0, 0, 360);
  grad.addColorStop(0, photoSpec.skyA);
  grad.addColorStop(1, photoSpec.skyB);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 360);

  // 별빛 / 꽃잎 장식
  for (let i = 0; i < 26; i++) {
    const sx = ((i * 79 + idx * 37) % 450) + 15;
    const sy = ((i * 53 + idx * 29) % 190) + 14;
    ctx.fillStyle = i % 3 === 0 ? photoSpec.accent : 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 부드러운 언덕/잔디
  ctx.fillStyle = 'rgba(24, 28, 52, 0.42)';
  ctx.beginPath();
  ctx.ellipse(240, 345, 300, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  // 따뜻한 후광
  const halo = ctx.createRadialGradient(240, 200, 12, 240, 200, 125);
  halo.addColorStop(0, 'rgba(255, 242, 206, 0.52)');
  halo.addColorStop(1, 'rgba(255, 242, 206, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(100, 75, 280, 250);

  // 귀여운 반려동물 실루엣/일러스트 (강아지/고양이)
  const isCat = petId === 'w-coco';
  ctx.save();
  ctx.translate(240, 212);

  // 몸통
  ctx.fillStyle = theme.coat;
  ctx.beginPath();
  ctx.ellipse(0, 32, 46, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // 귀
  ctx.fillStyle = theme.ear;
  if (isCat) {
    ctx.beginPath();
    ctx.moveTo(-36, -16); ctx.lineTo(-22, -58); ctx.lineTo(-6, -26); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(36, -16); ctx.lineTo(22, -58); ctx.lineTo(6, -26); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(-38, -8, 15, 26, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.ellipse(38, -8, 15, 26, -0.25, 0, Math.PI * 2); ctx.fill();
  }

  // 얼굴
  ctx.fillStyle = theme.coat;
  ctx.beginPath();
  ctx.arc(0, -14, 40, 0, Math.PI * 2);
  ctx.fill();

  // 볼터치
  ctx.fillStyle = 'rgba(255, 162, 186, 0.45)';
  ctx.beginPath(); ctx.ellipse(-20, -4, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, -4, 8, 5, 0, 0, Math.PI * 2); ctx.fill();

  // 눈 & 코 & 미소
  ctx.fillStyle = '#2d241e';
  if (photoSpec.mood === 'nap') {
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#2d241e';
    ctx.beginPath(); ctx.arc(-14, -14, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(14, -14, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(-14, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-15.5, -17.5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12.5, -17.5, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#3a2b24';
  ctx.beginPath(); ctx.ellipse(0, -6, 5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2b24';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-4.5, -1, 4.5, 0, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4.5, -1, 4.5, Math.PI * 0.15, Math.PI);
  ctx.stroke();

  // 작은 촛불/케이크/별 포인트
  if (photoSpec.mood === 'cake' || photoSpec.mood === 'star') {
    ctx.fillStyle = '#ffd573';
    ctx.font = '700 22px "Pretendard", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(photoSpec.mood === 'cake' ? '🎂' : '✨', 46, -42);
  }
  ctx.restore();

  // 하단 폴라로이드 감성 캡션 바
  const barGrad = ctx.createLinearGradient(0, 275, 0, 360);
  barGrad.addColorStop(0, 'rgba(14, 18, 36, 0)');
  barGrad.addColorStop(1, 'rgba(14, 18, 36, 0.84)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 275, 480, 85);

  ctx.fillStyle = '#fff5e4';
  ctx.font = '700 18px "Gowun Batang", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${petName} · ${photoSpec.title}`, 18, 322);
  ctx.fillStyle = '#dfd8f2';
  ctx.font = '400 13px "Pretendard", system-ui, sans-serif';
  ctx.fillText(photoSpec.caption, 18, 344);

  const dataUrl = cv.toDataURL('image/png');
  memoryPhotoCache.set(key, dataUrl);
  return dataUrl;
}

function makeAvatarNameSprite(T, text) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgba(18, 25, 48, 0.82)';
  ctx.beginPath();
  ctx.roundRect(14, 10, 228, 44, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 232, 194, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6e6';
  ctx.font = '600 21px "Pretendard", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  const mat = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new T.Sprite(mat);
  sprite.scale.set(1.45, 0.36, 1);
  sprite.position.set(0, 1.55, 0);
  sprite.renderOrder = 15;
  return sprite;
}

// 이름 · 꽃 이름이 끼는 알림의 9개 언어 틀 (en, ja, zh-CN, zh-TW, es, fr, de, vi). 고정 문장은 번역표가 이미 바꿈
// shortcut: 번역 규칙(starlight-extra-i18n ALL_RULES) 대신 이 파일 안 표, 그 파일 태그 사슬(로그인 · 데스크)을 안 건드리려고. 번역표를 크게 고칠 때 옮김
const SOCIAL_MSG = {
  "'{pet}' 공동 추모 알림 예약을 해제했어요.": ["Reminder for the group tribute for '{pet}' turned off.", "「{pet}」の合同追悼の通知予約を解除しました。", "已取消“{pet}”共同追悼的提醒。", "已取消「{pet}」共同追悼的提醒。", "Se canceló el aviso del homenaje conjunto para '{pet}'.", "Rappel de l'hommage commun pour '{pet}' annulé.", "Erinnerung an die gemeinsame Gedenkfeier für '{pet}' aufgehoben.", "Đã hủy nhắc buổi tưởng niệm chung cho '{pet}'."],
  "🔔 '{pet}' 공동 추모 시작 알림을 예약했어요!": ["🔔 We'll let you know when the group tribute for '{pet}' starts!", "🔔 「{pet}」の合同追悼の開始通知を予約しました！", "🔔 已预约“{pet}”共同追悼的开始提醒！", "🔔 已預約「{pet}」共同追悼的開始提醒！", "🔔 ¡Te avisaremos cuando empiece el homenaje conjunto para '{pet}'!", "🔔 Nous vous préviendrons au début de l'hommage commun pour '{pet}' !", "🔔 Wir sagen dir Bescheid, wenn die gemeinsame Gedenkfeier für '{pet}' beginnt!", "🔔 Đã đặt nhắc khi buổi tưởng niệm chung cho '{pet}' bắt đầu!"],
  "🕯️ '{pet}' 묘지 제단에 {emoji} {flower}과 촛불을 놓았어요": ["🕯️ You placed {emoji} {flower} and a candle on the memorial altar for '{pet}'", "🕯️ 「{pet}」の追悼の祭壇に{emoji} {flower}とろうそくを供えました", "🕯️ 已在“{pet}”的纪念祭台献上{emoji} {flower}和蜡烛", "🕯️ 已在「{pet}」的紀念祭台獻上{emoji} {flower}和蠟燭", "🕯️ Dejaste {emoji} {flower} y una vela en el altar de '{pet}'", "🕯️ Vous avez déposé {emoji} {flower} et une bougie sur l'autel de '{pet}'", "🕯️ Du hast {emoji} {flower} und eine Kerze auf den Gedenkaltar für '{pet}' gestellt", "🕯️ Bạn đã đặt {emoji} {flower} và nến lên bàn thờ tưởng niệm '{pet}'"],
  "'{pet}'의 추모 사진 앞에 따뜻한 촛불을 밝혔어요 🕯️": ["You lit a warm candle before the memorial photo of '{pet}' 🕯️", "「{pet}」の追悼写真の前に温かいろうそくを灯しました 🕯️", "已在“{pet}”的纪念照片前点亮温暖的烛光 🕯️", "已在「{pet}」的紀念照片前點亮溫暖的燭光 🕯️", "Encendiste una vela cálida ante la foto de '{pet}' 🕯️", "Vous avez allumé une bougie devant la photo de '{pet}' 🕯️", "Du hast vor dem Gedenkfoto von '{pet}' eine warme Kerze angezündet 🕯️", "Bạn đã thắp ngọn nến ấm áp trước ảnh tưởng niệm '{pet}' 🕯️"],
  "🤗 {from}님이 '{to}'님께 따뜻한 포옹을 전했어요": ["🤗 {from} sent a warm hug to the guardian of '{pet}'", "🤗 {from}さんが「{pet}」の保護者さんに温かいハグを届けました", "🤗 {from} 向“{pet}”的主人送上了温暖的拥抱", "🤗 {from} 向「{pet}」的主人送上了溫暖的擁抱", "🤗 {from} envió un cálido abrazo a la familia de '{pet}'", "🤗 {from} a envoyé un câlin chaleureux à la famille de '{pet}'", "🤗 {from} hat der Familie von '{pet}' eine warme Umarmung geschickt", "🤗 {from} đã gửi cái ôm ấm áp đến gia đình của '{pet}'"],
  "🕯️ {host}님이 '{pet}' 공동 추모를 시작했어요 · 함께해 주세요!": ["🕯️ {host} started a group tribute for '{pet}' · Please join!", "🕯️ {host}さんが「{pet}」の合同追悼を始めました・ご一緒にどうぞ！", "🕯️ {host} 发起了“{pet}”的共同追悼 · 欢迎一起参加！", "🕯️ {host} 發起了「{pet}」的共同追悼 · 歡迎一起參加！", "🕯️ {host} inició un homenaje conjunto para '{pet}' · ¡Únete!", "🕯️ {host} a lancé un hommage commun pour '{pet}' · Rejoignez-nous !", "🕯️ {host} hat eine gemeinsame Gedenkfeier für '{pet}' begonnen · Mach mit!", "🕯️ {host} đã bắt đầu buổi tưởng niệm chung cho '{pet}' · Hãy cùng tham gia!"],
  "🕯️ '{pet}' 공동 추모를 시작했어요": ["🕯️ Group tribute for '{pet}' started", "🕯️ 「{pet}」の合同追悼を始めました", "🕯️ 已发起“{pet}”的共同追悼", "🕯️ 已發起「{pet}」的共同追悼", "🕯️ Comenzó el homenaje conjunto para '{pet}'", "🕯️ Hommage commun pour '{pet}' lancé", "🕯️ Gemeinsame Gedenkfeier für '{pet}' gestartet", "🕯️ Đã bắt đầu buổi tưởng niệm chung cho '{pet}'"],
};

export function mountStarlightSocial({
  T,
  scene,
  renderCamera,
  canvas,
  layout,
  picks = [],
  profile = null,
  getSelectedSlot = () => null,
  teleportGarden,
  guideGarden,
  notify,
  getPosition,
  groundAt,
  state,
  saveState,
  FLOWERS,
  spawnHugEffect,
  pushLiveToast,
  renderPresence,
  getCurrentUserName,
  tx = (s) => s, // 알림에 끼는 이름 · 꽃 이름 번역 (starlight-extra-i18n tx)
  pickOccluders = null, // 칸을 가리는 벽(app.js doPick 과 같은 목록)
  hasLocalDb = false, // 공동 추모 · 실시간 연결 서버(/__localdb)가 있는 화면인지. 본섭에는 없음
}) {
  const say = (ko, v = {}) => trMap(SOCIAL_MSG, ko).replace(/\{(\w+)\}/g, (_, k) => tx(String(v[k] ?? '')));
  const clientId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const socialGroup = new T.Group();
  socialGroup.name = 'StarlightSocialGuardians';
  scene.add(socialGroup);

  // ===== 1. 3D 타 보호자 아바타 배치 (눈·코·입·볼터치·귀 얼굴 완성 & 근접 포옹 모션) =====
  const fellowActors = [];
  const headGeo = new T.SphereGeometry(0.18, 16, 12);
  const earGeo = new T.SphereGeometry(0.036, 8, 8);
  const eyeGeo = new T.SphereGeometry(0.023, 10, 8);
  const eyeShineGeo = new T.SphereGeometry(0.0085, 6, 6);
  const browGeo = new T.CapsuleGeometry(0.006, 0.03, 4, 6);
  const noseGeo = new T.SphereGeometry(0.015, 8, 6);
  const blushGeo = new T.SphereGeometry(0.027, 8, 6);
  const mouthGeo = new T.TorusGeometry(0.027, 0.0065, 6, 12, Math.PI);
  const bangGeo = new T.SphereGeometry(0.042, 8, 6);
  const bodyGeo = new T.CapsuleGeometry(0.16, 0.34, 6, 10);
  const armGeo = new T.CapsuleGeometry(0.055, 0.24, 4, 8);
  const legGeo = new T.CapsuleGeometry(0.06, 0.28, 4, 8);
  const skinMat = new T.MeshStandardMaterial({ color: 0xf7dfc8, roughness: 0.72 });
  const noseMat = new T.MeshStandardMaterial({ color: 0xe6b99c, roughness: 0.75 });
  const eyeMat = new T.MeshStandardMaterial({ color: 0x1d1724, roughness: 0.22 });
  const eyeShineMat = new T.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new T.MeshBasicMaterial({ color: 0xff9fb6, transparent: true, opacity: 0.56 });
  const mouthMat = new T.MeshStandardMaterial({ color: 0xb55966, roughness: 0.6 });
  const pantMat = new T.MeshStandardMaterial({ color: 0x38415c, roughness: 0.85 });

  // 돌아다니는 동료 보호자 NPC(달빛산책·봄날의기억·별하늘가족)는 만들지 않음 — 공방·안내데스크 직원만 남김 (2026-12-06 태현님 요청)
  for (const cfg of []) {
    const g = new T.Group();
    const gy = groundAt ? groundAt(cfg.x, cfg.z) : 0;
    g.position.set(cfg.x, gy, cfg.z);
    // 기본 방향은 입구·산책로 쪽을 향해 따뜻한 표정이 바로 보이도록 배치
    const defaultYaw = Math.atan2(-cfg.x, 18 - cfg.z);
    g.rotation.y = defaultYaw;

    const coatMat = new T.MeshStandardMaterial({ color: cfg.coatColor, roughness: 0.72 });
    const hairMat = new T.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 });

    const leftLeg = new T.Mesh(legGeo, pantMat); leftLeg.position.set(-0.08, 0.2, 0);
    const rightLeg = new T.Mesh(legGeo, pantMat); rightLeg.position.set(0.08, 0.2, 0);
    const torso = new T.Mesh(bodyGeo, coatMat); torso.position.set(0, 0.64, 0);
    const head = new T.Mesh(headGeo, skinMat); head.position.set(0, 1.05, 0);
    const hair = new T.Mesh(headGeo, hairMat); hair.scale.set(1.06, 0.74, 1.06); hair.position.set(0, 1.12, -0.025);

    // 앞머리 포인트 + 양쪽 귀
    const bangL = new T.Mesh(bangGeo, hairMat); bangL.scale.set(1.25, 0.72, 0.75); bangL.position.set(-0.065, 1.135, 0.142);
    const bangC = new T.Mesh(bangGeo, hairMat); bangC.scale.set(1.3, 0.75, 0.78); bangC.position.set(0, 1.142, 0.152);
    const bangR = new T.Mesh(bangGeo, hairMat); bangR.scale.set(1.25, 0.72, 0.75); bangR.position.set(0.065, 1.135, 0.142);
    const earL = new T.Mesh(earGeo, skinMat); earL.position.set(-0.172, 1.035, 0);
    const earR = new T.Mesh(earGeo, skinMat); earR.position.set(0.172, 1.035, 0);

    // 양쪽 눈 + 눈동자 하이라이트 + 눈썹
    const eyeL = new T.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.06, 1.045, 0.158);
    const eyeR = new T.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.06, 1.045, 0.158);
    const shineL = new T.Mesh(eyeShineGeo, eyeShineMat); shineL.position.set(-0.052, 1.054, 0.178);
    const shineR = new T.Mesh(eyeShineGeo, eyeShineMat); shineR.position.set(0.068, 1.054, 0.178);
    const browL = new T.Mesh(browGeo, hairMat); browL.position.set(-0.06, 1.088, 0.156); browL.rotation.z = Math.PI / 2 + 0.12;
    const browR = new T.Mesh(browGeo, hairMat); browR.position.set(0.06, 1.088, 0.156); browR.rotation.z = Math.PI / 2 - 0.12;

    // 코 + 볼터치 + 따뜻한 미소 입
    const nose = new T.Mesh(noseGeo, noseMat); nose.position.set(0, 1.018, 0.177);
    const blushL = new T.Mesh(blushGeo, blushMat); blushL.scale.set(1.15, 0.62, 0.35); blushL.position.set(-0.102, 1.006, 0.144);
    const blushR = new T.Mesh(blushGeo, blushMat); blushR.scale.set(1.15, 0.62, 0.35); blushR.position.set(0.102, 1.006, 0.144);
    const mouth = new T.Mesh(mouthGeo, mouthMat); mouth.position.set(0, 0.992, 0.162); mouth.rotation.z = Math.PI;

    const leftArmPivot = new T.Group();
    leftArmPivot.position.set(-0.22, 0.78, 0);
    const leftArm = new T.Mesh(armGeo, coatMat); leftArm.position.set(0, -0.14, 0);
    leftArmPivot.add(leftArm);

    const rightArmPivot = new T.Group();
    rightArmPivot.position.set(0.22, 0.78, 0);
    const rightArm = new T.Mesh(armGeo, coatMat); rightArm.position.set(0, -0.14, 0);
    rightArmPivot.add(rightArm);

    const tag = makeAvatarNameSprite(T, cfg.name);
    g.add(
      leftLeg, rightLeg, torso, head, hair,
      bangL, bangC, bangR, earL, earR,
      eyeL, eyeR, shineL, shineR, browL, browR,
      nose, blushL, blushR, mouth,
      leftArmPivot, rightArmPivot, tag
    );
    socialGroup.add(g);

    fellowActors.push({
      ...cfg,
      group: g,
      leftArmPivot,
      rightArmPivot,
      baseY: gy,
      defaultYaw,
      hugAnimTimer: 0,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // 순간이동 별빛 플래시 오버레이
  const teleportFlash = document.createElement('div');
  teleportFlash.id = 'slTeleportFlash';
  document.body.append(teleportFlash);

  function teleportToGardenIndex(gardenIndex, label = '') {
    const g = layout.gardens[gardenIndex] || layout.gardens[0];
    teleportFlash.classList.add('is-active');
    setTimeout(() => {
      if (typeof teleportGarden === 'function') {
        teleportGarden(g, { message: label ? `✨ '${label}'의 정원 ${g.id.slice(1)}로 순간이동했어요!` : undefined });
      } else {
        guideGarden(g);
      }
      setTimeout(() => teleportFlash.classList.remove('is-active'), 180);
    }, 90);
  }

  // ===== 2. Light a Paw 스타일 "함께하는 추모" 실시간 배너 (#slCeremonyBanner) =====
  let activeCeremonies = [];
  let altarCandles = [];
  let ceremonyDismissedId = null;
  const alertedCeremonies = new Set();

  const ceremonyBanner = document.createElement('div');
  ceremonyBanner.id = 'slCeremonyBanner';
  ceremonyBanner.hidden = true;
  ceremonyBanner.innerHTML = `
    <img class="sl-cer-thumb" id="slCerThumb" alt="">
    <div class="sl-cer-info">
      <strong id="slCerTitle"></strong>
      <small id="slCerSub"></small>
    </div>
    <button type="button" class="sl-cer-join" id="slCerJoinBtn">✨ 함께하기</button>
    <button type="button" class="sl-cer-bell" id="slCerBellBtn">🔔 알림 받기</button>
    <button type="button" class="sl-cer-close" id="slCerCloseBtn" aria-label="닫기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
  `;
  document.body.append(ceremonyBanner);

  // 실시간 포옹 수신 알림 배너 (#slHugNotiBanner)
  const hugNotiBanner = document.createElement('div');
  hugNotiBanner.id = 'slHugNotiBanner';
  hugNotiBanner.hidden = true;
  hugNotiBanner.innerHTML = `
    <div class="sl-hug-noti-text">
      <strong id="slHugNotiTitle">🤗 따뜻한 포옹이 도착했어요!</strong>
      <small id="slHugNotiSub">클릭하면 두 캐릭터가 포옹하는 동영상 카드를 만들 수 있어요</small>
    </div>
    <button type="button" class="sl-hug-noti-btn" id="slHugNotiOpenVideo">🎬 포옹 모션·동영상 카드</button>
    <button type="button" class="sl-cer-close" id="slHugNotiClose" aria-label="닫기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>
  `;
  document.body.append(hugNotiBanner);

  let latestHugPair = { myName: '나', partnerName: '', petName: '' };
  let hugNotiTimer = null;

  function showHugNotification({ fromName, toName, petName, isIncoming }) {
    const myName = getCurrentUserName() || '나';
    latestHugPair = isIncoming
      ? { myName, partnerName: fromName, petName: petName || '' }
      : { myName, partnerName: toName, petName: petName || '' };
    hugNotiBanner.querySelector('#slHugNotiTitle').textContent = isIncoming
      ? `🤗 '${fromName}'님이 따뜻한 포옹을 보냈어요!`
      : `🤗 '${toName}'님과 따뜻한 포옹을 나누었어요!`;
    hugNotiBanner.querySelector('#slHugNotiSub').textContent = isIncoming
      ? '알림을 눌러 두 캐릭터가 포옹하는 모션 동영상 카드를 간직해 보세요'
      : '포옹 모션을 동영상 카드로 간직해 보세요';
    hugNotiBanner.hidden = false;
    clearTimeout(hugNotiTimer);
    hugNotiTimer = setTimeout(() => { hugNotiBanner.hidden = true; }, 14000);
  }

  hugNotiBanner.querySelector('#slHugNotiClose').addEventListener('click', () => {
    hugNotiBanner.hidden = true;
  });

  function renderCeremonyBanner() {
    const top = activeCeremonies[0];
    if (!top || top.id === ceremonyDismissedId) {
      ceremonyBanner.hidden = true;
      return;
    }
    ceremonyBanner.hidden = false;
    const album = PET_ALBUM_THEMES[top.petId] || PET_ALBUM_THEMES['w-bori'];
    ceremonyBanner.querySelector('#slCerThumb').src = renderIllustratedPetPhoto(top.petId, top.petName, album.photos[0], 0);
    ceremonyBanner.querySelector('#slCerTitle').textContent = `🕯️ ${top.petName}와(과) 함께한 순간 · ${top.scheduledLabel}`;
    ceremonyBanner.querySelector('#slCerSub').textContent = `${top.hostName}님 진행 · ${top.slotLabel} · 함께하는 보호자 ${top.participants}명`;
    const bellBtn = ceremonyBanner.querySelector('#slCerBellBtn');
    const isAlerted = alertedCeremonies.has(top.id);
    bellBtn.textContent = isAlerted ? '🔔 알림 예약됨 ✓' : '🔔 알림 받기';
    bellBtn.classList.toggle('is-active', isAlerted);
  }

  ceremonyBanner.querySelector('#slCerCloseBtn').addEventListener('click', () => {
    if (activeCeremonies[0]) ceremonyDismissedId = activeCeremonies[0].id;
    ceremonyBanner.hidden = true;
  });

  ceremonyBanner.querySelector('#slCerBellBtn').addEventListener('click', () => {
    const top = activeCeremonies[0];
    if (!top) return;
    if (alertedCeremonies.has(top.id)) {
      alertedCeremonies.delete(top.id);
      notify(say("'{pet}' 공동 추모 알림 예약을 해제했어요.", { pet: top.petName }));
    } else {
      alertedCeremonies.add(top.id);
      notify(say("🔔 '{pet}' 공동 추모 시작 알림을 예약했어요!", { pet: top.petName }));
    }
    renderCeremonyBanner();
  });

  ceremonyBanner.querySelector('#slCerJoinBtn').addEventListener('click', async () => {
    const top = activeCeremonies[0];
    if (!top) return;
    try {
      const res = await fetch(`/__localdb/social/ceremonies/${encodeURIComponent(top.id)}/join`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (res.ok) {
        const d = await res.json();
        if (d.ceremony) {
          activeCeremonies = activeCeremonies.map((c) => (c.id === d.ceremony.id ? d.ceremony : c));
          renderCeremonyBanner();
        }
      }
    } catch {}
    teleportToGardenIndex(top.gardenIndex, top.petName);
    setTimeout(() => {
      openMemorialGallery({
        id: top.petId,
        name: top.petName,
        species: top.species || '반려친구',
        gardenIndex: top.gardenIndex,
        slotLabel: top.slotLabel,
        quote: `${top.hostName}님과 함께하는 '${top.petName}' 공동 추모 공간입니다.`,
      });
    }, 340);
  });

  // ===== 3. Light a Paw 스타일 "묘지 사진 촤르륵 갤러리 & 촛불 놓기" 모달 (#slMemorialGalleryDialog) =====
  const galleryDialog = document.createElement('dialog');
  galleryDialog.id = 'slMemorialGalleryDialog';
  galleryDialog.className = 'sl-dialog sl-gallery-dialog';
  galleryDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <div class="sl-gal-head">
      <h2 id="slGalTitle">🕯️ 보리의 추모 사진관</h2>
      <p class="sl-sub" id="slGalSub"></p>
    </div>
    <div class="sl-gal-hero-wrap" id="slGalHeroWrap">
      <div class="sl-gal-view-bar">
        <div class="sl-gal-mode-group" role="tablist" aria-label="추모 공간 보기 모드">
          <button type="button" class="sl-gal-mode-btn is-selected" id="slGalMode3d" role="tab">🏛️ 3D 추모칸</button>
          <button type="button" class="sl-gal-mode-btn" id="slGalModePhoto" role="tab">🖼️ 사진 크게 보기</button>
          <button type="button" class="sl-gal-play-btn is-playing" id="slGalPlayBtn" title="액자 속 추억 사진 동영상처럼 자동 넘김">⏸ 영상 재생 중 · 1/4</button>
        </div>
        <div class="sl-gal-niche-ctrls" id="slGalNicheCtrls">
          <button type="button" class="sl-gal-niche-front" id="slGalNicheFront">정면 보기</button>
        </div>
      </div>
      <canvas id="slGalNicheCanvas" class="sl-gal-niche-canvas" width="960" height="640" aria-label="3D 추모칸 미리보기"></canvas>
      <img id="slGalHeroImg" class="sl-gal-hero-img" alt="추모 대표 사진" hidden>
      <div class="sl-gal-hero-caption" id="slGalHeroCaption" hidden>
        <strong id="slGalHeroTitle"></strong>
        <small id="slGalHeroDesc"></small>
      </div>
    </div>
    <div class="sl-gal-strip" id="slGalStrip" aria-label="반려동물 추억 사진 목록"></div>
    <div class="sl-gal-altar">
      <div class="sl-gal-altar-head">
        <strong id="slGalAltarCount">🕯️ 켜진 촛불 0개</strong>
        <span class="sl-pill-warm" id="slGalAltarHint">묘지 제단 위 실시간 촛불</span>
      </div>
      <div class="sl-gal-candles-row" id="slGalCandlesRow"></div>
      <div class="sl-gal-flower-row" id="slGalFlowerRow"></div>
      <div class="sl-gal-input-row">
        <input id="slGalCandleMsg" maxlength="60" placeholder="촛불과 함께 전할 따뜻한 한마디 (선택)">
        <button type="button" class="sl-primary" id="slGalLightBtn">🕯️ 이 묘지에 촛불 놓기</button>
      </div>
      <div class="sl-gal-actions">
        <button type="button" class="sl-mini-btn" id="slGalTeleportBtn">✨ 이 정원으로 순간이동</button>
        <button type="button" class="sl-mini-btn" id="slGalHugBtn">🤗 보호자께 포옹 보내기</button>
        <button type="button" class="sl-mini-btn accent" id="slGalStartCeremonyBtn">🔔 함께 추모 시작하기</button>
      </div>
    </div>
  `;
  document.body.append(galleryDialog);

  let currentGalleryPet = null;
  let currentGalleryPhotoIdx = 0;
  let currentGalleryFlower = state.selectedFlower || 'chrysanthemum';
  let galleryViewMode = '3d';

  // ===== 3-a. 갤러리 상단 내장 인터랙티브 3D 추모칸 + 액자 속 동영상 슬라이드쇼 렌더러 =====
  const galNicheCanvas = galleryDialog.querySelector('#slGalNicheCanvas');
  const galHeroImg = galleryDialog.querySelector('#slGalHeroImg');
  const galHeroCaption = galleryDialog.querySelector('#slGalHeroCaption');
  const galMode3dBtn = galleryDialog.querySelector('#slGalMode3d');
  const galModePhotoBtn = galleryDialog.querySelector('#slGalModePhoto');
  const galPlayBtn = galleryDialog.querySelector('#slGalPlayBtn');
  const galNicheCtrls = galleryDialog.querySelector('#slGalNicheCtrls');
  const galNicheFrontBtn = galleryDialog.querySelector('#slGalNicheFront');

  // 원목 추모함 중앙 액자(0.272 : 0.344 = 544×688)와 정확히 일치하는 라이브 캔버스 텍스처 (여백 0% + 동영상 크로스페이드)
  const galFrameCanvas = document.createElement('canvas');
  galFrameCanvas.width = 544;
  galFrameCanvas.height = 688;
  const galFrameCtx = galFrameCanvas.getContext('2d');
  const galFrameTex = new T.CanvasTexture(galFrameCanvas);
  galFrameTex.colorSpace = T.SRGBColorSpace;
  galFrameTex.anisotropy = 4;

  const SLIDE_DURATION = 3.6;
  const CROSSFADE_DURATION = 0.78;
  const galImageCache = new Map();
  let galSlidePlaying = true;
  let galSlideElapsed = 0;
  let galSlideTimer = null;
  let galSlideLastTick = 0;
  let galCurrentPhotos = [];

  let galNicheRenderer = null;
  let galNicheScene = null;
  let galNicheCamera = null;
  let galNicheContent = null;
  let galNicheDust = null;
  const DEFAULT_GAL_ORBIT = { yaw: 0, pitch: 0.08, radius: 1.0 };
  let galNicheOrbit = { ...DEFAULT_GAL_ORBIT };
  let galNicheDrag = null;
  const galNicheTarget = new T.Vector3(0, NICHE.height * 0.495, 0);

  function loadCachedGalleryImage(src) {
    if (!src) return null;
    let img = galImageCache.get(src);
    if (!img) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      galImageCache.set(src, img);
    }
    return img;
  }

  function updateSlidePlayLabel() {
    const total = Math.max(1, galCurrentPhotos.length);
    const cur = (currentGalleryPhotoIdx % total) + 1;
    galPlayBtn.textContent = galSlidePlaying
      ? `⏸ 영상 재생 · ${cur}/${total}`
      : `▶ 영상 재생 · ${cur}/${total}`;
    galPlayBtn.classList.toggle('is-playing', galSlidePlaying);
  }

  function syncActiveStripThumb() {
    const strip = galleryDialog.querySelector('#slGalStrip');
    if (!strip) return;
    const cards = strip.querySelectorAll('.sl-gal-thumb-card');
    cards.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === currentGalleryPhotoIdx);
    });
    const active = galCurrentPhotos[currentGalleryPhotoIdx] || galCurrentPhotos[0];
    if (active) {
      if (galHeroImg.getAttribute('src') !== active.src) {
        galHeroImg.src = active.src;
      }
      galleryDialog.querySelector('#slGalHeroTitle').textContent = active.title;
      galleryDialog.querySelector('#slGalHeroDesc').textContent = active.caption;
    }
    updateSlidePlayLabel();
  }

  function paintGalleryFrameCanvas() {
    const W = galFrameCanvas.width;
    const H = galFrameCanvas.height;
    galFrameCtx.fillStyle = '#ede5dc';
    galFrameCtx.fillRect(0, 0, W, H);

    const photos = galCurrentPhotos;
    if (!photos.length) return;

    const total = photos.length;
    const idx = ((currentGalleryPhotoIdx % total) + total) % total;
    const nextIdx = (idx + 1) % total;
    const curPhoto = photos[idx];
    const nextPhoto = photos[nextIdx];
    const curImg = loadCachedGalleryImage(curPhoto.src);
    const nextImg = total > 1 ? loadCachedGalleryImage(nextPhoto.src) : null;

    const progress = Math.max(0, Math.min(1, galSlideElapsed / SLIDE_DURATION));
    const zoom = 1.01 + progress * 0.085;
    const panX = (idx % 2 === 0 ? 1 : -1) * (progress - 0.5) * 0.45;
    const panY = (progress - 0.5) * -0.25;

    if (curImg && curImg.complete && curImg.naturalWidth > 0) {
      drawCoverPhotoWithMotion(galFrameCtx, curImg, W, H, { zoom, panX, panY, alpha: 1 });
    }

    // 마지막 0.78초 동안 다음 사진으로 동영상처럼 부드러운 크로스페이드 전환
    const fadeStart = SLIDE_DURATION - CROSSFADE_DURATION;
    if (total > 1 && galSlidePlaying && galSlideElapsed > fadeStart && nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
      const f = Math.max(0, Math.min(1, (galSlideElapsed - fadeStart) / CROSSFADE_DURATION));
      const smoothF = f * f * (3 - 2 * f);
      drawCoverPhotoWithMotion(galFrameCtx, nextImg, W, H, {
        zoom: 1.0 + smoothF * 0.025,
        panX: 0,
        panY: 0,
        alpha: smoothF,
      });
    }

    // 액자 최하단 얇은 영상 타임라인 바 (사진 시야를 가리지 않는 6px 골드 라인)
    if (total > 1) {
      galFrameCtx.fillStyle = 'rgba(20, 16, 28, 0.34)';
      galFrameCtx.fillRect(0, H - 8, W, 8);
      const segW = W / total;
      for (let i = 0; i < total; i++) {
        const sx = i * segW + 2;
        const sw = Math.max(4, segW - 4);
        galFrameCtx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        galFrameCtx.fillRect(sx, H - 6, sw, 4);
        if (i < idx) {
          galFrameCtx.fillStyle = '#ffe19e';
          galFrameCtx.fillRect(sx, H - 6, sw, 4);
        } else if (i === idx) {
          galFrameCtx.fillStyle = '#fff3d4';
          galFrameCtx.fillRect(sx, H - 6, Math.max(3, sw * progress), 4);
        }
      }
    }

    galFrameTex.needsUpdate = true;
  }

  function stopGalSlideLoop() {
    if (galSlideTimer) {
      clearInterval(galSlideTimer);
      galSlideTimer = null;
    }
  }

  function startGalSlideLoop() {
    stopGalSlideLoop();
    galSlideLastTick = performance.now();
    galSlideTimer = setInterval(() => {
      if (!galleryDialog.open) {
        stopGalSlideLoop();
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.1, Math.max(0, (now - galSlideLastTick) / 1000));
      galSlideLastTick = now;

      if (galSlidePlaying && galCurrentPhotos.length > 1) {
        galSlideElapsed += dt;
        if (galSlideElapsed >= SLIDE_DURATION) {
          galSlideElapsed = 0;
          currentGalleryPhotoIdx = (currentGalleryPhotoIdx + 1) % galCurrentPhotos.length;
          syncActiveStripThumb();
        }
      }
      paintGalleryFrameCanvas();
      if (galleryViewMode === '3d') {
        renderGalNicheFrame();
      }
    }, 34);
  }

  galleryDialog.addEventListener('close', () => {
    stopGalSlideLoop();
  });

  function ensureGalNicheRenderer() {
    if (galNicheRenderer) return true;
    try {
      galNicheRenderer = new T.WebGLRenderer({
        canvas: galNicheCanvas,
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      });
      galNicheRenderer.outputColorSpace = T.SRGBColorSpace;
      galNicheRenderer.toneMapping = T.ACESFilmicToneMapping;
      galNicheRenderer.toneMappingExposure = 1.1;
      galNicheRenderer.setPixelRatio(Math.max(2, Math.min(window.devicePixelRatio || 2, 2.5)));
      galNicheScene = new T.Scene();
      galNicheScene.background = new T.Color(0x1b110c);
      galNicheScene.add(new T.HemisphereLight(0xfff0dc, 0x3a2418, 0.95));
      const key = new T.DirectionalLight(0xffe2c0, 1.15);
      key.position.set(-0.6, 1.2, -1.1);
      galNicheScene.add(key);
      const fill = new T.DirectionalLight(0xffd6a8, 0.45);
      fill.position.set(1, 0.4, -0.35);
      galNicheScene.add(fill);

      const nDust = 110;
      const dPos = new Float32Array(nDust * 3);
      for (let i = 0; i < nDust; i++) {
        dPos[i * 3] = (Math.random() - 0.5) * 3.0;
        dPos[i * 3 + 1] = Math.random() * 1.5 - 0.3;
        dPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2 + 0.3;
      }
      const dGeo = new T.BufferGeometry();
      dGeo.setAttribute('position', new T.BufferAttribute(dPos, 3));
      const dCv = document.createElement('canvas');
      dCv.width = dCv.height = 32;
      const dCtx = dCv.getContext('2d');
      const dGrad = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
      dGrad.addColorStop(0, 'rgba(255, 214, 150, 1)');
      dGrad.addColorStop(1, 'rgba(255, 170, 80, 0)');
      dCtx.fillStyle = dGrad;
      dCtx.fillRect(0, 0, 32, 32);
      const dTex = new T.CanvasTexture(dCv);
      galNicheDust = new T.Points(
        dGeo,
        new T.PointsMaterial({
          map: dTex,
          size: 0.022,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      );
      galNicheScene.add(galNicheDust);
      galNicheCamera = new T.PerspectiveCamera(42, 1.5, 0.015, 10);
      return true;
    } catch {
      return false;
    }
  }

  function renderGalNicheFrame() {
    if (!galNicheRenderer || !galNicheScene || !galNicheCamera || galleryViewMode !== '3d') return;
    const nowMs = performance.now();
    galNicheContent?.update?.(nowMs);
    if (galNicheDust) {
      galNicheDust.rotation.y = nowMs * 0.00004;
      galNicheDust.position.y = Math.sin(nowMs * 0.0004) * 0.03;
    }
    const rect = galNicheCanvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width || 532));
    const h = Math.max(280, Math.round(rect.height || 476));
    const ratio = galNicheRenderer.getPixelRatio();
    if (galNicheCanvas.width !== Math.round(w * ratio) || galNicheCanvas.height !== Math.round(h * ratio)) {
      galNicheRenderer.setSize(w, h, false);
    }
    galNicheCamera.aspect = w / h;
    galNicheCamera.fov = 42;
    galNicheCamera.updateProjectionMatrix();
    galNicheOrbit = detailOrbit(galNicheOrbit, 'niche', 0.15);
    const fit = nicheFit(galNicheCamera.aspect, galNicheOrbit.yaw, galNicheOrbit.pitch).distance;
    const distance = fit * 0.92 * galNicheOrbit.radius;
    galNicheCamera.position.set(
      galNicheTarget.x + Math.sin(galNicheOrbit.yaw) * Math.cos(galNicheOrbit.pitch) * distance,
      galNicheTarget.y + Math.sin(galNicheOrbit.pitch) * distance,
      galNicheTarget.z - Math.cos(galNicheOrbit.yaw) * Math.cos(galNicheOrbit.pitch) * distance
    );
    galNicheCamera.lookAt(galNicheTarget);
    galNicheRenderer.render(galNicheScene, galNicheCamera);
  }

  function rebuildGalNiche(pet) {
    if (!ensureGalNicheRenderer()) {
      setGalleryViewMode('photo');
      return;
    }
    if (galNicheContent?.root) {
      // 공유 galFrameTex는 폐기되지 않도록 분리 후 dispose
      galNicheContent.root.traverse((o) => {
        if (o.material?.map === galFrameTex) o.material.map = null;
      });
      disposeNiche(galNicheContent.root);
      galNicheContent = null;
    }
    paintGalleryFrameCanvas();
    const nicheData = {
      memorial: { name: pet.name || '우리 아이', age: pet.age ?? '' },
      canReadLetters: true,
      first: { body: pet.letterBody || '고마웠어\n사랑해' },
      flowerCount: 1,
      decorCustomized: false,
      decor: {
        vase: { on: true, x: -0.244, z: 0.065, scale: 0.88, rotation: 0 },
        flowers: { on: true, color: 'lavender' },
        candle: { on: true },
        toy: { on: false },
        ball: { on: false },
      },
    };
    const built = makeNiche({ data: nicheData, photo: galFrameTex, slotId: pet.slotId || '' });
    galNicheContent = built;
    galNicheScene.add(built.root);
    renderGalNicheFrame();
  }

  function setGalleryViewMode(mode) {
    galleryViewMode = mode === 'photo' ? 'photo' : '3d';
    const is3d = galleryViewMode === '3d';
    galMode3dBtn.classList.toggle('is-selected', is3d);
    galModePhotoBtn.classList.toggle('is-selected', !is3d);
    galNicheCanvas.hidden = !is3d;
    galNicheCtrls.hidden = !is3d;
    galHeroImg.hidden = is3d;
    galHeroCaption.hidden = is3d;
    if (is3d) {
      requestAnimationFrame(() => renderGalNicheFrame());
    }
  }

  galMode3dBtn.addEventListener('click', () => setGalleryViewMode('3d'));
  galModePhotoBtn.addEventListener('click', () => setGalleryViewMode('photo'));
  galPlayBtn.addEventListener('click', () => {
    galSlidePlaying = !galSlidePlaying;
    updateSlidePlayLabel();
    paintGalleryFrameCanvas();
    renderGalNicheFrame();
  });
  galNicheFrontBtn.addEventListener('click', () => {
    galNicheOrbit = { ...DEFAULT_GAL_ORBIT };
    renderGalNicheFrame();
  });

  galNicheCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    galNicheDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    galNicheCanvas.setPointerCapture(e.pointerId);
  });
  galNicheCanvas.addEventListener('pointermove', (e) => {
    if (!galNicheDrag || galNicheDrag.id !== e.pointerId) return;
    e.stopPropagation();
    const dx = e.clientX - galNicheDrag.x;
    const dy = e.clientY - galNicheDrag.y;
    galNicheDrag.x = e.clientX;
    galNicheDrag.y = e.clientY;
    galNicheOrbit.yaw -= dx * 0.006;
    galNicheOrbit.pitch += dy * 0.0045;
    renderGalNicheFrame();
  });
  const endGalDrag = (e) => {
    if (!galNicheDrag || galNicheDrag.id !== e.pointerId) return;
    if (galNicheCanvas.hasPointerCapture(e.pointerId)) galNicheCanvas.releasePointerCapture(e.pointerId);
    galNicheDrag = null;
  };
  galNicheCanvas.addEventListener('pointerup', endGalDrag);
  galNicheCanvas.addEventListener('pointercancel', endGalDrag);
  galNicheCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();
    galNicheOrbit.radius *= Math.exp(e.deltaY * 0.0012);
    renderGalNicheFrame();
  }, { passive: false });

  function getPhotosForPet(pet) {
    const saved = loadSavedPetAlbum(pet);
    // 1층 말티즈 '소망이' 자리는 실제 말티즈 개인 사진 4장으로 자동 슬라이드쇼 구성!
    if (pet.id === 'w-somang') {
      return [...saved, ...SOMANG_PHOTOS];
    }
    const album = PET_ALBUM_THEMES[pet.id] || PET_ALBUM_THEMES['w-bori'];
    const base = album.photos.map((spec, idx) => ({
      src: renderIllustratedPetPhoto(pet.id, pet.name, spec, idx),
      title: spec.title,
      caption: spec.caption,
    }));
    const primaryPhoto = {
      src: pet.realPhotoUrl || getRealisticPhotoForSpecies(pet.species, pet.id),
      title: `${pet.name}의 대표 사진`,
      caption: pet.quote || '소중한 기억이 머무는 추모칸',
    };
    return [...saved, primaryPhoto, ...base];
  }

  function renderGalleryAltar() {
    if (!currentGalleryPet) return;
    const petCandles = altarCandles.filter((c) => c.petId === currentGalleryPet.id);
    const totalCount = (currentGalleryPet.baseCandles || 0) + petCandles.length;
    galleryDialog.querySelector('#slGalAltarCount').textContent = `🕯️ 이 묘지에 켜진 촛불 ${totalCount}개`;

    const row = galleryDialog.querySelector('#slGalCandlesRow');
    row.replaceChildren();
    if (!petCandles.length) {
      const hint = document.createElement('p');
      hint.className = 'sl-gal-empty-candles';
      hint.textContent = '아직 새로 놓인 촛불이 없어요. 아래 버튼을 눌러 첫 번째 따뜻한 촛불을 밝혀보세요 🕯️';
      row.append(hint);
    } else {
      for (const c of petCandles.slice(0, 10)) {
        const f = FLOWERS.find((x) => x.id === c.flowerId) || FLOWERS[0];
        const chip = document.createElement('div');
        chip.className = 'sl-altar-candle-chip';

        const icon = document.createElement('span');
        icon.className = 'sl-altar-flame';
        icon.textContent = `🕯️${f.emoji}`;

        const txt = document.createElement('div');
        txt.className = 'sl-altar-candle-meta';
        const who = document.createElement('strong');
        who.textContent = `${c.authorName} · ${c.flowerName}`;
        const msg = document.createElement('small');
        msg.textContent = c.message || '따뜻한 마음을 남겼어요';
        txt.append(who, msg);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'sl-altar-del';
        del.title = '이 촛불 끄기 · 없애기';
        del.textContent = '×';
        del.addEventListener('click', async () => {
          try {
            const res = await fetch(`/__localdb/social/candles/${encodeURIComponent(c.id)}`, {
              method: 'DELETE',
              credentials: 'same-origin',
            });
            if (res.ok) {
              const d = await res.json();
              altarCandles = d.candles || altarCandles.filter((x) => x.id !== c.id);
            } else {
              altarCandles = altarCandles.filter((x) => x.id !== c.id);
            }
          } catch {
            altarCandles = altarCandles.filter((x) => x.id !== c.id);
          }
          renderGalleryAltar();
          notify('묘지 제단의 촛불을 끄고 정리했어요.');
        });

        chip.append(icon, txt, del);
        row.append(chip);
      }
    }

    const flowerRow = galleryDialog.querySelector('#slGalFlowerRow');
    flowerRow.replaceChildren();
    for (const f of FLOWERS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-gal-flower-pill${currentGalleryFlower === f.id ? ' is-selected' : ''}`;
      b.textContent = `${f.emoji} ${f.name}`;
      b.title = f.meaning;
      b.addEventListener('click', () => {
        currentGalleryFlower = f.id;
        state.selectedFlower = f.id;
        saveState(state);
        renderGalleryAltar();
      });
      flowerRow.append(b);
    }
  }

  function renderGalleryPhotos(animateCascade = false, { rebuildModel = false } = {}) {
    if (!currentGalleryPet) return;
    galCurrentPhotos = getPhotosForPet(currentGalleryPet);
    if (currentGalleryPhotoIdx >= galCurrentPhotos.length) currentGalleryPhotoIdx = 0;

    // 모든 사진 미리 로드 + 첫 사진 로드 즉시 3D 액자 페인트
    galCurrentPhotos.forEach((p, idx) => {
      const img = loadCachedGalleryImage(p.src);
      if (img && !img.complete) {
        img.addEventListener('load', () => {
          if (idx === currentGalleryPhotoIdx || idx === (currentGalleryPhotoIdx + 1) % galCurrentPhotos.length) {
            paintGalleryFrameCanvas();
            if (galleryViewMode === '3d') renderGalNicheFrame();
          }
        }, { once: true });
      }
    });

    const active = galCurrentPhotos[currentGalleryPhotoIdx] || galCurrentPhotos[0];
    if (active) {
      galHeroImg.src = active.src;
      galHeroImg.classList.remove('is-flip');
      void galHeroImg.offsetWidth;
      galHeroImg.classList.add('is-flip');
      galleryDialog.querySelector('#slGalHeroTitle').textContent = active.title;
      galleryDialog.querySelector('#slGalHeroDesc').textContent = active.caption;
    }

    if (rebuildModel || !galNicheContent) {
      rebuildGalNiche(currentGalleryPet);
    } else {
      paintGalleryFrameCanvas();
      if (galleryViewMode === '3d') renderGalNicheFrame();
    }
    updateSlidePlayLabel();

    const strip = galleryDialog.querySelector('#slGalStrip');
    strip.replaceChildren();
    galCurrentPhotos.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-gal-thumb-card${idx === currentGalleryPhotoIdx ? ' is-active' : ''}${animateCascade ? ' is-cascade' : ''}`;
      btn.style.setProperty('--cascade-i', String(idx));
      const img = document.createElement('img');
      img.src = p.src;
      img.alt = p.title;
      const cap = document.createElement('span');
      cap.textContent = p.title;
      btn.append(img, cap);

      if (p.userSaved && p.id) {
        const del = document.createElement('span');
        del.className = 'sl-gal-thumb-del';
        del.title = '저장한 개인 사진 삭제';
        del.setAttribute('role', 'button');
        del.textContent = '×';
        del.addEventListener('click', (ev) => {
          ev.stopPropagation();
          removePhotoFromPetAlbum(currentGalleryPet, p.id);
          galSlideElapsed = 0;
          renderGalleryPhotos(false, { rebuildModel: false });
          notify('저장한 개인 사진을 앨범에서 삭제했어요.');
        });
        btn.append(del);
      }

      btn.addEventListener('click', () => {
        currentGalleryPhotoIdx = idx;
        galSlideElapsed = 0;
        syncActiveStripThumb();
        paintGalleryFrameCanvas();
        if (galleryViewMode === '3d') renderGalNicheFrame();
      });
      strip.append(btn);
    });
  }

  function openMemorialGallery(pet) {
    const isSomang = pet.id === 'w-somang'; // 2026-12-15: 소망이 예시 자리 제거 - 자리 번호로는 소망이로 보지 않음
    currentGalleryPet = {
      id: pet.id || (pet.slotId ? `slot-${pet.slotId}` : `slot-${pet.name}`),
      slotId: pet.slotId || (isSomang ? SOMANG_SEAT_ID : null),
      name: pet.name || '우리 아이',
      species: pet.species || '반려친구',
      age: pet.age ?? (isSomang ? SOMANG_PROFILE.age : ''),
      gardenIndex: Number.isInteger(pet.gardenIndex) ? pet.gardenIndex : 0,
      slotLabel: pet.slotLabel || '별빛 숲 추모 자리',
      quote: pet.quote || '소중한 기억이 별빛으로 머무는 공간',
      letterBody: pet.letterBody || (isSomang ? SOMANG_PROFILE.letterBody : '고마웠어\n사랑해'),
      baseCandles: Number(pet.candles || 0),
      realPhotoUrl: pet.realPhotoUrl || null,
    };
    currentGalleryPhotoIdx = 0;
    galSlideElapsed = 0;
    galSlidePlaying = true;
    galNicheOrbit = { ...DEFAULT_GAL_ORBIT };
    galleryDialog.querySelector('#slGalTitle').textContent = `🕯️ ${currentGalleryPet.name}의 추모 공간`;
    galleryDialog.querySelector('#slGalSub').textContent = `${currentGalleryPet.slotLabel} · ${currentGalleryPet.species} — "${currentGalleryPet.quote}"`;
    galleryDialog.querySelector('#slGalCandleMsg').value = '';
    setGalleryViewMode('3d');
    if (!galleryDialog.open) galleryDialog.showModal();
    renderGalleryPhotos(true, { rebuildModel: true });
    renderGalleryAltar();
    startGalSlideLoop();
  }

  galleryDialog.querySelector('#slGalLightBtn').addEventListener('click', async () => {
    if (!currentGalleryPet) return;
    const f = FLOWERS.find((x) => x.id === currentGalleryFlower) || FLOWERS[0];
    const msgInput = galleryDialog.querySelector('#slGalCandleMsg');
    const message = msgInput.value.trim();
    const authorName = getCurrentUserName() || '별빛 보호자';
    try {
      const res = await fetch('/__localdb/social/candles', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petId: currentGalleryPet.id,
          petName: currentGalleryPet.name,
          authorName,
          flowerId: f.id,
          flowerName: f.name,
          message,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.candles) altarCandles = d.candles;
      } else {
        altarCandles.unshift({ id: `local-${Date.now()}`, petId: currentGalleryPet.id, petName: currentGalleryPet.name, authorName, flowerId: f.id, flowerName: f.name, message });
      }
    } catch {
      altarCandles.unshift({ id: `local-${Date.now()}`, petId: currentGalleryPet.id, petName: currentGalleryPet.name, authorName, flowerId: f.id, flowerName: f.name, message });
    }
    msgInput.value = '';
    state.todayCandles += 1;
    state.myCandles += 1;
    saveState(state);
    renderPresence();
    renderGalleryAltar();
    pushLiveToast(say("🕯️ '{pet}' 묘지 제단에 {emoji} {flower}과 촛불을 놓았어요", { pet: currentGalleryPet.name, emoji: f.emoji, flower: f.name }));
    notify(say("'{pet}'의 추모 사진 앞에 따뜻한 촛불을 밝혔어요 🕯️", { pet: currentGalleryPet.name }));
  });

  galleryDialog.querySelector('#slGalTeleportBtn').addEventListener('click', () => {
    if (!currentGalleryPet) return;
    galleryDialog.close();
    teleportToGardenIndex(currentGalleryPet.gardenIndex, currentGalleryPet.name);
  });

  galleryDialog.querySelector('#slGalHugBtn').addEventListener('click', () => {
    if (!currentGalleryPet) return;
    const targetName = `${currentGalleryPet.name} 보호자`;
    galleryDialog.close();
    void sendSocialHug({ toName: targetName, petName: currentGalleryPet.name });
  });

  if (!hasLocalDb) galleryDialog.querySelector('#slGalStartCeremonyBtn').style.display = 'none'; // 본섭: 공동 추모 서버가 없어 시작해도 아무것도 안 생김
  galleryDialog.querySelector('#slGalStartCeremonyBtn').addEventListener('click', async () => {
    if (!currentGalleryPet) return;
    await startGroupCeremony(currentGalleryPet);
    galleryDialog.close();
  });

  // ===== 3-b. Light a Paw 스타일 묘지 클릭·호버 이름 말풍선 (#slNicheNamePill) =====
  const GARDEN_SAMPLE_PETS = [
    { name: '해피', species: '골든 리트리버', quote: '햇살처럼 환하게 웃어주던 우리 해피' },
    { name: '보리', species: '말티즈', quote: '산책길 낙엽 밟는 소리를 제일 좋아하던 우리 보리', id: 'w-bori' },
    { name: '루비', species: '포메라니안', quote: '동그란 눈으로 반짝이며 달려오던 루비' },
    { name: '코코', species: '코리안 숏헤어', quote: '창가 햇볕 아래서 골골송 불러주던 작은 천사', id: 'w-coco' },
    { name: '초코', species: '푸들', quote: '매일 저녁 산책로를 함께 걸어주던 초코' },
    { name: '마루', species: '시바견', quote: '문 앞에서 항상 꼬리 치며 반겨주던 든든한 친구', id: 'w-maru' },
    { name: '별이', species: '요크셔테리어', quote: '밤하늘의 별처럼 늘 빛나던 작은 별이' },
    { name: '두부', species: '비숑 프리제', quote: '눈처럼 하얗고 포근했던 14년의 선물', id: 'w-dubu' },
    { name: '몽이', species: '웰시코기', quote: '짧은 다리로 신나게 뛰어오던 몽이' },
    { name: '나비', species: '러시안 블루', quote: '조용히 곁을 지켜주던 다정한 나비' },
  ];

  function resolvePetForSlot(slot, data = null) {
    const liveData = data || (typeof profile === 'function' ? profile(slot.id) : null);
    // 예전: 이름을 모르는 자리(비공개 · 확인 중)에 해피 · 보리 같은 예시 이름을 붙였음 → 실제 정보만 (2026-12-11)
    const sample = { name: liveData?.redacted ? '비공개 자리' : (liveData && liveData.occupied === false && !liveData.stateUnknown ? '빈자리' : '확인 중인 자리'), species: '', quote: '' };
    const waitingMatch = null;
    const hasRealName = Boolean(liveData?.occupied && liveData?.name && !liveData?.redacted);
    const name = hasRealName ? liveData.name : sample.name;
    return {
      id: `slot-${slot.id}`,
      unnamed: !hasRealName,
      slotId: slot.id,
      name,
      species: hasRealName ? '등록된 반려친구' : sample.species,
      age: hasRealName ? (liveData?.age ?? '') : '',
      gardenIndex: slot.garden - 1,
      slotLabel: `정원 ${String(slot.garden).padStart(2, '0')} · 벽 ${slot.wall} · ${slot.row}단 ${slot.col}열`,
      quote: (hasRealName && liveData?.description) ? liveData.description : sample.quote,
      candles: waitingMatch?.candles || 0,
      realPhotoUrl: hasRealName ? (liveData?.photo || null) : null,
    };
  }

  const nichePillWrap = document.createElement('div');
  nichePillWrap.id = 'slNichePillWrap';
  nichePillWrap.hidden = true;
  nichePillWrap.innerHTML = `
    <button type="button" id="slNicheNamePill">
      <span class="sl-niche-pill-icon" aria-hidden="true">🕯️</span>
      <span class="sl-niche-pill-name" id="slNichePillName">보리</span>
      <span class="sl-niche-pill-hint">사진·촛불 ›</span>
    </button>
    <button type="button" id="slNicheDetailBtn" class="sl-niche-detail-btn" hidden>📝 자리 상세·등록</button>
    <button type="button" id="slNicheRegBtn" class="sl-niche-detail-btn" hidden style="background:#f2c14a;color:#2a1a08;font-weight:700">✨ 이 자리 등록하기</button>
  `;
  document.body.append(nichePillWrap);

  const nicheNamePill = nichePillWrap.querySelector('#slNicheNamePill');
  const nicheDetailBtn = nichePillWrap.querySelector('#slNicheDetailBtn');
  // 빈자리를 누르면 바로 자리 등록(로그인 → 사진·이름 → 결제) 길로 (2026-12-11)
  const nicheRegBtn = nichePillWrap.querySelector('#slNicheRegBtn');
  let activeRegisterFn = null;
  let activePillEmpty = false;

  let activePillSlot = null;
  let activePillPet = null;
  let activePillLocked = false;
  let activeOpenDetailFn = null;
  const hoverRaycaster = new T.Raycaster();
  const hoverPointer = new T.Vector2();
  const projectVec = new T.Vector3();
  let lastHoverCheck = 0;

  function showNicheNamePill(slot, data = null, { locked = false, screenX = null, screenY = null, openDetail = null, register = null } = {}) {
    if (!slot) return;
    const emptySeat = !!data && data.occupied === false && !data.stateUnknown;
    activeRegisterFn = emptySeat ? register : null;
    nicheRegBtn.hidden = !activeRegisterFn;
    activePillSlot = slot;
    activePillLocked = locked;
    activeOpenDetailFn = openDetail;
    activePillPet = resolvePetForSlot(slot, data);
    activePillEmpty = emptySeat;
    // 빈자리에는 샘플 아이 이름 대신 '빈자리' 표시 (2026-12-11)
    nichePillWrap.querySelector('#slNichePillName').textContent = emptySeat ? '빈자리' : activePillPet.name;
    nichePillWrap.querySelector('.sl-niche-pill-hint').textContent = emptySeat ? '등록 가능 ›' : (activePillPet.unnamed ? '자리 상세 ›' : '사진·촛불 ›');
    nicheDetailBtn.hidden = !openDetail;
    if (screenX !== null && screenY !== null) {
      nichePillWrap.classList.remove('is-anchored-center');
      nichePillWrap.hidden = false;
      const halfW = Math.min(window.innerWidth * 0.45, Math.max(126, Math.ceil((nichePillWrap.offsetWidth || 220) * 0.5) + 14));
      nichePillWrap.style.left = `${Math.max(halfW, Math.min(window.innerWidth - halfW, screenX))}px`;
      nichePillWrap.style.top = `${Math.max(122, Math.min(window.innerHeight - 122, screenY))}px`;
    } else {
      nichePillWrap.classList.add('is-anchored-center');
      nichePillWrap.style.left = '';
      nichePillWrap.style.top = '';
      nichePillWrap.hidden = false;
    }
  }

  function hideNicheNamePill() {
    activePillSlot = null;
    activePillPet = null;
    activePillLocked = false;
    activeOpenDetailFn = null;
    activeRegisterFn = null;
    nichePillWrap.hidden = true;
  }

  nicheRegBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const fn = activeRegisterFn;
    hideNicheNamePill();
    if (fn) fn();
  });

  nicheNamePill.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activePillPet) return;
    if (activePillEmpty) {
      const fn = activeRegisterFn || activeOpenDetailFn;
      hideNicheNamePill();
      if (fn) fn();
      return;
    }
    const targetPet = activePillPet;
    if (targetPet.unnamed) {
      const fn = activeOpenDetailFn;
      hideNicheNamePill();
      if (fn) fn();
      return;
    }
    hideNicheNamePill();
    openMemorialGallery(targetPet);
  });

  nicheDetailBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const fn = activeOpenDetailFn;
    hideNicheNamePill();
    if (fn) fn();
  });

  // 3D 정원 벽면 묘지 클릭 시 Light a Paw처럼 벽면 위 바로 그 위치에 '🕯️ [이름]' 클릭 말풍선 표시!
  window.addEventListener('petstarway-wall-niche-click', (e) => {
    const { slot, data, clientX, clientY, openDetail, register } = e.detail || {};
    if (!slot) return;
    e.preventDefault();
    showNicheNamePill(slot, data, { locked: true, screenX: clientX, screenY: clientY, openDetail, register });
  });

  document.addEventListener('pointerdown', (e) => {
    if (activePillLocked && !nichePillWrap.hidden && !nichePillWrap.contains(e.target) && e.target !== canvas) {
      hideNicheNamePill();
    }
  });

  if (canvas && renderCamera && picks.length) {
    canvas.addEventListener('pointermove', (e) => {
      if (activePillLocked || document.querySelector('dialog[open]') || document.body.classList.contains('sl-photo-mode')) return;
      const now = performance.now();
      if (now - lastHoverCheck < 95) return;
      lastHoverCheck = now;
      const pos = getPosition();
      const inGarden = layout.gardens.some((g) => Math.hypot(pos.x - g.x, pos.z - g.z) < 9.5);
      if (!inGarden) {
        if (!activePillLocked && !nichePillWrap.hidden) hideNicheNamePill();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      hoverPointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      hoverRaycaster.setFromCamera(hoverPointer, renderCamera);
      const hit = hoverRaycaster.intersectObjects(picks, false)[0];
      if (!hit || hit.distance > 11) {
        if (!activePillLocked && !nichePillWrap.hidden) hideNicheNamePill();
        return;
      }
      const id = hit.object.userData?.resolveSlot?.(hit);
      const slot = id ? layout.slotById.get(id) : null;
      if (!slot) return;
      const cp = renderCamera.getWorldPosition(projectVec); // 벽 바깥(칸 뒤)이나 벽 너머 칸에는 말풍선 안 띄움: 누르기(app.js doPick)와 같은 앞쪽 · 가림 판정
      const wall = pickOccluders ? hoverRaycaster.intersectObjects(pickOccluders(), false)[0] : null;
      if ((cp.x - slot.x) * -Math.sin(slot.yaw) + (cp.z - slot.z) * -Math.cos(slot.yaw) < 0.05 || (wall && wall.distance < hit.distance - 0.018)) { if (!nichePillWrap.hidden) hideNicheNamePill(); return; }
      projectVec.set(slot.x, slot.y, slot.z).project(renderCamera);
      const sx = rect.left + (projectVec.x * 0.5 + 0.5) * rect.width;
      const sy = rect.top + (-projectVec.y * 0.5 + 0.5) * rect.height;
      showNicheNamePill(slot, null, { locked: false, screenX: sx, screenY: sy });
    }, { passive: true });
  }
  // 말풍선이 뜬 뒤 걷거나 돌아서 칸이 벽 뒤 · 칸 뒤 · 화면 밖으로 가면 숨김(마우스를 안 움직여도). 호버 말풍선은 칸을 따라감 (2026-12-22)
  const pillRay = new T.Raycaster(), pillCam = new T.Vector3(), pillDir = new T.Vector3();
  setInterval(() => {
    const slot = activePillSlot;
    if (!slot || nichePillWrap.hidden || nichePillWrap.classList.contains('is-anchored-center') || !renderCamera || !canvas) return;
    renderCamera.getWorldPosition(pillCam);
    const behind = (pillCam.x - slot.x) * -Math.sin(slot.yaw) + (pillCam.z - slot.z) * -Math.cos(slot.yaw) < 0.05;
    projectVec.set(slot.x, slot.y, slot.z).project(renderCamera);
    let hide = behind || projectVec.z > 1 || Math.abs(projectVec.x) > 1.05 || Math.abs(projectVec.y) > 1.05;
    if (!hide && pickOccluders) { // 칸 둘레 0.6m 안(그 칸 틀)은 빼고 카메라 → 칸 사이에 벽이 있나
      pillDir.set(slot.x, slot.y, slot.z).sub(pillCam); const d = pillDir.length();
      pillRay.set(pillCam, pillDir.normalize()); pillRay.far = Math.max(0, d - 0.6);
      hide = pillRay.far > 0 && pillRay.intersectObjects(pickOccluders(), false).length > 0;
    }
    if (hide) { hideNicheNamePill(); return; }
    if (!activePillLocked) {
      const rect = canvas.getBoundingClientRect(), halfW = Math.min(window.innerWidth * 0.45, Math.max(126, Math.ceil((nichePillWrap.offsetWidth || 220) * 0.5) + 14));
      nichePillWrap.style.left = `${Math.max(halfW, Math.min(window.innerWidth - halfW, rect.left + (projectVec.x * 0.5 + 0.5) * rect.width))}px`;
      nichePillWrap.style.top = `${Math.max(122, Math.min(window.innerHeight - 122, rect.top + (-projectVec.y * 0.5 + 0.5) * rect.height))}px`;
    }
  }, 150);

  // 3D 정원 묘지(니치) 상세 진입 시에도 #spaceActions 연동 유지
  window.addEventListener('petstarway-slot-picked', (e) => {
    const { slot, data } = e.detail || {};
    if (!slot) return;
    const spaceActions = document.getElementById('spaceActions');
    if (spaceActions) {
      let galBtn = document.getElementById('spaceMemorialGalleryBtn');
      if (!galBtn) {
        galBtn = document.createElement('button');
        galBtn.type = 'button';
        galBtn.id = 'spaceMemorialGalleryBtn';
        galBtn.textContent = '🕯️ 사진 갤러리 · 촛불 놓기';
        spaceActions.prepend(galBtn);
      }
      galBtn.onclick = () => openMemorialGallery(resolvePetForSlot(slot, data));
    }
  });
  window.addEventListener('petstarway-slot-cleared', hideNicheNamePill);

  // ===== 4. 🎬 두 캐릭터 포옹 모션 동영상 카드 제작 스튜디오 (#slHugVideoDialog) =====
  const hugVideoDialog = document.createElement('dialog');
  hugVideoDialog.id = 'slHugVideoDialog';
  hugVideoDialog.className = 'sl-dialog';
  hugVideoDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>🎬 포옹 모션 동영상 카드</h2>
    <p class="sl-sub" id="slHugVideoSub">두 보호자 캐릭터가 별빛 숲에서 따뜻하게 포옹하는 순간을 동영상 카드로 간직하세요.</p>
    <div class="sl-share-preview-wrap">
      <canvas id="slHugVideoCanvas" width="720" height="720"></canvas>
    </div>
    <p class="sl-inline-note" id="slHugVideoStatus">✨ 실시간 포옹 애니메이션 재생 중 · 아래 버튼으로 움직이는 동영상 카드(.webm)를 저장할 수 있어요.</p>
    <div class="sl-btn-row">
      <button type="button" class="sl-secondary" id="slHugVideoPngBtn">🖼️ 스틸컷(PNG) 저장</button>
      <button type="button" class="sl-primary" id="slHugVideoRecordBtn">🎬 포옹 동영상(.webm) 제작·저장</button>
    </div>
  `;
  document.body.append(hugVideoDialog);

  let hugVideoRaf = null;
  let hugVideoStartMs = 0;

  function drawCuteCharacter(ctx, x, y, facing, coatColor, name, hugFactor) {
    ctx.save();
    ctx.translate(x, y);

    // 그림자
    ctx.fillStyle = 'rgba(10, 14, 30, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 82, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 살짝 앞으로 기울어지는 포옹 자세
    ctx.rotate(facing * hugFactor * 0.14);

    // 다리
    ctx.fillStyle = '#333d58';
    ctx.beginPath(); ctx.roundRect(-18, 42, 13, 38, 6); ctx.fill();
    ctx.beginPath(); ctx.roundRect(5, 42, 13, 38, 6); ctx.fill();

    // 몸통 스웨터
    ctx.fillStyle = coatColor;
    ctx.beginPath(); ctx.roundRect(-26, -8, 52, 58, 22); ctx.fill();

    // 포옹하는 팔 (hugFactor가 올라갈수록 상대 쪽으로 뻗어 감싸안음)
    ctx.save();
    ctx.translate(facing * 18, 8);
    ctx.rotate(facing * (-0.35 - hugFactor * 1.05));
    ctx.fillStyle = coatColor;
    ctx.beginPath(); ctx.roundRect(-8, 0, 16, 44, 8); ctx.fill();
    ctx.restore();

    // 머리 & 헤어
    ctx.fillStyle = '#fae1c8';
    ctx.beginPath(); ctx.arc(0, -34, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c2d27';
    ctx.beginPath(); ctx.arc(0, -40, 29, Math.PI, Math.PI * 2); ctx.fill();

    // 따뜻한 미소 눈 & 볼터치
    ctx.fillStyle = 'rgba(255, 142, 178, 0.55)';
    ctx.beginPath(); ctx.ellipse(facing * 10, -26, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2d221c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(facing * 10, -36, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    ctx.restore();

    // 이름표
    ctx.fillStyle = 'rgba(18, 26, 52, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x - 58, y - 92, 116, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff5e2';
    ctx.font = '600 13px "Pretendard", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name.slice(0, 10), x, y - 75);
  }

  function renderHugVideoFrame(elapsedSec) {
    const cv = hugVideoDialog.querySelector('#slHugVideoCanvas');
    const ctx = cv.getContext('2d');
    const W = 720, H = 720;
    const cycle = elapsedSec % 4.0;

    // 밤하늘 별빛 숲 배경
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#131b38');
    bg.addColorStop(0.55, '#2b2452');
    bg.addColorStop(1, '#18142e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 반짝이는 별 + 벚꽃 잎
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 97) % 680) + 20;
      const sy = ((i * 61) % 340) + 20;
      const tw = 0.45 + 0.55 * Math.sin(elapsedSec * 3.2 + i);
      ctx.fillStyle = `rgba(255, 240, 200, ${tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 배경 벚꽃나무 실루엣
    ctx.fillStyle = 'rgba(255, 174, 214, 0.24)';
    ctx.beginPath(); ctx.arc(360, 230, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 198, 226, 0.18)';
    ctx.beginPath(); ctx.arc(270, 260, 95, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(455, 255, 95, 0, Math.PI * 2); ctx.fill();

    // 산책로 바닥
    ctx.fillStyle = 'rgba(42, 46, 76, 0.72)';
    ctx.beginPath(); ctx.ellipse(360, 520, 330, 88, 0, 0, Math.PI * 2); ctx.fill();

    // 애니메이션 페이즈: 0~1.1s 다가가기 → 1.1~3.2s 따뜻한 포옹 → 3.2~4.0s 여운
    const approach = Math.min(1, cycle / 1.05);
    const ease = 1 - Math.pow(1 - approach, 3);
    const hugFactor = cycle > 0.9 ? Math.min(1, (cycle - 0.9) / 0.55) : 0;

    // 포옹 후광 파동
    if (hugFactor > 0.05) {
      const pulse = 1 + Math.sin(elapsedSec * 4) * 0.06;
      const halo = ctx.createRadialGradient(360, 405, 16, 360, 405, 175 * hugFactor * pulse);
      halo.addColorStop(0, 'rgba(255, 216, 172, 0.52)');
      halo.addColorStop(0.55, 'rgba(255, 166, 210, 0.26)');
      halo.addColorStop(1, 'rgba(255, 166, 210, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(140, 190, 440, 420);
    }

    const dist = 135 - ease * 102; // 최종 거리 33px → 딱 맞대어 포옹
    const bob = Math.sin(elapsedSec * 6) * (1 - hugFactor) * 4;
    drawCuteCharacter(ctx, 360 - dist, 420 + bob, 1, '#7990d1', latestHugPair.myName, hugFactor);
    drawCuteCharacter(ctx, 360 + dist, 420 - bob, -1, '#d486ad', latestHugPair.partnerName, hugFactor);

    // 떠오르는 황금·분홍 하트 & 별빛 입자
    if (hugFactor > 0.2) {
      for (let i = 0; i < 8; i++) {
        const t = ((elapsedSec * 0.65 + i * 0.14) % 1);
        const hx = 360 + Math.sin(i * 1.9 + elapsedSec * 2) * (25 + t * 70);
        const hy = 355 - t * 145;
        ctx.globalAlpha = (1 - t) * hugFactor;
        ctx.font = `${Math.round(20 + (i % 3) * 6)}px "Pretendard", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(i % 2 === 0 ? '💛' : '🩷', hx, hy);
      }
      ctx.globalAlpha = 1;
    }

    // 상단/하단 감성 타이포그래피
    ctx.fillStyle = '#fff2d6';
    ctx.font = '700 24px "Gowun Batang", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ PetStarWay · 별빛 숲 포옹 카드 ✦', W / 2, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px "Gowun Batang", Georgia, serif';
    ctx.fillText(`${latestHugPair.myName}  ♥  ${latestHugPair.partnerName}`, W / 2, 588);

    ctx.fillStyle = '#f0e2ff';
    ctx.font = '400 19px "Pretendard", system-ui, sans-serif';
    const subLine = latestHugPair.petName
      ? `'${latestHugPair.petName}'를 기억하며 말 없는 따뜻한 포옹을 나누었어요`
      : '별빛 숲에서 말 없는 따뜻한 포옹을 나누었어요';
    ctx.fillText(subLine, W / 2, 628);

    const now = new Date();
    const dStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    ctx.fillStyle = 'rgba(225, 232, 255, 0.72)';
    ctx.font = '400 15px "Pretendard", system-ui, sans-serif';
    ctx.fillText(`${dStr} · petstarway.com`, W / 2, 678);
  }

  function startHugVideoLoop() {
    cancelAnimationFrame(hugVideoRaf);
    hugVideoStartMs = performance.now();
    const tick = (now) => {
      if (!hugVideoDialog.open) return;
      renderHugVideoFrame((now - hugVideoStartMs) / 1000);
      hugVideoRaf = requestAnimationFrame(tick);
    };
    hugVideoRaf = requestAnimationFrame(tick);
  }

  function openHugVideoCard(pair = null) {
    if (pair) latestHugPair = pair;
    hugNotiBanner.hidden = true;
    hugVideoDialog.querySelector('#slHugVideoSub').textContent = `${latestHugPair.myName}님과 ${latestHugPair.partnerName}님이 별빛 숲에서 포옹하는 순간을 동영상 카드로 저장할 수 있어요.`;
    hugVideoDialog.querySelector('#slHugVideoStatus').textContent = '✨ 실시간 포옹 모션 재생 중 · 아래 버튼으로 3.8초 동영상(.webm)을 제작·저장하세요.';
    if (!hugVideoDialog.open) hugVideoDialog.showModal();
    startHugVideoLoop();
  }

  hugVideoDialog.addEventListener('close', () => cancelAnimationFrame(hugVideoRaf));
  hugNotiBanner.querySelector('#slHugNotiOpenVideo').addEventListener('click', () => openHugVideoCard());

  hugVideoDialog.querySelector('#slHugVideoPngBtn').addEventListener('click', () => {
    renderHugVideoFrame(2.2);
    const cv = hugVideoDialog.querySelector('#slHugVideoCanvas');
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');
    a.download = `petstarway-hug-${latestHugPair.myName}-${latestHugPair.partnerName}.png`;
    a.click();
    notify('포옹 모션 스틸컷(PNG)을 저장했어요 🖼️');
  });

  hugVideoDialog.querySelector('#slHugVideoRecordBtn').addEventListener('click', async () => {
    const btn = hugVideoDialog.querySelector('#slHugVideoRecordBtn');
    const status = hugVideoDialog.querySelector('#slHugVideoStatus');
    const cv = hugVideoDialog.querySelector('#slHugVideoCanvas');
    if (typeof MediaRecorder === 'undefined' || !cv.captureStream) {
      status.textContent = '이 브라우저는 동영상 녹화를 지원하지 않아 스틸컷 PNG로 저장합니다.';
      hugVideoDialog.querySelector('#slHugVideoPngBtn').click();
      return;
    }
    btn.disabled = true;
    hugVideoStartMs = performance.now();
    const stream = cv.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `petstarway-hug-${latestHugPair.myName}-${latestHugPair.partnerName}.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      btn.disabled = false;
      status.textContent = '✅ 3.8초 포옹 모션 동영상 카드(.webm) 저장 완료!';
      notify('🎬 포옹 모션 동영상 카드(.webm)가 저장되었어요!');
    };
    recorder.start();
    const totalMs = 3800;
    const startRec = performance.now();
    const prog = setInterval(() => {
      const pct = Math.min(100, Math.round(((performance.now() - startRec) / totalMs) * 100));
      status.textContent = `🎬 포옹 동영상 카드 제작 중… (${pct}%)`;
      if (pct >= 100) {
        clearInterval(prog);
        if (recorder.state === 'recording') recorder.stop();
      }
    }, 120);
  });

  // ===== 5. 실시간 쌍방향 포옹 전송 & 공동 추모 시작 API =====
  async function sendSocialHug({ toName, petName = '', fellow = null }) {
    const fromName = getCurrentUserName() || '별빛 보호자';
    state.todayHugs += 1;
    saveState(state);
    renderPresence();

    // 3D 포옹 빛 파동 + 근접 캐릭터 포옹 모션
    spawnHugEffect(fellow ? fellow.group.position : getPosition());
    if (fellow) {
      fellow.hugAnimTimer = 2.8;
      const myPos = getPosition();
      fellow.group.lookAt(myPos.x, fellow.baseY, myPos.z);
    }

    try {
      await fetch('/__localdb/social/hugs', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromName, toName, petName, clientId }),
      });
    } catch {}

    pushLiveToast(say("🤗 {from}님이 '{to}'님께 따뜻한 포옹을 전했어요", { from: fromName, to: toName, pet: petName || toName }));
    showHugNotification({ fromName, toName, petName, isIncoming: false });
  }

  async function startGroupCeremony(pet, scheduledLabel = '지금 함께 추모 중') {
    const hostName = getCurrentUserName() || '별빛 보호자';
    try {
      const res = await fetch('/__localdb/social/ceremonies', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petId: pet.id || `pet-${Date.now()}`,
          petName: pet.name || '우리 아이',
          species: pet.species || '반려친구',
          gardenIndex: Number.isInteger(pet.gardenIndex) ? pet.gardenIndex : 1,
          slotLabel: pet.slotLabel || '정원 02 · 별빛 자리',
          hostName,
          scheduledLabel,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.ceremonies) activeCeremonies = d.ceremonies;
        ceremonyDismissedId = null;
        renderCeremonyBanner();
      }
    } catch {}
    pushLiveToast(say("🕯️ {host}님이 '{pet}' 공동 추모를 시작했어요 · 함께해 주세요!", { host: hostName, pet: pet.name }));
    notify(say("🕯️ '{pet}' 공동 추모를 시작했어요", { pet: pet.name }));
  }

  // ===== 6. 실시간 SSE 연결 (다중 탭 / 다른 보호자 실시간 동기화) =====
  let evtSource = null;
  function connectSocialSSE() {
    if (typeof EventSource === 'undefined' || !hasLocalDb) return; // 본섭에는 /__localdb 가 없어 방문마다 403 만 남김
    try {
      evtSource = new EventSource('/__localdb/social/events');
      evtSource.addEventListener('snapshot', (e) => {
        const d = JSON.parse(e.data);
        activeCeremonies = d.ceremonies || [];
        altarCandles = d.candles || [];
        renderCeremonyBanner();
        if (galleryDialog.open) renderGalleryAltar();
      });
      evtSource.addEventListener('ceremony_started', (e) => {
        const { ceremony } = JSON.parse(e.data);
        if (!ceremony) return;
        activeCeremonies = [ceremony, ...activeCeremonies.filter((c) => c.id !== ceremony.id)].slice(0, 8);
        ceremonyDismissedId = null;
        renderCeremonyBanner();
        pushLiveToast(`🕯️ '${ceremony.petName}' 공동 추모가 시작되었어요 · 아래 배너에서 함께하기!`);
      });
      evtSource.addEventListener('ceremony_joined', (e) => {
        const { ceremony } = JSON.parse(e.data);
        if (!ceremony) return;
        activeCeremonies = activeCeremonies.map((c) => (c.id === ceremony.id ? ceremony : c));
        renderCeremonyBanner();
      });
      evtSource.addEventListener('hug_sent', (e) => {
        const { hug } = JSON.parse(e.data);
        if (!hug || hug.clientId === clientId) return;
        // 상대방(다른 탭/다른 보호자) 화면에서 즉시 3D 포옹 모션 + 알림 팝업!
        spawnHugEffect(getPosition());
        for (const f of fellowActors) f.hugAnimTimer = 2.6;
        showHugNotification({ fromName: hug.fromName, toName: hug.toName, petName: hug.petName, isIncoming: true });
        pushLiveToast(`🤗 '${hug.fromName}'님이 따뜻한 포옹을 보냈어요!`);
      });
      evtSource.addEventListener('candle_lit', (e) => {
        const { candle } = JSON.parse(e.data);
        if (!candle) return;
        if (!altarCandles.some((c) => c.id === candle.id)) {
          altarCandles.unshift(candle);
          if (galleryDialog.open) renderGalleryAltar();
          pushLiveToast(`🕯️ ${candle.authorName}님이 '${candle.petName}' 묘지에 촛불을 놓았어요`);
        }
      });
      evtSource.addEventListener('candle_removed', (e) => {
        const { id } = JSON.parse(e.data);
        altarCandles = altarCandles.filter((c) => c.id !== id);
        if (galleryDialog.open) renderGalleryAltar();
      });
    } catch {}
  }

  connectSocialSSE();

  for (const dlg of [galleryDialog, hugVideoDialog]) {
    dlg.querySelectorAll('[data-sl-close]').forEach((btn) => {
      btn.addEventListener('click', () => dlg.close());
    });
  }

  // ===== 7. 매 프레임 업데이트: 근접 타 보호자 감지 + 3D 포옹 팔 모션 애니메이션 =====
  let activeNearFellow = null;

  function updateSocial(dt, now, nearHugBtn) {
    const t = now * 0.001;
    const pos = getPosition();
    let closest = null;
    let closestDist = 3.8;

    for (const f of fellowActors) {
      // 은은한 호흡/유휴 모션
      f.group.position.y = f.baseY + Math.sin(t * 2.1 + f.phase) * 0.025;

      // 3D 포옹 모션 (두 팔을 앞으로 뻗어 따뜻하게 안아주는 동작)
      if (f.hugAnimTimer > 0) {
        f.hugAnimTimer = Math.max(0, f.hugAnimTimer - dt);
        const embrace = Math.sin(Math.min(1, f.hugAnimTimer / 2.8) * Math.PI);
        f.leftArmPivot.rotation.x = -1.25 * embrace;
        f.leftArmPivot.rotation.z = -0.35 * embrace;
        f.rightArmPivot.rotation.x = -1.25 * embrace;
        f.rightArmPivot.rotation.z = 0.35 * embrace;
      } else {
        f.leftArmPivot.rotation.x *= 0.88;
        f.leftArmPivot.rotation.z *= 0.88;
        f.rightArmPivot.rotation.x *= 0.88;
        f.rightArmPivot.rotation.z *= 0.88;
      }

      const d = Math.hypot(pos.x - f.group.position.x, pos.z - f.group.position.z);
      // 8m 이내로 다가오면 플레이어를 향해 부드럽게 고개/몸을 돌려 미소 짓는 얼굴을 보여줌
      const desiredYaw = d < 8.5
        ? Math.atan2(pos.x - f.group.position.x, pos.z - f.group.position.z)
        : f.defaultYaw;
      let yawDiff = desiredYaw - f.group.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      f.group.rotation.y += yawDiff * Math.min(1, dt * 4.5);

      if (d < closestDist) {
        closestDist = d;
        closest = f;
      }
    }

    if (closest !== activeNearFellow) {
      activeNearFellow = closest;
      if (nearHugBtn) {
        if (closest) {
          nearHugBtn.textContent = `🤗 '${closest.name}'님과 포옹하기`;
          nearHugBtn.hidden = false;
        } else {
          nearHugBtn.hidden = true;
        }
      }
    }
  }

  const syncSocialI18n = () => {
    applyKoMapToTree(ceremonyBanner, SOCIAL_KO_MAP);
    applyKoMapToTree(hugNotiBanner, SOCIAL_KO_MAP);
    applyKoMapToTree(galleryDialog, SOCIAL_KO_MAP);
    applyKoMapToTree(hugVideoDialog, SOCIAL_KO_MAP);
    applyKoMapToTree(nichePillWrap, SOCIAL_KO_MAP);
    const gBtn = document.getElementById('slNicheGalleryBtn');
    if (gBtn) gBtn.textContent = trMap(SOCIAL_KO_MAP, '🕯️ 사진 갤러리 · 촛불 놓기');
  };
  window.addEventListener('petstarway-lang-change', syncSocialI18n);
  syncSocialI18n();

  return {
    teleportToGardenIndex,
    openMemorialGallery,
    sendSocialHug,
    startGroupCeremony,
    openHugVideoCard,
    getActiveNearFellow: () => activeNearFellow,
    updateSocial,
  };
}
