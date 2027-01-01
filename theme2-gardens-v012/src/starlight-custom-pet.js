import { autoRigQuadruped } from './pet-rig.js?v=20270101rg1';
/**
 * PetStarWay · 사진으로 우리 아이 맞춤 제작 (2026-12-07)
 *
 * 1) analyzePetPhoto(url)  — 이용자 기기 안에서만 사진을 분석 (서버 전송 없음)
 *    배경색을 테두리에서 추정해 걸러내고, 반려동물 부분의 털색을 3가지(주색·밝은 색·무늬 색)로 묶은 뒤
 *    색이 놓인 위치·잘게 나뉜 정도로 무늬(단색·바이컬러·안장·얼룩·점박이·마스크·태비)를 판별
 * 2) resolvePetPlan(analysis, { species, text }) — 견종 키워드(약 30종) + 기본 종으로 귀·꼬리·체형·털 길이 결정
 * 3) buildCustomPet(T, template, plan) — Blender API로 만든 견본(assets/sunset/pet-custom-v2.glb: 기존 pet-dog-v2 강아지를 한 단계 더 매끈하게 나누고 형태 변형 12종·귀 6종·꼬리 5종·털색 영역 마스크를 추가)을
 *    분석 결과대로 조립: 귀 6종·꼬리 5종 선택, 형태 변형(주둥이·머리·체형·허리·고양이 얼굴), 다리 길이,
 *    털색 영역(배·가슴·주둥이 / 등 / 발) + 무늬를 셰이더로 칠하고, 실사풍 털 셸을 입힘
 *    반환값은 기존 createPetMesh와 같은 형태라 노을 언덕의 걷기·꼬리·눈 애니메이션이 그대로 동작
 */

// ---------- 색 유틸 ----------
const srgb2lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
function rgb2lab(r, g, b) {
  const R = srgb2lin(r), G = srgb2lin(g), B = srgb2lin(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toHex = (rgb) => (Math.round(rgb[0]) << 16) | (Math.round(rgb[1]) << 8) | Math.round(rgb[2]);
const hexCss = (h) => '#' + h.toString(16).padStart(6, '0');

function loadImage(url) {
  return new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = url; });
}

