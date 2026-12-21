// 테마 공용 '별빛 추모관' (2026-12-21 김민찬 대표 · 윤태현 지시: 테마당 추모 칸 1만 개, 추모공간은 테마마다 하이라이트 건물 안에, 실내는 고급스럽게)
// (2026-12-21 재구성) 한 곳에 몰지 않고 넓은 테마 곳곳 명소 건물 7곳에 나눠 둠 → 추모관 사이사이에 체험 지점(테마별 모듈).
// 명소 건물 입구에 금빛 대문 → 들어가면 고급 실내 홀(45.5m × 48m, 천장 10m). 건물 겉 크기와 상관없이 홀 크기를 정함(작은 건물도 안은 넓게).
// 홀 하나 = 벽 12개 × (칸 10 × 6단 × 앞뒤 2면) = 1,440칸. 테마당 홀 7곳 = 10,080칸. 모든 테마 같은 모양이라 서버도 같은 규칙으로 번호를 검사.
// 자리 번호: 접두-M홀-벽면-칸-단 (예: IN-M02-07A-05-3). 벽은 북쪽 줄부터 서→동, A면 = 남쪽(입구 쪽)을 보는 면. 칸은 마주 볼 때 왼쪽부터 1번, 단은 아래부터 1단.
// 성능: 홀은 들어가 있거나 안내데스크로 볼 때만 보임. 칸 · 문 · 벽 · 기둥 · 등은 모두 InstancedMesh(홀 하나 그리기 약 30번), 점광원 없음(셰이더 다시 만들기 없음).
import { createGateKit, FLW } from './memorial-gates.js?v=20261222r1'; // 테마별 바깥 대문 · 추모 꽃 색 (2026-12-22)
export const HALL = { halls: 7, walls: 12, cols: 10, rows: 6, pitch: 1.36, W: 45.5, D: 48, H: 10 };
export const HALL_RE = /^(T2|LH|T3|PT|CN|JP|SG|IN)-M(0[1-7])-(0[1-9]|1[0-2])([AB])-(0[1-9]|10)-([1-6])$/;
const p2 = (n) => String(n).padStart(2, '0');
export function hallSeatIds(prefix) {
  const out = [];
  for (let k = 1; k <= HALL.halls; k++) for (let w = 1; w <= HALL.walls; w++) for (const f of 'AB') for (let c = 1; c <= HALL.cols; c++) for (let r = 1; r <= HALL.rows; r++) out.push(`${prefix}-M${p2(k)}-${p2(w)}${f}-${p2(c)}-${r}`);
  return out;
}
export function parseHallSeat(id) { const m = HALL_RE.exec(id || ''); return m ? { prefix: m[1], k: +m[2], w: +m[3], face: m[4], c: +m[5], row: +m[6] } : null; }
export const hallName = (h, li = 0) => (li ? `${h.en} Starlight Memorial Hall` : `${h.ko} 별빛 추모관`);
export function hallSeatLabel(halls, id, li = 0) {
  const s = parseHallSeat(id), h = s && halls.find((q) => q.k === s.k); if (!h) return id;
  return li ? `${hallName(h, 1)} · Wall ${s.w} ${s.face === 'A' ? 'front' : 'back'} · No.${s.c} · Row ${s.row}` : `${hallName(h)} · ${s.w}번 벽 ${s.face === 'A' ? '앞면' : '뒷면'} · ${s.c}번 ${s.row}단`;
}
// 벽 배치 (홀 기준, 단위 m): 2칸 줄 × 6줄, 가운데 5.6m 큰 통로(입구 → 제단) · 가운데 10m 띠(제단 · 벤치) · 양옆 6m 회랑
const SEG_X = [-9.8, 9.8], ROW_Z = [-14.51, -9.91, -5.31, 5.31, 9.91, 14.51];
export const HALL_WALLS = ROW_Z.flatMap((z) => SEG_X.map((x) => [x, z]));
const NB = { ch: 0.59, D: 0.26, y0: 0.85, rp: 0.65, core: 0.1 };
const BENCH = [[-10.5, -1.7], [10.5, -1.7], [-10.5, 1.7], [10.5, 1.7]]; // 가운데 띠의 대리석 벤치
// 테마별 색 (대리석 · 금 · 카펫 · 나무 · 벽판)
export const HALL_PAL = {
  india: { marble: '#efe7da', vein: 'rgba(150,135,118,.35)', gold: '#c9a24a', carpet: '#7a1f2b', carpet2: '#a8323a', wood: '#5a2a1c', panel: '#e9dcc6', accent: '#2f6e5a', star: '#ffe2a8', glow: 0.06 },
  china: { marble: '#efe6d6', vein: 'rgba(140,120,100,.3)', gold: '#d4a73a', carpet: '#8c1c1c', carpet2: '#b3261e', wood: '#3a1410', panel: '#7a1c18', accent: '#1f5a46', star: '#ffd890', glow: 0.2 },
  japan: { marble: '#e8e2d6', vein: 'rgba(120,115,108,.3)', gold: '#c8a44e', carpet: '#2a2a35', carpet2: '#5b2a3a', wood: '#1c1612', panel: '#d9c39a', accent: '#8a2b2b', star: '#ffe7c4', glow: 0.15 },
  usa: { marble: '#f3f1ec', vein: 'rgba(130,135,145,.3)', gold: '#c6a454', carpet: '#1d2b55', carpet2: '#8b1e2b', wood: '#3a2a22', panel: '#eef0f2', accent: '#1d2b55', star: '#e8f0ff', glow: 0.32 },
  singapore: { marble: '#eef2ef', vein: 'rgba(110,135,130,.3)', gold: '#c9a24a', carpet: '#1f4f52', carpet2: '#7a1f3a', wood: '#3a2a20', panel: '#e3ece8', accent: '#1f6f6a', star: '#dff6ff', glow: 0.25 },
  palace: { marble: '#ece6da', vein: 'rgba(130,120,105,.3)', gold: '#c9a24a', carpet: '#7a1f22', carpet2: '#2f6e5a', wood: '#4a1e14', panel: '#e6d6b8', accent: '#2f6e5a', star: '#ffe6b0', glow: 0.05 },
  lighthouse: { marble: '#f4ece2', vein: 'rgba(150,120,110,.3)', gold: '#d2a45a', carpet: '#1f2f52', carpet2: '#a84a3e', wood: '#3a2430', panel: '#f1e4d6', accent: '#2c4a6e', star: '#ffe1c4', glow: 0.1 },
  garden: { marble: '#eef0e8', vein: 'rgba(120,130,115,.3)', gold: '#c9a24a', carpet: '#3a4f2a', carpet2: '#7a4a1f', wood: '#3a2a1a', panel: '#e8e6d8', accent: '#4a6e3a', star: '#fff2c8', glow: 0.08 },
};
const TXT = {
  enter: (h) => [`✨ ${hallName(h)}에 들어왔어요. 칸을 누르면 아이 자리를 등록할 수 있어요. 입구 문으로 나가요.`, `✨ Welcome to ${hallName(h, 1)}. Tap a niche to register a place. Exit through the entrance door.`],
  altar: ['🕯️ 별빛 제단에 촛불을 올렸어요. 이곳의 모든 아이들이 따뜻한 빛 속에서 편히 쉬기를.', '🕯️ You lit a candle at the starlight altar. May every little one here rest in warm light.'],
  portal: (h) => [`🚪 ${hallName(h)} 입구예요. 문 안으로 걸어 들어가거나 문을 눌러 주세요.`, `🚪 Entrance to ${hallName(h, 1)}. Walk in or tap the door.`],
};

