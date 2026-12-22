// 2026-12-22 PG 심사 대비: 결제 전 주문 확인·동의 창 (상품·금액·이용기간·자동결제 없음·청약철회·만 19세·정책 링크·동의 체크).
// 동의에 체크하고 'USD 2.90 결제하기'를 눌러야 true. 다른 코드가 창을 닫아도 false 로 끝나 busy 가 풀립니다.
// <dialog>를 못 쓰는 브라우저는 같은 요약을 확인창으로 묻습니다.
import {businessInfo} from './business-info.js';
import {getLang} from './legal-i18n.js?v=20261222usd1';

// 서버 shop/product-entitlements.mjs monthAfter 와 같은 계산: 한국시간 다음 달 같은 일시, 그날이 없으면 그 달 말일
export function monthAfter(at){const d=new Date(at+9*3600000),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.getTime()-9*3600000;}

const css='.psw-consent{box-sizing:border-box;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:22px 20px 18px;border:0;border-radius:16px;background:#fff;color:#24303d;font:15px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;box-shadow:0 18px 60px rgba(0,0,0,.35)}.psw-consent::backdrop{background:rgba(10,16,28,.55)}.psw-consent h2{margin:0 0 12px;font-size:19px;color:#24303d}.psw-consent dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 12px}.psw-consent dt{color:#5b6573}.psw-consent dd{margin:0;font-weight:600}.psw-consent dd small{display:block;font-weight:400;color:#5b6573}.psw-consent ul{margin:0 0 12px;padding-left:18px;font-size:13.5px;color:#3a4553}.psw-consent li{margin:4px 0}.psw-consent nav{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0 0 12px;font-size:14px}.psw-consent a{color:#1d5fbf}.psw-consent label{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:#f2f5f9;font-size:14px;cursor:pointer}.psw-consent label input{width:20px;height:20px;margin:2px 0 0;flex:none}.psw-consent-seller{margin:10px 0 0;font-size:12.5px;color:#5b6573}.psw-consent-actions{display:flex;gap:8px;margin-top:14px}.psw-consent button{flex:1;min-height:46px;border-radius:12px;font:600 15px system-ui,sans-serif;cursor:pointer}.psw-consent-cancel{border:1px solid #cfd6df;background:#fff;color:#24303d}.psw-consent-pay{border:0;background:#24303d;color:#fff}.psw-consent-pay:disabled{opacity:.4;cursor:not-allowed}';
// 화면 번역기(starlight-extra-i18n.js)가 window.__pswTx 로 내놓는 번역 함수. 없으면 한국어 그대로
const tr=s=>{try{return globalThis.__pswTx?globalThis.__pswTx(s):s;}catch{return s;}};

