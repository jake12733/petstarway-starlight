/**
 * PetStarWay · 노을 언덕 (개인 맞춤형 무지개다리 배웅 테마)
 * - 공동 접속이 아닌 1:1 개인 맞춤형 공간
 * - 푸른 언덕 + 노을빛 하늘 + 저 멀리 반려동물 행성
 * - 설정한 시간(3분/5분/10분/체험 30초)에 맞춰 반려동물 행성에서 언덕으로 무지개다리가 이어지고 친구들이 마중 나옴
 * - 기다리는 동안 '같이 뛰어놀기', '쓰다듬기', '노을 추억 저장(SNS)' 제공
 * - 다리가 이어지면 '오늘은 돌아갈게요' 또는 '마지막 인사하기(텍스트 입력 → 친구들과 반려동물 행성으로 배웅 컷신)' 선택
 */

import { t, drawFittedCanvasText, applyKoMapToTree, getLang, I18N_FONT_STACK } from './starlight-i18n.js?v=20261215bh1506';
import { MODALS_KO_MAP } from './starlight-modals-i18n.js?v=20261215p3';
import { shText } from './starlight-sunset-i18n.js?v=20261215bh1506';
import { GLTFLoader } from './gltf-loader.js?v=20261211pf2';
import { analyzePetPhoto, resolvePetPlan, buildCustomPet, describePlan, CUSTOM_PET_SPECIES, buildPhotoPet } from './starlight-custom-pet.js?v=20270101rg1';
import { CALL_NAMES, FAV_KINDS, loadStory, saveStory, swapWho, callOut, memoryLines, composeLetter, photoDate, dayCaptions, letterPng, recordCanvas, storyClip, shareOrSave, createSunsetFx } from './sunset-story.js?v=20270101ss1';
import { josa } from './ko-josa.js?v=20261212k3';
import { buildTopiaryAvenue } from './sunset-topiary.js?v=20270102qp1';

const HILL_CENTER = Object.freeze({ x: 0, y: 0, z: -240 });
const PLANET_POS = Object.freeze({ x: 0, y: 22, z: -316 });
const BRIDGE_INTRO_SEC = 7.5; // 무지개다리가 내려오고 아이가 달려오는 연출 시간 (2026-12-07: 5.5 → 7.5초)
const BRIDGE_START = Object.freeze({ x: 0, y: 18.8, z: -306 }); // 반려동물 행성 쪽 출발점
const BRIDGE_END = Object.freeze({ x: 0, y: 0.22, z: -253 }); // 노을 언덕 도착점
const BRIDGE_SEGMENTS = 28;
const RAINBOW_HEX = [0xff6b7d, 0xffa64d, 0xffe359, 0x6be585, 0x5ec2ff, 0x7c86ff, 0xc882ff];

const PET_SPECIES_PRESETS = Object.freeze({
  maltese: { label: '말티즈 · 하얀 강아지', photo: 'assets/hd/somang-1.webp', body: 0xfffaf2, ear: 0xf4e9dc, tailType: 'curl', earType: 'flop' },
  retriever: { label: '골든 리트리버', photo: 'assets/hd/dog.webp', body: 0xe6b56c, ear: 0xc99244, tailType: 'long', earType: 'flop' },
  shiba: { label: '시바견', photo: 'assets/hd/shiba.webp', body: 0xd98b48, ear: 0xb86a2c, tailType: 'curl', earType: 'point' },
  cat: { label: '고양이', photo: 'assets/hd/cat.webp', body: 0xf6b97a, ear: 0xd98b4a, tailType: 'long', earType: 'point' },
  rabbit: { label: '토끼', photo: 'assets/hd/rabbit.webp', body: 0xfff3f8, ear: 0xffbfd6, tailType: 'puff', earType: 'long' },
});

// Blender로 만든 고퀄리티 강아지 모델 (assets/sunset/pet-dog-v1.glb) — 견종별 귀·꼬리·털 다발 선택, 다리·꼬리·귀는 따로 움직임 (2026-12-07)
let DOG_TPL = null;
let CUSTOM_PET_TPL = null; // 사진 맞춤 제작용 견본 (assets/sunset/pet-custom-v2.glb, Blender API로 생성 — 면 4배 + 형태 변형 12종)
const DOG_SPECIES = {
  maltese: { ear: 'EarFlop', tail: 'TailCurl', furLen: 0.045, grav: 0.022, dens: 150 },
  retriever: { ear: 'EarFlop', tail: 'TailLong', furLen: 0.026, grav: 0.008, dens: 210 },
  shiba: { ear: 'EarPoint', tail: 'TailCurl', furLen: 0.018, grav: 0.0, dens: 260 },
};

// 실사풍 털: 몸 표면을 여러 겹(셸)으로 살짝씩 부풀리고 겹마다 가는 털 가닥만 남김 — 뿌리는 어둡고 끝은 밝게, 긴 털은 아래로 처짐 (2026-12-07)
// 털 길이는 Blender에서 칠한 마스크(정점 색 R)를 따름 → 눈·코 주변은 털 없음, 주둥이는 짧게
function addDogFurShells(T, rootObj, mats, cfg, layers) {
  const targets = [];
  rootObj.traverse((o) => { if (o.isMesh && mats.includes(o.material) && o.geometry?.attributes?.color) targets.push(o); });
  for (const mesh of targets) {
    for (let i = 1; i <= layers; i++) {
      const h = i / layers;
      const m = mesh.material.clone();
      m.vertexColors = false;
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uFurH = { value: h }; sh.uniforms.uFurLen = { value: cfg.furLen }; sh.uniforms.uFurGrav = { value: cfg.grav }; sh.uniforms.uFurDens = { value: cfg.dens };
        sh.vertexShader = 'attribute vec3 color;\nuniform float uFurH; uniform float uFurLen; uniform float uFurGrav; uniform float uFurDens;\nvarying vec3 vFurP; varying float vFurMask;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
            vFurP = position * uFurDens; vFurMask = color.r;
            transformed += normalize(objectNormal) * (uFurH * uFurLen * color.r) + vec3(0.0, -1.0, 0.0) * (uFurH * uFurH * uFurGrav * color.r);`);
        sh.fragmentShader = 'uniform float uFurH;\nvarying vec3 vFurP; varying float vFurMask;\nfloat furHash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n' +
          sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
            if (vFurMask < 0.08) discard;
            vec3 fc = fract(vFurP) - 0.5;
            float rnd = furHash(floor(vFurP));
            if (rnd < uFurH * 0.9 || length(fc) > 0.62 * (1.0 - uFurH * 0.65)) discard;`).replace('#include <map_fragment>', `#include <map_fragment>
            diffuseColor.rgb *= mix(0.68, 1.12, uFurH);`);
      };
      m.customProgramCacheKey = () => 'dogFurShell1';
      const shell = new T.Mesh(mesh.geometry, m);
      shell.name = 'DOG_FurShell'; shell.castShadow = false; shell.receiveShadow = false;
      mesh.add(shell);
    }
  }
}

const FRIEND_SPECS = [
  { name: '해피', species: 'retriever', lane: -0.95, phase: 0.0 },
  { name: '나비', species: 'cat', lane: 0.95, phase: 1.3 },
  { name: '두부', species: 'maltese', lane: -0.45, phase: 2.4 },
  { name: '몽실이', species: 'rabbit', lane: 0.52, phase: 3.7 },
  { name: '마루', species: 'shiba', lane: 0.0, phase: 4.9 },
];

const FAREWELL_PRESETS = [
  '그동안 정말 고마웠어. 이제 친구들이랑 행복하게 지내',
  '아프지 말고 무지개 너머에서 마음껏 뛰어놀아. 사랑해',
  '언제나 내 마음속 가장 따뜻한 별빛으로 남아줘. 안녕, 내 천사',
];

const DEFAULT_MEMORY_PHOTOS = [
  'assets/hd/maltese-sunset.webp',
  'assets/hd/somang-1.webp',
  'assets/hd/somang-2.webp',
  'assets/hd/somang-3.webp',
  'assets/hd/somang-4.webp',
];

function startAiCustomPetSong(songData, petName = '우리 아이', petPrompt = '', locale = 'ko-KR') {
  const stopPiano = startFarewellPianoSong();
  let cancelled = false;
  let timerId = null;

  const lines = Array.isArray(songData?.lyrics) && songData.lyrics.length
    ? songData.lyrics
    : [
        `${petName}야, 노을빛 하늘 아래 다시 만났네`,
        petPrompt ? `${petPrompt} 모습 그대로 반가워` : `반짝이던 그 눈빛이 아직도 선명해`,
        `함께 걸었던 모든 날들이 고마웠어`,
        `사랑해 ${petName}야, 언제나 내 별빛이야`,
      ];

  const speakNext = (idx) => {
    if (cancelled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utt = new SpeechSynthesisUtterance(lines[idx % lines.length]);
      utt.lang = locale || 'ko-KR';
      utt.rate = 0.88;
      utt.pitch = 1.08;
      utt.volume = 0.88;
      utt.onend = () => {
        if (!cancelled) {
          timerId = setTimeout(() => speakNext(idx + 1), 1100);
        }
      };
      window.speechSynthesis.speak(utt);
    } catch {}
  };

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      timerId = setTimeout(() => speakNext(0), 500);
    } catch {}
  }

  return () => {
    cancelled = true;
    if (timerId) clearTimeout(timerId);
    stopPiano();
    try { window.speechSynthesis?.cancel?.(); } catch {}
  };
}

// 노을 언덕 배경음악 (2026-12-13): assets/bgm/sunset-hill.mp3 (Suno Pro 연주곡 '노을 언덕에서')
// 본 사이트에서는 src/theme-bgm.js가 body.is-sunset-hill을 보고 크로스페이드로 틀어 줌 (예전 무료 플랜 Suno 임베드 곡은 상업 이용 불가라 제거)
// 이 함수는 theme-bgm.js가 없는 화면에서만 직접 재생하는 예비용
const SUNSET_HILL_BGM_URL = new URL('../assets/bgm/sunset-hill.mp3', import.meta.url).href;
function startSunsetHillBgm() {
  if (window.__petstarwayThemeBgm) {
    try { window.__petstarwayThemeBgm.refresh(); } catch {}
    return () => { try { window.__petstarwayThemeBgm.refresh(); } catch {} };
  }
  try {
    const el = new Audio();
    el.preload = 'none';
    el.loop = true;
    el.volume = 0.35;
    el.src = SUNSET_HILL_BGM_URL;
    el.muted = Boolean(window.__petstarwayMuted);
    const onMute = (e) => { el.muted = Boolean(e?.detail?.muted); };
    window.addEventListener('petstarway-mute-change', onMute);
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    return () => {
      window.removeEventListener('petstarway-mute-change', onMute);
      try {
        el.pause();
        el.removeAttribute('src');
        el.load();
      } catch {}
    };
  } catch {
    return () => {};
  }
}

function startFarewellPianoSong() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return () => {};
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = window.__petstarwayMuted ? 0 : 0.28;
    master.connect(ctx.destination);
    const onMute = (e) => {
      try { master.gain.setTargetAtTime(e?.detail?.muted ? 0 : 0.28, ctx.currentTime, 0.05); } catch {}
    };
    window.addEventListener('petstarway-mute-change', onMute);

    // 따뜻한 C -> G -> Am -> F 발라드 피아노 아르페지오 (Hz)
    const chords = [
      [261.63, 329.63, 392.0, 523.25], // C
      [246.94, 392.0, 493.88, 587.33], // G/B
      [220.0, 261.63, 329.63, 440.0],  // Am
      [174.61, 261.63, 349.23, 440.0], // F
    ];
    let step = 0;
    let closed = false;
    const playNote = (freq) => {
      if (closed) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 1.5);
    };
    const timer = setInterval(() => {
      const ch = chords[Math.floor(step / 4) % chords.length];
      playNote(ch[step % 4]);
      step++;
    }, 460);
    return () => {
      closed = true;
      clearInterval(timer);
      try { ctx.close(); } catch {}
    };
  } catch {
    return () => {};
  }
}

function createPetMesh(T, speciesId = 'maltese', scale = 1.0, customColors = null, photoUrl = '') {
  const spec = PET_SPECIES_PRESETS[speciesId] || PET_SPECIES_PRESETS.maltese;
  const grp = new T.Group();
  const bodyHex = customColors?.body ?? spec.body;
  const earHex = customColors?.ear ?? spec.ear;
  let bodyMat = new T.MeshStandardMaterial({ color: bodyHex, roughness: 0.78 });
  let earMat = new T.MeshStandardMaterial({ color: earHex, roughness: 0.8 });
  const eyeMat = new T.MeshStandardMaterial({ color: 0x241f22, roughness: 0.4 });
  const noseMat = new T.MeshStandardMaterial({ color: 0x352a2d, roughness: 0.4 });
  const collarMat = new T.MeshStandardMaterial({ color: 0xff85a6, roughness: 0.5 });

  // 몸통
  const torso = new T.Mesh(new T.CapsuleGeometry(0.18, 0.34, 6, 12), bodyMat);
  torso.rotation.x = Math.PI * 0.5;
  torso.position.set(0, 0.28, 0);
  grp.add(torso);

  // 목줄
  const collar = new T.Mesh(new T.TorusGeometry(0.145, 0.024, 8, 16), collarMat);
  collar.position.set(0, 0.37, 0.19);
  collar.rotation.x = Math.PI * 0.3;
  grp.add(collar);

  // 머리
  let head = new T.Mesh(new T.SphereGeometry(0.19, 16, 12), bodyMat);
  head.position.set(0, 0.46, 0.25);
  grp.add(head);

  // 주둥이 & 코
  const snout = new T.Mesh(new T.SphereGeometry(0.085, 12, 10), bodyMat);
  snout.scale.set(1.1, 0.85, 1.1);
  snout.position.set(0, 0.42, 0.41);
  grp.add(snout);

  const nose = new T.Mesh(new T.SphereGeometry(0.028, 10, 8), noseMat);
  nose.position.set(0, 0.445, 0.485);
  grp.add(nose);

  // 눈 2개 (일반 눈 + 감동 눈웃음/눈물 파츠)
  const normalEyes = [];
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.026, 8, 8), eyeMat);
    eye.position.set(s * 0.078, 0.50, 0.405);
    grp.add(eye);
    normalEyes.push(eye);
  }

  const emotionalFace = new T.Group();
  const tearMat = new T.MeshBasicMaterial({ color: 0x8ae4ff, transparent: true, opacity: 0.92 });
  const tears = [];
  for (const s of [-1, 1]) {
    // ^ ^ 모양 반달 눈웃음
    const arc = new T.Mesh(new T.TorusGeometry(0.028, 0.008, 6, 12, Math.PI), eyeMat);
    arc.position.set(s * 0.078, 0.495, 0.415);
    emotionalFace.add(arc);
    // 반짝이는 눈물방울
    const tear = new T.Mesh(new T.SphereGeometry(0.018, 8, 8), tearMat);
    tear.scale.set(0.85, 1.35, 0.85);
    tear.position.set(s * 0.098, 0.468, 0.422);
    emotionalFace.add(tear);
    tears.push({ mesh: tear, baseY: 0.468, phase: s > 0 ? 0 : 1.1 });
  }
  // 웃는 입
  const smileArc = new T.Mesh(new T.TorusGeometry(0.036, 0.007, 6, 14, Math.PI * 0.75), eyeMat);
  smileArc.position.set(0, 0.405, 0.465);
  smileArc.rotation.z = Math.PI * 1.12;
  emotionalFace.add(smileArc);
  emotionalFace.visible = false;
  grp.add(emotionalFace);

  // 귀 2개
  for (const s of [-1, 1]) {
    if (spec.earType === 'long') {
      const ear = new T.Mesh(new T.CapsuleGeometry(0.042, 0.19, 5, 8), earMat);
      ear.position.set(s * 0.09, 0.68, 0.20);
      ear.rotation.z = -s * 0.16;
      grp.add(ear);
    } else if (spec.earType === 'point') {
      const ear = new T.Mesh(new T.ConeGeometry(0.062, 0.14, 6), earMat);
      ear.position.set(s * 0.115, 0.63, 0.22);
      ear.rotation.z = -s * 0.22;
      grp.add(ear);
    } else {
      const ear = new T.Mesh(new T.CapsuleGeometry(0.048, 0.12, 5, 8), earMat);
      ear.position.set(s * 0.175, 0.45, 0.23);
      ear.rotation.z = s * 0.25;
      grp.add(ear);
    }
  }

  // 다리 4개
  const legs = [];
  for (const [lx, lz] of [
    [-0.10, 0.16],
    [0.10, 0.16],
    [-0.10, -0.16],
    [0.10, -0.16],
  ]) {
    const leg = new T.Mesh(new T.CapsuleGeometry(0.048, 0.15, 5, 8), bodyMat);
    leg.position.set(lx, 0.12, lz);
    grp.add(leg);
    legs.push(leg);
  }

  // 꼬리
  let tailPivot = new T.Group();
  tailPivot.position.set(0, 0.34, -0.25);
  const tailGeo =
    spec.tailType === 'puff'
      ? new T.SphereGeometry(0.065, 10, 8)
      : new T.CapsuleGeometry(0.036, 0.16, 5, 8);
  const tailMesh = new T.Mesh(tailGeo, earMat);
  if (spec.tailType !== 'puff') {
    tailMesh.position.set(0, 0.08, -0.04);
    tailMesh.rotation.x = -0.55;
  }
  tailPivot.add(tailMesh);
  grp.add(tailPivot);

  // 강아지: Blender 모델로 교체 (불러와져 있을 때)
  let ears = [];
  const dogCfg = DOG_TPL && DOG_SPECIES[speciesId];
  if (dogCfg) {
    for (const ch of [...grp.children]) if (ch !== emotionalFace) grp.remove(ch);
    const m = DOG_TPL.clone(true);
    let furSrc = null, earSrc = null;
    m.traverse((o) => { if (o.isMesh && o.material) { if (o.material.name === 'DOG_Fur') furSrc = o.material; if (o.material.name === 'DOG_Ear') earSrc = o.material; } });
    bodyMat = furSrc ? furSrc.clone() : bodyMat; earMat = earSrc ? earSrc.clone() : earMat;
    bodyMat.color.setHex(bodyHex); earMat.color.setHex(earHex);
    bodyMat.vertexColors = false; earMat.vertexColors = false; // 정점 색은 털 길이 마스크 용도
    for (const mm of [bodyMat, earMat]) { if (mm.emissive) { mm.emissive.copy(mm.color); mm.emissiveIntensity = 0.2; } } // 노을빛 조명에서 털색이 회색으로 바래지 않게
    m.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      if (o.material.name === 'DOG_Fur') o.material = bodyMat; else if (o.material.name === 'DOG_Ear') o.material = earMat;
    });
    const hideIf = (n) => { const o = m.getObjectByName(n); if (o) o.visible = false; };
    for (const n of ['EarFlop', 'EarPoint']) if (n !== dogCfg.ear) { hideIf('DOG_' + n + '_L'); hideIf('DOG_' + n + '_R'); }
    for (const n of ['TailCurl', 'TailLong']) if (n !== dogCfg.tail) hideIf('DOG_' + n);
    addDogFurShells(T, m, [bodyMat, earMat], dogCfg, scale >= 1 ? 14 : 8);
    legs.length = 0;
    for (const n of ['FL', 'FR', 'BL', 'BR']) { const lg = m.getObjectByName('DOG_Leg_' + n); if (lg) legs.push(lg); }
    tailPivot = m.getObjectByName('DOG_' + dogCfg.tail) || tailPivot;
    normalEyes.length = 0;
    for (const n of ['DOG_Eye_L', 'DOG_Eye_R']) { const e = m.getObjectByName(n); if (e) normalEyes.push(e); }
    head = m.getObjectByName('DOG_Body') || head;
    ears = ['_L', '_R'].map((s) => m.getObjectByName('DOG_' + dogCfg.ear + s)).filter(Boolean);
    emotionalFace.position.set(0, 0.002, -0.02); emotionalFace.scale.set(0.77, 1, 1);
    grp.add(m);
  }

  // 원본 사진 그대로를 보여주는 원형 3D 초상화 배지 (펫 머리 위쪽에 은은하게 동반)
  let portraitBadge = null;
  if (false && photoUrl) { // 2026-12-07 태현님 요청: 반려견 머리 위 원형 사진 제거
    const ringMat = new T.MeshBasicMaterial({ color: 0xffdf9e });
    const badgeGrp = new T.Group();
    badgeGrp.position.set(0, 0.96, 0.04);
    const ring = new T.Mesh(new T.RingGeometry(0.24, 0.27, 28), ringMat);
    badgeGrp.add(ring);
    const pMat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    const disc = new T.Mesh(new T.CircleGeometry(0.24, 28), pMat);
    badgeGrp.add(disc);
    new T.TextureLoader().load(photoUrl, (tex) => {
      tex.colorSpace = T.SRGBColorSpace;
      pMat.map = tex;
      pMat.needsUpdate = true;
    });
    grp.add(badgeGrp);
    portraitBadge = badgeGrp;
  }

  // NPC '달빛산책'과 완전히 동일한 3D 스프라이트 이름표
  const petNameCanvas = document.createElement('canvas');
  petNameCanvas.width = 256;
  petNameCanvas.height = 64;
  const petNameTex = new T.CanvasTexture(petNameCanvas);
  petNameTex.colorSpace = T.SRGBColorSpace;
  const petNameSprite = new T.Sprite(new T.SpriteMaterial({ map: petNameTex, transparent: true, depthTest: false }));
  petNameSprite.scale.set(1.45, 0.36, 1);
  petNameSprite.position.set(0, portraitBadge ? 1.44 : 0.94, 0);
  petNameSprite.renderOrder = 15;
  // grp.add(petNameSprite); // 2026-12-07 태현님 요청: 반려견 머리 위 이름표 제거

  grp.scale.setScalar(scale);
  return { grp, tailPivot, legs, head, bodyMat, earMat, portraitBadge, normalEyes, emotionalFace, tears, petNameCanvas, petNameTex, ears };
}

function extractPhotoPalette(photoUrl, fallbackBody, fallbackEar) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 24;
        cv.height = 24;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, 24, 24);
        const { data } = ctx.getImageData(4, 4, 16, 16);
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
        }
        r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n);
        const toHex = (c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0');
        const bodyCss = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        const earCss = `#${toHex(r * 0.84)}${toHex(g * 0.84)}${toHex(b * 0.84)}`;
        const bgCss = `rgb(${Math.max(24, Math.round(r * 0.22))}, ${Math.max(18, Math.round(g * 0.18))}, ${Math.max(30, Math.round(b * 0.26))})`;
        const accentCss = `rgb(${Math.min(255, Math.round(r * 1.15 + 30))}, ${Math.min(255, Math.round(g * 1.05 + 20))}, ${Math.min(255, Math.round(b * 0.95 + 15))})`;
        resolve({
          body: parseInt(bodyCss.slice(1), 16),
          ear: parseInt(earCss.slice(1), 16),
          bgCss,
          accentCss,
          borderCss: `rgba(${r}, ${g}, ${b}, 0.62)`,
        });
      } catch {
        resolve({ body: fallbackBody, ear: fallbackEar, bgCss: '#281b32', accentCss: '#f3a683', borderCss: 'rgba(255,212,174,0.55)' });
      }
    };
    img.onerror = () => resolve({ body: fallbackBody, ear: fallbackEar, bgCss: '#281b32', accentCss: '#f3a683', borderCss: 'rgba(255,212,174,0.55)' });
    img.src = photoUrl;
  });
}

function parsePetPrompt(prompt, fallbackSpecies = 'maltese') {
  const t = String(prompt || '').trim();
  let species = fallbackSpecies;
  if (/고양이|냥이|치즈태비|러시안|샴|코숏|페르시안/i.test(t)) species = 'cat';
  else if (/시바|시바견/i.test(t)) species = 'shiba';
  else if (/리트리버|골든/i.test(t)) species = 'retriever';
  else if (/토끼|바니/i.test(t)) species = 'rabbit';
  else if (/말티즈|비숑|푸들|포메|강아지|멍멍이/i.test(t)) species = 'maltese';

  let customColors = null;
  if (/검은|까만|블랙|흑/i.test(t)) customColors = { body: 0x262429, ear: 0x1a181c };
  else if (/하얀|흰|백구|눈송이|화이트|크림/i.test(t)) customColors = { body: 0xfffaf2, ear: 0xf0e5d6 };
  else if (/갈색|초코|브라운|카라멜|코코아/i.test(t)) customColors = { body: 0x9b6640, ear: 0x73482b };
  else if (/치즈|노란|황금|골드/i.test(t)) customColors = { body: 0xf2b85c, ear: 0xd49238 };
  else if (/회색|그레이|은빛|실버/i.test(t)) customColors = { body: 0xa7abb8, ear: 0x828694 };
  else if (/분홍|핑크|벚꽃/i.test(t)) customColors = { body: 0xf7b9d2, ear: 0xe393b4 };
  return { species, customColors };
}

