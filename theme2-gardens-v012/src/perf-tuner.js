// 기기별 화질 자동 조절 (2026-12-10 · 모바일 렉 줄이기)
// - 처음 화질은 지금과 똑같이(1.0배) 시작
// - 프레임 여유가 있으면 조금씩 선명하게(최대 1.5배, 휴대폰 저사양은 1.0배), 버벅이면 조금씩 낮춤(최소 0.6~0.75배)
// - 화질을 낮춰도 프레임이 안 좋아지면(예: 아이폰 저전력 모드 30fps 고정) 다시 원래 화질로 되돌리고 더 낮추지 않음
// - 주소에 ?quality=low|mid|high 로 등급 강제, ?dpr=1.25 로 화질 고정, ?perf=1 로 왼쪽 위에 프레임·그리기 수 표시
const qs = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const mem = navigator.deviceMemory || 8;
const cores = navigator.hardwareConcurrency || 8;

export const TOUCH_DEVICE = coarse;
export const PERF_TIER = (() => {
  const q = qs.get('quality');
  if (q === 'low' || q === 'mid' || q === 'high') return q;
  if (coarse) return (mem <= 3 || cores <= 4) ? 'low' : 'mid';
  return 'high';
})();
// 휴대폰·태블릿용 경량 모델(중앙 벚나무 줄기 등)을 쓸지
export const LITE_MODELS = PERF_TIER !== 'high';

export function createPerfTuner(renderer) {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const fixed = Number(qs.get('dpr')) || 0;
  const maxR = Math.min(dpr, PERF_TIER === 'low' ? 1.0 : 1.5);
  let minR = PERF_TIER === 'high' ? 0.75 : 0.6;
  let ratio = fixed || Math.min(dpr, 1.0);
  renderer.setPixelRatio(ratio);
  const win = [];
  let warm = 0, lastChange = 0, pending = null, lastOv = 0;
  let overlay = null;
  if (qs.has('perf')) {
    overlay = document.createElement('output');
    overlay.id = 'pswPerf';
    overlay.style.cssText = 'position:fixed;left:8px;top:8px;z-index:40;background:rgba(10,14,28,.78);color:#cfe9ff;padding:6px 9px;font:11px/1.45 ui-monospace,monospace;white-space:pre;pointer-events:none;border-radius:6px';
    document.body.append(overlay);
  }
  const stats = () => {
    const s = [...win].sort((a, b) => a - b);
    return { p50: s[Math.floor(s.length * 0.5)] || 0, p90: s[Math.floor(s.length * 0.9)] || 0 };
  };
  const apply = (r, now) => {
    ratio = Math.round(r * 100) / 100;
    renderer.setPixelRatio(ratio);
    lastChange = now;
    win.length = 0;
  };
  const api = {
    get ratio() { return ratio; },
    tier: PERF_TIER,
    frame(rawMs, now) {
      if (document.hidden || !(rawMs > 0) || rawMs > 250) return;
      win.push(rawMs);
      if (win.length > 90) win.shift();
      warm++;
      if (!fixed && warm > 150 && win.length >= 60 && now - lastChange > 2500) {
        const { p50, p90 } = stats();
        if (pending && p50 > pending.p50 * 0.92) {
          // 낮췄는데 좋아지지 않음 → 화질 때문이 아님. 원래대로 되돌리고 더 낮추지 않음
          minR = pending.ratio;
          apply(pending.ratio, now);
          pending = null;
        } else {
          pending = null;
          if ((p50 > 22 || p90 > 34) && ratio > minR + 0.001) {
            pending = { ratio, p50 };
            apply(Math.max(minR, ratio - (p50 > 30 ? 0.2 : 0.1)), now);
          } else if (p90 < 18.6 && ratio < maxR - 0.001) {
            apply(Math.min(maxR, ratio + 0.1), now);
          }
        }
      }
      if (overlay && now - lastOv > 500) {
        lastOv = now;
        const { p50, p90 } = stats();
        const r = renderer.info.render;
        overlay.textContent = `fps ${p50 ? (1000 / p50).toFixed(0) : '-'} (p90 ${p90.toFixed(1)}ms)\n화질 ${ratio.toFixed(2)}x / 기기 ${dpr}x · ${PERF_TIER}${LITE_MODELS ? ' · 경량' : ''}\n그리기 ${r.calls} · 삼각형 ${(r.triangles / 1000).toFixed(0)}k`;
      }
    },
  };
  window.__pswPerf = api;
  return api;
}
