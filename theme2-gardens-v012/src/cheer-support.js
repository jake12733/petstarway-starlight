// 펫스타웨이 응원하기(후원) (2026-12-27 대표 요청)
// 1) 오른쪽 위 '♡ 응원하기' 버튼: 마이페이지 버튼과 같은 색(테마를 바꾸면 따라감), 깜빡임 · 자동으로 띄우기 없음
//    자리는 starlight-addons.js hudSync 가 정함(--sl-cheer-top: 마이페이지 · 사업자 정보 줄 바로 아래)
// 2) 누르면 아래에서 올라오는 안내 시트(휴대폰 화면 약 40%, 뒤 추모 공간은 살짝 어둡게). 닫기 · 아래로 끌어 닫기 · 바깥 누르기 · Esc
// 3) '응원하러 가기' → 같은 시트 안에서 Buy Me a Coffee 공식 위젯(외부로 나가지 않음, 금액 · 결제 입력은 위젯 안에서만)
//    위젯이 15초 안에 안 뜨거나 앱 안 브라우저(인스타 · 틱톡 · 카카오톡 등)면 새 창 · 기본 브라우저로 여는 길과 주소 복사를 함께 보여 줌
// 4) 위젯을 열기 전 테마 · 채널 · 위치 · 시선 · 확대를 저장 → 휴대폰이 페이지를 새로 불러와도 같은 자리로
//    (위치 읽기 · 되돌리기는 starlight-lighthouse-library.js 의 window.__slPose, 테마1은 app.js 의 petstarwayT1Tp.pose/setPose)
// 5) 서버가 Buy Me a Coffee 웹훅(서명 확인)으로 결제를 받고 이 방문과 짝지은 경우에만 황금빛 별 약 3초 + 감사 문구. 취소 · 단순 방문은 아무것도 안 함
// 6) 통계(버튼 · 위젯 열기 · 새 창 · 닫기)는 본섭(cognito)에서만 {apiBase}/api/cheer 로 보냄. account-config features.cheer === false 면 끔
// 후원은 선택: 이 버튼 말고 먼저 띄우거나 다시 권하는 곳 없음, 후원 여부로 달라지는 기능 없음
import { getLang } from './starlight-i18n.js?v=20261215bh1506';

const LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'fr', 'de', 'vi'];
const TX = {
  btn: ['응원하기', 'Support', '応援する', '支持我们', '支持我們', 'Apoyar', 'Soutenir', 'Unterstützen', 'Ủng hộ'],
  title: ['♡ 펫스타웨이 응원하기', '♡ Support PetStarway', '♡ PetStarwayを応援する', '♡ 支持 PetStarway', '♡ 支持 PetStarway', '♡ Apoya a PetStarway', '♡ Soutenir PetStarway', '♡ PetStarway unterstützen', '♡ Ủng hộ PetStarway'],
  lead1: ['우리 아이에게 밥을 챙겨주던 그 마음이', "May the love that once filled your little one's bowl", 'うちの子にごはんを用意していたその気持ちが', '愿曾经为我家毛孩子准备饭菜的那份心意，', '願曾經為我家毛孩子準備飯菜的那份心意，', 'Que el cariño con el que alimentabas a tu pequeño', "Que l'amour avec lequel vous nourrissiez votre compagnon", 'Möge die Liebe, mit der du deinen Liebling gefüttert hast,', 'Mong tấm lòng từng chăm lo bữa ăn cho bé nhà mình'],
  lead2: ['보호소 아이들의 따뜻한 한 끼로 이어지기를.', 'become a warm meal for shelter animals.', '保護施設の子たちの温かい一食につながりますように。', '化作收容所毛孩子们温暖的一餐。', '化作收容所毛孩子們溫暖的一餐。', 'se convierta en una comida cálida para los animales del refugio.', 'devienne un repas chaleureux pour les animaux des refuges.', 'zu einer warmen Mahlzeit für Tiere im Tierheim werden.', 'sẽ trở thành bữa ăn ấm áp cho các bé ở trại cứu hộ.'],
  body: ['보내주신 응원은 펫스타웨이 운영과 개발에 사용되며, 순이익의 일부는 동물보호단체에 기부됩니다.', 'Your support goes toward running and developing PetStarway, and part of our net profit is donated to animal welfare organizations.', 'いただいた応援はPetStarwayの運営と開発に使われ、純利益の一部は動物保護団体に寄付されます。', '您的支持将用于 PetStarway 的运营与开发，部分净利润将捐赠给动物保护组织。', '您的支持將用於 PetStarway 的營運與開發，部分淨利將捐贈給動物保護團體。', 'Tu apoyo se destina al funcionamiento y desarrollo de PetStarway, y parte de los beneficios netos se dona a organizaciones de protección animal.', 'Votre soutien finance le fonctionnement et le développement de PetStarway, et une partie du bénéfice net est reversée à des associations de protection animale.', 'Deine Unterstützung fließt in Betrieb und Entwicklung von PetStarway, und ein Teil des Reingewinns wird an Tierschutzorganisationen gespendet.', 'Sự ủng hộ của bạn được dùng để vận hành và phát triển PetStarway, và một phần lợi nhuận ròng sẽ được quyên góp cho các tổ chức bảo vệ động vật.'],
  go: ['응원하러 가기 ↗', 'Support now ↗', '応援しに行く ↗', '去支持 ↗', '去支持 ↗', 'Ir a apoyar ↗', 'Aller soutenir ↗', 'Zur Unterstützung ↗', 'Đi ủng hộ ↗'],
  note: ['후원은 선택사항이며 모든 서비스는 무료로 이용하실 수 있습니다.', 'Support is optional, and every service remains free to use.', '応援は任意です。すべてのサービスは無料でご利用いただけます。', '支持完全自愿，所有服务均可免费使用。', '支持完全自願，所有服務皆可免費使用。', 'El apoyo es opcional y todos los servicios son gratuitos.', 'Le soutien est facultatif et tous les services restent gratuits.', 'Die Unterstützung ist freiwillig, alle Dienste bleiben kostenlos.', 'Ủng hộ là tùy chọn, mọi dịch vụ đều miễn phí.'],
  close: ['닫기', 'Close', '閉じる', '关闭', '關閉', 'Cerrar', 'Fermer', 'Schließen', 'Đóng'],
  loading: ['응원 페이지를 여는 중이에요…', 'Opening the support page…', '応援ページを開いています…', '正在打开支持页面…', '正在開啟支持頁面…', 'Abriendo la página de apoyo…', 'Ouverture de la page de soutien…', 'Unterstützungsseite wird geöffnet…', 'Đang mở trang ủng hộ…'],
  helpQ: ['결제 화면이 보이지 않으면', 'Payment window not showing?', '決済画面が表示されない場合は', '看不到支付页面？', '看不到付款頁面？', '¿No ves la ventana de pago?', 'La fenêtre de paiement ne s’affiche pas\u00a0?', 'Zahlungsfenster wird nicht angezeigt?', 'Không thấy cửa sổ thanh toán?'],
  newTab: ['새 창에서 열기 ↗', 'Open in a new tab ↗', '新しいタブで開く ↗', '在新标签页打开 ↗', '在新分頁開啟 ↗', 'Abrir en una pestaña nueva ↗', 'Ouvrir dans un nouvel onglet ↗', 'In neuem Tab öffnen ↗', 'Mở trong tab mới ↗'],
  // 실패는 일반 브라우저(광고 차단 · 회사망)에서도 나므로 '기본 브라우저로' 대신 아래 버튼(새 창 · 기본 브라우저)을 가리킴
  fail: ['응원 페이지를 여기서 열지 못했어요. 아래 버튼으로 열어 주세요.', "Couldn't load the support page here. Please use the button below.", '応援ページをここで開けませんでした。下のボタンから開いてください。', '无法在此打开支持页面，请点击下方按钮打开。', '無法在此開啟支持頁面，請點選下方按鈕開啟。', 'No se pudo abrir la página de apoyo aquí. Usa el botón de abajo.', 'Impossible d’ouvrir la page de soutien ici. Utilisez le bouton ci-dessous.', 'Die Unterstützungsseite konnte hier nicht geöffnet werden. Bitte nutze die Schaltfläche unten.', 'Không mở được trang ủng hộ tại đây. Vui lòng dùng nút bên dưới.'],
  inapp: ['앱 안의 브라우저에서는 결제가 안 될 수 있어요. 기본 브라우저로 열어 주세요.', "Payments may not work in this app's browser. Please open it in your default browser.", 'アプリ内ブラウザでは決済できない場合があります。標準のブラウザで開いてください。', '应用内浏览器可能无法完成支付，请用默认浏览器打开。', 'App 內建瀏覽器可能無法完成付款，請用預設瀏覽器開啟。', 'Es posible que el pago no funcione en el navegador de esta app. Ábrelo en tu navegador predeterminado.', 'Le paiement peut échouer dans le navigateur de cette appli. Ouvrez-le dans votre navigateur par défaut.', 'Im App-Browser funktioniert die Zahlung eventuell nicht. Bitte öffne die Seite im Standardbrowser.', 'Thanh toán có thể không hoạt động trong trình duyệt của ứng dụng. Vui lòng mở bằng trình duyệt mặc định.'],
  menu: ['화면의 ⋯ 메뉴에서 ‘브라우저로 열기’를 눌러 주세요.', 'Tap the ⋯ menu and choose ‘Open in browser’.', '画面の ⋯ メニューから「ブラウザで開く」を選んでください。', '请点击页面上的 ⋯ 菜单，选择“在浏览器中打开”。', '請點選畫面上的 ⋯ 選單，選擇「在瀏覽器中開啟」。', 'Toca el menú ⋯ y elige «Abrir en el navegador».', 'Touchez le menu ⋯ puis «\u00a0Ouvrir dans le navigateur\u00a0».', 'Tippe auf das ⋯-Menü und wähle „Im Browser öffnen“.', 'Chạm vào menu ⋯ và chọn “Mở bằng trình duyệt”.'],
  openBrowser: ['기본 브라우저로 열기 ↗', 'Open in browser ↗', 'ブラウザで開く ↗', '用浏览器打开 ↗', '用瀏覽器開啟 ↗', 'Abrir en el navegador ↗', 'Ouvrir dans le navigateur ↗', 'Im Browser öffnen ↗', 'Mở bằng trình duyệt ↗'],
  copy: ['주소 복사', 'Copy link', 'リンクをコピー', '复制链接', '複製連結', 'Copiar enlace', 'Copier le lien', 'Link kopieren', 'Sao chép liên kết'],
  copied: ['주소를 복사했어요', 'Link copied', 'リンクをコピーしました', '已复制链接', '已複製連結', 'Enlace copiado', 'Lien copié', 'Link kopiert', 'Đã sao chép liên kết'],
  thanks1: ['그리운 우리 아이를 보러 오신 길에', 'On your way to visit the little one you miss,', '恋しいうちの子に会いに来てくださった道すがら、', '在来看望思念的毛孩子的路上，', '在來看望思念的毛孩子的路上，', 'Al venir a visitar a tu pequeño que tanto extrañas,', 'En venant rendre visite à votre compagnon qui vous manque tant,', 'Danke, dass du beim Besuch deines Lieblings, den du so vermisst,', 'Trên đường đến thăm bé yêu mà bạn nhớ thương,'],
  thanks2: ['다른 아이들까지 사랑해 주셔서 감사합니다.', 'thank you for loving other animals, too.', 'ほかの子たちまで愛してくださり、ありがとうございます。', '感谢您也关爱其他毛孩子。', '感謝您也關愛其他毛孩子。', 'gracias por querer también a otros animales.', 'merci d’aimer aussi les autres animaux.', 'auch an andere Tiere denkst.', 'cảm ơn bạn đã yêu thương cả những bé khác.'],
};
const PAGE = 'https://buymeacoffee.com/petstarway';
const WIDGET = 'https://www.buymeacoffee.com/widget/page/petstarway?description=' + encodeURIComponent('Support PetStarway') + '&color=' + encodeURIComponent('#FFDD00'); // 공식 위젯 스크립트와 같은 주소 · 속성
const BACK_KEY = 'petstarway.cheer.back.v1';
const KEEP_MS = 30 * 60e3; // 복귀 정보 · 결제 확인을 기다리는 시간
const PROD = /(^|\.)petstarway\.com$/.test(location.hostname);
const UA = navigator.userAgent || '';
const IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ANDROID = /Android/i.test(UA);
const INAPP = /KAKAOTALK/i.test(UA) ? 'kakao' : /Instagram/i.test(UA) ? 'instagram' : /musical_ly|BytedanceWebview|TikTok|trill_/i.test(UA) ? 'tiktok' : /FBAN|FBAV|FB_IAB/i.test(UA) ? 'facebook' : /\bLine\//.test(UA) ? 'line' : /NAVER\(inapp|DaumApps/i.test(UA) ? 'naver' : '';
const T = (k) => TX[k][Math.max(0, LANGS.indexOf(getLang()))] || TX[k][1];

