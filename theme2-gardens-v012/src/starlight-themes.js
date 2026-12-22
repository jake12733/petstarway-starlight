/**
 * PetStarWay · 별빛 숲 UI 컨셉 테마 (10종) · 방향키 (8종) + 나만의 직접 커스텀 스튜디오 (USD 2.90 이용권 구조)
 * - 무료 프리셋: 10종 UI 테마 × 8종 방향키(총 80가지 조합)
 * - 직접 커스텀 스튜디오 (USD 2.90 단건 이용권 · 자동결제 없음):
 *   · UI 배경색·글자색·테두리색·버튼 포인트색·유리 투명도·모서리 둥글기 자유 설정
 *   · 방향키 모양(강아지/고양이/토끼 귀·원형·스퀘어)·배경/테두리/노브/귀 색상·크기·반짝이·아이콘(발바닥/6종 동물/내 아이 사진 업로드!)
 *   · 실시간 0ms 미리보기 + USD 2.90 커스텀 이용권 결제(테스트/확장 슬롯) 후 영구 저장
 * - Strict CSP 준수 (인라인 <style> 0건, CSSOM setProperty + data 속성 전환)
 */

import * as T from '../vendor/three.module.js';
import { createCharacter } from './ongi/character.js';
import { appearanceFromCustom } from './actors.js?v=20261211ap1';
import { applyKoMapToTree } from './starlight-i18n.js?v=20261215bh1506';
import { THEME_KO_MAP } from './starlight-themes-i18n.js?v=20261222usd1';

const THEME_STORAGE_KEY = 'petstarway_ui_preferences_v1';
const GEMINI_KEY_STORAGE = 'petstarway_gemini_api_key_v1';
const CUSTOM_PASS_PRICE = 2900;
const FEATURED_UNIFIED_PROMPT =
  '민트 케이블 니트에 청바지 입고 별빛 천사 링과 천사 날개 단 금발 포니테일 캐릭터, 토끼 귀 민트 별빛 방향키, 청량한 민트 오로라 유리 테마로 한 번에 꾸며줘';

export const UI_THEMES = [
  { id: 'starlight', name: '별빛 숲', emoji: '✦', desc: '딥 네이비 & 따뜻한 금빛 (기본)', recommendedPad: 'puppy', swatchClass: 'swatch-starlight' },
  { id: 'sakura', name: '벚꽃 정원', emoji: '🌸', desc: '로즈 블라썸 & 펄 핑크 감성', recommendedPad: 'floral', swatchClass: 'swatch-sakura' },
  { id: 'forest', name: '달빛 숲길', emoji: '🌿', desc: '차분한 에메랄드 세이지 & 민트', recommendedPad: 'cat', swatchClass: 'swatch-forest' },
  { id: 'sunset', name: '노을빛 기억', emoji: '🌅', desc: '따뜻한 코랄 피치 & 앰버 석양', recommendedPad: 'rabbit', swatchClass: 'swatch-sunset' },
  { id: 'ocean', name: '윤슬 바다', emoji: '🌊', desc: '깊은 아쿠아 사파이어 & 진주 물결', recommendedPad: 'ocean', swatchClass: 'swatch-ocean' },
  { id: 'lavender', name: '보랏빛 여명', emoji: '💜', desc: '몽환적인 라벤더 퍼플 & 오로라', recommendedPad: 'star', swatchClass: 'swatch-lavender' },
  { id: 'autumn', name: '가을 단풍', emoji: '🍂', desc: '포근한 시나몬 테라코타 & 메이플', recommendedPad: 'classic', swatchClass: 'swatch-autumn' },
  { id: 'cream', name: '포근한 크림', emoji: '☁️', desc: '밝은 베이지 아이보리 & 우드 (라이트)', recommendedPad: 'rabbit', swatchClass: 'swatch-cream' },
  { id: 'snow', name: '겨울 은하', emoji: '❄️', desc: '맑은 아이스블루 & 스노우 화이트 (라이트)', recommendedPad: 'star', swatchClass: 'swatch-snow' },
  { id: 'minimal', name: '모던 미니멀', emoji: '🖤', desc: '깔끔한 클린 글래스 & 실버 라인', recommendedPad: 'minimal', swatchClass: 'swatch-minimal' },
];

export const PAD_STYLES = [
  { id: 'puppy', name: '강아지 발바닥', emoji: '🐾', desc: '둥근 분홍 귀 · 별빛 발바닥', previewClass: 'pad-prev-puppy' },
  { id: 'cat', name: '고양이 발바닥', emoji: '🐱', desc: '뾰족 고양이 귀 · 연보라 젤리', previewClass: 'pad-prev-cat' },
  { id: 'rabbit', name: '토끼 귀', emoji: '🐰', desc: '길쭉한 토끼 귀 · 크림 피치 링', previewClass: 'pad-prev-rabbit' },
  { id: 'floral', name: '벚꽃 링', emoji: '🌸', desc: '벚꽃빛 후광 · 꽃잎 레이스 링', previewClass: 'pad-prev-floral' },
  { id: 'ocean', name: '진주 조개', emoji: '🐚', desc: '아쿠아 윤슬 · 영롱한 진주 링', previewClass: 'pad-prev-ocean' },
  { id: 'star', name: '별빛 크리스탈', emoji: '✨', desc: '보랏빛 다이아 · 반짝 별빛 링', previewClass: 'pad-prev-star' },
  { id: 'minimal', name: '미니멀 글래스', emoji: '🧭', desc: '장식 없는 투명 유리 · 깔끔 원형', previewClass: 'pad-prev-minimal' },
  { id: 'classic', name: '클래식 십자키', emoji: '✚', desc: '정갈한 금빛 십자 나침반 키', previewClass: 'pad-prev-classic' },
];

const CUSTOM_PAD_SHAPES = [
  { id: 'puppy', label: '🐾 강아지 귀' },
  { id: 'cat', label: '🐱 고양이 귀' },
  { id: 'rabbit', label: '🐰 토끼 귀' },
  { id: 'circle', label: '⭕ 심플 원형' },
  { id: 'square', label: '⬛ 라운드 스퀘어' },
];

const CUSTOM_CENTER_ICONS = [
  { id: 'paw', label: '🐾 발바닥' },
  { id: '❤️', label: '❤️ 하트' },
  { id: '⭐', label: '⭐ 별빛' },
  { id: '🌸', label: '🌸 벚꽃' },
  { id: '🐶', label: '🐶 강아지' },
  { id: '🐱', label: '🐱 고양이' },
  { id: '🐰', label: '🐰 토끼' },
  { id: '🐢', label: '🐢 거북이' },
  { id: '🦜', label: '🦜 새' },
  { id: '🦎', label: '🦎 파충류' },
];

const CUSTOM_CHAR_ACCESSORIES = [
  { id: 'none', label: '✨ 없음' },
  { id: 'halo', label: '😇 천사 링' },
  { id: 'crown', label: '👑 왕관' },
  { id: 'beret', label: '🎨 베레모' },
  { id: 'ribbon', label: '🎀 리본' },
  { id: 'rabbit', label: '🐰 토끼 귀' },
  { id: 'cat', label: '🐱 고양이 귀' },
  { id: 'puppy', label: '🐶 강아지 귀' },
];

const CUSTOM_CLOTH_PATTERNS = [
  { id: 'solid', label: '단색' },
  { id: 'suit', label: '🎩 테일러드 정장' },
  { id: 'tuxedo', label: '🤵 턱시도 보우타이' },
  { id: 'dress', label: '👗 플레어 드레스' },
  { id: 'hanbok', label: '🏮 전통 한복' },
  { id: 'hoodie', label: '🧥 후드티' },
  { id: 'knit', label: '🧶 케이블 니트' },
  { id: 'stripe', label: '〰️ 스트라이프' },
  { id: 'check', label: '🏁 타탄 체크' },
  { id: 'star', label: '⭐ 별무늬' },
  { id: 'heart', label: '🩷 하트무늬' },
];

const CUSTOM_HAIR_STYLES = [
  { id: 'default', label: '단정 기본' },
  { id: 'long', label: '👩 긴 생머리' },
  { id: 'bob', label: '💇‍♀️ 단발 보브' },
  { id: 'ponytail', label: '🎀 포니테일' },
  { id: 'twintail', label: '✨ 양갈래' },
];

const CUSTOM_EXTRA_PARTS = [
  { id: 'none', label: '없음' },
  { id: 'wings', label: '🪽 천사 날개' },
  { id: 'scarf', label: '🧣 니트 목도리' },
  { id: 'cape', label: '🦸 별빛 망토' },
  { id: 'backpack', label: '🎒 미니 배낭' },
];

const CUSTOM_CHAR_PRESETS = [
  { name: '🌿 별빛 산책', charCloth: '#8d9b80', charPants: '#d1c6b1', charHair: '#493c33', charSkin: '#e4c5a5', charShoe: '#eee7d7', charAccessory: 'none', charAccessoryColor: '#f4a8cf' },
  { name: '🌸 벚꽃 파스텔', charCloth: '#f3b3cf', charPants: '#fff3f8', charHair: '#5a404c', charSkin: '#ebd0b8', charShoe: '#fff8fb', charAccessory: 'rabbit', charAccessoryColor: '#f7adc9' },
  { name: '🌙 미드나잇 코트', charCloth: '#323a5c', charPants: '#23283d', charHair: '#24222b', charSkin: '#e4c5a5', charShoe: '#dfe4f2', charAccessory: 'halo', charAccessoryColor: '#ffd978' },
  { name: '☀️ 포근 베이지', charCloth: '#d8a472', charPants: '#5f4c3d', charHair: '#68452e', charSkin: '#e6c6a4', charShoe: '#f6efe4', charAccessory: 'beret', charAccessoryColor: '#e08d63' },
];

