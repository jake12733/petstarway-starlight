/**
 * PetStarWay · 1층 ~ 5층 천국의 별빛 정원 층별 반려동물 레지스트리 (starlight-floors.js)
 * - 총 5개 층(1F~5F) 구성: 각 층은 1층과 동일한 10개 정원 × 100칸 순환 안식처 구조를 공유
 * - 각 층마다 등록된 반려동물에 따라:
 *   1) 정원 추모벽 내부 액자 사진 & 대표 3D 추모칸 사진/명패
 *   2) 납골당 추모벽 위로 떠오르는 원형 홀로그램 메달리온
 *   3) 밤하늘 상공 16종 원형 반려동물 홀로그램이 서로 다르게 동적 구성됨
 * - 보호자가 특정 층에서 새로 자리를 등록하면 해당 층 레지스트리에 즉시 저장·반영됨
 */

const FLOOR_STATE_KEY = 'petstarway_active_floor_v1';
const FLOOR_CUSTOM_PETS_KEY = 'petstarway_floor_custom_pets_v1';

export const TOTAL_FLOORS = 1;

const ASSET_KEY_MAP = Object.freeze({
  'assets/somang/somang-1.jpg': 'somang-1',
  'assets/somang/somang-2.jpg': 'somang-2',
  'assets/somang/somang-3.jpg': 'somang-3',
  'assets/somang/somang-4.jpg': 'somang-4',
  'assets/billboard/dog.jpg': 'dog',
  'assets/billboard/cat.jpg': 'cat',
  'assets/billboard/rabbit.jpg': 'rabbit',
  'assets/billboard/turtle.jpg': 'turtle',
  'assets/billboard/bird.jpg': 'bird',
  'assets/billboard/reptile.jpg': 'reptile',
  'assets/hologram/pom.jpg': 'pom',
  'assets/hologram/shiba.jpg': 'shiba',
  'assets/hologram/hamster.jpg': 'hamster',
  'assets/hologram/ragdoll.jpg': 'ragdoll',
  'assets/sample-dog.jpg': 'sample-dog',
  'assets/sample-cat.jpg': 'sample-cat',
  'assets/hd/somang-1.webp': 'somang-1',
  'assets/hd/somang-2.webp': 'somang-2',
  'assets/hd/somang-3.webp': 'somang-3',
  'assets/hd/somang-4.webp': 'somang-4',
  'assets/hd/dog.webp': 'dog',
  'assets/hd/cat.webp': 'cat',
  'assets/hd/rabbit.webp': 'rabbit',
  'assets/hd/turtle.webp': 'turtle',
  'assets/hd/bird.webp': 'bird',
  'assets/hd/reptile.webp': 'reptile',
  'assets/hd/pom.webp': 'pom',
  'assets/hd/shiba.webp': 'shiba',
  'assets/hd/hamster.webp': 'hamster',
  'assets/hd/ragdoll.webp': 'ragdoll',
  'assets/hd/sample-dog.webp': 'sample-dog',
  'assets/hd/sample-cat.webp': 'sample-cat',
  'assets/thumbs/somang-1.webp': 'somang-1',
  'assets/thumbs/somang-2.webp': 'somang-2',
  'assets/thumbs/somang-3.webp': 'somang-3',
  'assets/thumbs/somang-4.webp': 'somang-4',
  'assets/thumbs/dog.webp': 'dog',
  'assets/thumbs/cat.webp': 'cat',
  'assets/thumbs/rabbit.webp': 'rabbit',
  'assets/thumbs/turtle.webp': 'turtle',
  'assets/thumbs/bird.webp': 'bird',
  'assets/thumbs/reptile.webp': 'reptile',
  'assets/thumbs/pom.webp': 'pom',
  'assets/thumbs/shiba.webp': 'shiba',
  'assets/thumbs/hamster.webp': 'hamster',
  'assets/thumbs/ragdoll.webp': 'ragdoll',
  'assets/thumbs/sample-dog.webp': 'sample-dog',
  'assets/thumbs/sample-cat.webp': 'sample-cat',
});

export function toThumbAsset(src) {
  if (!src || typeof src !== 'string') return src;
  const k = ASSET_KEY_MAP[src];
  return k ? `assets/thumbs/${k}.webp` : src;
}

export function toHdAsset(src) {
  if (!src || typeof src !== 'string') return src;
  const k = ASSET_KEY_MAP[src];
  return k ? `assets/hd/${k}.webp` : src;
}