// ---------- 복귀 정보 (같은 탭 새로고침은 sessionStorage, 다른 탭 · 앱 안 브라우저로 돌아온 경우는 localStorage) ----------
const STORES = [() => sessionStorage, () => localStorage];
function readBack() {
  for (const s of STORES) { try { const v = JSON.parse(s().getItem(BACK_KEY) || 'null'); if (v && v.v === 1 && Date.now() - v.at < KEEP_MS) return v; } catch (e) { /* 저장소를 못 쓰면 복귀 없음 */ } }
  return null;
}
function writeBack(v) { const j = JSON.stringify(v); for (const s of STORES) { try { s().setItem(BACK_KEY, j); } catch (e) { /* 저장 못 해도 진행 */ } } }
const newId = () => { const a = new Uint8Array(10); crypto.getRandomValues(a); return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join(''); };
function capture() { // 시트가 열리기 전 모습: 테마 · 위치 · 시선(__slPose) · 확대 · 채널
  let pose = null, zoom = null; const ch = {};
  try { pose = window.__slPose?.get?.() || null; } catch (e) { /* 위치 없이 */ }
  try { zoom = window.petstarwayT1Tp?.zoom?.() ?? null; } catch (e) { /* 확대 없이 */ }
  try { for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); if (k && k.startsWith('petstarway.channel.v1.')) ch[k] = sessionStorage.getItem(k); } } catch (e) { /* 채널 없이 */ }
  return { pose, zoom, ch, theme: pose?.theme || 1 };
}

