/**
 * PetStarway · 2026-12-10 번역 보강
 * - 테마5(만리장성 · 별빛 망루 봉안당) 엘리베이터 · 로딩창 · 텔레포트 · 안내데스크 문구
 * - 테마3·4 안내데스크 패널 문구 (그동안 번역 표에 빠져 있던 것)
 * 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi]
 * 표 형식: "한국어 => en|ja|zh-CN|zh-TW|es|fr|de|vi"
 */
const TABLE = String.raw`
🏯 테마5 · 중국 명소 성곽 => 🏯 Theme 5 · China Landmarks Fortress|🏯 テーマ5・中国名所の城郭|🏯 主题5 · 中国名胜城郭|🏯 主題5 · 中國名勝城郭|🏯 Tema 5 · Fortaleza de lugares de China|🏯 Thème 5 · Citadelle des sites de Chine|🏯 Thema 5 · Festung der China-Wahrzeichen|🏯 Chủ đề 5 · Thành quách danh thắng Trung Hoa
만리장성이 둘러싼 성곽 안에 천안문 · 자금성 · 천단 · 병마용 · 이화원 · 계림 · 와이탄을 모았어요. 자금성 정전 안 별빛 봉안당에 추모 자리가 있어요. => Inside a fortress ringed by the Great Wall: Tiananmen, the Forbidden City, the Temple of Heaven, the Terracotta Army, the Summer Palace, Guilin and the Bund. Memorial spots are in the Starlight Columbarium inside the Forbidden City hall.|万里の長城に囲まれた城郭に、天安門・紫禁城・天壇・兵馬俑・頤和園・桂林・外灘を集めました。紫禁城の正殿にある星明かりの納骨堂に追悼の場所があります。|在万里长城环绕的城郭内汇集了天安门、紫禁城、天坛、兵马俑、颐和园、桂林和外滩。紫禁城正殿内的星光灵骨堂设有纪念位置。|在萬里長城環繞的城郭內匯集了天安門、紫禁城、天壇、兵馬俑、頤和園、桂林和外灘。紫禁城正殿內的星光靈骨堂設有紀念位置。|Dentro de una fortaleza rodeada por la Gran Muralla: Tiananmén, la Ciudad Prohibida, el Templo del Cielo, los Guerreros de terracota, el Palacio de Verano, Guilin y el Bund. Los lugares conmemorativos están en el Columbario Estelar del gran salón.|Dans une citadelle entourée par la Grande Muraille : Tian’anmen, la Cité interdite, le Temple du Ciel, l’Armée de terre cuite, le Palais d’Été, Guilin et le Bund. Les places du souvenir sont dans le Columbarium étoilé de la grande salle.|In einer von der Großen Mauer umgebenen Festung: Tiananmen, Verbotene Stadt, Himmelstempel, Terrakotta-Armee, Sommerpalast, Guilin und der Bund. Die Gedenkplätze liegen im Sternenlicht-Kolumbarium der Palasthalle.|Trong thành quách bao quanh bởi Vạn Lý Trường Thành: Thiên An Môn, Tử Cấm Thành, Thiên Đàn, đội quân đất nung, Di Hòa Viên, Quế Lâm và Bến Thượng Hải. Chỗ tưởng niệm nằm trong Nhà lưu tro Ánh sao ở chính điện.
🏯 5층 · 중국 명소 성곽 => 🏯 5F · China Landmarks Fortress|🏯 5階・中国名所の城郭|🏯 5层 · 中国名胜城郭|🏯 5樓 · 中國名勝城郭|🏯 P5 · Fortaleza de lugares de China|🏯 5e · Citadelle des sites de Chine|🏯 5. OG · Festung der China-Wahrzeichen|🏯 Tầng 5 · Thành quách danh thắng Trung Hoa
🏯 지금 테마5 · 중국 명소 성곽에 있어요. => 🏯 You are in Theme 5 · China Landmarks Fortress now.|🏯 いまテーマ5・中国名所の城郭にいます。|🏯 您现在在主题5 · 中国名胜城郭。|🏯 您現在在主題5 · 中國名勝城郭。|🏯 Ya estás en el tema 5 · Fortaleza de lugares de China.|🏯 Vous êtes déjà au thème 5 · Citadelle des sites de Chine.|🏯 Du bist jetzt in Thema 5 · Festung der China-Wahrzeichen.|🏯 Bạn đang ở chủ đề 5 · Thành quách danh thắng Trung Hoa.
🏯 5층 · 천안문 광장으로 이동했어요. => 🏯 Moved to 5F · Tiananmen Square.|🏯 5階・天安門広場に移動しました。|🏯 已来到5层 · 天安门广场。|🏯 已來到5樓 · 天安門廣場。|🏯 Has llegado a P5 · Plaza de Tiananmén.|🏯 Vous êtes au 5e · Place Tian’anmen.|🏯 Du bist im 5. OG · Platz des Himmlischen Friedens.|🏯 Đã đến Tầng 5 · Quảng trường Thiên An Môn.
중국 명소 성곽 · 자금성 별빛 봉안당 => China Landmarks Fortress · Forbidden City Starlight Columbarium|中国名所の城郭・紫禁城 星明かりの納骨堂|中国名胜城郭 · 紫禁城星光灵骨堂|中國名勝城郭 · 紫禁城星光靈骨堂|Fortaleza de lugares de China · Columbario Estelar|Citadelle des sites de Chine · Columbarium étoilé|Festung der China-Wahrzeichen · Sternenlicht-Kolumbarium|Thành quách danh thắng · Nhà lưu tro Ánh sao Tử Cấm Thành
중국 명소 성곽을 불러오는 중입니다… => Loading the China Landmarks Fortress…|中国名所の城郭を読み込んでいます…|正在加载中国名胜城郭…|正在載入中國名勝城郭…|Cargando la Fortaleza de lugares de China…|Chargement de la Citadelle des sites de Chine…|Festung der China-Wahrzeichen wird geladen…|Đang tải Thành quách danh thắng Trung Hoa…
준비 완료! 중국 명소 성곽으로 들어갑니다 => Ready! Entering the China Landmarks Fortress|準備完了!中国名所の城郭に入ります|准备完毕！进入中国名胜城郭|準備完畢！進入中國名勝城郭|¡Listo! Entrando a la Fortaleza de lugares de China|Prêt ! Entrée dans la Citadelle des sites de Chine|Fertig! Wir betreten die Festung der China-Wahrzeichen|Sẵn sàng! Đang vào Thành quách danh thắng Trung Hoa
성곽 안 명소에 등불을 밝히고 있습니다 => Lighting lanterns across the landmarks|城郭の名所に灯りをともしています|正在为城郭内的名胜点亮灯笼|正在為城郭內的名勝點亮燈籠|Encendiendo faroles en los lugares de la fortaleza|Nous allumons les lanternes sur les sites|Laternen an den Wahrzeichen werden entzündet|Đang thắp đèn lồng khắp các danh thắng
천안문 광장 => Tiananmen Square|天安門広場|天安门广场|天安門廣場|Plaza de Tiananmén|Place Tian’anmen|Platz des Himmlischen Friedens|Quảng trường Thiên An Môn
🌕 소주 원림 별빛 회랑 => 🌕 Suzhou Garden Starlight Galleries|🌕 蘇州庭園 星明かりの回廊|🌕 苏州园林星光回廊|🌕 蘇州園林星光迴廊|🌕 Galerías Estelares del Jardín de Suzhou|🌕 Galeries étoilées du jardin de Suzhou|🌕 Sternenlicht-Galerien im Suzhou-Garten|🌕 Hành lang Ánh sao vườn Tô Châu
소주 원림 별빛 회랑 => Suzhou Garden Starlight Galleries|蘇州庭園 星明かりの回廊|苏州园林星光回廊|蘇州園林星光迴廊|Galerías Estelares del Jardín de Suzhou|Galeries étoilées du jardin de Suzhou|Sternenlicht-Galerien im Suzhou-Garten|Hành lang Ánh sao vườn Tô Châu
안내데스크 => Info Desk|案内デスク|服务台|服務台|Información|Accueil|Info-Schalter|Quầy thông tin
추억 공방 => Memory Workshop|思い出工房|回忆工坊|回憶工坊|Taller de recuerdos|Atelier souvenirs|Erinnerungswerkstatt|Xưởng kỷ niệm
천안문 => Tiananmen Gate|天安門|天安门|天安門|Puerta de Tiananmén|Porte Tian’anmen|Tor des Himmlischen Friedens|Thiên An Môn
자금성 => Forbidden City|紫禁城|紫禁城|紫禁城|Ciudad Prohibida|Cité interdite|Verbotene Stadt|Tử Cấm Thành
자금성 봉안당 앞 => In front of the Forbidden City Columbarium|紫禁城 納骨堂の前|紫禁城灵骨堂前|紫禁城靈骨堂前|Frente al Columbario de la Ciudad Prohibida|Devant le Columbarium de la Cité interdite|Vor dem Kolumbarium der Verbotenen Stadt|Trước Nhà lưu tro Tử Cấm Thành
자금성 봉안당 (실내) => Forbidden City Columbarium (indoor)|紫禁城 納骨堂(屋内)|紫禁城灵骨堂（室内）|紫禁城靈骨堂（室內）|Columbario de la Ciudad Prohibida (interior)|Columbarium de la Cité interdite (intérieur)|Kolumbarium der Verbotenen Stadt (innen)|Nhà lưu tro Tử Cấm Thành (trong nhà)
자금성 별빛 봉안당 => Forbidden City Starlight Columbarium|紫禁城 星明かりの納骨堂|紫禁城星光灵骨堂|紫禁城星光靈骨堂|Columbario Estelar de la Ciudad Prohibida|Columbarium étoilé de la Cité interdite|Sternenlicht-Kolumbarium der Verbotenen Stadt|Nhà lưu tro Ánh sao Tử Cấm Thành
천단 기년전 => Temple of Heaven|天壇 祈年殿|天坛祈年殿|天壇祈年殿|Templo del Cielo|Temple du Ciel|Himmelstempel|Thiên Đàn
병마용 => Terracotta Army|兵馬俑|兵马俑|兵馬俑|Guerreros de terracota|Armée de terre cuite|Terrakotta-Armee|Đội quân đất nung
이화원 => Summer Palace|頤和園|颐和园|頤和園|Palacio de Verano|Palais d’Été|Sommerpalast|Di Hòa Viên
계림 · 장가계 => Guilin · Zhangjiajie|桂林・張家界|桂林 · 张家界|桂林 · 張家界|Guilin · Zhangjiajie|Guilin · Zhangjiajie|Guilin · Zhangjiajie|Quế Lâm · Trương Gia Giới
와이탄 · 동방명주 => The Bund · Pearl Tower|外灘・東方明珠|外滩 · 东方明珠|外灘 · 東方明珠|El Bund · Torre Perla|Le Bund · Tour de la Perle|Bund · Perlenturm|Bến Thượng Hải · Tháp Minh Châu
와이탄 강변 => The Bund riverside|外灘の川辺|外滩江边|外灘江邊|Ribera del Bund|Quais du Bund|Bund-Ufer|Bờ sông Bến Thượng Hải
중국 명소 성곽 => China Landmarks Fortress|中国名所の城郭|中国名胜城郭|中國名勝城郭|Fortaleza de lugares de China|Citadelle des sites de Chine|Festung der China-Wahrzeichen|Thành quách danh thắng Trung Hoa
💁 중국 명소 성곽 안내데스크 => 💁 China Landmarks Info Desk|💁 中国名所の城郭 案内デスク|💁 中国名胜城郭服务台|💁 中國名勝城郭服務台|💁 Información de la fortaleza|💁 Accueil de la citadelle|💁 Info-Schalter der Festung|💁 Quầy thông tin thành quách
🏯 테마5 · 만리장성 별빛 망루 => 🏯 Theme 5 · Great Wall Starlight Watchtower|🏯 テーマ5・万里の長城 星明かりの望楼|🏯 主题5 · 万里长城星光望楼|🏯 主題5 · 萬里長城星光望樓|🏯 Tema 5 · Atalaya Estelar de la Gran Muralla|🏯 Thème 5 · Tour étoilée de la Grande Muraille|🏯 Thema 5 · Sternenlicht-Wachturm der Chinesischen Mauer|🏯 Chủ đề 5 · Vọng lâu Ánh sao Vạn Lý Trường Thành
노을 진 산 능선을 따라 굽이치는 만리장성, 꼭대기 망루 요새 안 봉안당에 추모 자리가 있어요. 관문 광장에서 안내데스크와 추억 공방도 만나요. => The Great Wall winds along sunset ridgelines, with memorial spots in the columbarium inside the hilltop watchtower fortress. Visit the info desk and memory workshop at the gate plaza.|夕焼けの尾根に沿ってうねる万里の長城。頂上の望楼の砦の納骨堂に追悼の場所があります。関門広場では案内デスクと思い出工房にも出会えます。|万里长城沿着晚霞中的山脊蜿蜒，山顶望楼要塞内的灵骨堂设有纪念位置。在关门广场还能找到服务台和回忆工坊。|萬里長城沿著晚霞中的山脊蜿蜒，山頂望樓要塞內的靈骨堂設有紀念位置。在關門廣場還能找到服務台和回憶工坊。|La Gran Muralla serpentea por crestas al atardecer, con lugares conmemorativos en el columbario de la fortaleza de la cima. En la plaza de la puerta encontrarás información y el taller de recuerdos.|La Grande Muraille serpente sur les crêtes au couchant ; les places du souvenir se trouvent dans le columbarium de la forteresse au sommet. L’accueil et l’atelier souvenirs vous attendent sur la place de la porte.|Die Chinesische Mauer windet sich über Bergkämme im Abendrot; Gedenkplätze liegen im Kolumbarium der Wachturmfestung auf dem Gipfel. Am Torplatz findest du Info-Schalter und Erinnerungswerkstatt.|Vạn Lý Trường Thành uốn lượn theo sườn núi hoàng hôn, chỗ tưởng niệm nằm trong nhà lưu tro của pháo đài vọng lâu trên đỉnh. Quầy thông tin và xưởng kỷ niệm ở quảng trường cổng thành.
테마5로 이동 → => Go to Theme 5 →|テーマ5へ移動 →|前往主题5 →|前往主題5 →|Ir al tema 5 →|Aller au thème 5 →|Zu Thema 5 →|Đến chủ đề 5 →
5F · 테마5 => 5F · Theme 5|5F · テーマ5|5F · 主题5|5F · 主題5|5F · Tema 5|5F · Thème 5|5F · Thema 5|5F · Chủ đề 5
6F · 노을 언덕 => 6F · Sunset Hill|6F · 夕焼けの丘|6F · 晚霞山丘|6F · 晚霞山丘|6F · Colina del atardecer|6F · Colline du couchant|6F · Abendhügel|6F · Đồi hoàng hôn
🌅 6층 · 노을 언덕 => 🌅 6F · Sunset Hill|🌅 6階・夕焼けの丘|🌅 6层 · 晚霞山丘|🌅 6樓 · 晚霞山丘|🌅 P6 · Colina del atardecer|🌅 6e · Colline du couchant|🌅 6. OG · Abendhügel|🌅 Tầng 6 · Đồi hoàng hôn
🏯 5층 · 만리장성 => 🏯 5F · Great Wall|🏯 5階・万里の長城|🏯 5层 · 万里长城|🏯 5樓 · 萬里長城|🏯 P5 · Gran Muralla|🏯 5e · Grande Muraille|🏯 5. OG · Chinesische Mauer|🏯 Tầng 5 · Vạn Lý Trường Thành
🏯 지금 테마5 · 만리장성에 있어요. => 🏯 You are in Theme 5 · Great Wall now.|🏯 いまテーマ5・万里の長城にいます。|🏯 您现在在主题5 · 万里长城。|🏯 您現在在主題5 · 萬里長城。|🏯 Ya estás en el tema 5 · Gran Muralla.|🏯 Vous êtes déjà au thème 5 · Grande Muraille.|🏯 Du bist jetzt in Thema 5 · Chinesische Mauer.|🏯 Bạn đang ở chủ đề 5 · Vạn Lý Trường Thành.
🏯 5층 · 만리장성 관문 광장으로 이동했어요. => 🏯 Moved to 5F · Great Wall Gate Plaza.|🏯 5階・万里の長城 関門広場に移動しました。|🏯 已来到5层 · 万里长城关门广场。|🏯 已來到5樓 · 萬里長城關門廣場。|🏯 Has llegado a P5 · Plaza de la Puerta de la Gran Muralla.|🏯 Vous êtes au 5e · Place de la porte de la Grande Muraille.|🏯 Du bist im 5. OG · Torplatz der Chinesischen Mauer.|🏯 Đã đến Tầng 5 · Quảng trường cổng Vạn Lý Trường Thành.
만리장성 · 별빛 망루 봉안당 => Great Wall · Starlight Watchtower Columbarium|万里の長城・星明かりの望楼 納骨堂|万里长城 · 星光望楼灵骨堂|萬里長城 · 星光望樓靈骨堂|Gran Muralla · Columbario de la Atalaya Estelar|Grande Muraille · Columbarium de la Tour étoilée|Chinesische Mauer · Sternenlicht-Wachturm-Kolumbarium|Vạn Lý Trường Thành · Nhà lưu tro Vọng lâu Ánh sao
만리장성을 불러오는 중입니다… => Loading the Great Wall…|万里の長城を読み込んでいます…|正在加载万里长城…|正在載入萬里長城…|Cargando la Gran Muralla…|Chargement de la Grande Muraille…|Chinesische Mauer wird geladen…|Đang tải Vạn Lý Trường Thành…
능선을 따라 이어진 성벽에 등불을 밝히고 있습니다 => Lighting lanterns along the wall on the ridgeline|尾根に続く城壁に灯りをともしています|正在为沿山脊延伸的城墙点亮灯笼|正在為沿山脊延伸的城牆點亮燈籠|Encendiendo faroles a lo largo de la muralla en la cresta|Nous allumons les lanternes le long de la muraille sur la crête|Laternen entlang der Mauer auf dem Kamm werden entzündet|Đang thắp đèn lồng dọc bức tường trên sườn núi
준비 완료! 만리장성으로 들어갑니다 => Ready! Entering the Great Wall|準備完了!万里の長城に入ります|准备完毕！进入万里长城|準備完畢！進入萬里長城|¡Listo! Entrando a la Gran Muralla|Prêt ! Entrée dans la Grande Muraille|Fertig! Wir betreten die Chinesische Mauer|Sẵn sàng! Đang vào Vạn Lý Trường Thành
산과 성벽을 세우고 있어요… => Raising the mountains and walls…|山と城壁を建てています…|正在搭建群山与城墙…|正在搭建群山與城牆…|Levantando montañas y murallas…|Construction des montagnes et des remparts…|Berge und Mauern entstehen…|Đang dựng núi và tường thành…
거의 다 됐어요… => Almost done…|もうすぐです…|快好了…|快好了…|Casi listo…|Presque fini…|Fast fertig…|Sắp xong rồi…
지금 이 테마에 있어요 => You are in this theme|いまこのテーマにいます|您正在此主题|您正在此主題|Estás en este tema|Vous êtes dans ce thème|Du bist in diesem Thema|Bạn đang ở chủ đề này
만리장성 관문 광장 => Great Wall Gate Plaza|万里の長城 関門広場|万里长城关门广场|萬里長城關門廣場|Plaza de la Puerta de la Gran Muralla|Place de la porte de la Grande Muraille|Torplatz der Chinesischen Mauer|Quảng trường cổng Vạn Lý Trường Thành
만리장성 안내데스크 => Great Wall Info Desk|万里の長城 案内デスク|万里长城服务台|萬里長城服務台|Información de la Gran Muralla|Accueil de la Grande Muraille|Info-Schalter der Chinesischen Mauer|Quầy thông tin Vạn Lý Trường Thành
만리장성 추억 공방 => Great Wall Memory Workshop|万里の長城 思い出工房|万里长城回忆工坊|萬里長城回憶工坊|Taller de recuerdos de la Gran Muralla|Atelier souvenirs de la Grande Muraille|Erinnerungswerkstatt der Chinesischen Mauer|Xưởng kỷ niệm Vạn Lý Trường Thành
첫째 망루 => First Watchtower|第一の望楼|第一座望楼|第一座望樓|Primera atalaya|Première tour de guet|Erster Wachturm|Vọng lâu thứ nhất
둘째 망루 => Second Watchtower|第二の望楼|第二座望楼|第二座望樓|Segunda atalaya|Deuxième tour de guet|Zweiter Wachturm|Vọng lâu thứ hai
별빛 망루 요새 앞 => In front of the Starlight Watchtower Fortress|星明かりの望楼の砦の前|星光望楼要塞前|星光望樓要塞前|Frente a la Fortaleza de la Atalaya Estelar|Devant la forteresse de la Tour étoilée|Vor der Sternenlicht-Wachturmfestung|Trước pháo đài Vọng lâu Ánh sao
별빛 망루 봉안당 (실내) => Starlight Watchtower Columbarium (indoor)|星明かりの望楼 納骨堂(屋内)|星光望楼灵骨堂（室内）|星光望樓靈骨堂（室內）|Columbario de la Atalaya Estelar (interior)|Columbarium de la Tour étoilée (intérieur)|Sternenlicht-Wachturm-Kolumbarium (innen)|Nhà lưu tro Vọng lâu Ánh sao (trong nhà)
별빛 망루 봉안당 => Starlight Watchtower Columbarium|星明かりの望楼 納骨堂|星光望楼灵骨堂|星光望樓靈骨堂|Columbario de la Atalaya Estelar|Columbarium de la Tour étoilée|Sternenlicht-Wachturm-Kolumbarium|Nhà lưu tro Vọng lâu Ánh sao
만리장성 성벽 => On the Great Wall|万里の長城の城壁|万里长城城墙|萬里長城城牆|Sobre la Gran Muralla|Sur la Grande Muraille|Auf der Chinesischen Mauer|Trên Vạn Lý Trường Thành
자리 등록 · 결제 => Spot registration · Payment|場所の登録・決済|位置登记 · 支付|位置登記 · 支付|Registro del lugar · Pago|Enregistrement de la place · Paiement|Platz registrieren · Bezahlung|Đăng ký chỗ · Thanh toán
추모 자리 1개월 이용권 => 1-month memorial spot pass|追悼の場所 1か月利用券|纪念位置1个月使用券|紀念位置1個月使用券|Pase de 1 mes para el lugar conmemorativo|Pass d’1 mois pour la place du souvenir|1-Monats-Pass für den Gedenkplatz|Vé sử dụng chỗ tưởng niệm 1 tháng
USD 2.90 => USD 2.90|USD 2.90|USD 2.90|USD 2.90|USD 2.90|USD 2.90|USD 2.90|USD 2.90
USD 2.90 1개월 단건 이용권이며 자동결제 없이 직접 재결제하는 것에 동의해요. => I agree this is a one-time USD 2.90 pass for 1 month, renewed manually with no auto-billing.|USD 2.90の1か月単発利用券で、自動決済なしで自分で再決済することに同意します。|我同意这是USD 2.90的1个月单次使用券，不自动扣款，需自行续费。|我同意這是USD 2.90的1個月單次使用券，不自動扣款，需自行續費。|Acepto que es un pase único de 1 mes por USD 2.90, sin cobro automático y con renovación manual.|J’accepte qu’il s’agit d’un pass unique d’1 mois à USD 2.90, sans prélèvement automatique, à renouveler moi-même.|Ich stimme zu: einmaliger 1-Monats-Pass für USD 2.90, ohne automatische Abbuchung, manuelle Verlängerung.|Tôi đồng ý đây là vé dùng 1 tháng USD 2.90 trả một lần, không tự động gia hạn, tự thanh toán lại.
결제하기를 누르면 토스페이먼츠 결제창이 열려요. => Tap Pay to open the Toss Payments window.|「支払う」を押すとToss Paymentsの決済画面が開きます。|点击支付后将打开Toss Payments支付窗口。|點擊支付後將開啟Toss Payments支付視窗。|Al pulsar Pagar se abrirá la ventana de Toss Payments.|Appuyez sur Payer pour ouvrir la fenêtre Toss Payments.|Tippe auf Bezahlen, um das Toss-Payments-Fenster zu öffnen.|Nhấn Thanh toán để mở cửa sổ Toss Payments.
지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요. => This is a preview, so it's a test payment window and you won't be charged.|いまはプレビューのためテスト決済画面で、実際には請求されません。|目前为预览版，这是测试支付窗口，不会实际扣款。|目前為預覽版，這是測試支付視窗，不會實際扣款。|Esto es una vista previa: es una ventana de pago de prueba y no se cobra nada.|Ceci est un aperçu : fenêtre de paiement test, aucun débit réel.|Dies ist eine Vorschau: Testzahlung, es wird nichts abgebucht.|Đây là bản xem trước nên là cửa sổ thanh toán thử, không bị trừ tiền thật.
← 자리 다시 고르기 => ← Choose another spot|← 場所を選び直す|← 重新选择位置|← 重新選擇位置|← Elegir otro lugar|← Choisir une autre place|← Anderen Platz wählen|← Chọn lại chỗ
서쪽 벽 => West wall|西の壁|西墙|西牆|Pared oeste|Mur ouest|Westwand|Tường phía Tây
북쪽 벽 => North wall|北の壁|北墙|北牆|Pared norte|Mur nord|Nordwand|Tường phía Bắc
동쪽 벽 => East wall|東の壁|东墙|東牆|Pared este|Mur est|Ostwand|Tường phía Đông
남쪽 벽 => South wall|南の壁|南墙|南牆|Pared sur|Mur sud|Südwand|Tường phía Nam
가운데 봉안장 => Center cabinets|中央の納骨棚|中央纳骨柜|中央納骨櫃|Muebles centrales|Meubles centraux|Mittelschränke|Tủ ở giữa
🗺️ 봉안당 전체 보기 => 🗺️ View whole columbarium|🗺️ 納骨堂全体を見る|🗺️ 查看整个灵骨堂|🗺️ 查看整個靈骨堂|🗺️ Ver todo el columbario|🗺️ Voir tout le columbarium|🗺️ Ganzes Kolumbarium ansehen|🗺️ Xem toàn bộ nhà lưu tro
🧱 고른 구역 앞에서 보기 => 🧱 View chosen section up close|🧱 選んだ区域の前で見る|🧱 在所选区域前查看|🧱 在所選區域前查看|🧱 Ver la sección elegida de cerca|🧱 Voir la section choisie de près|🧱 Gewählten Bereich aus der Nähe|🧱 Xem khu đã chọn ở gần
① 벽 => ① Wall|① 壁|① 墙面|① 牆面|① Pared|① Mur|① Wand|① Tường
문(남쪽)에서 들어가 볼 때 기준 · 지도 이름표를 눌러도 돼요 => As seen entering from the door (south) · you can also tap map labels|入口(南)から入って見た向き・地図の名札を押してもOK|以从门（南侧）进入时的方向为准 · 也可点击地图标签|以從門（南側）進入時的方向為準 · 也可點擊地圖標籤|Visto al entrar por la puerta (sur) · también puedes tocar las etiquetas del mapa|Vu en entrant par la porte (sud) · vous pouvez aussi toucher les étiquettes du plan|Gesehen vom Eingang (Süden) · du kannst auch auf die Kartenschilder tippen|Tính theo hướng vào từ cửa (phía Nam) · có thể nhấn nhãn trên bản đồ
② 구역 => ② Section|② 区域|② 区域|② 區域|② Sección|② Section|② Bereich|② Khu
한 구역 = 6칸 × 5단 => 1 section = 6 niches × 5 tiers|1区域 = 6マス × 5段|每区 = 6格 × 5层|每區 = 6格 × 5層|1 sección = 6 nichos × 5 niveles|1 section = 6 niches × 5 rangées|1 Bereich = 6 Nischen × 5 Reihen|1 khu = 6 ô × 5 tầng
문 오른쪽 => Right of door|扉の右|门右侧|門右側|A la derecha de la puerta|À droite de la porte|Rechts der Tür|Bên phải cửa
문 왼쪽 => Left of door|扉の左|门左侧|門左側|A la izquierda de la puerta|À gauche de la porte|Links der Tür|Bên trái cửa
③ 칸 선택 => ③ Choose a niche|③ マスを選ぶ|③ 选择格位|③ 選擇格位|③ Elige un nicho|③ Choisir une niche|③ Nische wählen|③ Chọn ô
봉안당을 준비하고 있어요… => Preparing the columbarium…|納骨堂を準備しています…|正在准备灵骨堂…|正在準備靈骨堂…|Preparando el columbario…|Préparation du columbarium…|Kolumbarium wird vorbereitet…|Đang chuẩn bị nhà lưu tro…
선택한 자리 => Selected spot|選んだ場所|已选位置|已選位置|Lugar elegido|Place choisie|Gewählter Platz|Chỗ đã chọn
· ★ 내가 등록한 자리 => · ★ My registered spot|・★ 自分が登録した場所|· ★ 我登记的位置|· ★ 我登記的位置|· ★ Mi lugar registrado|· ★ Ma place enregistrée|· ★ Mein registrierter Platz|· ★ Chỗ tôi đã đăng ký
· 다른 분이 등록한 자리 => · Registered by someone else|・他の方が登録済み|· 已被他人登记|· 已被他人登記|· Registrado por otra persona|· Déjà enregistrée par quelqu’un|· Von jemand anderem registriert|· Đã có người khác đăng ký
· 판매됨 => · Taken|・登録済み|· 已售|· 已售|· Ocupado|· Occupée|· Belegt|· Đã có chủ
· 빈자리 => · Available|・空き|· 空位|· 空位|· Libre|· Libre|· Frei|· Trống
· 내 자리 => · My spot|・自分の場所|· 我的位置|· 我的位置|· Mi lugar|· Ma place|· Mein Platz|· Chỗ của tôi
👀 자리 보기 => 👀 View spot|👀 場所を見る|👀 查看位置|👀 查看位置|👀 Ver lugar|👀 Voir la place|👀 Platz ansehen|👀 Xem chỗ
🚶 자리로 가기 => 🚶 Go to spot|🚶 場所へ行く|🚶 前往位置|🚶 前往位置|🚶 Ir al lugar|🚶 Aller à la place|🚶 Zum Platz gehen|🚶 Đến chỗ
📝 이 자리 등록하기 · USD 2.90 => 📝 Register this spot · USD 2.90|📝 この場所を登録・USD 2.90|📝 登记此位置 · USD 2.90|📝 登記此位置 · USD 2.90|📝 Registrar este lugar · USD 2.90|📝 Enregistrer cette place · USD 2.90|📝 Diesen Platz registrieren · USD 2.90|📝 Đăng ký chỗ này · USD 2.90
칸을 누르면 카메라가 그 자리 앞으로 가서 보여 드려요. => Tap a niche and the camera will fly to it.|マスを押すとカメラがその場所の前へ移動して見せます。|点击格位，镜头会移到该位置前展示。|點擊格位，鏡頭會移到該位置前展示。|Toca un nicho y la cámara irá hasta él.|Touchez une niche et la caméra s’y rendra.|Tippe auf eine Nische, und die Kamera fliegt hin.|Nhấn vào ô, camera sẽ bay đến trước chỗ đó.
📋 내 자리 보기 · 로그인 · 기존 안내 => 📋 My spots · Log in · Classic guide|📋 自分の場所・ログイン・従来の案内|📋 我的位置 · 登录 · 原有指南|📋 我的位置 · 登入 · 原有指南|📋 Mis lugares · Iniciar sesión · Guía clásica|📋 Mes places · Connexion · Guide classique|📋 Meine Plätze · Anmelden · Klassische Hilfe|📋 Chỗ của tôi · Đăng nhập · Hướng dẫn cũ
✨ 고른 자리 앞으로 순간이동했어요. 노란 칸이 그 자리예요. => ✨ Teleported to the chosen spot. The yellow niche is the one.|✨ 選んだ場所の前へ瞬間移動しました。黄色のマスがその場所です。|✨ 已瞬间移动到所选位置前。黄色格位就是那里。|✨ 已瞬間移動到所選位置前。黃色格位就是那裡。|✨ Te has teletransportado al lugar elegido. El nicho amarillo es ese lugar.|✨ Téléporté devant la place choisie. La niche jaune est celle-ci.|✨ Zum gewählten Platz teleportiert. Die gelbe Nische ist es.|✨ Đã dịch chuyển đến chỗ đã chọn. Ô màu vàng là chỗ đó.
결제창 여는 중… => Opening payment…|決済画面を開いています…|正在打开支付窗口…|正在開啟支付視窗…|Abriendo el pago…|Ouverture du paiement…|Zahlung wird geöffnet…|Đang mở thanh toán…
결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요. => Payment canceled. Tap Pay to try again.|決済をキャンセルしました。再度決済するには「決済する」を押してください。|已取消支付。如需重新支付，请点击支付。|已取消支付。如需重新支付，請點擊支付。|Pago cancelado. Pulsa Pagar para intentarlo de nuevo.|Paiement annulé. Appuyez sur Payer pour réessayer.|Zahlung abgebrochen. Tippe auf Bezahlen, um es erneut zu versuchen.|Đã hủy thanh toán. Nhấn Thanh toán để thử lại.
결제창을 열지 못했어요. 잠시 후 다시 시도해 주세요. => Couldn't open the payment window. Please try again shortly.|決済画面を開けませんでした。しばらくしてからもう一度お試しください。|无法打开支付窗口，请稍后再试。|無法開啟支付視窗，請稍後再試。|No se pudo abrir el pago. Inténtalo de nuevo en un momento.|Impossible d’ouvrir le paiement. Réessayez dans un instant.|Zahlungsfenster konnte nicht geöffnet werden. Bitte gleich erneut versuchen.|Không mở được cửa sổ thanh toán. Vui lòng thử lại sau.
⭐ 별빛 등: 별이 된 아이들의 이름을 밝히는 빛이에요. => ⭐ Starlight lamp: a light that keeps the names of our star pets shining.|⭐ 星明かりの灯:星になった子たちの名を照らす光です。|⭐ 星光灯：照亮化作星星的毛孩子们名字的光。|⭐ 星光燈：照亮化作星星的毛孩子們名字的光。|⭐ Lámpara estelar: una luz que mantiene brillando los nombres de nuestras mascotas estrella.|⭐ Lampe étoilée : une lumière qui fait briller le nom de nos compagnons devenus étoiles.|⭐ Sternenlicht-Lampe: ein Licht für die Namen unserer Sternen-Lieblinge.|⭐ Đèn ánh sao: ánh sáng soi tên những bé đã hóa thành sao.
💁 백악관 안내데스크 => 💁 White House Info Desk|💁 ホワイトハウス 案内デスク|💁 白宫服务台|💁 白宮服務台|💁 Información de la Casa Blanca|💁 Accueil de la Maison-Blanche|💁 Info-Schalter Weißes Haus|💁 Quầy thông tin Nhà Trắng
펜타곤 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요. 4개 관 · 1,000석 => Look down into the Pentagon columbarium and choose where your pet will rest. 4 halls · 1,000 spots|ペンタゴン納骨堂を上から見ながら、子が眠る場所を選んでください。4館・1,000席|从上方俯瞰五角大楼灵骨堂，为毛孩子挑选安息的位置。4个馆 · 1,000个位置|從上方俯瞰五角大廈靈骨堂，為毛孩子挑選安息的位置。4個館 · 1,000個位置|Mira el columbario del Pentágono desde arriba y elige dónde descansará tu peque. 4 salas · 1.000 lugares|Regardez le columbarium du Pentagone d’en haut et choisissez la place de votre compagnon. 4 salles · 1 000 places|Sieh von oben ins Pentagon-Kolumbarium und wähle den Ruheplatz deines Lieblings. 4 Hallen · 1.000 Plätze|Nhìn từ trên xuống nhà lưu tro Lầu Năm Góc và chọn chỗ cho bé. 4 sảnh · 1.000 chỗ
① 봉안당 관 => ① Columbarium hall|① 納骨堂の館|① 灵骨堂馆|① 靈骨堂館|① Sala del columbario|① Salle du columbarium|① Kolumbariumshalle|① Sảnh nhà lưu tro
관마다 250석 · 지도 이름표를 눌러도 돼요 => 250 spots per hall · you can also tap map labels|各館250席・地図の名札を押してもOK|每馆250个位置 · 也可点击地图标签|每館250個位置 · 也可點擊地圖標籤|250 lugares por sala · también puedes tocar las etiquetas del mapa|250 places par salle · vous pouvez aussi toucher les étiquettes du plan|250 Plätze pro Halle · du kannst auch auf die Kartenschilder tippen|Mỗi sảnh 250 chỗ · có thể nhấn nhãn trên bản đồ
② 벽 · 구역 => ② Wall · Section|② 壁・区域|② 墙面 · 区域|② 牆面 · 區域|② Pared · Sección|② Mur · Section|② Wand · Bereich|② Tường · Khu
관 입구에서 안쪽을 볼 때 기준 => As seen from the hall entrance looking in|館の入口から奥を見た向き|以从馆入口向内看的方向为准|以從館入口向內看的方向為準|Visto desde la entrada de la sala hacia dentro|Vu depuis l’entrée de la salle|Gesehen vom Halleneingang nach innen|Tính theo hướng nhìn vào từ lối vào sảnh
왼쪽 벽 => Left wall|左の壁|左墙|左牆|Pared izquierda|Mur gauche|Linke Wand|Tường bên trái
오른쪽 벽 => Right wall|右の壁|右墙|右牆|Pared derecha|Mur droit|Rechte Wand|Tường bên phải
1~25열 => Columns 1–25|1〜25列|第1~25列|第1~25列|Columnas 1–25|Colonnes 1–25|Spalten 1–25|Cột 1–25
26~50열 => Columns 26–50|26〜50列|第26~50列|第26~50列|Columnas 26–50|Colonnes 26–50|Spalten 26–50|Cột 26–50
🧸 추억 공방은 백악관 실내 동쪽에 있어요. 장난감 만들기는 공방 직원을 눌러 주세요. => 🧸 The memory workshop is on the east side inside the White House. Tap the workshop staff to make a toy.|🧸 思い出工房はホワイトハウス屋内の東側にあります。おもちゃ作りは工房スタッフを押してください。|🧸 回忆工坊位于白宫室内东侧。制作玩具请点击工坊人员。|🧸 回憶工坊位於白宮室內東側。製作玩具請點擊工坊人員。|🧸 El taller de recuerdos está en el lado este dentro de la Casa Blanca. Toca al personal del taller para crear un juguete.|🧸 L’atelier souvenirs est côté est, à l’intérieur de la Maison-Blanche. Touchez l’artisan pour créer un jouet.|🧸 Die Erinnerungswerkstatt liegt im Osten im Weißen Haus. Tippe auf das Werkstatt-Team, um ein Spielzeug zu bauen.|🧸 Xưởng kỷ niệm ở phía Đông bên trong Nhà Trắng. Nhấn nhân viên xưởng để làm đồ chơi.
💁 궁궐 안내데스크 => 💁 Palace Info Desk|💁 宮殿 案内デスク|💁 宫阙服务台|💁 宮闕服務台|💁 Información del palacio|💁 Accueil du palais|💁 Info-Schalter Palast|💁 Quầy thông tin cung điện
전체 보기 => View all|全体を見る|查看全部|查看全部|Ver todo|Tout voir|Alles ansehen|Xem tất cả
① 층 => ① Floor|① 階|① 楼层|① 樓層|① Planta|① Étage|① Etage|① Tầng
별빛전 봉안당 · 3층은 큰 가족 칸 => Starlight Hall columbarium · 3F has large family niches|星明かり殿 納骨堂・3階は大きな家族用マス|星光殿灵骨堂 · 3层为大型家庭格位|星光殿靈骨堂 · 3樓為大型家庭格位|Columbario del Salón Estelar · la P3 tiene nichos familiares grandes|Columbarium du Pavillon étoilé · le 3e a de grandes niches familiales|Sternenlichthalle · im 3. OG große Familiennischen|Nhà lưu tro Điện Ánh sao · tầng 3 có ô gia đình lớn
② 벽 => ② Wall|② 壁|② 墙面|② 牆面|② Pared|② Mur|② Wand|② Tường
지도 이름표를 눌러도 돼요 => You can also tap map labels|地図の名札を押してもOK|也可点击地图标签|也可點擊地圖標籤|También puedes tocar las etiquetas del mapa|Vous pouvez aussi toucher les étiquettes du plan|Du kannst auch auf die Kartenschilder tippen|Có thể nhấn nhãn trên bản đồ
북쪽 벽 · 왼쪽 => North wall · left|北の壁・左|北墙 · 左侧|北牆 · 左側|Pared norte · izquierda|Mur nord · gauche|Nordwand · links|Tường phía Bắc · trái
북쪽 벽 · 오른쪽 => North wall · right|北の壁・右|北墙 · 右侧|北牆 · 右側|Pared norte · derecha|Mur nord · droite|Nordwand · rechts|Tường phía Bắc · phải
가운데 봉안장 · 북면 => Center cabinet · north side|中央納骨棚・北面|中央纳骨柜 · 北面|中央納骨櫃 · 北面|Mueble central · cara norte|Meuble central · face nord|Mittelschrank · Nordseite|Tủ giữa · mặt Bắc
가운데 봉안장 · 남면 => Center cabinet · south side|中央納骨棚・南面|中央纳骨柜 · 南面|中央納骨櫃 · 南面|Mueble central · cara sur|Meuble central · face sud|Mittelschrank · Südseite|Tủ giữa · mặt Nam
`;