/** 사진 분석: { colors:{ base, light, secondary }, pattern, shares, coverage, confidence, css } */
export async function analyzePetPhoto(url) {
  const img = await loadImage(url);
  const N = 120;
  const cv = document.createElement('canvas'); cv.width = N; cv.height = N; const cx = cv.getContext('2d', { willReadFrequently: true });
  const s = Math.max(N / img.naturalWidth, N / img.naturalHeight);
  cx.drawImage(img, (N - img.naturalWidth * s) / 2, (N - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
  const d = cx.getImageData(0, 0, N, N).data;
  const lab = new Array(N * N), rgb = new Array(N * N);
  for (let i = 0; i < N * N; i++) { rgb[i] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]; lab[i] = rgb2lab(...rgb[i]); }
  // 1) 사진 전체를 색 무리 7개로 나눔
  const km = kmeans(lab, 7, 10);
  const K = km.centers.length;
  const bw = Math.round(N * 0.08);
  const cnt = new Array(K).fill(0), bcnt = new Array(K).fill(0), cw = new Array(K).fill(0);
  let bTotal = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = km.labels[i]; cnt[k]++;
    const isB = x < bw || y < bw || x >= N - bw || y >= N - bw; if (isB) { bcnt[k]++; bTotal++; }
    const nx = (x - N / 2) / (N * 0.5), ny = (y - N * 0.55) / (N * 0.55); cw[k] += Math.exp(-(nx * nx + ny * ny) * 1.4);
  }
  // 2) 무리마다 '반려동물일 가능성' 점수: 테두리에 적을수록 · 가운데일수록 · 털이 될 수 있는 색일수록
  const furPrior = (L, a, b) => {
    const C = Math.hypot(a, b), h = (Math.atan2(b, a) * 180) / Math.PI;
    if (C < 16) return 1;                                   // 흰색·회색·검정
    if (h >= 18 && h <= 100 && a > -6) return 1;            // 빨강·주황·노랑·갈색 계열
    if (h > 100 && h < 125 && C < 30) return 0.5;           // 누런 회색
    return 0.12;                                            // 파랑·초록·보라 → 배경일 가능성
  };
  const score = km.centers.map((c, k) => {
    if (!cnt[k]) return 0;
    const borderRatio = (bcnt[k] / Math.max(1, bTotal)) / (cnt[k] / (N * N));
    return (cw[k] / cnt[k]) * furPrior(...c) * Math.exp(-1.25 * borderRatio);
  });
  const smax = Math.max(...score);
  const petK = new Set(score.map((v, k) => [v, k]).filter(([v]) => v >= smax * 0.4).map(([, k]) => k));
  // 3) 반려동물 무리만 모아 다시 3~4개 털색으로 정리
  const isPet = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) if (petK.has(km.labels[i])) isPet[i] = 1;
  { // 테두리에서 배경색 픽셀을 따라 번져 나가고, 닿지 못한(반려동물에 둘러싸인) 배경색 픽셀은 반려동물로 포함
    const reach = new Uint8Array(N * N), q = [];
    for (let x = 0; x < N; x++) for (const y of [0, N - 1]) { const i = y * N + x; if (!isPet[i]) { reach[i] = 1; q.push(i); } }
    for (let y = 0; y < N; y++) for (const x of [0, N - 1]) { const i = y * N + x; if (!isPet[i] && !reach[i]) { reach[i] = 1; q.push(i); } }
    while (q.length) { const i = q.pop(), x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const j = ny * N + nx; if (!reach[j] && !isPet[j]) { reach[j] = 1; q.push(j); } } }
    for (let i = 0; i < N * N; i++) if (!reach[i]) isPet[i] = 1;
  }
  const petIdx = []; for (let i = 0; i < N * N; i++) if (isPet[i]) petIdx.push(i);
  const coverage = petIdx.length / (N * N);
  // 실루엣: 반려동물 영역의 가로세로 비율 · 다리 길이 비율 · 부위별(등/배) 색
  let shape = null, zones = null;
  {
    const rowFill = new Array(N).fill(0), colFill = new Array(N).fill(0);
    for (const i of petIdx) { rowFill[(i / N) | 0]++; colFill[i % N]++; }
    const rowThr = Math.max(2, Math.max(...rowFill) * 0.08), colThr = Math.max(2, Math.max(...colFill) * 0.08);
    let y0 = rowFill.findIndex((v) => v >= rowThr), y1 = N - 1 - [...rowFill].reverse().findIndex((v) => v >= rowThr);
    let x0 = colFill.findIndex((v) => v >= colThr), x1 = N - 1 - [...colFill].reverse().findIndex((v) => v >= colThr);
    if (y0 >= 0 && x0 >= 0 && y1 > y0 + 8 && x1 > x0 + 8) {
      const h = y1 - y0 + 1, w = x1 - x0 + 1, maxRow = Math.max(...rowFill.slice(y0, y1 + 1));
      let legRows = 0; for (let y = y1; y > y0 + h * 0.4; y--) { if (rowFill[y] < maxRow * 0.55) legRows++; else break; }
      const aspect = w / h;
      shape = { aspect, legRatio: legRows / h, side: aspect > 1.15 && coverage > 0.08 };
      if (shape.side) {
        const avg = (ya, yb, xa, xb) => { let r = 0, g = 0, b = 0, n = 0; for (let y = Math.round(y0 + h * ya); y <= Math.round(y0 + h * yb); y++) for (let x = Math.round(x0 + w * xa); x <= Math.round(x0 + w * xb); x++) { const i = y * N + x; if (!isPet[i]) continue; r += rgb[i][0]; g += rgb[i][1]; b += rgb[i][2]; n++; } return n > 12 ? toHex([r / n, g / n, b / n]) : null; };
        const torsoBottom = 1 - shape.legRatio;
        zones = { back: avg(0.02, 0.22, 0.3, 0.7), belly: avg(Math.max(0.3, torsoBottom - 0.16), torsoBottom - 0.02, 0.32, 0.68) };
      }
    }
  }
  const pk = kmeans(petIdx.map((i) => lab[i]), 4, 10);
  const PK = pk.centers.length;
  const share = new Array(PK).fill(0), rgbSum = Array.from({ length: PK }, () => [0, 0, 0]), ys = Array.from({ length: PK }, () => []), cen = new Array(PK).fill(0);
  let minY = N, maxY = 0;
  const labelAt = new Int16Array(N * N).fill(-1);
  petIdx.forEach((pi, j) => { const k = pk.labels[j]; labelAt[pi] = k; share[k]++; const c = rgb[pi]; rgbSum[k][0] += c[0]; rgbSum[k][1] += c[1]; rgbSum[k][2] += c[2]; const y = Math.floor(pi / N); ys[k].push(y); minY = Math.min(minY, y); maxY = Math.max(maxY, y); const x = pi % N; const nx = (x - N / 2) / (N * 0.5), ny = (y - N * 0.55) / (N * 0.55); cen[k] += Math.exp(-(nx * nx + ny * ny) * 1.4); });
  const trans = new Array(PK).fill(0);
  for (let y = 0; y < N; y++) for (let x = 1; x < N; x++) { const a = labelAt[y * N + x - 1], b = labelAt[y * N + x]; if (a >= 0 && b >= 0 && a !== b) { trans[a]++; trans[b]++; } }
  const total = petIdx.length || 1;
  let clusters = pk.centers.map((c, k) => ({
    lab: c, share: share[k] / total, rgb: share[k] ? rgbSum[k].map((v) => v / share[k]) : [200, 190, 180],
    cy: ys[k].length ? (ys[k].reduce((a, b) => a + b, 0) / ys[k].length - minY) / Math.max(1, maxY - minY) : 0.5,
    frag: share[k] ? trans[k] / share[k] : 0, cen: share[k] ? cen[k] / share[k] : 0,
  })).filter((c) => c.share > 0.04);
  // 비슷한 색 무리는 합침 (그림자·빛 차이)
  clusters.sort((a, b) => b.share - a.share);
  const merged = [];
  for (const c of clusters) {
    // 같은 색 계열에서 밝기만 다른 무리(그늘·빛)는 합침: 색상 차이 작고 밝기 차이 20 이내
    const m = merged.find((x) => Math.hypot(x.lab[1] - c.lab[1], x.lab[2] - c.lab[2]) < (Math.hypot(c.lab[1], c.lab[2]) < 12 ? 6 : 9) && Math.abs(x.lab[0] - c.lab[0]) < 20);
    if (m) { const t = m.share + c.share; m.rgb = m.rgb.map((v, i) => (v * m.share + c.rgb[i] * c.share) / t); m.lab = m.lab.map((v, i) => (v * m.share + c.lab[i] * c.share) / t); m.cy = (m.cy * m.share + c.cy * c.share) / t; m.frag = (m.frag * m.share + c.frag * c.share) / t; m.cen = (m.cen * m.share + c.cen * c.share) / t; m.share = t; }
    else merged.push({ ...c });
  }
  clusters = merged.sort((a, b) => b.share * (0.6 + 0.8 * b.cen) - a.share * (0.6 + 0.8 * a.cen));
  let base = clusters[0] || { lab: [80, 3, 12], rgb: [210, 200, 190], share: 1, cy: 0.5, frag: 0 };
  // 진한 그림자 무리가 1등이면, 그보다 밝은 큰 무리를 주색으로
  if (clusters[1] && base.lab[0] < 20 && clusters[1].share > 0.25 && clusters[1].lab[0] > 32) base = clusters[1];
  const others = clusters.filter((c) => c !== base);
  const light = others.filter((c) => c.lab[0] - base.lab[0] > 14 && c.share > 0.08 && dE(c.lab, base.lab) > 16).sort((a, b) => b.lab[0] - a.lab[0])[0] || null;
  const chromaClose = (c) => Math.hypot(c.lab[1] - base.lab[1], c.lab[2] - base.lab[2]) < 10;
  const isShade = (c) => chromaClose(c) && ((light && c.lab[0] > Math.min(base.lab[0], light.lab[0]) && c.lab[0] < Math.max(base.lab[0], light.lab[0])) || (c.lab[0] > 40 && Math.abs(base.lab[0] - c.lab[0]) < 30)); // 같은 색의 그늘
  const secondary = others.filter((c) => c !== light && !isShade(c) && dE(c.lab, base.lab) > 22 && (c.share > 0.08 || (c.frag > 0.4 && c.share > 0.03))).sort((a, b) => b.share - a.share)[0] || null;
  let pattern = 'solid';
  const tinyFace = secondary && base.lab[0] > 75 && secondary.share < 0.12; // 하얀 아이의 눈·코·목줄
  if (light && !secondary) pattern = light.share > 0.12 ? 'bicolor' : 'solid';
  if (secondary && !tinyFace) {
    const dL = base.lab[0] - secondary.lab[0];
    const hueClose = Math.hypot(secondary.lab[1] - base.lab[1], secondary.lab[2] - base.lab[2]) < 14;
    if (secondary.frag > 0.4 && Math.abs(dL) > 30 && secondary.share < 0.4 && secondary.share > 0.045 && secondary.cy > 0.38) pattern = 'spots'; // 눈·코·목줄처럼 얼굴 쪽 작은 점은 무늬로 보지 않음
    else if (secondary.share < 0.1 && secondary.cy <= 0.38 && dL > 30) pattern = light ? 'bicolor' : 'solid';
    else if (secondary.frag > 0.5 && hueClose) pattern = 'tabby';
    else if (dL > 8 && secondary.cy < 0.32 && secondary.share < 0.3) pattern = 'mask';
    else if (dL > 8 && secondary.cy < 0.55 && light) pattern = 'saddle';
    else if (light && light.share > 0.15) pattern = 'bicolor';
    else pattern = 'patches';
  }
  if (base.lab[0] < 30 && light && light.lab[2] > 18 && light.lab[1] > 4 && light.share < 0.32) pattern = 'tanpoints'; // 검은 바탕 + 황갈색 포인트
  const conf = Math.max(0.15, Math.min(1, (coverage - 0.05) * 3.5)) * (smax > 0.15 ? 1 : 0.6);
  const colors = { base: toHex(base.rgb), light: light ? toHex(light.rgb) : null, secondary: secondary ? toHex(secondary.rgb) : null };
  return {
    colors, pattern, coverage, confidence: conf, shape, zones,
    shares: { base: base.share, light: light?.share || 0, secondary: secondary?.share || 0 },
    css: { base: hexCss(colors.base), light: colors.light != null ? hexCss(colors.light) : null, secondary: colors.secondary != null ? hexCss(colors.secondary) : null },
  };
}

