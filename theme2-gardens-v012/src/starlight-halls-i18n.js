/**
 * PetStarway · 2026-12-22 해외 출시 번역 보강 (영어 · 일본어 점검 고칠 목록 A1~A8 · B5 · B9)
 * - 별빛 추모관 7곳(모든 테마 공용) 문구 · 추모관 이름 · 데스크 머리 안내문 · 미니맵 · 궁궐 데스크 · 미국 장소 이름
 * 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi] · 칸은 4개만 적고 es · fr · de · vi 는 영어로 나옴 (원어민 감수 전)
 * 표: "한국어 => en|ja|zh-CN|zh-TW" · 규칙: {0} = 번역해서 넣음, {!0} = 번역 못 하면 이 규칙을 건너뜀, {@0} = 그대로, {#0} = 숫자
 * 앞 이모지는 번역기가 떼고 찾으므로 표에는 이모지 뺀 글만 적음
 * '별빛 추모관' 일본어 이름(星明かりの追悼館)은 대표 결정 전 제안이라 HJ 한 곳만 바꾸면 됨
 * 2026-12-22 추모관 일반 이름 17줄(빛나무 숲 ~ 강가 계단): 719S 문화 점검 2장 제안, fix/hall-names 준비(대표 결정 전)
 */
const HJ = '星明かりの追悼館', HC = '星光追思馆', HT = '星光追思館';
const HANGUL = /[가-힣]/;

