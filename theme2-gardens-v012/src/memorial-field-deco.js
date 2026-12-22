// 기억의 정원 묶음 꾸밈 (2026-12-22 KgT106). 등불 모양은 benkAh0 의 memorial-field-kit.js(lanternKit), 여기는 묶음 둘레 꾸밈만.
// decoKit(T, theme) → { post, flower, bedIn, off }: post 모서리 기둥(머리 장식 포함) ≈ 0.42m · flower 양 끝 꽃 무더기 ≈ 0.2m (정점 색만, 텍스처 없음)
//  bedIn = 바닥 안쪽 단 색, off = 빈자리 등불 빛 색(등록되면 따뜻한 빛 · 내 자리는 금빛으로 바뀜). 흰 국화 · 위패 모양 · 종교 상징은 넣지 않음.
const PAL = {
  india: { post: 0xe2c095, cap: 0xc9a24a, bedIn: 0x9b2f2a, fl: [0xf08a14, 0xf6b81f, 0xd9411e], leaf: 0x3f6a2a },
  china: { post: 0x9a958c, cap: 0xd4a73a, bedIn: 0x5a1f1a, fl: [0xd8344a, 0xf07aa0, 0xf6c443], leaf: 0x2f5a2a },
  japan: { post: 0x8f8b83, cap: 0x77736b, bedIn: 0xa9a397, fl: [0x6f7fd8, 0x9a6ad0, 0xe58fb4], leaf: 0x355a2c },
  usa: { post: 0xc4c2bc, cap: 0x8a6a3a, bedIn: 0x3e5a2f, fl: [0xc8202e, 0xf2c94a, 0x2f4fa8], leaf: 0x2f5a2a },
  singapore: { post: 0xf4f2ec, cap: 0xc9a24a, bedIn: 0x2f5f4a, fl: [0xc03aa8, 0xe86fc4, 0xf2d34a], leaf: 0x2c6a3a },
  palace: { post: 0xc2bbad, cap: 0xc9a24a, bedIn: 0x7f7a6f, fl: [0xe0457a, 0xf27fa8, 0xd8344a], leaf: 0x355a2c },
  garden: { post: 0x9a9f8a, cap: 0x6f7462, bedIn: 0x3f5a2f, fl: [0x9a6ad0, 0xf27fa8, 0xf6c443], leaf: 0x3a6a2f },
  lighthouse: { post: 0xeee6d6, cap: 0xb08a4a, bedIn: 0x9a8f78, fl: [0x5a7fd8, 0xf2c94a, 0x8fb4e8], leaf: 0x3a6a3f },
};

export function decoKit(T, theme = 'garden') {
  const C = PAL[theme] || PAL.garden;
  const part = (g, col, x = 0, y = 0, z = 0) => {
    const ng = g.index ? g.toNonIndexed() : g; if (ng !== g) g.dispose();
    ng.translate(x, y, z); ng.deleteAttribute('uv');
    const n = ng.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(col);
    for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; }
    ng.setAttribute('color', new T.BufferAttribute(a, 3)); return ng;
  };
  const merge = (parts) => {
    let n = 0; for (const g of parts) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3)); return out;
  };
  const Box = (w, h, d) => new T.BoxGeometry(w, h, d), Cone = (r, h, s) => new T.ConeGeometry(r, h, s, 1);
  const post = merge([part(Box(0.085, 0.32, 0.085), C.post, 0, 0.16), part(Box(0.11, 0.025, 0.11), C.cap, 0, 0.332), part(new T.OctahedronGeometry(0.05, 0), C.cap, 0, 0.39)]);
  const fl = [part(Cone(0.16, 0.13, 6), C.leaf, 0, 0.065)];
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r = i ? 0.09 : 0; fl.push(part(new T.OctahedronGeometry(0.045, 0), C.fl[i % C.fl.length], Math.cos(a) * r, 0.12 + (i ? 0 : 0.03), Math.sin(a) * r)); }
  return { post, flower: merge(fl), bedIn: C.bedIn, off: [0.34, 0.27, 0.2] };
}
