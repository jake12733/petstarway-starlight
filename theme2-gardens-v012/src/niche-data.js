// Seat IDs are world coordinates; memorial IDs are server record UUIDs. Never interchange them.
export async function resolveNicheRecord(client,spaces,slot){
 let record=client.records.get(slot.id);
 if(!record){await spaces.garden(slot.id.split('-')[1]);record=client.records.get(slot.id);}
 if(!record&&client.sub){const mine=await client.mine();record=mine.find(r=>r.id===slot.id)||client.records.get(slot.id);}
 if(record&&(record.id!==slot.id||!record.memorialId))throw Error('선택한 자리와 등록 번호를 다시 확인해주세요.');
 return record;
}
export async function placedNicheToys(client,seatId){
 if(!client.sub)return{assets:[],state:'signed-out'};
 const owner=client.sub,generation=client.generation;
 try{const result=await(await client.api('/api/shop/mine')).json();if(owner!==client.sub||generation!==client.generation)throw Error('계정이 변경되었습니다.');
  if(!Array.isArray(result.toys))throw Error('장난감 목록 응답을 확인하지 못했어요.');
  return{assets:result.toys.filter(a=>a.placement?.status==='PLACED'&&a.placement.seatId===seatId),state:'ready'};
 }catch(error){
  if(owner!==client.sub||generation!==client.generation||error.status===401)throw error;
  // A missing optional API is not an empty inventory, nor a missing memorial.
  return{assets:[],state:error.status===404?'unsupported':'unavailable',status:error.status||null};
 }
}
export function nicheToyMessage(state){return state==='unsupported'?'추모공간을 불러왔어요. 맞춤 장난감 서버는 아직 연결되지 않았어요.':'추모공간을 불러왔어요. 장난감은 불러오지 못해 다시 확인이 필요해요.';}
