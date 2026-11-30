const key='petstarway.v012.registrationIntent',ttl=15*60*1000;
export function readRegistrationIntent(storage,now=Date.now()){
 try{const v=JSON.parse(storage.getItem(key));if(v&&Number.isFinite(v.createdAt)&&now>=v.createdAt&&now-v.createdAt<ttl&&(!v.slotId||/^T2-G\d{2}-W\d{2}-R\d-C\d{2}$/.test(v.slotId))&&(!v.action||['register','mine','account','shop','detail'].includes(v.action)))return {...v,action:v.action||'register'};}catch{}
 storage.removeItem(key);return null;
}
export function validRegistrationNavigation(v){
 const pose=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<1000);
 const state=s=>s&&pose(s.p)&&['yaw','pitch','baseFov'].every(k=>Number.isFinite(s[k]))&&s.baseFov>0&&s.baseFov<180&&typeof s.viewName==='string'&&s.viewName.length<40&&typeof s.thirdPerson==='boolean'&&s.avatar&&Number.isFinite(s.avatar.heading)&&Number.isFinite(s.avatar.phase);
 return !!(state(v)&&(!v.saved||state(v.saved))&&(!v.selectedId||/^T2-G\d{2}-W\d{2}-R\d-C\d{2}$/.test(v.selectedId)));
}
export function saveRegistrationIntent(storage,{slotId=null,returnTo,navigation=null,action='register'},now=Date.now()){
 if(!['register','mine','account','shop','detail'].includes(action))throw Error('Unknown login action');
 const v={slotId,returnTo,createdAt:now,status:'pending',action,navigation:validRegistrationNavigation(navigation)?navigation:null};storage.setItem(key,JSON.stringify(v));return v;
}
export function markRegistrationIntent(storage,status){const v=readRegistrationIntent(storage);if(v){v.status=status;storage.setItem(key,JSON.stringify(v));}return v;}
export function clearRegistrationIntent(storage){storage.removeItem(key);}
