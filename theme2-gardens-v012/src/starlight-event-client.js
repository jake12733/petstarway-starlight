// Company developer-test only. No AI calls or writes to production.
const ORIGIN = 'https://d3hh41uyuf9hqt.cloudfront.net';
const BASE = 'https://lshivp2v2g.execute-api.ap-northeast-2.amazonaws.com/theme2';
const PATH = '/api/starlight/my-events';
export const STAGING_PREFIX = '/developer/yoonth/theme2-gardens-v012/';
export function createStarlightEventClient({session, request = fetch, location = globalThis.location, uuid = () => crypto.randomUUID()} = {}) {
  let pending = null;
  let busy = false;
  function current() {
    if (location.origin !== ORIGIN || !location.pathname.startsWith(STAGING_PREFIX)) throw Error('개발 프리뷰에서만 사용 가능합니다.');
    const s = session?.();
    if (!s?.accessToken || !s.profile?.sub || !(s.expiresAt > Date.now())) throw Error('로그인 후 이용해주세요.');
    return s;
  }
  async function api(method, body, sub) {
    const s = current();
    if (sub && s.profile.sub !== sub) throw Error('계정이 변경되었습니다.');
    const response = await request(BASE + PATH, {method, cache:'no-store', credentials:'omit', signal:AbortSignal.timeout(10000), headers:{Authorization:'Bearer '+s.accessToken,...body?{'Content-Type':'application/json'}:{}}, ...body?{body:JSON.stringify(body)}:{}});
    if (current().profile.sub !== s.profile.sub) throw Error('계정이 변경되었습니다.');
    if (!response.ok) throw Object.assign(Error(response.status===401?'다시 로그인해주세요.':response.status===429?'잠시 후 다시 시도해주세요.':'저장 요청을 확인해주세요.'),{status:response.status});
    return response.json();
  }
  return {
    clear() { pending=null; },
    async list() {
      const s=current(), result=await api('GET',null,s.profile.sub);
      if(current().profile.sub!==s.profile.sub || result.environment!=='developer-test'||!Array.isArray(result.events))throw Error('조회 결과를 확인하지 못했어요.');
      return result.events;
    },
    async save(input) {
      if(busy)throw Error('저장 중입니다.');
      const s=current();
      const data={kind:input.kind,...input.kind==='lantern'?{text:input.text,color:input.color}:{},...input.kind==='flower'?{flower:input.flower}:{},...input.target?{target:input.target}:{}};
      if(!['lantern','candle','flower'].includes(data.kind))throw Error('지원하지 않는 기록입니다.');
      const fingerprint=JSON.stringify(data);
      if(pending && pending.sub!==s.profile.sub)pending=null;
      if(pending && pending.fingerprint!==fingerprint)throw Error('이전 저장 요청을 동일한 입력으로 다시 시도해주세요.');
      pending??={sub:s.profile.sub,fingerprint,requestId:uuid()};
      const active=pending;
      busy=true;
      try{
        const result=await api('POST',{...data,requestId:active.requestId},active.sub);
        if(current().profile.sub!==active.sub||pending!==active||result.event?.requestId!==active.requestId||result.event?.kind!==data.kind)throw Error('저장 확인이 올바르지 않습니다.');
        pending=null;
        return result.event;
      }catch(e){
        if(pending===active && [400,403,409,413].includes(e.status))pending=null;
        throw e;
      }finally{busy=false;}
    }
  };
}
