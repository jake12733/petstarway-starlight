// 테마 5 · 중국 · 만리장성 별빛 망루 (2026-12-10)
// 시안 03(만리장성): 노을 진 산 능선을 따라 굽이치는 성벽, 등불이 켜진 망루, 꼭대기의 큰 망루 요새(별빛 망루 봉안당).
// 지형: 무톈위(慕田峪) 만리장성 일대 실제 고도(AWS Terrain Tiles / Mapzen Terrarium, z14 · z12)를 0.5배로 줄여 씀 → assets/theme5/terrain-v1.bin
//       (가까운 땅 181×181 · 3.125m, 먼 산 257×257 · 31.25m, Int16 = 0.1m). 성벽 길은 같은 고도에서 능선(가장 높은 길)을 따라 뽑은 선.
// 질감: Poly Haven CC0 (stone_brick_wall_001 · grey_roof_tiles · brick_floor_02 · mossy_rock), 테마3 CC0 잔디 · 박석.
// 나머지(망루 · 요새 · 정자 · 등불 · 소나무 · 하늘 · 그림)는 이 파일에서 코드로 직접 만듦. 실제 상표 · 글자 그림 없음.
// 좌표: x 동쪽, y 위, z 남쪽. 원점 = 관문 광장. 캐릭터 이동 · 카메라는 테마2·3·4와 같은 방식.
import { makeVisitor, measuredCharacter } from './actors.js';

// 성벽 길 원본 (세계 좌표 x, z · 능선 추적 결과). 큰 길 = 관문 광장 → 봉우리 요새 → 동쪽, 나머지 셋 = 먼 능선 장식 성벽
const RAW_MAIN = [-145.5,-72.7,-141.8,-69.1,-138.2,-65.5,-134.5,-65.5,-130.9,-65.5,-127.3,-65.5,-123.6,-65.5,-120,-65.5,-116.4,-65.5,-112.7,-65.5,-109.1,-65.5,-105.5,-61.8,-101.8,-58.2,-98.2,-54.5,-94.5,-50.9,-90.9,-47.3,-87.3,-43.6,-83.6,-40,-80,-36.4,-76.4,-32.7,-72.7,-29.1,-69.1,-25.5,-65.5,-21.8,-61.8,-18.2,-58.2,-14.5,-54.5,-10.9,-50.9,-7.3,-47.3,-3.6,-43.6,0,-40,0,-36.4,0,-32.7,0,-29.1,0,-25.5,0,-21.8,0,-18.2,0,-14.5,0,-10.9,0,-7.3,0,-3.6,0,0,0,3.6,0,7.3,0,10.9,0,14.5,0,18.2,0,21.8,0,25.5,0,29.1,-3.6,32.7,-3.6,36.4,-3.6,40,-3.6,43.6,-3.6,47.3,-3.6,50.9,-3.6,54.5,-3.6,58.2,-3.6,61.8,-7.3,65.5,-7.3,69.1,-7.3,72.7,-7.3,76.4,-7.3,80,-7.3,83.6,-10.9,87.3,-10.9,90.9,-10.9,94.5,-14.5,98.2,-14.5,101.8,-18.2,105.5,-18.2,109.1,-21.8,112.7,-25.5,116.4,-29.1,120,-32.7,123.6,-36.4,127.3,-40,130.9,-43.6,134.5,-47.3,138.2,-47.3,141.8,-47.3,145.5,-47.3,149.1,-47.3,152.7,-47.3,156.4,-47.3,160,-47.3,163.6,-47.3,167.3,-50.9,170.9,-50.9,174.5,-50.9,178.2,-50.9,181.8,-54.5,185.5,-58.2,189.1,-61.8,192.7,-65.5,196.4,-69.1,200,-72.7,203.6,-76.4,207.3,-80,210.9,-83.6,214.5,-87.3,218.2,-90.9,221.8,-94.5,225.5,-98.2,229.1,-101.8,232.7,-105.5,236.4,-109.1,240,-112.7,243.6,-116.4,247.3,-120,250.9,-120,254.5,-120,258.2,-120,261.8,-120,265.4,-120,269.1,-120,272.7,-120,276.4,-120,280,-120,283.6,-120,287.3,-120,290.9,-120,294.5,-120,298.2,-120,301.8,-120,305.4,-120,309.1,-120,312.7,-120,316.4,-120,320,-120,323.6,-120,327.3,-120,330.9,-120,334.5,-120,338.2,-120,341.8,-120,345.4,-120,349.1,-120,352.7,-120,356.4,-120,360,-120,363.6,-120,367.3,-120,370.9,-120,374.5,-120,378.2,-120,381.8,-120,385.4,-120,389.1,-120,392.7,-120,396.4,-120,400,-120,403.6,-120,407.3,-120,410.9,-120,414.5,-120,418.2,-120,421.8,-123.6,425.4,-123.6,429.1,-123.6,432.7,-127.3,436.4,-127.3,440,-127.3,443.6,-130.9,447.3,-130.9,450.9,-130.9,454.5,-134.5,458.2,-134.5,461.8,-134.5,465.4,-134.5,469.1,-134.5,472.7,-134.5,476.4,-134.5,480,-138.2,483.6,-141.8,487.3,-145.5];
const RAW_W = [-145.5,-72.7,-141.8,-69.1,-138.2,-65.5,-134.5,-65.5,-130.9,-65.5,-127.3,-61.8,-123.6,-58.2,-120,-54.5,-116.4,-50.9,-112.7,-47.3,-109.1,-43.6,-105.5,-40,-101.8,-36.4,-98.2,-32.7,-98.2,-29.1,-98.2,-25.5,-98.2,-21.8,-98.2,-18.2,-98.2,-14.5,-98.2,-10.9,-98.2,-7.3,-98.2,-3.6,-98.2,0,-98.2,3.6,-98.2,7.3,-98.2,10.9,-98.2,14.5,-98.2,18.2,-98.2,21.8,-101.8,25.5,-105.5,29.1,-109.1,32.7,-112.7,36.4,-116.4,40,-120,43.6,-123.6,47.3,-127.3,50.9,-130.9,54.5,-134.5,58.2,-138.2,61.8,-141.8,65.5,-145.5,69.1,-149.1,72.7,-152.7,76.4,-156.4,80,-160,83.6,-163.6,87.3,-167.3,90.9,-170.9,94.5,-174.5,98.2,-178.2,101.8,-181.8,105.5,-185.5,109.1,-189.1,112.7,-192.7,116.4,-196.4,120,-200,123.6,-203.6,127.3,-207.3,130.9,-210.9,134.5,-214.5,138.2,-218.2,141.8,-221.8,145.5,-225.5,149.1,-229.1,152.7,-232.7,156.4,-236.4,160,-240,163.6,-243.6,167.3,-247.3,170.9,-250.9,174.5,-254.5,178.2,-258.2,181.8,-261.8,185.5,-265.4,189.1,-269.1,192.7,-272.7,196.4,-276.4,200,-280,203.6,-283.6,207.3,-287.3,210.9,-290.9,214.5,-294.5,218.2,-298.2,218.2,-301.8,218.2,-305.4,218.2,-309.1,218.2,-312.7,218.2,-316.4,218.2,-320,218.2,-323.6,218.2,-327.3,218.2,-330.9,218.2,-334.5,218.2,-338.2,218.2,-341.8,218.2,-345.4,218.2,-349.1,218.2,-352.7,218.2,-356.4,218.2,-360,218.2,-363.6,218.2,-367.3,218.2,-370.9,218.2,-374.5,218.2,-378.2,218.2,-381.8,218.2,-385.4,218.2];
const RAW_E = [487.3,-145.5,490.9,-141.8,494.5,-138.2,498.2,-134.5,501.8,-130.9,505.4,-127.3,509.1,-123.6,512.7,-123.6,516.4,-123.6,520,-123.6,523.6,-123.6,527.3,-123.6,530.9,-123.6,534.5,-123.6,538.2,-123.6,541.8,-123.6,545.4,-123.6,549.1,-123.6,552.7,-123.6,556.4,-123.6,560,-123.6,563.6,-123.6,567.3,-123.6,570.9,-123.6,574.5,-123.6,578.2,-123.6,581.8,-123.6,585.4,-123.6,589.1,-123.6,592.7,-123.6,596.4,-123.6,600,-123.6,603.6,-127.3,607.3,-130.9,610.9,-130.9,614.5,-130.9,618.2,-130.9,621.8,-130.9,625.4,-130.9,629.1,-130.9,632.7,-130.9,636.4,-130.9,640,-130.9,643.6,-130.9,647.3,-130.9,650.9,-130.9,654.5,-130.9,658.2,-130.9,661.8,-130.9,665.4,-130.9,669.1,-130.9,672.7,-130.9,676.4,-130.9,680,-130.9,683.6,-130.9,687.3,-130.9,690.9,-130.9,694.5,-130.9,698.2,-130.9,701.8,-130.9,705.4,-130.9,709.1,-130.9,712.7,-130.9,716.4,-130.9,720,-134.5,723.6,-138.2,727.3,-141.8,730.9,-145.5,734.5,-149.1,738.2,-152.7,741.8,-156.4,745.4,-160,749.1,-163.6,752.7,-167.3,756.3,-170.9,760,-174.5,763.6,-178.2,767.3,-181.8,770.9,-185.5,774.5,-189.1,774.5,-192.7,774.5,-196.4,774.5,-200,774.5,-203.6,774.5,-207.3,774.5,-210.9,774.5,-214.5,774.5,-218.2,774.5,-221.8,774.5,-225.5,774.5,-229.1,774.5,-232.7,774.5,-236.4,774.5,-240,774.5,-243.6,774.5,-247.3,774.5,-250.9,774.5,-254.5,774.5,-258.2,774.5,-261.8,774.5,-265.4,774.5,-269.1,774.5,-272.7,774.5,-276.4,774.5,-280,774.5,-283.6,774.5,-287.3,774.5,-290.9,774.5,-294.5,774.5,-298.2,774.5,-301.8,778.2,-305.4,778.2,-309.1,778.2,-312.7,778.2,-316.4,778.2,-320,778.2,-323.6,778.2,-327.3,778.2,-330.9,778.2,-334.5,778.2,-338.2,778.2,-341.8,778.2,-345.4,778.2,-349.1,778.2,-352.7,778.2,-356.4,778.2,-360,778.2,-363.6,778.2,-367.3,778.2,-370.9,778.2,-374.5,778.2,-378.2,778.2,-381.8,778.2,-385.4,778.2,-389.1,778.2,-392.7,778.2,-396.4,778.2,-400,778.2,-403.6,778.2,-407.3,778.2,-410.9,778.2,-414.5,778.2,-418.2,778.2,-421.8,778.2,-425.4,778.2,-429.1,778.2,-432.7,778.2,-436.4];
const RAW_N = [-930.9,-545.4,-930.9,-549.1,-930.9,-552.7,-930.9,-556.4,-930.9,-560,-930.9,-563.6,-930.9,-567.3,-930.9,-570.9,-930.9,-574.5,-930.9,-578.2,-930.9,-581.8,-930.9,-585.4,-934.5,-589.1,-938.2,-592.7,-941.8,-596.4,-945.4,-600,-949.1,-603.6,-949.1,-607.3,-952.7,-610.9,-952.7,-614.5,-956.3,-618.2,-960,-621.8,-963.6,-625.4,-967.3,-629.1,-970.9,-632.7,-974.5,-636.4,-978.2,-640,-981.8,-643.6,-985.4,-647.3,-985.4,-650.9,-985.4,-654.5,-985.4,-658.2,-985.4,-661.8,-985.4,-665.4,-985.4,-669.1,-985.4,-672.7,-985.4,-676.4,-985.4,-680,-985.4,-683.6,-985.4,-687.3,-985.4,-690.9,-985.4,-694.5,-985.4,-698.2,-985.4,-701.8,-985.4,-705.4,-985.4,-709.1,-985.4,-712.7,-985.4,-716.4,-985.4,-720,-985.4,-723.6,-985.4,-727.3,-985.4,-730.9,-985.4,-734.5,-985.4,-738.2,-985.4,-741.8,-985.4,-745.4,-985.4,-749.1,-985.4,-752.7,-985.4,-756.3,-985.4,-760,-985.4,-763.6,-985.4,-767.3,-985.4,-770.9,-985.4,-774.5,-985.4,-778.2,-985.4,-781.8,-985.4,-785.4,-985.4,-789.1,-985.4,-792.7,-985.4,-796.3,-985.4,-800,-985.4,-803.6,-985.4,-807.3,-985.4,-810.9,-985.4,-814.5,-981.8,-818.2,-978.2,-821.8,-974.5,-825.4,-970.9,-829.1,-967.3,-832.7,-963.6,-836.3,-960,-840,-956.3,-843.6,-952.7,-847.3,-949.1,-850.9,-945.4,-854.5,-941.8,-858.2,-938.2,-861.8,-934.5,-865.4,-930.9,-869.1,-927.3,-872.7,-923.6,-876.3,-920,-880,-916.3,-883.6,-912.7,-883.6,-909.1,-887.3,-905.4,-887.3,-901.8,-890.9,-898.2,-894.5,-894.5,-898.2,-890.9,-901.8,-887.3,-905.4,-883.6,-905.4,-880,-909.1,-876.3,-912.7,-872.7,-916.3,-869.1,-920,-865.4,-923.6,-861.8,-923.6,-858.2,-923.6,-854.5,-923.6,-850.9,-923.6,-847.3,-923.6,-843.6,-923.6,-840,-923.6,-836.3,-923.6,-832.7,-923.6,-829.1,-923.6,-825.4,-923.6,-821.8,-923.6,-818.2,-923.6,-814.5,-923.6,-810.9,-923.6,-807.3,-923.6,-803.6,-923.6,-800,-923.6,-796.3,-923.6,-792.7,-923.6,-789.1,-923.6,-785.4,-923.6,-781.8,-923.6,-778.2,-923.6,-774.5,-923.6,-770.9,-923.6,-767.3,-923.6,-763.6,-923.6,-760,-923.6,-756.3,-923.6,-752.7,-923.6,-749.1,-923.6,-745.4,-923.6,-741.8,-923.6,-738.2,-923.6,-734.5,-923.6,-730.9,-923.6,-727.3,-923.6,-723.6,-923.6,-720,-923.6,-716.4,-923.6,-712.7,-923.6,-709.1,-923.6,-705.4,-923.6,-701.8,-923.6,-698.2,-923.6,-694.5,-923.6,-690.9,-923.6,-687.3,-923.6,-683.6,-923.6,-680,-923.6,-676.4,-923.6,-672.7,-923.6,-669.1,-923.6,-665.4,-923.6,-661.8,-923.6,-658.2,-923.6,-654.5,-923.6,-650.9,-923.6,-647.3,-923.6,-643.6,-923.6,-640,-923.6,-636.4,-923.6,-632.7,-923.6,-629.1,-923.6,-625.4,-923.6,-621.8,-927.3,-618.2,-927.3,-614.5,-927.3,-610.9,-927.3,-607.3,-927.3,-603.6,-927.3,-600,-927.3,-596.4,-927.3,-592.7,-927.3,-589.1,-927.3,-585.4,-927.3,-581.8,-927.3,-578.2,-927.3,-574.5,-927.3,-570.9,-927.3,-567.3,-927.3,-563.6,-930.9,-560,-930.9,-556.4,-930.9,-552.7,-930.9,-549.1,-930.9,-545.4,-930.9,-541.8,-930.9,-538.2,-930.9,-534.5,-930.9,-530.9,-930.9,-527.3,-930.9,-523.6,-930.9,-520,-930.9,-516.4,-930.9,-512.7,-930.9,-509.1,-930.9,-505.4,-930.9,-501.8,-930.9,-498.2,-930.9,-494.5,-930.9,-490.9,-930.9,-487.3,-930.9,-483.6,-930.9,-480,-930.9,-476.4,-930.9,-472.7,-930.9,-469.1,-930.9,-465.4,-930.9,-461.8,-930.9,-458.2,-930.9,-454.5,-930.9,-450.9,-930.9,-447.3,-927.3,-443.6,-923.6,-440,-920,-436.4,-916.3,-432.7,-912.7,-429.1,-909.1,-425.4,-905.4,-421.8,-901.8,-418.2,-898.2,-414.5,-894.5,-410.9,-890.9,-407.3,-887.3,-403.6,-883.6,-400,-880,-396.4,-876.3,-392.7,-872.7,-389.1,-872.7,-385.4,-872.7,-381.8,-872.7,-378.2,-872.7,-374.5,-872.7,-370.9,-872.7,-367.3,-872.7,-363.6,-872.7,-360,-872.7,-356.4,-872.7,-352.7,-872.7,-349.1,-872.7,-345.4,-872.7,-341.8,-872.7,-338.2,-872.7,-334.5,-872.7,-330.9,-872.7,-327.3,-872.7,-323.6,-872.7,-320,-872.7,-316.4,-872.7,-312.7,-872.7,-309.1,-869.1,-305.4,-865.4,-301.8,-861.8,-298.2,-858.2,-294.5,-854.5,-290.9,-850.9,-287.3,-847.3,-283.6,-843.6,-280,-840,-276.4,-836.3];

const NB = { x0: -218.75, z0: -250, step: 3.125, n: 181 };
const FB = { x0: -4000, z0: -4000, step: 31.25, n: 257 };
const FAR_HOLE = { i0: 121, j0: 120, n: 18 };

// 광장 (세계 축에 맞춘 직사각형) · 정자 두 채
export const CHINA = {
  ver: 'v1',
  plaza: { x0: -18, x1: 14, z0: -12, z1: 16 },
  desk: { x: -9, z: 8.6 },
  shop: { x: 5, z: 8.6 },
  pav: { w: 9, d: 6.4, base: 0.35 },
  burner: { x: -2, z: 0, r: 1.5 },
  wallH: 4.2, half: 2.6, para: 0.6,
  fort: { half: 15, wall: 1.2, inner: 13.8, door: 1.8, h1: 10, ceil: 7.9 },
  spawn: { x: -4, z: -3 },
};
const NICHE = { cw: 1.3, ch: 0.59, pitch: 1.36, rp: 0.65, y0: 0.85, rows: 5, D: 0.26, bayGap: 0.44 };
// 봉안장(가운데 섬) 4개: 문(남쪽, +z)에서 볼 때 왼쪽 앞 · 왼쪽 뒤 · 오른쪽 앞 · 오른쪽 뒤
const ISLANDS = [[-7, -6.0], [-7, 4.2], [7, -6.0], [7, 4.2]];
const ISL = { L: 8.6, D: 0.9, H: 4.15 };
const ALTAR = { x: 0, z: -1, r: 2.1 };
const COLS_IN = [[-10.6, -10.6], [10.6, -10.6], [-10.6, 10.6], [10.6, 10.6]];

