// 노을 언덕 '우리 아이 이야기' (2027-01-01 대표 '노을 언덕 연출이 부족해, 그래픽을 올려서라도 감동을')
// 입장 때 받은 호칭 · 별명 · 좋아하던 것 · 끝내 못 한 말로 말풍선 · 답장 편지 · 사진 날짜 · 15초 영상 · 빛 연출을 만든다.
// 이야기는 이 기기(localStorage)에만 저장하고 서버로 보내지 않는다.
import { josa } from './ko-josa.js?v=20261212k3';

export const CALL_NAMES = ['엄마', '아빠', '누나', '언니', '형', '오빠'];
export const FAV_KINDS = {
  ball: { ico: '🎾', label: '공', hint: '예: 노란 테니스공' },
  plush: { ico: '🧸', label: '인형', hint: '예: 귀 떨어진 곰 인형' },
  snack: { ico: '🦴', label: '간식', hint: '예: 고구마 말랭이' },
  walk: { ico: '🐾', label: '산책길', hint: '예: 한강 둔치 산책길' },
};

const KEY = 'petstarway_sunset_story_v1';
const readAll = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
export function loadStory(name) { const s = readAll()[String(name || '').trim()]; return s && typeof s === 'object' ? s : null; }
export function saveStory(name, st) {
  const n = String(name || '').trim(); if (!n) return;
  try { const all = readAll(); all[n] = st; localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* 저장 공간이 없으면 이번 방문만 씀 */ }
}

// '주인님'을 고른 호칭으로 바꾸고 뒤 조사도 받침에 맞춤 (주인님이 → 엄마가, 주인님을 → 형을)
export function swapWho(s, who) {
  const text = String(s ?? '');
  if (!who || who === '주인님') return text;
  return text.replace(/주인님(이랑|께서|께|이|을|은|과|아)?/g, (m, j) => (!j ? who : j === '께' || j === '께서' ? who + j : j === '아' ? josa(who, '아/야') : josa(who, j)));
}
export const callOut = (nick) => josa(String(nick || '').trim(), '아/야'); // 꼬맹 → 꼬맹아, 보리 → 보리야

const FAV_LINE = {
  ball: (w, f) => `${w}, ${josa(f, '을/를')} 던져 주면 나 진짜 끝까지 물어 왔잖아. 여기서도 그래!`,
  plush: (w, f) => `${f}, 나 잘 때마다 꼭 끌어안고 잤던 거 ${w}도 알지?`,
  snack: (w, f) => `${f} 냄새만 나도 내 꼬리가 먼저 알았어. 헤헤, ${w}가 제일 잘 챙겨 줬지.`,
  walk: (w, f) => `${f}, 그 길 걸을 때가 나 제일 신났어. ${w} 발걸음에 맞춰서.`,
};

