/**
 * PetStarWay · 밤하늘 좌·우 대칭 투명 홀로그램 6종 반려동물 안내 전광판 & 동일 화면 확대 뷰어
 * - 중앙 벚꽃나무 왼쪽·오른쪽 열린 밤하늘에 각각 1개씩(총 2개) 배치, 벚꽃 가지 가림 0%
 * - 강아지·고양이·토끼·거북이·새·파충류 6종 배경 사진이 부드럽게 넘어가며 재생 (단일 텍스처 공유로 60fps 유지)
 * - 어느 전광판이든 호버/클릭 시 이름표 말풍선이 뜨고, '자세히 보기 ›' 클릭 시 전광판 화면을 그대로 확대 표시
 */

import { t as trText, I18N_FONT_STACK } from './starlight-i18n.js?v=20261215bh1506';

const SCENES = [
  {
    id: 'dog',
    species: '강아지 · 노을 언덕',
    emoji: '🐶',
    imgPath: 'assets/hd/dog.webp',
    badge: '01 · 강아지 · 1:1 노을 언덕 배웅',
    title: '우리 강아지와 단둘이 다시 걷는 노을 언덕',
    line1: '“조금만 더 같이 있을 걸…” 못다 한 마지막 인사를 건네고',
    line2: '아이의 모습과 성격 그대로 다시 만나 쓰다듬어 줄 수 있어요',
    accent: '#ffd88a',
    accentSoft: 'rgba(255, 216, 138, 0.28)',
  },
  {
    id: 'cat',
    species: '고양이 · 별빛 추모 자리',
    emoji: '🐱',
    imgPath: 'assets/hd/cat.webp',
    badge: '02 · 고양이 · 1~5층 별빛 추모 정원',
    title: '고요한 밤, 고양이 아이를 위해 여는 별빛 정원',
    line1: '창가 햇살 아래 골골송 불러주던 따뜻한 기억을 간직하며',
    line2: '사진·편지·추모 자리에서 언제든 편히 안부를 전해보세요',
    accent: '#ffb5dc',
    accentSoft: 'rgba(255, 181, 220, 0.28)',
  },
  {
    id: 'rabbit',
    species: '토끼 · 촛불과 헌화',
    emoji: '🐰',
    imgPath: 'assets/hd/rabbit.webp',
    badge: '03 · 토끼 · 24시간 촛불 · 5종 꽃말 헌화',
    title: '작고 포근한 토끼 가족도 함께 쉬는 별빛 숲',
    line1: '“작은 아이라 말하기 조심스러웠던 마음”까지 따뜻하게 안아주는 곳',
    line2: '꺼지지 않는 촛불과 다섯 가지 꽃말 헌화로 온기를 전해요',
    accent: '#e0c4ff',
    accentSoft: 'rgba(224, 196, 255, 0.28)',
  },
  {
    id: 'turtle',
    species: '거북이 · 기념일 캘린더',
    emoji: '🐢',
    imgPath: 'assets/hd/turtle.webp',
    badge: '04 · 거북이 · 기념일 · 가족 공동 관리',
    title: '느리게 오래 함께해 준 거북이 친구의 시간',
    line1: '생일·입양일 같은 기념일을 가족과 함께 캘린더에 기억하고',
    line2: '아름다운 추모 카드로 저장해 언제든 꺼내 볼 수 있어요',
    accent: '#9ee8c8',
    accentSoft: 'rgba(158, 232, 200, 0.26)',
  },
  {
    id: 'bird',
    species: '반려새 · 한지 소원등',
    emoji: '🦜',
    imgPath: 'assets/hd/bird.webp',
    badge: '05 · 앵무새·반려새 · 한지 소원등',
    title: '하늘로 날아간 반려새에게 띄우는 한지 소원등',
    line1: '맑은 노랫소리로 아침을 열어주던 작은 날개 친구를 떠올리며',
    line2: '보고 싶은 마음을 담은 소원등을 밤하늘 위로 천천히 띄워보세요',
    accent: '#ffcf96',
    accentSoft: 'rgba(255, 207, 150, 0.28)',
  },
  {
    id: 'hamster',
    species: '햄스터·파충류 · 모든 동물',
    emoji: '🐹',
    imgPath: 'assets/hd/hamster.webp',
    badge: '06 · 햄스터·파충류 · 모든 반려동물',
    title: '작은 햄스터부터 파충류까지, 모든 사랑의 안식처',
    line1: '강아지·고양이·토끼·거북이·새·햄스터·파충류 어떤 아이든',
    line2: '정기 구독 없이 무료 산책, 앱 설치 없이 바로 함께할 수 있어요',
    accent: '#ffe3a8',
    accentSoft: 'rgba(255, 227, 168, 0.30)',
  },
];

const SCENE_DURATION = 5.5;
const TOTAL_DURATION = SCENES.length * SCENE_DURATION; // 33.0s loop

