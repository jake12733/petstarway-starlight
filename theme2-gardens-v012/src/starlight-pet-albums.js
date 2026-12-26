/**
 * PetStarWay · 반려동물 개인 추억 사진 다중 저장소 & '소망이(말티즈)' 예시 자리 데이터
 * - 자리 등록 후(또는 추모 공간 모달에서) 반려동물 개인 사진을 여러 장 선택·압축해 localStorage에 영구 저장
 * - 3D 추모칸 액자(0.385 : 0.411 세로 비율)에 여백 없이 꽉 차는 Cover-Crop + Ken Burns 동영상 슬라이드쇼 렌더러 제공
 */

export const PET_ALBUMS_STORAGE_KEY = 'petstarway_pet_personal_albums_v1';
export const SOMANG_SEAT_ID = 'T2-G01-W01-R2-C02';

export const SOMANG_PROFILE = Object.freeze({
  id: 'w-somang',
  slotId: SOMANG_SEAT_ID,
  name: '소망이',
  species: '말티즈',
  age: 11,
  gardenIndex: 0,
  slotLabel: '정원 01 · 벽 1 · 2단 2열',
  quote: '봄날 꽃밭에서 환하게 웃어주던 우리 작은 천사 소망이',
  letterBody: '소망아 고마웠어\n영원히 사랑해',
  candles: 3,
  hugs: 5,
  realPhotoUrl: 'assets/hd/somang-1.webp',
});

export const SOMANG_PHOTOS = Object.freeze([
  {
    id: 'somang-1',
    src: 'assets/hd/somang-1.webp',
    title: '봄날 꽃밭의 소망이',
    caption: '데이지 꽃향기 사이로 환하게 웃어주던 봄날 산책',
  },
  {
    id: 'somang-2',
    src: 'assets/hd/somang-2.webp',
    title: '햇살 창가 포근한 오후',
    caption: '따뜻한 크림 니트 담요 위에서 미소 짓던 소망이',
  },
  {
    id: 'somang-3',
    src: 'assets/hd/somang-3.webp',
    title: '분홍 리본 가을 산책길',
    caption: '낙엽 흩날리는 공원길에 얌전히 앉아있던 날',
  },
  {
    id: 'somang-4',
    src: 'assets/hd/somang-4.webp',
    title: '벚꽃 별빛 아래 약속',
    caption: '반짝이는 별빛 숲에서 오늘도 너를 기억해',
  },
]);