function kmeans(pts, k, iters) {
  if (!pts.length) return { centers: [[70, 5, 15]], labels: [] };
  const step = Math.max(1, Math.floor(pts.length / 2400));
  const sample = pts.filter((_, i) => i % step === 0);
  // k-means++ (결정적 시작점: 가장 밝은 점부터)
  const centers = [sample.reduce((a, b) => (b[0] > a[0] ? b : a))];
  while (centers.length < k) {
    let best = null, bd = -1;
    for (const p of sample) { const dd = Math.min(...centers.map((c) => dE(p, c))); if (dd > bd) { bd = dd; best = p; } }
    if (bd < 6) break; centers.push(best.slice());
  }
  let labels = new Int16Array(pts.length);
  for (let it = 0; it < iters; it++) {
    const sum = centers.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      let bi = 0, bd = Infinity;
      for (let c = 0; c < centers.length; c++) { const dd = dE(pts[i], centers[c]); if (dd < bd) { bd = dd; bi = c; } }
      labels[i] = bi; const s = sum[bi]; s[0] += pts[i][0]; s[1] += pts[i][1]; s[2] += pts[i][2]; s[3]++;
    }
    centers.forEach((c, ci) => { const s = sum[ci]; if (s[3]) { c[0] = s[0] / s[3]; c[1] = s[1] / s[3]; c[2] = s[2] / s[3]; } });
  }
  return { centers, labels };
}