// ---------- 서버 (본섭만) ----------
let apiP = null;
function api() {
  if (apiP) return apiP;
  const dev = !PROD && new URLSearchParams(location.search).get('cheerApi'); // 로컬 점검용 가짜 서버 (본섭 주소에서는 무시)
  if (dev && /^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(dev)) return (apiP = Promise.resolve(dev.replace(/\/$/, '')));
  return (apiP = import('./account-auth.js').then(({ deployment: d }) => (d?.mode === 'cognito' && d.features?.cheer !== false && typeof d.apiBase === 'string' && d.apiBase ? d.apiBase.replace(/\/$/, '') + '/api/cheer' : null)).catch(() => null));
}
const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
const timeout = (ms) => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);
async function send(type, extra = {}) {
  const base = await api();
  if (!base) return;
  let theme = 1; try { theme = window.__slPose?.get?.()?.theme || 1; } catch (e) { /* 테마1로 셈 */ }
  const body = JSON.stringify({ sid: cur.sid, type, lang: getLang(), tz: tz(), nav: String(navigator.language || '').slice(0, 16), inapp: INAPP, os: IOS ? 'ios' : ANDROID ? 'android' : 'other', theme, ...extra });
  try { if (navigator.sendBeacon && navigator.sendBeacon(base + '/event', new Blob([body], { type: 'text/plain' }))) return; } catch (e) { /* fetch 로 */ }
  fetch(base + '/event', { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit' }).catch(() => {});
}
let pollT = 0, polling = false;
function poll(rec) { // 결제 확인: 시트가 열려 있으면 5초, 닫힌 뒤에는 10초마다, 30분까지. 화면이 숨으면 쉬었다가 돌아오면 바로
  clearTimeout(pollT);
  if (polling || !rec?.sid || rec.done || Date.now() - rec.at > KEEP_MS || document.hidden) return;
  polling = true;
  api().then(async (base) => {
    if (!base) return;
    let ok = false;
    try { const r = await fetch(base + '/status?sid=' + encodeURIComponent(rec.sid), { cache: 'no-store', credentials: 'omit', signal: timeout(8000) }); ok = r.ok && (await r.json()).confirmed === true; } catch (e) { /* 다음에 다시 */ }
    if (ok) { const r = readBack() || rec; r.done = true; r.closed = true; writeBack(r); celebrate(); return; }
    pollT = setTimeout(() => poll(readBack() || rec), sheet.open ? 5000 : 10000);
  }).finally(() => { polling = false; });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { const r = readBack(); if (r && !r.done) poll(r); } });

// ---------- 화면 ----------
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.3-4.4-9.3-8.9C1.3 8.2 3.2 4.8 6.6 4.6c2.1-.1 3.6 1 5.4 3 1.8-2 3.3-3.1 5.4-3 3.4.2 5.3 3.6 3.9 6.8-2 4.5-9.3 8.9-9.3 8.9z" fill="none" stroke="#ffb3c7" stroke-width="2" stroke-linejoin="round"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#ffd77a" stroke="#fff0c4" stroke-width=".8" stroke-linejoin="round"/></svg>';
const css = document.createElement('style');
css.id = 'slCheerCss';
css.textContent = `
#slCheerOpen{position:fixed;z-index:15;top:var(--sl-cheer-top,98px);right:max(14px,env(safe-area-inset-right,0px));display:inline-flex;align-items:center;gap:6px;height:32px;margin:0;padding:0 12px 0 10px;border-radius:999px;border:1px solid var(--sl-cheer-bd,rgba(255,240,224,.36));background:var(--sl-cheer-bg,rgba(22,31,56,.86));color:var(--sl-cheer-fg,#fff6ea);box-shadow:var(--sl-cheer-sh,0 6px 18px rgba(4,8,22,.28));font:600 12.5px/1 var(--font-sans,'Pretendard',sans-serif);letter-spacing:-.01em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
#slCheerOpen svg{width:15px;height:15px;flex:none}
#slCheerOpen:hover{filter:brightness(1.12)}
#slCheerOpen:focus-visible{outline:2px solid #f6d58e;outline-offset:2px}
body:not(.scene-ready) #slCheerOpen,body.sl-photo-mode #slCheerOpen,#slCheerOpen.is-off{opacity:0!important;pointer-events:none!important}
#slCheerSheet{position:fixed;inset:auto 0 0;margin:0 auto;width:min(100%,460px);max-width:100%;max-height:94vh;max-height:94svh;box-sizing:border-box;padding:0;border:1px solid rgba(255,226,170,.28);border-bottom:0;border-radius:22px 22px 0 0;background:linear-gradient(180deg,rgba(30,38,70,.97),rgba(15,20,42,.985));color:#f7efe2;box-shadow:0 -14px 44px rgba(0,0,0,.42);overflow:hidden auto;overscroll-behavior:contain;font-family:var(--font-sans,'Pretendard',sans-serif);transition:transform .24s cubic-bezier(.2,.8,.2,1)}
#slCheerSheet[open]{display:flex;flex-direction:column;animation:slCheerUp .32s cubic-bezier(.2,.8,.2,1)}
#slCheerSheet::backdrop{background:rgba(6,10,24,.38);animation:slCheerDim .3s ease}
#slCheerSheet.is-closing{transform:translateY(102%)}
#slCheerSheet.is-dragging{transition:none}
@keyframes slCheerUp{from{transform:translateY(100%)}to{transform:none}}
@keyframes slCheerDim{from{opacity:0}to{opacity:1}}
#slCheerSheet .sc-grab{flex:none;display:flex;justify-content:center;padding:9px 0 4px;touch-action:none;cursor:grab}
#slCheerSheet .sc-grab span{width:42px;height:4px;border-radius:4px;background:rgba(255,240,220,.38)}
#slCheerSheet .sc-x{position:absolute;top:10px;right:10px;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#f2e6d2;font:400 22px/1 sans-serif;cursor:pointer}
#slCheerSheet .sc-info{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:4px 24px calc(18px + env(safe-area-inset-bottom,0px));min-height:calc(40vh - 17px);min-height:calc(40svh - 17px);box-sizing:border-box}
#slCheerSheet .sc-star{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,rgba(255,226,150,.32),rgba(255,205,110,.08) 70%);border:1px solid rgba(255,214,140,.5);touch-action:none}
#slCheerSheet .sc-star svg{width:24px;height:24px}
#slCheerSheet h2{margin:0;font-size:18px;font-weight:700;line-height:1.35;color:#ffe3a8;touch-action:none}
#slCheerSheet .sc-lead{margin:0;font-size:15px;line-height:1.6;font-weight:600;color:#fff7ea;word-break:keep-all}
#slCheerSheet .sc-rule{width:64px;height:1px;background:linear-gradient(90deg,transparent,rgba(255,214,140,.7),transparent)}
#slCheerSheet .sc-body{margin:0;max-width:34em;font-size:13px;line-height:1.6;color:rgba(246,236,220,.84);word-break:keep-all}
#slCheerSheet .sc-go{margin-top:4px;width:100%;max-width:340px;min-height:48px;border:0;border-radius:14px;background:linear-gradient(180deg,#f9dc9c,#ecbb63);color:#3b2810;font:800 16px/1.2 var(--font-sans,'Pretendard',sans-serif);cursor:pointer;box-shadow:0 6px 18px rgba(236,187,99,.28)}
#slCheerSheet .sc-go:focus-visible,#slCheerSheet .sc-x:focus-visible,#slCheerSheet .sc-help a:focus-visible,#slCheerSheet .sc-help button:focus-visible{outline:2px solid #fff0c4;outline-offset:2px}
#slCheerSheet .sc-note{margin:0;font-size:11.5px;line-height:1.5;color:rgba(240,228,210,.64);word-break:keep-all}
#slCheerSheet .sc-pay{display:flex;flex-direction:column;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom,0px))}
#slCheerSheet .sc-info[hidden],#slCheerSheet .sc-pay[hidden],#slCheerSheet [hidden]{display:none}
#slCheerSheet .sc-head{display:flex;align-items:center;gap:8px;min-height:30px;padding:0 44px 0 6px;font-size:14px;font-weight:700;color:#ffe3a8;touch-action:none}
#slCheerSheet .sc-frame{position:relative;height:min(70vh,640px);height:min(70svh,640px);border-radius:14px;overflow:hidden;background:#fff}
#slCheerSheet .sc-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#slCheerSheet .sc-load{position:absolute;inset:0;display:grid;place-items:center;color:#5a5f6e;font-size:13px;background:#fff}
#slCheerSheet .sc-pay.is-ready .sc-load,#slCheerSheet .sc-pay.is-fail .sc-frame{display:none}
#slCheerSheet .sc-help{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 8px;text-align:center;font-size:12px;line-height:1.5;color:rgba(240,228,210,.78)}
#slCheerSheet .sc-help p{margin:0;flex-basis:100%}
#slCheerSheet .sc-pay.is-fail .sc-help{padding:18px 8px 6px}
#slCheerSheet .sc-pay.is-fail .sc-msg{font-size:14px;color:#fff1d6}
#slCheerSheet .sc-help a,#slCheerSheet .sc-help button{display:inline-flex;align-items:center;min-height:34px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,214,140,.45);background:rgba(255,255,255,.06);color:#ffe3a8;font:600 12.5px var(--font-sans,'Pretendard',sans-serif);text-decoration:none;cursor:pointer}
.sl-cheer-fx{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden}
.sl-cheer-fx .sc-glow{position:absolute;left:50%;top:54%;width:min(72vw,340px);height:min(72vw,340px);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.34),rgba(255,190,90,.12) 45%,transparent 70%);animation:slCheerGlow 3.2s ease forwards}
.sl-cheer-fx i{position:absolute;left:calc(50% + var(--x));top:15%;width:var(--s);height:var(--s);background:radial-gradient(circle at 50% 45%,#fff6cf,#ffd36e 55%,#f0a83a);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);filter:drop-shadow(0 0 6px rgba(255,210,110,.95));opacity:0;animation:slCheerFall var(--d) cubic-bezier(.3,.6,.4,1) var(--t) forwards}
.sl-cheer-fx .sc-thanks{position:absolute;left:50%;top:21%;width:max-content;max-width:min(86vw,380px);box-sizing:border-box;padding:12px 18px 13px;border-radius:16px;background:rgba(18,25,50,.86);border:1px solid rgba(255,214,140,.55);box-shadow:0 10px 30px rgba(0,0,0,.35),0 0 24px rgba(255,200,100,.18);color:#fff4dc;text-align:center;font:600 14.5px/1.55 var(--font-sans,'Pretendard',sans-serif);word-break:keep-all;animation:slCheerMsg 3.6s ease forwards}
.sl-cheer-fx .sc-thanks b{display:block;margin-bottom:6px;color:#ffd77a;font-size:17px;line-height:1}
.sl-cheer-fx .sc-thanks span{display:block}
@keyframes slCheerFall{0%{opacity:0;transform:translate(0,0) rotate(0)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--y)) rotate(200deg)}}
@keyframes slCheerGlow{0%{opacity:0}20%{opacity:1}75%{opacity:1}100%{opacity:0}}
@keyframes slCheerMsg{0%{opacity:0;transform:translate(-50%,8px)}12%{opacity:1;transform:translate(-50%,0)}82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,0)}}
@keyframes slCheerTwinkle{0%,100%{opacity:0}30%,70%{opacity:1}}
/* keep-all 은 한국어 띄어쓰기용: 띄어쓰기가 없는 일본어 · 중국어는 줄을 못 바꿔 화면 밖으로 넘침. auto-phrase 는 일본어를 구절 단위로 끊음(크롬, 안 되는 브라우저는 normal) */
:root:not(:lang(ko)) #slCheerSheet *,:root:not(:lang(ko)) .sl-cheer-fx *{word-break:normal;word-break:auto-phrase}
@media (prefers-reduced-motion:reduce){#slCheerSheet[open]{animation:none}.sl-cheer-fx i{animation-name:slCheerTwinkle}}
`;
document.head.append(css);

const btn = document.createElement('button');
btn.id = 'slCheerOpen';
btn.type = 'button';
btn.setAttribute('aria-haspopup', 'dialog');
btn.innerHTML = HEART + '<span data-k="btn"></span>';
const sheet = document.createElement('dialog');
sheet.id = 'slCheerSheet';
sheet.setAttribute('aria-labelledby', 'slCheerTitle');
sheet.innerHTML = `<div class="sc-grab" aria-hidden="true"><span></span></div>
<button class="sc-x" type="button">×</button>
<section class="sc-info">
  <div class="sc-star">${STAR}</div>
  <h2 id="slCheerTitle" data-k="title"></h2>
  <p class="sc-lead"><span data-k="lead1"></span><br><span data-k="lead2"></span></p>
  <div class="sc-rule" aria-hidden="true"></div>
  <p class="sc-body" data-k="body"></p>
  <button class="sc-go" type="button" data-k="go"></button>
  <p class="sc-note" data-k="note"></p>
</section>
<section class="sc-pay" hidden>
  <div class="sc-head">${STAR.replace('<svg ', '<svg width="16" height="16" ')}<span>Buy Me a Coffee</span></div>
  <div class="sc-frame"><div class="sc-load" data-k="loading"></div></div>
  <div class="sc-help"><p class="sc-msg"></p><p class="sc-menu" hidden></p><a class="sc-ext" rel="noopener"></a><button class="sc-copy" type="button"></button></div>
</section>`;
document.body.append(btn, sheet);
const info = sheet.querySelector('.sc-info'), pay = sheet.querySelector('.sc-pay'), extA = sheet.querySelector('.sc-ext'), copyB = sheet.querySelector('.sc-copy');
const cur = { sid: '', pane: 'info', snap: null, frame: null, frameSid: '', loadT: 0 };

function extHref() { // 앱 안 브라우저에서 기본 브라우저로 넘기는 주소 (iOS 인스타 · 틱톡 · 페이스북은 길이 없어 ⋯ 메뉴 안내 + 주소 복사)
  if (INAPP === 'kakao') return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(PAGE);
  if (INAPP === 'line') return PAGE + '?openExternalBrowser=1';
  if (INAPP && ANDROID) return 'intent://buymeacoffee.com/petstarway#Intent;scheme=https;S.browser_fallback_url=' + encodeURIComponent(PAGE) + ';end';
  return PAGE;
}
function paintHelp() {
  const fail = pay.classList.contains('is-fail'), menu = sheet.querySelector('.sc-menu');
  sheet.querySelector('.sc-msg').textContent = fail ? T('fail') : INAPP ? T('inapp') : T('helpQ');
  menu.hidden = !(INAPP && IOS && INAPP !== 'kakao' && INAPP !== 'line');
  menu.textContent = T('menu');
  extA.textContent = INAPP ? T('openBrowser') : T('newTab');
  extA.href = extHref();
  if (/^https:/.test(extA.href)) extA.target = '_blank'; else extA.removeAttribute('target');
  copyB.textContent = T('copy');
}
function paint() {
  for (const el of document.querySelectorAll('#slCheerOpen [data-k], #slCheerSheet [data-k]')) el.textContent = T(el.dataset.k);
  btn.setAttribute('aria-label', T('btn'));
  sheet.querySelector('.sc-x').setAttribute('aria-label', T('close'));
  paintHelp();
}
paint();
window.addEventListener('petstarway-lang-change', () => setTimeout(paint, 0));

// 마이페이지 버튼 색 · 그림자를 그대로 (테마 꾸미기 10종 · 사용자 색 모두 따라감), 마이페이지가 숨는 화면에서는 같이 숨김
function skin() {
  const m = document.getElementById('myPageOpen');
  if (!m) { btn.classList.add('is-off'); return; }
  const s = getComputedStyle(m);
  btn.classList.toggle('is-off', s.display === 'none' || s.visibility === 'hidden');
  if (m.matches(':hover')) return;
  btn.style.setProperty('--sl-cheer-bg', s.backgroundColor);
  btn.style.setProperty('--sl-cheer-bd', s.borderTopColor);
  btn.style.setProperty('--sl-cheer-fg', s.color);
  btn.style.setProperty('--sl-cheer-sh', s.boxShadow === 'none' ? '0 6px 18px rgba(4,8,22,.28)' : s.boxShadow);
}
skin();
setInterval(skin, 1500);
new MutationObserver(skin).observe(document.body, { attributes: true, attributeFilter: ['data-ui-theme'] });

function showPane(p) { cur.pane = p; info.hidden = p !== 'info'; pay.hidden = p !== 'pay'; }
function openSheet() {
  if (sheet.open) return;
  cur.snap = capture();
  const r = readBack();
  cur.sid = r && !r.done && /^[a-f0-9]{20}$/.test(r.sid) ? r.sid : newId(); // 30분 안에 위젯을 열었던 방문이면(새로고침 뒤 포함) 같은 방문으로 이어 감: 서버 짝짓기가 한 사람을 둘로 세지 않게
  showPane('info');
  sheet.classList.remove('is-closing', 'is-dragging');
  sheet.style.transform = '';
  try { sheet.showModal(); } catch (e) { sheet.setAttribute('open', ''); }
  send('open');
}
function mountFrame() {
  cur.frame?.remove();
  clearTimeout(cur.loadT);
  pay.classList.remove('is-fail', 'is-ready');
  const f = document.createElement('iframe');
  let hard = false;
  const fail = (blocked) => { if (cur.frame !== f) return; hard ||= blocked; if (pay.classList.contains('is-fail')) return; pay.classList.add('is-fail'); paintHelp(); send('fail', { stage: blocked ? 'net' : 'slow' }); };
  f.title = 'Buy Me a Coffee';
  f.setAttribute('allow', 'publickey-credentials-get *; payment *');
  f.addEventListener('load', () => { clearTimeout(cur.loadT); pay.classList.add('is-ready'); if (!hard) pay.classList.remove('is-fail'); paintHelp(); });
  f.src = WIDGET;
  sheet.querySelector('.sc-frame').append(f);
  cur.frame = f; cur.frameSid = cur.sid;
  cur.loadT = setTimeout(() => { if (!pay.classList.contains('is-ready')) fail(false); }, 15000); // 늦게라도 뜨면 위젯을 다시 보여 줌
  // 오프라인 · 차단(광고 차단 · 회사망)이면 브라우저가 iframe 에 오류 화면을 띄우고도 load 를 알림 → 같은 주소에 가벼운 요청을 한 번 보내 닿는지 확인
  // 느린 망에서 12초를 넘긴 것(시간 초과)은 막힘으로 보지 않음 → 위젯이 늦게라도 뜨면 그대로 보여 줌
  fetch(WIDGET, { method: 'HEAD', mode: 'no-cors', cache: 'no-store', credentials: 'omit', signal: timeout(12000) }).catch((e) => fail(!/^(TimeoutError|AbortError)$/.test(e?.name || '')));
  paintHelp();
}
function go() {
  const s = cur.snap || capture();
  const rec = { v: 1, at: Date.now(), sid: cur.sid, theme: s.theme, pose: s.pose, zoom: s.zoom, ch: s.ch, closed: false, done: false };
  writeBack(rec);
  send('go');
  showPane('pay');
  if (!cur.frame || cur.frameSid !== cur.sid || pay.classList.contains('is-fail')) mountFrame(); else paintHelp(); // 지난번에 못 열었으면 다시 시도
  poll(rec);
}
function closeSheet() {
  if (!sheet.open || sheet.classList.contains('is-closing')) return;
  sheet.classList.add('is-closing');
  setTimeout(() => { if (sheet.open) sheet.close(); }, 230);
}
btn.addEventListener('click', (e) => { e.stopPropagation(); openSheet(); });
sheet.querySelector('.sc-go').addEventListener('click', go);
sheet.querySelector('.sc-x').addEventListener('click', closeSheet);
sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
sheet.addEventListener('close', () => {
  sheet.classList.remove('is-closing', 'is-dragging');
  sheet.style.transform = '';
  const r = readBack();
  send('close', { stage: cur.pane, paid: !!(r && r.sid === cur.sid && r.done) });
  if (r && r.sid === cur.sid && !r.closed) { r.closed = true; writeBack(r); } // 화면 안에서 닫았으면 새로고침 때 자리를 되돌리지 않음 (결제 확인은 30분까지 계속)
  document.getElementById('scene')?.focus?.({ preventScroll: true });
});
extA.addEventListener('click', () => {
  send('ext');
  const r = readBack();
  if (r && r.sid === cur.sid) { r.closed = false; writeBack(r); }
});
copyB.addEventListener('click', async () => {
  let ok = false;
  try { await navigator.clipboard.writeText(PAGE); ok = true; } catch (e) {
    try { const ta = document.createElement('textarea'); ta.value = PAGE; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; sheet.append(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) { /* 아래에서 주소를 그대로 보여 줌 */ }
  }
  copyB.textContent = ok ? T('copied') : PAGE;
  setTimeout(paintHelp, 2400);
});

// 아래로 끌어 닫기: 손잡이 · 별 · 제목 · 위젯 머리줄에서 (위젯 안은 결제 화면이 손가락을 받음)
let drag = null, dragEnd = 0;
sheet.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || sheet.classList.contains('is-closing') || !e.target.closest('.sc-grab, .sc-star, #slCheerTitle, .sc-head')) return;
  drag = { id: e.pointerId, y0: e.clientY, t0: performance.now(), dy: 0 };
  try { sheet.setPointerCapture(e.pointerId); } catch (err) { /* 그대로 */ }
  sheet.classList.add('is-dragging');
});
sheet.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dy = Math.max(0, e.clientY - drag.y0);
  sheet.style.transform = drag.dy ? `translateY(${drag.dy}px)` : '';
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { dy, t0 } = drag;
  drag = null;
  dragEnd = performance.now();
  sheet.classList.remove('is-dragging');
  sheet.style.transform = '';
  if (dy > Math.min(140, sheet.offsetHeight * 0.28) || (dy > 40 && dy / Math.max(1, performance.now() - t0) > 0.6)) closeSheet();
}
sheet.addEventListener('pointerup', endDrag);
sheet.addEventListener('pointercancel', endDrag);
// 바깥(어두운 배경) 누르기: 모달 dialog 는 배경 클릭도 자기 자신으로 받음 → 시트 상자 밖 좌표일 때만 닫음 (끌기 직후 클릭은 무시)
sheet.addEventListener('click', (e) => {
  if (e.target !== sheet || performance.now() - dragEnd < 400) return;
  const r = sheet.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet();
});

