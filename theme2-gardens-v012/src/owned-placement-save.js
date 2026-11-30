// Store only an owner-bound operation receipt, never tokens or model URLs.
export async function saveOwnedPlacement({asset,client,api,action,memorialId,storage=localStorage,uuid=()=>crypto.randomUUID()}){
 const owner=client.sub,key='petstarway.toy.placement.'+owner+'.'+asset.id;
 const fingerprint=JSON.stringify({action,memorialId:memorialId||null});let pending;
 try{pending=JSON.parse(storage.getItem(key));}catch{}
 if(pending&&pending.fingerprint!==fingerprint){
  const previous=await api('/assets/'+asset.id+'/placement?requestId='+encodeURIComponent(pending.requestId));
  const fulfilled=previous.committed===true||pending.action==='place'&&previous.placement?.status==='PLACED'&&previous.placement.memorialId===pending.memorialId||pending.action==='store'&&previous.placement?.status==='STORED';
  if(!fulfilled)throw Error('이전 배치 요청을 같은 버튼으로 먼저 확인해주세요. 추가 요청은 보내지 않았어요.');storage.removeItem(key);pending=null;
 }
 if(!pending){pending={fingerprint,requestId:uuid(),action,memorialId,expectedVersion:asset.placement.version};storage.setItem(key,JSON.stringify(pending));}
 if(client.sub!==owner)throw Error('로그인 계정이 변경됐어요. 배치 요청은 보존했어요.');
 const route='/assets/'+asset.id+'/placement';
 try{await api(route,'POST',{requestId:pending.requestId,action:pending.action,memorialId:pending.memorialId,expectedVersion:pending.expectedVersion});}
 catch(e){try{const receipt=await api(route+'?requestId='+encodeURIComponent(pending.requestId));if(receipt.committed===true){storage.removeItem(key);return receipt;}}catch{}throw e;}
 const receipt=await api(route+'?requestId='+encodeURIComponent(pending.requestId));
 if(receipt.committed!==true)throw Error('저장 결과 재조회가 필요해요. 같은 버튼으로 다시 확인해주세요.');
 storage.removeItem(key);return receipt;
}