// ---------- 견종 → 몸 설계 ----------
// keys: 형태 변형 가중치, leg: 다리 길이 배율, fur: [길이, 처짐, 밀도], size: 전체 크기
const BREEDS = [
  { re: /말티즈|maltese/i, kind: 'dog', ear: 'Flop', tail: 'Plume', keys: { SnoutShort: 0.4, HeadBig: 0.35, Cheeks: 0.4 }, eye: 1.12, leg: 0.85, fur: [0.05, 0.024, 150], size: 0.85, pattern: 'solid' },
  { re: /비숑|bichon/i, kind: 'dog', ear: 'Flop', tail: 'Curl', keys: { SnoutShort: 0.35, HeadBig: 0.55, Chubby: 0.3, Cheeks: 0.6, Ruff: 0.4 }, eye: 1.08, leg: 0.9, fur: [0.06, 0.006, 120], size: 0.85 },
  { re: /푸들|poodle/i, kind: 'dog', ear: 'Long', tail: 'Curl', keys: { SnoutLong: 0.2, Slim: 0.2, NeckLong: 0.5 }, earS: 1.1, leg: 1.05, fur: [0.045, 0.004, 110], size: 0.9 },
  { re: /포메|pomeranian/i, kind: 'dog', ear: 'Point', tail: 'Plume', keys: { SnoutShort: 0.5, HeadBig: 0.4, Chubby: 0.4, Ruff: 1, Cheeks: 0.4 }, earS: 0.8, eye: 1.1, leg: 0.75, fur: [0.065, 0.01, 140], size: 0.75 },
  { re: /시츄|shih/i, kind: 'dog', ear: 'Long', tail: 'Plume', keys: { SnoutShort: 0.85, HeadBig: 0.4, MuzzleWide: 0.4, Cheeks: 0.5 }, eye: 1.15, leg: 0.75, fur: [0.06, 0.03, 140], size: 0.8 },
  { re: /요크|yorkshire|yorkie/i, kind: 'dog', ear: 'Point', tail: 'Short', keys: { SnoutShort: 0.2, Slim: 0.3 }, earS: 0.9, eye: 1.08, leg: 0.85, fur: [0.05, 0.03, 160], size: 0.75, pattern: 'tanpoints' },
  { re: /치와와|chihuahua/i, kind: 'dog', ear: 'Point', tail: 'Long', keys: { SnoutShort: 0.55, HeadBig: 0.7, Slim: 0.35 }, earS: 1.45, eye: 1.25, legT: 0.8, leg: 0.9, fur: [0.012, 0, 260], size: 0.7 },
  { re: /닥스|dachs/i, kind: 'dog', ear: 'Long', tail: 'Long', keys: { BodyLong: 1, SnoutLong: 0.6, DeepChest: 0.6 }, earS: 1.1, leg: 0.58, fur: [0.012, 0, 260], size: 0.95 },
  { re: /코기|corgi/i, kind: 'dog', ear: 'Point', tail: 'Short', keys: { BodyLong: 0.8, Chubby: 0.4, SnoutLong: 0.2, DeepChest: 0.3 }, earS: 1.35, legT: 1.15, leg: 0.58, fur: [0.02, 0.004, 220], size: 0.95, pattern: 'bicolor' },
  { re: /비글|beagle/i, kind: 'dog', ear: 'Long', tail: 'Long', keys: { SnoutLong: 0.3, MuzzleWide: 0.2 }, earS: 1.05, leg: 0.95, fur: [0.012, 0, 260], size: 0.95, pattern: 'saddle' },
  { re: /진돗|진도|jindo/i, kind: 'dog', ear: 'Point', tail: 'Curl', keys: { SnoutLong: 0.35, Ruff: 0.25, MuzzleWide: 0.15 }, leg: 1.05, fur: [0.022, 0.004, 230], size: 1.05 },
  { re: /시바|shiba/i, kind: 'dog', ear: 'Point', tail: 'Curl', keys: { Chubby: 0.2, Ruff: 0.3, Cheeks: 0.35, MuzzleWide: 0.2 }, earS: 0.9, leg: 0.95, fur: [0.02, 0.0, 250], size: 0.95, pattern: 'bicolor' },
  { re: /골든|리트리버|retriever/i, kind: 'dog', ear: 'Flop', tail: 'Plume', keys: { SnoutLong: 0.45, MuzzleWide: 0.35, DeepChest: 0.5, Ruff: 0.2 }, legT: 1.15, leg: 1.1, fur: [0.03, 0.01, 200], size: 1.15 },
  { re: /래브라도|라브라도|labrador/i, kind: 'dog', ear: 'Flop', tail: 'Long', keys: { SnoutLong: 0.4, Chubby: 0.25, MuzzleWide: 0.45, DeepChest: 0.4 }, legT: 1.2, leg: 1.1, fur: [0.012, 0, 260], size: 1.15 },
  { re: /보더|콜리|collie/i, kind: 'dog', ear: 'Rose', tail: 'Plume', keys: { SnoutLong: 0.55, Slim: 0.2, Ruff: 0.6 }, leg: 1.1, fur: [0.035, 0.012, 180], size: 1.05, pattern: 'bicolor' },
  { re: /허스키|husky|말라뮤트|malamute/i, kind: 'dog', ear: 'Point', tail: 'Plume', keys: { SnoutLong: 0.4, Ruff: 0.5, DeepChest: 0.3 }, earS: 0.95, leg: 1.12, fur: [0.03, 0.006, 200], size: 1.15, pattern: 'bicolor' },
  { re: /사모예드|samoyed/i, kind: 'dog', ear: 'Point', tail: 'Curl', keys: { Chubby: 0.35, Ruff: 1, Cheeks: 0.3 }, earS: 0.85, leg: 1.05, fur: [0.065, 0.012, 130], size: 1.1 },
  { re: /셰퍼드|shepherd/i, kind: 'dog', ear: 'Point', tail: 'Plume', keys: { SnoutLong: 0.7, BodyLong: 0.3, DeepChest: 0.8, NeckLong: 0.3 }, earS: 1.35, legT: 1.15, leg: 1.15, fur: [0.022, 0.004, 230], size: 1.2, pattern: 'saddle' },
  { re: /퍼그|pug/i, kind: 'dog', ear: 'Rose', tail: 'Curl', keys: { SnoutShort: 1, HeadBig: 0.4, Chubby: 0.5, MuzzleWide: 0.5, Cheeks: 0.5 }, eye: 1.25, legT: 1.1, leg: 0.8, fur: [0.01, 0, 260], size: 0.85, pattern: 'mask' },
  { re: /프렌치|불독|bulldog/i, kind: 'dog', ear: 'Point', tail: 'Short', keys: { SnoutShort: 0.95, HeadBig: 0.5, Chubby: 0.7, MuzzleWide: 0.6 }, earS: 1.3, eye: 1.15, legT: 1.3, leg: 0.75, fur: [0.01, 0, 260], size: 0.9 },
  { re: /슈나우저|schnauzer/i, kind: 'dog', ear: 'Fold', tail: 'Short', keys: { SnoutLong: 0.4, MuzzleWide: 0.3 }, leg: 1.0, fur: [0.03, 0.02, 180], size: 0.95 },
  { re: /스피츠|spitz/i, kind: 'dog', ear: 'Point', tail: 'Curl', keys: { SnoutShort: 0.15, Ruff: 0.9, Cheeks: 0.3 }, earS: 0.85, leg: 0.95, fur: [0.06, 0.008, 140], size: 0.9 },
  { re: /도베르만|doberman|로트와일러|rottweiler/i, kind: 'dog', ear: 'Point', tail: 'Short', keys: { SnoutLong: 0.6, DeepChest: 0.7, NeckLong: 0.4 }, earS: 1.2, leg: 1.15, fur: [0.008, 0, 260], size: 1.2, pattern: 'tanpoints' },
  { re: /믹스|mix|잡종/i, kind: 'dog', ear: 'Rose', tail: 'Long', keys: { SnoutLong: 0.2 }, leg: 1.0, fur: [0.022, 0.004, 230], size: 0.95 },
  { re: /달마|dalmatian/i, kind: 'dog', ear: 'Flop', tail: 'Long', keys: { SnoutLong: 0.4, Slim: 0.2, NeckLong: 0.3, DeepChest: 0.4 }, leg: 1.15, fur: [0.01, 0, 260], size: 1.15, pattern: 'spots' },
  // 고양이
  { re: /스코티시|폴드|fold/i, kind: 'cat', ear: 'Fold', tail: 'Cat', keys: { CatHead: 1, HeadBig: 0.3, Chubby: 0.3, Cheeks: 0.8 }, eye: 1.2, leg: 0.88, fur: [0.03, 0.004, 200], size: 0.85 },
  { re: /페르시안|persian|히말라얀/i, kind: 'cat', ear: 'Cat', tail: 'Plume', keys: { CatHead: 1, SnoutShort: 0.6, Chubby: 0.4, Cheeks: 0.9, Ruff: 0.6 }, earS: 0.8, eye: 1.2, leg: 0.8, fur: [0.07, 0.014, 130], size: 0.85 },
  { re: /먼치킨|munchkin/i, kind: 'cat', ear: 'Cat', tail: 'Cat', keys: { CatHead: 1, Cheeks: 0.4 }, eye: 1.15, leg: 0.55, fur: [0.025, 0.004, 220], size: 0.8 },
  { re: /샴|siamese/i, kind: 'cat', ear: 'Cat', tail: 'Cat', keys: { CatHead: 0.85, Slim: 0.4, NeckLong: 0.3 }, earS: 1.25, leg: 0.95, fur: [0.012, 0, 260], size: 0.8, pattern: 'mask' },
  { re: /러시안|russian/i, kind: 'cat', ear: 'Cat', tail: 'Cat', keys: { CatHead: 1, Slim: 0.25 }, earS: 1.1, eye: 1.1, leg: 0.92, fur: [0.02, 0, 240], size: 0.8 },
  { re: /치즈|태비|tabby|코숏|고등어|삼색|턱시도/i, kind: 'cat', ear: 'Cat', tail: 'Cat', keys: { CatHead: 1, Slim: 0.15, Cheeks: 0.4 }, eye: 1.1, leg: 0.9, fur: [0.022, 0, 230], size: 0.8 },
  { re: /고양이|냥이|cat|kitty/i, kind: 'cat', ear: 'Cat', tail: 'Cat', keys: { CatHead: 1, Slim: 0.15, Cheeks: 0.35 }, eye: 1.1, leg: 0.9, fur: [0.025, 0.002, 220], size: 0.8 },
];
const SPECIES_DEFAULT = {
  maltese: BREEDS[0],
  retriever: BREEDS.find((b) => /골든/.test(b.re.source)),
  shiba: BREEDS.find((b) => /시바/.test(b.re.source)),
  cat: BREEDS[BREEDS.length - 1],
};
export const CUSTOM_PET_SPECIES = Object.keys(SPECIES_DEFAULT);

