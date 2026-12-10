// 압축 3D 모델 로더 (2026-12-10 · 모바일 경량화 1단계)
// - assets/...glb 중 압축본(.mo.glb: meshopt 형상 압축 + WebP 텍스처)이 있는 것은 압축본을 받음. 모양·텍스처 크기는 원본과 같음
// - 압축본을 못 받으면 원본 .glb로 다시 시도. ?mo=0 이면 압축본을 쓰지 않음(비교용)
import { GLTFLoader as BaseGLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/jsm/libs/meshopt_decoder.module.js';

const MO_GLB = new Set(['assets/sunset/hug-statue-3d-v12','assets/sunset/memory-frame-v1','assets/sunset/pet-custom-v2','assets/sunset/pet-dog-v2','assets/sunset/pet-planet-tripo-v1','assets/sunset/photo-pet-sample-beagle-v1','assets/sunset/sunset-animal-trees-v3','assets/sunset/sunset-hill-v2','assets/sunset/sunset-path-v2','assets/sunset/walk-statue-3d-v2','assets/theme2/interiors-v4','assets/theme2/lighthouse-v36','assets/theme3/models/annex-v3','assets/theme3/models/bamboo-v3','assets/theme3/models/bed-v1','assets/theme3/models/bellPav-v3','assets/theme3/models/bridge-v2','assets/theme3/models/cherry-v4','assets/theme3/models/choga-v3','assets/theme3/models/corridor-v3','assets/theme3/models/gate-v3','assets/theme3/models/hall-v4','assets/theme3/models/hanbok-figure-v1','assets/theme3/models/hanok1-v3','assets/theme3/models/hanok2-v3','assets/theme3/models/island-v1','assets/theme3/models/jangdok-v1','assets/theme3/models/jangseung-v1','assets/theme3/models/lantern-v1','assets/theme3/models/lotus-v1','assets/theme3/models/manor-v3','assets/theme3/models/map-v3','assets/theme3/models/mtnCliff-v2','assets/theme3/models/mtnGranite-v2','assets/theme3/models/mtnHill-v1','assets/theme3/models/mtnRidge-v2','assets/theme3/models/nugak-v3','assets/theme3/models/pagoda-v1','assets/theme3/models/pavilion-v3','assets/theme3/models/persimmon-v4','assets/theme3/models/pine-far-v4','assets/theme3/models/pine-v4','assets/theme3/models/planter-v1','assets/theme3/models/rocks-v1','assets/theme3/models/shrine-v3','assets/theme3/models/storehouse-v3','assets/theme3/models/villgate-v3','assets/theme3/models/wall-v1','assets/theme3/models/well-v1','assets/theme3/models/willow-v3','assets/theme3/models/zelkova-v4','assets/theme4/models/bench-park-v1','assets/theme4/models/chandelier-v2','assets/theme4/models/lamp-park-v1','assets/theme4/models/liberty-v1','assets/theme4/models/map-v11','assets/theme4/models/pentagon-holo-v1','assets/theme4/models/taxi-v1','assets/theme4/models/tree-park-lo-v1','assets/theme4/models/tree-park-v1','assets/theme4/models/wh-armchair-v1','assets/theme4/models/wh-bust-v1','assets/theme4/models/wh-clock-v1','assets/theme4/models/wh-console-v1','assets/theme4/models/wh-sofa-v1','assets/theme4/models/wh-vase-v1']);
const MO_OFF = (() => { try { return new URLSearchParams(location.search).get('mo') === '0'; } catch { return false; } })();

export function moUrl(url) {
  if (MO_OFF || typeof url !== 'string' || /^(blob|data):/.test(url)) return url;
  const m = url.match(/^(.*?)(assets\/[^?#]+?)\.glb([?#].*)?$/);
  if (!m || !MO_GLB.has(m[2])) return url;
  return m[1] + m[2] + '.mo.glb' + (m[3] || '');
}

export class GLTFLoader extends BaseGLTFLoader {
  constructor(manager) {
    super(manager);
    this.setMeshoptDecoder(MeshoptDecoder);
  }
  load(url, onLoad, onProgress, onError) {
    const mo = moUrl(url);
    if (mo === url) return super.load(url, onLoad, onProgress, onError);
    return super.load(mo, onLoad, onProgress, (err) => {
      console.warn('[gltf] 압축본 실패 → 원본으로 다시 시도', mo, err);
      super.load(url, onLoad, onProgress, onError);
    });
  }
}
