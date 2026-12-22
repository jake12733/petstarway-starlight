// 테마별 '기억의 정원' 7구역 이름 · 표지 자리 (2026-12-22: 금빛 대문 · 실내 추모관을 없애고 등불 묶음을 테마 곳곳에 흩음, memorial-field.js).
// door = [x, z, ry] = 구역 표지 등이 선 묶음의 앞 가운데, ry = 그 묶음 앞 방향. 미니맵 · 순간이동은 이 앞 4.5m 에 서서 묶음을 봄(앞 1.5~6m 가 걸을 수 있는지 땅 지도로 확인).
// 이름은 구역 가운데에서 가까운 명소(거리 합이 가장 작게 짝지음). 인도: 모스크 · 황금 사원 경내 · 마하보디 · 타지마할 경내에는 두지 않음(문화 조사 권고).
// (2026-12-22 밤) 윤태현 지시로 기억의 정원(등불 묶음)을 사이트 전체에서 지움. 예전 구역은 ALL_HALLS 에 남겨 둠(되살리려면 아래 MEMORIAL_HALLS 를 ALL_HALLS 로).
const ALL_HALLS = {
  IN: [
    { k: 1, id: 'mysore', ko: '마이소르 궁전', en: 'Mysore Palace', door: [61.75, 10.25, 1.5708] },
    { k: 2, id: 'palace', ko: '하와 마할', en: 'Hawa Mahal', door: [-57.75, 93.6, 3.1416] },
    { k: 3, id: 'agra', ko: '아그라 성', en: 'Agra Fort', door: [-85.6, -118.75, 1.5708] },
    { k: 4, id: 'amber', ko: '암베르 성', en: 'Amber Fort', door: [90.25, -76.25, -1.5708] },
    { k: 5, id: 'mughal', ko: '무굴 정원 정자', en: 'Mughal Garden Pavilion', door: [-89.1, 23.25, 1.5708] }, // (2026-12-22) 쿠트브 단지(모스크 경내)에서 옮김: 차르바그 남서 모퉁이 흰 차트리 옆 (719S 문화 점검)
    { k: 6, id: 'ghat', ko: '바라나시 가트', en: 'Varanasi Ghats', door: [-84.6, 28.25, 1.5708] },
    { k: 7, id: 'gateway', ko: '게이트웨이 오브 인디아', en: 'Gateway of India', door: [107.75, 67.1, 3.1416] },
  ],
  // 중국: 1번 = 자금성(메인, 정면 계단을 막지 않게 동쪽 기단 앞)
  CN: [
    { k: 1, id: 'gate', ko: '자금성', en: 'Forbidden City', door: [14.6, -24.25, -1.5708] },
    { k: 2, id: 'greatwall', ko: '만리장성 망루', en: 'Great Wall Watchtower', door: [97.25, -23.75, -0.7854] }, // (2026-12-22) 천안문 광장에서 옮김: 광장 · 천안문에는 추모 시설을 두지 않음(정치 민감, 719S 문화 점검)
    { k: 3, id: 'temple', ko: '천단 기년전', en: 'Temple of Heaven', door: [-37.4, -63.25, -1.5708] },
    { k: 4, id: 'terracotta', ko: '병마용', en: 'Terracotta Army', door: [-38.4, 6.75, -1.5708] },
    { k: 5, id: 'summer', ko: '이화원', en: 'Summer Palace', door: [56.1, 36.25, -1.5708] },
    { k: 6, id: 'karst', ko: '계림 · 장가계', en: 'Guilin · Zhangjiajie', door: [45.25, -59.75, -2.3562] },
    { k: 7, id: 'bund', ko: '와이탄', en: 'The Bund', door: [9.25, -118.6, 0] },
  ],
  // 일본: 1번 = 천수각(메인). 신사(도리이)에는 두지 않고 성 · 불교 사찰 쪽에 둠 (일본 반려동물 추모는 주로 절에서 함)
  JP: [
    { k: 1, id: 'castle', ko: '천수각', en: 'Castle Keep', door: [6.4, -28.75, 1.5708] },
    { k: 2, id: 'otemon', ko: '오테몬', en: 'Otemon Gate', door: [2.1, 60.75, -1.5708] },
    { k: 3, id: 'pagoda', ko: '오층탑', en: 'Five-storied Pagoda', door: [-30.1, -29.75, 1.5708] },
    { k: 4, id: 'kinkaku', ko: '금각사', en: 'Kinkaku-ji', door: [-16.75, 21.1, 3.1416] },
    { k: 5, id: 'daibutsu', ko: '대불전', en: 'Great Buddha Hall', door: [29.6, 7.25, -1.5708] },
    { k: 6, id: 'onsen', ko: '대나무숲 · 온천', en: 'Bamboo Grove · Onsen', door: [-9.25, -105.4, 3.1416] },
    { k: 7, id: 'entry', ko: '가미나리몬', en: 'Kaminarimon', door: [15.25, 86.6, 3.1416] },
  ],
  // 싱가포르: 1번 = 마리나 베이(메인). 사원 · 모스크 경내에는 두지 않음
  SG: [
    { k: 1, id: 'castle', ko: '마리나 베이', en: 'Marina Bay', door: [-35.75, 59.25, 2.715] },
    { k: 2, id: 'onsen', ko: '구름 숲 돔', en: 'Cloud Forest Dome', door: [-57.25, -28.25, -2.6779] },
    { k: 3, id: 'daibutsu', ko: '두리안 극장', en: 'Esplanade Theatres', door: [-24.75, -76.75, 0.7854] },
    { k: 4, id: 'museum', ko: '별빛 유산 박물관', en: 'Starlight Heritage Museum', door: [37.75, 13.75, 1.5708] },
    { k: 5, id: 'torii', ko: '대관람차', en: 'Singapore Flyer', door: [57.25, -45.75, 0] },
    { k: 6, id: 'pagoda', ko: '슈퍼트리 숲', en: 'Supertree Grove', door: [51.25, 56.25, -0.4636] },
    { k: 7, id: 'kinkaku', ko: '연꽃 미술관', en: 'Lotus Art Museum', door: [6.25, 14.25, -1.5708] },
  ],
  // 궁궐(테마3): 마당이 좁아 전각마다 옆에 붙임. 1번 = 정전(메인)
  T3: [
    { k: 1, id: 'hall', ko: '정전', en: 'Throne Hall', door: [9.26, -26.75, 1.5708] },
    { k: 2, id: 'gate', ko: '대문', en: 'Main Gate', door: [-7.01, 20.25, -1.5708] },
    { k: 3, id: 'west', ko: '서쪽 행각', en: 'West Corridor', door: [-15.25, -3.24, 0] },
    { k: 4, id: 'east', ko: '동쪽 행각', en: 'East Corridor', door: [16.25, -3.24, 0] },
    { k: 5, id: 'desk', ko: '안내데스크 전각', en: 'Guide Pavilion', door: [-27.74, -24.25, 1.5708] },
    { k: 6, id: 'shop', ko: '추억 공방 전각', en: 'Memory Workshop Pavilion', door: [27.99, -23.25, -1.5708] },
    { k: 7, id: 'pond', ko: '연꽃 연못 정자', en: 'Lotus Pond Pavilion', door: [7.26, 20.25, 1.5708] },
  ],
  // 미국(테마4): 1번 = 백악관(메인)
  PT: [
    { k: 1, id: 'hall', ko: '백악관 동관', en: 'White House East Wing', door: [11.25, -0.8, 0] },
    { k: 2, id: 'west', ko: '백악관 서관', en: 'White House West Wing', door: [-32.3, -6.25, 1.5708] },
    { k: 3, id: 'bay', ko: '자유의 여신상 산책로', en: 'Statue of Liberty Promenade', door: [77.25, 93.25, 1.5708] },
    { k: 4, id: 'bridge', ko: '금문교 전망대', en: 'Golden Gate Lookout', door: [31.7, -0.25, -1.5708] },
    { k: 5, id: 'pentagon', ko: '펜타곤 광장', en: 'Pentagon Plaza', door: [119.75, 164.25, 3.1416] },
    { k: 6, id: 'pentagon', ko: '펜타곤 남문', en: 'Pentagon South Gate', door: [114.6, 37.75, 1.5708] },
    { k: 7, id: 'pbridge', ko: '펜타곤 별빛 다리', en: 'Pentagon Starlight Bridge', door: [40.3, 34.25, -1.5708] },
  ],
  // 별빛 숲(테마2 정원): 1번 = 별빛 벚나무 정자(메인). 정원 10곳 사이 빈 땅에 금빛 대문(앞면이 가운데 벚나무 쪽)
  // 테마2 등대 별빛 서고(섬): 등대 둘레 언덕 · 바닷가 사이사이 금빛 대문 7곳 (모두 등대를 바라봄). 섬 빈 땅(문 6m × 3.6m, 앞 6.4m 길) 검사로 고름. 안내데스크 · 공방 문 앞(나오는 자리)은 비움.
  LH: [
    { k: 1, id: 'north', ko: '등대 뒤 노을 언덕', en: 'Sunset Hill behind the Lighthouse', door: [12.75, -22.5, 3.1416] },
    { k: 2, id: 'ferris', ko: '대관람차 곁', en: 'By the Ferris Wheel', door: [22.25, -13.75, -2.3562] },
    { k: 3, id: 'east', ko: '동쪽 바닷가', en: 'East Seaside', door: [25.6, -1.25, 1.5708] },
    { k: 4, id: 'shop', ko: '추억 공방 쪽 정원', en: 'Workshop-side Garden', door: [8.3, 4.75, -1.5708] },
    { k: 5, id: 'desk', ko: '안내데스크 쪽 정원', en: 'Info Desk-side Garden', door: [-8.75, 17.25, -2.3562] },
    { k: 6, id: 'west', ko: '서쪽 등대 정원', en: 'West Lighthouse Garden', door: [-26.13, -1.13, -2.3562] },
    { k: 7, id: 'nw', ko: '북서쪽 언덕', en: 'Northwest Hill', door: [-11.63, -23.13, -2.3562] },
  ],
  T2: [
    { k: 1, id: 'tree', ko: '별빛 벚나무 정자', en: 'Starlight Cherry Pavilion', door: [-5.14, -18.86, -0.7854] },
    { k: 2, id: 'g12', ko: '수국 정자', en: 'Hydrangea Pavilion', door: [7.25, 19.25, 2.8198] },
    { k: 3, id: 'g23', ko: '목련 정자', en: 'Magnolia Pavilion', door: [17.74, 6.75, -1.5708] },
    { k: 4, id: 'g34', ko: '라일락 정자', en: 'Lilac Pavilion', door: [17.25, -15.26, 3.1416] },
    { k: 5, id: 'g78', ko: '은방울꽃 정자', en: 'Lily of the Valley Pavilion', door: [-18.75, -15.51, 3.1416] },
    { k: 6, id: 'g89', ko: '물망초 정자', en: 'Forget-me-not Pavilion', door: [-17.75, 7.99, 3.1416] },
    { k: 7, id: 'g910', ko: '안개꽃 정자', en: 'Baby’s Breath Pavilion', door: [-7.75, 29.49, 3.1416] },
  ],
};
// (2026-12-22) 예전 금빛 대문 자리: 대문 앞을 비우던 소품 규칙(중국 향로 둘레 · 일본 · 싱가포르 야자수)이 땅 모양을 바꾸지 않게 그대로 둠. 등불 자리는 이 모양 위에서 잼.
// 구역이 비면 등불 · 구역 표지 · 지도 표시 · 데스크 칸 · 가까움 알림이 모두 안 나옴
export const MEMORIAL_HALLS = Object.fromEntries(Object.keys(ALL_HALLS).map((k) => [k, []]));

export const HALL_KEEP = {
  CN: [[12.5, -30, 0], [102.4, -27, -1.5708], [-27.61, -49.97, 0.0873], [-8.31, -7.66, -0.2618], [6.76, -9.8, -0.1745], [29.5, -31.5, -1.5708], [19.61, -120.58, 0.3491]],
  JP: [[10, -34, 0], [1.13, 65.95, -3.0543], [-28.22, -38.11, 2.9671], [-11, 17.5, -1.5708], [18.74, -8.8, 0.1745], [0, -89.5, 0], [22.5, 95, -0.9599]],
  SG: [[-40, 41.5, 0], [-64.5, -23.36, 0.6981], [-30.43, -77.66, 0.6981], [47.96, -69.34, -0.4363], [60.02, -49.4, -0.3491], [42.43, 44.34, -0.6981], [26.3, 3.7, -0.7854]],
};