function makeSunsetSkyTexture(T) {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#1f234d');
  g.addColorStop(0.24, '#563975');
  g.addColorStop(0.46, '#b85c79');
  g.addColorStop(0.65, '#f2906b');
  g.addColorStop(0.82, '#ffd08a');
  g.addColorStop(1.0, '#ffb97c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makePlanetTexture(T) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ffd4e6');
  g.addColorStop(0.45, '#ffebd2');
  g.addColorStop(0.75, '#c6e8ff');
  g.addColorStop(1, '#d8c4ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  // 따뜻한 구름 띠 + 발바닥 별빛 무늬
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(40 + i * 38, 34 + (i % 2) * 32, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function bridgePointAt(T, t) {
  const u = Math.max(0, Math.min(1, t));
  const x = BRIDGE_START.x + (BRIDGE_END.x - BRIDGE_START.x) * u;
  const z = BRIDGE_START.z + (BRIDGE_END.z - BRIDGE_START.z) * u;
  const linearY = BRIDGE_START.y + (BRIDGE_END.y - BRIDGE_START.y) * u;
  const arc = Math.sin(u * Math.PI) * 5.2;
  return new T.Vector3(x, linearY + arc, z);
}

export function createSunsetHillTheme({
  T,
  scene,
  renderCamera,
  canvas,
  visitor,
  teleportTo,
  notify,
  nightSkyGroup,
  renderNow,
  onModeChange = () => {},
  onGateEntered = () => {},
}) {
  // ===== 1. 3D 노을 언덕 월드 그룹 =====
  const root = new T.Group();
  root.name = 'StarlightSunsetHillTheme';
  root.visible = false;
  scene.add(root);

  // 노을 하늘 돔
  const skyDome = new T.Mesh(
    new T.SphereGeometry(210, 32, 20),
    new T.MeshBasicMaterial({ map: makeSunsetSkyTexture(T), side: T.BackSide, fog: false, depthWrite: false })
  );
  skyDome.position.set(HILL_CENTER.x, 12, HILL_CENTER.z - 25);
  root.add(skyDome);

  // 노을빛 태양
  const sunDisc = new T.Mesh(
    new T.SphereGeometry(12, 24, 18),
    new T.MeshBasicMaterial({ color: 0xffdf99, fog: false })
  );
  sunDisc.position.set(-44, 15, HILL_CENTER.z - 148);
  root.add(sunDisc);

  const sunHalo = new T.Mesh(
    new T.SphereGeometry(18.5, 24, 18),
    new T.MeshBasicMaterial({ color: 0xff9369, transparent: true, opacity: 0.34, fog: false, depthWrite: false })
  );
  sunHalo.position.copy(sunDisc.position);
  root.add(sunHalo);
  // 새 해 (시안 9: 지평선 너머로 지는 해 + 금빛 반사 줄, Blender 렌더 텍스처 assets/sunset/sunset-sun-v1.png) — 2026-12-07
  // 텍스처: 해 반지름 = 폭의 1/6, 지평선 = 아래에서 40% 지점
  const SUN_SCALE = 92, SUN_HORIZON_Y = -8.6; // 해 아랫부분을 언덕 능선 살짝 아래에 두어, 언덕이 해를 정확히 가리며 '언덕에 딱 맞게' 지는 모양
  const sunSprite = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  sunSprite.scale.set(SUN_SCALE, SUN_SCALE, 1);
  sunSprite.position.set(sunDisc.position.x + 4, SUN_HORIZON_Y + SUN_SCALE * 0.1, sunDisc.position.z);
  sunSprite.renderOrder = -5;
  root.add(sunSprite);
  new T.TextureLoader().load('assets/sunset/sunset-sun-v2.webp', (tx) => {
    tx.colorSpace = T.SRGBColorSpace;
    sunSprite.material.map = tx; sunSprite.material.opacity = 1; sunSprite.material.needsUpdate = true;
    sunDisc.visible = false; sunHalo.visible = false;
  });
  // 해가 언덕에 비치는 빛 (해 방향으로 언덕 끝에서 앞으로 길게 번지는 금빛 줄, Blender 렌더 텍스처 assets/sunset/sunset-glint-v1.webp)
  {
    const viewZ = HILL_CENTER.z + 13.5; // 입장 위치에서 해를 바라보는 방향
    const dx = sunSprite.position.x - HILL_CENTER.x, dz = sunSprite.position.z - viewZ, dl = Math.hypot(dx, dz);
    const ux = dx / dl, uz = dz / dl, tMid = 30;
    const glintMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const glint = new T.Mesh(new T.PlaneGeometry(13, 24), glintMat);
    glint.rotation.order = 'YXZ';
    glint.rotation.set(-Math.PI / 2, Math.atan2(-ux, -uz), 0);
    glint.position.set(HILL_CENTER.x + ux * tMid, 0.03, viewZ + uz * tMid);
    glint.renderOrder = 2;
    root.add(glint);
    new T.TextureLoader().load('assets/sunset/sunset-glint-v1.webp', (tx) => { tx.colorSpace = T.SRGBColorSpace; glintMat.map = tx; glintMat.opacity = 1; glintMat.color.setRGB(1.6, 1.35, 1.1); glintMat.needsUpdate = true; }); // 비스듬히 보여 옅어지는 만큼 밝게
  }

  // 노을 전용 따뜻한 조명 (root.visible=false일 땐 숨겨 성능/기존 씬 무영향)
  const sunsetHemi = new T.HemisphereLight(0xffcb9e, 0xd9a6b4, 1.35); // 땅 반사빛도 핑크로 (초록빛이 물들지 않게)
  sunsetHemi.position.set(0, 40, HILL_CENTER.z);
  root.add(sunsetHemi);

  const sunsetSunLight = new T.DirectionalLight(0xffb478, 1.25);
  sunsetSunLight.position.set(-30, 26, HILL_CENTER.z - 80);
  root.add(sunsetSunLight);

  // 푸른 언덕 마당 지형 (문 너머 넓은 마당·왼쪽 카페·오른쪽 전시관을 품도록 28m 반경으로 확장)
  // (gq2) 민무늬 핑크 원기둥 두 개 → 같은 핑크에 잔디결 · 얼룩 · 작은 들꽃 점(무채색 무늬라 색은 태현님 요청 옅은 핑크 그대로, 위에서 내려다본 UV 6m 마다 한 번, 폰 256)
  const hillTex = (() => {
    const S = matchMedia('(pointer: coarse)').matches ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) { const x = r() * S, y = r() * S, rad = S * (0.06 + r() * 0.12), v = r() < 0.5 ? '255,255,255' : '214,214,214'; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, `rgba(${v},.35)`); gr.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); } } // 큰 얼룩(이음매 없이)
    g.lineWidth = S / 400; for (let i = 0; i < S * 5; i++) { const x = r() * S, y = r() * S, l = S * (0.008 + r() * 0.012), a = -1.2 + r() * 0.5; g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(196,196,196,.45)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } // 잔디결
    for (let i = 0; i < S / 3; i++) { g.fillStyle = r() < 0.6 ? 'rgba(255,255,255,.9)' : 'rgba(255,236,170,.9)'; g.beginPath(); g.arc(r() * S, r() * S, S * (0.002 + r() * 0.002), 0, Math.PI * 2); g.fill(); } // 작은 들꽃 점
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
  })();
  const planarUV = (geo) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6); return geo; };
  const hillPlateau = new T.Mesh(
    planarUV(new T.CylinderGeometry(28, 44, 3.2, 48)),
    new T.MeshStandardMaterial({ map: hillTex, color: 0xf0b9c8, emissive: 0xe9a2b6, emissiveIntensity: 0.2, roughness: 0.92 }) // 2026-12-07 태현님 요청: 언덕 전체 옅은 핑크 (원래 0x3f8f66 초록)
  );
  hillPlateau.position.set(HILL_CENTER.x, -1.62, HILL_CENTER.z);
  hillPlateau.receiveShadow = true;
  root.add(hillPlateau);

  const hillOuter = new T.Mesh(
    planarUV(new T.CylinderGeometry(42, 72, 7.5, 48)),
    new T.MeshStandardMaterial({ map: hillTex, color: 0xe8adbe, emissive: 0xdf96ab, emissiveIntensity: 0.18, roughness: 0.95 }) // 옅은 핑크 (원래 0x2d6e54)
  );
  hillOuter.position.set(HILL_CENTER.x, -6.9, HILL_CENTER.z);
  root.add(hillOuter);

  // 언덕 위 들꽃 & 잔디 군락 (경량 반복 배치)
  const flowerColors = [0xffb4d0, 0xffe28a, 0xd1b3ff, 0xfff5e8];
  const stemMat = new T.MeshStandardMaterial({ color: 0x3b8558, roughness: 0.9 });
  for (let i = 0; i < 0; i++) { // 2026-12-07 태현님 요청: 주변 들꽃 제거 (원래 44송이)
    const ang = (i / 44) * Math.PI * 2 + (i % 3) * 0.22;
    const rad = 4.8 + (i % 7) * 1.9;
    const fx = HILL_CENTER.x + Math.cos(ang) * rad;
    const fz = HILL_CENTER.z + Math.sin(ang) * rad;
    if (fz < HILL_CENTER.z - 11.5 && Math.abs(fx) < 3.4) continue; // 다리 입구 비워두기
    if (Math.abs(fx - HILL_CENTER.x) < 2.6 && fz > HILL_CENTER.z - 11.8 && fz < HILL_CENTER.z + 15.2) continue; // 산책로·가로등 자리 위에는 꽃 안 놓기 (2026-12-07)
    const fMat = new T.MeshStandardMaterial({
      color: flowerColors[i % flowerColors.length],
      emissive: flowerColors[i % flowerColors.length],
      emissiveIntensity: 0.22,
      roughness: 0.6,
    });
    const stem = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.24, 6), stemMat);
    stem.position.set(fx, 0.12, fz);
    root.add(stem);
    const bloom = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), fMat);
    bloom.scale.set(1.2, 0.65, 1.2);
    bloom.position.set(fx, 0.25, fz);
    root.add(bloom);
  }

  // ===== 스폰 지점 앞 '🌈 [아이 이름] 만나러 가는 문' + 무지개 소용돌이 + 바깥 가림 벽 =====
  const GATE_Z = HILL_CENTER.z + 0.8; // -239.2 (스폰 z=-236.2 바로 앞)
  const rainbowGate = new T.Group();
  rainbowGate.position.set(HILL_CENTER.x, 0, GATE_Z);
  for (let s = 0; s < RAINBOW_HEX.length; s++) {
    const rad = 2.05 - s * 0.11;
    const archMat = new T.MeshStandardMaterial({
      color: RAINBOW_HEX[s],
      emissive: RAINBOW_HEX[s],
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const arch = new T.Mesh(new T.TorusGeometry(rad, 0.055, 10, 32, Math.PI), archMat);
    arch.position.y = 0.25;
    rainbowGate.add(arch);
  }
  const cloudPillarMat = new T.MeshStandardMaterial({ color: 0xfff6f0, roughness: 0.8 });
  for (const sx of [-1.72, 1.72]) {
    const baseCloud = new T.Mesh(new T.SphereGeometry(0.46, 14, 10), cloudPillarMat);
    baseCloud.scale.set(1.25, 0.72, 1.1);
    baseCloud.position.set(sx, 0.22, 0);
    rainbowGate.add(baseCloud);
  }

  // 문 좌·우 큰 무지개색 가림 벽 (문 들어가기 전 뒤쪽 넓은 공간이 보이지 않고 문으로만 들어갈 수 있도록 차단)
  const gateWallsGroup = new T.Group();
  gateWallsGroup.position.z = -0.55;
  const rWallCv = document.createElement('canvas');
  rWallCv.width = 256;
  rWallCv.height = 256;
  const rwCtx = rWallCv.getContext('2d');
  const rwGrad = rwCtx.createLinearGradient(0, 0, 0, 256);
  rwGrad.addColorStop(0.0, '#ff8599');
  rwGrad.addColorStop(0.17, '#ffb56b');
  rwGrad.addColorStop(0.33, '#ffe775');
  rwGrad.addColorStop(0.50, '#82e89a');
  rwGrad.addColorStop(0.67, '#75caff');
  rwGrad.addColorStop(0.83, '#8f99ff');
  rwGrad.addColorStop(1.0, '#d299ff');
  rwCtx.fillStyle = rwGrad;
  rwCtx.fillRect(0, 0, 256, 256);
  const rWallTex = new T.CanvasTexture(rWallCv);
  rWallTex.colorSpace = T.SRGBColorSpace;
  const gateWallMat = new T.MeshStandardMaterial({ map: rWallTex, roughness: 0.72 });
  const gateWallTrimMat = new T.MeshStandardMaterial({ color: 0xfff3d8, emissive: 0xffd28e, emissiveIntensity: 0.25, roughness: 0.55 });
  for (const side of [-1, 1]) {
    const wall = new T.Mesh(new T.BoxGeometry(38, 20.0, 0.75), gateWallMat);
    wall.position.set(side * 20.3, 10.0, 0);
    gateWallsGroup.add(wall);
    const coping = new T.Mesh(new T.BoxGeometry(38, 0.34, 0.95), gateWallTrimMat);
    coping.position.set(side * 20.3, 20.17, 0);
    gateWallsGroup.add(coping);
  }
  // 문 위쪽 무지개 벽: 좌·우 벽과 겹치지 않게 정확히 2.6m 폭으로 맞추고, 상단 그라데이션을 1:1 매핑해 그래픽 깨짐 제거
  const tWallCv = document.createElement('canvas');
  tWallCv.width = 128;
  tWallCv.height = 256;
  const twCtx = tWallCv.getContext('2d');
  const twGrad = twCtx.createLinearGradient(0, 0, 0, 256 / (18.1 / 20.0));
  twGrad.addColorStop(0.0, '#ff8599');
  twGrad.addColorStop(0.17, '#ffb56b');
  twGrad.addColorStop(0.33, '#ffe775');
  twGrad.addColorStop(0.50, '#82e89a');
  twGrad.addColorStop(0.67, '#75caff');
  twGrad.addColorStop(0.83, '#8f99ff');
  twGrad.addColorStop(1.0, '#d299ff');
  twCtx.fillStyle = twGrad;
  twCtx.fillRect(0, 0, 128, 256);
  const tWallTex = new T.CanvasTexture(tWallCv);
  tWallTex.colorSpace = T.SRGBColorSpace;
  const topWallMat = new T.MeshStandardMaterial({ map: tWallTex, roughness: 0.72 });
  const topWall = new T.Mesh(new T.BoxGeometry(2.6, 18.1, 0.75), topWallMat);
  topWall.position.set(0, 10.95, 0);
  gateWallsGroup.add(topWall);
  const topCoping = new T.Mesh(new T.BoxGeometry(2.6, 0.34, 0.95), gateWallTrimMat);
  topCoping.position.set(0, 20.17, 0);
  gateWallsGroup.add(topCoping);
  const cornerSealMat = new T.MeshStandardMaterial({ color: 0x8f99ff, roughness: 0.72 });
  for (const side of [-1, 1]) {
    const cornerSeal = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 0.65), cornerSealMat);
    cornerSeal.position.set(side * 1.1, 1.65, -0.05);
    gateWallsGroup.add(cornerSeal);
  }

  // ===== 무지개 벽 중앙 대형 3D 홀로그램 '노을 언덕' 홍보 영상 (실제 사진·3D 장면 + 5장면 추천 자막 20초 루프) =====
  const promoHoloCv = document.createElement('canvas');
  promoHoloCv.width = 960;
  promoHoloCv.height = 400;
  const phCtx = promoHoloCv.getContext('2d');
  const PROMO_SCENES = [
    {
      imgUrl: 'assets/hd/somang-1.webp',
      headline: '🌅 우리 아이와 다시 만나는 1:1 천국의 언덕',
      subtitle: '“잠시 떨어져 있던 시간 끝, 이제 둘만의 노을 언덕에서 다시 만나요.”',
    },
    {
      imgUrl: 'assets/hd/somang-4.webp',
      headline: '🐾 아이의 모습 그대로, 1:1 교감과 대화',
      subtitle: '“아이의 생김새와 이름을 담아 재회하고, 다정한 대화와 쓰다듬기로 따뜻한 교감을 나눠요.”',
    },
    {
      imgUrl: 'assets/promo/promo-scene3-walk.webp',
      headline: '📸 걸음마다 피어나는 추억의 사진 회랑',
      subtitle: '“무지개 다리를 향해 함께 걸어갈 때마다, 우리만의 소중한 순간들이 길 양옆에 펼쳐집니다.”',
    },
    {
      imgUrl: 'assets/promo/promo-scene4-cafe.webp',
      headline: '🏡 외롭지 않게, 행복하게 머무는 천국의 집',
      subtitle: '“좋아하던 간식과 장난감, 포근한 카페와 넓은 마당에서 아이와 즐거운 시간을 보내세요.”',
    },
    {
      imgUrl: 'assets/promo/promo-scene5-farewell.webp',
      headline: '✨ 이별이 아닌, 가장 따뜻한 배웅',
      subtitle: '“그동안 감사했고 너무 즐거웠어요, 사랑해요 — 지금 무지개 문 너머 아이를 만나러 가보세요.”',
    },
  ];
  const promoImgs = PROMO_SCENES.map((sc) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = sc.imgUrl;
    return img;
  });
  function drawSunsetPromoHologram(tSec, activePetName = '우리 아이') {
    const W = 960, H = 400;
    const loop = tSec % 20;
    const sceneIdx = Math.floor(loop / 4); // 0..4
    const sceneProg = (loop % 4) / 4;
    const sc = PROMO_SCENES[sceneIdx] || PROMO_SCENES[0];
    const lastCh = activePetName.charCodeAt(activePetName.length - 1);
    const hasBatchim = lastCh >= 0xac00 && lastCh <= 0xd7a3 && (lastCh - 0xac00) % 28 !== 0;
    const objParticle = hasBatchim ? '을' : '를';
    const withParticle = hasBatchim ? '과' : '와';

    phCtx.clearRect(0, 0, W, H);
    const bg = phCtx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, 'rgba(18, 28, 62, 0.9)');
    bg.addColorStop(0.5, 'rgba(56, 28, 78, 0.88)');
    bg.addColorStop(1, 'rgba(20, 48, 86, 0.9)');
    phCtx.fillStyle = bg;
    phCtx.fillRect(0, 0, W, H);

    // 실제 사진 / 3D 장면 컷 (Ken Burns 줌인 연출)
    const fx = 56, fy = 62, fw = W - 112, fh = 166;
    const img = promoImgs[sceneIdx];
    phCtx.save();
    phCtx.beginPath();
    phCtx.roundRect(fx, fy, fw, fh, 14);
    phCtx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      const zoom = 1 + sceneProg * 0.06;
      const arImg = img.naturalWidth / img.naturalHeight;
      const arBox = fw / fh;
      let dw = fw * zoom;
      let dh = fh * zoom;
      if (arImg > arBox) {
        dw = dh * arImg;
      } else {
        dh = dw / arImg;
      }
      phCtx.drawImage(img, fx + (fw - dw) * 0.5, fy + (fh - dh) * 0.5, dw, dh);
      // 은은한 홀로그램 비네트
      const vig = phCtx.createLinearGradient(0, fy, 0, fy + fh);
      vig.addColorStop(0, 'rgba(16, 24, 52, 0.16)');
      vig.addColorStop(0.75, 'rgba(16, 24, 52, 0.08)');
      vig.addColorStop(1, 'rgba(16, 24, 52, 0.45)');
      phCtx.fillStyle = vig;
      phCtx.fillRect(fx, fy, fw, fh);
    }
    phCtx.restore();
    phCtx.strokeStyle = 'rgba(142, 245, 255, 0.72)';
    phCtx.lineWidth = 2;
    phCtx.beginPath();
    phCtx.roundRect(fx, fy, fw, fh, 14);
    phCtx.stroke();

    // 홀로그램 스캔라인 & 외곽 프레임
    phCtx.fillStyle = 'rgba(130, 235, 255, 0.05)';
    for (let y = 0; y < H; y += 6) phCtx.fillRect(0, y, W, 2);
    phCtx.strokeStyle = 'rgba(132, 240, 255, 0.88)';
    phCtx.lineWidth = 3.5;
    phCtx.strokeRect(10, 10, W - 20, H - 20);

    // 모서리 HUD 브래킷
    phCtx.strokeStyle = '#ffd996';
    phCtx.lineWidth = 4.5;
    for (const [bx, by, dx, dy] of [[16, 16, 1, 1], [W - 16, 16, -1, 1], [16, H - 16, 1, -1], [W - 16, H - 16, -1, -1]]) {
      phCtx.beginPath();
      phCtx.moveTo(bx, by + dy * 28);
      phCtx.lineTo(bx, by);
      phCtx.lineTo(bx + dx * 28, by);
      phCtx.stroke();
    }

    // 상단 브랜드 & 재생 타임라인
    phCtx.fillStyle = 'rgba(116, 236, 255, 0.18)';
    phCtx.beginPath();
    phCtx.roundRect(30, 20, 290, 30, 15);
    phCtx.fill();
    phCtx.fillStyle = '#9ef6ff';
    phCtx.font = 'bold 14px Pretendard, sans-serif';
    phCtx.textAlign = 'left';
    phCtx.textBaseline = 'middle';
    phCtx.fillText(shText('holoBadge', activePetName), 44, 35);

    phCtx.fillStyle = '#d4f8ff';
    phCtx.font = 'bold 14px Pretendard, sans-serif';
    phCtx.textAlign = 'right';
    phCtx.fillText(`▶ HOLOGRAM FILM  00:${String(Math.floor(loop)).padStart(2, '0')} / 00:20`, W - 34, 35);

    const cx = W * 0.5;
    const localizedSlides = shText('holoSlides', activePetName);
    const headline = localizedSlides[sceneIdx]?.h || sc.headline;
    const subtitle = localizedSlides[sceneIdx]?.s || sc.subtitle;

    // 헤드라인 + 영화 자막 바 (긴 외국어 자막 자동 폭 맞춤)
    drawFittedCanvasText(phCtx, headline, cx, 256, W - 110, { baseSize: 24, minSize: 15, color: '#fff8eb' });

    phCtx.fillStyle = 'rgba(8, 12, 28, 0.82)';
    phCtx.beginPath();
    phCtx.roundRect(48, 282, W - 96, 68, 14);
    phCtx.fill();
    phCtx.strokeStyle = 'rgba(255, 224, 158, 0.6)';
    phCtx.lineWidth = 1.8;
    phCtx.stroke();
    drawFittedCanvasText(phCtx, subtitle, cx, 316, W - 128, { baseSize: 18, minSize: 12, color: '#ffe9b8' });

    // 하단 프로그레스 바
    phCtx.fillStyle = 'rgba(255,255,255,0.18)';
    phCtx.fillRect(30, H - 30, W - 60, 6);
    phCtx.fillStyle = '#8ef5ff';
    phCtx.fillRect(30, H - 30, (W - 60) * (loop / 20), 6);
  }
  drawSunsetPromoHologram(0, '우리 아이');
  const promoHoloTex = new T.CanvasTexture(promoHoloCv);
  promoHoloTex.colorSpace = T.SRGBColorSpace;
  window.addEventListener('petstarway-lang-change', () => { drawSunsetPromoHologram(0, '우리 아이'); promoHoloTex.needsUpdate = true; }); // 언어 바꾸면 새로고침 없이 다시 그림
  const promoHoloMat = new T.MeshBasicMaterial({
    map: promoHoloTex,
    transparent: true,
    opacity: 0.96,
    side: T.DoubleSide,
  });
  const promoFrameMat = new T.MeshBasicMaterial({
    color: 0x8ef5ff,
    transparent: true,
    opacity: 0.45,
  });
  rainbowGate.add(gateWallsGroup);

  // 문 안쪽: 로비 '천국의 문'처럼 영롱하게 빛나는 무지개빛 포탈 베일 (중앙 광원 + 파동 링 + 별빛 입자, 뒤가 전혀 비치지 않음)
  const vortexCv = document.createElement('canvas');
  vortexCv.width = 256;
  vortexCv.height = 256;
  const vctx = vortexCv.getContext('2d');
  function drawRainbowPortalVeil(tSec) {
    const W = 256, H = 256, cx = 128;
    vctx.clearRect(0, 0, W, H);
    const bgGrad = vctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0.0, '#ffd4e6');
    bgGrad.addColorStop(0.25, '#ffe7bd');
    bgGrad.addColorStop(0.5, '#d5f6dc');
    bgGrad.addColorStop(0.75, '#c7e5ff');
    bgGrad.addColorStop(1.0, '#e3ccff');
    vctx.fillStyle = bgGrad;
    vctx.fillRect(0, 0, W, H);

    // 중앙 영롱한 광원 코어
    const coreY = H * 0.56 + Math.sin(tSec * 1.4) * 10;
    const rad = vctx.createRadialGradient(cx, coreY, 10, cx, coreY, 128);
    rad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    rad.addColorStop(0.36, 'rgba(255, 246, 212, 0.78)');
    rad.addColorStop(0.72, 'rgba(198, 226, 255, 0.28)');
    rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    vctx.fillStyle = rad;
    vctx.fillRect(0, 0, W, H);

    // 일렁이는 천상 파동 링 3겹
    vctx.save();
    vctx.strokeStyle = 'rgba(255, 252, 238, 0.72)';
    for (let i = 0; i < 3; i++) {
      const p = (tSec * 0.28 + i / 3) % 1;
      vctx.globalAlpha = (1 - p) * 0.72;
      vctx.lineWidth = 3.5 - p * 2;
      vctx.beginPath();
      vctx.ellipse(cx, coreY, 26 + p * 98, 28 + p * 106, 0, 0, Math.PI * 2);
      vctx.stroke();
    }
    // 피어오르는 순백·황금 별빛 입자
    for (let i = 0; i < 22; i++) {
      const u = (tSec * (0.16 + (i % 4) * 0.04) + i * 0.17) % 1;
      const py = H - 14 - u * (H - 28);
      const px = cx + Math.sin(i * 2.3 + tSec * 1.1) * 92;
      vctx.globalAlpha = Math.sin(u * Math.PI) * 0.94;
      vctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fff0b8';
      vctx.beginPath();
      vctx.arc(px, py, 2.2 + (i % 3) * 1.3, 0, Math.PI * 2);
      vctx.fill();
    }
    vctx.restore();
  }
  drawRainbowPortalVeil(0);
  const vortexTex = new T.CanvasTexture(vortexCv);
  vortexTex.colorSpace = T.SRGBColorSpace;
  const vortexMat = new T.MeshBasicMaterial({ map: vortexTex, side: T.DoubleSide });
  const gateVortex = new T.Group();
  const gateCurtainArc = new T.Mesh(new T.CircleGeometry(1.42, 36, 0, Math.PI), vortexMat);
  gateCurtainArc.position.set(0, 0.25, 0.02);
  gateVortex.add(gateCurtainArc);
  const gateCurtainBase = new T.Mesh(new T.PlaneGeometry(2.84, 0.28), vortexMat);
  gateCurtainBase.position.set(0, 0.13, 0.02);
  gateVortex.add(gateCurtainBase);
  const gateSparkles = [];
  const sparkleMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  for (let sp = 0; sp < 14; sp++) {
    const a = (sp / 13) * Math.PI;
    const rad = 0.35 + (sp % 3) * 0.32;
    const spMesh = new T.Mesh(new T.OctahedronGeometry(0.055 + (sp % 2) * 0.025, 0), sparkleMat.clone());
    const bx = Math.cos(a) * rad * 0.95;
    const by = 0.32 + Math.sin(a) * rad * 0.9;
    spMesh.position.set(bx, by, 0.09);
    gateVortex.add(spMesh);
    gateSparkles.push({ mesh: spMesh, bx, by, phase: sp * 0.7 });
  }
  rainbowGate.add(gateVortex);

  const gateSignCanvas = document.createElement('canvas');
  gateSignCanvas.width = 512;
  gateSignCanvas.height = 112;
  const gateSignTex = new T.CanvasTexture(gateSignCanvas);
  gateSignTex.colorSpace = T.SRGBColorSpace;
  const gateSignMesh = new T.Mesh(
    new T.PlaneGeometry(3.1, 0.62),
    new T.MeshBasicMaterial({ map: gateSignTex, transparent: true, side: T.DoubleSide })
  );
  gateSignMesh.position.set(0, 2.85, 0.12);
  rainbowGate.add(gateSignMesh);
  root.add(rainbowGate);

  function updateGateSign(name) {
    const ctx = gateSignCanvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 112);
    ctx.fillStyle = 'rgba(34, 18, 44, 0.92)';
    ctx.beginPath();
    ctx.roundRect(10, 10, 492, 92, 46);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffd99e';
    ctx.stroke();
    ctx.fillStyle = '#fff9f0';
    ctx.font = 'bold 31px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawFittedCanvasText(ctx, shText('gateSign', name), 256, 56, 468, { baseSize: 30, minSize: 16, color: '#fff9f0' });
    gateSignTex.needsUpdate = true;
  }
  updateGateSign('우리 아이');

  // ===== 문 너머 넓은 마당 + 왼쪽 '☕ 천국 반려동물 카페' + 오른쪽 '🏡 반려동물 추억 전시관(집·간식·장난감·사진)' =====
  function makeZoneSignMesh(text, bgHex = '#321c3e', borderHex = '#ffd89c') {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 80, 40);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = borderHex;
    ctx.stroke();
    ctx.fillStyle = '#fffaf4';
    ctx.font = 'bold 30px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 48);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(3.4, 0.64), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide }));
    return { mesh: m, canvas: cv, tex };
  }

  const texLoader = new T.TextureLoader();

  // 스폰 지점(z=-225)부터 무지개다리 입구(z=-251.5)까지 회색 돌길 + 양옆 벚꽃나무 가로수길 (문 통과 후 표시)
  const avenueGroup = new T.Group();
  avenueGroup.visible = false;
  const pathStartZ = HILL_CENTER.z + 15.0; // -225.0
  const pathEndZ = HILL_CENTER.z - 11.5;   // -251.5 (BRIDGE_END.z)
  const pathLen = pathStartZ - pathEndZ;
  const pathCenterZ = (pathStartZ + pathEndZ) * 0.5;
  const grayRoadMat = new T.MeshStandardMaterial({ color: 0x969aa6, roughness: 0.88 });
  const grayCurbMat = new T.MeshStandardMaterial({ color: 0xb7bcc9, roughness: 0.8 });
  const grayRoad = new T.Mesh(new T.BoxGeometry(3.6, 0.03, pathLen), grayRoadMat);
  grayRoad.position.set(HILL_CENTER.x, 0.015, pathCenterZ);
  avenueGroup.add(grayRoad);
  for (const side of [-1, 1]) {
    const curb = new T.Mesh(new T.BoxGeometry(0.18, 0.06, pathLen), grayCurbMat);
    curb.position.set(HILL_CENTER.x + side * 1.89, 0.03, pathCenterZ);
    avenueGroup.add(curb);
  }

  // 양옆 벚꽃나무 가로수 (수정 전 원본 디자인)
  const trunkMat = new T.MeshStandardMaterial({ color: 0x5b3f35, roughness: 0.85 });
  const blossomMats = [
    new T.MeshStandardMaterial({ color: 0xffb8d4, roughness: 0.72 }),
    new T.MeshStandardMaterial({ color: 0xffcfe3, roughness: 0.72 }),
    new T.MeshStandardMaterial({ color: 0xffe0ee, roughness: 0.72 }),
  ];
  function createCherryTree(x, z) {
    const tree = new T.Group();
    tree.position.set(x, 0, z);
    const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 1.9, 8), trunkMat);
    trunk.position.y = 0.95;
    tree.add(trunk);
    const canopyOffsets = [
      [0, 2.35, 0, 1.05, 0],
      [-0.58, 2.05, 0.36, 0.76, 1],
      [0.58, 2.08, -0.32, 0.74, 2],
      [0.12, 2.65, -0.35, 0.68, 1],
    ];
    for (const [cx, cy, cz, cr, mi] of canopyOffsets) {
      const puff = new T.Mesh(new T.SphereGeometry(cr, 12, 10), blossomMats[mi]);
      puff.scale.set(1.12, 0.82, 1.08);
      puff.position.set(cx, cy, cz);
      tree.add(puff);
    }
    return tree;
  }
  for (let ti = 0; ti < 8; ti++) {
    const tz = HILL_CENTER.z + 14.8 - ti * 3.6;
    for (const side of [-1, 1]) {
      avenueGroup.add(createCherryTree(HILL_CENTER.x + side * 3.85, tz));
    }
  }

  const origAvenueParts = [...avenueGroup.children]; // Blender 모델이 들어오면 숨길 기존 길·연석·나무
  // 무지개 문 통과 전 (스폰 위치 ~ 무지개 문) 회색 돌길 + 양옆 벚꽃나무 가로수
  const preGateAvenueGroup = new T.Group();
  preGateAvenueGroup.visible = true;
  const prePathStartZ = HILL_CENTER.z + 15.0;
  const prePathEndZ = GATE_Z + 0.4;
  const prePathLen = prePathStartZ - prePathEndZ;
  const prePathCenterZ = (prePathStartZ + prePathEndZ) * 0.5;
  const preGrayRoad = new T.Mesh(new T.BoxGeometry(3.6, 0.03, prePathLen), grayRoadMat);
  preGrayRoad.position.set(HILL_CENTER.x, 0.015, prePathCenterZ);
  preGateAvenueGroup.add(preGrayRoad);
  for (const side of [-1, 1]) {
    const preCurb = new T.Mesh(new T.BoxGeometry(0.18, 0.06, prePathLen), grayCurbMat);
    preCurb.position.set(HILL_CENTER.x + side * 1.89, 0.03, prePathCenterZ);
    preGateAvenueGroup.add(preCurb);
  }
  for (let ti = 0; ti < 4; ti++) {
    const tz = HILL_CENTER.z + 13.0 - ti * 3.4;
    for (const side of [-1, 1]) {
      preGateAvenueGroup.add(createCherryTree(HILL_CENTER.x + side * 3.85, tz));
    }
  }
  root.add(preGateAvenueGroup);
  const origPreParts = [...preGateAvenueGroup.children];
  // ===== Blender로 만든 고급 노을 언덕 (가지 벚나무·조약돌 길·연석·풀·들꽃·꽃잎, 2026-12-06 시안 1-1) =====
  try {
    new GLTFLoader().load('assets/sunset/sunset-hill-v2.glb', (g) => {
      const pick = (n) => g.scene.getObjectByName(n);
      const av = pick('SH_Avenue'), pg = pick('SH_PreGate'), deco = pick('SH_Deco');
      if (deco) deco.visible = false; // 2026-12-07 태현님 요청: 주변에 지저분하게 자란 풀·들꽃(SH_Deco) 제거
      for (const [grp, parent, olds] of [[av, avenueGroup, origAvenueParts], [pg, preGateAvenueGroup, origPreParts], [deco, root, []]]) {
        if (!grp) continue;
        grp.position.set(HILL_CENTER.x, 0, HILL_CENTER.z);
        const GLOW = [['SH_Blossom', 0.42], ['SH_Petal', 0.4], ['SH_F', 0.35], ['SH_Stone', 0.14], ['SH_Curb', 0.12]]; // 게임 조명(주황 하늘빛+초록 땅빛)에 분홍이 보랏빛으로 바래지 않게 자기 색으로 은은히 빛남
        grp.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = true; const m = o.material; if (!m) return; m.fog = true; const g = GLOW.find(([p]) => (m.name || '').startsWith(p)); if (g && m.emissive) { m.emissive.copy(m.color); m.emissiveIntensity = g[1]; } m.needsUpdate = true; });
        parent.add(grp);
        for (const o of olds) o.visible = false;
      }
      hillGlbGroups = [av, pg].filter(Boolean); hillDeco = deco || null;
      applyNewPath();
      applyAnimalTrees();
    }, undefined, (e) => console.warn('[sunset] hill model load failed', e));
  } catch (e) { console.warn('[sunset] hill model', e); }

  // ===== 산책로 동물 머리 토피어리 나무 (매끈한 버전, 나무마다 다른 동물·표정 — 말티즈·고양이·코기·토끼·푸들·페르시안·시바·햄스터·비글·곰·여우·강아지, Blender 모델) — 2026-12-07 =====
  // (2027-01-01) 동물 토피어리 나무는 코드로 새로 만듦 (sunset-topiary.js): 예전 sunset-animal-trees-v3.glb 는 받지 않음

  // ===== 대형 조형물: 크림 니트 보호자가 골든리트리버를 껴안은 모습 — 태현님이 고른 시안 그림체 그대로 (3D Blender 버전 hug-statue-v2.glb는 보관만) — 2026-12-07 =====
  // 산책로 왼쪽 잔디
  try {
    const hugHolder = new T.Group();
    hugHolder.position.set(HILL_CENTER.x - 17.5, 0, HILL_CENTER.z - 1.0);
    // 높이 약 24m (받침대 포함) — 나무 위로 우뚝 솟아 길 어디서나 보이도록
    hugHolder.rotation.y = Math.atan2(17.5, 14.5); // 정면(명판)이 산책로·입구 쪽을 바라봄
    root.add(hugHolder);
    // 태현님이 고른 시안 그림 그대로 (배경만 지운 투명 이미지): 어느 방향에서 봐도 시안과 똑같은 그림체로 보이도록 항상 보는 사람을 향하는 판으로 세움 — 2026-12-07
    // 시안 그림체 그대로 입체로: 시안을 AI(TRELLIS, MIT)로 3D 변환 → 앞·뒤·옆 4방향 그림을 함께 넣는 여러 장 변환으로 사방이 같은 품질 → Blender에서 팔각 받침대 명판 면이 정면을 보게 돌리고, 덧칠 없이 사방 같은 색으로 굽고, 명판 한글을 붙임 (assets/sunset/hug-statue-3d-v10.glb, 높이 1 기준) — 2026-12-07
    // v11 (2026-12-07): 시안 8번 '실사 채색'(크림 니트·청바지·골든 털·핑크 대리석)을 Tripo H3.5로 3D 변환 → 조명 제거 텍스처 → Blender에서 면 12만 개로 줄이고, 명판은 시안 원본에서 잘라낸 선명한 판으로 덮음 (v10은 보관)
    // v12 (2026-12-07): 받침대·명판 제거, 사람과 강아지 조형만 (v11에서 받침대 윗면 아래를 잘라내고 바닥 높이 0에 앉힘, 높이는 v11과 같은 배율 → 약 15.4m)
    new GLTFLoader().load('assets/sunset/hug-statue-3d-v12.glb', (g) => {
      const st = g.scene.getObjectByName('STATUE') || g.scene;
      const H_ = 24; st.scale.setScalar(H_);
      st.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material; o.frustumCulled = true; m.fog = true;
        if (m.map && m.emissive) { m.emissiveMap = m.map; m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.28; } // 노을빛 아래서도 시안 색감이 탁해지지 않게
        else if (m.emissive && /Plaque/.test(m.name || '')) { m.emissive.copy(m.color); m.emissiveIntensity = 0.2; }
        m.needsUpdate = true;
      });
      hugHolder.add(st);
      const sc_ = document.createElement('canvas'); sc_.width = sc_.height = 128; const sx_ = sc_.getContext('2d');
      const gg = sx_.createRadialGradient(64, 64, 8, 64, 64, 64); gg.addColorStop(0, 'rgba(90,40,60,0.45)'); gg.addColorStop(1, 'rgba(90,40,60,0)'); sx_.fillStyle = gg; sx_.fillRect(0, 0, 128, 128);
      const sh_ = new T.Mesh(new T.PlaneGeometry(H_ * 0.75, H_ * 0.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc_), transparent: true, depthWrite: false }));
      sh_.rotation.x = -Math.PI / 2; sh_.position.y = 0.03; hugHolder.add(sh_);
    }, undefined, (e) => console.warn('[sunset] hug statue 3d load failed', e));
  } catch (e) { console.warn('[sunset] hug statue', e); }

  // ===== 대형 조형물 2: 청년이 골든리트리버 목줄을 잡고 웃으며 함께 산책 (산책 시안 4번, 받침대 없음) — 2026-12-07 =====
  // 산책로 오른쪽 잔디: 껴안은 조형과 길을 사이에 두고 마주 보는 자리
  try {
    const walkHolder = new T.Group();
    walkHolder.position.set(HILL_CENTER.x + 17.5, 0, HILL_CENTER.z - 1.0);
    walkHolder.rotation.y = Math.atan2(-17.5, 14.5); // 정면이 산책로·입구 쪽을 바라봄 (껴안은 조형과 좌우 대칭)
    root.add(walkHolder);
    // 시안을 Tripo H3.5로 3D 변환 → 조명 제거 텍스처 → Blender에서 면 12만 개로 줄임 (assets/sunset/walk-statue-3d-v1.glb, 서 있는 사람 키 = 1 기준)
    // v2 (2026-12-07): 얼굴 표정 보정 — Tripo 8K 텍스처로 다시 입히고, 머리 부분은 면을 더 촘촘히(5만) + 전용 고해상도 텍스처, 눈·입은 플레이어 시점에서 다시 그려 얼굴에 투영 (웃는 초승달 눈)
    new GLTFLoader().load('assets/sunset/walk-statue-3d-v2.glb', (g) => {
      const st = g.scene.getObjectByName('STATUE') || g.scene;
      const H_ = 21; st.scale.setScalar(H_); // 껴안은 조형(무릎 꿇은 사람 약 15.5m)과 같은 배율로 서 있는 사람 약 21m
      st.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material; o.frustumCulled = true; m.fog = true;
        if (m.map && m.emissive) { m.emissiveMap = m.map; m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.28; }
        m.needsUpdate = true;
      });
      walkHolder.add(st);
      const wc_ = document.createElement('canvas'); wc_.width = wc_.height = 128; const wx_ = wc_.getContext('2d');
      const wg = wx_.createRadialGradient(64, 64, 8, 64, 64, 64); wg.addColorStop(0, 'rgba(90,40,60,0.45)'); wg.addColorStop(1, 'rgba(90,40,60,0)'); wx_.fillStyle = wg; wx_.fillRect(0, 0, 128, 128);
      const ws_ = new T.Mesh(new T.PlaneGeometry(H_ * 0.8, H_ * 0.45), new T.MeshBasicMaterial({ map: new T.CanvasTexture(wc_), transparent: true, depthWrite: false }));
      ws_.rotation.x = -Math.PI / 2; ws_.position.y = 0.03; walkHolder.add(ws_);
    }, undefined, (e) => console.warn('[sunset] walk statue load failed', e));
  } catch (e) { console.warn('[sunset] walk statue', e); }

  // ===== 새 산책로 (시안 9-2: 크림 대리석 + 로즈 핑크 카펫 + 금테 + 대리석 연석 + 황동 가로등, Blender 모델) — 2026-12-07 =====
  let hillGlbGroups = null, hillDeco = null, newPathReady = false, animalTreesReady = false;
  // 동물 머리 토피어리 나무가 들어오면 기존 벚꽃 덩어리·줄기는 숨김 (2026-12-07)
  function applyAnimalTrees() {
    if (!animalTreesReady || !hillGlbGroups) return;
    for (const grp of hillGlbGroups) grp.traverse((o) => { if (o.isMesh && /_(BA|BB|BC|Trunks)$/.test(o.name)) o.visible = false; });
  }
  // 진짜 정원 토피어리처럼 잎이 빽빽한 동물 머리 나무 24그루 (동물마다 생김새 · 털색을 살림)
  try {
    buildTopiaryAvenue(T, [[avenueGroup, [-10.4, -6.8, -3.2, 0.4, 4.0, 7.6, 11.2, 14.8].reverse()], [preGateAvenueGroup, [13.0, 9.6, 6.2, 2.8]]], { center: HILL_CENTER, mobile: matchMedia('(pointer: coarse)').matches });
    animalTreesReady = true;
  } catch (e) { console.warn('[sunset] topiary', e); }
  // 길 위에 올라온 들꽃·풀은 지움 (카펫 위에 꽃이 서 있지 않게): 연석 안쪽(|x|<2.05) 길 구간의 삼각형만 제거
  function clearDecoOnPath(grpDeco) {
    grpDeco.traverse((o) => {
      if (!o.isMesh || !o.geometry || o.userData.pathCleared) return;
      const gm = o.geometry, pos = gm.attributes.position; if (!pos) return;
      const idx = gm.index ? gm.index.array : null, triCount = idx ? idx.length / 3 : pos.count / 3;
      const keep = [], v = new T.Vector3();
      for (let t = 0; t < triCount; t++) {
        let cx = 0, cz = 0;
        for (let k = 0; k < 3; k++) { const vi = idx ? idx[t * 3 + k] : t * 3 + k; v.fromBufferAttribute(pos, vi).applyMatrix4(o.matrix); cx += v.x; cz += v.z; }
        cx /= 3; cz /= 3;
        if (Math.abs(cx) < 2.05 && cz > -11.6 && cz < 15.1) continue;
        for (let k = 0; k < 3; k++) keep.push(idx ? idx[t * 3 + k] : t * 3 + k);
      }
      gm.setIndex(keep); gm.computeBoundingSphere(); o.userData.pathCleared = true;
    });
  }
  function applyNewPath() {
    if (!newPathReady || !hillGlbGroups) return;
    if (hillDeco) clearDecoOnPath(hillDeco);
    for (const grp of hillGlbGroups) grp.traverse((o) => { if (o.isMesh && /_(Stones\d|Grout|Curbs)$/.test(o.name)) o.visible = false; }); // 기존 돌길·연석 숨김
  }
  try {
    new GLTFLoader().load('assets/sunset/sunset-path-v2.glb', (g) => {
      const GLOWP = { SP_Marble: 0.12, SP_Curb: 0.1, SP_PetalW: 0.3, SP_PetalP: 0.4 };
      g.scene.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material, n = (m.name || '').replace(/\.\d+$/, '');
        o.frustumCulled = true; o.receiveShadow = true;
        if (n === 'SP_Carpet') { m.color.setHex(0xe89aac); if (m.emissive) { m.emissive.setHex(0xd97f95); m.emissiveIntensity = 0.28; } m.roughness = 0.9; m.metalness = 0; } // 노을빛에서 보랏빛으로 바래지 않게 자기 색으로 살짝 빛남
        else if (n === 'SP_Gold' || n === 'SP_Brass') { m.color.setHex(0xe0a83e); m.metalness = 0.3; m.roughness = 0.32; if (m.emissive) { m.emissive.setHex(0x9a6412); m.emissiveIntensity = 0.6; } } // 액자 금색과 같게
        else if (n === 'SP_Grass') { m.color.setHex(0x2f8a6c); if (m.emissive) { m.emissive.setHex(0x123d30); m.emissiveIntensity = 0.4; } }
        else if (n === 'SP_GrassTuft') { m.color.setHex(0x247a5c); if (m.emissive) { m.emissive.setHex(0x0e3326); m.emissiveIntensity = 0.4; } }
        else if (n === 'SP_LampGlow' && m.emissive) { m.emissive.setHex(0xffd9a0); m.emissiveIntensity = 1.6; }
        else if (GLOWP[n] != null && m.emissive) {
          if (m.map) { m.emissiveMap = m.map; m.emissive.setHex(0xffffff); } else m.emissive.copy(m.color);
          m.emissiveIntensity = GLOWP[n];
        }
        m.needsUpdate = true;
      });
      for (const [nm, parent] of [['SP_Avenue', avenueGroup], ['SP_PreGate', preGateAvenueGroup]]) {
        const grp = g.scene.getObjectByName(nm);
        if (!grp) continue;
        grp.position.set(HILL_CENTER.x, 0, HILL_CENTER.z);
        parent.add(grp);
      }
      newPathReady = true;
      applyNewPath();
    }, undefined, (e) => console.warn('[sunset] path model load failed', e));
  } catch (e) { console.warn('[sunset] path model', e); }

  // 추억 사진 구간 시작 전 시스템 상태창 안내판
  const photoZoneSignCv = document.createElement('canvas');
  photoZoneSignCv.width = 640;
  photoZoneSignCv.height = 128;
  const photoZoneSignCtx = photoZoneSignCv.getContext('2d');
  const photoZoneSignTex = new T.CanvasTexture(photoZoneSignCv);
  photoZoneSignTex.colorSpace = T.SRGBColorSpace;
  function updatePhotoZoneSign() {
    photoZoneSignCtx.clearRect(0, 0, 640, 128);
    photoZoneSignCtx.fillStyle = 'rgba(13, 18, 36, 0.94)';
    photoZoneSignCtx.beginPath();
    photoZoneSignCtx.roundRect(6, 6, 628, 116, 22);
    photoZoneSignCtx.fill();
    photoZoneSignCtx.lineWidth = 4;
    photoZoneSignCtx.strokeStyle = 'rgba(255, 224, 130, 0.9)';
    photoZoneSignCtx.stroke();
    drawFittedCanvasText(photoZoneSignCtx, t('photoSysTitle'), 320, 40, 580, { baseSize: 20, minSize: 14, color: '#ffe082' });
    drawFittedCanvasText(photoZoneSignCtx, t('photoSysBody', '반려동물'), 320, 82, 588, { baseSize: 25, minSize: 15, color: '#ffffff' });
    photoZoneSignTex.needsUpdate = true;
  }
  updatePhotoZoneSign();
  const photoZoneSignGrp = new T.Group();
  photoZoneSignGrp.position.set(HILL_CENTER.x, 2.25, HILL_CENTER.z + 9.8);
  const photoZoneSignMesh = new T.Mesh(
    new T.PlaneGeometry(2.6, 0.52),
    new T.MeshBasicMaterial({ map: photoZoneSignTex, transparent: true, side: T.DoubleSide })
  );
  photoZoneSignGrp.add(photoZoneSignMesh);
  avenueGroup.add(photoZoneSignGrp);
  photoZoneSignGrp.visible = false; // (2027-01-01 '덜어내기') 문을 지난 뒤에는 안내판 없이 음악과 아이만

  // 마지막 무지개다리 앞(피크닉 매트 구간) 시스템 상태창 안내판
  function particleGwaWa(word) {
    if (!word) return '와';
    const last = word.charCodeAt(word.length - 1);
    if (last < 0xac00 || last > 0xd7a3) return '와';
    return (last - 0xac00) % 28 === 0 ? '와' : '과';
  }
  const farewellZoneSignCv = document.createElement('canvas');
  farewellZoneSignCv.width = 720;
  farewellZoneSignCv.height = 160;
  const farewellZoneSignCtx = farewellZoneSignCv.getContext('2d');
  const farewellZoneSignTex = new T.CanvasTexture(farewellZoneSignCv);
  farewellZoneSignTex.colorSpace = T.SRGBColorSpace;
  function updateFarewellZoneSign() {
    farewellZoneSignCtx.clearRect(0, 0, 720, 160);
    farewellZoneSignCtx.fillStyle = 'rgba(13, 18, 36, 0.94)';
    farewellZoneSignCtx.beginPath();
    farewellZoneSignCtx.roundRect(6, 6, 708, 148, 24);
    farewellZoneSignCtx.fill();
    farewellZoneSignCtx.lineWidth = 4;
    farewellZoneSignCtx.strokeStyle = 'rgba(255, 224, 130, 0.9)';
    farewellZoneSignCtx.stroke();
    drawFittedCanvasText(farewellZoneSignCtx, t('farewellSysTitle'), 360, 40, 660, { baseSize: 21, minSize: 14, color: '#ffe082' });
    drawFittedCanvasText(farewellZoneSignCtx, t('farewellSysLine1', '반려동물', '과'), 360, 84, 672, { baseSize: 25, minSize: 15, color: '#ffffff' });
    drawFittedCanvasText(farewellZoneSignCtx, t('farewellSysLine2'), 360, 122, 672, { baseSize: 24, minSize: 15, color: '#ffe8b3' });
    farewellZoneSignTex.needsUpdate = true;
  }
  function applySunsetLanguage() {
    updateGateSign(petName);
    updatePhotoZoneSign(petName);
    updateFarewellZoneSign(petName);
    const set = (sel, val) => { const el = hud?.querySelector?.(sel); if (el) el.textContent = val; };
    set('.sl-sunset-badge', shText('badge'));
    set('#slSunsetTitle', shText('title', petName));
    set('#slSunsetSongTitle', shText('songTitle'));
    set('#slSunsetChatSend', shText('chatSend'));
    const chatInputEl = hud?.querySelector?.('#slSunsetChatInput');
    if (chatInputEl) chatInputEl.placeholder = shText('chatPlaceholder');
    const chips = hud?.querySelectorAll?.('#slSunsetChatChips .sl-sunset-chip');
    if (chips?.length >= 3) {
      chips[0].textContent = shText('chip1'); chips[0].dataset.q = shText('chip1Q');
      chips[1].textContent = shText('chip2'); chips[1].dataset.q = shText('chip2Q');
      chips[2].textContent = shText('chip3'); chips[2].dataset.q = shText('chip3Q');
    }
    set('#slSunsetExitBtn', t('sunsetExit'));
    set('#slSunsetOpenChatBtn', t('sunsetChat'));
    set('#slSunsetPlayBtn', t('sunsetPlay'));
    set('#slSunsetPetBtn', t('sunsetPet'));
    set('#slSunsetSnapBtn', t('sunsetSnap'));
    const stayBtn = gateConfirmDialog.querySelector('#slGateStayBtn');
    const goBtn = gateConfirmDialog.querySelector('#slGateConfirmBtn');
    if (stayBtn) stayBtn.textContent = t('gateConfirmStay');
    if (goBtn) goBtn.textContent = t('gateConfirmGo');
    for (const el of document.querySelectorAll('#slSunsetSetupDialog, #slSunsetChoiceDialog, #slSunsetFarewellDialog, #slSunsetCompleteDialog, #slSunsetChatDialog, #slGateConfirmDialog, #slSunsetCamOverlay')) {
      applyKoMapToTree(el, MODALS_KO_MAP);
    }
  }
  window.addEventListener('petstarway-lang-change', applySunsetLanguage);
  updateFarewellZoneSign('우리 아이');
  const farewellZoneSignGrp = new T.Group();
  farewellZoneSignGrp.position.set(HILL_CENTER.x, 2.25, HILL_CENTER.z - 6.8);
  const farewellZoneSignMesh = new T.Mesh(
    new T.PlaneGeometry(2.8, 0.62),
    new T.MeshBasicMaterial({ map: farewellZoneSignTex, transparent: true, side: T.DoubleSide })
  );
  farewellZoneSignGrp.add(farewellZoneSignMesh);
  avenueGroup.add(farewellZoneSignGrp);
  farewellZoneSignGrp.visible = false; // (2027-01-01 '덜어내기') 무지개다리 앞 안내판도 숨김 (안내는 잠깐 뜨는 한 줄로)

  root.add(avenueGroup);

  // 멀리 떠 있는 '반려동물 행성 (Pet Planet)'
  const planetGroup = new T.Group();
  planetGroup.position.set(PLANET_POS.x, PLANET_POS.y, PLANET_POS.z);
  // 실사풍 행성 (2026-12-07): Blender에서 구운 지표·높이·구름 텍스처 + 가장자리 대기 빛 + 먼지 고리
  const planetTexLoader = new T.TextureLoader();
  const planetMat = new T.MeshStandardMaterial({
    map: makePlanetTexture(T),
    emissive: 0xffc8d8,
    emissiveIntensity: 0.42,
    roughness: 0.9,
    fog: false,
  });
  const planetBody = new T.Mesh(new T.SphereGeometry(7.2, 96, 64), planetMat);
  planetGroup.add(planetBody);
  planetTexLoader.load('assets/sunset/planet-color.jpg', (tx) => {
    tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    planetMat.map = tx; planetMat.emissiveMap = tx; planetMat.emissive.setHex(0xffffff); planetMat.emissiveIntensity = 0.32; planetMat.needsUpdate = true;
  });
  planetTexLoader.load('assets/sunset/planet-height.jpg', (tx) => { planetMat.bumpMap = tx; planetMat.bumpScale = 2.2; planetMat.needsUpdate = true; });

  // 구름 (지표보다 살짝 빠르게 흐름)
  const planetCloudMat = new T.MeshStandardMaterial({ color: 0xfff6f4, transparent: true, opacity: 0, depthWrite: false, roughness: 1, emissive: 0xffe6ee, emissiveIntensity: 0.2, fog: false });
  const planetClouds = new T.Mesh(new T.SphereGeometry(7.38, 72, 48), planetCloudMat);
  planetBody.add(planetClouds);
  planetTexLoader.load('assets/sunset/planet-clouds.jpg', (tx) => { planetCloudMat.alphaMap = tx; planetCloudMat.opacity = 0.75; planetCloudMat.needsUpdate = true; });

  // 먼지·얼음 알갱이 고리 (가는 줄무늬가 겹친 반투명 띠)
  const ringInner = 9.6, ringOuter = 14.2;
  const ringGeo = new T.RingGeometry(ringInner, ringOuter, 160, 1);
  { const pos = ringGeo.attributes.position, uv = ringGeo.attributes.uv;
    for (let k = 0; k < pos.count; k++) { const r = Math.hypot(pos.getX(k), pos.getY(k)); uv.setXY(k, (r - ringInner) / (ringOuter - ringInner), 0.5); } }
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 4; const x = c.getContext('2d');
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let px = 0; px < 1024; px++) {
      const u = px / 1023;
      const edge = Math.min(1, u / 0.06) * Math.min(1, (1 - u) / 0.12);
      const gap = Math.abs(u - 0.62) < 0.025 ? 0.12 : 1; // 카시니 틈 같은 빈 줄
      const band = 0.45 + 0.55 * Math.abs(Math.sin(u * 37.0 + Math.sin(u * 91.0) * 0.8)) * (0.7 + rnd() * 0.3);
      const a = Math.max(0, Math.min(1, edge * gap * band)) * 0.85;
      const warm = 0.5 + 0.5 * Math.sin(u * 9.0);
      x.fillStyle = `rgba(${Math.round(255)},${Math.round(214 + warm * 22)},${Math.round(176 + warm * 40)},${a.toFixed(3)})`;
      x.fillRect(px, 0, 1, 4);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const planetRing = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ map: ringTex, transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }));
  planetRing.rotation.x = Math.PI * 0.36;
  planetRing.rotation.y = 0.22;
  planetGroup.add(planetRing);

  // 대기: 가장자리로 갈수록 분홍빛이 진해지는 얇은 공기층
  const planetHalo = new T.Mesh(
    new T.SphereGeometry(7.2 * 1.1, 64, 40),
    new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide, fog: false,
      uniforms: { uColor: { value: new T.Color(0xffb8d0) } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uColor; varying vec3 vN; varying vec3 vV; void main(){ float d = clamp(-dot(vN, vV), 0.0, 1.0); float a = pow(smoothstep(0.0, 0.42, d), 1.8) * 0.55; gl_FragColor = vec4(uColor * a, a); }',
    })
  );
  planetGroup.add(planetHalo);
  root.add(planetGroup);
  // ===== 새 반려동물 행성 (태현님 참고 이미지의 행성: 하늘색 털실 대륙 + 큰 발자국, 앞쪽을 흐르는 무지개 길, 초록 언덕·눈 덮인 산·구름·작은 무지개, 강아지·고양이·사람, PetStarWay 표지판) — Tripo H3.5로 3D 변환, 2026-12-07 =====
  // 겉에는 무지개색 링(목성·토성 고리처럼 납작한 원반)을 두름
  let petPlanetSpin = null, petPlanetOrbit = null, petPlanetFloat = null; // (예전 v3 애니메이션 훅: 이제 안 씀)
  let tripoPlanet = null, planetAuraUpdate = null;
  const PLANET_DIAMETER = 17;
  try {
    new GLTFLoader().load('assets/sunset/pet-planet-tripo-v1.glb', (g) => {
      const st = g.scene.getObjectByName('STATUE') || g.scene;
      st.scale.setScalar(PLANET_DIAMETER);
      st.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material; m.fog = false; o.frustumCulled = false;
        if (m.map && m.emissive) { m.emissiveMap = m.map; m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.42; } // 노을빛 아래서도 참고 이미지처럼 밝고 선명하게
        m.needsUpdate = true;
      });
      const box = new T.Box3().setFromObject(st); const ctr = box.getCenter(new T.Vector3());
      st.position.sub(ctr); // 행성 중심을 planetGroup 원점에 맞춤
      tripoPlanet = new T.Group(); tripoPlanet.add(st);
      planetGroup.add(tripoPlanet);
      planetBody.visible = false; planetRing.visible = false; planetHalo.visible = false;
    }, undefined, (e) => console.warn('[sunset] tripo planet load failed', e));
  } catch (e) { console.warn('[sunset] tripo planet', e); }

  // ----- 무지개 링: 목성·토성처럼 행성을 두르는 납작한 고리 (빨·주·노·초·파·남·보 띠 + 가는 틈·결) — 2026-12-07 -----
  try {
    const R = PLANET_DIAMETER / 2;
    const RING_IN = R * 1.28, RING_OUT = R * 2.05;
    const ringGeo = new T.RingGeometry(RING_IN, RING_OUT, 256, 4);
    { // UV.x = 반지름 방향 위치(0 안쪽 → 1 바깥쪽) 로 다시 매김
      const pos = ringGeo.attributes.position, uv = ringGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - RING_IN) / (RING_OUT - RING_IN), 0.5); }
      uv.needsUpdate = true;
    }
    const ringTexture = (() => {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 4; const x = c.getContext('2d');
      const RB = [[255, 70, 70], [255, 150, 50], [255, 225, 70], [90, 210, 110], [70, 170, 255], [95, 100, 230], [175, 90, 230]];
      let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let px = 0; px < 1024; px++) {
        const u = px / 1023;
        const cu = u * (RB.length - 1), i0 = Math.min(RB.length - 2, Math.floor(cu)), fr = cu - i0;
        const col = RB[i0].map((v, j) => v + (RB[i0 + 1][j] - v) * fr);
        const fine = 0.82 + 0.18 * Math.sin(u * 260.0 + Math.sin(u * 47.0) * 2.0) * (0.6 + rnd() * 0.4); // 고리 결
        const shade = fine * (0.92 + rnd() * 0.08);
        let a = 0.92;
        a *= Math.min(1, u / 0.04) * Math.min(1, (1 - u) / 0.05); // 안·바깥 가장자리는 부드럽게
        if (Math.abs(u - 0.58) < 0.018) a *= 0.12; // 토성의 카시니 틈처럼 가는 빈 줄
        if (Math.abs(u - 0.83) < 0.008) a *= 0.35;
        x.fillStyle = `rgba(${Math.round(col[0] * shade)},${Math.round(col[1] * shade)},${Math.round(col[2] * shade)},${a.toFixed(3)})`; x.fillRect(px, 0, 1, 4);
      }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    })();
    const ringMat = new T.MeshBasicMaterial({ map: ringTexture, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, fog: false }); // 반투명
    const rainbowRing = new T.Mesh(ringGeo, ringMat);
    const ringHolder = new T.Group();
    ringHolder.rotation.set(-Math.PI / 2, -0.541, 0); // 대각선(오른쪽 위로 약 30°)으로 기울여 무지개다리와 겹치지 않게 — 다리가 지나는 아래쪽은 행성 뒤로 숨음 (2026-12-07)
    ringHolder.add(rainbowRing);
    planetGroup.add(ringHolder);
    planetAuraUpdate = (t) => {
      const fy = Math.sin(t * 0.8) * 0.25;
      if (tripoPlanet) { tripoPlanet.rotation.y = Math.sin(t * 0.12) * 0.22; tripoPlanet.position.y = fy; } // 표지판이 앞을 보도록 살짝만 흔들림 + 둥실
      ringHolder.position.y = fy; // 링도 행성과 함께 둥실
    };
  } catch (e) { console.warn('[sunset] planet rainbow ring', e); }

  // (2027-01-01 대표 '덜어내기') 하늘 홍보 전광판(영상 · 문구) 없앰: 문을 지나면 음악과 아이만 남게

  // 무지개다리 28개 세그먼트 (행성 -> 언덕으로 순차 출현)
  const bridgeGroup = new T.Group();
  root.add(bridgeGroup);
  const bridgeSegs = [];
  for (let i = 0; i < BRIDGE_SEGMENTS; i++) {
    const t0 = i / BRIDGE_SEGMENTS;
    const t1 = (i + 1) / BRIDGE_SEGMENTS;
    const p0 = bridgePointAt(T, t0);
    const p1 = bridgePointAt(T, t1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const segLen = p0.distanceTo(p1) * 1.06;

    const segGrp = new T.Group();
    segGrp.position.copy(mid);
    segGrp.lookAt(p1);

    const stripeW = 2.6 / RAINBOW_HEX.length;
    for (let s = 0; s < RAINBOW_HEX.length; s++) {
      const mat = new T.MeshStandardMaterial({
        color: RAINBOW_HEX[s],
        emissive: RAINBOW_HEX[s],
        emissiveIntensity: 0.52,
        transparent: true,
        opacity: 0.9,
        roughness: 0.3,
      });
      const plank = new T.Mesh(new T.BoxGeometry(stripeW * 0.96, 0.16, segLen), mat);
      plank.position.x = (s - (RAINBOW_HEX.length - 1) / 2) * stripeW;
      segGrp.add(plank);
    }

    // 다리 아래 구름 솜사탕 장식
    const puffMat = new T.MeshBasicMaterial({ color: 0xfff3eb, transparent: true, opacity: 0.55 });
    const puff = new T.Mesh(new T.SphereGeometry(0.65, 10, 8), puffMat);
    puff.scale.set(2.4, 0.52, 1.1);
    puff.position.y = -0.32;
    segGrp.add(puff);

    segGrp.visible = false;
    bridgeGroup.add(segGrp);
    const segMats = [];
    segGrp.traverse((o) => { if (o.material) segMats.push({ m: o.material, op: o.material.opacity }); });
    bridgeSegs.push({ grp: segGrp, threshold: t0, basePos: mid.clone(), mats: segMats, showT: -1 });
  }

  // 언덕 산책로 양옆 3D 추억 사진 회랑 (스폰 z=-236.8 -> 무지개다리 입구 z=-251.5 구간 눈높이 배치)
  const frameWoodMat = new T.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.65 });
  const frameGlowMat = new T.MeshStandardMaterial({
    color: 0xffdf9e,
    emissive: 0xffc670,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const galleryGroup = new T.Group();
  root.add(galleryGroup);
  let galleryFrames = [];
  // 고급 추억 액자 (시안 6-10: 남색 벨벳 여백 + 금 액자 + 모서리 벚꽃, Blender 모델 assets/sunset/memory-frame-v1.glb) — 2026-12-07
  let MEMORY_FRAME_TPL = null;
  function dressMemoryFrame(gf) {
    if (!MEMORY_FRAME_TPL || gf.dressed) return;
    if (gf.backing) gf.inner.remove(gf.backing);
    if (gf.trim) gf.inner.remove(gf.trim);
    const fm = MEMORY_FRAME_TPL.clone(true);
    fm.scale.setScalar(0.86);
    gf.inner.add(fm);
    if (gf.photoPlane) { gf.photoPlane.scale.setScalar(0.86); gf.photoPlane.position.z = 0.012; }
    gf.dressed = true;
  }
  try {
    new GLTFLoader().load('assets/sunset/memory-frame-v1.glb', (g) => {
      const tpl = g.scene.getObjectByName('MFRAME') || g.scene;
      tpl.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material, n = m.name || '';
        if (n.startsWith('Gold')) { m.color.setHex(0xe0a83e); m.metalness = 0.3; m.roughness = 0.32; if (m.emissive) { m.emissive.setHex(0x9a6412); m.emissiveIntensity = 0.65; } }  // 환경 반사 없이도 금빛이 살도록
        else if (n.startsWith('NavyV')) { m.color.setHex(0xf7d4de); if (m.emissive) { m.emissive.setHex(0xf2c2cf); m.emissiveIntensity = 0.32; } } // 2026-12-07: 남색 여백 → 옅은 분홍
        else if (n.startsWith('Blossom')) { m.color.setHex(0xf48fb1); if (m.emissive) { m.emissive.setHex(0xe86d98); m.emissiveIntensity = 0.45; } }
        o.castShadow = false;
      });
      MEMORY_FRAME_TPL = tpl;
      for (const gf of galleryFrames) dressMemoryFrame(gf);
    }, undefined, (e) => console.warn('[sunset] frame model load failed', e));
  } catch (e) { console.warn('[sunset] frame model', e); }
  // 액자 등장 때 번지는 둥근 빛 (가장자리로 갈수록 투명)
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,240,205,1)'); g.addColorStop(0.45, 'rgba(255,214,150,0.55)'); g.addColorStop(1, 'rgba(255,200,130,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  let customPhotoUrls = [];

  function rebuildGalleryFrames(urls, captions = []) {
    while (galleryGroup.children.length) galleryGroup.remove(galleryGroup.children[0]);
    galleryFrames = [];
    const list = urls.length ? urls : DEFAULT_MEMORY_PHOTOS;
    const isPaired = list.length >= 10; // 10장 이상이면 한 구간마다 좌·우 2개씩 동시에 등장
    const zStart = HILL_CENTER.z + 1.0;  // -239.0 (스폰 직후 앞)
    const zEnd = HILL_CENTER.z - 11.2;   // -251.2 (무지개다리 입구)
    const totalSteps = isPaired ? Math.ceil(list.length / 2) : list.length;

    for (let i = 0; i < list.length; i++) {
      const stepIdx = isPaired ? Math.floor(i / 2) : i;
      const ratio = totalSteps <= 1 ? 0.5 : stepIdx / (totalSteps - 1);
      const pz = zStart + (zEnd - zStart) * ratio;
      const side = (i % 2 === 0) ? -1 : 1;
      const px = HILL_CENTER.x + side * 1.35; // 2026-12-07: 산책로 안쪽(연석 안 대리석 위)에 고정
      const py = 1.2;

      const fGrp = new T.Group();
      fGrp.position.set(px, py, pz);
      fGrp.lookAt(HILL_CENTER.x, py, pz + 0.63); // 길 가운데를 향하되 걸어오는 쪽으로 25° 기울여 잘 보이게

      const inner = new T.Group(); // 등장 모션(빛 → 펼쳐짐)용 내부 축
      fGrp.add(inner);
      const halo = new T.Mesh(new T.PlaneGeometry(3.4, 2.8), new T.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
      halo.position.z = -0.08; halo.visible = false;
      fGrp.add(halo);
      const backing = new T.Mesh(new T.BoxGeometry(1.78, 1.34, 0.08), frameWoodMat);
      inner.add(backing);
      const trim = new T.Mesh(new T.BoxGeometry(1.68, 1.24, 0.09), frameGlowMat);
      inner.add(trim);
      const fakeGf = { inner, backing, trim, photoPlane: null };
      const photoMat = new T.MeshBasicMaterial({ color: 0xffffff });
      const photoPlane = new T.Mesh(new T.PlaneGeometry(1.56, 1.14), photoMat);
      photoPlane.position.z = 0.052;
      inner.add(photoPlane);
      fakeGf.photoPlane = photoPlane;
      dressMemoryFrame(fakeGf);

      if (captions[i]) { // (2027-01-01) '함께한 날들': 사진마다 날짜와 한 줄
        const cc = document.createElement('canvas'); cc.width = 512; cc.height = 80; const cx = cc.getContext('2d');
        cx.fillStyle = 'rgba(40,22,44,0.72)'; cx.beginPath(); cx.roundRect(4, 6, 504, 68, 34); cx.fill();
        cx.fillStyle = '#ffe9cf'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        let fsz = 30; do { cx.font = `bold ${fsz}px "Gowun Batang", serif`; fsz -= 2; } while (fsz > 16 && cx.measureText(captions[i]).width > 470);
        cx.fillText(captions[i], 256, 41);
        const ct = new T.CanvasTexture(cc); ct.colorSpace = T.SRGBColorSpace;
        const cap = new T.Mesh(new T.PlaneGeometry(1.6, 0.25), new T.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false }));
        cap.position.set(0, -0.86, 0.06); inner.add(cap);
      }
      texLoader.load(list[i], (tex) => {
        tex.colorSpace = T.SRGBColorSpace;
        photoMat.map = tex;
        photoMat.needsUpdate = true;
      });

      fGrp.visible = false;
      galleryGroup.add(fGrp);
      galleryFrames.push({ grp: fGrp, inner, halo, backing, trim, photoPlane, dressed: fakeGf.dressed, mat: photoMat, baseY: py, side, stepIdx, t: 1 - ratio * 0.8, appearT: -1 });
    }
  }
  rebuildGalleryFrames(DEFAULT_MEMORY_PHOTOS);

  // 마중 나오는 반려동물 친구들 5마리
  const friendActors = FRIEND_SPECS.map((sp) => {
    const pet = createPetMesh(T, sp.species, 0.88);
    pet.grp.visible = false;
    root.add(pet.grp);
    return { ...sp, ...pet };
  });

  // 내 반려동물 (언덕 위에서 함께 뛰어놀고 쓰다듬기 교감)
  let myPet = createPetMesh(T, 'maltese', 1.0);
  let lastPetArgs = ['maltese', null, ''];
  myPet.grp.position.set(HILL_CENTER.x + 1.35, 0, HILL_CENTER.z - 1.5);
  root.add(myPet.grp);

  // Blender 강아지 모델 불러오기 → 친구 강아지·내 반려견을 고퀄리티 모델로 바꿈
  try {
    new GLTFLoader().load('assets/sunset/pet-custom-v2.glb', (g) => { CUSTOM_PET_TPL = g.scene.getObjectByName('PET') || g.scene; if (pendingCustomPlan) applyCustomPet(pendingCustomPlan); }, undefined, (e) => console.warn('[sunset] custom pet template load failed', e));
    new GLTFLoader().load('assets/sunset/pet-dog-v2.glb', (g) => {
      DOG_TPL = g.scene.getObjectByName('DOG') || g.scene;
      for (const fr of friendActors) {
        if (!DOG_SPECIES[fr.species]) continue;
        const vis = fr.grp.visible, pos = fr.grp.position.clone(), rot = fr.grp.quaternion.clone();
        root.remove(fr.grp);
        const np = createPetMesh(T, fr.species, 0.88);
        Object.assign(fr, np); np.grp.visible = vis; np.grp.position.copy(pos); np.grp.quaternion.copy(rot); root.add(np.grp);
      }
      if (DOG_SPECIES[lastPetArgs[0]] && !myPet.customPlan && !myPet.photoModel) { // 사진 맞춤 제작된 아이는 그대로 둠
        const vis = myPet.grp.visible, pos = myPet.grp.position.clone(), rot = myPet.grp.quaternion.clone();
        rebuildMyPet(...lastPetArgs);
        myPet.grp.visible = vis; myPet.grp.position.copy(pos); myPet.grp.quaternion.copy(rot);
      }
    }, undefined, (e) => console.warn('[sunset] dog model load failed', e));
  } catch (e) { console.warn('[sunset] dog model', e); }

  // 하트/반짝이 파티클 풀
  const heartParticles = [];
  const heartMat = new T.MeshBasicMaterial({ color: 0xff8ab5, transparent: true, opacity: 0.92 });
  function spawnHeartBurst(originVec, count = 7) {
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(new T.SphereGeometry(0.085, 8, 8), heartMat.clone());
      m.position.set(
        originVec.x + (Math.random() - 0.5) * 0.9,
        originVec.y + 0.55 + Math.random() * 0.35,
        originVec.z + (Math.random() - 0.5) * 0.9
      );
      root.add(m);
      heartParticles.push({
        mesh: m,
        vy: 0.9 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.45,
        vz: (Math.random() - 0.5) * 0.45,
        age: 0,
        life: 1.5 + Math.random() * 0.5,
      });
    }
  }

  // ===== 2. 상태 관리 =====
  let active = false;
  let durationSec = 300;
  let elapsedSec = 0;
  let petName = '우리 아이';
  let petSpecies = 'maltese';
  let bridgeCompleted = false;
  let choiceShown = false;
  let farewellCutscene = false;
  let farewellProgress = 0;
  let farewellText = '';
  let playBoostUntil = 0;
  let petMoodUntil = 0;
  let savedBackground = null;
  let savedFog = null;
  let stopPianoSong = null;
  let petPromptText = '';
  let bridgeIntroDone = false;
  let gateEntered = false;
  let gatePromptShown = false;
  let bridgeElapsedSec = 0;
  let borderFarewellTriggered = false;
  let emotionalUntil = 0;
  let spawnedPhotoCount = 0;
  let introCamW = 0; let introBaseFov = 0; // 무지개다리 연출 카메라 비중 (0=평소, 1=다리 올려다보기)
  const introLook = new T.Vector3(), introFwd = new T.Vector3(), introCamPos = new T.Vector3();
  let lastPhotoSpawnZ = HILL_CENTER.z + 3.2;
  let farewellZoneNotified = false;
  // (2027-01-01 대표 '감동 연출') 우리 아이 이야기: 호칭 · 별명 · 좋아하던 것 · 못 한 말 (이 기기에만 저장)
  let story = {}, pendingStory = null;
  const who = () => story.callName || '주인님';
  const W = (s) => swapWho(s, who());
  let lastT = 0, reunited = false, favSeen = false, memLines = [], memIdx = 0, nextMemAt = 0;
  let clipA = null, clipB = null, clipAStarted = false, petStarState = 0, letter = null, letterReady = null;
  const fx = createSunsetFx(T, root, { center: HILL_CENTER, sunPos: { x: sunSprite.position.x, z: sunSprite.position.z }, mobile: matchMedia('(pointer: coarse)').matches });
  // 해 진 뒤 하늘 (배웅 장면): 노을 하늘이 보랏빛으로 저물고 해가 언덕 너머로 지며 별이 또렷해짐
  const skyBase = new T.Color(0xffffff), skyDusk = new T.Color(0x6f5f9e), bgBase = new T.Color('#c86878'), bgDusk = new T.Color('#2e2347'), fogBase = new T.Color('#d88078');
  const sunBaseY = sunSprite.position.y;
  function duskApply(k) {
    fx.dusk(k);
    skyDome.material.color.copy(skyBase).lerp(skyDusk, k);
    if (active && scene.background?.isColor) scene.background.copy(bgBase).lerp(bgDusk, k);
    if (active && scene.fog?.color) scene.fog.color.copy(fogBase).lerp(bgDusk, k * 0.8);
    sunsetHemi.intensity = 1.35 - 0.55 * k; sunsetSunLight.intensity = 1.25 * (1 - 0.7 * k);
    sunSprite.position.y = sunBaseY - k * 14;
  }
  // 제일 좋아하던 것: 입장하면 바로 보이는 길 위에 놓임
  const favThing = new T.Group(); favThing.visible = false; favThing.position.set(HILL_CENTER.x - 1.1, 0, HILL_CENTER.z + 6.2); root.add(favThing);
  function buildFavThing(kind, label) {
    while (favThing.children.length) favThing.remove(favThing.children[0]);
    const M = (c, r = 0.55) => new T.MeshStandardMaterial({ color: c, roughness: r });
    const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); favThing.add(m); return m; };
    if (kind === 'ball') { add(new T.SphereGeometry(0.13, 24, 16), M(0xd7e84a, 0.85), 0, 0.13, 0); add(new T.TorusGeometry(0.129, 0.009, 6, 40), M(0xffffff), 0, 0.13, 0).rotation.set(0.6, 0.3, 0); }
    else if (kind === 'plush') {
      const b = M(0xb07a4f, 0.95); add(new T.SphereGeometry(0.16, 20, 14), b, 0, 0.16, 0); add(new T.SphereGeometry(0.12, 20, 14), b, 0, 0.38, 0.02);
      for (const sx of [-1, 1]) { add(new T.SphereGeometry(0.045, 12, 8), b, sx * 0.09, 0.48, 0); add(new T.SphereGeometry(0.05, 12, 8), b, sx * 0.13, 0.13, 0.08); }
      add(new T.SphereGeometry(0.05, 12, 8), M(0xe8cfa8, 0.9), 0, 0.36, 0.11); add(new T.SphereGeometry(0.018, 8, 6), M(0x2a1a12, 0.3), 0, 0.38, 0.155);
    } else if (kind === 'snack') {
      const c = M(0xf3dfb8, 0.7); add(new T.CylinderGeometry(0.04, 0.04, 0.3, 12), c, 0, 0.06, 0).rotation.z = Math.PI / 2;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new T.SphereGeometry(0.055, 12, 8), c, sx * 0.16, 0.06, sz * 0.04);
    } else {
      add(new T.TorusGeometry(0.16, 0.02, 8, 40), M(0xd9534f, 0.5), 0, 0.03, 0).rotation.x = Math.PI / 2;
      add(new T.TorusGeometry(0.07, 0.022, 8, 24), M(0x8b5a2b, 0.6), 0.24, 0.03, 0).rotation.x = Math.PI / 2;
      add(new T.CylinderGeometry(0.03, 0.03, 0.04, 12), M(0xe0b040, 0.3), 0.16, 0.03, 0);
    }
    const glow = new T.Sprite(new T.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.75 }));
    glow.scale.setScalar(0.78); glow.position.y = 0.36; glow.material.opacity = 0.55; favThing.add(glow); // (2027-01-02) 크게 띄우면 아래 반이 땅에 잘리고 흰 대리석 위에서 하얀 네모로 번졌음
    const lc = document.createElement('canvas'); lc.width = 512; lc.height = 96; const lx = lc.getContext('2d');
    lx.fillStyle = 'rgba(40,22,44,0.7)'; lx.beginPath(); lx.roundRect(6, 10, 500, 76, 38); lx.fill();
    lx.fillStyle = '#fff1dc'; lx.textAlign = 'center'; lx.textBaseline = 'middle';
    const txt = `${FAV_KINDS[kind]?.ico || '🐾'} ${label}`; let fsz = 36; do { lx.font = `bold ${fsz}px "Gowun Batang", serif`; fsz -= 2; } while (fsz > 18 && lx.measureText(txt).width > 470);
    lx.fillText(txt, 256, 50);
    const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace;
    const tag = new T.Sprite(new T.SpriteMaterial({ map: lt, transparent: true, depthWrite: false })); tag.scale.set(1.5, 0.28, 1); tag.position.y = 0.8; favThing.add(tag);
  }
  let activeSongData = {
    songTitle: '🌅 보리에게 보내는 노을빛 노래',
    lyrics: [
      '노을빛 붉게 물든 작은 언덕 위에서, 오늘도 네 이름을 불러봐',
      '작은 발소리로 내 곁을 채워주던, 함께한 수많은 봄날들',
      '이제 저 무지개 너머 친구들이 손짓해, 가벼운 발걸음으로 달려가',
      '그동안 고마웠어. 이제 친구들이랑 행복하게 지내',
      '언젠가 노을이 다시 만나는 날, 우리 꼭 환하게 웃으며 다시 안아주자',
    ],
    photoCaptions: [
      '처음 만났던 그날의 반짝이던 눈빛',
      '함께 걷던 산책길의 따뜻한 햇살',
      '이름을 부르면 달려오던 사랑스러운 모습',
      '포근하게 기대어 잠들던 평온한 오후',
      '우리가 함께 나눈 모든 계절의 선물',
      '무지개다리 너머에서도 영원히 빛날 너',
    ],
  };

  async function prefetchFarewellSong(closingText = '') {
    const geminiApiKey = (() => {
      try { return localStorage.getItem('petstarway_gemini_api_key_v1') || ''; } catch { return ''; }
    })();
    const locale = navigator.language || 'ko-KR';
    const timeZone = (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
    })();
    try {
      const resp = await fetch('/__localdb/ai/farewell-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          petName,
          petSpecies: PET_SPECIES_PRESETS[petSpecies]?.label || '강아지',
          petPrompt: petPromptText,
          farewellMessage: closingText,
          locale,
          timeZone,
          geminiApiKey,
        }),
      });
      if (resp.ok) {
        const d = await resp.json();
        if (d?.lyrics?.length) {
          activeSongData = {
            songTitle: d.songTitle || activeSongData.songTitle,
            lyrics: d.lyrics,
            photoCaptions: d.photoCaptions?.length ? d.photoCaptions : activeSongData.photoCaptions,
          };
          const songPill = hud.querySelector('#slSunsetSongPill');
          if (songPill) songPill.hidden = true;
        }
      }
    } catch {
      // keep prepared local song fallback
    }
  }

  // ===== 3. UI DOM 생성 (엄격 CSP 준수: 인라인 스타일 금지) =====
  // 3-A. 노을 언덕 입장 설정 모달
  const setupDialog = document.createElement('dialog');
  setupDialog.id = 'slSunsetSetupDialog';
  setupDialog.className = 'sl-dialog sl-sunset-dialog';
  setupDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2>🌅 노을 언덕 · 무지개다리 배웅 테마</h2>
        <p class="sl-sub">공동 접속이 아닌 <strong>나와 아이만의 개인 맞춤형 공간</strong>이에요. 정해진 시간 동안 마지막으로 뛰어놀고, 무지개다리가 이어지면 친구들 곁으로 편안히 배웅할 수 있어요.</p>
        <p class="sl-sunset-note" id="slSunsetSetupNote" hidden></p>
      </div>
      <button type="button" class="sl-close" id="slSunsetSetupClose">닫기</button>
    </div>
    <div class="sl-sunset-form">
      <label class="sl-sunset-label">
        <span>🐾 아이 이름</span>
        <input type="text" id="slSunsetPetName" maxlength="16" value="" placeholder="예: 보리, 콩이, 코코">
      </label>
      <div class="sl-sunset-field sl-sunset-story">
        <span class="sl-sunset-label-text">💛 우리 아이 이야기 <small>적어 주신 이야기는 이 기기에만 저장되고, 아이의 말과 답장 편지에 담겨요</small></span>
        <div class="sl-sunset-chips" id="slSunsetCallRow" role="group" aria-label="아이가 나를 부르던 말">
          <span class="sl-sunset-mini">아이가 나를 부르던 말</span>
          ${CALL_NAMES.map((c) => `<button type="button" class="sl-custom-chip" data-call="${c}">${c}</button>`).join('')}
        </div>
        <input type="text" id="slSunsetNick" maxlength="16" aria-label="집에서 부르던 별명" placeholder="집에서 부르던 별명 (예: 꼬맹이, 우리 똥강아지)">
        <div class="sl-sunset-chips" id="slSunsetFavRow" role="group" aria-label="제일 좋아하던 것">
          <span class="sl-sunset-mini">제일 좋아하던 것</span>
          ${Object.entries(FAV_KINDS).map(([k, v]) => `<button type="button" class="sl-custom-chip" data-fav="${k}">${v.ico} ${v.label}</button>`).join('')}
        </div>
        <input type="text" id="slSunsetFavText" maxlength="24" aria-label="좋아하던 것의 이름" placeholder="무엇이었나요? (예: 노란 테니스공)">
        <textarea id="slSunsetUnsaid" rows="2" maxlength="120" aria-label="끝내 전하지 못한 말" placeholder="끝내 전하지 못한 말 (아이만 듣고, 답장 편지에 담겨요)"></textarea>
      </div>
      <div class="sl-sunset-field">
        <span class="sl-sunset-label-text">🐶 함께할 아이 모습</span>
        <div class="sl-sunset-chips" id="slSunsetSpeciesRow">
          <button type="button" class="sl-custom-chip is-selected" data-species="maltese" data-example="하얀 복슬복슬한 털에 산책을 좋아하던 애교쟁이 말티즈">🤍 말티즈·강아지</button>
          <button type="button" class="sl-custom-chip" data-species="maltese" data-example="폭신한 흰 털과 반짝이는 눈을 가진 활발한 포메라니안">☁️ 포메라니안</button>
          <button type="button" class="sl-custom-chip" data-species="maltese" data-example="복슬복슬한 곱슬 털에 장난치기 좋아하던 사랑스러운 푸들">🧸 푸들</button>
          <button type="button" class="sl-custom-chip" data-species="retriever" data-example="따뜻한 금빛 털에 공놀이를 좋아하던 순둥이 리트리버">💛 골든 리트리버</button>
          <button type="button" class="sl-custom-chip" data-species="shiba" data-example="동그란 꼬리에 씩씩하고 듬직하던 시바견">🧡 시바견</button>
          <button type="button" class="sl-custom-chip" data-species="cat" data-example="햇살 아래 낮잠 자는 걸 좋아하던 사랑스러운 고양이">🐱 고양이</button>
          <button type="button" class="sl-custom-chip" data-species="cat" data-example="부드러운 긴 털과 맑은 눈이 예뻤던 다정한 랙돌">🐾 랙돌·장모냥</button>
          <button type="button" class="sl-custom-chip" data-species="rabbit" data-example="쫑긋한 귀로 깡총깡총 뛰어다니던 귀여운 토끼">🐰 토끼</button>
        </div>
        <div class="sl-sunset-chips" id="slSunsetPromptExamples">
          <button type="button" class="sl-custom-chip" data-prompt="하얀 복슬복슬한 털에 산책을 좋아하던 애교쟁이">✨ 산책 좋아하던 애교쟁이</button>
          <button type="button" class="sl-custom-chip" data-prompt="간식만 보면 꼬리를 흔들며 달려오던 활발한 아이">🦴 간식 좋아하던 활발한 아이</button>
          <button type="button" class="sl-custom-chip" data-prompt="햇살 창가에서 낮잠 자며 내 곁을 지켜주던 순둥이">☀️ 낮잠 좋아하던 순둥이</button>
          <button type="button" class="sl-custom-chip" data-prompt="조용히 품에 안겨 잠들기를 좋아하던 다정한 단짝">💛 품에 안기던 다정한 단짝</button>
        </div>
        <textarea id="slSunsetPetPrompt" class="sl-sunset-pet-prompt" rows="2" maxlength="160" placeholder="우리 아이의 모습과 성격을 자유롭게 적어주세요 (위 예시 버튼을 눌러 바로 채울 수 있어요)"></textarea>
      </div>
      <div class="sl-sunset-field">
        <span class="sl-sunset-label-text">⏱ 무지개다리가 이어지는 시간</span>
        <div class="sl-sunset-chips" id="slSunsetDurationRow">
          <button type="button" class="sl-custom-chip" data-sec="180">3분</button>
          <button type="button" class="sl-custom-chip is-selected" data-sec="300">5분 (추천)</button>
          <button type="button" class="sl-custom-chip" data-sec="600">10분</button>
          <button type="button" class="sl-custom-chip" data-sec="20">⚡ 20초 빠른 체험</button>
        </div>
      </div>
      <div class="sl-sunset-field">
        <span class="sl-sunset-label-text">🐾 우리 아이 사진 1장 — 올려주시면 사진을 분석해 털색·무늬·귀·꼬리·체형을 우리 아이와 비슷하게 맞춤 제작해요 (사진은 기기 안에서만 분석되고 서버로 보내지 않아요)</span>
        <input type="file" id="slSunsetPetPhotoInput" accept="image/jpeg,image/png,image/webp">
        <div id="slSunsetPetPhotoPreview" style="display:none;align-items:center;gap:10px;margin-top:6px;font-size:13px;opacity:.92"><img alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover"><span></span></div>
      </div>
      <div class="sl-sunset-field">
        <span class="sl-sunset-label-text">📸 마지막 길 양옆에 띄울 추억 사진 (미선택 시 기본 사진 적용)</span>
        <input type="file" id="slSunsetPhotosInput" accept="image/jpeg,image/png,image/webp" multiple>
      </div>
      <button type="button" class="sl-sunset-enter-btn" id="slSunsetEnterBtn">🌅 노을 언덕으로 들어가기</button>
    </div>
  `;
  document.body.append(setupDialog);

  // 3-B. 노을 언덕 전용 상단 타이머/진행 HUD + 하단 교감 바
  const hud = document.createElement('div');
  hud.id = 'slSunsetHud';
  hud.className = 'sl-sunset-hud';
  hud.hidden = true;
  hud.innerHTML = `
    <div class="sl-sunset-top-pill">
      <div class="sl-sunset-top-info">
        <span class="sl-sunset-badge">개인 맞춤형 공간</span>
        <strong id="slSunsetTitle">🌅 노을 언덕</strong>
      </div>
      <div class="sl-sunset-timer-wrap">
        <span class="sl-sunset-timer" id="slSunsetTimerText">⏱ 남은 시간 05:00</span>
        <progress class="sl-sunset-progress" id="slSunsetProgress" max="100" value="0"></progress>
        <span class="sl-sunset-progress-label" id="slSunsetProgressLabel">🌈 무지개다리 연결 0%</span>
      </div>
      <button type="button" class="sl-sunset-exit-btn" id="slSunsetExitBtn">별빛 숲으로</button>
    </div>
    <div class="sl-sunset-farewell-banner" id="slSunsetFarewellBanner" hidden>
      <span class="sl-sunset-farewell-quote" id="slSunsetFarewellQuote"></span>
    </div>
    <div class="sl-sunset-monologue-bar" id="slSunsetMonologueBar" hidden>
      <div class="sl-sunset-song-title" id="slSunsetSongTitle">🎵 맞춤 추모곡 재생 중</div>
      <div class="sl-sunset-lyric-line" id="slSunsetLyricLine"></div>
      <div class="sl-sunset-photo-cap" id="slSunsetPhotoCap"></div>
    </div>
    <div class="sl-sunset-bubble is-user" id="slSunsetUserBubble" hidden></div>
    <div class="sl-sunset-bubble is-pet" id="slSunsetPetBubble" hidden></div>
    <div class="sl-sunset-pet-nametag" id="slSunsetPetNameTag" hidden>🐾</div>
    <div class="sl-sunset-song-pill" id="slSunsetSongPill" hidden>🎵 맞춤 노래 재생 중</div>
    <div class="sl-sunset-bottom-dock" id="slSunsetActionBar">
      <div class="sl-sunset-chat-chips" id="slSunsetChatChips">
        <button type="button" class="sl-sunset-chip" data-q="오늘 기분 어때?">💬 오늘 기분 어때?</button>
        <button type="button" class="sl-sunset-chip" data-q="간식 먹고 싶어?">🦴 간식 먹고 싶어?</button>
        <button type="button" class="sl-sunset-chip" data-q="친구들이랑 잘 지낼 수 있지?">🌈 친구들이랑 잘 지낼 수 있지?</button>
      </div>
      <form class="sl-sunset-chat-form" id="slSunsetChatForm">
        <input type="text" id="slSunsetChatInput" maxlength="100" placeholder="아이에게 말을 걸어보세요..." autocomplete="off">
        <button type="submit" class="sl-sunset-chat-send" id="slSunsetChatSend">💬 말 걸기</button>
      </form>
      <div class="sl-sunset-action-bar">
        <button type="button" class="sl-sunset-act-btn is-chat" id="slSunsetOpenChatBtn">💬 아이와 대화하기</button>
        <button type="button" class="sl-sunset-act-btn" id="slSunsetPlayBtn">🐾 같이 뛰어놀기</button>
        <button type="button" class="sl-sunset-act-btn" id="slSunsetPetBtn">🤍 쓰다듬기</button>
        <button type="button" class="sl-sunset-act-btn" id="slSunsetCallBtn">📣 이름 부르기</button>
        <button type="button" class="sl-sunset-act-btn" id="slSunsetSnapBtn">📸 노을 추억 저장</button>
      </div>
    </div>
  `;
  document.body.append(hud);
  // 2027-01-01 휴대폰 겹침: 아래 교감 바 높이 · 위 안내 띠 아래 끝을 CSS 변수로 (조이스틱 · 확대 단추 · 알림이 피해 감, starlight-addons.css 맨 아래)
  const bubbleSafe = { top: 0, dockTop: 1e9 }; // 말풍선이 위 안내 띠 · 알림 · 아래 교감 바에 겹치지 않게 (projectBubble)
  if (typeof ResizeObserver === 'function') {
    const dockEl = hud.querySelector('#slSunsetActionBar'), pillEl = hud.querySelector('.sl-sunset-top-pill'), rs = document.documentElement.style;
    const sync = () => { if (hud.hidden) return; const d = dockEl.getBoundingClientRect(), p = pillEl.getBoundingClientRect(); if (d.height) { bubbleSafe.dockTop = d.top; rs.setProperty('--sl-sunset-dock-h', Math.round(window.innerHeight - d.top) + 'px'); } if (p.height) { bubbleSafe.top = p.bottom; rs.setProperty('--sl-sunset-pill-bottom', Math.round(p.bottom) + 'px'); } };
    const ro = new ResizeObserver(sync); ro.observe(dockEl); ro.observe(pillEl); window.addEventListener('resize', sync);
  }

  // 3-C. 무지개다리 완공 시 선택 모달 ("오늘은 돌아갈게요" / "마지막 인사하기")
  const choiceDialog = document.createElement('dialog');
  choiceDialog.id = 'slSunsetChoiceDialog';
  choiceDialog.className = 'sl-dialog sl-sunset-dialog';
  choiceDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2 id="slChoiceHeading">🌈 무지개다리가 노을 언덕에 닿았어요</h2>
        <p class="sl-sub" id="slChoiceSub">반려동물 행성에서 친구들이 마중 나와 꼬리를 흔들며 기다리고 있어요. 오늘 어떤 선택을 할까요?</p>
      </div>
    </div>
    <div class="sl-sunset-choice-btns" id="slSunsetChoiceStage">
      <button type="button" class="sl-sunset-choice-card is-stay" id="slSunsetReturnTodayBtn">
        <strong>🌙 오늘은 돌아갈게요</strong>
        <span>아직 마음의 준비가 필요할 땐 언제든 좋아요. 별빛 숲에서 다시 만날 수 있어요.</span>
      </button>
      <button type="button" class="sl-sunset-choice-card is-farewell" id="slSunsetOpenFarewellBtn">
        <strong>🌈 마지막 인사하기</strong>
        <span>아이에게 따뜻한 마지막 편지를 남기고, 친구들과 함께 반려동물 행성으로 배웅해 주세요.</span>
      </button>
    </div>
    <div class="sl-sunset-farewell-form" id="slSunsetFarewellStage" hidden>
      <label class="sl-sunset-label">
        <span>💌 아이에게 전하는 마지막 인사</span>
        <textarea id="slSunsetFarewellInput" rows="3" maxlength="120" placeholder="예: 그동안 정말 고마웠어. 이제 친구들이랑 행복하게 지내"></textarea>
      </label>
      <div class="sl-sunset-chips" id="slSunsetFarewellChips"></div>
      <div class="sl-sunset-farewell-actions">
        <button type="button" class="sl-mini-btn" id="slSunsetBackChoiceBtn">← 이전으로</button>
        <button type="button" class="sl-sunset-enter-btn" id="slSunsetConfirmFarewellBtn">✨ 편지 전하고 배웅하기</button>
      </div>
    </div>
  `;
  document.body.append(choiceDialog);

  // 3-D. 배웅 완료 & SNS 공유 기념 모달
  const completeDialog = document.createElement('dialog');
  completeDialog.id = 'slSunsetCompleteDialog';
  completeDialog.className = 'sl-dialog sl-sunset-dialog';
  completeDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2 id="slCompleteTitle">🌈 보리를 친구들 곁으로 편안히 배웅했어요</h2>
        <p class="sl-sub" id="slCompleteSub">오늘의 인사는 밤하늘의 별빛이 되어 언제든 다시 꺼내볼 수 있어요. 이 따뜻한 순간을 카드로 간직해 보세요.</p>
      </div>
    </div>
    <div class="sl-sunset-complete-card">
      <p class="sl-sunset-complete-quote" id="slCompleteQuote"></p>
      <div class="sl-sunset-complete-lyrics" id="slCompleteLyrics"></div>
    </div>
    <div class="sl-sunset-farewell-actions">
      <button type="button" class="sl-sunset-act-btn" id="slSunsetClipBtn">🎬 15초 영상 만들기</button>
      <button type="button" class="sl-sunset-act-btn" id="slSunsetInviteBtn">👨‍👩‍👧 가족과 함께 오기</button>
      <button type="button" class="sl-sunset-act-btn" id="slSunsetSaveCardBtn">📸 배웅 기념 카드 저장 (SNS)</button>
      <button type="button" class="sl-sunset-enter-btn" id="slSunsetFinishBtn">✨ 별빛 숲으로 돌아가기</button>
    </div>
  `;
  document.body.append(completeDialog);

  // 3-D-2. 아이가 쓰는 답장 편지 (2027-01-01): 배웅이 끝나면 손편지처럼 한 줄씩 나타남
  const letterDialog = document.createElement('dialog');
  letterDialog.id = 'slSunsetLetterDialog';
  letterDialog.className = 'sl-dialog sl-sunset-dialog sl-sunset-letter-dialog';
  letterDialog.innerHTML = `
    <div class="sl-letter-paper" id="slSunsetLetterPaper">
      <p class="sl-letter-to" id="slLetterTo"></p>
      <div class="sl-letter-body" id="slLetterBody"></div>
      <p class="sl-letter-from" id="slLetterFrom"></p>
    </div>
    <div class="sl-sunset-farewell-actions sl-letter-actions">
      <button type="button" class="sl-mini-btn" id="slLetterSaveBtn">💾 편지 저장</button>
      <button type="button" class="sl-mini-btn" id="slLetterPrintBtn">🖨 인쇄</button>
      <button type="button" class="sl-sunset-enter-btn" id="slLetterNextBtn">다음</button>
    </div>
  `;
  document.body.append(letterDialog);

  // 3-E. 원본 사진 색감·아바타 기반 전용 AI 대화창 모달
  const chatDialog = document.createElement('dialog');
  chatDialog.id = 'slSunsetChatDialog';
  chatDialog.className = 'sl-dialog sl-sunset-chat-dialog';
  chatDialog.innerHTML = `
    <div class="sl-sunset-chat-head" id="slChatDialogHead">
      <div class="sl-sunset-chat-profile">
        <img id="slChatAvatarImg" class="sl-sunset-chat-avatar" alt="반려동물 원본 사진">
        <div>
          <h2 id="slChatDialogTitle">💬 보리와의 AI 대화</h2>
          <p class="sl-sunset-chat-sub" id="slChatDialogSub">원본 사진의 따뜻한 색감을 담아 우리 아이와 자유롭게 이야기해 보세요.</p>
        </div>
      </div>
      <button type="button" class="sl-close" id="slChatDialogClose">닫기</button>
    </div>
    <div class="sl-sunset-chat-log" id="slChatDialogLog"></div>
    <form class="sl-sunset-chat-dialog-form" id="slChatDialogForm">
      <input type="text" id="slChatDialogInput" maxlength="120" placeholder="아이에게 궁금한 말이나 하고 싶은 말을 적어보세요..." autocomplete="off">
      <button type="submit" class="sl-sunset-chat-send">전송</button>
    </form>
  `;
  document.body.append(chatDialog);

  // 3-F. 무지개 문 도착 시 '이동하시겠습니까?' 확인 모달
  const gateConfirmDialog = document.createElement('dialog');
  gateConfirmDialog.id = 'slGateConfirmDialog';
  gateConfirmDialog.className = 'sl-dialog sl-sunset-dialog';
  gateConfirmDialog.innerHTML = `
    <div class="sl-dialog-head">
      <div>
        <h2 id="slGateConfirmTitle">🌈 우리 아이 만나러 가는 문</h2>
        <p class="sl-sub" id="slGateConfirmDesc">무지개 소용돌이 너머 아이가 기다리는 천국의 마당·카페·전시관으로 이동하시겠습니까?</p>
      </div>
    </div>
    <div class="sl-sunset-farewell-actions">
      <button type="button" class="sl-mini-btn" id="slGateStayBtn">${t('gateConfirmStay')}</button>
      <button type="button" class="sl-sunset-enter-btn" id="slGateConfirmBtn">${t('gateConfirmGo')}</button>
    </div>
  `;
  document.body.append(gateConfirmDialog);

  // 추천 문구 칩
  const farewellChipsEl = choiceDialog.querySelector('#slSunsetFarewellChips');
  for (const preset of FAREWELL_PRESETS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sl-custom-chip';
    b.textContent = preset;
    b.addEventListener('click', () => {
      choiceDialog.querySelector('#slSunsetFarewellInput').value = preset;
    });
    farewellChipsEl.append(b);
  }

  // ===== 4. 이벤트 바인딩 =====
  let selectedSpecies = 'maltese';
  let selectedDuration = 300;

  setupDialog.querySelector('#slSunsetSetupClose').addEventListener('click', () => setupDialog.close());
  setupDialog.querySelector('#slSunsetSpeciesRow').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-species]');
    if (!btn) return;
    selectedSpecies = btn.dataset.species;
    setupDialog.querySelectorAll('[data-species]').forEach((el) => el.classList.toggle('is-selected', el === btn));
    if (btn.dataset.example) {
      const promptEl = setupDialog.querySelector('#slSunsetPetPrompt');
      if (promptEl && !promptEl.value.trim()) promptEl.value = btn.dataset.example;
    }
  });
  setupDialog.querySelector('#slSunsetPromptExamples').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-prompt]');
    if (!btn) return;
    const promptEl = setupDialog.querySelector('#slSunsetPetPrompt');
    if (promptEl) promptEl.value = btn.dataset.prompt;
  });
  setupDialog.querySelector('#slSunsetDurationRow').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sec]');
    if (!btn) return;
    selectedDuration = Number(btn.dataset.sec) || 300;
    setupDialog.querySelectorAll('[data-sec]').forEach((el) => el.classList.toggle('is-selected', el === btn));
  });

  setupDialog.querySelector('#slSunsetCallRow').addEventListener('click', (e) => {
    const b = e.target.closest('[data-call]'); if (!b) return;
    const on = !b.classList.contains('is-selected');
    setupDialog.querySelectorAll('[data-call]').forEach((el) => el.classList.toggle('is-selected', on && el === b));
  });
  setupDialog.querySelector('#slSunsetFavRow').addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    const on = !b.classList.contains('is-selected');
    setupDialog.querySelectorAll('[data-fav]').forEach((el) => el.classList.toggle('is-selected', on && el === b));
    setupDialog.querySelector('#slSunsetFavText').placeholder = `무엇이었나요? (${on ? FAV_KINDS[b.dataset.fav].hint : '예: 노란 테니스공'})`;
  });
  // 전에 만난 아이 이름이면 그때 적은 이야기를 다시 채워 줌
  function fillStory(name) {
    const st = loadStory(name) || {}, q = (s) => setupDialog.querySelector(s);
    q('#slSunsetNick').value = st.nickname || ''; q('#slSunsetFavText').value = st.favText || ''; q('#slSunsetUnsaid').value = st.unsaid || '';
    setupDialog.querySelectorAll('[data-call]').forEach((el) => el.classList.toggle('is-selected', el.dataset.call === st.callName));
    setupDialog.querySelectorAll('[data-fav]').forEach((el) => el.classList.toggle('is-selected', el.dataset.fav === st.favKind));
  }
  setupDialog.querySelector('#slSunsetPetName').addEventListener('change', (e) => { if (loadStory(e.target.value)) fillStory(e.target.value); });

  let firstPhotoDate = '';
  setupDialog.querySelector('#slSunsetPhotosInput').addEventListener('change', async (e) => {
    const files = [...(e.target.files || [])].slice(0, 20);
    if (!files.length) return;
    // (2027-01-01) '함께한 날들': 찍은 날짜 순서로, 처음 만난 날부터 걸어가게 (날짜 없는 사진은 올린 순서대로 뒤에)
    const dated = await Promise.all(files.map(async (f) => ({ f, d: await photoDate(f) })));
    dated.sort((a, b) => (a.d ? a.d.getTime() : 9e15) - (b.d ? b.d.getTime() : 9e15));
    customPhotoUrls.forEach((u) => URL.revokeObjectURL(u));
    customPhotoUrls = dated.map((x) => URL.createObjectURL(x.f));
    firstPhotoDate = dated[0].d ? `${dated[0].d.getFullYear()}-${String(dated[0].d.getMonth() + 1).padStart(2, '0')}-01` : '';
    try { await document.fonts.load('bold 30px "Gowun Batang"'); } catch { /* 기본 명조 */ }
    rebuildGalleryFrames(customPhotoUrls, dayCaptions(dated.map((x) => x.d)));
  });

  // ===== 사진으로 우리 아이 맞춤 제작 (2026-12-07) =====
  // 사진을 올리는 즉시 기기 안에서 분석해 미리 보여주고, 노을 언덕에 들어가면 그 결과로 아이를 조립
  let petPhotoUrl = '';
  let petPhotoAnalysis = null;
  let pendingCustomPlan = null;
  const lastPetPosForAnim = new T.Vector3();
  // ===== 사진과 똑같은 3D 아이 (AI 사진→3D 변환 + 자동 뼈대·걷기 동작, 2026-12-07) =====
  // 이용자별로 만들어진 GLB 주소가 있으면 그 아이로 등장. 지금은 ?photoPet=주소 (또는 sample-beagle) 로 미리보기 가능
  const PHOTO_PET_SAMPLES = { 'sample-beagle': 'assets/sunset/photo-pet-sample-beagle-v1.glb' };
  let photoPetUrl = (() => { try { const q = new URLSearchParams(location.search).get('photoPet'); if (!q) return ''; if (PHOTO_PET_SAMPLES[q]) return PHOTO_PET_SAMPLES[q]; return /^(assets\/|https:\/\/[\w.-]+\.(amazonaws\.com|cloudfront\.net)\/)[\w\/.%-]+\.glb$/i.test(q) ? q : ''; } catch { return ''; } })();
  function applyPhotoPet(url, yaw = 0) {
    new GLTFLoader().load(url, (g) => {
      const vis = myPet.grp.visible, pos = myPet.grp.position.clone(), rot = myPet.grp.quaternion.clone();
      root.remove(myPet.grp);
      myPet = buildPhotoPet(T, g, { targetHeight: 0.62, yaw, emotionalFace: myPet.emotionalFace, tears: myPet.tears || [] });
      myPet.grp.visible = vis; myPet.grp.position.copy(pos); myPet.grp.quaternion.copy(rot);
      lastPetPosForAnim.copy(pos);
      root.add(myPet.grp);
    }, undefined, (e) => console.warn('[sunset] photo pet load failed', e));
  }
  // (2026-12-31 대표) 자리 등록 때 도미니온 오브젝트가 만든 아이 3D 모습(pet-dobj.js)이 있으면 그 아이로. 아직 만드는 중이면 우선 지금 모습으로 들어가고 다 되면 바꿈
  let pet3dWait = null;
  async function useRegisteredPet(fallback) {
    let m = null; try { m = await (await import('./pet-dobj.js?v=20270101pd5')).myPetModel(petName); } catch (e) { console.warn('[sunset] pet3d', e); }
    if (m?.state === 'done') { applyPhotoPet(m.url, m.yaw ?? Math.PI / 2); notify?.('🐾 자리 등록 사진으로 만든 ' + (m.name || '우리 아이') + '의 3D 모습이에요'); return; }
    fallback();
    if (m?.state !== 'making') return;
    notify?.('🐾 ' + m.name + '의 3D 모습을 만들고 있어요. 다 되면 바로 바뀌어요');
    if (pet3dWait) window.removeEventListener('petstarway-pet3d', pet3dWait);
    pet3dWait = (e) => { if (e.detail?.id !== m.id || e.detail.state === 'making') return; window.removeEventListener('petstarway-pet3d', pet3dWait); pet3dWait = null; if (active && e.detail.state === 'done') void useRegisteredPet(() => {}); };
    window.addEventListener('petstarway-pet3d', pet3dWait);
  }
  const petPhotoPreview = setupDialog.querySelector('#slSunsetPetPhotoPreview');
  setupDialog.querySelector('#slSunsetPetPhotoInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (petPhotoUrl) URL.revokeObjectURL(petPhotoUrl);
    petPhotoUrl = URL.createObjectURL(f);
    petPhotoAnalysis = null;
    petPhotoPreview.style.display = 'flex';
    petPhotoPreview.querySelector('img').src = petPhotoUrl;
    petPhotoPreview.querySelector('span').textContent = '🔎 사진을 분석하고 있어요…';
    try {
      petPhotoAnalysis = await analyzePetPhoto(petPhotoUrl);
      const pt = setupDialog.querySelector('#slSunsetPetPrompt')?.value || '';
      const plan = resolvePetPlan(petPhotoAnalysis, { species: CUSTOM_PET_SPECIES.includes(selectedSpecies) ? selectedSpecies : 'maltese', text: pt });
      const d = describePlan(plan);
      const sw = [petPhotoAnalysis.css.base, petPhotoAnalysis.css.light, petPhotoAnalysis.css.secondary].filter(Boolean).map((c) => '<i style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:2px;vertical-align:-1px;background:' + c + '"></i>').join('');
      petPhotoPreview.querySelector('span').innerHTML = '✅ 분석 완료 ' + sw + ' · ' + d.pattern + ' · ' + d.ear;
    } catch (err) {
      console.warn('[sunset] pet photo analysis failed', err);
      petPhotoPreview.querySelector('span').textContent = '사진을 분석하지 못했어요. 선택한 아이 모습으로 만들게요.';
    }
  });
  function applyCustomPet(plan) {
    if (!CUSTOM_PET_TPL) { pendingCustomPlan = plan; return; }
    pendingCustomPlan = null;
    const vis = myPet.grp.visible, pos = myPet.grp.position.clone(), rot = myPet.grp.quaternion.clone();
    const emo = myPet.emotionalFace, tears = myPet.tears || [];
    root.remove(myPet.grp);
    myPet = buildCustomPet(T, CUSTOM_PET_TPL, plan, { scale: 1.0, furLayers: 14, emotionalFace: emo, tears });
    myPet.grp.visible = vis; myPet.grp.position.copy(pos); myPet.grp.quaternion.copy(rot);
    root.add(myPet.grp);
  }

  function rebuildMyPet(speciesId, customColors = null, photoUrl = '') {
    lastPetArgs = [speciesId, customColors, photoUrl];
    root.remove(myPet.grp);
    myPet = createPetMesh(T, speciesId, 1.0, customColors, photoUrl);
    myPet.grp.position.set(HILL_CENTER.x + 1.35, 0, HILL_CENTER.z - 1.5);
    if (myPet.petNameCanvas && myPet.petNameTex) {
      const ctx = myPet.petNameCanvas.getContext('2d');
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
      ctx.fillText(petName, 128, 33);
      myPet.petNameTex.needsUpdate = true;
    }
    root.add(myPet.grp);
  }

  function applyPhotoThemeToChatDialog(photoUrl, palette) {
    chatDialog.style.setProperty('--chat-bg', palette.bgCss);
    chatDialog.style.setProperty('--chat-accent', palette.accentCss);
    chatDialog.style.setProperty('--chat-border', palette.borderCss);
    chatDialog.querySelector('#slChatAvatarImg').src = photoUrl;
    chatDialog.querySelector('#slChatDialogTitle').textContent = `💬 ${petName}와의 AI 대화`;
  }

  function enterSunsetHill({ name = '우리 아이', species = 'maltese', duration = 300, prompt = '' } = {}) {
    petName = String(name || '우리 아이').trim().slice(0, 16) || '우리 아이';
    petPromptText = String(prompt || '').trim().slice(0, 160);
    const parsedPrompt = parsePetPrompt(petPromptText, species);
    petSpecies = PET_SPECIES_PRESETS[parsedPrompt.species] ? parsedPrompt.species : 'maltese';
    durationSec = Math.max(10, Number(duration) || 300);
    elapsedSec = 0;
    bridgeCompleted = false;
    choiceShown = false;
    farewellCutscene = false;
    farewellProgress = 0;
    farewellText = '';
    playBoostUntil = 0;
    petMoodUntil = 0;
    bridgeIntroDone = false;
    gateEntered = true;
    gatePromptShown = true;
    bridgeElapsedSec = 0;
    borderFarewellTriggered = false;
    emotionalUntil = 0;
    spawnedPhotoCount = 0;
    lastPhotoSpawnZ = HILL_CENTER.z + 13.5;
    farewellZoneNotified = false;
    story = pendingStory || loadStory(petName) || {}; pendingStory = null;
    story.visits = (story.visits || 0) + 1; story.lastVisit = new Date().toLocaleDateString('sv');
    saveStory(petName, story);
    reunited = false; favSeen = false; clipAStarted = false; petStarState = 0; letter = null; letterReady = null; clipA = null; clipB = null;
    memLines = memoryLines({ petName, who: who(), st: story }); memIdx = 0; nextMemAt = 0;
    fx.reset(); fx.setStars(story.visits, lastT);
    favThing.visible = !!story.favKind;
    if (story.favKind) buildFavThing(story.favKind, story.favText || FAV_KINDS[story.favKind].label);
    hud.querySelector('#slSunsetCallBtn').textContent = `📣 ${story.nickname || petName} 부르기`;
    if (story.visits > 1) setTimeout(() => active && notify?.(`✨ ${petName}의 하늘에 별이 하나 더 떴어요 · ${story.visits}번째 만남`), 9500);
    updateGateSign(petName);
    updatePhotoZoneSign(petName);
    updateFarewellZoneSign(petName);
    rainbowGate.visible = false;
    gateWallsGroup.visible = false;
    gateVortex.visible = false;
    preGateAvenueGroup.visible = false;
    avenueGroup.visible = true;

    const spec = PET_SPECIES_PRESETS[petSpecies] || PET_SPECIES_PRESETS.maltese;
    const heroPhotoUrl = customPhotoUrls[0] || spec.photo || DEFAULT_MEMORY_PHOTOS[0];
    rebuildMyPet(petSpecies, parsedPrompt.customColors, heroPhotoUrl);
    myPet.grp.visible = true;
    // 입장 직후: 반려동물이 저 멀리 무지개다리 위에서 보호자를 향해 뛰어 내려올 준비
    myPet.grp.position.set(BRIDGE_START.x, BRIDGE_START.y + 0.2, BRIDGE_START.z);
    for (const seg of bridgeSegs) { seg.grp.visible = false; seg.showT = -1; }
    introCamW = 0;
    for (const fr of friendActors) fr.grp.visible = false;
    for (const gf of galleryFrames) { gf.grp.visible = false; gf.appearT = -1; gf.inner?.scale.setScalar(1); gf.inner?.rotation.set(0, 0, 0); gf.inner?.position.set(0, 0, 0); if (gf.halo) gf.halo.visible = false; }
    applyPhotoThemeToChatDialog(heroPhotoUrl, {
      bgCss: '#281b32',
      accentCss: '#f3a683',
      borderCss: 'rgba(255,212,174,0.55)',
    });
    void extractPhotoPalette(heroPhotoUrl, spec.body, spec.ear).then((pal) => {
      if (!parsedPrompt.customColors) {
        if (!myPet.customPlan && !myPet.photoModel) { // 사진 맞춤 제작된 아이는 자체 털색 셰이더를 쓰므로 건드리지 않음
          if (myPet.bodyMat) myPet.bodyMat.color.setHex(pal.body);
          if (myPet.earMat) myPet.earMat.color.setHex(pal.ear);
        }
      }
      applyPhotoThemeToChatDialog(heroPhotoUrl, pal);
    });
    // 사진과 똑같이 만든 3D 아이가 있으면 그 아이로, 없으면 사진 분석으로 맞춤 조립한 아이로
    pendingCustomPlan = null;
    const custSrc = petPhotoUrl || '';
    const custom = () => { if (!(custSrc && petSpecies !== 'rabbit')) return;
      const species = CUSTOM_PET_SPECIES.includes(petSpecies) ? petSpecies : 'maltese';
      const go = (an) => {
        const plan = resolvePetPlan(an, { species, text: petPromptText });
        applyCustomPet(plan);
        const d = describePlan(plan);
        notify?.(`🐾 사진을 분석해 ${petName}의 모습(${d.pattern} · ${d.ear})으로 맞춤 제작했어요`);
      };
      if (petPhotoAnalysis) go(petPhotoAnalysis); else analyzePetPhoto(custSrc).then(go).catch((err) => console.warn('[sunset] custom pet', err));
    };
    if (photoPetUrl) applyPhotoPet(photoPetUrl);
    else void useRegisteredPet(custom);
    // 노을 언덕 입장 시 테마 곡이 노을 언덕 곡(assets/bgm/sunset-hill.mp3)으로 크로스페이드됨 (theme-bgm.js · body.is-sunset-hill)
    if (stopPianoSong) { stopPianoSong(); stopPianoSong = null; }
    void prefetchFarewellSong('');

    if (!active) {
      savedBackground = scene.background;
      savedFog = scene.fog;
    }
    active = true;
    root.visible = true;
    if (nightSkyGroup) nightSkyGroup.visible = false;
    { const mz = scene.getObjectByName('Continuous visual-only masato terrain'); if (mz) mz.visible = false; } // (gq2) 정원 모래 바닥(반지름 240m)이 언덕 둘레에 갈색 띠로 보여서 있는 동안 숨김
    scene.background = new T.Color('#c86878');
    scene.fog = new T.FogExp2('#d88078', 0.0055);
    document.body.classList.add('is-sunset-hill');
    duskApply(0);
    onModeChange(true);

    hud.hidden = false;
    hud.querySelector('#slSunsetFarewellBanner').hidden = true;
    hud.querySelector('#slSunsetActionBar').hidden = false;
    hud.querySelector('#slSunsetPetNameTag').textContent = `🐾 ${petName}`;
    hud.querySelector('#slSunsetPetNameTag').hidden = false;
    applySunsetLanguage();

    teleportTo?.({
      x: HILL_CENTER.x,
      z: HILL_CENTER.z + 13.5,
      look: { x: HILL_CENTER.x, y: 2.8, z: HILL_CENTER.z - 12 },
      message: shText('gateArriveToast', petName),
    });
  }

  function exitSunsetHill(msg = '✨ 별빛 숲으로 돌아왔어요.') {
    if (!active) return;
    active = false;
    farewellCutscene = false;
    if (stopPianoSong) { stopPianoSong(); stopPianoSong = null; }
    duskApply(0); fx.reset(); petStarState = 0; myPet.grp.visible = true;
    if (letterDialog.open) letterDialog.close();
    root.visible = false;
    if (nightSkyGroup) nightSkyGroup.visible = true;
    { const mz = scene.getObjectByName('Continuous visual-only masato terrain'); if (mz) mz.visible = true; }
    if (savedBackground !== null) scene.background = savedBackground;
    if (savedFog !== null) scene.fog = savedFog;
    document.body.classList.remove('is-sunset-hill');
    onModeChange(false);
    hud.hidden = true;
    if (choiceDialog.open) choiceDialog.close();
    if (completeDialog.open) completeDialog.close();
    teleportTo?.({
      x: 0,
      z: 18,
      look: { x: 0, y: 3, z: 0 },
      message: msg,
    });
  }

  gateConfirmDialog.querySelector('#slGateStayBtn').addEventListener('click', () => {
    gateConfirmDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });
  gateConfirmDialog.querySelector('#slGateConfirmBtn').addEventListener('click', () => {
    gateConfirmDialog.close();
    gateEntered = true;
    rainbowGate.visible = false;
    gateWallsGroup.visible = false;
    gateVortex.visible = false;
    preGateAvenueGroup.visible = false;
    avenueGroup.visible = true;
    myPet.grp.visible = true;
    bridgeElapsedSec = 0;

    teleportTo?.({
      x: HILL_CENTER.x,
      z: HILL_CENTER.z + 13.5,
      look: { x: HILL_CENTER.x, y: 2.8, z: HILL_CENTER.z - 12 },
      message: shText('gateArriveToast', petName),
    });
  });

  setupDialog.querySelector('#slSunsetEnterBtn').addEventListener('click', () => {
    const nm = setupDialog.querySelector('#slSunsetPetName').value;
    const pt = setupDialog.querySelector('#slSunsetPetPrompt')?.value || '';
    const q = (s) => setupDialog.querySelector(s), prev = loadStory(String(nm || '').trim() || '우리 아이') || {};
    pendingStory = { ...prev, callName: q('[data-call].is-selected')?.dataset.call || '', nickname: q('#slSunsetNick').value.trim().slice(0, 16), favKind: q('[data-fav].is-selected')?.dataset.fav || '', favText: q('#slSunsetFavText').value.trim().slice(0, 24), unsaid: q('#slSunsetUnsaid').value.trim().slice(0, 120), firstDate: firstPhotoDate || prev.firstDate || '' };
    setupDialog.close();
    enterSunsetHill({ name: nm, species: selectedSpecies, duration: selectedDuration, prompt: pt });
  });

  hud.querySelector('#slSunsetExitBtn').addEventListener('click', () => {
    exitSunsetHill(shText('exitToast'));
  });

  hud.querySelector('#slSunsetPlayBtn').addEventListener('click', () => {
    playBoostUntil = performance.now() + 6000;
    spawnHeartBurst(myPet.grp.position, 6);
    notify?.(`🐾 ${josa(petName, '이/가')} 노을빛 풀밭 위를 신나게 뛰어놀아요!`);
  });

  hud.querySelector('#slSunsetCallBtn').addEventListener('click', () => {
    showUserBubble(`${callOut(story.nickname || petName)}!`, 3500);
    petMoodUntil = performance.now() + 5000;
    spawnHeartBurst(myPet.grp.position, 10);
    const lines = ['주인님! 불렀어? 나 여기 있어!', '그 이름 들으면 나 아직도 꼬리부터 흔들려.', '주인님이 부르는 소리, 제일 좋아.'];
    setTimeout(() => { if (active) showPetBubble(lines[Math.floor(Math.random() * lines.length)], 6000); }, 700);
  });

  hud.querySelector('#slSunsetPetBtn').addEventListener('click', () => {
    petMoodUntil = performance.now() + 5000;
    spawnHeartBurst(myPet.grp.position, 10);
    notify?.(`🤍 ${josa(petName, '을/를')} 따뜻하게 쓰다듬어 주었어요. 기분 좋게 꼬리를 흔드네요.`);
  });

  function captureSunsetMemoryCard(caption) {
    try {
      renderNow?.();
      const cv = document.createElement('canvas');
      cv.width = 1080;
      cv.height = 1080;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#24182b';
      ctx.fillRect(0, 0, 1080, 1080);

      if (canvas && canvas.width > 0) {
        const sRatio = canvas.width / canvas.height;
        const dw = 1000;
        const dh = 740;
        let sx = 0, sy = 0, sw = canvas.width, sh = canvas.height;
        if (sRatio > dw / dh) {
          sw = canvas.height * (dw / dh);
          sx = (canvas.width - sw) / 2;
        } else {
          sh = canvas.width / (dw / dh);
          sy = (canvas.height - sh) / 2;
        }
        ctx.drawImage(canvas, sx, sy, sw, sh, 40, 40, dw, dh);
      }

      const g = ctx.createLinearGradient(0, 720, 0, 1080);
      g.addColorStop(0, 'rgba(36,24,43,0)');
      g.addColorStop(0.28, 'rgba(36,24,43,0.94)');
      g.addColorStop(1, '#24182b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 720, 1080, 360);

      ctx.fillStyle = '#ffd599';
      ctx.font = 'bold 34px Pretendard, sans-serif';
      ctx.fillText(`🌅 PetStarWay 노을 언덕 · ${petName}`, 64, 860);
      ctx.fillStyle = '#fff5ee';
      ctx.font = '28px Pretendard, sans-serif';
      ctx.fillText(caption || `${petName}와(과) 함께한 따뜻한 노을빛 기억`, 64, 924);
      ctx.fillStyle = '#c8b6d4';
      ctx.font = '22px Pretendard, sans-serif';
      ctx.fillText(new Date().toLocaleDateString('ko-KR'), 64, 984);

      const url = cv.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `petstarway-sunset-${petName}.png`;
      a.click();
      notify?.('📸 노을 언덕 SNS 공유 카드 이미지를 저장했어요!');
    } catch {
      notify?.('📸 추억 카드를 저장했어요!');
    }
  }

  // ===== 노을 언덕 카메라 뷰파인더 오버레이 (#slSunsetCamOverlay) =====
  const camOverlay = document.createElement('div');
  camOverlay.id = 'slSunsetCamOverlay';
  camOverlay.className = 'sl-sunset-cam-overlay';
  camOverlay.hidden = true;
  camOverlay.innerHTML = `
    <div class="sl-sunset-cam-frame" aria-hidden="true"></div>
    <div class="sl-sunset-cam-top">
      <span class="sl-sunset-cam-badge">📷 노을 언덕 카메라 · 화면을 움직여 구도를 맞춘 뒤 셔터를 눌러보세요</span>
    </div>
    <div class="sl-sunset-cam-bar">
      <button type="button" class="sl-sunset-cam-shutter" id="slSunsetCamShutter">📸 찰칵! 촬영 및 저장</button>
      <button type="button" class="sl-sunset-cam-close" id="slSunsetCamClose">✕ 닫기</button>
    </div>
  `;
  document.body.append(camOverlay);

  const camFlash = document.createElement('div');
  camFlash.className = 'sl-sunset-cam-flash';
  document.body.append(camFlash);

  function openSunsetCamera() {
    hud.hidden = true;
    camOverlay.hidden = false;
  }
  function closeSunsetCamera() {
    camOverlay.hidden = true;
    if (active) hud.hidden = false;
  }

  camOverlay.querySelector('#slSunsetCamClose').addEventListener('click', closeSunsetCamera);
  camOverlay.querySelector('#slSunsetCamShutter').addEventListener('click', () => {
    camOverlay.hidden = true;
    camFlash.classList.add('is-flashing');
    setTimeout(() => camFlash.classList.remove('is-flashing'), 180);
    captureSunsetMemoryCard(`노을 언덕에서 ${petName}와(과) 함께한 포근한 시간`);
    if (active) hud.hidden = false;
  });

  hud.querySelector('#slSunsetSnapBtn').addEventListener('click', () => {
    openSunsetCamera();
  });

  // ===== 4-B. Gemini AI 반려동물 대화 + 3D 말풍선 =====
  const userBubbleEl = hud.querySelector('#slSunsetUserBubble');
  const petBubbleEl = hud.querySelector('#slSunsetPetBubble');
  const chatInputEl = hud.querySelector('#slSunsetChatInput');
  const chatFormEl = hud.querySelector('#slSunsetChatForm');
  let userBubbleUntil = 0;
  let petBubbleUntil = 0;
  const chatHistory = [];
  const projVec = new T.Vector3();

  function showUserBubble(msg, ms = 5500) {
    userBubbleEl.textContent = msg;
    userBubbleEl.hidden = false;
    userBubbleUntil = performance.now() + ms;
  }

  function showPetBubble(msg, ms = 8500) {
    petBubbleEl.textContent = `🐾 ${petName}: ${W(msg)}`;
    petBubbleEl.hidden = false;
    petBubbleUntil = performance.now() + ms;
  }

  function fallbackPetReply(q) {
    if (/배고|간식|밥|먹고|츄르|고구마|사료|고기/i.test(q) && story.favKind === 'snack' && story.favText) return `${story.favText}! 그거 생각만 해도 꼬리가 먼저 흔들려 🦴`;
    if (/놀|장난감|공|인형|산책/i.test(q) && story.favText) return `${story.favText}, 여기에도 있어! 주인님이랑 또 하고 싶었어 🐾`;
    if (/배고|간식|밥|먹고|츄르|고구마|사료|고기/i.test(q)) {
      return '헤헤, 주인님이 챙겨주던 간식 냄새가 여기서도 나는 것 같아! 난 배부르고 행복해 🐾';
    }
    if (/아프|괜찮|건강|다리|숨/i.test(q)) {
      return '여긴 노을이 따뜻해서 하나도 안 아파! 이제 맘껏 뛰어놀 수 있으니까 걱정 마 🤍';
    }
    if (/기분|어때|행복|좋아|즐거/i.test(q)) {
      return '주인님이랑 노을 언덕에서 같이 있으니까 세상에서 제일 기분 좋아! 꼬리가 멈추질 않아 ✨';
    }
    if (/친구|무지개|행성|혼자|외롭/i.test(q)) {
      return '저기 무지개다리에서 친구들이 마중 나와서 하나도 안 외로워! 금방 친해졌어 🌈';
    }
    if (/보고\s*싶|사랑|미안|고마|그리/i.test(q)) {
      return '나도 주인님이 제일 보고 싶고 사랑해! 함께해 줘서 정말 고마웠어 💛';
    }
    return `${josa(petName, '은/는')} 주인님 목소리 들으니까 마음이 너무 따뜻해져! 오늘 나랑 여기서 실컷 놀자 🐾`;
  }

  const chatLogEl = chatDialog.querySelector('#slChatDialogLog');
  const chatDialogFormEl = chatDialog.querySelector('#slChatDialogForm');
  const chatDialogInputEl = chatDialog.querySelector('#slChatDialogInput');

  function appendChatLogRow(role, text) {
    const row = document.createElement('div');
    row.className = `sl-sunset-msg-row ${role === 'user' ? 'is-user' : 'is-pet'}`;
    const bubble = document.createElement('div');
    bubble.className = 'sl-sunset-msg-bubble';
    bubble.textContent = role === 'pet' ? W(text) : text;
    if (role === 'pet') {
      const av = document.createElement('img');
      av.className = 'sl-sunset-msg-avatar';
      av.src = chatDialog.querySelector('#slChatAvatarImg').src || DEFAULT_MEMORY_PHOTOS[0];
      av.alt = petName;
      row.append(av, bubble);
    } else {
      row.append(bubble);
    }
    chatLogEl.append(row);
    chatLogEl.scrollTop = chatLogEl.scrollHeight;
  }

  hud.querySelector('#slSunsetOpenChatBtn').addEventListener('click', () => {
    if (!chatLogEl.children.length) {
      appendChatLogRow('pet', `주인님! ${petName} 여기 노을 언덕에서 기다리고 있었어요. 편하게 말 걸어줘요 🐾`);
    }
    chatDialog.showModal();
    chatDialogInputEl.focus();
  });
  chatDialog.querySelector('#slChatDialogClose').addEventListener('click', () => {
    chatDialog.close();
    canvas?.focus?.({ preventScroll: true });
  });
  chatDialogFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatDialogInputEl.value.trim();
    if (!val) return;
    chatDialogInputEl.value = '';
    void askPetGemini(val);
  });

  async function askPetGemini(rawText) {
    const q = String(rawText || '').trim();
    if (!q) return;
    appendChatLogRow('user', q);
    showUserBubble(q, 6500);
    showPetBubble('생각 중… 💭', 10000);
    chatHistory.push({ role: 'user', text: q });
    const geminiApiKey = (() => {
      try {
        return localStorage.getItem('petstarway_gemini_api_key_v1') || '';
      } catch {
        return '';
      }
    })();

    let reply = '';
    try {
      const resp = await fetch('/__localdb/ai/pet-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          petName,
          petSpecies: PET_SPECIES_PRESETS[petSpecies]?.label || '강아지',
          history: chatHistory.slice(-6),
          callName: who(), nickname: story.nickname || '', favorite: story.favText || '',
          geminiApiKey,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.reply) reply = data.reply;
      }
    } catch {
      // 정적 호스팅(GitHub Pages) fallback
    }

    if (!reply && geminiApiKey) {
      try {
        const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiApiKey },
          body: JSON.stringify({
            model: 'gemini-3.5-flash-lite',
            store: false,
            system_instruction: `You are ${petName}, the user's beloved pet on Sunset Hill in PetStarWay. Call the user "${who()}".${story.nickname ? ` The user called you "${story.nickname}".` : ''}${story.favText ? ` Your favorite thing was "${story.favText}".` : ''} Reply warmly in Korean (1~2 sentences, <=80 chars) directly answering the user's question.`,
            input: [{ type: 'user_input', content: [{ type: 'text', text: q }] }],
          }),
        });
        if (resp.ok) {
          const p = await resp.json();
          reply = (p?.output_text || '').trim().slice(0, 120);
        }
      } catch {
        reply = '';
      }
    }

    if (!reply) reply = fallbackPetReply(q);
    chatHistory.push({ role: 'pet', text: reply });
    appendChatLogRow('pet', reply);
    showPetBubble(reply, 9000);
    petMoodUntil = performance.now() + 4500;
    spawnHeartBurst(myPet.grp.position, 6);
  }

  chatFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInputEl.value.trim();
    if (!val) return;
    chatInputEl.value = '';
    canvas?.focus?.({ preventScroll: true });
    void askPetGemini(val);
  });

  hud.querySelector('#slSunsetChatChips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-q]');
    if (!chip) return;
    canvas?.focus?.({ preventScroll: true });
    void askPetGemini(chip.dataset.q);
  });

  // 무지개다리 도착 선택 모달 이벤트
  choiceDialog.querySelector('#slSunsetReturnTodayBtn').addEventListener('click', () => {
    choiceDialog.close();
    exitSunsetHill(`🌙 오늘은 ${petName}와(과) 여기까지. 언제든 노을 언덕에서 다시 만날 수 있어요.`);
  });

  choiceDialog.querySelector('#slSunsetOpenFarewellBtn').addEventListener('click', () => {
    choiceDialog.querySelector('#slSunsetChoiceStage').hidden = true;
    choiceDialog.querySelector('#slSunsetFarewellStage').hidden = false;
    const inp = choiceDialog.querySelector('#slSunsetFarewellInput');
    if (!inp.value.trim()) inp.value = FAREWELL_PRESETS[0];
    inp.focus();
  });

  choiceDialog.querySelector('#slSunsetBackChoiceBtn').addEventListener('click', () => {
    choiceDialog.querySelector('#slSunsetFarewellStage').hidden = true;
    choiceDialog.querySelector('#slSunsetChoiceStage').hidden = false;
  });

  choiceDialog.querySelector('#slSunsetConfirmFarewellBtn').addEventListener('click', async () => {
    const raw = choiceDialog.querySelector('#slSunsetFarewellInput').value.trim();
    farewellText = raw || FAREWELL_PRESETS[0];
    choiceDialog.close();
    letterReady = writeLetter(); // 배웅 장면이 도는 동안 답장을 미리 씀

    await prefetchFarewellSong(farewellText);

    // 배웅 모노드라마 컷신 (노을 언덕 곡 유지)
    farewellCutscene = true;
    farewellProgress = 0;
    petStarState = 0;
    void recordCanvas(canvas, 7200).then((b) => { clipB = b; }); // 15초 영상용: 친구들과 다리를 건너는 장면
    hud.querySelector('#slSunsetActionBar').hidden = true;
    const banner = hud.querySelector('#slSunsetFarewellBanner');
    banner.hidden = false;
    hud.querySelector('#slSunsetFarewellQuote').textContent = `💌 "${farewellText}"`;
    hud.querySelector('#slSunsetMonologueBar').hidden = false;
    hud.querySelector('#slSunsetSongTitle').textContent = activeSongData.songTitle;
    spawnHeartBurst(myPet.grp.position, 14);
    notify?.(`🌈 ${josa(petName, '이/가')} 추억 사진들과 맞춤 노래를 따라 반려동물 행성으로 출발해요.`);
  });

  completeDialog.querySelector('#slSunsetSaveCardBtn').addEventListener('click', () => {
    enterCardCameraMode();
  });

  // 답장 편지: 이야기로 쓴 편지가 기본. Gemini 키가 있는 기기(개발 · 시험)에서는 AI 가 같은 이야기로 다시 씀
  async function writeLetter() {
    const base = composeLetter({ petName, who: who(), st: story, farewell: farewellText, species: petSpecies });
    const key = (() => { try { return localStorage.getItem('petstarway_gemini_api_key_v1') || ''; } catch { return ''; } })();
    if (!key) return base;
    try {
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 9000);
      const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          model: 'gemini-3.5-flash-lite', store: false,
          system_instruction: `You are ${petName}, a pet who crossed the rainbow bridge, writing a short handwritten reply letter in Korean to "${who()}". Warm, plain, no emojis, 5~7 short paragraphs separated by blank lines, under 600 chars. Do not include a greeting line or signature.`,
          input: [{ type: 'user_input', content: [{ type: 'text', text: JSON.stringify({ farewell: farewellText, nickname: story.nickname, favorite: story.favText, unsaid: story.unsaid, firstMet: story.firstDate }) }] }],
        }),
      });
      clearTimeout(timer);
      const paras = resp.ok ? String((await resp.json())?.output_text || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) : [];
      if (paras.length >= 3 && paras.join('').length > 80) return { ...base, paras: paras.slice(0, 8) };
    } catch { /* 이야기 편지로 */ }
    return base;
  }
  function openLetter() {
    letterDialog.querySelector('#slLetterTo').textContent = letter.to;
    letterDialog.querySelector('#slLetterBody').replaceChildren(...letter.paras.map((p, i) => { const el = document.createElement('p'); el.textContent = p; el.style.setProperty('--i', i); return el; }));
    letterDialog.querySelector('#slLetterFrom').textContent = letter.from;
    letterDialog.querySelector('#slLetterFrom').style.setProperty('--i', letter.paras.length);
    letterDialog.showModal();
    // (2027-01-02) 휴대폰은 종이가 짧아 뒤 줄 · 서명이 보이지 않은 채 나타났음: 새 줄이 나타날 때마다 종이를 그 줄까지 내림(직접 올려 보는 중이면 안 내림)
    const paper = letterDialog.querySelector('#slSunsetLetterPaper'); paper.scrollTop = 0; let lastTop = 0;
    paper.onanimationstart = (ev) => { if (paper.scrollTop + 4 < lastTop) return; const el = ev.target; const want = el.offsetTop + el.offsetHeight + 24 - paper.clientHeight; if (want > paper.scrollTop) paper.scrollTo({ top: want, behavior: 'smooth' }); lastTop = Math.max(lastTop, want); };
  }
  letterDialog.querySelector('#slLetterSaveBtn').addEventListener('click', async () => {
    const png = await letterPng(letter);
    if (png) await shareOrSave(png, `petstarway-${petName}-letter.png`, letter.to);
  });
  letterDialog.querySelector('#slLetterPrintBtn').addEventListener('click', () => {
    document.body.classList.add('sl-print-letter');
    const off = () => { document.body.classList.remove('sl-print-letter'); window.removeEventListener('afterprint', off); };
    window.addEventListener('afterprint', off);
    window.print();
  });
  letterDialog.querySelector('#slLetterNextBtn').addEventListener('click', () => {
    letterDialog.close();
    completeDialog.showModal();
  });
  completeDialog.querySelector('#slSunsetClipBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (btn.disabled) return;
    if (!clipA && !clipB) { notify?.('이 기기에서는 영상을 만들 수 없어요. 기념 카드로 저장해 주세요.'); return; }
    const label = btn.textContent; btn.disabled = true;
    const line = letter?.paras?.[letter.paras.length - 2] || farewellText;
    const blob = await storyClip({ clips: [clipA, clipB], title: `노을 언덕 · ${petName}`, line, onProgress: (k) => { btn.textContent = `🎬 영상 만드는 중 ${Math.round(k * 15)}초 / 15초`; } }).catch(() => null);
    btn.textContent = label; btn.disabled = false;
    if (blob) await shareOrSave(blob, `petstarway-${petName}-sunset.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, `${josa(petName, '과/와')} 노을 언덕에서`);
    else notify?.('영상을 만들지 못했어요. 기념 카드로 저장해 주세요.');
  });
  completeDialog.querySelector('#slSunsetInviteBtn').addEventListener('click', async () => {
    const url = `${location.origin}${location.pathname}?sunsetPet=${encodeURIComponent(petName)}`;
    const text = `${josa(petName, '을/를')} 노을 언덕에서 같이 만나요`;
    try { if (navigator.share) { await navigator.share({ title: 'PetStarWay 노을 언덕', text, url }); return; } } catch (err) { if (err?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); notify?.('👨‍👩‍👧 초대 링크를 복사했어요. 가족에게 보내 주세요.'); } catch { notify?.(url); }
  });

  // 3-G. 배웅 기념 카드 직접 촬영 카메라 뷰파인더 오버레이
  const cameraOverlay = document.createElement('div');
  cameraOverlay.id = 'slCameraOverlay';
  cameraOverlay.className = 'sl-camera-overlay';
  cameraOverlay.hidden = true;
  cameraOverlay.innerHTML = `
    <div class="sl-cam-frame" aria-hidden="true">
      <span class="sl-cam-corner tl"></span>
      <span class="sl-cam-corner tr"></span>
      <span class="sl-cam-corner bl"></span>
      <span class="sl-cam-corner br"></span>
    </div>
    <div class="sl-cam-top-pill">📷 화면을 드래그해 원하는 구도로 맞춘 뒤 셔터를 눌러 촬영하세요</div>
    <div class="sl-cam-controls">
      <button type="button" class="sl-cam-cancel" id="slCamCancelBtn">✕ 돌아가기</button>
      <button type="button" class="sl-cam-shutter" id="slCamShutterBtn" aria-label="기념 카드 촬영"><span>📸 촬영</span></button>
    </div>
    <div class="sl-cam-flash" id="slCamFlash" aria-hidden="true"></div>
  `;
  document.body.append(cameraOverlay);

  function enterCardCameraMode() {
    completeDialog.close();
    hud.hidden = true;
    cameraOverlay.hidden = false;
  }

  function exitCardCameraMode({ reopenModal = true } = {}) {
    cameraOverlay.hidden = true;
    if (active) hud.hidden = false;
    if (reopenModal && active) completeDialog.showModal();
  }

  cameraOverlay.querySelector('#slCamCancelBtn').addEventListener('click', () => {
    exitCardCameraMode({ reopenModal: true });
  });

  cameraOverlay.querySelector('#slCamShutterBtn').addEventListener('click', () => {
    const flash = cameraOverlay.querySelector('#slCamFlash');
    flash.classList.add('is-flashing');
    captureSunsetMemoryCard(`"${farewellText}"`);
    setTimeout(() => {
      flash.classList.remove('is-flashing');
      exitCardCameraMode({ reopenModal: true });
    }, 280);
  });

  completeDialog.querySelector('#slSunsetFinishBtn').addEventListener('click', () => {
    completeDialog.close();
    exitSunsetHill(`✨ ${josa(petName, '을/를')} 따뜻하게 배웅하고 별빛 숲으로 돌아왔어요.`);
  });

  // ===== 5. 프레임 업데이트 =====
  let lastGateHoloDrawAt = -999;
  function update(dt, now) {
    if (!active) return;
    const t = now * 0.001;
    lastT = t;
    fx.update(dt, t);
    if (favThing.visible) favThing.rotation.y += dt * 0.5;

    // 1) 반려동물 행성 및 로비 천국의 문 스타일 무지개빛 포탈 베일 애니메이션 (15fps 쓰로틀로 GPU 업로드 75% 절감)
    planetBody.rotation.y += dt * 0.14;
    if (petPlanetSpin) petPlanetSpin.rotation.y = Math.sin(t * 0.12) * 0.16; // 참고 이미지 구도(앞쪽 뼈다귀·털실 섬)가 유지되도록 아주 살짝만 흔들림
    if (petPlanetOrbit) petPlanetOrbit.rotation.y = t * 0.06; // 장난감 고리가 천천히 돎
    if (petPlanetFloat) petPlanetFloat.position.y = Math.sin(t * 0.8) * 0.25;
    if (planetAuraUpdate) planetAuraUpdate(t); // 새 행성 + 무지개 링 둥실
    planetClouds.rotation.y += dt * 0.035;
    planetRing.rotation.z = Math.sin(t * 0.35) * 0.06;
    if (!gateEntered && now - lastGateHoloDrawAt >= 66) {
      lastGateHoloDrawAt = now;
      drawRainbowPortalVeil(t);
      vortexTex.needsUpdate = true;
    }
    for (const sp of gateSparkles) {
      sp.mesh.rotation.y += dt * 2.2;
      sp.mesh.rotation.z += dt * 1.4;
      const pulse = 0.65 + 0.55 * Math.sin(t * 3.4 + sp.phase);
      sp.mesh.scale.setScalar(pulse);
      sp.mesh.position.y = sp.by + Math.sin(t * 1.8 + sp.phase) * 0.06;
      sp.mesh.material.opacity = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.8 + sp.phase));
    }

    // 2) 스폰 지점 무지개 문 접근 시 '이동하시겠습니까?' 확인 모달 -> 확인 시 워프 후 5.5초 무지개다리·반려동물 뛰어오기!
    if (!farewellCutscene) {
      const playerX = visitor?.g?.position?.x ?? HILL_CENTER.x;
      const playerZ = visitor?.g?.position?.z ?? HILL_CENTER.z + 3.8;
      // 무지개 문이 아닌 좌·우 무지개 벽으로는 통과 불가 (가운데 문으로만 입장)
      if (!gateEntered && playerZ < GATE_Z + 0.85 && Math.abs(playerX - HILL_CENTER.x) > 1.45) {
        teleportTo?.({
          x: Math.max(HILL_CENTER.x - 1.2, Math.min(HILL_CENTER.x + 1.2, playerX)),
          z: GATE_Z + 1.6,
          look: { x: HILL_CENTER.x, y: 2.4, z: GATE_Z },
          message: `🌈 가운데 "${petName} 만나러 가는 문"으로만 들어갈 수 있어요!`,
        });
      }
      if (!gateEntered && !gatePromptShown && Math.hypot(playerX - HILL_CENTER.x, playerZ - GATE_Z) < 1.95) {
        gatePromptShown = true;
        const lastCh = petName.charCodeAt(petName.length - 1);
        const objParticle = lastCh >= 0xac00 && lastCh <= 0xd7a3 && (lastCh - 0xac00) % 28 !== 0 ? '을' : '를';
        gateConfirmDialog.querySelector('#slGateConfirmTitle').textContent = `🌈 ${petName} 만나러 가는 문`;
        gateConfirmDialog.querySelector('#slGateConfirmDesc').textContent =
          `${petName}${objParticle} 만나러 가시겠습니까? 확인을 누르면 무지개 소용돌이 너머 천국 마당으로 이동해요.`;
        if (!gateConfirmDialog.open) gateConfirmDialog.showModal();
      }
      if (gateEntered) {
        bridgeElapsedSec += dt;
      }

      elapsedSec = Math.min(durationSec, elapsedSec + dt);
      const bridgePct = gateEntered ? Math.min(1, bridgeElapsedSec / BRIDGE_INTRO_SEC) : 0;
      const rem = Math.max(0, Math.ceil(durationSec - elapsedSec));
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');

      hud.querySelector('#slSunsetTimerText').textContent = shText('timer', mm, ss);
      hud.querySelector('#slSunsetProgress').value = Math.round(bridgePct * 100);
      hud.querySelector('#slSunsetProgressLabel').textContent = !gateEntered
        ? shText('gateHint', petName)
        : bridgePct >= 1
          ? shText('bridgeDone')
          : shText('bridgeProgress', Math.round(bridgePct * 100));

      // 무지개다리: 행성 쪽부터 한 칸씩 하늘에서 사뿐히 내려앉으며 펼쳐짐 (2026-12-07)
      for (const seg of bridgeSegs) {
        const on = bridgePct >= seg.threshold;
        if (on && seg.showT < 0) seg.showT = t;
        if (!on) seg.showT = -1;
        seg.grp.visible = on;
        if (!on) continue;
        const k = Math.min(1, (t - seg.showT) / 0.75);
        const e = 1 - Math.pow(1 - k, 3);
        const drop = (1 - e) * 2.6;
        seg.grp.position.set(seg.basePos.x, seg.basePos.y + drop, seg.basePos.z);
        seg.grp.scale.set(0.25 + 0.75 * e, 1, 0.6 + 0.4 * e);
        for (const it of seg.mats) it.m.opacity = it.op * Math.min(1, k * 1.6);
        if (k < 1 && seg.sparkled !== seg.showT && Math.random() < 0.35) { seg.sparkled = seg.showT; spawnHeartBurst(seg.basePos, 2); }
      }
      if (gateEntered && bridgePct >= 1 && !bridgeIntroDone) {
        bridgeIntroDone = true;
        spawnHeartBurst(myPet.grp.position, 12); // 다리 끝에 도착 → 보호자에게 반가움의 하트
        // (2027-01-01) 보호자가 별명을 부르고, 아이가 그 소리에 달려옴
        showUserBubble(`${callOut(story.nickname || petName)}!`, 4000);
        const walkInvite = story.nickname || story.callName ? `${who()}! 나 여기 있어. 그 이름 불러 줄 줄 알았어 🐾` : shText('walkInvite');
        setTimeout(() => { if (active) { showPetBubble(walkInvite, 7000); appendChatLogRow('pet', walkInvite); } }, 900);
        notify?.(W(shText('walkInviteToast', petName)));
      }

      // 친구들도 다리 끝부분을 따라 마중 나와 기다림
      friendActors.forEach((fr, idx) => {
        const ft = Math.max(0.05, Math.min(0.92, bridgePct * 0.92 - idx * 0.04));
        fr.grp.visible = gateEntered && bridgePct > idx * 0.04;
        if (!fr.grp.visible) return;
        const pos = bridgePointAt(T, ft);
        const hop = Math.abs(Math.sin(t * 7.5 + fr.phase)) * 0.16;
        fr.grp.position.set(pos.x + fr.lane, pos.y + 0.08 + hop, pos.z);
        fr.grp.lookAt(BRIDGE_END.x + fr.lane, BRIDGE_END.y, BRIDGE_END.z + 4);
        fr.tailPivot.rotation.y = Math.sin(t * 14 + fr.phase) * 0.45;
        fr.legs.forEach((lg, li) => {
          lg.rotation.x = Math.sin(t * 10 + li * Math.PI * 0.5 + fr.phase) * 0.4;
        });
      });

      // 보호자가 '여기를 지나가면 사진이 나옵니다' 안내판을 지난 뒤부터, 마지막 인사 구간 전까지 칸 간격을 맞춰 사진 생성
      const totalPhotos = galleryFrames.length;
      const batchCount = totalPhotos >= 7 ? 2 : 1;
      const photoRows = Math.max(1, Math.ceil(totalPhotos / batchCount));
      const photoStepGap = Math.min(3.0, Math.max(1.15, 11.4 / photoRows));
      const photoZoneEntryZ = HILL_CENTER.z + 9.0;
      // 액자는 보호자 위치를 따라오지 않고 산책로 양쪽 제자리에 고정 — 가까이 다가오면 그 자리에서 순서대로 펼쳐짐 (2026-12-07)
      if (bridgeIntroDone && playerZ <= photoZoneEntryZ) {
        while (spawnedPhotoCount < totalPhotos) {
          const gf = galleryFrames[spawnedPhotoCount];
          if (!gf || playerZ > gf.grp.position.z + 6.5) break;
          gf.grp.visible = true;
          gf.appearT = t + (spawnedPhotoCount % 2) * 0.15;
          gf.burstDone = false;
          gf.inner?.scale.setScalar(0.001);
          spawnedPhotoCount++;
        }
      }
      if (bridgeIntroDone && playerZ <= HILL_CENTER.z - 3.5 && !farewellZoneNotified) {
        farewellZoneNotified = true;
        const gw = particleGwaWa((petName || '우리 아이').trim());
        setToast(`🌈 길 끝에 무지개다리가 보여요. ${(petName || '우리 아이').trim()}${gw} 천천히 걸어가도 괜찮아요.`, 7500);
      }
      for (let i = 0; i < spawnedPhotoCount; i++) {
        const gf = galleryFrames[i];
        if (gf?.grp?.visible) {
          gf.grp.position.y = gf.baseY + Math.sin(t * 1.5 + i) * 0.06;
        }
      }

      // 무지개다리 입구(z <= -251.2)에 도착 시: 감동 눈물+웃음 인사 및 선택 모달 오픈
      if (bridgeIntroDone && playerZ <= -251.2 && !borderFarewellTriggered) {
        borderFarewellTriggered = true;
        emotionalUntil = now + 20000;
        const farewellLine = W('주인님, 여기까지 같이 걸어 줘서 고마워. 나는 이 다리 건너에서 잘 지낼게.'); // (2027-01-01 '덜어내기') 직접적인 이별 문구 대신 담담하게
        showPetBubble(farewellLine, 12000);
        appendChatLogRow('pet', farewellLine);
        spawnHeartBurst(myPet.grp.position, 14);
        notify?.(`🌈 ${petName}: "${farewellLine}"`);
        setTimeout(() => {
          if (active && !choiceDialog.open && !farewellCutscene) {
            choiceShown = true;
            choiceDialog.querySelector('#slChoiceHeading').textContent = `🌈 무지개다리 입구에 도착했어요`;
            choiceDialog.querySelector('#slChoiceSub').textContent = `${josa(petName, '이/가')} 꼬리를 흔들며 ${josa(who(), '을/를')} 바라보고 있어요. 천천히 골라도 괜찮아요.`;
            choiceDialog.querySelector('#slSunsetChoiceStage').hidden = false;
            choiceDialog.querySelector('#slSunsetFarewellStage').hidden = true;
            choiceDialog.showModal();
          }
        }, 2800);
      }

      if (rem === 0 && !choiceShown && !borderFarewellTriggered) {
        bridgeCompleted = true;
        choiceShown = true;
        choiceDialog.querySelector('#slChoiceHeading').textContent = `🌈 무지개다리가 노을 언덕에 닿았어요`;
        choiceDialog.querySelector('#slChoiceSub').textContent = `반려동물 행성에서 친구들이 ${josa(petName, '을/를')} 마중 나와 꼬리를 흔들며 기다리고 있어요. 오늘 어떤 선택을 할까요?`;
        choiceDialog.querySelector('#slSunsetChoiceStage').hidden = false;
        choiceDialog.querySelector('#slSunsetFarewellStage').hidden = true;
        choiceDialog.showModal();
      }
    }

    // 추억 액자 등장 모션: 빛이 먼저 번지고 → 액자가 빙그르 펼쳐지며 떠오름 (2026-12-07)
    for (const gf of galleryFrames) {
      if (!gf.inner || gf.appearT < 0) continue;
      const k = Math.max(0, Math.min(1, (t - gf.appearT) / 1.1));
      if (k >= 1) { gf.inner.scale.setScalar(1); gf.inner.rotation.set(0, 0, 0); gf.inner.position.set(0, 0, 0); if (gf.halo) gf.halo.visible = false; gf.appearT = -1; continue; }
      const c1 = 1.70158, c3 = c1 + 1;
      const back = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); // easeOutBack
      const sc = Math.max(0.001, back);
      gf.inner.scale.set(sc, sc, 1);
      gf.inner.rotation.y = (1 - Math.min(1, k * 1.25)) * Math.PI * 0.55 * -gf.side;
      gf.inner.position.y = (1 - (1 - Math.pow(1 - k, 3))) * -0.55;
      if (gf.halo) {
        gf.halo.visible = true;
        const hk = Math.min(1, k * 2.2);
        gf.halo.scale.setScalar(0.4 + hk * 0.9);
        gf.halo.material.opacity = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.8;
      }
      if (k > 0 && !gf.burstDone) { gf.burstDone = true; spawnHeartBurst(gf.grp.position, 5); }
    }

    // 무지개다리 연출 카메라: 다리가 내려오는 동안 살짝 낮게 물러나 하늘의 다리와 달려오는 아이를 함께 올려다봄 → 끝나면 부드럽게 원래 시점 (2026-12-07)
    if (renderCamera && !farewellCutscene) {
      const want = gateEntered && !bridgeIntroDone ? 1 : 0;
      introCamW += (want - introCamW) * (1 - Math.exp(-dt * (want ? 3.2 : 1.6)));
      if (introCamW > 0.002) {
        const cx = visitor?.g?.position?.x ?? HILL_CENTER.x;
        const cz = visitor?.g?.position?.z ?? HILL_CENTER.z + 2;
        const edge = bridgePointAt(T, Math.min(1, bridgeElapsedSec / BRIDGE_INTRO_SEC));
        introLook.copy(edge).lerp(myPet.grp.position, 0.45); introLook.y += 0.8;
        introFwd.set(0, 0, -1).applyQuaternion(renderCamera.quaternion).multiplyScalar(12).add(renderCamera.position);
        introCamPos.set(cx + 0.6, 3.0, cz + 5.0);
        const w = introCamW * introCamW * (3 - 2 * introCamW);
        renderCamera.position.lerp(introCamPos, w);
        introFwd.lerp(introLook, w);
        renderCamera.lookAt(introFwd);
        // 망원 느낌으로 살짝 당겨서 먼 하늘의 다리와 아이가 크게 보이게
        if (renderCamera.isPerspectiveCamera) {
          if (!introBaseFov) introBaseFov = renderCamera.fov;
          renderCamera.fov = introBaseFov * (1 - 0.62 * w);
          renderCamera.updateProjectionMatrix();
        }
      } else if (introBaseFov) {
        renderCamera.fov = introBaseFov; renderCamera.updateProjectionMatrix(); introBaseFov = 0;
      }
    }

    // 3) 내 반려동물 행동 (일반 대기/따라오기 vs 같이 뛰어놀기/쓰다듬기 vs 마지막 배웅 컷신)
    if (farewellCutscene) {
      farewellProgress = Math.min(1, farewellProgress + dt / 7.5);
      duskApply(Math.min(1, farewellProgress * 1.2)); // 해가 지고 보랏빛 하늘에 별이 또렷해짐
      // 1 -> 0 방향으로 언덕(t=1)에서 행성(t=0)으로 올라감!
      const u = 1 - farewellProgress;
      const pos = bridgePointAt(T, u);
      const hop = Math.abs(Math.sin(t * 10)) * 0.22;
      myPet.grp.position.set(pos.x, pos.y + 0.1 + hop, pos.z);
      myPet.grp.lookAt(BRIDGE_START.x, BRIDGE_START.y + 1, BRIDGE_START.z);
      // 다리 위쪽에서 아이가 빛이 되어 하늘로 올라 별 하나가 됨
      if (farewellProgress >= 0.86 && petStarState === 0) { petStarState = 1; fx.burst(myPet.grp.position, 34, 1.1); fx.petToStar(myPet.grp.position, t, () => { petStarState = 2; }); }
      if (petStarState > 0) myPet.grp.visible = false;
      myPet.tailPivot.rotation.y = Math.sin(t * 16) * 0.55;
      myPet.legs.forEach((lg, li) => {
        lg.rotation.x = Math.sin(t * 14 + li * Math.PI * 0.5) * 0.55;
      });

      // 친구들도 함께 뒤따라/나란히 행성으로 돌아감
      friendActors.forEach((fr, idx) => {
        const fu = Math.max(0, Math.min(1, u - 0.04 - idx * 0.025));
        const fp = bridgePointAt(T, fu);
        const fhop = Math.abs(Math.sin(t * 9 + fr.phase)) * 0.18;
        fr.grp.position.set(fp.x + fr.lane, fp.y + 0.1 + fhop, fp.z);
        fr.grp.lookAt(BRIDGE_START.x + fr.lane, BRIDGE_START.y + 1, BRIDGE_START.z);
        fr.tailPivot.rotation.y = Math.sin(t * 15 + fr.phase) * 0.5;
      });

      // 양옆 추억 사진 회랑 줌 & 모노드라마 가사/사진 자막 동기화
      let activePhotoIdx = 0;
      let minDiff = 999;
      galleryFrames.forEach((gf, idx) => {
        gf.grp.visible = true;
        const diff = Math.abs(u - gf.t);
        if (diff < minDiff) { minDiff = diff; activePhotoIdx = idx; }
        const glowScale = diff < 0.14 ? 1.24 : 0.94;
        gf.grp.scale.setScalar(glowScale);
        gf.grp.position.y = gf.baseY + Math.sin(t * 1.6 + idx) * 0.1;
      });
      const lyricIdx = Math.min(
        activeSongData.lyrics.length - 1,
        Math.floor(farewellProgress * activeSongData.lyrics.length)
      );
      hud.querySelector('#slSunsetLyricLine').textContent = `♪ "${activeSongData.lyrics[lyricIdx] || ''}"`;
      hud.querySelector('#slSunsetPhotoCap').textContent =
        `📷 추억 ${activePhotoIdx + 1}/${galleryFrames.length} · ${activeSongData.photoCaptions[activePhotoIdx % activeSongData.photoCaptions.length] || ''}`;

      // 카메라가 무지개다리와 양옆 추억 사진 사이를 부드럽게 비춤
      if (renderCamera) {
        renderCamera.position.lerp(new T.Vector3(HILL_CENTER.x + 2.8, 3.2, HILL_CENTER.z + 5.5), 1 - Math.exp(-dt * 2));
        renderCamera.lookAt(pos.x, pos.y + 1.2, pos.z - 6);
      }

      if (Math.random() < dt * 8) {
        spawnHeartBurst(myPet.grp.position, 1);
      }

      if (farewellProgress >= 1 && petStarState === 2 && !completeDialog.open && !letterDialog.open) {
        farewellCutscene = false;
        hud.querySelector('#slSunsetMonologueBar').hidden = true;
        completeDialog.querySelector('#slCompleteTitle').textContent = `🌈 ${josa(petName, '을/를')} 친구들 곁으로 편안히 배웅했어요`;
        completeDialog.querySelector('#slCompleteQuote').textContent = `"${farewellText}"`;
        // 가사는 아이 이름 · 문구로 만든 노래라 HTML 로 읽지 않고 글자로만 넣음 (12-22 보안 점검)
        completeDialog.querySelector('#slCompleteLyrics').replaceChildren(
          Object.assign(document.createElement('strong'), { textContent: activeSongData.songTitle }),
          ...activeSongData.lyrics.flatMap((l) => [document.createElement('br'), `♪ ${l}`]));
        void (letterReady || writeLetter()).then((l) => {
          letter = l;
          story.letters = [...(story.letters || []), { date: new Date().toLocaleDateString('sv'), text: farewellText }].slice(-6);
          saveStory(petName, story);
          if (active) openLetter();
        });
      }
    } else if (!gateEntered) {
      // 문 통과 전: 반려동물 행성 위에서 문 통과를 설레며 기다림
      myPet.grp.visible = false;
    } else if (!bridgeIntroDone) {
      // 문 통과 후 5.5초간: 내 반려동물이 무지개다리를 타고 언덕의 보호자에게 신나게 뛰어 내려옴!
      myPet.grp.visible = true;
      // 행성 위에서 잠깐 꼬리 흔들며 기다렸다가 → 펼쳐지는 다리 끝을 바로 뒤따라 달려 내려옴
      const rk = Math.max(0, Math.min(1, (bridgeElapsedSec - 0.9) / (BRIDGE_INTRO_SEC - 0.9)));
      const runU = Math.min(Math.max(0, Math.min(1, bridgeElapsedSec / BRIDGE_INTRO_SEC) - 0.03), 0.5 - 0.5 * Math.cos(rk * Math.PI));
      const pos = bridgePointAt(T, Math.max(0, runU));
      const hop = Math.abs(Math.sin(t * 13)) * 0.24;
      myPet.grp.position.set(pos.x, pos.y + 0.12 + hop, pos.z);
      const px = visitor?.g?.position?.x ?? HILL_CENTER.x;
      const pz = visitor?.g?.position?.z ?? HILL_CENTER.z + 2;
      myPet.grp.lookAt(px, 0.35, pz);
      myPet.tailPivot.rotation.y = Math.sin(t * 18) * 0.58;
      myPet.legs.forEach((lg, li) => {
        lg.rotation.x = Math.sin(t * 16 + li * Math.PI * 0.5) * 0.6;
      });
    } else {
      myPet.grp.visible = petStarState === 0; // 별이 되어 올라간 뒤에는 다시 나타나지 않음
      // 보호자(플레이어) 곁에서 뛰어놀기/따라오기 + 감동 눈물/웃는 표정 애니메이션
      const isEmotional = now < emotionalUntil;
      if (myPet.emotionalFace) {
        myPet.emotionalFace.visible = isEmotional;
        myPet.normalEyes?.forEach((ey) => { ey.visible = !isEmotional; });
        for (const tr of myPet.tears || []) tr.mesh.visible = false; // (2027-01-01 '덜어내기') 눈물은 빼고 웃는 눈만
      }
      const px = visitor?.g?.position?.x ?? HILL_CENTER.x;
      const pz = visitor?.g?.position?.z ?? HILL_CENTER.z + 2;
      // (2027-01-01) 만남의 빛 · 좋아하던 것 앞에서 신남 · 산책 중 기억 한마디
      if (!reunited && Math.hypot(myPet.grp.position.x - px, myPet.grp.position.z - pz) < 1.8) {
        reunited = true; fx.reunion(myPet.grp.position, t); petMoodUntil = now + 4000; nextMemAt = now + 9000;
      }
      // 15초 영상용: 만난 아이와 함께 걷기 시작하는 장면 7초
      if (reunited && !clipAStarted && pz < HILL_CENTER.z + 11.5) { clipAStarted = true; void recordCanvas(canvas, 7000).then((b) => { clipA = b; }); }
      if (favThing.visible && !favSeen && Math.hypot(px - favThing.position.x, pz - favThing.position.z) < 2.6) {
        favSeen = true; playBoostUntil = now + 5000; fx.burst(favThing.position, 14, 0.8);
        if (memLines[0]) { showPetBubble(memLines[0], 8000); memIdx = 1; nextMemAt = now + 20000; }
      }
      if (reunited && now > nextMemAt && now > petBubbleUntil && memLines.length) {
        showPetBubble(memLines[memIdx % memLines.length], 7500); memIdx++; nextMemAt = now + 21000;
      }
      const isPlaying = now < playBoostUntil;
      const isPetted = now < petMoodUntil;

      if (isPlaying) {
        const orbAngle = t * 2.8;
        const tx = px + Math.cos(orbAngle) * 1.95;
        const tz = pz + Math.sin(orbAngle) * 1.95;
        myPet.grp.position.lerp(new T.Vector3(tx, Math.abs(Math.sin(t * 9)) * 0.25, tz), 1 - Math.exp(-dt * 6));
        myPet.grp.lookAt(px + Math.cos(orbAngle + 0.4) * 1.95, 0.3, pz + Math.sin(orbAngle + 0.4) * 1.95);
        myPet.tailPivot.rotation.y = Math.sin(t * 16) * 0.55;
        myPet.legs.forEach((lg, li) => {
          lg.rotation.x = Math.sin(t * 14 + li * Math.PI * 0.5) * 0.55;
        });
      } else {
        const targetPos = new T.Vector3(px + 1.15, isPetted ? Math.abs(Math.sin(t * 6)) * 0.08 : 0, pz - 1.25);
        const dist = myPet.grp.position.distanceTo(targetPos);
        myPet.grp.position.lerp(targetPos, 1 - Math.exp(-dt * 4));
        myPet.grp.lookAt(px, 0.45, pz);
        myPet.tailPivot.rotation.y = Math.sin(t * (isPetted ? 16 : 7)) * (isPetted ? 0.55 : 0.28);
        const walkAmp = dist > 0.25 ? 0.42 : 0;
        myPet.legs.forEach((lg, li) => {
          lg.rotation.x = Math.sin(t * 10 + li * Math.PI * 0.5) * walkAmp;
        });
      }
    }

    // 사진과 똑같이 만든 3D 아이(뼈대·걷기 애니메이션 포함)는 실제 이동 속도에 맞춰 걷기 동작 재생
    if (myPet.update) {
      const mv = myPet.grp.position.distanceTo(lastPetPosForAnim) / Math.max(dt, 1e-3);
      lastPetPosForAnim.copy(myPet.grp.position);
      myPet.update(dt, Math.max(0.12, Math.min(2.2, mv / 1.4)));
    }

    // 4) 하트 파티클 업데이트
    for (let i = heartParticles.length - 1; i >= 0; i--) {
      const hp = heartParticles[i];
      hp.age += dt;
      const p = hp.age / hp.life;
      if (p >= 1) {
        root.remove(hp.mesh);
        hp.mesh.material.dispose();
        heartParticles.splice(i, 1);
        continue;
      }
      hp.mesh.position.x += hp.vx * dt;
      hp.mesh.position.y += hp.vy * dt;
      hp.mesh.position.z += hp.vz * dt;
      hp.mesh.material.opacity = Math.sin(p * Math.PI) * 0.9;
    }

    // 5) 3D 캐릭터 & 반려동물 위 말풍선 스크린 투영 업데이트
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    function projectBubble(el, worldX, worldY, worldZ, visibleUntil) {
      if (!el) return;
      if (now > visibleUntil || !renderCamera) {
        el.hidden = true;
        return;
      }
      projVec.set(worldX, worldY, worldZ).project(renderCamera);
      if (projVec.z > 1) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      const sx = Math.max(120, Math.min(vw - 120, (projVec.x * 0.5 + 0.5) * vw));
      const noticeEl = document.getElementById('notice'), nb = noticeEl && !noticeEl.hidden ? noticeEl.getBoundingClientRect().bottom : 0; // 알림이 떠 있으면 그 아래로
      const lo = Math.max(92, bubbleSafe.top + 56, nb + 44), hi = Math.min(vh - 180, bubbleSafe.dockTop - 8);
      const sy = lo > hi ? hi : Math.max(lo, Math.min(hi, (-projVec.y * 0.5 + 0.5) * vh));
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
    const vx = visitor?.g?.position?.x ?? HILL_CENTER.x;
    const vz = visitor?.g?.position?.z ?? HILL_CENTER.z;
    if (myPet.portraitBadge && renderCamera) {
      myPet.portraitBadge.lookAt(renderCamera.position);
    }
    const petNameTagEl = hud.querySelector('#slSunsetPetNameTag');
    if (petNameTagEl) petNameTagEl.hidden = true;
    projectBubble(userBubbleEl, vx, 2.25, vz, userBubbleUntil);
    projectBubble(petBubbleEl, myPet.grp.position.x, myPet.grp.position.y + (myPet.portraitBadge ? 1.68 : 1.15), myPet.grp.position.z, petBubbleUntil);
  }

  // name: 기념일 · 가족 초대 링크로 들어왔을 때 미리 채울 아이 이름, note: 위에 보여 줄 한 줄
  function openSetup({ name = '', note = '' } = {}) {
    if (name) { setupDialog.querySelector('#slSunsetPetName').value = String(name).slice(0, 16); fillStory(name); }
    const noteEl = setupDialog.querySelector('#slSunsetSetupNote');
    noteEl.textContent = note; noteEl.hidden = !note;
    setupDialog.showModal();
  }

  return {
    openSetup,
    enterSunsetHill,
    exitSunsetHill,
    update,
    isActive: () => active,
  };
}
