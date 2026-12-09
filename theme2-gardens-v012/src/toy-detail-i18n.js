// PetStarway · 내 장난감 자세히 보기(toy-detail.html) 번역 — 메인 화면에서 고른 언어(petstarway_lang_v1)를 그대로 따름
// 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi]
const IDX = { en: 0, ja: 1, 'zh-CN': 2, 'zh-TW': 3, es: 4, fr: 5, de: 6, vi: 7 };
const MAP = {
  '내 장난감 자세히 보기': ['My toy · Close-up view', 'マイおもちゃを詳しく見る', '详细查看我的玩具', '詳細查看我的玩具', 'Ver mi juguete en detalle', 'Voir mon jouet en détail', 'Mein Spielzeug im Detail', 'Xem chi tiết đồ chơi của tôi'],
  'PetStarway · 내 장난감': ['PetStarway · My toy', 'PetStarway · マイおもちゃ', 'PetStarway · 我的玩具', 'PetStarway · 我的玩具', 'PetStarway · Mi juguete', 'PetStarway · Mon jouet', 'PetStarway · Mein Spielzeug', 'PetStarway · Đồ chơi của tôi'],
  '장난감을 확인하고 있어요': ['Checking your toy…', 'おもちゃを確認しています…', '正在确认玩具…', '正在確認玩具…', 'Comprobando tu juguete…', 'Vérification de votre jouet…', 'Spielzeug wird geprüft…', 'Đang kiểm tra đồ chơi…'],
  '드래그로 회전 · 휠 또는 두 손가락으로 확대': ['Drag to rotate · Scroll or pinch to zoom', 'ドラッグで回転 · ホイールまたは2本指で拡大', '拖动旋转 · 滚轮或双指缩放', '拖曳旋轉 · 滾輪或雙指縮放', 'Arrastra para girar · Rueda o pellizca para ampliar', 'Faites glisser pour pivoter · Molette ou pincement pour zoomer', 'Ziehen zum Drehen · Mausrad oder zwei Finger zum Zoomen', 'Kéo để xoay · Cuộn hoặc chụm hai ngón để phóng to'],
  '내 장난감 회전·확대': ['Rotate and zoom my toy', 'マイおもちゃの回転・拡大', '旋转·缩放我的玩具', '旋轉·縮放我的玩具', 'Girar y ampliar mi juguete', 'Pivoter et zoomer mon jouet', 'Mein Spielzeug drehen und zoomen', 'Xoay và phóng to đồ chơi'],
  '소유권과 모델을 확인합니다.': ['Checking ownership and model…', '所有権とモデルを確認しています…', '正在确认所有权和模型…', '正在確認所有權和模型…', 'Comprobando la propiedad y el modelo…', 'Vérification de la propriété et du modèle…', 'Eigentum und Modell werden geprüft…', 'Đang kiểm tra quyền sở hữu và mô hình…'],
  '정면': ['Front', '正面', '正面', '正面', 'Frente', 'Face', 'Vorne', 'Mặt trước'],
  '측면': ['Side', '側面', '侧面', '側面', 'Lateral', 'Côté', 'Seite', 'Mặt bên'],
  '후면': ['Back', '背面', '背面', '背面', 'Detrás', 'Dos', 'Hinten', 'Mặt sau'],
  '초기화': ['Reset', 'リセット', '重置', '重設', 'Restablecer', 'Réinitialiser', 'Zurücksetzen', 'Đặt lại'],
  'GLB 다운로드': ['Download GLB', 'GLBをダウンロード', '下载 GLB', '下載 GLB', 'Descargar GLB', 'Télécharger le GLB', 'GLB herunterladen', 'Tải GLB'],
  '로그인을 확인해주세요': ['Please check your login', 'ログインを確認してください', '请确认登录状态', '請確認登入狀態', 'Comprueba tu inicio de sesión', 'Veuillez vérifier votre connexion', 'Bitte Anmeldung prüfen', 'Vui lòng kiểm tra đăng nhập'],
  '비공개 장난감은 소유 계정으로 다시 로그인한 뒤 확인할 수 있어요.': ['Private toys can be viewed after signing in again with the owner account.', '非公開のおもちゃは、所有アカウントで再ログインすると確認できます。', '私密玩具需使用所属账号重新登录后才能查看。', '私密玩具需使用所屬帳號重新登入後才能查看。', 'Los juguetes privados se pueden ver tras volver a iniciar sesión con la cuenta propietaria.', 'Les jouets privés sont visibles après reconnexion avec le compte propriétaire.', 'Private Spielzeuge kannst du nach erneuter Anmeldung mit dem Besitzerkonto ansehen.', 'Đồ chơi riêng tư chỉ xem được sau khi đăng nhập lại bằng tài khoản sở hữu.'],
  '개발 검수용 수작업 시제품입니다. 자동 생성 결과가 아닙니다.': ['Handmade prototype for development review. Not an auto-generated result.', '開発確認用の手作り試作品です。自動生成結果ではありません。', '这是开发验收用的手工样品，并非自动生成结果。', '這是開發驗收用的手工樣品，並非自動生成結果。', 'Prototipo hecho a mano para revisión. No es un resultado generado automáticamente.', 'Prototype fait main pour la vérification. Ce n\'est pas un résultat généré automatiquement.', 'Handgefertigter Prototyp zur Entwicklungsprüfung, kein automatisch erzeugtes Ergebnis.', 'Mẫu thủ công dùng để kiểm tra phát triển, không phải kết quả tự động.'],
  '불러오기 실패: ': ['Failed to load: ', '読み込み失敗: ', '加载失败：', '載入失敗：', 'Error al cargar: ', 'Échec du chargement : ', 'Laden fehlgeschlagen: ', 'Tải thất bại: '],
};
const STATS = [
  (t, m, n) => `${t} photo textures · ${m} meshes · ${n} triangles`,
  (t, m, n) => `写真テクスチャ ${t}枚 · メッシュ ${m}個 · 三角形 ${n}個`,
  (t, m, n) => `照片纹理 ${t} 张 · 网格 ${m} 个 · 三角形 ${n} 个`,
  (t, m, n) => `照片紋理 ${t} 張 · 網格 ${m} 個 · 三角形 ${n} 個`,
  (t, m, n) => `${t} texturas de foto · ${m} mallas · ${n} triángulos`,
  (t, m, n) => `${t} textures photo · ${m} maillages · ${n} triangles`,
  (t, m, n) => `${t} Fototexturen · ${m} Meshes · ${n} Dreiecke`,
  (t, m, n) => `${t} texture ảnh · ${m} lưới · ${n} tam giác`,
];
let lang = 'ko';
try { lang = localStorage.getItem('petstarway_lang_v1') || 'ko'; } catch {}
const i = IDX[lang];
export const toyLang = i == null ? 'ko' : lang;
export function tt(ko) { return i == null ? ko : (MAP[ko]?.[i] ?? ko); }
export function toyStats(t, m, n) { return i == null ? `사진 텍스처 ${t}개 · 메시 ${m}개 · ${n}개 삼각형` : STATS[i](t, m, n); }
export function translateToyPage() {
  if (i == null) return;
  document.documentElement.lang = lang;
  document.title = tt(document.title);
  for (const el of document.querySelectorAll('small, h1, header p, #status, nav button, #download')) {
    if (el.children.length === 0) el.textContent = tt(el.textContent.trim());
  }
  const c = document.querySelector('#view');
  if (c?.getAttribute('aria-label')) c.setAttribute('aria-label', tt(c.getAttribute('aria-label')));
}
