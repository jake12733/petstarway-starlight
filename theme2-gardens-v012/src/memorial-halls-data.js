// 테마별 '별빛 추모관' 7곳: 지도 곳곳 하이라이트 명소 건물 입구 (2026-12-21 재구성: 한 곳에 몰지 않고 중간중간, 사이사이에 체험 지점).
// door = [x, z, ry] (ry = 문 앞면이 보는 방향, 들어오는 쪽). 명소 순간이동 자리에서 문이 보이고 걸어서 닿는 빈 땅(theme.blocked 로 6m × 3m 비었는지)을 골라 정함.
// 인도: 모스크 · 황금 사원 경내에는 두지 않음(문화 조사 권고). 1번 = 마이소르 궁전(메인).
export const MEMORIAL_HALLS = {
  IN: [
    { k: 1, id: 'mysore', ko: '마이소르 궁전', en: 'Mysore Palace', door: [76.06, 10.57, -1.7682] },
    { k: 2, id: 'palace', ko: '하와 마할', en: 'Hawa Mahal', door: [-73.5, 78, 1.5708] },
    { k: 3, id: 'agra', ko: '아그라 성', en: 'Agra Fort', door: [-85.74, -111.39, 0.6288] },
    { k: 4, id: 'amber', ko: '암베르 성', en: 'Amber Fort', door: [92.45, -80.22, -0.3491] },
    { k: 5, id: 'mughal', ko: '무굴 정원 정자', en: 'Mughal Garden Pavilion', door: [-34.5, 39.6, 0] }, // (2026-12-22) 쿠트브 단지(모스크 경내)에서 옮김: 차르바그 남서 모퉁이 흰 차트리 옆 (719S 문화 점검)
    { k: 6, id: 'ghat', ko: '강가 계단', en: 'River Steps', door: [-97.71, 4.7, 1.3963] },
    { k: 7, id: 'gateway', ko: '게이트웨이 오브 인디아', en: 'Gateway of India', door: [98.26, 77.41, -1.309] },
  ],
  // 중국: 1번 = 자금성(메인, 정면 계단을 막지 않게 동쪽 기단 앞)
  CN: [
    { k: 1, id: 'gate', ko: '금빛 기와 궁궐', en: 'Golden Roof Palace', door: [12.5, -30, 0] },
    { k: 2, id: 'greatwall', ko: '만리장성 망루', en: 'Great Wall Watchtower', door: [102.4, -27, -1.5708] }, // (2026-12-22) 천안문 광장에서 옮김: 광장 · 천안문에는 추모 시설을 두지 않음(정치 민감, 719S 문화 점검)
    { k: 3, id: 'temple', ko: '푸른 지붕 원형 전각', en: 'Blue-Roof Round Hall', door: [-27.61, -49.97, 0.0873] },
    { k: 4, id: 'terracotta', ko: '흙 병사 전시 마당', en: 'Clay Soldier Court', door: [-8.31, -7.66, -0.2618] },
    { k: 5, id: 'summer', ko: '호숫가 정원', en: 'Lakeside Garden', door: [6.76, -9.8, -0.1745] },
    { k: 6, id: 'karst', ko: '계림 · 장가계', en: 'Guilin · Zhangjiajie', door: [29.5, -31.5, -1.5708] },
    { k: 7, id: 'bund', ko: '와이탄', en: 'The Bund', door: [19.61, -120.58, 0.3491] },
  ],
  // 일본: 1번 = 천수각(메인). 신사(도리이)에는 두지 않고 성 · 불교 사찰 쪽에 둠 (일본 반려동물 추모는 주로 절에서 함)
  JP: [
    { k: 1, id: 'castle', ko: '천수각', en: 'Castle Keep', door: [10, -34, 0] },
    { k: 2, id: 'otemon', ko: '오테몬', en: 'Otemon Gate', door: [1.13, 65.95, -3.0543] },
    { k: 3, id: 'pagoda', ko: '오층탑', en: 'Five-storied Pagoda', door: [-28.22, -38.11, 2.9671] },
    { k: 4, id: 'kinkaku', ko: '금빛 누각', en: 'Gilded Pavilion', door: [-11, 17.5, -1.5708] },
    { k: 5, id: 'daibutsu', ko: '대불전', en: 'Great Buddha Hall', door: [18.74, -8.8, 0.1745] },
    { k: 6, id: 'onsen', ko: '대나무숲 · 온천', en: 'Bamboo Grove · Onsen', door: [0, -89.5, 0] },
    { k: 7, id: 'entry', ko: '큰 등 문', en: 'Great Lantern Gate', door: [22.5, 95, -0.9599] },
  ],
  // 싱가포르: 1번 = 마리나 베이(메인). 사원 · 모스크 경내에는 두지 않음
  SG: [
    { k: 1, id: 'castle', ko: '베이 광장', en: 'Bay Plaza', door: [-40, 41.5, 0] },
    { k: 2, id: 'onsen', ko: '안개 숲 돔', en: 'Mist Forest Dome', door: [-64.5, -23.36, 0.6981] },
    { k: 3, id: 'daibutsu', ko: '두리안 극장', en: 'Durian Dome Theatres', door: [-30.43, -77.66, 0.6981] },
    { k: 4, id: 'museum', ko: '별빛 유산 박물관', en: 'Starlight Heritage Museum', door: [47.96, -69.34, -0.4363] },
    { k: 5, id: 'torii', ko: '대관람차', en: 'Observation Wheel', door: [60.02, -49.4, -0.3491] },
    { k: 6, id: 'pagoda', ko: '빛나무 숲', en: 'Light Tree Grove', door: [42.43, 44.34, -0.6981] },
    { k: 7, id: 'kinkaku', ko: '연꽃 미술관', en: 'Lotus Art Museum', door: [26.3, 3.7, -0.7854] },
  ],
  // 궁궐(테마3): 마당이 좁아 전각마다 옆에 붙임. 1번 = 정전(메인)
  T3: [
    { k: 1, id: 'hall', ko: '중앙 전각', en: 'Central Pavilion', door: [7.5, -21, 0] },
    { k: 2, id: 'gate', ko: '대문', en: 'Main Gate', door: [-8.5, 23.5, 3.1416] },
    { k: 3, id: 'west', ko: '서쪽 행각', en: 'West Corridor', door: [-19.5, -1, 1.5708] },
    { k: 4, id: 'east', ko: '동쪽 행각', en: 'East Corridor', door: [19.5, -1, -1.5708] },
    { k: 5, id: 'desk', ko: '안내데스크 전각', en: 'Guide Pavilion', door: [-26, -27.5, 0] },
    { k: 6, id: 'shop', ko: '추억 공방 전각', en: 'Memory Workshop Pavilion', door: [26, -27.5, 0] },
    { k: 7, id: 'pond', ko: '연꽃 연못 정자', en: 'Lotus Pond Pavilion', door: [8.5, 23.5, 3.1416] },
  ],
  // 미국(테마4): 1번 = 백악관(메인)
  PT: [
    { k: 1, id: 'hall', ko: '동쪽 뜰', en: 'East Court', door: [16.5, -6.5, 0] },
    { k: 2, id: 'west', ko: '서쪽 뜰', en: 'West Court', door: [-16.5, -6.5, 0] },
    { k: 3, id: 'bay', ko: '자유의 여신상 산책로', en: 'Statue of Liberty Promenade', door: [36.1, 3.94, 0.5236] },
    { k: 4, id: 'bridge', ko: '주황 다리 전망대', en: 'Orange Bridge Lookout', door: [35.15, -4.22, 0.3491] },
    { k: 5, id: 'pentagon', ko: '추억의 전당 광장', en: 'Memory Hall Plaza', door: [109.43, 52.4, -2.0944] },
    { k: 6, id: 'pentagon', ko: '추억의 전당 남문', en: 'Memory Hall South Gate', door: [109.6, 37.0, -0.6109] },
    { k: 7, id: 'pbridge', ko: '별빛 다리', en: 'Starlight Bridge', door: [31.84, 36.5, 2.7053] },
  ],
  // 별빛 숲(테마2 정원): 1번 = 별빛 벚나무 정자(메인). 정원 10곳 사이 빈 땅에 금빛 대문(앞면이 가운데 벚나무 쪽)
  // 테마2 등대 별빛 서고(섬): 등대 둘레 언덕 · 바닷가 사이사이 금빛 대문 7곳 (모두 등대를 바라봄). 섬 빈 땅(문 6m × 3.6m, 앞 6.4m 길) 검사로 고름. 안내데스크 · 공방 문 앞(나오는 자리)은 비움.
  LH: [
    { k: 1, id: 'north', ko: '등대 뒤 노을 언덕', en: 'Sunset Hill behind the Lighthouse', door: [15, -34, -0.2618] },
    { k: 2, id: 'ferris', ko: '대관람차 곁', en: 'By the Ferris Wheel', door: [24.48, -13.93, -1.309] },
    { k: 3, id: 'east', ko: '동쪽 바닷가', en: 'East Seaside', door: [28, -1, -2.0944] },
    { k: 4, id: 'shop', ko: '추억 공방 쪽 정원', en: 'Workshop-side Garden', door: [15, 9, -1.8326] },
    { k: 5, id: 'desk', ko: '안내데스크 쪽 정원', en: 'Info Desk-side Garden', door: [-12, 12, 2.3562] },
    { k: 6, id: 'west', ko: '서쪽 등대 정원', en: 'West Lighthouse Garden', door: [-27, -7.2, 1.3101] },
    { k: 7, id: 'nw', ko: '북서쪽 언덕', en: 'Northwest Hill', door: [-20, -20, 0.7854] },
  ],
  T2: [
    { k: 1, id: 'tree', ko: '별빛 벚나무 정자', en: 'Starlight Cherry Pavilion', door: [0, -20.5, 0] },
    { k: 2, id: 'g12', ko: '수국 정자', en: 'Hydrangea Pavilion', door: [15.95, 12.87, -2.2497] },
    { k: 3, id: 'g23', ko: '목련 정자', en: 'Magnolia Pavilion', door: [20.36, 2.39, -1.6877] },
    { k: 4, id: 'g34', ko: '라일락 정자', en: 'Lilac Pavilion', door: [18.5, -8.83, -1.1258] },
    { k: 5, id: 'g78', ko: '은방울꽃 정자', en: 'Lily of the Valley Pavilion', door: [-18.49, -8.86, 1.124] },
    { k: 6, id: 'g89', ko: '물망초 정자', en: 'Forget-me-not Pavilion', door: [-20.36, 2.39, 1.6877] },
    { k: 7, id: 'g910', ko: '안개꽃 정자', en: 'Baby’s Breath Pavilion', door: [-15.95, 12.87, 2.2497] },
  ],
};
