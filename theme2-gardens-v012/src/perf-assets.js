// 성능 2단계: 압축 자산 바꿔치기 (2026-12-14)
// - 테마5·6 3D 모델(.glb): Draco 압축본(.dr.glb · 형상 Draco + 텍스처 WebP, 모양·텍스처 크기 같음)이 있으면 그것을 받음
// - 큰 jpg/png 텍스처: 같은 자리에 .webp가 있으면 그것을 받음 (주소 뒤 ?v= 는 그대로 붙임)
// - 휴대폰(손가락 터치 + 짧은 변 900px 이하): 2048px보다 큰 사진은 2048px 축소본(-pm.webp)을 받음. 하늘 사진이 작아지면 하늘 큐브맵·환경맵도 같이 작아져 GPU 메모리가 크게 줆 (?pm=1 강제, ?pm=0 끔)
// - 압축본을 못 받거나 못 풀면 원본으로 다시 시도. ?pa=0 이면 끔(비교용)
// - three 기본 로더(GLTFLoader·ImageLoader·ImageBitmapLoader)에 걸어서, 테마 코드는 손대지 않음
// - WEBP 값은 원본 jpg/png의 md5 앞 8자리. 원본을 바꾸면 webp도 다시 만들어야 함 (버그 검사에서 대조)
import { ImageLoader, ImageBitmapLoader } from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from '../vendor/jsm/loaders/DRACOLoader.js';

