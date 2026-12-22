// 성능 2단계: 압축 자산 바꿔치기 (2026-12-14)
// - 테마5·6 3D 모델(.glb): Draco 압축본(.dr.glb · 형상 Draco + 텍스처 WebP, 모양·텍스처 크기 같음)이 있으면 그것을 받음
// - 큰 jpg/png 텍스처: 같은 자리에 .webp가 있으면 그것을 받음 (주소 뒤 ?v= 는 그대로 붙임)
// - 휴대폰(손가락 터치 + 짧은 변 900px 이하): 2048px보다 큰 사진은 2048px 축소본(-pm.webp)을 받음. 하늘 사진이 작아지면 하늘 큐브맵·환경맵도 같이 작아져 GPU 메모리가 크게 줆 (?pm=1 강제, ?pm=0 끔)
// - 압축본을 못 받거나 못 풀면 원본으로 다시 시도. ?pa=0 이면 끔(비교용)
// - three 기본 로더(GLTFLoader·ImageLoader·ImageBitmapLoader)에 걸어서, 테마 코드는 손대지 않음
// - WEBP 값은 원본 jpg/png의 md5 앞 8자리. 원본을 바꾸면 webp도 다시 만들어야 함 (버그 검사에서 대조)
// - 휴대폰(2026-12-22): three 에 최대 텍스처 크기를 1024 로 알려, 그보다 큰 그림(사진·모델 안 그림·캔버스)과 그림자 지도를 올릴 때 1024 로 줄이게 함 (폰 GPU 메모리 ↓, 렌더 타깃은 그대로). ?pm=0 · ?pa=0 이면 끔
//   하늘 파노라마(주소에 sky·pano)는 화면에 크게 늘어나 보여서 줄이지 않음 (별이 흐려지지 않게)
// - 같은 테마(같은 LoadingManager)에서 같은 그림 주소를 TextureLoader 로 또 부르면 그림 데이터를 같이 써서, 설정이 같으면 GPU 텍스처를 하나만 올림 (화질 그대로, PC·폰 모두). ?pa=0 이면 끔
// - 하늘 파노라마를 배경 큐브로 바꿀 때(scene.background) 면마다 만들던 깊이 버퍼 6장을 만들지 않음 (상자 하나만 그려서 쓰지 않음). ?pa=0 이면 끔
// - 휴대폰: 하늘 사진에서 만드는 환경맵(PMREM) 큐브를 256 으로 (fromScene 기본과 같은 크기). ?pm=0 · ?pa=0 이면 끔
// - 테마 whenReady 의 compileAsync 가 렌더 타깃용 셰이더(물 반사·미니맵·후처리·큐브 카메라)도 같이 병렬로 컴파일 (PC·폰, 2026-12-22). ?pa=0 이면 끔
// - 그림자 지도용 공유 깊이 재질에 앞 물체 그림이 남아, 테마를 나가며 지운 그림이 다음 테마에서 다시 올라가 GPU 에 남던 것을 막음 (PC·폰, 2026-12-22). ?pa=0 이면 끔
import { ImageLoader, ImageBitmapLoader, TextureLoader, Texture, DataTexture, Object3D, DefaultLoadingManager, WebGLCubeRenderTarget, PMREMGenerator, WebGLRenderer, WebGLRenderTarget } from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from '../vendor/jsm/loaders/DRACOLoader.js';