// ---------- 결제 확인 뒤 감사 연출 (황금빛 별 약 3초 + 감사 문구) ----------
function celebrate() {
  if (document.querySelector('.sl-cheer-fx')) return;
  const run = () => {
    const fx = document.createElement('div');
    fx.className = 'sl-cheer-fx';
    fx.setAttribute('role', 'status');
    const glow = document.createElement('div');
    glow.className = 'sc-glow';
    fx.append(glow);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, spread = Math.min(innerWidth * 0.36, 170);
    for (let i = 0; i < (reduce ? 10 : 28); i++) {
      const st = document.createElement('i'), x = (Math.random() * 2 - 1) * spread;
      st.style.cssText = `--x:${x.toFixed(0)}px;--dx:${((Math.random() * 2 - 1) * 24).toFixed(0)}px;--y:${(34 + Math.random() * 12).toFixed(1)}vh;--d:${(1.6 + Math.random() * 0.5).toFixed(2)}s;--t:${(Math.random() * 1.1).toFixed(2)}s;--s:${(8 + Math.random() * 9).toFixed(0)}px`;
      fx.append(st);
    }
    const msg = document.createElement('div');
    msg.className = 'sc-thanks';
    const b = document.createElement('b'), l1 = document.createElement('span'), l2 = document.createElement('span');
    b.textContent = '★'; b.setAttribute('aria-hidden', 'true');
    l1.textContent = T('thanks1'); l2.textContent = T('thanks2');
    msg.append(b, l1, l2);
    fx.append(msg);
    document.body.append(fx);
    setTimeout(() => fx.remove(), 3900);
  };
  if (sheet.open) { closeSheet(); setTimeout(run, 280); } else run();
}

