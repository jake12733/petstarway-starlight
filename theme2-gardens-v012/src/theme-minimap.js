// 테마 미니맵 (2026-12-21, 2026-12-22 고급판): 오른쪽 아래 둥근 지도(내가 가운데, 위 = 북쪽 -z)와 누르면 크게 펼치는 지도.
// 금빛 메달 = 기억의 정원 구역 표지(번호 없음), 파란 점 = 명소, 아이콘 = 체험 지점, 흰 화살표 = 나(밝은 부채꼴 = 보는 쪽). 둥근 지도 밖 구역은 테두리 안쪽에 방향만 표시.
// aerial 을 주면 장면을 위에서 한 번 내려다 찍어 지도 바탕으로 씀(보이고 3.5초 · 20초 뒤, 펼칠 때 1분 지났으면 다시). 없거나 실패하면 짙은 남색 바탕.
// createThemeMinimap({ bounds:{x0,x1,z0,z1}, title, halls:[{k,ko,door:[x,z,ry]}], spots:[{id,label,x,z}], extras:[{icon,label,x,z}], onGo(item),
//   isOn, getMe, aerial:{ T, renderer, scene: () => scene, top, before(), after(), hide() } }) → { el, update(px, pz, yaw), show(on), dispose() }   (yaw 0 = -z 를 봄)
// isOn · getMe 를 주면 스스로 0.2초마다 보이기/그리기 (테마에 매 프레임 훅이 없을 때). bounds 가 없으면 명소 · 추모관 좌표로 정함.
const SERIF = '"Nanum Myeongjo","Noto Serif KR",AppleMyungjo,Batang,serif';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clean = (t) => String(t ?? '').replace(/^[^\p{L}\p{N}]+/u, '').trim(); // 앞 이모지 · 기호 빼기
const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const CSS = `.psw-mini{position:fixed;right:18px;bottom:104px;z-index:40;width:156px;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 8px 16px rgba(0,0,0,.5))}
.psw-mini canvas{display:block;width:156px;height:156px;transition:filter .2s}.psw-mini:hover canvas{filter:brightness(1.1)}
.psw-mini:focus-visible{outline:2px solid #f3d68a;outline-offset:4px;border-radius:50%}
.psw-mini-t{position:relative;box-sizing:border-box;margin:-9px auto 0;width:max-content;max-width:100%;padding:3px 12px 4px;border-radius:999px;background:linear-gradient(180deg,#222c52,#0f1530);border:1px solid rgba(226,182,90,.8);color:#f3d68a;font:700 11px/1.25 ${SERIF};letter-spacing:.03em;text-align:center;overflow-wrap:anywhere}
.psw-map{position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;padding:12px;background:radial-gradient(ellipse at center,rgba(12,16,36,.5),rgba(3,5,12,.8));-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.psw-map[hidden]{display:none}
.psw-map-box{position:relative;width:min(780px,96vw);max-height:94vh;display:flex;flex-direction:column;gap:10px;padding:16px 18px 14px;border-radius:18px;background:linear-gradient(160deg,#1a2244 0%,#0d1229 58%,#141c3a 100%);border:1px solid rgba(226,182,90,.75);box-shadow:0 26px 70px rgba(0,0,0,.6),inset 0 0 0 4px rgba(12,16,36,.85),inset 0 0 0 5px rgba(226,182,90,.3);color:#f4e7c4;animation:pswMapIn .22s ease-out}
@keyframes pswMapIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
.psw-map-box::before,.psw-map-box::after{content:"";position:absolute;width:28px;height:28px;border:2px solid #e2b65a;pointer-events:none}
.psw-map-box::before{top:8px;left:8px;border-right:0;border-bottom:0;border-radius:11px 0 0 0}.psw-map-box::after{bottom:8px;right:8px;border-left:0;border-top:0;border-radius:0 0 11px 0}
.psw-map-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:0 4px}
.psw-map-k{margin:0;font:700 10px/1 system-ui,sans-serif;letter-spacing:.34em;color:#c99a45}
.psw-map-h h3{margin:5px 0 0;font:800 22px/1.2 ${SERIF};background:linear-gradient(180deg,#fff4cc,#e0b25a 62%,#b9852c);-webkit-background-clip:text;background-clip:text;color:transparent}
.psw-map-x{flex:none;width:36px;height:36px;border-radius:50%;border:1px solid rgba(226,182,90,.75);background:rgba(255,255,255,.04);color:#f3d68a;font-size:16px;cursor:pointer}
.psw-map-x:hover,.psw-map-x:focus-visible{background:rgba(226,182,90,.18);outline:none}
.psw-map-cw{position:relative;border-radius:12px;overflow:hidden;background:#0a0f22}
.psw-map-cw canvas{display:block;width:100%;touch-action:manipulation}
.psw-map-tip{position:absolute;z-index:1;pointer-events:none;transform:translate(-50%,calc(-100% - 16px));padding:7px 11px;border-radius:10px;background:rgba(12,16,36,.94);border:1px solid rgba(226,182,90,.75);color:#f6e6bd;font:700 12.5px/1.35 system-ui,sans-serif;white-space:nowrap;box-shadow:0 8px 18px rgba(0,0,0,.45)}
.psw-map-tip small{display:block;margin-top:1px;color:#cdb67f;font-weight:500;font-size:11.5px}
.psw-map-l{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:1px 2px}
.psw-map-l button{flex:none;display:flex;align-items:center;gap:7px;padding:5px 12px 5px 5px;border-radius:999px;border:1px solid rgba(226,182,90,.45);background:rgba(255,255,255,.03);color:#f1e2bb;font:600 12.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.psw-map-l button:hover,.psw-map-l button:focus-visible{background:rgba(226,182,90,.16);border-color:#e2b65a;outline:none}
.psw-map-l b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff3c6,#d9a94a 58%,#9c6b1e);color:#1d1406;font:800 11.5px/1 ${SERIF};box-shadow:inset 0 0 0 1.5px rgba(40,26,6,.55)}
.psw-map-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:0 4px;font:500 11.5px system-ui,sans-serif;color:#d9c9a2}
.psw-map-f i{display:inline-block;vertical-align:-2px;margin-right:6px;font-style:normal}
.psw-map-f .m-h{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#fff3c6,#d9a94a 58%,#9c6b1e);box-shadow:inset 0 0 0 3px #16203f,0 0 0 1px #d9a94a}
.psw-map-f .m-s{width:9px;height:9px;border-radius:50%;background:#79acff;box-shadow:0 0 0 1.5px #fff}
.psw-map-f .m-e{width:14px;height:14px;border-radius:50%;background:#121a36;box-shadow:0 0 0 1.2px #d9a94a;font-size:9px;line-height:14px;text-align:center}
.psw-map-f .m-me{width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:12px solid #fff4d6}
.psw-map-f em{font-style:normal;margin-left:auto;color:#bba97f}
body:has(#slZoomControl) .psw-mini{bottom:134px}
@media (max-width:760px){.psw-mini{width:116px;right:10px;bottom:150px}.psw-mini canvas{width:116px;height:116px}.psw-mini-t{font-size:10px;padding:2px 9px 3px}
.psw-map-box{padding:12px 12px 10px;gap:8px}.psw-map-h h3{font-size:18px}.psw-map-f{font-size:10.5px}.psw-map-f em{margin-left:0}body:has(#slZoomControl) .psw-mini{bottom:234px}}`;