const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const langIdx = () => { try { const i = LANGS.indexOf(localStorage.getItem('petstarway_lang_v1') || 'ko'); return i < 0 ? 0 : i; } catch (e) { return 0; } };
const TXT = {
  fort: ['별빛 망루 봉안당', 'Starlight Watchtower Columbarium', '星明かりの望楼 納骨堂', '星光望楼灵骨堂', '星光望樓靈骨堂', 'Columbario de la Atalaya Estelar', 'Columbarium de la Tour étoilée', 'Sternenlicht-Wachturm-Kolumbarium', 'Nhà lưu tro Vọng lâu Ánh sao'],
  desk: ['안내데스크', 'Info Desk', '案内デスク', '服务台', '服務台', 'Información', 'Accueil', 'Info-Schalter', 'Quầy thông tin'],
  shop: ['추억 공방', 'Memory Workshop', '思い出工房', '回忆工坊', '回憶工坊', 'Taller de recuerdos', 'Atelier souvenirs', 'Erinnerungswerkstatt', 'Xưởng kỷ niệm'],
  deskStaff: ['안내 직원', 'Guide', '案内スタッフ', '服务人员', '服務人員', 'Guía', 'Guide', 'Begleiter', 'Nhân viên'],
  shopStaff: ['공방 직원', 'Workshop staff', '工房スタッフ', '工坊人员', '工坊人員', 'Personal del taller', 'Artisan', 'Werkstatt-Team', 'Nhân viên xưởng'],
};
const FAC_BTN = {
  shop: ['🧸 장난감 만들기', '🧸 Make a Toy', '🧸 おもちゃを作る', '🧸 制作玩具', '🧸 製作玩具', '🧸 Crear juguete', '🧸 Créer un jouet', '🧸 Spielzeug bauen', '🧸 Làm đồ chơi'],
  desk: ['💁 안내 받기', '💁 Get Help', '💁 案内を受ける', '💁 咨询服务', '💁 諮詢服務', '💁 Pedir ayuda', '💁 Demander de l’aide', '💁 Hilfe erhalten', '💁 Nhận hướng dẫn'],
};
const MSG = {
  fortIn: ['🏯 별빛 망루 봉안당: 별이 된 아이들이 머무는 망루 요새예요. 벽과 가운데 봉안장에 570개의 자리가 있어요.', '🏯 Starlight Watchtower Columbarium: a fortress where our star pets rest. 570 niches line the walls and center cabinets.', '🏯 星明かりの望楼 納骨堂:星になった子たちが眠る望楼の砦です。壁と中央の納骨棚に570の場所があります。', '🏯 星光望楼灵骨堂：化作星星的毛孩子们安息的望楼要塞。墙面和中央灵骨柜共有570个位置。', '🏯 星光望樓靈骨堂：化作星星的毛孩子們安息的望樓要塞。牆面和中央靈骨櫃共有570個位置。', '🏯 Columbario de la Atalaya Estelar: una fortaleza donde descansan nuestras mascotas. Hay 570 nichos en los muros y vitrinas centrales.', '🏯 Columbarium de la Tour étoilée : une forteresse où reposent nos compagnons. 570 niches le long des murs et des armoires centrales.', '🏯 Sternenlicht-Wachturm-Kolumbarium: eine Festung, in der unsere Sternentiere ruhen. 570 Nischen an Wänden und Mittelschränken.', '🏯 Nhà lưu tro Vọng lâu Ánh sao: pháo đài nơi các bé đã thành sao an nghỉ. Có 570 ô trên tường và tủ giữa.'],
  wall: ['🧱 만리장성: 능선을 따라 이어진 성벽이에요. 계단을 따라 꼭대기 망루 요새까지 걸어가 보세요.', '🧱 The Great Wall follows the ridgeline. Walk up the steps to the watchtower fortress at the top.', '🧱 万里の長城:尾根に沿って続く城壁です。階段を上って頂上の望楼の砦まで歩いてみましょう。', '🧱 万里长城：沿山脊延伸的城墙。沿着台阶走到山顶的望楼要塞吧。', '🧱 萬里長城：沿山脊延伸的城牆。沿著台階走到山頂的望樓要塞吧。', '🧱 La Gran Muralla sigue la cresta. Sube los escalones hasta la fortaleza de la cima.', '🧱 La Grande Muraille suit la crête. Montez les marches jusqu’à la forteresse au sommet.', '🧱 Die Große Mauer folgt dem Bergkamm. Steig die Stufen hinauf zur Festung am Gipfel.', '🧱 Vạn Lý Trường Thành men theo sống núi. Hãy leo bậc thang lên pháo đài trên đỉnh.'],
  burner: ['🔥 향로: 아이에게 마음을 담아 향을 올리는 곳이에요.', '🔥 Incense burner: offer incense and your thoughts to your pet.', '🔥 香炉:子に想いを込めてお香を上げる場所です。', '🔥 香炉：为毛孩子献上心意和香火的地方。', '🔥 香爐：為毛孩子獻上心意和香火的地方。', '🔥 Incensario: ofrece incienso y tus pensamientos a tu peque.', '🔥 Brûle-parfum : offrez de l’encens et vos pensées à votre compagnon.', '🔥 Räuchergefäß: Räucherwerk und Gedanken für dein Tier.', '🔥 Lư hương: nơi dâng hương và gửi lòng mình tới bé.'],
  star: ['⭐ 별빛 등: 별이 된 아이들의 이름을 밝히는 빛이에요.', '⭐ Starlight lamp: a light that keeps the names of our star pets shining.', '⭐ 星明かりの灯:星になった子たちの名を照らす光です。', '⭐ 星光灯：照亮化作星星的毛孩子们名字的光。', '⭐ 星光燈：照亮化作星星的毛孩子們名字的光。', '⭐ Lámpara estelar: una luz para los nombres de nuestras mascotas estrella.', '⭐ Lampe étoilée : une lumière pour les noms de nos compagnons devenus étoiles.', '⭐ Sternenlicht-Lampe: ein Licht für die Namen unserer Sternentiere.', '⭐ Đèn ánh sao: ánh sáng soi tên các bé đã thành sao.'],
  niche: [(n) => `🏮 ${n.label} (${n.id}) · 빈 자리`, (n) => `🏮 ${n.labelEn} (${n.id}) · Available`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空き`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · 空位`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Libre`, (n) => `🏮 ${n.labelEn} (${n.id}) · Frei`, (n) => `🏮 ${n.labelEn} (${n.id}) · Còn trống`],
  showHint: ['🧸 공방에서 장난감을 만들면 이 유리 진열장에 전시돼요.', '🧸 Toys you make in the workshop are displayed in these glass cases.', '🧸 工房で作ったおもちゃはこのガラスケースに展示されます。', '🧸 在工坊制作的玩具会展示在这些玻璃展柜里。', '🧸 在工坊製作的玩具會展示在這些玻璃展櫃裡。', '🧸 Los juguetes que hagas en el taller se exhiben en estas vitrinas.', '🧸 Les jouets créés à l’atelier sont exposés dans ces vitrines.', '🧸 In der Werkstatt gemachte Spielzeuge werden in diesen Vitrinen ausgestellt.', '🧸 Đồ chơi làm ở xưởng sẽ được trưng bày trong các tủ kính này.'],
};
const WALL_KO = { W: '서쪽 벽', N: '북쪽 벽', E: '동쪽 벽', S: '남쪽 벽', I: '가운데 봉안장' };
const WALL_EN = { W: 'West wall', N: 'North wall', E: 'East wall', S: 'South wall', I: 'Center cabinets' };

// 텔레포트 장소 (테마5가 켜져 있을 때 goSpot). 성벽 위 장소는 길(s)로 찾아서 build 뒤에 좌표를 채움
export const CHINA_SPOTS = [
  { id: 'entry', label: '🚪 만리장성 관문 광장', x: -4, z: -3, look: [14, -1.5] },
  { id: 'desk', label: '💁 만리장성 안내데스크', x: -9, z: 4.2, look: [-9, 9] },
  { id: 'shop', label: '🧸 만리장성 추억 공방', x: 5, z: 4.2, look: [5, 9] },
  { id: 'tower1', label: '🏮 첫째 망루', wall: 0 },
  { id: 'tower2', label: '🏮 둘째 망루', wall: 1 },
  { id: 'gate', label: '🏯 별빛 망루 요새 앞', fort: 'gate' },
  { id: 'ossuary', label: '🕯️ 별빛 망루 봉안당 (실내)', fort: 'in' },
];

export function createChinaWall({ T, renderer, canvas: cv, notify = () => {}, getZoom = () => 1, getLook = () => ({ yaw: 0, pitch: 0 }), setLook = () => {}, setWhere = () => {}, avatarHeight = 1.155, assetBase = 'assets/', wherePrefix = '5층', nickname = null, onFacility = () => {} }) {
  const C = CHINA, PL = C.plaza, FT = C.fort;
  let built = false, active = false, scene, camera, visitor = null, sun = null, hemi = null, prevR = null, saved = null, playerTag = null;
  let mapReady = false, holdRender = false, terrainErr = null;
  const player = { x: C.spawn.x, y: 4, z: C.spawn.z };
  const input = { f: 0, s: 0, speed: 3, yaw: 0, pitch: 0 };
  const camPos = new T.Vector3(); let camInit = false;
  const R = 0.32;
  const raycaster = new T.Raycaster(), ndc = new T.Vector2();
  const LM = new T.LoadingManager(); let lmPend = 0, lmDone = 0;
  { const s0 = LM.itemStart.bind(LM), e0 = LM.itemEnd.bind(LM); LM.itemStart = (u) => { lmPend++; s0(u); }; LM.itemEnd = (u) => { lmDone++; e0(u); }; LM.itemError = (u) => { lmDone++; console.warn('[theme5] load fail', u); }; }
  const texUrl5 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme5/tex/${f}?v=2`;
  const texUrl3 = (f) => (globalThis.__glbMap || {})[f] || `${assetBase}theme3/tex/${f}`;
  const pickables = [];
  const rnd = (() => { let s = 20261210; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const LANG_REDRAW = [];

  // ---------- 지형 높이 ----------
  let HN = null, HF = null;
  function hFar(x, z) {
    const fx = Math.max(0, Math.min(FB.n - 1.001, (x - FB.x0) / FB.step)), fz = Math.max(0, Math.min(FB.n - 1.001, (z - FB.z0) / FB.step));
    const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, n = FB.n;
    return (HF[j * n + i] * (1 - tx) + HF[j * n + i + 1] * tx) * (1 - tz) + (HF[(j + 1) * n + i] * (1 - tx) + HF[(j + 1) * n + i + 1] * tx) * tz;
  }
  function hNear(x, z) {
    const fx = (x - NB.x0) / NB.step, fz = (z - NB.z0) / NB.step;
    if (fx < 0 || fz < 0 || fx > NB.n - 1.001 || fz > NB.n - 1.001) return null;
    const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, n = NB.n;
    // 삼각형 두 개로 나눈 것과 같은 방식(메쉬와 정확히 같은 높이)
    const a = HN[j * n + i], b = HN[j * n + i + 1], c = HN[(j + 1) * n + i], d = HN[(j + 1) * n + i + 1];
    return tx + tz <= 1 ? a + (b - a) * tx + (c - a) * tz : d + (c - d) * (1 - tx) + (b - d) * (1 - tz);
  }
  const groundAt = (x, z) => { if (!HN) return 0; const h = hNear(x, z); return h == null ? hFar(x, z) : h; };

  // ---------- 성벽 길 ----------
  function makePath(raw, step, passes = 4) {
    let p = []; for (let i = 0; i < raw.length; i += 2) p.push([raw[i], raw[i + 1]]);
    for (let k = 0; k < passes; k++) { const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) q.push([(p[i - 1][0] + 2 * p[i][0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4]); q.push(p[p.length - 1]); p = q; }
    const xs = [p[0][0]], zs = [p[0][1]]; let carry = 0;
    for (let i = 1; i < p.length; i++) {
      const ax = p[i - 1][0], az = p[i - 1][1], bx = p[i][0], bz = p[i][1], L = Math.hypot(bx - ax, bz - az);
      let t = step - carry; while (t <= L) { xs.push(ax + (bx - ax) * t / L); zs.push(az + (bz - az) * t / L); t += step; }
      carry = L - (t - step);
    }
    const n = xs.length, X = new Float32Array(xs), Z = new Float32Array(zs), TX = new Float32Array(n), TZ = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2); const dx = X[b] - X[a], dz = Z[b] - Z[a], L = Math.hypot(dx, dz) || 1; TX[i] = dx / L; TZ[i] = dz / L; }
    const grid = new Map(), CELL = 8, key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
    for (let i = 0; i < n; i++) { const k = key(X[i], Z[i]); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); }
    const P = { n, step, X, Z, TX, TZ, len: (n - 1) * step, W: new Float32Array(n), G: new Float32Array(n) };
    P.nearest = (x, z) => {
      let best = -1, bd = 1e9; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = grid.get((cx + a) * 100003 + cz + b); if (L) for (const i of L) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } } }
      if (best < 0) return null;
      const dx = x - X[best], dz = z - Z[best];
      const along = Math.max(-step * 0.5, Math.min(step * 0.5, dx * TX[best] + dz * TZ[best]));
      return { i: best, s: best * step + along, u: dx * -TZ[best] + dz * TX[best] };
    };
    P.at = (arr, s) => { const f = Math.max(0, Math.min(n - 1.0001, s / step)), i = Math.floor(f), t = f - i; return arr[i] * (1 - t) + arr[i + 1] * t; };
    P.idx = (x, z) => { let best = 0, bd = 1e18; for (let i = 0; i < n; i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < bd) { bd = d; best = i; } } return best; };
    P.idxX = (x) => { for (let i = 0; i < n; i++) if (X[i] >= x) return i; return n - 1; };
    return P;
  }
  const MAIN = makePath(RAW_MAIN, 1);
  const DECOR = [makePath(RAW_W, 3), makePath(RAW_E, 3), makePath(RAW_N, 3, 3)];
  // 길 위 중요 지점 (s = 길 따라 m)
  const LAY = { sPw: 0, sPe: 0, sF: 0, sWalk1: 0, towers: [], PY: 4, FY: 50, FX: 0, FZ: 0, fYaw: 0, fc: 1, fs: 0 };
  const smooth = (arr, rad) => { const n = arr.length, out = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let k = -rad; k <= rad; k++) { const j = Math.max(0, Math.min(n - 1, i + k)); const wk = 1 - Math.abs(k) / (rad + 1); s += arr[j] * wk; w += wk; } out[i] = s / w; } return out; };
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function layoutPaths() {
    const P = MAIN, n = P.n;
    for (let i = 0; i < n; i++) P.G[i] = groundAt(P.X[i], P.Z[i]);
    LAY.sPw = P.idxX(PL.x0) * P.step; LAY.sPe = P.idxX(PL.x1) * P.step;
    // 요새 = 길에서 가장 높은 곳 (봉우리)
    let top = 0; for (let i = 0; i < n; i++) if (P.G[i] > P.G[top]) top = i;
    LAY.sF = top * P.step; LAY.FX = P.X[top]; LAY.FZ = P.Z[top];
    { const a = Math.max(0, top - 18), dx = P.X[top] - P.X[a], dz = P.Z[top] - P.Z[a], L = Math.hypot(dx, dz) || 1; LAY.fYaw = Math.atan2(-dx / L, -dz / L); LAY.fc = Math.cos(LAY.fYaw); LAY.fs = Math.sin(LAY.fYaw); }
    // 광장 높이 = 광장 아래 땅 평균 + 성벽 높이
    let gs = 0, gn = 0; for (let x = PL.x0; x <= PL.x1; x += 4) for (let z = PL.z0; z <= PL.z1; z += 4) { gs += groundAt(x, z); gn++; }
    LAY.PY = Math.round((gs / gn + 3.2) * 10) / 10;
    const raw = smooth(P.G, 10); for (let i = 0; i < n; i++) raw[i] += C.wallH;
    LAY.FY = Math.round(raw[top] * 10) / 10;
    const iPe = LAY.sPe / P.step, iPw = LAY.sPw / P.step, iF = top;
    // 망루: 광장 동쪽 끝 ~ 요새 문 사이 45m마다
    const sDoor = LAY.sF - FT.half; LAY.sWalk1 = sDoor + 1.5;
    for (let s = LAY.sPe + 40; s < sDoor - 26; s += 44) LAY.towers.push({ s, i: Math.round(s / P.step) });
    const W = P.W;
    for (let i = 0; i < n; i++) {
      let w = raw[i];
      if (i <= iPe && i >= iPw) w = LAY.PY;
      else if (i > iPe) w = LAY.PY + (w - LAY.PY) * sstep(iPe, iPe + 12, i);
      else w = LAY.PY + (w - LAY.PY) * sstep(iPw, iPw - 12, i);
      if (Math.abs(i - iF) <= FT.half + 1) w = LAY.FY;
      else { const d = Math.abs(i - iF) - FT.half - 1; w = LAY.FY + (w - LAY.FY) * sstep(0, 14, d); }
      W[i] = w;
    }
    // 망루 자리는 평평하게
    for (const t of LAY.towers) { const y = W[t.i]; t.y = y; for (let k = -9; k <= 9; k++) { const j = t.i + k; if (j < 0 || j >= n) continue; const a = Math.abs(k) <= 5 ? 1 : 1 - (Math.abs(k) - 5) / 4.5; W[j] = W[j] * (1 - a) + y * a; } }
    for (const D of DECOR) { for (let i = 0; i < D.n; i++) D.G[i] = groundAt(D.X[i], D.Z[i]); const sm = smooth(D.G, 4); for (let i = 0; i < D.n; i++) D.W[i] = Math.max(sm[i], D.G[i]) + C.wallH; }
    // 장경 끝을 큰 길에 이어 붙임 (서쪽 · 동쪽 장식 성벽 시작 높이)
  }
  const fLocal = (x, z) => { const dx = x - LAY.FX, dz = z - LAY.FZ; return [dx * LAY.fc - dz * LAY.fs, dx * LAY.fs + dz * LAY.fc]; };
  const fWorld = (lx, lz) => [LAY.FX + lx * LAY.fc + lz * LAY.fs, LAY.FZ - lx * LAY.fs + lz * LAY.fc];
  const inPlaza = (x, z, pad = 0) => x > PL.x0 - pad && x < PL.x1 + pad && z > PL.z0 - pad && z < PL.z1 + pad;

  // 지형을 성벽 · 광장 · 요새 아래로 눌러 둠 (땅이 성벽 위로 뚫고 나오지 않게)
  function carveTerrain() {
    const n = NB.n, P = MAIN;
    const carveAt = (x, z, h) => {
      let lim = h;
      if (inPlaza(x, z, 3)) lim = Math.min(lim, LAY.PY - 0.6);
      const [lx, lz] = fLocal(x, z); if (Math.abs(lx) < FT.half + 3 && Math.abs(lz) < FT.half + 3) lim = Math.min(lim, LAY.FY - 0.4);
      const q = P.nearest(x, z); if (q && Math.abs(q.u) < C.half + C.para + 2.5) lim = Math.min(lim, P.at(P.W, q.s) - 0.8);
      for (const D of DECOR) { const r = D.nearest(x, z); if (r && Math.abs(r.u) < C.half + C.para + 2) lim = Math.min(lim, D.at(D.W, r.s) - 0.8); }
      return lim;
    };
    const fn = FB.n;
    for (let j = 0; j < fn; j++) for (let i = 0; i < fn; i++) { const x = FB.x0 + i * FB.step, z = FB.z0 + j * FB.step; for (const D of [MAIN, ...DECOR]) { const r = D.nearest(x, z); if (r && Math.abs(r.u) < 9) HF[j * fn + i] = Math.min(HF[j * fn + i], D.at(D.W, r.s) - 1.2); } }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; HN[k] = carveAt(NB.x0 + i * NB.step, NB.z0 + j * NB.step, HN[k]); }
    // 가장자리는 먼 산 메쉬와 딱 맞게
    const edge = (i, j) => hFar(NB.x0 + i * NB.step, NB.z0 + j * NB.step);
    for (let k = 0; k < n; k++) { HN[k] = edge(k, 0); HN[(n - 1) * n + k] = edge(k, n - 1); HN[k * n] = edge(0, k); HN[k * n + n - 1] = edge(n - 1, k); }
  }

  // ---------- 도형 만들기 도우미 ----------
  // 면마다 법선을 직접 넣는 단순한 빌더. uv는 세계 좌표(m)를 uvS로 나눈 값 (벽은 가로 = 벽 방향, 세로 = 높이)
  class GB {
    constructor(uvS = 2.4) { this.p = []; this.n = []; this.u = []; this.s = uvS; }
    tri3(a, b, c, nh, ua, ub, uc) {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      const L = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / L, n[1] / L, n[2] / L];
      if (nh && n[0] * nh[0] + n[1] * nh[1] + n[2] * nh[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; n = [-n[0], -n[1], -n[2]]; }
      const uv = (p) => this.uvOf(p, n);
      for (const [p, t] of [[a, ua], [b, ub], [c, uc]]) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); const q = t || uv(p); this.u.push(q[0], q[1]); }
    }
    uvOf(p, n) { const s = this.s; if (Math.abs(n[1]) > 0.7) return [p[0] / s, p[2] / s]; const tx = -n[2], tz = n[0], L = Math.hypot(tx, tz) || 1; return [(p[0] * tx + p[2] * tz) / L / s, p[1] / s]; }
    quad(a, b, c, d, nh, uvs) { this.tri3(a, b, c, nh, uvs?.[0], uvs?.[1], uvs?.[2]); this.tri3(a, c, d, nh, uvs?.[0], uvs?.[2], uvs?.[3]); }
    // 방향 있는 상자: c = 가운데 아래쪽(y = 바닥), t = 앞 방향(수평 단위), w = t 방향 길이, d = 옆 방향 길이, h = 높이
    box(c, t, w, d, h, y0 = c[1]) {
      const nx = -t[1], nz = t[0], hw = w / 2, hd = d / 2, y1 = y0 + h;
      const P = (a, b, y) => [c[0] + t[0] * a + nx * b, y, c[2] + t[1] * a + nz * b];
      const A = P(-hw, -hd, y0), B = P(hw, -hd, y0), Cc = P(hw, hd, y0), D = P(-hw, hd, y0), A1 = P(-hw, -hd, y1), B1 = P(hw, -hd, y1), C1 = P(hw, hd, y1), D1 = P(-hw, hd, y1);
      this.quad(A1, B1, C1, D1, [0, 1, 0]); this.quad(A, B, Cc, D, [0, -1, 0]);
      this.quad(A, B, B1, A1, [-nx, 0, -nz]); this.quad(D, Cc, C1, D1, [nx, 0, nz]);
      this.quad(A, D, D1, A1, [-t[0], 0, -t[1]]); this.quad(B, Cc, C1, B1, [t[0], 0, t[1]]);
    }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.computeBoundingSphere(); return g; }
    get empty() { return !this.p.length; }
  }
  const canvasTex = (w, h, draw, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g0 = c.getContext('2d');
    draw(g0, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    t.userData.redraw = () => { g0.setTransform(1, 0, 0, 1, 0, 0); g0.globalAlpha = 1; g0.clearRect(0, 0, w, h); draw(g0, w, h); t.needsUpdate = true; };
    return t;
  };
  const loadTex = (url, rep = 1, srgb = true) => { const t = new T.TextureLoader(LM).load(url); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const pbr = (name, rep = 1, opt = {}) => new T.MeshStandardMaterial({ map: loadTex(texUrl5(name + '-color.jpg'), rep), normalMap: loadTex(texUrl5(name + '-normal.jpg'), rep, false), roughnessMap: loadTex(texUrl5(name + '-rough.jpg'), rep, false), roughness: 1, metalness: 0, ...opt });

  const M = {};
  function materials() {
    M.stone = pbr('gw-wall', 1, { color: 0xfff8f0, normalScale: new T.Vector2(0.9, 0.9) });
    M.stoneDark = pbr('gw-wall', 1, { color: 0xb3aaa0 });
    M.floor = pbr('gw-floor', 1, { color: 0xfff6ec });
    M.roof = pbr('gw-roof', 1, { color: 0x6f7378, side: T.DoubleSide });
    M.red = new T.MeshStandardMaterial({ color: 0x9e2a1e, roughness: 0.55, metalness: 0.05 });
    M.redDark = new T.MeshStandardMaterial({ color: 0x5a1a14, roughness: 0.7 });
    M.gold = new T.MeshStandardMaterial({ color: 0xd9a84a, roughness: 0.32, metalness: 0.85, emissive: 0x3a2404, emissiveIntensity: 0.4 });
    M.wood = new T.MeshStandardMaterial({ color: 0x4a2c1c, roughness: 0.65 });
    M.green = new T.MeshStandardMaterial({ color: 0x1f5a4c, roughness: 0.6 });
    M.bronze = new T.MeshStandardMaterial({ color: 0x6e5a36, roughness: 0.42, metalness: 0.8 });
    // 광장 바닥: 성벽 위 박석과 같은 판석 (조금 밝게)
    M.plazaFloor = pbr('gw-floor', 1, { color: 0xfff2e4 });
    M.lantern = new T.MeshStandardMaterial({ color: 0xd8321e, emissive: 0xff4a1c, emissiveIntensity: 1.25, roughness: 0.6 });
    M.cloth = new T.MeshStandardMaterial({ color: 0xc8281c, roughness: 0.8, side: T.DoubleSide });
    M.clothY = new T.MeshStandardMaterial({ color: 0xe0a62a, roughness: 0.8, side: T.DoubleSide });
    M.glass = new T.MeshStandardMaterial({ color: 0xdfeefa, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false });
    M.hit = new T.MeshBasicMaterial({ visible: false });
  }

  // ---------- 하늘 · 빛 ----------
  const SUN_DIR = new T.Vector3(-0.86, 0.11, -0.5).normalize();
  const FOG = 0xc49a9a;
  function sky() {
    const geo = new T.SphereGeometry(3400, 48, 24);
    const mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { sunDir: { value: SUN_DIR }, time: { value: 0 } },
      vertexShader: 'varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `uniform vec3 sunDir;uniform float time;varying vec3 vDir;
        float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
        float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
        void main(){vec3 d=normalize(vDir);float h=d.y;
          vec3 hor=vec3(1.0,.64,.46),mid=vec3(.78,.52,.66),zen=vec3(.20,.22,.46);
          vec3 col=mix(hor,mid,smoothstep(.0,.16,h));col=mix(col,zen,smoothstep(.12,.62,h));
          float sd=max(dot(d,sunDir),0.);
          col+=vec3(1.,.55,.28)*pow(sd,6.)*.55+vec3(1.,.78,.5)*pow(sd,60.)*.6+vec3(1.,.92,.75)*smoothstep(.9993,.9997,sd)*3.;
          vec2 cp=d.xz/(max(h,0.)+.09)*1.6+vec2(time*.004,0.);
          float n=fbm(cp)*.8+fbm(cp*3.1)*.3;
          float cl=smoothstep(.62,.95,n)*smoothstep(.02,.1,h)*(1.-smoothstep(.35,.7,h));
          vec3 cc=mix(vec3(.86,.45,.55),vec3(1.,.72,.42),pow(sd,2.));cc*=.75+.6*pow(sd,3.);
          col=mix(col,cc,cl*.85);
          float st=step(.9975,h21(floor(d.xz/(h+.0001)*90.)))*smoothstep(.35,.8,h);col+=vec3(st*.7);
          if(h<0.)col=mix(hor*.86,vec3(.46,.38,.48),clamp(-h*5.,0.,1.));
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false; m.name = 't5-sky'; scene.add(m);
    return m;
  }

  // ---------- 지형 메쉬 ----------
  // 가까운 땅: 잔디 · 바위 질감을 경사에 따라 섞음 (세계 좌표 uv), 숲 색은 정점 색. 먼 산: 정점 색만
  let terrainMat = null;
  function terrainMaterial(detail) {
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    if (!detail) return mat;
    const g = loadTex(texUrl3('grass-color.jpg'), 1), r = loadTex(texUrl5('gw-rock-color.jpg'), 1);
    mat.onBeforeCompile = (s) => {
      s.uniforms.tG = { value: g }; s.uniforms.tR = { value: r };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG;uniform sampler2D tR;varying vec3 vWP;varying vec3 vWN;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float slope=1.-clamp(vWN.y,0.,1.);
          vec3 gC=texture2D(tG,vWP.xz/5.).rgb*.5+texture2D(tG,vWP.xz/23.).rgb*.5;
          vec3 rC=texture2D(tR,vec2(vWP.x+vWP.z,vWP.y)/7.).rgb;
          float dist=length(vWP-cameraPosition);float fade=1.-smoothstep(80.,260.,dist);
          vec3 tex=mix(gC*1.6,rC*1.25,smoothstep(.42,.62,slope));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*tex*1.25,fade*.85);`);
    };
    return mat;
  }
  function terrainColor(h, ny, x, z) {
    // 숲(진녹색) → 풀밭(밝은 녹색) → 바위(회갈색). 노을빛이라 살짝 따뜻하게
    const n1 = Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.011 - z * 0.023) * 0.5;
    const forest = [0.16, 0.27, 0.13], meadow = [0.33, 0.42, 0.18], rock = [0.43, 0.39, 0.33], valley = [0.11, 0.2, 0.12];
    const slope = 1 - ny, t = Math.max(0, Math.min(1, (slope - 0.45) / 0.25));
    const m = Math.max(0, Math.min(1, 0.5 + n1 * 0.6)), lv = Math.max(0, Math.min(1, (h + 60) / 90));
    const base = forest.map((v, k) => v * (1 - m * 0.45) + meadow[k] * m * 0.45);
    const v2 = base.map((v, k) => valley[k] * (1 - lv) + v * lv);
    return v2.map((v, k) => v * (1 - t) + rock[k] * t);
  }
  function terrainMesh(H, B, hole, detail) {
    const n = B.n, pos = new Float32Array(n * n * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; pos[k * 3] = B.x0 + i * B.step; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = B.z0 + j * B.step; }
    const idx = [];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      if (hole && i >= hole.i0 && i < hole.i0 + hole.n && j >= hole.j0 && j < hole.j0 + hole.n) continue;
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal.array, col = new Float32Array(n * n * 3);
    for (let k = 0; k < n * n; k++) { const c = terrainColor(pos[k * 3 + 1], nrm[k * 3 + 1], pos[k * 3], pos[k * 3 + 2]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; }
    // 가까운 지형 가장자리 16칸은 먼 산 메쉬 색으로 서서히 맞춤 (경계선이 보이지 않게)
    if (detail) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const ed = Math.min(i, j, n - 1 - i, n - 1 - j); if (ed >= 16) continue;
      const k = j * n + i, x = pos[k * 3], z = pos[k * 3 + 2], e = FB.step, hx = (hFar(x + e, z) - hFar(x - e, z)) / (2 * e), hz = (hFar(x, z + e) - hFar(x, z - e)) / (2 * e);
      const fc = terrainColor(hFar(x, z), 1 / Math.hypot(1, hx, hz), x, z), w = 1 - ed / 16;
      for (let q = 0; q < 3; q++) col[k * 3 + q] = col[k * 3 + q] * (1 - w) + fc[q] * w;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    // 먼 산도 같은 재질(풀 · 바위 무늬가 거리에 따라 똑같이 옅어짐) → 가까운 지형과 이음매가 안 보임
    const m = new T.Mesh(g, terrainMat || (terrainMat = terrainMaterial(true))); m.receiveShadow = !!detail; m.name = detail ? 't5-terrain-near' : 't5-terrain-far';
    scene.add(m); return m;
  }

  // ---------- 지붕 (처마 끝이 들린 중국식 우진각 지붕) ----------
  // w × d = 처마 끝 바깥 크기, h = 용마루 높이, ridge = 용마루 길이(기본 w-d), tMax < 1 이면 아래 처마만(겹처마 아랫단)
  function roofGeo(w, d, h, opt = {}) {
    const rl = opt.ridge ?? Math.max(0, w - d), lift = opt.lift ?? Math.min(w, d) * 0.07, tMax = opt.tMax ?? 1, seg = opt.seg ?? 8, segU = 12;
    const pos = [], uv = [], idx = [];
    const slopes = [
      { e0: [-w / 2, d / 2], e1: [w / 2, d / 2], r0: [-rl / 2, 0], r1: [rl / 2, 0] },
      { e0: [w / 2, -d / 2], e1: [-w / 2, -d / 2], r0: [rl / 2, 0], r1: [-rl / 2, 0] },
      { e0: [w / 2, d / 2], e1: [w / 2, -d / 2], r0: [rl / 2, 0], r1: [rl / 2, 0] },
      { e0: [-w / 2, -d / 2], e1: [-w / 2, d / 2], r0: [-rl / 2, 0], r1: [-rl / 2, 0] },
    ];
    for (const S of slopes) {
      const base = pos.length / 3;
      for (let a = 0; a <= seg; a++) {
        const t = (a / seg) * tMax;
        for (let b = 0; b <= segU; b++) {
          const u = b / segU, ex = S.e0[0] + (S.e1[0] - S.e0[0]) * u, ez = S.e0[1] + (S.e1[1] - S.e0[1]) * u, rx = S.r0[0] + (S.r1[0] - S.r0[0]) * u, rz = S.r0[1] + (S.r1[1] - S.r0[1]) * u;
          const x = ex + (rx - ex) * t, z = ez + (rz - ez) * t, edge = Math.pow(Math.abs(u - 0.5) * 2, 3);
          const y = h * Math.pow(t, 1.65) + lift * edge * Math.pow(1 - t, 2);
          pos.push(x, y, z); uv.push(Math.hypot(S.e1[0] - S.e0[0], S.e1[1] - S.e0[1]) * u / 2.2, t * Math.hypot(h, d / 2) / 2.2);
        }
      }
      for (let a = 0; a < seg; a++) for (let b = 0; b < segU; b++) { const p = base + a * (segU + 1) + b, q = p + segU + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    return g.toNonIndexed();
  }

  // ---------- 성벽 ----------
  // P 길의 i0~i1 구간. 몸통(돌) · 여장(성가퀴) · 바닥(벽돌, 가파른 곳은 계단)을 따로 모아 재질별로 한 번에 그림
  const stoneB = new GB(2.4), floorB = new GB(1.6), redB = new GB(1.2), goldB = new GB(1), roofParts = [], darkB = new GB(2.4);
  const lanternPts = [], glowPts = [], bulbPts = [];
  function buildWall(P, i0, i1, opt = {}) {
    const half = opt.half ?? C.half, t = C.para, ph = 1.15, mh = 0.62, step = P.step, TCL = 4.1, bat = 0.07;
    const tws = opt.towers || [];
    const towerAt = (s, pad = 0) => tws.find((q) => Math.abs(s - q.s) < TCL + pad);
    // 길 방향(보간) · 길에서 u만큼 옆 점 · 성벽 위 높이 — 몸통 · 여장 · 바닥이 모두 같은 함수를 써서 굽은 곳에서도 어긋나지 않게
    const tan = (s) => { const f = Math.max(0, Math.min(P.n - 1.0001, s / step)), i = Math.floor(f), k = f - i; const x = P.TX[i] * (1 - k) + P.TX[i + 1] * k, z = P.TZ[i] * (1 - k) + P.TZ[i + 1] * k, L = Math.hypot(x, z) || 1; return [x / L, z / L]; };
    const pt = (s, u) => { const [tx, tz] = tan(s); return [P.at(P.X, s) - tz * u, P.at(P.Z, s) + tx * u]; };
    const wy = (s) => P.at(P.W, s);
    const gAt = (s, sg) => { const [ox, oz] = pt(s, sg * (half + t)); return Math.min(groundAt(ox, oz), groundAt(P.at(P.X, s), P.at(P.Z, s))) - 2.5; };
    // 구간: 망루 가운데에서 4.1m 안쪽만 빼고 그림 → 성벽 끝이 망루 벽 두께 안으로 들어가 틈이 안 생김
    const segs = [];
    for (let i = i0; i < i1; i++) {
      let parts = [[i * step, (i + 1) * step]];
      for (const q of tws) { const lo = q.s - TCL, hi = q.s + TCL, nx = []; for (const [a, b] of parts) { if (b <= lo || a >= hi) { nx.push([a, b]); continue; } if (a < lo) nx.push([a, lo]); if (b > hi) nx.push([hi, b]); } parts = nx; }
      for (const p of parts) if (p[1] - p[0] > 0.02) segs.push(p);
    }
    // 구간 끝 마감: 몸통 단면(땅 ~ 바닥) + 양쪽 여장 단면. 걷는 길(가운데)은 막지 않음
    const cap = (s, dir) => {
      const [tx, tz] = tan(s), y = wy(s), nrm = [tx * dir, 0, tz * dir], uo = half + t;
      const gL = gAt(s, -1), gR = gAt(s, 1);
      const A = pt(s, -(uo + bat * (y - gL) * 0.3)), B = pt(s, uo + bat * (y - gR) * 0.3), Ao = pt(s, -uo), Bo = pt(s, uo), Ai = pt(s, -half), Bi = pt(s, half);
      stoneB.quad([A[0], gL, A[1]], [B[0], gR, B[1]], [Bo[0], y - 0.02, Bo[1]], [Ao[0], y - 0.02, Ao[1]], nrm);
      stoneB.quad([Ao[0], y - 0.04, Ao[1]], [Ai[0], y - 0.04, Ai[1]], [Ai[0], y + ph, Ai[1]], [Ao[0], y + ph, Ao[1]], nrm);
      stoneB.quad([Bi[0], y - 0.04, Bi[1]], [Bo[0], y - 0.04, Bo[1]], [Bo[0], y + ph, Bo[1]], [Bi[0], y + ph, Bi[1]], nrm);
    };
    let prevB = null;
    for (const [a, b] of segs) {
      if (prevB == null || Math.abs(a - prevB) > 0.01) { if (prevB != null) cap(prevB, 1); cap(a, -1); }
      const ya = wy(a), yb = wy(b), [tx, tz] = tan((a + b) / 2);
      for (const sg of [-1, 1]) {
        const ui = sg * half, uo = sg * (half + t), ga = gAt(a, sg), gb = gAt(b, sg);
        const Ai = pt(a, ui), Bi = pt(b, ui), Ao = pt(a, uo), Bo = pt(b, uo), Ao2 = pt(a, uo + sg * bat * (ya - ga) * 0.3), Bo2 = pt(b, uo + sg * bat * (yb - gb) * 0.3);
        const out = [-tz * sg, 0, tx * sg];
        stoneB.quad([Ao[0], ya + ph, Ao[1]], [Bo[0], yb + ph, Bo[1]], [Bo2[0], gb, Bo2[1]], [Ao2[0], ga, Ao2[1]], out);
        stoneB.quad([Ai[0], ya + ph, Ai[1]], [Bi[0], yb + ph, Bi[1]], [Bo[0], yb + ph, Bo[1]], [Ao[0], ya + ph, Ao[1]], [0, 1, 0]);
        stoneB.quad([Ai[0], ya - 0.25, Ai[1]], [Bi[0], yb - 0.25, Bi[1]], [Bi[0], yb + ph, Bi[1]], [Ai[0], ya + ph, Ai[1]], [-out[0], 0, -out[2]]);
      }
      prevB = b;
    }
    if (prevB != null) cap(prevB, 1);
    // 여장 위 성가퀴 (2m마다). 비탈에서는 아래쪽 끝까지 내려 붙여서 떠 보이지 않게
    const sA = i0 * step, sB = i1 * step;
    for (let s = sA + 1; s < sB - 0.6; s += 2.0) {
      if (towerAt(s, 0.75)) continue;
      const ya = wy(s - 0.58), yb = wy(s + 0.58), y0 = Math.min(ya, yb), y1 = Math.max(ya, yb), tg = tan(s);
      for (const sg of [-1, 1]) { const [x, z] = pt(s, sg * (half + t / 2)); stoneB.box([x, 0, z], tg, 1.15, t, y1 - y0 + mh + 0.02, y0 + ph - 0.02); }
    }
    // 바닥: 기울기가 크면 계단 (단 높이 0.2m 이하). 여장 안쪽 면 밑으로 살짝 들어가게(0.02m)
    if (opt.deck !== false) {
      const pieces = [];
      for (const [a0, b0] of segs) {
        const y0 = wy(a0), dy = wy(b0) - y0, len = b0 - a0, k = Math.abs(dy) / len < 0.09 ? 0 : Math.max(1, Math.ceil(Math.abs(dy) / 0.2));
        if (!k) pieces.push({ a: a0, b: b0, ya: y0, yb: y0 + dy });
        else for (let q = 0; q < k; q++) { const y = y0 + dy * (q + 0.5) / k; pieces.push({ a: a0 + len * q / k, b: a0 + len * (q + 1) / k, ya: y, yb: y }); }
      }
      const hw = half + 0.02;
      let prev = null;
      for (const pc of pieces) {
        const A0 = pt(pc.a, -hw), A1 = pt(pc.a, hw), B0 = pt(pc.b, -hw), B1 = pt(pc.b, hw);
        floorB.quad([A0[0], pc.ya, A0[1]], [A1[0], pc.ya, A1[1]], [B1[0], pc.yb, B1[1]], [B0[0], pc.yb, B0[1]], [0, 1, 0], [[0, pc.a / 1.6], [hw * 2 / 1.6, pc.a / 1.6], [hw * 2 / 1.6, pc.b / 1.6], [0, pc.b / 1.6]]);
        if (prev && Math.abs(prev.yb - pc.ya) > 0.01 && Math.abs(prev.b - pc.a) < 0.01) {
          const lo = Math.min(prev.yb, pc.ya), hi = Math.max(prev.yb, pc.ya), [tx, tz] = tan(pc.a), fw = (pc.ya > prev.yb ? -1 : 1);
          stoneB.quad([A0[0], lo, A0[1]], [A1[0], lo, A1[1]], [A1[0], hi, A1[1]], [A0[0], hi, A0[1]], [tx * fw, 0, tz * fw]);
        }
        prev = pc;
      }
    }
    // 등불: 안쪽 여장 위, 양쪽 번갈아
    if (opt.lanterns) for (let s = sA + 4, k = 0; s < sB - 2; s += opt.lanterns, k++) {
      if (towerAt(s, 2.2)) continue;
      const [tx, tz] = tan(s), sg = k % 2 ? 1 : -1, [x, z] = pt(s, sg * (half + 0.12)), y = wy(s) + ph;
      if (opt.lanternMesh) { lanternPts.push({ x, y: y + 1.35, z, s: 0.75 }); goldB.box([x, 0, z], [tx, tz], 0.08, 0.08, 1.75, y); goldB.box([x - tz * -sg * 0.25, 0, z + tx * -sg * 0.25], [-tz * -sg, tx * -sg], 0.6, 0.06, 0.06, y + 1.7); }
      glowPts.push(x - tz * -sg * (opt.lanternMesh ? 0.45 : 0), y + (opt.lanternMesh ? 1.3 : 0.9), z + tx * -sg * (opt.lanternMesh ? 0.45 : 0));
    }
  }
  // 망루 자리 성벽 높이를 평평하게 (망루 바닥 · 문턱과 맞추기)
  function flattenTower(P, s) {
    const ic = Math.max(0, Math.min(P.n - 1, Math.round(s / P.step))), y = P.W[ic], r = Math.ceil(9.5 / P.step);
    for (let k = -r; k <= r; k++) { const j = ic + k; if (j < 0 || j >= P.n) continue; const d = Math.abs(k) * P.step, a = d <= 5.4 ? 1 : Math.max(0, 1 - (d - 5.4) / 4); P.W[j] = P.W[j] * (1 - a) + y * a; }
  }
  // 망루: 성벽 위 9×9m 돌 망루. 길 방향으로 아치 문이 뚫려 있어 지나갈 수 있음, 지붕 위엔 성가퀴 + (몇 개는) 작은 누각
  function buildTower(P, tw, opt = {}) {
    const i = Math.min(P.n - 1, Math.round(tw.s / P.step)), c = [P.X[i], 0, P.Z[i]], tg = [P.TX[i], P.TZ[i]], nx = -tg[1], nz = tg[0];
    const y = opt.y ?? P.W[i], Lh = 4.5, Wh = 4.5, H1 = 4.6, top = y + 5.2;
    let g = 1e9; for (const a of [-1, 1]) for (const b of [-1, 1]) g = Math.min(g, groundAt(c[0] + tg[0] * Lh * a + nx * Wh * b, c[2] + tg[1] * Lh * a + nz * Wh * b)); g -= 3;
    const P2 = (a, b) => [c[0] + tg[0] * a + nx * b, c[2] + tg[1] * a + nz * b];
    const wt = 0.8;
    // 옆벽 2개
    for (const sg of [-1, 1]) { const [x, z] = P2(0, sg * (Wh - wt / 2)); stoneB.box([x, 0, z], tg, Lh * 2, wt, top - g, g); }
    // 앞뒤 벽: 아치 문(폭 3.2, 높이 3.9) 양옆 + 문 위
    const aw = 1.6, ah = 3.9;
    for (const sa of [-1, 1]) {
      const a = sa * (Lh - wt / 2);
      for (const sb of [-1, 1]) { const bw = Wh - aw - wt, [x, z] = P2(a, sb * (aw + bw / 2)); stoneB.box([x, 0, z], tg, wt, bw, top - g, g); }
      { const [x, z] = P2(a, 0); stoneB.box([x, 0, z], tg, wt, aw * 2, y - 0.03 - g, g); stoneB.box([x, 0, z], tg, wt, aw * 2, top - (y + ah), y + ah); }
      // 아치 곡선 (반원을 작은 상자 조각으로)
      for (let k = 0; k < 8; k++) { const bx = -aw + (k + 0.5) * aw / 4, hc = y + ah - aw + Math.sqrt(Math.max(0, aw * aw - bx * bx)), [x, z] = P2(a, bx); stoneB.box([x, 0, z], tg, wt + 0.02, aw / 4 + 0.01, (y + ah) - hc + 0.02, hc); }
      { const [x, z] = P2(sa * (Lh + 0.02), 0); goldB.box([x, 0, z], tg, 0.05, aw * 2 + 0.3, 0.12, y + ah + 0.05); lanternPts.push({ x: x + tg[0] * sa * 0.35, y: y + ah - 0.55, z: z + tg[1] * sa * 0.35, s: 0.9 }); glowPts.push(x + tg[0] * sa * 0.35, y + ah - 0.6, z + tg[1] * sa * 0.35); }
    }
    // 천장 · 지붕 바닥
    { const [x, z] = P2(0, 0); stoneB.box([x, 0, z], tg, Lh * 2, Wh * 2, top - (y + H1), y + H1); floorB.box([x, 0, z], tg, Lh * 2 - wt * 2, Wh * 2 - wt * 2, 0.06, y - 0.05); }
    // 지붕 위 성가퀴
    for (let a = -Lh + 0.7; a <= Lh - 0.6; a += 1.9) for (const sb of [-1, 1]) { const [x, z] = P2(a, sb * (Wh - 0.3)); stoneB.box([x, 0, z], tg, 1.1, 0.6, 1.6, top); }
    for (let b = -Wh + 2.6; b <= Wh - 2.5; b += 1.9) for (const sa of [-1, 1]) { const [x, z] = P2(sa * (Lh - 0.3), b); stoneB.box([x, 0, z], tg, 0.6, 1.1, 1.6, top); }
    { const [x, z] = P2(0, 0); stoneB.box([x, 0, z], tg, Lh * 2 + 0.3, Wh * 2 + 0.3, 0.3, top - 0.3); }
    // 작은 누각
    if (opt.pavilion) {
      const ph = 2.6, pw = 2.4;
      for (const a of [-1, 1]) for (const b of [-1, 1]) { const [x, z] = P2(a * pw, b * pw); redB.box([x, 0, z], tg, 0.28, 0.28, ph, top); }
      const [x, z] = P2(0, 0); goldB.box([x, 0, z], tg, pw * 2 + 0.5, pw * 2 + 0.5, 0.22, top + ph - 0.1);
      roofParts.push({ geo: roofGeo(pw * 2 + 2.6, pw * 2 + 2.6, 2.1, { ridge: 0.6, lift: 0.55 }), x, y: top + ph + 0.1, z, ry: Math.atan2(tg[0], tg[1]) });
      lanternPts.push({ x: x + nx * (pw + 0.6), y: top + ph - 0.5, z: z + nz * (pw + 0.6), s: 0.7 }, { x: x - nx * (pw + 0.6), y: top + ph - 0.5, z: z - nz * (pw + 0.6), s: 0.7 });
    }
    if (opt.flag) flags.push({ x: c[0] + nx * (Wh - 0.4) + tg[0] * (Lh - 0.4), y: top + 1.6, z: c[2] + nz * (Wh - 0.4) + tg[1] * (Lh - 0.4), ry: Math.atan2(tg[0], tg[1]) });
    tw.top = top; tw.y = y;
  }
  const flags = [];

  // ---------- 관문 광장 ----------
  const pavB = new GB(2.1), plazaRects = [], plazaCircles = [], pavRects = [];
  const staffList = [];
  function plaqueTex(textArr, opt = {}) {
    return canvasTex(opt.w || 1024, opt.h || 256, (g, w, h) => {
      const txt = textArr[langIdx()] || textArr[0];
      g.fillStyle = opt.bg || '#2a1a3e'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#e2b45a'; g.lineWidth = h * 0.06; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
      g.strokeStyle = 'rgba(226,180,90,.55)'; g.lineWidth = h * 0.02; g.strokeRect(h * 0.14, h * 0.14, w - h * 0.28, h - h * 0.28);
      let fs = h * 0.42; g.font = `800 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(txt).width > w * 0.84 && fs > 18) { fs -= 2; g.font = `800 ${fs}px "Pretendard", system-ui, sans-serif`; }
      g.fillStyle = '#f6d58a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,200,120,.6)'; g.shadowBlur = h * 0.06; g.fillText(txt, w / 2, h / 2 + h * 0.02);
    });
  }
  function plaque(parent, textArr, x, y, z, ry, w, opt = {}) {
    const tx = plaqueTex(textArr, opt); LANG_REDRAW.push(tx.userData.redraw);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * (opt.h || 256) / (opt.w || 1024)), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.6 }));
    m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
  }
  // 나무 병풍 그림 (노을 산 + 성벽, 글자 없음)
  function screenTex() {
    return canvasTex(1024, 512, (g, w, h) => {
      const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#f3c48e'); sk.addColorStop(0.55, '#f7dcb4'); sk.addColorStop(1, '#efe3cc'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(222,96,60,.85)'; g.beginPath(); g.arc(w * 0.72, h * 0.3, h * 0.09, 0, Math.PI * 2); g.fill();
      const ridge = (y0, amp, col, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 - Math.abs(Math.sin(x * 0.006 + seed)) * amp - Math.sin(x * 0.021 + seed * 2) * amp * 0.25); g.lineTo(w, h); g.fill(); };
      ridge(h * 0.62, h * 0.22, 'rgba(120,130,150,.55)', 1); ridge(h * 0.74, h * 0.2, 'rgba(70,96,90,.75)', 2.5); ridge(h * 0.9, h * 0.16, 'rgba(40,64,50,.92)', 4);
      g.strokeStyle = '#8a6a4a'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h * 0.74 - Math.abs(Math.sin(x * 0.006 + 2.5)) * h * 0.2 - Math.sin(x * 0.021 + 5) * h * 0.05 + 6; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
      for (let x = 60; x < w; x += 170) { const y = h * 0.74 - Math.abs(Math.sin(x * 0.006 + 2.5)) * h * 0.2 - Math.sin(x * 0.021 + 5) * h * 0.05; g.fillStyle = '#7a5a3e'; g.fillRect(x - 10, y - 16, 20, 18); g.fillStyle = '#ffb05a'; g.fillRect(x - 3, y - 11, 6, 6); }
      g.strokeStyle = '#5a3a22'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    });
  }
  function pavilion(cx, cz, kind) {
    const Y = LAY.PY, pw = C.pav.w, pd = C.pav.d, b = C.pav.base, G = new T.Group(); G.position.set(cx, Y, cz); scene.add(G);
    const t0 = [1, 0];
    stoneB.box([cx, 0, cz], t0, pw + 0.6, pd + 0.6, b, Y);
    pavB.box([cx, 0, cz], t0, pw + 0.4, pd + 0.4, 0.02, Y + b);
    const ch = 3.25, top = Y + b + ch;
    const colX = [-pw / 2 + 0.3, -pw / 6, pw / 6, pw / 2 - 0.3], colZ = [-pd / 2 + 0.3, pd / 2 - 0.3];
    for (const x of colX) for (const z of colZ) { redB.box([cx + x, 0, cz + z], t0, 0.3, 0.3, ch, Y + b); goldB.box([cx + x, 0, cz + z], t0, 0.42, 0.42, 0.14, Y + b); plazaCircles.push([cx + x, cz + z, 0.24]); }
    for (const z of colZ) { redB.box([cx, 0, cz + z], t0, pw - 0.2, 0.26, 0.42, top - 0.42); goldB.box([cx, 0, cz + z], t0, pw - 0.2, 0.28, 0.08, top - 0.5); }
    for (const x of [colX[0], colX[3]]) redB.box([cx + x, 0, cz], t0, 0.26, pd - 0.2, 0.42, top - 0.42);
    darkB.box([cx, 0, cz], t0, pw + 0.4, pd + 0.4, 0.25, top);
    roofParts.push({ geo: roofGeo(pw + 2.8, pd + 2.6, 2.7, { ridge: pw - pd + 1.6, lift: 0.75 }), x: cx, y: top + 0.25, z: cz, ry: 0 });
    pavRects.push([cx - pw / 2 - 0.3, cx + pw / 2 + 0.3, cz - pd / 2 - 0.3, cz + pd / 2 + 0.3]);
    // 처마 아래 현판 (앞 = -z, 광장 쪽)
    plaque(G, TXT[kind], 0, b + ch - 0.05 - 0.38, -pd / 2 + 0.12, Math.PI, 2.6, { w: 1024, h: 300, bg: kind === 'desk' ? '#2a2350' : '#3d1d1a' });
    const hitBox = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M.hit); m.position.set(x, y, z); G.add(m); pickables.push({ mesh: m, kind }); };
    const staff = (color, x, z, lab) => {
      try { const st = measuredCharacter(1.65 * 0.9, color); G.add(st.g); st.place(x, b, z); st.update?.(0, 0, 0, 0); G.updateMatrixWorld(true); st.anchorFeet?.(Y + b); st.g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); const tg = nameSprite(() => lab[langIdx()] || lab[0]); tg.material.depthTest = true; st.g.add(tg); staffList.push(st); } catch (e) { console.warn('[theme5] staff', e); }
    };
    if (kind === 'desk') {
      // 붉은 옻칠 카운터 + 금테, 뒤 병풍(노을 산 그림), 안내 직원
      const cz0 = cz + 0.2;
      redB.box([cx, 0, cz0], t0, 3.8, 0.75, 1.0, Y + b); goldB.box([cx, 0, cz0], t0, 4.0, 0.95, 0.08, Y + b + 1.0); goldB.box([cx, 0, cz0 - 0.38], t0, 3.8, 0.02, 0.06, Y + b + 0.5);
      plazaRects.push([cx - 2.05, cx + 2.05, cz0 - 0.5, cz0 + 0.5]);
      const scr = new T.Mesh(new T.PlaneGeometry(6.2, 2.5), new T.MeshStandardMaterial({ map: screenTex(), roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.12 }));
      const scrTex = scr.material.map; scr.material.emissiveMap = scrTex;
      scr.position.set(0, b + 1.55, pd / 2 - 0.42); scr.rotation.y = Math.PI; G.add(scr);
      redB.box([cx, 0, cz + pd / 2 - 0.36], t0, 6.5, 0.1, 2.9, Y + b); goldB.box([cx, 0, cz + pd / 2 - 0.41], t0, 6.4, 0.04, 0.08, Y + b + 2.82);
      plazaRects.push([cx - 3.3, cx + 3.3, cz + pd / 2 - 0.6, cz + pd / 2]);
      // 카운터 위 작은 등 · 꽃
      lanternPts.push({ x: cx - 1.5, y: Y + b + 1.33, z: cz0, s: 0.42 }); glowPts.push(cx - 1.5, Y + b + 1.33, cz0);
      hitBox(4.2, 2.6, 2.4, 0, b + 1.2, 0.7);
      staff(0x3a6fb0, 0, 1.25, TXT.deskStaff);
    } else {
      // 작업대 + 공방 직원 + 유리 진열장(뒤 1 · 양옆 2)
      M.wood && woodB.box([cx, 0, cz - 0.3], t0, 3.0, 1.1, 0.92, Y + b);
      woodB.box([cx, 0, cz - 0.3], t0, 3.2, 1.25, 0.07, Y + b + 0.92);
      for (let k = 0; k < 5; k++) goldB.box([cx - 1.1 + k * 0.5, 0, cz - 0.45 + (k % 2) * 0.25], t0, 0.18, 0.12, 0.12 + (k % 3) * 0.06, Y + b + 0.99);
      plazaRects.push([cx - 1.7, cx + 1.7, cz - 1.0, cz + 0.4]);
      const cab = (x0, z0, along, len, dep, shelves, per) => {
        const t = along === 'x' ? [1, 0] : [0, 1];
        woodB.box([x0, 0, z0], t, len, dep, 0.3, Y + b); woodB.box([x0, 0, z0], t, len + 0.06, dep + 0.06, 0.12, Y + b + 2.35);
        { const bk = along === 'x' ? [0, 1] : [x0 > cx ? 1 : -1, 0]; woodB.box([x0 + bk[0] * (dep / 2 - 0.03), 0, z0 + bk[1] * (dep / 2 - 0.03)], t, len, 0.06, 2.35, Y + b); }
        const ex = along === 'x' ? 1 : 0, ez = along === 'x' ? 0 : 1;
        for (const s of [-1, 1]) woodB.box([x0 + ex * s * (len / 2 - 0.04), 0, z0 + ez * s * (len / 2 - 0.04)], t, 0.08, dep, 2.35, Y + b);
        for (let k = 0; k < shelves; k++) {
          const sy = Y + b + 0.3 + k * (2.0 / shelves);
          goldB.box([x0, 0, z0], t, len - 0.1, dep - 0.06, 0.03, sy);
          for (let q = 0; q < per; q++) { const off = -len / 2 + (q + 0.5) * len / per; showSlots.push({ x: x0 + ex * off, y: sy + 0.03, z: z0 + ez * off, max: Math.min(0.42, 2.0 / shelves - 0.1), ry: along === 'x' ? 0 : (x0 > cx ? -Math.PI / 2 : Math.PI / 2) }); }
        }
        const gl = new T.Mesh(new T.PlaneGeometry(len - 0.1, 2.05), M.glass);
        const fwd = along === 'x' ? [0, -1] : [x0 > cx ? -1 : 1, 0];
        gl.position.set(x0 - cx + fwd[0] * (dep / 2), b + 0.3 + 1.02, z0 - cz + fwd[1] * (dep / 2)); gl.rotation.y = Math.atan2(fwd[0], fwd[1]); G.add(gl);
        const rx = along === 'x' ? len / 2 : dep / 2, rz = along === 'x' ? dep / 2 : len / 2; plazaRects.push([x0 - rx - 0.05, x0 + rx + 0.05, z0 - rz - 0.05, z0 + rz + 0.05]);
      };
      cab(cx, cz + pd / 2 - 0.55, 'x', 6.8, 0.55, 4, 7);
      cab(cx - pw / 2 + 0.75, cz + 0.2, 'z', 3.9, 0.55, 3, 3);
      cab(cx + pw / 2 - 0.75, cz + 0.2, 'z', 3.9, 0.55, 3, 3);
      hitBox(3.6, 2.4, 2.4, 0, b + 1.1, 0.2);
      staff(0xc0587a, 0.0, 0.75, TXT.shopStaff);
    }
    return G;
  }
  const woodB = new GB(1.4);
  const showSlots = [];
  let burnerMesh = null;
  function plaza() {
    const P = MAIN, Y = LAY.PY, t0 = [1, 0], cx = (PL.x0 + PL.x1) / 2, cz = (PL.z0 + PL.z1) / 2, w = PL.x1 - PL.x0, d = PL.z1 - PL.z0;
    let gmin = 1e9; for (let x = PL.x0; x <= PL.x1; x += 2) for (let z = PL.z0; z <= PL.z1; z += 2) gmin = Math.min(gmin, groundAt(x, z));
    stoneB.box([cx, 0, cz], t0, w + 1.2, d + 1.2, Y - gmin + 3, gmin - 3);
    pavB.quad([PL.x0, Y + 0.01, PL.z0], [PL.x1, Y + 0.01, PL.z0], [PL.x1, Y + 0.01, PL.z1], [PL.x0, Y + 0.01, PL.z1], [0, 1, 0]);
    // 가장자리 여장 + 성가퀴. 동쪽은 성벽 길이 이어지는 곳만 비움
    const iE = P.idxX(PL.x1), zE = P.Z[iE], gap = C.half + C.para + 0.1;
    const para = (ax, az, bx, bz) => {
      const L = Math.hypot(bx - ax, bz - az); if (L < 0.3) return; const tx = (bx - ax) / L, tz = (bz - az) / L;
      stoneB.box([(ax + bx) / 2, 0, (az + bz) / 2], [tx, tz], L, 0.6, 1.15, Y);
      for (let s = 0.9; s < L - 0.5; s += 2.0) stoneB.box([ax + tx * s, 0, az + tz * s], [tx, tz], 1.15, 0.6, 0.62, Y + 1.15);
    };
    const e = 0.3;
    para(PL.x0 - e, PL.z0 - e, PL.x1 + e, PL.z0 - e); para(PL.x0 - e, PL.z1 + e, PL.x1 + e, PL.z1 + e);
    para(PL.x1 + e, PL.z0 - e, PL.x1 + e, zE - gap); para(PL.x1 + e, zE + gap, PL.x1 + e, PL.z1 + e);
    para(PL.x0 - e, PL.z0 - e, PL.x0 - e, PL.z1 + e);
    LAY.plazaGapZ = [zE - gap + 0.6, zE + gap - 0.6];
    // 바닥 무늬: 가운데 둥근 판석 + 길
    // 향로 둘레 판석 고리 (석재 무늬) + 바깥 경계석
    {
      const rg = new T.RingGeometry(2.2, 3.4, 48, 2), uv = rg.attributes.uv, ps = rg.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 1.6, ps.getY(i) / 1.6);
      const ring = new T.Mesh(rg, M.stoneDark); ring.rotation.x = -Math.PI / 2; ring.position.set(C.burner.x, Y + 0.025, C.burner.z); ring.receiveShadow = true; scene.add(ring);
      for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, r = 3.5; stoneB.box([C.burner.x + Math.cos(a) * r, 0, C.burner.z + Math.sin(a) * r], [-Math.sin(a), Math.cos(a)], 0.74, 0.24, 0.1, Y); }
    }
    // 향로 (청동 솥 · 다리 3개)
    {
      const G = new T.Group(); G.position.set(C.burner.x, Y, C.burner.z); scene.add(G);
      const base = new T.Mesh(new T.CylinderGeometry(1.45, 1.6, 0.45, 32), M.stoneDark); base.position.y = 0.22; G.add(base);
      const prof = [[0, 0], [0.62, 0.02], [0.78, 0.2], [0.84, 0.6], [0.8, 0.95], [0.9, 1.02], [0.86, 1.06], [0, 1.06]].map(([x, y]) => new T.Vector2(x, y));
      const pot = new T.Mesh(new T.LatheGeometry(prof, 28), M.bronze); pot.position.y = 0.95; G.add(pot);
      for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3, leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.13, 0.55, 8), M.bronze); leg.position.set(Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.55); G.add(leg); }
      for (const s of [-1, 1]) { const ear = new T.Mesh(new T.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), M.bronze); ear.position.set(s * 0.62, 2.05, 0); G.add(ear); }
      const lid = new T.Mesh(new T.ConeGeometry(0.5, 0.5, 6), M.bronze); lid.position.y = 2.3; G.add(lid);
      glowPts.push(C.burner.x, Y + 1.95, C.burner.z);
      G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      burnerMesh = G; pickables.push({ mesh: G, kind: 'burner' });
      plazaCircles.push([C.burner.x, C.burner.z, C.burner.r]);
    }
    // 등불 기둥 + 깃발(글자 없음) + 등불 줄
    const poles = [[-16.6, -10.4], [-6, -10.4], [4.5, -10.4], [12.6, -10.4], [-16.6, 3], [12.6, 4.6]];
    for (const [x, z] of poles) {
      redB.box([x, 0, z], t0, 0.18, 0.18, 4.6, Y); goldB.box([x, 0, z], t0, 0.3, 0.3, 0.12, Y + 4.55); redB.box([x, 0, z], t0, 1.5, 0.1, 0.1, Y + 4.1);
      for (const s of [-1, 1]) { lanternPts.push({ x: x + s * 0.62, y: Y + 3.65, z, s: 0.62 }); glowPts.push(x + s * 0.62, Y + 3.6, z); }
      flags.push({ x, y: Y + 4.0, z, ry: 0, banner: true, yellow: (x + z) % 2 === 0 });
      plazaCircles.push([x, z, 0.16]);
    }
    for (let k = 0; k < poles.length - 1; k++) {
      const [ax, az] = poles[k], [bx, bz] = poles[k + 1]; if (Math.hypot(bx - ax, bz - az) > 14) continue;
      for (let q = 1; q < 10; q++) { const t = q / 10; bulbPts.push(ax + (bx - ax) * t, Y + 4.45 - Math.sin(t * Math.PI) * 0.8, az + (bz - az) * t); }
    }
    // 소나무 화분
    for (const [x, z] of [[-15.6, -6.5], [11.6, -6.6], [-15.4, 13.6], [11.4, 13.8], [-1.8, 13.8]]) {
      stoneB.box([x, 0, z], t0, 1.7, 1.7, 0.62, Y); darkB.box([x, 0, z], t0, 1.45, 1.45, 0.02, Y + 0.61);
      bigPines.push([x, Y + 0.62, z, 1.0 + (Math.abs(x * 7 + z) % 3) * 0.12]); plazaRects.push([x - 0.9, x + 0.9, z - 0.9, z + 0.9]);
    }
    pavilion(C.desk.x, C.desk.z, 'desk');
    pavilion(C.shop.x, C.shop.z, 'shop');
    gateTower();
  }
  const bigPines = [];
  // 서쪽 관문 누각 (광장 서쪽 끝, 서쪽 성벽이 여기서 이어짐)
  function gateTower() {
    const P = MAIN, Y = LAY.PY, zc = P.Z[P.idxX(PL.x0)], x0 = PL.x0 - 0.6, t0 = [1, 0], gw = 8, gd = 15, gh = 7.5, cx = x0 - gw / 2;
    let g = 1e9; for (let x = x0 - gw; x <= x0; x += 2) for (let z = zc - gd / 2; z <= zc + gd / 2; z += 2) g = Math.min(g, groundAt(x, z)); g -= 3;
    stoneB.box([cx, 0, zc], t0, gw, gd, Y + gh - g, g);
    for (let z = zc - gd / 2 + 0.7; z < zc + gd / 2 - 0.4; z += 1.9) for (const sx of [-1, 1]) stoneB.box([cx + sx * (gw / 2 - 0.3), 0, z], t0, 0.6, 1.1, 0.7, Y + gh);
    // 닫힌 붉은 대문 (아치) + 금 장식
    redB.box([x0 + 0.06, 0, zc], t0, 0.12, 3.2, 3.6, Y); for (let k = 0; k < 5; k++) for (let q = 0; q < 6; q++) goldB.box([x0 + 0.14, 0, zc - 1.25 + q * 0.5], t0, 0.05, 0.1, 0.1, Y + 0.6 + k * 0.6);
    darkB.box([x0 + 0.02, 0, zc], t0, 0.08, 4.0, 0.5, Y + 3.6);
    // 2층 누각
    const top = Y + gh, ph = 3.4;
    for (const a of [-1, 1]) for (const b of [-2, -1, 0, 1, 2]) redB.box([cx + a * 2.8, 0, zc + b * 2.6], t0, 0.34, 0.34, ph, top);
    redB.box([cx, 0, zc], t0, 5.4, gd - 3, ph - 0.6, top);
    goldB.box([cx, 0, zc], t0, 6.4, gd - 1.6, 0.22, top + ph - 0.1);
    roofParts.push({ geo: roofGeo(gd + 3.4, gw + 3.4, 1.8, { tMax: 0.42, lift: 0.8, ridge: gd - gw }), x: cx, y: top + 1.6, z: zc, ry: Math.PI / 2 });
    roofParts.push({ geo: roofGeo(gd + 1.5, gw + 1.2, 3.6, { lift: 0.95 }), x: cx, y: top + ph + 0.1, z: zc, ry: Math.PI / 2 });
    for (const b of [-2, 2]) { lanternPts.push({ x: x0 + 0.5, y: Y + 4.3, z: zc + b * 1.4, s: 0.8 }); glowPts.push(x0 + 0.9, Y + 4.25, zc + b * 1.4); }
    plaque({ add: (m) => scene.add(m) }, ['만리장성 관문', 'Great Wall Gate', '万里の長城 関門', '长城关门', '長城關門', 'Puerta de la Gran Muralla', 'Porte de la Grande Muraille', 'Tor der Großen Mauer', 'Cổng Vạn Lý Trường Thành'], x0 + 0.08, Y + 4.55, zc, Math.PI / 2, 3.2, { w: 1024, h: 280 });
    LAY.gate = { x0: x0 - gw, x1: x0, z0: zc - gd / 2, z1: zc + gd / 2 };
  }

  // ---------- 별빛 망루 요새 (봉안당) ----------
  // 지역 좌표(lx, lz): 문 = +z 쪽(성벽 길이 들어오는 쪽). 그룹 FG를 (FX, FY, FZ)에 두고 fYaw만큼 돌림
  let FG = null, nicheMesh = null, selMarker = null, starMesh = null, fortInfo = null;
  const NICHES = [], fortRects = [], fortCircles = [];
  const fStone = new GB(2.4), fFloor = new GB(1.6), fRed = new GB(1.2), fGold = new GB(1), fWood = new GB(1.4), fDark = new GB(2.4), fRoofs = [], fLanterns = [], fGlow = [];
  function nicheFacadeTex() {
    // 바깥벽 등불 창(아치 모양 칸에 작은 함 · 촛불). 글자 없음
    return canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#3b3530'; g.fillRect(0, 0, w, h);
      const cols = 8, rows = 3, cw = w / cols, chh = h / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = c * cw + cw * 0.16, y = r * chh + chh * 0.14, ww = cw * 0.68, hh = chh * 0.74;
        g.fillStyle = '#1f1a16'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + hh); g.closePath(); g.fill();
        const lg = g.createRadialGradient(x + ww / 2, y + hh * 0.7, 2, x + ww / 2, y + hh * 0.6, hh * 0.8); lg.addColorStop(0, 'rgba(255,214,140,1)'); lg.addColorStop(0.55, 'rgba(255,170,80,.75)'); lg.addColorStop(1, 'rgba(120,60,20,.2)');
        g.fillStyle = lg; g.beginPath(); g.moveTo(x + 3, y + hh - 2); g.lineTo(x + 3, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2 - 3, Math.PI, 0); g.lineTo(x + ww - 3, y + hh - 2); g.closePath(); g.fill();
        g.fillStyle = '#f6efe2'; g.fillRect(x + ww * 0.36, y + hh * 0.52, ww * 0.28, hh * 0.34); g.fillStyle = '#d9a84a'; g.fillRect(x + ww * 0.33, y + hh * 0.5, ww * 0.34, hh * 0.05);
        g.strokeStyle = '#c99a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + hh); g.stroke();
      }
    });
  }
  function liningTex() {
    // 실내 벽: 아래 붉은 옻칠 · 가운데 짙은 나무 판(칸 뒤) · 위 흰 회벽 + 구름무늬 띠
    return canvasTex(256, 1024, (g, w, h) => {
      const yAt = (m) => h - (m / 7.9) * h;
      g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3b2216'; g.fillRect(0, yAt(4.25), w, yAt(0.45) - yAt(4.25));
      g.fillStyle = '#8e2418'; g.fillRect(0, yAt(0.45), w, h - yAt(0.45));
      g.fillStyle = '#d9a84a'; g.fillRect(0, yAt(4.3), w, 6); g.fillRect(0, yAt(0.5), w, 5);
      const by = yAt(7.15), bh = yAt(6.45) - by; g.fillStyle = '#1f5a4c'; g.fillRect(0, by, w, bh); g.fillStyle = '#d9a84a'; g.fillRect(0, by - 4, w, 4); g.fillRect(0, by + bh, w, 4);
      g.strokeStyle = '#e8c27a'; g.lineWidth = 4; for (let k = 0; k < 2; k++) { const cx = w * (0.25 + k * 0.5), cy = by + bh / 2; g.beginPath(); g.arc(cx - 14, cy, 12, Math.PI * 0.2, Math.PI * 1.6); g.arc(cx + 14, cy, 12, Math.PI * 1.4, Math.PI * 0.8, true); g.stroke(); }
    }, 1, 1);
  }
  function cofferTex() {
    // 천장 우물반자: 청록 · 금 · 붉은 테 (꽃 문양)
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#7a2a1c'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = i * s, y = j * s; g.fillStyle = '#1f4f5a'; g.fillRect(x + 8, y + 8, s - 16, s - 16); g.strokeStyle = '#d9a84a'; g.lineWidth = 4; g.strokeRect(x + 12, y + 12, s - 24, s - 24);
        g.fillStyle = '#2f7a6a'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e8c27a'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(x + s / 2 + Math.cos(a) * s * 0.17, y + s / 2 + Math.sin(a) * s * 0.17, s * 0.09, s * 0.045, a, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.07, 0, Math.PI * 2); g.fill();
      }
    }, 3, 3);
  }
  // 움푹 들어간 봉안함 칸 (테마4와 같은 모양): 앞 금테 + 안쪽 벽 + 뒤판 그림. 뒤(z 0) = 벽에 붙는 면
  function cubbyGeo(w, h, D, t, back = 0.02) {
    const pos = [[], [], []], nor = [[], [], []], uv = [[], [], []];
    const quad = (gi, a, b, c, d, n) => {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      let v = [a, b, c, d], tu = [[0, 0], [1, 0], [1, 1], [0, 1]];
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) { v = [a, d, c, b]; tu = [tu[0], tu[3], tu[2], tu[1]]; }
      for (const k of [0, 1, 2, 0, 2, 3]) { pos[gi].push(...v[k]); nor[gi].push(...n); uv[gi].push(...tu[k]); }
    };
    const W = w / 2, H2 = h / 2, iw = W - t, ih = H2 - t;
    quad(0, [-W, ih, D], [W, ih, D], [W, H2, D], [-W, H2, D], [0, 0, 1]);
    quad(0, [-W, -H2, D], [W, -H2, D], [W, -ih, D], [-W, -ih, D], [0, 0, 1]);
    quad(0, [-W, -ih, D], [-iw, -ih, D], [-iw, ih, D], [-W, ih, D], [0, 0, 1]);
    quad(0, [iw, -ih, D], [W, -ih, D], [W, ih, D], [iw, ih, D], [0, 0, 1]);
    quad(0, [-W, H2, 0], [W, H2, 0], [W, H2, D], [-W, H2, D], [0, 1, 0]);
    quad(0, [-W, -H2, 0], [W, -H2, 0], [W, -H2, D], [-W, -H2, D], [0, -1, 0]);
    quad(0, [-W, -H2, 0], [-W, H2, 0], [-W, H2, D], [-W, -H2, D], [-1, 0, 0]);
    quad(0, [W, -H2, 0], [W, H2, 0], [W, H2, D], [W, -H2, D], [1, 0, 0]);
    quad(1, [-iw, ih, back], [iw, ih, back], [iw, ih, D], [-iw, ih, D], [0, -1, 0]);
    quad(1, [-iw, -ih, back], [iw, -ih, back], [iw, -ih, D], [-iw, -ih, D], [0, 1, 0]);
    quad(1, [-iw, -ih, back], [-iw, ih, back], [-iw, ih, D], [-iw, -ih, D], [1, 0, 0]);
    quad(1, [iw, -ih, back], [iw, ih, back], [iw, ih, D], [iw, -ih, D], [-1, 0, 0]);
    quad(2, [-iw, -ih, back], [iw, -ih, back], [iw, ih, back], [-iw, ih, back], [0, 0, 1]);
    const g = new T.BufferGeometry(), P = [], N = [], UV = []; let start = 0;
    for (let i = 0; i < 3; i++) { P.push(...pos[i]); N.push(...nor[i]); UV.push(...uv[i]); const cnt = pos[i].length / 3; g.addGroup(start, cnt, i); start += cnt; }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
    g.computeBoundingSphere(); g.userData.inner = [iw, ih]; return g;
  }
  function paw(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, Math.PI * 2); g.fill(); for (const [dx, dy] of [[-0.42, -0.2], [-0.15, -0.45], [0.15, -0.45], [0.42, -0.2]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, s * 0.14, s * 0.18, 0, 0, Math.PI * 2); g.fill(); } }
  function cubbyMaterials() {
    const inner = canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6b3a22'); gr.addColorStop(1, '#1c0e08'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    inner.wrapS = inner.wrapT = T.ClampToEdgeWrapping;
    const back = canvasTex(512, 232, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1209'); gr.addColorStop(1, '#4a1e10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const lg = g.createRadialGradient(w / 2, h * 0.7, 4, w / 2, h * 0.6, h * 0.8); lg.addColorStop(0, 'rgba(255,200,130,.8)'); lg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
      const fw = h * 0.42, fh = fw * 1.25, fx = w * 0.1, fy = h * 0.18;
      g.fillStyle = '#d9a84a'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#7a1e14'; g.fillRect(fx + fw * 0.1, fy + fw * 0.1, fw * 0.8, fh - fw * 0.2); paw(g, fx + fw / 2, fy + fh / 2, fw * 0.32, 'rgba(255,236,200,.92)');
      const cx = w * 0.74, cy = h * 0.92, cs = h * 0.1;
      g.fillStyle = '#fff3d6'; g.fillRect(cx - cs / 2, cy - cs * 3, cs, cs * 3); g.fillStyle = '#ffcf70'; g.beginPath(); g.ellipse(cx, cy - cs * 3.6, cs * 0.45, cs * 0.8, 0, 0, Math.PI * 2); g.fill();
      const vx = w * 0.88, vs = h * 0.12;
      g.fillStyle = '#7fbf7f'; for (const dx of [-1, 0, 1]) g.fillRect(vx + dx * vs * 0.5 - 1, cy - vs * 3.6, 2, vs * 2.4);
      for (const [dx, dy, c] of [[-0.6, -3.9, '#ffb0a0'], [0.6, -3.8, '#ffe0a0'], [0, -4.4, '#ff8a70'], [-0.2, -3.4, '#ffd27a'], [0.5, -4.3, '#ffc0b0']]) { g.fillStyle = c; g.beginPath(); g.arc(vx + dx * vs, cy + dy * vs, vs * 0.45, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f4efe6'; g.fillRect(vx - vs * 0.55, cy - vs * 1.3, vs * 1.1, vs * 1.3);
      g.strokeStyle = 'rgba(217,168,74,.7)'; g.lineWidth = 3; g.strokeRect(w * 0.36, h * 0.3, w * 0.26, h * 0.42);
      g.fillStyle = 'rgba(217,168,74,.35)'; g.fillRect(w * 0.38, h * 0.33, w * 0.22, h * 0.36);
    });
    back.wrapS = back.wrapT = T.ClampToEdgeWrapping;
    const gold = new T.MeshStandardMaterial({ color: 0xd9a84a, metalness: 0.85, roughness: 0.3, emissive: 0x4a2a08, emissiveIntensity: 0.35 });
    const wall = new T.MeshStandardMaterial({ map: inner, emissiveMap: inner, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.85 });
    const bk = new T.MeshStandardMaterial({ map: back, emissiveMap: back, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.6 });
    return { mats: [gold, wall, bk], urn: new T.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.3, metalness: 0.05, emissive: 0x3a2c22, emissiveIntensity: 0.35 }), knob: gold };
  }
  const URN_PROFILE = [[0, 0], [0.3, 0], [0.33, 0.05], [0.25, 0.12], [0.37, 0.33], [0.41, 0.55], [0.33, 0.75], [0.19, 0.84], [0.22, 0.9], [0, 0.93]];
  function fortress() {
    const F = FT, Y = LAY.FY, h1 = F.h1, I = F.inner, hf = F.half, t0 = [1, 0];
    FG = new T.Group(); FG.name = 't5-fortress'; FG.position.set(LAY.FX, Y, LAY.FZ); FG.rotation.y = LAY.fYaw; scene.add(FG); FG.updateMatrixWorld(true);
    let g = 1e9; for (let a = -hf; a <= hf; a += 3) for (let b = -hf; b <= hf; b += 3) { const [x, z] = fWorld(a, b); g = Math.min(g, groundAt(x, z)); } g = g - Y - 3;
    // 기단 + 1층 벽 (문 = +z 가운데, 아치)
    fStone.box([0, 0, 0], t0, hf * 2 + 1.2, hf * 2 + 1.2, -g - 0.02, g);
    fStone.box([0, 0, -(hf + I) / 2], t0, hf * 2, hf - I, h1, 0); fStone.box([-(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0); fStone.box([(hf + I) / 2, 0, 0], t0, hf - I, I * 2, h1, 0);
    const dw = F.door, dh = 4.6, zf = (hf + I) / 2;
    for (const s of [-1, 1]) fStone.box([s * (dw + (hf - dw)) / 2, 0, zf], t0, hf - dw, hf - I, h1, 0);
    fStone.box([0, 0, zf], t0, dw * 2, hf - I, h1 - dh, dh);
    for (let k = 0; k < 8; k++) { const bx = -dw + (k + 0.5) * dw / 4, hc = dh - dw + Math.sqrt(Math.max(0, dw * dw - bx * bx)); fStone.box([bx, 0, zf], t0, dw / 4 + 0.01, hf - I + 0.02, dh - hc + 0.02, hc); }
    // 1층 허리띠 · 꼭대기 성가퀴
    fDark.box([0, 0, 0], t0, hf * 2 + 0.5, hf * 2 + 0.5, 0.4, h1 - 0.4);
    for (let a = -hf + 0.8; a <= hf - 0.6; a += 2.0) { fStone.box([a, 0, -hf + 0.3], t0, 1.2, 0.6, 1.25, h1); fStone.box([a, 0, hf - 0.3], t0, 1.2, 0.6, 1.25, h1); fStone.box([-hf + 0.3, 0, a], t0, 0.6, 1.2, 1.25, h1); fStone.box([hf - 0.3, 0, a], t0, 0.6, 1.2, 1.25, h1); }
    // 실내 천장 판 + 우물반자
    fStone.box([0, 0, 0], t0, I * 2, I * 2, h1 - F.ceil, F.ceil);
    fFloor.box([0, 0, 0], t0, I * 2, I * 2, 0.02, -0.01);
    { const c = new T.Mesh(new T.PlaneGeometry(I * 2, I * 2), new T.MeshStandardMaterial({ map: cofferTex(), roughness: 0.7, emissive: 0x2a1a10, emissiveIntensity: 0.25 })); c.rotation.x = Math.PI / 2; c.position.y = F.ceil - 0.02; FG.add(c); }
    // 실내 벽 마감 (아래 옻칠 · 나무판 · 회벽 · 구름 띠)
    {
      const lt = liningTex(), lm = new T.MeshStandardMaterial({ map: lt, roughness: 0.8 });
      const panel = (cx, cz, ry, len) => { const tx = lt.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(len / 2.2)), 1); const m = new T.Mesh(new T.PlaneGeometry(len, F.ceil), new T.MeshStandardMaterial({ map: tx, roughness: 0.8 })); m.position.set(cx, F.ceil / 2, cz); m.rotation.y = ry; FG.add(m); m.receiveShadow = true; };
      void lm;
      panel(0, -I + 0.01, 0, I * 2); panel(-I + 0.01, 0, Math.PI / 2, I * 2); panel(I - 0.01, 0, -Math.PI / 2, I * 2);
      for (const s of [-1, 1]) panel(s * (dw + I) / 2, I - 0.01, Math.PI, I - dw);
    }
    // 기둥 4개
    for (const [x, z] of COLS_IN) { fRed.box([x, 0, z], t0, 0.62, 0.62, F.ceil, 0); fGold.box([x, 0, z], t0, 0.8, 0.8, 0.22, 0); fGold.box([x, 0, z], t0, 0.8, 0.8, 0.3, F.ceil - 0.3); fortCircles.push([x, z, 0.5]); }
    // 문: 붉은 문짝(안쪽으로 활짝) + 금테 · 문 위 지붕(문루) · 현판 · 등불
    for (const s of [-1, 1]) { fRed.box([s * (dw + 0.9), 0, I - 0.12], t0, 1.8, 0.12, dh - 0.3, 0); for (let k = 0; k < 4; k++) for (let q = 0; q < 3; q++) fGold.box([s * (dw + 0.4 + q * 0.5), 0, I - 0.2], t0, 0.08, 0.04, 0.08, 0.7 + k * 0.85); }
    fGold.box([0, 0, hf + 0.04], t0, dw * 2 + 0.5, 0.1, 0.18, dh + 0.05);
    for (const s of [-1, 1]) { fRed.box([s * 2.5, 0, hf + 1.6], t0, 0.34, 0.34, 4.7, 0); fortRects.push([s * 2.5 - 0.3, s * 2.5 + 0.3, hf + 1.3, hf + 1.9]); }
    fRed.box([0, 0, hf + 1.6], t0, 5.6, 0.3, 0.4, 4.4); fRed.box([0, 0, hf + 0.8], t0, 5.6, 1.6, 0.25, 4.8);
    fRoofs.push({ geo: roofGeo(7.4, 3.8, 1.5, { lift: 0.55 }), x: 0, y: 5.0, z: hf + 1.25, ry: 0 });
    plaque(FG, TXT.fort, 0, 6.6, hf + 0.03, 0, 6.4, { w: 1024, h: 230, bg: '#3a1712' });
    for (const s of [-1, 1]) { fLanterns.push({ x: s * 2.5, y: 3.7, z: hf + 2.05, s: 0.9 }); fGlow.push(s * 2.5, 3.65, hf + 2.05); }
    // 바깥 등불 창 (시안처럼 벽면 가득 빛나는 칸)
    {
      const base = nicheFacadeTex();
      const panel = (cx, cy, cz, ry, w, h) => { const tx = base.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 2.6))); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.7 })); m.position.set(cx, cy, cz); m.rotation.y = ry; FG.add(m); };
      for (const s of [-1, 1]) panel(s * 8.6, 4.4, hf + 0.03, 0, 9.6, 5.2);
      panel(-hf - 0.03, 4.8, 0, -Math.PI / 2, 24, 6.4); panel(hf + 0.03, 4.8, 0, Math.PI / 2, 24, 6.4); panel(0, 4.8, -hf - 0.03, Math.PI, 24, 6.4);
      const t2 = 9;
      for (const [x, z, ry] of [[0, t2 + 0.03, 0], [0, -t2 - 0.03, Math.PI], [t2 + 0.03, 0, Math.PI / 2], [-t2 - 0.03, 0, -Math.PI / 2]]) panel(x, h1 + 3.1, z, ry, 15, 3.9);
    }
    // 2층 돌 누대 + 3층 누각 + 겹처마 지붕
    fStone.box([0, 0, 0], t0, 18, 18, 6, h1);
    for (let a = -8.4; a <= 8.5; a += 2.1) { fStone.box([a, 0, -8.7], t0, 1.1, 0.6, 1.0, h1 + 6); fStone.box([a, 0, 8.7], t0, 1.1, 0.6, 1.0, h1 + 6); fStone.box([-8.7, 0, a], t0, 0.6, 1.1, 1.0, h1 + 6); fStone.box([8.7, 0, a], t0, 0.6, 1.1, 1.0, h1 + 6); }
    const y3 = h1 + 6, ch3 = 3.8;
    for (const a of [-5.4, -1.8, 1.8, 5.4]) for (const b of [-5.4, 5.4]) { fRed.box([a, 0, b], t0, 0.42, 0.42, ch3, y3); fRed.box([b, 0, a], t0, 0.42, 0.42, ch3, y3); }
    {
      const lat = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffcf86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a2014'; g.lineWidth = 10; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * w / 8, 0); g.lineTo(k * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, k * h / 8); g.lineTo(w, k * h / 8); g.stroke(); } g.strokeStyle = '#5a140c'; g.lineWidth = 18; g.strokeRect(0, 0, w, h); });
      const lm = new T.MeshStandardMaterial({ map: lat, emissiveMap: lat, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.7 });
      for (const [x, z, ry] of [[0, 5.3, 0], [0, -5.3, Math.PI], [5.3, 0, Math.PI / 2], [-5.3, 0, -Math.PI / 2]]) { const m = new T.Mesh(new T.PlaneGeometry(10.4, ch3 - 0.6), lm); m.position.set(x, y3 + ch3 / 2 - 0.2, z); m.rotation.y = ry; FG.add(m); }
    }
    fGold.box([0, 0, 0], t0, 11.6, 11.6, 0.3, y3 + ch3 - 0.3);
    fRoofs.push({ geo: roofGeo(22, 22, 5.2, { tMax: 0.46, lift: 1.2 }), x: 0, y: h1 + 4.6, z: 0, ry: 0 });
    fRoofs.push({ geo: roofGeo(16.5, 16.5, 5.4, { ridge: 2.6, lift: 1.05 }), x: 0, y: y3 + ch3, z: 0, ry: 0 });
    fGold.box([0, 0, 0], t0, 3.0, 0.4, 0.5, y3 + ch3 + 5.3);
    for (const [x, z] of [[-6.2, -6.2], [6.2, -6.2], [-6.2, 6.2], [6.2, 6.2]]) { fLanterns.push({ x: x * 1.05, y: y3 + ch3 - 0.4, z: z * 1.05, s: 0.85 }); fGlow.push(x * 1.05, y3 + ch3 - 0.45, z * 1.05); }
    // 1층 지붕 위 모서리 정자 4개 + 깃발
    for (const [x, z] of [[-12.4, -12.4], [12.4, -12.4], [-12.4, 12.4], [12.4, 12.4]]) {
      for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) fRed.box([x + a, 0, z + b], t0, 0.24, 0.24, 2.4, h1);
      fGold.box([x, 0, z], t0, 2.9, 2.9, 0.16, h1 + 2.35);
      fRoofs.push({ geo: roofGeo(4.4, 4.4, 1.7, { lift: 0.45 }), x, y: h1 + 2.5, z, ry: 0 });
      fLanterns.push({ x, y: h1 + 1.9, z, s: 0.7 }); fGlow.push(x, h1 + 1.85, z);
      const [wx2, wz2] = [x * 1.13, z * 1.13];
      fGold.box([wx2, 0, wz2], t0, 0.12, 0.12, 4.6, h1); fFlags.push({ x: wx2, y: h1 + 4.4, z: wz2 });
    }
    // ---- 실내: 봉안 칸 570개 ----
    const nb = NICHE, span = 18 * nb.pitch + 2 * nb.bayGap;
    const list = [];
    const addRun = (wall, cx, cz, nx, nz, cols, colStart, gapEvery) => {
      // 보는 사람 기준 왼쪽 끝에서 시작
      const fx = -nx, fz = -nz, Lx = fz, Lz = -fx;
      const total = cols * nb.pitch + (gapEvery ? (Math.ceil(cols / gapEvery) - 1) * nb.bayGap : 0);
      for (let k = 0; k < cols; k++) {
        const off = -total / 2 + (gapEvery ? Math.floor(k / gapEvery) * nb.bayGap : 0) + (k + 0.5) * nb.pitch;
        const x = cx - Lx * off, z = cz - Lz * off, col = colStart + k;
        for (let r = 1; r <= nb.rows; r++) list.push({ wall, col, row: r, lx: x, lz: z, fx: nx, fz: nz, y: nb.y0 + (r - 1) * nb.rp });
      }
    };
    const wb = I - 0.02;
    addRun('W', -wb, 0, 1, 0, 18, 1, 6); addRun('N', 0, -wb, 0, 1, 18, 1, 6); addRun('E', wb, 0, -1, 0, 18, 1, 6);
    addRun('S', 8.2, wb, 0, -1, 6, 1, 0); addRun('S', -8.2, wb, 0, -1, 6, 7, 0);
    ISLANDS.forEach(([ix, iz], ci) => {
      const out = ix < 0 ? -1 : 1, d = ISL.D / 2;
      addRun('I', ix + out * d, iz, out, 0, 6, ci * 12 + 1, 0); addRun('I', ix - out * d, iz, -out, 0, 6, ci * 12 + 7, 0);
      fWood.box([ix, 0, iz], [0, 1], ISL.L, ISL.D, ISL.H, 0); fGold.box([ix, 0, iz], [0, 1], ISL.L + 0.16, ISL.D + 0.16, 0.14, ISL.H); fRed.box([ix, 0, iz], [0, 1], ISL.L + 0.1, ISL.D + 0.1, 0.4, 0);
      fortRects.push([ix - d - 0.32, ix + d + 0.32, iz - ISL.L / 2 - 0.06, iz + ISL.L / 2 + 0.06]);
    });
    // 벽 칸 구역 사이 붉은 벽기둥
    for (const [wall, cx, cz, nx, nz] of [['W', -wb, 0, 1, 0], ['N', 0, -wb, 0, 1], ['E', wb, 0, -1, 0]]) for (const s of [-1, 1]) { const off = s * (3 * nb.pitch + nb.bayGap / 2), Lx = -nz, Lz = nx; fRed.box([cx + Lx * off + nx * 0.15, 0, cz + Lz * off + nz * 0.15], [nx, nz], 0.3, 0.34, 4.25, 0); void wall; }
    const geo = cubbyGeo(nb.cw, nb.ch, nb.D, 0.05), CM = cubbyMaterials();
    nicheMesh = new T.InstancedMesh(geo, CM.mats, list.length); nicheMesh.name = 't5-niches';
    const um = new T.InstancedMesh(new T.LatheGeometry(URN_PROFILE.map(([x, y]) => new T.Vector2(x, y)), 10), CM.urn, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), uS = new T.Vector3(0.42, 0.42, 0.42), off = new T.Vector3();
    const bayOf = (n) => (n.wall === 'I' ? Math.floor((n.col - 1) / 6) + 1 : n.wall === 'S' ? Math.floor((n.col - 1) / 6) + 1 : Math.floor((n.col - 1) / 6) + 1);
    list.forEach((n, i) => {
      n.ry = Math.atan2(n.fx, n.fz); e.set(0, n.ry, 0); q.setFromEuler(e);
      m4.compose(new T.Vector3(n.lx, n.y, n.lz), q, one); nicheMesh.setMatrixAt(i, m4);
      off.set(0.03, -geo.userData.inner[1] + 0.005, nb.D * 0.5).applyQuaternion(q).add(new T.Vector3(n.lx, n.y, n.lz)); m4.compose(off, q, uS); um.setMatrixAt(i, m4);
      n.bay = bayOf(n); n.c = (n.col - 1) % 6 + 1; n.inst = i;
      n.id = `CN-${n.wall}-${String(n.col).padStart(2, '0')}-${n.row}`;
      n.label = `별빛 망루 봉안당 ${WALL_KO[n.wall]} ${n.bay}구역 ${n.c}번 · ${n.row}단`;
      n.labelEn = `Watchtower Columbarium · ${WALL_EN[n.wall]} · Section ${n.bay} · No.${n.c} · Row ${n.row}`;
      NICHES.push(n);
    });
    for (const m of [nicheMesh, um]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.receiveShadow = true; FG.add(m); }
    pickables.push({ mesh: nicheMesh, kind: 'niche' });
    // 칸 사이 금빛 선반줄
    for (let r = 0; r <= nb.rows; r++) {
      const y = nb.y0 - nb.rp / 2 + r * nb.rp;
      fGold.box([-wb + 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); fGold.box([wb - 0.14, 0, 0], [0, 1], span, 0.28, 0.035, y); fGold.box([0, 0, -wb + 0.14], [1, 0], span, 0.28, 0.035, y);
      for (const s of [-1, 1]) fGold.box([s * 8.2, 0, wb - 0.14], [1, 0], 6 * nb.pitch, 0.28, 0.035, y);
    }
    selMarker = new T.Mesh(new T.BoxGeometry(nb.cw + 0.08, nb.ch + 0.08, 0.16), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.5, depthWrite: false })); selMarker.visible = false; FG.add(selMarker);
    // 가운데 제단: 둥근 돌 단 + 청동 향로 + 별빛 등(돌며 빛남) + 방석
    {
      const base = new T.Mesh(new T.CylinderGeometry(ALTAR.r, ALTAR.r + 0.15, 0.5, 40), M.stoneDark); base.position.set(ALTAR.x, 0.25, ALTAR.z); FG.add(base);
      const ring = new T.Mesh(new T.TorusGeometry(ALTAR.r - 0.05, 0.05, 6, 48), M.gold); ring.rotation.x = Math.PI / 2; ring.position.set(ALTAR.x, 0.5, ALTAR.z); FG.add(ring);
      const prof = [[0, 0], [0.42, 0.02], [0.52, 0.16], [0.56, 0.42], [0.52, 0.64], [0.6, 0.68], [0, 0.7]].map(([x, y]) => new T.Vector2(x, y));
      const pot = new T.Mesh(new T.LatheGeometry(prof, 24), M.bronze); pot.position.set(ALTAR.x, 0.5, ALTAR.z); FG.add(pot);
      const sg = new T.OctahedronGeometry(0.55, 0); sg.scale(1, 1.35, 1);
      starMesh = new T.Mesh(sg, new T.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc860, emissiveIntensity: 1.6, metalness: 0.4, roughness: 0.25 })); starMesh.position.set(ALTAR.x, 2.9, ALTAR.z); FG.add(starMesh);
      pickables.push({ mesh: starMesh, kind: 'star' });
      fGlow.push(ALTAR.x, 2.9, ALTAR.z);
      for (const s of [-1, 1]) fRed.box([ALTAR.x + s * 0.75, 0, ALTAR.z + ALTAR.r + 0.8], t0, 0.9, 0.7, 0.14, 0);
      fortCircles.push([ALTAR.x, ALTAR.z, ALTAR.r + 0.15]);
      // 문 → 제단 붉은 길 깔개
      const run = canvasTex(64, 512, (g2, w, h) => { g2.fillStyle = '#8a1c14'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#d9a84a'; g2.fillRect(3, 0, 5, h); g2.fillRect(w - 8, 0, 5, h); for (let y = 20; y < h; y += 40) { g2.beginPath(); g2.arc(w / 2, y, 6, 0, Math.PI * 2); g2.fill(); } }, 1, 3);
      const rm = new T.Mesh(new T.PlaneGeometry(2.4, I - ALTAR.r - 1.6 - ALTAR.z), new T.MeshStandardMaterial({ map: run, roughness: 0.9 })); rm.rotation.x = -Math.PI / 2; rm.position.set(0, 0.012, (I + ALTAR.z + ALTAR.r + 1.6) / 2); rm.receiveShadow = true; FG.add(rm);
    }
    // 매다는 큰 등불 8개
    for (const x of [-8, 0, 8]) for (const z of [-8, 0, 8]) { if (!x && !z) continue; fLanterns.push({ x, y: 6.1, z, s: 1.35 }); fGlow.push(x, 6.05, z); fGold.box([x, 0, z], t0, 0.03, 0.03, F.ceil - 6.7, 6.7); }
    fortInfo = { g };
  }
  const fFlags = [];

  // ---------- 등불 · 빛 번짐 · 깃발 ----------
  function lanternGeo() {
    const body = new T.SphereGeometry(0.3, 14, 10); body.scale(1, 0.82, 1);
    const top = new T.CylinderGeometry(0.13, 0.15, 0.08, 10); top.translate(0, 0.27, 0);
    const bot = new T.CylinderGeometry(0.15, 0.12, 0.07, 10); bot.translate(0, -0.27, 0);
    const tas = new T.CylinderGeometry(0.02, 0.05, 0.28, 6); tas.translate(0, -0.44, 0);
    return { body, caps: [top, bot, tas] };
  }
  function mergeSimple(geos) {
    let n = 0; for (const g of geos) n += (g.index ? g.index.count : g.attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0;
    for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); return out;
  }
  function lanternMeshes(list, parent) {
    if (!list.length) return;
    const L = lanternGeo(), capG = mergeSimple(L.caps);
    const a = new T.InstancedMesh(L.body, M.lantern, list.length), b = new T.InstancedMesh(capG, M.gold, list.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3();
    list.forEach((p, i) => { v.set(p.x, p.y, p.z); s.setScalar(p.s || 1); m4.compose(v, q, s); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
    for (const m of [a, b]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); parent.add(m); }
  }
  let glowTexC = null;
  const glowTex = () => glowTexC || (glowTexC = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,160,1)'); gr.addColorStop(0.25, 'rgba(255,170,90,.55)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
  function glowPoints(arr, size, parent, name) {
    if (!arr.length) return null;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
    const p = new T.Points(g, new T.PointsMaterial({ map: glowTex(), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffc890, fog: true }));
    p.name = name; p.renderOrder = 5; parent.add(p); return p;
  }
  const flagMeshes = [];
  function flagMesh(f, parent, local) {
    const banner = !!f.banner, w = banner ? 0.62 : 1.5, h = banner ? 2.0 : 1.0;
    const geo = new T.PlaneGeometry(w, h, banner ? 2 : 8, banner ? 6 : 3);
    if (banner) geo.translate(0, -h / 2, 0); else geo.translate(w / 2, -h / 2, 0);
    const tx = canvasTex(128, banner ? 384 : 96, (g, W, H) => {
      g.fillStyle = banner ? (f.yellow ? '#e0a62a' : '#c4281c') : '#c4281c'; g.fillRect(0, 0, W, H);
      g.fillStyle = banner ? (f.yellow ? '#a8261a' : '#e8b44a') : '#e8b44a'; g.fillRect(0, 0, W, H * 0.06); g.fillRect(0, H * 0.94, W, H * 0.06);
      if (banner) { g.fillStyle = f.yellow ? '#a8261a' : '#f2c45a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W / 2, H * (0.25 + k * 0.25), W * 0.18, 0, Math.PI * 2); g.fill(); } }
      else { g.fillStyle = '#f2c45a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(W - 2, H * (0.1 + k * 0.2)); g.lineTo(W - 18, H * (0.2 + k * 0.2)); g.lineTo(W - 2, H * (0.3 + k * 0.2)); g.fill(); } }
    });
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, roughness: 0.85 }));
    m.position.set(f.x + (banner ? 0.0 : 0), f.y, f.z); m.rotation.y = f.ry || 0;
    m.userData.base = geo.attributes.position.array.slice(); m.userData.banner = banner; m.userData.ph = (f.x * 0.37 + f.z * 0.11) % 6;
    parent.add(m); flagMeshes.push(m); void local;
  }
  function waveFlags(t) {
    for (const m of flagMeshes) {
      const p = m.geometry.attributes.position, b = m.userData.base, ph = m.userData.ph;
      for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const k = m.userData.banner ? -y * 0.12 : x * 0.35; p.array[i * 3 + 2] = Math.sin(t * 3 + ph + (m.userData.banner ? y * 1.6 : x * 2.4)) * k; }
      p.needsUpdate = true;
    }
  }

  // ---------- 나무 · 바위 ----------
  function pineGeo() {
    // 중국 산 소나무 느낌: 가는 줄기 + 납작한 잎 덩어리 층 (정점 색)
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.12, 0.22, 3.4, 6); tr.translate(0, 1.7, 0); add(tr, [0.32, 0.22, 0.16]);
    for (let k = 0; k < 4; k++) { const r = 1.5 - k * 0.3, c = new T.ConeGeometry(r, 1.6, 8); c.translate(0, 2.4 + k * 0.95, 0); add(c, [0.12 + k * 0.02, 0.26 + k * 0.03, 0.14]); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  function broadGeo() {
    const parts = [], col = [];
    const add = (g, c) => { const ng = g.index ? g.toNonIndexed() : g; parts.push(ng); const n = ng.attributes.position.count; for (let i = 0; i < n; i++) col.push(...c); };
    const tr = new T.CylinderGeometry(0.14, 0.24, 2.4, 6); tr.translate(0, 1.2, 0); add(tr, [0.3, 0.22, 0.15]);
    for (const [x, y, z, r, c] of [[0, 3.0, 0, 1.55, [0.22, 0.38, 0.15]], [0.8, 2.6, 0.3, 1.05, [0.26, 0.42, 0.17]], [-0.7, 2.7, -0.3, 1.1, [0.2, 0.34, 0.14]], [0.1, 3.8, 0.2, 0.95, [0.28, 0.45, 0.18]]]) { const s = new T.IcosahedronGeometry(r, 0); s.scale(1, 0.8, 1); s.translate(x, y, z); add(s, c); }
    const g = mergeSimple(parts); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
  }
  const treeWind = { value: 0 };
  function treeMat() {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    m.onBeforeCompile = (s) => { s.uniforms.tW = treeWind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float tW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.07;\n#else\nfloat ph=0.;\n#endif\nfloat sw=max(0.,position.y-1.5)*.025;transformed.x+=sin(tW*1.3+ph)*sw;transformed.z+=cos(tW*1.1+ph)*sw*.6;'); };
    return m;
  }
  let treeIMs = [];
  function trees() {
    const P = MAIN, pine = [], broad = [], rocks = [];
    const ok = (x, z, pad) => {
      if (inPlaza(x, z, pad + 2)) return false; if (LAY.gate && x > LAY.gate.x0 - pad && x < LAY.gate.x1 + pad && z > LAY.gate.z0 - pad && z < LAY.gate.z1 + pad) return false;
      const [lx, lz] = fLocal(x, z); if (Math.abs(lx) < FT.half + pad + 2 && Math.abs(lz) < FT.half + pad + 6) return false;
      const q = P.nearest(x, z); if (q && Math.abs(q.u) < C.half + C.para + pad) return false;
      for (const D of DECOR) { const r = D.nearest(x, z); if (r && Math.abs(r.u) < C.half + C.para + pad) return false; }
      return true;
    };
    const slopeAt = (x, z) => { const e = 1.5, hx = groundAt(x + e, z) - groundAt(x - e, z), hz = groundAt(x, z + e) - groundAt(x, z - e); return Math.hypot(hx, hz) / (2 * e); };
    const N = 5200;
    for (let k = 0; k < N; k++) {
      const x = NB.x0 + 6 + rnd() * (NB.step * (NB.n - 1) - 12), z = NB.z0 + 6 + rnd() * (NB.step * (NB.n - 1) - 12);
      const d = Math.hypot(x - 70, z + 20), keep = d < 160 ? 1 : d < 260 ? 0.55 : 0.3; if (rnd() > keep) continue;
      const sl = slopeAt(x, z); if (sl > 1.15) { if (rnd() < 0.08 && ok(x, z, 1)) rocks.push([x, groundAt(x, z), z, 0.8 + rnd() * 1.6]); continue; }
      if (!ok(x, z, 2.2)) continue;
      const y = groundAt(x, z), n = Math.sin(x * 0.045) + Math.sin(z * 0.052 + 1.3);
      (n > 0.1 ? pine : broad).push([x, y - 0.2, z, 0.9 + rnd() * 0.75]);
      if (pine.length + broad.length > 2600) break;
    }
    // 가까운 지형 밖으로 이어지는 성벽 둘레에도 숲 (먼 구간에 나무가 끊기지 않게)
    for (const D of [P, ...DECOR]) for (let s = 0; s < D.len; s += 1.6) {
      const u = (rnd() < 0.5 ? -1 : 1) * (C.half + C.para + 4 + Math.pow(rnd(), 1.5) * 120), x = D.at(D.X, s) - D.at(D.TZ, s) * u, z = D.at(D.Z, s) + D.at(D.TX, s) * u;
      if (hNear(x, z) != null || slopeAt(x, z) > 1.1 || !ok(x, z, 2.2)) continue;
      const y = groundAt(x, z), n = Math.sin(x * 0.045) + Math.sin(z * 0.052 + 1.3);
      (n > -0.2 ? pine : broad).push([x, y - 0.3, z, 1.0 + rnd() * 0.8]);
    }
    for (let k = 0; k < 160; k++) { const x = -150 + rnd() * 420, z = -170 + rnd() * 260; if (!ok(x, z, 0.6)) continue; rocks.push([x, groundAt(x, z), z, 0.5 + rnd() * 1.3]); }
    for (const b of bigPines) pine.push([b[0], b[1], b[2], b[3] * 0.85]);
    const mat = treeMat(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
    for (const [list, geo] of [[pine, pineGeo()], [broad, broadGeo()]]) {
      const im = new T.InstancedMesh(geo, mat, list.length);
      list.forEach(([x, y, z, sc], i) => { e.set(0, rnd() * 6.28, 0); q.setFromEuler(e); v.set(x, y, z); s.set(sc, sc * (0.85 + rnd() * 0.4), sc); m4.compose(v, q, s); im.setMatrixAt(i, m4); c.setHSL(0.25 + rnd() * 0.06, 0.35 + rnd() * 0.2, 0.75 + rnd() * 0.35); im.setColorAt(i, c); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.castShadow = true; im.receiveShadow = true; im.name = 't5-trees'; scene.add(im); treeIMs.push(im);
    }
    { const rg = new T.DodecahedronGeometry(1, 0); const pos = rg.attributes.position; for (let i = 0; i < pos.count; i++) { pos.setY(i, pos.getY(i) * 0.6); pos.setX(i, pos.getX(i) * (1 + Math.sin(i) * 0.15)); } rg.computeVertexNormals();
      const rm = new T.MeshStandardMaterial({ map: loadTex(texUrl5('gw-rock-color.jpg'), 1), color: 0xb0a898, roughness: 0.95, flatShading: true });
      const im = new T.InstancedMesh(rg, rm, rocks.length); rocks.forEach(([x, y, z, sc], i) => { e.set(rnd(), rnd() * 6, rnd() * 0.3); q.setFromEuler(e); v.set(x, y + sc * 0.15, z); s.set(sc * 1.3, sc, sc); m4.compose(v, q, s); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = true; scene.add(im); }
    LAY.treeCount = pine.length + broad.length; LAY.rockCount = rocks.length;
  }
  // 골짜기 안개 (얇은 판 몇 장)
  function mist() {
    const tx = canvasTex(256, 256, (g, w, h) => { for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, d = Math.random() * w * 0.32, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, r = 18 + Math.random() * 46, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,236,230,.14)'); gr.addColorStop(1, 'rgba(255,236,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.6, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }); tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, opacity: 0.55, fog: true, color: 0xffe0d8 });
    for (const [x, y, z, s] of [[0, -70, -260, 900], [300, -90, 150, 900], [-300, -100, 200, 800], [-200, -60, -500, 900]]) { const m = new T.Mesh(new T.PlaneGeometry(s, s), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 3; scene.add(m); }
  }

  // ---------- 이름표 ----------
  function nameSprite(text) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
    sp.scale.set(1.45, 0.36, 1); sp.position.set(0, 2.02, 0); sp.renderOrder = 15;
    sp.userData.setText = (t) => {
      if (typeof t === 'function') { sp.userData.textFn = t; t = t(); } else sp.userData.textFn = null;
      sp.userData.text = t;
      const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(48, 18, 14, 0.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 10, 228, 44, 22) : ctx.rect(14, 10, 228, 44); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 214, 150, 0.7)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff3e0'; ctx.font = '600 21px "Pretendard", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, 128, 33, 220);
      tx.needsUpdate = true;
    };
    sp.userData.setText(text);
    LANG_REDRAW.push(() => sp.userData.setText(sp.userData.textFn || sp.userData.text));
    return sp;
  }

  // ---------- 세계 짓기 ----------
  function finishBuilders() {
    const add = (b, mat, parent = scene, shadow = true, name = '') => { if (b.empty) return null; const m = new T.Mesh(b.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; m.name = name; parent.add(m); return m; };
    add(stoneB, M.stone, scene, true, 't5-wall-stone'); add(floorB, M.floor, scene, false, 't5-wall-deck'); add(redB, M.red); add(goldB, M.gold, scene, false); add(darkB, M.stoneDark); add(pavB, M.plazaFloor, scene, false, 't5-plaza-floor'); add(woodB, M.wood);
    add(fStone, M.stone, FG, true, 't5-fort-stone'); add(fFloor, M.floor, FG, false); add(fRed, M.red, FG); add(fGold, M.gold, FG, false); add(fWood, M.wood, FG); add(fDark, M.stoneDark, FG);
    const roofOf = (list, parent) => { if (!list.length) return; const geos = list.map((r) => { const g = r.geo.clone(); const m4 = new T.Matrix4().compose(new T.Vector3(r.x, r.y, r.z), new T.Quaternion().setFromEuler(new T.Euler(0, r.ry || 0, 0)), new T.Vector3(1, 1, 1)); g.applyMatrix4(m4); return g; }); const P = [], N = [], U = []; for (const g of geos) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(bg, M.roof); m.castShadow = true; m.receiveShadow = true; parent.add(m); };
    roofOf(roofParts, scene); roofOf(fRoofs, FG);
    lanternMeshes(lanternPts, scene); lanternMeshes(fLanterns, FG);
    glowPts.length && glowPoints(glowPts, 2.2, scene, 't5-glow'); glowPoints(bulbPts, 0.55, scene, 't5-bulbs'); glowPoints(fGlow, 2.4, FG, 't5-fort-glow');
    // 먼 장식 성벽의 등불 (작은 빛 점이 능선을 따라 이어짐)
    const far = []; for (const D of DECOR) for (let i = 2; i < D.n; i += 4) { const sg = (i >> 2) % 2 ? 1 : -1; far.push(D.X[i] - D.TZ[i] * sg * (C.half + 0.2), D.W[i] + 1.4, D.Z[i] + D.TX[i] * sg * (C.half + 0.2)); }
    glowPoints(far, 5, scene, 't5-far-glow');
    for (const f of flags) flagMesh(f, scene); for (const f of fFlags) flagMesh(f, FG);
  }
  function buildWorld() {
    layoutPaths();
    carveTerrain();
    terrainMesh(HN, NB, null, true); terrainMesh(HF, FB, FAR_HOLE, false);
    const P = MAIN, iPw = Math.round(LAY.sPw / P.step), iPe = Math.round(LAY.sPe / P.step), iF = Math.round(LAY.sF / P.step), fh = FT.half;
    const iGate = P.idxX(PL.x0 - 8.6);
    // 장식 망루(걸어 다니지 않는 구간)도 성벽 구간에 넘겨서 성벽과 망루가 틈 없이 맞물리게
    const westT = [30, 92].filter((s) => s < LAY.sPw - 20).map((s) => ({ s, deco: true })), eastT = [P.len - 60, P.len - 160].filter((s) => s > LAY.sF + 30).map((s) => ({ s, deco: true }));
    for (const t of [...westT, ...eastT]) flattenTower(P, t.s);
    buildWall(P, 0, Math.max(1, iGate), { lanterns: 9, lanternMesh: true, towers: westT });
    buildWall(P, iPe, Math.round((LAY.sF - fh + 0.6) / P.step), { lanterns: 7, lanternMesh: true, towers: LAY.towers });
    buildWall(P, Math.round((LAY.sF + fh - 0.6) / P.step), P.n - 1, { lanterns: 9, lanternMesh: true, towers: eastT });
    LAY.towers.forEach((tw, k) => buildTower(P, tw, { pavilion: k % 2 === 0, flag: true }));
    for (const t of eastT) buildTower(P, t, { pavilion: true, flag: true });
    for (const t of westT) buildTower(P, t, { pavilion: t.s === 30, flag: true });
    DECOR.forEach((D, k) => {
      const tw = []; for (let s = 50 + k * 13; s < D.len - 20; s += 75) tw.push({ s });
      for (const t of tw) flattenTower(D, t.s);
      buildWall(D, 0, D.n - 1, { lanterns: 0, towers: tw, deck: true });
      tw.forEach((t, j) => buildTower(D, t, { pavilion: j % 3 === 0 }));
    });
    plaza();
    fortress();
    finishBuilders();
    trees();
    mist();
    // 길 위 텔레포트 장소 좌표 채우기
    for (const sp of CHINA_SPOTS) {
      if (sp.wall != null) { const tw = LAY.towers[sp.wall] || LAY.towers[0]; if (!tw) continue; const s = tw.s - 9, i = Math.round(s / P.step); sp.x = P.X[i]; sp.z = P.Z[i]; const j = Math.min(P.n - 1, i + 14); sp.look = [P.X[j], P.Z[j]]; }
      if (sp.fort === 'gate') { const [x, z] = fWorld(0, FT.half + 7); const [lx, lz] = fWorld(0, 0); sp.x = x; sp.z = z; sp.look = [lx, lz]; }
      if (sp.fort === 'in') { const [x, z] = fWorld(0, 7.6); const [lx, lz] = fWorld(0, ALTAR.z); sp.x = x; sp.z = z; sp.look = [lx, lz]; }
    }
    // 불빛 (점광원은 적게: 광장 1 · 요새 문 1 · 실내 2 · 별 1)
    const pl = (col, I, d, x, y, z, parent = scene) => { const l = new T.PointLight(col, I, d, 1.6); l.position.set(x, y, z); parent.add(l); return l; };
    lights.plaza = pl(0xffb070, 30, 26, -2, LAY.PY + 4.5, 7);
    lights.door = pl(0xffa860, 24, 18, 0, 3.6, FT.half + 3, FG);
    lights.in1 = pl(0xffd2a0, 40, 26, 0, 6.2, -7, FG); lights.in2 = pl(0xffd2a0, 40, 26, 0, 6.2, 7, FG); lights.star = pl(0xffd080, 14, 9, ALTAR.x, 3.2, ALTAR.z, FG);
    mapReady = true;
    const sp = CHINA_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); camInit = false;
  }
  const lights = {};
  async function loadTerrain() {
    try {
      const url = (globalThis.__glbMap || {})['terrain-v1.bin'] || `${assetBase}theme5/terrain-v1.bin?v=1`;
      LM.itemStart(url);
      const buf = await (await fetch(url)).arrayBuffer();
      LM.itemEnd(url);
      const nn = NB.n * NB.n, fn = FB.n * FB.n, a = new Int16Array(buf, 0, nn), b = new Int16Array(buf, nn * 2, fn);
      HN = new Float32Array(nn); for (let i = 0; i < nn; i++) HN[i] = a[i] / 10;
      HF = new Float32Array(fn); for (let i = 0; i < fn; i++) HF[i] = b[i] / 10;
      buildWorld();
    } catch (e) { terrainErr = e; console.warn('[theme5] terrain', e); mapReady = true; }
  }
  function build() {
    built = true;
    scene = new T.Scene();
    scene.fog = new T.Fog(FOG, 260, 3000);
    camera = new T.PerspectiveCamera(61, 1, 0.1, 6000);
    materials(); const sk = skyMesh = sky();
    hemi = new T.HemisphereLight(0xb4a0d8, 0x5a4a34, 1.0); scene.add(hemi);
    sun = new T.DirectionalLight(0xffb27a, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    const sc = sun.shadow.camera; sc.left = -48; sc.right = 48; sc.top = 48; sc.bottom = -48; sc.near = 10; sc.far = 400; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target); placeSun(0, 0);
    try { const es = new T.Scene(); es.add(sk.clone()); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.75; pm.dispose(); } catch (e) { console.warn('[theme5] env', e); }
    visitor = makeVisitor(scene, { avatar: { height: avatarHeight } });
    visitor.g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    if (nickname) { playerTag = nameSprite(() => nickname()); visitor.g.add(playerTag); }
    loadTerrain();
  }
  // 빛 방향은 하늘의 해보다 조금 높게 (너무 낮으면 서쪽 산에 가려 성벽이 어두워짐)
  const LIGHT_DIR = new T.Vector3(-0.78, 0.36, -0.5).normalize();
  function placeSun(px, pz) { const sx = Math.round(px / 4) * 4, sz = Math.round(pz / 4) * 4, sy = Math.round(player.y / 4) * 4; sun.target.position.set(sx, sy, sz); sun.position.set(sx + LIGHT_DIR.x * 180, sy + LIGHT_DIR.y * 180, sz + LIGHT_DIR.z * 180); sun.target.updateMatrixWorld(); }

  // ---------- 높이 · 충돌 ----------
  const inRect = (x, z, r, x0, x1, z0, z1) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r;
  const inFortBox = (lx, lz, pad = 0) => Math.abs(lx) < FT.half + pad && Math.abs(lz) < FT.half + pad;
  function towerHit(s) { for (const t of LAY.towers) if (Math.abs(s - t.s) < 4.6) return t; return null; }
  function surfaceAt(x, z) {
    if (!HN) return 0;
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, 0.2)) return LAY.FY;
    if (inPlaza(x, z, 0.35)) { for (const r of pavRects) if (inRect(x, z, 0, r[0], r[1], r[2], r[3])) return LAY.PY + C.pav.base; return LAY.PY; }
    const q = MAIN.nearest(x, z);
    if (q && Math.abs(q.u) < C.half + C.para + 0.4 && q.s > LAY.sPe - 4 && q.s < LAY.sWalk1 + 2) return MAIN.at(MAIN.W, q.s);
    return groundAt(x, z);
  }
  function blocked(x, z, y, forCam = false) {
    if (!mapReady || !HN) return false;
    const r = forCam ? 0.08 : R, F = FT;
    const [lx, lz] = fLocal(x, z);
    if (inFortBox(lx, lz, forCam ? 0.1 : 0.35)) {
      const yl = y - LAY.FY;
      if (Math.abs(lx) < F.door - r && lz > F.inner - 0.4 && lz < F.half + 2) return forCam ? yl > 4.3 : false;
      if (Math.abs(lx) < F.inner - 0.3 - r && Math.abs(lz) < F.inner - 0.3 - r) {
        if (forCam) return yl > F.ceil - 0.2;
        for (const [cx, cz, cr] of fortCircles) if (Math.hypot(lx - cx, lz - cz) < cr + r) return true;
        for (const b of fortRects) if (inRect(lx, lz, r, b[0], b[1], b[2], b[3])) return true;
        return false;
      }
      return true;
    }
    // 요새 문 앞 문루 기둥
    if (!forCam && Math.abs(lx) < 3.2 && lz > F.half && lz < F.half + 2.4) { for (const b of fortRects) if (inRect(lx, lz, r, b[0], b[1], b[2], b[3])) return true; }
    if (inPlaza(x, z, forCam ? 0.3 : -r)) {
      if (forCam) return y < LAY.PY + 0.2;
      for (const [cx, cz, cr] of plazaCircles) if (Math.hypot(x - cx, z - cz) < cr + r) return true;
      for (const b of plazaRects) if (inRect(x, z, r, b[0], b[1], b[2], b[3])) return true;
      return false;
    }
    // 광장 동쪽 출구 → 성벽 길
    const q = MAIN.nearest(x, z);
    if (q && q.s > LAY.sPe - 3 && q.s < LAY.sWalk1 + 1.2) {
      const au = Math.abs(q.u), tw = towerHit(q.s), w = MAIN.at(MAIN.W, q.s);
      if (tw) {
        const da = Math.abs(q.s - tw.s), inner = da < 3.65;
        if (forCam) { if (au > 4.6) return y < groundAt(x, z) + 0.3; if (inner && au < 3.6) return y > tw.y + 4.4; if (au < 1.55) return y > tw.y + 3.6; return y < tw.top + 1.7; }
        return !(inner ? au < 3.6 - r : au < 1.55 - r);
      }
      if (au < C.half - r) return forCam ? y < w + 0.2 : false;
      if (forCam) { if (au < C.half + C.para + 0.1) return y < w + 1.85; return y < groundAt(x, z) + 0.4; }
      return true;
    }
    if (forCam) return y < groundAt(x, z) + 0.4;
    return true;
  }
  function tryMove(nx, nz) {
    const gy = surfaceAt(nx, nz);
    if (gy - player.y > 0.5) return false;
    if (blocked(nx, nz, player.y)) return false;
    player.x = nx; player.z = nz; return true;
  }
  function whereName() {
    const [lx, lz] = fLocal(player.x, player.z);
    if (inFortBox(lx, lz, 0)) return `${wherePrefix} · 별빛 망루 봉안당`;
    if (inPlaza(player.x, player.z, 0.5)) {
      if (Math.hypot(player.x - C.desk.x, player.z - C.desk.z) < 6) return `${wherePrefix} · 만리장성 안내데스크`;
      if (Math.hypot(player.x - C.shop.x, player.z - C.shop.z) < 6) return `${wherePrefix} · 만리장성 추억 공방`;
      return `${wherePrefix} · 만리장성 관문 광장`;
    }
    const q = MAIN.nearest(player.x, player.z);
    if (q) { const tw = towerHit(q.s); if (tw) return `${wherePrefix} · 만리장성 망루 ${LAY.towers.indexOf(tw) + 1}`; if (q.s > LAY.sF - FT.half - 25) return `${wherePrefix} · 별빛 망루 요새 앞`; }
    return `${wherePrefix} · 만리장성 성벽`;
  }

  // ---------- 누르기 ----------
  let selected = null;
  function markSeat(n) { if (!selMarker || !n) return; selMarker.position.set(n.lx + n.fx * (NICHE.D + 0.02), n.y, n.lz + n.fz * (NICHE.D + 0.02)); selMarker.rotation.y = n.ry; selMarker.visible = true; }
  function pick(clientX, clientY) {
    if (!active || !camera || !mapReady) return false;
    const rect = cv.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (ov) { if (ovLbl && ovLbl.visible) { const lh = raycaster.intersectObjects(ovLbl.children, false)[0]; if (lh) ovPick?.(lh.object.userData.key); } return true; }
    const hits = raycaster.intersectObjects(pickables.map((p) => p.mesh), true);
    for (const h of hits) {
      let o = h.object, p = null; while (o && !(p = pickables.find((q) => q.mesh === o))) o = o.parent;
      if (!p) continue;
      if (p.kind === 'niche') {
        if (h.distance > 18) return false;
        const n = NICHES.find((v) => v.inst === h.instanceId); if (!n) return false;
        selected = n; markSeat(n); notify(MSG.niche[langIdx()](n)); return true;
      }
      if (p.kind === 'desk' || p.kind === 'shop') { if (h.distance > 22) return false; onFacility(p.kind); return true; }
      if (p.kind === 'burner') { if (h.distance < 30) { notify(MSG.burner[langIdx()]); return true; } return false; }
      if (p.kind === 'star') { if (h.distance < 20) { notify(MSG.star[langIdx()]); return true; } return false; }
    }
    return false;
  }

  // ---------- 켜기 · 끄기 · 준비 ----------
  function setActive(on) {
    if (on && !built) build();
    if (on && !active) {
      saved = getLook(); camInit = false;
      if (mapReady && !terrainErr) { const sp = CHINA_SPOTS[0]; player.x = sp.x; player.z = sp.z; player.y = surfaceAt(sp.x, sp.z); setLook(Math.atan2(-(sp.look[0] - sp.x), -(sp.look[1] - sp.z)), 0); }
      else setLook(Math.atan2(-14, 11.5), 0);
      if (playerTag && nickname) playerTag.userData.setText(nickname());
      prevR = { enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type, tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    } else if (!on && active) {
      if (saved) setLook(saved.yaw, saved.pitch);
      if (prevR) { renderer.shadowMap.enabled = prevR.enabled; renderer.shadowMap.type = prevR.type; renderer.shadowMap.autoUpdate = true; renderer.toneMapping = prevR.tm; renderer.toneMappingExposure = prevR.exp; }
      selMarker && (selMarker.visible = false);
      deskView(null); facBarSet('');
    }
    active = !!on;
    document.body.classList.toggle('lh-theme5-on', active);
  }
  function drive(f, s, speed, yaw, pitch) { input.f = f; input.s = s; input.speed = speed; input.yaw = yaw; input.pitch = pitch; }
  function loadProgress() {
    const iDone = Math.min(lmDone, lmPend);
    const f = Math.min(1, 0.08 + (mapReady ? 0.55 : 0) + 0.37 * (lmPend ? iDone / lmPend : 0));
    return { f, ready: built && mapReady && iDone >= lmPend, items: [iDone, lmPend], models: [mapReady ? 1 : 0, 1] };
  }
  async function whenReady(onProgress = () => {}, maxMs = 45000) {
    if (!built) build();
    const t0 = performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
    holdRender = true;
    try {
      let stable = 0;
      for (;;) {
        const p = loadProgress(); onProgress(Math.min(0.9, p.f), p);
        if (p.ready) { if (++stable >= 2) break; } else stable = 0;
        if (performance.now() - t0 > maxMs) { console.warn('[theme5] 로딩 시간 초과', p); break; }
        await wait(150);
      }
      onProgress(0.93, { stage: 'compile' });
      try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(8000)]); else renderer.compile(scene, camera); } catch (e) { console.warn('[theme5] compile', e); }
      renderer.shadowMap.needsUpdate = true;
      holdRender = false;
      for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      onProgress(1, { stage: 'done' });
    } finally { holdRender = false; }
  }

  // ---------- 추억 공방 진열장: 로그인한 사람의 장난감 (/api/shop/mine) ----------
  let showRoot = null, showKey = null, showBusy = false, showLast = 0, showNear = false, showHinted = false;
  function showClear() { if (showRoot) { showRoot.parent?.remove(showRoot); showRoot = null; } }
  function placeShowToy(model, s) {
    model.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(model), size = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3());
    const big = Math.max(size.x, size.y, size.z); if (!(big > 0) || !Number.isFinite(big)) return null;
    model.position.sub(new T.Vector3(c.x, b.min.y, c.z));
    const inner = new T.Group(); inner.add(model); inner.scale.setScalar(s.max / big);
    const g = new T.Group(); g.add(inner); g.position.set(s.x, s.y + 0.002, s.z); g.rotation.y = s.ry;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    return g;
  }
  async function refreshShowcase(force) {
    if (showBusy || !showSlots.length) return null;
    const now = performance.now(); if (!force && now - showLast < 15000) return null;
    showLast = now; showBusy = true;
    try {
      const [{ client }, { loadToyModel }] = await Promise.all([import('./local-demo.js'), import('./toy-model.js')]);
      let toys = [];
      if (client.sub) { try { const j = await (await client.api('/api/shop/mine', { timeoutMs: 15000 })).json(); toys = Array.isArray(j?.toys) ? j.toys : []; } catch (e) { console.warn('[theme5] showcase list', e?.message || e); } }
      const list = toys.slice(0, Math.min(40, showSlots.length));
      const key = (client.sub || '') + ':' + list.map((t) => t.id).join(',');
      if (key === showKey) return list.length;
      showKey = key; showClear(); const root = showRoot = new T.Group(); root.name = 't5-showcase-toys'; scene.add(root);
      const api = { api: (p, o) => client.api(p, { timeoutMs: 15000, ...o }) };
      for (let i = 0; i < list.length; i++) {
        try { const m = await loadToyModel(api, list[i]); if (root !== showRoot) break; const g = placeShowToy(m, showSlots[i]); if (g) { g.userData.toyName = list[i].name; root.add(g); } }
        catch (e) { console.warn('[theme5] toy load failed', list[i]?.id, e?.message || e); }
      }
      return list.length;
    } catch (e) { console.warn('[theme5] showcase', e?.message || e); return null; }
    finally { showBusy = false; }
  }
  window.addEventListener('petstarway-account-ready', () => { showKey = null; showLast = 0; });
  window.addEventListener('petstarway-account-clear', () => { showKey = null; showClear(); });
  function showTick() {
    if (facKey.startsWith('shop')) {
      if (!showNear) { showNear = true; refreshShowcase(true).then((n) => { if (n === 0 && !showHinted) { showHinted = true; notify(MSG.showHint[langIdx()] || MSG.showHint[0]); } }); }
      else refreshShowcase(false);
    } else showNear = false;
  }

  // 안내데스크 · 추억 공방 앞 위쪽 가운데 버튼
  let facBar = null, facKey = '';
  function facBarSet(id) {
    const k = id ? id + langIdx() : '';
    if (k === facKey) return;
    facKey = k;
    if (!facBar && id) {
      const st = document.createElement('style');
      st.textContent = '#t5FacBar{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:30;display:flex;gap:8px}#t5FacBar[hidden]{display:none}#t5FacBar button{padding:9px 16px;border-radius:999px;border:1px solid #f3c48a;background:#f3c48a;color:#3a1712;font:600 13px/1.2 "Pretendard",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(30,10,10,.35)}';
      document.head.append(st);
      facBar = document.createElement('div'); facBar.id = 't5FacBar'; facBar.hidden = true; facBar.innerHTML = '<button type="button"></button>';
      facBar.addEventListener('click', (e) => { e.stopPropagation(); const f = facBar.dataset.id; if (f) onFacility(f); });
      document.body.append(facBar);
    }
    if (!facBar) return;
    facBar.hidden = !id; facBar.dataset.id = id || '';
    if (id) facBar.firstChild.textContent = FAC_BTN[id][langIdx()] || FAC_BTN[id][0];
  }
  const facNear = () => {
    if (ov || !inPlaza(player.x, player.z, 0) || document.querySelector('dialog[open], .psw-desk.on')) return '';
    for (const k of ['desk', 'shop']) { const p = C[k]; if (Math.abs(player.x - p.x) < 4.9 && player.z > p.z - 6.6 && player.z < p.z + 1.2) return k; }
    return '';
  };

  // ---------- 그리기 ----------
  let shadowTick = 0, shX = 0, shZ = 0, shY = 0, camBack = 3.725;
  const SLIDE_A = [0.26, -0.26, 0.52, -0.52, 0.79, -0.79, 1.05, -1.05, 1.31, -1.31];
  let skyMesh = null, insideNow = false, lastLang = -1;
  function render(dt, now) {
    if (!built || holdRender) return;
    if (!mapReady) { renderer.render(scene, camera); return; }
    dt = Math.min(dt, 0.1);
    const w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const t = now * 0.001;
    { // 이동
      let f = ov ? 0 : input.f, s = ov ? 0 : input.s; const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
      if (len > 0.01) {
        const yaw = input.yaw, sp = input.speed * dt;
        const dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * sp, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * sp;
        if (!tryMove(player.x + dx, player.z + dz)) { for (const a of SLIDE_A) { const c = Math.cos(a), sn = Math.sin(a); if (tryMove(player.x + (dx * c - dz * sn) * c, player.z + (dx * sn + dz * c) * c)) break; } }
      }
      const gy = surfaceAt(player.x, player.z);
      player.y = gy > player.y ? Math.min(gy, player.y + Math.max(2.6, (gy - player.y) * 16) * dt) : Math.max(gy, player.y - 9 * dt);
    }
    visitor?.updatePose(player, input.yaw, dt, t, player.y, false);
    { // 카메라 (테마2·3·4와 같은 공식)
      const yaw = input.yaw, pitch = input.pitch;
      const h0 = 1.965 + T.MathUtils.clamp(-pitch * 0.8, -0.2, 0.35);
      let back = 3.725; const side = 0.65;
      { const full = back; let ok = 0.6; for (let d = 0.6; d <= full + 1e-6; d += 0.1) { const q = d / full; const x = player.x + Math.sin(yaw) * d + Math.cos(yaw) * side * q, z = player.z + Math.cos(yaw) * d - Math.sin(yaw) * side * q; if (blocked(x, z, player.y + h0, true)) break; ok = d; }
        camBack = !camInit || ok < camBack ? ok : camBack + (ok - camBack) * (1 - Math.exp(-dt * 3.5)); back = camBack; }
      if (playerTag) playerTag.visible = back > 1.5;
      const lift = Math.max(0, (2.2 - back) * 0.35);
      const want = new T.Vector3(player.x + Math.sin(yaw) * back + Math.cos(yaw) * side * (back / 3.725), player.y + h0 + lift, player.z + Math.cos(yaw) * back - Math.sin(yaw) * side * (back / 3.725));
      if (!camInit) { camPos.copy(want); camInit = true; }
      camPos.lerp(want, 1 - Math.exp(-Math.min(0.1, dt) * 24));
      camera.position.copy(camPos);
      const lx = player.x - Math.sin(yaw) * 2.4, ly = player.y + 0.59 + Math.sin(Math.min(pitch, 0.22)) * 5, lz = player.z - Math.cos(yaw) * 2.4;
      const up = T.MathUtils.smoothstep(pitch, 0.22, 0.96);
      if (up > 0) { const el = 0.25 + up * 1.15, fx = -Math.sin(yaw), fz = -Math.cos(yaw); const sx = camPos.x + fx * Math.cos(el) * 12, sy = camPos.y + Math.sin(el) * 12, sz = camPos.z + fz * Math.cos(el) * 12; camera.lookAt(lx + (sx - lx) * up, ly + (sy - ly) * up, lz + (sz - lz) * up); }
      else camera.lookAt(lx, ly, lz);
      const zoom = Math.max(0.65, Math.min(2.2, Number(getZoom?.()) || 1));
      const zf = Math.max(26, Math.min(82, 61 / zoom));
      const fov = 2 * Math.atan(Math.tan(zf * Math.PI / 360) * Math.max(1, 0.65 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    }
    if (ov) { // 안내데스크 지도 보기: 화면 카메라만 목표 위치로 부드럽게 이동
      ovT = Math.min(1, ovT + dt * 1.25); const k = 1 - Math.pow(1 - ovT, 3);
      const pk = ov.mode === 'all' && camera.aspect < 1.2 ? Math.min(2.0, 1.2 / camera.aspect) : 1; ovDir.copy(ov.p).sub(ov.l).multiplyScalar(pk).add(ov.l);
      camera.position.lerpVectors(ovFrom.p, ovDir, k); ovLook.lerpVectors(ovFrom.l, ov.l, k); camera.up.set(0, 1, 0); camera.lookAt(ovLook);
      const fov = pk > 1 ? ov.fov : 2 * Math.atan(Math.tan(ov.fov * Math.PI / 360) * Math.max(1, 0.75 / camera.aspect)) * 180 / Math.PI;
      if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
      ovCut(ov.cut); if (ovLbl) ovLbl.visible = ov.mode === 'all';
      const ins = ovInset ? ovInset() : null;
      if (ins && (ins.r || ins.b)) camera.setViewOffset(w, h, (ins.r || 0) / 2, (ins.b || 0) / 2, w, h); else { if (camera.view) camera.clearViewOffset(); camera.updateProjectionMatrix(); }
    }
    // 실내(봉안당)에 있으면 바깥 해 그림자 · 안개 줄이고 실내 등을 밝힘
    { const [lx, lz] = fLocal(player.x, player.z); const ins = ov ? ov.mode !== 'gate' : inFortBox(lx, lz, -0.5); if (ins !== insideNow) { insideNow = ins; lights.in1 && (lights.in1.intensity = ins ? 46 : 8); lights.in2 && (lights.in2.intensity = ins ? 46 : 8); } }
    treeWind.value = t;
    if (skyMesh) skyMesh.material.uniforms.time.value = t;
    if (starMesh) { starMesh.rotation.y = t * 0.6; starMesh.position.y = 2.9 + Math.sin(t * 1.3) * 0.12; }
    waveFlags(t);
    setWhere(whereName());
    facBarSet(facNear());
    showTick();
    { const li = langIdx(); if (li !== lastLang) { if (lastLang >= 0) for (const f of LANG_REDRAW) { try { f(); } catch (e) { void e; } } lastLang = li; } }
    if (sun.target.position.x !== Math.round(player.x / 4) * 4 || sun.target.position.z !== Math.round(player.z / 4) * 4 || sun.target.position.y !== Math.round(player.y / 4) * 4) placeSun(player.x, player.z);
    { shadowTick++; const mv = Math.abs(player.x - shX) + Math.abs(player.z - shZ) + Math.abs(player.y - shY) > 0.005;
      if (mv ? shadowTick % 2 === 0 : shadowTick % 30 === 0) { renderer.shadowMap.needsUpdate = true; shX = player.x; shZ = player.z; shY = player.y; } }
    renderer.render(scene, camera);
  }

  function goSpot(id) {
    const s = CHINA_SPOTS.find((q) => q.id === id); if (!s || s.x == null) return false;
    if (!built) build();
    deskView(null);
    player.x = s.x; player.z = s.z; player.y = surfaceAt(s.x, s.z); camInit = false;
    setLook(Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z)), 0);
    return true;
  }

  // ---------- 안내데스크 지도 보기 ----------
  // v: null(닫기) | {mode:'all'} 봉안당 전체를 위에서 | {mode:'wall', wall, bay} 벽(구역) 앞 | {mode:'seat', id}
  let ov = null, ovT = 1, ovPick = null, ovInset = null, ovLbl = null, ovFog = null;
  const ovFrom = { p: new T.Vector3(), l: new T.Vector3() }, ovLook = new T.Vector3(), ovDir = new T.Vector3();
  const OV_TXT = {
    W: ['🧱 서쪽 벽', '🧱 West wall', '🧱 西の壁', '🧱 西墙', '🧱 西牆', '🧱 Muro oeste', '🧱 Mur ouest', '🧱 Westwand', '🧱 Tường Tây'],
    N: ['🧱 북쪽 벽', '🧱 North wall', '🧱 北の壁', '🧱 北墙', '🧱 北牆', '🧱 Muro norte', '🧱 Mur nord', '🧱 Nordwand', '🧱 Tường Bắc'],
    E: ['🧱 동쪽 벽', '🧱 East wall', '🧱 東の壁', '🧱 东墙', '🧱 東牆', '🧱 Muro este', '🧱 Mur est', '🧱 Ostwand', '🧱 Tường Đông'],
    S: ['🚪 남쪽 벽 · 입구', '🚪 South wall · Entrance', '🚪 南の壁・入口', '🚪 南墙 · 入口', '🚪 南牆 · 入口', '🚪 Muro sur · Entrada', '🚪 Mur sud · Entrée', '🚪 Südwand · Eingang', '🚪 Tường Nam · Lối vào'],
    I: ['🗄️ 가운데 봉안장', '🗄️ Center cabinets', '🗄️ 中央の納骨棚', '🗄️ 中央灵骨柜', '🗄️ 中央靈骨櫃', '🗄️ Vitrinas centrales', '🗄️ Armoires centrales', '🗄️ Mittelschränke', '🗄️ Tủ giữa'],
    star: ['⭐ 별빛 등 · 제단', '⭐ Starlight altar', '⭐ 星明かりの祭壇', '⭐ 星光祭坛', '⭐ 星光祭壇', '⭐ Altar estelar', '⭐ Autel étoilé', '⭐ Sternenaltar', '⭐ Bàn thờ ánh sao'],
  };
  function ovLabel(key, textFn, x, y, z, s) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 144; const g = c.getContext('2d');
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    sp.renderOrder = 999; sp.position.set(x, y, z); sp.scale.set(s, s * 144 / 768, 1); sp.userData = { key, on: false };
    const draw = () => {
      const t = textFn(), on = sp.userData.on; g.clearRect(0, 0, 768, 144);
      let fs = 54; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; while (g.measureText(t).width > 660 && fs > 26) { fs -= 2; g.font = `700 ${fs}px "Pretendard", system-ui, sans-serif`; }
      const w = Math.min(750, g.measureText(t).width + 76), x0 = (768 - w) / 2;
      g.fillStyle = on ? 'rgba(248,196,124,.97)' : 'rgba(46,18,14,.88)'; g.strokeStyle = on ? '#fff6dc' : 'rgba(243,196,138,.9)'; g.lineWidth = 6;
      g.beginPath(); g.roundRect ? g.roundRect(x0, 18, w, 108, 54) : g.rect(x0, 18, w, 108); g.fill(); g.stroke();
      g.fillStyle = on ? '#3a1712' : '#fff3dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 384, 74); tx.needsUpdate = true;
    };
    sp.userData.draw = draw; draw(); LANG_REDRAW.push(draw); return sp;
  }
  function ovLabels() {
    if (ovLbl) return ovLbl;
    ovLbl = new T.Group(); ovLbl.visible = false; FG.add(ovLbl);
    const L = (k, x, z, s = 7.5) => ovLbl.add(ovLabel(k, () => OV_TXT[k][langIdx()], x, 4.2, z, s));
    L('W', -10.4, 0); L('N', 0, -10.6); L('E', 10.4, 0); L('S', 0, 11.6); L('I', 0, 6.6, 7); L('star', 0, -3.6, 6.5);
    return ovLbl;
  }
  let ovCutSave = null; const OV_CLIP = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  function ovCut(on) {
    if (on && !ovCutSave) { OV_CLIP[0].constant = LAY.FY + 4.5; ovCutSave = { clip: renderer.clippingPlanes, exp: renderer.toneMappingExposure }; renderer.clippingPlanes = OV_CLIP; renderer.toneMappingExposure = 1.3; }
    else if (!on && ovCutSave) { renderer.clippingPlanes = ovCutSave.clip || []; renderer.toneMappingExposure = ovCutSave.exp; ovCutSave = null; }
  }
  const W3 = (lx, y, lz) => { const [x, z] = fWorld(lx, lz); return [x, LAY.FY + y, z]; };
  const WALL_VIEW = { W: [-1, 0], N: [0, -1], E: [1, 0], S: [0, 1] };
  function deskView(v, opt = {}) {
    if (!built || !mapReady || !FG) return false;
    if (opt.onPick) ovPick = opt.onPick; if (opt.inset) ovInset = opt.inset;
    if (!v) {
      if (ov) { ov = null; ovCut(false); camInit = false; if (camera.view) camera.clearViewOffset(); if (ovFog && scene.fog) { scene.fog.near = ovFog[0]; scene.fog.far = ovFog[1]; } ovFog = null; if (ovLbl) ovLbl.visible = false; }
      return true;
    }
    let to = null;
    if (v.mode === 'all') to = { p: W3(0, 46, 25), l: W3(0, 0, -1.5), fov: 50, cut: true };
    else if (v.mode === 'wall') {
      const list = NICHES.filter((n) => n.wall === v.wall && n.bay === (v.bay || 1) && n.row === 3); if (!list.length) return false;
      const cx = list.reduce((a, n) => a + n.lx, 0) / list.length, cz = list.reduce((a, n) => a + n.lz, 0) / list.length, n0 = list[0];
      const dist = v.wall === 'I' ? 4.4 : 7.2;
      to = { p: W3(cx + n0.fx * dist, 2.6, cz + n0.fz * dist), l: W3(cx, 2.0, cz), fov: 60 };
    } else if (v.mode === 'seat') { const n = NICHES.find((q) => q.id === v.id); if (!n) return false; to = { p: W3(n.lx + n.fx * 3.2, n.y + 0.45, n.lz + n.fz * 3.2), l: W3(n.lx, n.y - 0.05, n.lz), fov: 54 }; markSeat(n); }
    if (!to) return false;
    if (ov) { ovFrom.p.copy(camera.position); ovFrom.l.copy(ovLook); }
    else { ovFrom.p.copy(camera.position); camera.getWorldDirection(ovDir); ovFrom.l.copy(camera.position).addScaledVector(ovDir, 10); }
    const wasOv = !!ov;
    ov = { p: new T.Vector3(...to.p), l: new T.Vector3(...to.l), fov: to.fov, cut: !!to.cut, mode: v.mode };
    // 광장(안내데스크)에서 요새까지는 멀어서 → 도착 지점 위에서 짧게 내려앉기
    if (!wasOv) { ovFrom.p.copy(ov.p).add(new T.Vector3(0, to.cut ? 40 : 18, 0)); ovFrom.l.copy(ov.l); }
    ovT = 0;
    if (!ovFog && scene.fog) { ovFog = [scene.fog.near, scene.fog.far]; scene.fog.near = 900; scene.fog.far = 4000; }
    const lb = ovLabels(); lb.visible = v.mode === 'all';
    for (const sp of lb.children) { const on = sp.userData.key === v.wall; if (on !== sp.userData.on) { sp.userData.on = on; sp.userData.draw(); } }
    return true;
  }
  function seatList() { return NICHES.map((n) => ({ id: n.id, wall: n.wall, col: n.col, row: n.row, bay: n.bay, c: n.c })); }
  function goSeat(id) {
    const n = NICHES.find((q) => q.id === id); if (!n) return false;
    deskView(null);
    const [x, z] = fWorld(n.lx + n.fx * 2.4, n.lz + n.fz * 2.4);
    player.x = x; player.z = z; player.y = LAY.FY; camInit = false;
    const [tx, tz] = fWorld(n.lx, n.lz);
    setLook(Math.atan2(-(tx - x), -(tz - z)), 0.08); markSeat(n); return true;
  }
  function topView(on) { if (!built) return; if (on) { camera.position.set(60, 420, -30); camera.up.set(0, 0, -1); camera.lookAt(60, 0, -30); } else camera.up.set(0, 1, 0); }

  return {
    get active() { return active; }, setActive, whenReady, spots: CHINA_SPOTS, goSpot, render, drive, pickAt: pick, NICHES, layout: LAY, surfaceAt, blocked, topView, deskView, seatList, goSeat,
    refreshShowcase: () => refreshShowcase(true), get showSlots() { return showSlots; }, get deskMode() { return ov ? ov.mode : null; },
    renderOnly: () => built && renderer.render(scene, camera), get scene() { return scene; }, get camera() { return camera; }, player, get ready() { return mapReady; }, get error() { return terrainErr; },
    pathPoint: (s) => [MAIN.at(MAIN.X, s), MAIN.at(MAIN.Z, s), MAIN.at(MAIN.W, s)], pathNear: (x, z) => MAIN.nearest(x, z),
    debug: () => ({ towers: LAY.towers.map((t) => Math.round(t.s)), sPe: LAY.sPe, sF: LAY.sF, PY: LAY.PY, FY: LAY.FY, F: [LAY.FX, LAY.FZ, LAY.fYaw], trees: LAY.treeCount, niches: NICHES.length, slots: showSlots.length, len: MAIN.len }),
  };
}
