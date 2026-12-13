/**
 * PetStarWay · 별빛 숲 8대 부가기능 통합 모듈
 * 1. 포옹하기 (말 없는 위로 · 3D 빛 파동 이펙트)
 * 2. 동시접속자 수 단계적 표시 (초반 촛불/실시간 추모 알림 → 일정 인원 이상 시 동접자 전환)
 * 3. 중앙 벚꽃나무 '소원등 날리기' (실제 3D 발광 소원등 상승 애니메이션)
 * 4. 촛불 켜기 & 5종 꽃 선택 헌화 (누적 촛불 + 꽃말 + 3D 촛불/꽃 배치)
 * 5. '촛불 기다리는 아이' 방문 & 알림·답방 루프
 * 6. BGM & 밤바람 환경음 토글 (Web Audio API 무외부파일 합성)
 * 7. 생일·기일 D-Day 알림 & 가족 공동 관리 (초대 링크 + 공개 범위)
 * 8. SNS 공유 카드 저장 (실제 3D 정원 캡처 + 9:16/1:1 템플릿 PNG 다운로드)
 */

import { josaOnly } from './ko-josa.js?v=20261212k3';
import { mountStarlightSocial } from './starlight-social.js?v=20261211t5y';
import { createSkyPurposeBillboard } from './starlight-billboard.js?v=20261213k53';
import { mountStarlightThemeCustomizer } from './starlight-themes.js?v=20261212k4';
import { createPlazaWoodenBoards } from './starlight-plaza-boards.js?v=20261211t5y';
import { createSunsetHillTheme } from './starlight-sunset-hill.js?v=20261211pf2';
import { shText } from './starlight-sunset-i18n.js?v=20261201i18n';
import { SUPPORTED_LANGUAGES, getLang, setLang, t, applyCoreDomTranslations, applyKoMapToTree } from './starlight-i18n.js?v=20261130bd';
import { MODALS_KO_MAP } from './starlight-modals-i18n.js?v=20261130bd';
import { CORE_KO_MAP } from './starlight-core-i18n.js?v=20261130bd';
import { SOMANG_PROFILE } from './starlight-pet-albums.js';
import { tx as trX } from './starlight-extra-i18n.js?v=20261213i2';

const STORAGE_KEY = 'petstarway_starlight_addons_v1';
const ONLINE_THRESHOLD = 15;

const FLOWERS = [
  { id: 'chrysanthemum', name: '흰 국화', emoji: '🌼', meaning: '영원한 기억과 추모', color: 0xfff8e8 },
  { id: 'hydrangea', name: '파란 수국', emoji: '💠', meaning: '진심 어린 위로', color: 0x6ea0ff },
  { id: 'cherry', name: '분홍 벚꽃', emoji: '🌸', meaning: '함께한 아름다운 봄날', color: 0xffb3d6 },
  { id: 'sunflower', name: '노란 해바라기', emoji: '🌻', meaning: '변치 않는 사랑', color: 0xffd24c },
  { id: 'lavender', name: '연보라 라벤더', emoji: '🪻', meaning: '평온한 안식', color: 0xb996ff },
];

const LANTERN_COLORS = [
  { id: 'gold', name: '따뜻한 금빛', hex: 0xffcf77, glow: '#ffd68a', top: '#e28f3b', mid: '#ffcb6b', core: '#fff6cf' },
  { id: 'blossom', name: '벚꽃 분홍', hex: 0xffa6cf, glow: '#ffb6d8', top: '#d46b9d', mid: '#ffa9d0', core: '#fff0f7' },
  { id: 'moon', name: '별빛 연보라', hex: 0xc2a8ff, glow: '#ceb9ff', top: '#7f67c8', mid: '#c4abff', core: '#f4eeff' },
];

const BLOCKED_LANTERN_PATTERNS = [
  /https?:\/\//i,
  /www\./i,
  /시발|씨발|병신|개새|지랄|꺼져|죽어|광고|카톡\s*문의|텔레그램/i,
  /\b(fuck|shit|bitch|spam|casino)\b/i,
];

function validateLanternMessage(text) {
  if (!text) return '';
  if (BLOCKED_LANTERN_PATTERNS.some((re) => re.test(text))) {
    return '따뜻한 추모 공간입니다. 비속어나 외부 링크·광고 문구는 띄울 수 없어요.';
  }
  return '';
}

const DEFAULT_WAITING_PETS_REMOVED = [
  { ...SOMANG_PROFILE, candles: 0, hugs: 5 },
  { id: 'w-coco', name: '코코', species: '코리안 숏헤어', gardenIndex: 3, slotLabel: '정원 04 · 수국 옆자리', quote: '창가 햇볕 아래서 골골송 불러주던 작은 천사', candles: 0, hugs: 1 },
  { id: 'w-maru', name: '마루', species: '시바견', gardenIndex: 5, slotLabel: '정원 06 · 벚꽃 전망', quote: '문 앞에서 항상 꼬리 치며 반겨주던 든든한 친구', candles: 2, hugs: 3 },
  { id: 'w-dubu', name: '두부', species: '비숑 프리제', gardenIndex: 7, slotLabel: '정원 08 · 등나무 아래', quote: '눈처럼 하얗고 포근했던 14년의 선물', candles: 0, hugs: 0 },
];

const DEFAULT_NOTIFICATIONS_REMOVED = [
  { id: 'n-2', sender: '봄날의기억', petName: '코코', gardenIndex: 3, action: '따뜻한 포옹을 보내주었어요 🤗', time: '12분 전', visitedBack: false },
  { id: 'n-3', sender: '별하늘가족', petName: '마루', gardenIndex: 5, action: '분홍 벚꽃을 헌화했어요 🌸', time: '1시간 전', visitedBack: false },
];

const AMBIENT_TOASTS = [
  '🤗 정원 산책로에서 따뜻한 포옹의 빛이 나누어졌어요',
  '🏮 중앙 벚꽃나무 광장에서 소원등이 밤하늘로 떠올랐어요',
];

function loadState() {
  const now = new Date();
  const todayMonth = now.getMonth() + 1;
  const todayDay = now.getDate();
  const fallback = {
    todayCandles: 0,
    todayHugs: 0,
    myCandles: 0,
    candleLitUntil: null,
    selectedFlower: 'chrysanthemum',
    placedTributes: [],
    presenceDemoHigh: false, // false: 초반 촛불 모드(<15), true: 동접자 모드(>=15)
    waitingPets: [],
    // 예시 알림·소원등·기념일은 넣지 않음 (2026-12-06 태현님 요청: 보리·코코 같은 예시 제거) — 보호자가 직접 등록한 것만 표시
    notifications: [],
    lanternHistory: [],
    anniversaries: [],
    privacyScope: 'family',
    familyMembers: [
      { id: 'f-1', name: '나 (대표 보호자)', role: '소유자' },
    ],
    sharePetName: '',
    shareQuote: '별빛 숲에서 오늘도 너를 기억해',
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...fallback, somangSeeded: true };
    const merged = { ...fallback, ...JSON.parse(raw) };
    if (Array.isArray(merged.waitingPets)) merged.waitingPets = merged.waitingPets.filter((p) => p?.id !== 'w-bori' && p?.name !== '보리');
    if (Array.isArray(merged.notifications)) merged.notifications = merged.notifications.filter((n) => n?.id !== 'n-1' && n?.petName !== '보리');
    if (Array.isArray(merged.anniversaries)) merged.anniversaries = merged.anniversaries.filter((a) => a?.petName !== '보리');
    if (merged.sharePetName === '보리' || merged.sharePetName === '코코') merged.sharePetName = '';
    // 예전 버전이 넣어 둔 예시 데이터 제거
    const SAMPLE_IDS = new Set(['a-1', 'a-2', 'n-1', 'n-2', 'n-3', 'lh-1', 'lh-2', 'f-2', 'w-coco', 'w-maru', 'w-dubu', 'w-somang', 'w-bori']);
    for (const k of ['anniversaries', 'notifications', 'lanternHistory', 'familyMembers', 'waitingPets']) if (Array.isArray(merged[k])) merged[k] = merged[k].filter((x) => !SAMPLE_IDS.has(x?.id));
    if (!merged.realCountsV1) {
      merged.realCountsV1 = true;
      merged.todayCandles = 0;
      merged.todayHugs = 0;
      merged.myCandles = Array.isArray(merged.placedTributes) ? merged.placedTributes.filter((t) => t?.kind === 'candle').length : 0;
      merged.presenceDemoHigh = false;
    }
    merged.somangSeeded = true;
    if (!merged.somangSeeded) {
      merged.somangSeeded = true;
      if (Array.isArray(merged.waitingPets) && !merged.waitingPets.some((p) => p.id === 'w-somang')) {
        merged.waitingPets.unshift({ ...SOMANG_PROFILE, candles: 0, hugs: 5 });
      }
    }
    return merged;
  } catch {
    return { ...fallback, somangSeeded: true };
  }
}

let saveTimer = null;
function saveState(state) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota/private mode errors
    }
  }, 120);
}

function daysInCalendarMonth(year, month) {
  return new Date(year || 2024, month, 0).getDate();
}

function computeDDay(month, day, year = null, label = '') {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const clampedDay = Math.min(day, daysInCalendarMonth(now.getFullYear(), month));
  let targetYear = now.getFullYear();
  let target = new Date(targetYear, month - 1, clampedDay);
  if (target < today) {
    targetYear += 1;
    target = new Date(targetYear, month - 1, Math.min(day, daysInCalendarMonth(targetYear, month)));
  }
  const diff = Math.round((target - today) / 86400000);
  let milestone = '';
  if (Number.isInteger(year) && year > 1900 && targetYear >= year) {
    const years = targetYear - year;
    if (years > 0) {
      if (label.includes('기일')) milestone = `${years}주기`;
      else if (label.includes('생일')) milestone = `${years}번째 생일`;
      else milestone = `${years}주년`;
    }
  }
  if (diff === 0) return { days: 0, label: milestone ? `D-Day · ${milestone}` : 'D-Day · 오늘', milestone };
  return { days: diff, label: milestone ? `D-${diff} · ${milestone}` : `D-${diff}`, milestone };
}

function todayDateInputValue() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function copyTextReliable(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall back to execCommand below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return Boolean(ok);
  } catch {
    return false;
  }
}

function downloadAnniversaryIcs(anniv) {
  const pad2 = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const baseYear = now.getFullYear();
  const startDate = `${baseYear}${pad2(anniv.month)}${pad2(Math.min(anniv.day, daysInCalendarMonth(baseYear, anniv.month)))}`;
  const stamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const summary = esc(`[PetStarWay] ${anniv.petName} · ${anniv.label}`);
  const desc = esc(`별빛 숲에서 ${anniv.petName}의 ${anniv.label}을 기억하는 날입니다.`);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PetStarWay//Starlight Forest//KO',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${anniv.id}@petstarway.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${startDate}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${summary}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `petstarway-${anniv.petName}-${anniv.month}-${anniv.day}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
  const clean = String(text || '').trim();
  if (!clean) return [''];
  const lines = [];
  let current = '';
  for (const ch of [...clean]) {
    const candidate = current + ch;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        let trimmed = current;
        while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(`${trimmed}…`);
        current = '';
        break;
      }
      if (current) lines.push(current);
      current = ch === ' ' ? '' : ch;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/* 6. Suno 2곡 순차 자동전환·무한반복 플레이리스트 ("Quiet Things" -> "A Hundred Little Ways" -> 반복) */
const SUNO_BGM_PLAYLIST = [
  {
    index: 0,
    num: 1,
    title: 'Quiet Things',
    shareUrl: 'https://suno.com/s/QkJin2Gdqr0CyhR5',
    clipId: 'c837a5e2-ea2d-49d8-835b-c2a7ff03a9e6',
    durationSec: 174.12,
    durationLabel: '2:54',
  },
  {
    index: 1,
    num: 2,
    title: 'A Hundred Little Ways',
    shareUrl: 'https://suno.com/s/hwJU086dXJ2UGcgA',
    clipId: 'c0e67a5e-2f02-4af0-8d3e-35a6b3d905c8',
    durationSec: 202.52,
    durationLabel: '3:23',
  },
];
const BGM_PREF_KEY = 'petstarway_bgm_pref_v3';
const BGM_IDB_NAME = 'petstarway_bgm_store_v1';

function buildSunoEmbedUrl(clipId, autoplay = false) {
  return 'https://suno.com/embed/' + clipId + (autoplay ? '?autoplay=1' : '');
}

function openBgmIdb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(BGM_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('files')) {
        req.result.createObjectStore('files');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveCustomBgmBlob(blob, name) {
  try {
    const db = await openBgmIdb();
    await new Promise((res, rej) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put({ blob, name }, 'custom_bgm');
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
  } catch {}
}

async function loadCustomBgmBlob() {
  try {
    const db = await openBgmIdb();
    return await new Promise((res) => {
      const tx = db.transaction('files', 'readonly');
      const r = tx.objectStore('files').get('custom_bgm');
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}

async function clearCustomBgmBlob() {
  try {
    const db = await openBgmIdb();
    await new Promise((res) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').delete('custom_bgm');
      tx.oncomplete = res;
      tx.onerror = res;
    });
  } catch {}
}

function createStarlightAudio(onChange = () => {}) {
  let ctx = null;
  let masterAmbient = null;
  let windNode = null;
  let playing = false;
  let currentIdx = 0;
  let trackElapsedSec = 0;
  let lastTickAt = 0;
  let tickTimer = null;
  let transitionCount = 0;
  let hasCustomMp3 = false;
  let customTrackName = '';
  let customObjUrl = null;
  let bgmVol = 0.65;
  let ambVol = 0.25;
  let iframeMountCb = null;

  try {
    const raw = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      if (typeof raw.bgmVol === 'number') bgmVol = Math.max(0, Math.min(1, raw.bgmVol));
      if (typeof raw.ambVol === 'number') ambVol = Math.max(0, Math.min(1, raw.ambVol));
      if (Number.isInteger(raw.currentIdx)) currentIdx = ((raw.currentIdx % SUNO_BGM_PLAYLIST.length) + SUNO_BGM_PLAYLIST.length) % SUNO_BGM_PLAYLIST.length;
    }
  } catch {}

  function savePref(userMuted = null) {
    try {
      const prev = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || '{}') || {};
      localStorage.setItem(
        BGM_PREF_KEY,
        JSON.stringify({
          bgmVol,
          ambVol,
          currentIdx,
          userMuted: userMuted === null ? Boolean(prev.userMuted) : Boolean(userMuted),
        })
      );
    } catch {}
  }

  function isUserMuted() {
    try {
      const prev = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || '{}') || {};
      return Boolean(prev.userMuted);
    } catch {
      return false;
    }
  }

  const audioEl = new Audio();
  audioEl.loop = true;
  audioEl.playsInline = true;
  audioEl.volume = bgmVol;

  let overrideClip = null;
  function getCurrentSunoSpec() {
    return overrideClip || SUNO_BGM_PLAYLIST[currentIdx] || SUNO_BGM_PLAYLIST[0];
  }

  function syncDebugState() {
    if (typeof window !== 'undefined') {
      const cur = getCurrentSunoSpec();
      window.__bgmState = {
        playlistSize: SUNO_BGM_PLAYLIST.length,
        currentTrackIndex: currentIdx,
        currentTrackNum: cur.num,
        track: hasCustomMp3 ? customTrackName : cur.title,
        shareUrl: cur.shareUrl,
        sunoEmbedUrl: buildSunoEmbedUrl(cur.clipId, playing),
        durationSec: cur.durationSec,
        elapsedSec: Number(trackElapsedSec.toFixed(1)),
        transitionCount,
        mode: hasCustomMp3 ? 'custom-mp3-loop' : 'suno-2song-playlist-loop',
        playing,
        ambientVolume: Number(ambVol.toFixed(2)),
        bgmVolume: Number(bgmVol.toFixed(2)),
      };
    }
  }

  void loadCustomBgmBlob().then((rec) => {
    if (rec?.blob instanceof Blob) {
      if (customObjUrl) URL.revokeObjectURL(customObjUrl);
      customObjUrl = URL.createObjectURL(rec.blob);
      audioEl.src = customObjUrl;
      hasCustomMp3 = true;
      customTrackName = rec.name || '커스텀 배경음악';
      syncDebugState();
      onChange();
    }
  });

  function ensureAmbientContext() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterAmbient = ctx.createGain();
    masterAmbient.gain.value = ambVol * 0.14;
    masterAmbient.connect(ctx.destination);

    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.9;

    source.connect(filter);
    filter.connect(masterAmbient);
    source.start();
    windNode = source;
  }

  function startPlaylistClock() {
    clearInterval(tickTimer);
    lastTickAt = performance.now();
    tickTimer = setInterval(() => {
      if (!playing || hasCustomMp3) return;
      const now = performance.now();
      const dt = Math.max(0, Math.min(2.0, (now - lastTickAt) / 1000));
      lastTickAt = now;
      trackElapsedSec += dt;
      const cur = getCurrentSunoSpec();
      // 임베드 초기 로딩 + autoplay=1 지연(~1.6s)을 감안하여 곡 종료 시점에 다음 곡으로 자동 전환 후 2곡 무한 순환!
      if (trackElapsedSec >= cur.durationSec + 1.6) {
        advanceToNextTrack({ autoTriggered: true });
        return;
      }
      syncDebugState();
      onChange();
    }, 500);
  }

  function stopPlaylistClock() {
    clearInterval(tickTimer);
    tickTimer = null;
  }

  function advanceToNextTrack({ autoTriggered = false } = {}) {
    currentIdx = (currentIdx + 1) % SUNO_BGM_PLAYLIST.length;
    trackElapsedSec = 0;
    transitionCount += 1;
    savePref(false);
    if (playing && !hasCustomMp3) {
      iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, true));
      startPlaylistClock();
    } else if (!hasCustomMp3) {
      iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, false));
    }
    syncDebugState();
    onChange({ switchedTrack: getCurrentSunoSpec(), autoTriggered });
  }

  function selectTrack(idx, { playNow = true } = {}) {
    currentIdx = ((idx % SUNO_BGM_PLAYLIST.length) + SUNO_BGM_PLAYLIST.length) % SUNO_BGM_PLAYLIST.length;
    trackElapsedSec = 0;
    savePref(playNow ? false : null);
    if (playNow) {
      void start({ reloadIframe: true });
    } else if (!hasCustomMp3) {
      iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, false));
      syncDebugState();
      onChange();
    }
  }

  let globalMuted = false;
  let wasPlayingBeforeGlobalMute = false;
  try { globalMuted = localStorage.getItem('petstarway_global_mute_v1') === '1'; } catch {}
  if (typeof window !== 'undefined') {
    window.__petstarwayMuted = globalMuted;
  }
  audioEl.muted = globalMuted;

  async function start({ reloadIframe = true } = {}) {
    if (globalMuted) return false;
    ensureAmbientContext();
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {});
    if (ctx && masterAmbient) {
      masterAmbient.gain.setTargetAtTime(ambVol * 0.14, ctx.currentTime, 0.2);
    }
    playing = true;
    savePref(false);
    if (hasCustomMp3) {
      stopPlaylistClock();
      audioEl.volume = bgmVol;
      await audioEl.play().catch(() => {});
    } else {
      if (reloadIframe) {
        trackElapsedSec = 0;
        iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, true));
      }
      startPlaylistClock();
    }
    syncDebugState();
    onChange();
    return true;
  }

  function stop({ persistMute = true } = {}) {
    playing = false;
    stopPlaylistClock();
    if (hasCustomMp3) {
      audioEl.pause();
    } else {
      // 정지 시 iframe을 자동재생 없는 대기 상태로 전환해 즉시 소리 중지 보장 + 포커스 잠김 0%
      iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, false));
    }
    if (ctx && masterAmbient) {
      masterAmbient.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
    }
    if (persistMute) savePref(true);
    syncDebugState();
    onChange();
  }

  // 사이트 접속 즉시(160ms) 1번 곡("Quiet Things")부터 자동 재생 시작 + 브라우저 정책으로 오디오가 일시 보류된 새 탭의 경우 첫 입력 즉시 무중단 재점화!
  let gestureFallbackNeeded = false;
  setTimeout(() => {
    if (isUserMuted() || globalMuted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let blockedByBrowserPolicy = false;
    if (AudioCtx) {
      try {
        const probe = new AudioCtx();
        blockedByBrowserPolicy = probe.state === 'suspended';
        void probe.close().catch(() => {});
      } catch {}
    }
    gestureFallbackNeeded = blockedByBrowserPolicy;
    void start({ reloadIframe: true });
  }, 160);

  function onFirstGardenGesture(e) {
    if (!gestureFallbackNeeded) return;
    gestureFallbackNeeded = false;
    if (e?.target?.closest?.('#slBgmBtn, #slAudioPopover')) return;
    if (!isUserMuted() && !globalMuted) {
      void start({ reloadIframe: true });
    }
  }
  window.addEventListener('petstarway-mute-change', (e) => {
    const next = Boolean(e?.detail?.muted);
    globalMuted = next;
    if (typeof window !== 'undefined') window.__petstarwayMuted = next;
    audioEl.muted = next;
    try {
      for (const el of document.querySelectorAll('audio, video')) {
        el.muted = next;
      }
    } catch {}
    if (next) {
      wasPlayingBeforeGlobalMute = playing;
      if (playing) stop({ persistMute: false });
      else if (ctx && masterAmbient) masterAmbient.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    } else if ((wasPlayingBeforeGlobalMute || !playing) && !isUserMuted()) { // 음소거로 새로고침한 뒤 해제해도 음악이 다시 나오게
      wasPlayingBeforeGlobalMute = false;
      void start({ reloadIframe: true });
    }
  });
  window.addEventListener('pointerdown', onFirstGardenGesture, { capture: true, passive: true });
  window.addEventListener('touchstart', onFirstGardenGesture, { capture: true, passive: true });
  window.addEventListener('keydown', onFirstGardenGesture, { capture: true, passive: true });
  window.addEventListener('wheel', onFirstGardenGesture, { capture: true, passive: true });

  if (typeof window !== 'undefined') {
    window.__bgmFastForwardEndForTest = () => {
      trackElapsedSec = getCurrentSunoSpec().durationSec + 2.0;
      advanceToNextTrack({ autoTriggered: true });
      return window.__bgmState;
    };
  }

  syncDebugState();

  return {
    bindIframeLoader(fn) {
      iframeMountCb = fn;
    },
    getPlaylist() {
      return SUNO_BGM_PLAYLIST;
    },
    getCurrentTrack() {
      return getCurrentSunoSpec();
    },
    getElapsedSec() {
      return trackElapsedSec;
    },
    selectTrack,
    nextTrack() {
      if (!playing) {
        selectTrack(currentIdx + 1, { playNow: true });
      } else {
        advanceToNextTrack({ autoTriggered: false });
      }
    },
    toggle() {
      gestureFallbackNeeded = false;
      if (playing) {
        stop({ persistMute: true });
        return Promise.resolve(false);
      }
      return start({ reloadIframe: true });
    },
    enterClipOverride(spec) {
      const wasPlaying = playing;
      overrideClip = spec ? { index: 0, num: 0, durationSec: 210, shareUrl: 'https://suno.com/s/oMEdnMdzKcJYjyLI', ...spec } : null;
      if (playing) stop({ persistMute: false });
      void start({ reloadIframe: true });
      return wasPlaying;
    },
    clearClipOverride(shouldResume = true) {
      overrideClip = null;
      if (playing) stop({ persistMute: false });
      if (shouldResume && !isUserMuted()) {
        return start({ reloadIframe: true });
      }
      iframeMountCb?.('about:blank');
      return Promise.resolve(false);
    },
    markActiveFromIframeClick() {
      gestureFallbackNeeded = false;
      if (!playing) {
        playing = true;
        trackElapsedSec = 0;
        savePref(false);
        ensureAmbientContext();
        if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {});
        if (ctx && masterAmbient) masterAmbient.gain.setTargetAtTime(ambVol * 0.14, ctx.currentTime, 0.2);
        startPlaylistClock();
      }
      syncDebugState();
      onChange();
    },
    async attachCustomFile(file) {
      if (!file) return false;
      gestureFallbackNeeded = false;
      const cleanName = String(file.name || 'Quiet Things').replace(/\.[^.]+$/, '').slice(0, 32);
      await saveCustomBgmBlob(file, cleanName);
      if (customObjUrl) URL.revokeObjectURL(customObjUrl);
      customObjUrl = URL.createObjectURL(file);
      audioEl.src = customObjUrl;
      hasCustomMp3 = true;
      customTrackName = cleanName;
      await start({ reloadIframe: false });
      return true;
    },
    async resetToSunoEmbed() {
      audioEl.pause();
      audioEl.removeAttribute('src');
      if (customObjUrl) URL.revokeObjectURL(customObjUrl);
      customObjUrl = null;
      hasCustomMp3 = false;
      customTrackName = '';
      await clearCustomBgmBlob();
      if (playing) {
        iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, true));
        startPlaylistClock();
      } else {
        iframeMountCb?.(buildSunoEmbedUrl(getCurrentSunoSpec().clipId, false));
      }
      syncDebugState();
      onChange();
    },
    hasCustomMp3() {
      return hasCustomMp3;
    },
    getTrackTitle() {
      return hasCustomMp3 ? customTrackName : getCurrentSunoSpec().title;
    },
    isPlaying() {
      return playing;
    },
    setBgmVolume(v) {
      bgmVol = Math.max(0, Math.min(1, v));
      audioEl.volume = bgmVol;
      savePref(null);
      syncDebugState();
    },
    setAmbientVolume(v) {
      ambVol = Math.max(0, Math.min(1, v));
      if (ambVol > 0.001) ensureAmbientContext();
      if (ctx && masterAmbient && playing) {
        masterAmbient.gain.setTargetAtTime(ambVol * 0.14, ctx.currentTime, 0.1);
      }
      savePref(null);
      syncDebugState();
    },
    getVolumes() {
      return { bgm: bgmVol, ambient: ambVol };
    },
    destroy() {
      stop({ persistMute: false });
      window.removeEventListener('pointerdown', onFirstGardenGesture, { capture: true });
      window.removeEventListener('touchstart', onFirstGardenGesture, { capture: true });
      window.removeEventListener('wheel', onFirstGardenGesture, { capture: true });
      window.removeEventListener('keydown', onFirstGardenGesture, { capture: true });
      try { windNode?.stop(); } catch {}
    },
  };
}