export function confirmSeatCheckout({renew=false,endsAt=NaN,now=Date.now(),doc=globalThis.document}={}){
 if(typeof HTMLDialogElement!=='function'||!doc?.body)return Promise.resolve(globalThis.confirm(tr('추모 자리 1개월 이용권은 USD 2.90(부가세 포함) 1회 결제이며 자동결제는 없습니다. 이용기간은 결제 완료 시각(연장은 지금 끝나는 시각)부터 1개월입니다. 결제 후 7일 이내 청약철회, 이용 중 해지 시 남은 기간 일할 환불(환불정책 기준). 만 19세 이상이고 이용약관·환불정책에 동의하면 확인을 눌러 결제창으로 계속합니다.')+'\n'+tr('판매자')+': '+tr(businessInfo.name)));
 const lang=getLang(),known=!renew||endsAt>now,end=monthAfter(renew&&endsAt>now?endsAt:now);
 const fmt=t=>{try{return new Intl.DateTimeFormat(lang==='ko'?'ko-KR':lang,{timeZone:'Asia/Seoul',dateStyle:'long',timeStyle:'short'}).format(t);}catch{return new Date(t).toISOString();}};
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=tr(text);if(cls)n.className=cls;return n;};
 if(!doc.getElementById('pswConsentStyle')){const s=doc.createElement('style');s.id='pswConsentStyle';s.textContent=css;doc.head.append(s);}
 const dialog=el('dialog',null,'psw-consent'),title=el('h2','주문 내용 확인'),dl=el('dl'),period=el('dd'),notes=el('ul'),nav=el('nav'),label=el('label'),box=el('input'),seller=el('p',null,'psw-consent-seller'),mail=doc.createElement('a'),actions=el('div',null,'psw-consent-actions'),cancel=el('button','취소','psw-consent-cancel'),pay=el('button','USD 2.90 결제하기','psw-consent-pay');
 title.id='pswConsentTitle';dialog.setAttribute('aria-labelledby',title.id);
 period.append(el('span',renew?'지금 이용기간이 끝나는 시각부터 1개월 연장':'결제 완료 시각부터 1개월'));
 // 새 등록은 지금 결제한다고 보고 예상 종료를, 연장은 서버와 같은 '지금 끝나는 시각 + 1개월'을 보여줌 (연장인데 끝나는 시각을 모르면 날짜 줄 생략)
 if(known){const small=el('small');small.append(el('span',renew?'연장 후 종료':'예상 종료'),': '+fmt(end)+' ',el('span','(한국시간)'));period.append(small);}
 for(const[k,v]of[['상품',renew?'추모 자리 1개월 연장':'추모 자리 1개월 이용권'],['결제 금액','USD 2.90 (부가세 포함)'],['이용기간',period],['결제 방식','1회 결제 · 자동결제·자동갱신 없음']])dl.append(el('dt',k),typeof v==='string'?el('dd',v):v);
 for(const t of['이용기간이 끝나도 자동으로 결제되지 않습니다. 계속 이용하려면 직접 다시 결제합니다.','결제 후 7일 이내에는 청약철회를 신청할 수 있습니다. 이용 중 해지하면 신청일을 포함한 남은 기간을 일할 계산해 환불하며 수수료는 빼지 않습니다. 자세한 기준은 환불정책을 따릅니다.',...(renew?[]:['새 자리에 등록한 사진·이름·나이는 공개되며, 기존 비공개 기록은 그대로 보존됩니다.'])])notes.append(el('li',t));
 nav.setAttribute('aria-label',tr('정책'));
 for(const[name,text]of[['terms','이용약관'],['refund','환불정책'],['privacy','개인정보처리방침']]){const a=el('a',text);a.href=new URL('../'+name+'/'+(lang==='ko'?'':'en/')+'index.html',import.meta.url).href;a.target='_blank';a.rel='noopener noreferrer';nav.append(a);}
 box.type='checkbox';label.append(box,el('span','주문 내용을 확인했으며, 만 19세 이상으로서 이용약관과 환불정책에 동의합니다.'));
 mail.href='mailto:'+businessInfo.email;mail.textContent=businessInfo.email;seller.append(el('span','판매자'),': ',el('span',businessInfo.name),' · ',el('span','문의'),' ',mail);
 cancel.type=pay.type='button';pay.disabled=true;box.onchange=()=>{pay.disabled=!box.checked;};actions.append(cancel,pay);
 dialog.append(title,dl,notes,nav,label,seller,actions);
 // 3D 화면의 키보드·마우스 조작이 창 뒤로 새지 않게
 for(const ev of['keydown','keyup','pointerdown','pointermove','pointerup','wheel','touchstart','touchmove'])dialog.addEventListener(ev,e=>e.stopPropagation());
 doc.body.append(dialog);dialog.showModal();box.focus();
 return new Promise(resolve=>{let settled=false;const done=ok=>{if(settled)return;settled=true;dialog.close();dialog.remove();resolve(ok);};cancel.onclick=()=>done(false);pay.onclick=()=>{if(box.checked)done(true);};dialog.addEventListener('cancel',e=>{e.preventDefault();done(false);});dialog.addEventListener('close',()=>done(false));});
}