export const DR_GLB = new Set(["assets/theme5/art/armillary","assets/theme5/art/bells","assets/theme5/art/bronzetree","assets/theme5/art/bwvase","assets/theme5/art/celadon","assets/theme5/art/chariot","assets/theme5/art/cloisonne","assets/theme5/art/crown","assets/theme5/art/ding","assets/theme5/art/flyhorse","assets/theme5/art/goldmask","assets/theme5/art/guqin","assets/theme5/art/ivoryball","assets/theme5/art/jadecab","assets/theme5/art/jadedragon","assets/theme5/art/jadesuit","assets/theme5/art/lamp","assets/theme5/art/mask","assets/theme5/art/sancaihorse","assets/theme5/art/seal","assets/theme5/art/seismo","assets/theme5/art/sinan","assets/theme5/art/sword","assets/theme5/art/throne","assets/theme5/art/zun","assets/theme5/deco-v1","assets/theme5/dragonhead","assets/theme5/dragonpillar","assets/theme5/terracotta-real","assets/theme5/terracotta-tripo","assets/theme5/veg-v1","assets/theme5/veg-v2","assets/theme6/art/bizen","assets/theme6/art/dotaku","assets/theme6/art/haniwa","assets/theme6/art/imari","assets/theme6/art/inro","assets/theme6/art/jomon","assets/theme6/art/kabuto","assets/theme6/art/kakiemon","assets/theme6/art/katana","assets/theme6/art/makie","assets/theme6/art/noh","assets/theme6/art/raku","assets/theme6/art/shamisen","assets/theme6/art/taiko","assets/theme6/art/teaset","assets/theme6/art/tetsubin","assets/theme6/art/woodblock","assets/theme6/art/yoroi","assets/theme6/buddha","assets/theme6/deer","assets/theme6/deerlie","assets/theme6/jokoro","assets/theme6/kitsune","assets/theme6/nakamisea","assets/theme6/nakamiseb","assets/theme6/pavdesk","assets/theme6/pavshop","assets/theme6/sakura","assets/theme6/shidare","assets/theme6/torou"]);
export const WEBP = {"assets/bark-tile":"20470d76","assets/theme2/elevator-theme3":"d7e2ff1d","assets/theme2/sun-v2":"9e7808f8","assets/theme3/elevator-palace":"e0974ad5","assets/theme3/loading-hall-wide":"a0383f6a","assets/theme3/tex/art-k02":"55081e38","assets/theme3/tex/art-k04":"8b9f8dc8","assets/theme3/tex/art-k05":"f6670a27","assets/theme3/tex/art-k06":"4ab5ba55","assets/theme3/tex/art-k12":"4d655916","assets/theme3/tex/art-k16":"e4325e40","assets/theme3/tex/art-k18":"b2f5adbc","assets/theme3/tex/art-k22":"2c5487a1","assets/theme3/tex/ceiling-cheonsang":"37e8ee05","assets/theme3/tex/hanbok-pet-1":"4c4bf129","assets/theme3/tex/hanbok-pet-2":"fd64bbed","assets/theme3/tex/hanbok-pet-3":"5b5a0358","assets/theme3/tex/hanbok-pet-4":"afa91c2b","assets/theme3/tex/hanbok-pet-5":"cf75c2ab","assets/theme3/tex/hanbok-pet-6":"86dee599","assets/theme3/tex/hanbok-pet-7":"79832416","assets/theme3/tex/hanbok-pet-8":"a9408eb3","assets/theme3/tex/hanbok-pet-9":"69786d4c","assets/theme3/tex/hanbok-walk":"941e1bcc","assets/theme3/tex/jd-top-rough":"8a06f6e3","assets/theme3/tex/jd-wall-rough":"4d014376","assets/theme3/tex/lattice-hunmin":"84c769e7","assets/theme3/tex/mural-cheonsang-e":"1baa1dfa","assets/theme3/tex/mural-cheonsang-w":"c47268dd","assets/theme3/tex/onggi-color":"dc54a6cd","assets/theme3/tex/onggi-normal":"e36d1b44","assets/theme3/tex/paving-rough":"a085847f","assets/theme3/tex/ridge-sat-v2-m":"e1864618","assets/theme3/tex/ridge-sat-v2":"faf041c3","assets/theme3/tex/sky-pano":"23b8b6d0","assets/theme3/tex/waternormals":"4418dde3","assets/theme4/art/p01":"35c5b46b","assets/theme4/art/p02":"fa89c0ac","assets/theme4/art/p03":"dc041fc2","assets/theme4/art/p04":"4a143aa1","assets/theme4/art/p05":"2146e254","assets/theme4/art/p06":"84e91120","assets/theme4/art/p07":"e996d9ed","assets/theme4/art/p08":"49a51ab8","assets/theme4/art/p09":"87b7926c","assets/theme4/art/p10":"1a3b2558","assets/theme4/art/p11":"e4f20802","assets/theme4/art/p12":"20c925ca","assets/theme4/art/p13":"7d59b3e8","assets/theme4/art/p14":"43895299","assets/theme4/art/p15":"8b71cefb","assets/theme4/art/p16":"b875acd4","assets/theme4/art/p17":"017cadbc","assets/theme4/art/p18":"e952808c","assets/theme4/art/pb-stone-d":"9ffe828b","assets/theme4/art/sg1":"872898f3","assets/theme4/art/sg2":"d9dc267f","assets/theme4/art/sg3":"548afb3a","assets/theme4/art/sg4":"13706e13","assets/theme4/art/wh-floor-d":"72fe1201","assets/theme4/art/wh-silk-d":"1692061d","assets/theme4/elevator-usa":"61babcfc","assets/theme4/loading-usa-wide":"a5b2710b","assets/theme4/promo/a28":"7dd5f9f7","assets/theme4/promo/a37":"5e26e0ac","assets/theme4/promo/a39":"8be5e04d","assets/theme4/promo/a53":"46850abd","assets/theme4/promo/g2":"ad866085","assets/theme4/promo/g5":"55537acb","assets/theme4/sky/usa-sky-2k":"819f7a49","assets/theme4/sky/usa-sky-4k":"c6052473","assets/theme4/sky/usa-sky-pole":"af440a80","assets/theme5/elevator-china":"65939370","assets/theme5/moon-lroc-1k":"da8274ac","assets/theme5/night-sky-2k":"da159ebb","assets/theme5/night-sky-4k":"ed4eb805","assets/theme5/night-sky-pole":"41028d31","assets/theme6/loading-japan-wide":"1ba0724c","assets/theme7/loading-singapore-wide":"423e497e","assets/theme8/loading-india-wide":"1bf9e40b"};
export const PM = {"assets/theme3/tex/sky-pano":"23b8b6d0","assets/theme3/tex/ceiling-cheonsang":"37e8ee05","assets/theme3/tex/ridge-sat-v2":"faf041c3","assets/theme3/tex/mural-cheonsang-e":"1baa1dfa","assets/theme3/tex/mural-cheonsang-w":"c47268dd","assets/theme4/sky/usa-sky-4k":"c6052473","assets/theme5/night-sky-4k":"ed4eb805"};
const PHONE = (() => { try { const q = new URLSearchParams(location.search).get('pm'); if (q === '1') return true; if (q === '0') return false; return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 900; } catch { return false; } })();
const OFF = (() => { try { return new URLSearchParams(location.search).get('pa') === '0'; } catch { return false; } })();
const RX = /^(.*?)(assets\/[^?#]+?)\.(glb|jpe?g|png)([?#].*)?$/i;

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
globalThis.__perfAssets = { perfUrl, dr: DR_GLB.size, webp: Object.keys(WEBP).length, pm: Object.keys(PM).length, phone: PHONE, off: OFF };