// ---------- 새로 불러온 뒤 되돌리기 ----------
{
  const back = readBack();
  const skip = /[?&](t4pay|t3seat|mine|previewPay|lhpay|slot|share|invite)=/.test(location.search); // 결제 복귀 · 공유 · 자리 링크가 먼저
  if (back && !back.closed && !skip) {
    try { // 같은 탭이면 이미 있음 → 다른 탭 · 앱 안 브라우저에서 돌아왔을 때만 채움 (테마 · 채널은 원래 코드가 이 값을 읽어 되돌림)
      if (back.theme >= 2 && !sessionStorage.getItem('petstarway.theme.v1')) sessionStorage.setItem('petstarway.theme.v1', String(back.theme));
      for (const [k, v] of Object.entries(back.ch || {})) if (k.startsWith('petstarway.channel.v1.') && typeof v === 'string' && !sessionStorage.getItem(k)) sessionStorage.setItem(k, v);
    } catch (e) { /* 저장소 없음 */ }
    const t0 = Date.now();
    const wait = () => {
      if (document.body.classList.contains('scene-ready') && window.__slPose) {
        Promise.resolve(window.__slPose.restore(back.pose)).catch(() => false).then(() => {
          try { if (Number.isFinite(back.zoom)) window.petstarwayT1Tp?.setZoom?.(back.zoom); } catch (e) { /* 확대는 그대로 */ }
          const r = readBack() || back; r.closed = true; writeBack(r);
        });
        return;
      }
      if (Date.now() - t0 < 90000) setTimeout(wait, 400);
    };
    wait();
  } else if (back && !back.closed && skip) { back.closed = true; writeBack(back); }
  if (back && !back.done) setTimeout(() => poll(readBack() || back), 2500);
}

if (!PROD) window.__slCheer = { open: openSheet, go, close: closeSheet, celebrate, state: () => ({ sid: cur.sid, pane: cur.pane, back: readBack() }) }; // 미리보기 · 로컬 점검용 (본섭 주소에서는 없음)
