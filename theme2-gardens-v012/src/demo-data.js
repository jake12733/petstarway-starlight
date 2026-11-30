import {localRecords,occupiedIds,occupancy,client,publicRecords} from './local-demo.js?v=mx378twb';
import {getCurrentFloor,resolveFloorSlotProfile} from './starlight-floors.js?v=mx378twb';
// Isolated review fixtures: no real memorial data, account, database or production API.
export const SAMPLE_CHILD_ID='T2-G01-W03-R2-C03';
export const FIXTURES=Object.freeze({
 [SAMPLE_CHILD_ID]:{name:'별이',photo:'assets/sample-dog.jpg',flowers:true,toy:true,sample:true,description:'검수용 반려동물 샘플입니다. 실제 등록 자료가 아닙니다.'},
 'T2-G01-W03-R4-C02':{name:'나비',photo:'assets/sample-cat.jpg',flowers:true,toy:false,sample:true,description:'4단 선택 검수용 샘플'},
 'T2-G01-W03-R1-C04':{name:'보리',photo:'assets/sample-dog.jpg',flowers:false,toy:true,sample:true,description:'1단 선택 검수용 샘플'}
});
export function profile(id){const status=occupancy.status(id);if(status==='unknown')return{name:'자리 상태 미확인',photo:null,occupied:null,stateUnknown:true,owner:false,server:true,description:'빈자리로 확인된 상태가 아닙니다. 등록 여부를 다시 확인해주세요.'};const base=(status==='occupied'&&(client.verified?localRecords.get(id):publicRecords.get(id)))||(occupiedIds.has(id)?{name:'비공개 자리입니다',photo:null,occupied:true,redacted:true,owner:false,server:true,description:'비공개 자리입니다. 소유자만 아이의 기록을 볼 수 있어요.'}:{name:'빈자리',photo:null,flowers:false,toy:false,sample:false,occupied:false,description:'이름만으로 등록하고 사진은 나중에 추가할 수 있습니다.'});return resolveFloorSlotProfile(id,base,getCurrentFloor());}
export function containImage(width,height,maxWidth,maxHeight){const scale=Math.min(maxWidth/width,maxHeight/height);return{width:width*scale,height:height*scale};}