const FLOOR5 = ['5F', '5階', '5层', '5樓', 'P5', '5e', '5. OG', 'Tầng 5'];
const SEP = [' · ', '・', ' · ', ' · ', ' · ', ' · ', ' · ', ' · '];
export const CHINA_KO_MAP = {};
for (const line of TABLE.split('\n')) {
  const k = line.indexOf(' => '); if (k < 0) continue;
  const ko = line.slice(0, k).trim(), arr = line.slice(k + 4).split('|');
  if (ko && arr.length === 8) CHINA_KO_MAP[ko] = arr;
}
// 이모지가 붙은 장소 이름 · "5층 · 장소" 이름도 같이 등록
const SPOT_EMOJI = { '천안문 광장': '🚪', '안내데스크': '💁', '추억 공방': '🧸', '천안문': '🏯', '자금성 봉안당 앞': '🏯', '자금성 봉안당 (실내)': '🕯️', '천단 기년전': '⛩️', '병마용': '🗿', '이화원': '🌊', '계림 · 장가계': '⛰️', '와이탄 · 동방명주': '🌃', '만리장성 관문 광장': '🚪', '만리장성 안내데스크': '💁', '만리장성 추억 공방': '🧸', '첫째 망루': '🏮', '둘째 망루': '🏮', '별빛 망루 요새 앞': '🏯', '별빛 망루 봉안당 (실내)': '🕯️' };
for (const [ko, em] of Object.entries(SPOT_EMOJI)) { const a = CHINA_KO_MAP[ko]; if (a) CHINA_KO_MAP[em + ' ' + ko] = a.map((t) => em + ' ' + t); }
for (const ko of ['자금성 별빛 봉안당', '안내데스크', '추억 공방', '천안문 광장', '천안문', '자금성', '천단 기년전', '병마용', '이화원', '계림 · 장가계', '와이탄 강변', '중국 명소 성곽', '만리장성 관문 광장', '만리장성 안내데스크', '만리장성 추억 공방', '별빛 망루 요새 앞', '별빛 망루 봉안당', '만리장성 성벽']) { const a = CHINA_KO_MAP[ko]; if (a) CHINA_KO_MAP['5층 · ' + ko] = a.map((t, i) => FLOOR5[i] + SEP[i] + t); }
{ const a = CHINA_KO_MAP['결제하기를 누르면 토스페이먼츠 결제창이 열려요.'], b = CHINA_KO_MAP['지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.']; CHINA_KO_MAP['결제하기를 누르면 토스페이먼츠 결제창이 열려요. 지금은 미리보기라 테스트 결제창이며 실제로 청구되지 않아요.'] = a.map((t, i) => t + (i === 1 || i === 2 || i === 3 ? '' : ' ') + b[i]); }