const TABLE = `
정전 => Throne Hall|正殿|正殿|正殿
대문 => Main Gate|大門|大门|大門
안내데스크 전각 => Guide Pavilion|案内デスクの殿閣|服务台殿阁|服務台殿閣
추억 공방 전각 => Memory Workshop Pavilion|思い出工房の殿閣|回忆工坊殿阁|回憶工坊殿閣
백악관 동관 => White House East Wing|ホワイトハウス東棟|白宫东翼|白宮東翼
백악관 서관 => White House West Wing|ホワイトハウス西棟|白宫西翼|白宮西翼
자유의 여신상 산책로 => Statue of Liberty Promenade|自由の女神の遊歩道|自由女神像步道|自由女神像步道
금문교 전망대 => Golden Gate Lookout|金門橋の展望台|金门大桥观景台|金門大橋觀景台
펜타곤 광장 => Pentagon Plaza|ペンタゴン広場|五角大楼广场|五角大廈廣場
펜타곤 남문 => Pentagon South Gate|ペンタゴン南門|五角大楼南门|五角大廈南門
펜타곤 별빛 다리 => Pentagon Starlight Bridge|ペンタゴン星明かりの橋|五角大楼星光桥|五角大廈星光橋
만리장성 망루 => Great Wall Watchtower|万里の長城の望楼|万里长城望楼|萬里長城望樓
와이탄 => The Bund|外灘|外滩|外灘
천수각 => Castle Keep|天守閣|天守阁|天守閣
대불전 => Great Buddha Hall|大仏殿|大佛殿|大佛殿
가미나리몬 => Kaminarimon|雷門|雷门|雷門
마리나 베이 => Marina Bay|マリーナベイ|滨海湾|濱海灣
구름 숲 돔 => Cloud Forest Dome|雲の森ドーム|云雾林温室|雲霧林溫室
하와 마할 => Hawa Mahal|ハワー・マハル|风之宫殿|風之宮殿
무굴 정원 정자 => Mughal Garden Pavilion|ムガル庭園の東屋|莫卧儿花园凉亭|蒙兀兒花園涼亭
빛나무 숲 => Light Tree Grove|光の木の森|光之树林|光之樹林
금빛 기와 궁궐 => Golden Roof Palace|金色の瓦の宮殿|金瓦宫殿|金瓦宮殿
추억의 전당 광장 => Memory Hall Plaza|思い出の殿堂の広場|回忆殿堂广场|回憶殿堂廣場
추억의 전당 남문 => Memory Hall South Gate|思い出の殿堂の南門|回忆殿堂南门|回憶殿堂南門
별빛 다리 => Starlight Bridge|星明かりの橋|星光桥|星光橋
동쪽 뜰 => East Court|東の庭|东庭|東庭
서쪽 뜰 => West Court|西の庭|西庭|西庭
주황 다리 전망대 => Orange Bridge Lookout|オレンジ色の橋の展望台|橙色大桥观景台|橘色大橋觀景台
푸른 지붕 원형 전각 => Blue-Roof Round Hall|青い屋根の円形殿閣|蓝顶圆形殿阁|藍頂圓形殿閣
흙 병사 전시 마당 => Clay Soldier Court|土の兵士の展示広場|陶土士兵展示庭院|陶土士兵展示庭院
금빛 누각 => Gilded Pavilion|金色の楼閣|金色楼阁|金色樓閣
큰 등 문 => Great Lantern Gate|大提灯の門|大灯笼门|大燈籠門
베이 광장 => Bay Plaza|ベイ広場|海湾广场|海灣廣場
안개 숲 돔 => Mist Forest Dome|霧の森ドーム|雾林圆顶馆|霧林圓頂館
중앙 전각 => Central Pavilion|中央の殿閣|中央殿阁|中央殿閣
호숫가 정원 => Lakeside Garden|湖畔の庭園|湖畔花园|湖畔花園
강가 계단 => River Steps|川辺の石段|河畔台阶|河畔台階
별빛 벚나무 정자 => Starlight Cherry Pavilion|星明かりの桜の東屋|星光樱花凉亭|星光櫻花涼亭
수국 정자 => Hydrangea Pavilion|紫陽花の東屋|绣球花凉亭|繡球花涼亭
목련 정자 => Magnolia Pavilion|木蓮の東屋|木兰凉亭|木蘭涼亭
라일락 정자 => Lilac Pavilion|ライラックの東屋|丁香凉亭|丁香涼亭
은방울꽃 정자 => Lily of the Valley Pavilion|スズランの東屋|铃兰凉亭|鈴蘭涼亭
물망초 정자 => Forget-me-not Pavilion|勿忘草の東屋|勿忘我凉亭|勿忘我涼亭
안개꽃 정자 => Baby’s Breath Pavilion|かすみ草の東屋|满天星凉亭|滿天星涼亭
등대 뒤 노을 언덕 => Sunset Hill behind the Lighthouse|灯台裏の夕焼けの丘|灯塔后的晚霞山丘|燈塔後的晚霞山丘
대관람차 곁 => By the Ferris Wheel|観覧車のそば|摩天轮旁|摩天輪旁
동쪽 바닷가 => East Seaside|東の海辺|东边海滨|東邊海濱
추억 공방 쪽 정원 => Workshop-side Garden|思い出工房側の庭園|回忆工坊旁花园|回憶工坊旁花園
안내데스크 쪽 정원 => Info Desk-side Garden|案内デスク側の庭園|服务台旁花园|服務台旁花園
서쪽 등대 정원 => West Lighthouse Garden|西の灯台庭園|西侧灯塔花园|西側燈塔花園
북서쪽 언덕 => Northwest Hill|北西の丘|西北山丘|西北山丘
별빛전 봉안당 => Starlight Hall Columbarium|星明かり殿の納骨堂|星光殿灵骨堂|星光殿靈骨堂
펜타곤 봉안당 => Pentagon Columbarium|ペンタゴン納骨堂|五角大楼灵骨堂|五角大廈靈骨堂
자금성 실내 봉안당 => Forbidden City Starlight Columbarium|紫禁城 星明かりの納骨堂|紫禁城星光灵骨堂|紫禁城星光靈骨堂
천수각 실내 봉안당 => Castle Keep Starlight Columbarium|天守閣 星明かりの納骨堂|天守阁星光灵骨堂|天守閣星光靈骨堂
마리나 베이 실내 봉안당 => Marina Bay Starlight Columbarium|マリーナベイ 星明かりの納骨堂|滨海湾星光灵骨堂|濱海灣星光靈骨堂
타지마할 실내 봉안당 => Taj Mahal Starlight Columbarium|タージ・マハル 星明かりの納骨堂|泰姬陵星光灵骨堂|泰姬瑪哈陵星光靈骨堂
별빛 추모관 => Starlight Memorial Hall|${HJ}|${HC}|${HT}
① 추모관 => ① Memorial hall|① 追悼館|① 追思馆|① 追思館
명소 건물 입구의 금빛 문으로 들어가요 => Enter through the golden door of each landmark building|名所の建物の入口にある金色の扉から入ります|从名胜建筑入口的金色大门进入|從名勝建築入口的金色大門進入
앞면 (입구 쪽) => Front side (entrance)|表側(入口側)|正面（入口侧）|正面（入口側）
뒷면 (안쪽) => Back side (inner)|裏側(奥側)|背面（内侧）|背面（內側）
\u{1F5FA}\uFE0F 추모관 전체 보기 => \u{1F5FA}\uFE0F View the whole memorial hall|\u{1F5FA}\uFE0F 追悼館全体を見る|\u{1F5FA}\uFE0F 查看整个追思馆|\u{1F5FA}\uFE0F 查看整個追思館
고른 벽 앞에서 보기 => View the chosen wall up close|選んだ壁の前で見る|在所选墙面前查看|在所選牆面前查看
한 면 = 10칸 × 6단 · 위가 6단 => One side = 10 niches × 6 tiers · top is tier 6|片面 = 10マス × 6段・上が6段|一面 = 10格 × 6层 · 最上面是第6层|一面 = 10格 × 6層 · 最上面是第6層
별빛 제단에 촛불을 올렸어요. 이곳의 모든 아이들이 따뜻한 빛 속에서 편히 쉬기를. => You lit a candle at the starlight altar. May every little one here rest in warm light.|星明かりの祭壇にろうそくを供えました。ここで眠るすべての子たちが、あたたかな光の中で安らかでありますように。|已在星光祭坛点亮蜡烛。愿这里所有的宝贝都在温暖的光中安息。|已在星光祭壇點亮蠟燭。願這裡所有的寶貝都在溫暖的光中安息。
지도 => Map|地図|地图|地圖
지도 닫기 => Close map|地図を閉じる|关闭地图|關閉地圖
별빛 추모관 바로 가기 => Go to a Starlight Memorial Hall|${HJ}へ移動|前往${HC}|前往${HT}
명소 => Landmarks|名所|名胜|名勝
체험 => Experiences|体験|体验|體驗
표시를 누르면 그 앞으로 순간이동해요 => Tap a marker to teleport there|印を押すとその前へ瞬間移動します|点击标记即可瞬间移动到那里|點擊標記即可瞬間移動到那裡
체험 지점 · 누르면 그 앞으로 => Experience spot · tap to go there|体験スポット・押すとその前へ|体验地点 · 点击前往|體驗地點 · 點擊前往
누르면 그 앞으로 => Tap to go there|押すとその前へ|点击前往|點擊前往
별빛 추모관 안내데스크 => Starlight Memorial Hall Info Desk|${HJ} 案内デスク|${HC}服务台|${HT}服務台
궁궐 안내데스크 => Palace Info Desk|宮殿の案内デスク|宫殿服务台|宮殿服務台
백악관 안내데스크 => White House Info Desk|ホワイトハウス案内デスク|白宫服务台|白宮服務台
중국 명소 성곽 안내데스크 => China Landmarks Fortress Info Desk|中国名所の城郭 案内デスク|中国名胜城郭服务台|中國名勝城郭服務台
일본 명소 성곽 안내데스크 => Japan Landmarks Castle Info Desk|日本名所の城郭 案内デスク|日本名胜城郭服务台|日本名勝城郭服務台
싱가포르 명소 정원 안내데스크 => Singapore Landmarks Garden Info Desk|シンガポール名所の庭園 案内デスク|新加坡名胜花园服务台|新加坡名勝花園服務台
인도 명소 정원 안내데스크 => India Landmarks Garden Info Desk|インド名所の庭園 案内デスク|印度名胜花园服务台|印度名勝花園服務台
별빛 벚꽃 정원 => Starlight Cherry Garden|星明かりの桜庭園|星光樱花庭院|星光櫻花庭院
예: 콩이 => e.g. Coco|例：モモ|例如：豆豆|例如：豆豆
이미 다른 분이 먼저 등록한 자리예요. 다른 자리를 골라 주세요. => Someone else has already registered this spot. Please choose another one.|この場所はすでにほかの方が登録しています。別の場所を選んでください。|这个位置已被其他人先登记了。请选择其他位置。|這個位置已被其他人先登記了。請選擇其他位置。
판매됨 => Taken|登録済み|已登记|已登記
내 자리 => My spot|自分の場所|我的位置|我的位置
자리 등록 · 로그인 필요 => Register a spot · Sign-in required|場所の登録・ログインが必要です|登记位置 · 需要登录|登記位置 · 需要登入
자리 등록은 로그인한 보호자만 할 수 있어요. 로그인하면 지금 고른 자리로 바로 돌아와 등록 · 결제를 이어서 할 수 있어요. => Only signed-in guardians can register a spot. After you sign in, you'll come right back to this spot to continue registration and payment.|場所の登録はログインした飼い主さまのみできます。ログインすると、いま選んだ場所にすぐ戻り、登録とお支払いを続けられます。|只有登录的监护人才能登记位置。登录后会直接回到刚才选择的位置，继续登记和付款。|只有登入的監護人才能登記位置。登入後會直接回到剛才選擇的位置，繼續登記和付款。
로그인하고 계속하기 => Sign in to continue|ログインして続ける|登录后继续|登入後繼續
사진 고르기 => Choose a photo|写真を選ぶ|选择照片|選擇照片
사진 빼기 => Remove photo|写真を外す|移除照片|移除照片
아이 사진 미리보기 => Photo preview|写真のプレビュー|照片预览|照片預覽
가족 · 친구에게 자리 링크 보내기 => Send the spot link to family and friends|家族・友人に場所のリンクを送る|把位置链接发给家人和朋友|把位置連結傳給家人和朋友
나이는 숫자로 적어 주세요. (예: 7 또는 0) => Please enter the age as a number. (e.g. 7 or 0)|年齢は数字で入力してください。(例：7または0)|请用数字填写年龄。（例如：7或0）|請用數字填寫年齡。（例如：7或0）
나이를 다시 확인해 주세요. (0~100) => Please check the age again. (0–100)|年齢をもう一度確認してください。(0〜100)|请再次确认年龄。（0~100）|請再次確認年齡。（0~100）
JPG · PNG · WEBP 사진만 올릴 수 있어요. => Only JPG, PNG or WEBP photos can be uploaded.|JPG・PNG・WEBPの写真のみアップロードできます。|只能上传JPG、PNG、WEBP格式的照片。|只能上傳JPG、PNG、WEBP格式的照片。
사진이 너무 커요. 15MB 이하로 골라 주세요. => The photo is too large. Please choose one under 15MB.|写真が大きすぎます。15MB以下の写真を選んでください。|照片太大了。请选择15MB以下的照片。|照片太大了。請選擇15MB以下的照片。
사진을 읽지 못했어요. 다른 사진을 골라 주세요. => Couldn't read the photo. Please choose another one.|写真を読み込めませんでした。別の写真を選んでください。|无法读取照片。请选择其他照片。|無法讀取照片。請選擇其他照片。
자리 링크를 복사했어요. 가족 · 친구에게 보내 주세요. => Spot link copied. Send it to family and friends.|場所のリンクをコピーしました。家族や友人に送ってください。|已复制位置链接。请发给家人和朋友。|已複製位置連結。請傳給家人和朋友。
오른쪽 위 마이페이지에서 로그인한 뒤 다시 눌러 주세요. => Please sign in from My Page at the top right, then tap again.|右上のマイページでログインしてから、もう一度押してください。|请在右上角的个人中心登录后再点击。|請在右上角的個人中心登入後再點擊。
로그인했어요. 고르신 자리의 등록 · 결제를 이어서 할 수 있어요. => You're signed in. You can continue registering and paying for the spot you chose.|ログインしました。選んだ場所の登録・お支払いを続けられます。|已登录。可以继续登记并支付所选位置。|已登入。可以繼續登記並支付所選位置。
결제 정보를 확인하지 못해 자리를 등록하지 않았어요. => We couldn't verify the payment, so the spot was not registered.|決済情報を確認できなかったため、場所は登録されませんでした。|无法确认付款信息，因此没有登记位置。|無法確認付款資訊，因此沒有登記位置。
계단은 입구 오른쪽(동쪽)에 있어요 => The stairs are to the right (east) of the entrance|階段は入口の右側(東)にあります|楼梯在入口右侧（东侧）|樓梯在入口右側（東側）
가족이 함께 조용히 => A quiet place where families|家族でいっしょに静かに|家人一起静静地|家人一起靜靜地
아이를 만나는 곳이에요. => come together to meet their little one.|あの子に会いにくる場所です。|与宝贝相见的地方。|與寶貝相見的地方。
아직 올라온 글이 없어요 => No posts yet|まだ投稿はありません|还没有帖子|還沒有貼文
이번 달 기일이 아직 없어요 => No anniversaries this month yet|今月の命日はまだありません|本月还没有忌日|本月還沒有忌日
게시판을 누르면 자세히 볼 수 있어요 => Tap the board to see more|掲示板を押すと詳しく見られます|点击公告板查看详情|點擊公告板查看詳情
궁궐 => Palace|宮殿|宫殿|宮殿
연못 => Pond|池|池塘|池塘
마을 입구 => Village Entrance|村の入口|村口|村口
대숲 => Bamboo Grove|竹林|竹林|竹林
백악관 광장 입구 => White House Plaza Entrance|ホワイトハウス広場の入口|白宫广场入口|白宮廣場入口
분수 잔디밭 => Fountain Lawn|噴水の芝生|喷泉草坪|噴泉草坪
백악관 별빛 기념관 (실내) => White House Starlight Memorial (Indoors)|ホワイトハウス星明かり記念館(屋内)|白宫星光纪念馆(室内)|白宮星光紀念館(室內)
백악관 추억 공방 => White House Memory Workshop|ホワイトハウス思い出工房|白宫回忆工坊|白宮回憶工坊
자유의 여신상 => Statue of Liberty|自由の女神像|自由女神像|自由女神像
펜타곤 별빛 명예의 전당 (실내) => Pentagon Starlight Hall of Honor (Indoors)|ペンタゴン星明かりの栄誉の殿堂(屋内)|五角大楼星光荣誉殿堂(室内)|五角大廈星光榮譽殿堂(室內)
백악관 => White House|ホワイトハウス|白宫|白宮
명예의 전당 => Hall of Honor|栄誉の殿堂|荣誉殿堂|榮譽殿堂
차르바그 소 무리 => Charbagh Cows|チャハルバーグの牛たち|四分花园牛群|四分花園牛群
기도 공간 => Prayer Space|祈りの場|祈祷空间|祈禱空間
`;