function gold(g, x0, y0, x1, y1) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#fff0bd'); gr.addColorStop(0.42, '#dcae52'); gr.addColorStop(0.58, '#a8782a'); gr.addColorStop(1, '#f1d48a'); return gr; }
// 기억의 정원 메달: 금 테 · 남색 속 · 금 별 (번호는 안 씀: 4 = 死 금기, hot = 손가락을 올린 것)
function medal(g, x, y, r, hot = false) {
  g.save(); g.shadowColor = hot ? 'rgba(255,214,120,.95)' : 'rgba(0,0,0,.55)'; g.shadowBlur = hot ? r * 1.8 : r * 0.5;
  g.fillStyle = gold(g, x - r, y - r, x + r, y + r); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#16203f'; g.beginPath(); g.arc(x, y, r * 0.74, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,232,170,.5)'; g.lineWidth = Math.max(0.6, r * 0.07); g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.stroke();
  g.fillStyle = '#f6d98e'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 - Math.PI / 2, d = k % 2 ? r * 0.17 : r * 0.56; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); // 네 갈래 별
}
function dot(g, x, y, r, hot = false) {
  g.save(); g.shadowColor = hot ? 'rgba(160,200,255,.95)' : 'rgba(0,0,0,.6)'; g.shadowBlur = hot ? 10 : 3; g.fillStyle = hot ? '#bcd8ff' : '#79acff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, r * 0.34); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
function badge(g, x, y, r, icon, hot = false) {
  g.save(); g.shadowColor = hot ? 'rgba(255,214,120,.95)' : 'rgba(0,0,0,.55)'; g.shadowBlur = hot ? 12 : 4; g.fillStyle = 'rgba(16,22,46,.94)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  g.strokeStyle = gold(g, x - r, y - r, x + r, y + r); g.lineWidth = Math.max(1, r * 0.16); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.font = `${Math.round(r * 1.1)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon || '✦', x, y + r * 0.08);
}
// 나: 보는 쪽 부채꼴 + 흰 금빛 화살표
function meMark(g, x, y, yaw, L, cone) {
  g.save(); g.translate(x, y); g.rotate(Math.atan2(-Math.sin(yaw), Math.cos(yaw)));
  if (cone) { const cg = g.createRadialGradient(0, 0, 0, 0, 0, cone); cg.addColorStop(0, 'rgba(255,238,196,.55)'); cg.addColorStop(1, 'rgba(255,238,196,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, cone, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); g.closePath(); g.fill(); }
  const ag = g.createLinearGradient(0, -L, 0, L); ag.addColorStop(0, '#ffffff'); ag.addColorStop(1, '#ffd88a');
  g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 5; g.fillStyle = ag; g.beginPath(); g.moveTo(0, -L); g.lineTo(L * 0.64, L * 0.64); g.lineTo(0, L * 0.26); g.lineTo(-L * 0.64, L * 0.64); g.closePath(); g.fill();
  g.shadowBlur = 0; g.strokeStyle = '#1a1f3a'; g.lineWidth = 1.3; g.stroke(); g.restore();
}
// 그림 밖으로 나가는 부분을 잘라 그림 (사파리는 밖으로 나간 원본 범위를 그리지 않음)
function blit(g, img, sx, sy, sw, sh, dx, dy, dw, dh) {
  const kx = dw / sw, ky = dh / sh, a = Math.max(0, sx), b = Math.max(0, sy), c = Math.min(img.width, sx + sw), d = Math.min(img.height, sy + sh);
  if (c > a && d > b) g.drawImage(img, a, b, c - a, d - b, dx + (a - sx) * kx, dy + (b - sy) * ky, (c - a) * kx, (d - b) * ky);
}
// 위에서 내려다본 장면 한 장: 직교 카메라 · 안개 끔 · 하늘 바탕 뺌 → 반정밀 렌더 타깃 → 톤매핑 · sRGB 를 따로 한 번 더 그려 맞춤 → 어두운 밤 테마는 밝기를 올림
// (2026-12-22 실사급) 큰 화면은 긴 변 2048px · 깊이 텍스처로 높이 지도(직교라 깊이가 선형) → 해 그림자 · 주변 가림 · 약한 선명하게 · 대비/채도 조금 = 위성 사진 느낌
async function snapAerial(A, b, alive = () => true) {
  const { T, renderer: R } = A, S = typeof A.scene === 'function' ? A.scene() : A.scene, top = A.top ?? 160; if (!S) throw new Error('no scene');
  const big = Math.min(innerWidth, innerHeight) > 760 && !(navigator.deviceMemory <= 4); // 폰은 작게 · 다중 표본 없이 (GPU 메모리)
  const w = b.x1 - b.x0, h = b.z1 - b.z0, k = big ? Math.min(10, 2048 / Math.max(w, h)) : Math.min(8, 768 / Math.max(w, h)), W = Math.max(64, Math.round(w * k)), H = Math.max(64, Math.round(h * k));
  const fl = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float');
  const rt = new T.WebGLRenderTarget(W, H, { type: fl ? T.HalfFloatType : T.UnsignedByteType, samples: big && Math.max(W, H) <= 1024 ? 4 : 0 }), out = new T.WebGLRenderTarget(W, H); // 2048 은 다중 표본 끔 (GPU 메모리)
  rt.depthTexture = new T.DepthTexture(W, H);
  const cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.5, top + 80);
  cam.position.set((b.x0 + b.x1) / 2, top, (b.z0 + b.z1) / 2); cam.up.set(0, 0, -1); cam.lookAt(cam.position.x, 0, cam.position.z); cam.updateMatrixWorld();
  let sunL = null; S.traverseVisible((o) => { if (o.isDirectionalLight && o.intensity > (sunL?.intensity ?? 0)) sunL = o; });
  const sun = new T.Vector3(0.5, 0.7071, 0.5); // 해가 없으면 남동쪽 위 45도
  if (sunL) { const d = sunL.getWorldPosition(new T.Vector3()).sub(sunL.target.getWorldPosition(new T.Vector3())); if (d.y > 0.08 * d.length()) sun.copy(d).normalize(); }
  const mat = new T.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, dt: { value: rt.depthTexture }, ex: { value: R.toneMappingExposure || 1 }, tm: { value: R.toneMapping === T.NoToneMapping ? 0 : 1 }, px: { value: new T.Vector2(1 / W, 1 / H) }, mpu: { value: new T.Vector2(w, h) }, sun: { value: sun }, zr: { value: new T.Vector3(cam.near, cam.far, top) } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }', // 위아래를 여기서 뒤집어 읽은 줄이 바로 캔버스 순서
    fragmentShader: `uniform sampler2D t, dt; uniform float ex, tm; uniform vec2 px, mpu; uniform vec3 sun, zr; varying vec2 vUv;
vec3 fitA(vec3 v) { vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
float hg(vec2 q) { return zr.z - zr.x - texture2DLodEXT(dt, q, 0.0).r * (zr.y - zr.x); } // 높이(m) = 카메라 높이 - 거리 (LOD 0: 반복문 안 기울기 경고 없음)
void main() {
  vec4 s = texture2D(t, vUv); vec3 c = s.rgb; float a = step(0.004, s.a); // 아무것도 안 그린 곳만 투명 (곱하기 그림자가 a 를 줄여도 불투명)
  if (a < 0.5) { gl_FragColor = vec4(0.0); return; }
  float h0 = hg(vUv), oc = 0.0, ao = 0.0;
  vec3 bl = (texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb) * 0.25;
  c = max(c + 0.35 * (c - bl), 0.0); // 약한 선명하게
  vec2 sd = normalize(sun.xz + 1e-5), du = vec2(sd.x / mpu.x, -sd.y / mpu.y); float te = sun.y / max(length(sun.xz), 0.05); // 해 쪽 1m 의 uv (화면 오른쪽 = +x, 위 = -z) · 고도 기울기
  for (int i = 1; i <= 32; i++) { float m = float(i) * 1.25; vec2 q = vUv + du * m; if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) break; oc = max(oc, smoothstep(0.05, 0.6, hg(q) - h0 - m * te) * (1.0 - m / 120.0)); } // 해 그림자 (40m 까지)
  for (int i = 0; i < 10; i++) { vec2 r = vec2(cos(float(i) * 0.6283), sin(float(i) * 0.6283)) / mpu; ao += clamp((hg(vUv + r * 1.5) - h0) / 1.5, 0.0, 1.0) + 0.6 * clamp((hg(vUv + r * 4.0) - h0) / 4.0, 0.0, 1.0); } // 주변 가림
  c *= mix(1.0, 0.58, oc) * (1.0 - 0.28 * clamp(ao / 12.0, 0.0, 1.0));
  if (tm > 0.5) { c *= ex / 0.6; c = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * c; c = fitA(c); c = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * c; }
  c = clamp(c, 0.0, 1.0); c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c = clamp((mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.08) - 0.5) * 1.05 + 0.5, 0.0, 1.0); // 위성 사진처럼 채도 · 대비 조금
  gl_FragColor = vec4(c, a);
}` });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
  const fog = S.fog, fx = fog && ('density' in fog), fd = fog && (fx ? fog.density : [fog.near, fog.far]), bg = S.background, cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(), prev = R.getRenderTarget();
  const hid = (A.hide?.() || []).filter((o) => o && o.visible), px = new Uint8Array(W * H * 4);
  if (R.compileAsync?.perfSafe) { // (2026-12-25 렉) 위에서 보면 멀어서 숨겨 둔 것까지 보여 그 셰이더를 찍는 순간 동기로 컴파일했음 → 먼저 비동기 예열
    let p = null; try { A.before?.(); for (const o of hid) o.visible = false; R.setRenderTarget(rt); p = R.compileAsync(S, cam); } catch (e) { void e; } finally { R.setRenderTarget(prev); for (const o of hid) o.visible = true; A.after?.(); }
    try { await p; } catch (e) { void e; }
    if (!alive()) { rt.dispose(); out.dispose(); mat.dispose(); quad.geometry.dispose(); throw new Error('gone'); }
  }
  try {
    A.before?.(); for (const o of hid) o.visible = false;
    if (fog) { if (fx) fog.density = 0; else { fog.near = 1e7; fog.far = 2e7; } } // 안개를 null 로 바꾸면 모든 재질 셰이더를 다시 만듦 → 값만 바꿈
    S.background = null; R.setClearColor(0x000000, 0);
    R.setRenderTarget(rt); R.clear(); R.render(S, cam);
    R.setRenderTarget(out); R.clear(); R.render(qs, cam);
    R.readRenderTargetPixels(out, 0, 0, W, H, px);
  } finally {
    R.setRenderTarget(prev); R.setClearColor(cc, ca); S.background = bg;
    if (fog) { if (fx) fog.density = fd; else [fog.near, fog.far] = fd; }
    for (const o of hid) o.visible = true; A.after?.();
    rt.dispose(); out.dispose(); mat.dispose(); quad.geometry.dispose();
  }
  let sum = 0, n = 0; // 빈 곳을 뺀 평균 밝기로 얼마나 밝힐지 정함 (밤 테마)
  for (let i = 0; i < px.length; i += 36) if (px[i + 3] > 128) { sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; n++; }
  const gain = n ? Math.max(1, Math.min(2.6, (0.42 * 255) / Math.max(6, sum / n))) : 1, lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) lut[i] = 255 * (1 - (1 - i / 255) ** gain);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  if (gain > 1) for (let i = 0; i < px.length; i += 4) { px[i] = lut[px[i]]; px[i + 1] = lut[px[i + 1]]; px[i + 2] = lut[px[i + 2]]; } // 밤 테마만 (2048 에서 한 바퀴 50ms 쯤)
  g.putImageData(new ImageData(new Uint8ClampedArray(px.buffer), W, H), 0, 0);
  return { c: cv, k, gain, ox: b.x0, oz: b.z0 };
}

