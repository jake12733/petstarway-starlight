export function safeAPIFailure(path,status,method='GET',tokenPresent=false){
 const clean=String(path).split('?')[0].replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi,':id').replace(/\/psw_seat_[A-Za-z0-9_-]+/g,'/:order');
 const category=clean.startsWith('/api/seat-payments')?'SEAT_PAYMENT':clean==='/api/site/stats'?'VISIT_STATS':clean.startsWith('/api/shop/notifications')?'TOY_NOTIFICATIONS':clean==='/api/session'?'SESSION':'OTHER_API';
 return{route:clean.slice(0,180),status,method,tokenPresent:!!tokenPresent,category,at:new Date().toISOString()};
}
export function rememberAPIFailure(path,status,method,tokenPresent,storage=globalThis.sessionStorage){try{const list=JSON.parse(storage.getItem('petstarway.api-diagnostics')||'[]');list.push(safeAPIFailure(path,status,method,tokenPresent));storage.setItem('petstarway.api-diagnostics',JSON.stringify(list.slice(-20)));}catch{}}
