import {requestId} from './request-id.js';
import {client,publicRecords} from './local-demo.js';
export class SpaceClient{
 constructor(){this.cache=new Map();this.pending=new Map();this.generation=0;this.onChange=()=>{};this.visitReady=false;}
 clear(){this.generation++;this.cache.clear();this.pending.clear();publicRecords.clear();this.onChange();}
 async api(path,opts){const gen=this.generation,r=await client.api(path,opts),data=await r.json();if(gen!==this.generation)throw Error('계정 또는 공간이 변경되었습니다.');return data;}
 merge(space){const c=space.memorial,old=client.records.get(c.seatId),card=client.card(c);card.firstAvailable=space.firstAvailable;card.lettersPublic=space.lettersPublic;if(old?.photoRevision===card.photoRevision){card.photo=old.photo;card.photoQuality=old.photoQuality;}client.records.set(card.id,card);if(c.visibility==='public'){const safe={...card,owner:false,description:'',rawDescription:'',firstAvailable:space.lettersPublic&&space.firstAvailable};Object.defineProperty(safe,'photo',{enumerable:true,get:()=>{const live=client.records.get(card.id);return live?.scope==='public'&&live.photoRevision===safe.photoRevision?live.photo:null;}});publicRecords.set(card.id,safe);}else publicRecords.delete(card.id);this.cache.delete(c.id);this.cache.set(c.id,space);while(this.cache.size>8)this.cache.delete(this.cache.keys().next().value);return space;}
 async load(id){return this.merge(await this.api('/api/spaces/'+id));}
 async garden(id){const result=await this.api('/api/spaces?garden='+id);if(!Array.isArray(result?.spaces))return[];const allowed=new Set(result.spaces.map(s=>s.memorial.seatId));for(const [seat,card]of client.records)if(seat.startsWith('T2-'+id+'-')&&!allowed.has(seat)){client.records.delete(seat);publicRecords.delete(seat);this.cache.delete(card.memorialId);for(const [key,url]of client.urls)if(key.startsWith(card.memorialId+'#')){client.revokeURL(url);client.urls.delete(key);}}return result.spaces.map(s=>{this.merge(s);return s;});}
 async notes(id,kind,cursor){return this.api('/api/spaces/'+id+'/notes/'+kind+(cursor?'?cursor='+encodeURIComponent(cursor):''));}
 async note(id,kind,key){return this.api('/api/spaces/'+id+'/notes/'+kind+'/'+key);}
 async mutate(id,section,data={},method='PATCH'){const path='/api/spaces/'+id+'/'+section,k=method+' '+path,signature=JSON.stringify({...data,revision:undefined}),old=this.pending.get(k);if(old&&old.signature!==signature)throw Error('이전 요청과 같은 입력으로 먼저 재시도해주세요. 입력은 유지됩니다.');const p=old||{signature,id:requestId(),data:structuredClone(data)};this.pending.set(k,p);try{const result=await this.api(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify({...p.data,requestId:p.id})});this.pending.delete(k);this.cache.delete(id);this.onChange(id);window.dispatchEvent(new CustomEvent('petstarway-space-saved',{detail:{id}}));return result;}catch(e){if(e.status&&e.status<500)this.pending.delete(k);throw e;}}
 async flower(id){if(!client.sub&&!this.visitReady){await this.api('/api/visit');this.visitReady=true;}return this.mutate(id,'flower',{},'POST');}
}
export const spaces=new SpaceClient();
window.addEventListener('petstarway-account-clear',()=>spaces.clear());
window.addEventListener('petstarway-account-pending',()=>{spaces.generation++;spaces.cache.clear();publicRecords.clear();spaces.onChange();});