export function resolvePetPlan(analysis, { species = 'maltese', text = '' } = {}) {
  const breed = BREEDS.find((b) => b.re.test(text || '')) || SPECIES_DEFAULT[species] || BREEDS[0];
  const a = analysis || { colors: { base: 0xf2e8dc, light: null, secondary: null }, pattern: 'solid', confidence: 0 };
  let pattern = a.pattern;
  // 견종 특유 무늬가 있고 사진 분석이 애매하면 견종 무늬를 사용
  if (breed.pattern && (a.confidence < 0.45 || pattern === 'solid' || pattern === 'patches')) pattern = breed.pattern; // 사진이 단색·얼룩으로만 보이면 견종 특유 무늬 사용
  if (breed.kind === 'cat' && pattern === 'spots') pattern = 'tabby';
  if (breed.kind === 'dog' && pattern === 'tabby') pattern = breed.pattern && breed.pattern !== 'bicolor' ? breed.pattern : 'saddle'; // 강아지 줄무늬는 드물어 등 무늬로 해석
  const base = a.colors.base;
  if (pattern === 'tanpoints' && !(luminance(base) < 0.3)) pattern = 'saddle'; // 블랙탄은 바탕이 어두울 때만
  let light = a.colors.light ?? lighten(base, 0.35);
  let secondary = a.colors.secondary ?? darken(base, 0.45);
  // 옆모습 전신 사진이면 실루엣에서 다리 길이·몸통 길이를 읽어 견종 기본값과 반반 섞음
  const keys = { ...breed.keys };
  let leg = breed.leg;
  const sh = a.shape;
  if (sh && sh.side && a.confidence >= 0.4) {
    const estLeg = Math.max(0.55, Math.min(1.25, 0.55 + (sh.legRatio - 0.12) * 2.4));
    leg = breed.leg * 0.5 + estLeg * 0.5;
    if (sh.aspect > 1.85) keys.BodyLong = Math.max(keys.BodyLong || 0, Math.min(1, (sh.aspect - 1.85) * 1.6));
    if (sh.aspect < 1.3) keys.Chubby = Math.max(keys.Chubby || 0, 0.25);
    // 부위별 색: 등이 더 진하면 안장 무늬 색으로, 배가 더 밝으면 밝은 색으로
    if (a.zones?.back != null && pattern === 'saddle' && luminance(a.zones.back) < luminance(base) - 0.12) secondary = a.zones.back; // 등이 확실히 더 진할 때만
    if (a.zones?.belly != null && (pattern === 'bicolor' || pattern === 'saddle') && luminance(a.zones.belly) > luminance(base) + 0.08) light = a.zones.belly;
  }
  return {
    kind: breed.kind, breedKey: breed.re.source.split('|')[0], ear: breed.ear, tail: breed.tail, keys,
    leg, size: breed.size, fur: breed.fur, pattern, earScale: breed.earS || 1, eyeScale: breed.eye || 1, legThick: breed.legT || 1,
    colors: { base, light, secondary, ear: pattern === 'mask' || pattern === 'saddle' ? secondary : darken(base, 0.12), nose: breed.kind === 'cat' && luminance(base) > 0.6 ? 0xe58a96 : 0x2a1f20 },
    analysis: a,
  };
}
const luminance = (h) => (((h >> 16) & 255) * 0.299 + ((h >> 8) & 255) * 0.587 + (h & 255) * 0.114) / 255;
const lighten = (h, t) => toHex([0, 8, 16].map((sh) => { const c = (h >> (16 - sh)) & 255; return c + (255 - c) * t; }));
const darken = (h, t) => toHex([0, 8, 16].map((sh) => ((h >> (16 - sh)) & 255) * (1 - t)));

