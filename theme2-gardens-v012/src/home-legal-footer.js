import {appendBusinessInfo,businessInfo} from './business-info.js';
export function mountHomeLegalFooter(){
 if(document.getElementById('homeLegalFooter'))return;
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./home-legal-footer.css?v=20261202strip',import.meta.url).href;document.head.append(css);
 const canvas=document.getElementById('scene');if(canvas&&!document.getElementById('homeGardenViewport')){const viewport=document.createElement('div');viewport.id='homeGardenViewport';canvas.before(viewport);viewport.append(canvas);}
 const backdrop=document.createElement('div');backdrop.id='homeLegalBackdrop';backdrop.className='home-legal-backdrop';backdrop.hidden=true;
 const footer=document.createElement('section');footer.id='homeLegalFooter';footer.className='home-legal-footer';footer.setAttribute('role','dialog');footer.setAttribute('aria-modal','true');footer.setAttribute('aria-label','사업자 정보 및 정책');footer.tabIndex=-1;footer.hidden=true;
 const nav=document.createElement('nav');nav.setAttribute('aria-label','정책');
 for(const[text,url]of [['이용약관','./terms/index.html'],['개인정보처리방침','./privacy/index.html'],['환불정책','./refund/index.html']]){const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noopener noreferrer';const pick=()=>{a.href=String(document.documentElement.lang||'ko').startsWith('ko')?url:url.replace('/index.html','/en/index.html');};a.addEventListener('pointerdown',pick);a.addEventListener('focus',pick);a.addEventListener('click',pick);nav.append(a);}
 footer.append(nav);appendBusinessInfo(footer);
 function closeLegal(){
  footer.hidden=true;backdrop.hidden=true;
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  document.getElementById('scene')?.focus?.({preventScroll:true});
 }
 function openLegal(){
  window.dispatchEvent(new Event('petstarway-login-sheet-opening'));
  backdrop.hidden=false;footer.hidden=false;
  footer.focus({preventScroll:true});
 }
 const back=document.createElement('a');back.href='#';back.className='home-legal-back';back.textContent='정원으로 돌아가기';back.onclick=e=>{e.preventDefault();closeLegal();};footer.append(back);
 const closeBtn=document.createElement('button');closeBtn.type='button';closeBtn.className='home-legal-close';closeBtn.textContent='닫기';closeBtn.onclick=e=>{e.preventDefault();closeLegal();};footer.append(closeBtn);
 const jump=document.createElement('a');jump.className='home-legal-jump';jump.href='#homeLegalFooter';jump.textContent='사업자 정보 · 정책';jump.onclick=e=>{e.preventDefault();jump.blur();if(footer.hidden)openLegal();else closeLegal();};
 backdrop.addEventListener('click',e=>{e.stopPropagation();closeLegal();});
 document.documentElement.classList.add('has-home-legal');document.body.classList.add('has-home-legal');document.body.append(backdrop,footer,jump);
 for(const target of [backdrop,footer,jump])for(const event of ['pointerdown','pointermove','pointerup','click','wheel','touchstart','touchmove'])target.addEventListener(event,e=>e.stopPropagation());
 footer.addEventListener('keydown',e=>{if(!footer.hidden){e.stopPropagation();if(e.key==='Escape')closeLegal();}});
 if(typeof window.addEventListener==='function')window.addEventListener('keydown',e=>{if(!footer.hidden&&e.key==='Escape'){e.preventDefault();closeLegal();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountHomeLegalFooter,{once:true});else mountHomeLegalFooter();
