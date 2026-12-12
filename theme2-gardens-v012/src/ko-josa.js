// 한국어 조사 자동 선택 (2026-12-12 대표 제안 3-3)
// "(으)로" 같은 표기를 그대로 보여 주지 않고, 앞 낱말의 받침에 맞춰 조사를 붙임.
// 장소 이름 · 반려동물 이름 · 닉네임 등 어디서나 같은 함수를 씀.
//   josa('대문', '로')        → '대문으로'
//   josa('초코', '이/가')     → '초코가'
//   petCall('몽실')           → '몽실이'   (몽실이 덕분에)
//   petCall('초코')           → '초코'     (초코 덕분에)

const PAIRS = {
  '이/가': ['이', '가'], '가': ['이', '가'], '이': ['이', '가'],
  '을/를': ['을', '를'], '를': ['을', '를'], '을': ['을', '를'],
  '은/는': ['은', '는'], '는': ['은', '는'], '은': ['은', '는'],
  '과/와': ['과', '와'], '와': ['과', '와'], '과': ['과', '와'],
  '아/야': ['아', '야'], '야': ['아', '야'],
  '이랑/랑': ['이랑', '랑'], '랑': ['이랑', '랑'],
  '이에요/예요': ['이에요', '예요'], '예요': ['이에요', '예요'],
  '으로/로': ['으로', '로'], '로': ['으로', '로'], '으로': ['으로', '로'],
};

// 숫자 · 영문 끝소리 (읽는 소리 기준): 받침 있음 = 1, 없음 = 0, ㄹ 받침 = 2
const DIGIT = { 0: 1, 1: 2, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 2, 8: 2, 9: 0 };
const LATIN = { l: 2, r: 2, m: 1, n: 1, b: 1, k: 1, p: 1, t: 1 };

// 마지막 글자의 받침: 0 = 없음, 1 = 있음, 2 = ㄹ
export function finalSound(word) {
  let s = String(word ?? '').trim();
  // 괄호로 덧붙인 설명은 빼고 본 낱말 기준 ("대문 안 (처음 자리)" → "대문 안")
  for (let i = 0; i < 4 && /[)\]」』>]\s*$/.test(s); i++) { const t = s.replace(/\s*[([「『<][^()[\]「」『』<>]*[)\]」』>]\s*$/, ''); if (t === s || !t) break; s = t; }
  s = s.replace(/[\s"'“”‘’.,!?~·…)\]」』>*]+$/u, '');
  const ch = s.slice(-1);
  if (!ch) return 0;
  const c = ch.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) { const j = (c - 0xac00) % 28; return j === 0 ? 0 : j === 8 ? 2 : 1; }
  if (/\d/.test(ch)) return DIGIT[ch];
  if (/[a-z]/i.test(ch)) return LATIN[ch.toLowerCase()] ?? 0;
  return 0;
}

// word + 알맞은 조사 (pair 예: '로', '이/가', '을/를')
export function josa(word, pair) {
  const p = PAIRS[pair] || String(pair).split('/');
  const f = finalSound(word);
  const withB = p[0], noB = p[1] ?? p[0];
  if (withB === '으로') return String(word) + (f === 1 ? '으로' : '로');
  return String(word) + (f ? withB : noB);
}

// 조사만 돌려줌 (따옴표 · 꾸밈 글자 사이에 넣을 때)
export function josaOnly(word, pair) { return josa(word, pair).slice(String(word).length); }

// 반려동물 이름 부르기: 받침 있으면 '이'를 붙임 (몽실 → 몽실이, 초코 → 초코)
export function petCall(name) { const n = String(name ?? '').trim(); if (!n) return n; const c = n.charCodeAt(n.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? n + '이' : n; }

if (typeof window !== 'undefined') window.pswJosa = { josa, josaOnly, petCall, finalSound };
