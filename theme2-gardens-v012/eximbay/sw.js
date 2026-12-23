// 엑심베이 결제 결과 받기(GitHub 미리보기처럼 서버가 없는 곳용). 엑심베이는 결과를 return.html 로 POST 하는데 정적 페이지는 그 본문을 못 읽어서,
// 이 서비스 워커가 그 POST 만 가로채 결과를 이 사이트 저장소에 남기고 창을 닫음. 결과는 결제창을 연 화면이 엑심베이 위변조 검증 API 로 다시 확인함.
// 범위는 이 eximbay/ 폴더뿐이라 사이트의 다른 페이지에는 영향 없음.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'POST' || !new URL(e.request.url).pathname.endsWith('/eximbay/return.html')) return;
  e.respondWith(e.request.text().then((data) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PetStarway · Payment</title>
<p style="font:16px/1.5 system-ui,sans-serif;padding:24px;text-align:center">Payment window finished. You can close this window and return to PetStarway.</p>
<script>(function(){var d=${JSON.stringify(data).replace(/</g, '\\u003c')},o=new URLSearchParams(d).get('order_id')||'',K='petstarway.eximbay.results.v1';
try{var a=JSON.parse(localStorage.getItem(K)||'{}');a[o]={data:d,at:Date.now()};localStorage.setItem(K,JSON.stringify(a));}catch(e){}
try{opener&&opener.postMessage({type:'psw-eximbay-return',orderId:o,data:d},location.origin);}catch(e){}
setTimeout(function(){window.close();},300);})();</script>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })));
});
