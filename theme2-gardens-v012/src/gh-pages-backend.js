/**
 * PetStarWay · GitHub Pages Browser Storage + Gemini AI Adapter
 */
const GH_STORE_KEY = 'petstarway_gh_pages_db_v1';

function loadDb() {
  const fallback = {
    sessionUser: null,
    users: [],
    memorials: [],
    requests: {},
    aiQuota: { passUnlocked: false, used: 0 },
    prayersToday: 0,
    ceremonies: [],
    candles: [],
  };
  try {
    const raw = localStorage.getItem(GH_STORE_KEY);
    if (!raw) return fallback;
    const parsed = { ...fallback, ...JSON.parse(raw) };
    if (Array.isArray(parsed.users)) {
      parsed.users = parsed.users
        .filter((u) => u && u.id !== 'u-admin')
        .map((u) => ({ ...u, role: 'guardian', isAdmin: false }));
    }
    if (parsed.sessionUser) {
      parsed.sessionUser = { ...parsed.sessionUser, role: 'guardian', isAdmin: false };
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function saveDb(db) {
  // 저장 기록(requests)에는 사진을 두 번 넣지 않음 — 브라우저 저장 공간(약 5MB) 초과로 저장이 조용히 실패하던 원인
  for (const r of Object.values(db.requests || {})) if (r?.memorial?.photoDataUrl) r.memorial = { ...r.memorial, photoDataUrl: '' };
  try {
    localStorage.setItem(GH_STORE_KEY, JSON.stringify(db));
    return true;
  } catch {
    try { db.requests = {}; localStorage.setItem(GH_STORE_KEY, JSON.stringify(db)); return true; } catch { return false; }
  }
}

// 사진을 최대 1280px로 줄여 저장 (큰 PNG 원본은 브라우저 저장 공간을 넘김)
async function shrinkPhoto(blob) {
  try {
    const bmp = await createImageBitmap(blob);
    const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
    let url = c.toDataURL('image/webp', 0.88);
    if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/png');
    return url;
  } catch {
    return fileToDataUrl(blob);
  }
}

/**
 * PetStarWay · Gemini API (gemini-4-hydrogen) 통합 프롬프트 AI 커스텀 생성기
 * - 1순위: Google Gemini Interactions API (gemini-4-hydrogen / gemini-3.5-flash-lite) 구조화 JSON 출력 + 멀티모달 사진 분석
 * - 2순위: Anthropic Claude / AWS Bedrock 어댑터
 * - 3순위: 정밀 조합형 한글 자연어 파츠·원단 패턴·컬러 합성 엔진 (API 키 미입력 상태에서도 모든 의상 패턴·날개·목도리·헤어·방향키·테마 즉시 생성)
 */


const FREE_AI_LIMIT = 30;
const PASS_AI_LIMIT = 999;

const VALID_SHAPES = new Set(['puppy', 'cat', 'rabbit', 'circle', 'square']);
const VALID_ICONS = new Set(['paw', '❤️', '⭐', '🌸', '🐶', '🐱', '🐰', '🐢', '🦜', '🦎']);
const VALID_ACCESSORIES = new Set(['none', 'rabbit', 'cat', 'puppy', 'halo', 'crown', 'beret', 'ribbon']);
const VALID_CLOTH_PATTERNS = new Set(['solid', 'knit', 'stripe', 'check', 'star', 'heart', 'suit', 'tuxedo', 'dress', 'hanbok', 'hoodie']);
const VALID_PANTS_PATTERNS = new Set(['solid', 'denim']);
const VALID_HAIR_STYLES = new Set(['default', 'long', 'bob', 'ponytail', 'twintail']);
const VALID_GENDERS = new Set(['default', 'female', 'male']);
const VALID_EXTRAS = new Set(['none', 'wings', 'scarf', 'cape', 'backpack']);
const VALID_SCOPES = new Set(['all', 'theme', 'pad', 'character']);

const GEMINI_THEME_JSON_SCHEMA = {
  type: 'object',
  properties: {
    themeName: { type: 'string', description: 'Korean style title (<= 24 chars)' },
    reason: { type: 'string', description: 'Warm Korean 1-sentence explanation (<= 95 chars)' },
    uiBg: { type: 'string', description: '#RRGGBB UI glass background' },
    uiText: { type: 'string', description: '#RRGGBB high-contrast readable text' },
    uiBorder: { type: 'string', description: '#RRGGBB UI border glow' },
    uiAccent: { type: 'string', description: '#RRGGBB primary accent button' },
    uiOpacity: { type: 'integer' },
    uiRadius: { type: 'integer' },
    padShape: { type: 'string', enum: ['puppy', 'cat', 'rabbit', 'circle', 'square'] },
    padBg: { type: 'string' },
    padBorder: { type: 'string' },
    padKnob: { type: 'string' },
    padEar: { type: 'string' },
    padSize: { type: 'integer' },
    padSparkle: { type: 'boolean' },
    padIcon: { type: 'string', enum: ['paw', '❤️', '⭐', '🌸', '🐶', '🐱', '🐰', '🐢', '🦜', '🦎'] },
    charCloth: { type: 'string', description: '#RRGGBB top outfit color' },
    charClothPattern: { type: 'string', enum: ['solid', 'knit', 'stripe', 'check', 'star', 'heart', 'suit', 'tuxedo', 'dress', 'hanbok', 'hoodie'] },
    charPants: { type: 'string', description: '#RRGGBB pants/skirt color' },
    charPantsPattern: { type: 'string', enum: ['solid', 'denim'] },
    charHair: { type: 'string', description: '#RRGGBB hair color' },
    charHairStyle: { type: 'string', enum: ['default', 'long', 'bob', 'ponytail', 'twintail'] },
    charGender: { type: 'string', enum: ['default', 'female', 'male'], description: 'Character gender silhouette and face styling (female adds eyelashes, blush, skirt-suit)' },
    charSkin: { type: 'string', description: '#RRGGBB skin tone' },
    charShoe: { type: 'string', description: '#RRGGBB shoe color' },
    charAccessory: { type: 'string', enum: ['none', 'rabbit', 'cat', 'puppy', 'halo', 'crown', 'beret', 'ribbon'] },
    charAccessoryColor: { type: 'string', description: '#RRGGBB head accessory color' },
    charExtra: { type: 'string', enum: ['none', 'wings', 'scarf', 'cape', 'backpack'] },
    charExtraColor: { type: 'string', description: '#RRGGBB back/neck item color' },
    charGlasses: { type: 'boolean', description: 'Whether 3D round glasses are worn' },
  },
  required: [
    'themeName',
    'reason',
    'uiBg',
    'uiText',
    'uiBorder',
    'uiAccent',
    'padShape',
    'padBg',
    'padBorder',
    'padKnob',
    'padEar',
    'padIcon',
    'charCloth',
    'charClothPattern',
    'charPants',
    'charPantsPattern',
    'charHair',
    'charHairStyle',
    'charGender',
    'charAccessory',
    'charAccessoryColor',
    'charExtra',
    'charGlasses',
  ],
};

function clamp(n, min, max, fallback) {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : fallback;
}

function normalizeHex(val, fallback) {
  if (typeof val !== 'string') return fallback;
  const m = val.trim().match(/^#?([0-9a-fA-F]{6})$/);
  return m ? `#${m[1].toLowerCase()}` : fallback;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r, g, b) {
  const to2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
}

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA, hexB) {
  const la = luminance(hexA);
  const lb = luminance(hexB);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function sanitizeThemeOutput(raw, fallbackName = '별빛 AI 맞춤 풀세트') {
  const uiBg = normalizeHex(raw?.uiBg, '#1c2d42');
  let uiText = normalizeHex(raw?.uiText, luminance(uiBg) > 0.42 ? '#241e18' : '#fff8ee');
  if (contrastRatio(uiBg, uiText) < 4.5) {
    uiText = luminance(uiBg) > 0.42 ? '#201a14' : '#fff9f0';
  }
  const uiBorder = normalizeHex(raw?.uiBorder, '#a8ebd8');
  const uiAccent = normalizeHex(raw?.uiAccent, '#5bc8af');
  const padBg = normalizeHex(raw?.padBg, mixHex(uiBg, uiAccent, 0.30));
  const padBorder = normalizeHex(raw?.padBorder, uiBorder);
  const padKnob = normalizeHex(raw?.padKnob, '#fffaf5');
  const padEar = normalizeHex(raw?.padEar, mixHex(uiAccent, '#ffffff', 0.32));

  const charCloth = normalizeHex(raw?.charCloth, mixHex(uiAccent, '#ffffff', 0.16));
  const charClothPattern = VALID_CLOTH_PATTERNS.has(raw?.charClothPattern) ? raw.charClothPattern : 'solid';
  const charPants = normalizeHex(raw?.charPants, luminance(uiBg) > 0.42 ? '#4d6488' : mixHex(uiBg, '#d8d2c7', 0.32));
  const charPantsPattern = VALID_PANTS_PATTERNS.has(raw?.charPantsPattern) ? raw.charPantsPattern : 'solid';
  const charHair = normalizeHex(raw?.charHair, '#493c33');
  const charHairStyle = VALID_HAIR_STYLES.has(raw?.charHairStyle) ? raw.charHairStyle : 'default';
  const charGender = VALID_GENDERS.has(raw?.charGender) ? raw.charGender : 'default';
  const charSkin = normalizeHex(raw?.charSkin, '#e6c8aa');
  const charShoe = normalizeHex(raw?.charShoe, '#f5efe6');
  const charAccessory = VALID_ACCESSORIES.has(raw?.charAccessory) ? raw.charAccessory : 'none';
  const charAccessoryColor = normalizeHex(raw?.charAccessoryColor, padEar);
  const charExtra = VALID_EXTRAS.has(raw?.charExtra) ? raw.charExtra : 'none';
  const charExtraColor = normalizeHex(raw?.charExtraColor, charAccessoryColor);
  const charGlasses = Boolean(raw?.charGlasses);

  return {
    themeName: String(raw?.themeName || fallbackName).trim().slice(0, 32) || fallbackName,
    reason: String(
      raw?.reason || '프롬프트의 의상·헤어·파츠·방향키·테마 색감을 분석해 3D 캐릭터와 화면 전체에 맞춤 구성했어요.'
    )
      .trim()
      .slice(0, 150),
    custom: {
      uiBg,
      uiText,
      uiBorder,
      uiAccent,
      uiOpacity: clamp(raw?.uiOpacity, 60, 95, 89),
      uiRadius: clamp(raw?.uiRadius, 10, 28, 19),
      padShape: VALID_SHAPES.has(raw?.padShape) ? raw.padShape : 'rabbit',
      padBg,
      padBorder,
      padKnob,
      padEar,
      padSize: clamp(raw?.padSize, 86, 114, 98),
      padSparkle: raw?.padSparkle !== false,
      padIcon: VALID_ICONS.has(raw?.padIcon) ? raw.padIcon : '⭐',
      charCloth,
      charClothPattern,
      charPants,
      charPantsPattern,
      charHair,
      charHairStyle,
      charGender,
      charSkin,
      charShoe,
      charAccessory,
      charAccessoryColor,
      charExtra,
      charExtraColor,
      charGlasses,
    },
  };
}

// ===== 1. Google Gemini Interactions API (gemini-4-hydrogen / gemini-3.5-flash-lite) =====
async function callGeminiThemeAI({ apiKey, prompt, scope = 'all', photoBase64 = '' }) {
  const sysInstruction =
    'You are the master 3D avatar, joystick, and UI glass theme designer for PetStarWay (an emotional 3D pet memorial sanctuary). ' +
    'Follow EVERY detail written in the user prompt faithfully — gender, hairstyle, outfit, colors, accessories, extras, joystick, and UI mood! ' +
    'Even if the user writes a very short or casual prompt (e.g., "정장스타일 여자캐릭터", "공주님", "한복", "편한 후드"), infer a complete, cohesive 3D design: ' +
    'Set charGender="female" whenever female cues appear (여자/여성/여캐/소녀/언니/공주/여왕/아가씨/걸) and pick a feminine hairstyle ("long" by default, or "bob"/"ponytail"/"twintail" if stated). ' +
    'Set charGender="male" for male cues (남자/남성/남캐/소년/신사/왕자). ' +
    'Use charClothPattern="suit" for 정장/수트/오피스/젠틀/신사 (tailored jacket lapels + white shirt + silk tie + skirt-suit when female), ' +
    '"tuxedo" for 턱시도/파티/예복/연미복, "dress" for 드레스/원피스/공주/웨딩, "hanbok" for 한복/전통/명절, "hoodie" for 후드/캐주얼/산책/스트릿, ' +
    'and knit/stripe/check/star/heart/solid otherwise. ' +
    'Match charAccessoryColor to necktie/bow/ribbon accent, set dark leather charShoe (#1a181c) for formal outfits, ' +
    'and craft harmonious padShape, padIcon, and UI glass colors with >=4.5 text contrast.';

  const inputContent = [];
  if (typeof photoBase64 === 'string' && photoBase64.startsWith('data:image/')) {
    const comma = photoBase64.indexOf(',');
    const meta = photoBase64.slice(5, comma);
    const mimeType = meta.includes('png') ? 'image/png' : meta.includes('webp') ? 'image/webp' : 'image/jpeg';
    const data = photoBase64.slice(comma + 1);
    if (data && data.length <= 2_800_000) {
      inputContent.push({ type: 'image', mime_type: mimeType, data });
    }
  }
  inputContent.push({
    type: 'text',
    text: `통합 커스텀 프롬프트: "${prompt || '별빛 천사 감성의 민트 니트 캐릭터와 토끼 방향키, 청량한 오로라 테마로 꾸며줘'}"\n생성 범위: ${scope}\n지정한 모든 캐릭터 파츠·패턴·방향키·UI 테마를 JSON 스키마에 맞춰 생성하세요.`,
  });

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
  let lastErr = null;

  for (const modelName of modelsToTry) {
    try {
      const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: modelName,
          store: false,
          system_instruction: sysInstruction,
          input: [{ type: 'user_input', content: inputContent }],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: GEMINI_THEME_JSON_SCHEMA,
          },
        }),
        signal: AbortSignal.timeout(16000),
      });

      if (!resp.ok) {
        lastErr = new Error(`GEMINI_HTTP_${resp.status}`);
        continue;
      }
      const payload = await resp.json();
      let rawText = typeof payload?.output_text === 'string' ? payload.output_text : '';
      if (!rawText && Array.isArray(payload?.steps)) {
        rawText = payload.steps
          .filter((s) => s.type === 'model_output' && Array.isArray(s.content))
          .flatMap((s) => s.content)
          .filter((c) => c.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text)
          .join('')
          .trim();
      }
      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        lastErr = new Error('GEMINI_JSON_EMPTY');
        continue;
      }
      return {
        modelUsed: modelName,
        output: sanitizeThemeOutput(JSON.parse(match[0])),
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('GEMINI_REQUEST_FAILED');
}

// ===== 1-B. 노을 언덕 반려동물 Gemini AI 대화 생성기 =====
export function generateLocalPetReply({ prompt = '', petName = '보리', petSpecies = '강아지' }) {
  const q = String(prompt || '').trim();
  const name = String(petName || '보리').trim() || '보리';
  if (/배고|간식|밥|먹고|츄르|고구마|사료|고기/i.test(q)) {
    return `헤헤, 주인님이 챙겨주던 간식 냄새가 여기서도 나는 것 같아! 난 배부르고 행복해 🐾`;
  }
  if (/아프|괜찮|건강|다리|숨/i.test(q)) {
    return `여긴 노을이 따뜻해서 하나도 안 아파! 이제 맘껏 뛰어놀 수 있으니까 걱정 마 🤍`;
  }
  if (/기분|어때|행복|좋아|즐거/i.test(q)) {
    return `주인님이랑 노을 언덕에서 같이 뛰어노니까 세상에서 제일 기분 좋아! 꼬리가 멈추질 않아 ✨`;
  }
  if (/친구|무지개|행성|혼자|외롭/i.test(q)) {
    return `저기 무지개다리에서 해피랑 나비 친구들이 마중 나와서 하나도 안 외로워! 금방 친해졌어 🌈`;
  }
  if (/보고\s*싶|사랑|미안|고마|그리/i.test(q)) {
    return `나도 주인님이 제일 보고 싶고 사랑해! 나랑 함께해 줘서 정말 고마웠어 💛`;
  }
  if (/산책|놀자|뛰어|공|던져/i.test(q)) {
    return `우와! 주인님이랑 노을 아래서 산책하는 게 제일 좋아! 나 잡으러 와봐 🐾`;
  }
  if (/안녕|잘\s*자|꿈|기억|잊지/i.test(q)) {
    return `우리 함께했던 산책길과 따뜻한 손길 절대 안 잊을게. 주인님도 웃으면서 기억해 줘 🌅`;
  }
  return `${name}는 주인님 목소리 들으니까 마음이 너무 따뜻해져! 오늘 나랑 여기서 실컷 놀자 🐾`;
}

async function callGeminiPetChat({ apiKey, prompt, petName = '보리', petSpecies = '강아지', history = [] }) {
  const sysInstruction =
    `You are "${petName}" (${petSpecies}), the user's beloved companion pet spending a warm final moment together on Sunset Hill beside the Rainbow Bridge in PetStarWay. ` +
    `Reply directly, warmly, and naturally in Korean (1~2 short affectionate sentences, <= 80 characters) to whatever the user just asked or said. ` +
    `Answer the user's exact question in character as ${petName}.`;

  const recentText = Array.isArray(history) && history.length
    ? history.slice(-6).map((h) => `${h.role === 'user' ? '보호자' : petName}: ${h.text}`).join('\n') + '\n'
    : '';
  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
  let lastErr = null;

  for (const modelName of modelsToTry) {
    try {
      const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: modelName,
          store: false,
          system_instruction: sysInstruction,
          input: [{ type: 'user_input', content: [{ type: 'text', text: `${recentText}보호자: ${prompt}\n${petName}의 대답:` }] }],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!resp.ok) {
        lastErr = new Error(`GEMINI_HTTP_${resp.status}`);
        continue;
      }
      const payload = await resp.json();
      let rawText = typeof payload?.output_text === 'string' ? payload.output_text : '';
      if (!rawText && Array.isArray(payload?.steps)) {
        rawText = payload.steps
          .filter((s) => s.type === 'model_output' && Array.isArray(s.content))
          .flatMap((s) => s.content)
          .filter((c) => c.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text)
          .join('')
          .trim();
      }
      const clean = rawText.replace(/^["'\s]+|["'\s]+$/g, '').slice(0, 120);
      if (clean) return { modelUsed: modelName, reply: clean };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('GEMINI_CHAT_FAILED');
}

// ===== 1-C. 노을 언덕 AI 맞춤 추모곡 가사 & 모노드라마 내레이션 생성기 (가입 국적·로캘·반려동물 이름 기반 언어 자동 인식) =====
export function detectSongLanguage({ country = '', petName = '', locale = '', timeZone = '' }) {
  const ctry = String(country || '').trim().toLowerCase();
  if (/^(kr|kor|korea|south korea|대한민국|한국)/.test(ctry)) return 'ko';
  if (/^(jp|jpn|japan|일본)/.test(ctry)) return 'ja';
  if (/^(us|usa|uk|gb|ca|au|nz|united states|america|england|미국|영국|캐나다|호주)/.test(ctry)) return 'en';
  if (/^(cn|chn|tw|twn|hk|china|taiwan|중국|대만)/.test(ctry)) return 'zh';

  const name = String(petName || '').trim();
  if (/[\uAC00-\uD7AF]/.test(name)) return 'ko';
  if (/[\u3040-\u30FF]/.test(name)) return 'ja';
  const loc = String(locale || '').toLowerCase();
  const tz = String(timeZone || '').toLowerCase();
  if (/^[a-z0-9\s.'-]+$/i.test(name) && !loc.startsWith('ko')) return 'en';
  if (loc.startsWith('ja') || tz.includes('tokyo')) return 'ja';
  if (loc.startsWith('en')) return 'en';
  if (loc.startsWith('zh') || tz.includes('shanghai') || tz.includes('taipei')) return 'zh';
  return 'ko';
}

export function generateLocalFarewellSong({ country = '', petName = '보리', petSpecies = '강아지', petPrompt = '', farewellMessage = '', locale = '', timeZone = '' }) {
  const name = String(petName || '보리').trim() || '보리';
  const trait = String(petPrompt || '').trim();
  const lang = detectSongLanguage({ country, petName: name, locale, timeZone });
  const closing = String(farewellMessage || '').trim();

  if (lang === 'en') {
    return {
      lang,
      songTitle: `🌅 Sunset Melody for ${name}`,
      lyrics: [
        `Beneath the warm amber sky, I softly call your name, dear ${name}`,
        trait ? `With ${trait.slice(0, 48)}, you turned every ordinary day into gold` : `Every gentle pawstep beside me turned ordinary days into gold`,
        `Now friends are waiting on the rainbow path, run freely without pain`,
        closing || `Thank you for every moment, ${name}. Be happy with your friends`,
        `Until the sunset brings us together again, sleep peacefully in the stars`,
      ],
      photoCaptions: [
        `The bright eyes on the very first day we met`,
        `Warm afternoon walks together in the sunlight`,
        `How you always came running at the sound of your name`,
        `Quiet naps resting safely right beside me`,
        `Every season we shared was a precious gift`,
        `${name}, shining forever beyond the rainbow`,
      ],
    };
  }
  if (lang === 'ja') {
    return {
      lang,
      songTitle: `🌅 ${name}へ贈る夕暮れの歌`,
      lyrics: [
        `茜色の丘の上で、今日もそっと${name}の名前を呼ぶよ`,
        trait ? `${trait.slice(0, 36)}、その愛おしい姿がずっと胸にあるよ` : `小さな足音で寄り添ってくれた、かけがえのない毎日`,
        `虹の橋の向こうで友達が待っているよ、もう痛みはないから`,
        closing || `今まで本当にありがとう、${name}。みんなと仲良くね`,
        `また夕暮れに出会える日まで、星の中で安らかに眠ってね`,
      ],
      photoCaptions: [
        `初めて出会った日のきらきらした瞳`,
        `陽だまりの中を一緒に歩いたお散歩道`,
        `名前を呼ぶと嬉しそうに駆け寄ってくれた姿`,
        `隣で安心して眠っていた穏やかな午後`,
        `一緒に過ごしたすべての季節が宝物`,
        `虹の向こうでもずっと輝く${name}`,
      ],
    };
  }
  return {
    lang: 'ko',
    songTitle: `🌅 ${name}에게 보내는 노을빛 노래`,
    lyrics: [
      `노을빛 붉게 물든 작은 언덕 위에서, 오늘도 네 이름을 불러봐`,
      trait ? `${trait.slice(0, 38)} 그 사랑스러운 모습, 내 마음속에 영원히 빛나` : `작은 발소리로 내 곁을 채워주던, 우리 ${name}와 함께한 수많은 봄날들`,
      `이제 저 무지개 너머 친구들이 손짓해, 걱정 말고 가벼운 발걸음으로 달려가`,
      closing || `이제 친구들이랑 아프지 말고 행복하게 지내`,
      `언젠가 노을이 다시 만나는 날, 우리 꼭 환하게 웃으며 다시 안아주자`,
    ],
    photoCaptions: [
      `처음 만났던 그날의 반짝이던 눈빛`,
      `함께 걷던 산책길의 따뜻한 햇살`,
      `이름을 부르면 달려오던 사랑스러운 모습`,
      `포근하게 기대어 잠들던 평온한 오후`,
      `우리가 함께 나눈 모든 계절의 선물`,
      `무지개다리 너머에서도 영원히 빛날 ${name}`,
    ],
  };
}

const GEMINI_SONG_SCHEMA = {
  type: 'object',
  properties: {
    songTitle: { type: 'string' },
    lyrics: { type: 'array', items: { type: 'string' } },
    photoCaptions: { type: 'array', items: { type: 'string' } },
  },
  required: ['songTitle', 'lyrics', 'photoCaptions'],
};

async function callGeminiFarewellSong({ apiKey, country = '', petName = '보리', petSpecies = '강아지', petPrompt = '', farewellMessage = '', locale = '', timeZone = '' }) {
  const lang = detectSongLanguage({ country, petName, locale, timeZone });
  const langName = lang === 'en' ? 'English' : lang === 'ja' ? 'Japanese' : lang === 'zh' ? 'Chinese' : 'Korean';
  const sysInstruction =
    `You are a tender songwriter and memorial narrator for PetStarWay. ` +
    `Automatically recognize the user's nationality/locale (${locale || 'unknown'}, ${timeZone || 'unknown'}) and the pet's name ("${petName}") to write entirely in ${langName}. ` +
    `Reflect the pet's appearance & personality described by the owner ("${petPrompt || petSpecies}") naturally inside the lyrics. ` +
    `Write a comforting, lyrical 5-line farewell song and 6 short photo memory captions for "${petName}" (${petSpecies}). ` +
    `Tone: warm, grateful, peaceful farewell ("we can let go peacefully because friends are waiting").`;

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
  for (const modelName of modelsToTry) {
    try {
      const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          model: modelName,
          store: false,
          system_instruction: sysInstruction,
          input: [{
            type: 'user_input',
            content: [{
              type: 'text',
              text: `반려동물: ${petName} (${petSpecies})\n보호자의 마지막 인사: "${farewellMessage || '그동안 고마웠어, 행복하게 지내'}"\n노래 제목(songTitle), 5소절 가사(lyrics), 사진 6장 자막(photoCaptions)을 JSON으로 만들어 주세요.`,
            }],
          }],
          response_format: { type: 'text', mime_type: 'application/json', schema: GEMINI_SONG_SCHEMA },
        }),
        signal: AbortSignal.timeout(14000),
      });
      if (!resp.ok) continue;
      const payload = await resp.json();
      let rawText = typeof payload?.output_text === 'string' ? payload.output_text : '';
      if (!rawText && Array.isArray(payload?.steps)) {
        rawText = payload.steps
          .filter((s) => s.type === 'model_output' && Array.isArray(s.content))
          .flatMap((s) => s.content)
          .filter((c) => c.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text)
          .join('')
          .trim();
      }
      const m = rawText.match(/\{[\s\S]*\}/);
      if (!m) continue;
      const parsed = JSON.parse(m[0]);
      if (Array.isArray(parsed?.lyrics) && parsed.lyrics.length >= 3) {
        return {
          modelUsed: modelName,
          songTitle: String(parsed.songTitle || `🌅 ${petName}에게 보내는 노래`).slice(0, 48),
          lyrics: parsed.lyrics.slice(0, 6).map((l) => String(l).trim()).filter(Boolean),
          photoCaptions: Array.isArray(parsed.photoCaptions) && parsed.photoCaptions.length
            ? parsed.photoCaptions.slice(0, 8).map((c) => String(c).trim()).filter(Boolean)
            : generateLocalFarewellSong({ petName, petSpecies, farewellMessage }).photoCaptions,
        };
      }
    } catch {
      // try next model
    }
  }
  throw new Error('GEMINI_SONG_FAILED');
}

// ===== 2. 정밀 조합형 한국어 프롬프트 파서 & 파츠/패턴/컬러 합성 엔진 =====
// ===== 2. 시맨틱 스타일 아키타입("개떡같이 말해도 찰떡같이") + 한국어 파츠/패턴/컬러 합성 엔진 =====
const STYLE_ARCHETYPES = [
  {
    id: 'tuxedo',
    test: /턱시도|연미복|예복|웨딩\s*수트|시상식|오케스트라|마술사/i,
    themeLabel: '로열 블랙 턱시도',
    uiBg: '#12151f',
    uiBorder: '#e8cd86',
    uiAccent: '#c9a44e',
    uiRadius: 14,
    padShape: 'square',
    padIcon: '⭐',
    charCloth: '#191d28',
    charClothPattern: 'tuxedo',
    charPants: '#141720',
    charPantsPattern: 'solid',
    charHair: '#1f1d22',
    charHairStyle: 'default',
    charShoe: '#151417',
    charAccessory: 'none',
    charAccessoryColor: '#d4af37',
    charExtra: 'none',
    charGlasses: false,
  },
  {
    id: 'suit',
    test: /정장|수트|슈트|양복|비즈니스|오피스|출근|회사|면접|신사|젠틀|포멀|클래식|댄디|집사/i,
    themeLabel: '클래식 테일러드 정장',
    uiBg: '#151d30',
    uiBorder: '#dfc48c',
    uiAccent: '#6b88c8',
    uiRadius: 14,
    padShape: 'square',
    padIcon: '⭐',
    charCloth: '#1f2b45',
    charClothPattern: 'suit',
    charPants: '#1a2234',
    charPantsPattern: 'solid',
    charHair: '#232026',
    charHairStyle: 'default',
    charShoe: '#1a181c',
    charAccessory: 'none',
    charAccessoryColor: '#c23a4b',
    charExtra: 'none',
    charGlasses: false,
  },
  {
    id: 'hanbok',
    test: /한복|전통|명절|추석|설날|도령|아씨|선비|조선|고전/i,
    themeLabel: '전통 별빛 한복',
    uiBg: '#271e38',
    uiBorder: '#f0cf88',
    uiAccent: '#d97696',
    uiRadius: 18,
    padShape: 'circle',
    padIcon: '🌸',
    charCloth: '#d8769c',
    charClothPattern: 'hanbok',
    charPants: '#384b7a',
    charPantsPattern: 'solid',
    charHair: '#242026',
    charHairStyle: 'ponytail',
    charShoe: '#f5efe6',
    charAccessory: 'ribbon',
    charAccessoryColor: '#e8c068',
    charExtra: 'none',
    charGlasses: false,
  },
  {
    id: 'dress',
    test: /드레스|원피스|공주|프린세스|발레|웨딩|로맨틱|무도회|요정/i,
    themeLabel: '로맨틱 프린세스 드레스',
    uiBg: '#341c2e',
    uiBorder: '#ffd0e6',
    uiAccent: '#eb7cb2',
    uiRadius: 23,
    padShape: 'rabbit',
    padIcon: '🌸',
    charCloth: '#f4b4d0',
    charClothPattern: 'dress',
    charPants: '#fcebf4',
    charPantsPattern: 'solid',
    charHair: '#ebd074',
    charHairStyle: 'twintail',
    charShoe: '#fff6fa',
    charAccessory: 'crown',
    charAccessoryColor: '#ffe07d',
    charExtra: 'none',
    charGlasses: false,
  },
  {
    id: 'academy',
    test: /교복|학생|스쿨|프레피|탐정|해리포터|마법사|아카데미|너드|캠퍼스/i,
    themeLabel: '클래식 아카데미 프레피',
    uiBg: '#231d32',
    uiBorder: '#e2c58e',
    uiAccent: '#b86878',
    uiRadius: 16,
    padShape: 'cat',
    padIcon: '⭐',
    charCloth: '#485678',
    charClothPattern: 'check',
    charPants: '#2c3140',
    charPantsPattern: 'solid',
    charHair: '#423026',
    charHairStyle: 'bob',
    charShoe: '#261e1a',
    charAccessory: 'beret',
    charAccessoryColor: '#8c3b4a',
    charExtra: 'scarf',
    charGlasses: true,
  },
  {
    id: 'hoodie',
    test: /후드|캐주얼|편한|산책|데일리|스트릿|꾸안꾸|스포티|트레이닝|동네/i,
    themeLabel: '포근 데일리 후드',
    uiBg: '#192a38',
    uiBorder: '#a8e2dc',
    uiAccent: '#58b8a8',
    uiRadius: 21,
    padShape: 'puppy',
    padIcon: '🐾',
    charCloth: '#78b8a8',
    charClothPattern: 'hoodie',
    charPants: '#436694',
    charPantsPattern: 'denim',
    charHair: '#493c33',
    charHairStyle: 'default',
    charShoe: '#f5efe6',
    charAccessory: 'none',
    charAccessoryColor: '#f4a8cf',
    charExtra: 'backpack',
    charGlasses: false,
  },
  {
    id: 'angel',
    test: /천사|수호천사|무지개다리|하늘나라/i,
    themeLabel: '순백 별빛 천사',
    uiBg: '#1d2d4a',
    uiBorder: '#ffe8a8',
    uiAccent: '#8ec8ff',
    uiRadius: 22,
    padShape: 'rabbit',
    padIcon: '⭐',
    charCloth: '#f4f6fc',
    charClothPattern: 'star',
    charPants: '#dde6f6',
    charPantsPattern: 'solid',
    charHair: '#ebd074',
    charHairStyle: 'ponytail',
    charShoe: '#ffffff',
    charAccessory: 'halo',
    charAccessoryColor: '#ffe07d',
    charExtra: 'wings',
    charGlasses: false,
  },
];

const COLOR_DICT = [
  { key: '민트|청록|에메랄드|세이지|피스타치오', hex: '#72d1b8', darkBg: '#133133', border: '#a8f0dc', accent: '#48b89f', label: '민트 오로라' },
  { key: '딸기우유|연분홍|파스텔\\s*핑크|벚꽃|핑크|분홍|로즈|체리', hex: '#f4a6c8', darkBg: '#341c2e', border: '#ffc4df', accent: '#e874a8', label: '벚꽃 딸기우유' },
  { key: '노을|코랄|피치|복숭아|살구|주황|오렌지|앰버', hex: '#f29c74', darkBg: '#3c1f28', border: '#ffc8a2', accent: '#eb8058', label: '노을빛 코랄' },
  { key: '하늘|아이스|소라|스카이|바다|윤슬|블루|파랑|파란|아쿠아', hex: '#76bce8', darkBg: '#122b44', border: '#a6e2ff', accent: '#4ea4db', label: '윤슬 하늘빛' },
  { key: '네이비|남색|미드나잇|턱시도|정장|밤하늘', hex: '#28385e', darkBg: '#141b30', border: '#e2c78c', accent: '#6d86c4', label: '로열 미드나잇' },
  { key: '보라|라벤더|퍼플|바이올렛|은하수|오로라', hex: '#ab8ef0', darkBg: '#241a45', border: '#dbc6ff', accent: '#9875e8', label: '별빛 라벤더' },
  { key: '노랑|옐로우|레몬|버터|해바라기|카나리아|머스타드', hex: '#f0cf68', darkBg: '#332918', border: '#ffe79c', accent: '#e0b23e', label: '햇살 버터옐로우' },
  { key: '크림|아이보리|베이지|바닐라|우유|오트밀', hex: '#f3eadb', darkBg: '#fdf7ed', border: '#dfc099', accent: '#cf8e55', label: '포근 바닐라크림' },
  { key: '화이트|하얀|하양|순백|스노우|눈꽃', hex: '#f7f9fc', darkBg: '#eef5fc', border: '#9dc4eb', accent: '#548cc8', label: '순백 스노우' },
  { key: '레드|빨강|빨간|버건디|와인|루비', hex: '#cf5368', darkBg: '#361722', border: '#f4a8b8', accent: '#d65870', label: '루비 벨벳' },
  { key: '브라운|갈색|초코|라떼|카멜|시나몬|가을|단풍', hex: '#b87d56', darkBg: '#362117', border: '#eab684', accent: '#cf834c', label: '시나몬 라떼' },
  { key: '블랙|검정|검은|차콜|모던|시크|다크', hex: '#2a2e38', darkBg: '#151820', border: '#cfd6e4', accent: '#8392ab', label: '모던 옵시디언' },
  { key: '연두|초록|그린|숲|클로버|올리브', hex: '#7bc28d', darkBg: '#172e24', border: '#b8eac4', accent: '#5cb376', label: '숲속 클로버' },
];

function generateLocalTheme({ prompt = '', scope = 'all', photoPalette = null }) {
  const text = String(prompt || '').trim();
  const archetype = STYLE_ARCHETYPES.find((a) => a.test.test(text)) || null;

  // 1) 전체 테마 대표 색감 추출 (명시된 컬러가 있으면 우선 반영, 없으면 스타일 아키타입 기본 팔레트 사용)
  let themeProfile = null;
  for (const c of COLOR_DICT) {
    const re = new RegExp(`(${c.key})[^,·]*(테마|분위기|정원|유리|스타일|감성)`, 'i');
    if (re.test(text)) {
      themeProfile = c;
      break;
    }
  }
  const explicitColor = themeProfile || COLOR_DICT.find((c) => new RegExp(c.key, 'i').test(text)) || null;
  const fallbackColor = COLOR_DICT[0];
  const colorSource = explicitColor || fallbackColor;

  let uiBg = archetype && !explicitColor ? archetype.uiBg : colorSource.darkBg;
  let uiBorder = archetype && !explicitColor ? archetype.uiBorder : colorSource.border;
  let uiAccent = archetype && !explicitColor ? archetype.uiAccent : colorSource.accent;
  let uiText = luminance(uiBg) > 0.42 ? '#2b221a' : '#fff8ef';
  let uiOpacity = /투명|유리|맑은|청량/i.test(text) ? 84 : /진한|불투명/i.test(text) ? 94 : 89;
  let uiRadius = /각진|사각|모던/i.test(text) ? 13 : /둥근|폭신|포근/i.test(text) ? 23 : (archetype?.uiRadius ?? 19);

  // 2) 방향키(조이스틱) 모양 · 색상 · 아이콘 정밀 파싱
  let padShape = archetype?.padShape || 'puppy';
  let padIcon = archetype?.padIcon || '⭐';
  if (/토끼|바니|롭이어/i.test(text)) {
    padShape = 'rabbit';
    padIcon = '🐰';
  } else if (/고양이|냥|코숏|랙돌/i.test(text)) {
    padShape = 'cat';
    padIcon = '🐱';
  } else if (/거북/i.test(text)) {
    padShape = 'square';
    padIcon = '🐢';
  } else if (/새|앵무|날개\s*방향키/i.test(text)) {
    padShape = 'circle';
    padIcon = '🦜';
  } else if (/도마뱀|게코|파충류/i.test(text)) {
    padShape = 'square';
    padIcon = '🦎';
  } else if (/강아지|멍|말티즈|포메|시바|리트리버/i.test(text)) {
    padShape = 'puppy';
    padIcon = '🐶';
  } else if (/사각|스퀘어|네모/i.test(text)) {
    padShape = 'square';
  } else if (/원형\s*방향키|심플\s*방향키/i.test(text)) {
    padShape = 'circle';
  }

  if (/벚꽃\s*아이콘|꽃\s*방향키/i.test(text)) padIcon = '🌸';
  else if (/하트\s*(방향키|아이콘|노브)/i.test(text)) padIcon = '❤️';
  else if (/별빛\s*방향키|별\s*아이콘/i.test(text)) padIcon = '⭐';
  else if (/발바닥/i.test(text)) padIcon = 'paw';

  let padColorMatch = COLOR_DICT.find((c) => new RegExp(`(${c.key})[^,·]*방향키`, 'i').test(text)) || explicitColor;
  let padBg = padColorMatch ? mixHex(padColorMatch.darkBg, padColorMatch.hex, 0.36) : mixHex(uiBg, uiAccent, 0.32);
  let padBorder = padColorMatch ? padColorMatch.border : uiBorder;
  let padEar = padColorMatch ? mixHex(padColorMatch.hex, '#ffffff', 0.25) : mixHex(uiAccent, '#ffffff', 0.28);
  let padKnob = '#fffaf5';
  let padSize = /큰\s*방향키|크게/i.test(text) ? 108 : /작은\s*방향키|아담/i.test(text) ? 90 : 98;
  let padSparkle = !/반짝이\s*없/i.test(text);

  // 3) 3D 캐릭터 상의 색상 & 패턴 정밀 파싱 (아키타입 우선 적용 후 명시 색감·패턴 오버라이드)
  let charCloth = archetype ? archetype.charCloth : colorSource.hex;
  if (explicitColor && (!archetype || new RegExp(`(${explicitColor.key})`, 'i').test(text))) {
    // 단, "정장 스타일"만 단독으로 쳤을 땐 아키타입의 세련된 테일러드 컬러 유지
    const onlyArchetypeKeyword = archetype && !COLOR_DICT.some((c) => !/정장|턱시도/.test(c.key) && new RegExp(c.key, 'i').test(text));
    if (!onlyArchetypeKeyword) charCloth = explicitColor.hex;
  }
  for (const c of COLOR_DICT) {
    if (new RegExp(`(${c.key})\\s*(케이블\\s*)?(니트|스웨터|상의|옷|코트|자켓|재킷|셔츠|원피스|가디건|후드|맨투맨|블라우스|망토|정장|수트|턱시도|한복|드레스)`, 'i').test(text)) {
      charCloth = c.hex;
      break;
    }
  }
  let charClothPattern = archetype?.charClothPattern || 'solid';
  if (/니트|스웨터|가디건|목폴라/i.test(text)) charClothPattern = 'knit';
  if (/스트라이프|줄무늬|단가라|마린/i.test(text)) charClothPattern = 'stripe';
  if (/체크|타탄|플란넬/i.test(text)) charClothPattern = 'check';
  if (/별무늬|별빛\s*무늬|별\s*패턴/i.test(text)) charClothPattern = 'star';
  if (/하트\s*무늬|하트\s*패턴|러블리\s*니트/i.test(text)) charClothPattern = 'heart';

  // 4) 하의 색상 & 데님 질감 파싱
  let charPants = archetype?.charPants || '#456792';
  let charPantsPattern = archetype?.charPantsPattern || 'solid';
  if (/청바지|데님|진\b/i.test(text)) {
    charPants = /연청/i.test(text) ? '#6f9ac4' : /진청|생지/i.test(text) ? '#2c4366' : '#436694';
    charPantsPattern = 'denim';
  } else if (/검은\s*(바지|슬랙스|하의|스커트)|블랙\s*팬츠/i.test(text)) {
    charPants = '#1d2029';
  } else if (/(하얀|화이트|아이보리|크림)\s*(바지|슬랙스|하의|스커트|팬츠)/i.test(text)) {
    charPants = '#f2ece2';
  } else if (/(베이지|카멜|브라운|면)\s*(바지|하의|팬츠)/i.test(text)) {
    charPants = '#cbbba4';
  } else if (!archetype) {
    charPants = luminance(uiBg) > 0.42 ? '#54647a' : mixHex(uiBg, '#d8d0c5', 0.38);
  }

  // 5) 성별 · 머리 색상 · 헤어스타일 파싱
  const isFemale = /여자|여성|여캐|소녀|아가씨|언니|누나|공주|여왕|레이디|우먼|걸\b/i.test(text);
  const isMale = !isFemale && /남자|남성|남캐|소년|신사|왕자|오빠|형\b|보이\b/i.test(text);
  const charGender = isFemale ? 'female' : isMale ? 'male' : 'default';

  let charHair = archetype?.charHair || '#493c33';
  if (/금발|노란\s*머리|블론드|골드\s*헤어/i.test(text)) charHair = '#ebd074';
  else if (/은발|백발|하얀\s*머리|실버\s*헤어/i.test(text)) charHair = '#e2e5f0';
  else if (/핑크\s*머리|분홍\s*머리|벚꽃\s*머리|로즈\s*헤어/i.test(text)) charHair = '#f09ec0';
  else if (/흑발|검은\s*머리|까만\s*머리|블랙\s*헤어/i.test(text)) charHair = '#222026';
  else if (/빨간\s*머리|레드\s*헤어|와인\s*머리|주황\s*머리/i.test(text)) charHair = '#c8564c';
  else if (/민트\s*머리|파란\s*머리|블루\s*헤어/i.test(text)) charHair = '#6cb8d6';
  else if (/보라\s*머리|라벤더\s*머리/i.test(text)) charHair = '#967fd4';
  else if (/갈색\s*머리|초코\s*머리|브라운\s*헤어/i.test(text)) charHair = '#6e4830';

  let charHairStyle = archetype?.charHairStyle || 'default';
  if (/양갈래|트윈테일|삐삐/i.test(text)) charHairStyle = 'twintail';
  else if (/포니테일|묶은\s*머리|똥머리|반묶음/i.test(text)) charHairStyle = 'ponytail';
  else if (/단발|보브|똑단발/i.test(text)) charHairStyle = 'bob';
  else if (/긴\s*머리|긴\s*생머리|롱\s*헤어|장발|웨이브/i.test(text)) charHairStyle = 'long';
  else if (isFemale && charHairStyle === 'default') charHairStyle = 'long';
  else if (isMale) charHairStyle = 'default';

  // 6) 머리띠 액세서리 + 등/목 3D 파츠 + 안경 + 구두 파싱
  let charAccessory = archetype?.charAccessory || 'none';
  if (/천사\s*링|헤일로|후광/i.test(text)) charAccessory = 'halo';
  else if (/왕관|크라운|프린세스|왕자|공주|로열/i.test(text)) charAccessory = 'crown';
  else if (/베레모|모자|화가/i.test(text)) charAccessory = 'beret';
  else if (/리본|보우/i.test(text)) charAccessory = 'ribbon';
  else if (/토끼\s*(귀|머리띠)/i.test(text)) charAccessory = 'rabbit';
  else if (/고양이\s*(귀|머리띠)/i.test(text)) charAccessory = 'cat';
  else if (/강아지\s*(귀|머리띠)/i.test(text)) charAccessory = 'puppy';

  let charExtra = archetype?.charExtra || 'none';
  if (/날개|윙|천사\s*날개|페어리/i.test(text)) charExtra = 'wings';
  else if (/목도리|머플러|스카프/i.test(text)) charExtra = 'scarf';
  else if (/망토|케이프|로브/i.test(text)) charExtra = 'cape';
  else if (/가방|배낭|백팩|책가방/i.test(text)) charExtra = 'backpack';

  const charGlasses = Boolean(archetype?.charGlasses) || /안경|선글라스|안경테/i.test(text);
  const charShoe = archetype?.charShoe || '#f5efe6';
  let charAccessoryColor =
    archetype?.charAccessoryColor || (charAccessory === 'halo' || charAccessory === 'crown' ? '#ffe07d' : padEar);
  let charExtraColor =
    charExtra === 'wings' ? '#fffdf5'
    : charExtra === 'scarf' ? mixHex(uiAccent, '#fff0e6', 0.28)
    : charExtra === 'cape' ? mixHex(charCloth, '#23294a', 0.35)
    : mixHex(charCloth, '#8a6244', 0.4);

  // 업로드 반려동물 사진 팔레트 반영
  if (photoPalette && typeof photoPalette.dominant === 'string') {
    const dom = normalizeHex(photoPalette.dominant, null);
    const acc = normalizeHex(photoPalette.accent, dom);
    if (dom) {
      uiAccent = mixHex(uiAccent, acc || dom, 0.42);
      padEar = mixHex(padEar, acc || dom, 0.45);
      if (!text) {
        charCloth = mixHex(acc || dom, '#ffffff', 0.2);
      }
    }
  }

  const OUTFIT_KO = {
    suit: '화이트 셔츠·넥타이 테일러드 정장',
    tuxedo: '보우타이 블랙 턱시도',
    dress: '플레어 드레스',
    hanbok: '전통 동정·고름 한복',
    hoodie: '후드티',
    knit: '케이블 니트',
    check: '타탄 체크',
    stripe: '스트라이프',
    star: '별무늬',
    heart: '하트무늬',
  };
  const HAIR_KO = { long: '긴 생머리', bob: '단발 보브', ponytail: '포니테일', twintail: '양갈래' };
  const partsSummary = [
    charGender === 'female' ? '여성 캐릭터' : charGender === 'male' ? '남성 캐릭터' : null,
    OUTFIT_KO[charClothPattern] || '맞춤 의상',
    charPantsPattern === 'denim' ? '데님 청바지' : null,
    HAIR_KO[charHairStyle] || null,
    charAccessory !== 'none' ? charAccessory : null,
    charExtra !== 'none' ? charExtra : null,
    charGlasses ? '3D 안경' : null,
  ]
    .filter(Boolean)
    .slice(0, 4)
    .join(' · ');

  const displayLabel = archetype ? archetype.themeLabel : colorSource.label;
  const themeName = `${displayLabel} AI 풀세트`;
  const reason = `프롬프트의 감성을 해석해 [${partsSummary || '맞춤 3D 코디'}] 캐릭터, ${padShape} 방향키, ${displayLabel} 유리 테마를 완성했어요.`;

  return sanitizeThemeOutput(
    {
      themeName,
      reason,
      uiBg,
      uiText,
      uiBorder,
      uiAccent,
      uiOpacity,
      uiRadius,
      padShape,
      padBg,
      padBorder,
      padKnob,
      padEar,
      padSize,
      padSparkle,
      padIcon,
      charCloth,
      charClothPattern,
      charPants,
      charPantsPattern,
      charHair,
      charHairStyle,
      charGender,
      charSkin: '#e6c8aa',
      charShoe,
      charAccessory,
      charAccessoryColor,
      charExtra,
      charExtraColor,
      charGlasses,
    },
    themeName
  );
}




function jsonResp(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = String(dataUrl || '').split(',');
  const mime = (head.match(/data:([^;]+)/) || [])[1] || 'image/png';
  const bin = atob(b64 || '');
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Blob([u8], { type: mime });
}

async function fileToDataUrl(file) {
  return new Promise((resolve) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => resolve('');
    fr.readAsDataURL(file);
  });
}

window.__petstarwayGhPagesBackend = true;
const nativeFetch = window.fetch.bind(window);
window.fetch = async function patchedGhFetch(input, init = {}) {
  const rawUrl = typeof input === 'string' ? input : input?.url || '';
  const u = new URL(rawUrl, location.href);
  if (!u.pathname.includes('/__localdb/') && !u.pathname.startsWith('/api/site/stats') && !(u.origin === location.origin && u.pathname.endsWith('/api/occupancy'))) {
    return nativeFetch(input, init);
  }

  const method = (init.method || (typeof input !== 'string' && input?.method) || 'GET').toUpperCase();
  const db = loadDb();
  const idx = u.pathname.indexOf('/__localdb');
  const route = idx >= 0 ? u.pathname.slice(idx + '/__localdb'.length) : u.pathname;

  const parseJson = async () => {
    if (!init.body) return {};
    if (typeof init.body === 'string') return JSON.parse(init.body || '{}');
    return {};
  };

  // --- Auth endpoints ---
  if (route === '/auth/providers') {
    const rec = db.users.map((x) => ({ email: x.email, displayName: x.displayName }));
    return jsonResp(200, {
      providers: {
        google: { configured: false, recent: rec },
        kakao: { configured: false, recent: rec },
        apple: { configured: false, recent: rec },
        email: { configured: true, recent: rec },
      },
    });
  }
  if (route === '/auth/session') {
    return jsonResp(200, { authenticated: !!db.sessionUser, user: db.sessionUser });
  }
  if (route === '/auth/logout' && method === 'POST') {
    db.sessionUser = null;
    saveDb(db);
    return jsonResp(200, { ok: true });
  }
  if ((route === '/auth/social-dev' || route === '/auth/email/login' || route === '/auth/email/register') && method === 'POST') {
    const body = await parseJson();
    const email = String(body.email || 'guardian@petstarway.local').trim().toLowerCase();
    const displayName = String(body.displayName || email.split('@')[0] || '별빛 보호자').trim();
    const provider = body.provider || 'email';
    let user = db.users.find((x) => x.email === email);
    if (!user) {
      user = {
        id: 'u-' + Math.random().toString(36).slice(2, 10),
        email,
        displayName,
        provider,
        role: 'guardian',
        isAdmin: false,
      };
      db.users.unshift(user);
    } else {
      user.role = 'guardian';
      user.isAdmin = false;
    }
    db.sessionUser = user;
    saveDb(db);
    return jsonResp(200, { ok: true, user });
  }
  if (route === '/auth/admin/overview') {
    return jsonResp(200, { users: db.users, stats: { userCount: db.users.length, memorialCount: db.memorials.length } });
  }
  if (route.startsWith('/auth/memorial-extras')) {
    return jsonResp(200, { ok: true, anniversaries: [], familyMembers: [] });
  }

  // --- Core v012 Account / Seat API ---
  if (route === '/api/session') {
    if (!db.sessionUser) return jsonResp(401, { error: '로그인이 필요합니다.' });
    return jsonResp(200, {
      sub: db.sessionUser.id,
      contract: 'v006',
      capabilities: ['theme2-private-spaces'],
    });
  }
  if (route === '/api/account/profile') {
    if (!db.sessionUser) return jsonResp(401, { error: '로그인이 필요합니다.' });
    if (method === 'PATCH') {
      const b = await parseJson();
      if (b.displayName) db.sessionUser.displayName = String(b.displayName).slice(0, 30);
      saveDb(db);
    }
    return jsonResp(200, {
      sub: db.sessionUser.id,
      displayName: db.sessionUser.displayName,
      email: db.sessionUser.email,
      role: db.sessionUser.role || 'guardian',
      isAdmin: !!db.sessionUser.isAdmin,
      provider: db.sessionUser.provider || 'Google',
      linkedProviders: [db.sessionUser.provider || 'google'],
    });
  }
  if (route === '/api/launch-access') {
    return jsonResp(200, {
      status: 'OPEN',
      canRegister: true,
      seatCheckout: false,
      automaticBilling: false,
      startsAt: '2026-01-01T00:00:00+09:00',
      endsAt: '2027-12-31T23:59:59+09:00',
      environment: 'local',
    });
  }
  if (route === '/api/seat-payments/capabilities') {
    return jsonResp(200, { enabled: false, mode: 'local-db' });
  }
  if (route === '/api/occupancy' || u.pathname.endsWith('/api/occupancy')) {
    const occSet = new Set([
      ...db.memorials.map((m) => m.seatId),
    ]);
    const allSeats = [];
    for (let g = 1; g <= 10; g++) {
      const gs = String(g).padStart(2, '0');
      for (let w = 1; w <= 5; w++) {
        const ws = String(w).padStart(2, '0');
        for (let r = 1; r <= 4; r++) {
          for (let c = 1; c <= 5; c++) {
            const seatId = 'T2-G' + gs + '-W' + ws + '-R' + r + '-C' + String(c).padStart(2, '0');
            allSeats.push({ seatId, occupied: occSet.has(seatId) });
          }
        }
      }
    }
    return jsonResp(200, { seats: allSeats });
  }
  if (route === '/api/seats') {
    return jsonResp(200, { occupied: db.memorials.map((m) => m.seatId) });
  }
  // 장난감 공방 미리보기: 사진은 이 브라우저 안에서만 받은 척 번호만 돌려줌(서버 저장 없음). 결제는 intl-checkout 시험창. (2026-12-22)
  // shortcut: 사진은 이 탭 메모리에만 둠(새로고침하면 미리보기 그림이 사라짐), 미리보기 전용이라 충분
  if (route === '/api/shop/photos' && method === 'POST') {
    const b = await parseJson(), id = 'ph_preview_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    previewToyPhotos.set(id, { mime: b.mime || 'image/png', data: b.dataBase64 || '' });
    return jsonResp(200, { photo: { id } });
  }
  if (route.startsWith('/api/shop/photos/') && method === 'GET') {
    const p = previewToyPhotos.get(route.slice('/api/shop/photos/'.length));
    if (!p) return jsonResp(404, {});
    return new Response(Uint8Array.from(atob(p.data), (c) => c.charCodeAt(0)), { status: 200, headers: { 'Content-Type': p.mime } });
  }
  // 2026-12-29: 도미니온 오브젝트로 만든 장난감(이 브라우저 IndexedDB)을 내 장난감·자리·테마 진열장에 보여 줌
  if (route === '/api/shop/mine') {
    const { dobjToys } = await import('./dobj-toy.js?v=20261230dobj5');
    const toys = db.sessionUser ? (await dobjToys().catch(() => [])).filter((t) => t.owner === db.sessionUser.id).map((t) => ({ id: t.id, name: t.name, kind: 'tripo-dobj', glb: true, dobj: true, placement: { status: t.seatId ? 'PLACED' : 'STORED', seatId: t.seatId, memorialId: t.memorialId, x: 0, z: -0.09, rotation: 0, scale: 0.5, version: 1 } })) : [];
    return jsonResp(200, { items: [], assets: [], toys });
  }
  if (route.startsWith('/api/shop/assets/') && route.endsWith('/glb')) {
    const { dobjToys } = await import('./dobj-toy.js?v=20261230dobj5');
    const t = db.sessionUser && (await dobjToys('get', route.split('/')[4]).catch(() => null));
    if (!t || t.owner !== db.sessionUser.id) return jsonResp(404, {});
    return new Response(t.glb, { status: 200, headers: { 'Content-Type': 'model/gltf-binary' } });
  }
  if (route === '/api/memorials/mine') {
    if (!db.sessionUser) return jsonResp(401, { error: '로그인이 필요합니다.' });
    const mine = db.memorials.filter((m) => m.ownerId === db.sessionUser.id).map((m) => ({ ...m, mine: true }));
    return jsonResp(200, { memorials: mine, nextCursor: null });
  }
  if (route === '/api/memorials' && method === 'GET') {
    const list = db.memorials.map((m) => ({ ...m, mine: !!db.sessionUser && m.ownerId === db.sessionUser.id }));
    return jsonResp(200, { memorials: list, nextCursor: null });
  }
  if (route === '/api/memorials' && method === 'POST') {
    if (!db.sessionUser) return jsonResp(401, { error: '로그인이 필요합니다.' });
    const fd = init.body instanceof FormData ? init.body : null;
    const reqId = fd?.get('requestId') || 'req-' + Date.now();
    const seatId = String(fd?.get('seatId') || 'T2-G01-W03-R4-C01');
    const name = String(fd?.get('name') || '우리 아이');
    const ageRaw = fd?.get('age');
    const age = ageRaw === '' || ageRaw === null ? '' : Number(ageRaw);
    const description = String(fd?.get('description') || '');
    const visibility = String(fd?.get('visibility') || 'public');
    const photoFile = fd?.get('photo');
    const photoDataUrl = photoFile instanceof Blob ? await shrinkPhoto(photoFile) : '';
    const nowIso = new Date().toISOString();
    const mem = {
      id: 'mem-' + seatId,
      seatId,
      themeId: 'theme2',
      ownerId: db.sessionUser.id,
      name,
      age,
      description,
      visibility,
      photoDataUrl,
      photoUrl: photoDataUrl ? '/api/spaces/mem-' + seatId + '/photo?variant=photo' : null,
      photoRevision: nowIso,
      updatedAt: nowIso,
      serviceTerms: 'FREE_PREVIEW',
      accessStartsAt: '2026-01-01T00:00:00+09:00',
      accessEndsAt: '2027-12-31T23:59:59+09:00',
    };
    db.memorials = [...db.memorials.filter((x) => x.seatId !== seatId), mem];
    db.requests[reqId] = { state: 'COMMITTED', memorial: { ...mem, mine: true } };
    if (!saveDb(db)) return jsonResp(507, { error: '브라우저 저장 공간이 부족해요. 더 작은 사진으로 다시 시도해 주세요. 사진과 입력은 유지됩니다.' });
    return jsonResp(200, { memorial: { ...mem, mine: true } });
  }
  if (route.startsWith('/api/memorials/') && (method === 'PATCH' || method === 'DELETE')) {
    if (!db.sessionUser) return jsonResp(401, { error: '로그인이 필요합니다.' });
    const memId = decodeURIComponent(route.slice('/api/memorials/'.length));
    const idxMem = db.memorials.findIndex((m) => m.id === memId);
    if (idxMem < 0) return jsonResp(404, { error: '자리를 찾지 못했습니다.' });
    if (method === 'DELETE') {
      db.memorials.splice(idxMem, 1);
      saveDb(db);
      return jsonResp(200, { deleted: true });
    }
    const fd = init.body instanceof FormData ? init.body : null;
    const cur = db.memorials[idxMem];
    if (fd?.get('name')) cur.name = String(fd.get('name'));
    if (fd?.get('age') !== null) cur.age = fd.get('age') === '' ? '' : Number(fd.get('age'));
    if (fd?.get('description') !== null) cur.description = String(fd.get('description'));
    const pf = fd?.get('photo');
    if (pf instanceof Blob) {
      cur.photoDataUrl = await shrinkPhoto(pf);
      cur.photoUrl = '/api/spaces/' + cur.id + '/photo?variant=photo';
    }
    cur.updatedAt = new Date().toISOString();
    cur.photoRevision = cur.updatedAt;
    saveDb(db);
    return jsonResp(200, { memorial: { ...cur, mine: true } });
  }
  if (route.startsWith('/api/requests/')) {
    const rid = decodeURIComponent(route.slice('/api/requests/'.length));
    return jsonResp(200, db.requests[rid] || { state: 'NONE' });
  }
  // 정원 단위 공개 자리 목록 (2026-12-11): 없으면 빈자리 상세가 'map' 오류로 멈춤
  if (route === '/api/spaces' && method === 'GET') {
    const garden = String(u.searchParams.get('garden') || '');
    const list = db.memorials
      .filter((m) => String(m.seatId || '').split('-')[1] === garden)
      .map((m) => ({ ...m, mine: !!db.sessionUser && m.ownerId === db.sessionUser.id }))
      .filter((m) => m.mine || m.visibility === 'public')
      .map((m) => ({ memorial: m, firstAvailable: !!m.description, lettersPublic: true }));
    return jsonResp(200, { spaces: list, nextCursor: null });
  }
  if (route.startsWith('/api/spaces/')) {
    const rest = route.slice('/api/spaces/'.length);
    if (rest.endsWith('/photo')) {
      const memId = decodeURIComponent(rest.slice(0, -'/photo'.length));
      const mem = db.memorials.find((m) => m.id === memId);
      if (!mem?.photoDataUrl) return jsonResp(404, {});
      return new Response(dataUrlToBlob(mem.photoDataUrl), { status: 200 });
    }
    const memId = decodeURIComponent(rest.split('/')[0]);
    const mem = db.memorials.find((m) => m.id === memId);
    if (!mem) return jsonResp(404, { error: '비어 있는 자리입니다.' });
    const mine = !!db.sessionUser && mem.ownerId === db.sessionUser.id;
    return jsonResp(200, {
      memorial: { ...mem, mine },
      canReadLetters: true,
      firstAvailable: !!mem.description,
      first: mem.description ? { id: 'l-1', body: mem.description, createdAt: mem.updatedAt } : null,
      lettersPublic: true,
      flowerCount: 1,
      decor: { vase: { on: true }, flowers: { on: true, color: 'lavender' }, candle: { on: true } },
    });
  }

  // --- AI Theme Generator (Gemini Interactions API + Compositional 3D Engine) ---
  if (route === '/ai/theme-quota') {
    const limit = db.aiQuota.passUnlocked ? 999 : 30;
    return jsonResp(200, {
      passUnlocked: db.aiQuota.passUnlocked,
      used: db.aiQuota.used,
      limit,
      remaining: Math.max(1, limit - (db.aiQuota.used || 0)),
      geminiServerConfigured: false,
      engineLabel: 'Gemini AI 통합 커스텀 엔진',
    });
  }
  if (route === '/ai/unlock-pass' && method === 'POST') {
    db.aiQuota.passUnlocked = true;
    saveDb(db);
    return jsonResp(200, { ok: true, quota: { passUnlocked: true, used: db.aiQuota.used, limit: 999, remaining: Math.max(1, 999 - (db.aiQuota.used || 0)) } });
  }
  if (route === '/ai/generate-theme' && method === 'POST') {
    const b = await parseJson();
    const limit = db.aiQuota.passUnlocked ? 999 : 30;
    db.aiQuota.used = Math.min(limit, (db.aiQuota.used || 0) + 1);
    saveDb(db);
    let out = null;
    let engine = 'gemini-compositional-engine';
    const gemKey = String(b.geminiApiKey || '').trim();
    if (gemKey) {
      try {
        const gem = await callGeminiThemeAI({
          apiKey: gemKey,
          prompt: b.prompt || '',
          scope: b.scope || 'all',
          photoBase64: b.photoBase64 || '',
        });
        out = gem.output;
        engine = 'google-' + gem.modelUsed;
      } catch {
        out = null;
      }
    }
    if (!out) {
      out = generateLocalTheme({ prompt: b.prompt || '', scope: b.scope || 'all', photoPalette: b.photoPalette || null });
    }
    return jsonResp(200, {
      ok: true,
      engine,
      scope: b.scope || 'all',
      ...out,
      quota: { passUnlocked: db.aiQuota.passUnlocked, used: db.aiQuota.used, limit, remaining: Math.max(1, limit - db.aiQuota.used) },
    });
  }

  // --- Social / Prayers / Candles / Hugs ---
  if (route.startsWith('/social/prayers')) {
    if (method === 'POST') {
      db.prayersToday = Math.min(2, (db.prayersToday || 0) + 1);
      saveDb(db);
    }
    return jsonResp(200, { ok: true, remaining: Math.max(0, 2 - (db.prayersToday || 0)), limit: 2 });
  }
  if (route.startsWith('/social/')) {
    return jsonResp(200, { ok: true, ceremonies: db.ceremonies || [], candles: db.candles || [] });
  }
  if (u.pathname.startsWith('/api/site/stats') || route.startsWith('/api/site/stats')) {
    // GitHub 프리뷰에는 여러 사람 접속을 셀 서버가 없음 → 숫자를 지어내지 않고 '집계 없음'으로 답함 (2026-12-11)
    return jsonResp(200, { unavailable: 'preview' });
  }

  return jsonResp(200, { ok: true });
};

const previewToyPhotos = new Map();

// Quietly stub EventSource for /__localdb/social/events on static GitHub Pages
const NativeEventSource = window.EventSource;
if (NativeEventSource) {
  window.EventSource = function PatchedEventSource(url, cfg) {
    if (String(url).includes('/__localdb/')) {
      const dummy = new EventTarget();
      dummy.close = () => {};
      dummy.readyState = 1;
      return dummy;
    }
    return new NativeEventSource(url, cfg);
  };
}