export const HEAVEN_FLOORS = [
  {
    floor: 1,
    code: '1F',
    name: '1층 · 별빛 벚꽃 정원',
    subtitle: '소망이와 첫 별빛 친구들이 머무는 벚꽃 안식처',
    badgeColor: '#ffdca0',
    veilTop: '#7eb8ff',
    veilMid: '#ffe6b8',
    veilBot: '#f5b8df',
    skyAccent: 0x283452,
    heroShowcase: {
      name: '소망이',
      species: '말티즈',
      age: 11,
      quote: '언제나 해맑게 웃어주던 우리 소망이, 별빛 벚꽃 아래서 편히 쉬렴',
      photos: [
        'assets/hd/somang-1.webp',
        'assets/hd/somang-2.webp',
        'assets/hd/somang-3.webp',
        'assets/hd/somang-4.webp',
      ],
    },
    residents: [
      { slotId: 'T2-G01-W01-R2-C02', name: '소망이', species: '말티즈', age: 11, photo: 'assets/hd/somang-1.webp', desc: '꽃길 산책을 제일 좋아하던 하얀 천사 소망이' },
      { slotId: 'T2-G01-W02-R2-C03', name: '해피', species: '골든 리트리버', age: 13, photo: 'assets/hd/dog.webp', desc: '따스한 눈빛으로 가족을 지켜주던 든든한 해피' },
      { slotId: 'T2-G02-W01-R2-C02', name: '보리', species: '리트리버', age: 10, photo: 'assets/sample-dog.jpg', desc: '낙엽 밟는 소리를 좋아하던 순둥이 보리' },
      { slotId: 'T2-G03-W02-R3-C02', name: '코코', species: '코리안 숏헤어', age: 14, photo: 'assets/hd/cat.webp', desc: '창가 햇살 아래 골골송을 불러주던 코코' },
      { slotId: 'T2-G04-W01-R2-C04', name: '몽실이', species: '롭이어 토끼', age: 7, photo: 'assets/hd/rabbit.webp', desc: '귀를 쫑긋 세우며 당근을 기다리던 몽실이' },
      { slotId: 'T2-G05-W03-R2-C02', name: '하늘이', species: '왕관앵무', age: 9, photo: 'assets/hd/bird.webp', desc: '아침마다 맑은 노래로 깨워주던 하늘이' },
      { slotId: 'T2-G06-W02-R2-C03', name: '나비', species: '고양이', age: 12, photo: 'assets/sample-cat.jpg', desc: '조용히 곁을 내어주던 포근한 나비' },
      { slotId: 'T2-G07-W01-R3-C03', name: '별이', species: '말티즈', age: 11, photo: 'assets/hd/somang-3.webp', desc: '가을 햇살을 닮은 다정한 별이' },
      { slotId: 'T2-G08-W02-R2-C02', name: '두부', species: '비숑 프리제', age: 10, photo: 'assets/hd/somang-2.webp', desc: '눈송이처럼 보드랍고 따뜻했던 두부' },
      { slotId: 'T2-G09-W01-R2-C03', name: '느림이', species: '반려거북', age: 18, photo: 'assets/hd/turtle.webp', desc: '오랜 세월 묵묵히 함께 걸어준 느림이' },
      { slotId: 'T2-G10-W02-R2-C04', name: '소망·약속', species: '말티즈', age: 11, photo: 'assets/hd/somang-4.webp', desc: '다시 만날 별빛 다리에서의 약속' },
    ],
  },
  {
    floor: 2,
    code: '2F',
    name: '2층 · 별빛 벚꽃 정원',
    subtitle: '포근한 구름결 위 포메라니안·랙돌·햄스터 친구들의 정원',
    badgeColor: '#b8e8ff',
    veilTop: '#6ce0ff',
    veilMid: '#d6ecff',
    veilBot: '#b8c8ff',
    skyAccent: 0x1f3254,
    heroShowcase: {
      name: '구름이',
      species: '포메라니안',
      age: 9,
      quote: '하얀 솜사탕처럼 품에 안기던 구름이, 은하수 구름 위를 마음껏 뛰어놀렴',
      photos: [
        'assets/hd/pom.webp',
        'assets/hd/ragdoll.webp',
        'assets/hd/hamster.webp',
        'assets/hd/somang-2.webp',
      ],
    },
    residents: [
      { slotId: 'T2-G01-W01-R2-C02', name: '구름이', species: '포메라니안', age: 9, photo: 'assets/hd/pom.webp', desc: '솜사탕 같은 미소로 반겨주던 2층 대표 천사 구름이' },
      { slotId: 'T2-G01-W02-R2-C03', name: '솜사탕', species: '포메라니안', age: 8, photo: 'assets/hd/somang-2.webp', desc: '총총거리며 산책길을 앞서가던 작은 솜사탕' },
      { slotId: 'T2-G02-W01-R2-C02', name: '루나', species: '랙돌 고양이', age: 11, photo: 'assets/hd/ragdoll.webp', desc: '푸른 호수 같은 눈동자로 바라보던 루나' },
      { slotId: 'T2-G03-W02-R3-C02', name: '토리', species: '골든 햄스터', age: 3, photo: 'assets/hd/hamster.webp', desc: '볼주머니 가득 해바라기씨를 모으던 귀여운 토리' },
      { slotId: 'T2-G04-W01-R2-C04', name: '밀크', species: '랙돌', age: 10, photo: 'assets/sample-cat.jpg', desc: '우유처럼 부드러운 털결이 그리운 밀크' },
      { slotId: 'T2-G05-W03-R2-C02', name: '은하', species: '왕관앵무', age: 7, photo: 'assets/hd/bird.webp', desc: '은하수 별빛을 닮은 깃털의 은하' },
      { slotId: 'T2-G06-W02-R2-C03', name: '모찌', species: '미니 토끼', age: 6, photo: 'assets/hd/rabbit.webp', desc: '말랑하고 따스했던 작은 친구 모찌' },
      { slotId: 'T2-G07-W01-R3-C03', name: '별사탕', species: '햄스터', age: 2, photo: 'assets/hd/hamster.webp', desc: '작은 두 손으로 간식을 쥐던 별사탕' },
      { slotId: 'T2-G08-W02-R2-C02', name: '설기', species: '포메라니안', age: 12, photo: 'assets/hd/pom.webp', desc: '사계절 내내 가족의 웃음이 되어준 설기' },
      { slotId: 'T2-G09-W01-R2-C03', name: '사파이어', species: '랙돌', age: 13, photo: 'assets/hd/ragdoll.webp', desc: '밤하늘 보석처럼 빛나던 사파이어' },
      { slotId: 'T2-G10-W02-R2-C04', name: '방울이', species: '코숏', age: 9, photo: 'assets/hd/cat.webp', desc: '맑은 방울 소리로 다가오던 방울이' },
    ],
  },
  {
    floor: 3,
    code: '3F',
    name: '3층 · 별빛 벚꽃 정원',
    subtitle: '시바견 마루와 토끼·앵무·거북·게코 친구들이 어울리는 정원',
    badgeColor: '#e4c6ff',
    veilTop: '#c9a6ff',
    veilMid: '#ffe2f4',
    veilBot: '#9ee6ff',
    skyAccent: 0x2c2952,
    heroShowcase: {
      name: '마루',
      species: '시바견',
      age: 8,
      quote: '언제나 현관 앞에서 꼬리 치며 웃어주던 마루, 달빛 무지개 동산에서 신나게 달리렴',
      photos: [
        'assets/hd/shiba.webp',
        'assets/hd/rabbit.webp',
        'assets/hd/bird.webp',
        'assets/hd/dog.webp',
      ],
    },
    residents: [
      { slotId: 'T2-G01-W01-R2-C02', name: '마루', species: '시바견', age: 8, photo: 'assets/hd/shiba.webp', desc: '초승달 눈웃음이 매력적이던 3층 대표 친구 마루' },
      { slotId: 'T2-G01-W02-R2-C03', name: '호두', species: '시바견', age: 10, photo: 'assets/hd/dog.webp', desc: '노을빛 털빛이 멋지던 호두' },
      { slotId: 'T2-G02-W01-R2-C02', name: '클로버', species: '롭이어 토끼', age: 6, photo: 'assets/hd/rabbit.webp', desc: '네잎클로버 행운을 선물해 준 클로버' },
      { slotId: 'T2-G03-W02-R3-C02', name: '초롱이', species: '모란앵무', age: 8, photo: 'assets/hd/bird.webp', desc: '어깨 위에 내려앉아 속삭이던 초롱이' },
      { slotId: 'T2-G04-W01-R2-C04', name: '레오', species: '레오파드 게코', age: 5, photo: 'assets/hd/reptile.webp', desc: '반짝이는 미소를 지어주던 작은 공룡 레오' },
      { slotId: 'T2-G05-W03-R2-C02', name: '꼬북이', species: '반려거북', age: 16, photo: 'assets/hd/turtle.webp', desc: '햇살 바위 위에서 평화롭게 쉬던 꼬북이' },
      { slotId: 'T2-G06-W02-R2-C03', name: '콩절미', species: '시바견', age: 9, photo: 'assets/hd/shiba.webp', desc: '고소하고 든든했던 우리 가족 막내 콩절미' },
      { slotId: 'T2-G07-W01-R3-C03', name: '토토', species: '드워프 토끼', age: 7, photo: 'assets/hd/rabbit.webp', desc: '깡충깡충 풀밭을 누비던 토토' },
      { slotId: 'T2-G08-W02-R2-C02', name: '유자', species: '크레스티드 게코', age: 4, photo: 'assets/hd/reptile.webp', desc: '상큼한 노란빛 친구 유자' },
      { slotId: 'T2-G09-W01-R2-C03', name: '푸른이', species: '사랑앵무', age: 6, photo: 'assets/hd/bird.webp', desc: '무지개 너머 파란 하늘을 닮은 푸른이' },
      { slotId: 'T2-G10-W02-R2-C04', name: '산들이', species: '진도 믹스', age: 12, photo: 'assets/sample-dog.jpg', desc: '산바람을 좋아하던 씩씩한 산들이' },
    ],
  },
  {
    floor: 4,
    code: '4F',
    name: '4층 · 별빛 벚꽃 정원',
    subtitle: '따스한 노을빛 아래 고양이 루나·달이와 노령견 친구들의 안식처',
    badgeColor: '#ffcf96',
    veilTop: '#ffd08a',
    veilMid: '#ffe9c4',
    veilBot: '#ffadc6',
    skyAccent: 0x332946,
    heroShowcase: {
      name: '루나',
      species: '랙돌 고양이',
      age: 12,
      quote: '무릎 위에서 따뜻한 온기를 나눠주던 루나, 황금빛 노을 정원에서 평온하길',
      photos: [
        'assets/hd/ragdoll.webp',
        'assets/sample-cat.jpg',
        'assets/hd/cat.webp',
        'assets/hd/pom.webp',
      ],
    },
    residents: [
      { slotId: 'T2-G01-W01-R2-C02', name: '루나', species: '랙돌', age: 12, photo: 'assets/hd/ragdoll.webp', desc: '노을빛 창가를 가장 사랑하던 4층 대표 고양이 루나' },
      { slotId: 'T2-G01-W02-R2-C03', name: '달이', species: '치즈 태비', age: 15, photo: 'assets/sample-cat.jpg', desc: '보름달처럼 둥글고 다정했던 달이' },
      { slotId: 'T2-G02-W01-R2-C02', name: '라떼', species: '코리안 숏헤어', age: 13, photo: 'assets/hd/cat.webp', desc: '따뜻한 라떼 한 잔처럼 위로를 주던 라떼' },
      { slotId: 'T2-G03-W02-R3-C02', name: '노을이', species: '골든 리트리버', age: 14, photo: 'assets/hd/dog.webp', desc: '저녁 산책길 노을을 함께 바라보던 노을이' },
      { slotId: 'T2-G04-W01-R2-C04', name: '금동이', species: '포메라니안', age: 13, photo: 'assets/hd/pom.webp', desc: '반짝이는 금빛 털이 고왔던 금동이' },
      { slotId: 'T2-G05-W03-R2-C02', name: '율무', species: '골든 햄스터', age: 3, photo: 'assets/hd/hamster.webp', desc: '작고 소중했던 황금빛 친구 율무' },
      { slotId: 'T2-G06-W02-R2-C03', name: '가을이', species: '말티즈', age: 16, photo: 'assets/hd/somang-3.webp', desc: '16년의 기적을 선물하고 별이 된 가을이' },
      { slotId: 'T2-G07-W01-R3-C03', name: '호박이', species: '시바견', age: 11, photo: 'assets/hd/shiba.webp', desc: '웃는 얼굴이 해바라기 같던 호박이' },
      { slotId: 'T2-G08-W02-R2-C02', name: '미미', species: '페르시안', age: 14, photo: 'assets/hd/ragdoll.webp', desc: '우아하고 조용히 곁을 지켜준 미미' },
      { slotId: 'T2-G09-W01-R2-C03', name: '금빛', species: '반려거북', age: 21, photo: 'assets/hd/turtle.webp', desc: '20년 넘게 가족과 함께한 든든한 금빛' },
      { slotId: 'T2-G10-W02-R2-C04', name: '사랑이', species: '리트리버', age: 15, photo: 'assets/sample-dog.jpg', desc: '이름 그대로 사랑만 주고 간 사랑이' },
    ],
  },
  {
    floor: 5,
    code: '5F',
    name: '5층 · 별빛 벚꽃 정원',
    subtitle: '가장 높은 하늘 별빛 가까이에 닿아 있는 천상의 정원',
    badgeColor: '#fff3c4',
    veilTop: '#fff6d6',
    veilMid: '#ffffff',
    veilBot: '#d9ecff',
    skyAccent: 0x243456,
    heroShowcase: {
      name: '토리',
      species: '골든 햄스터',
      age: 3,
      quote: '작은 몸으로 세상 가장 큰 행복을 안겨준 토리, 천상 별빛 정원에서 영원히 빛나렴',
      photos: [
        'assets/hd/hamster.webp',
        'assets/hd/pom.webp',
        'assets/hd/shiba.webp',
        'assets/hd/somang-4.webp',
      ],
    },
    residents: [
      { slotId: 'T2-G01-W01-R2-C02', name: '토리', species: '골든 햄스터', age: 3, photo: 'assets/hd/hamster.webp', desc: '천상 정원의 가장 반짝이는 작은 별 토리' },
      { slotId: 'T2-G01-W02-R2-C03', name: '천사', species: '포메라니안', age: 11, photo: 'assets/hd/pom.webp', desc: '순백의 날개를 달고 별빛을 지키는 천사' },
      { slotId: 'T2-G02-W01-R2-C02', name: '별빛이', species: '시바견', age: 9, photo: 'assets/hd/shiba.webp', desc: '밤하늘 길잡이 별이 되어준 별빛이' },
      { slotId: 'T2-G03-W02-R3-C02', name: '셀레네', species: '랙돌', age: 10, photo: 'assets/hd/ragdoll.webp', desc: '달의 여신처럼 고요하고 아름답던 셀레네' },
      { slotId: 'T2-G04-W01-R2-C04', name: '소원이', species: '말티즈', age: 12, photo: 'assets/hd/somang-4.webp', desc: '우리의 모든 소원이 되어준 아이 소원이' },
      { slotId: 'T2-G05-W03-R2-C02', name: '피닉스', species: '왕관앵무', age: 10, photo: 'assets/hd/bird.webp', desc: '천상의 노래를 들려주는 피닉스' },
      { slotId: 'T2-G06-W02-R2-C03', name: '순백이', species: '미니 토끼', age: 8, photo: 'assets/hd/rabbit.webp', desc: '구름 위를 총총 뛰어다니는 순백이' },
      { slotId: 'T2-G07-W01-R3-C03', name: '영원이', species: '골든 리트리버', age: 13, photo: 'assets/hd/dog.webp', desc: '언제까지나 마음속에 살아 숨 쉬는 영원이' },
      { slotId: 'T2-G08-W02-R2-C02', name: '미르', species: '게코', age: 6, photo: 'assets/hd/reptile.webp', desc: '은하수를 건너는 작은 용 미르' },
      { slotId: 'T2-G09-W01-R2-C03', name: '현무', species: '반려거북', age: 25, photo: 'assets/hd/turtle.webp', desc: '천상 정원의 평화를 지키는 현무' },
      { slotId: 'T2-G10-W02-R2-C04', name: '별하', species: '코숏', age: 11, photo: 'assets/hd/cat.webp', desc: '별처럼 높이 빛나는 우리 별하' },
    ],
  },
];

