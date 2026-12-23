/**
 * PetStarway · 2026-12-22 해외 출시 번역 보강 (영어 · 일본어 점검 고칠 목록 A1~A8 · B5 · B9)
 * - 별빛 추모관 7곳(모든 테마 공용) 문구 · 추모관 이름 · 데스크 머리 안내문 · 미니맵 · 궁궐 데스크 · 미국 장소 이름
 * 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi] · 칸을 4개만 적으면 es · fr · de · vi 는 영어로 나옴 (2026-12-22 기억의 정원 줄은 8칸 모두, 원어민 감수 전)
 * 표: "한국어 => en|ja|zh-CN|zh-TW" · 규칙: {0} = 번역해서 넣음, {!0} = 번역 못 하면 이 규칙을 건너뜀, {@0} = 그대로, {#0} = 숫자
 * 앞 이모지는 번역기가 떼고 찾으므로 표에는 이모지 뺀 글만 적음
 * '별빛 추모관' 일본어 이름(星明かりの追悼館)은 대표 결정 전 제안이라 HJ 한 곳만 바꾸면 됨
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
펜타곤 봉안당 => Pentagon Columbarium|ペンタゴン納骨堂|五角大楼灵骨堂|五角大廈靈骨堂|el Columbario del Pentágono|le Columbarium du Pentagone|Pentagon-Kolumbarium|Nhà lưu tro Lầu Năm Góc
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
기억의 정원 => Memory Garden|記憶の庭|记忆花园|記憶花園|Jardín del recuerdo|Jardin du souvenir|Garten der Erinnerung|Vườn ký ức
기억의 정원 바로 가기 => Go to a Memory Garden|記憶の庭へ移動|前往记忆花园|前往記憶花園|Ir a un Jardín del recuerdo|Aller à un Jardin du souvenir|Zu einem Garten der Erinnerung|Đi tới Vườn ký ức
기억의 정원 안내데스크 => Memory Garden Info Desk|記憶の庭 案内デスク|记忆花园服务台|記憶花園服務台|Información del Jardín del recuerdo|Accueil du Jardin du souvenir|Info-Schalter Garten der Erinnerung|Quầy thông tin Vườn ký ức
① 기억의 정원 => ① Memory Garden|① 記憶の庭|① 记忆花园|① 記憶花園|① Jardín del recuerdo|① Jardin du souvenir|① Garten der Erinnerung|① Vườn ký ức
② 묶음 => ② Group|② 灯りの組|② 灯组|② 燈組|② Grupo|② Groupe|② Gruppe|② Nhóm
③ 등불 => ③ Lantern|③ 灯り|③ 灯火|③ 燈火|③ Farol|③ Lanterne|③ Laterne|③ Đèn
지도 곳곳 등불 정원 · 숫자 아래 = 빈자리 => Lantern gardens around the map · number below = free spots|地図のあちこちの灯りの庭・数字の下＝空き|散布地图各处的灯火花园 · 数字下方 = 空位|散布地圖各處的燈火花園 · 數字下方 = 空位|Jardines de faroles por todo el mapa · número de abajo = libres|Jardins de lanternes sur toute la carte · chiffre du bas = places libres|Laternengärten überall auf der Karte · Zahl unten = frei|Vườn đèn khắp bản đồ · số bên dưới = chỗ trống
한 묶음 = 등불 60개 · 1번 = 앞줄 왼쪽 => One group = 60 lanterns · No. 1 = front row, left|1組＝灯り60個・1番＝前列の左|一组 = 60盏灯 · 1号 = 前排左侧|一組 = 60盞燈 · 1號 = 前排左側|Un grupo = 60 faroles · N.º 1 = fila delantera, izquierda|Un groupe = 60 lanternes · N° 1 = premier rang, à gauche|Eine Gruppe = 60 Laternen · Nr. 1 = vordere Reihe, links|Một nhóm = 60 đèn · Số 1 = hàng trước, bên trái
정원 전체 보기 => View the whole garden|庭全体を見る|查看整个花园|查看整個花園|Ver todo el jardín|Voir tout le jardin|Ganzen Garten ansehen|Xem toàn bộ khu vườn
고른 묶음 앞에서 보기 => View from the chosen group|選んだ組の前から見る|在所选灯组前查看|在所選燈組前查看|Ver desde el grupo elegido|Voir depuis le groupe choisi|Von der gewählten Gruppe aus ansehen|Xem từ trước nhóm đã chọn
등불을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요. => Tap a lantern and the camera will take you to that spot.|灯りを押すと、カメラがその場所の前へ移動してお見せします。|点击灯火，镜头会移到该位置前为你展示。|點擊燈火，鏡頭會移到該位置前為你展示。|Toca un farol y la cámara te llevará a ese lugar.|Touchez une lanterne et la caméra vous y emmène.|Tippe auf eine Laterne, dann fährt die Kamera dorthin.|Chạm vào một chiếc đèn, máy quay sẽ đưa bạn tới chỗ đó.
고른 등불 앞으로 순간이동했어요. 금빛 고리가 그 자리예요. => Teleported to the lantern you chose. The golden ring marks the spot.|選んだ灯りの前へ瞬間移動しました。金色の輪がその場所です。|已瞬间移动到所选灯火前。金色光环就是那个位置。|已瞬間移動到所選燈火前。金色光環就是那個位置。|Te has teletransportado al farol elegido. El anillo dorado marca el lugar.|Vous voilà devant la lanterne choisie. L'anneau doré indique la place.|Du bist zur gewählten Laterne teleportiert. Der goldene Ring markiert den Platz.|Đã dịch chuyển tới chiếc đèn bạn chọn. Vòng vàng là vị trí đó.
등불 정원 · 누르면 그 앞으로 => Lantern garden · tap to go there|灯りの庭・押すとその前へ|灯火花园 · 点击前往|燈火花園 · 點擊前往|Jardín de faroles · toca para ir|Jardin de lanternes · touchez pour y aller|Laternengarten · tippen zum Hingehen|Vườn đèn · chạm để tới đó
빈 자리 => Available|空き|空位|空位|Libre|Libre|Frei|Còn trống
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
{!0} 기억의 정원 => {0} Memory Garden|{0} 記憶の庭|{0}记忆花园|{0}記憶花園|Jardín del recuerdo {0}|Jardin du souvenir {0}|Garten der Erinnerung {0}|Vườn ký ức {0}
{!0} 기억의 정원 · {#1}번 묶음 · {#2}번 등불 => {0} Memory Garden · Group {1} · Lantern {2}|{0} 記憶の庭・{1}番の組・{2}番の灯り|{0}记忆花园 · 第{1}组 · {2}号灯|{0}記憶花園 · 第{1}組 · {2}號燈|Jardín del recuerdo {0} · Grupo {1} · Farol {2}|Jardin du souvenir {0} · Groupe {1} · Lanterne {2}|Garten der Erinnerung {0} · Gruppe {1} · Laterne {2}|Vườn ký ức {0} · Nhóm {1} · Đèn {2}
{!0} ({@1}) · 빈 자리 => {0} ({1}) · Available|{0}({1})・空き|{0}（{1}）· 空位|{0}（{1}）· 空位|{0} ({1}) · Libre|{0} ({1}) · Libre|{0} ({1}) · Frei|{0} ({1}) · Còn trống
{!0} 기억의 정원이에요. 등불을 누르면 아이 자리를 볼 수 있어요. => This is {0} Memory Garden. Tap a lantern to see your little one's place.|{0} 記憶の庭です。灯りを押すと、あの子の場所を見られます。|这里是{0}记忆花园。点击灯火即可查看宝贝的位置。|這裡是{0}記憶花園。點擊燈火即可查看寶貝的位置。|Este es el Jardín del recuerdo {0}. Toca un farol para ver el lugar de tu pequeño.|Voici le Jardin du souvenir {0}. Touchez une lanterne pour voir la place de votre compagnon.|Das ist der Garten der Erinnerung {0}. Tippe auf eine Laterne, um den Platz deines Lieblings zu sehen.|Đây là Vườn ký ức {0}. Chạm vào đèn để xem chỗ của bé.
가까운 곳에 {!0} 기억의 정원이 있어요. 아이 자리를 마련해 보세요. => {0} Memory Garden is nearby. Find a place for your little one.|近くに{0} 記憶の庭があります。あの子の場所を用意してみませんか。|附近有{0}记忆花园。为宝贝安排一个位置吧。|附近有{0}記憶花園。為寶貝安排一個位置吧。|El Jardín del recuerdo {0} está cerca. Busca un lugar para tu pequeño.|Le Jardin du souvenir {0} est tout près. Trouvez une place pour votre compagnon.|Der Garten der Erinnerung {0} ist in der Nähe. Finde einen Platz für deinen Liebling.|Vườn ký ức {0} ở gần đây. Hãy chọn một chỗ cho bé.
가까운 {!0} 기억의 정원에도 들러 아이 자리를 마련해 보세요. => Stop by the nearby {0} Memory Garden and find a place for your little one.|近くの{0} 記憶の庭にも立ち寄って、あの子の場所を用意してみませんか。|也顺路去附近的{0}记忆花园，为宝贝安排一个位置吧。|也順路去附近的{0}記憶花園，為寶貝安排一個位置吧。|Pasa también por el Jardín del recuerdo {0} y busca un lugar para tu pequeño.|Passez aussi par le Jardin du souvenir {0} pour trouver une place à votre compagnon.|Schau auch beim Garten der Erinnerung {0} vorbei und finde einen Platz für deinen Liebling.|Hãy ghé Vườn ký ức {0} gần đó và chọn một chỗ cho bé.
기억의 정원 {#0}곳 => {0} Memory Gardens|記憶の庭 {0}か所|记忆花园 {0}处|記憶花園 {0}處|{0} Jardines del recuerdo|{0} Jardins du souvenir|{0} Gärten der Erinnerung|{0} Vườn ký ức
기억의 정원 {#0}곳 ({#1}칸) => {0} Memory Gardens ({1} spots)|記憶の庭 {0}か所({1}区画)|记忆花园 {0}处（{1}个位）|記憶花園 {0}處（{1}個位）|{0} Jardines del recuerdo ({1} lugares)|{0} Jardins du souvenir ({1} places)|{0} Gärten der Erinnerung ({1} Plätze)|{0} Vườn ký ức ({1} chỗ)
{#0}칸 · 지도 곳곳 등불 => {0} spots · lanterns around the map|{0}区画・地図のあちこちの灯り|{0}个位 · 散布地图各处的灯火|{0}個位 · 散布地圖各處的燈火|{0} lugares · faroles por todo el mapa|{0} places · lanternes sur toute la carte|{0} Plätze · Laternen überall auf der Karte|{0} chỗ · đèn khắp bản đồ
빈자리 {#0} => {0} free|空き {0}|空位 {0}|空位 {0}|{0} libres|{0} libres|{0} frei|{0} trống
{!0} 기억의 정원 · 묶음 {#1}개 => {0} Memory Garden · {1} groups|{0} 記憶の庭・{1}組|{0}记忆花园 · {1}组|{0}記憶花園 · {1}組|Jardín del recuerdo {0} · {1} grupos|Jardin du souvenir {0} · {1} groupes|Garten der Erinnerung {0} · {1} Gruppen|Vườn ký ức {0} · {1} nhóm
{#0}번 묶음 => Group {0}|{0}番の組|第{0}组|第{0}組|Grupo {0}|Groupe {0}|Gruppe {0}|Nhóm {0}
{#0}번 등불 => Lantern {0}|{0}番の灯り|{0}号灯|{0}號燈|Farol {0}|Lanterne {0}|Laterne {0}|Đèn {0}
{#0}단 {#1} => Row {0} · {1}|{0}段 {1}|第{0}层 {1}|第{0}層 {1}|Fila {0} · {1}|Rangée {0} · {1}|Reihe {0} · {1}|Hàng {0} · {1}
{#0}열 {#1}단 => Col. {0} · Row {1}|{0}列 {1}段|第{0}列 第{1}层|第{0}列 第{1}層|Col. {0} · Fila {1}|Col. {0} · Rangée {1}|Sp. {0} · Reihe {1}|Cột {0} · Hàng {1}
{#0}번 등불 · 내 자리 => Lantern {0} · My spot|{0}番の灯り・自分の場所|{0}号灯 · 我的位置|{0}號燈 · 我的位置|Farol {0} · Mi lugar|Lanterne {0} · Ma place|Laterne {0} · Mein Platz|Đèn {0} · Chỗ của tôi
{#0}번 등불 · 판매됨 => Lantern {0} · Taken|{0}番の灯り・登録済み|{0}号灯 · 已登记|{0}號燈 · 已登記|Farol {0} · Ocupado|Lanterne {0} · Occupée|Laterne {0} · Vergeben|Đèn {0} · Đã có chủ
{#0}번 등불 · 빈자리 => Lantern {0} · Available|{0}番の灯り・空き|{0}号灯 · 空位|{0}號燈 · 空位|Farol {0} · Libre|Lanterne {0} · Libre|Laterne {0} · Frei|Đèn {0} · Còn trống
{@0} · 내 자리 => {0} · My spot|{0}・自分の場所|{0} · 我的位置|{0} · 我的位置|{0} · Mi lugar|{0} · Ma place|{0} · Mein Platz|{0} · Chỗ của tôi
{@0} · 판매됨 => {0} · Taken|{0}・登録済み|{0} · 已登记|{0} · 已登記|{0} · Ocupado|{0} · Occupée|{0} · Vergeben|{0} · Đã có chủ
{@0} · 빈자리 => {0} · Available|{0}・空き|{0} · 空位|{0} · 空位|{0} · Libre|{0} · Libre|{0} · Frei|{0} · Còn trống
{!0}에서 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0}. {1} spots in total|{0}で、あの子の居場所を選んでください。全{1}区画|请在{0}为宝贝选择一个位置。共{1}个位|請在{0}為寶貝選擇一個位置。共{1}個位|Elige un lugar para tu pequeño en {0}. {1} lugares en total|Choisissez une place pour votre petit compagnon dans {0}. {1} places au total|Wählen Sie im {0} einen Platz für Ihren Liebling. Insgesamt {1} Plätze|Hãy chọn chỗ cho bé tại {0}. Tổng cộng {1} chỗ
{!0} 또는 궁궐 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or among the lanterns of the 7 Memory Gardens around the palace. {1} spots in total|{0}、または宮殿のあちこちにある記憶の庭7か所の灯りの中から、あの子の場所を選んでください。全{1}区画|请在{0}或宫殿各处7座记忆花园的灯火中，为宝贝选择位置。共{1}个位|請在{0}或宮殿各處7座記憶花園的燈火中，為寶貝選擇位置。共{1}個位|Elige un lugar para tu pequeño en {0} o entre los faroles de los 7 Jardines del recuerdo del palacio. {1} lugares en total|Choisissez une place pour votre compagnon dans {0} ou parmi les lanternes des 7 Jardins du souvenir du palais. {1} places au total|Wähle einen Platz für deinen Liebling in {0} oder zwischen den Laternen der 7 Gärten der Erinnerung im Palast. Insgesamt {1} Plätze|Hãy chọn chỗ cho bé ở {0} hoặc giữa những chiếc đèn của 7 Vườn ký ức quanh cung điện. Tổng cộng {1} chỗ
{!0} 또는 지도 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요. 모두 {#1}칸 => Choose a place for your little one in the {0} or among the lanterns of the 7 Memory Gardens around the map. {1} spots in total|{0}、または地図のあちこちにある記憶の庭7か所の灯りの中から、あの子の場所を選んでください。全{1}区画|请在{0}或地图各处7座记忆花园的灯火中，为宝贝选择位置。共{1}个位|請在{0}或地圖各處7座記憶花園的燈火中，為寶貝選擇位置。共{1}個位|Elige un lugar para tu pequeño en {0} o entre los faroles de los 7 Jardines del recuerdo del mapa. {1} lugares en total|Choisissez une place pour votre compagnon dans {0} ou parmi les lanternes des 7 Jardins du souvenir de la carte. {1} places au total|Wähle einen Platz für deinen Liebling in {0} oder zwischen den Laternen der 7 Gärten der Erinnerung auf der Karte. Insgesamt {1} Plätze|Hãy chọn chỗ cho bé ở {0} hoặc giữa những chiếc đèn của 7 Vườn ký ức khắp bản đồ. Tổng cộng {1} chỗ
정원 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요. 모두 {#0}칸 · 정원 벽 칸은 기존 '자리 등록'에서 골라요. => Choose a place for your little one among the lanterns of the 7 Memory Gardens around the garden. {0} spots in total · Garden wall niches are chosen in 'Reserve Spot' as before.|庭園のあちこちにある記憶の庭7か所の灯りの中から、あの子の場所を選んでください。全{0}区画・庭園の壁のマスはこれまでどおり「場所を登録」から選びます。|请在花园各处7座记忆花园的灯火中，为宝贝选择位置。共{0}个位 · 花园墙面格位请照旧在「登记位置」中选择。|請在花園各處7座記憶花園的燈火中，為寶貝選擇位置。共{0}個位 · 花園牆面格位請照舊在「登記位置」中選擇。|Elige un lugar para tu pequeño entre los faroles de los 7 Jardines del recuerdo del jardín. {0} lugares en total · Los nichos del muro del jardín se eligen en 'Reservar lugar' como antes.|Choisissez une place pour votre compagnon parmi les lanternes des 7 Jardins du souvenir du jardin. {0} places au total · Les niches du mur se choisissent comme avant dans « Réserver une place ».|Wähle einen Platz für deinen Liebling zwischen den Laternen der 7 Gärten der Erinnerung im Garten. Insgesamt {0} Plätze · Nischen in der Gartenmauer wählst du wie bisher unter „Platz reservieren“.|Hãy chọn chỗ cho bé giữa những chiếc đèn của 7 Vườn ký ức trong khu vườn. Tổng cộng {0} chỗ · Ô trên tường vườn vẫn chọn ở mục 'Đặt chỗ' như trước.
등대 둘레 언덕 · 바닷가 곳곳 기억의 정원 7곳의 등불 가운데 아이가 머물 자리를 골라 주세요. 모두 {#0}칸 · 등대 서가 1,000칸은 기존 '자리 등록'에서 골라요. => Choose a place for your little one among the lanterns of the 7 Memory Gardens on the hills and shore around the lighthouse. {0} spots in total · The 1,000 lighthouse shelf spots are chosen in 'Reserve Spot' as before.|灯台のまわりの丘と海辺にある記憶の庭7か所の灯りの中から、あの子の場所を選んでください。全{0}区画・灯台の書架1,000区画はこれまでどおり「場所を登録」から選びます。|请在灯塔周围山丘与海边7座记忆花园的灯火中，为宝贝选择位置。共{0}个位 · 灯塔书架的1,000个位请照旧在「登记位置」中选择。|請在燈塔周圍山丘與海邊7座記憶花園的燈火中，為寶貝選擇位置。共{0}個位 · 燈塔書架的1,000個位請照舊在「登記位置」中選擇。|Elige un lugar para tu pequeño entre los faroles de los 7 Jardines del recuerdo en las colinas y la costa del faro. {0} lugares en total · Los 1.000 lugares de la estantería del faro se eligen en 'Reservar lugar' como antes.|Choisissez une place pour votre compagnon parmi les lanternes des 7 Jardins du souvenir sur les collines et le rivage du phare. {0} places au total · Les 1 000 places des étagères du phare se choisissent comme avant dans « Réserver une place ».|Wähle einen Platz für deinen Liebling zwischen den Laternen der 7 Gärten der Erinnerung auf den Hügeln und am Ufer rund um den Leuchtturm. Insgesamt {0} Plätze · Die 1.000 Regalplätze im Leuchtturm wählst du wie bisher unter „Platz reservieren“.|Hãy chọn chỗ cho bé giữa những chiếc đèn của 7 Vườn ký ức trên đồi và bờ biển quanh ngọn hải đăng. Tổng cộng {0} chỗ · 1.000 chỗ trên kệ hải đăng vẫn chọn ở mục 'Đặt chỗ' như trước.
\u2728 {!0} 앞으로 왔어요. => \u2728 You're at {0}.|\u2728 {0}の前に来ました。|\u2728 已来到{0}前。|\u2728 已來到{0}前。
`;

function parseTable(src) {
  const out = {};
  for (const line of src.split('\n')) {
    const at = line.indexOf(' => '); if (at < 0) continue;
    const ko = line.slice(0, at).trim(); if (!ko) continue;
    const p = line.slice(at + 4).split('|').map((s) => s.trim());
    out[ko] = [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[2] || p[0], p[4] || p[0], p[5] || p[0], p[6] || p[0], p[7] || p[0]];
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
  const p = outLine.split('|').map((s) => s.trim()), outs = [p[0], p[1] || p[0], p[2] || p[0], p[3] || p[2] || p[0], p[4] || p[0], p[5] || p[0], p[6] || p[0], p[7] || p[0]];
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