const L8 = (arr, i) => arr[i] ?? arr[0];
const tr = (s, i) => (CHINA_KO_MAP[s] ? CHINA_KO_MAP[s][i] : s);
const sec = (n, i) => L8([`Section ${n}`, `${n}区域`, `${n}区`, `${n}區`, `Sección ${n}`, `Section ${n}`, `Bereich ${n}`, `Khu ${n}`], i);
const hall = (n, i) => L8([`Hall ${n}`, `${n}館`, `${n}号馆`, `${n}號館`, `Sala ${n}`, `Salle ${n}`, `Halle ${n}`, `Sảnh ${n}`], i);
const tierNo = (r, c, i) => L8([`T${r} · ${c}`, `${r}段 ${c}`, `${r}层 ${c}`, `${r}層 ${c}`, `N${r} · ${c}`, `R${r} · ${c}`, `R${r} · ${c}`, `T${r} · ${c}`], i);
const colTier = (c, r, i) => L8([`C${c} · T${r}`, `${c}列 ${r}段`, `${c}列 ${r}层`, `${c}列 ${r}層`, `C${c} · N${r}`, `C${c} · R${r}`, `S${c} · R${r}`, `C${c} · T${r}`], i);
const cab = (n, side, i) => { const o = side === '바깥면'; return L8([`Cabinet ${n} · ${o ? 'outer' : 'inner'} side`, `納骨棚${n}・${o ? '外側' : '内側'}`, `纳骨柜${n} · ${o ? '外侧' : '内侧'}`, `納骨櫃${n} · ${o ? '外側' : '內側'}`, `Mueble ${n} · cara ${o ? 'exterior' : 'interior'}`, `Meuble ${n} · face ${o ? 'extérieure' : 'intérieure'}`, `Schrank ${n} · ${o ? 'Außenseite' : 'Innenseite'}`, `Tủ ${n} · mặt ${o ? 'ngoài' : 'trong'}`], i); };
const bay5 = (s, i) => { let m = s.match(/^(\d+)구역$/); if (m) return sec(m[1], i); m = s.match(/^봉안장 (\d) · (바깥면|안쪽면)$/); if (m) return cab(m[1], m[2], i); return tr(s, i); };
const TEST = [' (test payment · no real charge)', '(テスト決済・実際の請求なし)', '（测试支付 · 不实际扣款）', '（測試支付 · 不實際扣款）', ' (pago de prueba · sin cargo real)', ' (paiement test · aucun débit réel)', ' (Testzahlung · keine echte Abbuchung)', ' (thanh toán thử · không trừ tiền thật)'];
const SUB = (place, unit, n, i) => L8([`Look down into the ${place[0]} and choose where your pet will rest. ${unit[0]} · ${n} spots`, `${place[1]}を上から見ながら、子が眠る場所を選んでください。${unit[1]}・${n}席`, `从上方俯瞰${place[2]}，为毛孩子挑选安息的位置。${unit[2]} · ${n}个位置`, `從上方俯瞰${place[3]}，為毛孩子挑選安息的位置。${unit[3]} · ${n}個位置`, `Mira el ${place[4]} desde arriba y elige dónde descansará tu peque. ${unit[4]} · ${n} lugares`, `Regardez le ${place[5]} d’en haut et choisissez la place de votre compagnon. ${unit[5]} · ${n} places`, `Sieh von oben ins ${place[6]} und wähle den Ruheplatz deines Lieblings. ${unit[6]} · ${n} Plätze`, `Nhìn từ trên xuống ${place[7]} và chọn chỗ cho bé. ${unit[7]} · ${n} chỗ`], i);
const P5b = ['Forbidden City Starlight Columbarium', '紫禁城 星明かりの納骨堂', '紫禁城星光灵骨堂', '紫禁城星光靈骨堂', 'Columbario Estelar de la Ciudad Prohibida', 'Columbarium étoilé de la Cité interdite', 'Sternenlicht-Kolumbarium der Verbotenen Stadt', 'Nhà lưu tro Ánh sao Tử Cấm Thành'];
const P5 = ['Starlight Watchtower columbarium', '星明かりの望楼 納骨堂', '星光望楼灵骨堂', '星光望樓靈骨堂', 'columbario de la Atalaya Estelar', 'columbarium de la Tour étoilée', 'Sternenlicht-Wachturm-Kolumbarium', 'nhà lưu tro Vọng lâu Ánh sao'];
const U5 = ['5 areas', '5区域', '5个区域', '5個區域', '5 zonas', '5 zones', '5 Bereiche', '5 khu vực'];
const P3 = ['Starlight Hall columbarium', '星明かり殿 納骨堂', '星光殿灵骨堂', '星光殿靈骨堂', 'columbario del Salón Estelar', 'columbarium du Pavillon étoilé', 'Sternenlichthallen-Kolumbarium', 'nhà lưu tro Điện Ánh sao'];
const U3 = ['3 floors', '3フロア', '3层', '3層', '3 plantas', '3 étages', '3 Etagen', '3 tầng'];

