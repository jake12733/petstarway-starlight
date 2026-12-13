/*
 * PetStarWay 테마별 배경음악 (2026-12-13)
 * - 곡: assets/bgm/*.mp3 (Suno Pro 플랜에서 만든 연주곡 · credits.json 참고)
 * - 지금 테마는 화면(body) 클래스를 지켜보며 알아냄 (테마 엔진 · 엘리베이터 코드는 건드리지 않음)
 *     body.is-sunset-hill        → 노을빛 언덕
 *     body.lh-theme3-on ~ 8-on   → 테마 3~8
 *     body.lh-theme2-on          → 테마 2 (등대 별빛 서고)
 *     그 밖                      → 테마 1 (별빛 숲)
 *     theme3-palace-preview.html 같은 미리보기 페이지 → 주소로 그 테마
 * - 첫 터치 · 클릭 · 키 입력 뒤에만 재생 (브라우저 자동재생 정책)
 * - 곡이 바뀌면 1.2초 크로스페이드 · 반복 재생 · preload='none' · 재생 중인 Audio 하나만 유지 · 탭이 숨으면 일시정지
 * - 본 사이트(index.html)에서는 starlight-addons.js가 켜기/끄기 · 음소거 · 내 MP3 우선을 정해 줌
 *   미리보기 페이지에서는 이 파일이 혼자 음소거 저장값(petstarway_global_mute_v1 · petstarway_bgm_pref_v3)을 따름
 */

export const THEME_BGM_TRACKS = {
  theme1: { file: 'theme1-starlight-forest.mp3', ko: '별빛 정원의 약속', en: 'Starlight Garden Promise', durationSec: 213.56 },
  theme2: { file: 'theme2-lighthouse.mp3', ko: '등대의 불빛', en: 'Lighthouse Glow', durationSec: 222.64 },
  theme3: { file: 'theme3-palace.mp3', ko: '별빛전의 밤', en: 'Night at the Starlight Hall', durationSec: 218.4 },
  theme4: { file: 'theme4-usa.mp3', ko: '별빛 기념관', en: 'Hall of Honor', durationSec: 222.48 },
  theme5: { file: 'theme5-china.mp3', ko: '자금성의 별', en: 'Stars over the Palace City', durationSec: 214 },
  theme6: { file: 'theme6-japan.mp3', ko: '시간을 넘는 마음', en: 'Beyond the Ages', durationSec: 227.88 },
  theme7: { file: 'theme7-singapore.mp3', ko: '라군의 별빛', en: 'Lagoon Starlight', durationSec: 223.52 },
  theme8: { file: 'theme8-india.mp3', ko: '대리석 위의 달빛', en: 'Moonlight on Marble', durationSec: 253.12 },
  sunset: { file: 'sunset-hill.mp3', ko: '노을 언덕에서', en: 'On the Sunset Hill', durationSec: 213.6 },
};

const DEFAULT_VOLUME = 0.35;
const FADE_MS = 1200;
const GLOBAL_MUTE_KEY = 'petstarway_global_mute_v1';
const BGM_PREF_KEY = 'petstarway_bgm_pref_v3';
const LANG_KEY = 'petstarway_lang_v1';
const BGM_BASE = new URL('../assets/bgm/', import.meta.url);
const PREVIEW_MATCH = (() => {
  try { return location.pathname.match(/theme([3-8])-[a-z-]+-preview\.html$/i); } catch { return null; }
})();

export function themeBgmUrl(key) {
  const tr = THEME_BGM_TRACKS[key] || THEME_BGM_TRACKS.theme1;
  return new URL(tr.file, BGM_BASE).href;
}

export function themeBgmTitle(key, lang) {
  const tr = THEME_BGM_TRACKS[key] || THEME_BGM_TRACKS.theme1;
  let l = lang;
  if (!l) { try { l = localStorage.getItem(LANG_KEY) || 'ko'; } catch { l = 'ko'; } }
  return l === 'ko' ? tr.ko : tr.en;
}