const RULES = `
{!0} 별빛 추모관 => {0} Starlight Memorial Hall|{0} ${HJ}|{0}${HC}|{0}${HT}
{!0} 별빛 추모관 · {#1}번 벽 앞면 · {#2}번 {#3}단 => {0} Starlight Memorial Hall · Wall {1} front · No.{2} · Row {3}|{0} ${HJ}・{1}番の壁 表側・{3}段 {2}番|{0}${HC} · {1}号墙 正面 · 第{3}层 {2}号|{0}${HT} · {1}號牆 正面 · 第{3}層 {2}號
{!0} 별빛 추모관 · {#1}번 벽 뒷면 · {#2}번 {#3}단 => {0} Starlight Memorial Hall · Wall {1} back · No.{2} · Row {3}|{0} ${HJ}・{1}番の壁 裏側・{3}段 {2}番|{0}${HC} · {1}号墙 背面 · 第{3}层 {2}号|{0}${HT} · {1}號牆 背面 · 第{3}層 {2}號
{!0} 별빛 추모관에 들어왔어요. 칸을 누르면 아이 자리를 등록할 수 있어요. 입구 문으로 나가요. => Welcome to {0} Starlight Memorial Hall. Tap a niche to register a place. Exit through the entrance door.|{0} ${HJ}に入りました。マスを押すと、あの子の場所を登録できます。出るときは入口の扉からどうぞ。|已进入{0}${HC}。点击格位即可为宝贝登记位置。请从入口的门离开。|已進入{0}${HT}。點擊格位即可為寶貝登記位置。請從入口的門離開。
{!0} 별빛 추모관 입구예요. 문 안으로 걸어 들어가거나 문을 눌러 주세요. => Entrance to {0} Starlight Memorial Hall. Walk in or tap the door.|{0} ${HJ}の入口です。扉の中へ歩いて入るか、扉を押してください。|这里是{0}${HC}的入口。请走进门内或点击门。|這裡是{0}${HT}的入口。請走進門內或點擊門。
{!0} 별빛 추모관 금빛 문 앞이에요. 문으로 걸어 들어가세요. => You're at the golden door of {0} Starlight Memorial Hall. Walk in through the door.|{0} ${HJ}の金色の扉の前です。扉から歩いて入ってください。|已来到{0}${HC}的金色大门前。请从门走进去。|已來到{0}${HT}的金色大門前。請從門走進去。
{!0} 별빛 추모관 · 벽 {#1}개 · 숫자 아래 = 빈자리 => {0} Starlight Memorial Hall · {1} walls · number below = free spots|{0} ${HJ}・壁{1}面・数字の下＝空き|{0}${HC} · {1}面墙 · 数字下方 = 空位|{0}${HT} · {1}面牆 · 數字下方 = 空位
별빛 추모관 {#0}곳 => {0} Starlight Memorial Halls|${HJ} {0}か所|${HC} {0}座|${HT} {0}座
별빛 추모관 {#0}곳 ({#1}칸) => {0} Starlight Memorial Halls ({1} spots)|${HJ} {0}か所({1}区画)|${HC} {0}座（{1}个位）|${HT} {0}座（{1}個位）
{#0}칸 · 명소 건물 안 => {0} spots · inside landmark buildings|{0}区画・名所の建物の中|{0}个位 · 名胜建筑内|{0}個位 · 名勝建築內
{#0}칸 · 누르면 금빛 문 앞으로 => {0} spots · tap to go to the golden door|{0}区画・押すと金色の扉の前へ|{0}个位 · 点击前往金色大门|{0}個位 · 點擊前往金色大門
Starlight Memorial Hall · {#0}칸 => Starlight Memorial Hall · {0} spots|Starlight Memorial Hall・{0}区画|Starlight Memorial Hall · {0}个位|Starlight Memorial Hall · {0}個位
{!0} 지도 크게 보기 => Open the {0} map|{0}の地図を大きく表示|放大查看{0}地图|放大查看{0}地圖
{!0} 지도: 표시를 누르면 그 앞으로 순간이동 => {0} map: tap a marker to teleport there|{0}の地図：印を押すとその前へ瞬間移動|{0}地图：点击标记即可瞬间移动到那里|{0}地圖：點擊標記即可瞬間移動到那裡
{!0} 지도 => {0} map|{0}の地図|{0}地图|{0}地圖
자리 번호 {@0} => Spot no. {0}|場所番号 {0}|位置编号 {0}|位置編號 {0}
{!0} 또는 궁궐 전각 7곳 안 별빛 추모관에서 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or in one of the 7 Starlight Memorial Halls inside the palace pavilions. {1} spots in total|{0}、または宮殿の殿閣7か所の中の${HJ}で、あの子が眠る場所を選んでください。全{1}区画|请在{0}或宫殿殿阁内的7座${HC}中，为宝贝选择安息的位置。共{1}个位|請在{0}或宮殿殿閣內的7座${HT}中，為寶貝選擇安息的位置。共{1}個位
{!0} 또는 명소 건물 7곳 안 별빛 추모관에서 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or in one of the 7 Starlight Memorial Halls inside landmark buildings. {1} spots in total|{0}、または名所の建物7か所の中の${HJ}で、あの子が眠る場所を選んでください。全{1}区画|请在{0}或名胜建筑内的7座${HC}中，为宝贝选择安息的位置。共{1}个位|請在{0}或名勝建築內的7座${HT}中，為寶貝選擇安息的位置。共{1}個位
{!0} 또는 지도 곳곳 명소 건물 7곳 안 별빛 추모관에서 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or in one of the 7 Starlight Memorial Halls inside landmark buildings around the map. {1} spots in total|{0}、または地図のあちこちにある名所の建物7か所の中の${HJ}で、あの子が眠る場所を選んでください。全{1}区画|请在{0}或地图各处名胜建筑内的7座${HC}中，为宝贝选择安息的位置。共{1}个位|請在{0}或地圖各處名勝建築內的7座${HT}中，為寶貝選擇安息的位置。共{1}個位
{!0} 또는 명소 건물 안 별빛 추모관 7곳에서 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or in one of the 7 Starlight Memorial Halls inside landmark buildings. {1} spots in total|{0}、または名所の建物7か所の中の${HJ}で、あの子が眠る場所を選んでください。全{1}区画|请在{0}或名胜建筑内的7座${HC}中，为宝贝选择安息的位置。共{1}个位|請在{0}或名勝建築內的7座${HT}中，為寶貝選擇安息的位置。共{1}個位
정원 사이사이 금빛 대문 7곳 안 실내 추모관에서 아이가 머물 자리를 골라 주세요. 모두 {#0}칸 · 정원 벽 칸은 기존 '자리 등록'에서 골라요. => Choose a place for your little one in the indoor memorial halls behind the 7 golden gates among the gardens. {0} spots in total · Garden wall niches are chosen in 'Reserve Spot' as before.|庭園のあいだにある金色の門7か所の中の屋内追悼館で、あの子の場所を選んでください。全{0}区画・庭園の壁のマスはこれまでどおり「場所を登録」から選びます。|请在花园之间7座金色大门内的室内追思馆中，为宝贝选择位置。共{0}个位 · 花园墙面格位请照旧在「登记位置」中选择。|請在花園之間7座金色大門內的室內追思館中，為寶貝選擇位置。共{0}個位 · 花園牆面格位請照舊在「登記位置」中選擇。
등대 둘레 언덕 · 바닷가 사이사이 금빛 대문 7곳 안 실내 추모관에서 아이가 머물 자리를 골라 주세요. 모두 {#0}칸 · 등대 서가 1,000칸은 기존 '자리 등록'에서 골라요. => Choose a place for your little one in the indoor memorial halls behind the 7 golden gates on the hills and shore around the lighthouse. {0} spots in total · The 1,000 lighthouse shelf spots are chosen in 'Reserve Spot' as before.|灯台のまわりの丘と海辺にある金色の門7か所の中の屋内追悼館で、あの子の場所を選んでください。全{0}区画・灯台の書架1,000区画はこれまでどおり「場所を登録」から選びます。|请在灯塔周围山丘与海边7座金色大门内的室内追思馆中，为宝贝选择位置。共{0}个位 · 灯塔书架的1,000个位请照旧在「登记位置」中选择。|請在燈塔周圍山丘與海邊7座金色大門內的室內追思館中，為寶貝選擇位置。共{0}個位 · 燈塔書架的1,000個位請照舊在「登記位置」中選擇。
{!0} (위에서 보기) => {0} (top view)|{0}(上から見る)|{0}（俯视）|{0}（俯視）
\u2728 {!0} 앞으로 왔어요. => \u2728 You're at {0}.|\u2728 {0}の前に来ました。|\u2728 已来到{0}前。|\u2728 已來到{0}前。
`;