// ---------- 털색·무늬 셰이더 ----------
const PATTERN_ID = { solid: 0, bicolor: 1, saddle: 2, patches: 3, spots: 4, mask: 5, tabby: 6, tanpoints: 7 };
const NOISE_GLSL = `
float cpHash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cpNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(cpHash(i), cpHash(i + vec3(1,0,0)), f.x), mix(cpHash(i + vec3(0,1,0)), cpHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(cpHash(i + vec3(0,0,1)), cpHash(i + vec3(1,0,1)), f.x), mix(cpHash(i + vec3(0,1,1)), cpHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float cpFbm(vec3 p){ return cpNoise(p) * 0.6 + cpNoise(p * 2.1 + 3.7) * 0.3 + cpNoise(p * 4.3 + 7.1) * 0.1; }
vec3 cpCoat(vec3 base, vec3 lightC, vec3 sec, vec4 mk, vec3 P, int pat, float seed){
  vec3 c = base;
  float edgeN = cpFbm(P * 34.0 + seed * 1.7) - 0.5; // 경계를 털처럼 자연스럽게 흐트러뜨림
  float lightW = smoothstep(0.3, 0.62, mk.g + edgeN * 0.28);
  mk.b = smoothstep(0.2, 0.7, mk.b + edgeN * 0.25);
  mk.a = smoothstep(0.25, 0.75, mk.a + edgeN * 0.3);
  if (pat == 1) { c = mix(c, lightC, max(lightW, mk.a)); }
  else if (pat == 2) { c = mix(c, sec, smoothstep(0.3, 0.62, mk.b)); c = mix(c, lightC, max(lightW * 0.9, mk.a)); }
  else if (pat == 3) { float n = cpFbm(P * 7.0 + seed); c = mix(c, sec, smoothstep(0.56, 0.6, n)); c = mix(c, lightC, lightW * 0.85); }
  else if (pat == 4) { float n = cpNoise(P * 26.0 + seed); c = mix(c, sec, smoothstep(0.7, 0.74, n) * (1.0 - mk.g * 0.6)); }
  else if (pat == 5) { float f = 1.0 - smoothstep(0.06, 0.14, distance(P, vec3(0.0, 0.5, 0.36))); f = max(f, smoothstep(0.37, 0.45, P.z) * smoothstep(0.58, 0.5, P.y));
    c = mix(c, sec, f * (1.0 - lightW * 0.5)); c = mix(c, lightC, lightW * 0.6 * (1.0 - f)); }
  else if (pat == 6) { float n = cpFbm(P * 9.0 + seed); float st = smoothstep(0.55, 0.75, sin(P.z * 62.0 + n * 7.0) * 0.5 + 0.5) * (0.35 + 0.65 * mk.b + 0.3 * (1.0 - mk.g));
    c = mix(c, sec, clamp(st, 0.0, 1.0) * 0.85); c = mix(c, lightC, lightW * 0.7); }
  else if (pat == 7) { // 블랙탄: 주둥이·가슴·발·눈썹 위 황갈색
    float brow = 0.0; for (int s = -1; s <= 1; s += 2) brow = max(brow, 1.0 - smoothstep(0.012, 0.024, distance(P, vec3(float(s) * 0.042, 0.54, 0.355))));
    c = mix(c, lightC, clamp(max(max(lightW * 0.95, mk.a), brow), 0.0, 1.0)); }
  // 실사 느낌: 털 결 따라 미세한 밝기·색 흔들림 + 등은 살짝 진하게
  float grain = cpNoise(P * 46.0 + seed) * 0.6 + cpNoise(P * 110.0) * 0.4;
  c *= 0.9 + 0.2 * grain;
  if (pat != 2) c *= mix(1.0, 0.88, clamp(mk.b * 0.8, 0.0, 1.0));
  return c;
}`;

function coatMaterial(T, srcMat, plan, partMatrix, shell) {
  // 견본 재질(광택·벨벳 효과가 있는 Physical)은 털색을 하얗게 바래게 하므로 깨끗한 Standard 재질로 새로 만듦
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, name: srcMat.name });
  const u = {
    uBase: { value: new T.Color(plan.colors.base) }, uLight: { value: new T.Color(plan.colors.light) }, uSec: { value: new T.Color(plan.colors.secondary) },
    uPat: { value: PATTERN_ID[plan.pattern] ?? 0 }, uSeed: { value: 3.1 }, uPart: { value: partMatrix },
    uFurH: { value: shell ? shell.h : 0 }, uFurLen: { value: plan.fur[0] }, uFurGrav: { value: plan.fur[1] }, uFurDens: { value: plan.fur[2] },
  };
  m.userData.coatUniforms = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 color;\nuniform mat4 uPart; uniform float uFurH; uniform float uFurLen; uniform float uFurGrav; uniform float uFurDens;\nvarying vec4 vMk; varying vec3 vP; varying vec3 vFurP;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vMk = color; vP = (uPart * vec4(position, 1.0)).xyz; vFurP = vP * uFurDens;
        ${shell ? 'transformed += normalize(objectNormal) * (uFurH * uFurLen * color.r) + vec3(0.0, -1.0, 0.0) * (uFurH * uFurH * uFurGrav * color.r);' : ''}`);
    sh.fragmentShader = 'uniform vec3 uBase; uniform vec3 uLight; uniform vec3 uSec; uniform int uPat; uniform float uSeed; uniform float uFurH;\nvarying vec4 vMk; varying vec3 vP; varying vec3 vFurP;\n' + NOISE_GLSL + '\n' +
      sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          ${shell ? `if (vMk.r < 0.08) discard; vec3 fc = fract(vFurP) - 0.5; float rnd = cpHash(floor(vFurP));
          if (rnd < uFurH * 0.9 || length(fc) > 0.62 * (1.0 - uFurH * 0.65)) discard;` : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 cpC = cpCoat(uBase, uLight, uSec, vec4(vMk.rgb, smoothstep(0.12, 0.05, vP.y)), vP, uPat, uSeed) * ${shell ? 'mix(0.72, 1.1, uFurH)' : '0.95'};
          ${shell ? 'cpC = mix(cpC, min(cpC * 1.18 + 0.03, vec3(1.0)), uFurH * uFurH * 0.6); // 털끝은 살짝 밝게' : ''}
          diffuseColor.rgb *= cpC;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += cpC * 0.2; // 노을빛 아래서도 털색이 탁해지지 않게`);
  };
  m.customProgramCacheKey = () => 'customPetCoat' + (shell ? 'S' : 'B');
  return m;
}

