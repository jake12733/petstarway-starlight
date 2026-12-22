#!/usr/bin/env node
// 글로벌 심사판(해외 PG 심사용) 만들기. 국내판 파일은 하나도 바꾸지 않고, 새 이름의 파일만 만듭니다.
//   theme2-gardens-v012/global.html            국내판 index.html 을 바꾼 첫 화면 (영어 기본)
//   theme2-gardens-v012/gsrc/                   src/ 복사본 (USD 2.90 · 국내 결제수단 문구 제거 · 브라우저 모의 서버)
//   theme2-gardens-v012/global/{terms,refund,privacy}/(en/)index.html   영문 정책 (USD)
//   theme2-gardens-v012/global-login.html, global-config.json, global-fonts.css, global-toy-detail.*, global-sample/
// 쓰는 법: node tools/global/build-global.mjs [--out=폴더] [--account=시험계정.json] [--jp-in-links]  (기본 ../global-pg-dist, tools/global/review-account.json)
//   --jp-in-links: 일본 특상법·인도 고충 처리 링크 켜기. 대표가 빈칸([대표 확인])을 채우고 두 쪽을 본섭에 올린 뒤에만
//          node tools/global/build-global.mjs --selftest  (바꾸기 규칙 시험)
// 결제는 global-pay-window.js 의 '결제 직전' 창에서 멈춥니다. 실제 결제·서버·계정 연결 없음.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HERE=import.meta.dirname,REPO=path.resolve(HERE,'../..'),APP=path.join(REPO,'theme2-gardens-v012'),FILES=path.join(HERE,'files');
const args=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return[k,v.length?v.join('='):true];}));
const OUT_ROOT=path.resolve(String(args.out||path.join(REPO,'..','global-pg-dist'))),OUT=path.join(OUT_ROOT,'theme2-gardens-v012');
const TAG='20261222gl1';
const API='https://global-review.invalid/theme2';