// 산책 중 아이가 먼저 꺼내는 기억 한마디 (같은 말이 연달아 나오지 않게 순서대로 씀)
export function memoryLines({ petName, who, st }) {
  const nick = (st?.nickname || '').trim();
  const fav = (st?.favText || '').trim() || (st?.favKind ? FAV_KINDS[st.favKind]?.label : '');
  const L = [];
  if (fav && FAV_LINE[st?.favKind]) L.push(FAV_LINE[st.favKind](who, fav));
  if (nick) L.push(`${josa(who, '이/가')} '${nick}' 하고 부르면, 나 어디 있든 제일 먼저 달려갔어.`);
  L.push(`${who} 손 냄새, 나 아직 다 기억해.`);
  if (st?.firstDate) L.push(`${dateKo(st.firstDate)}, 처음 만난 날 ${josa(who, '이/가')} 나를 안아 줬던 거 기억나.`);
  L.push('여기선 하나도 안 아파. 나 이제 마음껏 뛰어다녀.');
  if (st?.letters?.length) L.push(`지난번에 써 준 편지, 나 매일 꺼내 읽어. "${clip(st.letters[st.letters.length - 1].text, 18)}"`);
  L.push(`같이 걷던 날들, ${josa(who, '이랑/랑')} 있던 날은 하루도 안 잊었어.`);
  return L;
}
const clip = (s, n) => { const t = String(s || '').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
const dateKo = (d) => { const x = new Date(d); return isNaN(x) ? '' : `${x.getFullYear()}년 ${x.getMonth() + 1}월`; };

// 아이가 쓰는 답장 편지. AI 가 없어도(본섭 · 정적 호스팅) 이야기로 이 편지를 만든다.
export function composeLetter({ petName, who, st, farewell, species }) {
  const nick = (st?.nickname || '').trim();
  const me = nick || petName;
  const fav = (st?.favText || '').trim();
  const unsaid = (st?.unsaid || '').trim();
  const cat = species === 'cat';
  const p = [];
  p.push(farewell ? `${josa(who, '이/가')} 써 준 편지 잘 받았어. "${clip(farewell, 60)}" 이 말, 나 여기 꼭 안고 갈게.` : `${who}, 오늘 만나러 와 줘서 고마워.`);
  if (st?.firstDate) p.push(`${dateKo(st.firstDate)}, 처음 만난 그날부터 오늘까지 ${josa(who, '은/는')} 내 세상 전부였어.`);
  if (unsaid) p.push(`그리고 ${josa(who, '이/가')} 끝내 못 했다던 말, "${clip(unsaid, 60)}"… 사실 나 다 알고 있었어. ${who} 눈빛이 매일 그렇게 말해 줬거든. 그러니까 이제 마음에서 내려놔도 돼.`);
  if (fav) p.push(`여기 노을 언덕에도 ${josa(fav, '이/가')} 있어. 가끔 그거 ${cat ? '앞발로 굴리면서' : '물고 뛰면서'} ${who} 생각할게.`);
  if (nick) p.push(`${josa(who, '이/가')} "${nick}" 하고 부르면, 나는 어디서든 제일 먼저 귀를 쫑긋 세울 거야.`);
  p.push(`여긴 하나도 안 아파. ${cat ? '햇볕 좋은 자리에서 실컷 자고' : '숨차도록 실컷 뛰고'}, 친구들이랑 잘 지내. 그러니까 ${josa(who, '은/는')} 너무 오래 울지 말고, 밥 잘 먹고, 잘 자.`);
  p.push('우리가 같이 보낸 날들, 나한테는 하루하루가 다 선물이었어.');
  p.push('사랑해. 노을 지는 날 또 만나.');
  return { to: `사랑하는 ${who}에게`, paras: p, from: `${who}의 ${me}${nick && nick !== petName ? ` (${petName})` : ''}` };
}

// ---- 사진 찍은 날짜 (JPEG EXIF) ----
export function exifDate(v) {
  if (v.byteLength < 12 || v.getUint16(0) !== 0xffd8) return null;
  for (let o = 2; o + 10 < v.byteLength;) {
    const m = v.getUint16(o), len = v.getUint16(o + 2);
    if ((m & 0xff00) !== 0xff00 || len < 2) return null;
    if (m === 0xffe1 && v.getUint32(o + 4) === 0x45786966) return tiffDate(v, o + 10);
    if (m === 0xffda) return null; // 그림 데이터 시작 = EXIF 없음
    o += 2 + len;
  }
  return null;
}
function tiffDate(v, t) {
  const le = v.getUint16(t) === 0x4949, u16 = (p) => v.getUint16(p, le), u32 = (p) => v.getUint32(p, le);
  let found = '', exifIfd = 0;
  const scan = (ifd) => {
    const n = u16(t + ifd);
    for (let i = 0; i < n; i++) {
      const e = t + ifd + 2 + i * 12, tag = u16(e);
      if (tag === 0x8769) exifIfd = u32(e + 8);
      if (tag === 0x9003 || (tag === 0x0132 && !found)) { let s = ''; const at = t + u32(e + 8); for (let k = 0; k < 19; k++) s += String.fromCharCode(v.getUint8(at + k)); found = s; }
    }
  };
  scan(u32(t + 4)); if (exifIfd) scan(exifIfd);
  const m = /^(\d{4}):(\d\d):(\d\d)/.exec(found);
  if (!m || +m[1] < 1990) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return isNaN(d) ? null : d;
}
export async function photoDate(file) {
  // 파일 날짜(lastModified)는 내려받은 날일 때가 많아 쓰지 않음: EXIF 가 없으면 날짜 없이 올린 순서대로
  try { return exifDate(new DataView(await file.slice(0, 256 * 1024).arrayBuffer())); } catch { return null; }
}
const DAY_LINES = ['함께 걷던 산책길', '이름을 부르면 달려오던 날', '포근하게 기대어 자던 오후', '간식 하나에 세상을 다 가진 얼굴', '같이 맞던 바람', '우리만 아는 장난', '곁에 있어 줘서 든든했던 밤'];
// 날짜순으로 놓인 사진마다 붙는 한 줄
export function dayCaptions(dates) {
  const n = dates.length;
  return dates.map((d, i) => {
    const when = d ? dateKo(d) : '';
    const line = i === 0 ? '처음 만난 날' : i === n - 1 && n > 2 ? '함께한 마지막 계절' : DAY_LINES[(i - 1) % DAY_LINES.length];
    return when ? `${line} · ${when}` : line;
  });
}

// ---- 편지 종이 그림 (저장용 PNG) ----
export async function letterPng(letter) {
  try { await document.fonts.load('40px "Gowun Batang"'); await document.fonts.load('bold 40px "Gowun Batang"'); } catch { /* 글꼴이 없으면 기본 명조 */ }
  const W = 1080, H = 1440, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8ec'); g.addColorStop(1, '#f7e6cf');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(190,140,90,0.35)'; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72);
  const font = (s, b) => `${b ? 'bold ' : ''}${s}px "Gowun Batang", "Nanum Myeongjo", serif`;
  x.fillStyle = '#5a3a2a'; x.font = font(46, 1); x.fillText(letter.to, 96, 170);
  x.font = font(34); x.fillStyle = '#4b3428';
  let y = 260; const maxW = W - 192, lh = 58;
  for (const para of letter.paras) {
    let line = '';
    for (const ch of para) { if (x.measureText(line + ch).width > maxW) { x.fillText(line, 96, y); y += lh; line = ch.trimStart(); } else line += ch; }
    if (line) { x.fillText(line, 96, y); y += lh; }
    y += 22; if (y > H - 220) break;
  }
  x.textAlign = 'right'; x.font = font(38, 1); x.fillStyle = '#6b4330'; x.fillText(letter.from, W - 96, Math.min(y + 40, H - 150));
  x.font = font(24); x.fillStyle = '#a07a5c'; x.fillText('PetStarWay · 노을 언덕', W - 96, H - 80);
  return new Promise((r) => cv.toBlob(r, 'image/png'));
}

// ---- 15초 세로 영상 ----
// 장면 녹화는 끊김에 강한 webm(VP9) 먼저, 완성 영상은 인스타에 바로 올라가는 mp4 먼저 (아이폰 사파리는 mp4 만 됨)
const pick = (list) => (typeof MediaRecorder === 'undefined' ? '' : list.find((m) => MediaRecorder.isTypeSupported(m)) || '');
const MIME = () => pick(['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm']);
const SRC_MIME = () => pick(['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']);
// 3D 화면을 ms 동안 녹화 (영상에 글자 · 버튼은 안 들어감)
export function recordCanvas(canvas, ms) {
  const mime = SRC_MIME();
  if (!mime || !canvas?.captureStream) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: mime, videoBitsPerSecond: 5e6 }), parts = [];
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.onstop = () => resolve(parts.length ? new Blob(parts, { type: mime }) : null);
      rec.start(); setTimeout(() => { try { rec.stop(); } catch { resolve(null); } }, ms);
    } catch { resolve(null); }
  });
}
// 만남 장면 + 배웅 장면 + 편지 한 줄 → 1080×1920 15초
export async function storyClip({ clips, title, line, onProgress = () => {} }) {
  const mime = MIME(); const srcs = clips.filter(Boolean);
  if (!mime || !srcs.length) return null;
  try { await document.fonts.load('bold 60px "Gowun Batang"'); } catch { /* 기본 글꼴 */ }
  const vids = await Promise.all(srcs.map((b) => new Promise((res) => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = URL.createObjectURL(b);
    v.onloadeddata = () => res(v); v.onerror = () => res(null);
  })));
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const back = document.createElement('canvas'); back.width = W; back.height = H; const bx = back.getContext('2d'); bx.fillStyle = '#1d1320'; bx.fillRect(0, 0, W, H);
  const x = cv.getContext('2d'), LEN = 15, slot = 12 / Math.max(1, vids.filter(Boolean).length);
  const rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: 6e6 }), parts = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise((r) => { rec.onstop = r; });
  const serif = (s, b) => `${b ? 'bold ' : ''}${s}px "Gowun Batang", serif`;
  const wrap = (text, maxW) => { const out = []; let l = ''; for (const ch of text) { if (x.measureText(l + ch).width > maxW) { out.push(l); l = ch.trimStart(); } else l += ch; } if (l) out.push(l); return out; };
  let cur = -1; const t0 = performance.now(); rec.start();
  await new Promise((finish) => {
    const frame = () => {
      const t = (performance.now() - t0) / 1000; onProgress(Math.min(1, t / LEN));
      if (t >= LEN) { finish(); return; }
      const idx = Math.min(vids.length - 1, Math.floor(t / slot));
      if (t < 12 && vids[idx]) {
        const v = vids[idx];
        if (cur !== idx) { cur = idx; vids.forEach((o) => o?.pause()); v.currentTime = 0; v.play().catch(() => {}); }
        if (v.readyState >= 2 && v.videoWidth) {
          const s = Math.max(W / v.videoWidth, H / v.videoHeight) * (1 + 0.04 * ((t % slot) / slot)); // 살짝 다가가는 느낌
          x.drawImage(v, (W - v.videoWidth * s) / 2, (H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
          bx.drawImage(cv, 0, 0);
        } else x.drawImage(back, 0, 0);
      } else {
        vids.forEach((o) => o?.pause());
        const g = x.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, H * 0.7); g.addColorStop(0, '#ffb98a'); g.addColorStop(0.45, '#b85f7c'); g.addColorStop(1, '#2a1a36');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
      }
      const shade = x.createLinearGradient(0, H * 0.55, 0, H); shade.addColorStop(0, 'rgba(20,10,26,0)'); shade.addColorStop(1, 'rgba(20,10,26,0.82)');
      x.fillStyle = shade; x.fillRect(0, H * 0.55, W, H * 0.45);
      x.textAlign = 'center'; x.fillStyle = '#ffe3c4'; x.font = serif(44, 1); x.fillText(title, W / 2, 150);
      const a = Math.max(0, Math.min(1, (t - 5) / 1.2));
      if (a > 0 && line) {
        x.globalAlpha = a; x.fillStyle = '#fff7ee'; x.font = serif(54, 1);
        wrap(`"${line}"`, W - 180).slice(0, 3).forEach((l, i) => x.fillText(l, W / 2, H - 420 + i * 78));
        x.globalAlpha = 1;
      }
      if (t > 12) { x.globalAlpha = Math.min(1, (t - 12) / 0.8); x.fillStyle = '#fff'; x.font = serif(40); x.fillText('PetStarWay · 노을 언덕', W / 2, H - 150); x.globalAlpha = 1; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  rec.stop(); await done;
  vids.forEach((v) => { if (v) { v.pause(); URL.revokeObjectURL(v.src); } });
  return parts.length ? new Blob(parts, { type: mime }) : null;
}
export async function shareOrSave(blob, filename, text) {
  const file = new File([blob], filename, { type: blob.type });
  // 폰에서만 공유 창(인스타 스토리 등), PC 는 바로 내려받기
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return 'shared'; } } catch (e) { if (e?.name === 'AbortError') return 'cancel'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'saved';
}

// ---- 빛 연출: 떠다니는 금빛 먼지 · 해에서 내려오는 빛줄기 · 만남의 빛 · 해 질 녘 하늘 · 아이가 별이 되어 오름 · 방문마다 늘어나는 별 ----
export function createSunsetFx(T, root, { center, sunPos, mobile }) {
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,236,200,0.85)'); g.addColorStop(1, 'rgba(255,200,150,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  // 떠다니는 금빛 먼지 (산책로 위)
  const N = mobile ? 110 : 240, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = center.x + (Math.random() - 0.5) * 16; pos[i * 3 + 1] = 0.3 + Math.random() * 5.5; pos[i * 3 + 2] = center.z + 16 - Math.random() * 34; seed[i] = Math.random() * 6.28; }
  const moteGeo = new T.BufferGeometry(); moteGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const motes = new T.Points(moteGeo, new T.PointsMaterial({ map: dot, size: 0.16, color: 0xffd9a0, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
  motes.frustumCulled = false; root.add(motes);
  // 해에서 언덕으로 비스듬히 내려오는 빛줄기
  const ray = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    const h = x.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(255,220,170,0)'); h.addColorStop(0.5, 'rgba(255,220,170,1)'); h.addColorStop(1, 'rgba(255,220,170,0)');
    x.fillStyle = h; x.fillRect(0, 0, 64, 256); x.globalCompositeOperation = 'destination-in';
    const v = x.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0.9)'); v.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 256);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; })();
  const rays = [];
  for (let i = 0; i < (mobile ? 3 : 5); i++) {
    const m = new T.Mesh(new T.PlaneGeometry(5 + i * 1.6, 120), new T.MeshBasicMaterial({ map: ray, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide }));
    const tx = center.x + (i - 2) * 5.5, tz = center.z + 4 - i * 3;
    m.position.set((sunPos.x + tx) / 2, 30, (sunPos.z + tz) / 2);
    m.lookAt(center.x, 30, center.z + 30); m.rotateZ(Math.atan2(sunPos.x - tx, 60) * 0.9);
    root.add(m); rays.push({ m, ph: i * 1.7, base: 0.055 + i * 0.008 });
  }
  // 만남의 빛: 바닥에 번지는 빛 고리 + 떠오르는 불씨
  const ringMat = new T.MeshBasicMaterial({ map: dot, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, color: 0xffd6a0 });
  const ring = new T.Mesh(new T.PlaneGeometry(1, 1), ringMat); ring.rotation.x = -Math.PI / 2; ring.visible = false; root.add(ring);
  const sparks = [];
  const sprite = (color, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: dot, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.scale.setScalar(s); root.add(sp); return sp; };
  let ringT = -1;
  // 방문마다 하나씩 늘어나는 별 (행성 위 하늘)
  const stars = [];
  const starAt = (i) => { const a = i * 2.399, r = 8 + Math.sqrt(i) * 7; return new T.Vector3(center.x + Math.cos(a) * r * 1.6, 44 + Math.sin(a) * r * 0.55, center.z - 95); };
  let rising = null;
  let duskK = 0;
  const fx = {
    update(dt, t) {
      const p = moteGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        p[i * 3 + 1] += dt * (0.12 + 0.08 * Math.sin(seed[i])); p[i * 3] += Math.sin(t * 0.5 + seed[i]) * dt * 0.12;
        if (p[i * 3 + 1] > 6.2) p[i * 3 + 1] = 0.2;
      }
      moteGeo.attributes.position.needsUpdate = true;
      motes.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.7) * 0.5 + duskK * 0.25;
      for (const r of rays) r.m.material.opacity = (r.base + 0.025 * Math.sin(t * 0.35 + r.ph)) * (1 - duskK);
      if (ringT >= 0) {
        const k = (t - ringT) / 2.4;
        if (k >= 1) { ring.visible = false; ringT = -1; } else { ring.scale.setScalar(0.5 + k * 9); ringMat.opacity = Math.sin(k * Math.PI) * 0.9; }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.age += dt; const k = s.age / s.life;
        if (k >= 1) { root.remove(s.sp); s.sp.material.dispose(); sparks.splice(i, 1); continue; }
        s.sp.position.addScaledVector(s.v, dt); s.v.y += dt * 0.4; s.sp.material.opacity = Math.sin(k * Math.PI);
      }
      stars.forEach((s, i) => { const tw = 0.75 + 0.25 * Math.sin(t * 1.8 + i * 1.3); s.sp.material.opacity = (0.35 + 0.65 * duskK) * tw * Math.min(1, s.born < 0 ? 1 : (t - s.born) / 2); if (s.born >= 0 && t - s.born < 2) s.sp.scale.setScalar(s.size * (1 + 2.5 * (1 - (t - s.born) / 2))); else s.sp.scale.setScalar(s.size); });
      if (rising) {
        const k = Math.min(1, (t - rising.t0) / 2.6), e = 1 - Math.pow(1 - k, 3);
        rising.sp.position.lerpVectors(rising.from, rising.to, e); rising.sp.scale.setScalar(0.6 + e * 1.6); rising.sp.material.opacity = 1;
        if (Math.random() < 0.6) fx.burst(rising.sp.position, 1, 0.5);
        if (k >= 1) { const done = rising.done; stars.push({ sp: rising.sp, born: -1, size: 2.2 }); rising = null; done?.(); }
      }
    },
    burst(at, n = 30, spread = 1.4) {
      for (let i = 0; i < n; i++) {
        const sp = sprite(i % 3 ? 0xffd79a : 0xffb6d0, 0.12 + Math.random() * 0.16);
        sp.position.set(at.x + (Math.random() - 0.5) * spread, at.y + 0.2 + Math.random() * 0.6, at.z + (Math.random() - 0.5) * spread);
        sparks.push({ sp, age: 0, life: 1.6 + Math.random() * 1.4, v: new T.Vector3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 1.2, (Math.random() - 0.5) * 0.8) });
      }
    },
    reunion(at, t) { ring.position.set(at.x, 0.06, at.z); ring.visible = true; ringT = t; fx.burst(at, mobile ? 26 : 46, 1.8); },
    // k: 0 = 노을, 1 = 해 진 뒤 보랏빛 하늘 (배웅 장면)
    dusk(k) { duskK = Math.max(0, Math.min(1, k)); },
    setStars(n, t) { // n = 지금까지 만난 횟수, 마지막 하나는 이번에 새로 생긴 별
      while (stars.length) { const s = stars.pop(); root.remove(s.sp); s.sp.material.dispose(); }
      for (let i = 0; i < Math.min(n, 60); i++) { const sp = sprite(0xfff1d6, 1.6); sp.position.copy(starAt(i)); stars.push({ sp, born: i === n - 1 ? t : -1, size: 1.6 + (i % 3) * 0.35 }); }
    },
    petToStar(from, t, done) { const sp = sprite(0xffffff, 0.6); sp.position.copy(from); rising = { sp, from: from.clone(), to: starAt(stars.length).setY(52), t0: t, done }; },
    reset() { duskK = 0; ring.visible = false; ringT = -1; if (rising) { root.remove(rising.sp); rising = null; } },
  };
  return fx;
}

// 작은 자체 점검: node -e "import('./sunset-story.js').then(m=>m.selfTest())"
export function selfTest() {
  const ok = (c, m) => { if (!c) throw new Error('selfTest: ' + m); };
  ok(swapWho('주인님이 챙겨주던 간식', '엄마') === '엄마가 챙겨주던 간식', 'josa 이/가');
  ok(swapWho('주인님을 기다렸어', '형') === '형을 기다렸어', 'josa 을');
  ok(swapWho('주인님께 감사', '아빠') === '아빠께 감사', 'josa 께');
  ok(swapWho('주인님 안녕', '') === '주인님 안녕', 'no who');
  ok(callOut('꼬맹') === '꼬맹아' && callOut('보리') === '보리야', 'callOut');
  const L = composeLetter({ petName: '보리', who: '엄마', st: { nickname: '꼬맹이', favText: '노란 테니스공', unsaid: '미안해', firstDate: '2019-05-03' }, farewell: '고마웠어' });
  ok(L.to === '사랑하는 엄마에게' && L.paras.some((p) => p.includes('노란 테니스공이')) && L.from.includes('꼬맹이'), 'letter');
  ok(dayCaptions([new Date(2019, 4, 1), null, new Date(2025, 9, 1)])[0] === '처음 만난 날 · 2019년 5월', 'captions');
  // 가짜 JPEG: SOI + APP1(Exif, II, IFD0 에 DateTime 하나)
  const b = new Uint8Array(80), v = new DataView(b.buffer);
  v.setUint16(0, 0xffd8); v.setUint16(2, 0xffe1); v.setUint16(4, 70); v.setUint32(6, 0x45786966); const t = 12;
  v.setUint16(t, 0x4949); v.setUint16(t + 2, 42, true); v.setUint32(t + 4, 8, true); v.setUint16(t + 8, 1, true);
  v.setUint16(t + 10, 0x0132, true); v.setUint16(t + 12, 2, true); v.setUint32(t + 14, 20, true); v.setUint32(t + 18, 26, true); v.setUint32(t + 22, 0, true);
  [...'2020:07:15 10:00:00'].forEach((c, i) => { b[t + 26 + i] = c.charCodeAt(0); });
  const d = exifDate(v); ok(d && d.getFullYear() === 2020 && d.getMonth() === 6, 'exif');
  return 'ok';
}
