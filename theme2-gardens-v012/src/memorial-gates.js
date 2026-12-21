// 별빛 추모관 바깥 대문 (2026-12-22): 테마마다 그 나라 건축 모양 + 꽃병에는 그 나라 추모 꽃다발.
// 인도 = 무굴 뾰족 아치 · 양파 돔 · 차트리, 중국 = 붉은 기둥 패루 · 황금 유약 기와, 일본 = 주홍 목조 문 · 짙은 기와, 궁궐 = 단청 들보 · 추녀 들린 기와,
// 미국 = 이오니아 기둥 · 삼각 박공, 싱가포르 = 흰 회벽 둥근 아치 · 청록 지붕, 정원 = 흰 돌 아치 · 벚꽃 덩굴, 등대 = 남색 띠 · 꼭대기 작은 등명기.
// 꽃: 인도 메리골드 · 재스민, 중국 · 일본 · 궁궐 흰 · 노란 국화(빨강 없음), 미국 흰 장미 · 백합, 싱가포르 흰 · 연보라 난초, 정원 벚꽃, 등대 흰 · 파란 수국.
// 성능: 7곳 대문을 부품(모양 × 재질)마다 InstancedMesh 하나로 → 테마당 그리기 약 20번(예전엔 대문 하나에 약 44번), 점광원 · 그림자 없음.
// 앞 = +z (사람이 다가오는 쪽). 기둥 중심 x = ±2.45 · 문 폭 4.2m · 별빛 막(4.2 × 5.0, memorial-halls.js 가 대문마다 따로)과 충돌 상자는 예전 그대로.
// createGateKit({ T, own, tex, C, M, G, domeG, urnG, oct8, palette }) → { sign: [y, w, h, z], build(gateMatrices) → Group }
export const FLW = { // 별빛 추모관 대문 · 실내 꽃다발이 같이 씀
  india: [0xf39c12, 0xf7c548, 0xfff6e0, 0xe8762a, 0xf7c548], // 메리골드 주황 · 노랑, 재스민 흰색
  china: [0xf6f3e8, 0xf2d35a, 0xfbf8ef, 0xf6f3e8, 0xeed07a], // 흰 · 노란 국화
  japan: [0xf6f3ea, 0xfbf9f2, 0xf1e6b8, 0xf6f3ea, 0xe8e0c8],
  palace: [0xf7f5ee, 0xfbf9f3, 0xf3e3a0, 0xf7f5ee, 0xeee8d6],
  usa: [0xfbfaf6, 0xf4efe4, 0xdfe7f5, 0xfbfaf6, 0xb9c9e8], // 흰 장미 · 백합 · 옅은 파랑
  singapore: [0xf7f3ff, 0xc9a6e8, 0xe8d6f7, 0xb37fd6, 0xf7f3ff], // 흰 · 연보라 난초
  garden: [0xf9d4e2, 0xf4b6cd, 0xfdf0f5, 0xf0a3c0, 0xf9d4e2], // 벚꽃
  lighthouse: [0xf7f9ff, 0xb8cdf0, 0x8fb0e6, 0xf7f9ff, 0xd5e2f7], // 흰 · 파란 수국
};