/** 견본을 계획대로 조립. 반환값 형태는 createPetMesh와 같음 */
export function buildCustomPet(T, template, plan, { scale = 1, furLayers = 14, emotionalFace = null, tears = [] } = {}) {
  const grp = new T.Group();
  const m = template.clone(true);
  // Blender가 흰색 COLOR_0 + 실제 마스크 COLOR_1(color_1)로 내보내는 경우 마스크를 color로 사용
  m.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.color_1) o.geometry.setAttribute('color', o.geometry.attributes.color_1); });
  m.updateMatrixWorld(true);
  const rootInv = new T.Matrix4().copy(m.matrixWorld).invert();
  const keys = plan.keys || {};
  const kw = (k) => keys[k] || 0;
  // 부품 선택
  const EARS = ['Flop', 'Point', 'Rose', 'Long', 'Fold', 'Cat'], TAILS = ['Curl', 'Long', 'Plume', 'Short', 'Cat'];
  for (const e of EARS) for (const s of ['_L', '_R']) { const o = m.getObjectByName('PET_Ear' + e + s); if (o) o.visible = e === plan.ear; }
  for (const tl of TAILS) { const o = m.getObjectByName('PET_Tail' + tl); if (o) o.visible = tl === plan.tail; }
  // 형태 변형
  const body = m.getObjectByName('PET_Body');
  const bodyMesh = body?.isMesh ? body : body?.children?.find((c) => c.isMesh);
  if (bodyMesh?.morphTargetDictionary) {
    for (const [k, v] of Object.entries(keys)) { const idx = bodyMesh.morphTargetDictionary[k]; if (idx !== undefined) bodyMesh.morphTargetInfluences[idx] = v; }
  }
  // 형태 변형에 맞춰 얼굴·귀·꼬리·다리 위치 이동 (Blender 좌표 → three: z가 앞)
  const front = 0.075 * kw('SnoutLong') - 0.07 * kw('SnoutShort') - 0.085 * kw('CatHead');
  const headFwd = 0.05 * kw('BodyLong'), rearBack = 0.09 * kw('BodyLong');
  const headScale = 1 + 0.22 * kw('HeadBig');
  const HEAD_C = new T.Vector3(0, 0.505, 0.272);
  const moveFace = (o, nose) => {
    if (!o) return; const p = o.position.clone();
    p.sub(HEAD_C).multiplyScalar(headScale).add(HEAD_C);
    p.z += headFwd + (nose ? front : front * 0.15); o.position.copy(p);
  };
  ['PET_Eye_L', 'PET_Eye_R'].forEach((n) => moveFace(m.getObjectByName(n), false));
  ['PET_Nose', 'PET_Tongue'].forEach((n) => moveFace(m.getObjectByName(n), true));
  for (const e of EARS) for (const s of ['_L', '_R']) { const eo = m.getObjectByName('PET_Ear' + e + s); moveFace(eo, false); if (eo) eo.scale.multiplyScalar(plan.earScale || 1); }
  for (const n of ['PET_Eye_L', 'PET_Eye_R']) { const eo = m.getObjectByName(n); if (eo) eo.scale.multiplyScalar(plan.eyeScale || 1); }
  const collar = m.getObjectByName('PET_Collar'), tag = m.getObjectByName('PET_Tag');
  for (const o of [collar, tag]) if (o) o.position.z += headFwd * 0.8;
  for (const tl of TAILS) { const o = m.getObjectByName('PET_Tail' + tl); if (o) o.position.z -= rearBack; }
  // 다리 길이 + 몸 높이
  const legNames = ['PET_Leg_FL', 'PET_Leg_FR', 'PET_Leg_BL', 'PET_Leg_BR'];
  const legs = legNames.map((n) => m.getObjectByName(n)).filter(Boolean);
  const drop = (1 - plan.leg) * 0.3; // 다리 윗부분(엉덩이·어깨) 높이 0.3
  for (const lg of legs) { lg.scale.set(plan.legThick || 1, plan.leg, plan.legThick || 1); if (/F[LR]$/.test(lg.name)) lg.position.z += headFwd; else lg.position.z -= rearBack; }
  for (const ch of m.children) if (!legNames.includes(ch.name)) ch.position.y -= drop;
  for (const lg of legs) lg.position.y -= drop;
  if (kw('Chubby') > 0) for (const lg of legs) lg.position.x *= 1 + 0.25 * kw('Chubby');
  if (kw('Slim') > 0) for (const lg of legs) lg.position.x *= 1 - 0.15 * kw('Slim');
  m.updateMatrixWorld(true);
  // 재질: 털 / 귀 / 코
  const furTargets = [];
  let bodyMat = null, earMat = null;
  m.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const nm = o.material.name || '';
    if (nm === 'PET_Fur' || nm === 'PET_Ear') {
      const part = new T.Matrix4().multiplyMatrices(rootInv, o.matrixWorld);
      const isEar = nm === 'PET_Ear' && /Ear/.test(o.name);
      const p2 = isEar ? { ...plan, colors: { ...plan.colors, base: plan.colors.ear } } : plan;
      const src = o.material;
      o.material = coatMaterial(T, src, p2, part, null);
      if (nm === 'PET_Fur' && !bodyMat) bodyMat = o.material; if (isEar && !earMat) earMat = o.material;
      if (o.visible !== false) furTargets.push({ mesh: o, src, plan: p2, part });
    } else if (nm === 'PET_Nose') { o.material = o.material.clone(); o.material.color.setHex(plan.colors.nose); }
  });
  for (const { mesh, src, plan: p2, part } of furTargets) {
    for (let i = 1; i <= furLayers; i++) {
      const sh = new T.Mesh(mesh.geometry, coatMaterial(T, src, p2, part, { h: i / furLayers }));
      sh.name = 'PET_FurShell'; sh.castShadow = false; sh.receiveShadow = false;
      if (mesh.morphTargetInfluences) { sh.morphTargetInfluences = mesh.morphTargetInfluences; sh.morphTargetDictionary = mesh.morphTargetDictionary; }
      mesh.add(sh);
    }
  }
  const sz = plan.size || 1;
  m.scale.setScalar(sz);
  grp.add(m);
  if (emotionalFace) { emotionalFace.position.set(0, 0.04 - drop, 0.02 + front + headFwd); emotionalFace.scale.set(0.8, 1, 1); grp.add(emotionalFace); }
  const tailPivot = m.getObjectByName('PET_Tail' + plan.tail) || new T.Group();
  const normalEyes = ['PET_Eye_L', 'PET_Eye_R'].map((n) => m.getObjectByName(n)).filter(Boolean);
  const ears = ['_L', '_R'].map((s) => m.getObjectByName('PET_Ear' + plan.ear + s)).filter(Boolean);
  grp.scale.setScalar(scale);
  return { grp, tailPivot, legs, head: bodyMesh || m, bodyMat, earMat, portraitBadge: null, normalEyes, emotionalFace, tears, petNameCanvas: null, petNameTex: null, ears, customPlan: plan };
}