const CUSTOM_STARTER_RECIPES = [
  {
    name: '🌙 미드나잇 로즈',
    uiBg: '#2b1b36', uiBorder: '#f6b8d8', uiText: '#fff3f8', uiAccent: '#e67cb2', uiOpacity: 88, uiRadius: 18,
    padShape: 'cat', padBg: '#3e2752', padBorder: '#f8c4e0', padKnob: '#fff1f8', padEar: '#f4a8cf', padSize: 98, padSparkle: true, padIcon: 'paw',
    charCloth: '#8b5799', charPants: '#302542', charHair: '#33263d', charSkin: '#e8cbb0', charShoe: '#f8edf4', charAccessory: 'cat', charAccessoryColor: '#f4a8cf',
  },
  {
    name: '🍑 피치 크림',
    uiBg: '#fff5ec', uiBorder: '#e5b28c', uiText: '#432d21', uiAccent: '#d98456', uiOpacity: 92, uiRadius: 20,
    padShape: 'rabbit', padBg: '#f6d4bc', padBorder: '#fff4ea', padKnob: '#fffaf5', padEar: '#f6bfa8', padSize: 98, padSparkle: true, padIcon: '🐰',
    charCloth: '#eca988', charPants: '#705847', charHair: '#614231', charSkin: '#ebd0b5', charShoe: '#fff7ef', charAccessory: 'rabbit', charAccessoryColor: '#f6bfa8',
  },
  {
    name: '🌲 포레스트 골드',
    uiBg: '#162d26', uiBorder: '#d9c48a', uiText: '#f4f8ee', uiAccent: '#90c79c', uiOpacity: 88, uiRadius: 16,
    padShape: 'square', padBg: '#1e3c33', padBorder: '#e6cf94', padKnob: '#f7edd2', padEar: '#b8d8be', padSize: 96, padSparkle: false, padIcon: '🐢',
    charCloth: '#5d9678', charPants: '#3a463d', charHair: '#42362d', charSkin: '#e4c5a5', charShoe: '#eee6d6', charAccessory: 'beret', charAccessoryColor: '#d9c48a',
  },
  {
    name: '🧊 민트 스노우',
    uiBg: '#edf9fc', uiBorder: '#84c9dd', uiText: '#193b4a', uiAccent: '#3897b8', uiOpacity: 92, uiRadius: 22,
    padShape: 'puppy', padBg: '#c8eef7', padBorder: '#ffffff', padKnob: '#ffffff', padEar: '#9be0f2', padSize: 100, padSparkle: true, padIcon: '⭐',
    charCloth: '#7ec4db', charPants: '#385164', charHair: '#3d4554', charSkin: '#ecd4be', charShoe: '#ffffff', charAccessory: 'crown', charAccessoryColor: '#ffd978',
  },
];

const DEFAULT_CUSTOM = {
  uiBg: '#2b1b36',
  uiBorder: '#f6b8d8',
  uiText: '#fff3f8',
  uiAccent: '#e67cb2',
  uiOpacity: 88,
  uiRadius: 18,
  padShape: 'rabbit',
  padBg: '#3e2752',
  padBorder: '#f8c4e0',
  padKnob: '#fff1f8',
  padEar: '#f4a8cf',
  padSize: 98,
  padSparkle: true,
  padIcon: 'paw',
  padPhotoDataUrl: '',
  charCloth: '#8d9b80',
  charClothPattern: 'solid',
  charPants: '#d1c6b1',
  charPantsPattern: 'solid',
  charHair: '#493c33',
  charHairStyle: 'default',
  charGender: 'default',
  charSkin: '#e4c5a5',
  charShoe: '#eee7d7',
  charAccessory: 'none',
  charAccessoryColor: '#f4a8cf',
  charExtra: 'none',
  charExtraColor: '#fffdf5',
  charGlasses: false,
};

function hexToRgb(hex) {
  const clean = String(hex || '#182238').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function isLightHex(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validUi = parsed.uiTheme === 'custom' || UI_THEMES.some((t) => t.id === parsed.uiTheme);
      const validPad = parsed.padStyle === 'custom' || PAD_STYLES.some((p) => p.id === parsed.padStyle);
      return {
        uiTheme: validUi ? parsed.uiTheme : 'starlight',
        padStyle: validPad ? parsed.padStyle : 'puppy',
        syncPadWithTheme: parsed.syncPadWithTheme !== false,
        customPassUnlocked: Boolean(parsed.customPassUnlocked),
        custom: { ...DEFAULT_CUSTOM, ...(parsed.custom || {}) },
      };
    }
  } catch {}
  return {
    uiTheme: 'starlight',
    padStyle: 'puppy',
    syncPadWithTheme: true,
    customPassUnlocked: false,
    custom: { ...DEFAULT_CUSTOM },
  };
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(prefs));
  } catch {}
}

function cropImageFileToCircleDataUrl(file, maxDim = 160) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('사진을 불러오지 못했어요.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('이미지 형식을 확인해 주세요.'));
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = maxDim;
        cv.height = maxDim;
        const c = cv.getContext('2d');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) * 0.5;
        const sy = (img.height - side) * 0.5;
        c.beginPath();
        c.arc(maxDim / 2, maxDim / 2, maxDim / 2, 0, Math.PI * 2);
        c.clip();
        c.drawImage(img, sx, sy, side, side, 0, 0, maxDim, maxDim);
        resolve(cv.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

// 업로드된 반려동물 사진에서 실제 대표 RGB 색감(dominant & accent) 추출 (48x48 캔버스 분석)
function extractPhotoPaletteFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 48;
        cv.height = 48;
        const c = cv.getContext('2d');
        c.drawImage(img, 0, 0, 48, 48);
        const { data } = c.getImageData(0, 0, 48, 48);
        let rSum = 0, gSum = 0, bSum = 0, count = 0;
        let bestSat = -1;
        let ar = 230, ag = 160, ab = 180;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 180) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          rSum += r; gSum += g; bSum += b; count++;
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          const sat = mx > 25 ? (mx - mn) / mx : 0;
          if (sat > bestSat && mx > 55 && mn < 230) {
            bestSat = sat;
            ar = r; ag = g; ab = b;
          }
        }
        const toHex = (r, g, b) =>
          `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
        const dom = count ? toHex(rSum / count, gSum / count, bSum / count) : '#8c7aa8';
        const acc = toHex(ar, ag, ab);
        resolve({ dominant: dom, accent: acc });
      } catch {
        resolve(null);
      }
    };
    img.src = dataUrl;
  });
}

function getAiClientId() {
  const key = 'petstarway_ai_theme_client_id_v1';
  try {
    let cid = localStorage.getItem(key);
    if (!cid) {
      cid = `ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(key, cid);
    }
    return cid;
  } catch {
    return 'ai-guest';
  }
}