export function createThemeMinimap({ bounds = null, title = '지도', halls = [], spots = [], extras = [], onGo = () => {}, isOn = null, getMe = null, aerial = null }) {
  spots = spots.filter((p) => p.x != null && Math.abs(p.x) < 400 && Math.abs(p.z) < 400); // 실내 공간(예: 펜타곤 안 -800, 800)은 지도에서 뺌
  extras = extras.filter((p) => p.x != null);
  if (!bounds) { const xs = [], zs = []; for (const p of [...spots, ...extras]) { xs.push(p.x); zs.push(p.z); } for (const h of halls) { xs.push(h.door[0]); zs.push(h.door[1]); } bounds = { x0: Math.min(...xs) - 12, x1: Math.max(...xs) + 12, z0: Math.min(...zs) - 12, z1: Math.max(...zs) + 12 }; }
  const { x0, x1, z0, z1 } = bounds, BW = x1 - x0, BH = z1 - z0, VR = Math.max(26, Math.min(70, Math.max(BW, BH) * 0.2)); // VR = 둥근 지도 반지름(m)
  const css = document.getElementById('pswMiniCss') || Object.assign(document.createElement('style'), { id: 'pswMiniCss' });
  css.textContent = CSS; document.head.append(css);
  const el = document.createElement('div'); el.className = 'psw-mini'; el.hidden = true; el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${title} 지도 크게 보기`);
  el.innerHTML = `<canvas></canvas><div class="psw-mini-t">${esc(title)}</div>`;
  const ov = document.createElement('div'); ov.className = 'psw-map'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', `${title} 지도`);
  ov.innerHTML = `<div class="psw-map-box"><div class="psw-map-h"><div><p class="psw-map-k">STARLIGHT MAP</p><h3>${esc(title)}</h3></div><button type="button" class="psw-map-x" aria-label="지도 닫기">✕</button></div>
<div class="psw-map-cw"><canvas aria-label="${esc(title)} 지도: 표시를 누르면 그 앞으로 순간이동"></canvas><div class="psw-map-tip" hidden></div></div>
${halls.length ? `<div class="psw-map-l" aria-label="기억의 정원 바로 가기">${halls.map((h) => `<button type="button" data-k="${h.k}"><b>✦</b>${esc(h.ko)}</button>`).join('')}</div>` : ''}
<div class="psw-map-f">${halls.length ? '<span><i class="m-h"></i>기억의 정원</span>' : ''}<span><i class="m-s"></i>명소</span>${extras.length ? '<span><i class="m-e">✦</i>체험</span>' : ''}<span><i class="m-me"></i>나</span><em>표시를 누르면 그 앞으로 순간이동해요</em></div></div>`;
  document.body.append(el, ov);
  const mcv = el.querySelector('canvas'), bcv = ov.querySelector('canvas'), tip = ov.querySelector('.psw-map-tip'), box = ov.querySelector('.psw-map-box');
  let me = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, yaw: 0 }, drawn = { x: 1e9, z: 0, yaw: 0, t: 0 }, bigT = 0, hot = [], hov = null, air = null, airAt = 0, airBusy = false, airTries = 0, pend = 0, again = true;
  const later = (ms, maxAge) => { clearTimeout(pend); pend = setTimeout(() => { pend = 0; ensureAir(maxAge); }, ms); };
  const fit = (cv, w, h) => { const d = dpr(), W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingQuality = 'high'; return g; }; // 큰 항공 사진을 줄일 때 계단 없게
  function bezel(g, c, R) { // 금 테 두 줄 사이 남색 띠 · 눈금 · N E S W
    g.lineWidth = 11; g.strokeStyle = 'rgba(16,22,44,.97)'; g.beginPath(); g.arc(c, c, R + 5.5, 0, 7); g.stroke();
    g.strokeStyle = gold(g, c - R, c - R, c + R, c + R); g.lineWidth = 2; g.beginPath(); g.arc(c, c, R + 0.6, 0, 7); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.arc(c, c, R + 10.2, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(230,196,120,.7)';
    for (let k = 0; k < 36; k++) { if (k % 9 === 0) continue; const a = (k / 36) * Math.PI * 2, l = k % 3 ? 2 : 3.6; g.lineWidth = k % 3 ? 0.8 : 1.2; g.beginPath(); g.moveTo(c + Math.sin(a) * (R + 2.2), c - Math.cos(a) * (R + 2.2)); g.lineTo(c + Math.sin(a) * (R + 2.2 + l), c - Math.cos(a) * (R + 2.2 + l)); g.stroke(); }
    g.font = `800 9px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) { const r = (a * Math.PI) / 180; g.fillStyle = t === 'N' ? '#ffd27a' : '#cdb582'; g.fillText(t, c + Math.sin(r) * (R + 5.6), c - Math.cos(r) * (R + 5.6) + 0.5); }
  }
  function grid(g, x, y, w, h, ox, oz, ppm, step) { // 바탕 사진이 없을 때: 은은한 금 격자
    g.strokeStyle = 'rgba(226,182,90,.1)'; g.lineWidth = 1; g.beginPath();
    for (let gx = Math.ceil(ox / step) * step; (gx - ox) * ppm < w; gx += step) { const px = x + (gx - ox) * ppm; g.moveTo(px, y); g.lineTo(px, y + h); }
    for (let gz = Math.ceil(oz / step) * step; (gz - oz) * ppm < h; gz += step) { const py = y + (gz - oz) * ppm; g.moveTo(x, py); g.lineTo(x + w, py); }
    g.stroke();
  }
  function drawMini() {
    const S = mcv.clientWidth; if (!S) return;
    const g = fit(mcv, S, S), c = S / 2, R = c - 12, ppm = R / VR;
    g.clearRect(0, 0, S, S); g.save(); g.beginPath(); g.arc(c, c, R, 0, 7); g.clip();
    g.fillStyle = '#0c1326'; g.fillRect(0, 0, S, S);
    if (air) blit(g, air.c, (me.x - VR - air.ox) * air.k, (me.z - VR - air.oz) * air.k, 2 * VR * air.k, 2 * VR * air.k, c - R, c - R, 2 * R, 2 * R);
    else grid(g, c - R, c - R, 2 * R, 2 * R, me.x - VR, me.z - VR, ppm, 10);
    const vg = g.createRadialGradient(c, c, R * 0.45, c, c, R); vg.addColorStop(0, 'rgba(6,10,24,0)'); vg.addColorStop(1, 'rgba(6,10,24,.62)'); g.fillStyle = vg; g.fillRect(0, 0, S, S);
    const at = (x, z) => [c + (x - me.x) * ppm, c + (z - me.z) * ppm], inR = (p, m) => Math.hypot(p[0] - c, p[1] - c) < R - m;
    for (const s of spots) { const p = at(s.x, s.z); if (inR(p, 5)) dot(g, p[0], p[1], 3); }
    for (const e of extras) { const p = at(e.x, e.z); if (inR(p, 8)) badge(g, p[0], p[1], 6.5, e.icon); }
    for (const h of halls) { const p = at(h.door[0], h.door[1]); if (inR(p, 10)) medal(g, p[0], p[1], 8.2); else { const a = Math.atan2(p[1] - c, p[0] - c), r = R - 8; medal(g, c + Math.cos(a) * r, c + Math.sin(a) * r, 6.2); } }
    meMark(g, c, c, me.yaw, 8.5, R * 0.6);
    g.restore(); bezel(g, c, R);
    drawn = { x: me.x, z: me.z, yaw: me.yaw, t: performance.now() };
  }
  const bigH = (cw) => Math.round(Math.max(240, Math.min(innerHeight * (innerWidth <= 760 ? 0.52 : 0.6), (cw * BH) / BW + 28)));
  function drawBig() {
    const cw = bcv.clientWidth; if (!cw) return;
    const ch = bigH(cw); bcv.style.height = ch + 'px';
    const g = fit(bcv, cw, ch), pad = 16, s = Math.min((cw - 2 * pad) / BW, (ch - 2 * pad) / BH), mw = BW * s, mh = BH * s, ox = (cw - mw) / 2, oy = (ch - mh) / 2;
    const at = (x, z) => [ox + (x - x0) * s, oy + (z - z0) * s];
    const bg = g.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); bg.addColorStop(0, '#1a2446'); bg.addColorStop(1, '#0a0f22'); g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    if (air) g.drawImage(air.c, (x0 - air.ox) * air.k, (z0 - air.oz) * air.k, BW * air.k, BH * air.k, ox, oy, mw, mh); else grid(g, ox, oy, mw, mh, x0, z0, s, 20);
    const vg = g.createRadialGradient(ox + mw / 2, oy + mh / 2, Math.min(mw, mh) * 0.38, ox + mw / 2, oy + mh / 2, Math.max(mw, mh) * 0.78); vg.addColorStop(0, 'rgba(8,12,28,0)'); vg.addColorStop(1, 'rgba(8,12,28,.5)'); g.fillStyle = vg; g.fillRect(ox, oy, mw, mh);
    g.strokeStyle = gold(g, ox, oy, ox + mw, oy + mh); g.lineWidth = 2; g.strokeRect(ox - 4, oy - 4, mw + 8, mh + 8); g.strokeStyle = 'rgba(226,182,90,.5)'; g.lineWidth = 0.8; g.strokeRect(ox - 0.5, oy - 0.5, mw + 1, mh + 1);
    for (const [cx, cy] of [[ox - 4, oy - 4], [ox + mw + 4, oy - 4], [ox - 4, oy + mh + 4], [ox + mw + 4, oy + mh + 4]]) { g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.fillStyle = gold(g, -5, -5, 5, 5); g.fillRect(-4.5, -4.5, 9, 9); g.strokeStyle = '#3a2408'; g.lineWidth = 1; g.strokeRect(-4.5, -4.5, 9, 9); g.restore(); }
    // 라벨은 표시 · 나침반 · 축척을 피해 오른쪽 → 왼쪽 → 위 → 아래 순으로 빈 곳에 (못 놓으면 생략, 손가락을 올리면 이름이 뜸)
    const boxes = [], free = (b) => b.x >= ox + 3 && b.y >= oy + 3 && b.x + b.w <= ox + mw - 3 && b.y + b.h <= oy + mh - 3 && !boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y);
    const place = (p, w, h, r) => { for (const [dx, dy] of [[r + 5, -h / 2], [-r - 5 - w, -h / 2], [-w / 2, -r - 4 - h], [-w / 2, r + 4]]) { const b = { x: p[0] + dx, y: p[1] + dy, w, h }; if (free(b)) { boxes.push(b); return b; } } return null; };
    const rose = [ox + mw - 30, oy + 36], S2 = spots.map((q) => ({ q, p: at(q.x, q.z) })), E2 = extras.map((q) => ({ q, p: at(q.x, q.z) })), H2 = halls.map((q) => ({ q, p: at(q.door[0], q.door[1]) })), mp = at(me.x, me.z);
    boxes.push({ x: rose[0] - 26, y: rose[1] - 32, w: 52, h: 58 }, { x: ox + 8, y: oy + mh - 30, w: 120, h: 26 }, { x: mp[0] - 11, y: mp[1] - 11, w: 22, h: 22 });
    for (const { p } of S2) boxes.push({ x: p[0] - 6, y: p[1] - 6, w: 12, h: 12 });
    for (const { p } of E2) boxes.push({ x: p[0] - 11, y: p[1] - 11, w: 22, h: 22 });
    for (const { p } of H2) boxes.push({ x: p[0] - 12, y: p[1] - 12, w: 24, h: 24 });
    hot = [];
    for (const { q, p } of S2) { dot(g, p[0], p[1], 4.4, hov === q); hot.push({ x: p[0], y: p[1], r: 12, ref: q, item: { type: 'spot', ...q } }); }
    for (const { q, p } of E2) { badge(g, p[0], p[1], 9.5, q.icon, hov === q); hot.push({ x: p[0], y: p[1], r: 14, ref: q, item: { type: 'extra', ...q } }); }
    for (const { q, p } of H2) { medal(g, p[0], p[1], 11, hov === q); hot.push({ x: p[0], y: p[1], r: 15, ref: q, item: { type: 'hall', ...q } }); }
    g.textBaseline = 'middle';
    for (const { q, p } of H2) { g.font = `700 12px ${SERIF}`; const t = q.ko, w = g.measureText(t).width + 16, b = place(p, w, 21, 12); if (!b) continue;
      g.fillStyle = 'rgba(14,20,44,.88)'; g.strokeStyle = 'rgba(226,182,90,.85)'; g.lineWidth = 1; g.beginPath(); g.roundRect ? g.roundRect(b.x, b.y, b.w, b.h, 10.5) : g.rect(b.x, b.y, b.w, b.h); g.fill(); g.stroke();
      g.fillStyle = '#f6dc94'; g.textAlign = 'center'; g.fillText(t, b.x + b.w / 2, b.y + b.h / 2 + 0.5); }
    for (const { q, p } of S2) { g.font = '600 11px system-ui,sans-serif'; const k = clean(q.label), t0 = k.length > 20 ? k.slice(0, 19) + '…' : k, tr = window.__pswTx ? window.__pswTx(k) : k; let t = tr !== k ? tr : t0; while (t !== t0 && t.length > 2 && g.measureText(t).width > 170) t = t.slice(0, -2) + '…'; /* 번역은 자르기 전에 (2026-12-22) */ if (!t || halls.some((h) => h.ko === t0 && Math.hypot(h.door[0] - q.x, h.door[1] - q.z) < 40)) continue; /* 같은 이름 추모관 메달이 옆에 있으면 생략 */ const w = g.measureText(t).width + 4, b = place(p, w, 15, 5); if (!b) continue;
      g.textAlign = 'left'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,10,24,.88)'; g.lineWidth = 3.2; g.strokeText(t, b.x + 2, b.y + 8); g.fillStyle = '#e6eeff'; g.fillText(t, b.x + 2, b.y + 8); }
    meMark(g, mp[0], mp[1], me.yaw, 10, 38);
    { g.save(); g.translate(rose[0], rose[1]); const r = 17; // 나침반 장미
      g.fillStyle = 'rgba(10,14,30,.6)'; g.beginPath(); g.arc(0, 0, r * 1.2, 0, 7); g.fill(); g.strokeStyle = gold(g, -r, -r, r, r); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r * 1.2, 0, 7); g.stroke();
      for (let k = 0; k < 8; k++) { const L = k % 2 ? r * 0.58 : r, wd = k % 2 ? r * 0.13 : r * 0.2; g.save(); g.rotate((k * Math.PI) / 4); g.fillStyle = k ? '#f3d68a' : '#ffe6a8'; g.beginPath(); g.moveTo(0, -L); g.lineTo(wd, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.fillStyle = '#9c6b1e'; g.beginPath(); g.moveTo(0, -L); g.lineTo(-wd, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle = '#ffd27a'; g.font = `800 11px ${SERIF}`; g.textAlign = 'center'; g.fillText('N', 0, -r * 1.2 - 7); g.restore(); }
    { const want = 90 / s, nice = [5, 10, 20, 25, 50, 100, 200, 250, 500].find((m) => m >= want * 0.6) || 500, L = nice * s, bx = ox + 14, by = oy + mh - 14; // 축척
      g.strokeStyle = '#f3d68a'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by - 4); g.lineTo(bx, by); g.lineTo(bx + L, by); g.lineTo(bx + L, by - 4); g.stroke();
      g.font = '600 10.5px system-ui,sans-serif'; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(6,10,24,.85)'; g.strokeText(`${nice} m`, bx + L + 6, by - 2); g.fillStyle = '#f3d68a'; g.fillText(`${nice} m`, bx + L + 6, by - 2); }
    bigT = performance.now();
  }
  const near = (x, y, touch) => { let best = null, bd = 1e9; for (const h of hot) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r * (touch ? 1.6 : 1.15) && d < bd) { bd = d; best = h; } } return best; };
  function tipAt(h) {
    if (!h) { tip.hidden = true; return; }
    const it = h.item; tip.innerHTML = it.type === 'hall' ? `<b>${esc(it.ko)} 기억의 정원</b><small>등불 정원 · 누르면 그 앞으로</small>` : it.type === 'extra' ? `<b>${esc(`${it.icon || ''} ${clean(it.label)}`.trim())}</b><small>체험 지점 · 누르면 그 앞으로</small>` : `<b>${esc(clean(it.label))}</b><small>누르면 그 앞으로</small>`;
    tip.style.left = `${h.x}px`; tip.style.top = `${h.y}px`; tip.hidden = false;
  }
  let dead = false;
  async function ensureAir(maxAge) {
    if (!aerial || airBusy || airTries >= 4 || el.hidden) return;
    if (air && performance.now() - airAt < maxAge) return;
    airBusy = true; airTries++;
    try { air = await snapAerial(aerial, { x0: x0 - VR, x1: x1 + VR, z0: z0 - VR, z1: z1 + VR }, () => !dead); /* 둥근 지도가 가장자리에서도 비지 않게 반지름만큼 넓게 */ airAt = performance.now(); if (again) { again = false; later(20000, 15000); } } catch (e) { console.warn('[minimap] aerial', e); } // 첫 장 20초 뒤 한 번 더 (늦게 오는 모델)
    airBusy = false; if (dead) return; drawMini(); if (!ov.hidden) drawBig();
  }
  const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
  function open() {
    if (!ov.hidden) return; ov.hidden = false;
    const mh = Math.min(innerHeight * (innerWidth <= 760 ? 0.52 : 0.6), 640); box.style.width = `min(96vw, ${Math.round(Math.max(460, Math.min(900, (mh * BW) / BH + 68)))}px)`; // 지도 비율에 맞춘 창 너비
    document.addEventListener('keydown', onKey, true); ensureAir(60000); hov = null; drawBig(); ov.querySelector('.psw-map-x').focus({ preventScroll: true }); }
  function close() { if (ov.hidden) return; ov.hidden = true; hov = null; tip.hidden = true; document.removeEventListener('keydown', onKey, true); }
  const go = (item) => { close(); onGo(item); };
  el.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); } });
  ov.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === ov || e.target.closest('.psw-map-x')) return close();
    const b = e.target.closest('.psw-map-l button'); if (b) { const h = halls.find((q) => String(q.k) === b.dataset.k); if (h) go({ type: 'hall', ...h }); return; }
    if (e.target === bcv) { const r = bcv.getBoundingClientRect(), h = near(e.clientX - r.left, e.clientY - r.top, true); if (h) go(h.item); }
  });
  bcv.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = bcv.getBoundingClientRect(), h = near(e.clientX - r.left, e.clientY - r.top, false); const ref = h ? h.ref : null; if (ref !== hov) { hov = ref; drawBig(); } tipAt(h); bcv.style.cursor = h ? 'pointer' : 'default'; });
  bcv.addEventListener('pointerleave', () => { if (hov) { hov = null; drawBig(); } tipAt(null); });
  for (const t of [el, ov]) for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'wheel', 'dblclick']) t.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  const onResize = () => { drawMini(); if (!ov.hidden) drawBig(); };
  window.addEventListener('resize', onResize);
  let timer = 0;
  const api = {
    el,
    update(px, pz, yaw) {
      me = { x: px, z: pz, yaw }; const t = performance.now();
      if (t - drawn.t > 90 && (Math.hypot(px - drawn.x, pz - drawn.z) > 0.15 || Math.abs(yaw - drawn.yaw) > 0.03 || t - drawn.t > 2000)) drawMini();
      if (!ov.hidden && t - bigT > 250) drawBig();
    },
    show(on) {
      if (el.hidden === !on) return; el.hidden = !on;
      if (!on) { close(); return; }
      drawMini();
      if (aerial && !air && !pend) later(3500, 0); // 장면이 자리 잡은 뒤 위에서 한 장
    },
    dispose() { dead = true; clearInterval(timer); clearTimeout(pend); close(); window.removeEventListener('resize', onResize); el.remove(); ov.remove(); air = null; },
  };
  if (isOn && getMe) timer = setInterval(() => { let on = false; try { on = !!isOn(); } catch { on = false; } api.show(on); if (on) { const m = getMe(); api.update(m.x, m.z, m.yaw); } }, 200);
  return api;
}