export function createMemorialHalls({ T, scene, prefix, halls, palette = 'india', geo = null, mats = null, obs = null, notify = () => {}, langIdx = () => 0, HY = -400 }) {
  const C0 = HALL_PAL[palette] || HALL_PAL.india, C = C0, W = HALL.W, D = HALL.D, HH = HALL.H, P = HALL.pitch, ROWS = HALL.rows;
  const WH = NB.y0 + (ROWS - 1) * NB.rp + NB.ch / 2 + 0.3; // 칸 벽 높이 ≈ 4.5m
  const owned = [], own = (x) => (owned.push(x), x), byId = new Map(), H = [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s3 = new T.Vector3(), one = new T.Vector3(1, 1, 1), col = new T.Color();
  const li = () => (langIdx() ? 1 : 0);
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = own(new T.CanvasTexture(c)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const rnd = (() => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  // ---- 재질 (공용 1벌) ----
  const marbleT = tex(512, 512, (g, w, h) => { g.fillStyle = C.marble; g.fillRect(0, 0, w, h); g.strokeStyle = C.vein; for (let k = 0; k < 14; k++) { g.lineWidth = 0.6 + rnd() * 1.6; let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.3) * 70; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(90,70,50,.35)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = C.gold; for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 18, y); g.lineTo(x, y + 18); g.lineTo(x - 18, y); g.fill(); } }, [W / 3, D / 3]);
  const carpetT = tex(256, 512, (g, w, h) => { g.fillStyle = C.carpet; g.fillRect(0, 0, w, h); g.fillStyle = C.gold; g.fillRect(14, 0, 10, h); g.fillRect(w - 24, 0, 10, h); g.fillStyle = C.carpet2; g.fillRect(34, 0, 6, h); g.fillRect(w - 40, 0, 6, h); g.strokeStyle = C.gold; g.lineWidth = 3; for (let y = 32; y < h; y += 128) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 44, y + 64); g.lineTo(w / 2, y + 128); g.lineTo(w / 2 - 44, y + 64); g.closePath(); g.stroke(); g.beginPath(); g.arc(w / 2, y + 64, 12, 0, 7); g.stroke(); } });
  // 장식판(각 칸 사이 아치 안): 짙은 바탕 · 금 격자 · 꽃 무늬 · 2겹 금테 (종교 글자 없이 기하 · 꽃 무늬만)
  const ornT = tex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, C.accent); gr.addColorStop(1, C.wood); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = C.gold; g.globalAlpha = 0.55; g.lineWidth = 1.5; for (let y = 40; y < h; y += 28) for (let x = 14; x < w; x += 28) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.closePath(); g.stroke(); } g.globalAlpha = 1; g.fillStyle = C.gold; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 34, h * 0.42 + Math.sin(a) * 34, 22, 8, a, 0, 7); g.fill(); } g.fillStyle = C.star; g.beginPath(); g.arc(w / 2, h * 0.42, 18, 0, 7); g.fill(); g.strokeStyle = C.gold; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40); });
  const medalT = tex(1024, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2; for (const [r, c] of [[500, C.gold], [488, C.carpet], [440, C.gold], [430, C.marble], [300, C.gold], [292, C.carpet2]]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); } g.fillStyle = C.gold; for (let k = 0; k < 32; k++) { const a = (k / 32) * 6.283; g.save(); g.translate(cx + Math.cos(a) * 365, cy + Math.sin(a) * 365); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 58, 16, 0, 0, 7); g.fill(); g.restore(); } g.strokeStyle = C.gold; g.lineWidth = 5; for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290); g.stroke(); } g.fillStyle = C.gold; g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.fill(); });
  const panelT = tex(512, 512, (g, w, h) => { g.fillStyle = C.panel; g.fillRect(0, 0, w, h); g.fillStyle = C.wood; g.fillRect(0, h * 0.72, w, h * 0.28); g.strokeStyle = C.gold; g.lineWidth = 4; g.strokeRect(40, 40, w - 80, h * 0.6); g.strokeRect(54, 54, w - 108, h * 0.6 - 28); g.lineWidth = 3; g.strokeRect(30, h * 0.76, w - 60, h * 0.18); g.fillStyle = C.gold; g.fillRect(0, h * 0.7, w, 8); g.beginPath(); g.arc(w / 2, 40 + h * 0.3, 46, 0, 7); g.globalAlpha = 0.25; g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 40 + h * 0.3, 46, 0, 7); g.stroke(); g.globalAlpha = 0.5; for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 52, 40 + h * 0.3 + Math.sin(a) * 52); g.lineTo(w / 2 + Math.cos(a) * 110, 40 + h * 0.3 + Math.sin(a) * 110); g.stroke(); } g.globalAlpha = 1; for (let x = 20; x < w; x += 40) { g.beginPath(); g.arc(x, h * 0.83, 9, 0, 7); g.fill(); } }, [W / 6.5, 1]);
  const panelSideT = panelT.clone(); panelSideT.repeat.set(D / 6, 1); panelSideT.needsUpdate = true; own(panelSideT);
  const cofferT = tex(256, 256, (g, w, h) => { g.fillStyle = C.wood; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45); gr.addColorStop(0, C.panel); gr.addColorStop(1, C.wood); g.fillStyle = gr; g.fillRect(28, 28, w - 56, h - 56); g.strokeStyle = C.gold; g.lineWidth = 6; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 2; g.strokeRect(40, 40, w - 80, h - 80); g.fillStyle = C.gold; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * 26, h / 2 + Math.sin(a) * 26, 16, 6, a, 0, 7); g.fill(); } g.beginPath(); g.arc(w / 2, h / 2, 14, 0, 7); g.fill(); for (const [x, y] of [[22, 22], [w - 22, 22], [22, h - 22], [w - 22, h - 22]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }, [W / 4.55, D / 4.8]);
  const starT = tex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(0.35, C.star); gr.addColorStop(1, '#0d1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let k = 0; k < 90; k++) { const a = rnd() * 6.283, r = 40 + rnd() * 88; g.globalAlpha = 0.4 + rnd() * 0.6; g.fillRect(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 2, 2); } g.globalAlpha = 1; });
  const doorT = tex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const m = 11, sp = h * 0.5, t = 7, a = w / 2 - m, k = sp - t; const arch = () => { g.beginPath(); g.moveTo(m, h - 5); g.lineTo(m, sp); g.bezierCurveTo(m, sp - k * 0.55, w / 2 - a * 0.25, t + k * 0.12, w / 2, t); g.bezierCurveTo(w / 2 + a * 0.25, t + k * 0.12, w - m, sp - k * 0.55, w - m, sp); g.lineTo(w - m, h - 5); g.closePath(); }; g.save(); g.beginPath(); g.rect(0, 0, w, h); arch(); g.clip('evenodd'); g.strokeStyle = C.gold; g.lineWidth = 3; for (let x = -h; x < w + h; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); } g.restore(); arch(); g.strokeStyle = C.gold; g.lineWidth = 6; g.stroke(); g.fillStyle = C.gold; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 6, w, 6); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); });
  doorT.colorSpace = T.SRGBColorSpace;
  const M = {
    floor: own(new T.MeshStandardMaterial({ map: marbleT, roughness: 0.18, metalness: 0.05 })),
    carpet: own(new T.MeshStandardMaterial({ map: carpetT, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })),
    panel: own(new T.MeshStandardMaterial({ map: panelT, roughness: 0.45 })), panelS: own(new T.MeshStandardMaterial({ map: panelSideT, roughness: 0.45 })),
    coffer: own(new T.MeshStandardMaterial({ map: cofferT, roughness: 0.5, emissive: 0x1a1208, emissiveIntensity: 0.4, side: T.DoubleSide })),
    star: own(new T.MeshBasicMaterial({ map: starT })),
    stone: own(new T.MeshStandardMaterial({ color: C.marble, roughness: 0.22, metalness: 0.04 })),
    wood: own(new T.MeshStandardMaterial({ color: C.wood, roughness: 0.35, metalness: 0.05 })),
    gold: own(new T.MeshStandardMaterial({ color: C.gold, roughness: 0.22, metalness: 0.95, emissive: 0x2a1e06, emissiveIntensity: 0.5 })),
    lamp: own(new T.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffcf8a, emissiveIntensity: 1.5 })),
    crystal: own(new T.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xcfe2ff, emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.3 })),
    door: own(new T.MeshStandardMaterial({ map: doorT, alphaTest: 0.5, metalness: 0.6, roughness: 0.3, emissive: 0x4a3410, emissiveIntensity: 0.6 })),
    flame: own(new T.MeshBasicMaterial({ color: 0xffb347 })),
    portal: own(new T.MeshBasicMaterial({ map: starT, transparent: true, opacity: 0.88, side: T.DoubleSide, depthWrite: false })),
    accent: own(new T.MeshStandardMaterial({ color: C.accent, roughness: 0.4 })),
    orn: own(new T.MeshStandardMaterial({ map: ornT, roughness: 0.35, metalness: 0.25, emissive: 0x140c04, emissiveIntensity: 0.6 })),
    medal: own(new T.MeshStandardMaterial({ map: medalT, transparent: true, alphaTest: 0.5, roughness: 0.25, metalness: 0.35, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })),
    glass: own(new T.MeshStandardMaterial({ color: C.star, emissive: C.star, emissiveIntensity: 0.55, transparent: true, opacity: 0.55, roughness: 0.1, side: T.DoubleSide, depthWrite: false })),
  };
  // 칸 모양을 테마가 안 주면(궁궐 · 미국) 기본: 상아 대리석 함 (안쪽 벽 · 앞 테두리)
  if (!geo) { geo = own(new T.BoxGeometry(1.3, 0.59, NB.D - 0.04).translate(0, 0, (NB.D - 0.04) / 2)); /* 금 격자 문(앞 0.012m 안쪽)이 보이게 조금 얕게 */ const nT = tex(256, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.45, 8, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, C.panel); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = C.gold; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8); g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = C.gold; g.fillRect(w / 2 - 34, h - 30, 68, 14); for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }); mats = own(new T.MeshStandardMaterial({ map: nT, roughness: 0.35, metalness: 0.05, emissive: 0xffffff, emissiveMap: nT, emissiveIntensity: (C.glow ?? 0.1) + 0.12 })); }
  // 밤 테마(미국 · 싱가포르 · 중국)는 장면 빛이 어두워 실내가 칙칙해 보임 → 대리석 · 벽판 · 나무에 은은한 자체 밝기 (점광원 없이)
  M.door.emissiveIntensity = 0.6 + (C.glow ?? 0.1) * 2; for (const m of [M.floor, M.panel, M.panelS, M.stone, M.wood, M.orn]) { m.emissive = new T.Color(m.map ? 0xffffff : m.color); if (m.map) m.emissiveMap = m.map; m.emissiveIntensity = C.glow ?? 0.1; }
  if ((C.glow ?? 0.1) >= 0.12) { M.gold.emissive.set(C.gold); M.gold.emissiveIntensity = C.glow * 0.6; } // 밤 테마(중국 · 일본 · 미국 · 싱가포르): 환경 반사가 없어 금속 금이 검게 보이던 것 → 금빛 자체 밝기
  const arcG = own(new T.TorusGeometry(1, 0.045, 8, 28, Math.PI)), domeG = own(new T.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2));
  const urnG = own(new T.LatheGeometry([[0, 0], [0.2, 0], [0.24, 0.08], [0.16, 0.2], [0.3, 0.45], [0.34, 0.62], [0.22, 0.78], [0.26, 0.84], [0, 0.84]].map(([x, y]) => new T.Vector2(x, y)), 16));
  const G = { box: own(new T.BoxGeometry(1, 1, 1)), cyl: own(new T.CylinderGeometry(0.5, 0.5, 1, 16)), ball: own(new T.SphereGeometry(0.5, 14, 10)), oct: own(new T.OctahedronGeometry(0.5, 0)), cone: own(new T.ConeGeometry(0.5, 1, 8)), torus: own(new T.TorusGeometry(1, 0.05, 8, 40)), plane: own(new T.PlaneGeometry(1, 1)) };
  e.order = 'YXZ'; // 눕힌 뒤 돌림 (바닥 카펫 · 고리)
  const instOf = (g, m, list, name, parent) => { const o = new T.InstancedMesh(g, m, list.length); o.name = name; list.forEach((t, i) => { e.set(t[7] || 0, t[3] || 0, t[8] || 0); q.setFromEuler(e); m4.compose(v.set(t[0], t[1], t[2]), q, s3.set(t[4], t[5], t[6])); o.setMatrixAt(i, m4); }); o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); parent.add(o); return o; };
  const mesh = (g, m, x, y, z, sx, sy, sz, ry = 0, rx = 0, parent) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, 0, 'YXZ'); parent.add(o); return o; };
  const oct8 = own(new T.CylinderGeometry(0.5, 0.5, 1, 8));
  const nameTex = (h) => tex(1024, 256, (g, w, hh) => { g.fillStyle = C.wood; g.fillRect(0, 0, w, hh); g.strokeStyle = C.gold; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, hh - 24); g.fillStyle = C.gold; g.textAlign = 'center'; const t = `${h.ko} 별빛 추모관`; let fs = 76; do { g.font = `800 ${fs}px "Noto Serif KR","Nanum Myeongjo",Batang,serif`; fs -= 4; } while (g.measureText(t).width > w - 90 && fs > 36); g.fillText(t, w / 2, 122); g.font = '600 42px "Noto Serif KR",Batang,serif'; g.fillText(`Starlight Memorial Hall · ${(HALL.walls * HALL.cols * HALL.rows * 2).toLocaleString()}칸`, w / 2, 200); });
  const alt = { flames: [], boost: 0, spin: [] };
  const GATE = createGateKit({ T, own, tex, C, M, G, domeG, urnG, oct8, palette }), gateM = []; // 테마별 대문 모양 · 이름판 자리
  // ---- 실내 분위기 (2026-12-22): 별빛 천창 빛줄기 · 떠다니는 먼지 · 등 빛 번짐 · 테마 추모 꽃다발(대문과 같은 꽃, 빨강 없음). 홀마다 그리기 +3번, 점광원 없음
  const FCOL = FLW[palette] || FLW.india, flowerG = own(new T.DodecahedronGeometry(1, 0)), leafG = own(new T.ConeGeometry(0.5, 1, 4).translate(0, 0.5, 0));
  const flowerM = own(new T.MeshStandardMaterial({ roughness: 0.72 })), leafM = own(new T.MeshStandardMaterial({ color: 0x3e6b36, roughness: 0.8, side: T.DoubleSide, emissive: 0x3e6b36, emissiveIntensity: C.glow ?? 0.1 }));
  const fGlow = { value: C.glow ?? 0.1 }; flowerM.onBeforeCompile = (sh) => { sh.uniforms.uFGlow = fGlow; sh.fragmentShader = 'uniform float uFGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uFGlow;'); }; // 꽃도 벽처럼 은은한 자체 밝기(꽃 색 그대로): 밤 테마에서 흰 꽃이 파랗게 죽던 것
  const bouquet = (hd, lv, cx, cy, cz, n, rad, sd) => { for (let k = 0; k < n; k++) { const h = 1 - (k + 0.5) / n, r = Math.sqrt(1 - h * h), a = k * 2.39996 + sd; hd.push([cx + Math.cos(a) * r * rad, cy + h * rad * 0.85, cz + Math.sin(a) * r * rad, 0.068 + 0.008 * ((k * 7) % 5), k + Math.round(sd)]); } for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + sd; lv.push([cx + Math.cos(a) * rad * 0.55, cy - 0.1, cz + Math.sin(a) * rad * 0.55, a]); } };
  const flowersOf = (hd, lv, parent) => { const fo = new T.InstancedMesh(flowerG, flowerM, hd.length), lf = new T.InstancedMesh(leafG, leafM, lv.length); fo.name = 'mh-flowers'; lf.name = 'mh-leaves';
    hd.forEach((t, i) => { e.set(t[4] * 0.7, t[4] * 1.3, 0); q.setFromEuler(e); m4.compose(v.set(t[0], t[1], t[2]), q, s3.set(t[3], t[3] * 0.8, t[3])); fo.setMatrixAt(i, m4); fo.setColorAt(i, col.setHex(FCOL[t[4] % FCOL.length])); });
    lv.forEach((t, i) => { e.set(1.05, Math.PI / 2 - t[3], 0); q.setFromEuler(e); m4.compose(v.set(t[0], t[1], t[2]), q, s3.set(0.12, 0.36, 0.05)); lf.setMatrixAt(i, m4); });
    for (const o of [fo, lf]) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); parent.add(o); } fo.instanceColor.needsUpdate = true; };
  const FXU = { uT: { value: 0 }, uPx: { value: 450 } }, bufSz = new T.Vector2(), pxOf = (r) => { r.getDrawingBufferSize(bufSz); FXU.uPx.value = bufSz.y * 0.5; }; // 점 크기를 화면 높이로 (폰 고해상도에서도 같은 크기)
  const FXG = { shaft: own(new T.CylinderGeometry(6.6, 4.6, HH - 0.3, 48, 1, true)), dust: own(new T.BufferGeometry()), glow: null };
  { const p = [], s = []; for (let k = 0; k < 220; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 6.2; p.push(Math.cos(a) * r, 0.8 + rnd() * (HH - 1.8), Math.sin(a) * r); s.push(rnd()); } FXG.dust.setAttribute('position', new T.Float32BufferAttribute(p, 3)); FXG.dust.setAttribute('aS', new T.Float32BufferAttribute(s, 1)); }
  const fxM = (uniforms, vertexShader, fragmentShader, side = T.FrontSide) => own(new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  const shaftM = fxM({ uT: FXU.uT, uC: { value: new T.Color(C.star).lerp(new T.Color(0xfff6e6), 0.5) }, uA: { value: 1.0 } },
    'varying vec2 vU; varying float vF; void main() { vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    'uniform float uT; uniform vec3 uC; uniform float uA; varying vec2 vU; varying float vF; void main() { float r = pow(0.5 + 0.5 * sin(vU.x * 56.549 + uT * 0.21), 3.0) * (0.55 + 0.45 * sin(vU.x * 25.133 - uT * 0.13)); float v = (0.22 + 0.78 * pow(vU.y, 1.4)) * smoothstep(0.0, 0.16, vU.y); gl_FragColor = vec4(uC, v * (0.18 + 0.82 * r) * pow(vF, 1.2) * uA); }', T.DoubleSide);
  const dustM = fxM({ uT: FXU.uT, uPx: FXU.uPx, uH: { value: HH } },
    'attribute float aS; uniform float uT; uniform float uPx; uniform float uH; varying float vA; void main() { vec3 p = position; p.y = 0.8 + mod(p.y - 0.8 + uT * (0.04 + 0.07 * aS), uH - 1.8); p.x += sin(uT * 0.21 + aS * 40.0) * 0.45; p.z += cos(uT * 0.17 + aS * 23.0) * 0.45; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * projectionMatrix[1][1] * (0.01 + 0.016 * fract(aS * 7.31)) / max(0.6, -mv.z); vA = smoothstep(0.8, 1.8, p.y) * (1.0 - smoothstep(uH - 2.4, uH - 1.0, p.y)) * (0.3 + 0.7 * abs(sin(uT * (0.35 + aS) + aS * 50.0))); }',
    'varying float vA; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.93, 0.78, (1.0 - smoothstep(0.08, 0.5, d)) * vA * 0.8); }');
  const glowM = fxM({ uT: FXU.uT, uPx: FXU.uPx },
    'attribute float aZ; attribute vec3 aC; uniform float uT; uniform float uPx; varying vec3 vC; void main() { vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * projectionMatrix[1][1] * aZ * (0.95 + 0.05 * sin(uT * 1.7 + position.x * 3.1 + position.z)) / max(0.6, -mv.z); }',
    'varying vec3 vC; void main() { vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0; if (d > 1.0) discard; gl_FragColor = vec4(vC, (exp(-d * 4.0) - 0.018) * 0.7); }');
  halls.forEach((h, hi) => {
    const R = new T.Group(); R.name = 'mh-' + h.k; R.position.set(hi * 100 - 300, HY, 2400); R.visible = false; scene.add(R);
    const ox = R.position.x, oz = R.position.z;
    // 바닥 · 카펫(입구 → 제단 큰 길 + 가운데 띠) · 벽 · 천장 · 별빛 천창
    mesh(G.plane, M.floor, 0, 0, 0, W, D, 1, 0, -Math.PI / 2, R);
    const cp = (x, z, w, d, ry = 0) => { const o = mesh(G.plane, M.carpet, x, 0.012, z, w, d, 1, ry, -Math.PI / 2, R); return o; };
    cp(0, 12, 4.2, 24); cp(0, -12, 4.2, 24); cp(0, 0, 4.2, W - 4, Math.PI / 2); for (const x of [-20, 20]) cp(x, 0, 2.6, D - 6);
    mesh(G.plane, M.medal, 0, 0.016, 0, 9.6, 9.6, 1, 0, -Math.PI / 2, R); // 제단 둘레 금 메달리온 바닥 무늬
    for (const [x, z, ry, len, m] of [[0, -D / 2, 0, W, M.panel], [0, D / 2, Math.PI, W, M.panel], [-W / 2, 0, Math.PI / 2, D, M.panelS], [W / 2, 0, -Math.PI / 2, D, M.panelS]]) mesh(G.plane, m, x, HH / 2, z, len, HH, 1, ry, 0, R);
    const ceil = mesh(G.plane, M.coffer, 0, HH, 0, W, D, 1, 0, Math.PI / 2, R);
    const dome = mesh(G.cyl, M.star, 0, HH - 0.03, 0, 14, 0.04, 14, 0, 0, R); // 천장판보다 5cm 아래 (같은 높이라 줄무늬로 깜빡이던 것)
    // 둘레 기둥(금 머리 · 받침) · 벽등 · 천장 테두리 금띠
    const pil = [], cap = [], base = [], sconce = [], band = [];
    const arcs = [], orns = [], rings2 = [];
    for (let x = -W / 2 + 3.25; x < W / 2; x += 6.5) for (const z of [-D / 2 + 0.06, D / 2 - 0.06]) { if (Math.abs(x) < 3 && z > 0) continue; const ry = z < 0 ? 0 : Math.PI; arcs.push([x, 5.3, z + (z < 0 ? 0.08 : -0.08), ry, 2.65, 2.65, 1], [x, 5.3, z + (z < 0 ? 0.1 : -0.1), ry, 2.35, 2.35, 1]); orns.push([x, 4.4, z + (z < 0 ? 0.07 : -0.07), ry, 2.6, 3.8, 1]); }
    for (let z = -D / 2 + 3; z < D / 2; z += 6) for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) { const ry = x < 0 ? Math.PI / 2 : -Math.PI / 2; arcs.push([x + (x < 0 ? 0.08 : -0.08), 5.3, z, ry, 2.45, 2.45, 1], [x + (x < 0 ? 0.1 : -0.1), 5.3, z, ry, 2.15, 2.15, 1]); orns.push([x + (x < 0 ? 0.07 : -0.07), 4.4, z, ry, 2.4, 3.8, 1]); }
    for (let x = -W / 2 + 6.5; x < W / 2 - 1; x += 6.5) for (const z of [-D / 2 + 0.3, D / 2 - 0.3]) { pil.push([x, HH / 2, z, 0, 0.9, HH, 0.5]); cap.push([x, HH - 0.35, z, 0, 1.2, 0.5, 0.75]); base.push([x, 0.3, z, 0, 1.15, 0.6, 0.72]); sconce.push([x, 3.1, z + (z < 0 ? 0.45 : -0.45), 0, 0.32, 0.42, 0.32]); }
    for (let z = -D / 2 + 6; z < D / 2 - 1; z += 6) for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) { pil.push([x, HH / 2, z, 0, 0.5, HH, 0.9]); cap.push([x, HH - 0.35, z, 0, 0.75, 0.5, 1.2]); base.push([x, 0.3, z, 0, 0.72, 0.6, 1.15]); sconce.push([x + (x < 0 ? 0.45 : -0.45), 3.1, z, 0, 0.32, 0.42, 0.32]); }
    band.push([0, HH - 0.12, -D / 2 + 0.06, 0, W, 0.24, 0.12], [0, HH - 0.12, D / 2 - 0.06, 0, W, 0.24, 0.12], [-W / 2 + 0.06, HH - 0.12, 0, 0, 0.12, 0.24, D], [W / 2 - 0.06, HH - 0.12, 0, 0, 0.12, 0.24, D], [0, 0.06, -D / 2 + 0.05, 0, W, 0.12, 0.1], [0, 0.06, D / 2 - 0.05, 0, W, 0.12, 0.1]);
    for (const p of pil) rings2.push([p[0], 1.2, p[2], 0, p[4] + 0.12, 0.12, p[6] + 0.12], [p[0], HH - 1.0, p[2], 0, p[4] + 0.12, 0.12, p[6] + 0.12]);
    instOf(arcG, M.gold, arcs, 'mh-arches', R); instOf(G.plane, M.orn, orns, 'mh-ornaments', R); instOf(G.box, M.gold, rings2, 'mh-pilrings', R);
    instOf(G.box, M.stone, pil, 'mh-pilasters', R); instOf(G.box, M.gold, cap, 'mh-caps', R); instOf(G.box, M.wood, base, 'mh-bases', R); instOf(G.ball, M.lamp, sconce, 'mh-sconces', R); instOf(G.box, M.gold, band, 'mh-bands', R);
    // 샹들리에 6개: 금 고리 2겹 + 수정 방울 + 등
    const ring = [], drops = [], bulbs = [], rods = [];
    for (const x of [-12, 0, 12]) for (const z of [-15, 15]) { rods.push([x, HH - 0.6, z, 0, 0.05, 1.2, 0.05]); ring.push([x, HH - 1.3, z, 0, 1.3, 1.3, 1.3, Math.PI / 2], [x, HH - 1.75, z, 0, 0.85, 0.85, 0.85, Math.PI / 2]); for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283, r = k % 2 ? 1.3 : 0.85, y = k % 2 ? HH - 1.55 : HH - 2.0; drops.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r, a, 0.16, 0.34, 0.16]); } for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; bulbs.push([x + Math.cos(a) * 1.3, HH - 1.18, z + Math.sin(a) * 1.3, 0, 0.16, 0.22, 0.16]); } drops.push([x, HH - 2.4, z, 0, 0.4, 0.9, 0.4]); }
    // 별빛 천창 둘레: 금 고리 3겹 + 금 살 24개 + 색유리 띠
    for (const r of [7.2, 7.6, 8.4]) ring.push([0, HH - 0.08, 0, 0, r, r, r, Math.PI / 2]);
    const ribs = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; ribs.push([Math.cos(a) * 7.8, HH - 0.1, Math.sin(a) * 7.8, -a, 1.2, 0.08, 0.1]); }
    instOf(G.box, M.gold, ribs, 'mh-ribs', R); mesh(own(new T.RingGeometry(7.2, 8.4, 48)), M.glass, 0, HH - 0.12, 0, 1, 1, 1, 0, Math.PI / 2, R);
    instOf(G.box, M.gold, rods, 'mh-rods', R); instOf(G.torus, M.gold, ring, 'mh-rings', R); instOf(G.oct, M.crystal, drops, 'mh-crystals', R); instOf(G.ball, M.lamp, bulbs, 'mh-bulbs', R);
    // 칸 벽 24개 (상아 대리석 몸통 · 짙은 나무 받침 · 금 띠 · 양끝 기둥 위 수정 등)
    const L = HALL.cols * P, core = [], plinth = [], capW = [], bandW = [], posts = [], lampsW = [], list = [], finials = [], postRings = [], urns = [];
    HALL_WALLS.forEach(([cx, cz], wi) => {
      core.push([cx, WH / 2, cz, 0, L + 0.2, WH, NB.core]); plinth.push([cx, 0.25, cz, 0, L + 0.45, 0.5, NB.core + 2 * NB.D + 0.22]);
      capW.push([cx, WH + 0.11, cz, 0, L + 0.55, 0.22, NB.core + 2 * NB.D + 0.32]); bandW.push([cx, WH - 0.06, cz, 0, L + 0.22, 0.06, NB.core + 2 * NB.D + 0.04], [cx, 0.53, cz, 0, L + 0.47, 0.05, NB.core + 2 * NB.D + 0.24]);
      for (const sd of [-1, 1]) { const px = cx + sd * (L / 2 + 0.4); posts.push([px, (WH + 0.6) / 2, cz, 0, 0.42, WH + 0.6, 0.42]); lampsW.push([px, WH + 0.85, cz, 0, 0.34, 0.5, 0.34]); finials.push([px, WH + 1.3, cz, 0, 0.16, 0.42, 0.16]); postRings.push([px, 0.9, cz, 0, 0.5, 0.08, 0.5], [px, WH + 0.5, cz, 0, 0.52, 0.1, 0.52]); }
      for (const fz of [-1, 1]) for (const sd of [-1, 1]) urns.push([cx + sd * (L / 2 + 0.4), 0, cz + fz * 0.95, 0, 1, 1, 1]);
      for (const face of ['A', 'B']) { const fz = face === 'A' ? 1 : -1, ry = face === 'A' ? 0 : Math.PI;
        for (let c = 1; c <= HALL.cols; c++) { const u = fz * (-L / 2 + (c - 0.5) * P);
          for (let r = 1; r <= ROWS; r++) { const st = { id: `${prefix}-M${p2(h.k)}-${p2(wi + 1)}${face}-${p2(c)}-${r}`, k: h.k, w: wi + 1, face, c, row: r, lx: cx + u, ly: NB.y0 + (r - 1) * NB.rp, lz: cz + fz * NB.core / 2, fz, ry, inst: list.length }; st.x = ox + st.lx; st.y = HY + st.ly; st.z = oz + st.lz; list.push(st); byId.set(st.id, st); } } }
    });
    instOf(G.box, M.stone, core, 'mh-cores', R); instOf(G.box, M.wood, plinth, 'mh-plinths', R); instOf(G.box, M.wood, capW, 'mh-wallcaps', R); instOf(G.box, M.gold, bandW, 'mh-wallbands', R); instOf(G.cyl, M.stone, posts, 'mh-posts', R); instOf(G.ball, M.crystal, lampsW, 'mh-postlamps', R); instOf(G.cone, M.gold, finials, 'mh-finials', R); instOf(G.cyl, M.gold, postRings, 'mh-postrings', R);
    instOf(urnG, M.gold, urns, 'mh-urns', R);
    const fh = [], fl = []; urns.forEach((u, i) => bouquet(fh, fl, u[0], 0.9, u[2], 15, 0.29, i * 1.7)); // 벽 끝 금 꽃병 꽃다발
    const niches = new T.InstancedMesh(geo, mats, list.length), doors = new T.InstancedMesh(own(new T.PlaneGeometry(1.2, 0.5).translate(0, 0, NB.D - 0.012)), M.door, list.length); niches.name = 'mh-niches'; doors.name = 'mh-doors';
    list.forEach((st, i) => { e.set(0, st.ry, 0); q.setFromEuler(e); m4.compose(v.set(st.lx, st.ly, st.lz), q, one); niches.setMatrixAt(i, m4); doors.setMatrixAt(i, m4); niches.setColorAt(i, col.setRGB(1, 1, 1)); });
    for (const o of [niches, doors]) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); R.add(o); } niches.instanceColor.needsUpdate = true;
    // 가운데 별빛 제단: 팔각 대리석 2단 + 금테 + 빛나는 별 + 촛불 24개 + 꽃 · 양옆 벤치
    mesh(oct8, M.stone, 0, 0.3, 0, 7.2, 0.6, 7.2, Math.PI / 8, 0, R);
    mesh(oct8, M.gold, 0, 0.62, 0, 7.36, 0.05, 7.36, Math.PI / 8, 0, R); mesh(oct8, M.stone, 0, 0.95, 0, 4.4, 0.6, 4.4, Math.PI / 8, 0, R); mesh(oct8, M.gold, 0, 1.27, 0, 4.56, 0.05, 4.56, Math.PI / 8, 0, R);
    mesh(G.cyl, M.wood, 0, 1.9, 0, 0.9, 1.3, 0.9, 0, 0, R); const star = mesh(G.oct, M.crystal, 0, 3.05, 0, 1.1, 1.6, 1.1, 0, 0, R); star.name = 'mh-star';
    { const cols = [], cr = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + Math.PI / 8; cols.push([Math.cos(a) * 3.45, 3.6, Math.sin(a) * 3.45, 0, 0.18, 4.8, 0.18]); cr.push([Math.cos(a) * 3.45, 1.35, Math.sin(a) * 3.45, 0, 0.3, 0.12, 0.3], [Math.cos(a) * 3.45, 5.9, Math.sin(a) * 3.45, 0, 0.32, 0.16, 0.32]); }
      instOf(G.cyl, M.gold, cols, 'mh-canopycols', R); instOf(G.cyl, M.gold, cr, 'mh-canopyrings', R);
      mesh(G.torus, M.gold, 0, 6.05, 0, 3.6, 3.6, 3.6, 0, Math.PI / 2, R); mesh(G.torus, M.gold, 0, 6.3, 0, 3.3, 3.3, 5, 0, Math.PI / 2, R);
      const dm = mesh(domeG, M.glass, 0, 6.15, 0, 3.4, 2.2, 3.4, 0, 0, R); dm.name = 'mh-canopydome'; mesh(G.cone, M.gold, 0, 8.65, 0, 0.35, 0.9, 0.35, 0, 0, R); mesh(G.ball, M.gold, 0, 8.3, 0, 0.5, 0.5, 0.5, 0, 0, R);
      const rb = []; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; rb.push([0, 6.15, 0, a, 3.42, 2.22, 3.42]); } const rbm = new T.InstancedMesh(own(new T.TorusGeometry(1, 0.025, 6, 20, Math.PI / 2).rotateZ(0)), M.gold, rb.length); rb.forEach((t, i) => { e.set(0, t[3], 0); q.setFromEuler(e); m4.compose(v.set(t[0], t[1], t[2]), q, s3.set(t[4], t[5], t[6])); rbm.setMatrixAt(i, m4); }); rbm.instanceMatrix.needsUpdate = true; rbm.computeBoundingSphere(); rbm.name = 'mh-canopyribs'; R.add(rbm);
      const hang = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; hang.push([Math.cos(a) * 3.1, 5.4, Math.sin(a) * 3.1, a, 0.14, 0.32, 0.14]); } instOf(G.oct, M.crystal, hang, 'mh-canopydrops', R); }
    const candles = [], flames = [];
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283, r = k % 2 ? 3.2 : 2.85, y = k % 2 ? 0.6 : 0.6; candles.push([Math.cos(a) * r, y + 0.15, Math.sin(a) * r, 0, 0.1, 0.3, 0.1]); flames.push([Math.cos(a) * r, y + 0.4, Math.sin(a) * r, 0, 0.07, 0.16, 0.07]); }
    for (let k = 0; k < 84; k++) { const a = (k / 84) * 6.283, r = 1.85 + 0.2 * Math.sin(k * 2.7); fh.push([Math.cos(a) * r, 1.36 + 0.05 * ((k * 5) % 3), Math.sin(a) * r, 0.085 + 0.01 * ((k * 7) % 4), k]); if (k % 3 === 0) fl.push([Math.cos(a) * (r + 0.18), 1.3, Math.sin(a) * (r + 0.18), a]); } // 제단 둘레 꽃 화환
    instOf(G.cyl, M.lamp, candles, 'mh-candles', R); const fm = instOf(G.cone, M.flame, flames, 'mh-flames', R); alt.flames.push({ m: fm, base: flames });
    flowersOf(fh, fl, R);
    instOf(G.box, M.stone, BENCH.map(([x, z]) => [x, 0.45, z, 0, 3.2, 0.12, 0.8]), 'mh-benches', R); instOf(G.box, M.carpet, BENCH.map(([x, z]) => [x, 0.53, z, 0, 3.0, 0.05, 0.66]), 'mh-cushions', R);
    instOf(G.box, M.gold, BENCH.map(([x, z]) => [x, 0.2, z, 0, 3.0, 0.4, 0.5]), 'mh-benchlegs', R);
    // 입구(남쪽 벽 가운데): 금 아치 문 + 이름판. 문 안으로 걸어가면 밖으로
    for (const sd of [-1, 1]) { mesh(G.cyl, M.gold, sd * 2.4, 2.7, D / 2 - 0.3, 0.5, 5.4, 0.5, 0, 0, R); mesh(G.ball, M.lamp, sd * 2.4, 5.7, D / 2 - 0.3, 0.45, 0.6, 0.45, 0, 0, R); }
    mesh(arcG, M.gold, 0, 5.4, D / 2 - 0.3, 2.4, 1.6, 3, Math.PI, 0, R); mesh(G.box, M.gold, 0, 5.4, D / 2 - 0.3, 5.3, 0.3, 0.5, 0, 0, R);
    mesh(G.plane, M.portal, 0, 2.7, D / 2 - 0.22, 4.4, 5.4, 1, Math.PI, 0, R);
    mesh(G.plane, own(new T.MeshStandardMaterial({ map: nameTex(h), emissive: 0xffffff, emissiveMap: nameTex(h), emissiveIntensity: 0.35 })), 0, 7.9, D / 2 - 0.3, 8, 2, 1, Math.PI, 0, R);
    // 실내 분위기 (홀 모양이 모두 같아 모양은 한 벌을 같이 씀): 천창 빛줄기 · 떠다니는 먼지 · 등 빛 번짐
    if (!FXG.glow) { const P3 = [], Z = [], CC = [], add = (x, y, z, s, c) => { P3.push(x, y, z); Z.push(s); CC.push(...c); };
      for (const x of [-12, 0, 12]) for (const z of [-15, 15]) add(x, HH - 1.5, z, 3.4, [1, 0.84, 0.58]); // 샹들리에
      add(0, 3.05, 0, 4.2, [0.95, 0.9, 0.75]); // 제단 별
      for (const s of sconce) add(s[0], s[1], s[2], 1.2, [1, 0.8, 0.5]); for (const s of lampsW) add(s[0], s[1], s[2], 0.95, [0.8, 0.88, 1]);
      for (const sd of [-1, 1]) add(sd * 2.4, 5.7, D / 2 - 0.3, 1.6, [1, 0.82, 0.55]); for (const f of flames) add(f[0], f[1], f[2], 0.5, [1, 0.7, 0.35]);
      FXG.glow = own(new T.BufferGeometry()); FXG.glow.setAttribute('position', new T.Float32BufferAttribute(P3, 3)); FXG.glow.setAttribute('aZ', new T.Float32BufferAttribute(Z, 1)); FXG.glow.setAttribute('aC', new T.Float32BufferAttribute(CC, 3)); }
    const shaft = mesh(FXG.shaft, shaftM, 0, (HH - 0.3) / 2, 0, 1, 1, 1, 0, 0, R); shaft.name = 'mh-shaft';
    for (const [g, m, n] of [[FXG.dust, dustM, 'mh-dust'], [FXG.glow, glowM, 'mh-glow']]) { const p = new T.Points(g, m); p.name = n; p.frustumCulled = false; p.onBeforeRender = pxOf; R.add(p); }
    const hit = [niches, star];
    // ---- 바깥 입구 (명소 앞): 테마별 대문 (memorial-gates.js, 7곳을 부품마다 한 번에 그림) + 별빛 막 + 이름판 ----
    const [dx, dz, dry] = h.door, PG = new T.Group(); PG.position.set(dx, h.doorY || 0, dz); PG.rotation.y = dry; PG.name = 'mh-portal-' + h.k; scene.add(PG); PG.updateMatrix(); gateM.push(PG.matrix.clone());
    const veil = mesh(G.plane, M.portal, 0, 2.75, 0, 4.2, 5.0, 1, 0, 0, PG);
    const nt = nameTex(h), [sy, sw, sh, sz] = GATE.sign, sign = mesh(G.plane, own(new T.MeshStandardMaterial({ map: nt, emissive: 0xffffff, emissiveMap: nt, emissiveIntensity: 0.45, side: T.DoubleSide })), 0, sy, sz, sw, sh, 1, 0, 0, PG);
    if (obs) for (const sd of [-1, 1]) { const px = dx + Math.cos(dry) * sd * 2.45, pz = dz - Math.sin(dry) * sd * 2.45; obs(px - 0.55, px + 0.55, pz - 0.55, pz + 0.55, 6.8, -1); }
    H.push({ h, R, ox, oz, list, niches, hit, ceil, dome, shaft, PG, veil, sign, out: [Math.sin(dry), Math.cos(dry)], door: [dx, dz] });
  });
  const gatesG = GATE.build(gateM); scene.add(gatesG);
  const marker = new T.Mesh(own(new T.BoxGeometry(1.38, 0.67, 0.16)), own(new T.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0.32, depthWrite: false }))); marker.visible = false; scene.add(marker);
  let inHall = 0, focus = 0, cool = 0;
  // 성능 (2026-12-22): 홀은 땅 밑(HY) · 2.4km 앞이라 안에 있어도 바깥 장면 전체가 지평선에 그려짐(인도 그리기 398번 중 약 330번) → 카메라가 홀 높이에 있을 때만 먼 거리를 160m 로 잘라 바깥을 안 그림
  const sceneB = scene.onBeforeRender, sceneA = scene.onAfterRender; let farK = 0;
  scene.onBeforeRender = function (r, s, cam, rt) { sceneB.call(this, r, s, cam, rt); if (cam.isPerspectiveCamera && cam.far > 160 && cam.matrixWorld.elements[13] < HY + 120) { farK = cam.far; cam.far = 160; cam.updateProjectionMatrix(); } };
  scene.onAfterRender = function (r, s, cam, rt) { if (farK) { cam.far = farK; farK = 0; cam.updateProjectionMatrix(); } sceneA.call(this, r, s, cam, rt); };
  const show = () => { for (const o of H) { const on = o.h.k === inHall || o.h.k === focus; o.R.visible = on; o.ceil.visible = o.dome.visible = o.shaft.visible = o.h.k !== focus; } }; // 안내데스크로 볼 때는 천장을 걷음
  const yawTo = (x, z, lx, lz) => Math.atan2(-(lx - x), -(lz - z));
  function enter(k) { const o = H.find((q) => q.h.k === k); if (!o) return null; inHall = k; show(); cool = 1.2; notify(TXT.enter(o.h)[li()]); return { x: o.ox, z: o.oz + D / 2 - 3.6, y: HY, yaw: 0 }; }
  function leave() { const o = H.find((q) => q.h.k === inHall); inHall = 0; show(); cool = 1.2; if (!o) return null; const x = o.door[0] + o.out[0] * 3.2, z = o.door[1] + o.out[1] * 3.2; return { x, z, y: null, yaw: yawTo(x, z, x + o.out[0], z + o.out[1]) }; }
  // 매 프레임: 문 통과 감지 → 순간이동 요청 { x, y(null = 테마가 땅 높이로), z, yaw }, 촛불 흔들림
  function update(px, pz, dt = 1 / 60, t = performance.now() / 1000) {
    if (cool > 0) cool -= dt;
    FXU.uT.value = t;
    for (const f of alt.flames) { if (!f.m.parent?.visible) continue; f.base.forEach((b, i) => { const s = 1 + 0.18 * Math.sin(t * 9 + i * 1.7) + alt.boost * 0.8; m4.compose(v.set(b[0], b[1], b[2]), q.identity(), s3.set(b[4] * s, b[5] * s, b[6] * s)); f.m.setMatrixAt(i, m4); }); f.m.instanceMatrix.needsUpdate = true; }
    if (alt.boost > 0) alt.boost = Math.max(0, alt.boost - dt * 0.25);
    M.portal.opacity = 0.72 + 0.16 * Math.sin(t * 1.6);
    if (inHall) { const o = H.find((q) => q.h.k === inHall); const lx = px - o.ox, lz = pz - o.oz; if (cool <= 0 && lz > D / 2 - 1.9 && Math.abs(lx) < 2.1) return leave(); return null; }
    if (cool > 0) return null;
    for (const o of H) { const ax = px - o.door[0], az = pz - o.door[1], c = Math.cos(o.h.door[2]), s = Math.sin(o.h.door[2]), u = ax * c - az * s, w = ax * s + az * c; if (Math.abs(u) < 1.8 && Math.abs(w) < 0.7) return enter(o.h.k); }
    return null;
  }
  const inRect = (x, z, r, x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  function blocked(x, z, y, forCam) {
    const o = H.find((q) => q.h.k === inHall); if (!o) return false; const lx = x - o.ox, lz = z - o.oz, r = forCam ? 0.1 : 0.32, ly = (y ?? HY) - HY;
    if (forCam && (ly > HH - 0.4 || ly < 0.15)) return true;
    if (Math.abs(lx) > W / 2 - 0.75 - r || Math.abs(lz) > D / 2 - 0.75 - r) return !(lz > 0 && Math.abs(lx) < 2.1 && !forCam && lz < D / 2 - 0.3);
    if (forCam && ly > WH + 0.6) return false;
    for (const [cx, cz] of HALL_WALLS) if (inRect(lx, lz, r, cx - HALL.cols * P / 2 - 0.6, cx + HALL.cols * P / 2 + 0.6, cz - 0.42, cz + 0.42)) return true;
    if (!forCam || ly < 1.2) for (const [cx, cz] of HALL_WALLS) for (const sd of [-1, 1]) for (const fz of [-1, 1]) if (Math.hypot(lx - cx - sd * (HALL.cols * P / 2 + 0.4), lz - cz - fz * 0.95) < 0.36 + r) return true; // 벽 끝 금 꽃병
    if (Math.hypot(lx, lz) < 3.75 + r) return !forCam || ly < 6.4;
    if (!forCam) for (const [bx, bz] of BENCH) if (inRect(lx, lz, r, bx - 1.6, bx + 1.6, bz - 0.4, bz + 0.4)) return true;
    return false;
  }
  // 바깥 대문 기둥 충돌 (obs 를 못 넘기는 테마용): 기둥 2개 · 반지름 0.55
  function outBlocked(x, z, r = 0.32) { if (inHall) return false; for (const o of H) { const c = Math.cos(o.h.door[2]), s = Math.sin(o.h.door[2]); for (const sd of [-1, 1]) { const px = o.door[0] + c * sd * 2.45, pz = o.door[1] - s * sd * 2.45; if (Math.hypot(x - px, z - pz) < 0.6 + r) return true; } } return false; }
  function pick(raycaster, maxD = 22) {
    for (const o of H) {
      if (o.h.k === inHall || o.h.k === focus) { const h = raycaster.intersectObjects(o.hit, false)[0]; if (h && h.distance <= maxD) { if (h.object.name === 'mh-star') { alt.boost = 1; notify(TXT.altar[li()]); return { d: h.distance, altar: true }; } return { d: h.distance, seat: o.list[h.instanceId] }; } }
      const pv = raycaster.intersectObject(o.veil, false)[0] || raycaster.intersectObject(o.sign, false)[0]; if (pv && pv.distance < 30 && !inHall) return { d: pv.distance, portal: o.h.k };
    }
    return null;
  }
  function mark(st) { if (!st) { marker.visible = false; return; } marker.position.set(st.x, st.y, st.z + st.fz * (NB.D + 0.02)); marker.rotation.y = st.ry; marker.visible = true; }
  function paint(taken = new Set(), mine = new Set()) {
    for (const o of H) { let ch = false; o.list.forEach((st, i) => { const m = mine.has(st.id), t = !m && taken.has(st.id), want = m ? 1 : t ? 2 : 0; if (st.paint === want) return; st.paint = want; o.niches.setColorAt(i, m ? col.setRGB(0.78, 0.95, 1.25) : t ? col.setRGB(1.25, 0.98, 0.62) : col.setRGB(1, 1, 1)); ch = true; }); if (ch) o.niches.instanceColor.needsUpdate = true; }
  }
  // 칸 앞에 서기 (2.6m 앞, 정면). 홀 안으로 들어감
  function stand(id) { const st = byId.get(id); if (!st) return null; inHall = st.k; focus = 0; show(); cool = 1.2; mark(st); const x = st.x, z = st.z + st.fz * 2.6; return { x, z, y: HY, yaw: yawTo(x, z, st.x, st.z), pitch: Math.max(-0.1, Math.min(0.5, (st.ly - 1.5) * 0.18)), seat: st }; }
  function viewFor(id) { const st = byId.get(id); if (!st) return null; focus = st.k; show(); mark(st); return { p: [st.x, st.y + 0.9, st.z + st.fz * 3.6], l: [st.x, st.y, st.z], fov: 56 }; }
  function hallView(k) { const o = H.find((q) => q.h.k === k); if (!o) return null; focus = k; show(); return { p: [o.ox, HY + 40, o.oz + 30], l: [o.ox, HY, o.oz + 2], fov: 52 }; }
  function seatList() { const out = []; for (const o of H) for (const st of o.list) out.push({ id: st.id, wall: 'M', hall: st.k, fw: p2(st.w) + st.face, w: st.w, face: st.face, c: st.c, n: HALL.cols, row: st.row, bay: 0 }); return out; }
  function dispose() { scene.onBeforeRender = sceneB; scene.onAfterRender = sceneA; for (const o of H) { scene.remove(o.R); scene.remove(o.PG); } scene.remove(marker); scene.remove(gatesG); for (const x of owned) x.dispose?.(); H.length = 0; byId.clear(); }
  return {
    halls: H.map((o) => o.h), count: byId.size, floorY: HY, get inHall() { return inHall; },
    has: (id) => byId.has(id), get: (id) => byId.get(id), enter, leave, update, blocked, outBlocked, pick, mark, paint, stand, viewFor, hallView, seatList,
    setFocus: (k) => { focus = k || 0; show(); }, label: (id, l = 0) => hallSeatLabel(halls, id, l), dispose,
  };
}
