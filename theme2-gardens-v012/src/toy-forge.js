// 2026-12-30 대표: 추억공방 '장난감 만들기'를 누르면 도미니온 오브젝트의 만드는 중 화면(홀로그램·단계·초·막대)을 펫스타웨이 색으로 보여줌.
// 홀로그램은 도미니온 오브젝트 docs/holo.js 를 옮겨 금색 → 펫스타웨이 라벤더·별빛으로 바꾼 것. 캔버스 2D 하나, 따로 받을 것 없음.
// 쓰기: const f = toyForge(사진Blob); 어딘가.before(f.el); f.stage('모양 만드는 중 40%'); await f.done(); 또는 f.stop();
const CSS = `.workshop-dialog .ws-forge{margin:4px 0 14px;padding:16px 16px 14px;border-radius:20px;color:#efeaff;background:radial-gradient(ellipse at 50% 85%,rgba(165,139,230,.28),transparent 60%),linear-gradient(165deg,#1b1f45,#2a2559 58%,#3a2d6b);box-shadow:inset 0 0 0 1px rgba(201,184,255,.22),0 12px 34px #20234330}
.ws-forge canvas{display:block;width:100%;height:min(38vh,280px);border-radius:14px}
.workshop-dialog .ws-forge-title{margin:6px 0 2px;font:700 19px/1.35 var(--font-display,'Gowun Batang',serif);letter-spacing:-.02em;color:#fff}
.workshop-dialog .ws-forge-line{margin:0;font-size:13.5px;color:#d9ceff}.workshop-dialog .ws-forge-secs{color:#a9a0d6;margin-left:4px}
.ws-forge-bar{height:6px;margin:10px 0 8px;border-radius:3px;overflow:hidden;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1px rgba(201,184,255,.2)}
.ws-forge-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8f78e0,#c9b8ff 45%,#ffc6e0 75%,#a58be6);transition:width .4s}
.workshop-dialog .ws-forge-note{margin:0;font-size:12px;color:#a9a0d6}
@media(max-width:365px){.workshop-dialog .ws-forge{padding:12px}.workshop-dialog .ws-forge-title{font-size:17px}}`;

// 서버가 보내는 단계 글('이름 40%')로 막대 값을 셈. 숫자는 단계가 시작하는 자리(12-30 서버에서 잰 시간 비율). 단계 수로 똑같이 나누면 끝에서 10초 넘게 멈춰 보였음
const AT = { '배경 지우는 중': .05, '모양 파악 중': .1, '뼈대 만드는 중': .14, '형태 만드는 중': .28, '세밀하게 다듬는 중': .36, '면 정리 중': .5, '펼치는 중': .53, '요철 굽는 중': .56, '색 입히는 중': .57, '텍스처 굽는 중': .72, '저장 중': .8, '사진 색 입히는 중': .82, '장난감 가져오는 중': .9 };
export function forgeProgress(text) {
  const m = /^(.*?)\s(\d+)%$/.exec(text), a = AT[m ? m[1] : text];
  return a ? a + ((Object.values(AT).find((x) => x > a) ?? .98) - a) * (m ? m[2] / 100 : 0) : .05;   // 모르는 글·기다리는 중은 앞자리 (막대는 뒤로 가지 않음)
}

