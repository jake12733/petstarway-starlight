/**
 * PetStarWay · 중앙 벚꽃나무 광장 좌·우 3D 나무판자 게시판 & 이번 달 반려동물 기일 추모 보드
 * - 좌측 (-7.6, +5.8): 전통 공원형 나무판자 게시판 (지붕 + 처마 랜턴 + 나무 판자 + 핀으로 꽂힌 게시글)
 * - 우측 (+7.6, +5.8): 이번 달 반려동물 기일 추모 보드 (나무 스탠드 + 반려동물 실사 사진 + 프로필 + 3D 추모칸 바로가기)
 * - Strict CSP 준수 (외부 CDN·인라인 스타일 없음)
 */

import { SOMANG_PROFILE, SOMANG_SEAT_ID, SOMANG_PHOTOS } from './starlight-pet-albums.js';
import { t, L, drawFittedCanvasText, applyKoMapToTree } from './starlight-i18n.js?v=20261215bh1506';
import { MODALS_KO_MAP } from './starlight-modals-i18n.js?v=20261215p3';

const BOARD_POSTS_STORAGE_KEY = 'petstarway_plaza_board_posts_v1';
// (2026-12-15 점검) 게시판 · 이달의 기일 보드 판 위 제목 · 안내 · 빈 상태 문구 (예시 글/예시 기일을 뺀 뒤 판이 텅 비어 보이던 문제)
function boardBandText(ctx, text, x, y, maxW, color = '#fff1d6', font = '800 34px "Gowun Batang", "Pretendard", serif') {
  ctx.save(); ctx.fillStyle = color; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(text || ''), x, y, maxW); ctx.restore();
}
const BOARD_EMPTY = {
  postT: () => L('아직 붙은 글이 없어요', { en: 'No posts yet', ja: 'まだ投稿がありません', 'zh-CN': '还没有留言', 'zh-TW': '還沒有留言', es: 'Aún no hay mensajes', fr: 'Pas encore de messages', de: 'Noch keine Beiträge', vi: 'Chưa có bài viết nào' }),
  postB: () => L('게시판을 눌러 첫 안부를 남겨 주세요.', { en: 'Tap the board to leave the first note.', ja: '掲示板をタップして最初のメッセージを残してください。', 'zh-CN': '点击留言板，留下第一条问候。', 'zh-TW': '點擊留言板，留下第一則問候。', es: 'Toca el tablón para dejar el primer mensaje.', fr: 'Touchez le tableau pour laisser le premier message.', de: 'Tippe auf die Pinnwand für den ersten Beitrag.', vi: 'Chạm vào bảng để để lại lời nhắn đầu tiên.' }),
  annT: () => L('이번 달 기일을 맞는 아이가 아직 없어요', { en: 'No memorial days this month yet', ja: '今月の命日はまだありません', 'zh-CN': '本月还没有纪念日', 'zh-TW': '本月還沒有紀念日', es: 'Aún no hay aniversarios este mes', fr: 'Aucun anniversaire ce mois-ci', de: 'Diesen Monat noch keine Gedenktage', vi: 'Tháng này chưa có ngày giỗ nào' }),
  annB: () => L('기념일·가족에서 아이의 기일을 등록하면 이 보드에 함께 보여요.', { en: 'Add your pet’s memorial day in Anniversaries · Family to show it here.', ja: '記念日・家族で命日を登録すると、ここに表示されます。', 'zh-CN': '在“纪念日·家人”中登记纪念日，就会显示在这里。', 'zh-TW': '在「紀念日·家人」中登記紀念日，就會顯示在這裡。', es: 'Registra el aniversario en Aniversarios · Familia para verlo aquí.', fr: 'Ajoutez l’anniversaire dans Anniversaires · Famille pour l’afficher ici.', de: 'Trage den Gedenktag unter Jahrestage · Familie ein, um ihn hier zu sehen.', vi: 'Đăng ký ngày giỗ trong Kỷ niệm · Gia đình để hiển thị tại đây.' }),
};
const ANNIV_HEARTS_STORAGE_KEY = 'petstarway_plaza_anniv_hearts_v1';

const BOARD_CATEGORIES = ['전체', '공지', '추모 이야기', '위로 나누기', '산책 기록'];

const NOTE_PALETTES = {
  공지: { paper: '#fff6d8', border: '#d8b468', pin: '#d4524a', badgeBg: '#7a4b1f', badgeText: '#fff8e8' },
  '추모 이야기': { paper: '#fff9f2', border: '#dfb89b', pin: '#e07a9c', badgeBg: '#6b4269', badgeText: '#fff4fa' },
  '위로 나누기': { paper: '#f3f8ff', border: '#9eb8dd', pin: '#4f86d6', badgeBg: '#2e5180', badgeText: '#f0f7ff' },
  '산책 기록': { paper: '#f5fbf2', border: '#9ec498', pin: '#4d9960', badgeBg: '#2f633e', badgeText: '#f1fff2' },
};

const DEFAULT_BOARD_POSTS = [];

const BLOCKED_POST_PATTERNS = [
  /https?:\/\//i,
  /www\./i,
  /시발|씨발|병신|개새|지랄|꺼져|죽어|광고|카톡\s*문의|텔레그램/i,
  /\b(fuck|shit|bitch|spam|casino)\b/i,
];

function validateBoardText(text) {
  if (!text || !text.trim()) return '내용을 입력해주세요.';
  if (BLOCKED_POST_PATTERNS.some((re) => re.test(text))) {
    return '따뜻한 추모 공간입니다. 비속어나 외부 링크·광고 문구는 등록할 수 없어요.';
  }
  return '';
}