export const CHINA_RULES = [
  [/^빈자리 ([\d,]+)$/, (m, i) => L8([`${m[1]} free`, `空き ${m[1]}`, `空位 ${m[1]}`, `空位 ${m[1]}`, `${m[1]} libres`, `${m[1]} libres`, `${m[1]} frei`, `${m[1]} trống`], i)],
  [/^(\d+)단 (\d+)$/, (m, i) => tierNo(m[1], m[2], i)],
  [/^(\d+)열 (\d+)단$/, (m, i) => colTier(m[1], m[2], i)],
  [/^(\d+)구역$/, (m, i) => sec(m[1], i)],
  [/^구역 (\d+)$/, (m, i) => sec(m[1], i)],
  [/^(\d)관$/, (m, i) => hall(m[1], i)],
  [/^🏛️ (\d)관 안 보기$/u, (m, i) => '🏛️ ' + L8([`Inside Hall ${m[1]}`, `${m[1]}館の中を見る`, `查看${m[1]}号馆内部`, `查看${m[1]}號館內部`, `Ver dentro de la sala ${m[1]}`, `Voir la salle ${m[1]}`, `Halle ${m[1]} von innen`, `Xem trong sảnh ${m[1]}`], i)],
  [/^봉안장 (\d) · (바깥면|안쪽면)$/, (m, i) => cab(m[1], m[2], i)],
  [/^5층 · 만리장성 망루 (\d+)$/, (m, i) => FLOOR5[i] + SEP[i] + L8([`Great Wall Watchtower ${m[1]}`, `万里の長城 望楼${m[1]}`, `万里长城望楼${m[1]}`, `萬里長城望樓${m[1]}`, `Atalaya ${m[1]} de la Gran Muralla`, `Tour de guet ${m[1]} de la Grande Muraille`, `Wachturm ${m[1]} der Chinesischen Mauer`, `Vọng lâu ${m[1]} Vạn Lý Trường Thành`], i)],
  [/^자금성 별빛 봉안당 · (서쪽 벽|북쪽 벽|동쪽 벽|남쪽 벽|가운데 봉안장) · (.+?) · (\d+)번 (\d+)단$/, (m, i) => `${tr('자금성 별빛 봉안당', i)} · ${tr(m[1], i)} · ${bay5(m[2], i)} · ${tierNo(m[4], m[3], i)}`],
  [/^자금성 별빛 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요\. 5개 구역 · ([\d,]+)석$/, (m, i) => SUB(P5b, U5, m[1], i)],
  [/^별빛 망루 봉안당 · (서쪽 벽|북쪽 벽|동쪽 벽|남쪽 벽|가운데 봉안장) · (.+?) · (\d+)번 (\d+)단$/, (m, i) => `${tr('별빛 망루 봉안당', i)} · ${tr(m[1], i)} · ${bay5(m[2], i)} · ${tierNo(m[4], m[3], i)}`],
  [/^펜타곤 봉안당 (\d)관 · (왼쪽|오른쪽) 벽 · (\d+)열 (\d+)단$/, (m, i) => `${L8(['Pentagon columbarium', 'ペンタゴン納骨堂', '五角大楼灵骨堂', '五角大廈靈骨堂', 'Columbario del Pentágono', 'Columbarium du Pentagone', 'Pentagon-Kolumbarium', 'Nhà lưu tro Lầu Năm Góc'], i)} · ${hall(m[1], i)} · ${tr(m[2] + ' 벽', i)} · ${colTier(m[3], m[4], i)}`],
  [/^꼭대기 별빛 망루 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요\. 5개 구역 · ([\d,]+)석$/, (m, i) => SUB(P5, U5, m[1], i)],
  [/^별빛전 봉안당 안을 위에서 보면서 아이가 머물 자리를 골라 주세요\. 3개 층 · ([\d,]+)석$/, (m, i) => SUB(P3, U3, m[1], i)],
  [/^○ 빈자리 · ★ 내 자리 · 위가 (\d)단( · 숫자 = 왼쪽부터 번호)?$/, (m, i) => L8([`○ Available · ★ My spot · top row = T${m[1]}`, `○ 空き・★ 自分の場所・上が${m[1]}段`, `○ 空位 · ★ 我的位置 · 最上为第${m[1]}层`, `○ 空位 · ★ 我的位置 · 最上為第${m[1]}層`, `○ Libre · ★ Mi lugar · arriba nivel ${m[1]}`, `○ Libre · ★ Ma place · en haut rang ${m[1]}`, `○ Frei · ★ Mein Platz · oben Reihe ${m[1]}`, `○ Trống · ★ Chỗ của tôi · trên cùng tầng ${m[1]}`], i) + (m[2] ? L8([' · numbers from the left', '・数字は左から', ' · 数字从左起', ' · 數字從左起', ' · números desde la izquierda', ' · numéros depuis la gauche', ' · Zahlen von links', ' · số đếm từ trái'], i) : '')],
  [/^💳 ([A-Z0-9-]+) 자리 등록이 끝났어요\.( \(테스트 결제 · 실제 청구 없음\))?$/u, (m, i) => '💳 ' + L8([`Spot ${m[1]} is registered.`, `${m[1]} の場所の登録が完了しました。`, `${m[1]} 位置已登记完成。`, `${m[1]} 位置已登記完成。`, `Lugar ${m[1]} registrado.`, `Place ${m[1]} enregistrée.`, `Platz ${m[1]} ist registriert.`, `Đã đăng ký xong chỗ ${m[1]}.`], i) + (m[2] ? TEST[i] : '')],
];