let activeFloor = 1;
try {
  const saved = Number(sessionStorage.getItem(FLOOR_STATE_KEY) || localStorage.getItem(FLOOR_STATE_KEY) || 1);
  if (Number.isInteger(saved) && saved >= 1 && saved <= TOTAL_FLOORS) activeFloor = saved;
} catch {}

function loadCustomFloorMap() {
  try {
    const raw = localStorage.getItem(FLOOR_CUSTOM_PETS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

let customFloorPets = loadCustomFloorMap();

function saveCustomFloorMap() {
  try {
    localStorage.setItem(FLOOR_CUSTOM_PETS_KEY, JSON.stringify(customFloorPets));
  } catch {}
}

export function getCurrentFloor() {
  return activeFloor;
}

export function getFloorSpec(floor = activeFloor) {
  return HEAVEN_FLOORS[(Math.max(1, Math.min(TOTAL_FLOORS, Number(floor) || 1)) - 1)] || HEAVEN_FLOORS[0];
}

export function setCurrentFloor(nextFloor, { silent = false } = {}) {
  const clamped = Math.max(1, Math.min(TOTAL_FLOORS, Math.round(Number(nextFloor) || 1)));
  activeFloor = clamped;
  try {
    sessionStorage.setItem(FLOOR_STATE_KEY, String(clamped));
    localStorage.setItem(FLOOR_STATE_KEY, String(clamped));
  } catch {}
  if (!silent && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('petstarway-floor-change', {
        detail: { floor: clamped, spec: getFloorSpec(clamped) },
      })
    );
  }
  return getFloorSpec(clamped);
}

/**
 * 보호자가 현재 층에서 반려동물 자리를 등록·수정했을 때 층별 레지스트리에 기록
 */
export function recordPetOnFloor(floor, slotId, petInfo = {}) {
  const f = String(Math.max(1, Math.min(TOTAL_FLOORS, Number(floor) || activeFloor)));
  if (!customFloorPets[f]) customFloorPets[f] = {};
  customFloorPets[f][slotId] = {
    slotId,
    name: String(petInfo.name || '우리 아이').trim(),
    species: String(petInfo.species || '반려동물').trim(),
    age: petInfo.age ?? '',
    photo: petInfo.photo || 'assets/sample-dog.jpg',
    desc: String(petInfo.description || petInfo.desc || `${f}층에 등록된 소중한 아이의 자리입니다.`).trim(),
    owner: true,
    updatedAt: new Date().toISOString(),
  };
  saveCustomFloorMap();
}

export function getCustomPetsForFloor(floor = activeFloor) {
  const map = customFloorPets[String(floor)] || {};
  return Object.values(map);
}

/**
 * 현재 층 기준 특정 슬롯(slotId)의 프로필 반환:
 * 1) 해당 층에 보호자가 직접 등록한 반려동물 최우선
 * 2) 1층인 경우 기존 백엔드/기본 샘플(baseProfile) 유지 + 1층 대표 동물 보강
 * 3) 2~5층인 경우 각 층별 고유 등록 반려동물(residents) 표시 (나머지 칸은 빈자리로 각 층별 독립 등록 가능!)
 */
export function resolveFloorSlotProfile(slotId, baseProfile, floor = activeFloor) {
  if (typeof window === 'undefined' && floor === 1) {
    return baseProfile;
  }

  const customOnThisFloor = customFloorPets[String(floor)]?.[slotId];
  if (customOnThisFloor) {
    return {
      name: customOnThisFloor.name,
      age: customOnThisFloor.age,
      photo: toHdAsset(customOnThisFloor.photo),
      photoThumb: toThumbAsset(customOnThisFloor.photo),
      occupied: true,
      owner: true,
      server: true,
      floorCustom: true,
      floorOverride: floor > 1,
      flowers: true,
      toy: false,
      description: customOnThisFloor.desc,
      updatedAt: customOnThisFloor.updatedAt,
    };
  }

  if (floor === 1 && baseProfile?.occupied && !customFloorPets['2']?.[slotId] && !customFloorPets['3']?.[slotId] && !customFloorPets['4']?.[slotId] && !customFloorPets['5']?.[slotId]) {
    return baseProfile;
  }

  const spec = getFloorSpec(floor);
  const preset = spec.residents.find((r) => r.slotId === slotId);
  if (preset) {
    return {
      name: preset.name,
      age: preset.age,
      photo: toHdAsset(preset.photo),
      photoThumb: toThumbAsset(preset.photo),
      occupied: true,
      owner: false,
      server: false,
      sample: true,
      floorPreset: true,
      floorOverride: floor > 1,
      flowers: true,
      toy: false,
      description: `[${spec.code} · ${preset.species}] ${preset.desc}`,
      updatedAt: `floor-${floor}-preset`,
    };
  }

  if (floor === 1) return baseProfile;

  return {
    name: '빈자리',
    photo: null,
    flowers: false,
    toy: false,
    sample: false,
    occupied: false,
    description: `${spec.name}의 빈자리입니다. 이 층에 아이의 사진과 이름을 등록할 수 있습니다.`,
  };
}

/**
 * 해당 층의 정원별(01~10) 추모벽 상승 홀로그램 메달리온 명단 생성
 */
export function buildFloorGardenRisingRoster(floor, gardenIndex, realSlotProfiles = []) {
  const spec = getFloorSpec(floor);
  const customList = getCustomPetsForFloor(floor).map((p) => ({
    name: p.name,
    sub: `${spec.code} · 정원 ${String(gardenIndex).padStart(2, '0')} · 내 아이`,
    src: toThumbAsset(p.photo || 'assets/sample-dog.jpg'),
  }));

  const merged = realSlotProfiles.map((m) => ({ ...m, src: toThumbAsset(m.src) })).concat(customList);
  // 정원 번호마다 시작 오프셋을 달리해 10개 정원이 고루 다채롭게 보이도록 회전 배치
  const res = spec.residents;
  const offset = ((gardenIndex - 1) * 2 + (floor - 1) * 3) % res.length;
  for (let i = 0; i < res.length && merged.length < 6; i++) {
    const r = res[(offset + i) % res.length];
    const thumbSrc = toThumbAsset(r.photo);
    if (!merged.some((m) => m.name === r.name && m.src === thumbSrc)) {
      merged.push({
        name: r.name,
        sub: `${spec.code} · ${r.species}${r.age ? ` · ${r.age}살` : ''}`,
        src: thumbSrc,
      });
    }
  }
  return merged;
}

/**
 * 해당 층의 대표 3D 벽면 추모칸(정원 01 · W01-R2-C02) 전시 데이터 반환
 */
export function getFloorHeroWallShowcase(floor = activeFloor) {
  const customG01 = getCustomPetsForFloor(floor)[0];
  const spec = getFloorSpec(floor);
  if (customG01 && customG01.photo) {
    return {
      floor,
      code: spec.code,
      name: customG01.name,
      sub: `${spec.code} · ${customG01.species || '반려아이'}${customG01.age !== '' ? ` · ${customG01.age}살` : ''}`,
      photos: [toHdAsset(customG01.photo), ...spec.heroShowcase.photos.slice(0, 3).map(toHdAsset)],
    };
  }
  const h = spec.heroShowcase;
  return {
    floor,
    code: spec.code,
    name: h.name,
    sub: `${spec.code} · ${h.species} · ${h.age}살`,
    photos: h.photos.map(toHdAsset),
  };
}

/**
 * 해당 층의 밤하늘 96개 전천구 피보나치 균등 분포 홀로그램 생성
 * - 고도 16°(나무·담장 바로 위)부터 88.8°(머리 정중앙 천정 끝)까지 황금각(137.508°) 구면 균등 분포로
 *   어느 방향·어느 각도로 고개를 들어도 빈 공간 없이 밤하늘 가득 반려동물 홀로그램이 펼쳐짐
 * - 20종 고유 텍스처를 96개 메쉬가 캐시 공유하므로 추가 VRAM 부하 0%
 */
const TINT_PALETTE = ['#ffdca0', '#b8e4ff', '#ffc4d8', '#e6c8ff', '#a8f0d8', '#ffe6b0', '#ffcae6', '#c8dcff'];

const SKY_HOLOGRAM_TOTAL = 96;
const GOLDEN_ANGLE_DEG = 137.50776405;
const SIN_EL_MIN = Math.sin((16.5 * Math.PI) / 180);
const SIN_EL_MAX = Math.sin((88.6 * Math.PI) / 180);
const SIZE_CYCLE = [24, 19, 22, 17, 25, 20, 23, 18, 26, 20];
const DEPTH_CYCLE = [0.93, 1.07, 0.98, 1.11, 0.91, 1.05, 0.96, 1.09];

const SKY_DOME_SLOTS_96 = Array.from({ length: SKY_HOLOGRAM_TOTAL }, (_, i) => {
  const u = (i + 0.5) / SKY_HOLOGRAM_TOTAL;
  const sinEl = SIN_EL_MIN + u * (SIN_EL_MAX - SIN_EL_MIN);
  const elDeg = (Math.asin(Math.min(0.9997, sinEl)) * 180) / Math.PI;
  const rawAz = (i * GOLDEN_ANGLE_DEG) % 360;
  const azDeg = rawAz > 180 ? rawAz - 360 : rawAz;
  return {
    azDeg: Number(azDeg.toFixed(2)),
    elDeg: Number(elDeg.toFixed(2)),
    size: SIZE_CYCLE[i % SIZE_CYCLE.length],
    depth: DEPTH_CYCLE[i % DEPTH_CYCLE.length],
  };
});

const EXTRA_STAR_COMPANIONS = [
  { name: '포메라니안 · 솜이', photo: 'assets/hd/pom.webp', focusY: 0.46 },
  { name: '시바견 · 호두', photo: 'assets/hd/shiba.webp', focusY: 0.46 },
  { name: '골든 햄스터 · 해바라기', photo: 'assets/hd/hamster.webp', focusY: 0.48 },
  { name: '랙돌 · 밀크티', photo: 'assets/hd/ragdoll.webp', focusY: 0.46 },
  { name: '말티즈 · 봄날이', photo: 'assets/hd/somang-2.webp', focusY: 0.44 },
  { name: '말티즈 · 단풍이', photo: 'assets/hd/somang-3.webp', focusY: 0.44 },
  { name: '말티즈 · 은하수', photo: 'assets/hd/somang-4.webp', focusY: 0.44 },
  { name: '롭이어 토끼 · 크림이', photo: 'assets/hd/rabbit.webp', focusY: 0.56 },
  { name: '왕관앵무 · 햇살이', photo: 'assets/hd/bird.webp', focusY: 0.48 },
  { name: '골든독 · 누리', photo: 'assets/hd/dog.webp', focusY: 0.48 },
  { name: '코숏 · 별냥이', photo: 'assets/hd/cat.webp', focusY: 0.54 },
  { name: '반려거북 · 초록이', photo: 'assets/hd/turtle.webp', focusY: 0.52 },
  { name: '도마뱀 · 레몬이', photo: 'assets/hd/reptile.webp', focusY: 0.50 },
];

export function buildFloorSkyHologramSpecs(floor = activeFloor) {
  const spec = getFloorSpec(floor);
  const customs = getCustomPetsForFloor(floor);
  // 사용자 등록 자리가 늘어날수록 기존 예시 동물을 1개씩 대체 (최대 25슬롯 아틀라스 용량 초과 시 최신 25개 사용자 자리 유지)
  const activeCustoms = customs.length > 25 ? customs.slice(-25) : customs;
  const pool = activeCustoms.map((c) => ({
    name: `✦ ${spec.code} · ${c.name}`,
    imgPath: c.photo || 'assets/sample-dog.jpg',
    focusY: 0.46,
  }));

  const targetTotal = Math.max(pool.length, 22);
  for (const r of spec.residents) {
    if (pool.length >= targetTotal) break;
    pool.push({
      name: `✦ ${r.species} · ${r.name}`,
      imgPath: r.photo,
      focusY: r.photo.includes('sample-dog') ? 0.74 : 0.46,
    });
  }

  const rot = (floor * 3) % EXTRA_STAR_COMPANIONS.length;
  for (let i = 0; i < EXTRA_STAR_COMPANIONS.length && pool.length < targetTotal; i++) {
    const ex = EXTRA_STAR_COMPANIONS[(rot + i) % EXTRA_STAR_COMPANIONS.length];
    if (!pool.some((p) => p.name.includes(ex.name.split('·')[1].trim()))) {
      pool.push({
        name: `✦ ${ex.name}`,
        imgPath: ex.photo,
        focusY: ex.focusY,
      });
    }
  }

  // 황금각 이웃 슬롯(±1, ±5, ±8, ±13 피보나치 인접점)과 겹치지 않는 소수 보폭(17) 매핑 + 색상 고정으로 텍스처 캐시 100% 적중
  return SKY_DOME_SLOTS_96.map((pos, idx) => {
    const poolIdx = (idx * 17 + floor * 3) % pool.length;
    const item = pool[poolIdx];
    return {
      id: `f${floor}-sky-${idx}`,
      name: item.name,
      imgPath: toThumbAsset(item.imgPath),
      focusY: item.focusY,
      azDeg: pos.azDeg,
      elDeg: pos.elDeg,
      size: pos.size,
      depth: pos.depth,
      tintHex: TINT_PALETTE[(poolIdx + floor) % TINT_PALETTE.length],
    };
  });
}
