// 테마 채널 (2026-12-21 대표 지시): 동시 접속을 선착순 1,000명 단위 채널로 나눔(서버 설정으로 2,000).
// 채널은 같은 테마에 함께 있는 사람 묶음일 뿐, 자리 번호(예 IN-M01-07A-05-3)와 결제·판매 표시는 채널과 상관없이 같음.
// 신호가 끊기면 서버가 그 사람 자리를 비움(마지막 신호 뒤 약 30~60초, 90초 안) → 다시 오면 이전 채널을 먼저 시도(prefer), 꽉 찼으면 가장 앞 빈 채널.
//
// 붙이는 법 (테마·데스크 쪽):
//   import { createThemeChannel } from './theme-channel.js?v=20261223sw1';
//   const channel = createThemeChannel({ prefix: 'IN', onChange: (s) => { label.textContent = s.offline ? '' : `채널 ${s.channel}`; } });
//   channel.start(); // 테마에 들어올 때: 바로 서버에 들어오고, 그 뒤 30초 칸마다 신호 1번
//   channel.stop();  // 테마에서 나갈 때: 신호를 멈춤(서버가 곧 자리 비움)
//   channel.state    // { prefix, channel, size, capacity, offline }  size = 지금 이 채널 인원(대략), offline = 서버 답 없음(채널 표시 숨김 권장)
// 옵션: prefix = 자리 번호 앞자리 T2·LH·T3·PT·CN·JP·SG·IN (테마 구분, 서버가 검사)
//       request(path) = 시험용. JSON 을 돌려주는 async 함수
// 서버 주소는 account-config.json 의 apiBase(src/account-auth.js 의 deployment). 그 주소가 없거나 서버가 답하지 않으면 offline.
// 서버(새 경로, 본섭 반영 전): GET {apiBase}/api/channel?theme=IN[&ch=7 | &prefer=7] → { theme, channel, capacity, size, bucketMs, now }
// 같은 탭에서 새로 고침하면 같은 채널을 이어 씀(sessionStorage). 탭이 숨으면 신호를 멈추고 다시 보이면 이어 감.
export function createThemeChannel({ prefix, request = null, onChange = () => {} } = {}) {
  const key = 'petstarway.channel.v1.' + prefix;
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) { /* 저장소를 못 쓰면 새로 들어옴 */ }
  if (![saved?.channel, saved?.sentIn, saved?.bucketMs].every(Number.isInteger)) saved = null;
  const state = { prefix, channel: saved ? saved.channel : 1, size: null, capacity: 1000, offline: true };
  // sentIn = 서버가 마지막으로 나를 센 칸 번호. 지난 칸이나 이번 칸에 세어졌으면 아직 이 채널 사람(신호만), 아니면 정원 검사를 받고 다시 들어옴
  // shortcut: 복제한 탭은 sessionStorage 를 같이 가져가 정원 검사 없이 신호를 보냄(1명 더 셈), 문제가 되면 탭마다 따로 들어오게 바꿈
  let bucketMs = saved ? saved.bucketMs : 30000, sentIn = saved ? saved.sentIn : -1, skew = 0;
  let timer = 0, running = false, busy = false, fails = 0, call = request;
  const share = 0.1 + 0.8 * Math.random(); // 30초 칸 안에서 내 신호 위치 (사람마다 흩어서 보냄)
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  const bucketNow = () => Math.floor((Date.now() + skew) / bucketMs);
  const member = () => sentIn >= bucketNow() - 1;
  const emit = () => { try { onChange({ ...state }); } catch (e) { console.warn('[theme-channel]', e); } };
  async function api() {
    if (call) return call;
    const d = await import('./account-auth.js').then((m) => m.deployment).catch(() => null); // 주소는 account-config.json 한 곳
    if (d?.mode === 'cognito' && d.features?.themeChannel !== true) return null; // 2026-12-23: 본섭은 서버에 /api/channel 경로를 만든 뒤 features.themeChannel 을 켤 때까지 부르지 않음(없는 경로라 콘솔 오류 · 1분마다 재시도가 남)
    const base = d?.apiBase;
    if (typeof base !== 'string' || !base) return null;
    return (call = (p) => fetch(base + p, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000) }).then((r) => { if (!r.ok) throw Object.assign(Error('channel ' + r.status), { status: r.status }); return r.json(); }));
  }
  function schedule() { // 다음 칸의 내 자리에 한 번 (이미 세어진 칸에는 다시 보내지 않음)
    clearTimeout(timer); timer = 0;
    if (!running || hidden()) return;
    const t = Date.now() + skew, at = (Math.max(sentIn + 1, Math.floor(t / bucketMs)) + share) * bucketMs;
    timer = setTimeout(beat, Math.max(0, at - t));
  }
  function resume() { if (!running || hidden() || timer || busy) return; if (sentIn === bucketNow()) schedule(); else beat(); }
  async function beat() {
    timer = 0;
    if (!running || busy || hidden()) return;
    busy = true;
    try {
      const send = await api();
      if (!send) return; // 서버 주소가 없는 화면(로컬 검수 등): 채널 1로 두고 신호 안 보냄
      const r = await send('/api/channel?theme=' + encodeURIComponent(prefix) + (member() ? '&ch=' + state.channel : sentIn >= 0 ? '&prefer=' + state.channel : ''));
      if (!running) return;
      if (!Number.isInteger(r?.channel) || r.channel < 1 || r.channel > 999) throw Error('channel 응답 모양');
      if (Number.isFinite(r.now)) skew = r.now - Date.now();
      if (Number.isInteger(r.bucketMs) && r.bucketMs >= 100) bucketMs = r.bucketMs;
      sentIn = Number.isFinite(r.now) ? Math.floor(r.now / bucketMs) : bucketNow();
      const next = { channel: r.channel, size: Number.isFinite(r.size) ? r.size : null, capacity: Number.isInteger(r.capacity) ? r.capacity : state.capacity, offline: false };
      const changed = Object.keys(next).some((k) => next[k] !== state[k]);
      Object.assign(state, next);
      fails = 0;
      try { sessionStorage.setItem(key, JSON.stringify({ channel: state.channel, sentIn, bucketMs })); } catch (e) { /* 저장 못 해도 진행 */ }
      if (changed) emit();
      schedule();
    } catch (e) {
      if (!running) return;
      fails++;
      if (!state.offline) { state.offline = true; emit(); }
      if (e.status >= 400 && e.status < 500 && e.status !== 429) return; // 경로 없음(404)·잘못된 요청은 다시 보내지 않음
      timer = setTimeout(beat, Math.min(60000, 5000 * 2 ** Math.min(fails - 1, 4))); // 5·10·20·40·60초 뒤 다시
    } finally { busy = false; }
  }
  function onVisibility() { if (hidden()) { clearTimeout(timer); timer = 0; } else resume(); }
  return {
    state,
    start() {
      if (running) return;
      running = true;
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);
      if (sentIn === bucketNow()) state.offline = false; // 새로 고침: 이번 칸은 이미 세어짐 → 다음 칸에 신호
      emit();
      resume();
    },
    stop() {
      running = false; clearTimeout(timer); timer = 0;
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}