function holo(cv) {
  const N = 60, g = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1, rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let cells = [], p = 0, shown = 0, raf = 0, t0 = 0, run = 0;
  const dust = Array.from({ length: 48 }, (_, i) => [rnd(i + 50), rnd(i + 90), rnd(i + 130)]);   // 빛기둥 속 떠오르는 별가루
  async function mask(src) {   // 칸마다 -1 = 밖, 0~1 = 안(밝기)
    const m = new Float32Array(N * N).fill(-1);
    if (!src) { for (let q = 0; q < N * N; q++) if (Math.hypot(q % N - N / 2 + .5, (q / N | 0) - N / 2 + .5) < N * .36) m[q] = .6; return m; }
    const im = new Image(); im.src = src; await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true }), k = N / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
    x.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
    const d = x.getImageData(0, 0, N, N).data, i0 = Math.ceil((N - w) / 2), j0 = Math.ceil((N - h) / 2), i1 = Math.floor((N + w) / 2) - 1, j1 = Math.floor((N + h) / 2) - 1;
    // 실제 장난감 사진은 벽·바닥처럼 바탕이 여러 색이라(12-30 오리 사진에서 네모로 모임) 네 귀퉁이 대신 테두리 한 바퀴의 색을 모두 바탕으로 봄
    const ring = []; for (let i = i0; i <= i1; i += 2) ring.push(j0 * N + i, j1 * N + i); for (let j = j0; j <= j1; j += 2) ring.push(j * N + i0, j * N + i1);
    let n = 0, all = 0; const lum = new Float32Array(N * N), fg = new Uint8Array(N * N);
    for (let q = 0; q < N * N; q++) { const o = q * 4; if (d[o + 3] < 30) continue; all++; lum[q] = (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255;
      let near = 1e9; for (const b of ring) { near = Math.min(near, Math.hypot(d[o] - d[b * 4], d[o + 1] - d[b * 4 + 1], d[o + 2] - d[b * 4 + 2])); if (near <= 40) break; }
      if (near > 40) { fg[q] = 1; n++; } }
    if (n < all * .03 || n > all * .92) return mask(null);   // 장난감을 못 가려내면 둥근 덩어리
    for (let q = 0; q < N * N; q++) if (fg[q]) m[q] = lum[q];
    return m;
  }
  function build(m) {   // 가장자리까지 거리(두 번 훑기)로 볼록함
    const d = new Float32Array(N * N); for (let q = 0; q < N * N; q++) d[q] = m[q] >= 0 ? 99 : 0;
    for (let q = 0; q < N * N; q++) if (d[q]) d[q] = Math.min(d[q], (q % N ? d[q - 1] : 0) + 1, (q >= N ? d[q - N] : 0) + 1);
    for (let q = N * N - 1; q >= 0; q--) if (d[q]) d[q] = Math.min(d[q], (q % N < N - 1 ? d[q + 1] : 0) + 1, (q < N * N - N ? d[q + N] : 0) + 1);
    cells = Array.from(m, (l, q) => l < 0 ? null : { u: (q % N) / (N - 1) - .5, v: .5 - (q / N | 0) / (N - 1), z: Math.sqrt(Math.min(d[q], 12) / 12) * .3 + (l - .5) * .06, l, r: rnd(q + 1) * .9,
      s: [(rnd(q + 7) - .5) * 3, (rnd(q + 9) - .5) * 3, (rnd(q + 11) - .5) * 3] });
  }
  const P = new Float32Array(N * N * 3);
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const r = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r);
    if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const t = (now - t0) / 1000, tm = t * still; shown += (Math.max(p, Math.min(.45, .08 + t / 80)) - shown) * .04;   // 진행이 멈춰 있어도 천천히 모임
    const a = Math.sin(tm * .55) * .85, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(.06), st = Math.sin(.06);
    const S = Math.min(W, H), cx = W / 2, cy = H * .46, scan = cy + Math.sin(tm * 1.4) * S * .42;
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    const by = cy + S * .43, lc = g.createLinearGradient(0, by, 0, by - S * .95); lc.addColorStop(0, 'rgba(165,139,230,.22)'); lc.addColorStop(.6, 'rgba(255,198,224,.06)'); lc.addColorStop(1, 'rgba(165,139,230,0)');
    g.fillStyle = lc; g.beginPath(); g.moveTo(cx - S * .4, by); g.lineTo(cx - S * .5, by - S * .95); g.lineTo(cx + S * .5, by - S * .95); g.lineTo(cx + S * .4, by); g.fill();
    for (const [a0, a1, a2] of dust) { const k = (tm * .05 * (.5 + a1) + a2) % 1, w = .4 + .1 * k; g.fillStyle = a0 > .7 ? 'rgb(255,214,232)' : 'rgb(231,222,255)'; g.globalAlpha = Math.sin(k * Math.PI) * (.35 + .4 * Math.max(0, Math.sin(tm * 3 + a0 * 40))); const s = (.8 + a1 * 1.4) * r; g.fillRect(cx + (a0 - .5) * 2 * S * w, by - k * S * .95, s, s); }
    g.globalAlpha = 1;
    for (let q = 0; q < N * N; q++) {
      const c = cells[q]; if (!c || c.r > shown + .15) { P[q * 3 + 2] = -1; continue; }
      let x = c.u, y = c.v, z = c.z;
      const k = Math.min(1, (shown + .15 - c.r) / .15), e = 1 - (1 - k) ** 3;   // 0 = 멀리 흩어짐, 1 = 제자리
      x += (c.s[0] - x) * (1 - e); y += (c.s[1] - y) * (1 - e); z += (c.s[2] - z) * (1 - e);
      const X = x * ca + z * sa, Z = -x * sa + z * ca, Y = y * ct - Z * st, Z2 = y * st + Z * ct, f = 2.4 / (2.4 + Z2);
      P[q * 3] = cx + X * S * f; P[q * 3 + 1] = cy - Y * S * f; P[q * 3 + 2] = k < 1 ? .55 * k : .45 + .5 * c.l;
    }
    g.lineWidth = r; g.strokeStyle = `rgba(165,139,230,${.3 + .05 * Math.sin(tm * 7)})`; g.beginPath();   // 그물: 제자리에 붙은 이웃끼리
    for (let q = 0; q < N * N; q++) { if (!cells[q] || cells[q].r > shown) continue;
      for (const o of [q % N < N - 1 ? q + 1 : -1, q + N < N * N ? q + N : -1]) if (o >= 0 && cells[o] && cells[o].r <= shown) { g.moveTo(P[q * 3], P[q * 3 + 1]); g.lineTo(P[o * 3], P[o * 3 + 1]); } }
    g.stroke(); g.fillStyle = 'rgb(238,232,255)';
    const dot = 1.7 * r;
    for (let q = 0; q < N * N; q++) { const al = P[q * 3 + 2]; if (al < 0) continue; g.globalAlpha = Math.min(1, al + Math.max(0, 1 - Math.abs(P[q * 3 + 1] - scan) / (14 * r)) * .7); g.fillRect(P[q * 3] - dot / 2, P[q * 3 + 1] - dot / 2, dot, dot); }
    g.globalAlpha = .55 + .1 * Math.sin(tm * 9); const lg = g.createLinearGradient(0, 0, W, 0);   // 훑는 빛줄
    lg.addColorStop(0, 'rgba(106,91,181,0)'); lg.addColorStop(.3, 'rgba(165,139,230,.6)'); lg.addColorStop(.5, 'rgba(255,240,248,.95)'); lg.addColorStop(.7, 'rgba(255,198,224,.6)'); lg.addColorStop(1, 'rgba(106,91,181,0)'); g.fillStyle = lg; g.fillRect(0, scan - r, W, 2 * r);
    const sb = g.createLinearGradient(0, scan - 26 * r, 0, scan + 26 * r); sb.addColorStop(0, 'rgba(165,139,230,0)'); sb.addColorStop(.5, 'rgba(165,139,230,.1)'); sb.addColorStop(1, 'rgba(165,139,230,0)');
    g.globalAlpha = 1; g.fillStyle = sb; g.fillRect(0, scan - 26 * r, W, 52 * r);
    // 받침: 별빛 고리와 도는 눈금, 고리 위를 도는 별 넷
    g.globalAlpha = .75; g.strokeStyle = 'rgba(201,184,255,.85)'; g.lineWidth = 1.2 * r; g.beginPath(); g.ellipse(cx, by, S * .4, S * .065, 0, 0, Math.PI * 2); g.stroke();
    g.setLineDash([3 * r, 9 * r]); g.lineDashOffset = -tm * 30 * r; g.beginPath(); g.ellipse(cx, by, S * .46, S * .08, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.globalAlpha = .35; g.lineWidth = .8 * r; g.beginPath(); g.ellipse(cx, by, S * .34, S * .052, 0, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = .9; g.fillStyle = 'rgb(255,214,232)';
    for (let i = 0; i < 4; i++) { const an = tm * .5 + i * Math.PI / 2, x = cx + Math.cos(an) * S * .46, y = by + Math.sin(an) * S * .08, d = (2.6 + 1.4 * Math.sin(an)) * r; g.beginPath(); g.moveTo(x, y - d); g.lineTo(x + d * .7, y); g.lineTo(x, y + d); g.lineTo(x - d * .7, y); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = .85; g.fillStyle = 'rgb(201,184,255)';   // 이름표
    g.font = `600 ${10.5 * r}px 'Gowun Batang', 'Times New Roman', serif`; if ('letterSpacing' in g) g.letterSpacing = `${3.5 * r}px`;
    g.fillText('PETSTARWAY · TOY WORKSHOP', 14 * r, 22 * r);
    g.globalAlpha = 1;
  }
  return {
    async start(img) { const my = ++run; t0 = performance.now(); const m = await mask(img).catch(() => mask(null)); if (my !== run) return; build(m); raf = requestAnimationFrame(frame); },
    set(v) { p = Math.max(p, Math.min(1, v)); },
    stop() { run++; cancelAnimationFrame(raf); raf = 0; },
  };
}

export function toyForge(photo) {
  if (!document.getElementById('wsForgeCss')) document.head.append(Object.assign(document.createElement('style'), { id: 'wsForgeCss', textContent: CSS }));
  const el = document.createElement('div'); el.className = 'ws-forge'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<canvas aria-hidden="true"></canvas><p class="ws-forge-title">장난감이 만들어지는 중이에요</p><p class="ws-forge-line"><span class="ws-forge-stage">사진 보내는 중</span><span class="ws-forge-secs"></span></p><div class="ws-forge-bar"><i></i></div><p class="ws-forge-note">이 창을 닫지 말고 잠시 기다려 주세요 · 보통 30초~1분 남짓</p>';
  const $ = (s) => el.querySelector(s), h = holo($('canvas')), url = photo ? URL.createObjectURL(photo) : null, t0 = Date.now();
  const bar = (v) => { h.set(v); $('.ws-forge-bar i').style.width = Math.round(Math.max(parseFloat($('.ws-forge-bar i').style.width) / 100 || 0, v) * 100) + '%'; };
  const tick = setInterval(() => { $('.ws-forge-secs').textContent = ' · ' + Math.round((Date.now() - t0) / 1000) + '초'; }, 1000);
  h.start(url); bar(.03);
  const stop = () => { clearInterval(tick); h.stop(); if (url) URL.revokeObjectURL(url); el.remove(); };
  return {
    el, stop,
    stage(text, p) { $('.ws-forge-stage').textContent = text; bar(p ?? forgeProgress(text)); },   // p: 본섭 서버 제작처럼 단계별 값을 아는 곳은 직접 줌
    done() { clearInterval(tick); bar(1); $('.ws-forge-title').textContent = '장난감이 완성됐어요'; $('.ws-forge-stage').textContent = '아이의 자리에 놓는 중'; return new Promise((ok) => setTimeout(() => { stop(); ok(); }, 1800)); },
  };
}
