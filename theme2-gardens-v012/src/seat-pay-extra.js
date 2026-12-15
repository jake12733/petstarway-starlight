// 2026-12-15 p1: 본섭 자리 결제(테마3~8 안내데스크)에서 서버가 꼭 받는 사진·나이를 결제 전에 채움.
// 서버(SEAT_MONTH_SINGLE)는 이름 + 나이(0~100 정수) + PNG 사진(2MB 이하)이 없으면 주문을 만들지 않음.
// - 사진이 JPEG/WEBP 데이터면 PNG로 바꾸고 2MB 안으로 줄임
// - 사진이나 나이가 없으면 작은 입력 창을 띄움 (취소하면 결제 시작 안 함)
const MAX_PNG = 1900 * 1024;
const cancelErr = () => Object.assign(Error('결제를 취소했어요. 다시 결제하려면 결제하기를 눌러 주세요.'), { code: 'USER_CANCEL' });
const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('사진을 읽지 못했어요. 다른 사진을 골라 주세요.')); im.src = src; });
const pngBytes = (url) => Math.floor((url.length - 22) * 3 / 4);

export async function toSeatPng(src) {
  if (!src) return null;
  const im = await loadImg(src);
  for (const side of [720, 600, 480, 360, 280]) {
    const s = Math.min(1, side / Math.max(im.naturalWidth || 1, im.naturalHeight || 1));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/png');
    if (url.startsWith('data:image/png;base64,') && pngBytes(url) <= MAX_PNG) return url;
  }
  throw Error('사진 용량이 너무 커요. 다른 사진을 골라 주세요.');
}

function ask(item) {
  return new Promise((resolve, reject) => {
    const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    let photo = item.photo || null;
    const wrap = document.createElement('div');
    wrap.id = 'pswPayExtra';
    wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '추모 자리 정보 입력');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:rgba(8,10,24,.62);font-family:inherit';
    wrap.innerHTML = `<div style="width:min(92vw,380px);max-height:90vh;overflow:auto;background:#1b1d33;color:#f3ead8;border:1px solid rgba(232,196,140,.45);border-radius:16px;padding:18px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.45)">
<h3 style="margin:0 0 6px;font-size:17px">추모 자리 정보</h3>
<p style="margin:0 0 12px;font-size:13px;opacity:.8">결제 전에 사진과 나이를 넣어 주세요. 사진은 추모 자리 액자에 공개로 보여요.</p>
<p style="margin:0 0 10px;font-size:14px">이름: <b>${esc(item.name)}</b></p>
<label style="display:block;font-size:13px;margin:0 0 4px" for="pswPxAge">나이 (0~100)</label>
<input id="pswPxAge" inputmode="numeric" maxlength="3" placeholder="예: 7 또는 0" value="${esc(item.age ?? '')}" style="width:100%;box-sizing:border-box;padding:9px 10px;border-radius:10px;border:1px solid rgba(232,196,140,.5);background:#101226;color:#fff;font-size:15px">
<div style="display:flex;gap:10px;align-items:center;margin:12px 0 4px">
<label id="pswPxPick" style="width:72px;height:96px;flex:0 0 72px;border-radius:10px;border:1px dashed rgba(232,196,140,.6);display:flex;align-items:center;justify-content:center;text-align:center;font-size:12px;cursor:pointer;overflow:hidden"></label>
<div style="font-size:12px;opacity:.8">JPG · PNG · WEBP 사진 한 장. 액자에 맞춰 줄여서 올라가요.</div></div>
<input id="pswPxFile" type="file" accept="image/jpeg,image/png,image/webp" hidden>
<p id="pswPxMsg" role="alert" style="min-height:18px;margin:6px 0;font-size:13px;color:#ffb4a8"></p>
<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-x="no" style="padding:9px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff">취소</button><button type="button" data-x="ok" style="padding:9px 14px;border-radius:10px;border:0;background:#e8c48c;color:#1b1d33;font-weight:700">결제 계속하기</button></div></div>`;
    document.body.append(wrap);
    const $ = (id) => wrap.querySelector('#' + id), msg = $('pswPxMsg'), pick = $('pswPxPick'), file = $('pswPxFile');
    const drawPick = () => { pick.innerHTML = photo ? `<img src="${photo}" alt="사진 미리보기" style="width:100%;height:100%;object-fit:cover">` : '<span>📷<br>사진 고르기</span>'; };
    drawPick();
    pick.addEventListener('click', () => file.click());
    file.addEventListener('change', async () => {
      const f = file.files?.[0]; file.value = '';
      if (!f) return;
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msg.textContent = 'JPG · PNG · WEBP 사진만 올릴 수 있어요.'; return; }
      const u = URL.createObjectURL(f);
      try { photo = await toSeatPng(u); msg.textContent = ''; drawPick(); } catch (e) { msg.textContent = e.message; } finally { URL.revokeObjectURL(u); }
    });
    const done = (fn) => { removeEventListener('keydown', onKey, true); wrap.remove(); fn(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(() => reject(cancelErr())); } };
    addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', (e) => {
      const x = e.target?.closest?.('[data-x]')?.dataset.x;
      if (x === 'no') return done(() => reject(cancelErr()));
      if (x !== 'ok') return;
      const age = $('pswPxAge').value.trim();
      if (!/^\d{1,3}$/.test(age) || +age > 100) { msg.textContent = '나이를 숫자로 적어 주세요. (0~100)'; return; }
      if (!photo) { msg.textContent = '사진을 한 장 골라 주세요.'; return; }
      done(() => resolve({ age, photo }));
    });
    setTimeout(() => $('pswPxAge')?.focus(), 0);
  });
}

export async function ensureSeatPayInputs(item) {
  let photo = item.photo || null;
  if (photo && !photo.startsWith('data:image/png;base64,')) photo = await toSeatPng(photo);
  else if (photo && pngBytes(photo) > MAX_PNG) photo = await toSeatPng(photo);
  const ageOk = item.age !== undefined && item.age !== null && /^\d{1,3}$/.test(String(item.age).trim());
  if (photo && ageOk) return { ...item, photo, age: String(item.age).trim() };
  const r = await ask({ ...item, photo });
  return { ...item, photo: r.photo, age: r.age };
}