function parseTable(src) {
  const out = {};
  for (const line of src.split('\n')) {
    const at = line.indexOf(' => '); if (at < 0) continue;
    const ko = line.slice(0, at).trim(); if (!ko) continue;
    const p = line.slice(at + 4).split('|').map((s) => s.trim());
    out[ko] = [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[2] || p[0], p[0], p[0], p[0], p[0]];
  }
  return out;
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// "{!0} 별빛 추모관" → [정규식, (m, i, T) => 번역] (starlight-palace-i18n.js 의 규칙 형식과 같음, 숫자는 1.234 · 1 234 표기도 받음)
// 이름 자리는 글자 · 숫자로 시작해야 함: '✨ 천수각 …' 처럼 앞 이모지가 이름에 섞이지 않고, 번역기가 이모지를 뗀 뒤 다시 찾음
function rule(ko, outLine) {
  const kinds = []; let src = '';
  for (const part of ko.split(/(\{[@#!]?\d\})/)) {
    const m = part.match(/^\{([@#!]?)(\d)\}$/);
    if (m) { kinds.push([m[1], +m[2]]); src += m[1] === '#' ? '(\\d[\\d.,\\u00a0\\u202f]*)' : '([\\p{L}\\p{N}].*?)'; } else src += esc(part);
  }
  const p = outLine.split('|').map((s) => s.trim()), outs = [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[2] || p[0]];
  return [new RegExp('^' + src + '$', 'u'), (m, i, T) => {
    const g = {};
    for (let j = 0; j < kinds.length; j++) {
      const [k, d] = kinds[j], v = m[j + 1];
      if (k === '@' || k === '#') { g[d] = v; continue; }
      const r = T ? T(v) : null;
      if (r == null && k === '!' && HANGUL.test(v)) return null;
      g[d] = r ?? v;
    }
    return (outs[i] ?? outs[0]).replace(/\{(\d)\}/g, (_, d) => g[d] ?? '');
  }];
}

export const HALLS_KO_MAP = parseTable(TABLE);
export const HALLS_RULES = RULES.split('\n').filter((l) => l.includes(' => ')).map((l) => { const at = l.indexOf(' => '); return rule(l.slice(0, at).trim(), l.slice(at + 4)); });