export const DR_GLB = new Set(["assets/theme5/art/armillary","assets/theme5/art/bells","assets/theme5/art/bronzetree","assets/theme5/art/bwvase","assets/theme5/art/celadon","assets/theme5/art/chariot","assets/theme5/art/cloisonne","assets/theme5/art/crown","assets/theme5/art/ding","assets/theme5/art/flyhorse","assets/theme5/art/goldmask","assets/theme5/art/guqin","assets/theme5/art/ivoryball","assets/theme5/art/jadecab","assets/theme5/art/jadedragon","assets/theme5/art/jadesuit","assets/theme5/art/lamp","assets/theme5/art/mask","assets/theme5/art/sancaihorse","assets/theme5/art/seal","assets/theme5/art/seismo","assets/theme5/art/sinan","assets/theme5/art/sword","assets/theme5/art/throne","assets/theme5/art/zun","assets/theme5/deco-v1","assets/theme5/dragonhead","assets/theme5/dragonpillar","assets/theme5/terracotta-real","assets/theme5/terracotta-tripo","assets/theme5/veg-v1","assets/theme5/veg-v2","assets/theme6/art/bizen","assets/theme6/art/dotaku","assets/theme6/art/haniwa","assets/theme6/art/imari","assets/theme6/art/inro","assets/theme6/art/jomon","assets/theme6/art/kabuto","assets/theme6/art/kakiemon","assets/theme6/art/katana","assets/theme6/art/makie","assets/theme6/art/noh","assets/theme6/art/raku","assets/theme6/art/shamisen","assets/theme6/art/taiko","assets/theme6/art/teaset","assets/theme6/art/tetsubin","assets/theme6/art/woodblock","assets/theme6/art/yoroi","assets/theme6/buddha","assets/theme6/deer","assets/theme6/deerlie","assets/theme6/jokoro","assets/theme6/kitsune","assets/theme6/nakamisea","assets/theme6/nakamiseb","assets/theme6/pavdesk","assets/theme6/pavshop","assets/theme6/sakura","assets/theme6/shidare","assets/theme6/torou"]);
export const WEBP = {"assets/bark-tile":"20470d76","assets/theme2/elevator-theme3":"d7e2ff1d","assets/theme2/sun-v2":"9e7808f8","assets/theme3/elevator-palace":"e0974ad5","assets/theme3/loading-hall-wide":"a0383f6a","assets/theme3/tex/art-k02":"55081e38","assets/theme3/tex/art-k04":"8b9f8dc8","assets/theme3/tex/art-k05":"f6670a27","assets/theme3/tex/art-k06":"4ab5ba55","assets/theme3/tex/art-k12":"4d655916","assets/theme3/tex/art-k16":"e4325e40","assets/theme3/tex/art-k18":"b2f5adbc","assets/theme3/tex/art-k22":"2c5487a1","assets/theme3/tex/ceiling-cheonsang":"37e8ee05","assets/theme3/tex/hanbok-pet-1":"4c4bf129","assets/theme3/tex/hanbok-pet-2":"fd64bbed","assets/theme3/tex/hanbok-pet-3":"5b5a0358","assets/theme3/tex/hanbok-pet-4":"afa91c2b","assets/theme3/tex/hanbok-pet-5":"cf75c2ab","assets/theme3/tex/hanbok-pet-6":"86dee599","assets/theme3/tex/hanbok-pet-7":"79832416","assets/theme3/tex/hanbok-pet-8":"a9408eb3","assets/theme3/tex/hanbok-pet-9":"69786d4c","assets/theme3/tex/hanbok-walk":"941e1bcc","assets/theme3/tex/jd-top-rough":"8a06f6e3","assets/theme3/tex/jd-wall-rough":"4d014376","assets/theme3/tex/lattice-hunmin":"84c769e7","assets/theme3/tex/mural-cheonsang-e":"1baa1dfa","assets/theme3/tex/mural-cheonsang-w":"c47268dd","assets/theme3/tex/onggi-color":"dc54a6cd","assets/theme3/tex/onggi-normal":"e36d1b44","assets/theme3/tex/paving-rough":"a085847f","assets/theme3/tex/ridge-sat-v2-m":"e1864618","assets/theme3/tex/ridge-sat-v2":"faf041c3","assets/theme3/tex/sky-pano":"23b8b6d0","assets/theme3/tex/waternormals":"4418dde3","assets/theme4/art/p01":"35c5b46b","assets/theme4/art/p02":"fa89c0ac","assets/theme4/art/p03":"dc041fc2","assets/theme4/art/p04":"4a143aa1","assets/theme4/art/p05":"2146e254","assets/theme4/art/p06":"84e91120","assets/theme4/art/p07":"e996d9ed","assets/theme4/art/p08":"49a51ab8","assets/theme4/art/p09":"87b7926c","assets/theme4/art/p10":"1a3b2558","assets/theme4/art/p11":"e4f20802","assets/theme4/art/p12":"20c925ca","assets/theme4/art/p13":"7d59b3e8","assets/theme4/art/p14":"43895299","assets/theme4/art/p15":"8b71cefb","assets/theme4/art/p16":"b875acd4","assets/theme4/art/p17":"017cadbc","assets/theme4/art/p18":"e952808c","assets/theme4/art/pb-stone-d":"9ffe828b","assets/theme4/art/sg1":"872898f3","assets/theme4/art/sg2":"d9dc267f","assets/theme4/art/sg3":"548afb3a","assets/theme4/art/sg4":"13706e13","assets/theme4/art/wh-floor-d":"72fe1201","assets/theme4/art/wh-silk-d":"1692061d","assets/theme4/elevator-usa":"61babcfc","assets/theme4/loading-usa-wide":"a5b2710b","assets/theme4/promo/a28":"7dd5f9f7","assets/theme4/promo/a37":"5e26e0ac","assets/theme4/promo/a39":"8be5e04d","assets/theme4/promo/a53":"46850abd","assets/theme4/promo/g2":"ad866085","assets/theme4/promo/g5":"55537acb","assets/theme4/sky/usa-sky-2k":"819f7a49","assets/theme4/sky/usa-sky-4k":"c6052473","assets/theme4/sky/usa-sky-pole":"af440a80","assets/theme5/elevator-china":"65939370","assets/theme5/moon-lroc-1k":"da8274ac","assets/theme5/night-sky-2k":"da159ebb","assets/theme5/night-sky-4k":"ed4eb805","assets/theme5/night-sky-pole":"41028d31","assets/theme6/loading-japan-wide":"1ba0724c","assets/theme7/loading-singapore-wide":"423e497e","assets/theme8/loading-india-wide":"1bf9e40b"};
export const PM = {"assets/theme3/tex/sky-pano":"23b8b6d0","assets/theme3/tex/ceiling-cheonsang":"37e8ee05","assets/theme3/tex/ridge-sat-v2":"faf041c3","assets/theme3/tex/mural-cheonsang-e":"1baa1dfa","assets/theme3/tex/mural-cheonsang-w":"c47268dd","assets/theme4/sky/usa-sky-4k":"c6052473","assets/theme5/night-sky-4k":"ed4eb805"};
const PHONE = (() => { try { const q = new URLSearchParams(location.search).get('pm'); if (q === '1') return true; if (q === '0') return false; return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 900; } catch { return false; } })();
const OFF = (() => { try { return new URLSearchParams(location.search).get('pa') === '0'; } catch { return false; } })();
const RX = /^(.*?)(assets\/[^?#]+?)\.(glb|jpe?g|png)([?#].*)?$/i;
export const PHONE_MAX_TEX = 1024;
if (PHONE && !OFF) {
  for (const P of [globalThis.WebGL2RenderingContext?.prototype, globalThis.WebGLRenderingContext?.prototype]) {
    if (!P || P.getParameter.__perfCap) continue;
    const get = P.getParameter;
    P.getParameter = function (p) { const v = get.call(this, p); return p === 0x0d33 && v > PHONE_MAX_TEX ? PHONE_MAX_TEX : v; }; // 0x0d33 = MAX_TEXTURE_SIZE (three 에만 작게 알림, 실제 GPU 한도는 그대로)
    P.getParameter.__perfCap = true;
  }
  // 일부러 줄인 것이라 three 의 '줄였음 · 데이터 텍스처가 큼' 경고는 남기지 않음 (데이터 텍스처는 줄지 않고 그대로 올라감)
  const warn = console.warn, quiet = /^THREE\.WebGLRenderer: (Texture has been resized|Image in DataTexture is too big)/;
  console.warn = function (m, ...a) { if (typeof m === 'string' && quiet.test(m)) return; return warn.call(this, m, ...a); };
}
// 하늘 파노라마는 폰에서도 원래 크기로 둠. three 는 이미지·캔버스·ImageBitmap 만 줄이므로 OffscreenCanvas(CPU 쪽)로 옮겨 그대로 올리게 함. 못 하면 줄어든 채 올라감
const SKY = /(sky|pano)[^/?#]*\.(jpe?g|png|webp)([?#]|$)/i;
function keepFull(img) {
  try {
    const w = img?.naturalWidth || img?.width || 0, h = img?.naturalHeight || img?.height || 0;
    if (Math.max(w, h) <= PHONE_MAX_TEX || typeof OffscreenCanvas !== 'function') return img;
    const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return img;
    g.drawImage(img, 0, 0); return c;
  } catch { return img; }
}

export function perfUrl(url) {
  if (OFF || typeof url !== 'string' || /^(blob|data):/.test(url)) return url;
  const m = url.match(RX); if (!m) return url;
  const ext = m[3].toLowerCase();
  if (ext === 'glb') return DR_GLB.has(m[2]) ? m[1] + m[2] + '.dr.glb' + (m[4] || '') : url;
  if (PHONE && Object.prototype.hasOwnProperty.call(PM, m[2])) return m[1] + m[2] + '-pm.webp' + (m[4] || '');
  return Object.prototype.hasOwnProperty.call(WEBP, m[2]) ? m[1] + m[2] + '.webp' + (m[4] || '') : url;
}

let draco = null;
function dracoLoader() {
  if (!draco) { draco = new DRACOLoader(); draco.setDecoderPath(new URL('../vendor/jsm/libs/draco/gltf/', import.meta.url).href); draco.setDecoderConfig({ type: 'wasm' }); draco.setWorkerLimit(2); }
  return draco;
}

// 로더 path를 붙인 전체 주소로 바꿔치기 대상인지 보고, 대상이면 path를 비운 채 바꾼 주소로 부름
function swapLoad(proto, prep) {
  const orig = proto.load;
  if (orig.__perfSwap) return;
  const load = function (url, onLoad, onProgress, onError) {
    if (OFF || typeof url !== 'string') return orig.call(this, url, onLoad, onProgress, onError);
    if (PHONE && typeof onLoad === 'function' && SKY.test(url)) { const f = onLoad; onLoad = (img) => f(keepFull(img)); }
    const base = typeof this.path === 'string' ? this.path : '';
    const full = /^([a-z]+:|\/)/i.test(url) ? url : base + url;
    const alt = perfUrl(full);
    if (alt === full) return orig.call(this, url, onLoad, onProgress, onError);
    if (prep) prep(this);
    const run = (u, err) => { const keep = this.path; this.path = ''; try { return orig.call(this, u, onLoad, onProgress, err); } finally { this.path = keep; } };
    return run(alt, (e) => { console.warn('[perf] 압축본 실패 → 원본으로 다시 시도', alt, e); run(full, onError); });
  };
  load.__perfSwap = true; proto.load = load;
}

swapLoad(GLTFLoader.prototype, (ld) => { if (!ld.dracoLoader) ld.setDRACOLoader(dracoLoader()); });
swapLoad(ImageLoader.prototype);
swapLoad(ImageBitmapLoader.prototype);

// 같은 테마 안 중복 그림 하나로: 바닥·벽·물결 그림을 테마마다 2~3번 따로 불러 GPU 에 같은 그림이 여러 장 올라가던 것(폰 측정 테마당 약 30~40MB)
// three 는 Source(그림 데이터)와 설정(감기·거르기·색공간 등)이 같으면 GPU 텍스처를 하나만 씀. 설정이 다르면 예전처럼 따로 올라감
// LoadingManager 별로만 나눠 쓰고 기본 LoadingManager(여러 곳이 같이 씀)는 빼서, 한 테마의 '텍스처 줄이기'가 다른 테마로 옮지 않게 함
const SHARE = new WeakMap(); // LoadingManager → Map(주소 → { ref: WeakRef<처음 Texture>, wait: 받는 중이면 기다리는 것들 · 끝나면 null })
function shareLoad(proto) {
  const orig = proto.load;
  if (orig.__perfShare || typeof WeakRef !== 'function') return;
  const load = function (url, onLoad, onProgress, onError) {
    const mgr = this.manager;
    if (OFF || typeof url !== 'string' || /^(blob|data):/.test(url) || !mgr || mgr === DefaultLoadingManager) return orig.call(this, url, onLoad, onProgress, onError);
    let byUrl = SHARE.get(mgr); if (!byUrl) SHARE.set(mgr, (byUrl = new Map()));
    const key = (typeof this.path === 'string' ? this.path : '') + url, hit = byUrl.get(key), first = hit?.ref.deref();
    if (!first) {
      const ent = { ref: null, wait: [] };
      const fin = (ok, e) => { const w = ent.wait || []; ent.wait = null; if (!ok && byUrl.get(key) === ent) byUrl.delete(key); for (const f of w) f(ok, e); };
      const tx = orig.call(this, url, (t) => { try { onLoad?.(t); } finally { fin(true); } }, onProgress, (e) => { try { onError?.(e); } finally { fin(false, e); } });
      ent.ref = new WeakRef(tx); byUrl.set(key, ent);
      return tx;
    }
    const tx = new Texture(); tx.source = first.source; // 처음 것과 같은 그림 데이터
    mgr.itemStart(key); // 테마 로딩 세기(다 받았는지)는 예전과 같게
    const done = (ok, e) => { try { if (ok) { tx.version++; onLoad?.(tx); } else onError?.(e); } finally { if (!ok) mgr.itemError(key); mgr.itemEnd(key); } }; // version 만 올려 같은 그림을 다시 올리지 않음
    if (hit.wait) hit.wait.push(done); else setTimeout(() => done(true), 0);
    return tx;
  };
  load.__perfShare = true; proto.load = load;
}
shareLoad(TextureLoader.prototype);

// 하늘 파노라마 → 배경 큐브 바꾸기(three 안 WebGLCubeMaps)는 상자 하나만 그려 깊이가 필요 없는데 면마다 깊이 버퍼를 만듦
// (등대 서고·궁궐 배경: 큐브 1024 면 약 24MB, 궁궐 PC 큐브 2048 면 약 96MB). 반사용 CubeCamera(싱가포르·인도)는 이 함수를 안 써서 그대로
const fromEq = WebGLCubeRenderTarget.prototype.fromEquirectangularTexture;
if (!OFF && typeof fromEq === 'function' && !fromEq.__perfNoDepth) {
  const f = function (renderer, texture) { this.depthBuffer = false; return fromEq.call(this, renderer, texture); };
  f.__perfNoDepth = true; WebGLCubeRenderTarget.prototype.fromEquirectangularTexture = f;
}

// 휴대폰: 하늘 파노라마로 만드는 환경맵(PMREM)은 그림 폭/4 크기 큐브라 2048 폭이면 512 → 1536×2048 반정밀 약 25MB(+만드는 동안 같은 크기 하나 더)
// 256 이면 약 6MB. fromScene 기본도 256 이라 환경맵 크기가 하나로 모여 재질 셰이더 변형도 줄어듦 (등대 서고·궁궐)
const pmSize = PMREMGenerator.prototype._setSize;
if (PHONE && !OFF && typeof pmSize === 'function' && !pmSize.__perfCap) {
  const f = function (s) { return pmSize.call(this, Math.min(s, 256)); };
  f.__perfCap = true; PMREMGenerator.prototype._setSize = f;
}
// 테마 들어갈 때 셰이더 멈춤(2026-12-22): 물 반사(Water.js)·미니맵 항공사진·후처리(궁궐 warmPost)·큐브 카메라는 렌더 타깃에 그려서 같은 재질도 셰이더가 따로 필요함(선형 출력·톤매핑 없음).
// 테마 whenReady 의 compileAsync 는 화면용만 만들어서, 렌더 타깃용을 처음 그릴 때 하나씩 동기로 컴파일함(폰 에뮬레이션에서 테마마다 7~20초 멈춤).
// compileAsync 를 부르면 렌더 타깃용도 같이 링크해 병렬로 컴파일하고 둘 다 끝나면 풀림. three 는 compileAsync 를 생성자에서 인스턴스에 다는 함수라 프로토타입 setter 로 그때 감쌈
// 기다림은 재질 대신 셰이더 프로그램으로 셈: three 원래 것은 기다리는 사이 재질이 dispose 되면 'isReady' TypeError 로 멈추고 끝나지 않음(중국 체험 물체에서 봄). 지워진 프로그램은 빼고 셈
if (!OFF && !Object.getOwnPropertyDescriptor(WebGLRenderer.prototype, 'compileAsync')) {
  Object.defineProperty(WebGLRenderer.prototype, 'compileAsync', {
    configurable: true,
    set(orig) { // three 원래 compileAsync(orig)는 쓰지 않음
      const r = this, warm = function (scene, camera, targetScene = null) {
        const rt = new WebGLRenderTarget(4, 4), prev = r.getRenderTarget();
        try { r.setRenderTarget(rt); r.compile(scene, camera, targetScene); } catch (e) { void e; } finally { r.setRenderTarget(prev); rt.dispose(); }
        r.compile(scene, camera, targetScene);
        let left = r.info.programs.filter((p) => p.isReady && !p.isReady());
        return new Promise((ok) => { const chk = () => { const live = new Set(r.info.programs); left = left.filter((p) => live.has(p) && !p.isReady()); if (left.length) setTimeout(chk, 10); else ok(scene); }; chk(); });
      };
      warm.perfSafe = true; // 테마 쪽 warmLate · warmGLTF 는 이 표시가 있을 때만 미리 컴파일 (three 원래 것은 재질 dispose 때 TypeError)
      Object.defineProperty(this, 'compileAsync', { configurable: true, writable: true, value: warm });
    },
  });
}
// 그림자 지도(2026-12-22): three 는 렌더러가 끝까지 쓰는 깊이 재질 하나를 물체마다 돌려 쓰는데, 물체 재질에 그림(map·alphaMap)이 없으면 uniform 을 그대로 둬 앞 물체 그림이 남음.
// 테마를 나가며 지운 그림이 다음 테마의 그림 없는 물체 그림자를 그릴 때 다시 올라가 GPU 에 남았음(중국→인도 1024 그림 5.3MB). 그림 없는 물체면 흰 1×1 로 바꿈(알파 1 이라 그림자 모양 그대로)
if (!OFF && typeof Object3D.prototype.onBeforeShadow === 'function' && !Object3D.prototype.onBeforeShadow.__perfScrub) {
  const orig = Object3D.prototype.onBeforeShadow, KEYS = ['map', 'alphaMap'], WHITE = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  WHITE.needsUpdate = true;
  const f = function (renderer, object, camera, shadowCamera, geometry, depthMaterial) {
    const u = depthMaterial && renderer.properties.get(depthMaterial).uniforms;
    if (u) for (const k of KEYS) if (!depthMaterial[k] && u[k]?.value && u[k].value !== WHITE) u[k].value = WHITE;
    return orig.apply(this, arguments);
  };
  f.__perfScrub = true; Object3D.prototype.onBeforeShadow = f;
}
globalThis.__perfAssets = { perfUrl, dr: DR_GLB.size, webp: Object.keys(WEBP).length, pm: Object.keys(PM).length, phone: PHONE, off: OFF, maxTex: PHONE && !OFF ? PHONE_MAX_TEX : 0, share: !OFF && typeof WeakRef === 'function' };
