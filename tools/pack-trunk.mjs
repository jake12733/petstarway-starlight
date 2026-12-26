// 벚나무 줄기 바이너리를 q1 압축판(.q1.bin.gz)으로 만들고, 화면 코드(src/trunk-pack.js)로 풀었을 때 원본과 같은지 확인 (2026-12-26 경량화)
// node tools/pack-trunk.mjs → theme2-gardens-v012/assets/cherry-trunk.q1.bin.gz, cherry-trunk-lo.q1.bin.gz
import fs from 'node:fs';
import zlib from 'node:zlib';
import { unpackTrunk } from '../theme2-gardens-v012/src/trunk-pack.js?v=20261226lw1';
const A = new URL('../theme2-gardens-v012/assets/', import.meta.url);
for (const name of ['cherry-trunk', 'cherry-trunk-lo']) {
  const meta = JSON.parse(fs.readFileSync(new URL(name + '.json', A), 'utf8'));
  const raw = fs.readFileSync(new URL(name + '.bin', A));
  const vc = meta.vertexCount, ic = meta.indexCount;
  if (meta.normalOffset !== vc * 12 || meta.indexOffset !== vc * 24 || raw.length !== vc * 24 + ic * 4) throw Error(name + ': 바이너리 배치가 예상과 다름');
  const out = Buffer.alloc(vc * 15 + ic * 4);
  raw.copy(out, 0, 0, vc * 12);
  for (let i = 0; i < vc * 3; i++) out.writeInt8(Math.max(-127, Math.min(127, Math.round(raw.readFloatLE(vc * 12 + i * 4) * 127))), vc * 12 + i);
  for (let i = 0, prev = 0; i < ic; i++) {
    const v = raw.readUInt32LE(vc * 24 + i * 4), d = (v - prev) | 0;
    prev = v;
    for (let k = 0; k < 4; k++) out[vc * 15 + k * ic + i] = (d >>> (8 * k)) & 255;
  }
  // 확인: 위치·인덱스는 바이트까지 같고, 법선은 1도 안쪽
  const back = Buffer.from(unpackTrunk(out.buffer.slice(out.byteOffset, out.byteOffset + out.length), meta));
  if (back.length !== raw.length || Buffer.compare(back.subarray(0, vc * 12), raw.subarray(0, vc * 12)) || Buffer.compare(back.subarray(vc * 24), raw.subarray(vc * 24))) throw Error(name + ': 풀었더니 위치·인덱스가 다름');
  let worst = 1;
  for (let i = 0; i < vc * 3; i += 3) {
    const o = vc * 12 + i * 4, ax = raw.readFloatLE(o), ay = raw.readFloatLE(o + 4), az = raw.readFloatLE(o + 8), la = Math.hypot(ax, ay, az);
    if (la) worst = Math.min(worst, (ax * back.readFloatLE(o) + ay * back.readFloatLE(o + 4) + az * back.readFloatLE(o + 8)) / la);
  }
  const deg = (Math.acos(Math.min(1, worst)) * 180) / Math.PI;
  if (!(deg < 1)) throw Error(name + ': 법선 오차가 큼 ' + deg);
  const gz = zlib.gzipSync(out, { level: 9 });
  fs.writeFileSync(new URL(name + '.q1.bin.gz', A), gz);
  console.log(`${name}: q1 ${gz.length} bytes (원래 .gz ${fs.statSync(new URL(name + '.bin.gz', A)).size}), 법선 최대 오차 ${deg.toFixed(2)}도`);
}