export function mountStarlightAddons({
  T,
  scene,
  renderCamera,
  renderer,
  canvas,
  layout,
  picks = [],
  guideGarden,
  teleportGarden,
  teleportTo,
  travel,
  notify,
  getPosition,
  groundAt,
  profile = null,
  getSelectedSlot = () => null,
  getZoom = () => 1,
  setZoom = () => 1,
  nudgeZoom = () => 1,
  visitor = null,
  renderNow = null,
}) {
  const state = loadState();
  let syncAudioUIRef = () => {};
  const audio = createStarlightAudio((evt) => syncAudioUIRef(evt));

  // 기존 #flowerChoice 드롭다운에도 5종 꽃 반영
  const existingFlowerSelect = document.getElementById('flowerChoice');
  if (existingFlowerSelect) {
    const existingVals = new Set([...existingFlowerSelect.options].map((o) => o.value));
    for (const f of FLOWERS) {
      if (!existingVals.has(f.id)) {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = `${f.name} · ${f.meaning}`;
        existingFlowerSelect.append(opt);
      }
    }
  }

  // ===== 3D 이펙트 그룹 (동적 PointLight 제거 → WebGL 셰이더 재컴파일 0회, 지오메트리/머티리얼 공유) =====
  const fxGroup = new T.Group();
  fxGroup.name = 'StarlightAddonsFX';
  scene.add(fxGroup);

  // ===== 밤하늘 별빛 돔 · 은하수 · 달빛 · 별똥별 그래픽 (fog:false, 0 동적 조명, 60fps 유지) =====
  const nightSkyGroup = new T.Group();
  nightSkyGroup.name = 'StarlightNightSkyDome';
  scene.add(nightSkyGroup);

  function makeSkyGradientTexture() {
    const cv = document.createElement('canvas');
    cv.width = 16;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#091028');
    g.addColorStop(0.28, '#131d3f');
    g.addColorStop(0.52, '#222f52');
    g.addColorStop(0.68, '#283452');
    g.addColorStop(1.0, '#283452');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function makeSoftStarTexture(cross = false) {
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 64;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,248,232,0.88)');
    g.addColorStop(0.6, 'rgba(220,232,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    if (cross) {
      ctx.fillStyle = 'rgba(255,252,240,0.92)';
      ctx.beginPath();
      ctx.moveTo(32, 2); ctx.lineTo(35, 29); ctx.lineTo(62, 32); ctx.lineTo(35, 35);
      ctx.lineTo(32, 62); ctx.lineTo(29, 35); ctx.lineTo(2, 32); ctx.lineTo(29, 29);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  function makeMoonSprite() {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    // 은은한 달무리 후광
    const halo = ctx.createRadialGradient(128, 128, 30, 128, 128, 124);
    halo.addColorStop(0, 'rgba(255, 246, 214, 0.85)');
    halo.addColorStop(0.42, 'rgba(255, 236, 188, 0.32)');
    halo.addColorStop(0.75, 'rgba(186, 204, 255, 0.1)');
    halo.addColorStop(1, 'rgba(186, 204, 255, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 256, 256);

    // 둥근 보름달 본체
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 44, 0, Math.PI * 2);
    ctx.clip();
    const moonGrad = ctx.createRadialGradient(114, 114, 8, 128, 128, 46);
    moonGrad.addColorStop(0, '#fffdf4');
    moonGrad.addColorStop(0.68, '#ffefc8');
    moonGrad.addColorStop(1, '#e7cfa0');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(80, 80, 96, 96);
    // 은은한 달 무늬
    ctx.fillStyle = 'rgba(196, 174, 138, 0.22)';
    ctx.beginPath(); ctx.arc(116, 120, 11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(142, 138, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(136, 108, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const mat = new T.SpriteMaterial({ map: tex, transparent: true, fog: false, depthWrite: false });
    const sp = new T.Sprite(mat);
    sp.position.set(42, 66, -138);
    sp.scale.set(28, 28, 1);
    sp.renderOrder = -5;
    return sp;
  }

  // 깊은 밤하늘 그라데이션 돔 (하단 지평선은 기존 색과 자연스럽게 융합)
  const skyDomeGeo = new T.SphereGeometry(195, 24, 16);
  const skyDomeMat = new T.MeshBasicMaterial({
    map: makeSkyGradientTexture(),
    side: T.BackSide,
    fog: false,
    depthWrite: false,
  });
  const skyDomeMesh = new T.Mesh(skyDomeGeo, skyDomeMat);
  skyDomeMesh.renderOrder = -12;
  nightSkyGroup.add(skyDomeMesh);

  const softStarTex = makeSoftStarTexture(false);
  const crossStarTex = makeSoftStarTexture(true);

  function buildStarLayer(count, size, palette, { radiusMin = 155, radiusMax = 180, milkyWay = false, tex = softStarTex } = {}) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const colorObj = new T.Color();
    for (let i = 0; i < count; i++) {
      let theta, phi;
      if (milkyWay) {
        // 중앙 벚꽃나무 위를 가로지르는 은하수 띠
        const u = (Math.random() - 0.5) * Math.PI * 1.15;
        const spread = (Math.random() - 0.5) * 0.28 + (Math.random() - 0.5) * 0.14;
        const r = radiusMin + Math.random() * (radiusMax - radiusMin);
        const x = Math.sin(u) * r;
        const y = Math.max(18, Math.cos(u) * r * 0.78 + spread * 46);
        const z = -Math.abs(Math.cos(u * 0.55)) * r * 0.65 + spread * 72;
        const len = Math.hypot(x, y, z) || 1;
        positions[i * 3] = (x / len) * r;
        positions[i * 3 + 1] = Math.max(14, (y / len) * r);
        positions[i * 3 + 2] = (z / len) * r;
      } else {
        theta = Math.random() * Math.PI * 2;
        const elev = 0.08 + Math.pow(Math.random(), 0.72) * (Math.PI * 0.44);
        phi = Math.PI / 2 - elev;
        const r = radiusMin + Math.random() * (radiusMax - radiusMin);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      colorObj.set(palette[i % palette.length]);
      colors[i * 3] = colorObj.r;
      colors[i * 3 + 1] = colorObj.g;
      colors[i * 3 + 2] = colorObj.b;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    const mat = new T.PointsMaterial({
      size,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
      sizeAttenuation: true,
    });
    const pts = new T.Points(geo, mat);
    pts.renderOrder = -8;
    nightSkyGroup.add(pts);
    return mat;
  }

  const starMatA = buildStarLayer(720, 2.2, ['#ffffff', '#fff0cf', '#d8e6ff', '#e4d4ff']);
  const starMatB = buildStarLayer(680, 1.5, ['#ffe9b8', '#ffffff', '#c2d8ff', '#ffd6eb']);
  const milkyWayMat = buildStarLayer(520, 1.85, ['#d5c4ff', '#ffe8be', '#ffd2ea', '#c8dcff'], { milkyWay: true });
  const heroStarMat = buildStarLayer(32, 6.2, ['#fff8de', '#ffe5a8', '#e2ecff', '#ffd8ee'], { tex: crossStarTex });
  nightSkyGroup.add(makeMoonSprite());

  // 밤하늘 은은한 순백색 빛방울(보케) 점 레이어 (과하지 않게 30개 골고루 분포)
  function makeSoftWhiteOrbTexture() {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    g.addColorStop(0.24, 'rgba(255, 255, 255, 0.62)');
    g.addColorStop(0.56, 'rgba(255, 255, 255, 0.24)');
    g.addColorStop(0.84, 'rgba(255, 255, 255, 0.05)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  const whiteOrbTex = makeSoftWhiteOrbTexture();
  const skyWhiteOrbs = [];
  const WHITE_ORB_COUNT = 30;
  for (let i = 0; i < WHITE_ORB_COUNT; i++) {
    // 황금각 분포로 360도 밤하늘에 뭉침 없이 자연스럽고 적당하게 배치
    const theta = i * 2.399963229728653;
    const elev = 0.16 + ((i * 7 + 3) % WHITE_ORB_COUNT) / WHITE_ORB_COUNT * 0.68;
    const phi = Math.PI / 2 - elev;
    const r = 142 + (i % 5) * 6;
    const size = 5.2 + (i % 4) * 2.1;
    const baseOpacity = 0.44 + (i % 3) * 0.14;

    const mat = new T.SpriteMaterial({
      map: whiteOrbTex,
      color: 0xffffff,
      transparent: true,
      opacity: baseOpacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const sp = new T.Sprite(mat);
    sp.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
    sp.scale.set(size, size, 1);
    sp.renderOrder = -6;
    nightSkyGroup.add(sp);
    skyWhiteOrbs.push({
      sp,
      mat,
      baseSize: size,
      baseOpacity,
      phase: i * 0.85,
      speed: 0.55 + (i % 4) * 0.18,
    });
  }

  // ===== Light a Paw 스타일 확대·축소 컨트롤 (#slZoomControl) =====
  const zoomControl = document.createElement('div');
  zoomControl.id = 'slZoomControl';
  zoomControl.setAttribute('aria-label', '화면 확대·축소');
  zoomControl.innerHTML = `
    <button type="button" class="sl-zoom-btn" id="slZoomInBtn" aria-label="화면 확대" title="확대 (마우스 휠 위로 / +)">＋</button>
    <button type="button" class="sl-zoom-val" id="slZoomResetBtn" title="클릭하여 기본 배율(1.0×)로 복귀">1.0×</button>
    <button type="button" class="sl-zoom-btn" id="slZoomOutBtn" aria-label="화면 축소" title="축소 (마우스 휠 아래로 / -)">－</button>
  `;
  document.body.append(zoomControl);

  const zoomValBtn = zoomControl.querySelector('#slZoomResetBtn');
  function renderZoomLabel(val = getZoom()) {
    zoomValBtn.textContent = `${Number(val).toFixed(1)}×`;
  }
  renderZoomLabel();
  zoomControl.querySelector('#slZoomInBtn').addEventListener('click', () => renderZoomLabel(nudgeZoom(0.2)));
  zoomControl.querySelector('#slZoomOutBtn').addEventListener('click', () => renderZoomLabel(nudgeZoom(-0.2)));
  zoomValBtn.addEventListener('click', () => renderZoomLabel(setZoom(1.0)));
  window.addEventListener('petstarway-zoom-change', (e) => renderZoomLabel(e.detail?.zoom ?? getZoom()));
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target?.matches?.('input,textarea,select,[contenteditable="true"]')) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.code === 'Equal' || e.code === 'NumpadAdd') renderZoomLabel(nudgeZoom(0.18));
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') renderZoomLabel(nudgeZoom(-0.18));
    else if (e.code === 'Digit0') renderZoomLabel(setZoom(1.0));
  });

  // 한지 풍등 내부 그라데이션 텍스처 생성 (색상당 1회만 생성해 공유)
  function makeLanternPaperTexture(cfg) {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, cfg.top);
    grad.addColorStop(0.55, cfg.mid);
    grad.addColorStop(1, cfg.core);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    // 은은한 한지 대나무 살무늬
    ctx.strokeStyle = 'rgba(92, 54, 32, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 16; x < 128; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 248, 224, 0.28)';
    ctx.lineWidth = 1.5;
    for (let y = 32; y < 128; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  // 소원등 옆에 함께 떠오르는 3D 소원 문구 말풍선 Sprite 생성
  function makeWishLabelSprite(message) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(18, 24, 46, 0.82)';
    ctx.beginPath();
    ctx.roundRect(8, 14, 496, 68, 34);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 228, 182, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#fff6e4';
    ctx.font = '600 24px "Pretendard", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const clipped = message.length > 22 ? `${message.slice(0, 21)}…` : message;
    ctx.fillText(`🏮 ${clipped}`, 256, 49);

    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const mat = new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0.98, depthTest: false });
    const sprite = new T.Sprite(mat);
    sprite.renderOrder = 20;
    sprite.scale.set(2.7, 0.5, 1);
    sprite.position.set(0, 0.72, 0);
    return { sprite, tex, mat };
  }

  const shared = {
    hugRingGeo: new T.RingGeometry(0.32, 0.5, 32),
    hugGlowGeo: new T.CircleGeometry(0.65, 24),
    sparkGeo: new T.SphereGeometry(0.055, 6, 6),
    lanternBodyGeo: new T.CylinderGeometry(0.28, 0.19, 0.54, 12, 1, false),
    lanternTopRimGeo: new T.CylinderGeometry(0.29, 0.29, 0.045, 12),
    lanternBotRimGeo: new T.CylinderGeometry(0.2, 0.2, 0.045, 12),
    lanternCoreGeo: new T.SphereGeometry(0.11, 8, 8),
    lanternHaloGeo: new T.SphereGeometry(0.46, 10, 10),
    lanternEmberGeo: new T.SphereGeometry(0.028, 5, 5),
    lanternRimMat: new T.MeshStandardMaterial({ color: 0x5c3e2b, roughness: 0.8, fog: false }),
    lanternCoreMat: new T.MeshBasicMaterial({ color: 0xfff8dc, fog: false }),
    lanternTextures: new Map(LANTERN_COLORS.map((cfg) => [cfg.id, makeLanternPaperTexture(cfg)])),
    shootingStarGeo: new T.PlaneGeometry(3.4, 0.12),
    candleBaseGeo: new T.CylinderGeometry(0.16, 0.19, 0.06, 10),
    candleBaseMat: new T.MeshStandardMaterial({ color: 0xd9d1c2, roughness: 0.85 }),
    candleWaxGeo: new T.CylinderGeometry(0.055, 0.06, 0.22, 8),
    candleWaxMat: new T.MeshStandardMaterial({ color: 0xfff6e5, roughness: 0.5 }),
    candleFlameGeo: new T.ConeGeometry(0.038, 0.11, 8),
    candleFlameMat: new T.MeshBasicMaterial({ color: 0xffd778 }),
    candleHaloGeo: new T.SphereGeometry(0.22, 10, 10),
    candleHaloMat: new T.MeshBasicMaterial({
      color: 0xffd27a,
      transparent: true,
      opacity: 0.24,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    petalGeo: new T.DodecahedronGeometry(0.065, 0),
    flowerMats: new Map(
      FLOWERS.map((f) => [
        f.id,
        new T.MeshStandardMaterial({
          color: f.color,
          emissive: f.color,
          emissiveIntensity: 0.28,
          roughness: 0.6,
        }),
      ])
    ),
  };

  const activeHugs = [];
  const activeLanterns = [];
  const activeShootingStars = [];
  const activeTributes = [];
  const lookDirVec = new T.Vector3();

  // 1. 3D 포옹하기 빛 파동 & 상승 별빛 입자 (PointLight 없이 Additive 글로우로 0ms 즉시 반응)
  function spawnHugEffect(pos) {
    const g = new T.Group();
    const gy = groundAt ? groundAt(pos.x, pos.z) : 0;
    g.position.set(pos.x, gy + 0.15, pos.z);

    const ringMat = new T.MeshBasicMaterial({
      color: 0xffc6df,
      transparent: true,
      opacity: 0.92,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new T.Mesh(shared.hugRingGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    g.add(ring);

    const glowMat = new T.MeshBasicMaterial({
      color: 0xffd6ec,
      transparent: true,
      opacity: 0.34,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const glowDisc = new T.Mesh(shared.hugGlowGeo, glowMat);
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = -0.02;
    g.add(glowDisc);

    const sparkMatA = new T.MeshBasicMaterial({ color: 0xffd58f, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
    const sparkMatB = new T.MeshBasicMaterial({ color: 0xffb3d9, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
    const sparks = [];
    for (let i = 0; i < 14; i++) {
      const sp = new T.Mesh(shared.sparkGeo, i % 2 === 0 ? sparkMatA : sparkMatB);
      const ang = (i / 14) * Math.PI * 2;
      const rad = 0.45 + Math.random() * 0.45;
      sp.position.set(Math.cos(ang) * rad, 0.25 + Math.random() * 0.6, Math.sin(ang) * rad);
      sp.userData = { vy: 0.8 + Math.random() * 0.65 };
      g.add(sp);
      sparks.push(sp);
    }

    fxGroup.add(g);
    activeHugs.push({ group: g, ring, ringMat, glowDisc, glowMat, sparkMatA, sparkMatB, sparks, age: 0, life: 2.4 });
  }

  // 3. 별똥별 스쳐 지나가기 이펙트 (소원등 띄울 때 밤하늘 연출)
  function spawnShootingStar() {
    const pos = getPosition();
    renderCamera.getWorldDirection(lookDirVec);
    const mat = new T.MeshBasicMaterial({
      color: 0xfff2c6,
      transparent: true,
      opacity: 0.95,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(shared.shootingStarGeo, mat);
    mesh.position.set(
      pos.x + lookDirVec.x * 24 - lookDirVec.z * 8,
      14.5,
      pos.z + lookDirVec.z * 24 + lookDirVec.x * 8
    );
    mesh.lookAt(pos.x, pos.y + 2, pos.z);
    mesh.rotateZ(-0.26);
    fxGroup.add(mesh);
    activeShootingStars.push({
      mesh,
      mat,
      vx: lookDirVec.z * 14,
      vy: -3.4,
      vz: -lookDirVec.x * 14,
      age: 0,
      life: 1.4,
    });
  }

  function disposeLantern(l) {
    fxGroup.remove(l.group);
    l.bodyMat.dispose();
    l.haloMat.dispose();
    l.emberMat.dispose();
    if (l.label) {
      l.label.mat.dispose();
      l.label.tex.dispose();
    }
  }

  // 3. 3D 종이 풍등 생성 (내 아바타 앞 Hero 생성 + 소원 문구 Sprite + 한지 그라데이션 + 후광·불티 + 자연 Fade)
  function spawnWishLantern(colorId = 'gold', opts = {}) {
    const { startY = 2.0, offsetRadius = 1.4, angle = null, scale = null, hero = false, message = '' } = opts;
    const cfg = LANTERN_COLORS.find((c) => c.id === colorId) || LANTERN_COLORS[0];
    const tex = shared.lanternTextures.get(cfg.id) || shared.lanternTextures.get('gold');

    const g = new T.Group();
    if (hero) {
      // 내 아바타 정면 3.0m 앞 시야 중앙에서 크고 선명하게 피어올라 밤하늘로 상승
      const pos = getPosition();
      const gy = groundAt ? groundAt(pos.x, pos.z) : 0;
      renderCamera.getWorldDirection(lookDirVec);
      const flatLen = Math.hypot(lookDirVec.x, lookDirVec.z) || 1;
      const fx = lookDirVec.x / flatLen;
      const fz = lookDirVec.z / flatLen;
      g.position.set(pos.x + fx * 3.0, gy + 1.85, pos.z + fz * 3.0);
      g.scale.setScalar(1.32);
    } else {
      const ang = angle !== null ? angle : Math.random() * Math.PI * 2;
      const rad = offsetRadius + Math.random() * 2.1;
      g.position.set(Math.cos(ang) * rad, startY, Math.sin(ang) * rad);
      if (scale !== null) g.scale.setScalar(scale);
    }

    const bodyMat = new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: hero ? 0.95 : 0.92,
      side: T.DoubleSide,
      fog: false,
    });
    const body = new T.Mesh(shared.lanternBodyGeo, bodyMat);
    g.add(body);

    const topRim = new T.Mesh(shared.lanternTopRimGeo, shared.lanternRimMat);
    topRim.position.y = 0.27;
    const botRim = new T.Mesh(shared.lanternBotRimGeo, shared.lanternRimMat);
    botRim.position.y = -0.27;
    g.add(topRim, botRim);

    const core = new T.Mesh(shared.lanternCoreGeo, shared.lanternCoreMat);
    core.position.y = -0.06;
    g.add(core);

    const haloMat = new T.MeshBasicMaterial({
      color: cfg.hex,
      transparent: true,
      opacity: hero ? 0.34 : 0.28,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const halo = new T.Mesh(shared.lanternHaloGeo, haloMat);
    g.add(halo);

    // 풍등 아래에서 떨어지는 은은한 불티 3개
    const emberMat = new T.MeshBasicMaterial({
      color: 0xffdf96,
      transparent: true,
      opacity: 0.75,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const embers = [];
    for (let i = 0; i < 3; i++) {
      const em = new T.Mesh(shared.lanternEmberGeo, emberMat);
      em.position.set((Math.random() - 0.5) * 0.22, -0.35 - i * 0.22, (Math.random() - 0.5) * 0.22);
      em.userData = { offset: i * 0.33 };
      g.add(em);
      embers.push(em);
    }

    let label = null;
    if (hero && message) {
      label = makeWishLabelSprite(message);
      g.add(label.sprite);
    }

    fxGroup.add(g);
    const maxY = hero ? g.position.y + 11.5 : 18.5 + Math.random() * 4.5;
    activeLanterns.push({
      group: g,
      bodyMat,
      haloMat,
      emberMat,
      embers,
      label,
      hero,
      startY: g.position.y,
      baseX: g.position.x,
      baseZ: g.position.z,
      phase: Math.random() * Math.PI * 2,
      speed: hero ? 0.52 : 0.30 + Math.random() * 0.18,
      maxY,
      age: hero ? 0 : 1.5,
    });
    if (activeLanterns.length > 30) {
      const idx = activeLanterns.findIndex((x) => !x.hero);
      const removed = activeLanterns.splice(idx >= 0 ? idx : 0, 1)[0];
      if (removed) disposeLantern(removed);
    }
  }

  // 중앙 벚꽃나무·광장·10개 정원 상공 전체를 가득 수놓는 96개 다층 부유 연등 (GPU InstancedMesh 단 4회 Draw Call!)
  const AMBIENT_LANTERN_COUNT = 24;
  const ambLanternGroup = new T.Group();
  ambLanternGroup.name = 'InstancedAmbientSkyLanterns96';
  fxGroup.add(ambLanternGroup);

  function createInstancedLanternAlphaMaterial(baseOpts, cacheKey) {
    const mat = new T.MeshBasicMaterial(baseOpts);
    mat.customProgramCacheKey = () => cacheKey;
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float instanceAlpha;\nvarying float vLanternAlpha;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLanternAlpha = instanceAlpha;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vLanternAlpha;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vLanternAlpha;');
    };
    return mat;
  }

  // 한지 그라데이션 공통 텍스처(화이트 베이스 -> instanceColor로 금빛·벚꽃분홍·달빛연보라 염색)
  function makeNeutralPaperTex() {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 128;
    const c2 = cv.getContext('2d');
    const gr = c2.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#d89b5a');
    gr.addColorStop(0.52, '#ffe1a8');
    gr.addColorStop(1, '#fffdf0');
    c2.fillStyle = gr;
    c2.fillRect(0, 0, 128, 128);
    c2.strokeStyle = 'rgba(92, 54, 32, 0.20)';
    c2.lineWidth = 2;
    for (let x = 16; x < 128; x += 32) {
      c2.beginPath();
      c2.moveTo(x, 0);
      c2.lineTo(x, 128);
      c2.stroke();
    }
    c2.strokeStyle = 'rgba(255, 250, 234, 0.28)';
    c2.lineWidth = 1.5;
    for (let y = 32; y < 128; y += 32) {
      c2.beginPath();
      c2.moveTo(0, y);
      c2.lineTo(128, y);
      c2.stroke();
    }
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    return tx;
  }

  const instPaperGeo = shared.lanternBodyGeo.clone();
  const instBodyAlpha = new Float32Array(AMBIENT_LANTERN_COUNT).fill(0.94);
  const instBodyAlphaAttr = new T.InstancedBufferAttribute(instBodyAlpha, 1);
  instPaperGeo.setAttribute('instanceAlpha', instBodyAlphaAttr);

  const instHaloGeo = shared.lanternHaloGeo.clone();
  const instHaloAlpha = new Float32Array(AMBIENT_LANTERN_COUNT).fill(0.30);
  const instHaloAlphaAttr = new T.InstancedBufferAttribute(instHaloAlpha, 1);
  instHaloGeo.setAttribute('instanceAlpha', instHaloAlphaAttr);

  const instCoreGeo = shared.lanternCoreGeo.clone();
  const instCoreAlpha = new Float32Array(AMBIENT_LANTERN_COUNT).fill(0.96);
  const instCoreAlphaAttr = new T.InstancedBufferAttribute(instCoreAlpha, 1);
  instCoreGeo.setAttribute('instanceAlpha', instCoreAlphaAttr);

  const instRimGeo = shared.lanternTopRimGeo.clone();

  const instBodyMesh = new T.InstancedMesh(
    instPaperGeo,
    createInstancedLanternAlphaMaterial(
      { map: makeNeutralPaperTex(), color: 0xffffff, transparent: true, opacity: 1, side: T.DoubleSide, fog: false, depthWrite: false },
      'inst-lantern-body-v1'
    ),
    AMBIENT_LANTERN_COUNT
  );
  const instHaloMesh = new T.InstancedMesh(
    instHaloGeo,
    createInstancedLanternAlphaMaterial(
      { color: 0xffffff, transparent: true, opacity: 1, blending: T.AdditiveBlending, fog: false, depthWrite: false },
      'inst-lantern-halo-v1'
    ),
    AMBIENT_LANTERN_COUNT
  );
  const instCoreMesh = new T.InstancedMesh(
    instCoreGeo,
    createInstancedLanternAlphaMaterial(
      { color: 0xfff8dc, transparent: true, opacity: 1, fog: false, depthWrite: false },
      'inst-lantern-core-v1'
    ),
    AMBIENT_LANTERN_COUNT
  );
  const instRimMesh = new T.InstancedMesh(instRimGeo, shared.lanternRimMat, AMBIENT_LANTERN_COUNT);

  for (const m of [instBodyMesh, instHaloMesh, instCoreMesh, instRimMesh]) {
    m.frustumCulled = false;
    ambLanternGroup.add(m);
  }
  instHaloMesh.renderOrder = 4;
  instBodyMesh.renderOrder = 5;
  instCoreMesh.renderOrder = 6;

  const TINT_BODY_TINTS = [new T.Color('#ffd98e'), new T.Color('#ffbade'), new T.Color('#d8c4ff'), new T.Color('#ffe8b3')];
  const TINT_HALO_TINTS = [new T.Color('#ffcf77'), new T.Color('#ffa6cf'), new T.Color('#c2a8ff'), new T.Color('#ffde96')];
  const ambientLanternSpecs = [];

  for (let i = 0; i < AMBIENT_LANTERN_COUNT; i++) {
    // 황금각(137.508°) 360° 균등 회전 + 3단 원근 반경(벚꽃나무 주변 4.8~14m / 광장·전광판 상공 14~28m / 외곽 정원 하늘 28~44m)
    const theta = i * 2.399963229728653;
    const tier = i % 3;
    const u = ((i * 7 + 3) % AMBIENT_LANTERN_COUNT) / AMBIENT_LANTERN_COUNT;
    const radius =
      tier === 0
        ? 4.8 + u * 9.6
        : tier === 1
          ? 13.5 + u * 15.0
          : 26.0 + u * 18.0;
    const minY = tier === 0 ? 3.0 : tier === 1 ? 4.8 : 7.5;
    const maxY = tier === 0 ? 27.5 : tier === 1 ? 35.5 : 43.0;
    const initProgress = ((i * 19 + 5) % AMBIENT_LANTERN_COUNT) / AMBIENT_LANTERN_COUNT;
    const y = minY + initProgress * (maxY - minY);
    const scale = (tier === 0 ? 1.18 : tier === 1 ? 1.32 : 1.48) * (0.9 + (i % 5) * 0.06);
    const tintIdx = i % TINT_BODY_TINTS.length;

    instBodyMesh.setColorAt(i, TINT_BODY_TINTS[tintIdx]);
    instHaloMesh.setColorAt(i, TINT_HALO_TINTS[tintIdx]);

    ambientLanternSpecs.push({
      baseX: Math.cos(theta) * radius,
      baseZ: Math.sin(theta) * radius - (tier === 0 ? 4.0 : 2.0),
      y,
      minY,
      maxY,
      scale,
      speed: 0.34 + (i % 6) * 0.065,
      swayAmp: 0.38 + (i % 4) * 0.14,
      phase: i * 0.83,
      rotY: (i * 1.17) % (Math.PI * 2),
    });
  }
  if (instBodyMesh.instanceColor) instBodyMesh.instanceColor.needsUpdate = true;
  if (instHaloMesh.instanceColor) instHaloMesh.instanceColor.needsUpdate = true;

  const lanternDummy = new T.Object3D();
  const lanternRimDummy = new T.Object3D();
  function updateAmbientInstancedLanterns(dt, t) {
    for (let i = 0; i < AMBIENT_LANTERN_COUNT; i++) {
      const s = ambientLanternSpecs[i];
      s.y += s.speed * dt;
      if (s.y >= s.maxY) s.y = s.minY;

      const span = Math.max(1, s.maxY - s.minY);
      const p = (s.y - s.minY) / span;
      const fadeIn = Math.min(1, p / 0.12);
      const fadeOut = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
      const alpha = fadeIn * fadeOut;

      const lx = s.baseX + Math.sin(t * 0.82 + s.phase) * s.swayAmp;
      const lz = s.baseZ + Math.cos(t * 0.68 + s.phase) * s.swayAmp;
      s.rotY += dt * 0.28;

      lanternDummy.position.set(lx, s.y, lz);
      lanternDummy.rotation.set(0, s.rotY, Math.sin(t * 1.1 + s.phase) * 0.05);
      lanternDummy.scale.setScalar(s.scale);
      lanternDummy.updateMatrix();
      instBodyMesh.setMatrixAt(i, lanternDummy.matrix);

      const haloPulse = s.scale * (1.06 + Math.sin(t * 3.8 + s.phase) * 0.08);
      lanternRimDummy.position.set(lx, s.y, lz);
      lanternRimDummy.rotation.set(0, 0, 0);
      lanternRimDummy.scale.setScalar(haloPulse);
      lanternRimDummy.updateMatrix();
      instHaloMesh.setMatrixAt(i, lanternRimDummy.matrix);

      lanternRimDummy.position.set(lx, s.y - 0.06 * s.scale, lz);
      lanternRimDummy.scale.setScalar(s.scale);
      lanternRimDummy.updateMatrix();
      instCoreMesh.setMatrixAt(i, lanternRimDummy.matrix);

      lanternRimDummy.position.set(lx, s.y + 0.27 * s.scale, lz);
      lanternRimDummy.rotation.copy(lanternDummy.rotation);
      lanternRimDummy.scale.setScalar(s.scale);
      lanternRimDummy.updateMatrix();
      instRimMesh.setMatrixAt(i, lanternRimDummy.matrix);

      instBodyAlpha[i] = 0.94 * alpha;
      instHaloAlpha[i] = (0.30 + Math.sin(t * 4.2 + s.phase) * 0.06) * alpha;
      instCoreAlpha[i] = 0.96 * alpha;
    }
    instBodyMesh.instanceMatrix.needsUpdate = true;
    instHaloMesh.instanceMatrix.needsUpdate = true;
    instCoreMesh.instanceMatrix.needsUpdate = true;
    instRimMesh.instanceMatrix.needsUpdate = true;
    instBodyAlphaAttr.needsUpdate = true;
    instHaloAlphaAttr.needsUpdate = true;
    instCoreAlphaAttr.needsUpdate = true;
  }
  updateAmbientInstancedLanterns(0.016, 0);
  if (typeof window !== 'undefined') {
    window.__ambientLanternStats = { count: AMBIENT_LANTERN_COUNT, drawCalls: 4 };
  }

  // 3-c. 중앙 벚꽃나무 뒤 밤하늘 투명 홀로그램 6종 반려동물 안내 영상 전광판 (호버·클릭 말풍선 + 상세 시네마 모달)
  const skyBillboard = createSkyPurposeBillboard({
    T,
    scene,
    renderCamera,
    canvas,
    notify,
    onOpenLantern: () => document.getElementById('slLanternBtn')?.click(),
    onOpenTribute: () => document.getElementById('slTributeBtn')?.click(),
    onOpenGuide: () => document.getElementById('prepare')?.click(),
  });

  // 4. 3D 촛불 / 선택 꽃 헌화 오브젝트 생성·복원·제거 (PointLight 제거 → 셰이더 재컴파일 0회!)
  function spawnTributeMesh(entry) {
    const petalMat = shared.flowerMats.get(entry.flowerId) || shared.flowerMats.get('chrysanthemum');
    const g = new T.Group();
    g.position.set(entry.x, entry.y, entry.z);

    const base = new T.Mesh(shared.candleBaseGeo, shared.candleBaseMat);
    base.position.y = 0.03;
    g.add(base);

    let flame = null;
    let halo = null;

    if (entry.kind === 'candle') {
      const wax = new T.Mesh(shared.candleWaxGeo, shared.candleWaxMat);
      wax.position.y = 0.16;
      g.add(wax);

      flame = new T.Mesh(shared.candleFlameGeo, shared.candleFlameMat);
      flame.position.y = 0.32;
      g.add(flame);

      halo = new T.Mesh(shared.candleHaloGeo, shared.candleHaloMat);
      halo.position.y = 0.32;
      g.add(halo);

      for (let i = 0; i < 2; i++) {
        const a = i * Math.PI + 0.5;
        const bloom = new T.Mesh(shared.petalGeo, petalMat);
        bloom.scale.setScalar(0.85);
        bloom.position.set(Math.cos(a) * 0.12, 0.09, Math.sin(a) * 0.12);
        g.add(bloom);
      }
    } else {
      // 헌화: 5송이 꽃다발 + 은은한 별빛 후광
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.25;
        const r = i === 0 ? 0 : 0.11;
        const bloom = new T.Mesh(shared.petalGeo, petalMat);
        bloom.scale.setScalar(i === 0 ? 1.2 : 1.0);
        bloom.position.set(Math.cos(a) * r, i === 0 ? 0.15 : 0.11, Math.sin(a) * r);
        g.add(bloom);
      }
      halo = new T.Mesh(shared.candleHaloGeo, shared.candleHaloMat);
      halo.position.y = 0.18;
      halo.scale.setScalar(0.85);
      g.add(halo);
    }

    fxGroup.add(g);
    activeTributes.push({ id: entry.id, kind: entry.kind, group: g, flame, halo, phase: Math.random() * 6.28 });
  }

  function addPlacedTribute(kind, flowerId) {
    const f = FLOWERS.find((x) => x.id === flowerId) || FLOWERS[0];
    const pos = getPosition();
    const angle = Math.random() * Math.PI * 2;
    const x = Number((pos.x + Math.cos(angle) * 0.95).toFixed(2));
    const z = Number((pos.z + Math.sin(angle) * 0.95).toFixed(2));
    const gy = groundAt ? groundAt(x, z) : 0;
    const y = Number((gy + 0.02).toFixed(2));
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const entry = {
      id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      flowerId: f.id,
      flowerName: f.name,
      emoji: kind === 'candle' ? '🕯️' : f.emoji,
      label: kind === 'candle' ? `따뜻한 촛불 (${f.name} 곁들임)` : `${f.name} 헌화 · ${f.meaning}`,
      x,
      y,
      z,
      timeLabel: `${hh}:${mm}`,
    };
    if (!Array.isArray(state.placedTributes)) state.placedTributes = [];
    state.placedTributes.unshift(entry);
    spawnTributeMesh(entry);
    // 최대 12개 유지 (초과 시 가장 오래된 3D 오브젝트 정리)
    while (state.placedTributes.length > 12) {
      const oldest = state.placedTributes.pop();
      const idx = activeTributes.findIndex((t) => t.id === oldest.id);
      if (idx >= 0) {
        fxGroup.remove(activeTributes[idx].group);
        activeTributes.splice(idx, 1);
      }
    }
    return entry;
  }

  function removePlacedTribute(id) {
    if (!Array.isArray(state.placedTributes)) return null;
    const sIdx = state.placedTributes.findIndex((t) => t.id === id);
    if (sIdx < 0) return null;
    const [removed] = state.placedTributes.splice(sIdx, 1);
    const aIdx = activeTributes.findIndex((t) => t.id === id);
    if (aIdx >= 0) {
      fxGroup.remove(activeTributes[aIdx].group);
      activeTributes.splice(aIdx, 1);
    }
    state.todayCandles = Math.max(0, state.todayCandles - 1);
    if (removed.kind === 'candle') {
      state.myCandles = Math.max(0, state.myCandles - 1);
      if (!state.placedTributes.some((t) => t.kind === 'candle')) {
        state.candleLitUntil = null;
      }
    }
    saveState(state);
    return removed;
  }

  function clearAllPlacedTributes() {
    if (!Array.isArray(state.placedTributes) || !state.placedTributes.length) return 0;
    const count = state.placedTributes.length;
    const candleCount = state.placedTributes.filter((t) => t.kind === 'candle').length;
    for (const tr of activeTributes) {
      fxGroup.remove(tr.group);
    }
    activeTributes.length = 0;
    state.placedTributes = [];
    state.todayCandles = Math.max(0, state.todayCandles - count);
    state.myCandles = Math.max(0, state.myCandles - candleCount);
    state.candleLitUntil = null;
    saveState(state);
    return count;
  }

  // 새로고침 후에도 내가 설치한 촛불·헌화를 3D 정원에 자동 복원
  if (Array.isArray(state.placedTributes)) {
    for (const entry of state.placedTributes) {
      if (typeof entry?.x === 'number' && typeof entry?.z === 'number') {
        spawnTributeMesh(entry);
      }
    }
  }

  // ===== UI 마운트 (4-Zone 비겹침 별빛 HUD 구조) =====
  // Zone A (좌상단): 추모 현황 배지 + 오늘 기억하는 날 배너
  const statusBar = document.createElement('div');
  statusBar.id = 'slStatusBar';

  const presenceBtn = document.createElement('button');
  presenceBtn.type = 'button';
  presenceBtn.className = 'sl-presence-pill';
  presenceBtn.title = '최근 90초 안에 접속한 실제 방문자 수 (서버 집계)';
  window.addEventListener('petstarway-site-stats', () => renderPresence());
  presenceBtn.innerHTML = '<span class="sl-presence-dot" aria-hidden="true"></span><span id="slPresenceText"></span><span class="sl-presence-tag" id="slPresenceTag"></span>';

  const todayBanner = document.createElement('button');
  todayBanner.type = 'button';
  todayBanner.className = 'sl-today-banner';
  todayBanner.id = 'slTodayBanner';

  statusBar.append(presenceBtn, todayBanner);
  document.body.append(statusBar);

  // Zone B (상단 정중앙 빈 하늘 영역): 실시간 추모 활동 토스트 (좌/우 UI와 0px 겹침)
  const liveToast = document.createElement('div');
  liveToast.className = 'sl-live-toast';
  liveToast.id = 'slLiveToast';
  liveToast.textContent = '';
  liveToast.hidden = true;
  document.body.append(liveToast);

  function renderPresence() {
    const textEl = document.getElementById('slPresenceText');
    const tagEl = document.getElementById('slPresenceTag');
    // 실제 접속자 수만 표시 (서버 /api/site/stats 집계, 최근 90초 활동 · 같은 브라우저 여러 탭은 1명)
    const live = window.__petstarwaySiteStats;
    const active = live && Number.isInteger(live.active) && live.active > 0 ? live.active : null;
    presenceBtn.classList.toggle('is-online', active !== null);
    presenceBtn.hidden = false;
    if (active !== null) {
      textEl.textContent = `현재 ${active}명이 별빛 숲에 함께 머물고 있어요`;
      tagEl.textContent = t('bannerLive');
      tagEl.hidden = false;
    } else {
      textEl.textContent = '별빛 숲에서 아이를 기억해요';
      tagEl.textContent = '';
      tagEl.hidden = true;
    }
  }

  function renderTodayBanner() {
    const list = Array.isArray(state.anniversaries) ? state.anniversaries : [];
    const matches = list.filter((a) => computeDDay(a.month, a.day, a.year, a.label).days === 0);
    if (matches.length > 0) {
      todayBanner.hidden = false;
      const first = matches[0];
      const info = computeDDay(first.month, first.day, first.year, first.label);
      const suffix = info.milestone ? ` · ${info.milestone}` : '';
      todayBanner.textContent = getLang() === 'ko'
        ? `✨ 오늘 기억하는 날 · ${first.petName} (${first.label}${suffix})${matches.length > 1 ? ` 외 ${matches.length - 1}건` : ''}`
        : `✨ ${t('bannerToday')}`;
    } else if (list.length > 0) {
      const sorted = [...list]
        .map((a) => ({ ...a, d: computeDDay(a.month, a.day, a.year, a.label) }))
        .sort((a, b) => a.d.days - b.d.days);
      todayBanner.hidden = false;
      todayBanner.textContent = getLang() === 'ko'
        ? `📅 다가오는 기억일 · ${sorted[0].petName} ${sorted[0].label} (${sorted[0].d.label})`
        : `📅 ${t('bannerToday')}`;
    } else {
      todayBanner.hidden = true;
    }
  }

  function pushLiveToast(msg) {
    liveToast.hidden = false;
    liveToast.classList.add('is-fading');
    setTimeout(() => {
      liveToast.textContent = msg;
      liveToast.classList.remove('is-fading');
    }, 260);
  }

  // 예전: 9.5초마다 꾸민 '실시간 활동' 문구를 돌려 보여 줬음 → 삭제 (2026-12-11, 실제 일어난 일만 표시)

  presenceBtn.addEventListener('click', () => {
    renderPresence();
  });

  // ===== Zone D (우측 하단): 통합 별빛 기능 유리 독 (2×3 컴팩트 그리드 + 접기/펼치기) =====
  const dock = document.createElement('nav');
  dock.id = 'slDock';
  dock.setAttribute('aria-label', '별빛 숲 추모 기능');

  const dockHead = document.createElement('div');
  dockHead.className = 'sl-dock-head';
  const langOptions = SUPPORTED_LANGUAGES.map((l) => `<option value="${l.code}"${l.code === getLang() ? ' selected' : ''}>🌐 ${t('countrySet')} · ${l.flag} ${l.label}</option>`).join('');
  dockHead.innerHTML = `<div class="sl-dock-head-top"><span class="sl-dock-title">${t('dockTitle')}</span><span class="sl-dock-head-actions"><button type="button" class="sl-dock-theme-btn" id="slGlobalMuteBtn" aria-label="전체 음소거">${window.__petstarwayMuted ? t('unmuteAll') : t('muteAll')}</button><button type="button" class="sl-dock-toggle" id="slDockToggle" aria-label="별빛 기능 접기/펼치기">${t('dockCollapse')}</button></span></div><div class="sl-dock-head-sub"><select class="sl-dock-lang-select" id="slLangSelect" aria-label="언어 선택">${langOptions}</select><button type="button" class="sl-dock-theme-btn" id="slThemeOpenBtn" aria-label="UI 테마 및 방향키 설정">${t('dockTheme')}</button></div>`;

  const dockGrid = document.createElement('div');
  dockGrid.className = 'sl-dock-grid';
  dockGrid.id = 'slDockGrid';

  dock.append(dockHead, dockGrid);

  function makeDockBtn(id, label, badgeText = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.className = 'sl-dock-btn';
    b.innerHTML = `<span>${label}</span>${badgeText ? `<span class="sl-dock-badge" id="${id}Badge">${badgeText}</span>` : ''}`;
    dockGrid.append(b);
    return b;
  }

  const unreadCount = () => state.notifications.filter((n) => !n.visitedBack).length;
  const lanternBtn = makeDockBtn('slLanternBtn', '🏮 소원등');
  const tributeBtn = makeDockBtn('slTributeBtn', '🕯️ 촛불·헌화');
  const waitingBtn = makeDockBtn('slWaitingBtn', '🐾 기다리는 아이', String(unreadCount()));
  const bgmBtn = makeDockBtn('slBgmBtn', '🎵 BGM 꺼짐');
  const familyBtn = makeDockBtn('slFamilyBtn', '📅 기념일·가족');
  const shareBtn = makeDockBtn('slShareBtn', '📸 공유 카드');
  // 별빛 기능 창에서 소원등 · 촛불·헌화 · 기다리는 아이 항목은 숨김 (테마1·테마2 공통, 2026-12-05 태현님 요청)
  for (const b of [lanternBtn, tributeBtn, waitingBtn]) { b.hidden = true; b.style.display = 'none'; }
  // BGM 버튼은 위쪽 음소거가 있으니 숨기고, 그 자리에 '등록 자리 확인' (2026-12-06 태현님 요청)
  bgmBtn.hidden = true; bgmBtn.style.display = 'none';
  const mySeatsBtn = makeDockBtn('slMySeatsBtn', '📍 등록 자리 확인');
  dockGrid.insertBefore(mySeatsBtn, bgmBtn);
  {
    const st = document.createElement('style');
    st.textContent = `
    #slMySeats{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,92vw);max-height:80vh;overflow:auto;z-index:80;display:none;
      background:linear-gradient(180deg,rgba(38,32,64,.97),rgba(26,24,48,.97));color:#f6ecff;border:1px solid rgba(255,214,170,.22);border-radius:20px;padding:18px;box-shadow:0 18px 50px rgba(20,10,40,.5);font-family:inherit}
    #slMySeats.is-on{display:block}
    #slMySeats .ms-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
    #slMySeats h2{margin:0;font-size:19px}
    #slMySeats .ms-sub{margin:0 0 12px;font-size:12.5px;color:#d9c9ee}
    #slMySeats h3{margin:12px 0 8px;font-size:13.5px;color:#ffd9a8}
    #slMySeats button{font:inherit;cursor:pointer;border:0;border-radius:12px}
    #slMySeats .ms-close{background:rgba(255,255,255,.12);color:#fff;padding:6px 12px;font-size:12.5px}
    #slMySeats .ms-seat{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;padding:11px 12px;margin-bottom:8px;background:rgba(255,255,255,.07);color:#f6ecff;border:1px solid rgba(255,255,255,.1)}
    #slMySeats .ms-seat:hover{background:rgba(242,191,114,.18);border-color:rgba(242,191,114,.5)}
    #slMySeats .ms-seat strong{display:block;font-size:14px}
    #slMySeats .ms-seat small{display:block;font-size:11.5px;color:#cbb8e6;margin-top:2px}
    #slMySeats .ms-go{flex:none;font-size:12px;font-weight:700;color:#2b1a10;background:linear-gradient(180deg,#f2bf72,#d99a4e);padding:6px 10px;border-radius:999px}
    #slMySeats .ms-empty{font-size:12.5px;color:#d9c9ee;background:rgba(255,255,255,.05);border-radius:12px;padding:12px;margin:0 0 8px}
    #slMySeats .ms-act{width:100%;padding:10px;font-weight:700;color:#2b1a10;background:linear-gradient(180deg,#f2bf72,#d99a4e)}`;
    document.head.appendChild(st);
  }
  const seatsPanel = document.createElement('div');
  seatsPanel.id = 'slMySeats';
  document.body.appendChild(seatsPanel);
  const seatLabel = (id) => {
    const m = /G(\d+)-W(\d+)-R(\d+)-C(\d+)/.exec(String(id || ''));
    return m ? `1층 · 정원 ${m[1]} · 벽 ${m[2]} · ${Number(m[3])}단 ${Number(m[4])}열` : String(id || '');
  };
  const closeSeats = () => seatsPanel.classList.remove('is-on');
  // 테마3~7 봉안당 자리 (안내데스크 결제로 등록한 자리 · 미리보기는 이 브라우저의 테스트 결제 기록) · 2026-12-15 싱가포르 점검에서 추가
  const MS_LANGS = ['en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
  const MS_TX = {
    '🏛️ 테마3~7 봉안당': ['🏛️ Themes 3–7 columbaria', '🏛️ テーマ3〜7 納骨堂', '🏛️ 主题3~7 纳骨堂', '🏛️ 主題3~7 納骨堂', '🏛️ Columbarios de los temas 3–7', '🏛️ Columbariums des thèmes 3 à 7', '🏛️ Kolumbarien der Themen 3–7', '🏛️ Nhà lưu tro chủ đề 3–7'],
    T3: ['테마3 별빛 궁궐', 'Theme 3 Starlight Palace', 'テーマ3 星明かりの宮殿', '主题3 星光宫殿', '主題3 星光宮殿', 'Tema 3 Palacio Estelar', 'Thème 3 Palais étoilé', 'Thema 3 Sternenpalast', 'Chủ đề 3 Cung điện Ánh Sao'],
    PT: ['테마4 백악관', 'Theme 4 White House', 'テーマ4 ホワイトハウス', '主题4 白宫', '主題4 白宮', 'Tema 4 Casa Blanca', 'Thème 4 Maison-Blanche', 'Thema 4 Weißes Haus', 'Chủ đề 4 Nhà Trắng'],
    CN: ['테마5 중국 성곽', 'Theme 5 China Fortress', 'テーマ5 中国の城郭', '主题5 中国城郭', '主題5 中國城郭', 'Tema 5 Fortaleza china', 'Thème 5 Forteresse chinoise', 'Thema 5 Chinesische Festung', 'Chủ đề 5 Thành quách Trung Hoa'],
    JP: ['테마6 일본 성곽', 'Theme 6 Japan Castle', 'テーマ6 日本の城郭', '主题6 日本城郭', '主題6 日本城郭', 'Tema 6 Castillo japonés', 'Thème 6 Château japonais', 'Thema 6 Japanische Burg', 'Chủ đề 6 Thành Nhật Bản'],
    IN: ['테마8 인도 정원', 'Theme 8 India Garden', 'テーマ8 インド庭園', '主题8 印度花园', '主題8 印度花園', 'Tema 8 Jardín de la India', 'Thème 8 Jardin de l’Inde', 'Thema 8 Indien-Garten', 'Chủ đề 8 Vườn Ấn Độ'],
    '🏛️ 테마3~8 봉안당': ['🏛️ Themes 3–8 columbaria', '🏛️ テーマ3〜8 納骨堂', '🏛️ 主题3~8 纳骨堂', '🏛️ 主題3~8 納骨堂', '🏛️ Columbarios de los temas 3–8', '🏛️ Columbariums des thèmes 3 à 8', '🏛️ Kolumbarien der Themen 3–8', '🏛️ Nhà lưu tro chủ đề 3–8'],
    SG: ['테마7 싱가포르 정원', 'Theme 7 Singapore Garden', 'テーマ7 シンガポール庭園', '主题7 新加坡花园', '主題7 新加坡花園', 'Tema 7 Jardín de Singapur', 'Thème 7 Jardin de Singapour', 'Thema 7 Singapur-Garten', 'Chủ đề 7 Vườn Singapore'],
    test: ['(테스트 결제)', '(test payment)', '(テスト決済)', '(测试支付)', '(測試付款)', '(pago de prueba)', '(paiement test)', '(Testzahlung)', '(thanh toán thử)'],
    go: ['자리로 가기', 'Go to spot', '区画へ行く', '前往位置', '前往位置', 'Ir al lugar', 'Aller à la place', 'Zum Platz', 'Đến vị trí'],
    empty: ['아직 등록한 자리가 없어요.', "You haven't registered a spot yet.", 'まだ登録した区画がありません。', '你还没有登记位置。', '你還沒有登記位置。', 'Aún no has registrado ningún lugar.', "Vous n'avez pas encore enregistré de place.", 'Du hast noch keinen Platz registriert.', 'Bạn chưa đăng ký vị trí nào.'],
  };
  const msTx = (k) => { const a = MS_TX[k]; if (!a) return k; const i = MS_LANGS.indexOf(getLang()); if (a.length === 8) return i < 0 ? k : a[i]; return i < 0 ? a[0] : a[i + 1]; };
  const themeSeatsHtml = () => {
    let a = []; try { a = JSON.parse(localStorage.getItem('petstarway_t4_seats_v1') || '[]'); } catch {}
    let a8 = []; try { a8 = JSON.parse(localStorage.getItem('petstarway_t8_seats_v1') || '[]'); } catch {} // 테마8 (2026-12-13)
    a = [...(Array.isArray(a) ? a : []), ...(Array.isArray(a8) ? a8 : [])].filter((r, i, all) => /^(T3|PT|CN|JP|SG|IN)-[A-Z0-9-]+$/.test(r?.seat || '') && all.findIndex((q) => q?.seat === r.seat) === i);
    if (!a.length) return `<p class="ms-empty">${msTx('empty')}</p>`;
    return a.slice().reverse().map((r) => `<button type="button" class="ms-seat" data-ts="${r.seat}"><span><strong>${String(r.name || '우리 아이').replace(/</g, '&lt;')}</strong><small>${msTx(r.seat.slice(0, 2))} · ${r.seat}${r.test ? ' ' + msTx('test') : ''}</small></span><span class="ms-go">${msTx('go')}</span></button>`).join('');
  };
  async function openMySeats() {
    const api = window.petstarwaySeats;
    seatsPanel.innerHTML = '<div class="ms-head"><h2>📍 등록 자리 확인</h2><button type="button" class="ms-close" data-ms="close">닫기</button></div><p class="ms-sub">불러오는 중…</p>';
    seatsPanel.classList.add('is-on');
    let rows = null, failed = false;
    try { rows = await api?.mine(); } catch { failed = true; }
    let h1 = '';
    if (failed) h1 = '<p class="ms-empty">자리 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>';
    else if (rows === null) h1 = '<p class="ms-empty">로그인하면 내가 등록한 자리를 모두 볼 수 있어요.</p><button type="button" class="ms-act" data-ms="login">로그인</button>';
    else if (!rows.length) h1 = '<p class="ms-empty">아직 등록한 자리가 없어요.</p><button type="button" class="ms-act" data-ms="register">자리 등록하기</button>';
    else h1 = rows.map((r) => `<button type="button" class="ms-seat" data-id="${String(r.id).replace(/"/g, '')}"><span><strong>${(r.name || '우리 아이').replace(/</g, '&lt;')}</strong><small>${seatLabel(r.id)}</small></span><span class="ms-go">순간이동</span></button>`).join('');
    const n = Array.isArray(rows) ? rows.length : 0;
    seatsPanel.innerHTML = `<div class="ms-head"><h2>📍 등록 자리 확인</h2><button type="button" class="ms-close" data-ms="close">닫기</button></div>
      <p class="ms-sub">${n ? `내가 등록한 자리 ${n}개 · 누르면 그 자리로 순간이동해요.` : '내가 등록한 자리를 한눈에 보고 바로 찾아갈 수 있어요.'}</p>
      <h3>🌸 1층 벚꽃 정원</h3>${h1}
      <h3>🗼 2층 등대 별빛 서고</h3>${(() => { const lh = window.petstarwayLhSeats?.mine?.() || []; return lh.length ? lh.map((r) => { const m = /LH-(\d{2})-(\d{3})/.exec(r.seat); return `<button type="button" class="ms-seat" data-lh="1"><span><strong>${String(r.name || '우리 아이').replace(/</g, '&lt;')}</strong><small>2층 · 서가 ${m ? m[1] : ''} · ${m ? Number(m[2]) : ''}번 칸 (테스트 결제)</small></span><span class="ms-go">테마2로 이동</span></button>`; }).join('') : '<p class="ms-empty">아직 등록한 자리가 없어요.</p>'; })()}
      <h3>${msTx('🏛️ 테마3~8 봉안당')}</h3>${themeSeatsHtml()}`;
  }
  seatsPanel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const api = window.petstarwaySeats;
    if (b.dataset.ms === 'close') return closeSeats();
    if (b.dataset.lh) { closeSeats(); window.petstarwayLhSeats?.goTheme2?.(); return; }
    if (b.dataset.ts) { closeSeats(); window.petstarwayLhSeats?.goSeat?.(b.dataset.ts); return; }
    if (b.dataset.ms === 'login') { closeSeats(); api?.login(); return; }
    if (b.dataset.ms === 'register') { closeSeats(); api?.register(); return; }
    if (b.dataset.id) { closeSeats(); api?.visit(b.dataset.id); }
  });
  mySeatsBtn.addEventListener('click', (e) => { e.stopPropagation(); openMySeats(); });

  // ===== '🌀 텔레포트': 테마별 주요 장소로 바로 이동 (2026-12-08 태현님 요청) =====
  // 실제 이동은 starlight-lighthouse-library.js 의 window.__slTeleport (다른 테마면 그 테마로 옮긴 뒤 이동)
  // (2026-12-12 대표 제안 3-2) '텔레포트' → '장소 이동'
  const teleportBtn = makeDockBtn('slTeleportBtn', '🌀 장소 이동');
  dockGrid.insertBefore(teleportBtn, mySeatsBtn.nextSibling);
  {
    const st = document.createElement('style');
    st.textContent = `
    #slTeleport{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,94vw);max-height:82vh;overflow:auto;z-index:80;display:none;
      background:linear-gradient(180deg,rgba(38,32,64,.97),rgba(26,24,48,.97));color:#f6ecff;border:1px solid rgba(255,214,170,.22);border-radius:20px;padding:18px;box-shadow:0 18px 50px rgba(20,10,40,.5);font-family:inherit}
    #slTeleport.is-on{display:block}
    #slTeleport .tp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
    #slTeleport h2{margin:0;font-size:19px}
    #slTeleport .tp-sub{margin:0 0 6px;font-size:12.5px;color:#d9c9ee}
    #slTeleport h3{display:flex;align-items:center;gap:8px;margin:14px 0 8px;font-size:13.5px;color:#ffd9a8}
    #slTeleport .tp-here{font-size:11px;font-weight:700;color:#2b1a10;background:#f2bf72;border-radius:999px;padding:2px 8px}
    #slTeleport button{font:inherit;cursor:pointer;border:0;border-radius:12px}
    #slTeleport .tp-close{background:rgba(255,255,255,.12);color:#fff;padding:6px 12px;font-size:12.5px}
    #slTeleport .tp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
    #slTeleport .tp-grid.is-chips{grid-template-columns:repeat(5,minmax(0,1fr))}
    #slTeleport .tp-spot{text-align:left;padding:10px 11px;font-size:13px;background:rgba(255,255,255,.07);color:#f6ecff;border:1px solid rgba(255,255,255,.1)}
    #slTeleport .tp-spot.is-chip{text-align:center;padding:8px 4px;font-size:12px}
    #slTeleport .tp-spot:hover,#slTeleport .tp-spot:focus-visible{background:rgba(242,191,114,.2);border-color:rgba(242,191,114,.55);outline:none}
    @media (max-width:420px){#slTeleport .tp-grid.is-chips{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
    document.head.appendChild(st);
  }
  const teleportPanel = document.createElement('div');
  teleportPanel.id = 'slTeleport';
  teleportPanel.setAttribute('role', 'dialog');
  teleportPanel.setAttribute('aria-label', '장소 이동');
  document.body.appendChild(teleportPanel);
  const tpEsc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const closeTeleport = () => teleportPanel.classList.remove('is-on');
  function openTeleport() {
    const groups = window.__slTeleport?.groups?.() || [];
    const body = groups.length ? groups.map((g) => {
      const big = g.spots.filter((s) => !s.chip), chips = g.spots.filter((s) => s.chip);
      const btn = (s) => `<button type="button" class="tp-spot${s.chip ? ' is-chip' : ''}" data-tp="${tpEsc(s.id)}">${tpEsc(s.chip ? s.label.replace(/^\S+\s/, '') : s.label)}</button>`;
      return `<h3>${tpEsc(g.title)}${g.here ? '<span class="tp-here">지금 여기</span>' : ''}</h3>`
        + (big.length ? `<div class="tp-grid">${big.map(btn).join('')}</div>` : '')
        + (chips.length ? `<div class="tp-grid is-chips" style="margin-top:7px">${chips.map(btn).join('')}</div>` : '');
    }).join('') : '<p class="tp-sub">장소 이동을 준비하고 있어요. 잠시 후 다시 눌러 주세요.</p>';
    teleportPanel.innerHTML = `<div class="tp-head"><h2>🌀 장소 이동</h2><button type="button" class="tp-close" data-tp-close="1">닫기</button></div>
      <p class="tp-sub">가고 싶은 곳을 누르면 바로 순간이동해요. 다른 층이면 그 층으로 먼저 옮겨 드려요.</p>${body}`;
    closeSeats();
    teleportPanel.classList.add('is-on');
  }
  teleportPanel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tpClose) return closeTeleport();
    if (b.dataset.tp) { closeTeleport(); window.__slTeleport?.go?.(b.dataset.tp); }
  });
  teleportBtn.addEventListener('click', (e) => { e.stopPropagation(); if (teleportPanel.classList.contains('is-on')) closeTeleport(); else openTeleport(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTeleport(); });
  document.addEventListener('pointerdown', (e) => { if (teleportPanel.classList.contains('is-on') && !teleportPanel.contains(e.target) && !teleportBtn.contains(e.target)) closeTeleport(); }, true);

  const dockToggleBtn = dockHead.querySelector('#slDockToggle');
  const themeOpenBtn = dockHead.querySelector('#slThemeOpenBtn');
  const globalMuteBtn = dockHead.querySelector('#slGlobalMuteBtn');
  const langSelectEl = dockHead.querySelector('#slLangSelect');
  // (2026-12-12 대표 제안 5-2) 휴대폰 · 좁은 창(폭 1024 이하)에서는 별빛 기능 패널을 접은 채로 시작
  let dockCollapsed = window.innerWidth <= 1024;
  function syncGlobalMuteUi() {
    const muted = Boolean(window.__petstarwayMuted);
    if (globalMuteBtn) {
      globalMuteBtn.textContent = muted ? t('unmuteAll') : t('muteAll');
      globalMuteBtn.classList.toggle('is-muted', muted);
      globalMuteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
  }
  globalMuteBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const next = !Boolean(window.__petstarwayMuted);
    try { localStorage.setItem('petstarway_global_mute_v1', next ? '1' : '0'); } catch {}
    window.__petstarwayMuted = next;
    window.dispatchEvent(new CustomEvent('petstarway-mute-change', { detail: { muted: next } }));
    syncGlobalMuteUi();
    notify?.(next ? t('unmuteAll') : t('muteAll'));
  });
  window.addEventListener('petstarway-mute-change', syncGlobalMuteUi);
  function applyDockTranslations() {
    const titleEl = dockHead.querySelector('.sl-dock-title');
    if (titleEl) titleEl.textContent = t('dockTitle');
    themeOpenBtn.textContent = t('dockTheme');
    syncGlobalMuteUi();
    dockToggleBtn.textContent = dockCollapsed ? t('dockExpand') : t('dockCollapse');
    lanternBtn.querySelector('span').textContent = t('wishLantern');
    tributeBtn.querySelector('span').textContent = t('candleFlower');
    waitingBtn.querySelector('span').textContent = t('waitingPet');
    familyBtn.querySelector('span').textContent = t('ddayFamily');
    shareBtn.querySelector('span').textContent = t('shareCard');
    const nameBtnTextEl = document.getElementById('slPlayerNameText');
    if (nameBtnTextEl) nameBtnTextEl.textContent = t('playerNameSet');
    const sunsetHillSpan = document.querySelector('#slSunsetHillBtn span');
    if (sunsetHillSpan) sunsetHillSpan.textContent = shText('dockBtn');
    if (langSelectEl) {
      for (const opt of langSelectEl.options) {
        const spec = SUPPORTED_LANGUAGES.find((l) => l.code === opt.value);
        if (spec) opt.textContent = `🌐 ${t('countrySet')} · ${spec.flag} ${spec.label}`;
      }
      langSelectEl.value = getLang();
    }
    renderPresence();
    renderTodayBanner();
    for (const el of document.querySelectorAll('dialog, #slAudioBar, #nicheDetailOverlay, #homeLegalFooter, .home-legal-jump, #spaceActions, #startupError')) {
      applyKoMapToTree(el, MODALS_KO_MAP);
      applyKoMapToTree(el, CORE_KO_MAP);
    }
  }
  langSelectEl?.addEventListener('click', (e) => e.stopPropagation());
  langSelectEl?.addEventListener('change', () => {
    setLang(langSelectEl.value); // 새로고침 없이 바로 적용 (화면 글자·3D 간판은 각 모듈이 언어 변경 때 다시 그림, 2026-12-06)
  });
  window.addEventListener('petstarway-lang-change', applyDockTranslations);
  setLang(getLang());
  applyCoreDomTranslations();
  mountStarlightThemeCustomizer({ triggerBtn: themeOpenBtn, notify, visitor, renderNow });
  function syncDockCollapsed() {
    dock.classList.toggle('is-collapsed', dockCollapsed);
    dockGrid.hidden = dockCollapsed;
    dockToggleBtn.textContent = dockCollapsed ? t('dockExpand') : t('dockCollapse');
  }
  window.addEventListener('resize', () => {
    if (window.innerWidth <= 759 && !dockCollapsed) {
      dockCollapsed = true;
      syncDockCollapsed();
    }
  }, { passive: true });
  dockToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dockCollapsed = !dockCollapsed;
    syncDockCollapsed();
  });
  dockHead.addEventListener('click', () => {
    if (dockCollapsed) {
      dockCollapsed = false;
      syncDockCollapsed();
    }
  });
  syncDockCollapsed();

  statusBar.append(dock);

  let lobbyBgmWasPlaying = false;
  const makeSunsetHill = () => createSunsetHillTheme({
    T,
    scene,
    renderCamera,
    canvas,
    visitor,
    teleportTo,
    notify,
    nightSkyGroup,
    renderNow,
    onModeChange: (isSunset) => {
      if (isSunset) {
        lobbyBgmWasPlaying = audio.enterClipOverride({
          clipId: 'efd0c8f6-6410-4d3f-896b-45738f9ae05a',
          title: 'The Place Beyond the Blue',
        });
      } else {
        void audio.clearClipOverride(lobbyBgmWasPlaying);
        lobbyBgmWasPlaying = false;
      }
    },
  });
  // 노을 언덕은 처음 열 때 만듦 (모바일 경량화: 테마1 첫 입장 때 노을 언덕 3D 모델·사진 약 30MB를 미리 받지 않음)
  let sunsetHillReal = null;
  const sunsetHillGet = () => (sunsetHillReal ||= makeSunsetHill());
  const sunsetHill = {
    openSetup: () => sunsetHillGet().openSetup(),
    enterSunsetHill: (...a) => sunsetHillGet().enterSunsetHill(...a),
    exitSunsetHill: (...a) => sunsetHillReal?.exitSunsetHill(...a),
    update: (dt, now) => { if (sunsetHillReal) sunsetHillReal.update(dt, now); },
    isActive: () => !!sunsetHillReal && sunsetHillReal.isActive(),
  };

  // ===== 캐릭터 상시 3D 스프라이트 이름표 (NPC '달빛산책'과 완전히 동일한 크기·배치·디자인) + 닉네임 변경 =====
  const NICKNAME_KEY = 'petstarway_player_nickname_v1';
  let playerNickname = (() => {
    try { return localStorage.getItem(NICKNAME_KEY) || '별빛 보호자'; } catch { return '별빛 보호자'; }
  })();

  const playerNameCanvas = document.createElement('canvas');
  playerNameCanvas.width = 256;
  playerNameCanvas.height = 64;
  const playerNameTex = new T.CanvasTexture(playerNameCanvas);
  playerNameTex.colorSpace = T.SRGBColorSpace;
  const playerNameSprite = new T.Sprite(new T.SpriteMaterial({ map: playerNameTex, transparent: true, depthTest: false }));
  playerNameSprite.scale.set(1.45, 0.36, 1);
  playerNameSprite.position.set(0, 2.02, 0);
  playerNameSprite.renderOrder = 15;
  visitor?.g?.add(playerNameSprite);

  const playerNameBtn = document.createElement('button');
  playerNameBtn.type = 'button';
  playerNameBtn.id = 'slPlayerNameTag';
  playerNameBtn.className = 'sl-dock-btn';
  playerNameBtn.innerHTML = `<span>✏️ <span id="slPlayerNameText"></span></span>`;
  dockGrid.append(playerNameBtn);

  const nickDialog = document.createElement('dialog');
  nickDialog.id = 'slNicknameDialog';
  nickDialog.className = 'sl-dialog sl-sunset-dialog';
  nickDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2>✏️ 내 캐릭터 닉네임 설정</h2>
        <p class="sl-sub">별빛 숲과 노을 언덕 어디서나 캐릭터 머리 위에 표시되는 내 닉네임이에요.</p>
      </div>
      <button type="button" class="sl-close" id="slNickClose">닫기</button>
    </div>
    <form class="sl-sunset-form" id="slNickForm">
      <label class="sl-sunset-label">
        <span>닉네임 (최대 12자)</span>
        <input type="text" id="slNickInput" maxlength="12" placeholder="예: 윤태현, 보리언니">
      </label>
      <button type="submit" class="sl-sunset-enter-btn">저장하기</button>
    </form>
  `;
  document.body.append(nickDialog);

  function syncPlayerNameTag() {
    const ctx = playerNameCanvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 64);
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
    ctx.fillText(playerNickname === '별빛 보호자' ? trX('별빛 보호자') : playerNickname, 128, 33); // 기본 닉네임은 언어에 맞게
    playerNameTex.needsUpdate = true;
    playerNameBtn.querySelector('#slPlayerNameText').textContent = t('playerNameSet');
  }
  syncPlayerNameTag();
  window.addEventListener('petstarway-lang-change', () => syncPlayerNameTag());

  playerNameBtn.addEventListener('click', () => {
    nickDialog.querySelector('#slNickInput').value = playerNickname;
    nickDialog.showModal();
    nickDialog.querySelector('#slNickInput').focus();
  });
  nickDialog.querySelector('#slNickClose').addEventListener('click', () => {
    nickDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });
  nickDialog.querySelector('#slNickForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = nickDialog.querySelector('#slNickInput').value.trim().slice(0, 12);
    if (v) {
      playerNickname = v;
      try { localStorage.setItem(NICKNAME_KEY, playerNickname); } catch {}
      syncPlayerNameTag();
      notify?.(`✨ 닉네임이 "${playerNickname}"${josaOnly(playerNickname, '로')} 변경되었어요.`);
    }
    nickDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });

  function syncWaitingBadge() {
    const badge = document.getElementById('slWaitingBtnBadge');
    if (!badge) return;
    const count = unreadCount();
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  // ===== 1. 포옹하기 (방향 A: 대상이 명확한 경우 전용 — 추모 자리 / 기다리는 아이 / 근접 타 보호자) =====
  function sendComfortHug(targetLabel) {
    state.todayHugs += 1;
    saveState(state);
    renderPresence();
    spawnHugEffect(getPosition());
    const label = targetLabel ? `'${targetLabel}' 보호자님` : '별빛 숲 보호자님';
    pushLiveToast(`🤗 ${label}께 따뜻한 포옹을 전했어요`);
    notify(`${label}께 말 없는 따뜻한 포옹을 전했어요 🤗`);
  }

  // 추모 자리 상세(#spaceActions)에 '보호자 포옹' 버튼 연결 (타인 자리 방문 시 전용)
  const spaceActions = document.getElementById('spaceActions');
  if (spaceActions && !document.getElementById('spaceHug')) {
    const spaceHugBtn = document.createElement('button');
    spaceHugBtn.type = 'button';
    spaceHugBtn.id = 'spaceHug';
    spaceHugBtn.textContent = '🤗 보호자 포옹';
    spaceHugBtn.addEventListener('click', () => {
      const petName = document.getElementById('spaceName')?.textContent?.trim() || '이 자리의 아이';
      if (social) {
        void social.sendSocialHug({ toName: `${petName} 보호자`, petName });
      } else {
        sendComfortHug(petName);
      }
    });
    spaceActions.append(spaceHugBtn);
  }

  // 타 보호자 아바타 근접 시 자동으로 노출되는 근접 포옹 버튼 (3D 포옹 모션 + 실시간 알림 + 동영상 카드 연동)
  const nearHugBtn = document.createElement('button');
  nearHugBtn.type = 'button';
  nearHugBtn.id = 'slNearHug';
  nearHugBtn.className = 'sl-near-hug';
  nearHugBtn.hidden = true;
  let nearbyVisitorName = '';
  nearHugBtn.addEventListener('click', () => {
    const fellow = social?.getActiveNearFellow?.();
    if (fellow) {
      void social.sendSocialHug({ toName: fellow.name, petName: fellow.petName, fellow });
      return;
    }
    if (!nearbyVisitorName) return;
    sendComfortHug(nearbyVisitorName);
    nearHugBtn.hidden = true;
  });
  document.body.append(nearHugBtn);

  function setNearbyVisitor(name) {
    nearbyVisitorName = name || '';
    nearHugBtn.hidden = !nearbyVisitorName;
    if (nearbyVisitorName) {
      nearHugBtn.textContent = `🤗 ${nearbyVisitorName} 님과 따뜻한 포옹 나누기`;
    }
  }

  // ===== 6. BGM & 환경음 팝오버 (Suno 2곡 순차 자동전환·무한반복 플레이리스트 + 포커스 고착 원천 차단) =====
  const initVols = audio.getVolumes();
  const initBgmPct = Math.round(initVols.bgm * 100);
  const initAmbPct = Math.round(initVols.ambient * 100);

  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  bgmBtn.querySelector('span').textContent = '🎵 BGM (2곡 반복)';

  const playlistSpecs = audio.getPlaylist();
  const audioPop = document.createElement('div');
  audioPop.id = 'slAudioPopover';
  audioPop.className = 'is-closed';
  audioPop.innerHTML = `
    <div class="sl-audio-head">
      <span id="slAudioHeadTitle">🎵 별빛 숲 2곡 반복 BGM</span>
      <div class="sl-audio-actions">
        <button type="button" class="sl-mini-btn" id="slAudioPlayToggleBtn">▶ 켜기</button>
        <button type="button" class="sl-mini-btn" id="slAudioNextBtn" title="다음 곡으로 전환">⏭ 다음곡</button>
        <button type="button" class="sl-mini-btn" id="slAudioCloseBtn">접기</button>
      </div>
    </div>
    <div class="sl-suno-playlist-tabs" id="slSunoPlaylistTabs">
      ${playlistSpecs
        .map(
          (tr) => `
        <button type="button" class="sl-suno-track-btn" data-track-idx="${tr.index}">
          <span>${tr.num}. ${tr.title}</span>
          <small>${tr.durationLabel} · 순차 무한반복</small>
        </button>`
        )
        .join('')}
    </div>
    <div class="sl-suno-playlist-status" id="slSunoPlaylistStatus">
      <span id="slSunoLoopBadge">🔁 1번 ↔ 2번 자동 연속 재생</span>
      <span id="slSunoTimerText">0:00 / 2:54</span>
    </div>
    <div class="sl-suno-embed-wrap" id="slSunoEmbedWrap">
      <iframe
        id="slSunoIframe"
        class="sl-suno-embed-frame"
        title="PetStarWay 배경음악 2곡 연속 플레이어 (Suno)"
        allow="autoplay; encrypted-media; fullscreen"
        loading="lazy"
      ></iframe>
    </div>
    <p class="sl-audio-subnote" id="slAudioSubnote">
      한 곡이 끝나면 자동으로 다음 곡으로 넘어가며 <strong>Quiet Things ↔ A Hundred Little Ways</strong> 2곡이 무한 반복됩니다.
    </p>
    <div class="sl-audio-row" id="slCustomVolRow" hidden>
      <label for="slBgmVol"><span>MP3 배경음악 볼륨</span><span id="slBgmVolVal">${initBgmPct}%</span></label>
      <input id="slBgmVol" type="range" min="0" max="100" value="${initBgmPct}">
    </div>
    <div class="sl-audio-row">
      <label for="slAmbVol"><span>밤바람 환경음 함께 켜기</span><span id="slAmbVolVal">${initAmbPct}%</span></label>
      <input id="slAmbVol" type="range" min="0" max="100" value="${initAmbPct}">
    </div>
    <div class="sl-audio-upload-row">
      <label class="sl-audio-file-label">
        📁 내 MP3/WAV 파일 등록
        <input id="slCustomBgmFile" type="file" accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/webm,.mp3,.m4a,.wav,.ogg">
      </label>
      <button type="button" class="sl-mini-btn" id="slResetSunoBtn" hidden>Suno 2곡 복원</button>
    </div>
  `;
  document.body.append(audioPop);

  const sunoIframe = audioPop.querySelector('#slSunoIframe');
  const sunoWrap = audioPop.querySelector('#slSunoEmbedWrap');
  const playlistTabsEl = audioPop.querySelector('#slSunoPlaylistTabs');
  const playlistStatusEl = audioPop.querySelector('#slSunoPlaylistStatus');
  const timerTextEl = audioPop.querySelector('#slSunoTimerText');
  const playToggleBtn = audioPop.querySelector('#slAudioPlayToggleBtn');
  const nextTrackBtn = audioPop.querySelector('#slAudioNextBtn');
  const trackBtns = [...audioPop.querySelectorAll('.sl-suno-track-btn')];
  const customVolRow = audioPop.querySelector('#slCustomVolRow');
  const resetSunoBtn = audioPop.querySelector('#slResetSunoBtn');
  const customBgmInput = audioPop.querySelector('#slCustomBgmFile');
  const audioHeadTitle = audioPop.querySelector('#slAudioHeadTitle');
  const audioSubnote = audioPop.querySelector('#slAudioSubnote');
  const audioCloseBtn = audioPop.querySelector('#slAudioCloseBtn');
  const bgmVolInput = audioPop.querySelector('#slBgmVol');
  const ambVolInput = audioPop.querySelector('#slAmbVol');
  let popOpen = false;
  let lastLoadedUrl = '';

  function loadIframeUrl(url) {
    if (!url) return;
    if (url === 'about:blank') {
      lastLoadedUrl = 'about:blank';
      sunoIframe.src = 'about:blank';
      return;
    }
    // 동일 곡 재시작(?autoplay=1)도 즉시 반영되도록 타임스탬프 부여 가능
    const sep = url.includes('?') ? '&' : '?';
    const finalUrl = url.includes('autoplay=1') ? `${url}${sep}_t=${Date.now() % 100000}` : url;
    if (finalUrl === lastLoadedUrl) return;
    lastLoadedUrl = finalUrl;
    sunoIframe.src = finalUrl;
  }

  audio.bindIframeLoader((url) => {
    loadIframeUrl(url);
  });

  // 초기 프레임 직후 자동 재생(기본 ON) 상태 동기화
  setTimeout(() => {
    if (!lastLoadedUrl) {
      // 음소거해 둔 상태로 새로고침하면 자동재생하지 않음 (예전엔 무조건 autoplay=1로 불러와 음소거가 풀린 것처럼 들렸음)
      const autoOk = !window.__petstarwayMuted && audio.isPlaying();
      loadIframeUrl(buildSunoEmbedUrl(audio.getCurrentTrack().clipId, autoOk));
    }
    syncAudioUI();
  }, 220);

  function reclaimGardenFocus() {
    if (document.querySelector('dialog[open]')) return;
    if (document.activeElement && document.activeElement !== canvas) {
      try {
        document.activeElement.blur?.();
      } catch {}
    }
    try {
      window.focus();
      canvas?.focus?.({ preventScroll: true });
    } catch {}
  }

  function setPopOpen(next) {
    popOpen = Boolean(next);
    if (popOpen && !lastLoadedUrl) {
      loadIframeUrl(buildSunoEmbedUrl(audio.getCurrentTrack().clipId, audio.isPlaying()));
    }
    audioPop.classList.toggle('is-closed', !popOpen);
    reclaimGardenFocus();
  }

  // 매 0.5초 음악 표시 갱신: 바뀐 것만 다시 씀 (화면 잔렉 줄이기, 2026-12-06)
  const __setT = (el, v) => { if (el && el.__raw !== v) { el.__raw = v; el.textContent = v; } };
  const __setH = (el, v) => { if (el && el.__rawH !== v) { el.__rawH = v; el.innerHTML = v; } };
  const __hid = (el, v) => { if (el && el.hidden !== v) el.hidden = v; };
  function syncAudioUI(evt = null) {
    const on = audio.isPlaying();
    const isCustom = audio.hasCustomMp3();
    const cur = audio.getCurrentTrack();
    bgmBtn.classList.toggle('is-active', on || popOpen);
    const shortTitle = cur.title.length > 14 ? 'Hundred Ways' : cur.title;
    __setT(bgmBtn.querySelector('span'), on
      ? `🎵 ${cur.num}/2 ${shortTitle}`
      : '🎵 BGM (2곡 반복)');
    __setT(playToggleBtn, on ? '⏸ 끄기' : '▶ 켜기');

    trackBtns.forEach((b) => {
      const idx = Number(b.dataset.trackIdx);
      b.classList.toggle('is-current', !isCustom && idx === cur.index);
    });

    const shownElapsed = Math.min(cur.durationSec, audio.getElapsedSec());
    __setT(timerTextEl, `${fmtSec(shownElapsed)} / ${cur.durationLabel}`);

    __hid(sunoWrap, isCustom);
    __hid(playlistTabsEl, isCustom);
    __hid(playlistStatusEl, isCustom);
    __hid(nextTrackBtn, isCustom);
    __hid(customVolRow, !isCustom);
    __hid(resetSunoBtn, !isCustom);
    __setT(audioHeadTitle, isCustom
      ? `🎵 ${audio.getTrackTitle()} (무한반복)`
      : `🎵 ${cur.num}/2 · ${cur.title}`);
    __setH(audioSubnote, isCustom
      ? '등록하신 음원이 <strong>자동 무한반복</strong>으로 재생 중입니다.'
      : '한 곡이 끝나면 자동으로 다음 곡으로 넘어가며 <strong>1. Quiet Things ↔ 2. A Hundred Little Ways</strong> 2곡이 무한 반복됩니다.');

    if (evt?.switchedTrack && evt.autoTriggered) {
      notify(`🎵 다음 배경음악 '${evt.switchedTrack.title}'(${evt.switchedTrack.num}/2) 곡으로 자동 전환되었어요.`);
    }
  }
  syncAudioUIRef = syncAudioUI;

  // 플레이어 iframe 내부 직접 클릭 시에도 재생 상태 동기화 + 90ms 내 즉시 캔버스 포커스 회수!
  let iframeRefocusTimer = null;
  let iframeFocusedSince = 0;
  window.addEventListener('blur', () => {
    clearTimeout(iframeRefocusTimer);
    setTimeout(() => {
      if (document.activeElement === sunoIframe) {
        audio.markActiveFromIframeClick();
        syncAudioUI();
        iframeRefocusTimer = setTimeout(() => {
          reclaimGardenFocus();
        }, 90);
      }
    }, 25);
  });
  sunoWrap.addEventListener('pointerleave', () => {
    if (document.activeElement === sunoIframe) reclaimGardenFocus();
  });

  trackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.trackIdx) || 0;
      audio.selectTrack(idx, { playNow: true });
      syncAudioUI();
      reclaimGardenFocus();
      const picked = audio.getCurrentTrack();
      notify(`🎵 ${picked.num}번 배경음악 '${picked.title}' 재생을 시작합니다.`);
    });
  });

  playToggleBtn.addEventListener('click', async () => {
    const ok = await audio.toggle();
    syncAudioUI();
    reclaimGardenFocus();
    const cur = audio.getCurrentTrack();
    notify(ok ? `🎵 '${cur.title}'(${cur.num}/2) 재생 켜짐 · 2곡 자동 반복` : '배경음악을 껐어요.');
  });

  nextTrackBtn.addEventListener('click', () => {
    audio.nextTrack();
    syncAudioUI();
    reclaimGardenFocus();
    const cur = audio.getCurrentTrack();
    notify(`⏭ 다음 곡 '${cur.title}'(${cur.num}/2)으로 전환했어요.`);
  });

  bgmBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (window.__petstarwayMuted) {
      setPopOpen(!popOpen);
      syncAudioUI();
      reclaimGardenFocus();
      notify?.('🔇 현재 전체 음소거 상태입니다. 상단 음소거 버튼을 누르면 다시 재생됩니다.');
      return;
    }
    if (!popOpen && !audio.isPlaying()) {
      await audio.toggle();
    }
    setPopOpen(!popOpen);
    syncAudioUI();
    reclaimGardenFocus();
  });
  audioCloseBtn.addEventListener('click', () => {
    setPopOpen(false);
    syncAudioUI();
    reclaimGardenFocus();
  });
  customBgmInput.addEventListener('change', async () => {
    const file = customBgmInput.files?.[0];
    if (!file) return;
    await audio.attachCustomFile(file);
    syncAudioUI();
    reclaimGardenFocus();
    notify(`🎵 '${audio.getTrackTitle()}' 음원을 무한반복 배경음악으로 적용했어요!`);
  });
  resetSunoBtn.addEventListener('click', async () => {
    await audio.resetToSunoEmbed();
    syncAudioUI();
    reclaimGardenFocus();
    notify('🎵 Suno 2곡 자동 반복 플레이어로 복원했어요.');
  });
  bgmVolInput.addEventListener('input', () => {
    const v = Number(bgmVolInput.value);
    audioPop.querySelector('#slBgmVolVal').textContent = `${v}%`;
    audio.setBgmVolume(v / 100);
  });
  bgmVolInput.addEventListener('change', reclaimGardenFocus);
  bgmVolInput.addEventListener('pointerup', () => setTimeout(reclaimGardenFocus, 0));
  ambVolInput.addEventListener('input', () => {
    const v = Number(ambVolInput.value);
    audioPop.querySelector('#slAmbVolVal').textContent = `${v}%`;
    audio.setAmbientVolume(v / 100);
  });
  ambVolInput.addEventListener('change', reclaimGardenFocus);
  ambVolInput.addEventListener('pointerup', () => setTimeout(reclaimGardenFocus, 0));
  document.addEventListener('pointerdown', (e) => {
    if (popOpen && !audioPop.contains(e.target) && e.target !== bgmBtn && !bgmBtn.contains(e.target)) {
      setPopOpen(false);
      syncAudioUI();
    }
  });

  // ===== 3. 소원등 날리기 모달 & 띄운 직후 공유 연결 배너 =====
  const lanternDialog = document.createElement('dialog');
  lanternDialog.id = 'slLanternDialog';
  lanternDialog.className = 'sl-dialog';
  lanternDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>🏮 별빛 소원등 날리기</h2>
    <p class="sl-sub">마음을 적어 띄우면 내 바로 앞에서 한지 풍등과 소원 문구가 함께 밤하늘로 떠올라요. (금칙어 필터 · 도배 방지 적용)</p>
    <div class="sl-field">
      <label for="slLanternText">하늘로 띄울 한 마디 (3D 등불과 함께 떠올라요)</label>
      <textarea id="slLanternText" rows="3" maxlength="60" placeholder="예: 우리 보리, 별빛 숲에서 오늘도 행복하게 뛰어놀아"></textarea>
      <p class="sl-error-msg" id="slLanternError" role="alert" hidden></p>
    </div>
    <div class="sl-field">
      <label>소원등 빛깔 선택</label>
      <div class="sl-chip-grid" id="slLanternColors"></div>
    </div>
    <div class="sl-btn-row">
      <button type="button" class="sl-secondary" id="slGoCherryTree">✨ 벚꽃나무 광장으로 순간이동</button>
      <button type="button" class="sl-primary" id="slLaunchLantern">🏮 내 앞에서 소원등 띄우기</button>
    </div>
    <div class="sl-field" id="slLanternRecentWrap">
      <div class="sl-lantern-list-head">
        <label>최근 떠오른 별빛 소원등 · 함께 기도하기</label>
        <span class="sl-prayer-quota" id="slPrayerQuotaBadge">오늘 남은 기도 2 / 2회</span>
      </div>
      <div class="sl-list" id="slLanternList"></div>
    </div>
    <div id="slPrayerFxOverlay" hidden aria-hidden="true"></div>
  `;
  document.body.append(lanternDialog);

  // 소원등 띄운 직후 '공유 카드로 간직하기' 하단 연결 바
  const lanternShareBar = document.createElement('div');
  lanternShareBar.id = 'slLanternShareBar';
  lanternShareBar.className = 'sl-lantern-share-bar';
  lanternShareBar.hidden = true;
  lanternShareBar.innerHTML = `
    <span id="slLanternShareText">🏮 소원등이 밤하늘로 떠올랐어요</span>
    <button type="button" class="sl-mini-btn accent" id="slLanternToCardBtn">📸 이 장면 카드로 간직하기</button>
  `;
  document.body.append(lanternShareBar);

  let selectedLanternColor = 'gold';
  let lastLanternLaunchAt = 0;
  let lastLaunchedWish = '';
  let shareBarTimer = null;

  // 하루 2회 '함께 기도하기' 제한 (SQLite DB 연동 + 오프라인 일별 로컬 폴백)
  const MAX_DAILY_PRAYERS = 2;
  let prayerGuestId = localStorage.getItem('petstarway.prayerGuestId');
  if (!prayerGuestId) {
    prayerGuestId = `g-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try { localStorage.setItem('petstarway.prayerGuestId', prayerGuestId); } catch {}
  }
  const todayKstKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
  let prayerQuota = { dayKey: todayKstKey(), limit: MAX_DAILY_PRAYERS, usedToday: 0, remainingToday: MAX_DAILY_PRAYERS };
  let lastPrayedLanternId = null;
  let prayerFxTimer = null;

  function loadLocalPrayerFallback() {
    const today = todayKstKey();
    const savedQ = state.prayerQuota;
    if (savedQ && savedQ.dayKey === today) {
      const used = Math.max(0, Math.min(MAX_DAILY_PRAYERS, Number(savedQ.usedToday) || 0));
      prayerQuota = { dayKey: today, limit: MAX_DAILY_PRAYERS, usedToday: used, remainingToday: Math.max(0, MAX_DAILY_PRAYERS - used) };
    } else {
      prayerQuota = { dayKey: today, limit: MAX_DAILY_PRAYERS, usedToday: 0, remainingToday: MAX_DAILY_PRAYERS };
    }
  }

  function hasLocalDbBackend() {
    const host = String(location.hostname || '');
    return window.__petstarwayGhPagesBackend === true || host === '127.0.0.1' || host === 'localhost';
  }

  async function syncPrayerQuota() {
    loadLocalPrayerFallback();
    if (!hasLocalDbBackend()) {
      if (lanternDialog.open) renderLanternDialog();
      return;
    }
    try {
      const r = await fetch(`/__localdb/social/prayers?guestId=${encodeURIComponent(prayerGuestId)}`, { cache: 'no-store', credentials: 'same-origin' });
      if (r.ok) {
        const d = await r.json();
        prayerQuota = {
          dayKey: d.dayKey || todayKstKey(),
          limit: Number(d.limit || MAX_DAILY_PRAYERS),
          usedToday: Number(d.usedToday || 0),
          remainingToday: Number(d.remainingToday ?? Math.max(0, MAX_DAILY_PRAYERS - Number(d.usedToday || 0))),
        };
      }
    } catch {}
    if (lanternDialog.open) renderLanternDialog();
  }

  function playPrayerChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.095;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0006, start + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.95);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch {}
  }

  function triggerPrayerSpecialEffect(wishText, remainingToday) {
    playPrayerChime();
    spawnHugEffect(getPosition());
    spawnShootingStar();

    const fxOverlay = lanternDialog.querySelector('#slPrayerFxOverlay');
    fxOverlay.replaceChildren();

    const aura = document.createElement('div');
    aura.className = 'sl-prayer-aura';
    const title = document.createElement('strong');
    title.textContent = '✨ 따뜻한 기도가 별빛이 되어 전해졌어요 ✨';
    const sub = document.createElement('small');
    const shortWish = wishText.length > 22 ? `${wishText.slice(0, 21)}…` : wishText;
    sub.textContent = `"${shortWish}" · 오늘 남은 기도 ${remainingToday} / ${prayerQuota.limit}회`;
    aura.append(title, sub);
    fxOverlay.append(aura);

    const icons = ['✨', '🌟', '💛', '🏮', '🌸', '⭐'];
    for (let i = 0; i < 14; i++) {
      const sp = document.createElement('span');
      sp.className = 'sl-prayer-spark';
      sp.textContent = icons[i % icons.length];
      sp.style.setProperty('--sx', `${18 + (i * 5.2) % 68}%`);
      sp.style.setProperty('--sy', `${48 + (i % 4) * 7}%`);
      sp.style.setProperty('--dx', `${((i % 2 === 0 ? 1 : -1) * (16 + (i * 9) % 42))}px`);
      sp.style.setProperty('--sd', `${(i % 5) * 70}ms`);
      fxOverlay.append(sp);
    }

    fxOverlay.hidden = false;
    clearTimeout(prayerFxTimer);
    prayerFxTimer = setTimeout(() => {
      fxOverlay.hidden = true;
      fxOverlay.replaceChildren();
    }, 1750);
  }

  function instantTeleport({ x, z, look, message }) {
    const flash = document.getElementById('slTeleportFlash');
    if (flash) flash.classList.add('is-active');
    setTimeout(() => {
      if (typeof teleportTo === 'function') {
        teleportTo({ x, z, look, message });
      } else {
        travel([{ x, z }], { look, message });
      }
      if (flash) setTimeout(() => flash.classList.remove('is-active'), 180);
    }, 90);
  }

  function renderLanternDialog() {
    const colorGrid = lanternDialog.querySelector('#slLanternColors');
    colorGrid.replaceChildren();
    for (const c of LANTERN_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-choice-card${selectedLanternColor === c.id ? ' is-selected' : ''}`;
      btn.innerHTML = `<strong>🏮 ${c.name}</strong><small>한지 그라데이션 · 별빛 후광</small>`;
      btn.addEventListener('click', () => {
        selectedLanternColor = c.id;
        renderLanternDialog();
      });
      colorGrid.append(btn);
    }

    const quotaBadge = lanternDialog.querySelector('#slPrayerQuotaBadge');
    const exhausted = prayerQuota.remainingToday <= 0;
    quotaBadge.textContent = exhausted
      ? `오늘 기도 완료 (${prayerQuota.usedToday} / ${prayerQuota.limit}회)`
      : `오늘 남은 기도 ${prayerQuota.remainingToday} / ${prayerQuota.limit}회`;
    quotaBadge.classList.toggle('is-done', exhausted);

    const list = lanternDialog.querySelector('#slLanternList');
    list.replaceChildren();
    for (const item of state.lanternHistory.slice(0, 4)) {
      if (typeof item.prayers !== 'number') item.prayers = 1;
      const card = document.createElement('div');
      card.className = `sl-card${lastPrayedLanternId === item.id ? ' is-prayed-glow' : ''}`;
      const top = document.createElement('div');
      top.className = 'sl-card-top';
      const title = document.createElement('span');
      title.className = 'sl-card-title';
      title.textContent = `🏮 ${item.text}`;
      const pill = document.createElement('span');
      pill.className = 'sl-pill-warm';
      pill.textContent = item.time;
      top.append(title, pill);

      const acts = document.createElement('div');
      acts.className = 'sl-card-actions';
      const prayBtn = document.createElement('button');
      prayBtn.type = 'button';
      prayBtn.className = 'sl-mini-btn';
      prayBtn.dataset.pray = '1';
      prayBtn.disabled = exhausted;
      prayBtn.textContent = exhausted
        ? `✨ 오늘 기도 완료 (${item.prayers})`
        : `✨ 함께 기도하기 (${item.prayers})`;
      prayBtn.addEventListener('click', async () => {
        if (prayerQuota.remainingToday <= 0) {
          notify(`함께 기도하기는 하루 ${prayerQuota.limit}번까지만 참여할 수 있어요 ✨`);
          return;
        }
        try {
          const r = await fetch('/__localdb/social/prayers', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lanternId: item.id, guestId: prayerGuestId }),
          });
          const data = await r.json().catch(() => ({}));
          if (r.status === 429) {
            prayerQuota.usedToday = data.usedToday ?? prayerQuota.limit;
            prayerQuota.remainingToday = 0;
            renderLanternDialog();
            notify(data.error || `함께 기도하기는 하루 ${prayerQuota.limit}번까지만 가능해요.`);
            return;
          }
          if (r.ok) {
            prayerQuota = {
              dayKey: data.dayKey || todayKstKey(),
              limit: Number(data.limit || MAX_DAILY_PRAYERS),
              usedToday: Number(data.usedToday || prayerQuota.usedToday + 1),
              remainingToday: Number(data.remainingToday ?? Math.max(0, prayerQuota.remainingToday - 1)),
            };
          } else {
            prayerQuota.usedToday += 1;
            prayerQuota.remainingToday = Math.max(0, prayerQuota.limit - prayerQuota.usedToday);
          }
        } catch {
          prayerQuota.usedToday += 1;
          prayerQuota.remainingToday = Math.max(0, prayerQuota.limit - prayerQuota.usedToday);
        }

        state.prayerQuota = { dayKey: prayerQuota.dayKey, usedToday: prayerQuota.usedToday };
        item.prayers += 1;
        lastPrayedLanternId = item.id;
        saveState(state);
        renderLanternDialog();
        triggerPrayerSpecialEffect(item.text, prayerQuota.remainingToday);
        pushLiveToast(`✨ 누군가 "${item.text.slice(0, 18)}${item.text.length > 18 ? '…' : ''}" 소원등에 함께 기도했어요`);
        notify(`소원등에 따뜻한 기도를 보탰어요 ✨ (오늘 남은 횟수 ${prayerQuota.remainingToday}/${prayerQuota.limit}회)`);
        setTimeout(() => { if (lastPrayedLanternId === item.id) lastPrayedLanternId = null; }, 1200);
      });
      acts.append(prayBtn);
      card.append(top, acts);
      list.append(card);
    }
  }

  lanternBtn.addEventListener('click', () => {
    for (const d of document.querySelectorAll('dialog[open]')) {
      if (d !== lanternDialog) d.close();
    }
    const errEl = lanternDialog.querySelector('#slLanternError');
    errEl.hidden = true;
    renderLanternDialog();
    if (!lanternDialog.open) lanternDialog.showModal();
    void syncPrayerQuota().then(() => {
      if (lanternDialog.open) renderLanternDialog();
    }).catch(() => {});
  });
  lanternDialog.querySelector('#slGoCherryTree').addEventListener('click', () => {
    lanternDialog.close();
    instantTeleport({
      x: 0,
      z: 11.5,
      look: { x: 0, y: 4.5, z: 0 },
      message: '✨ 중앙 벚꽃나무 광장으로 순간이동했어요. 별빛 밤하늘을 올려다보세요.',
    });
  });
  lanternDialog.querySelector('#slLaunchLantern').addEventListener('click', () => {
    const input = lanternDialog.querySelector('#slLanternText');
    const errEl = lanternDialog.querySelector('#slLanternError');
    const msg = input.value.trim() || '별빛 숲에서 오늘도 너를 사랑해';

    // 금칙어·광고 필터 검사
    const blockedReason = validateLanternMessage(msg);
    if (blockedReason) {
      errEl.textContent = blockedReason;
      errEl.hidden = false;
      return;
    }
    // 도배 방지 쿨타임 (로컬 시연용 5초 / 실서비스 1일 1회 정책)
    const elapsed = Date.now() - lastLanternLaunchAt;
    if (elapsed < 5000) {
      const waitSec = Math.ceil((5000 - elapsed) / 1000);
      errEl.textContent = `잠시만요! 도배 방지를 위해 ${waitSec}초 뒤에 다시 띄울 수 있어요.`;
      errEl.hidden = false;
      return;
    }

    errEl.hidden = true;
    lastLanternLaunchAt = Date.now();
    lastLaunchedWish = msg;
    state.lanternHistory.unshift({ id: `lh-${Date.now()}`, text: msg, color: selectedLanternColor, time: '방금 전', prayers: 1 });
    state.lanternHistory = state.lanternHistory.slice(0, 10);
    saveState(state);
    input.value = '';
    lanternDialog.close();

    // 1. 내 아바타 바로 앞 눈높이에서 한지 풍등 + 3D 소원 문구 Sprite 상승
    spawnWishLantern(selectedLanternColor, { hero: true, message: msg });
    // 2. 중앙 벚꽃나무 상공 동반 소원등 + 별똥별 연출
    spawnWishLantern(selectedLanternColor, { startY: 3.0, offsetRadius: 2.0 });
    spawnShootingStar();

    pushLiveToast(`🏮 소원등이 떠올랐어요: "${msg.slice(0, 20)}${msg.length > 20 ? '…' : ''}"`);
    notify('내 앞에서 소원등과 마음이 밤하늘로 떠올랐어요 🏮✨');

    // 띄운 직후 공유 카드 바로 연결 배너 표시
    lanternShareBar.querySelector('#slLanternShareText').textContent = `🏮 "${msg.slice(0, 18)}${msg.length > 18 ? '…' : ''}" 떠오르는 중`;
    lanternShareBar.hidden = false;
    clearTimeout(shareBarTimer);
    shareBarTimer = setTimeout(() => { lanternShareBar.hidden = true; }, 10000);
  });

  lanternShareBar.querySelector('#slLanternToCardBtn').addEventListener('click', () => {
    lanternShareBar.hidden = true;
    if (lastLaunchedWish) {
      state.shareQuote = lastLaunchedWish;
      saveState(state);
    }
    shareBtn.click();
  });

  // ===== 4. 촛불 켜기 & 꽃 종류 선택 헌화 모달 =====
  const tributeDialog = document.createElement('dialog');
  tributeDialog.id = 'slTributeDialog';
  tributeDialog.className = 'sl-dialog';
  tributeDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>🕯️ 촛불 켜기 & 꽃 종류 선택 헌화</h2>
    <p class="sl-sub">따뜻한 촛불을 밝히고, 아이에게 어울리는 꽃말의 꽃을 골라 정원에 놓아보세요.</p>
    <div class="sl-candle-box">
      <div>
        <strong id="slCandleCountTitle"></strong>
        <small id="slCandleTimerText">촛불을 켜면 24시간 동안 환하게 타올라요</small>
      </div>
      <button type="button" class="sl-mini-btn accent" id="slLightCandleNow">🕯️ 촛불 켜기</button>
    </div>
    <div class="sl-field">
      <label>헌화할 꽃 종류 선택 (꽃말)</label>
      <div class="sl-chip-grid" id="slFlowerGrid"></div>
    </div>
    <div class="sl-btn-row">
      <button type="button" class="sl-secondary" id="slOpenAltarGalleryBtn">📸 묘지 사진관 열어 촛불 놓기</button>
      <button type="button" class="sl-primary" id="slPlaceFlowerBtn">💐 선택한 꽃 정원에 헌화하기</button>
    </div>
    <div class="sl-placed-section" id="slPlacedTributesSection">
      <div class="sl-placed-head">
        <strong id="slPlacedTributesTitle">내가 설치한 촛불 · 헌화 (0)</strong>
        <button type="button" class="sl-mini-btn danger" id="slClearAllTributesBtn" hidden>전체 없애기</button>
      </div>
      <div class="sl-list" id="slPlacedTributesList"></div>
    </div>
  `;
  document.body.append(tributeDialog);

  function renderTributeDialog() {
    tributeDialog.querySelector('#slCandleCountTitle').textContent = `내가 켠 촛불 ${state.myCandles}개`;
    const timerEl = tributeDialog.querySelector('#slCandleTimerText');
    if (state.candleLitUntil && state.candleLitUntil > Date.now()) {
      const hrs = Math.max(1, Math.ceil((state.candleLitUntil - Date.now()) / 3600000));
      timerEl.textContent = `✨ 지금 환하게 타오르는 중 (남은 시간 약 ${hrs}시간)`;
    } else {
      timerEl.textContent = '촛불을 켜면 24시간 동안 따뜻하게 타올라요';
    }
    const grid = tributeDialog.querySelector('#slFlowerGrid');
    grid.replaceChildren();
    for (const f of FLOWERS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `sl-choice-card${state.selectedFlower === f.id ? ' is-selected' : ''}`;
      card.innerHTML = `<strong>${f.emoji} ${f.name}</strong><small>${f.meaning}</small>`;
      card.addEventListener('click', () => {
        state.selectedFlower = f.id;
        saveState(state);
        renderTributeDialog();
      });
      grid.append(card);
    }

    const placed = Array.isArray(state.placedTributes) ? state.placedTributes : [];
    tributeDialog.querySelector('#slPlacedTributesTitle').textContent = `내가 설치한 촛불 · 헌화 (${placed.length})`;
    const clearBtn = tributeDialog.querySelector('#slClearAllTributesBtn');
    clearBtn.hidden = placed.length === 0;
    const placedList = tributeDialog.querySelector('#slPlacedTributesList');
    placedList.replaceChildren();
    if (!placed.length) {
      const empty = document.createElement('p');
      empty.className = 'sl-placed-empty';
      empty.textContent = '아직 설치한 촛불이나 헌화가 없어요. 설치 후 여기서 언제든 개별적으로 끄거나 없앨 수 있어요.';
      placedList.append(empty);
      return;
    }
    for (const item of placed) {
      const card = document.createElement('div');
      card.className = 'sl-card';
      card.innerHTML = `
        <div class="sl-card-top">
          <span class="sl-card-title">${item.emoji} ${item.label}</span>
          <span class="sl-pill-soft">${item.timeLabel || '방금 전'}</span>
        </div>
        <div class="sl-card-actions">
          <button type="button" class="sl-mini-btn" data-tribute-go>✨ 설치 위치로 순간이동</button>
          <button type="button" class="sl-mini-btn danger" data-tribute-remove>${item.kind === 'candle' ? '🕯️ 촛불 끄기 · 없애기' : '✕ 헌화 없애기'}</button>
        </div>
      `;
      card.querySelector('[data-tribute-go]').addEventListener('click', () => {
        tributeDialog.close();
        instantTeleport({ x: item.x, z: item.z + 1.4, look: { x: item.x, y: item.y + 0.2, z: item.z }, message: `✨ ${item.label} 위치로 순간이동했어요.` });
      });
      card.querySelector('[data-tribute-remove]').addEventListener('click', () => {
        const removed = removePlacedTribute(item.id);
        if (!removed) return;
        renderPresence();
        renderTributeDialog();
        notify(removed.kind === 'candle' ? '설치한 촛불을 끄고 정리했어요.' : `${removed.flowerName} 헌화를 정원에서 없앴어요.`);
      });
      placedList.append(card);
    }
  }

  tributeBtn.addEventListener('click', () => {
    renderTributeDialog();
    tributeDialog.showModal();
  });
  tributeDialog.querySelector('#slClearAllTributesBtn').addEventListener('click', () => {
    const count = clearAllPlacedTributes();
    if (!count) return;
    renderPresence();
    renderTributeDialog();
    notify(`설치한 촛불·헌화 ${count}건을 모두 없앴어요.`);
  });
  tributeDialog.querySelector('#slLightCandleNow').addEventListener('click', () => {
    state.myCandles += 1;
    state.todayCandles += 1;
    state.candleLitUntil = Date.now() + 24 * 3600 * 1000;
    addPlacedTribute('candle', state.selectedFlower);
    saveState(state);
    renderPresence();
    renderTributeDialog();
    pushLiveToast('🕯️ 따뜻한 촛불을 밝혔어요');
    notify('따뜻한 촛불이 24시간 동안 환하게 밝혀졌어요 🕯️ (아래 목록에서 언제든 없앨 수 있어요)');
  });
  tributeDialog.querySelector('#slOpenAltarGalleryBtn').addEventListener('click', () => {
    tributeDialog.close();
    const firstPet = state.waitingPets[0];
    if (!firstPet) { notify('정원에서 추모 자리를 눌러 사진관을 열어 주세요.'); return; }
    social.openMemorialGallery(firstPet);
  });
  tributeDialog.querySelector('#slPlaceFlowerBtn').addEventListener('click', () => {
    const f = FLOWERS.find((x) => x.id === state.selectedFlower) || FLOWERS[0];
    state.todayCandles += 1;
    addPlacedTribute('flower', f.id);
    saveState(state);
    renderPresence();
    renderTributeDialog();
    pushLiveToast(`${f.emoji} 정원에 '${f.name}(${f.meaning})'을 헌화했어요`);
    notify(`${f.emoji} ${f.name}(${f.meaning})을 정원에 놓았어요. (아래 목록에서 언제든 없앨 수 있어요)`);
  });

  // ===== 5. '촛불 기다리는 아이' 방문 & 알림·답방 모달 =====
  const waitingDialog = document.createElement('dialog');
  waitingDialog.id = 'slWaitingDialog';
  waitingDialog.className = 'sl-dialog';
  waitingDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>🐾 촛불 기다리는 아이 & 추모 알림</h2>
    <p class="sl-sub">촛불이 적은 친구를 찾아가 위로하고, 내 아이를 찾아와 준 보호자님께 답방해 보세요.</p>
    <div class="sl-tabs">
      <button type="button" class="sl-tab is-selected" data-wtab="waiting">🕯️ 촛불 기다리는 아이</button>
      <button type="button" class="sl-tab" data-wtab="noti" id="slNotiTabBtn">🔔 추모 알림·답방</button>
    </div>
    <div id="slWaitingTabBody"></div>
    <div id="slNotiTabBody" hidden></div>
  `;
  document.body.append(waitingDialog);

  let activeWaitingTab = 'waiting';
  function renderWaitingDialog() {
    waitingDialog.querySelectorAll('[data-wtab]').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.wtab === activeWaitingTab);
    });
    const waitBody = waitingDialog.querySelector('#slWaitingTabBody');
    const notiBody = waitingDialog.querySelector('#slNotiTabBody');
    waitBody.hidden = activeWaitingTab !== 'waiting';
    notiBody.hidden = activeWaitingTab !== 'noti';
    waitingDialog.querySelector('#slNotiTabBtn').textContent = `🔔 추모 알림·답방 (${unreadCount()})`;

    // 촛불 적은 순 정렬
    const sorted = [...state.waitingPets].sort((a, b) => a.candles - b.candles);
    const waitList = document.createElement('div');
    waitList.className = 'sl-list';
    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'sl-empty-state';
      empty.innerHTML = `
        <span>현재 목록에 표시할 기다리는 아이가 없어요.</span>
      `;
      empty.querySelector('[data-act="restore-waiting"]')?.addEventListener('click', () => {
        state.waitingPets = [];
        saveState(state);
        renderWaitingDialog();
        notify('🐾 촛불 기다리는 아이 기본 목록을 다시 불러왔어요.');
      });
      waitList.append(empty);
    }
    for (const pet of sorted) {
      const card = document.createElement('div');
      card.className = 'sl-card';
      card.innerHTML = `
        <div class="sl-card-top">
          <span class="sl-card-title">${pet.name} · <small>${pet.species}</small></span>
          <span class="sl-pill-warm">🕯️ ${pet.candles} · 🤗 ${pet.hugs}</span>
        </div>
        <p class="sl-card-desc">${pet.slotLabel} — "${pet.quote}"</p>
        <div class="sl-card-actions">
          <button type="button" class="sl-mini-btn accent" data-act="candle">🕯️ 묘지 사진·촛불 놓기</button>
          <button type="button" class="sl-mini-btn" data-act="hug">🤗 보호자께 포옹 보내기</button>
          <button type="button" class="sl-mini-btn" data-act="visit">✨ 정원으로 순간이동</button>
          <button type="button" class="sl-mini-btn" data-act="ceremony">🔔 함께 추모 시작</button>
          <button type="button" class="sl-mini-btn danger" data-act="delete">🗑️ 삭제</button>
        </div>
      `;
      card.querySelector('[data-act="candle"]').addEventListener('click', () => {
        waitingDialog.close();
        social.openMemorialGallery(pet);
      });
      card.querySelector('[data-act="hug"]').addEventListener('click', () => {
        pet.hugs += 1;
        saveState(state);
        waitingDialog.close();
        void social.sendSocialHug({ toName: `${pet.name} 보호자`, petName: pet.name });
      });
      card.querySelector('[data-act="visit"]').addEventListener('click', () => {
        waitingDialog.close();
        social.teleportToGardenIndex(pet.gardenIndex, pet.name);
      });
      card.querySelector('[data-act="ceremony"]').addEventListener('click', async () => {
        waitingDialog.close();
        await social.startGroupCeremony(pet);
      });
      card.querySelector('[data-act="delete"]').addEventListener('click', () => {
        state.waitingPets = state.waitingPets.filter((p) => p.id !== pet.id);
        saveState(state);
        renderWaitingDialog();
        notify(`🗑️ '${pet.name}' 항목을 기다리는 아이 목록에서 삭제했어요.`);
      });
      waitList.append(card);
    }
    waitBody.replaceChildren(waitList);

    const notiList = document.createElement('div');
    notiList.className = 'sl-list';
    if (state.notifications.length === 0) {
      const emptyNoti = document.createElement('div');
      emptyNoti.className = 'sl-empty-state';
      emptyNoti.textContent = '도착한 추모 알림이 없어요.';
      notiList.append(emptyNoti);
    }
    for (const item of state.notifications) {
      const card = document.createElement('div');
      card.className = 'sl-card';
      card.innerHTML = `
        <div class="sl-card-top">
          <span class="sl-card-title">${item.sender} 님</span>
          <span class="sl-pill-soft">${item.visitedBack ? '답방 완료 ✓' : item.time}</span>
        </div>
        <p class="sl-card-desc">${item.action}</p>
        <div class="sl-card-actions">
          <button type="button" class="sl-mini-btn accent" data-act="visitback">🚶 '${item.petName}' 자리로 답방 가기</button>
          <button type="button" class="sl-mini-btn" data-act="hugback">🤗 답장 포옹 보내기</button>
          <button type="button" class="sl-mini-btn danger" data-act="delnoti">🗑️ 삭제</button>
        </div>
      `;
      card.querySelector('[data-act="hugback"]').addEventListener('click', () => {
        waitingDialog.close();
        void social.sendSocialHug({ toName: item.sender, petName: item.petName });
      });
      card.querySelector('[data-act="visitback"]').addEventListener('click', () => {
        item.visitedBack = true;
        saveState(state);
        syncWaitingBadge();
        waitingDialog.close();
        social.teleportToGardenIndex(item.gardenIndex, item.petName);
        pushLiveToast(`✨ ${item.sender} 님의 '${item.petName}' 자리로 순간이동했어요`);
      });
      card.querySelector('[data-act="delnoti"]').addEventListener('click', () => {
        state.notifications = state.notifications.filter((n) => n.id !== item.id);
        saveState(state);
        syncWaitingBadge();
        renderWaitingDialog();
        notify(`🗑️ ${item.sender} 님의 추모 알림을 삭제했어요.`);
      });
      notiList.append(card);
    }
    notiBody.replaceChildren(notiList);
  }

  waitingDialog.querySelectorAll('[data-wtab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeWaitingTab = b.dataset.wtab;
      renderWaitingDialog();
    });
  });
  waitingBtn.addEventListener('click', () => {
    renderWaitingDialog();
    waitingDialog.showModal();
  });

  // ===== 7. 생일·기일 D-Day 알림 & 가족 공동 관리 모달 (SQLite DB 연동 + 달력 검증 + .ics 내보내기 + 실동작 초대 토큰) =====
  const familyDialog = document.createElement('dialog');
  familyDialog.id = 'slFamilyDialog';
  familyDialog.className = 'sl-dialog';
  familyDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>📅 기념일 D-Day & 👨‍👩‍👧 가족 공동 관리</h2>
    <p class="sl-sub" id="slFamilySub">소중한 날을 매년 잊지 않게 챙겨드리고, 가족과 함께 아이의 공간을 가꿀 수 있어요.</p>
    <div class="sl-tabs">
      <button type="button" class="sl-tab is-selected" data-ftab="dday">📅 기념일 D-Day</button>
      <button type="button" class="sl-tab" data-ftab="family">👨‍👩‍👧 가족 공동 관리</button>
    </div>
    <div id="slDdayTabBody">
      <div class="sl-list" id="slAnnivList"></div>
      <div class="sl-edit-banner" id="slAnnivEditBanner" hidden>
        <span id="slAnnivEditLabel">기념일 수정 중</span>
        <button type="button" class="sl-mini-btn" id="slAnnivCancelEdit">수정 취소</button>
      </div>
      <div class="sl-row-2">
        <div class="sl-field">
          <label for="slAnnivPet">아이 이름</label>
          <input id="slAnnivPet" maxlength="40" placeholder="예: 보리">
        </div>
        <div class="sl-field">
          <label for="slAnnivLabel">기념일 종류</label>
          <select id="slAnnivLabel">
            <!-- (2026-12-12 대표 제안 6-1 · 11/09 정책) 기일 입력은 받지 않음 -->
            <option value="생일">생일</option>
            <option value="입양일">입양일</option>
            <option value="함께한 기념일">함께한 기념일</option>
          </select>
        </div>
      </div>
      <div class="sl-field">
        <label for="slAnnivDate">날짜 선택 (연도 포함 시 N주기·N번째 생일 자동 계산)</label>
        <input id="slAnnivDate" type="date">
      </div>
      <p class="sl-error-msg" id="slAnnivError" hidden></p>
      <div class="sl-btn-row">
        <button type="button" class="sl-primary" id="slAddAnnivBtn">📅 기념일 저장</button>
      </div>
    </div>
    <div id="slFamilyTabBody" hidden>
      <p class="sl-inline-note" id="slFamilySyncNote"></p>
      <div class="sl-field">
        <label for="slPrivacyScope">가족 공간 공개 범위 (3단계)</label>
        <select id="slPrivacyScope">
          <option value="public">전체 공개 (다른 반려인의 촛불·포옹 받기)</option>
          <option value="family">가족·초대 링크 전용 (초대 수락한 가족과 함께 관리)</option>
          <option value="private">나만 보기 (완전 비공개)</option>
        </select>
      </div>
      <div class="sl-field">
        <label>보안 가족 초대 링크</label>
        <div class="sl-copy-box">
          <input id="slInviteUrl" readonly>
          <button type="button" class="sl-secondary" id="slCopyInviteBtn">링크 복사</button>
          <button type="button" class="sl-mini-btn" id="slRegenInviteBtn" title="기존 링크를 만료시키고 새 링크 발급">🔄 재발급</button>
        </div>
      </div>
      <div class="sl-field">
        <label>함께 관리 중인 가족</label>
        <div class="sl-list" id="slFamilyList"></div>
      </div>
      <div class="sl-field" id="slJoinedGroupsWrap" hidden>
        <label>내가 초대받아 참여 중인 가족 공간</label>
        <div class="sl-list" id="slJoinedGroupsList"></div>
      </div>
      <div class="sl-row-2">
        <div class="sl-field"><label for="slMemberName">가족 이름/호칭</label><input id="slMemberName" maxlength="40" placeholder="예: 동생, 엄마"></div>
        <div class="sl-field"><label for="slMemberRole">권한</label><select id="slMemberRole"><option value="공동 관리자 · 편지/사진 편집">공동 관리자</option><option value="방문·편지 작성">방문·편지 작성</option></select></div>
      </div>
      <div class="sl-field">
        <label for="slMemberEmail">가족 계정 이메일 (선택 · 가입 계정이면 자동 연결)</label>
        <input id="slMemberEmail" type="email" maxlength="160" placeholder="family@example.com">
      </div>
      <p class="sl-error-msg" id="slFamilyError" hidden></p>
      <div class="sl-btn-row"><button type="button" class="sl-primary" id="slAddMemberBtn">👨‍👩‍👧 가족 구성원 추가</button></div>
    </div>
  `;
  document.body.append(familyDialog);

  // 가족 초대 수락 전용 모달 (?familyInvite=<token> 수신 처리)
  const inviteAcceptDialog = document.createElement('dialog');
  inviteAcceptDialog.id = 'slInviteAcceptDialog';
  inviteAcceptDialog.className = 'sl-dialog';
  inviteAcceptDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>👨‍👩‍👧 별빛 숲 가족 초대가 도착했어요</h2>
    <p class="sl-sub" id="slInviteAcceptDesc"></p>
    <p class="sl-inline-note" id="slInviteAcceptStatus"></p>
    <div class="sl-btn-row">
      <button type="button" class="sl-secondary" data-sl-close>나중에 볼게요</button>
      <button type="button" class="sl-primary" id="slInviteAcceptConfirm">초대 수락하기</button>
    </div>
  `;
  document.body.append(inviteAcceptDialog);

  let activeFamilyTab = 'dday';
  let editingAnnivId = null;
  let dbFamilyMode = false;
  let dbUser = null;
  let dbInviteToken = null;
  let dbJoinedGroups = [];
  let registeredPets = [];

  async function familyApi(path, method = 'GET', payload = null) {
    const res = await fetch(`/__localdb/auth${path}`, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: payload ? { 'Content-Type': 'application/json' } : {},
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Error(data.error || '요청을 처리하지 못했어요.');
    return data;
  }

  async function syncAccountAndFamilyFromDb() {
    if (!hasLocalDbBackend()) {
      dbFamilyMode = false;
      renderTodayBanner();
      if (familyDialog.open) renderFamilyDialog();
      return;
    }
    try {
      const data = await familyApi('/family/state');
      if (data.authenticated) {
        dbFamilyMode = true;
        dbUser = data.user;
        dbInviteToken = data.inviteToken || null;
        dbJoinedGroups = Array.isArray(data.joinedGroups) ? data.joinedGroups : [];
        state.anniversaries = Array.isArray(data.anniversaries) ? data.anniversaries : [];
        state.privacyScope = data.privacyScope || 'family';
        state.familyMembers = Array.isArray(data.members) ? data.members : [];
        // 로그인한 계정의 실제 등록 아이 목록도 함께 조회
        try {
          const mineRes = await fetch('/__localdb/api/memorials/mine?themeId=theme2', { cache: 'no-store', credentials: 'same-origin' });
          if (mineRes.ok) {
            const mineData = await mineRes.json();
            registeredPets = Array.isArray(mineData.memorials) ? mineData.memorials : [];
            if (registeredPets.length && (!state.sharePetName || state.sharePetName === '보리')) {
              state.sharePetName = registeredPets[0].name;
            }
          }
        } catch {}
      } else {
        dbFamilyMode = false;
        dbUser = null;
        dbInviteToken = null;
        dbJoinedGroups = [];
        registeredPets = [];
      }
    } catch {
      dbFamilyMode = false;
    }
    renderTodayBanner();
    if (familyDialog.open) renderFamilyDialog();
  }

  function resetAnnivForm() {
    editingAnnivId = null;
    familyDialog.querySelector('#slAnnivEditBanner').hidden = true;
    familyDialog.querySelector('#slAddAnnivBtn').textContent = '📅 기념일 저장';
    familyDialog.querySelector('#slAnnivPet').value = registeredPets[0]?.name || '';
    familyDialog.querySelector('#slAnnivDate').value = todayDateInputValue();
    familyDialog.querySelector('#slAnnivError').hidden = true;
  }

  function parseDateInput(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim());
    if (!m) return { error: '달력에서 정확한 날짜를 선택해주세요.' };
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    const maxDay = daysInCalendarMonth(year, month);
    if (month < 1 || month > 12 || day < 1 || day > maxDay) {
      return { error: `${month}월은 1일부터 ${maxDay}일까지만 입력할 수 있어요.` };
    }
    return { year, month, day };
  }

  function renderFamilyDialog() {
    familyDialog.querySelectorAll('[data-ftab]').forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.ftab === activeFamilyTab);
    });
    familyDialog.querySelector('#slDdayTabBody').hidden = activeFamilyTab !== 'dday';
    familyDialog.querySelector('#slFamilyTabBody').hidden = activeFamilyTab !== 'family';

    const syncNote = familyDialog.querySelector('#slFamilySyncNote');
    syncNote.textContent = dbFamilyMode
      ? `✅ ${dbUser?.displayName || '내 계정'} SQLite DB에 실시간 저장 중입니다. (초대 링크 수락 시 가족 계정이 자동 연결됩니다 · 자리 개별 공개 여부는 자리 등록/편지 설정에서 함께 관리됩니다.)`
      : 'ℹ️ 현재 비로그인 상태(브라우저 임시 저장)입니다. 마이페이지에서 로그인하면 SQLite DB에 영구 저장되고 실제 보안 가족 초대 링크가 발급됩니다.';

    const annivList = familyDialog.querySelector('#slAnnivList');
    annivList.replaceChildren();
    const annivs = Array.isArray(state.anniversaries) ? state.anniversaries : [];
    if (!annivs.length) {
      const empty = document.createElement('p');
      empty.className = 'sl-placed-empty';
      empty.textContent = '아직 등록한 기념일이 없어요. 아래에서 아이의 생일·입양일 같은 기념일을 등록하면 매년 D-Day 배너와 캘린더(.ics) 알림을 받을 수 있어요.';
      annivList.append(empty);
    } else {
      for (const a of annivs) {
        const d = computeDDay(a.month, a.day, a.year, a.label);
        const card = document.createElement('div');
        card.className = 'sl-card';

        const top = document.createElement('div');
        top.className = 'sl-card-top';
        const title = document.createElement('span');
        title.className = 'sl-card-title';
        const dateText = a.year ? `${a.year}년 ${a.month}월 ${a.day}일` : `${a.month}월 ${a.day}일`;
        title.textContent = `${a.petName} · ${a.label} (${dateText})`;
        const pill = document.createElement('span');
        pill.className = d.days === 0 ? 'sl-pill-warm' : 'sl-pill-soft';
        pill.textContent = d.label;
        top.append(title, pill);

        const acts = document.createElement('div');
        acts.className = 'sl-card-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'sl-mini-btn';
        editBtn.textContent = '✏️ 수정';
        editBtn.addEventListener('click', () => {
          editingAnnivId = a.id;
          familyDialog.querySelector('#slAnnivPet').value = a.petName;
          familyDialog.querySelector('#slAnnivLabel').value = a.label;
          const y = a.year || new Date().getFullYear();
          familyDialog.querySelector('#slAnnivDate').value = `${y}-${String(a.month).padStart(2, '0')}-${String(Math.min(a.day, daysInCalendarMonth(y, a.month))).padStart(2, '0')}`;
          familyDialog.querySelector('#slAnnivEditLabel').textContent = `'${a.petName} · ${a.label}' 수정 중`;
          familyDialog.querySelector('#slAnnivEditBanner').hidden = false;
          familyDialog.querySelector('#slAddAnnivBtn').textContent = '💾 수정 내용 저장';
          familyDialog.querySelector('#slAnnivPet').focus();
        });

        const icsBtn = document.createElement('button');
        icsBtn.type = 'button';
        icsBtn.className = 'sl-mini-btn';
        icsBtn.textContent = '📆 캘린더(.ics)';
        icsBtn.addEventListener('click', () => {
          downloadAnniversaryIcs(a);
          notify(`'${a.petName} ${a.label}' 매년 반복 캘린더 파일(.ics)을 저장했어요 📆`);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'sl-mini-btn danger';
        delBtn.textContent = '✕ 삭제';
        delBtn.addEventListener('click', async () => {
          try {
            if (dbFamilyMode) {
              const r = await familyApi(`/family/anniversaries/${encodeURIComponent(a.id)}`, 'DELETE');
              state.anniversaries = r.anniversaries || [];
            } else {
              state.anniversaries = state.anniversaries.filter((x) => x.id !== a.id);
              saveState(state);
            }
            if (editingAnnivId === a.id) resetAnnivForm();
            renderFamilyDialog();
            renderTodayBanner();
            notify('기념일을 삭제했어요.');
          } catch (e) {
            notify(e.message || '삭제 중 오류가 발생했어요.');
          }
        });

        acts.append(editBtn, icsBtn, delBtn);
        card.append(top, acts);
        annivList.append(card);
      }
    }

    familyDialog.querySelector('#slPrivacyScope').value = state.privacyScope || 'family';
    const baseUrl = `${location.origin}${location.pathname}`;
    const inviteInput = familyDialog.querySelector('#slInviteUrl');
    const regenBtn = familyDialog.querySelector('#slRegenInviteBtn');
    if (dbFamilyMode && dbInviteToken) {
      inviteInput.value = `${baseUrl}?familyInvite=${dbInviteToken}`;
      regenBtn.hidden = false;
    } else {
      inviteInput.value = '로그인 후 전용 보안 초대 링크가 발급됩니다.';
      regenBtn.hidden = true;
    }

    const famList = familyDialog.querySelector('#slFamilyList');
    famList.replaceChildren();

    // 대표 보호자(본인) 카드
    const ownerCard = document.createElement('div');
    ownerCard.className = 'sl-card';
    const ownerTop = document.createElement('div');
    ownerTop.className = 'sl-card-top';
    const ownerName = document.createElement('span');
    ownerName.className = 'sl-card-title';
    ownerName.textContent = dbFamilyMode ? `${dbUser?.displayName || '나'} (대표 보호자)` : '나 (대표 보호자)';
    const ownerRole = document.createElement('span');
    ownerRole.className = 'sl-pill-warm';
    ownerRole.textContent = '소유자';
    ownerTop.append(ownerName, ownerRole);
    ownerCard.append(ownerTop);
    famList.append(ownerCard);

    const members = Array.isArray(state.familyMembers)
      ? state.familyMembers.filter((m) => m.role !== '소유자')
      : [];
    if (!members.length) {
      const emptyFam = document.createElement('p');
      emptyFam.className = 'sl-placed-empty';
      emptyFam.textContent = '아직 초대된 가족이 없어요. 위 초대 링크를 공유하거나 아래에서 가족을 추가해 보세요.';
      famList.append(emptyFam);
    } else {
      for (const m of members) {
        const card = document.createElement('div');
        card.className = 'sl-card';
        const top = document.createElement('div');
        top.className = 'sl-card-top';
        const nameWrap = document.createElement('span');
        nameWrap.className = 'sl-card-title';
        nameWrap.textContent = m.name;
        const badgeWrap = document.createElement('span');
        badgeWrap.className = 'sl-pill-soft';
        badgeWrap.textContent = m.role;
        top.append(nameWrap, badgeWrap);
        card.append(top);

        if (m.email || m.memberUserId) {
          const meta = document.createElement('p');
          meta.className = 'sl-card-desc';
          meta.textContent = `${m.email ? m.email : ''}${m.memberUserId ? (m.email ? ' · ' : '') + '실제 계정 연결됨 ✓' : ' · 초대 대기 중'}`;
          card.append(meta);
        }

        const acts = document.createElement('div');
        acts.className = 'sl-card-actions';

        const toggleRoleBtn = document.createElement('button');
        toggleRoleBtn.type = 'button';
        toggleRoleBtn.className = 'sl-mini-btn';
        const nextRole = m.role === '방문·편지 작성' ? '공동 관리자 · 편지/사진 편집' : '방문·편지 작성';
        toggleRoleBtn.textContent = nextRole === '방문·편지 작성' ? '방문 전용으로 변경' : '공동 관리자로 승격';
        toggleRoleBtn.addEventListener('click', async () => {
          try {
            if (dbFamilyMode) {
              const r = await familyApi(`/family/members/${encodeURIComponent(m.id)}`, 'PATCH', { role: nextRole });
              state.familyMembers = r.members || [];
            } else {
              m.role = nextRole;
              saveState(state);
            }
            renderFamilyDialog();
            notify(`${m.name} 님의 권한을 변경했어요.`);
          } catch (e) {
            notify(e.message || '권한을 변경하지 못했어요.');
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'sl-mini-btn danger';
        delBtn.textContent = '✕ 내보내기';
        delBtn.addEventListener('click', async () => {
          try {
            if (dbFamilyMode) {
              const r = await familyApi(`/family/members/${encodeURIComponent(m.id)}`, 'DELETE');
              state.familyMembers = r.members || [];
            } else {
              state.familyMembers = state.familyMembers.filter((x) => x.id !== m.id);
              saveState(state);
            }
            renderFamilyDialog();
            notify(`${m.name} 님을 가족 목록에서 제외했어요.`);
          } catch (e) {
            notify(e.message || '가족 구성원을 삭제하지 못했어요.');
          }
        });

        acts.append(toggleRoleBtn, delBtn);
        card.append(acts);
        famList.append(card);
      }
    }

    const joinedWrap = familyDialog.querySelector('#slJoinedGroupsWrap');
    const joinedList = familyDialog.querySelector('#slJoinedGroupsList');
    joinedList.replaceChildren();
    joinedWrap.hidden = !dbJoinedGroups.length;
    for (const jg of dbJoinedGroups) {
      const card = document.createElement('div');
      card.className = 'sl-card';
      const top = document.createElement('div');
      top.className = 'sl-card-top';
      const t = document.createElement('span');
      t.className = 'sl-card-title';
      t.textContent = `${jg.ownerName} 님의 별빛 가족 공간`;
      const p = document.createElement('span');
      p.className = 'sl-linked-tag';
      p.textContent = jg.role;
      top.append(t, p);
      card.append(top);
      joinedList.append(card);
    }
  }

  familyDialog.querySelectorAll('[data-ftab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeFamilyTab = b.dataset.ftab;
      renderFamilyDialog();
    });
  });
  familyDialog.querySelector('#slAnnivCancelEdit').addEventListener('click', resetAnnivForm);
  familyDialog.querySelector('#slAddAnnivBtn').addEventListener('click', async () => {
    const errEl = familyDialog.querySelector('#slAnnivError');
    errEl.hidden = true;
    const petName = familyDialog.querySelector('#slAnnivPet').value.trim();
    if (!petName) {
      errEl.textContent = '아이 이름을 입력해주세요.';
      errEl.hidden = false;
      return;
    }
    const label = familyDialog.querySelector('#slAnnivLabel').value;
    const parsed = parseDateInput(familyDialog.querySelector('#slAnnivDate').value);
    if (parsed.error) {
      errEl.textContent = parsed.error;
      errEl.hidden = false;
      return;
    }
    try {
      if (dbFamilyMode) {
        if (editingAnnivId) {
          const r = await familyApi(`/family/anniversaries/${encodeURIComponent(editingAnnivId)}`, 'PATCH', {
            petName,
            label,
            year: parsed.year,
            month: parsed.month,
            day: parsed.day,
          });
          state.anniversaries = r.anniversaries || [];
        } else {
          const r = await familyApi('/family/anniversaries', 'POST', {
            petName,
            label,
            year: parsed.year,
            month: parsed.month,
            day: parsed.day,
          });
          state.anniversaries = r.anniversaries || [];
        }
      } else {
        if (editingAnnivId) {
          const target = state.anniversaries.find((x) => x.id === editingAnnivId);
          if (target) Object.assign(target, { petName, label, year: parsed.year, month: parsed.month, day: parsed.day });
        } else {
          state.anniversaries.push({ id: `a-${Date.now()}`, petName, label, year: parsed.year, month: parsed.month, day: parsed.day });
        }
        saveState(state);
      }
      const wasEdit = Boolean(editingAnnivId);
      resetAnnivForm();
      renderFamilyDialog();
      renderTodayBanner();
      notify(wasEdit ? `${petName}의 ${label} 정보를 수정했어요 📅` : `${petName}의 ${label}(${parsed.year}년 ${parsed.month}월 ${parsed.day}일)이 저장되었어요 📅`);
    } catch (e) {
      errEl.textContent = e.message || '기념일을 저장하지 못했어요.';
      errEl.hidden = false;
    }
  });

  familyDialog.querySelector('#slPrivacyScope').addEventListener('change', async (e) => {
    const nextScope = e.target.value;
    try {
      if (dbFamilyMode) {
        const r = await familyApi('/family/settings', 'PATCH', { privacyScope: nextScope });
        state.privacyScope = r.privacyScope;
      } else {
        state.privacyScope = nextScope;
        saveState(state);
      }
      notify('공개 범위 설정이 저장되었어요.');
    } catch (err) {
      notify(err.message || '공개 범위 저장에 실패했어요.');
    }
  });

  familyDialog.querySelector('#slCopyInviteBtn').addEventListener('click', async () => {
    if (!dbFamilyMode || !dbInviteToken) {
      notify('먼저 마이페이지에서 로그인하면 보안 가족 초대 링크를 복사할 수 있어요.');
      return;
    }
    const ok = await copyTextReliable(familyDialog.querySelector('#slInviteUrl').value);
    notify(ok ? '보안 가족 초대 링크를 복사했어요 👨‍👩‍👧' : '클립보드 복사에 실패했어요. 링크 칸을 직접 선택해 복사해주세요.');
  });

  familyDialog.querySelector('#slRegenInviteBtn').addEventListener('click', async () => {
    if (!dbFamilyMode) return;
    try {
      const r = await familyApi('/family/settings', 'PATCH', { regenerateToken: true });
      dbInviteToken = r.inviteToken;
      renderFamilyDialog();
      notify('새 보안 가족 초대 링크를 발급했어요. 이전 링크는 자동으로 만료됩니다 🔄');
    } catch (e) {
      notify(e.message || '초대 링크 재발급에 실패했어요.');
    }
  });

  familyDialog.querySelector('#slAddMemberBtn').addEventListener('click', async () => {
    const errEl = familyDialog.querySelector('#slFamilyError');
    errEl.hidden = true;
    const name = familyDialog.querySelector('#slMemberName').value.trim();
    const email = familyDialog.querySelector('#slMemberEmail').value.trim();
    const role = familyDialog.querySelector('#slMemberRole').value;
    if (!name) {
      errEl.textContent = '가족 이름 또는 호칭을 입력해주세요.';
      errEl.hidden = false;
      return;
    }
    try {
      if (dbFamilyMode) {
        const r = await familyApi('/family/members', 'POST', { name, email: email || undefined, role });
        state.familyMembers = r.members || [];
      } else {
        state.familyMembers.push({ id: `f-${Date.now()}`, name, email: email || '', role });
        saveState(state);
      }
      familyDialog.querySelector('#slMemberName').value = '';
      familyDialog.querySelector('#slMemberEmail').value = '';
      renderFamilyDialog();
      notify(`${name} 님을 가족 공동 관리 목록에 추가했어요 👨‍👩‍👧`);
    } catch (e) {
      errEl.textContent = e.message || '가족 구성원을 추가하지 못했어요.';
      errEl.hidden = false;
    }
  });

  familyBtn.addEventListener('click', () => {
    for (const d of document.querySelectorAll('dialog[open]')) {
      if (d !== familyDialog) d.close();
    }
    resetAnnivForm();
    renderFamilyDialog();
    if (!familyDialog.open) familyDialog.showModal();
    void syncAccountAndFamilyFromDb().then(() => {
      if (familyDialog.open) renderFamilyDialog();
    }).catch(() => {});
  });
  todayBanner.addEventListener('click', () => {
    for (const d of document.querySelectorAll('dialog[open]')) {
      if (d !== familyDialog) d.close();
    }
    activeFamilyTab = 'dday';
    resetAnnivForm();
    renderFamilyDialog();
    if (!familyDialog.open) familyDialog.showModal();
    void syncAccountAndFamilyFromDb().then(() => {
      if (familyDialog.open) renderFamilyDialog();
    }).catch(() => {});
  });

  // ?familyInvite=<token> 수신 처리 (초대 수락 플로우)
  let pendingInviteToken = null;
  async function handleFamilyInviteToken(token) {
    if (!token) return;
    try {
      const info = await familyApi(`/family/invite/${encodeURIComponent(token)}`);
      pendingInviteToken = token;
      inviteAcceptDialog.querySelector('#slInviteAcceptDesc').textContent = `${info.ownerName} 님이 별빛 숲 가족 공동 관리에 초대했어요.`;
      const statusEl = inviteAcceptDialog.querySelector('#slInviteAcceptStatus');
      const confirmBtn = inviteAcceptDialog.querySelector('#slInviteAcceptConfirm');
      if (info.isOwner) {
        statusEl.textContent = '본인이 발급한 가족 초대 링크입니다.';
        confirmBtn.textContent = '가족 관리 열기';
      } else if (info.alreadyMember) {
        statusEl.textContent = '이미 이 가족 공간에 함께 참여 중입니다 ✓';
        confirmBtn.textContent = '가족 관리 열기';
      } else if (!info.authenticated) {
        statusEl.textContent = '초대를 수락하려면 먼저 로그인해주세요. 로그인 완료 후 자동으로 이어집니다.';
        confirmBtn.textContent = '로그인하고 수락하기';
      } else {
        statusEl.textContent = '수락하면 내 계정과 연결되어 공동 관리자로 함께 참여하게 됩니다.';
        confirmBtn.textContent = '초대 수락하기';
      }
      inviteAcceptDialog.showModal();
    } catch (e) {
      notify(e.message || '유효하지 않거나 만료된 가족 초대 링크입니다.');
    }
  }

  inviteAcceptDialog.querySelector('#slInviteAcceptConfirm').addEventListener('click', async () => {
    if (!pendingInviteToken) return;
    if (!dbFamilyMode) {
      sessionStorage.setItem('petstarway.pendingFamilyInvite', pendingInviteToken);
      inviteAcceptDialog.close();
      document.getElementById('myPageOpen')?.click();
      notify('마이페이지에서 로그인하시면 가족 초대가 자동으로 이어집니다.');
      return;
    }
    try {
      const res = await familyApi(`/family/invite/${encodeURIComponent(pendingInviteToken)}/accept`, 'POST', {});
      pendingInviteToken = null;
      sessionStorage.removeItem('petstarway.pendingFamilyInvite');
      inviteAcceptDialog.close();
      await syncAccountAndFamilyFromDb();
      notify(res.isOwner ? '내 가족 관리 화면을 열었어요.' : `${res.ownerName} 님의 가족 공간에 함께 참여했어요 👨‍👩‍👧`);
      activeFamilyTab = 'family';
      renderFamilyDialog();
      familyDialog.showModal();
    } catch (e) {
      notify(e.message || '초대를 수락하지 못했어요.');
    }
  });

  // ===== 8. SNS 공유 카드 저장 스튜디오 (자동 줄바꿈 · 고해상도 재촬영 · 내 사진 업로드 · Web Share · 실동작 공유 링크) =====
  const shareDialog = document.createElement('dialog');
  shareDialog.id = 'slShareDialog';
  shareDialog.className = 'sl-dialog';
  shareDialog.innerHTML = `
    <button type="button" class="sl-close" data-sl-close>닫기</button>
    <h2>📸 SNS 공유 카드 저장</h2>
    <p class="sl-sub">별빛 숲 3D 장면이나 내 아이 사진으로 감성 추모 카드를 만들어 바로 공유하세요.</p>
    <div class="sl-share-preview-wrap">
      <canvas id="slShareCanvas" width="720" height="720"></canvas>
    </div>
    <div class="sl-share-tools">
      <button type="button" class="sl-mini-btn accent" id="slOpenCameraModeBtn">📸 정원 직접 촬영</button>
      <button type="button" class="sl-mini-btn" id="slDeviceCameraBtn">🤳 기기 카메라</button>
      <button type="button" class="sl-mini-btn" id="slUploadPhotoBtn">🖼️ 사진 불러오기</button>
      <button type="button" class="sl-mini-btn" id="slRecaptureBtn">🔄 현재 화면</button>
      <button type="button" class="sl-mini-btn" id="slUse3dSceneBtn" hidden>🌲 3D 장면으로</button>
      <input type="file" id="slSharePhotoInput" class="sl-file-input" accept="image/jpeg,image/png,image/webp">
      <input type="file" id="slDeviceCameraInput" class="sl-file-input" accept="image/*" capture="environment">
    </div>
    <div class="sl-row-2">
      <div class="sl-field">
        <label for="slShareFormat">비율 선택</label>
        <select id="slShareFormat">
          <option value="square">1:1 인스타 피드 · 카톡</option>
          <option value="story">9:16 인스타 스토리 · 릴스</option>
        </select>
      </div>
      <div class="sl-field">
        <label for="slShareTheme">카드 테마</label>
        <select id="slShareTheme">
          <option value="starlight">별빛 숲 밤하늘</option>
          <option value="blossom">벚꽃 흩날리는 밤</option>
          <option value="candle">따뜻한 촛불</option>
        </select>
      </div>
    </div>
    <div class="sl-row-2">
      <div class="sl-field"><label for="slSharePet">아이 이름</label><input id="slSharePet" maxlength="20" placeholder="예: 보리"></div>
      <div class="sl-field">
        <label for="slShareFooterMode">하단 배지 표시</label>
        <select id="slShareFooterMode">
          <option value="date-candle">오늘 날짜 · 촛불 기록</option>
          <option value="anniversary">등록 기념일 D-Day 표시</option>
          <option value="clean">문구만 깔끔하게</option>
        </select>
      </div>
    </div>
    <div class="sl-field">
      <label for="slShareQuote">추모 문구 (최대 40자 · 자동 2줄 줄바꿈)</label>
      <input id="slShareQuote" maxlength="40" placeholder="별빛 숲에서 오늘도 너를 기억해">
    </div>
    <p class="sl-share-sns-note">🕯️ 인스타·쓰레드에 <strong>#펫스타웨이</strong>로 남겨주시면 별빛 숲에서 함께 촛불을 켜드릴게요</p>
    <div class="sl-btn-row">
      <button type="button" class="sl-secondary" id="slCopyShareLink">🔗 추모 링크 복사</button>
      <button type="button" class="sl-secondary" id="slNativeShareBtn">📤 바로 공유</button>
      <button type="button" class="sl-primary" id="slDownloadCardBtn">💾 PNG 저장</button>
    </div>
  `;
  document.body.append(shareDialog);

  const snapCanvas = document.createElement('canvas');
  let capturedGardenImg = null;
  let customPhotoImg = null;

  // 3D 직접 촬영 포토모드 뷰파인더 오버레이
  const photoOverlay = document.createElement('div');
  photoOverlay.id = 'slPhotoOverlay';
  photoOverlay.hidden = true;
  photoOverlay.innerHTML = `
    <div class="sl-photo-top-hint">
      <span>📷 WASD·조이스틱으로 이동하고 드래그로 각도를 맞춰 촬영하세요 (Space: 셔터 · ESC: 취소)</span>
    </div>
    <div class="sl-photo-frame" id="slPhotoFrame">
      <span class="sl-photo-ratio-tag" id="slPhotoRatioTag">1:1 피드</span>
    </div>
    <div class="sl-photo-bar">
      <button type="button" class="sl-photo-ctrl" id="slPhotoRatioBtn">비율 1:1 ↔ 9:16</button>
      <button type="button" class="sl-shutter-btn" id="slPhotoShutterBtn">📸 찰칵 촬영</button>
      <button type="button" class="sl-photo-ctrl" id="slPhotoCancelBtn">✕ 닫기</button>
    </div>
  `;
  const photoFlash = document.createElement('div');
  photoFlash.id = 'slPhotoFlash';
  document.body.append(photoOverlay, photoFlash);

  let photoModeActive = false;

  function playShutterClick() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.045);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass';
      filt.frequency.value = 1400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      setTimeout(() => ctx.close().catch(() => {}), 150);
    } catch {}
  }

  function syncPhotoModeFrame() {
    const isStory = shareDialog.querySelector('#slShareFormat').value === 'story';
    const frame = photoOverlay.querySelector('#slPhotoFrame');
    const tag = photoOverlay.querySelector('#slPhotoRatioTag');
    frame.classList.toggle('is-story', isStory);
    tag.textContent = isStory ? '9:16 스토리' : '1:1 피드';
  }

  function enterPhotoMode() {
    if (shareDialog.open) shareDialog.close();
    photoModeActive = true;
    document.body.classList.add('sl-photo-mode');
    syncPhotoModeFrame();
    photoOverlay.hidden = false;
    notify('📸 사진기 모드입니다! 원하는 구도로 이동해 셔터를 눌러 촬영하세요.');
  }

  function exitPhotoMode({ reopenShare = true } = {}) {
    if (!photoModeActive) return;
    photoModeActive = false;
    document.body.classList.remove('sl-photo-mode');
    photoOverlay.hidden = true;
    if (reopenShare) {
      drawShareCard();
      shareDialog.showModal();
    }
  }

  function triggerPhotoShutter() {
    if (!photoModeActive) return;
    playShutterClick();
    photoFlash.classList.add('is-flashing');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => photoFlash.classList.remove('is-flashing'));
    });
    customPhotoImg = null;
    shareDialog.querySelector('#slUse3dSceneBtn').hidden = true;
    capturedGardenImg = captureCurrentSceneImage();
    setTimeout(() => {
      exitPhotoMode({ reopenShare: true });
      notify('📸 방금 촬영한 별빛 숲 장면이 공유 카드에 담겼어요!');
    }, 150);
  }

  photoOverlay.querySelector('#slPhotoRatioBtn').addEventListener('click', () => {
    const sel = shareDialog.querySelector('#slShareFormat');
    sel.value = sel.value === 'story' ? 'square' : 'story';
    syncPhotoModeFrame();
  });
  photoOverlay.querySelector('#slPhotoShutterBtn').addEventListener('click', triggerPhotoShutter);
  photoOverlay.querySelector('#slPhotoCancelBtn').addEventListener('click', () => exitPhotoMode({ reopenShare: true }));
  window.addEventListener('keydown', (e) => {
    if (!photoModeActive) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      exitPhotoMode({ reopenShare: true });
    } else if (e.code === 'Space') {
      e.preventDefault();
      triggerPhotoShutter();
    }
  });

  // 고해상도(최대 1200px) WebGL 캔버스 직접 drawImage 복사 (~3ms, 0 프리징)
  function captureCurrentSceneImage() {
    try {
      renderer.render(scene, renderCamera);
      const sw = canvas.width || 1080;
      const sh = canvas.height || 1080;
      const scale = Math.min(1, 1200 / Math.max(sw, sh));
      snapCanvas.width = Math.max(1, Math.round(sw * scale));
      snapCanvas.height = Math.max(1, Math.round(sh * scale));
      const sctx = snapCanvas.getContext('2d');
      sctx.drawImage(canvas, 0, 0, snapCanvas.width, snapCanvas.height);
      return snapCanvas;
    } catch {
      return null;
    }
  }

  function resolveCardBadgeText(petName, mode) {
    if (mode === 'clean') return '';
    const now = new Date();
    const dateLabel = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    if (mode === 'anniversary') {
      const list = Array.isArray(state.anniversaries) ? state.anniversaries : [];
      const matched = list.find((a) => a.petName === petName) || list[0];
      if (matched) {
        const d = computeDDay(matched.month, matched.day, matched.year, matched.label);
        return `✨ ${matched.petName} ${matched.label} (${matched.month}.${matched.day}) · ${d.label}`;
      }
      return `✨ ${dateLabel} · 별빛 숲에서 기억하는 날`;
    }
    const myCount = Array.isArray(state.placedTributes) && state.placedTributes.length
      ? state.placedTributes.length
      : state.myCandles;
    return `🗓️ ${dateLabel}  ·  🕯️ 밝힌 마음 ${myCount}  ·  ✦ PetStarWay`;
  }

  function drawShareCard() {
    const out = shareDialog.querySelector('#slShareCanvas');
    const fmt = shareDialog.querySelector('#slShareFormat').value;
    const theme = shareDialog.querySelector('#slShareTheme').value;
    const footerMode = shareDialog.querySelector('#slShareFooterMode').value;
    const petName = shareDialog.querySelector('#slSharePet').value.trim() || registeredPets[0]?.name || '우리 아이';
    const quote = shareDialog.querySelector('#slShareQuote').value.trim() || '별빛 숲에서 오늘도 너를 기억해';
    state.sharePetName = petName;
    state.shareQuote = quote;
    saveState(state);

    const W = 720;
    const H = fmt === 'story' ? 1280 : 720;
    out.width = W;
    out.height = H;
    const ctx = out.getContext('2d');

    // 배경 그라데이션
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (theme === 'blossom') {
      grad.addColorStop(0, '#2a1d3d');
      grad.addColorStop(0.55, '#462856');
      grad.addColorStop(1, '#1c1530');
    } else if (theme === 'candle') {
      grad.addColorStop(0, '#231d2f');
      grad.addColorStop(0.55, '#3b2b3e');
      grad.addColorStop(1, '#1a1522');
    } else {
      grad.addColorStop(0, '#141c36');
      grad.addColorStop(0.55, '#222f56');
      grad.addColorStop(1, '#10162c');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 3D 장면 또는 내 아이 사진 크롭 합성
    const pad = 42;
    const imgY = fmt === 'story' ? 156 : 84;
    const imgW = W - pad * 2;
    const imgH = fmt === 'story' ? 670 : 352;
    const sourceImg = customPhotoImg || capturedGardenImg;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 24);
    ctx.clip();
    if (sourceImg) {
      const srcW = sourceImg.naturalWidth || sourceImg.width;
      const srcH = sourceImg.naturalHeight || sourceImg.height;
      const srcRatio = srcW / srcH;
      const dstRatio = imgW / imgH;
      let sx = 0, sy = 0, sw = srcW, sh = srcH;
      if (srcRatio > dstRatio) {
        sw = srcH * dstRatio;
        sx = (srcW - sw) / 2;
      } else {
        sh = srcW / dstRatio;
        sy = (srcH - sh) / 2;
      }
      ctx.drawImage(sourceImg, sx, sy, sw, sh, pad, imgY, imgW, imgH);
    }
    const overlay = ctx.createLinearGradient(0, imgY + imgH - 120, 0, imgY + imgH);
    overlay.addColorStop(0, 'rgba(16, 22, 42, 0)');
    overlay.addColorStop(1, 'rgba(16, 22, 42, 0.72)');
    ctx.fillStyle = overlay;
    ctx.fillRect(pad, imgY, imgW, imgH);
    ctx.restore();

    // 테두리
    ctx.strokeStyle = theme === 'blossom' ? 'rgba(255, 206, 232, 0.55)' : 'rgba(255, 234, 194, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 24);
    ctx.stroke();

    // 상단 브랜드 헤더
    ctx.fillStyle = '#fff3d6';
    ctx.font = '700 24px "Gowun Batang", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ PetStarWay · 별빛 숲 ✦', W / 2, fmt === 'story' ? 106 : 54);

    // 아이 이름 + 자동 2줄 줄바꿈 추모 문구 (좌우 잘림 0%)
    const textBaseY = imgY + imgH + (fmt === 'story' ? 88 : 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 40px "Gowun Batang", Georgia, serif';
    ctx.fillText(petName, W / 2, textBaseY, W - 96);

    ctx.fillStyle = '#f2e6ff';
    ctx.font = '400 21px "Pretendard", system-ui, sans-serif';
    const quoteLines = wrapCanvasText(ctx, `"${quote}"`, W - 112, 2);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, textBaseY + 42 + idx * 30);
    });

    // 하단 추모 배지 (선택 옵션에 따라 정확한 정보만 표시)
    const badgeText = resolveCardBadgeText(petName, footerMode);
    if (badgeText) {
      const badgeY = textBaseY + 42 + quoteLines.length * 30 + (fmt === 'story' ? 42 : 24);
      ctx.font = '600 16px "Pretendard", system-ui, sans-serif';
      const measured = Math.min(W - 88, Math.max(320, ctx.measureText(badgeText).width + 54));
      ctx.fillStyle = 'rgba(255, 244, 224, 0.14)';
      ctx.beginPath();
      ctx.roundRect(W / 2 - measured / 2, badgeY - 24, measured, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#ffe5b8';
      ctx.fillText(badgeText, W / 2, badgeY + 2, measured - 24);
    }

    ctx.fillStyle = 'rgba(225, 232, 255, 0.72)';
    ctx.font = '400 15px "Pretendard", system-ui, sans-serif';
    ctx.fillText('petstarway.com · 소중한 기억이 별빛으로 머무는 정원', W / 2, H - 30);
  }

  shareBtn.addEventListener('click', () => {
    const defaultPet = registeredPets[0]?.name || state.sharePetName || '우리 아이';
    shareDialog.querySelector('#slSharePet').value = defaultPet;
    shareDialog.querySelector('#slShareQuote').value = state.shareQuote;
    capturedGardenImg = captureCurrentSceneImage();
    drawShareCard();
    document.fonts?.ready?.then(() => { if (shareDialog.open) drawShareCard(); });
    shareDialog.showModal();
  });

  shareDialog.querySelector('#slOpenCameraModeBtn').addEventListener('click', enterPhotoMode);

  shareDialog.querySelector('#slRecaptureBtn').addEventListener('click', () => {
    customPhotoImg = null;
    shareDialog.querySelector('#slUse3dSceneBtn').hidden = true;
    capturedGardenImg = captureCurrentSceneImage();
    drawShareCard();
    notify('현재 3D 정원 장면을 다시 촬영했어요 📷');
  });

  function loadPickedImageFile(file, successMessage) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      notify('JPG·PNG·WebP 사진을 10MB 이하로 선택해주세요.');
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      customPhotoImg = img;
      shareDialog.querySelector('#slUse3dSceneBtn').hidden = false;
      drawShareCard();
      notify(successMessage);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      notify('사진을 불러오지 못했어요. 다른 이미지를 선택해주세요.');
    };
    img.src = url;
  }

  const sharePhotoInput = shareDialog.querySelector('#slSharePhotoInput');
  const deviceCameraInput = shareDialog.querySelector('#slDeviceCameraInput');
  shareDialog.querySelector('#slUploadPhotoBtn').addEventListener('click', () => sharePhotoInput.click());
  shareDialog.querySelector('#slDeviceCameraBtn').addEventListener('click', () => deviceCameraInput.click());
  sharePhotoInput.addEventListener('change', () => {
    loadPickedImageFile(sharePhotoInput.files?.[0], '내 아이 사진을 공유 카드에 적용했어요 🖼️');
    sharePhotoInput.value = '';
  });
  deviceCameraInput.addEventListener('change', () => {
    loadPickedImageFile(deviceCameraInput.files?.[0], '기기 카메라로 촬영한 사진을 공유 카드에 담았어요 🤳');
    deviceCameraInput.value = '';
  });

  shareDialog.querySelector('#slUse3dSceneBtn').addEventListener('click', () => {
    customPhotoImg = null;
    shareDialog.querySelector('#slUse3dSceneBtn').hidden = true;
    drawShareCard();
    notify('3D 정원 장면으로 돌아갔어요 🌲');
  });

  for (const id of ['#slShareFormat', '#slShareTheme', '#slShareFooterMode', '#slSharePet', '#slShareQuote']) {
    shareDialog.querySelector(id).addEventListener('input', drawShareCard);
    shareDialog.querySelector(id).addEventListener('change', drawShareCard);
  }

  shareDialog.querySelector('#slDownloadCardBtn').addEventListener('click', () => {
    const out = shareDialog.querySelector('#slShareCanvas');
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = `petstarway-${state.sharePetName || 'starlight'}-card.png`;
    a.click();
    notify('SNS 공유 카드(PNG)가 저장되었어요 📸');
  });

  shareDialog.querySelector('#slNativeShareBtn').addEventListener('click', async () => {
    const out = shareDialog.querySelector('#slShareCanvas');
    const petName = state.sharePetName || '우리 아이';
    const quote = state.shareQuote || '별빛 숲에서 오늘도 너를 기억해';
    try {
      const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/png'));
      if (blob && navigator.share) {
        const file = new File([blob], `petstarway-${petName}-card.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: `PetStarWay · ${petName}`, text: `"${quote}"`, files: [file] });
          notify('공유를 완료했어요 📤');
          return;
        }
        await navigator.share({
          title: `PetStarWay · ${petName}`,
          text: `"${quote}"`,
          url: `${location.origin}${location.pathname}?memorial=${encodeURIComponent(petName)}&quote=${encodeURIComponent(quote)}`,
        });
        notify('공유 링크를 전달했어요 📤');
        return;
      }
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
    // 데스크톱 폴백: PNG 다운로드 안내
    shareDialog.querySelector('#slDownloadCardBtn').click();
    notify('이 브라우저는 모바일 바로 공유 시트를 지원하지 않아 PNG로 저장했어요.');
  });

  shareDialog.querySelector('#slCopyShareLink').addEventListener('click', async () => {
    const petName = shareDialog.querySelector('#slSharePet').value.trim() || state.sharePetName || '우리 아이';
    const quote = shareDialog.querySelector('#slShareQuote').value.trim() || state.shareQuote || '';
    const theme = shareDialog.querySelector('#slShareTheme').value;
    const params = new URLSearchParams({ memorial: petName, theme });
    if (quote) params.set('quote', quote);
    const url = `${location.origin}${location.pathname}?${params.toString()}`;
    const ok = await copyTextReliable(url);
    notify(ok ? '추모 공유 링크를 복사했어요 🔗 (링크로 접속하면 추모 카드가 바로 열립니다)' : '클립보드 복사에 실패했어요. 브라우저 권한을 확인해주세요.');
  });

  // 공용 모달 닫기 버튼
  for (const dlg of [lanternDialog, tributeDialog, waitingDialog, familyDialog, inviteAcceptDialog, shareDialog]) {
    dlg.querySelectorAll('[data-sl-close]').forEach((btn) => {
      btn.addEventListener('click', () => dlg.close());
    });
  }

  // 로그인·로그아웃 시 SQLite 기념일·가족 데이터 자동 동기화 + 대기 중인 가족 초대 이어가기
  window.addEventListener('petstarway-account-ready', async () => {
    await syncAccountAndFamilyFromDb();
    const pending = sessionStorage.getItem('petstarway.pendingFamilyInvite');
    if (pending && dbFamilyMode) {
      sessionStorage.removeItem('petstarway.pendingFamilyInvite');
      void handleFamilyInviteToken(pending);
    }
  });
  window.addEventListener('petstarway-account-clear', () => {
    void syncAccountAndFamilyFromDb();
  });

  // URL 딥링크 수신 (?familyInvite=<token> 및 ?memorial=<petName>&quote=...)
  async function processIncomingShareOrInviteParams() {
    const params = new URLSearchParams(location.search);
    const inviteToken = params.get('familyInvite');
    const sharedMemorial = params.get('memorial');
    const sharedQuote = params.get('quote');
    const sharedTheme = params.get('theme');

    if (inviteToken || sharedMemorial) {
      params.delete('familyInvite');
      params.delete('memorial');
      params.delete('quote');
      params.delete('theme');
      const cleaned = location.pathname + (params.toString() ? `?${params.toString()}` : '') + location.hash;
      history.replaceState(null, '', cleaned);
    }

    if (inviteToken) {
      await handleFamilyInviteToken(inviteToken);
      return;
    }
    if (sharedMemorial) {
      shareDialog.querySelector('#slSharePet').value = sharedMemorial.slice(0, 20);
      if (sharedQuote) shareDialog.querySelector('#slShareQuote').value = sharedQuote.slice(0, 40);
      if (['starlight', 'blossom', 'candle'].includes(sharedTheme)) {
        shareDialog.querySelector('#slShareTheme').value = sharedTheme;
      }
      setTimeout(() => {
        capturedGardenImg = captureCurrentSceneImage();
        drawShareCard();
        shareDialog.showModal();
        notify(`✨ '${sharedMemorial}'의 공유된 별빛 숲 추모 카드가 열렸어요.`);
      }, 400);
    }
  }

  // ===== 실시간 공동 추모 · 순간이동 · 쌍방향 포옹 동영상 카드 · 묘지 사진 갤러리 마운트 =====
  const social = mountStarlightSocial({
    T,
    scene,
    renderCamera,
    canvas,
    layout,
    picks,
    profile,
    getSelectedSlot,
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
    getCurrentUserName: () => dbUser?.displayName || '별빛 보호자',
  });

  // ===== 중앙 벚꽃나무 좌·우 3D 나무판자 게시판 & 이번 달 반려동물 기일 추모 보드 =====
  const plazaBoards = createPlazaWoodenBoards({
    T,
    scene,
    renderCamera,
    canvas,
    groundAt,
    state,
    notify,
    openMemorialGallery: social.openMemorialGallery,
    teleportToGardenIndex: social.teleportToGardenIndex,
    getCurrentUserName: () => dbUser?.displayName || '별빛 보호자',
  });

  // 별빛 기능 독의 '🌅 노을 언덕' 버튼은 없앰 → 테마 엘리베이터 3F에서만 들어감 (2026-12-08 태현님 요청)
  const openSunsetHillAnywhere = () => {
    // 노을 언덕은 테마1(별빛 벚꽃 정원)에 있음 → 테마2에 있으면 먼저 테마1로 이동한 뒤 열기 (2026-12-06)
    if (document.body.classList.contains('lh-theme2-on') && typeof window.__lhRideElevator === 'function') {
      window.__lhRideElevator(false);
      setTimeout(() => sunsetHill.openSetup(), 1500);
      return;
    }
    sunsetHill.openSetup();
  };
  // 테마 엘리베이터 3F(노을 언덕)에서 쓰는 연결고리 (2026-12-08)
  window.__slSunsetHill = {
    open: openSunsetHillAnywhere,
    isActive: () => sunsetHill.isActive(),
    exit: (msg) => sunsetHill.exitSunsetHill(msg),
  };

  // 전역 모달 바깥 화면(Backdrop) 클릭 시 자동 닫기 (닫기 버튼 없이도 바깥 클릭으로 닫힘)
  let backdropDownDialog = null;
  document.addEventListener('pointerdown', (e) => {
    backdropDownDialog = null;
    const dlg = e.target;
    if (!(dlg instanceof HTMLDialogElement) || !dlg.open) return;
    if (dlg.classList.contains('registration-inline')) return;
    const r = dlg.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) backdropDownDialog = dlg;
  }, true);
  document.addEventListener('click', (e) => {
    const dlg = backdropDownDialog;
    backdropDownDialog = null;
    if (!dlg || !dlg.open || e.target !== dlg) return;
    if (dlg.classList.contains('registration-inline')) return;
    const r = dlg.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (!outside) return;
    e.stopPropagation();
    dlg.close();
    canvas?.focus?.({ preventScroll: true });
  }, true);

  // 초기 렌더 및 DB 동기화
  renderPresence();
  renderTodayBanner();
  syncWaitingBadge();
  syncAudioUI();
  syncAccountAndFamilyFromDb().then(() => processIncomingShareOrInviteParams());

  // 매 프레임 3D 애니메이션 업데이트
  let nextAmbientStarAt = performance.now() + 9000;
  function update(dt, now) {
    const t = now * 0.001;

    // 0. 밤하늘 별빛 돔 추적(시차 0) + 은은한 별 반짝임 + 주기적 별똥별
    const camPos = getPosition();
    nightSkyGroup.position.set(camPos.x, 0, camPos.z);
    starMatA.opacity = 0.78 + Math.sin(t * 1.45) * 0.18;
    starMatB.opacity = 0.72 + Math.cos(t * 1.9 + 1.1) * 0.2;
    milkyWayMat.opacity = 0.56 + Math.sin(t * 0.7) * 0.1;
    heroStarMat.opacity = 0.82 + Math.sin(t * 2.6) * 0.18;
    for (const orb of skyWhiteOrbs) {
      const wave = Math.sin(t * orb.speed + orb.phase);
      orb.mat.opacity = orb.baseOpacity + wave * 0.14;
      const sc = orb.baseSize * (1 + wave * 0.06);
      orb.sp.scale.set(sc, sc, 1);
    }
    if (now >= nextAmbientStarAt && activeShootingStars.length < 2) {
      spawnShootingStar();
      nextAmbientStarAt = now + 13000 + Math.random() * 6000;
    }

    // 1. 포옹 빛 파동 애니메이션 (종료 시 머티리얼 즉시 해제)
    for (let i = activeHugs.length - 1; i >= 0; i--) {
      const h = activeHugs[i];
      h.age += dt;
      const p = h.age / h.life;
      if (p >= 1) {
        fxGroup.remove(h.group);
        h.ringMat.dispose();
        h.glowMat.dispose();
        h.sparkMatA.dispose();
        h.sparkMatB.dispose();
        activeHugs.splice(i, 1);
        continue;
      }
      const scale = 1 + p * 4.5;
      h.ring.scale.set(scale, scale, 1);
      h.ringMat.opacity = (1 - p) * 0.85;
      const gScale = 1 + p * 2.4;
      h.glowDisc.scale.set(gScale, gScale, 1);
      h.glowMat.opacity = (1 - p) * 0.34;
      h.sparkMatA.opacity = (1 - p) * 0.92;
      h.sparkMatB.opacity = (1 - p) * 0.92;
      for (const sp of h.sparks) {
        sp.position.y += sp.userData.vy * dt;
      }
    }

    // 3-0. 96개 다층 부유 연등 InstancedMesh 일괄 업데이트 (단 4회 Draw Call)
    updateAmbientInstancedLanterns(dt, t);

    // 3. 소원등 부드럽게 상승 + 자연스러운 Fade-in / Fade-out + 불티 낙하 (순간이동 제거!)
    for (let i = activeLanterns.length - 1; i >= 0; i--) {
      const l = activeLanterns[i];
      l.age += dt;
      l.group.position.y += l.speed * dt;
      l.group.position.x = l.baseX + Math.sin(t * 0.85 + l.phase) * (l.hero ? 0.28 : 0.45);
      l.group.position.z = l.baseZ + Math.cos(t * 0.7 + l.phase) * (l.hero ? 0.28 : 0.45);
      l.group.rotation.y += dt * 0.32;

      const totalH = Math.max(1, l.maxY - l.startY);
      const progress = Math.max(0, Math.min(1, (l.group.position.y - l.startY) / totalH));
      const fadeIn = l.hero ? Math.min(1, 0.55 + l.age / 0.45) : Math.min(1, l.age / 1.1);
      const fadeOut = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
      const alpha = fadeIn * fadeOut;

      l.bodyMat.opacity = 0.96 * alpha;
      l.haloMat.opacity = (0.32 + Math.sin(t * 4.5 + l.phase) * 0.06) * alpha;
      l.emberMat.opacity = 0.85 * alpha;
      if (l.label) {
        const labelFade = l.age > 6.5 ? Math.max(0, 1 - (l.age - 6.5) / 2.2) : 1;
        l.label.mat.opacity = 0.98 * labelFade * fadeOut;
      }
      for (const em of l.embers) {
        const cyc = (t * 0.9 + em.userData.offset) % 1;
        em.position.y = -0.32 - cyc * 0.75;
        em.scale.setScalar(Math.max(0.2, 1 - cyc));
      }

      if (progress >= 1) {
        if (l.hero) {
          disposeLantern(l);
          activeLanterns.splice(i, 1);
        } else {
          // 배경 소원등은 완전히 투명해진 뒤 아래에서 부드럽게 다시 Fade-in
          l.group.position.y = 2.6;
          l.startY = 2.6;
          l.age = 0;
        }
      }
    }

    // 3-b. 별똥별 애니메이션
    for (let i = activeShootingStars.length - 1; i >= 0; i--) {
      const st = activeShootingStars[i];
      st.age += dt;
      const p = st.age / st.life;
      if (p >= 1) {
        fxGroup.remove(st.mesh);
        st.mat.dispose();
        activeShootingStars.splice(i, 1);
        continue;
      }
      st.mesh.position.x += st.vx * dt;
      st.mesh.position.y += st.vy * dt;
      st.mesh.position.z += st.vz * dt;
      st.mat.opacity = Math.sin(p * Math.PI) * 0.95;
    }

    // 4. 3D 촛불 불꽃 & 헌화 후광 일렁임 (경량 스케일 펄스)
    for (const tr of activeTributes) {
      if (tr.flame) {
        const flick = 0.88 + Math.sin(t * 9.5 + tr.phase) * 0.14;
        tr.flame.scale.set(1, flick, 1);
      }
      if (tr.halo) {
        const baseScale = tr.kind === 'candle' ? 0.92 : 0.8;
        tr.halo.scale.setScalar(baseScale + Math.sin(t * 7.5 + tr.phase) * 0.08);
      }
    }

    // 5. 타 보호자 근접 포옹 감지 및 3D 포옹 팔 모션 업데이트
    social.updateSocial(dt, now, null); // '○○님과 포옹하기' 알약 숨김 (2026-12-06 태현님 요청)

    // 6. 밤하늘 투명 홀로그램 사이트 소개 영상 전광판 프레임 갱신
    skyBillboard.update(dt, now);

    // 7. 각 납골당 상공 등록 동물 사진 반복 상승 모션 갱신
    plazaBoards.update(dt, now);

    // 9-B. 노을 언덕 개인 맞춤형 배웅 테마 업데이트
    sunsetHill.update(dt, now);

    // 10. Suno 크로스오리진 iframe 포커스 고착 원천 방지 (노래 껐다 켠 직후에도 WASD·방향키·조이스틱 즉시 반응 보장)
    if (document.activeElement === sunoIframe) {
      if (!iframeFocusedSince) {
        iframeFocusedSince = now;
        audio.markActive(true);
        syncAudioUI();
      } else if (now - iframeFocusedSince > 120) {
        iframeFocusedSince = 0;
        reclaimGardenFocus();
      }
    } else {
      iframeFocusedSince = 0;
    }
  }

  applyDockTranslations();

  return { update, state, sendComfortHug, setNearbyVisitor, heavenPortal: null, plazaBoards };
}