// 중앙 벚꽃나무 좌측·우측 열린 밤하늘 2개 대칭 배치 (벚꽃 가지 가림 0%)
const BILLBOARD_PLACEMENTS = [
  {
    id: 'left',
    label: '좌측 하늘 전광판',
    pos: { x: -24.5, y: 14.5, z: -12.0 },
    lookAt: { x: -4.0, y: 6.5, z: 22.0 },
    phaseOffset: 0,
  },
  {
    id: 'right',
    label: '우측 하늘 전광판',
    pos: { x: 24.5, y: 14.5, z: -12.0 },
    lookAt: { x: 4.0, y: 6.5, z: 22.0 },
    phaseOffset: 1.8,
  },
];

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCoverImage(ctx, img, x, y, w, h, zoom = 1, panX = 0) {
  const iw = img.videoWidth || img.naturalWidth || img.width;
  const ih = img.videoHeight || img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) * 0.5 + panX;
  const dy = y + (h - dh) * 0.5;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function createSkyPurposeBillboard({
  T,
  scene,
  renderCamera,
  canvas,
  notify,
  onOpenLantern,
  onOpenTribute,
  onOpenGuide,
}) {
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // 전광판 전용 감성 동영상 (assets/billboard-empathy.mp4) + 폴백 이미지 사전 로드
  // 2026-12-13 휴대폰 첫 화면 가벼게: 영상(3.8MB)은 처음에 받지 않고 페이지 로드 후 늦게 받음.
  //  - 그 전까지는 아래 폴백 이미지 장면이 나오고, 영상이 준비되면 자동으로 영상으로 바뀜
  //  - 데이터 절약 모드(Save-Data)에서는 영상을 받지 않음
  const bgVideo = document.createElement('video');
  bgVideo.muted = true;
  bgVideo.loop = true;
  bgVideo.playsInline = true;
  bgVideo.preload = 'none';
  bgVideo.autoplay = true;
  {
    const saveData = !!navigator.connection?.saveData;
    const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const startVideo = () => {
      if (bgVideo.getAttribute('src')) return;
      bgVideo.src = 'assets/billboard-empathy-v3.mp4'; // v3: v2 와 같은 영상을 다시 압축 (3.9MB → 1.3MB, 2026-12-26 경량화)
      bgVideo.preload = 'auto';
      bgVideo.play().catch(() => {});
    };
    const kick = () => setTimeout(startVideo, touch ? 6000 : 1500);
    if (!saveData) {
      if (document.readyState === 'complete') kick();
      else window.addEventListener('load', kick, { once: true });
    }
  }

  const loadedImages = new Map();
  for (const sc of SCENES) {
    const img = new Image();
    img.decoding = 'async';
    img.src = sc.imgPath;
    loadedImages.set(sc.id, img);
  }

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  tex.magFilter = T.LinearFilter;

  // 은은한 홀로그램 아우라 텍스처 (좌·우 공유)
  const glowCv = document.createElement('canvas');
  glowCv.width = 256;
  glowCv.height = 128;
  const gCtx = glowCv.getContext('2d');
  const gGrad = gCtx.createRadialGradient(128, 64, 18, 128, 64, 124);
  gGrad.addColorStop(0, 'rgba(194, 178, 255, 0.28)');
  gGrad.addColorStop(0.6, 'rgba(255, 214, 152, 0.14)');
  gGrad.addColorStop(1, 'rgba(130, 156, 255, 0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 256, 128);
  const glowTex = new T.CanvasTexture(glowCv);
  glowTex.colorSpace = T.SRGBColorSpace;

  const width = 18.6;
  const height = 9.3;
  const auraGeo = new T.PlaneGeometry(width * 1.14, height * 1.18);
  const screenGeo = new T.PlaneGeometry(width, height);

  const screenMat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    fog: false,
    side: T.FrontSide,
  });

  const rootGroup = new T.Group();
  scene.add(rootGroup);

  const billboards = [];
  const hitTargets = [];

  for (const cfg of BILLBOARD_PLACEMENTS) {
    const g = new T.Group();
    g.position.set(cfg.pos.x, cfg.pos.y, cfg.pos.z);
    g.lookAt(cfg.lookAt.x, cfg.lookAt.y, cfg.lookAt.z);

    const auraMat = new T.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.4,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
      side: T.DoubleSide,
    });
    const auraMesh = new T.Mesh(auraGeo, auraMat);
    auraMesh.position.z = -0.18;
    auraMesh.renderOrder = 2;
    g.add(auraMesh);

    const frontMesh = new T.Mesh(screenGeo, screenMat);
    frontMesh.renderOrder = 3;
    frontMesh.userData.billboardId = cfg.id;
    g.add(frontMesh);

    const backMesh = new T.Mesh(screenGeo, screenMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -0.04;
    backMesh.renderOrder = 3;
    backMesh.userData.billboardId = cfg.id;
    g.add(backMesh);

    rootGroup.add(g);
    const entry = { ...cfg, group: g, auraMat, frontMesh, backMesh };
    billboards.push(entry);
    hitTargets.push(frontMesh, backMesh);
  }

  // 내부 부유 별빛 먼지
  const dust = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 73) % 940) + 42,
    y: ((i * 59) % 410) + 52,
    r: 1.2 + (i % 3) * 0.85,
    speed: 6 + (i % 5) * 3.5,
    phase: i * 0.9,
  }));

  // ===== 3D 전광판 호버·클릭 상호작용 이름표 말풍선 =====
  const pillWrap = document.createElement('div');
  pillWrap.id = 'slBillboardPillWrap';
  pillWrap.className = 'sl-niche-pill-wrap sl-bb-pill-wrap';
  pillWrap.hidden = true;
  pillWrap.innerHTML = `
    <button type="button" class="sl-niche-name-pill sl-bb-name-pill" id="slBbNamePill">
      <span class="sl-niche-candle" aria-hidden="true">✦</span>
      <span class="sl-niche-name-text" id="slBbPillTitle">별빛 숲 안내 전광판</span>
      <span class="sl-niche-pill-hint">자세히 보기 ›</span>
    </button>
    <div class="sl-bb-pill-sub" id="slBbPillSub">강아지 · 고양이 · 토끼 · 거북이 · 새 · 파충류 · 클릭해서 화면 확대</div>
  `;
  document.body.append(pillWrap);

  const pillTitleEl = pillWrap.querySelector('#slBbPillTitle');
  const pillSubEl = pillWrap.querySelector('#slBbPillSub');

  let pinnedBillboard = null;
  let hoveredBillboard = null;
  let pillHovered = false;

  // ===== 동일 화면 확대 홀로그램 뷰어 모달 (#slBillboardDialog) =====
  // 밤하늘에 보이는 투명 홀로그램 전광판 화면을 그대로 고해상도로 확대 표시!
  const dialog = document.createElement('dialog');
  dialog.id = 'slBillboardDialog';
  dialog.className = 'sl-bb-zoom-dialog';
  dialog.setAttribute('aria-label', '별빛 숲 투명 홀로그램 전광판 확대 보기');
  dialog.innerHTML = `
    <div class="sl-bb-zoom-shell">
      <button type="button" class="sl-bb-zoom-close" data-sl-close aria-label="확대 보기 닫기">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>
      </button>
      <div class="sl-bb-zoom-frame">
        <canvas id="slBbZoomCanvas" width="1024" height="512" aria-label="확대된 별빛 숲 안내 전광판 화면"></canvas>
      </div>
      <div class="sl-bb-zoom-bar">
        <div class="sl-bb-zoom-playback">
          <button type="button" class="sl-bb-zbtn" id="slBbPrevBtn">◀ 이전</button>
          <button type="button" class="sl-bb-zbtn is-accent" id="slBbPlayPauseBtn">⏸ 일시정지</button>
          <button type="button" class="sl-bb-zbtn" id="slBbNextBtn">다음 ▶</button>
        </div>
        <div class="sl-bb-zoom-chips" id="slBbSpeciesChips"></div>
        <div class="sl-bb-zoom-links">
          <button type="button" class="sl-bb-zbtn" id="slBbGoLantern">🏮 소원등</button>
          <button type="button" class="sl-bb-zbtn" id="slBbGoTribute">🕯️ 촛불·헌화</button>
          <button type="button" class="sl-bb-zbtn is-primary" id="slBbGoGuide">✨ 자리 등록 안내</button>
        </div>
      </div>
    </div>
  `;
  document.body.append(dialog);

  const zoomCanvas = dialog.querySelector('#slBbZoomCanvas');
  const zoomCtx = zoomCanvas.getContext('2d');
  const playPauseBtn = dialog.querySelector('#slBbPlayPauseBtn');
  const chipsWrap = dialog.querySelector('#slBbSpeciesChips');

  // 공통 재생 시계 (3D 전광판과 확대 화면이 완전히 동일한 재생 로직 공유!)
  let playbackElapsed = 0; // seconds in [0, TOTAL_DURATION)
  let isPaused = false;
  let currentWorldSceneIdx = 0;
  let lastRenderedChipIdx = -1;
  let modalTimer = null;
  let modalLastTick = 0;

  function renderSpeciesChips(activeIdx) {
    if (lastRenderedChipIdx === activeIdx && chipsWrap.childElementCount === SCENES.length) return;
    lastRenderedChipIdx = activeIdx;
    chipsWrap.replaceChildren();
    SCENES.forEach((sc, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sl-bb-zchip${idx === activeIdx ? ' is-selected' : ''}`;
      btn.dataset.speciesId = sc.id;
      btn.textContent = `${sc.emoji} ${sc.species}`;
      btn.addEventListener('click', () => {
        jumpToScene(idx);
      });
      chipsWrap.append(btn);
    });
  }

  function jumpToScene(idx) {
    const wrapped = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    playbackElapsed = wrapped * SCENE_DURATION + 0.01;
    currentWorldSceneIdx = wrapped;
    renderSpeciesChips(wrapped);
    drawBillboardToContext(ctx, playbackElapsed, performance.now(), { isHovered: Boolean(hoveredBillboard || pinnedBillboard), isExpanded: false });
    tex.needsUpdate = true;
    if (dialog.open) {
      drawBillboardToContext(zoomCtx, playbackElapsed, performance.now(), { isHovered: false, isExpanded: true });
    }
  }

  function stopModalTimer() {
    if (modalTimer !== null) {
      clearInterval(modalTimer);
      modalTimer = null;
    }
  }

  function startModalTimer() {
    stopModalTimer();
    modalLastTick = performance.now();
    let lastModalChipIdx = currentWorldSceneIdx;
    modalTimer = setInterval(() => {
      const now = performance.now();
      const dtSec = Math.min(0.2, Math.max(0, (now - modalLastTick) * 0.001));
      modalLastTick = now;
      if (!dialog.open) {
        stopModalTimer();
        return;
      }
      if (!isPaused) {
        playbackElapsed = (playbackElapsed + dtSec) % TOTAL_DURATION;
      }
      const idx = Math.floor(playbackElapsed / SCENE_DURATION) % SCENES.length;
      currentWorldSceneIdx = idx;
      if (idx !== lastModalChipIdx) {
        lastModalChipIdx = idx;
        renderSpeciesChips(idx);
      }
      drawBillboardToContext(zoomCtx, playbackElapsed, now, { isHovered: false, isExpanded: true });
    }, 50);
  }

  function openDetailModal(startIdx = currentWorldSceneIdx) {
    pinnedBillboard = null;
    pillWrap.hidden = true;
    isPaused = false;
    playPauseBtn.textContent = '⏸ 일시정지';
    renderSpeciesChips(startIdx);
    drawBillboardToContext(zoomCtx, playbackElapsed, performance.now(), { isHovered: false, isExpanded: true });
    if (!dialog.open) dialog.showModal();
    startModalTimer();
  }

  dialog.addEventListener('close', () => {
    stopModalTimer();
    isPaused = false;
  });

  dialog.querySelector('#slBbPrevBtn').addEventListener('click', () => jumpToScene(currentWorldSceneIdx - 1));
  dialog.querySelector('#slBbNextBtn').addEventListener('click', () => jumpToScene(currentWorldSceneIdx + 1));
  playPauseBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    playPauseBtn.textContent = isPaused ? '▶ 다시 재생' : '⏸ 일시정지';
    drawBillboardToContext(zoomCtx, playbackElapsed, performance.now(), { isHovered: false, isExpanded: true });
  });
  dialog.querySelector('#slBbGoLantern').addEventListener('click', () => {
    dialog.close();
    onOpenLantern?.();
  });
  dialog.querySelector('#slBbGoTribute').addEventListener('click', () => {
    dialog.close();
    onOpenTribute?.();
  });
  dialog.querySelector('#slBbGoGuide').addEventListener('click', () => {
    dialog.close();
    onOpenGuide?.();
  });
  dialog.querySelector('[data-sl-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  // 말풍선 클릭 → 동일 화면 확대 뷰어 오픈
  pillWrap.querySelector('#slBbNamePill').addEventListener('click', (e) => {
    e.stopPropagation();
    openDetailModal(currentWorldSceneIdx);
  });
  pillWrap.addEventListener('pointerenter', () => { pillHovered = true; });
  pillWrap.addEventListener('pointerleave', () => { pillHovered = false; });

  // ===== 3D Raycast 호버 & 클릭 상호작용 (좌·우 전광판 모두 지원) =====
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const projVec = new T.Vector3();

  function raycastBillboard(clientX, clientY) {
    if (!canvas || !renderCamera) return null;
    if (document.querySelector('dialog[open]')) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, renderCamera);
    const hits = raycaster.intersectObjects(hitTargets, false);
    if (!hits.length) return null;
    const hitId = hits[0].object.userData.billboardId;
    return billboards.find((b) => b.id === hitId) || billboards[0];
  }

  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;

  if (canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    canvas.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastHoverCheck < 65) return;
      lastHoverCheck = now;
      if (e.buttons) return;
      const hit = raycastBillboard(e.clientX, e.clientY);
      if (hit !== hoveredBillboard) {
        hoveredBillboard = hit;
        if (hit) {
          canvas.style.cursor = 'pointer';
        } else if (canvas.style.cursor === 'pointer') {
          canvas.style.cursor = '';
        }
      }
    });

    canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 7) return;
      const hit = raycastBillboard(e.clientX, e.clientY);
      if (hit) {
        if (pinnedBillboard && pinnedBillboard.id === hit.id) {
          openDetailModal(currentWorldSceneIdx);
        } else {
          pinnedBillboard = hit;
          const sc = SCENES[currentWorldSceneIdx];
          notify?.(`✦ ${hit.label} '${sc.emoji} ${sc.species}' 말풍선이 열렸어요. '자세히 보기'를 누르면 화면이 그대로 확대됩니다.`);
        }
      } else if (pinnedBillboard) {
        pinnedBillboard = null;
      }
    });
  }

  function updateBillboardPillPosition() {
    const activeTarget = pinnedBillboard || hoveredBillboard;
    const inNicheView = document.body.classList.contains('niche-detail') || document.body.classList.contains('niche-registering');
    const shouldShow = Boolean(activeTarget || pillHovered) && !inNicheView && !document.querySelector('dialog[open]') && !document.body.classList.contains('lh-theme2-on'); // 2층에서는 1층 전광판 말풍선 숨김
    if (!shouldShow || !renderCamera) {
      pillWrap.hidden = true;
      return;
    }

    const bb = activeTarget || billboards[0];
    projVec.set(bb.group.position.x, bb.group.position.y - height * 0.08, bb.group.position.z);
    projVec.project(renderCamera);
    if (projVec.z > 1) {
      pillWrap.hidden = true;
      return;
    }

    const sc = SCENES[currentWorldSceneIdx];
    pillTitleEl.textContent = `${sc.emoji} ${sc.species} · 별빛 숲 안내`;
    pillSubEl.textContent = '별빛 숲 · 노을 언덕 · 촛불·헌화 · 소원등 · 기념일 · 클릭해서 확대';
    pillWrap.hidden = false;

    const halfW = Math.min(window.innerWidth * 0.46, Math.max(170, Math.ceil((pillWrap.offsetWidth || 340) * 0.5) + 16));
    const sx = Math.max(halfW, Math.min(window.innerWidth - halfW, (projVec.x * 0.5 + 0.5) * window.innerWidth));
    const sy = Math.max(122, Math.min(window.innerHeight - 114, (-projVec.y * 0.5 + 0.5) * window.innerHeight));
    pillWrap.style.left = `${sx}px`;
    pillWrap.style.top = `${sy}px`;
  }

  // ===== 3D 전광판 & 확대 뷰어가 100% 똑같이 공유하는 핵심 홀로그램 렌더러 =====
  function drawBillboardToContext(targetCtx, elapsedSec, nowMs, { isHovered = false, isExpanded = false } = {}) {
    const t = nowMs * 0.001;
    const loopT = ((elapsedSec % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
    const sceneIdx = Math.floor(loopT / SCENE_DURATION) % SCENES.length;
    const prevIdx = (sceneIdx - 1 + SCENES.length) % SCENES.length;
    const localT = loopT - sceneIdx * SCENE_DURATION;
    currentWorldSceneIdx = sceneIdx;

    const sc = SCENES[sceneIdx];
    const prevSc = SCENES[prevIdx];

    const fadeDur = 0.65;
    const enterAlpha = Math.min(1, localT / fadeDur);
    let textAlpha = 1;
    if (localT < fadeDur) textAlpha = enterAlpha;
    else if (localT > SCENE_DURATION - 0.45) textAlpha = Math.max(0, (SCENE_DURATION - localT) / 0.45);

    targetCtx.clearRect(0, 0, W, H);

    const pad = 20;
    const bx = pad;
    const by = pad;
    const bw = W - pad * 2;
    const bh = H - pad * 2;

    // 1. 초투명 유리 클립 영역 + 6종 반려동물 배경 사진 크로스페이드 + 켄 번즈 줌/팬
    targetCtx.save();
    roundRectPath(targetCtx, bx, by, bw, bh, 28);
    targetCtx.clip();

    // 확대 뷰어에서도 투명 홀로그램 감성 그대로 유지 (배경 별빛 투과 + 동영상 선명도 강화)
    const photoBaseAlpha = isExpanded ? 0.78 : 0.66;
    // 2026-12-22 대표 요청: 확대 보기에서 영상이 흔들려 보이던 것(영상 자체의 카메라 움직임 + 초당 20번만 다시 그려 끊김) → 확대 보기는 장면별 사진을 고정해서 보여줌(밤하늘 3D 전광판은 영상 그대로)
    if (!isExpanded && bgVideo.readyState >= 2 && bgVideo.videoWidth > 0) {
      targetCtx.save();
      targetCtx.globalAlpha = photoBaseAlpha;
      drawCoverImage(targetCtx, bgVideo, bx, by, bw, bh, 1.0, 0);
      targetCtx.restore();
    } else {
      const drawPhotoLayer = (sceneObj, alpha, progress01) => {
        const img = loadedImages.get(sceneObj.id);
        if (!img || !img.complete || !img.naturalWidth) return;
        targetCtx.save();
        targetCtx.globalAlpha = photoBaseAlpha * alpha;
        // 2026-12-22 대표 요청: 확대 보기에서 사진이 계속 커지고 옆으로 밀려 흔들려 보이던 것(켄 번즈 줌·팬) → 확대 보기는 고정
        const zoom = isExpanded ? 1.02 : 1.02 + progress01 * 0.065;
        const panX = isExpanded ? 0 : (progress01 - 0.5) * -22;
        drawCoverImage(targetCtx, img, bx, by, bw, bh, zoom, panX);
        targetCtx.restore();
      };

      if (enterAlpha < 1) {
        drawPhotoLayer(prevSc, 1 - enterAlpha, 1);
      }
      drawPhotoLayer(sc, enterAlpha, localT / SCENE_DURATION);
    }

    // 좌측(반려동물) 투명하게 살리고 우측(텍스트) 선명도 확보하는 홀로그램 유리 그라데이션
    const scrimGrad = targetCtx.createLinearGradient(bx, by, bx + bw, by);
    scrimGrad.addColorStop(0, 'rgba(10, 14, 34, 0.14)');
    scrimGrad.addColorStop(0.38, 'rgba(10, 16, 38, 0.28)');
    scrimGrad.addColorStop(0.68, 'rgba(10, 16, 38, 0.56)');
    scrimGrad.addColorStop(1, 'rgba(8, 12, 30, 0.66)');
    targetCtx.fillStyle = scrimGrad;
    targetCtx.fillRect(bx, by, bw, bh);

    // 스캔라인 홀로그램 광택 띠
    const scanY = by + ((t * 46) % (bh + 140)) - 70;
    const scanGrad = targetCtx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
    scanGrad.addColorStop(0, 'rgba(220, 232, 255, 0)');
    scanGrad.addColorStop(0.5, 'rgba(224, 236, 255, 0.07)');
    scanGrad.addColorStop(1, 'rgba(220, 232, 255, 0)');
    targetCtx.fillStyle = scanGrad;
    targetCtx.fillRect(bx, scanY - 40, bw, 80);

    // 내부 떠다니는 별빛 먼지
    for (const d of dust) {
      const dy = by + (((d.y - t * d.speed) % bh) + bh) % bh;
      const dx = d.x + Math.sin(t * 0.9 + d.phase) * 7;
      const a = 0.25 + 0.32 * Math.sin(t * 2.4 + d.phase);
      targetCtx.fillStyle = `rgba(255, 242, 208, ${a.toFixed(2)})`;
      targetCtx.beginPath();
      targetCtx.arc(dx, dy, d.r, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();

    // 2. 발광 홀로그램 외곽선 + 4모서리 L자 브래킷
    roundRectPath(targetCtx, bx, by, bw, bh, 28);
    targetCtx.strokeStyle = isHovered || isExpanded ? 'rgba(255, 236, 186, 0.85)' : 'rgba(255, 228, 178, 0.56)';
    targetCtx.lineWidth = isHovered || isExpanded ? 2.8 : 2.2;
    targetCtx.stroke();

    roundRectPath(targetCtx, bx + 8, by + 8, bw - 16, bh - 16, 22);
    targetCtx.strokeStyle = 'rgba(206, 198, 255, 0.24)';
    targetCtx.lineWidth = 1.2;
    targetCtx.stroke();

    targetCtx.save();
    targetCtx.strokeStyle = sc.accent;
    targetCtx.lineWidth = 3.5;
    targetCtx.lineCap = 'round';
    if (isExpanded) {
      targetCtx.shadowColor = sc.accent;
      targetCtx.shadowBlur = 12;
    }
    const arm = 28;
    const corners = [
      [bx + 4, by + 4, 1, 1],
      [bx + bw - 4, by + 4, -1, 1],
      [bx + 4, by + bh - 4, 1, -1],
      [bx + bw - 4, by + bh - 4, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      targetCtx.beginPath();
      targetCtx.moveTo(cx, cy + sy * arm);
      targetCtx.lineTo(cx, cy);
      targetCtx.lineTo(cx + sx * arm, cy);
      targetCtx.stroke();
    }
    targetCtx.restore();

    // 3. 상단 헤더 바
    const headY = by + 42;
    targetCtx.save();
    const dotPulse = isPaused && isExpanded ? 0.45 : 0.55 + 0.45 * Math.sin(t * 4.2);
    targetCtx.fillStyle = `rgba(255, 168, 132, ${dotPulse.toFixed(2)})`;
    targetCtx.beginPath();
    targetCtx.arc(bx + 42, headY, 6, 0, Math.PI * 2);
    targetCtx.fill();

    if (isExpanded) {
      targetCtx.shadowColor = 'rgba(4, 8, 22, 0.95)';
      targetCtx.shadowBlur = 10;
    }
    targetCtx.fillStyle = 'rgba(255, 246, 224, 0.96)';
    targetCtx.font = '700 19px "Pretendard", system-ui, sans-serif';
    targetCtx.textAlign = 'left';
    targetCtx.textBaseline = 'middle';
    const statusWord = isPaused && isExpanded ? 'PAUSED' : 'PLAYING';
    targetCtx.fillText(`${statusWord} · PETSTARWAY 모든 반려동물의 별빛 숲`, bx + 58, headY + 1);

    for (let i = 0; i < 4; i++) {
      const hBar = isPaused && isExpanded ? 6 : 7 + Math.abs(Math.sin(t * 5.2 + i * 1.3)) * 12;
      targetCtx.fillStyle = sc.accent;
      targetCtx.fillRect(bx + bw - 166 + i * 7, headY + 8 - hBar, 4, hBar);
    }
    targetCtx.fillStyle = 'rgba(236, 240, 255, 0.94)';
    targetCtx.font = '600 18px "Pretendard", system-ui, sans-serif';
    targetCtx.textAlign = 'right';
    targetCtx.fillText(`0${sceneIdx + 1} / 0${SCENES.length}`, bx + bw - 34, headY + 1);
    targetCtx.restore();

    targetCtx.strokeStyle = 'rgba(255, 236, 204, 0.22)';
    targetCtx.lineWidth = 1;
    targetCtx.beginPath();
    targetCtx.moveTo(bx + 30, by + 68);
    targetCtx.lineTo(bx + bw - 30, by + 68);
    targetCtx.stroke();

    // 4. 우측 텍스트 블록
    targetCtx.save();
    targetCtx.globalAlpha = textAlpha;
    const textX = bx + 372;
    const maxTextW = bx + bw - textX - 36;
    const slideOffset = (1 - Math.min(1, localT / 0.55)) * 12;

    const trList = trText('bbScenes');
    const tr = Array.isArray(trList) && trList[sceneIdx] ? trList[sceneIdx] : sc;
    const badgeLabel = `${sc.emoji} ${tr.tag || sc.badge}`;
    targetCtx.font = `700 19px ${I18N_FONT_STACK}`;
    const badgeW = Math.min(maxTextW, targetCtx.measureText(badgeLabel).width + 34);
    roundRectPath(targetCtx, textX, by + 98 + slideOffset * 0.5, badgeW, 38, 19);
    targetCtx.fillStyle = sc.accentSoft;
    targetCtx.fill();
    targetCtx.strokeStyle = sc.accent;
    targetCtx.lineWidth = 1.6;
    targetCtx.stroke();

    if (isExpanded) {
      targetCtx.shadowColor = 'rgba(4, 8, 22, 0.95)';
      targetCtx.shadowBlur = 10;
    }
    targetCtx.fillStyle = '#fffaf0';
    targetCtx.textAlign = 'left';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText(badgeLabel, textX + 17, by + 118 + slideOffset * 0.5, badgeW - 24);

    if (isExpanded) {
      targetCtx.shadowColor = 'rgba(4, 8, 22, 0.98)';
      targetCtx.shadowBlur = 16;
    }
    targetCtx.fillStyle = '#ffffff';
    targetCtx.font = `700 32px ${I18N_FONT_STACK}`;
    targetCtx.fillText(tr.title || sc.title, textX, by + 184 + slideOffset, maxTextW);

    targetCtx.fillStyle = 'rgba(246, 248, 255, 0.98)';
    targetCtx.font = `600 22px ${I18N_FONT_STACK}`;
    targetCtx.fillText(tr.line1 || sc.line1, textX, by + 240 + slideOffset, maxTextW);
    targetCtx.fillStyle = 'rgba(255, 238, 206, 0.98)';
    targetCtx.fillText(tr.line2 || sc.line2, textX, by + 278 + slideOffset, maxTextW);

    // 6종 반려동물 칩 스트립
    let chipX = textX;
    const chipY = by + 328;
    targetCtx.font = '600 16px "Pretendard", system-ui, sans-serif';
    for (let i = 0; i < SCENES.length; i++) {
      const item = SCENES[i];
      const lbl = `${item.emoji} ${item.species}`;
      const cw = targetCtx.measureText(lbl).width + 18;
      if (chipX + cw > bx + bw - 30) break;
      roundRectPath(targetCtx, chipX, chipY, cw, 30, 15);
      targetCtx.fillStyle = i === sceneIdx ? 'rgba(255, 228, 174, 0.34)' : 'rgba(255, 255, 255, 0.11)';
      targetCtx.fill();
      targetCtx.strokeStyle = i === sceneIdx ? sc.accent : 'rgba(255, 255, 255, 0.22)';
      targetCtx.lineWidth = i === sceneIdx ? 1.6 : 1;
      targetCtx.stroke();

      targetCtx.fillStyle = i === sceneIdx ? '#ffffff' : 'rgba(226, 232, 248, 0.85)';
      targetCtx.textAlign = 'center';
      targetCtx.fillText(lbl, chipX + cw * 0.5, chipY + 16);
      chipX += cw + 7;
    }
    targetCtx.restore();

    // 좌측 하단 안내 배지 (3D 화면에서는 클릭 유도, 확대 화면에서는 확대 보기 중 표시)
    targetCtx.save();
    roundRectPath(targetCtx, bx + 32, by + bh - 102, 238, 34, 17);
    targetCtx.fillStyle = 'rgba(14, 20, 42, 0.68)';
    targetCtx.fill();
    targetCtx.strokeStyle = 'rgba(255, 228, 178, 0.58)';
    targetCtx.lineWidth = 1.4;
    targetCtx.stroke();
    targetCtx.fillStyle = '#fff5df';
    targetCtx.font = '600 15px "Pretendard", system-ui, sans-serif';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText(
      isExpanded ? '✦ 투명 홀로그램 확대 감상 중' : '👆 전광판 클릭 · 자세히 보기',
      bx + 32 + 119,
      by + bh - 85
    );
    targetCtx.restore();

    // 5. 하단 6구간 타임라인 프로그레스 바
    const barX = bx + 32;
    const barY = by + bh - 44;
    const barW = bw - 178;
    const segGap = 8;
    const segW = (barW - segGap * (SCENES.length - 1)) / SCENES.length;

    for (let i = 0; i < SCENES.length; i++) {
      const sx = barX + i * (segW + segGap);
      roundRectPath(targetCtx, sx, barY, segW, 6, 3);
      targetCtx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      targetCtx.fill();

      let fillRatio = 0;
      if (i < sceneIdx) fillRatio = 1;
      else if (i === sceneIdx) fillRatio = Math.max(0, Math.min(1, localT / SCENE_DURATION));
      if (fillRatio > 0) {
        roundRectPath(targetCtx, sx, barY, Math.max(6, segW * fillRatio), 6, 3);
        targetCtx.fillStyle = i === sceneIdx ? sc.accent : 'rgba(255, 234, 196, 0.72)';
        targetCtx.fill();
      }
    }

    targetCtx.save();
    if (isExpanded) {
      targetCtx.shadowColor = 'rgba(4, 8, 22, 0.94)';
      targetCtx.shadowBlur = 8;
    }
    targetCtx.fillStyle = 'rgba(242, 246, 255, 0.92)';
    targetCtx.font = '600 16px "Pretendard", system-ui, sans-serif';
    targetCtx.textAlign = 'right';
    targetCtx.textBaseline = 'middle';
    const curSec = Math.floor(loopT);
    const pad2 = (n) => String(n).padStart(2, '0');
    targetCtx.fillText(`00:${pad2(curSec)} / 00:${pad2(Math.round(TOTAL_DURATION))}`, bx + bw - 34, barY + 3);
    targetCtx.restore();
  }

  let lastDrawAt = -999;
  let lastDrawSecond = -1;
  let lastDrawHovered = false;
  window.addEventListener('petstarway-lang-change', () => {
    lastDrawSecond = -1;
    lastDrawAt = -999;
    pillTitleEl.textContent = trText('bbPillTitle');
  });
  drawBillboardToContext(ctx, playbackElapsed, performance.now(), { isHovered: false, isExpanded: false });
  tex.needsUpdate = true;

  function update(dt, now) {
    const t = now * 0.001;

    if (!dialog.open && !isPaused) {
      if (bgVideo.readyState >= 2 && !bgVideo.paused) {
        playbackElapsed = bgVideo.currentTime % TOTAL_DURATION;
      } else {
        playbackElapsed = (playbackElapsed + dt) % TOTAL_DURATION;
        if (bgVideo.paused && bgVideo.readyState >= 2) bgVideo.play().catch(() => {});
      }
    }

    // 좌·우 두 전광판 모두 은은하게 부유
    for (const bb of billboards) {
      bb.group.position.y = bb.pos.y + Math.sin(t * 0.75 + bb.phaseOffset) * 0.28;
      const isFocused = (hoveredBillboard && hoveredBillboard.id === bb.id) || (pinnedBillboard && pinnedBillboard.id === bb.id);
      bb.auraMat.opacity = (isFocused ? 0.56 : 0.36) + Math.sin(t * 1.4 + bb.phaseOffset) * 0.07;
    }

    if (hoveredBillboard || pinnedBillboard || !pillWrap.hidden) {
      updateBillboardPillPosition();
    }

    if (document.hidden || dialog.open || document.body.classList.contains('lh-theme2-on')) return;
    const curSecond = Math.floor(playbackElapsed);
    const isFocused = Boolean(hoveredBillboard || pinnedBillboard);
    const frameInterval = (bgVideo.readyState >= 2 && !bgVideo.paused) ? 83 : 1000; // 12fps면 충분 (예전 20fps, 1024×512 텍스처 업로드 부담)
    if (curSecond !== lastDrawSecond || isFocused !== lastDrawHovered || now - lastDrawAt >= frameInterval) {
      let anyVisible = !renderCamera;
      if (renderCamera) {
        for (const bb of billboards) {
          projVec.copy(bb.group.position).project(renderCamera);
          if (projVec.z <= 1.02 && Math.abs(projVec.x) <= 1.45 && Math.abs(projVec.y) <= 1.45) {
            anyVisible = true;
            break;
          }
        }
      }
      if (!anyVisible) return;
      lastDrawAt = now;
      lastDrawSecond = curSecond;
      lastDrawHovered = isFocused;
      drawBillboardToContext(ctx, playbackElapsed, now, {
        isHovered: isFocused,
        isExpanded: false,
      });
      tex.needsUpdate = true;
    }
  }

  // 테마2(등대)에서도 같은 전광판 화면을 쓰도록: 캔버스 공유 + 테마2에서 시간 진행·다시 그리기 (2026-12-06)
  let t2LastAt = -999, t2LastSec = -1;
  window.__pswBillboard = {
    canvas: cv,
    open: () => openDetailModal(),
    tick(dt, now) {
      if (!dialog.open && !isPaused) {
        if (bgVideo.readyState >= 2 && !bgVideo.paused) playbackElapsed = bgVideo.currentTime % TOTAL_DURATION;
        else { playbackElapsed = (playbackElapsed + dt) % TOTAL_DURATION; if (bgVideo.paused && bgVideo.readyState >= 2) bgVideo.play().catch(() => {}); }
      }
      if (document.hidden || dialog.open) return false;
      const sec = Math.floor(playbackElapsed);
      const iv = (bgVideo.readyState >= 2 && !bgVideo.paused) ? 83 : 1000;
      if (sec === t2LastSec && now - t2LastAt < iv) return false;
      t2LastSec = sec; t2LastAt = now; lastDrawSecond = -1;
      drawBillboardToContext(ctx, playbackElapsed, now, { isHovered: false, isExpanded: false });
      return true;
    },
  };
  return { group: rootGroup, billboards, update, openDetailModal };
}