export function createGateKit({ T, own, tex, C, M, G, domeG, urnG, oct8, palette }) {
  const glow = C.glow ?? 0.1;
  const mk = (color, o = {}) => { const m = own(new T.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.04, ...o })); m.emissive = new T.Color(o.map ? 0xffffff : color); if (o.map) m.emissiveMap = o.map; m.emissiveIntensity = glow * 0.9; return m; };
  // 기와: 세로 기와 골 + 가로 줄 (지붕 UV: 가로 = 처마 둘레 m / 2.56, 세로 = 경사 m / 1.2)
  const tileT = (base) => tex(128, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(0.35, 'rgba(255,255,255,.12)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); } g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); }, [1, 1]);
  // 단청 들보: 길이 방향 띠 (상자 앞면 v = 높이라 띠가 길게 이어짐)
  const beamT = (base, lines) => tex(16, 64, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); let y = 0; for (const [c, t] of lines) { g.fillStyle = c; g.fillRect(0, y, w, t); g.fillRect(0, h - y - t, w, t); y += t; } }, [1, 1]);
  const X = {
    sand: mk(0xb05a3c, { roughness: 0.7 }), granite: mk(0x9c978d, { roughness: 0.85 }), dark: mk(0x221c19, { roughness: 0.5 }),
    lac: mk({ japan: 0xb2432e, palace: 0x7a2a1f }[palette] ?? 0x8e1d1a, { roughness: 0.4 }),
    navy: mk(0x22385e, { roughness: 0.45 }), teal: mk(0x2a8178, { roughness: 0.45 }), ridge: mk(0xe9e5da, { roughness: 0.8 }),
    paint: palette === 'palace' ? mk(0xffffff, { map: beamT('#2f7d6b', [['#f3efe2', 3], ['#b8382d', 4], ['#2e5a9e', 4], ['#e5b843', 3]]), roughness: 0.55 })
      : mk(0xffffff, { map: beamT('#1f5a6e', [['#d4a73a', 3], ['#2f7d5a', 5], ['#f3efe2', 2], ['#d4a73a', 2]]), roughness: 0.5 }),
    roof: mk(0xffffff, { map: tileT({ china: '#d9a227', japan: '#3e434a', palace: '#4b4f55', singapore: '#2b7f78' }[palette] || '#4b4f55'), roughness: palette === 'china' ? 0.35 : 0.65, metalness: palette === 'china' ? 0.15 : 0.04, side: T.DoubleSide }),
    leaf: mk(0x3e6b36, { roughness: 0.8, side: T.DoubleSide }), flower: own(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })),
  };
  // ---- 모양 ----
  // 처마 지붕: 가운데 용마루(반길이 a0)로 오르는 우진각 지붕. 처마 쪽이 완만한 오목 곡선, 네 귀는 들리고 벌어짐(lift · flare), 처마 끝 두께 thick
  function roofGeo(A, B, H, a0, lift, flare = 0.22, thick = 0.14) {
    const NS = 7, NP = 12, R4 = NP * 4, pos = [], uv = [], idx = [], L = [2 * A, 2 * B, 2 * A, 2 * B], sl = Math.hypot(B, H);
    const along = (k) => { if (k >= R4) return 4 * (A + B); const side = Math.floor(k / NP); let d = 0; for (let i = 0; i < side; i++) d += L[i]; return d + ((k % NP) / NP) * L[side]; };
    for (let i = -1; i <= NS; i++) {
      const s = Math.max(0, i) / NS, a = A + (a0 - A) * s, b = B * (1 - s), y = (i < 0 ? -thick : 0) + H * s * s;
      for (let k = 0; k <= R4; k++) {
        const kk = k % R4, side = Math.floor(kk / NP), u = (kk % NP) / NP, Cn = [[a, b], [-a, b], [-a, -b], [a, -b]], p0 = Cn[side], p1 = Cn[(side + 1) % 4];
        let x = p0[0] + (p1[0] - p0[0]) * u, z = p0[1] + (p1[1] - p0[1]) * u;
        const up = (1 - s) ** 2 * Math.max(0, 1 - Math.min(u, 1 - u) * (NP / 3)) ** 2; // 귀 쪽만
        x += Math.sign(x) * flare * up; z += Math.sign(z) * flare * up;
        pos.push(x, y + lift * up, z); uv.push(along(k) / 2.56, i < 0 ? -0.06 : (s * sl) / 1.2);
      }
    }
    const RW = R4 + 1;
    for (let i = 0; i <= NS; i++) for (let k = 0; k < R4; k++) { const a = i * RW + k, b = a + 1, c = a + RW, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return own(g);
  }
  // 아치 선: (w,0) → 꼭대기 → (-w,0). pointed = 무굴식 두 중심 뾰족 아치(반지름 1.45w)
  function archPts(w, pointed, N = 18) {
    const pts = [];
    if (!pointed) { for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI; pts.push([Math.cos(a) * w, Math.sin(a) * w]); } return pts; }
    const R = w * 1.45, cx = w - R, top = Math.atan2(Math.sqrt(R * R - cx * cx), -cx);
    for (let i = 0; i <= N; i++) { const a = (i / N) * top; pts.push([cx + Math.cos(a) * R, Math.sin(a) * R]); }
    for (let i = N - 1; i >= 0; i--) { const a = (i / N) * top; pts.push([-(cx + Math.cos(a) * R), Math.sin(a) * R]); }
    return pts;
  }
  // 아치 판: 네모 판(±2.45, 높이 H)에 아치 구멍(바닥선에 붙은 U 자) → 별빛 막 네모 윗귀를 가림
  function archPanel(w, H, pointed) {
    const s = new T.Shape(); s.moveTo(-2.45, 0); s.lineTo(-2.45, H); s.lineTo(2.45, H); s.lineTo(2.45, 0); s.lineTo(w, 0);
    for (const [x, y] of archPts(w, pointed)) s.lineTo(x, y);
    s.lineTo(-2.45, 0);
    const g = new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -0.25); return own(g);
  }
  function archBand(w, t, pointed) { // 아치 안쪽 테두리 띠(두께 t, 깊이 0.05)
    const o = archPts(w + t, pointed), i = archPts(w, pointed).reverse(), s = new T.Shape(); s.moveTo(o[0][0], o[0][1]);
    for (const p of [...o, ...i]) s.lineTo(p[0], p[1]);
    return own(new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 1 }));
  }
  const onionG = own(new T.LatheGeometry([[0, 0], [0.62, 0], [0.86, 0.18], [0.98, 0.42], [0.92, 0.7], [0.68, 0.98], [0.38, 1.22], [0.16, 1.42], [0.06, 1.56], [0, 1.62]].map(([x, y]) => new T.Vector2(x, y)), 20));
  const col24 = own(new T.CylinderGeometry(0.5, 0.5, 1, 24)), flowerG = own(new T.DodecahedronGeometry(1, 0)), leafG = own(new T.ConeGeometry(0.5, 1, 4).translate(0, 0.5, 0));
  const pedG = (() => { const s = new T.Shape(); s.moveTo(-3.25, 0); s.lineTo(3.25, 0); s.lineTo(0, 1.75); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }); g.translate(0, 0, -0.4); return own(g); })();
  // ---- 부품 모으기 ----
  const parts = new Map(), heads = [], leaves = [], FC = FLW[palette] || FLW.india;
  const P = (g, m, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => { const k = g.id + ':' + m.id; let p = parts.get(k); if (!p) parts.set(k, (p = { g, m, l: [] })); p.l.push([x, y, z, sx, sy, sz, rx, ry, rz]); };
  const both = (f) => { f(-1); f(1); };
  const head = (x, y, z, sc, k) => heads.push([x, y, z, sc, k]);
  const bouquet = (cx, cy, cz, n = 19, rad = 0.34) => { // 반구에 고르게(황금각) 꽃송이 + 가장자리 잎
    for (let k = 0; k < n; k++) { const h = 1 - (k + 0.5) / n, r = Math.sqrt(1 - h * h), a = k * 2.39996; head(cx + Math.cos(a) * r * rad, cy + h * rad * 0.85, cz + Math.sin(a) * r * rad, 0.075 + (0.03 * ((k * 7) % 5)) / 4, k); }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + 0.3; leaves.push([cx + Math.cos(a) * rad * 0.55, cy - 0.12, cz + Math.sin(a) * rad * 0.55, a]); }
  };
  const base = (m = M.stone) => { P(G.box, m, 0, 0.08, 0.6, 6.4, 0.16, 1.6); P(G.box, m, 0, 0.2, 0.4, 5.6, 0.16, 1.2); P(G.plane, M.carpet, 0, 0.29, 0.6, 2.4, 2.4, 1, 0, -Math.PI / 2); };
  const urns = (pm = M.stone) => both((sd) => { const x = sd * 3.675; P(G.box, pm, x, 0.275, 0.9, 0.62, 0.55, 0.62); P(G.box, M.gold, x, 0.56, 0.9, 0.66, 0.04, 0.66); P(urnG, M.gold, x, 0.58, 0.9, 1.05, 1.05, 1.05); bouquet(x, 1.5, 0.9); });
  const brass = () => both((sd) => { const x = sd * 2.45; P(G.box, M.gold, x, 3.2, 0.44, 0.06, 0.06, 0.36); P(G.ball, M.lamp, x, 2.84, 0.62, 0.3, 0.4, 0.3); P(G.cone, M.gold, x, 3.12, 0.62, 0.3, 0.2, 0.3); P(G.cyl, M.gold, x, 2.62, 0.62, 0.18, 0.05, 0.18); });
  const paper = (yb) => both((sd) => { const x = sd * 1.55, y = yb - 0.85; P(G.box, X.dark, x, yb - 0.27, 0.26, 0.03, 0.54, 0.03); P(G.ball, M.lamp, x, y, 0.26, 0.42, 0.62, 0.42); for (const d of [0.31, -0.31]) P(G.cyl, X.dark, x, y + d, 0.26, 0.26, 0.06, 0.26); }); // 들보에 매단 흰 종이등
  const arched = (pointed, H, trim, edge = null) => { // 아치 판 + 안쪽 띠 (+ 바깥 금 띠)
    const y0 = pointed ? 2.4 : 3.15; P(archPanel(2.1, H, pointed), M.stone, 0, y0, 0); P(archBand(2.1, pointed ? 0.09 : 0.1, pointed), trim, 0, y0, 0.25);
    if (edge) P(archBand(2.2, 0.05, pointed), edge, 0, y0, 0.25);
  };
  const STYLE = {
    india() {
      base(); urns(X.sand);
      both((sd) => { const x = sd * 2.45;
        P(G.box, X.sand, x, 0.4, 0, 1.0, 0.8, 1.0); P(G.box, M.gold, x, 0.82, 0, 1.04, 0.05, 1.04);
        P(oct8, M.stone, x, 3.45, 0, 0.66, 5.2, 0.66); for (const y of [1.3, 3.0, 4.7]) P(oct8, M.gold, x, y, 0, 0.74, 0.08, 0.74);
        P(G.box, X.sand, x, 6.12, 0, 1.08, 0.16, 1.08); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(G.cyl, M.stone, x + a * 0.38, 6.5, b * 0.38, 0.1, 0.62, 0.1); // 차트리(작은 정자)
        P(G.box, X.sand, x, 6.86, 0, 1.04, 0.12, 1.04); P(onionG, M.stone, x, 6.92, 0, 0.44, 0.48, 0.44); P(G.ball, M.gold, x, 7.7, 0, 0.1, 0.1, 0.1); P(G.cone, M.gold, x, 7.9, 0, 0.1, 0.36, 0.1);
      });
      arched(true, 3.6, M.gold); P(G.box, M.gold, 0, 5.98, 0.26, 4.9, 0.05, 0.03);
      P(G.box, X.sand, 0, 6.12, 0, 5.3, 0.24, 0.66); P(G.box, M.gold, 0, 6.25, 0, 5.34, 0.03, 0.7);
      P(G.cyl, M.stone, 0, 6.42, -0.05, 1.3, 0.34, 1.3); P(G.cyl, M.gold, 0, 6.6, -0.05, 1.36, 0.04, 1.36); P(onionG, M.stone, 0, 6.62, -0.05, 0.75, 0.8, 0.75); P(G.ball, M.gold, 0, 7.92, -0.05, 0.16, 0.16, 0.16); P(G.cone, M.gold, 0, 8.2, -0.05, 0.14, 0.55, 0.14);
      brass(); return [5.76, 2.4, 0.6, 0.27];
    },
    china() {
      base(); urns();
      both((sd) => { const x = sd * 2.45; P(G.cyl, M.stone, x, 0.3, 0, 1.0, 0.6, 1.0); P(G.cyl, M.gold, x, 0.62, 0, 0.8, 0.05, 0.8); P(G.cyl, X.lac, x, 3.45, 0, 0.58, 5.6, 0.58); });
      P(G.box, X.paint, 0, 5.0, 0, 5.3, 0.34, 0.44); for (const y of [4.81, 5.19]) P(G.box, M.gold, 0, y, 0, 5.3, 0.04, 0.46);
      P(G.box, X.lac, 0, 6.1, 0, 6.0, 0.3, 0.46); P(G.box, M.gold, 0, 6.27, 0, 6.0, 0.04, 0.48); P(G.box, X.paint, 0, 6.43, 0, 6.5, 0.28, 0.95);
      P(roofGeo(3.75, 1.25, 1.0, 2.5, 0.45), X.roof, 0, 6.68, 0); P(G.box, X.roof, 0, 7.72, 0, 5.2, 0.18, 0.22);
      both((sd) => P(G.box, X.roof, sd * 2.62, 7.92, 0, 0.18, 0.42, 0.24)); P(G.ball, M.gold, 0, 7.95, 0, 0.28, 0.28, 0.28);
      paper(4.81); return [5.57, 2.9, 0.72, 0.26];
    },
    japan() {
      base(X.granite); urns(X.granite);
      both((sd) => { const x = sd * 2.45; P(G.box, X.granite, x, 0.3, 0, 0.92, 0.6, 0.92); P(G.box, X.lac, x, 3.2, 0, 0.44, 5.2, 0.44); P(G.box, X.dark, x, 0.75, 0, 0.5, 0.3, 0.5); });
      P(G.box, X.lac, 0, 4.7, 0, 5.6, 0.24, 0.3); P(G.box, X.lac, 0, 5.92, 0, 6.1, 0.28, 0.5); P(G.box, X.lac, 0, 6.2, 0, 6.4, 0.28, 1.4);
      P(roofGeo(3.8, 1.65, 0.95, 2.6, 0.22), X.roof, 0, 6.34, 0); P(G.box, X.roof, 0, 7.32, 0, 5.4, 0.22, 0.3); both((sd) => P(G.box, X.roof, sd * 2.75, 7.45, 0, 0.32, 0.5, 0.36));
      paper(4.58); return [5.33, 2.6, 0.65, 0.2];
    },
    palace() {
      base(X.granite); urns(X.granite);
      both((sd) => { const x = sd * 2.45; P(G.box, X.granite, x, 0.3, 0, 0.96, 0.6, 0.96); P(G.cyl, X.lac, x, 3.2, 0, 0.6, 5.2, 0.6); });
      P(G.box, X.paint, 0, 4.85, 0, 5.3, 0.3, 0.42); P(G.box, X.paint, 0, 5.95, 0, 6.1, 0.34, 0.5); P(G.box, X.paint, 0, 6.3, 0, 6.6, 0.3, 1.4);
      P(roofGeo(3.95, 1.75, 1.15, 2.4, 0.55), X.roof, 0, 6.44, 0); P(G.box, X.ridge, 0, 7.62, 0, 4.9, 0.24, 0.3); both((sd) => P(G.box, X.roof, sd * 2.55, 7.82, 0, 0.26, 0.56, 0.32));
      paper(4.7); return [5.4, 2.5, 0.62, 0.24];
    },
    usa() {
      base(); urns();
      both((sd) => { const x = sd * 2.45;
        P(G.box, M.stone, x, 0.45, 0, 0.98, 0.5, 0.98); P(G.cyl, M.stone, x, 0.8, 0, 0.86, 0.2, 0.86); P(G.cyl, M.gold, x, 0.92, 0, 0.8, 0.05, 0.8);
        P(col24, M.stone, x, 3.1, 0, 0.62, 4.3, 0.62); P(G.cyl, M.gold, x, 5.27, 0, 0.7, 0.06, 0.7); P(G.cyl, M.stone, x, 5.35, 0, 0.76, 0.12, 0.76); P(G.box, M.stone, x, 5.47, 0, 0.88, 0.14, 0.88);
      });
      P(G.box, M.stone, 0, 5.72, 0, 5.9, 0.36, 0.78); P(G.box, M.gold, 0, 5.92, 0, 5.94, 0.05, 0.82); P(G.box, M.stone, 0, 6.03, 0, 6.5, 0.18, 0.95);
      P(pedG, M.stone, 0, 6.12, 0); both((sd) => P(G.box, M.gold, sd * 1.62, 6.99, 0.41, 3.62, 0.07, 0.04, 0, 0, -sd * 0.494));
      P(G.ball, M.gold, 0, 7.98, 0, 0.22, 0.22, 0.22); both((sd) => P(G.ball, M.gold, sd * 3.1, 6.3, 0, 0.18, 0.18, 0.18));
      brass(); return [6.52, 2.8, 0.7, 0.42];
    },
    singapore() {
      base(); urns();
      both((sd) => { const x = sd * 2.45; P(G.box, M.stone, x, 0.4, 0, 1.0, 0.8, 1.0); P(G.box, M.gold, x, 0.82, 0, 1.04, 0.05, 1.04); P(G.cyl, M.stone, x, 3.4, 0, 0.62, 5.2, 0.62); for (const y of [1.3, 5.05]) P(G.cyl, X.teal, x, y, 0, 0.7, 0.1, 0.7); P(G.ball, M.gold, x, 6.5, 0, 0.26, 0.26, 0.26); });
      arched(false, 2.95, X.teal, M.gold); P(G.box, M.stone, 0, 6.2, 0, 6.0, 0.22, 0.72); P(G.box, M.gold, 0, 6.32, 0, 6.04, 0.03, 0.76);
      P(G.box, M.stone, 0, 6.85, -0.06, 4.3, 1.0, 0.46); P(roofGeo(2.5, 0.62, 0.55, 1.4, 0.05, 0.08, 0.1), X.roof, 0, 7.35, -0.06);
      brass(); return [6.85, 3.2, 0.8, 0.2];
    },
    garden() {
      base(); urns();
      both((sd) => { const x = sd * 2.45; P(G.box, M.stone, x, 0.35, 0, 1.0, 0.7, 1.0); P(G.box, M.gold, x, 0.74, 0, 1.06, 0.08, 1.06); P(G.cyl, M.stone, x, 3.4, 0, 0.62, 5.3, 0.62); for (const y of [1.2, 3.1, 5.0]) P(G.cyl, M.gold, x, y, 0, 0.72, 0.1, 0.72); P(G.box, M.stone, x, 6.12, 0, 0.86, 0.24, 0.86); P(G.ball, M.gold, x, 6.42, 0, 0.36, 0.36, 0.36); });
      arched(false, 2.85, M.gold); P(G.box, M.stone, 0, 6.04, 0, 5.7, 0.18, 0.62); P(G.box, M.stone, 0, 6.62, -0.04, 3.7, 0.95, 0.3);
      archPts(2.36, false, 16).forEach(([x, y], i) => { for (let k = 0; k < 3; k++) head(x + Math.cos(i * 2.1 + k * 2.09) * 0.11, 3.15 + y + Math.sin(i * 1.3 + k * 2.09) * 0.09, 0.3 + (k - 1) * 0.04, 0.07 + 0.02 * ((i + k) % 3), i + k); if (i % 2) leaves.push([x, 3.1 + y, 0.28, i * 0.9]); }); // 아치 벚꽃 덩굴
      for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) head(-1.75 + i * 0.44 + k * 0.17, 7.13 + k * 0.05, 0.05 + k * 0.08, 0.08, i + k); // 이름판 위
      brass(); return [6.62, 3.4, 0.85, 0.13];
    },
    lighthouse() {
      base(); urns();
      both((sd) => { const x = sd * 2.45;
        P(G.box, M.stone, x, 0.35, 0, 1.0, 0.7, 1.0); P(G.box, X.navy, x, 0.74, 0, 1.06, 0.08, 1.06); P(G.cyl, M.stone, x, 3.4, 0, 0.62, 5.3, 0.62); for (const y of [1.2, 3.1, 5.0]) P(G.cyl, X.navy, x, y, 0, 0.7, 0.14, 0.7);
        P(G.cyl, X.navy, x, 6.12, 0, 0.8, 0.2, 0.8); P(G.cyl, M.crystal, x, 6.42, 0, 0.42, 0.42, 0.42); P(domeG, M.gold, x, 6.63, 0, 0.26, 0.24, 0.26);
      });
      arched(false, 2.85, X.navy, M.gold); P(G.box, X.navy, 0, 6.08, 0, 5.7, 0.2, 0.62); P(G.box, M.gold, 0, 6.19, 0, 5.74, 0.03, 0.66); P(G.box, M.stone, 0, 6.66, -0.04, 3.7, 0.95, 0.3);
      P(G.cyl, X.navy, 0, 7.25, -0.04, 0.9, 0.24, 0.9); P(G.cyl, M.crystal, 0, 7.62, -0.04, 0.6, 0.5, 0.6); P(G.ball, M.lamp, 0, 7.62, -0.04, 0.34, 0.34, 0.34); P(domeG, M.gold, 0, 7.87, -0.04, 0.5, 0.36, 0.5); P(G.cone, M.gold, 0, 8.4, -0.04, 0.1, 0.4, 0.1); // 꼭대기 작은 등명기
      brass(); return [6.66, 3.4, 0.85, 0.13];
    },
  };
  const sign = (STYLE[palette] || STYLE.india)();
  function build(gates) {
    const group = new T.Group(), lm = new T.Matrix4(), wm = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), v = new T.Vector3(), s = new T.Vector3(), col = new T.Color();
    group.name = 'mh-gates';
    const inst = (g, m, list, put, name) => { const o = new T.InstancedMesh(g, m, list.length * gates.length); o.name = name; let i = 0; for (const gm of gates) for (const t of list) { put(t, i); wm.multiplyMatrices(gm, lm); o.setMatrixAt(i++, wm); } o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; o.computeBoundingSphere(); group.add(o); return o; };
    for (const { g, m, l } of parts.values()) inst(g, m, l, (t) => { e.set(t[6], t[7], t[8], 'YXZ'); q.setFromEuler(e); lm.compose(v.set(t[0], t[1], t[2]), q, s.set(t[3], t[4], t[5])); }, 'mh-gate-part');
    const fo = inst(flowerG, X.flower, heads, (t) => { e.set(t[4] * 0.7, t[4] * 1.3, 0, 'YXZ'); q.setFromEuler(e); lm.compose(v.set(t[0], t[1], t[2]), q, s.set(t[3], t[3] * 0.8, t[3])); }, 'mh-gate-flowers');
    heads.forEach((t, j) => { for (let n = 0; n < gates.length; n++) fo.setColorAt(n * heads.length + j, col.setHex(FC[t[4] % FC.length])); }); if (fo.instanceColor) fo.instanceColor.needsUpdate = true; // 꽃 색 (테마 추모 꽃)
    inst(leafG, X.leaf, leaves, (t) => { e.set(1.05, Math.PI / 2 - t[3], 0, 'YXZ'); q.setFromEuler(e); lm.compose(v.set(t[0], t[1], t[2]), q, s.set(0.14, 0.42, 0.05)); }, 'mh-gate-leaves');
    return group;
  }
  return { sign, build };
}
