// 벚나무 줄기 바이너리 압축판(q1) 풀기 (2026-12-26 경량화). 만들기·확인: node tools/pack-trunk.mjs (원본 .bin/.json 을 바꾸면 다시 만들 것)
// q1 = 위치 f32 그대로 · 법선 int8 · 인덱스는 앞 값과의 차이(int32)를 바이트 자리별 4줄로 묶음 → gzip 이 훨씬 잘 줄임 (PC 4.8MB → 약 2.7MB)
// 원래 배치(위치 f32 · 법선 f32 · 인덱스 u32, meta.normalOffset/indexOffset)로 돌려줌. 원본을 받았으면 그대로
export function unpackTrunk(buf, meta) {
  const vc = meta.vertexCount, ic = meta.indexCount, full = meta.indexOffset + ic * 4;
  if (buf.byteLength === full) return buf;
  if (buf.byteLength !== vc * 15 + ic * 4 || meta.normalOffset !== vc * 12) throw Error('TRUNK_Q1_SIZE');
  const src = new Uint8Array(buf), out = new ArrayBuffer(full);
  new Uint8Array(out, 0, vc * 12).set(src.subarray(0, vc * 12));
  const q = new Int8Array(buf, vc * 12, vc * 3), n = new Float32Array(out, meta.normalOffset, vc * 3);
  for (let i = 0; i < q.length; i += 3) { const x = q[i], y = q[i + 1], z = q[i + 2], l = Math.hypot(x, y, z) || 1; n[i] = x / l; n[i + 1] = y / l; n[i + 2] = z / l; }
  const d = src.subarray(vc * 15), idx = new Uint32Array(out, meta.indexOffset, ic);
  for (let i = 0, v = 0; i < ic; i++) { v = (v + (d[i] | d[ic + i] << 8 | d[2 * ic + i] << 16 | d[3 * ic + i] << 24)) | 0; idx[i] = v; }
  return out;
}
