import {localRecords,occupiedIds,occupancy,client,publicRecords} from './local-demo.js';
import {getCurrentFloor,resolveFloorSlotProfile} from './starlight-floors.js?v=20261215bh1506';
// Isolated review fixtures: no real memorial data, account, database or production API.
export const SAMPLE_CHILD_ID='T2-G01-W03-R2-C03';
export const FIXTURES=Object.freeze({
 [SAMPLE_CHILD_ID]:{name:'별이',photo:'assets/sample-dog.jpg',flowers:true,toy:true,sample:true,description:'검수용 반려동물 샘플입니다. 실제 등록 자료가 아닙니다.'},
 'T2-G01-W03-R4-C02':{name:'나비',photo:'assets/sample-cat.jpg',flowers:true,toy:false,sample:true,description:'4단 선택 검수용 샘플'}
});
/* 2026-12-22 테마1 새 9,000칸(정원 11~21 · 달빛 회랑): 기본 자리 상태(1,000칸) 밖이라 '팔린 자리' 목록(include=themes)으로 빈자리·등록 자리를 가림. 목록을 못 받으면 그대로 '상태 미확인' */
export const T1X_SEAT=/^T2-(?:G(?:1[1-35-9]|2[01])-W0[1-5]-R[1-6]-C(?:0[1-9]|1[0-2])|L[1-6][AB]-W0[1-8]-R[1-6]-C(?:0[1-9]|10))$/;let t1xTaken=null;export function setT1xTaken(ids){t1xTaken=ids?new Set(ids):null;}
export function profile(id){let status=occupancy.status(id);const t1x=status==='unknown'&&!!t1xTaken&&T1X_SEAT.test(id);if(t1x)status=t1xTaken.has(id)||localRecords.get(id)?.owner?'occupied':'empty';if(status==='unknown')return{name:'자리 상태 미확인',photo:null,occupied:null,stateUnknown:true,owner:false,server:true,description:'빈자리로 확인된 상태가 아닙니다. 등록 여부를 다시 확인해주세요.'};const base=(status==='occupied'&&(client.verified?localRecords.get(id):publicRecords.get(id)))||(occupiedIds.has(id)||t1x&&status==='occupied'?{name:'비공개 자리입니다',photo:null,occupied:true,redacted:true,owner:false,server:true,description:'비공개 자리입니다. 소유자만 아이의 기록을 볼 수 있어요.'}:{name:'빈자리',photo:null,flowers:false,toy:false,sample:false,occupied:false,description:'이름만으로 등록하고 사진은 나중에 추가할 수 있습니다.'});return resolveFloorSlotProfile(id,base,getCurrentFloor());}
export function containImage(width,height,maxWidth,maxHeight){const scale=Math.min(maxWidth/width,maxHeight/height);return{width:width*scale,height:height*scale};}
