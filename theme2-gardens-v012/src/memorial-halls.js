// 자리 번호 · 이름 규칙 (2026-12-21 별빛 추모관 → 2026-12-22 기억의 정원 · 별빛 등불). 실내 홀 · 금빛 대문(createMemorialHalls · memorial-gates.js)은 포탈문 없애기 지시로 지움.
// 테마마다 구역 7곳 × 묶음 24개 × 등불 60개 = 10,080개(궁궐은 땅이 좁아 묶음 78개). 장면은 memorial-field.js, 자리는 memorial-field-data.js.
// 자리 번호(예전 그대로, 서버 · 결제도 같은 규칙): 접두-M구역-ww면-칸-단 (예: IN-M02-07A-05-3). 묶음 번호 = (ww-1)×2 + (A 1 · B 2), 묶음 안 등불 번호 = (단-1)×10 + 칸.
export const HALL = { halls: 7, walls: 12, cols: 10, rows: 6, pitch: 1.36, W: 45.5, D: 48, H: 10 };
export const HALL_RE = /^(T2|LH|T3|PT|CN|JP|SG|IN)-M(0[1-7])-(0[1-9]|1[0-2])([AB])-(0[1-9]|10)-([1-6])$/;
const p2 = (n) => String(n).padStart(2, '0');
export function parseHallSeat(id) { const m = HALL_RE.exec(id || ''); return m ? { prefix: m[1], k: +m[2], w: +m[3], face: m[4], c: +m[5], row: +m[6] } : null; }
export const hallName = (h, li = 0) => (li ? `${h.en} Memory Garden` : `${h.ko} 기억의 정원`);
export const hallUnit = (s) => (s.w - 1) * 2 + (s.face === 'A' ? 1 : 2); // 묶음 번호 1~24
export const hallLight = (s) => (s.row - 1) * HALL.cols + s.c; // 묶음 안 등불 번호 1~60
export function hallSeatLabel(halls, id, li = 0) {
  const s = parseHallSeat(id), h = s && halls.find((q) => q.k === s.k); if (!h) return id;
  return li ? `${hallName(h, 1)} · Group ${hallUnit(s)} · Light ${hallLight(s)}` : `${hallName(h)} · ${hallUnit(s)}번 묶음 · ${hallLight(s)}번 등불`;
}