export function mountStarlightThemeCustomizer({ triggerBtn, notify, visitor = null, renderNow = null }) {
  const prefs = loadPrefs();
  let activeTab = prefs.uiTheme === 'custom' || prefs.padStyle === 'custom' ? 'custom' : 'preset';

  // 실제 좌하단 조이스틱 노브 안에 커스텀 아이콘/사진 슬롯 준비
  function ensurePadCustomSlot() {
    const knob = document.querySelector('#pad > span.paw-knob');
    if (!knob) return null;
    let slot = knob.querySelector('#slPadCustomSlot');
    if (!slot) {
      slot = document.createElement('span');
      slot.id = 'slPadCustomSlot';
      slot.className = 'sl-pad-custom-slot';
      slot.hidden = true;
      knob.append(slot);
    }
    return slot;
  }

  function applyCustomCssVariables(custom) {
    const root = document.documentElement.style;
    const op = Math.max(0.55, Math.min(0.96, (Number(custom.uiOpacity) || 88) / 100));
    const lightBg = isLightHex(custom.uiBg);
    const lightAccent = isLightHex(custom.uiAccent);

    root.setProperty('--sl-c-bg', rgba(custom.uiBg, op));
    root.setProperty('--sl-c-bg-soft', rgba(custom.uiBg, Math.max(0.45, op - 0.14)));
    root.setProperty('--sl-c-border', rgba(custom.uiBorder, 0.58));
    root.setProperty('--sl-c-border-strong', rgba(custom.uiBorder, 0.86));
    root.setProperty('--sl-c-text', custom.uiText);
    root.setProperty('--sl-c-text-sub', rgba(custom.uiText, 0.78));
    root.setProperty('--sl-c-chip-bg', rgba(custom.uiAccent, lightBg ? 0.18 : 0.24));
    root.setProperty('--sl-c-btn-bg', rgba(custom.uiText, lightBg ? 0.08 : 0.11));
    root.setProperty('--sl-c-btn-hover', rgba(custom.uiAccent, lightBg ? 0.24 : 0.3));
    root.setProperty('--sl-c-accent', custom.uiAccent);
    root.setProperty('--sl-c-accent-text', lightAccent ? '#1f1812' : '#ffffff');
    root.setProperty('--sl-c-radius', `${Math.max(10, Math.min(28, Number(custom.uiRadius) || 18))}px`);
    root.setProperty('--sl-c-shadow', lightBg ? '0 8px 24px rgba(16, 20, 32, 0.24)' : '0 8px 26px rgba(6, 10, 24, 0.48)');

    // 커스텀 조이스틱 CSS 변수
    root.setProperty('--sl-cp-bg', rgba(custom.padBg, 0.86));
    root.setProperty('--sl-cp-bg-light', rgba(custom.padBg, 0.48));
    root.setProperty('--sl-cp-border', rgba(custom.padBorder, 0.88));
    root.setProperty('--sl-cp-glow', rgba(custom.padBorder, 0.42));
    root.setProperty('--sl-cp-knob', custom.padKnob);
    root.setProperty('--sl-cp-ear', custom.padEar);
    root.setProperty('--sl-cp-icon', isLightHex(custom.padKnob) ? '#3b2b44' : '#ffffff');
    root.setProperty('--sl-cp-size', `${Math.max(84, Math.min(116, Number(custom.padSize) || 98))}px`);

    // 커스텀 캐릭터 미니 프리뷰 CSS 변수
    root.setProperty('--sl-ch-cloth', custom.charCloth || '#8d9b80');
    root.setProperty('--sl-ch-pants', custom.charPants || '#d1c6b1');
    root.setProperty('--sl-ch-hair', custom.charHair || '#493c33');
    root.setProperty('--sl-ch-skin', custom.charSkin || '#e4c5a5');
    root.setProperty('--sl-ch-shoe', custom.charShoe || '#eee7d7');
    root.setProperty('--sl-ch-acc', custom.charAccessoryColor || '#f4a8cf');
  }

  let previewChar3d = null;
  function buildAppearancePayload(c = prefs.custom) {
    // 모든 테마 공통 규칙 (actors.js appearanceFromCustom) 사용
    return appearanceFromCustom(c);
    // eslint-disable-next-line no-unreachable
    return {
      cloth: c.charCloth || '#8d9b80',
      clothPattern: c.charClothPattern || 'solid',
      pants: c.charPants || '#d1c6b1',
      pantsPattern: c.charPantsPattern || 'solid',
      hair: c.charHair || '#493c33',
      hairStyle: c.charHairStyle || 'default',
      gender: c.charGender || 'default',
      skin: c.charSkin || '#e4c5a5',
      shoe: c.charShoe || '#eee7d7',
      accessory: c.charAccessory || 'none',
      accessoryColor: c.charAccessoryColor || '#f4a8cf',
      extra: c.charExtra || 'none',
      extraColor: c.charExtraColor || c.charAccessoryColor || '#fffdf5',
      glasses: Boolean(c.charGlasses),
    };
  }

  function applyCharacterAppearance() {
    const payload = buildAppearancePayload(prefs.custom);
    visitor?.applyAppearance?.(payload);
    // 2층(테마2)에서도 같은 캐릭터·UI가 적용되도록 알림
    try { window.__petstarwayAppearance = payload; window.dispatchEvent(new CustomEvent('petstarway-appearance', { detail: payload })); } catch {}
    previewChar3d?.actor?.applyAppearance?.(payload);
    previewChar3d?.renderOnce?.();
    renderNow?.();
  }

  function applyCustomPadContent() {
    const slot = ensurePadCustomSlot();
    const knob = document.querySelector('#pad > span.paw-knob');
    const padEl = document.getElementById('pad');
    if (!padEl) return;

    const isCustomPad = prefs.padStyle === 'custom';
    padEl.dataset.customShape = prefs.custom.padShape || 'rabbit';
    padEl.dataset.customSparkle = prefs.custom.padSparkle ? 'on' : 'off';

    if (!slot || !knob) return;
    if (!isCustomPad) {
      slot.hidden = true;
      slot.replaceChildren();
      knob.classList.remove('has-custom-slot');
      return;
    }

    if (prefs.custom.padPhotoDataUrl) {
      slot.replaceChildren();
      const img = document.createElement('img');
      img.src = prefs.custom.padPhotoDataUrl;
      img.alt = '내 아이 커스텀 방향키';
      img.className = 'sl-pad-custom-photo';
      slot.append(img);
      slot.hidden = false;
      knob.classList.add('has-custom-slot');
    } else if (prefs.custom.padIcon && prefs.custom.padIcon !== 'paw') {
      slot.replaceChildren();
      const em = document.createElement('span');
      em.className = 'sl-pad-custom-emoji';
      em.textContent = prefs.custom.padIcon;
      slot.append(em);
      slot.hidden = false;
      knob.classList.add('has-custom-slot');
    } else {
      slot.hidden = true;
      slot.replaceChildren();
      knob.classList.remove('has-custom-slot');
    }
  }

  function applyPrefs({ persist = true } = {}) {
    applyCustomCssVariables(prefs.custom);
    document.body.dataset.uiTheme = prefs.uiTheme;
    document.body.dataset.padStyle = prefs.padStyle;
    document.documentElement.dataset.uiTheme = prefs.uiTheme;
    applyCustomPadContent();
    applyCharacterAppearance();

    const padEl = document.getElementById('pad');
    if (padEl) {
      if (prefs.padStyle === 'custom') {
        padEl.setAttribute('aria-label', '나만의 커스텀 이동 조이스틱');
      } else {
        const curPad = PAD_STYLES.find((p) => p.id === prefs.padStyle);
        if (curPad) padEl.setAttribute('aria-label', `${curPad.name} 이동 조이스틱`);
      }
    }
    if (persist) savePrefs(prefs);
  }

  applyPrefs();

  // ===== 테마 · 방향키 · USD 2.90 직접 커스텀 스튜디오 모달 (#slThemeDialog) =====
  const dialog = document.createElement('dialog');
  dialog.id = 'slThemeDialog';
  dialog.className = 'sl-dialog sl-theme-dialog';
  dialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>🎨 UI 테마 · 방향키 · 캐릭터 설정</h2>
    <p class="sl-sub">무료 프리셋(10종 테마 · 8종 방향키)을 바로 쓰거나, AI·직접 커스텀으로 나만의 테마·방향키·3D 캐릭터를 꾸며 보세요.</p>

    <div class="sl-tabs" role="tablist">
      <button type="button" class="sl-tab is-selected" id="slTabPreset" role="tab">🎨 무료 프리셋 (80조합)</button>
      <button type="button" class="sl-tab" id="slTabCustom" role="tab">✨ 직접 커스텀</button>
    </div>

    <!-- Tab 1: 무료 프리셋 -->
    <div id="slThemePresetPane">
      <div class="sl-theme-section">
        <div class="sl-theme-head">
          <strong>전체 UI 컨셉 테마 (10종)</strong>
          <span class="sl-pill-soft" id="slCurrentThemeBadge">✦ 별빛 숲</span>
        </div>
        <div class="sl-theme-grid" id="slUiThemeGrid"></div>
      </div>

      <label class="sl-theme-sync-row">
        <input type="checkbox" id="slSyncPadCheck">
        <span>UI 테마 선택 시 어울리는 추천 방향키도 함께 변경</span>
      </label>

      <div class="sl-theme-section">
        <div class="sl-theme-head">
          <strong>방향키 · 조이스틱 스타일 (8종)</strong>
          <span class="sl-pill-soft" id="slCurrentPadBadge">🐾 강아지 발바닥</span>
        </div>
        <div class="sl-pad-grid" id="slPadStyleGrid"></div>
      </div>

      <div class="sl-btn-row">
        <button type="button" class="sl-secondary" id="slResetThemeBtn">↺ 기본 별빛 숲으로 복원</button>
        <button type="button" class="sl-primary" id="slSaveThemeBtn">✓ 이 스타일로 적용 완료</button>
      </div>
    </div>

    <!-- Tab 2: 나만의 직접 커스텀 스튜디오 (USD 2.90) -->
    <div id="slThemeCustomPane" hidden>
      <div class="sl-custom-preview-stage" id="slCustomPreviewStage">
        <div class="sl-cp-hud-demo" id="slCpHudDemo">
          <span class="sl-cp-hud-brand">✦ PetStarWay · 별빛 숲</span>
          <span class="sl-cp-hud-btn">🏮 소원등</span>
          <span class="sl-cp-hud-accent">✨ 함께하기</span>
        </div>
        <div class="sl-live-char3d-wrap" title="드래그하여 내 3D 커스텀 캐릭터 360° 회전">
          <canvas id="slLiveChar3dCanvas" width="236" height="256" aria-label="실제 3D 커스텀 캐릭터 라이브 미리보기"></canvas>
          <span class="sl-live-char3d-hint">3D 드래그 회전</span>
        </div>
        <div class="sl-cp-char-demo" id="slCpCharDemo" data-acc="none" hidden></div>
        <div class="sl-cp-pad-demo" id="slCpPadDemo" aria-label="커스텀 방향키 실시간 미리보기">
          <i class="cpd-ear-l"></i>
          <i class="cpd-ear-r"></i>
          <i class="cpd-sp tl">✦</i><i class="cpd-sp tr">✦</i><i class="cpd-sp bl">✦</i><i class="cpd-sp br">✦</i>
          <span class="cpd-knob" id="slCpKnobDemo">🐾</span>
        </div>
      </div>

      <div class="sl-ai-theme-box" id="slAiThemeBox">
        <div class="sl-ai-head">
          <strong>🤖 Gemini AI로 캐릭터 · 방향키 · 테마 통합 만들기</strong>
          <span class="sl-ai-quota-pill" id="slAiQuotaPill">내장 조합형 AI</span>
        </div>
        <details class="sl-gemini-key-details" id="slGeminiKeyDetails">
          <summary id="slGeminiKeySummary">🔑 Gemini API 연결 설정 (gemini-4-hydrogen · 선택 입력)</summary>
          <div class="sl-gemini-key-row">
            <input type="password" id="slGeminiKeyInput" placeholder="Google AI Studio GEMINI_API_KEY 붙여넣기 (미입력 시 내장 조합형 AI 동작)" autocomplete="off">
            <button type="button" class="sl-mini-btn accent" id="slGeminiKeySaveBtn">키 저장</button>
            <button type="button" class="sl-mini-btn" id="slGeminiKeyClearBtn">초기화</button>
          </div>
        </details>
        <div class="sl-ai-scope-row" id="slAiScopeRow" role="group" aria-label="AI 자동 생성 대상">
          <button type="button" class="sl-ai-scope-chip is-selected" data-ai-scope="all">✨ 통합 생성 (캐릭터+방향키+테마)</button>
          <button type="button" class="sl-ai-scope-chip" data-ai-scope="theme">🎨 UI 테마만</button>
          <button type="button" class="sl-ai-scope-chip" data-ai-scope="pad">🕹️ 방향키만</button>
          <button type="button" class="sl-ai-scope-chip" data-ai-scope="character">🧑 캐릭터만</button>
        </div>
        <textarea
          id="slAiThemePrompt"
          class="sl-ai-prompt"
          maxlength="260"
          placeholder="캐릭터 의상·무늬·헤어·날개/목도리, 방향키 모양, UI 테마 분위기를 한 문장으로 적어보세요!"
        ></textarea>
        <div class="sl-ai-samples" id="slAiSamples">
          <button type="button" class="sl-ai-sample-chip" data-ai-sample="민트 케이블 니트에 청바지 입고 별빛 천사 링과 천사 날개 단 금발 포니테일 캐릭터, 토끼 귀 민트 별빛 방향키, 청량한 민트 오로라 유리 테마로 한 번에 꾸며줘" data-ai-sample-scope="all">🪽 민트 니트·천사 날개 풀세트</button>
          <button type="button" class="sl-ai-sample-chip" data-ai-sample="벚꽃 핑크 체크 코트에 아이보리 바지 입고 포근한 목도리와 안경·베레모 쓴 은발 단발 캐릭터, 고양이 귀 분홍 방향키, 봄날 딸기우유 테마로 꾸며줘" data-ai-sample-scope="all">🧣 벚꽃 체크·목도리·안경 풀세트</button>
          <button type="button" class="sl-ai-sample-chip" data-ai-sample="네이비 별무늬 스웨터에 별빛 망토와 황금 왕관 쓴 흑발 캐릭터, 강아지 귀 네이비 골드 방향키, 밤하늘 미드나잇 유리 테마로 꾸며줘" data-ai-sample-scope="all">👑 로열 네이비 망토·왕관 풀세트</button>
          <button type="button" class="sl-ai-sample-chip" data-ai-sample="코랄 스트라이프 니트에 연청바지 입고 미니 배낭 멘 갈색 양갈래 캐릭터, 강아지 귀 코랄 하트 방향키, 따뜻한 노을빛 피치 테마로 꾸며줘" data-ai-sample-scope="all">🎒 노을 스트라이프·배낭 풀세트</button>
        </div>
        <div class="sl-ai-actions">
          <div class="sl-ai-photo-controls">
            <label class="sl-mini-btn sl-upload-label">
              📸 아이 사진 분석 첨부
              <input type="file" id="slAiPhotoInput" accept="image/jpeg,image/png,image/webp" hidden>
            </label>
            <img id="slAiPhotoThumb" class="sl-ai-photo-thumb" alt="첨부한 아이 사진" hidden>
            <label class="sl-ai-use-photo-check" id="slAiUsePhotoWrap" hidden>
              <input type="checkbox" id="slAiUsePhotoInPad" checked>
              <span>방향키 가운데 넣기</span>
            </label>
            <button type="button" class="sl-mini-btn" id="slAiPhotoClear" hidden>✕</button>
          </div>
          <button type="button" class="sl-ai-gen-btn" id="slAiGenerateBtn">✨ AI로 자동 생성</button>
        </div>
        <div class="sl-ai-build-stage" id="slAiBuildStage" hidden aria-live="polite">
          <div class="sl-ai-build-top">
            <span class="sl-ai-build-status">
              <i class="sl-ai-build-spark" aria-hidden="true">✦</i>
              <strong id="slAiBuildTitle">만들어지는 중…</strong>
            </span>
            <span class="sl-ai-build-pct" id="slAiBuildPct">0%</span>
          </div>
          <div class="sl-ai-build-track" aria-hidden="true">
            <span class="sl-ai-build-fill" id="slAiBuildFill"></span>
          </div>
          <div class="sl-ai-build-scene" id="slAiBuildScene">
            <div class="sl-ai-build-card is-waiting" id="slAiCardTheme">
              <div class="sl-ai-card-head"><span>🎨 UI 테마</span><em class="sl-ai-card-state">대기 중</em></div>
              <div class="sl-ai-mini-hud">
                <span class="sl-cp-hud-brand">✦ 별빛 숲</span>
                <span class="sl-cp-hud-accent">함께하기</span>
              </div>
              <div class="sl-ai-swatches">
                <i class="sw sw-bg"></i><i class="sw sw-acc"></i><i class="sw sw-bd"></i><i class="sw sw-tx"></i>
              </div>
            </div>
            <div class="sl-ai-build-card is-waiting" id="slAiCardPad">
              <div class="sl-ai-card-head"><span>🕹️ 방향키</span><em class="sl-ai-card-state">대기 중</em></div>
              <div class="sl-ai-mini-pad-wrap">
                <div class="sl-cp-pad-demo sl-ai-pad-mini" id="slAiMiniPad" data-shape="rabbit" data-sparkle="on">
                  <i class="cpd-ear-l"></i><i class="cpd-ear-r"></i>
                  <i class="cpd-sp tl">✦</i><i class="cpd-sp tr">✦</i><i class="cpd-sp bl">✦</i><i class="cpd-sp br">✦</i>
                  <span class="cpd-knob" id="slAiMiniKnob">🐾</span>
                </div>
              </div>
            </div>
            <div class="sl-ai-build-card is-waiting" id="slAiCardChar">
              <div class="sl-ai-card-head"><span>🧑 3D 캐릭터</span><em class="sl-ai-card-state">대기 중</em></div>
              <div class="sl-ai-mini-char-wrap">
                <div class="sl-cp-char-demo sl-ai-char-mini" id="slAiMiniChar" data-acc="none">
                  <i class="cpch-acc-l"></i><i class="cpch-acc-r"></i><i class="cpch-acc-top"></i>
                  <span class="cpch-head"><i class="cpch-hair"></i><i class="cpch-eye l"></i><i class="cpch-eye r"></i></span>
                  <span class="cpch-body"></span>
                  <span class="cpch-legs"><i class="cpch-leg"></i><i class="cpch-leg"></i></span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="sl-ai-result" id="slAiResultBanner" hidden></div>
        <div class="sl-ai-apply-cta-wrap" id="slAiApplyWrap" hidden>
          <button type="button" class="sl-ai-apply-now-btn" id="slAiApplyNowBtn">✅ 이 캐릭터 · 방향키 · 테마 즉시 적용하기</button>
        </div>
      </div>

      <div class="sl-custom-recipes">
        <span class="sl-custom-mini-label">빠른 추천 조합 불러오기</span>
        <div class="sl-recipe-row" id="slCustomRecipeRow"></div>
      </div>

      <div class="sl-custom-block">
        <div class="sl-theme-head">
          <strong>1. 전체 UI 테마 직접 꾸미기</strong>
          <span class="sl-pill-soft">실시간 반영</span>
        </div>
        <div class="sl-color-grid">
          <label class="sl-color-item"><span>배경 유리색</span><input type="color" id="slCustomUiBg"></label>
          <label class="sl-color-item"><span>글자 색상</span><input type="color" id="slCustomUiText"></label>
          <label class="sl-color-item"><span>테두리 색상</span><input type="color" id="slCustomUiBorder"></label>
          <label class="sl-color-item"><span>포인트 강조색</span><input type="color" id="slCustomUiAccent"></label>
        </div>
        <div class="sl-slider-grid">
          <label class="sl-slider-item">
            <span>유리 투명도 <strong id="slCustomOpacityVal">88%</strong></span>
            <input type="range" id="slCustomUiOpacity" min="55" max="96" step="1">
          </label>
          <label class="sl-slider-item">
            <span>모서리 둥글기 <strong id="slCustomRadiusVal">18px</strong></span>
            <input type="range" id="slCustomUiRadius" min="10" max="28" step="1">
          </label>
        </div>
      </div>

      <div class="sl-custom-block">
        <div class="sl-theme-head">
          <strong>2. 방향키(조이스틱) 직접 꾸미기</strong>
          <button type="button" class="sl-mini-btn sl-ai-inline-btn" id="slAiQuickPadBtn">🤖 AI로 방향키 추천</button>
        </div>
        <div class="sl-custom-sub-label">방향키 모양 · 귀 스타일</div>
        <div class="sl-chip-wrap" id="slCustomShapeRow"></div>

        <div class="sl-custom-sub-label">가운데 노브 아이콘 / 내 아이 사진 넣기</div>
        <div class="sl-chip-wrap" id="slCustomIconRow"></div>
        <div class="sl-custom-photo-row">
          <label class="sl-mini-btn accent sl-upload-label">
            🖼️ 내 아이 사진 방향키에 넣기
            <input type="file" id="slCustomPadPhotoInput" accept="image/jpeg,image/png,image/webp" hidden>
          </label>
          <button type="button" class="sl-mini-btn" id="slCustomPadPhotoClear" hidden>✕ 사진 지우기</button>
        </div>

        <div class="sl-color-grid">
          <label class="sl-color-item"><span>방향키 배경</span><input type="color" id="slCustomPadBg"></label>
          <label class="sl-color-item"><span>테두리·후광</span><input type="color" id="slCustomPadBorder"></label>
          <label class="sl-color-item"><span>가운데 노브</span><input type="color" id="slCustomPadKnob"></label>
          <label class="sl-color-item"><span>귀 색상</span><input type="color" id="slCustomPadEar"></label>
        </div>
        <div class="sl-slider-grid">
          <label class="sl-slider-item">
            <span>방향키 크기 <strong id="slCustomPadSizeVal">98px</strong></span>
            <input type="range" id="slCustomPadSize" min="84" max="116" step="2">
          </label>
          <label class="sl-theme-sync-row sl-sparkle-toggle">
            <input type="checkbox" id="slCustomPadSparkle">
            <span>네 모서리 별빛 반짝이(✦) 표시</span>
          </label>
        </div>
      </div>

      <div class="sl-custom-block" id="slCustomCharBlock">
        <div class="sl-theme-head">
          <strong>3. 내 3D 캐릭터(아바타) 직접 꾸미기</strong>
          <button type="button" class="sl-mini-btn sl-ai-inline-btn" id="slAiQuickCharBtn">🤖 AI로 캐릭터 추천</button>
        </div>
        <div class="sl-custom-sub-label">빠른 캐릭터 코디 프리셋</div>
        <div class="sl-recipe-row" id="slCustomCharPresetRow"></div>

        <div class="sl-custom-sub-label">3D 머리 액세서리 · 머리띠</div>
        <div class="sl-chip-wrap" id="slCustomCharAccRow"></div>

        <div class="sl-custom-sub-label">상의 원단 패턴 (니트 · 스트라이프 · 체크 · 별무늬)</div>
        <div class="sl-chip-wrap" id="slCustomPatternRow"></div>

        <div class="sl-custom-sub-label">헤어스타일 & 등·목 3D 코디 파츠</div>
        <div class="sl-chip-wrap" id="slCustomHairStyleRow"></div>
        <div class="sl-chip-wrap" id="slCustomExtraRow"></div>
        <label class="sl-theme-sync-row sl-sparkle-toggle">
          <input type="checkbox" id="slCustomCharGlasses">
          <span>👓 동그란 3D 안경 착용하기</span>
        </label>

        <div class="sl-color-grid sl-color-grid-3">
          <label class="sl-color-item"><span>상의 (옷)</span><input type="color" id="slCustomCharCloth"></label>
          <label class="sl-color-item"><span>하의 (바지)</span><input type="color" id="slCustomCharPants"></label>
          <label class="sl-color-item"><span>머리 색상</span><input type="color" id="slCustomCharHair"></label>
          <label class="sl-color-item"><span>피부 톤</span><input type="color" id="slCustomCharSkin"></label>
          <label class="sl-color-item"><span>신발 색상</span><input type="color" id="slCustomCharShoe"></label>
          <label class="sl-color-item"><span>액세서리 색</span><input type="color" id="slCustomCharAccColor"></label>
        </div>
        <div class="sl-custom-photo-row">
          <button type="button" class="sl-mini-btn" id="slResetCharBtn">↺ 기본 캐릭터 외형으로 복원</button>
        </div>
      </div>

      <div class="sl-custom-pass-box" id="slCustomPassBox">
        <div class="sl-pass-head">
          <div>
            <strong>✨ 나만의 UI 테마 · 방향키 · 캐릭터 저장</strong>
            <small id="slCustomPassDesc">무료 · 이 브라우저에 저장돼요</small>
          </div>
          <!-- (2026-12-12 대표 제안 6-2) 가격 · 범위가 정해지기 전까지 유료 문구(이용권 · 가격 · 결제 준비 중)는 보이지 않게 -->
          <span class="sl-pass-price" id="slCustomPassPrice" hidden></span>
        </div>
        <div class="sl-btn-row">
          <button type="button" class="sl-secondary" id="slCustomPreviewBtn">👀 무료 미리보기 적용</button>
          <button type="button" class="sl-primary" id="slCustomUnlockBtn">💾 이 브라우저에 저장</button>
        </div>
      </div>
    </div>
  `;
  document.body.append(dialog);

  const tabPreset = dialog.querySelector('#slTabPreset');
  const tabCustom = dialog.querySelector('#slTabCustom');
  const presetPane = dialog.querySelector('#slThemePresetPane');
  const customPane = dialog.querySelector('#slThemeCustomPane');

  const uiGrid = dialog.querySelector('#slUiThemeGrid');
  const padGrid = dialog.querySelector('#slPadStyleGrid');
  const syncCheck = dialog.querySelector('#slSyncPadCheck');
  const themeBadge = dialog.querySelector('#slCurrentThemeBadge');
  const padBadge = dialog.querySelector('#slCurrentPadBadge');

  // Custom Studio refs
  const cpPadDemo = dialog.querySelector('#slCpPadDemo');
  const cpKnobDemo = dialog.querySelector('#slCpKnobDemo');
  const cpCharDemo = dialog.querySelector('#slCpCharDemo');
  const liveChar3dCanvas = dialog.querySelector('#slLiveChar3dCanvas');
  const recipeRow = dialog.querySelector('#slCustomRecipeRow');
  const shapeRow = dialog.querySelector('#slCustomShapeRow');
  const iconRow = dialog.querySelector('#slCustomIconRow');
  const charPresetRow = dialog.querySelector('#slCustomCharPresetRow');
  const charAccRow = dialog.querySelector('#slCustomCharAccRow');
  const patternRow = dialog.querySelector('#slCustomPatternRow');
  const hairStyleRow = dialog.querySelector('#slCustomHairStyleRow');
  const extraRow = dialog.querySelector('#slCustomExtraRow');
  const inCharGlasses = dialog.querySelector('#slCustomCharGlasses');
  const inUiBg = dialog.querySelector('#slCustomUiBg');
  const inUiText = dialog.querySelector('#slCustomUiText');
  const inUiBorder = dialog.querySelector('#slCustomUiBorder');
  const inUiAccent = dialog.querySelector('#slCustomUiAccent');
  const inUiOpacity = dialog.querySelector('#slCustomUiOpacity');
  const inUiRadius = dialog.querySelector('#slCustomUiRadius');
  const inPadBg = dialog.querySelector('#slCustomPadBg');
  const inPadBorder = dialog.querySelector('#slCustomPadBorder');
  const inPadKnob = dialog.querySelector('#slCustomPadKnob');
  const inPadEar = dialog.querySelector('#slCustomPadEar');
  const inPadSize = dialog.querySelector('#slCustomPadSize');
  const inPadSparkle = dialog.querySelector('#slCustomPadSparkle');
  const inCharCloth = dialog.querySelector('#slCustomCharCloth');
  const inCharPants = dialog.querySelector('#slCustomCharPants');
  const inCharHair = dialog.querySelector('#slCustomCharHair');
  const inCharSkin = dialog.querySelector('#slCustomCharSkin');
  const inCharShoe = dialog.querySelector('#slCustomCharShoe');
  const inCharAccColor = dialog.querySelector('#slCustomCharAccColor');
  const resetCharBtn = dialog.querySelector('#slResetCharBtn');
  const aiQuickPadBtn = dialog.querySelector('#slAiQuickPadBtn');
  const aiQuickCharBtn = dialog.querySelector('#slAiQuickCharBtn');
  const photoInput = dialog.querySelector('#slCustomPadPhotoInput');
  const photoClearBtn = dialog.querySelector('#slCustomPadPhotoClear');
  const passDesc = dialog.querySelector('#slCustomPassDesc');
  const passPrice = dialog.querySelector('#slCustomPassPrice');
  const unlockBtn = dialog.querySelector('#slCustomUnlockBtn');

  // AI Theme Generator refs & state
  const aiClientId = getAiClientId();
  const aiQuotaPill = dialog.querySelector('#slAiQuotaPill');
  const aiPromptInput = dialog.querySelector('#slAiThemePrompt');
  const aiPhotoInput = dialog.querySelector('#slAiPhotoInput');
  const aiPhotoThumb = dialog.querySelector('#slAiPhotoThumb');
  const aiUsePhotoWrap = dialog.querySelector('#slAiUsePhotoWrap');
  const aiUsePhotoCheck = dialog.querySelector('#slAiUsePhotoInPad');
  const aiPhotoClearBtn = dialog.querySelector('#slAiPhotoClear');
  const aiGenerateBtn = dialog.querySelector('#slAiGenerateBtn');
  const aiResultBanner = dialog.querySelector('#slAiResultBanner');
  const aiApplyWrap = dialog.querySelector('#slAiApplyWrap');
  const aiApplyNowBtn = dialog.querySelector('#slAiApplyNowBtn');
  const geminiKeyInput = dialog.querySelector('#slGeminiKeyInput');
  const geminiKeySaveBtn = dialog.querySelector('#slGeminiKeySaveBtn');
  const geminiKeyClearBtn = dialog.querySelector('#slGeminiKeyClearBtn');
  // 본섭(petstarway.com)에서는 손님에게 Gemini API 키를 받지 않음(회사 정책: 브라우저 키 거부 · 내부 기술 이름 노출 방지) → 키 입력 칸을 숨기고, 예전에 저장된 키도 지움. 미리보기 · 로컬은 그대로
  if (/(^|\.)petstarway\.com$/.test(location.hostname)) { dialog.querySelector('#slGeminiKeyDetails')?.setAttribute('hidden', ''); try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch {} }
  const geminiKeySummary = dialog.querySelector('#slGeminiKeySummary');

  // ===== 모달 상단 실제 3D 캐릭터 회전 뷰포트 초기화 =====
  function ensureLiveChar3d() {
    if (previewChar3d || !liveChar3dCanvas) return;
    try {
      const r3d = new T.WebGLRenderer({ canvas: liveChar3dCanvas, antialias: true, alpha: true });
      r3d.setPixelRatio(Math.min(window.devicePixelRatio || 2, 2));
      r3d.outputColorSpace = T.SRGBColorSpace;
      r3d.setSize(118, 128, false);
      const sc = new T.Scene();
      sc.add(new T.HemisphereLight(0xfff6e8, 0x3b4870, 1.35));
      const dl = new T.DirectionalLight(0xffe8c8, 1.15);
      dl.position.set(1.4, 2.4, 2.2);
      sc.add(dl);
      const cam = new T.PerspectiveCamera(36, 118 / 128, 0.1, 20);
      cam.position.set(0, 0.98, 2.75);
      cam.lookAt(0, 0.88, 0);
      const actor = createCharacter(prefs.custom.charCloth || '#8d9b80');
      actor.attachAccessories?.();
      actor.applyAppearance?.(buildAppearancePayload(prefs.custom));
      sc.add(actor.g);

      let yaw = 0.25;
      let dragging = false;
      let lastX = 0;
      let rafId = null;

      const renderOnce = () => {
        actor.g.rotation.y = yaw;
        r3d.render(sc, cam);
      };
      const loop = (now) => {
        if (!dialog.open || activeTab !== 'custom') {
          rafId = null;
          return;
        }
        if (!dragging) yaw += 0.011;
        actor.update(0.016, 0.35, now * 0.003, now * 0.001);
        renderOnce();
        rafId = requestAnimationFrame(loop);
      };
      const startLoop = () => {
        if (!rafId) rafId = requestAnimationFrame(loop);
      };

      liveChar3dCanvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        liveChar3dCanvas.setPointerCapture(e.pointerId);
      });
      liveChar3dCanvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        yaw += (e.clientX - lastX) * 0.018;
        lastX = e.clientX;
        renderOnce();
      });
      const stopDrag = () => { dragging = false; };
      liveChar3dCanvas.addEventListener('pointerup', stopDrag);
      liveChar3dCanvas.addEventListener('pointercancel', stopDrag);

      previewChar3d = { actor, renderOnce, startLoop };
      renderOnce();
    } catch {}
  }

  function loadStoredGeminiKey() {
    try { return localStorage.getItem(GEMINI_KEY_STORAGE) || ''; } catch { return ''; }
  }
  function syncGeminiKeyUi() {
    const k = loadStoredGeminiKey();
    if (geminiKeyInput && !geminiKeyInput.value && k) geminiKeyInput.value = k;
    const hasKey = Boolean(k || aiQuota.geminiServerConfigured);
    if (geminiKeySummary) {
      geminiKeySummary.textContent = hasKey
        ? '🔑 Gemini API 연결됨 ✓ (gemini-4-hydrogen 실시간 구조화 생성 활성)'
        : '🔑 Gemini API 연결 설정 (gemini-4-hydrogen · 키 입력 시 실시간 연동 / 기본 내장 엔진 활성)';
    }
  }
  geminiKeySaveBtn?.addEventListener('click', () => {
    const val = (geminiKeyInput.value || '').trim();
    try {
      if (val) localStorage.setItem(GEMINI_KEY_STORAGE, val);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch {}
    syncGeminiKeyUi();
    notify(val ? '🔑 Gemini API 키가 브라우저에 저장되어 gemini-4-hydrogen 실시간 생성이 활성화되었어요!' : 'Gemini API 키를 비웠어요.');
  });
  geminiKeyClearBtn?.addEventListener('click', () => {
    if (geminiKeyInput) geminiKeyInput.value = '';
    try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch {}
    syncGeminiKeyUi();
    notify('Gemini API 키를 초기화했어요.');
  });
  const aiBuildStage = dialog.querySelector('#slAiBuildStage');
  const aiBuildTitle = dialog.querySelector('#slAiBuildTitle');
  const aiBuildPct = dialog.querySelector('#slAiBuildPct');
  const aiBuildFill = dialog.querySelector('#slAiBuildFill');
  const aiCardTheme = dialog.querySelector('#slAiCardTheme');
  const aiCardPad = dialog.querySelector('#slAiCardPad');
  const aiCardChar = dialog.querySelector('#slAiCardChar');
  const aiMiniPad = dialog.querySelector('#slAiMiniPad');
  const aiMiniKnob = dialog.querySelector('#slAiMiniKnob');
  const aiMiniChar = dialog.querySelector('#slAiMiniChar');

  const waitMs = (ms) => new Promise((r) => setTimeout(r, ms));
  let aiBuildEpoch = 0;

  function setBuildCardState(card, stateClass, labelText) {
    card.classList.remove('is-waiting', 'is-crafting', 'is-done', 'is-skipped');
    card.classList.add(stateClass);
    const em = card.querySelector('.sl-ai-card-state');
    if (em) em.textContent = labelText;
  }

  function syncAiBuildMiniPreviews() {
    const c = prefs.custom;
    aiMiniPad.dataset.shape = c.padShape;
    aiMiniPad.dataset.sparkle = c.padSparkle ? 'on' : 'off';
    aiMiniKnob.replaceChildren();
    if (c.padPhotoDataUrl) {
      const img = document.createElement('img');
      img.src = c.padPhotoDataUrl;
      img.alt = 'AI 방향키 미리보기';
      img.className = 'sl-pad-custom-photo';
      aiMiniKnob.append(img);
    } else {
      aiMiniKnob.textContent = c.padIcon === 'paw' ? '🐾' : c.padIcon;
    }
    aiMiniChar.dataset.acc = c.charAccessory || 'none';
  }

  function setBuildProgress(pct, title) {
    const safePct = Math.max(0, Math.min(100, Math.round(pct)));
    aiBuildPct.textContent = `${safePct}%`;
    aiBuildFill.style.width = `${safePct}%`;
    aiBuildTitle.textContent = title;
  }

  let aiScope = 'all';
  let aiQuota = { used: 0, limit: prefs.customPassUnlocked ? 10 : 3, remaining: prefs.customPassUnlocked ? 10 : 3, passUnlocked: prefs.customPassUnlocked };
  let aiAttachedPhotoUrl = '';
  let aiAttachedPalette = null;

  function setAiScope(nextScope) {
    aiScope = ['all', 'theme', 'pad', 'character'].includes(nextScope) ? nextScope : 'all';
    dialog.querySelectorAll('[data-ai-scope]').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.aiScope === aiScope);
    });
    const labels = {
      all: '✨ AI로 전체 자동 생성',
      theme: '✨ AI로 테마만 생성',
      pad: '✨ AI로 방향키만 생성',
      character: '✨ AI로 캐릭터만 생성',
    };
    if (!aiGenerateBtn.disabled || aiQuota.remaining > 0) {
      aiGenerateBtn.textContent = labels[aiScope] || '✨ AI로 자동 생성';
    }
  }

  dialog.querySelectorAll('[data-ai-scope]').forEach((btn) => {
    btn.addEventListener('click', () => setAiScope(btn.dataset.aiScope));
  });

  function jumpToAiWithScope(targetScope, fallbackPrompt) {
    setAiScope(targetScope);
    if (!aiPromptInput.value.trim() && fallbackPrompt) {
      aiPromptInput.value = fallbackPrompt;
    }
    dialog.querySelector('#slAiThemeBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    aiPromptInput.focus();
  }
  aiQuickPadBtn.addEventListener('click', () =>
    jumpToAiWithScope('pad', '포근한 파스텔 별빛 감성의 토끼 귀 방향키로 만들어줘')
  );
  aiQuickCharBtn.addEventListener('click', () =>
    jumpToAiWithScope('character', '민트 니트에 청바지 입고 별빛 천사 링 쓴 캐릭터로 꾸며줘')
  );

  function renderAiQuota() {
    const hasGem = Boolean(loadStoredGeminiKey() || aiQuota.geminiServerConfigured);
    aiQuotaPill.textContent = hasGem
      ? `✦ Gemini 4 Hydrogen · ${aiQuota.remaining}회`
      : `✦ AI 커스텀 · ${aiQuota.remaining}회`;
    aiQuotaPill.classList.toggle('is-empty', false);
    aiGenerateBtn.disabled = false;
    syncGeminiKeyUi();
  }

  async function syncAiQuotaFromServer() {
    const host = String(location.hostname || '');
    const hasLocalDb = window.__petstarwayGhPagesBackend === true || host === '127.0.0.1' || host === 'localhost';
    if (!hasLocalDb) return;
    try {
      const res = await fetch(`/__localdb/ai/theme-quota?clientId=${encodeURIComponent(aiClientId)}`, { cache: 'no-store' });
      if (res.ok) {
        const d = await res.json();
        aiQuota = { ...aiQuota, ...d };
        if (d.passUnlocked && !prefs.customPassUnlocked) {
          prefs.customPassUnlocked = true;
          savePrefs(prefs);
        }
        renderAiQuota();
      }
    } catch {}
  }

  dialog.querySelectorAll('[data-ai-sample]').forEach((chip) => {
    chip.addEventListener('click', () => {
      aiPromptInput.value = chip.dataset.aiSample || '';
      if (chip.dataset.aiSampleScope) setAiScope(chip.dataset.aiSampleScope);
      aiPromptInput.focus();
    });
  });

  aiPhotoInput.addEventListener('change', async () => {
    const file = aiPhotoInput.files?.[0];
    if (!file) return;
    try {
      const circleUrl = await cropImageFileToCircleDataUrl(file, 160);
      aiAttachedPhotoUrl = circleUrl;
      aiAttachedPalette = await extractPhotoPaletteFromDataUrl(circleUrl);
      aiPhotoThumb.src = circleUrl;
      aiPhotoThumb.hidden = false;
      aiUsePhotoWrap.hidden = false;
      aiPhotoClearBtn.hidden = false;
      notify('📸 아이 사진 색감을 추출했어요! [✨ AI로 자동 생성]을 눌러보세요.');
    } catch (err) {
      notify(err.message || '사진을 불러오지 못했어요.');
    }
    aiPhotoInput.value = '';
  });

  aiPhotoClearBtn.addEventListener('click', () => {
    aiAttachedPhotoUrl = '';
    aiAttachedPalette = null;
    aiPhotoThumb.hidden = true;
    aiUsePhotoWrap.hidden = true;
    aiPhotoClearBtn.hidden = true;
  });

  aiGenerateBtn.addEventListener('click', async () => {
    const prompt = aiPromptInput.value.trim();
    if (!prompt && !aiAttachedPalette) {
      aiResultBanner.hidden = false;
      aiResultBanner.className = 'sl-ai-result is-error';
      aiResultBanner.textContent = '원하는 분위기 문구를 입력하거나 위 예시 칩·아이 사진을 선택해 주세요.';
      return;
    }
    const buildRun = ++aiBuildEpoch;
    aiGenerateBtn.disabled = true;
    aiGenerateBtn.textContent = '✨ Gemini AI 생성 중…';
    aiResultBanner.hidden = true;
    aiApplyWrap.hidden = true;

    // 1) 명령어 입력 직후 아래에 "만들어지는 중…" 실시간 제작 장면 오픈
    const wantTheme = aiScope === 'all' || aiScope === 'theme';
    const wantPad = aiScope === 'all' || aiScope === 'pad';
    const wantChar = aiScope === 'all' || aiScope === 'character';

    syncAiBuildMiniPreviews();
    aiBuildStage.hidden = false;
    aiBuildStage.classList.remove('is-complete');
    aiBuildStage.classList.add('is-building');
    setBuildCardState(aiCardTheme, wantTheme ? 'is-crafting' : 'is-skipped', wantTheme ? '분석 중…' : '기존 유지');
    setBuildCardState(aiCardPad, wantPad ? 'is-waiting' : 'is-skipped', wantPad ? '대기 중' : '기존 유지');
    setBuildCardState(aiCardChar, wantChar ? 'is-waiting' : 'is-skipped', wantChar ? '대기 중' : '기존 유지');
    setBuildProgress(16, '만들어지는 중… 명령어 감성과 색감을 분석하고 있어요');

    try {
      const [res] = await Promise.all([
        fetch('/__localdb/ai/generate-theme', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientId: aiClientId,
            prompt,
            scope: aiScope,
            photoPalette: aiAttachedPalette,
            photoBase64: aiAttachedPhotoUrl || undefined,
            geminiApiKey: loadStoredGeminiKey() || undefined,
            passUnlocked: prefs.customPassUnlocked,
          }),
        }),
        waitMs(420),
      ]);
      if (buildRun !== aiBuildEpoch) return;
      const data = await res.json();
      if (data.quota) {
        aiQuota = { ...aiQuota, ...data.quota };
        renderAiQuota();
      }
      if (!res.ok || !data.ok) {
        aiBuildStage.hidden = true;
        aiBuildStage.classList.remove('is-building');
        aiResultBanner.hidden = false;
        aiResultBanner.className = 'sl-ai-result is-error';
        aiResultBanner.textContent = data.error || 'AI 생성에 실패했어요. 다시 시도해 주세요.';
        return;
      }

      const appliedScope = data.scope || aiScope;
      const g = data.custom || {};
      const applyThemeFields = () => {
        for (const k of ['uiBg', 'uiText', 'uiBorder', 'uiAccent', 'uiOpacity', 'uiRadius']) {
          if (g[k] !== undefined) prefs.custom[k] = g[k];
        }
        prefs.uiTheme = 'custom';
      };
      const applyPadFields = () => {
        for (const k of ['padShape', 'padBg', 'padBorder', 'padKnob', 'padEar', 'padSize', 'padSparkle', 'padIcon']) {
          if (g[k] !== undefined) prefs.custom[k] = g[k];
        }
        if (aiAttachedPhotoUrl && aiUsePhotoCheck.checked) {
          prefs.custom.padPhotoDataUrl = aiAttachedPhotoUrl;
        } else {
          prefs.custom.padPhotoDataUrl = '';
        }
        prefs.padStyle = 'custom';
      };
      let lastGeneratedThemeName = data.themeName || 'AI 맞춤 스타일';
      const applyCharFields = () => {
        for (const k of [
          'charCloth',
          'charClothPattern',
          'charPants',
          'charPantsPattern',
          'charHair',
          'charHairStyle',
          'charGender',
          'charSkin',
          'charShoe',
          'charAccessory',
          'charAccessoryColor',
          'charExtra',
          'charExtraColor',
          'charGlasses',
        ]) {
          if (g[k] !== undefined) prefs.custom[k] = g[k];
        }
      };

      // 2) 요소별로 "만들어지는 중…" 장면이 차례로 조립·반영되는 단계별 연출
      const doTheme = appliedScope === 'all' || appliedScope === 'theme';
      const doPad = appliedScope === 'all' || appliedScope === 'pad';
      const doChar = appliedScope === 'all' || appliedScope === 'character';

      if (doTheme) {
        setBuildCardState(aiCardTheme, 'is-crafting', '만들어지는 중…');
        setBuildProgress(doPad || doChar ? 42 : 68, '만들어지는 중… UI 테마 유리색과 포인트를 조합하고 있어요');
        await waitMs(480);
        if (buildRun !== aiBuildEpoch) return;
        applyThemeFields();
        applyPrefs({ persist: false });
        renderCustomStudio();
        syncAiBuildMiniPreviews();
        setBuildCardState(aiCardTheme, 'is-done', '✓ 완성');
      }

      if (doPad) {
        setBuildCardState(aiCardPad, 'is-crafting', '만들어지는 중…');
        setBuildProgress(doChar ? 72 : 82, '만들어지는 중… 맞춤 방향키 모양·귀·아이콘을 빚고 있어요');
        await waitMs(480);
        if (buildRun !== aiBuildEpoch) return;
        applyPadFields();
        applyPrefs({ persist: false });
        renderCustomStudio();
        syncAiBuildMiniPreviews();
        setBuildCardState(aiCardPad, 'is-done', '✓ 완성');
      }

      if (doChar) {
        setBuildCardState(aiCardChar, 'is-crafting', '만들어지는 중…');
        setBuildProgress(92, '만들어지는 중… 3D 캐릭터 의상과 머리띠를 입히고 있어요');
        await waitMs(480);
        if (buildRun !== aiBuildEpoch) return;
        applyCharFields();
        applyPrefs({ persist: false });
        renderCustomStudio();
        syncAiBuildMiniPreviews();
        setBuildCardState(aiCardChar, 'is-done', '✓ 완성');
      }

      // 3) 실시간 3D 뷰포트 & 인게임 미리보기 즉시 반영 + [즉시 적용하기] 버튼 활성화!
      applyPrefs({ persist: true });
      renderCustomStudio();
      syncAiBuildMiniPreviews();
      previewChar3d?.startLoop?.();
      aiBuildStage.classList.remove('is-building');
      aiBuildStage.classList.add('is-complete');
      setBuildProgress(100, `완성! "${lastGeneratedThemeName}" 스타일이 만들어졌어요`);

      const engineTag =
        String(data.engine || '').startsWith('google-gemini')
          ? `Google Gemini (${data.engine.replace('google-', '')})`
          : '내장 조합형 AI 엔진';
      aiResultBanner.hidden = false;
      aiResultBanner.className = 'sl-ai-result';
      aiResultBanner.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = `🤖 ${engineTag} · "${lastGeneratedThemeName}"`;
      const desc = document.createElement('span');
      desc.textContent = `${data.reason} 아래 [즉시 적용하기] 버튼을 누르면 정원 속 내 3D 캐릭터·방향키·테마에 바로 반영됩니다!`;
      aiResultBanner.append(strong, desc);
      aiApplyNowBtn.dataset.themeTitle = lastGeneratedThemeName;
      aiApplyWrap.hidden = false;
      notify(`✨ "${lastGeneratedThemeName}" 생성 완료! [즉시 적용하기]를 눌러 정원 화면에서 확인해보세요.`);
    } catch {
      aiBuildStage.hidden = true;
      aiBuildStage.classList.remove('is-building');
      aiResultBanner.hidden = false;
      aiResultBanner.className = 'sl-ai-result is-error';
      aiResultBanner.textContent = 'AI 서버와 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
    } finally {
      setAiScope(aiScope);
      renderAiQuota();
    }
  });

  aiApplyNowBtn?.addEventListener('click', () => {
    const title = aiApplyNowBtn.dataset.themeTitle || 'AI 맞춤 스타일';
    if (aiScope === 'all' || aiScope === 'theme') prefs.uiTheme = 'custom';
    if (aiScope === 'all' || aiScope === 'pad') prefs.padStyle = 'custom';
    applyPrefs({ persist: true });
    dialog.close();
    requestAnimationFrame(() => renderNow?.());
    notify(`✅ "${title}" 3D 캐릭터 · 방향키 · UI 테마가 정원에 즉시 적용되었어요! ✨`);
  });

  function syncTabs() {
    const isCustom = activeTab === 'custom';
    tabPreset.classList.toggle('is-selected', !isCustom);
    tabCustom.classList.toggle('is-selected', isCustom);
    presetPane.hidden = isCustom;
    customPane.hidden = !isCustom;
    if (isCustom) {
      ensureLiveChar3d();
      previewChar3d?.actor?.applyAppearance?.(buildAppearancePayload(prefs.custom));
      previewChar3d?.startLoop?.();
    }
  }

  function renderCustomStudio() {
    const c = prefs.custom;
    inUiBg.value = c.uiBg;
    inUiText.value = c.uiText;
    inUiBorder.value = c.uiBorder;
    inUiAccent.value = c.uiAccent;
    inUiOpacity.value = String(c.uiOpacity);
    inUiRadius.value = String(c.uiRadius);
    dialog.querySelector('#slCustomOpacityVal').textContent = `${c.uiOpacity}%`;
    dialog.querySelector('#slCustomRadiusVal').textContent = `${c.uiRadius}px`;

    inPadBg.value = c.padBg;
    inPadBorder.value = c.padBorder;
    inPadKnob.value = c.padKnob;
    inPadEar.value = c.padEar;
    inPadSize.value = String(c.padSize);
    inPadSparkle.checked = Boolean(c.padSparkle);
    dialog.querySelector('#slCustomPadSizeVal').textContent = `${c.padSize}px`;
    photoClearBtn.hidden = !c.padPhotoDataUrl;

    // 스튜디오 내부 실시간 미니 캐릭터 & 조이스틱 프리뷰 동기화
    cpCharDemo.dataset.acc = c.charAccessory || 'none';
    inCharCloth.value = c.charCloth || '#8d9b80';
    inCharPants.value = c.charPants || '#d1c6b1';
    inCharHair.value = c.charHair || '#493c33';
    inCharSkin.value = c.charSkin || '#e4c5a5';
    inCharShoe.value = c.charShoe || '#eee7d7';
    inCharAccColor.value = c.charAccessoryColor || '#f4a8cf';

    cpPadDemo.dataset.shape = c.padShape;
    cpPadDemo.dataset.sparkle = c.padSparkle ? 'on' : 'off';
    cpKnobDemo.replaceChildren();
    if (c.padPhotoDataUrl) {
      const img = document.createElement('img');
      img.src = c.padPhotoDataUrl;
      img.alt = '내 아이 사진 미리보기';
      img.className = 'sl-pad-custom-photo';
      cpKnobDemo.append(img);
    } else {
      cpKnobDemo.textContent = c.padIcon === 'paw' ? '🐾' : c.padIcon;
    }

    // 추천 조합 칩
    recipeRow.replaceChildren();
    for (const r of CUSTOM_STARTER_RECIPES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sl-mini-btn';
      b.textContent = r.name;
      b.addEventListener('click', () => {
        Object.assign(prefs.custom, r);
        prefs.uiTheme = 'custom';
        prefs.padStyle = 'custom';
        applyPrefs({ persist: prefs.customPassUnlocked });
        renderCustomStudio();
      });
      recipeRow.append(b);
    }

    // 방향키 모양 칩
    shapeRow.replaceChildren();
    for (const s of CUSTOM_PAD_SHAPES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${c.padShape === s.id ? ' is-selected' : ''}`;
      b.dataset.customShape = s.id;
      b.textContent = s.label;
      b.addEventListener('click', () => {
        prefs.custom.padShape = s.id;
        prefs.padStyle = 'custom';
        applyPrefs({ persist: prefs.customPassUnlocked });
        renderCustomStudio();
      });
      shapeRow.append(b);
    }

    // 가운데 아이콘 칩
    iconRow.replaceChildren();
    for (const ic of CUSTOM_CENTER_ICONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${!c.padPhotoDataUrl && c.padIcon === ic.id ? ' is-selected' : ''}`;
      b.dataset.customIcon = ic.id;
      b.textContent = ic.label;
      b.addEventListener('click', () => {
        prefs.custom.padPhotoDataUrl = '';
        prefs.custom.padIcon = ic.id;
        prefs.padStyle = 'custom';
        applyPrefs({ persist: prefs.customPassUnlocked });
        renderCustomStudio();
      });
      iconRow.append(b);
    }

    // 캐릭터 코디 프리셋 칩
    charPresetRow.replaceChildren();
    for (const cp of CUSTOM_CHAR_PRESETS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sl-mini-btn';
      b.textContent = cp.name;
      b.addEventListener('click', () => {
        Object.assign(prefs.custom, cp);
        applyPrefs({ persist: prefs.customPassUnlocked });
        renderCustomStudio();
      });
      charPresetRow.append(b);
    }

    // 3D 머리 액세서리 칩
    charAccRow.replaceChildren();
    for (const acc of CUSTOM_CHAR_ACCESSORIES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${(c.charAccessory || 'none') === acc.id ? ' is-selected' : ''}`;
      b.dataset.charAcc = acc.id;
      b.textContent = acc.label;
      b.addEventListener('click', () => {
        prefs.custom.charAccessory = acc.id;
        applyPrefs({ persist: true });
        renderCustomStudio();
      });
      charAccRow.append(b);
    }

    // 상의 원단 패턴 칩
    patternRow?.replaceChildren();
    for (const pt of CUSTOM_CLOTH_PATTERNS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${(c.charClothPattern || 'solid') === pt.id ? ' is-selected' : ''}`;
      b.textContent = pt.label;
      b.addEventListener('click', () => {
        prefs.custom.charClothPattern = pt.id;
        applyPrefs({ persist: true });
        renderCustomStudio();
      });
      patternRow?.append(b);
    }

    // 헤어스타일 칩
    hairStyleRow?.replaceChildren();
    for (const hs of CUSTOM_HAIR_STYLES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${(c.charHairStyle || 'default') === hs.id ? ' is-selected' : ''}`;
      b.textContent = hs.label;
      b.addEventListener('click', () => {
        prefs.custom.charHairStyle = hs.id;
        applyPrefs({ persist: true });
        renderCustomStudio();
      });
      hairStyleRow?.append(b);
    }

    // 등·목 3D 코디 파츠 칩
    extraRow?.replaceChildren();
    for (const ex of CUSTOM_EXTRA_PARTS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sl-custom-chip${(c.charExtra || 'none') === ex.id ? ' is-selected' : ''}`;
      b.textContent = ex.label;
      b.addEventListener('click', () => {
        prefs.custom.charExtra = ex.id;
        applyPrefs({ persist: true });
        renderCustomStudio();
      });
      extraRow?.append(b);
    }

    if (inCharGlasses) inCharGlasses.checked = Boolean(c.charGlasses);
    previewChar3d?.actor?.applyAppearance?.(buildAppearancePayload(c));
    previewChar3d?.renderOnce?.();

    // USD 2.90 커스텀 이용권 상태 반영
    if (prefs.customPassUnlocked) {
      passPrice.textContent = '';
      passPrice.classList.add('is-owned');
      passDesc.textContent = '저장한 커스텀이 있어요. 바꾸면 이 브라우저에 다시 저장돼요.';
      unlockBtn.textContent = '💾 내 커스텀 저장';
    } else {
      passPrice.textContent = '';
      passPrice.classList.remove('is-owned');
      passDesc.textContent = '무료 · 이 브라우저에 저장돼요';
      unlockBtn.textContent = '💾 이 브라우저에 저장';
    }
  }

  function renderDialog() {
    syncTabs();
    const curTheme = prefs.uiTheme === 'custom'
      ? { emoji: '✨', name: '나만의 커스텀' }
      : UI_THEMES.find((t) => t.id === prefs.uiTheme) || UI_THEMES[0];
    const curPad = prefs.padStyle === 'custom'
      ? { emoji: '✨', name: '나만의 방향키' }
      : PAD_STYLES.find((p) => p.id === prefs.padStyle) || PAD_STYLES[0];
    themeBadge.textContent = `${curTheme.emoji} ${curTheme.name}`;
    padBadge.textContent = `${curPad.emoji} ${curPad.name}`;
    syncCheck.checked = Boolean(prefs.syncPadWithTheme);

    uiGrid.replaceChildren();
    for (const theme of UI_THEMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-theme-card${prefs.uiTheme === theme.id ? ' is-selected' : ''}`;
      btn.dataset.themeId = theme.id;
      btn.innerHTML = `
        <span class="sl-theme-swatch ${theme.swatchClass}" aria-hidden="true">
          <i class="sw-dot-a"></i><i class="sw-dot-b"></i><i class="sw-dot-c"></i>
        </span>
        <span class="sl-theme-meta">
          <strong>${theme.emoji} ${theme.name}</strong>
          <small>${theme.desc}</small>
        </span>
      `;
      btn.addEventListener('click', () => {
        prefs.uiTheme = theme.id;
        if (prefs.syncPadWithTheme && theme.recommendedPad) {
          prefs.padStyle = theme.recommendedPad;
        }
        applyPrefs();
        renderDialog();
      });
      uiGrid.append(btn);
    }

    padGrid.replaceChildren();
    for (const pad of PAD_STYLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-pad-card${prefs.padStyle === pad.id ? ' is-selected' : ''}`;
      btn.dataset.padId = pad.id;
      btn.innerHTML = `
        <span class="sl-pad-preview ${pad.previewClass}" aria-hidden="true">
          <i class="pp-ear-l"></i><i class="pp-ear-r"></i><i class="pp-core"></i>
        </span>
        <strong>${pad.emoji} ${pad.name}</strong>
        <small>${pad.desc}</small>
      `;
      btn.addEventListener('click', () => {
        prefs.padStyle = pad.id;
        applyPrefs();
        renderDialog();
      });
      padGrid.append(btn);
    }

    renderCustomStudio();
  }

  // 커스텀 입력 실시간 바인딩 (0ms 즉시 미리보기)
  function bindCustomInput(el, key, { isNumber = false, isCheckbox = false, target = 'both' } = {}) {
    el.addEventListener('input', () => {
      prefs.custom[key] = isCheckbox ? el.checked : isNumber ? Number(el.value) : el.value;
      if (target === 'ui' || target === 'both') prefs.uiTheme = 'custom';
      if (target === 'pad' || target === 'both') prefs.padStyle = 'custom';
      applyPrefs({ persist: prefs.customPassUnlocked });
      renderCustomStudio();
    });
  }
  bindCustomInput(inUiBg, 'uiBg', { target: 'ui' });
  bindCustomInput(inUiText, 'uiText', { target: 'ui' });
  bindCustomInput(inUiBorder, 'uiBorder', { target: 'ui' });
  bindCustomInput(inUiAccent, 'uiAccent', { target: 'ui' });
  bindCustomInput(inUiOpacity, 'uiOpacity', { isNumber: true, target: 'ui' });
  bindCustomInput(inUiRadius, 'uiRadius', { isNumber: true, target: 'ui' });
  bindCustomInput(inPadBg, 'padBg', { target: 'pad' });
  bindCustomInput(inPadBorder, 'padBorder', { target: 'pad' });
  bindCustomInput(inPadKnob, 'padKnob', { target: 'pad' });
  bindCustomInput(inPadEar, 'padEar', { target: 'pad' });
  bindCustomInput(inPadSize, 'padSize', { isNumber: true, target: 'pad' });
  bindCustomInput(inPadSparkle, 'padSparkle', { isCheckbox: true, target: 'pad' });
  bindCustomInput(inCharCloth, 'charCloth', { target: 'char' });
  bindCustomInput(inCharPants, 'charPants', { target: 'char' });
  bindCustomInput(inCharHair, 'charHair', { target: 'char' });
  bindCustomInput(inCharSkin, 'charSkin', { target: 'char' });
  bindCustomInput(inCharShoe, 'charShoe', { target: 'char' });
  bindCustomInput(inCharAccColor, 'charAccessoryColor', { target: 'char' });

  resetCharBtn.addEventListener('click', () => {
    Object.assign(prefs.custom, CUSTOM_CHAR_PRESETS[0]);
    applyPrefs({ persist: prefs.customPassUnlocked });
    renderCustomStudio();
    notify('🧑 기본 캐릭터 외형으로 복원했어요.');
  });

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await cropImageFileToCircleDataUrl(file, 160);
      prefs.custom.padPhotoDataUrl = dataUrl;
      prefs.padStyle = 'custom';
      applyPrefs({ persist: prefs.customPassUnlocked });
      renderCustomStudio();
      notify('🖼️ 내 아이 사진이 방향키 가운데에 쏙 들어갔어요!');
    } catch (err) {
      notify(err.message || '사진을 적용하지 못했어요.');
    }
    photoInput.value = '';
  });

  photoClearBtn.addEventListener('click', () => {
    prefs.custom.padPhotoDataUrl = '';
    applyPrefs({ persist: prefs.customPassUnlocked });
    renderCustomStudio();
  });

  tabPreset.addEventListener('click', () => {
    activeTab = 'preset';
    syncTabs();
  });
  tabCustom.addEventListener('click', () => {
    activeTab = 'custom';
    syncTabs();
    renderCustomStudio();
  });

  syncCheck.addEventListener('change', () => {
    prefs.syncPadWithTheme = syncCheck.checked;
    savePrefs(prefs);
  });

  dialog.querySelector('#slResetThemeBtn').addEventListener('click', () => {
    prefs.uiTheme = 'starlight';
    prefs.padStyle = 'puppy';
    prefs.syncPadWithTheme = true;
    applyPrefs();
    renderDialog();
    notify('✦ 기본 별빛 숲 테마와 강아지 발바닥 방향키로 복원했어요.');
  });

  dialog.querySelector('#slSaveThemeBtn').addEventListener('click', () => {
    const curTheme = UI_THEMES.find((t) => t.id === prefs.uiTheme) || UI_THEMES[0];
    const curPad = PAD_STYLES.find((p) => p.id === prefs.padStyle) || PAD_STYLES[0];
    dialog.close();
    notify(`🎨 '${curTheme.name}' 테마 · '${curPad.name}' 방향키가 적용되었어요.`);
  });

  inCharGlasses?.addEventListener('change', () => {
    prefs.custom.charGlasses = inCharGlasses.checked;
    applyPrefs({ persist: true });
    renderCustomStudio();
  });

  dialog.querySelector('#slCustomPreviewBtn').addEventListener('click', () => {
    prefs.uiTheme = 'custom';
    prefs.padStyle = 'custom';
    applyPrefs({ persist: true });
    dialog.close();
    requestAnimationFrame(() => renderNow?.());
    notify('✅ 나만의 커스텀 3D 캐릭터 · 방향키 · UI 테마가 즉시 적용되었어요!');
  });

  unlockBtn.addEventListener('click', async () => {
    prefs.uiTheme = 'custom';
    prefs.padStyle = 'custom';
    if (!prefs.customPassUnlocked) {
      prefs.customPassUnlocked = true;
      try {
        const res = await fetch('/__localdb/ai/unlock-pass', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId: aiClientId }),
        });
        if (res.ok) {
          const d = await res.json();
          if (d.quota) {
            aiQuota = { ...aiQuota, ...d.quota };
            renderAiQuota();
          }
        }
      } catch {}
      applyPrefs({ persist: true });
      renderCustomStudio();
      dialog.close();
      notify('💾 커스텀 테마·방향키를 이 브라우저에 저장했어요');
    } else {
      applyPrefs({ persist: true });
      dialog.close();
      notify('💾 커스텀 테마·방향키를 이 브라우저에 저장했어요');
    }
  });

  dialog.querySelector('[data-sl-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  function openThemePicker() {
    if (aiPromptInput && !aiPromptInput.value.trim()) {
      aiPromptInput.value = FEATURED_UNIFIED_PROMPT;
      setAiScope('all');
    }
    renderDialog();
    renderAiQuota();
    applyKoMapToTree(dialog, THEME_KO_MAP);
    void syncAiQuotaFromServer();
    if (!dialog.open) dialog.showModal();
    if (activeTab === 'custom') {
      ensureLiveChar3d();
      previewChar3d?.startLoop?.();
    }
  }

  triggerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openThemePicker();
  });

  window.addEventListener('petstarway-open-theme-picker', openThemePicker);
  window.addEventListener('petstarway-lang-change', () => {
    renderDialog();
    applyKoMapToTree(dialog, THEME_KO_MAP);
  });
  applyKoMapToTree(dialog, THEME_KO_MAP);

  return { openThemePicker, prefs };
}
