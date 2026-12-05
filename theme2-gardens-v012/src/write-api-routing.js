export function selectAPIBase(readBase,writeBase,path,method,authenticated){
 if(!writeBase)return readBase;
 const p=path.split('?')[0],m=method.toUpperCase();
 const allowedRead=m==='GET'&&(['/api/session','/api/occupancy','/api/launch-access','/api/shop/mine','/api/shop/capabilities','/api/shop/privacy/notice','/api/shop/payments/capabilities','/api/memorials/mine','/api/spaces','/api/seat-payments/capabilities','/api/seat-payments/holds','/api/seat-payments/pending'].includes(p)||p.startsWith('/api/spaces/')&&p.endsWith('/photo')&&p.split('/').length===5||/^\/api\/(?:memorials|requests|spaces|photos)\/[^/]+$/.test(p)||/^\/api\/seat-payments\/(?:requests|orders)\/[^/]+$/.test(p));
 const allowedWrite=(m==='POST'&&p==='/api/memorials')||((m==='PATCH'||m==='DELETE')&&/^\/api\/memorials\/[^/]+$/.test(p))||(m==='POST'&&(p==='/api/seat-payments/orders'||/^\/api\/seat-payments\/orders\/[^/]+\/(?:confirm|cancel)$/.test(p)));
 const shopRead=m==='GET'&&(/^[/]api[/]shop[/]assets[/][a-f0-9-]{36}[/]web[/](?:entrance[.](?:json|bin)|texture-[a-f0-9]+[.](?:png|jpg))$/i.test(p)||['/api/shop/draft','/api/shop/generation'].includes(p)||/^[/]api[/]shop[/]photos[/][a-f0-9-]+(?:[/]inspection)?$/i.test(p)||/^[/]api[/]shop[/]payments[/]orders[/]psw_toy_[a-f0-9-]+(?:[/]checkout)?$/i.test(p));const shopWrite=m==='PUT'&&p==='/api/shop/draft'||m==='POST'&&(['/api/shop/privacy/ack','/api/shop/photos/original','/api/shop/photos','/api/shop/payments/orders'].includes(p)||/^[/]api[/]shop[/]photos[/][a-f0-9-]+[/]inspection$/i.test(p)||/^[/]api[/]shop[/]payments[/]orders[/]psw_toy_[a-f0-9-]+[/](?:confirm|cancel)$/i.test(p));if(authenticated&&(allowedRead||allowedWrite||shopRead||shopWrite))return readBase;if(p.startsWith('/api/shop/'))throw Error('테스트 장난감 경로 또는 로그인 상태를 확인해주세요.');
 if(m!=='GET')throw Error('결제 검증에서 지원하지 않는 쓰기 요청입니다.');
 if(allowedRead&&p!=='/api/occupancy'&&!authenticated)throw Error('로그인이 필요합니다.');
 return readBase;
}