/** 분석 결과 요약 문구 (토스트용) */
export function describePlan(plan) {
  const P = { solid: '단색', bicolor: '투톤', saddle: '안장 무늬', patches: '얼룩', spots: '점박이', mask: '얼굴 마스크', tabby: '줄무늬', tanpoints: '블랙탄' };
  const E = { Flop: '늘어진 귀', Point: '쫑긋 선 귀', Rose: '반접힌 귀', Long: '긴 귀', Fold: '접힌 귀', Cat: '고양이 귀' };
  return { pattern: P[plan.pattern] || plan.pattern, ear: E[plan.ear] || plan.ear };
}


// ---------- 사진과 똑같은 3D 아이 (AI 사진→3D 변환 결과 GLB) ----------
/**
 * Tripo 등 AI 사진→3D로 만든(가능하면 리깅·걷기 애니메이션 포함) GLB를 노을 언덕의 반려동물로 사용.
 * - 크기: 키(어깨 높이 기준)를 targetHeight로 맞추고, 발이 땅(y=0)에 닿게, 얼굴이 +Z(앞)를 보게 정렬
 * - 애니메이션이 있으면 걷기/뛰기 클립을 찾아 재생 (update(dt, speed)로 갱신), 없으면 몸을 살짝 통통 튀게
 * 반환값은 createPetMesh와 같은 형태 + update 함수
 */
export function buildPhotoPet(T, gltf, { targetHeight = 0.62, yaw = 0, scale = 1, emotionalFace = null, tears = [] } = {}) {
  const grp = new T.Group();
  const model = gltf.scene;
  model.traverse((o) => {
    if (!o.isMesh) return; o.castShadow = false; o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) { if (!m) continue; m.fog = true; if (m.metalness !== undefined) { m.metalness = 0; m.metalnessMap = null; } if (m.map) m.map.anisotropy = 8; if (m.map && m.emissive) { m.emissiveMap = m.map; m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.12; } m.needsUpdate = true; } // 노을빛에서도 사진 색 그대로. 털은 금속이 아님(3D 서버 모델은 금속 값이 1 로 와서 어둡고 탁해 보였음, 2026-12-31). 비스듬히 봐도 털 무늬가 뭉개지지 않게 anisotropy
  });
  const rig = gltf.animations && gltf.animations.length ? null : autoRigQuadruped(T, model); // 뼈대 없는 사진 3D 는 네발 뼈대 · 걷기를 스스로 붙임. 네발로 선 모양이 아니면 null → 통통 튀기
  const holder = new T.Group(); holder.add(model); holder.rotation.y = yaw;
  const box = new T.Box3().setFromObject(holder); const size = box.getSize(new T.Vector3());
  const s = targetHeight / Math.max(1e-6, size.y);
  holder.scale.setScalar(s);
  const box2 = new T.Box3().setFromObject(holder); const c = box2.getCenter(new T.Vector3());
  holder.position.set(-c.x, -box2.min.y, -c.z);
  grp.add(holder);
  let mixer = null, action = null;
  if (gltf.animations && gltf.animations.length) {
    mixer = new T.AnimationMixer(model);
    const pick = gltf.animations.find((a) => /walk|run|trot|move/i.test(a.name)) || gltf.animations[0];
    action = mixer.clipAction(pick); action.play();
  }
  if (emotionalFace) { emotionalFace.visible = false; } // 실사 얼굴에는 만화 표정 파츠를 겹치지 않음
  const tailPivot = new T.Group(), legs = [], normalEyes = [], ears = [];
  let bob = 0;
  const update = (dt, speed = 1) => {
    if (mixer) { action.timeScale = Math.max(0.15, speed); mixer.update(dt); }
    else if (rig) rig.update(dt, speed);
    else { bob += dt * 9 * speed; holder.position.y = -box2.min.y + Math.abs(Math.sin(bob)) * 0.025 * Math.min(1, speed); }
  };
  grp.scale.setScalar(scale);
  return { grp, tailPivot, legs, head: holder, bodyMat: null, earMat: null, portraitBadge: null, normalEyes, emotionalFace, tears, petNameCanvas: null, petNameTex: null, ears, photoModel: true, update, hasAnimation: !!(mixer || rig) };
}