// ---------- 글자 바꾸기 규칙 (코드·번역 사전·화면 HTML·정책 공통) ----------
const S='[\\s\\u00a0\\u202f]?',N='2[,.\\u00a0\\u202f ]?900(?!\\d)';
export const TEXT_RULES=[
 // 원화 2,900 → USD 2.90 (모든 언어 표기)
 [new RegExp('(?:₩|KRW)'+S+N,'g'),'USD 2.90'],
 [new RegExp('(?<![\\d.,])'+N+S+'(?:원|ウォン|韩元|韓元|(?:wones|wons|won|Won)(?![a-zA-Z])|₩|KRW)','g'),'USD 2.90'],
 [/USD 2\.90([\s\u00a0]?[（(])KRW[,，、・·]\s?/g,'USD 2.90$1'],
 [/USD 2\.90[\s\u00a0]?[（(]KRW[）)]/g,'USD 2.90'],
 // 세금 표기: 한국 부가세 → 세금 포함 (세무 확인 전 '세금 포함'으로 통일)
 [/부가가치세 포함|부가세 포함|부가세포함/g,'세금 포함'],[/부가가치세|부가세/g,'세금'],
 [/\bVAT[- ]inclusive\b/g,'tax-inclusive'],[/\bVAT included\b/g,'tax included'],[/\bVAT incl\./g,'tax incl.'],[/\bincl\. VAT\b/g,'incl. tax'],[/\b(includ(?:e|es|ing)) VAT\b/g,'$1 tax'],[/\bgồm VAT\b/g,'gồm thuế'],
 [/IVA incluido/g,'impuestos incluidos'],[/IVA incl\./g,'impuestos incl.'],[/TVA (?:incluse|comprise)/g,'taxes incluses'],[/inkl\. MwSt\./g,'inkl. Steuern'],[/inklusive MwSt\./g,'inklusive Steuern'],
 [/含增值税|含增值稅|含加值稅|含營業稅/g,m=>m.includes('税')&&!m.includes('稅')?'含税':'含稅'],[/消費税込/g,'税込'],
 // 국내 결제 대행사·간편결제 이름 → 중립 표현
 [/토스페이·네이버페이\s?/g,''],[/Toss Pay·Naver Pay\s?/g,''],[/카드 · 간편결제/g,'신용·체크카드'],
 [/토스페이먼츠 결제창|토스 결제창/g,'결제창'],[/토스 상점 키/g,'상점 키'],[/토스 테스트/g,'테스트'],[/토스페이먼츠/g,'결제 대행사'],[/(?<!포)토스(?!트)/g,'결제 대행사'],
 [/the Toss Payments (?:payment )?window/g,'the payment window'],[/Toss Payments (?:payment )?window/g,'payment window'],[/the Toss payment window/g,'the payment window'],[/Toss payment window/g,'payment window'],
 [/Toss Paymentsの決済画面|Toss決済画面/g,'決済画面'],[/Toss Payments ?(支付|付款)(窗口|視窗|视窗)/g,'$1$2'],[/Toss (付款|支付)(窗口|視窗|视窗)/g,'$1$2'],
 [/la ventana de Toss Payments/g,'la ventana de pago'],[/la ventana de pago de Toss/g,'la ventana de pago'],[/abrir Toss Payments/g,'abrir la ventana de pago'],[/en Toss Payments/g,'en la ventana de pago'],
 [/la fenêtre Toss Payments/g,'la fenêtre de paiement'],[/la fenêtre de paiement Toss/g,'la fenêtre de paiement'],[/ouvrir Toss Payments/g,'ouvrir la fenêtre de paiement'],[/dans Toss Payments/g,'dans la fenêtre de paiement'],
 [/(im|das) Toss-Payments-Fenster/g,'$1 Zahlungsfenster'],[/um Toss Payments zu öffnen/g,'um das Zahlungsfenster zu öffnen'],[/Toss-Zahlungsfenster/g,'Zahlungsfenster'],
 [/cửa sổ Toss Payments/g,'cửa sổ thanh toán'],[/cửa sổ thanh toán Toss/g,'cửa sổ thanh toán'],[/(mở|trong) Toss Payments/g,'$1 cửa sổ thanh toán'],
 [/to open Toss Payments/g,'to open the payment window'],[/in Toss Payments/g,'in the payment window'],
 // 정책 링크 → 글로벌 영문 정책
 [/(['"])\.\/(terms|privacy|refund)\/index\.html/g,'$1./global/$2/index.html'],
 // '영구 저장' 류(1개월 이용권과 어긋남, 점검 A6): '영구'가 든 줄에서만 고침 (추모 문구 '영원히'는 그대로)
 [/^.*영구.*$/gm,line=>applyRules(line,PERM_RULES)],
];
const PERM_RULES=[
 [/SQLite DB에 영구 저장되고 실제 보안/g,'계정에 저장되고 보안'],[/커스텀 영구 이용권/g,'커스텀 설정'],[/결제하고 영구 저장/g,'저장'],[/영구 저장/g,'저장'],
 [/to save permanently to the SQLite DB and receive a real secure/g,'to save it to your account and receive a secure'],[/Permanent Custom Theme · Pad · Character Pass/g,'Custom Theme · Pad · Character Settings'],[/Permanently save/g,'Save'],[/ permanently\b/g,''],
 [/SQLite DBに永久保存され、本物の/g,'アカウントに保存され、'],[/永久利用パス/g,'設定'],[/永久保存/g,'保存'],
 [/数据将永久保存到SQLite DB，并生成真正的/g,'数据将保存到你的账户，并生成'],[/資料將永久儲存至SQLite DB，並核發真正的/g,'資料將儲存至你的帳戶，並核發'],[/自定义永久通行证/g,'自定义设置'],[/自訂永久通行證/g,'自訂設定'],[/永久(?=保存|儲存)/g,''],
 [/se guardará de forma permanente en la base de datos SQLite y se generará un enlace seguro real/g,'se guardará en tu cuenta y se generará un enlace seguro'],[/Pase permanente de personalización/g,'Personalización'],[/ (?:de forma permanente|para siempre)/g,''],
 [/pour tout enregistrer définitivement dans la base SQLite et obtenir un véritable/g,'pour tout enregistrer dans votre compte et obtenir un'],[/Pass personnalisation permanent/g,'Personnalisation'],[/ définitivement/g,''],
 [/wird alles dauerhaft in der SQLite-Datenbank gespeichert und ein echter, gesicherter/g,'wird alles in deinem Konto gespeichert und ein gesicherter'],[/Dauerhafter Custom-Pass/g,'Individuelle Einstellungen'],[/ dauerhaft/g,''],
 [/dữ liệu sẽ được lưu vĩnh viễn vào SQLite DB và liên kết mời gia đình bảo mật thực/g,'dữ liệu sẽ được lưu vào tài khoản và liên kết mời gia đình bảo mật'],[/Gói tùy chỉnh vĩnh viễn/g,'Tùy chỉnh'],[/Mở khóa vĩnh viễn/g,'Mở khóa'],[/ vĩnh viễn/g,''],
];
// 코드에만: 금액 검사·결제창 통화, 결제 모듈 주소, 장난감 상세 페이지
export const CODE_RULES=[
 [/currency\s*:\s*'KRW'/g,"currency:'USD'"],
 [/((?:amount|value|AMOUNT)\s*(?:!==|===|!=|==|:|=)\s*)2900\b/g,(m,a)=>a+'2.9'],
 [/'https:\/\/js\.tosspayments\.com\/v2\/standard'/g,"new URL('./global-pay-window.js',import.meta.url).href"],
 [/(['"`])toy-detail\.html/g,'$1global-toy-detail.html'],
 // 국내판 src·첫 화면 주소 → 글로벌판
 [/(['"`])\.\.\/src\//g,'$1../gsrc/'],[/(['"`])\/theme2-gardens-v012\/index\.html/g,'$1/theme2-gardens-v012/global.html'],
 // 정책 주소를 글자를 이어 붙여 만드는 곳(로그인 창·사전 운영 관문) → 글로벌 영문 정책
 [/new URL\('\.\.\/'\+(a\.dataset\.policy|doc)\+'\//g,"new URL('../global/'+$1+'/"],
 // \u 로 적힌 한국어 가격 (launch-access.js)
 [/2,900\\uc6d0/g,'USD 2.90'],
 // 결제 모듈 이름: 국내 결제사 이름 대신 글로벌 결제창 이름
 // 채널 배지(지금은 모의 서버가 채널을 안 주어 숨음)
 [/`채널 \$\{/g,'`Channel ${'],[/\}명(?=`)/g,'}'],
 [/\bTossPayments\b/g,'PswPayWindow'],[/\bconst Toss\s*=/g,'const PayWin='],[/\bToss(?=\(|\.)/g,'PayWin'],[/\bToss\b(?! Payments)/g,'payment window'],
];
// 바꾸기 규칙 다음에 적용 (찾는 글이 정확히 1번)
const POST_PATCHES={
 'starlight-more-i18n.js':[
  ['  "원": ["won","ウォン","韩元","韓元","wones","wons","Won","won"],',''], // 홀로 쓰인 '원' 번역(원화 단위)은 글로벌판에 필요 없음
  ['"신용·체크카드": ["Card · Easy pay","カード · 簡単決済","银行卡 · 快捷支付","信用卡 · 快速支付","Tarjeta · Pago rápido","Carte · Paiement express","Karte · Schnellzahlung","Thẻ · Thanh toán nhanh"]','"신용·체크카드": ["Credit or debit card","クレジット・デビットカード","信用卡或借记卡","信用卡或簽帳金融卡","Tarjeta de crédito o débito","Carte de crédit ou de débit","Kredit- oder Debitkarte","Thẻ tín dụng hoặc ghi nợ"]'],
 ],
 'starlight-palace-i18n.js':[['{#0}원 => ₩{0}|{0}ウォン|{0}韩元|{0}韓元|{0} ₩|{0} ₩|{0} ₩|{0} won','']],
 'starlight-lighthouse-library.js':[['<span>할인</span><span>0원</span>','<span>할인</span><span>USD 0.00</span>']],
 // 등대 서고 칸(LH-01-001)도 글로벌 심사판에서는 결제 직전까지 열림 (국내 본섭 서버는 아직 안 받음: 결제 시험 과제)
 'app.js':[['LH-M\\d|PT-M?\\d','LH-M?\\d|PT-M?\\d']],
};
export function applyRules(text,rules){for(const[re,to]of rules)text=text.replace(re,to);return text;}

// 번역 사전에 없어 영어 화면에도 한국어로 보이던 문장(전수 점검 12-22): 결제 전 사진·나이 창, 궁궐 데스크 (필수)/(선택), 노을 언덕 예시 이름, 빈자리 안내
// 순서: [en, ja, zh-CN, zh-TW, es, fr, de, vi]. 국내판도 같은 문제라 담당 창에 넘김
const EXTRA_TX={
 '추모 자리 정보 입력':['Memorial spot details','メモリアル区画の情報入力','填写纪念位置信息','填寫紀念位置資訊','Datos del lugar conmemorativo',"Informations de l'emplacement commémoratif",'Angaben zum Gedenkplatz','Nhập thông tin vị trí tưởng niệm'],
 '추모 자리 정보':['Memorial spot details','メモリアル区画の情報','纪念位置信息','紀念位置資訊','Datos del lugar conmemorativo',"Informations de l'emplacement commémoratif",'Angaben zum Gedenkplatz','Thông tin vị trí tưởng niệm'],
 '결제 전에 사진과 나이를 넣어 주세요. 사진은 추모 자리 액자에 공개로 보여요.':['Please add a photo and age before payment. The photo is shown publicly in the memorial frame.','決済の前に写真と年齢を入力してください。写真は追悼区画のフレームに公開表示されます。','付款前请添加照片和年龄。照片将公开显示在纪念位置的相框中。','付款前請新增照片和年齡。照片將公開顯示在紀念位置的相框中。','Añade una foto y la edad antes de pagar. La foto se muestra públicamente en el marco conmemorativo.',"Ajoutez une photo et l'âge avant le paiement. La photo est affichée publiquement dans le cadre commémoratif.",'Bitte füge vor der Zahlung ein Foto und das Alter hinzu. Das Foto wird öffentlich im Gedenkrahmen angezeigt.','Vui lòng thêm ảnh và tuổi trước khi thanh toán. Ảnh được hiển thị công khai trong khung tưởng niệm.'],
 '이름:':['Name:','名前:','名字：','名字：','Nombre:','Nom :','Name:','Tên:'],
 '나이 (0~100)':['Age (0–100)','年齢（0〜100）','年龄（0~100）','年齡（0~100）','Edad (0–100)','Âge (0–100)','Alter (0–100)','Tuổi (0–100)'],
 'JPG · PNG · WEBP 사진 한 장. 액자에 맞춰 줄여서 올라가요.':['One JPG · PNG · WEBP photo. It is resized to fit the frame.','JPG・PNG・WEBPの写真1枚。フレームに合わせて縮小されます。','一张 JPG · PNG · WEBP 照片，会按相框尺寸缩小。','一張 JPG · PNG · WEBP 照片，會依相框尺寸縮小。','Una foto JPG · PNG · WEBP. Se ajusta al tamaño del marco.','Une photo JPG · PNG · WEBP, redimensionnée pour le cadre.','Ein Foto (JPG · PNG · WEBP). Es wird an den Rahmen angepasst.','Một ảnh JPG · PNG · WEBP, được thu nhỏ cho vừa khung.'],
 '결제 계속하기':['Continue to payment','決済に進む','继续付款','繼續付款','Continuar al pago','Continuer vers le paiement','Weiter zur Zahlung','Tiếp tục thanh toán'],
 '나이를 숫자로 적어 주세요. (0~100)':['Please enter the age as a number (0–100).','年齢を数字で入力してください（0〜100）。','请用数字填写年龄（0~100）。','請用數字填寫年齡（0~100）。','Introduce la edad en números (0–100).',"Saisissez l'âge en chiffres (0–100).",'Bitte gib das Alter als Zahl ein (0–100).','Vui lòng nhập tuổi bằng số (0–100).'],
 '사진을 한 장 골라 주세요.':['Please choose a photo.','写真を1枚選んでください。','请选择一张照片。','請選擇一張照片。','Elige una foto.','Choisissez une photo.','Bitte wähle ein Foto aus.','Vui lòng chọn một ảnh.'],
 '사진 용량이 너무 커요. 다른 사진을 골라 주세요.':['The photo is too large. Please choose another photo.','写真のサイズが大きすぎます。別の写真を選んでください。','照片太大，请选择其他照片。','照片太大，請選擇其他照片。','La foto es demasiado grande. Elige otra.','La photo est trop volumineuse. Choisissez-en une autre.','Das Foto ist zu groß. Bitte wähle ein anderes.','Ảnh quá lớn. Vui lòng chọn ảnh khác.'],
 '(필수)':['(required)','（必須）','（必填）','（必填）','(obligatorio)','(obligatoire)','(Pflichtfeld)','(bắt buộc)'],
 '(선택 · JPG/PNG/WEBP)':['(optional · JPG/PNG/WEBP)','（任意・JPG/PNG/WEBP）','（可选 · JPG/PNG/WEBP）','（選填 · JPG/PNG/WEBP）','(opcional · JPG/PNG/WEBP)','(facultatif · JPG/PNG/WEBP)','(optional · JPG/PNG/WEBP)','(tùy chọn · JPG/PNG/WEBP)'],
 '(선택)':['(optional)','（任意）','（可选）','（選填）','(opcional)','(facultatif)','(optional)','(tùy chọn)'],
 '예: 보리, 콩이, 코코':['e.g. Max, Bella, Coco','例：ポチ、モモ、ココ','例如：豆豆、球球、可可','例如：豆豆、球球、可可','p. ej.: Max, Luna, Coco','ex. : Max, Luna, Coco','z. B. Max, Bella, Coco','Ví dụ: Max, Bella, Coco'],
 '아직 등록되지 않은 빈자리예요. ✨ 자리 등록을 누르면 로그인 후 사진·이름을 남기고 이용할 수 있어요.':['This spot is not registered yet. Tap ✨ Register a spot, sign in, and add a photo and name to use it.','まだ登録されていない空き区画です。✨ 区画登録を押すと、ログイン後に写真と名前を残して利用できます。','这是尚未登记的空位。点击 ✨ 登记位置，登录后即可留下照片和名字使用。','這是尚未登記的空位。點擊 ✨ 登記位置，登入後即可留下照片和名字使用。','Este lugar aún no está registrado. Toca ✨ Registrar un lugar, inicia sesión y añade una foto y un nombre para usarlo.',"Cet emplacement n'est pas encore enregistré. Touchez ✨ Enregistrer un emplacement, connectez-vous et ajoutez une photo et un nom pour l'utiliser.",'Dieser Platz ist noch nicht registriert. Tippe auf ✨ Platz registrieren, melde dich an und füge ein Foto und einen Namen hinzu.','Vị trí này chưa được đăng ký. Nhấn ✨ Đăng ký vị trí, đăng nhập rồi thêm ảnh và tên để sử dụng.'],
};
const TX_ANCHOR="  '테마 엘리베이터': ['Theme Elevator', 'テーマエレベーター', '主题电梯', '主題電梯', 'Ascensor de temas', 'Ascenseur des thèmes', 'Themenaufzug', 'Thang máy chủ đề'],";

// ---------- 파일별 정확한 바꾸기 (찾는 글이 정확히 1번 있어야 함) ----------
const PATCHES={
 // 국내판에 이미 들어간 키(PR #58)는 다시 넣지 않음
 'starlight-extra-i18n.js':[[TX_ANCHOR,t=>{const add=Object.entries(EXTRA_TX).filter(([k])=>!t.includes(JSON.stringify(k)+':')&&!t.includes(`'${k}':`));return add.length?TX_ANCHOR+'\n'+add.map(([k,v])=>'  '+JSON.stringify(k)+': '+JSON.stringify(v)+',').join('\n'):TX_ANCHOR;}]],
 // 주문 확인 창에서 '취소'를 누르면 오류([CAPABILITIES / CLIENT_FLOW_FAILED] 가 붙은 한국어 문장)가 아니라 취소로 보이게. 주문을 만들기 전이라 서버 쪽 일은 없음
 'seat-payment.js':[["if(caps.product==='SEAT_MONTH_SINGLE'&&!await confirmSeatCheckout())throw Error('\\uC785\\uB825\\uC740 \\uC720\\uC9C0\\uB418\\uBA70 \\uACB0\\uC81C\\uB97C \\uC2DC\\uC791\\uD558\\uC9C0 \\uC54A\\uC558\\uC2B5\\uB2C8\\uB2E4.');","if(caps.product==='SEAT_MONTH_SINGLE'&&!await confirmSeatCheckout())throw Object.assign(Error('\\uC785\\uB825\\uC740 \\uC720\\uC9C0\\uB418\\uBA70 \\uACB0\\uC81C\\uB97C \\uC2DC\\uC791\\uD558\\uC9C0 \\uC54A\\uC558\\uC2B5\\uB2C8\\uB2E4.'),{code:'PAY_PROCESS_CANCELED'});"]],
 'startup.js':[
  ["import './gh-pages-backend.js?v=20261215bh1506';","import './global-backend.js?v="+TAG+"';"],
  ["const labels={MODULES:'화면 코드를 불러옵니다…',ACCOUNT:'계정 연결을 확인합니다…',LAYOUT:'정원 배치를 준비합니다…',CHERRY:'중앙 벚꽃 모델을 준비합니다…',FOREST:'숲 모델을 준비합니다…',BUILD:'정원 화면을 구성합니다…'};","const labels={MODULES:'Loading the garden…',ACCOUNT:'Checking your account…',LAYOUT:'Preparing the garden layout…',CHERRY:'Preparing the cherry blossom tree…',FOREST:'Preparing the forest…',BUILD:'Building the garden view…'};"],
  ["title.textContent='별빛 숲으로 연결하고 있어요'","title.textContent='Connecting to the garden'"],
  ["detail.textContent='네트워크 상태를 확인한 뒤 아래 버튼을 눌러 다시 입장해 주세요.'","detail.textContent='Check your network connection, then press the button below to enter again.'"],
  ["retry.textContent='✨ 다시 입장하기'","retry.textContent='✨ Enter again'"],
 ],
 'account-auth.js':[
  ["new URL('../account-config.json',import.meta.url)","new URL('../global-config.json',import.meta.url)"],
  ["export async function createLogin(storage, returnTo = '/', now = Date.now(), provider = null) {","export async function createLogin(storage, returnTo = '/', now = Date.now(), provider = null) {\n  if(deployment.environment==='global-review')return new URL('../global-login.html',import.meta.url).href+'?returnTo='+encodeURIComponent(returnTo); // 글로벌 심사판: 심사용 이메일·비밀번호 로그인 화면"],
 ],
 'deployment.js':[
  ["export function connectionLabel(c){return ","export function connectionLabel(c){if(c.environment==='global-review')return 'Global review site · sample data';return "],
  ["export const ENTRY=location.pathname.endsWith('/index.html')?location.pathname:'/petstarway-starlight/theme2-gardens-v012/index.html';","export const ENTRY=location.pathname.endsWith('/global.html')?location.pathname:'/theme2-gardens-v012/global.html';"],
  ["export function validateDeployment(c,origin){","export function validateDeployment(c,origin){\n if(c?.environment==='global-review'){if(c.mode!=='cognito'||c.apiBase!=='"+API+"'||c.cognito!==null)throw Error('글로벌 심사판 설정이 올바르지 않습니다.');c.allowedOrigin=origin;return c;} // 글로벌 심사판: 브라우저 모의 서버(global-backend.js)에만 연결"],
 ],
 'local-demo.js':[
  ["else if(deployment.mode==='cognito'){if(!switchAccount)sessionStorage.removeItem('petstarway.accountSwitch');const url=new URL('/logout',deployment.cognito.domain);","else if(deployment.mode==='cognito'){if(!switchAccount)sessionStorage.removeItem('petstarway.accountSwitch');if(deployment.environment==='global-review'){location.assign(ENTRY);return;}const url=new URL('/logout',deployment.cognito.domain);"],
 ],
 'starlight-i18n.js':[
  ["  const nav = (typeof navigator !== 'undefined' ? navigator.language || 'ko' : 'ko').toLowerCase();","  return 'en'; // 글로벌 심사판: 처음엔 영어. 직접 고른 언어(저장값)만 따름\n  const nav = (typeof navigator !== 'undefined' ? navigator.language || 'ko' : 'ko').toLowerCase();"],
 ],
 'home-legal-footer.js':[
  ["footer.append(nav);appendBusinessInfo(footer);","if(__GLOBAL_EXTRA_LINKS__)for(const[text,url]of [['Japan: Specified Commercial Transactions Act notice (特定商取引法に基づく表記)','./tokushoho/index.html'],['India: Grievance Officer','./grievance/index.html']]){const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noopener noreferrer';nav.append(a);}footer.append(nav);appendBusinessInfo(footer);"],
 ],
 'my-page.js':[
  ["provider?provider+'로 로그인'","provider?'Signed in with '+provider"],
  // 창 포커스·탭 복귀 재확인에서 바뀐 게 없으면 보던 화면 그대로(결제 내역 등이 첫 화면으로 튕기지 않게)
  ["for(const name of ['petstarway-account-clear','petstarway-account-ready'])window.addEventListener(name,()=>{epoch++;if(name==='petstarway-account-clear'){photoRemovals.clear();profile=null;}if(panel.open)open('home');});","for(const name of ['petstarway-account-clear','petstarway-account-ready'])window.addEventListener(name,e=>{epoch++;if(name==='petstarway-account-clear'){photoRemovals.clear();profile=null;}if(panel.open)open(e?.detail?.revalidate&&e.detail.changed===false?view:'home');});"],
  ["body.append(node('small','다음 로그인에서 Google·카카오 계정 선택을 요청합니다. Apple 계정 전환은 Apple 인증 화면에서 확인해주세요.'));","body.append(node('small','You will be asked to sign in again with an email address and password.'));"],
  ["body.append(node('p','결제 내역 목록 조회는 연결 준비 중입니다. 기존 주문 기록이 삭제된 것은 아닙니다.','mp-empty'));","try{const h=await api('/api/global/orders');if(mark!==epoch)return;const box=node('div',undefined,'mp-group');box.append(node('strong','Purchase history'));for(const o of h.orders){const it=node('div',undefined,'mp-item');it.append(node('strong',o.orderName),node('small',o.currency+' '+Number(o.amount).toFixed(2)+' · '+o.status+' · '+new Date(o.paidAt||o.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})+' · '+o.id));box.append(it);}if(!h.orders.length)box.append(node('p','No purchases yet.','mp-empty'));body.append(box);}catch{body.append(node('p','Purchase history is not available right now.','mp-empty'));}"],
 ],
 'app.js':[
  ["const u=new URL('lh-pay.html',location.href);","const u=new URL('global.html',location.href);"],
 ],
 // 장난감: 결제 직전 주문 확인 창(제작 시작 뒤 단순 변심 환불 제한 동의, B6·B8)을 먼저 띄우고, 결제창 취소는 취소로 보이게
 'toy-payment.js':[
  ["update('SDK_LOAD','토스 결제창을 불러오고 있어요…');","if(!(await (await import('./seat-checkout-consent.js')).confirmSeatCheckout({toy:true}))){stage='SDK_REQUEST';throw Object.assign(Error('USER_CANCEL'),{code:'USER_CANCEL'});}update('SDK_LOAD','토스 결제창을 불러오고 있어요…');"],
  ["code==='USER_CANCEL'?'결제창을 닫았어요.","(code==='USER_CANCEL'||code==='PAY_PROCESS_CANCELED')?'결제창을 닫았어요."],
  // 심사판은 실제 결제가 없으므로, 결제 전에 멈춘 옛 주문은 버리고 새 주문 (취소 뒤 사진을 바꿔도 막히지 않게)
  ["catch(e){notify({stage:e.stage||stage,code:codeOf(e)||'CHECKOUT_FAILED',httpStatus:e.status||null,error:true,message:e.message+' 사진과 입력은 유지됩니다. 동일한 결제 버튼으로 다시 확인할 수 있어요.'});}","catch(e){if(/^(USER_CANCEL|PAY_PROCESS_CANCELED)$/.test(codeOf(e)||''))notify({stage:e.stage||stage,message:'결제를 취소했습니다. 사진과 입력은 유지됩니다.'});else notify({stage:e.stage||stage,code:codeOf(e)||'CHECKOUT_FAILED',httpStatus:e.status||null,error:true,message:e.message+' '+(window.__pswTx||String)('사진과 입력은 유지됩니다. 동일한 결제 버튼으로 다시 확인할 수 있어요.')});}"],
  ["if(pending&&pending.fingerprint!==fingerprint)throw Object.assign(Error('아직 진행 중인 주문이 있어요. 기존 주문의 결과를 먼저 확인해 주세요. 사진과 입력은 보존됩니다.'),{code:'EXISTING_ORDER_INPUT_CHANGED'});","if(pending&&pending.fingerprint!==fingerprint){clearToyPending();pending=null;checkout=null;}"],
 ],
 // 이름 넣기 전 3D 자리 명패: '아이 이름의 자리'는 번역 사전이 못 잡아 한국어로 보이므로 자리 번호만
 'niche-model.js':[
  ["createLipLabelTexture(`${shortSlot} · ${petName}의 자리`)","createLipLabelTexture(petName==='아이 이름'?shortSlot:`${shortSlot} · ${petName}의 자리`)"],
 ],
 // 공방 상태 이름표: 다른 글과 이어 붙여 보여 번역 사전이 못 잡으므로 글로벌판에서는 영어로
 'generation-labels.js':[
  ["photo:'사진',angle:'각도',","photo:'Photo',angle:'angle',"],
  ["states:{REFUNDED:'환불 완료 · 사용 종료',UPLOADED:'사진 저장 완료 · 접수 대기',SUBMITTING:'접수 확인 중',PROCESSING:'제작 중',SAVING_RESULT:'제작 완료 · 결과 저장 중',COMPLETED:'새 모델 완성 · 보관함 저장됨',FAILED:'제작 실패',RESULT_SAVE_FAILED:'결과 저장 실패',RESULT_UNSUPPORTED:'모델 표시 검수 필요',SUBMISSION_UNKNOWN:'접수 여부 확인 필요',UPLOAD_FAILED:'Tripo 사진 전달 실패'}","states:{REFUNDED:'Refunded · use ended',UPLOADED:'Photos saved · waiting to start',SUBMITTING:'Checking submission',PROCESSING:'In production',SAVING_RESULT:'Completed · saving result',COMPLETED:'Completed · saved to My Toys',FAILED:'Production failed',RESULT_SAVE_FAILED:'Result could not be saved',RESULT_UNSUPPORTED:'Model display needs review',SUBMISSION_UNKNOWN:'Submission status needs checking',UPLOAD_FAILED:'Photo transfer failed'}"],
 ],
 'workshop-inspection.js':[
  ["const labels={NOT_CHECKED:'검사 전',CHECKING:'검사 중',PASS:'검사 통과',RETAKE:'사진 교체·재촬영 필요',REVIEW_REQUIRED:'선명한 사진으로 교체 필요',ERROR:'검사 연결 확인 필요',UNKNOWN:'이전 검사 응답 확인 필요',UNAVAILABLE:'사진 검사 AI 연결 준비 중'};","const labels={NOT_CHECKED:'Not checked',CHECKING:'Checking',PASS:'Passed',RETAKE:'Please replace or retake the photo',REVIEW_REQUIRED:'Please use a clearer photo',ERROR:'Check connection needed',UNKNOWN:'Previous check result needs confirming',UNAVAILABLE:'Photo check is not available'};"],
  ["row.textContent='사진 '+(i+1)+' · 확인 중';","row.textContent='Photo '+(i+1)+' · checking';"],
  ["row.textContent='사진 '+(i+1)+' · '+(labels[inspection.status]||'검사 확인 중')+' — '+(inspection.message||'');","row.textContent='Photo '+(i+1)+' · '+(labels[inspection.status]||'Checking')+' — '+(inspection.message||'');"],
  ["row.textContent='사진 '+(i+1)+' · 검사 상태 조회 실패. 사진은 보존돼 있어요.';","row.textContent='Photo '+(i+1)+' · Could not load the check status. Your photo is kept.';"],
 ],
 // 결제 취소 안내: 내부 코드·문장 이어 붙이기를 빼서 번역 사전에 있는 한 문장만 보이게
 'seat-checkout-errors.js':[["const message=safe.message+' ['+safe.stage","const message=safe.canceled?safe.message:safe.message+' ['+safe.stage"]],
 'demo-flow.js':[["status.textContent=(Number.isInteger(e.status)?'HTTP '+e.status+' / ':'')+e.message+' '+rm.retained;","status.textContent=e?.canceled?e.message:(Number.isInteger(e.status)?'HTTP '+e.status+' / ':'')+e.message+' '+rm.retained;"]],
};

// ---------- 도움 함수 ----------
const read=p=>fs.readFileSync(p,'utf8');
// 본섭 /favicon.ico 는 403(국내 fix/favicon 승인 대기)이라 심사판 HTML 에는 아이콘을 직접 넣음(개발자 도구에 403 안 뜨게)
// 심사판 HTML 은 검색에 안 나오게 noindex (결제 연결 전 화면)
const ICON='<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 100 100%27%3E%3Ctext y=%27.9em%27 font-size=%2790%27%3E%F0%9F%90%BE%3C/text%3E%3C/svg%3E">';
function write(rel,data){if(rel.endsWith('.html')&&typeof data==='string'&&!/rel="?(shortcut )?icon/i.test(data)){if(!data.includes('</head>'))throw Error(rel+': </head> 없음');data=data.replace('</head>',ICON+'</head>');}if(rel.endsWith('.html')&&typeof data==='string'&&!/name="robots"/i.test(data))data=data.replace('</head>','<meta name="robots" content="noindex"></head>');const p=path.join(OUT,rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);}
function patch(name,text,list=PATCHES){for(const[find,to]of list[name]||[]){const n=text.split(find).length-1;if(n===0&&typeof to==='string'&&text.split(to).length===2)continue; // 같은 수정이 원본에 이미 들어옴(국내판에서 고침)
 if(n!==1)throw Error(`패치 실패: ${name} 에서 찾는 글이 ${n}번 (1번이어야 함): ${find.slice(0,80)}`);text=text.replace(find,()=>typeof to==='function'?to(text):to);}return text;}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);}

// ---------- 정책 페이지: 영문판을 USD 로, 상대 주소는 절대 주소로 ----------
// 원문(바꾸기 규칙 전)에 적용. 띄어쓰기·줄바꿈은 어떤 공백이든 맞춤
const POLICY_PATCHES={
 terms:[
  ['All prices are in Korean won (KRW), include VAT, and are charged in KRW.','On this global site, all prices are in US dollars (USD), include applicable taxes, and are charged in USD.'],
  ["Refunds are made in KRW to the original payment method, so the amount in your card's billing currency may differ from the original charge because of exchange-rate changes.",'Refunds are made in USD to the original payment method. If your card is billed in another currency, the amount shown by your card issuer may differ from the original charge because of exchange-rate changes.'],
  ['Fractions of less than KRW 1 are rounded up','Fractions of less than USD 0.01 (one cent) are rounded up'],
 ],
 refund:[
  ['Rounded up to the nearest won','Rounded up to the nearest cent'],
  ['KRW 967 is refunded','USD 0.97 is refunded'],
  ["If a card issued outside Korea was used, the refund is also made in KRW, based on the amount paid, to the original payment method, and the amount in the card's billing currency may differ from the original charge depending on the card issuer's exchange rate.","Refunds are made in USD, based on the amount paid, to the original payment method. If your card is billed in another currency, the refunded amount may differ from the original charge depending on the card issuer's exchange rate."],
 ],
 privacy:[
  ['<tr><td>Toss Payments Co., Ltd. (토스페이먼츠 주식회사)</td><td>Payment, cancellation and refund processing</td><td>Card payment approval, inquiry, cancellation and refund are processed through the Toss Payments standard payment window. Payment details such as card numbers are entered directly with Toss Payments, and automatic payment (billing keys) is not used.</td></tr>','<tr><td>Payment service provider (card payment gateway for the global site)</td><td>Payment, cancellation and refund processing</td><td>Card payment approval, inquiry, cancellation and refund are processed in the payment service provider\'s secure payment window. Card numbers and other payment details are entered directly with the payment service provider and are not stored by the Company. Automatic payment (billing keys) is not used.</td></tr>'],
  ['Cookies used by login providers and Toss Payments on their','Cookies used by login providers and the payment service provider on their'],
 ],
};
const loose=s=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+'));
function policyPage(doc){
 const srcRel=`${doc}/en/index.html`,base=new URL(`https://x/theme2-gardens-v012/${srcRel}`);
 let html=read(path.join(APP,srcRel));
 for(const[find,to]of POLICY_PATCHES[doc]){const re=loose(find);if(!re.test(html))throw Error(`정책 패치 실패: ${doc} ${find}`);html=html.replace(re,()=>to);}
 html=applyRules(html,TEXT_RULES);
 // 해외 고객용 표기(PG 체크리스트 B1): 주소 끝에 나라, 전화는 국가번호 형식. 값은 business-info.js 영문판과 같음
 html=html.replace(/Seoul \(Dangsan-dong 5-ga, Dmore Tower\)( |<br>)\(서울/g,'Seoul (Dangsan-dong 5-ga, Dmore Tower), Republic of Korea$1(서울').replace(/(?<![\d+:-])010-5840-1229/g,'+82 10-5840-1229');
 // '한국어 원문이 우선' 문장: 글로벌(USD) 가격·통화는 이 영문판을 따르게 (대표 확인 항목)
 html=html.replace(/If there is any inconsistency, the Korean version \(\s*<a [^>]*>한국어 원문<\/a>\s*\) prevails\./g,'This English version applies to purchases on the PetStarway global site, which are priced and charged in US dollars (USD). For other matters, if there is any inconsistency with the Korean version, the Korean version prevails.');
 html=html.replace(/(href|src)="([^"#][^"]*)"/g,(m,attr,v)=>{
  if(/^(?:[a-z]+:|\/\/)/i.test(v))return m;
  const u=new URL(v,base),p=u.pathname,doc2=/^\/theme2-gardens-v012\/(terms|privacy|refund)\/(?:en\/)?(?:index\.html)?$/.exec(p);
  if(doc2)return `${attr}="/theme2-gardens-v012/global/${doc2[1]}/index.html${u.hash}"`;
  if(p==='/theme2-gardens-v012/'||p==='/theme2-gardens-v012/index.html'||p==='/')return `${attr}="/theme2-gardens-v012/global.html"`;
  return `${attr}="${p}${u.search}${u.hash}"`;
 });
 // 글로벌판은 맞춤 장난감을 USD 2.90 상품으로 보여 줌(대표 요청): '아직 판매 안 함' 문장을 빼서 화면과 정책이 어긋나지 않게(대표 확인 항목)
 const toyRe=/ Custom [Tt]oys? are not yet on sale; when sales begin, this will be announced on the order screen and in (?:this document|this Policy|the relevant policies)\./g;
 if(!toyRe.test(html))throw Error(`정책 장난감 문장 못 찾음: ${doc}`);
 html=html.replace(toyRe,'');
 // 자기 자신을 가리키는 '한국어' 링크 빼기(국내 한국어판은 원화 가격이라 심사판에서 잇지 않음)
 const langRe=new RegExp(`<p class="meta"><a href="/theme2-gardens-v012/global/${doc}/index\\.html">한국어</a> · English</p>`);
 if(!langRe.test(html))throw Error(`정책 언어 줄 못 찾음: ${doc}`);
 html=html.replace(langRe,'<p class="meta">English</p>');
 html=html.replace(/<html lang="[^"]*"/,'<html lang="en"');
 for(const rel of[`global/${doc}/index.html`,`global/${doc}/en/index.html`])write(rel,html);
}

// ---------- 장난감 예시: 크기(bounds)를 모델 자료에서 계산 ----------
function toyMeta(dir){
 const info=JSON.parse(read(path.join(dir,'entrance.json'))),buf=fs.readFileSync(path.join(dir,'entrance.bin')),data=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength);
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const part of info.parts){const v=new Float32Array(data,part.vertexOffset,part.vertexCount*8);
  for(const m of part.instances)for(let i=0;i<part.vertexCount;i++){const x=v[i*8],y=v[i*8+1],z=v[i*8+2],w=[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],w[k]);hi[k]=Math.max(hi[k],w[k]);}}}
 return{bounds:hi.map((h,k)=>+(h-lo[k]).toFixed(5)),triangles:info.triangles};
}

// ---------- 검사: 금지 글자 · import 경로 · 국내판 주소 ----------
const FORBIDDEN=[
 ['2,900 계열',/(?<![\d.])2[,.\u00a0\u202f ]900(?!\d)/g],
 ['₩',/₩/g],['KRW',/\bKRW\b/g],['원화 금액',/\d\s?원(?=[\s.,)"'<·]|$)/g],['엔화/위안 표기의 원',/[\d}]\s?(?:ウォン|韩元|韓元)/g],['won',/\d\s?wons?\b|\bwones?\b|"won"/g],
 ['Toss·토스(글자)',/\bToss|토스(?!트)|トスペイ|トス決済|托斯/g],
 ['국내 결제수단',/네이버페이|Naver ?Pay|카카오페이|Kakao ?Pay|PAYCO|페이코|간편결제|계좌이체|가상계좌|무통장|휴대폰 ?결제(?!창)|Easy ?pay|簡単決済|快捷支付|快速支付|Pago rápido|Paiement express|Schnellzahlung|Thanh toán nhanh/gi],
 ['영구(A6)',/영구 저장|永久保存|永久儲存|[Pp]ermanently save|saved permanently/g],
 ['부가세·VAT',/부가세|부가가치세|\bVAT\b|IVA\b|\bTVA\b|MwSt|增值|加值/g],
];
function scan(files){
 const report=[];
 for(const f of files){const t=read(f).replace(/\\u([0-9a-fA-F]{4})/g,(m,h)=>String.fromCharCode(parseInt(h,16)));for(const[name,re]of FORBIDDEN){const hits=[...t.matchAll(re)];if(hits.length)report.push({file:path.relative(OUT,f),name,count:hits.length,sample:hits.slice(0,3).map(h=>t.slice(Math.max(0,h.index-50),h.index+50).replace(/\s+/g,' '))});}}
 return report;
}
function checkImports(){
 const bad=[];
 for(const f of walk(path.join(OUT,'gsrc')).filter(f=>f.endsWith('.js'))){
  const t=read(f);
  for(const m of t.matchAll(/(?:\bimport\s*(?:[\w*{}\s,$]+from\s*)?|\bimport\(\s*)['"]([^'"]+)['"]/g)){
   const spec=m[1].split('?')[0];if(!spec.startsWith('.'))continue;
   const target=path.resolve(path.dirname(f),spec),rel=path.relative(OUT,target).replace(/\\/g,'/');
   const ok=fs.existsSync(target)||fs.existsSync(path.join(APP,rel));
   if(!ok)bad.push(`${path.relative(OUT,f)} → ${m[1]}`);
   if(rel.startsWith('src/'))bad.push(`${path.relative(OUT,f)} → 국내판 src 를 부름: ${m[1]}`);
  }
  for(const m of t.matchAll(/['"`](\/theme2-gardens-v012\/(?:src\/|index\.html|lh-pay\.html|payment\/|toy-payment\/)[^'"`]*)/g))bad.push(`${path.relative(OUT,f)} → 국내판 주소: ${m[1]}`);
 }
 return bad;
}

// ---------- 만들기 ----------
function build(){
 const account=path.resolve(String(args.account||path.join(HERE,'review-account.json'))); // --account= 은 로컬 시험용 임시 계정
 if(!fs.existsSync(account))throw Error('tools/global/review-account.json 이 없습니다 (심사용 계정 해시).');
 const extra=!!args['jp-in-links']&&fs.existsSync(path.join(APP,'tokushoho','index.html'))&&fs.existsSync(path.join(APP,'grievance','index.html'));
 fs.mkdirSync(OUT_ROOT,{recursive:true});for(const n of fs.readdirSync(OUT_ROOT))fs.rmSync(path.join(OUT_ROOT,n),{recursive:true,force:true}); // 폴더 자체는 두고 안만 비움(열려 있어도 됨)
 // 1) src → gsrc (바꾸기 규칙 + 패치)
 for(const f of walk(path.join(APP,'src'))){
  const rel=path.relative(path.join(APP,'src'),f).replace(/\\/g,'/'),name=path.basename(f);
  if(name==='gh-pages-backend.js')continue; // 글로벌판은 global-backend.js 를 씀
  if(!/\.(js|mjs|css|json|html)$/.test(name)){write('gsrc/'+rel,fs.readFileSync(f));continue;}
  let t=read(f);t=patch(rel,t);t=applyRules(t,TEXT_RULES);if(/\.m?js$/.test(name))t=applyRules(t,CODE_RULES);t=patch(rel,t,POST_PATCHES);
  write('gsrc/'+rel,t);
 }
 for(const name of[...Object.keys(PATCHES),...Object.keys(POST_PATCHES)])if(!fs.existsSync(path.join(APP,'src',name)))throw Error('패치 대상 없음: '+name);
 // 2) 글로벌 전용 파일 (덮어쓰기 포함)
 for(const f of walk(FILES)){const rel=path.relative(FILES,f).replace(/\\/g,'/');write(rel,read(f).replaceAll('__GLOBAL_EXTRA_LINKS__',String(extra)));}
 for(const f of walk(path.join(OUT,'gsrc')).filter(f=>f.endsWith('.js'))){const t=read(f);if(t.includes('__GLOBAL_EXTRA_LINKS__'))fs.writeFileSync(f,t.replaceAll('__GLOBAL_EXTRA_LINKS__',String(extra)));}
 // 3) 첫 화면 global.html
 let html=read(path.join(APP,'index.html'));
 const reporter=/<script>\/\* 손님 화면 오류 → 운영 관제실[\s\S]*?<\/script>/;
 if(!reporter.test(html))throw Error('index.html: 오류 보고 스크립트를 못 찾음');
 html=html.replace(reporter,''); // 심사판 오류가 본섭 관제실·자동 수정 흐름에 섞이지 않게
 if(!html.includes('<meta charset="utf-8">'))throw Error('index.html: meta charset 없음');
 html=html.replace('<meta charset="utf-8">',`<meta charset="utf-8"><script src="gsrc/global-boot.js?v=${TAG}"></script>`);
 html=html.replace(/<html lang="ko"/,'<html lang="en"').replace(/(src|href)="src\//g,'$1="gsrc/').replace(/account-config\.json/g,'global-config.json').replace(/fonts\.css\?v=20261222i18n1/g,`global-fonts.css?v=${TAG}`);
 html=html.replace(/<title>[^<]*<\/title>/,'<title>PetStarway · Online memorial garden for pets</title>');
 // 머리글 로고가 국내판(index.html, 한국어·실결제)으로 보내지 않게
 if(!html.includes('<header><a href="index.html">'))throw Error('index.html: 머리글 링크를 못 찾음');
 html=html.replace('<header><a href="index.html">','<header><a href="global.html">');
 html=applyRules(html,TEXT_RULES);
 write('global.html',html);
 // 4) 장난감 상세 페이지
 let td=read(path.join(APP,'toy-detail.html'));
 td=td.replace('<html lang="ko"','<html lang="en"').replace('<meta charset="utf-8">',`<meta charset="utf-8"><script src="gsrc/global-boot.js?v=${TAG}"></script>`).replace('src="toy-detail.js"',`src="global-toy-detail.js?v=${TAG}"`);
 write('global-toy-detail.html',td);
 let tj=read(path.join(APP,'toy-detail.js')).replace(/(['"])\.\/src\//g,'$1./gsrc/');
 if(!tj.includes("home.href='./index.html'"))throw Error('toy-detail.js: 돌아가기 링크를 못 찾음');
 tj=tj.replace("home.href='./index.html'","home.href='./global.html'"); // 국내판 대신 글로벌 첫 화면으로
 write('global-toy-detail.js',`import './gsrc/global-backend.js?v=${TAG}';\n`+applyRules(applyRules(tj,TEXT_RULES),CODE_RULES));
 // 5) 글꼴 css (본섭보다 새 판), 설정
 write('global-fonts.css',read(path.join(APP,'fonts.css')));
 const acct=JSON.parse(read(account));
 write('global-config.json',JSON.stringify({mode:'cognito',environment:'global-review',allowedOrigin:'https://petstarway.com',apiBase:API,development:false,cognito:null,prelaunchPrivate:false,loginProviders:{google:false,kakao:false,apple:false,email:true},features:{siteStats:false},seatPayments:{mode:'global-review',amount:2.9,currency:'USD'},reviewAccount:{email:acct.email,salt:acct.salt,iterations:acct.iterations,hash:acct.hash}},null,1)+'\n');
 // 6) 정책 3종
 for(const d of['terms','refund','privacy'])policyPage(d);
 // 7) 심사용 예시 자료
 fs.mkdirSync(path.join(OUT,'global-sample','toy'),{recursive:true});
 fs.copyFileSync(path.join(APP,'qa-synthetic-pet.png'),path.join(OUT,'global-sample','pet-photo.png'));
 const toyDir=path.join(APP,'showroom-example');
 for(const f of fs.readdirSync(toyDir))fs.copyFileSync(path.join(toyDir,f),path.join(OUT,'global-sample','toy',f));
 write('global-sample/toy/meta.json',JSON.stringify(toyMeta(toyDir))+'\n');
 // 8) 검사
 const textFiles=walk(OUT).filter(f=>/\.(js|html|json|css)$/.test(f)&&!f.includes(path.sep+'global-sample'+path.sep));
 const leftovers=scan(textFiles),imports=checkImports();
 // 9) 올릴 목록 (본섭에 아직 없는 새 3D 모델 7개 포함)
 const models=['assets/theme6/models/jp-bell.dr.glb','assets/theme6/models/jp-deer.dr.glb','assets/theme6/models/jp-shoro.dr.glb','assets/theme8/models/india-bell.dr.glb','assets/theme8/models/india-cow.dr.glb','assets/theme8/models/india-lamp.dr.glb','assets/theme8/models/india-mandapa.dr.glb'];
 const rows=walk(OUT).map(f=>({key:'theme2-gardens-v012/'+path.relative(OUT,f).replace(/\\/g,'/'),file:f}));
 for(const m of models)rows.push({key:'theme2-gardens-v012/'+m,file:path.join(APP,m)});
 if(extra)for(const d of['tokushoho','grievance'])for(const f of walk(path.join(APP,d)))rows.push({key:'theme2-gardens-v012/'+path.relative(APP,f).replace(/\\/g,'/'),file:f});
 const manifest=rows.map(r=>{const b=fs.readFileSync(r.file);return{key:r.key,bytes:b.length,md5:crypto.createHash('md5').update(b).digest('hex')};}).sort((a,b)=>a.key.localeCompare(b.key));
 fs.writeFileSync(path.join(OUT_ROOT,'upload-manifest.json'),JSON.stringify({tag:TAG,extraLinks:extra,files:manifest},null,1));
 return{files:manifest.length,bytes:manifest.reduce((s,r)=>s+r.bytes,0),leftovers,imports,extra};
}

function selftest(){
 const cases=[
  ['2,900원 결제하기','USD 2.90 결제하기'],['Pay ₩2,900','Pay USD 2.90'],['for KRW 2,900 (VAT included)','for USD 2.90 (tax included)'],['₩2,900 (KRW, VAT included)','USD 2.90 (tax included)'],
  ['2,900韩元（KRW，含增值税）','USD 2.90（含税）'],['2,900ウォン（KRW・税込）','USD 2.90（税込）'],['2 900 ₩ pour 1 mois','USD 2.90 pour 1 mois'],['2.900 wones','USD 2.90'],['2,900 won.','USD 2.90.'],
  ['결제하기를 누르면 토스페이먼츠 결제창이 열려요.','결제하기를 누르면 결제창이 열려요.'],['Please complete payment in the Toss Payments window','Please complete payment in the payment window'],
  ['Bitte im Toss-Payments-Fenster bezahlen','Bitte im Zahlungsfenster bezahlen'],['토스트 메시지','토스트 메시지'],['포토스팟','포토스팟'],['12,900원','12,900원'],['29000','29000'],
  ["a.href='./terms/index.html'","a.href='./global/terms/index.html'"],
 ];
 for(const[from,to]of cases){const got=applyRules(from,TEXT_RULES);if(got!==to)throw Error(`규칙 시험 실패: ${from} → ${got} (기대 ${to})`);}
 const code=[["amount!==2900","amount!==2.9"],["value:2900}","value:2.9}"],["currency:'KRW'","currency:'USD'"],["setTimeout(f,2900)","setTimeout(f,2900)"]];
 for(const[from,to]of code){const got=applyRules(from,CODE_RULES);if(got!==to)throw Error(`코드 규칙 시험 실패: ${from} → ${got}`);}
 console.log('selftest 통과: 글자 규칙 '+cases.length+'개, 코드 규칙 '+code.length+'개');
}

if(args.selftest)selftest();
else{
 selftest();
 const r=build();
 console.log(`만듦: ${OUT_ROOT}  파일 ${r.files}개 ${(r.bytes/1048576).toFixed(2)}MB (새 모델 7개 포함) · 일본/인도 링크 ${r.extra?'있음':'없음(--jp-in-links 없거나 페이지 없음)'}`);
 console.log(`import 경로 문제: ${r.imports.length}건`);for(const b of r.imports.slice(0,40))console.log('  - '+b);
 console.log(`금지 글자 남음: ${r.leftovers.length}건`);for(const l of r.leftovers)console.log(`  - ${l.file} [${l.name}] ${l.count}회: ${l.sample.join(' | ')}`);
 if(r.imports.length)process.exitCode=1;
}