export function detectThemeBgmKey(doc = document) {
  const cl = doc?.body?.classList;
  if (cl) {
    if (cl.contains('is-sunset-hill')) return 'sunset';
    for (let n = 8; n >= 3; n--) if (cl.contains('lh-theme' + n + '-on')) return 'theme' + n;
    if (cl.contains('lh-theme2-on')) return 'theme2';
  }
  if (PREVIEW_MATCH) return 'theme' + PREVIEW_MATCH[1];
  return 'theme1';
}

function clamp01(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }

function createThemeBgm() {
  let enabled = false;     // 켜 둔 상태 (음소거 · 끄기면 false)
  let suppressed = false;  // 내 MP3를 고른 동안 테마 곡은 쉼
  let unlocked = false;    // 첫 사용자 입력이 있었는지
  let volume = DEFAULT_VOLUME;
  let key = null;          // 지금 테마 곡 키
  let el = null;           // 지금 곡 Audio (하나만 유지)
  let elKey = null;
  let fadeTimer = null;
  let checkTimer = null;
  let playPending = false;
  let liveAudio = 0;       // 아직 살아 있는 Audio 수 (크로스페이드 중에만 잠깐 2)
  const lastTimes = Object.create(null); // 이전 테마로 돌아오면 이어서 재생
  const listeners = new Set();
  try { unlocked = Boolean(navigator.userActivation?.hasBeenActive); } catch {}

  const emit = () => { for (const fn of listeners) { try { fn(api.getState()); } catch {} } };

  function stopFade(target) {
    if (target && target.__bgmFade) { clearInterval(target.__bgmFade); target.__bgmFade = null; }
  }

  function fadeTo(target, to, ms, done) {
    if (!target) return;
    stopFade(target);
    target.__bgmFadeTo = to;
    const from = target.volume;
    const t0 = performance.now();
    if (ms <= 0) { try { target.volume = clamp01(to); } catch {} done?.(); return; }
    target.__bgmFade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      try { target.volume = clamp01(from + (to - from) * k); } catch {}
      if (k >= 1) { stopFade(target); done?.(); }
    }, 40);
  }

  function retire(old, oldKey) {
    if (!old) return;
    try { if (oldKey && Number.isFinite(old.currentTime)) lastTimes[oldKey] = old.currentTime; } catch {}
    const kill = () => {
      if (old.__bgmDead) return;
      old.__bgmDead = true;
      liveAudio = Math.max(0, liveAudio - 1);
      stopFade(old);
      try { old.pause(); old.removeAttribute('src'); old.load(); } catch {}
    };
    if (old.paused) { kill(); return; }
    fadeTo(old, 0, FADE_MS, kill);
  }

  function shouldPlay() {
    return enabled && !suppressed && unlocked && document.visibilityState !== 'hidden';
  }

  function makeEl(k) {
    const a = new Audio();
    liveAudio += 1;
    a.preload = 'none';
    a.loop = true;
    a.playsInline = true;
    a.setAttribute('playsinline', '');
    a.dataset.themeBgm = k;
    a.volume = 0;
    a.src = themeBgmUrl(k);
    const resumeAt = lastTimes[k];
    if (resumeAt > 1) {
      a.addEventListener('loadedmetadata', () => {
        try { if (a.duration && resumeAt < a.duration - 2) a.currentTime = resumeAt; } catch {}
      }, { once: true });
    }
    a.addEventListener('error', () => { emit(); });
    a.addEventListener('playing', emit);
    a.addEventListener('pause', emit);
    return a;
  }

  function startEl(a) {
    if (!a || !a.paused || playPending) return;
    playPending = true;
    let p;
    try { p = a.play(); } catch { p = null; }
    Promise.resolve(p).then(() => {
      playPending = false;
      if (a !== el || !shouldPlay()) { if (a !== el) return; a.pause(); emit(); return; }
      fadeTo(a, volume, FADE_MS);
      emit();
    }).catch(() => {
      playPending = false; // 자동재생이 막힘 → 다음 터치 · 클릭 때 다시 시도
      emit();
    });
  }

  function sync() {
    const want = detectThemeBgmKey();
    const changed = want !== key;
    key = want;
    if (!shouldPlay()) {
      if (el && !el.paused) {
        const a = el;
        stopFade(a);
        fadeTo(a, 0, 260, () => { if (!shouldPlay() || a !== el) a.pause(); });
      }
      if (changed && el && elKey !== key) { retire(el, elKey); el = null; elKey = null; }
      emit();
      return;
    }
    if (!el || elKey !== key) {
      const old = el, oldKey = elKey;
      el = makeEl(key);
      elKey = key;
      retire(old, oldKey);
    }
    if (el.paused) startEl(el);
    else if (Math.abs((el.__bgmFade ? el.__bgmFadeTo : el.volume) - volume) > 0.001) fadeTo(el, volume, 300);
    emit();
  }

  function scheduleCheck(ms = 180) {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(() => { if (detectThemeBgmKey() !== key) sync(); }, ms);
  }

  function onGesture(e) {
    if (e?.type === 'keydown' && (e.key === 'Escape' || e.repeat)) return;
    const firstUnlock = !unlocked;
    unlocked = true;
    // 음소거 · BGM 버튼은 자기 클릭 처리에서 켜고 끄므로 여기서 먼저 틀지 않음 (잠깐 소리가 새는 것 방지)
    if (e?.target?.closest?.('#slGlobalMuteBtn, #slBgmBtn, #slAudioPopover')) return;
    if (firstUnlock || (el && el.paused && shouldPlay())) sync();
  }

  function boot() {
    try {
      new MutationObserver(() => scheduleCheck()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch {}
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
      window.addEventListener(type, onGesture, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (el && !el.paused) { stopFade(el); el.pause(); }
        emit();
      } else {
        sync();
      }
    });
    window.addEventListener('petstarway-lang-change', emit);
    key = detectThemeBgmKey();
  }
  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });

  const api = {
    setEnabled(v) { const n = Boolean(v); if (n === enabled) return; enabled = n; sync(); },
    setSuppressed(v) { const n = Boolean(v); if (n === suppressed) return; suppressed = n; sync(); },
    setVolume(v) {
      volume = clamp01(v);
      if (el && !el.paused && !el.__bgmFade) { try { el.volume = volume; } catch {} }
      emit();
    },
    refresh() { sync(); },
    unlock() { unlocked = true; sync(); },
    isEnabled: () => enabled,
    getKey: () => key || detectThemeBgmKey(),
    getTitle: (lang) => themeBgmTitle(key || detectThemeBgmKey(), lang),
    getTrack: () => THEME_BGM_TRACKS[key || detectThemeBgmKey()],
    getCurrentTime: () => (el && Number.isFinite(el.currentTime) ? el.currentTime : 0),
    isAudible: () => Boolean(el && !el.paused),
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    getState() {
      return {
        key: key || detectThemeBgmKey(),
        title: themeBgmTitle(key || detectThemeBgmKey()),
        src: el ? el.src : '',
        elKey,
        enabled,
        suppressed,
        unlocked,
        paused: el ? el.paused : true,
        currentTime: el ? Number((el.currentTime || 0).toFixed(2)) : 0,
        volume: el ? Number(el.volume.toFixed(3)) : 0,
        targetVolume: volume,
        liveAudio,
      };
    },
  };
  return api;
}

export function getThemeBgm() {
  if (!window.__petstarwayThemeBgm) window.__petstarwayThemeBgm = createThemeBgm();
  return window.__petstarwayThemeBgm;
}

// 미리보기 페이지(theme3-palace-preview.html 등)에는 starlight-addons.js가 없으므로 여기서 직접 켜고 끔
if (PREVIEW_MATCH) {
  const bgm = getThemeBgm();
  const readMuted = () => {
    try {
      if (localStorage.getItem(GLOBAL_MUTE_KEY) === '1') return true;
      const pref = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || 'null');
      return Boolean(pref && pref.userMuted);
    } catch { return false; }
  };
  try {
    const pref = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || 'null');
    if (pref && pref.volV === 4 && typeof pref.bgmVol === 'number') bgm.setVolume(pref.bgmVol);
  } catch {}
  bgm.setEnabled(!readMuted());
  window.addEventListener('petstarway-mute-change', (e) => bgm.setEnabled(!e?.detail?.muted && !readMuted()));
  window.addEventListener('storage', (e) => { if (e.key === GLOBAL_MUTE_KEY || e.key === BGM_PREF_KEY) bgm.setEnabled(!readMuted()); });
}
