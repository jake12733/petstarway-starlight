// 테마 미니맵 (2026-12-21): 오른쪽 아래 작은 지도. 위 = 북쪽(-z). 금빛 마름모 = 별빛 추모관 문(번호), 점 = 명소, 아이콘 = 체험 지점, 화살표 = 나.
// 누르면 크게 펼침 → 펼친 지도에서 추모관 · 명소 · 체험 지점을 누르면 그 앞으로 순간이동(onGo). 다시 누르거나 ✕ 로 접음.
// createThemeMinimap({ bounds:{x0,x1,z0,z1}, title, halls:[{k,ko,door:[x,z,ry]}], spots:[{id,label,x,z}], extras:[{icon,label,x,z}], onGo(item) })
//   → { el, update(px, pz, yaw), show(on), dispose() }   (yaw 0 = -z 를 봄)
// isOn · getMe 를 주면 스스로 0.2초마다 보이기/그리기 (테마에 매 프레임 훅이 없을 때). bounds 가 없으면 명소 · 추모관 좌표로 정함.
export function createThemeMinimap({ bounds = null, title = '지도', halls = [], spots = [], extras = [], onGo = () => {}, isOn = null, getMe = null }) {
  spots = spots.filter((p) => p.x != null && Math.abs(p.x) < 400 && Math.abs(p.z) < 400); // 실내 공간(예: 펜타곤 안 -800, 800)은 지도에서 뺌
  if (!bounds) { const xs = [], zs = []; for (const p of [...spots, ...extras]) if (p.x != null) { xs.push(p.x); zs.push(p.z); } for (const h of halls) { xs.push(h.door[0]); zs.push(h.door[1]); } bounds = { x0: Math.min(...xs) - 12, x1: Math.max(...xs) + 12, z0: Math.min(...zs) - 12, z1: Math.max(...zs) + 12 }; }
  const css = document.getElementById('pswMiniCss') || Object.assign(document.createElement('style'), { id: 'pswMiniCss' });
  css.textContent = `.psw-mini{position:fixed;right:16px;bottom:112px;z-index:40;width:172px;border-radius:14px;background:rgba(14,18,40,.82);border:1px solid rgba(232,200,120,.55);box-shadow:0 6px 22px rgba(0,0,0,.35);padding:6px;color:#f6ecd0;font:600 11px/1.3 system-ui,sans-serif;cursor:pointer;user-select:none}
.psw-mini canvas{display:block;width:100%;border-radius:10px}.psw-mini .psw-mini-h{display:flex;justify-content:space-between;align-items:center;margin:0 2px 4px}.psw-mini .psw-mini-x{display:none;background:none;border:0;color:#f6ecd0;font-size:15px;cursor:pointer}
.psw-mini.big{width:min(440px,92vw);bottom:auto;top:50%;right:50%;transform:translate(50%,-50%);z-index:60;padding:10px}.psw-mini.big .psw-mini-x{display:block}.psw-mini .psw-mini-f{display:none;margin-top:6px;opacity:.85;font-weight:500}.psw-mini.big .psw-mini-f{display:block}
@media (max-width:760px){.psw-mini{width:124px;bottom:150px;right:10px}}`;
  document.head.append(css);
  const el = document.createElement('div'); el.className = 'psw-mini'; el.hidden = true;
  el.innerHTML = `<div class="psw-mini-h"><span>🗺️ ${title}</span><button type="button" class="psw-mini-x" aria-label="지도 접기">✕</button></div><canvas width="440" height="440"></canvas><div class="psw-mini-f">◆ 별빛 추모관 · ● 명소 · 아이콘 = 체험 · 누르면 그 앞으로 순간이동</div>`;
  document.body.append(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d');
  const { x0, x1, z0, z1 } = bounds, span = Math.max(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const P = (x, z, S) => [S / 2 + ((x - cx) / span) * (S - 16), S / 2 + ((z - cz) / span) * (S - 16)];
  let me = { x: 0, z: 0, yaw: 0 }, big = false, last = 0, hot = [];
  function draw() {
    const S = cv.width, k = big ? 1 : 2.4; g.clearRect(0, 0, S, S); // 작은 지도는 440px 그림을 170px 로 줄여 보여서 표시를 2.4배로
    const gr = g.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S * 0.7); gr.addColorStop(0, '#2a3a2a'); gr.addColorStop(1, '#141a2c'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const [ax, az] = P(x0, z0, S), [bx, bz] = P(x1, z1, S); g.strokeStyle = 'rgba(232,200,120,.45)'; g.lineWidth = 2; g.strokeRect(ax, az, bx - ax, bz - az);
    g.fillStyle = 'rgba(232,200,120,.7)'; g.font = `700 ${15 * k}px system-ui`; g.textAlign = 'center'; g.fillText('N', S / 2, 10 + 8 * k);
    hot = [];
    g.textBaseline = 'middle';
    for (const s of spots) { if (s.x == null) continue; const [px, pz] = P(s.x, s.z, S); g.fillStyle = '#9ec8ff'; g.beginPath(); g.arc(px, pz, 4.5 * k, 0, 7); g.fill(); hot.push({ px, pz, r: 12, item: { type: 'spot', ...s } });
      if (big) { g.fillStyle = 'rgba(220,235,255,.85)'; g.font = '500 11px system-ui'; g.textAlign = 'left'; g.fillText(String(s.label).replace(/^\S+\s/, '').slice(0, 14), px + 7, pz); } }
    for (const e of extras) { const [px, pz] = P(e.x, e.z, S); g.font = `${18 * k}px system-ui`; g.textAlign = 'center'; g.fillText(e.icon, px, pz); hot.push({ px, pz, r: 14, item: { type: 'extra', ...e } }); }
    for (const h of halls) { const [px, pz] = P(h.door[0], h.door[1], S), r = 10 * k; g.save(); g.translate(px, pz); g.rotate(Math.PI / 4); g.fillStyle = '#e8c878'; g.strokeStyle = '#5a3a10'; g.lineWidth = 2; g.fillRect(-r / 1.6, -r / 1.6, r * 1.25, r * 1.25); g.strokeRect(-r / 1.6, -r / 1.6, r * 1.25, r * 1.25); g.restore();
      g.fillStyle = '#3a2408'; g.font = `800 ${11 * k}px system-ui`; g.textAlign = 'center'; g.fillText(String(h.k), px, pz + 1); hot.push({ px, pz, r: 14, item: { type: 'hall', ...h } });
      if (big) { g.fillStyle = '#ffe9b0'; g.font = '700 11px system-ui'; g.textAlign = 'left'; g.fillText(h.ko, px + 11, pz - 10); } }
    const [mx, mz] = P(me.x, me.z, S), dx = -Math.sin(me.yaw), dz = -Math.cos(me.yaw), L = 13 * k;
    g.save(); g.translate(mx, mz); g.rotate(Math.atan2(dx, -dz)); g.fillStyle = '#ff6b8a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -L); g.lineTo(L * 0.6, L * 0.6); g.lineTo(0, L * 0.25); g.lineTo(-L * 0.6, L * 0.6); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  const setBig = (on) => { big = on; el.classList.toggle('big', on); draw(); };
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.psw-mini-x')) return setBig(false);
    if (!big) return setBig(true);
    const r = cv.getBoundingClientRect(), k = cv.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    let best = null, bd = 1e9; for (const h of hot) { const d = Math.hypot(h.px - x, h.pz - y); if (d < h.r * 1.4 && d < bd) { bd = d; best = h; } }
    if (best) { setBig(false); onGo(best.item); } else setBig(false);
  });
  for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) el.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  let timer = 0;
  const api = {
    el,
    update(px, pz, yaw) { me = { x: px, z: pz, yaw }; const t = performance.now(); if (t - last > 160) { last = t; draw(); } },
    show(on) { if (el.hidden === !on) return; el.hidden = !on; if (!on && big) setBig(false); },
    dispose() { clearInterval(timer); el.remove(); },
  };
  if (isOn && getMe) timer = setInterval(() => { let on = false; try { on = !!isOn(); } catch { on = false; } api.show(on); if (on) { const m = getMe(); api.update(m.x, m.z, m.yaw); } }, 200);
  return api;
}