function loadBoardPosts() {
  try {
    const raw = localStorage.getItem(BOARD_POSTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((p) => p && p.userAuthored);
  } catch {
    // ignore storage errors
  }
  return [];
}

function saveBoardPosts(posts) {
  try {
    localStorage.setItem(BOARD_POSTS_STORAGE_KEY, JSON.stringify(posts.slice(0, 40)));
  } catch {
    // ignore storage errors
  }
}

function loadAnnivHearts() {
  try {
    const raw = localStorage.getItem(ANNIV_HEARTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  // 예전엔 예시 숫자(24 · 19 · 15 · 12)를 넣었음 → 실제로 누른 것만 (2026-12-11)
  return {};
}

function saveAnnivHearts(map) {
  try {
    localStorage.setItem(ANNIV_HEARTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function getCurrentMonthAnniversaryProfiles(state) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const todayDay = now.getDate();

  const base = [];

  // 사용자가 직접 등록한 이번 달 기일도 자동으로 보드에 반영
  const existingNames = new Set(base.map((b) => b.name));
  const extraAnnivs = Array.isArray(state?.anniversaries) ? state.anniversaries : [];
  for (const a of extraAnnivs) {
    if (!a || Number(a.month) !== month) continue;
    const pname = String(a.petName || '').trim();
    if (!pname || existingNames.has(pname)) continue;
    existingNames.add(pname);
    const matchingWaiting = (state?.waitingPets || []).find((p) => p.name === pname);
    base.push({
      id: `ma-user-${a.id || pname}`,
      petId: matchingWaiting?.id || `w-custom-${pname}`,
      name: pname,
      species: matchingWaiting?.species || '반려가족',
      age: matchingWaiting?.age ? `${matchingWaiting.age}살` : '별빛 가족',
      photo: matchingWaiting?.photoUrl || 'assets/hd/dog.webp',
      month,
      day: Math.min(31, Math.max(1, Number(a.day) || todayDay)),
      cycle: a.label || '기일',
      gardenIndex: Number.isInteger(matchingWaiting?.gardenIndex) ? matchingWaiting.gardenIndex : 0,
      slotLabel: matchingWaiting?.slotLabel || '별빛 숲 추모 정원',
      quote: matchingWaiting?.quote || `${month}월의 별빛 아래서 오늘도 ${pname}을(를) 기억해요.`,
      bio: matchingWaiting?.quote || `보호자님이 소중히 등록한 ${month}월 ${a.day || todayDay}일 ${a.label || '기일'}의 주인공 ${pname}입니다.`,
      accent: '#ffe29c',
    });
  }

  return { month, todayDay, profiles: base };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapCanvasLines(ctx, text, maxW, maxLines = 2) {
  const chars = Array.from(String(text || '').trim());
  if (!chars.length) return [''];
  const lines = [];
  let cur = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') {
      lines.push(cur);
      cur = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const test = cur + ch;
    if (ctx.measureText(test).width > maxW && cur.length > 0) {
      lines.push(cur);
      cur = ch;
      if (lines.length >= maxLines) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && chars.join('').length > lines.join('').length) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

function drawCoverImageRounded(ctx, img, x, y, w, h, r = 14, focusY = 0.44) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  const iw = img?.naturalWidth || img?.width || 0;
  const ih = img?.naturalHeight || img?.height || 0;
  if (iw > 0 && ih > 0) {
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) * 0.5;
    const dy = y + (h - dh) * focusY;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#4c3a5e');
    g.addColorStop(1, '#261d35');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function createWoodGrainTexture(T, { base = '#8c5a34', dark = '#5a351c', light = '#a97347', planks = 6 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const py = p * plankH;
    const grad = ctx.createLinearGradient(0, py, 0, py + plankH);
    grad.addColorStop(0, p % 2 === 0 ? light : base);
    grad.addColorStop(0.5, base);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, py, 512, plankH);

    // 나뭇결 가로 줄무늬
    for (let i = 0; i < 18; i++) {
      const gy = py + ((i + 0.5) / 18) * plankH;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(42, 22, 10, 0.22)' : 'rgba(255, 224, 184, 0.08)';
      ctx.lineWidth = 1 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= 512; x += 64) {
        ctx.lineTo(x, gy + Math.sin(x * 0.025 + p * 1.7 + i) * 2.4);
      }
      ctx.stroke();
    }

    // 나무판자 사이 홈(틈새)
    ctx.fillStyle = 'rgba(28, 14, 6, 0.68)';
    ctx.fillRect(0, py, 512, 3);
    ctx.fillStyle = 'rgba(255, 225, 190, 0.14)';
    ctx.fillRect(0, py + 3, 512, 1.5);
  }

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createLanternGlowTexture(T) {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 242, 196, 0.92)');
  g.addColorStop(0.35, 'rgba(255, 206, 122, 0.45)');
  g.addColorStop(1, 'rgba(255, 184, 92, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 2층(등대 별빛 서고) 석재 게시판용: 크림 석회암 블록 배경 (1층 나무 게시판에는 영향 없음)
function drawStoneSlabBackdrop(ctx, w, h, { tone = 'light' } = {}) {
  const base = tone === 'warm' ? ['#d9c8ae', '#d2bfa3', '#dfcfb6', '#cdb99c'] : ['#e6d9c3', '#dfd0b8', '#ebdfcb', '#d8c8ae'];
  ctx.fillStyle = '#b9a588';
  ctx.fillRect(0, 0, w, h);
  const rowH = h / 6;
  for (let r = 0; r < 6; r++) {
    const off = r % 2 ? 0.5 : 0;
    const blockW = w / 4;
    for (let c = -1; c < 5; c++) {
      const x = (c + off) * blockW + 3, y = r * rowH + 3;
      const g = ctx.createLinearGradient(x, y, x + blockW, y + rowH);
      g.addColorStop(0, base[(r + c + 8) % base.length]);
      g.addColorStop(1, base[(r + c + 9) % base.length]);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, blockW - 6, rowH - 6);
    }
  }
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(120, 96, 70, 0.10)' : 'rgba(255, 252, 240, 0.16)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
  }
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(70, 50, 30, 0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawWoodenPlankBackdrop(ctx, w, h, { warmTone = 'cedar' } = {}) {
  const plankCount = 7;
  const plankH = h / plankCount;
  const tones = warmTone === 'walnut'
    ? ['#6c462b', '#764d30', '#633f26', '#724a2d', '#684329', '#774f32', '#613e25']
    : ['#9e6b40', '#a97447', '#946138', '#a57043', '#99663c', '#ac774a', '#8f5d35'];

  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const g = ctx.createLinearGradient(0, y, 0, y + plankH);
    g.addColorStop(0, tones[i % tones.length]);
    g.addColorStop(0.55, tones[(i + 1) % tones.length]);
    g.addColorStop(1, warmTone === 'walnut' ? '#4a2e1b' : '#744826');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, plankH);

    // 자연스러운 나뭇결 곡선
    for (let s = 0; s < 14; s++) {
      const sy = y + 8 + ((s + 0.3) / 14) * (plankH - 14);
      ctx.strokeStyle = s % 3 === 0 ? 'rgba(42, 20, 8, 0.19)' : 'rgba(255, 232, 198, 0.08)';
      ctx.lineWidth = s % 4 === 0 ? 2.1 : 1.1;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      for (let x = 0; x <= w; x += 80) {
        ctx.lineTo(x, sy + Math.sin(x * 0.008 + i * 2.1 + s * 0.7) * 3.2);
      }
      ctx.stroke();
    }

    // 나무 옹이(knot) 장식
    const kx = 140 + ((i * 251) % (w - 280));
    const ky = y + plankH * (0.35 + (i % 2) * 0.28);
    ctx.save();
    ctx.strokeStyle = 'rgba(48, 24, 10, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 22, 7.5, 0.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(kx, ky, 10, 3.4, 0.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 판자 가로 홈 (깊은 그림자 + 상단 하이라이트)
    ctx.fillStyle = 'rgba(28, 13, 5, 0.76)';
    ctx.fillRect(0, y, w, 4);
    ctx.fillStyle = 'rgba(255, 226, 188, 0.16)';
    ctx.fillRect(0, y + 4, w, 1.8);

    // 좌·우 나무판자 못 자국
    for (const nx of [26, w - 26]) {
      const ny = y + plankH * 0.5;
      ctx.fillStyle = 'rgba(36, 18, 8, 0.75)';
      ctx.beginPath();
      ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(220, 196, 168, 0.35)';
      ctx.beginPath();
      ctx.arc(nx - 1.5, ny - 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 안쪽 나무 테두리 음영 (깊이감)
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, h * 0.25, w * 0.5, h * 0.5, w * 0.65);
  vig.addColorStop(0, 'rgba(255, 238, 200, 0.08)');
  vig.addColorStop(1, 'rgba(24, 12, 4, 0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

export function createPlazaWoodenBoards({
  T,
  scene,
  renderCamera,
  canvas,
  groundAt,
  state,
  notify,
  openMemorialGallery,
  teleportToGardenIndex,
  getCurrentUserName = () => '별빛 보호자',
  occluders = null, // 게시판을 가리는 벽(칸 누르기와 같은 목록)
}) {
  const rootGroup = new T.Group();
  rootGroup.name = 'StarlightPlazaWoodenBoards';
  scene.add(rootGroup);

  // 공유 목재·석재·금속 머티리얼 (성능 최적화)
  const postWoodTex = createWoodGrainTexture(T, { base: '#7d4f2b', dark: '#4d2e17', light: '#996439', planks: 4 });
  const roofWoodTex = createWoodGrainTexture(T, { base: '#5f3a20', dark: '#3b2211', light: '#754829', planks: 6 });
  const backPlankTex = createWoodGrainTexture(T, { base: '#8c5a34', dark: '#59361d', light: '#a36e42', planks: 7 });

  const timberMat = new T.MeshStandardMaterial({ map: postWoodTex, roughness: 0.84, metalness: 0.04 });
  const darkTimberMat = new T.MeshStandardMaterial({ map: roofWoodTex, roughness: 0.88, metalness: 0.05 });
  const backPlankMat = new T.MeshStandardMaterial({ map: backPlankTex, roughness: 0.86, metalness: 0.03 });
  const stoneBaseMat = new T.MeshStandardMaterial({ color: 0xb9afa2, roughness: 0.94, metalness: 0.02 });
  const ironMat = new T.MeshStandardMaterial({ color: 0x302826, roughness: 0.52, metalness: 0.55 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xc99c57, roughness: 0.42, metalness: 0.55 });
  const lanternGlassMat = new T.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffc668,
    emissiveIntensity: 1.55,
    roughness: 0.25,
  });
  const lanternGlowTex = createLanternGlowTexture(T);

  const lanternSprites = [];
  const hitTargets = [];
  const boards = [];

  function buildWoodenStand({ id, title, subText, hintText, x, z, rotY, frontCanvas, frontTex }) {
    const group = new T.Group();
    const gy = typeof groundAt === 'function' ? groundAt(x, z) : -0.16;
    group.position.set(x, gy, z);
    group.rotation.y = rotY;

    const boardW = 3.12;
    const boardH = 1.88;
    const boardCenterY = 1.92;
    const postOffsetX = boardW * 0.5 + 0.14; // 1.70
    const postH = 3.04;

    // 1. 좌·우 화강암 주춧돌
    const footGeo = new T.BoxGeometry(0.36, 0.28, 0.36);
    for (const sx of [-1, 1]) {
      const foot = new T.Mesh(footGeo, stoneBaseMat);
      foot.position.set(sx * postOffsetX, 0.14, 0);
      foot.castShadow = foot.receiveShadow = true;
      group.add(foot);
    }

    // 2. 좌·우 튼튼한 통나무 기둥
    const postGeo = new T.BoxGeometry(0.18, postH, 0.18);
    for (const sx of [-1, 1]) {
      const post = new T.Mesh(postGeo, timberMat);
      post.position.set(sx * postOffsetX, postH * 0.5 + 0.12, 0);
      post.castShadow = post.receiveShadow = true;
      group.add(post);

      // 대각선 나무 까치발(보강재)
      const brace = new T.Mesh(new T.BoxGeometry(0.11, 0.52, 0.11), darkTimberMat);
      brace.position.set(sx * (postOffsetX - 0.22), 2.74, 0);
      brace.rotation.z = sx * 0.78;
      group.add(brace);
    }

    // 3. 상·하 가로 보강 각목
    const beamGeo = new T.BoxGeometry(postOffsetX * 2 + 0.32, 0.14, 0.16);
    const lowerBeam = new T.Mesh(beamGeo, darkTimberMat);
    lowerBeam.position.set(0, boardCenterY - boardH * 0.5 - 0.08, 0);
    group.add(lowerBeam);

    const upperBeam = new T.Mesh(beamGeo, darkTimberMat);
    upperBeam.position.set(0, boardCenterY + boardH * 0.5 + 0.08, 0);
    group.add(upperBeam);

    // 4. 나무판자 게시판 본체 (두께감 있는 통판 + 뒤판 나뭇결)
    const backBox = new T.Mesh(new T.BoxGeometry(boardW + 0.04, boardH + 0.04, 0.10), backPlankMat);
    backBox.position.set(0, boardCenterY, 0);
    backBox.castShadow = backBox.receiveShadow = true;
    backBox.userData.plazaBoardId = id;
    group.add(backBox);

    // 외곽 몰딩 나무 프레임 (상/하/좌/우)
    const frameThick = 0.095;
    const frameDepth = 0.15;
    const hFrameGeo = new T.BoxGeometry(boardW + frameThick * 2, frameThick, frameDepth);
    const vFrameGeo = new T.BoxGeometry(frameThick, boardH, frameDepth);
    const topF = new T.Mesh(hFrameGeo, darkTimberMat);
    topF.position.set(0, boardCenterY + boardH * 0.5 + frameThick * 0.5, 0.015);
    group.add(topF);
    const botF = new T.Mesh(hFrameGeo, darkTimberMat);
    botF.position.set(0, boardCenterY - boardH * 0.5 - frameThick * 0.5, 0.015);
    group.add(botF);
    for (const sx of [-1, 1]) {
      const sideF = new T.Mesh(vFrameGeo, darkTimberMat);
      sideF.position.set(sx * (boardW * 0.5 + frameThick * 0.5), boardCenterY, 0.015);
      group.add(sideF);
      // 황동 모서리 장식 브래킷
      for (const sy of [-1, 1]) {
        const corner = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.17), brassMat);
        corner.position.set(
          sx * (boardW * 0.5 + frameThick * 0.5),
          boardCenterY + sy * (boardH * 0.5 + frameThick * 0.5),
          0.02
        );
        group.add(corner);
      }
    }

    // 5. 앞면 고해상도 나무판자 캔버스 면 (은은한 자발광으로 밤에도 또렷하게 가독)
    const frontMat = new T.MeshStandardMaterial({
      map: frontTex,
      emissiveMap: frontTex,
      emissive: new T.Color(0xffffff),
      emissiveIntensity: 0.44,
      roughness: 0.78,
      metalness: 0.02,
    });
    const frontMesh = new T.Mesh(new T.PlaneGeometry(boardW, boardH), frontMat);
    frontMesh.position.set(0, boardCenterY, 0.056);
    frontMesh.userData.plazaBoardId = id;
    group.add(frontMesh);

    // 뒷면에도 미니 나무판자 표시(뒤쪽에서 접근할 때도 클릭 가능)
    const backHit = new T.Mesh(new T.PlaneGeometry(boardW, boardH), backPlankMat);
    backHit.position.set(0, boardCenterY, -0.056);
    backHit.rotation.y = Math.PI;
    backHit.userData.plazaBoardId = id;
    group.add(backHit);

    // 6. 전통 맞배지붕 (나무 너와 지붕 + 처마)
    const roofW = postOffsetX * 2 + 0.78; // ~4.18m
    const slopeGeo = new T.BoxGeometry(roofW, 0.085, 0.78);
    const frontSlope = new T.Mesh(slopeGeo, darkTimberMat);
    frontSlope.position.set(0, 3.24, 0.30);
    frontSlope.rotation.x = 0.40;
    frontSlope.castShadow = true;
    group.add(frontSlope);

    const backSlope = new T.Mesh(slopeGeo, darkTimberMat);
    backSlope.position.set(0, 3.24, -0.30);
    backSlope.rotation.x = -0.40;
    backSlope.castShadow = true;
    group.add(backSlope);

    const ridge = new T.Mesh(new T.BoxGeometry(roofW + 0.08, 0.12, 0.16), timberMat);
    ridge.position.set(0, 3.41, 0);
    group.add(ridge);

    // 7. 지붕 처마 아래 따뜻한 미니 등불 2개 (밤 정원에서 나무판자를 비추는 조명)
    for (const lx of [-1.02, 1.02]) {
      const hook = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.18, 6), ironMat);
      hook.position.set(lx, 3.06, 0.34);
      group.add(hook);

      const cap = new T.Mesh(new T.ConeGeometry(0.11, 0.09, 6), ironMat);
      cap.position.set(lx, 2.97, 0.34);
      group.add(cap);

      const glass = new T.Mesh(new T.CylinderGeometry(0.072, 0.062, 0.14, 8), lanternGlassMat);
      glass.position.set(lx, 2.87, 0.34);
      group.add(glass);

      const glowMat = new T.SpriteMaterial({
        map: lanternGlowTex,
        transparent: true,
        opacity: 0.72,
        blending: T.AdditiveBlending,
        depthWrite: false,
      });
      const glow = new T.Sprite(glowMat);
      glow.position.set(lx, 2.86, 0.36);
      glow.scale.set(0.88, 0.88, 1);
      group.add(glow);
      lanternSprites.push({ sprite: glow, mat: glowMat, phase: lx * 1.9 + x });
    }

    rootGroup.add(group);
    hitTargets.push(frontMesh, backBox, backHit);

    const entry = {
      id,
      title,
      subText,
      hintText,
      group,
      frontCanvas,
      frontTex,
      frontMesh,
      anchorY: boardCenterY + boardH * 0.5 + 0.78,
    };
    boards.push(entry);
    return entry;
  }

  // ===== 1. 좌측: 3D 나무판자 게시판 캔버스 렌더링 =====
  let boardPosts = loadBoardPosts();
  let activeCategory = '전체';

  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = 1280;
  leftCanvas.height = 768;
  const leftCtx = leftCanvas.getContext('2d');
  const leftTex = new T.CanvasTexture(leftCanvas);
  leftTex.colorSpace = T.SRGBColorSpace;
  leftTex.anisotropy = 8;
  leftTex.minFilter = T.LinearFilter;
  leftTex.magFilter = T.LinearFilter;
  leftTex.generateMipmaps = false;

  function drawLeftWoodenBulletin(ctx = leftCtx, skin = 'wood') {
    if (skin === 'wood' && stoneFaces) {
      drawLeftWoodenBulletin(stoneFaces.left.ctx, 'stone');
      stoneFaces.left.tex.needsUpdate = true;
    }
    const W = leftCanvas.width;
    const H = leftCanvas.height;

    if (skin === 'stone') drawStoneSlabBackdrop(ctx, W, H, { tone: 'light' });
    else drawWoodenPlankBackdrop(ctx, W, H, { warmTone: 'cedar' });

    // 상단 나무 현판 헤더
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(42, 26, W - 84, 92, 16);
    ctx.fillStyle = 'rgba(46, 26, 12, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 198, 134, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    boardBandText(ctx, t('board3dTitle'), W / 2, 26 + 46, W - 140); // 상단 현판 제목

    // 핀으로 꽂힌 종이 메모지 카드 6장 (3열 x 2행)
    const shown = boardPosts.slice(0, 6);
    const cols = 3;
    const padX = 48;
    const gapX = 28;
    const gapY = 26;
    const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
    const cardH = 264;
    const startY = 142;

    for (let idx = 0; idx < 6; idx++) {
      const post = shown[idx] || null;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = padX + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);
      const pal = (post && NOTE_PALETTES[post.category]) || NOTE_PALETTES['추모 이야기'];
      const tilt = ((idx % 3) - 1) * 0.014 * (row === 0 ? 1 : -1);

      ctx.save();
      ctx.translate(cx + cardW * 0.5, cy + cardH * 0.5);
      ctx.rotate(tilt);

      // 종이 그림자
      ctx.shadowColor = 'rgba(22, 10, 4, 0.52)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 8;

      ctx.beginPath();
      ctx.roundRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 12);
      ctx.fillStyle = pal.paper;
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // 상단 컬러 압정(Pushpin)
      ctx.fillStyle = 'rgba(24, 12, 6, 0.36)';
      ctx.beginPath();
      ctx.arc(3, -cardH * 0.5 + 19, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.pin;
      ctx.beginPath();
      ctx.arc(0, -cardH * 0.5 + 16, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath();
      ctx.arc(-3.5, -cardH * 0.5 + 12.5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      if (!post && idx === 0 && !boardPosts.length) { // 빈 게시판 안내 (첫 칸)
        ctx.fillStyle = '#3a2a1e'; ctx.font = '800 24px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        wrapCanvasLines(ctx, BOARD_EMPTY.postT(), cardW - 40, 2).forEach((line, li) => ctx.fillText(line, 0, -34 + li * 30));
        ctx.fillStyle = '#6a5240'; ctx.font = '600 18px "Pretendard", system-ui, sans-serif';
        wrapCanvasLines(ctx, BOARD_EMPTY.postB(), cardW - 40, 3).forEach((line, li) => ctx.fillText(line, 0, 30 + li * 24));
      }
      if (post) {
        // 카테고리 배지
      const catText = post.pinned ? `📌 ${post.category}` : post.category;
      ctx.font = '700 17px "Pretendard", system-ui, sans-serif';
      const badgeW = Math.min(cardW - 44, ctx.measureText(catText).width + 24);
      ctx.beginPath();
      ctx.roundRect(-cardW * 0.5 + 18, -cardH * 0.5 + 34, badgeW, 30, 15);
      ctx.fillStyle = pal.badgeBg;
      ctx.fill();
      ctx.fillStyle = pal.badgeText;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(catText, -cardW * 0.5 + 30, -cardH * 0.5 + 49);

      // 날짜
      ctx.fillStyle = '#755e4c';
      ctx.font = '600 16px "Pretendard", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(post.date || '오늘', cardW * 0.5 - 18, -cardH * 0.5 + 49);

      // 제목 (최대 2줄)
      ctx.fillStyle = '#241812';
      ctx.font = '800 23px "Pretendard", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const titleLines = wrapCanvasLines(ctx, post.title, cardW - 38, 2);
      titleLines.forEach((line, li) => {
        ctx.fillText(line, -cardW * 0.5 + 19, -cardH * 0.5 + 78 + li * 29);
      });

      // 본문 미리보기 (최대 2줄)
      ctx.fillStyle = '#4e3c30';
      ctx.font = '500 18px "Pretendard", system-ui, sans-serif';
      const bodyTop = -cardH * 0.5 + (titleLines.length > 1 ? 142 : 116);
      const bodyLines = wrapCanvasLines(ctx, post.body, cardW - 38, 2);
      bodyLines.forEach((line, li) => {
        ctx.fillText(line, -cardW * 0.5 + 19, bodyTop + li * 25);
      });

      // 하단 작성자 + 위로 하트
      ctx.strokeStyle = 'rgba(130, 96, 68, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-cardW * 0.5 + 18, cardH * 0.5 - 42);
      ctx.lineTo(cardW * 0.5 - 18, cardH * 0.5 - 42);
      ctx.stroke();

      ctx.fillStyle = '#5c4636';
      ctx.font = '700 17px "Pretendard", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(`✍️ ${post.author}`, -cardW * 0.5 + 19, cardH * 0.5 - 21);

        ctx.fillStyle = '#a85a1c';
        ctx.textAlign = 'right';
        ctx.fillText(`💛 ${post.likes || 0}`, cardW * 0.5 - 19, cardH * 0.5 - 21);
      }

      ctx.restore();
    }

    // 하단 나무 안내 바
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(42, H - 56, W - 84, 38, 12);
    ctx.fillStyle = 'rgba(38, 20, 9, 0.78)';
    ctx.fill();
    ctx.restore();
    boardBandText(ctx, t('board3dHint'), W / 2, H - 37, W - 140, '#f6dfb8', '700 20px "Pretendard", system-ui, sans-serif');

    leftTex.needsUpdate = true;
  }

  // ===== 2. 우측: 3D 이번 달 반려동물 기일 추모 보드 캔버스 렌더링 =====
  let annivHearts = loadAnnivHearts();
  const petImageCache = new Map();

  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = 1280;
  rightCanvas.height = 768;
  const rightCtx = rightCanvas.getContext('2d');
  const rightTex = new T.CanvasTexture(rightCanvas);
  rightTex.colorSpace = T.SRGBColorSpace;
  rightTex.anisotropy = 8;
  rightTex.minFilter = T.LinearFilter;
  rightTex.magFilter = T.LinearFilter;
  rightTex.generateMipmaps = false;

  // 2층 석재 게시판이 같은 글·기일 데이터를 석판 디자인으로 보여주기 위한 별도 캔버스 (요청 시에만 생성)
  let stoneFaces = null;
  function makeStoneFace() {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 768;
    const sctx = c.getContext('2d');
    const rawFill = sctx.fillText.bind(sctx);
    sctx.fillText = (s, ...a) => rawFill(String(s).replace(/🪵/g, '🏛️').replace(/나무판자/g, '석판').replace(/나무 게시판/g, '석재 게시판'), ...a);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = T.LinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.generateMipmaps = false;
    return { canvas: c, ctx: sctx, tex };
  }

  function ensurePetImage(url, onLoad) {
    if (!url) return null;
    const cached = petImageCache.get(url);
    if (cached) return cached.loaded ? cached.img : null;
    const img = new Image();
    const entry = { img, loaded: false };
    petImageCache.set(url, entry);
    img.onload = () => {
      entry.loaded = true;
      if (typeof onLoad === 'function') onLoad();
    };
    img.onerror = () => {
      entry.loaded = false;
    };
    img.src = url;
    return null;
  }

  function drawRightAnniversaryBoard(ctx = rightCtx, skin = 'wood') {
    if (skin === 'wood' && stoneFaces) {
      drawRightAnniversaryBoard(stoneFaces.right.ctx, 'stone');
      stoneFaces.right.tex.needsUpdate = true;
    }
    const W = rightCanvas.width;
    const H = rightCanvas.height;
    const { month, todayDay, profiles } = getCurrentMonthAnniversaryProfiles(state);

    if (skin === 'stone') drawStoneSlabBackdrop(ctx, W, H, { tone: 'warm' });
    else drawWoodenPlankBackdrop(ctx, W, H, { warmTone: 'walnut' });

    // 상단 추모 보드 헤더
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(42, 24, W - 84, 92, 16);
    ctx.fillStyle = 'rgba(30, 18, 12, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 212, 146, 0.78)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    boardBandText(ctx, t('anniv3dTitle', month), W / 2, 24 + 46, W - 140); // 상단 제목

    // 2열 x 2행 큼직한 반려동물 실사 프로필 카드 4장
    const shown = profiles.slice(0, 4);
    const padX = 46;
    const gapX = 28;
    const gapY = 24;
    const cardW = (W - padX * 2 - gapX) / 2;
    const cardH = 266;
    const startY = 138;

    for (let idx = 0; idx < 4; idx++) {
      const pet = shown[idx] || null;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = padX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const isToday = pet ? pet.day === todayDay : false;

      ctx.save();
      // 카드 그림자 + 크림-아이보리 액자 카드
      ctx.shadowColor = 'rgba(14, 7, 3, 0.56)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 7;

      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 16);
      ctx.fillStyle = '#fdf8ef';
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = isToday ? '#e5a94a' : '#d6b68a';
      ctx.lineWidth = isToday ? 4 : 2.6;
      ctx.stroke();

      // 상단 작은 황동 핀 2개
      for (const px of [x + 22, x + cardW - 22]) {
        ctx.fillStyle = '#b98842';
        ctx.beginPath();
        ctx.arc(px, y + 18, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff2ce';
        ctx.beginPath();
        ctx.arc(px - 2, y + 16, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 좌측 반려동물 실사 사진 프레임
      const photoX = x + 22;
      const photoY = y + 32;
      const photoW = 198;
      const photoH = 204;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(photoX - 6, photoY - 6, photoW + 12, photoH + 12, 16);
      ctx.fill();
      ctx.strokeStyle = '#dfcaa8';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!pet && idx === 0 && !profiles.length) { // 이번 달 기일이 없을 때 안내 (첫 칸)
        const ix = photoX + photoW + 24, iw = x + cardW - ix - 20;
        ctx.fillStyle = '#2f2218'; ctx.font = '800 24px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        const tl = wrapCanvasLines(ctx, BOARD_EMPTY.annT(), iw, 3); tl.forEach((line, li) => ctx.fillText(line, ix, y + 44 + li * 31));
        ctx.fillStyle = '#6a5240'; ctx.font = '600 18px "Pretendard", system-ui, sans-serif';
        wrapCanvasLines(ctx, BOARD_EMPTY.annB(), iw, 4).forEach((line, li) => ctx.fillText(line, ix, y + 56 + tl.length * 31 + li * 24));
        ctx.font = '72px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🕯️', photoX + photoW / 2, photoY + photoH / 2);
      }
      if (pet) {
        const img = ensurePetImage(pet.photo, drawRightAnniversaryBoard);
        drawCoverImageRounded(ctx, img, photoX, photoY, photoW, photoH, 12, pet.focusY ?? 0.44);

      // 사진 하단 D-Day / 기일 날짜 리본
      ctx.beginPath();
      ctx.roundRect(photoX + 8, photoY + photoH - 36, photoW - 16, 28, 14);
      ctx.fillStyle = isToday ? 'rgba(182, 88, 28, 0.94)' : 'rgba(34, 24, 18, 0.84)';
      ctx.fill();
      ctx.fillStyle = '#fff5dc';
      ctx.font = '800 15px "Pretendard", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        isToday ? `🕯️ 오늘 · ${pet.month}월 ${pet.day}일 (${pet.cycle})` : `🕯️ ${pet.month}월 ${pet.day}일 · ${pet.cycle}`,
        photoX + photoW * 0.5,
        photoY + photoH - 22
      );

      // 우측 프로필 상세 영역
      const infoX = photoX + photoW + 24;
      const infoW = x + cardW - infoX - 20;

      // 이름
      ctx.fillStyle = '#241710';
      ctx.font = '800 32px "Gowun Batang", "Pretendard", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(pet.name, infoX, y + 34, infoW);

      // 품종 · 나이 배지
      const metaLabel = `${pet.species} · ${pet.age}`;
      ctx.font = '700 17px "Pretendard", system-ui, sans-serif';
      const metaW = Math.min(infoW, ctx.measureText(metaLabel).width + 24);
      ctx.beginPath();
      ctx.roundRect(infoX, y + 78, metaW, 30, 15);
      ctx.fillStyle = '#efe2cc';
      ctx.fill();
      ctx.fillStyle = '#5c3c20';
      ctx.textBaseline = 'middle';
      ctx.fillText(metaLabel, infoX + 12, y + 93);

      // 추모 정원 위치
      ctx.fillStyle = '#7b5f48';
      ctx.font = '600 16px "Pretendard", system-ui, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(`📍 ${pet.slotLabel}`, infoX, y + 118, infoW);

      // 따뜻한 한마디 (최대 3줄)
      ctx.fillStyle = '#3d2c22';
      ctx.font = '600 18px "Pretendard", system-ui, sans-serif';
      const quoteLines = wrapCanvasLines(ctx, `“${pet.quote}”`, infoW, 3);
      quoteLines.forEach((line, li) => {
        ctx.fillText(line, infoX, y + 148 + li * 25);
      });

      // 하단 추모 마음 수
      const hearts = annivHearts[pet.id] || 0;
        ctx.fillStyle = '#9c5221';
        ctx.font = '700 17px "Pretendard", system-ui, sans-serif';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`🤍 함께 기억하는 마음 ${hearts}명`, infoX, y + cardH - 18, infoW);
      }

      ctx.restore();
    }

    // 하단 안내 바
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(42, H - 56, W - 84, 38, 12);
    ctx.fillStyle = 'rgba(28, 16, 10, 0.82)';
    ctx.fill();
    ctx.restore();
    boardBandText(ctx, t('anniv3dHint'), W / 2, H - 37, W - 140, '#f6dfb8', '700 20px "Pretendard", system-ui, sans-serif');

    rightTex.needsUpdate = true;
  }

  // ===== 3. 좌·우 3D 나무 스탠드 월드 배치 (중앙 벚꽃나무 좌·우 열린 모래 광장, 수국 간섭 0%) =====
  const currentMonthNum = new Date().getMonth() + 1;
  const leftBoard = buildWoodenStand({
    id: 'left-bulletin',
    title: '🪵 별빛 숲 나무 게시판',
    subText: '보호자님들의 안부와 추모 이야기를 나누는 나무판자 게시판',
    hintText: '글 보기 · 쓰기 ›',
    x: -7.6,
    z: 5.8,
    rotY: 0.58,
    frontCanvas: leftCanvas,
    frontTex: leftTex,
  });

  const rightBoard = buildWoodenStand({
    id: 'right-anniversary',
    title: `🕯️ ${currentMonthNum}월 반려동물 기일`,
    subText: '이번 달 별빛이 된 반려동물 프로필과 사진 · 3D 추모 공간 바로가기',
    hintText: '프로필 보기 ›',
    x: 7.6,
    z: 5.8,
    rotY: -0.58,
    frontCanvas: rightCanvas,
    frontTex: rightTex,
  });

  window.addEventListener('petstarway-lang-change', () => {
    leftBoard.title = t('board3dTitle');
    leftBoard.hintText = t('board3dHint');
    leftBoard.subText = t('plazaPillSub');
    rightBoard.title = t('anniv3dTitle', currentMonthNum);
    rightBoard.hintText = t('anniv3dHint');
    rightBoard.subText = t('plazaPillSub');
    drawLeftWoodenBulletin();
    drawRightAnniversaryBoard();
    const bh2 = boardDialog?.querySelector('h2');
    if (bh2) bh2.textContent = t('board3dTitle');
    const ah2 = annivDialog?.querySelector('h2');
    if (ah2) ah2.textContent = t('anniv3dTitle', currentMonthNum);
    for (const el of document.querySelectorAll('#slPlazaBoardDialog, #slMonthAnnivDialog, #slPlazaPillWrap')) {
      applyKoMapToTree(el, MODALS_KO_MAP);
    }
  });

  drawLeftWoodenBulletin();
  drawRightAnniversaryBoard();

  // ===== 4. 좌측 나무 게시판 모달 (#slBoardDialog) =====
  const boardDialog = document.createElement('dialog');
  boardDialog.id = 'slBoardDialog';
  boardDialog.className = 'sl-dialog sl-plaza-dialog';
  boardDialog.setAttribute('aria-label', '별빛 숲 나무 게시판');
  boardDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2>🪵 별빛 숲 나무 게시판</h2>
        <p class="sl-sub">별빛 숲을 찾은 보호자님들이 따뜻한 안부와 추억을 나누는 나무판자 게시판입니다.</p>
      </div>
      <button type="button" class="sl-close" data-sl-close aria-label="닫기">닫기</button>
    </div>

    <div class="sl-board-toolbar">
      <div class="sl-board-cats" id="slBoardCats" role="tablist" aria-label="게시판 카테고리"></div>
      <button type="button" class="sl-primary sl-board-write-toggle" id="slBoardWriteToggle">✏️ 새 글 붙이기</button>
    </div>

    <form class="sl-board-composer" id="slBoardComposer" hidden>
      <div class="sl-board-form-row">
        <label class="sl-field">
          <span>카테고리</span>
          <select id="slBoardCatInput">
            <option value="추모 이야기">추모 이야기</option>
            <option value="위로 나누기">위로 나누기</option>
            <option value="산책 기록">산책 기록</option>
            <option value="공지">공지</option>
          </select>
        </label>
        <label class="sl-field">
          <span>작성자 이름</span>
          <input id="slBoardAuthorInput" type="text" maxlength="16" placeholder="예: 소망이 엄마">
        </label>
      </div>
      <label class="sl-field">
        <span>제목</span>
        <input id="slBoardTitleInput" type="text" maxlength="42" placeholder="나무 게시판에 남길 따뜻한 제목을 입력해주세요">
      </label>
      <label class="sl-field">
        <span>내용</span>
        <textarea id="slBoardBodyInput" rows="3" maxlength="240" placeholder="아이와의 추억이나 보호자님들께 전할 따뜻한 마음을 적어주세요"></textarea>
      </label>
      <p class="sl-board-err" id="slBoardErr" role="alert" hidden></p>
      <div class="sl-board-composer-actions">
        <button type="button" class="sl-ghost" id="slBoardCancelWrite">취소</button>
        <button type="submit" class="sl-primary">📌 나무 게시판에 붙이기</button>
      </div>
    </form>

    <div class="sl-board-list" id="slBoardList"></div>
  `;
  document.body.append(boardDialog);

  const catsWrap = boardDialog.querySelector('#slBoardCats');
  const writeToggleBtn = boardDialog.querySelector('#slBoardWriteToggle');
  const composerForm = boardDialog.querySelector('#slBoardComposer');
  const catInput = boardDialog.querySelector('#slBoardCatInput');
  const authorInput = boardDialog.querySelector('#slBoardAuthorInput');
  const titleInput = boardDialog.querySelector('#slBoardTitleInput');
  const bodyInput = boardDialog.querySelector('#slBoardBodyInput');
  const errEl = boardDialog.querySelector('#slBoardErr');
  const cancelWriteBtn = boardDialog.querySelector('#slBoardCancelWrite');
  const boardListEl = boardDialog.querySelector('#slBoardList');

  function renderBoardModal() {
    catsWrap.replaceChildren();
    for (const cat of BOARD_CATEGORIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-tab${activeCategory === cat ? ' is-selected' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderBoardModal();
      });
      catsWrap.append(btn);
    }

    const filtered = activeCategory === '전체'
      ? boardPosts
      : boardPosts.filter((p) => p.category === activeCategory);

    boardListEl.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'sl-empty';
      empty.textContent = '아직 이 카테고리에 붙은 글이 없어요. 첫 번째 따뜻한 메모를 붙여보세요!';
      boardListEl.append(empty);
      return;
    }

    for (const post of filtered) {
      const card = document.createElement('article');
      card.className = `sl-board-post-card${post.pinned ? ' is-pinned' : ''}`;
      card.innerHTML = `
        <div class="sl-board-post-head">
          <span class="sl-board-cat-badge">${post.pinned ? '📌 ' : ''}${escapeHtml(post.category)}</span>
          <span class="sl-board-post-meta">${escapeHtml(post.author)} · ${escapeHtml(post.date || '오늘')}</span>
        </div>
        <h3 class="sl-board-post-title">${escapeHtml(post.title)}</h3>
        <p class="sl-board-post-body">${escapeHtml(post.body)}</p>
        <div class="sl-board-post-foot">
          <button type="button" class="sl-board-like-btn" data-like-id="${escapeHtml(post.id)}">💛 위로해요 (${Number(post.likes) || 0})</button>
          ${post.userAuthored ? `<button type="button" class="sl-board-del-btn" data-del-id="${escapeHtml(post.id)}">🗑️ 삭제</button>` : ''}
        </div>
      `;
      boardListEl.append(card);
    }
  }

  boardListEl.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('[data-like-id]');
    if (likeBtn) {
      const id = likeBtn.dataset.likeId;
      const item = boardPosts.find((p) => p.id === id);
      if (item) {
        item.likes = (item.likes || 0) + 1;
        saveBoardPosts(boardPosts);
        drawLeftWoodenBulletin();
        renderBoardModal();
        notify?.('💛 따뜻한 위로의 마음을 남겼어요.');
      }
      return;
    }
    const delBtn = e.target.closest('[data-del-id]');
    if (delBtn) {
      const id = delBtn.dataset.delId;
      boardPosts = boardPosts.filter((p) => p.id !== id);
      saveBoardPosts(boardPosts);
      drawLeftWoodenBulletin();
      renderBoardModal();
      notify?.('🗑️ 나무 게시판에서 글을 떼어냈어요.');
    }
  });

  writeToggleBtn.addEventListener('click', () => {
    const nextHidden = !composerForm.hidden;
    composerForm.hidden = nextHidden;
    writeToggleBtn.textContent = nextHidden ? '✏️ 새 글 붙이기' : '접기';
    if (!nextHidden) {
      if (!authorInput.value.trim()) authorInput.value = getCurrentUserName() || '별빛 보호자';
      errEl.hidden = true;
      titleInput.focus();
    }
  });

  cancelWriteBtn.addEventListener('click', () => {
    composerForm.hidden = true;
    writeToggleBtn.textContent = '✏️ 새 글 붙이기';
    errEl.hidden = true;
  });

  composerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const body = bodyInput.value.trim();
    const author = authorInput.value.trim() || '별빛 보호자';
    const category = catInput.value || '추모 이야기';

    const titleErr = validateBoardText(title);
    const bodyErr = validateBoardText(body);
    if (titleErr || bodyErr) {
      errEl.textContent = titleErr || bodyErr;
      errEl.hidden = false;
      return;
    }

    errEl.hidden = true;
    const newPost = {
      id: `bp-user-${Date.now()}`,
      category,
      title: title.slice(0, 42),
      body: body.slice(0, 240),
      author: author.slice(0, 16),
      date: '방금 전',
      likes: 1,
      pinned: false,
      userAuthored: true,
    };
    const pinnedList = boardPosts.filter((p) => p.pinned);
    const restList = boardPosts.filter((p) => !p.pinned);
    boardPosts = [...pinnedList, newPost, ...restList];
    saveBoardPosts(boardPosts);
    drawLeftWoodenBulletin();
    titleInput.value = '';
    bodyInput.value = '';
    composerForm.hidden = true;
    writeToggleBtn.textContent = '✏️ 새 글 붙이기';
    activeCategory = '전체';
    renderBoardModal();
    notify?.('📌 새 글이 3D 나무판자 게시판에 바로 붙었어요!');
  });

  boardDialog.querySelector('[data-sl-close]')?.addEventListener('click', () => {
    boardDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });

  // ===== 5. 우측 이번 달 반려동물 기일 프로필 모달 (#slMonthAnnivDialog) =====
  const annivDialog = document.createElement('dialog');
  annivDialog.id = 'slMonthAnnivDialog';
  annivDialog.className = 'sl-dialog sl-plaza-dialog sl-anniv-dialog';
  annivDialog.setAttribute('aria-label', '이번 달 반려동물 기일 프로필');
  annivDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2 id="slMonthAnnivTitle">🕯️ 이번 달 반려동물 기일</h2>
        <p class="sl-sub">이번 달 별빛이 된 소중한 반려동물 친구들의 프로필과 사진을 함께 기억해주세요.</p>
      </div>
      <button type="button" class="sl-close" data-sl-close aria-label="닫기">닫기</button>
    </div>
    <div class="sl-anniv-grid" id="slMonthAnnivGrid"></div>
  `;
  document.body.append(annivDialog);

  const annivTitleEl = annivDialog.querySelector('#slMonthAnnivTitle');
  const annivGridEl = annivDialog.querySelector('#slMonthAnnivGrid');

  function renderAnnivModal() {
    const { month, todayDay, profiles } = getCurrentMonthAnniversaryProfiles(state);
    annivTitleEl.textContent = `🕯️ ${month}월 반려동물 기일 · 기억하는 아이들`;
    annivGridEl.replaceChildren();

    for (const pet of profiles) {
      const isToday = pet.day === todayDay;
      const hearts = annivHearts[pet.id] || 0;
      const card = document.createElement('article');
      card.className = `sl-anniv-profile-card${isToday ? ' is-today' : ''}`;
      card.innerHTML = `
        <div class="sl-anniv-photo-wrap">
          <img class="sl-anniv-photo ${escapeHtml(pet.photoFocusClass || '')}" src="${escapeHtml(pet.photo)}" alt="${escapeHtml(pet.name)} (${escapeHtml(pet.species)}) 사진">
          <span class="sl-anniv-date-chip">${isToday ? '🕯️ 오늘 기일 · ' : '🕯️ '}${pet.month}월 ${pet.day}일 · ${escapeHtml(pet.cycle)}</span>
        </div>
        <div class="sl-anniv-body">
          <div class="sl-anniv-name-row">
            <h3>${escapeHtml(pet.name)}</h3>
            <span class="sl-anniv-meta">${escapeHtml(pet.species)} · ${escapeHtml(pet.age)}</span>
          </div>
          <p class="sl-anniv-slot">📍 ${escapeHtml(pet.slotLabel)}</p>
          <p class="sl-anniv-quote">“${escapeHtml(pet.quote)}”</p>
          <p class="sl-anniv-bio">${escapeHtml(pet.bio)}</p>
          <div class="sl-anniv-actions">
            <button type="button" class="sl-anniv-btn is-heart" data-anniv-heart="${escapeHtml(pet.id)}">🤍 마음 남기기 (${hearts})</button>
            <button type="button" class="sl-anniv-btn is-primary" data-anniv-gallery="${escapeHtml(pet.id)}">🏛️ 3D 추모 공간</button>
            <button type="button" class="sl-anniv-btn" data-anniv-visit="${escapeHtml(pet.id)}">✨ 정원 이동</button>
          </div>
        </div>
      `;
      annivGridEl.append(card);
    }
  }

  annivGridEl.addEventListener('click', (e) => {
    const { profiles } = getCurrentMonthAnniversaryProfiles(state);
    const heartBtn = e.target.closest('[data-anniv-heart]');
    if (heartBtn) {
      const id = heartBtn.dataset.annivHeart;
      const pet = profiles.find((p) => p.id === id);
      if (pet) {
        annivHearts[id] = (annivHearts[id] || 0) + 1;
        saveAnnivHearts(annivHearts);
        drawRightAnniversaryBoard();
        renderAnnivModal();
        notify?.(`🤍 '${pet.name}'의 기일에 따뜻한 마음을 남겼어요.`);
      }
      return;
    }

    const galBtn = e.target.closest('[data-anniv-gallery]');
    if (galBtn) {
      const id = galBtn.dataset.annivGallery;
      const pet = profiles.find((p) => p.id === id);
      if (pet && typeof openMemorialGallery === 'function') {
        annivDialog.close();
        openMemorialGallery({
          id: pet.petId || pet.id,
          name: pet.name,
          species: pet.species,
          age: parseInt(pet.age, 10) || 10,
          gardenIndex: pet.gardenIndex,
          seatId: pet.seatId || '',
          slotLabel: pet.slotLabel,
          quote: pet.quote,
          photoUrl: pet.photo,
        });
      }
      return;
    }

    const visitBtn = e.target.closest('[data-anniv-visit]');
    if (visitBtn) {
      const id = visitBtn.dataset.annivVisit;
      const pet = profiles.find((p) => p.id === id);
      if (pet && typeof teleportToGardenIndex === 'function') {
        annivDialog.close();
        teleportToGardenIndex(pet.gardenIndex, `'${pet.name}'의 추모 정원`);
      }
    }
  });

  annivDialog.querySelector('[data-sl-close]')?.addEventListener('click', () => {
    annivDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });

  function openBoardById(id) {
    if (id === 'left-bulletin') {
      renderBoardModal();
      if (!boardDialog.open) boardDialog.showModal();
    } else if (id === 'right-anniversary') {
      drawRightAnniversaryBoard();
      renderAnnivModal();
      if (!annivDialog.open) annivDialog.showModal();
    }
  }

  // ===== 6. 3D 호버·클릭 상호작용 및 말풍선 Pill =====
  const pillWrap = document.createElement('div');
  pillWrap.id = 'slPlazaBoardPillWrap';
  pillWrap.className = 'sl-niche-pill-wrap sl-plaza-pill-wrap';
  pillWrap.hidden = true;
  pillWrap.innerHTML = `
    <button type="button" class="sl-niche-name-pill sl-plaza-name-pill" id="slPlazaPillBtn">
      <span class="sl-niche-name-text" id="slPlazaPillTitle">🪵 별빛 숲 나무 게시판</span>
      <span class="sl-niche-pill-hint" id="slPlazaPillHint">글 보기 · 쓰기 ›</span>
    </button>
    <div class="sl-bb-pill-sub" id="slPlazaPillSub">클릭해서 자세히 보기</div>
  `;
  document.body.append(pillWrap);

  const pillBtn = pillWrap.querySelector('#slPlazaPillBtn');
  const pillTitle = pillWrap.querySelector('#slPlazaPillTitle');
  const pillHint = pillWrap.querySelector('#slPlazaPillHint');
  const pillSub = pillWrap.querySelector('#slPlazaPillSub');

  const raycaster = new T.Raycaster();
  const pointerNdc = new T.Vector2();
  const projVec = new T.Vector3();

  let hoveredBoard = null;
  let pillHovered = false;
  let lastWallCheck = 0;
  const wallRay = new T.Raycaster(), camPos = new T.Vector3(), toBoard = new T.Vector3();
  let downPos = null;

  pillWrap.addEventListener('pointerenter', () => { pillHovered = true; });
  pillWrap.addEventListener('pointerleave', () => { pillHovered = false; });
  pillBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (hoveredBoard) openBoardById(hoveredBoard.id);
  });

  function pickBoardAtClient(clientX, clientY) {
    if (!canvas || !renderCamera) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, renderCamera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    if (!hits.length) return null;
    if (occluders && raycaster.intersectObjects(occluders(), false).some((w) => w.distance < hits[0].distance - 0.05)) return null; // 벽 너머 게시판
    const bid = hits[0].object?.userData?.plazaBoardId;
    return boards.find((b) => b.id === bid) || null;
  }

  function isOverlayBlocking() {
    if (document.body.classList.contains('lh-theme2-on')) return true;
    if (document.querySelector('dialog[open]')) return true;
    const spaceView = document.getElementById('spaceView');
    if (spaceView && !spaceView.hidden) return true;
    return false;
  }

  canvas?.addEventListener('pointermove', (e) => {
    if (isOverlayBlocking()) {
      hoveredBoard = null;
      return;
    }
    const hit = pickBoardAtClient(e.clientX, e.clientY);
    hoveredBoard = hit;
    if (hit) {
      canvas.style.cursor = 'pointer';
    } else if (canvas.style.cursor === 'pointer') {
      canvas.style.cursor = '';
    }
  });

  canvas?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || isOverlayBlocking()) {
      downPos = null;
      return;
    }
    downPos = { x: e.clientX, y: e.clientY };
  });

  canvas?.addEventListener('pointerup', (e) => {
    if (!downPos || isOverlayBlocking()) {
      downPos = null;
      return;
    }
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (dist > 7) return;
    const hit = pickBoardAtClient(e.clientX, e.clientY);
    if (hit) {
      e.stopPropagation();
      openBoardById(hit.id);
    }
  });

  function updatePillPosition() {
    const target = hoveredBoard;
    if (!target || isOverlayBlocking()) {
      if ((!pillHovered || isOverlayBlocking()) && !pillWrap.hidden) pillWrap.hidden = true;
      return;
    }

    if (pillTitle.__raw !== target.title) { pillTitle.__raw = target.title; pillTitle.textContent = target.title; }
    if (pillHint.__raw !== target.hintText) { pillHint.__raw = target.hintText; pillHint.textContent = target.hintText; }
    if (pillSub.__raw !== target.subText) { pillSub.__raw = target.subText; pillSub.textContent = target.subText; }

    projVec.set(target.group.position.x, target.group.position.y + target.anchorY, target.group.position.z);
    const now = performance.now();
    if (occluders && now - lastWallCheck > 150) { // 말풍선이 뜬 뒤 걷거나 돌아서 게시판이 벽 뒤로 가면 숨김 (2026-12-22)
      lastWallCheck = now; renderCamera.getWorldPosition(camPos); toBoard.copy(projVec).sub(camPos);
      wallRay.set(camPos, toBoard.clone().normalize()); wallRay.far = Math.max(0, toBoard.length() - 0.8);
      if (wallRay.far > 0 && wallRay.intersectObjects(occluders(), false).length) { hoveredBoard = null; pillWrap.hidden = true; return; }
    }
    projVec.project(renderCamera);

    if (projVec.z > 1) {
      if (!pillWrap.hidden) pillWrap.hidden = true;
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sx = (projVec.x * 0.5 + 0.5) * vw;
    const sy = (-projVec.y * 0.5 + 0.5) * vh;

    pillWrap.hidden = false;
    const halfW = Math.max(130, (pillWrap.offsetWidth || 280) * 0.5);
    const clampedX = Math.max(halfW + 14, Math.min(vw - halfW - 14, sx));
    const clampedY = Math.max(76, Math.min(vh - 96, sy));
    pillWrap.style.left = `${Math.round(clampedX)}px`;
    pillWrap.style.top = `${Math.round(clampedY)}px`;
  }

  function update(dt, now) {
    const t = now * 0.001;
    for (const ls of lanternSprites) {
      const pulse = Math.sin(t * 2.4 + ls.phase);
      ls.mat.opacity = 0.68 + pulse * 0.12;
      const sc = 0.86 + pulse * 0.06;
      ls.sprite.scale.set(sc, sc, 1);
    }
    updatePillPosition();
  }

  return {
    group: rootGroup,
    leftBoard,
    rightBoard,
    openBulletin: () => openBoardById('left-bulletin'),
    enableStoneFaces: () => {
      if (!stoneFaces) {
        stoneFaces = { left: makeStoneFace(), right: makeStoneFace() };
        drawLeftWoodenBulletin();
        drawRightAnniversaryBoard();
      }
      return { left: stoneFaces.left.tex, right: stoneFaces.right.tex };
    },
    openMonthAnniversary: () => openBoardById('right-anniversary'),
    refreshAnniversaries: () => {
      drawRightAnniversaryBoard();
      if (annivDialog.open) renderAnnivModal();
    },
    update,
  };
}
