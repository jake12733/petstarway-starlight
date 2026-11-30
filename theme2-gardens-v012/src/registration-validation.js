export function normalizeAge(value){
 if(value===null||value===undefined||String(value).trim()==='')return '';
 if(typeof value==='number'){if(Number.isInteger(value)&&value>=0&&value<=100)return value;throw Error('나이는 0~100 사이의 정수로 적어주세요. 예: 7 또는 7살.');}
 if(typeof value!=='string')throw Error('나이는 숫자로 적어주세요.');
 const text=value.normalize('NFKC').trim(),match=text.match(/^(\d{1,3})\s*(?:살)?$/);
 if(!match||+match[1]>100)throw Error('나이는 0~100 사이의 정수로 적어주세요. 예: 7 또는 7살.');
 return Number(match[1]);
}
export function validateRegistration({name,age,description}){const errors={},trimmed=typeof name==='string'?name.trim():'';if(!trimmed||trimmed.length>40||/[\x00-\x1f]/.test(trimmed))errors.petName='아이 이름을 1~40자로 적어주세요. 줄바꿈이나 제어 문자는 사용할 수 없어요.';let normalized='';try{normalized=normalizeAge(age);if(normalized==='')throw Error('아이 나이를 입력해주세요. 0살도 입력할 수 있어요.');}catch(e){errors.petAge=e.message;}if(typeof description!=='string'||description.length>500)errors.petIntro='아이에게 하고 싶은 말은 500자까지 적을 수 있어요.';return{errors,value:{name:trimmed,age:normalized,description:typeof description==='string'?description:''}};}
