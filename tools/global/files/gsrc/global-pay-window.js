// 글로벌 심사판: 실제 결제창(PG) 자리에 뜨는 '결제 직전' 창. 카드 정보를 받지 않고 어떤 결제도 하지 않습니다.
// 결제 모듈과 같은 모양(PswPayWindow(key).payment({customerKey}).requestPayment(req))이라 화면 결제 코드는 그대로 씁니다.
// PG 가 정해지고 시험 키를 받으면 이 파일 대신 그 PG 의 시험 결제창을 붙이면 됩니다.
// 일반 <script> 로도, 모듈로도 읽힐 수 있게 import/export 를 쓰지 않습니다.
(function(){
 if(window.PswPayWindow&&window.PswPayWindow.__pswGlobal)return;
 var TEXT={
  en:{title:'Secure checkout',sub:'Last step before payment',merchant:'Merchant',merchantV:'Rise With More Co., Ltd. (PetStarway), Seoul, Republic of Korea',order:'Order',orderId:'Order number',amount:'Total',charged:'Charged in USD · tax included · no additional fees',method:'Payment method',methodV:'International credit or debit card',once:'One-time payment · No auto-renewal',notice:'Review build: the card payment gateway is not connected yet. No card details are collected and nothing is charged.',pay:'Pay',cancel:'Cancel',doneTitle:'Payment not processed',done:'This review build stops right before payment. No payment was made and your card was not charged. Your order is kept so you can review it again.',back:'Back to PetStarway'},
  ja:{title:'お支払い',sub:'お支払い直前の確認',merchant:'販売事業者',merchantV:'Rise With More Co., Ltd.（PetStarway）、大韓民国ソウル',order:'ご注文',orderId:'注文番号',amount:'合計',charged:'米ドル（USD）で請求 · 税込 · 追加料金なし',method:'お支払い方法',methodV:'海外発行のクレジット/デビットカード',once:'1回払い · 自動更新なし',notice:'審査用ビルド：カード決済ゲートウェイはまだ接続されていません。カード情報は入力されず、請求も発生しません。',pay:'支払う',cancel:'キャンセル',doneTitle:'お支払いは行われていません',done:'この審査用ビルドはお支払いの直前で止まります。請求は発生していません。ご注文内容は保持されます。',back:'PetStarway に戻る'},
  'zh-CN':{title:'安全结账',sub:'付款前的最后一步',merchant:'商户',merchantV:'Rise With More Co., Ltd.（PetStarway），大韩民国首尔',order:'订单',orderId:'订单号',amount:'合计',charged:'以美元（USD）收费 · 含税 · 无额外费用',method:'付款方式',methodV:'国际信用卡或借记卡',once:'一次性付款 · 不自动续费',notice:'审核版本：银行卡支付网关尚未连接。不会收集卡信息，也不会产生任何扣款。',pay:'付款',cancel:'取消',doneTitle:'未进行付款',done:'此审核版本停在付款之前。没有产生任何付款或扣款。您的订单已保留，可再次查看。',back:'返回 PetStarway'},
  'zh-TW':{title:'安全結帳',sub:'付款前的最後一步',merchant:'商家',merchantV:'Rise With More Co., Ltd.（PetStarway），大韓民國首爾',order:'訂單',orderId:'訂單編號',amount:'合計',charged:'以美元（USD）收費 · 含稅 · 無額外費用',method:'付款方式',methodV:'國際信用卡或簽帳金融卡',once:'單次付款 · 不自動續約',notice:'審核版本：信用卡支付閘道尚未連接。不會收集卡片資訊，也不會產生任何扣款。',pay:'付款',cancel:'取消',doneTitle:'未進行付款',done:'此審核版本停在付款之前。沒有產生任何付款或扣款。您的訂單已保留，可再次查看。',back:'返回 PetStarway'},
  ko:{title:'결제',sub:'결제 직전 확인',merchant:'판매자',merchantV:'라이즈위드모어 주식회사(PetStarway), 대한민국 서울',order:'주문',orderId:'주문 번호',amount:'결제 금액',charged:'미국 달러(USD) 청구 · 세금 포함 · 추가 요금 없음',method:'결제 수단',methodV:'해외 발행 신용·체크카드',once:'1회 결제 · 자동 갱신 없음',notice:'심사용 화면: 카드 결제 대행사(PG)가 아직 연결되지 않았습니다. 카드 정보를 받지 않으며 결제되지 않습니다.',pay:'결제하기',cancel:'취소',doneTitle:'결제되지 않았습니다',done:'이 심사용 화면은 결제 직전까지만 진행합니다. 결제나 청구는 없었고, 주문 내용은 그대로 남아 있습니다.',back:'PetStarway 로 돌아가기'}
 };
 function pick(){var l=String(document.documentElement.lang||'en');return TEXT[l]?l:/^zh/i.test(l)?(/tw|hant/i.test(l)?'zh-TW':'zh-CN'):TEXT[l.slice(0,2)]?l.slice(0,2):'en';}
 function money(a){var v=Number(a&&a.value);return (a&&a.currency||'USD')+' '+(isFinite(v)?v.toFixed(2):'-');}
 var CSS='.psw-gpay{box-sizing:border-box;width:min(420px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;margin:auto;padding:0;border:0;border-radius:16px;background:#fff;color:#1f2933;font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 20px 70px rgba(0,0,0,.4)}.psw-gpay::backdrop{background:rgba(8,14,26,.6)}.psw-gpay header{padding:16px 20px;background:#1f2933;color:#fff;border-radius:16px 16px 0 0}.psw-gpay header b{display:block;font-size:17px}.psw-gpay header small{opacity:.8}.psw-gpay section{padding:16px 20px}.psw-gpay dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0}.psw-gpay dt{color:#5b6573}.psw-gpay dd{margin:0;font-weight:600;word-break:break-all}.psw-gpay .amt{font-size:22px}.psw-gpay .muted{display:block;font-weight:400;font-size:12.5px;color:#5b6573}.psw-gpay .cards{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.psw-gpay .cards span{border:1px solid #cfd6df;border-radius:6px;padding:1px 7px;font-size:12px;font-weight:600;color:#3a4553}.psw-gpay .note{margin:14px 0 0;padding:10px 12px;border-radius:10px;background:#fff6e0;color:#5c4400;font-size:13.5px}.psw-gpay .acts{display:flex;gap:8px;padding:0 20px 18px}.psw-gpay button{flex:1;min-height:46px;border-radius:12px;font:600 15px system-ui,sans-serif;cursor:pointer}.psw-gpay .c{border:1px solid #cfd6df;background:#fff;color:#1f2933}.psw-gpay .p{border:0;background:#1d5fbf;color:#fff}';
 function open(req){
  return new Promise(function(resolve,reject){
   var t=TEXT[pick()],doc=document;
   if(!doc.getElementById('pswGlobalPayCss')){var st=doc.createElement('style');st.id='pswGlobalPayCss';st.textContent=CSS;doc.head.appendChild(st);}
   var d=doc.createElement('dialog');d.className='psw-gpay';d.setAttribute('aria-label',t.title);d.setAttribute('data-psw-global-pay','1');
   function el(tag,text,cls){var n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
   function row(dl,k,v,small){var dd=el('dd',v);if(small)dd.appendChild(el('span',small,'muted'));dl.appendChild(el('dt',k));dl.appendChild(dd);return dd;}
   var head=el('header');head.appendChild(el('b',t.title));head.appendChild(el('small',t.sub));
   var body=el('section'),dl=el('dl');
   row(dl,t.merchant,t.merchantV);row(dl,t.order,String(req&&req.orderName||''));row(dl,t.orderId,String(req&&req.orderId||''));
   row(dl,t.amount,money(req&&req.amount),t.charged).classList.add('amt');
   var m=row(dl,t.method,t.methodV,t.once),cards=el('div',null,'cards');['VISA','Mastercard','JCB','AMEX','UnionPay'].forEach(function(n){cards.appendChild(el('span',n));});m.appendChild(cards);
   body.appendChild(dl);body.appendChild(el('p',t.notice,'note'));
   var acts=el('div',null,'acts'),cancel=el('button',t.cancel,'c'),pay=el('button',t.pay+' '+money(req&&req.amount),'p');cancel.type=pay.type='button';acts.appendChild(cancel);acts.appendChild(pay);
   d.appendChild(head);d.appendChild(body);d.appendChild(acts);
   ['keydown','keyup','pointerdown','pointermove','pointerup','wheel','touchstart','touchmove'].forEach(function(ev){d.addEventListener(ev,function(e){e.stopPropagation();});});
   var settled=false;function finish(){if(settled)return;settled=true;try{d.close();}catch(e){}d.remove();reject(Object.assign(Error(t.done),{code:'PAY_PROCESS_CANCELED'}));}
   cancel.onclick=finish;d.addEventListener('cancel',function(e){e.preventDefault();finish();});
   pay.onclick=function(){body.replaceChildren(el('p',t.doneTitle,'amt'),el('p',t.done));var back=el('button',t.back,'p');back.type='button';back.onclick=finish;acts.replaceChildren(back);back.focus();};
   doc.body.appendChild(d);if(d.showModal)d.showModal();else d.setAttribute('open','');pay.focus();
  });
 }
 function PswPayWindow(){return{payment:function(){return{requestPayment:open};}};}
 PswPayWindow.__pswGlobal=true;window.PswPayWindow=PswPayWindow;
})();
