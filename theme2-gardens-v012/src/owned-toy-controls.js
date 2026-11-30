import{saveOwnedPlacement}from'./owned-placement-save.js';
export const seatArrivalMessage = '아이 자리 앞에 도착했어요. 칸을 눌러 상세 공간을 열어주세요.';
export const seatBlockedMessage = '이 자리 앞으로 이동할 경로를 찾지 못했어요.';

export function renderOwnedToyControls({asset,li,button,api,client}) {
  const placement=asset.placement;
  const save=(action,memorialId)=>saveOwnedPlacement({asset,client,api,action,memorialId});
  if (placement.status==='PLACED') {
    for (const [label,action] of [
      ['크게','larger'],['작게','smaller'],['왼쪽으로','left'],['오른쪽으로','right'],
      ['앞으로','forward'],['뒤로','backward'],['회전','rotate'],
      ['원래대로','reset'],['보관함으로 회수','store']
    ]) button(label,()=>save(action));
    return;
  }
  const select=document.createElement('select');
  select.setAttribute('aria-label','장난감을 놓을 내 자리');
  select.add(new Option('내 자리를 불러오는 중',''));
  li.append(select);
  const owner=client.sub;
  client.mine().then(rows=>{
    if(owner!==client.sub)return;
    select.replaceChildren(new Option(rows.length?'내 자리 선택':'등록된 내 자리가 없어요',''));
    for(const row of rows)select.add(new Option(row.name+' · '+row.id,row.memorialId));
  }).catch(()=>select.replaceChildren(new Option('내 자리를 불러오지 못했어요','')));
  button('내 자리에 배치',()=>{
    if(!select.value)throw Error('장난감을 놓을 자리를 선택해주세요.');
    return save('place',select.value);
  });
}