function readAllAlbums() {
  try {
    const raw = localStorage.getItem(PET_ALBUMS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllAlbums(map) {
  try {
    localStorage.setItem(PET_ALBUMS_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false;
  }
}

export function getAlbumKey(petOrSlotId) {
  if (typeof petOrSlotId === 'string') return petOrSlotId;
  return petOrSlotId?.slotId || petOrSlotId?.id || 'default-pet';
}

export function loadSavedPetAlbum(petOrSlotId) {
  const map = readAllAlbums();
  const keys = [];
  if (typeof petOrSlotId === 'string') {
    keys.push(petOrSlotId);
  } else if (petOrSlotId) {
    if (petOrSlotId.slotId) keys.push(petOrSlotId.slotId);
    if (petOrSlotId.id && petOrSlotId.id !== petOrSlotId.slotId) keys.push(petOrSlotId.id);
  }
  const seen = new Set();
  const result = [];
  for (const k of keys) {
    const list = Array.isArray(map[k]) ? map[k] : [];
    for (const item of list) {
      if (!item?.src || seen.has(item.id || item.src)) continue;
      seen.add(item.id || item.src);
      result.push(item);
    }
  }
  return result;
}

export function compressImageFileToDataUrl(file, maxSide = 720, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('사진 파일을 읽지 못했어요.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('지원하지 않는 이미지 형식입니다.'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function addFilesToPetAlbum(petOrSlotId, files, petName = '우리 아이') {
  const key = getAlbumKey(petOrSlotId);
  const fileArr = Array.from(files || []).filter((f) => f && /^image\//i.test(f.type)).slice(0, 12);
  if (!fileArr.length) return { added: 0, list: loadSavedPetAlbum(petOrSlotId) };

  const map = readAllAlbums();
  const existing = Array.isArray(map[key]) ? [...map[key]] : [];
  let added = 0;

  for (const file of fileArr) {
    try {
      const src = await compressImageFileToDataUrl(file, 720, 0.84);
      const baseTitle = (file.name || '').replace(/\.[^.]+$/, '').slice(0, 18);
      existing.unshift({
        id: `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        src,
        title: baseTitle || `${petName}의 추억 사진`,
        caption: `${petName}와 함께한 소중한 순간`,
        userSaved: true,
        createdAt: new Date().toISOString(),
      });
      added++;
    } catch {
      // skip invalid image
    }
  }

  // 최대 15장까지 보관 (localStorage 용량 보호)
  map[key] = existing.slice(0, 15);
  if (!writeAllAlbums(map)) {
    return { added: 0, list: loadSavedPetAlbum(petOrSlotId), error: '저장 공간이 부족해 사진을 저장하지 못했어요.' };
  }
  return { added, list: loadSavedPetAlbum(petOrSlotId) };
}

export function removePhotoFromPetAlbum(petOrSlotId, photoId) {
  const map = readAllAlbums();
  const keys = [];
  if (typeof petOrSlotId === 'string') keys.push(petOrSlotId);
  else if (petOrSlotId) {
    if (petOrSlotId.slotId) keys.push(petOrSlotId.slotId);
    if (petOrSlotId.id) keys.push(petOrSlotId.id);
  }
  let changed = false;
  for (const k of keys) {
    if (!Array.isArray(map[k])) continue;
    const next = map[k].filter((p) => p.id !== photoId);
    if (next.length !== map[k].length) {
      map[k] = next;
      changed = true;
    }
  }
  if (changed) writeAllAlbums(map);
  return changed;
}

/**
 * 3D 추모칸 금빛 액자(세로 비율 640×684)에 회색 여백 0%로 꽉 채워 그리는 Cover-Crop + Ken Burns 렌더러
 */
export function drawCoverPhotoWithMotion(ctx, img, w, h, { zoom = 1.0, panX = 0, panY = 0, alpha = 1 } = {}) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const baseScale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * baseScale;
  const dh = ih * baseScale;
  const dx = (w - dw) * 0.5 + panX * (dw - w) * 0.35;
  // 얼굴이 잘 보이도록 약간 상단 중심(0.42) 정렬
  const dy = (h - dh) * 0.42 + panY * (dh - h) * 0.25;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

// ===== 반려동물 추모 동영상 IndexedDB 저장소 & 3D 액자용 Cover-Crop 라이브 비디오 텍스처 =====
const VIDEO_DB_NAME = 'petstarway_pet_videos_v1';
const VIDEO_STORE_NAME = 'videos';
const memoryVideoFallback = new Map();

function openVideoDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(VIDEO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VIDEO_STORE_NAME)) {
        db.createObjectStore(VIDEO_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

export async function savePetVideo(key, blob) {
  if (!key || !blob) return false;
  memoryVideoFallback.set(key, blob);
  try {
    const db = await openVideoDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
      tx.objectStore(VIDEO_STORE_NAME).put(blob, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return true;
  } catch {
    return false;
  }
}

export async function loadPetVideo(key) {
  if (!key) return null;
  if (memoryVideoFallback.has(key)) return memoryVideoFallback.get(key);
  try {
    const db = await openVideoDb();
    const blob = await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
      const req = tx.objectStore(VIDEO_STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (blob) memoryVideoFallback.set(key, blob);
    return blob || null;
  } catch {
    return null;
  }
}

export async function deletePetVideo(key) {
  if (!key) return;
  memoryVideoFallback.delete(key);
  try {
    const db = await openVideoDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
      tx.objectStore(VIDEO_STORE_NAME).delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export function createLiveVideoCoverTexture(T, videoEl, { width = 640, height = 780 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#241a15';
  ctx.fillRect(0, 0, width, height);

  const texture = new T.CanvasTexture(cv);
  texture.colorSpace = T.SRGBColorSpace;
  texture.minFilter = T.LinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = 4;

  function update() {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) return false;
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const scale = Math.max(width / vw, height / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const dx = (width - dw) * 0.5;
    const dy = (height - dh) * 0.44;
    ctx.drawImage(videoEl, dx, dy, dw, dh);
    texture.needsUpdate = true;
    return true;
  }

  return {
    canvas: cv,
    texture,
    update,
    dispose() {
      texture.dispose();
    },
  };
}
