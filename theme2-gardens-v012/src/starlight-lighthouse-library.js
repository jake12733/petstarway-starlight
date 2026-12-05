/**
 * PetStarWay · 테마2 (2층 · 등대 별빛 서고)
 * - 노을빛 해안 언덕 위, 내부가 원형 서가(추모 벽감)로 된 거대한 등대
 * - 10개 층 서가 × 층당 100칸 = 총 1,000칸 (서가 01~10 = 정원 01~10과 같은 단위)
 * - 1층 정원 씬과 완전히 분리된 별도 씬: 1층 충돌·카메라·자리 로직을 건드리지 않음
 * - 처음 2층에 들어갈 때만 씬을 만들고 사진을 불러옴 (1층 이용자 성능 영향 없음)
 */

const LEVELS = 10;
const ROWS = 4;
const COLS = 25;
const PER_LEVEL = ROWS * COLS; // 100
const TOTAL = LEVELS * PER_LEVEL; // 1000
const LEVEL_H = 2.6;
const BASE_Y = 0.7;
const TOWER_H = BASE_Y + LEVELS * LEVEL_H + 0.6;
const R_BOTTOM = 10.4;
const R_TOP = 9.0;
const OPEN = 2.15; // 앞쪽 단면(컷어웨이) 각도
const THETA0 = OPEN / 2 + 0.06;
const THETA_SPAN = Math.PI * 2 - OPEN - 0.12;

const PHOTO_KEYS = ['somang-1', 'somang-2', 'somang-3', 'somang-4', 'dog', 'cat', 'rabbit', 'turtle', 'bird', 'reptile', 'pom', 'shiba', 'hamster', 'ragdoll', 'sample-dog', 'sample-cat'];
const DEMO_NAMES = ['소망이', '해피', '코코', '몽실이', '하늘이', '나비', '별이', '두부', '느림이', '구름이', '루나', '토리', '밀크', '보리', '마루', '초코'];

function radiusAt(y) {
  const t = Math.max(0, Math.min(1, y / TOWER_H));
  return R_BOTTOM + (R_TOP - R_BOTTOM) * t;
}
function floorY(level) {
  return BASE_Y + level * LEVEL_H;
}
function seatId(level, n) {
  return `LH-${String(level + 1).padStart(2, '0')}-${String(n + 1).padStart(3, '0')}`;
}
function hash(i) {
  let x = (i + 1) * 2654435761;
  x ^= x >>> 13;
  x = Math.imul(x, 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function createLighthouseLibrary({ T, renderer, canvas, notify = () => {} }) {
  let built = false;
  let active = false;
  let scene, camera, frames, glows, photoMeshes = [], selectMesh, lantern, beam, sunGlow, waterGlint;
  const seatMap = []; // instanceId -> {level, n, id, occupied, name, photo}
  const view = { yaw: 0.0, pitch: 0.36, radius: 58, ty: 12.5 };
  const goal = { ...view };
  let focusLevel = -1;
  let selected = -1;

  // ---------- 오버레이 UI ----------
  const style = document.createElement('style');
  style.textContent = `
  #lhOverlay{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:30;display:none;flex-direction:column;align-items:center;gap:6px;pointer-events:none;font-family:inherit}
  #lhOverlay.is-on{display:flex}
  #lhOverlay .lh-title{pointer-events:auto;background:rgba(58,36,52,.72);color:#fff3e4;border:1px solid rgba(255,214,170,.55);border-radius:999px;padding:7px 16px;font-size:14px;font-weight:700;letter-spacing:-.01em;backdrop-filter:blur(8px)}
  #lhOverlay .lh-sub{font-size:12px;font-weight:500;opacity:.85;margin-left:8px}
  #lhLevels{position:fixed;right:16px;top:50%;transform:translateY(-50%);z-index:30;display:none;flex-direction:column;gap:6px}
  #lhLevels.is-on{display:flex}
  #lhLevels button{min-width:92px;border:1px solid rgba(255,214,170,.6);background:rgba(58,36,52,.72);color:#fff3e4;border-radius:12px;padding:8px 10px;font-size:13px;font-weight:700;cursor:pointer;backdrop-filter:blur(8px)}
  #lhLevels .lh-level{font-size:12px;text-align:center;color:#ffe2bd;background:rgba(58,36,52,.6);border-radius:10px;padding:6px 8px;line-height:1.35}
  #lhSeatCard{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:31;display:none;min-width:260px;max-width:min(360px,92vw);background:rgba(255,248,238,.97);color:#3d2a33;border-radius:18px;padding:14px 16px;box-shadow:0 10px 30px rgba(60,30,40,.28);font-size:14px}
  #lhSeatCard.is-on{display:block}
  #lhSeatCard .lh-row{display:flex;gap:12px;align-items:center}
  #lhSeatCard img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:#f1e2d2}
  #lhSeatCard strong{display:block;font-size:15px}
  #lhSeatCard small{color:#8a6f78}
  #lhSeatCard .lh-actions{display:flex;gap:8px;margin-top:12px}
  #lhSeatCard .lh-actions button{flex:1;border:0;border-radius:12px;padding:9px 10px;font-weight:700;cursor:pointer;background:#f0dfcf;color:#4b3340}
  #lhSeatCard .lh-actions button.lh-primary{background:#e98a72;color:#fff}
  @media (max-width:700px){#lhOverlay{top:auto;bottom:150px}#lhOverlay .lh-title{font-size:12px;padding:6px 12px;text-align:center}#lhOverlay .lh-sub{display:block;margin:2px 0 0}#lhLevels{right:10px}#lhLevels button{min-width:76px;font-size:12px;padding:7px 8px}#lhSeatCard{bottom:150px}}
  `;
  document.head.append(style);
  const overlay = document.createElement('div');
  overlay.id = 'lhOverlay';
  overlay.innerHTML = `<div class="lh-title">🗼 2층 · 등대 별빛 서고<span class="lh-sub" id="lhCount">서가 10층 · 1,000칸</span></div>`;
  const levelsEl = document.createElement('div');
  levelsEl.id = 'lhLevels';
  levelsEl.innerHTML = `<button type="button" data-act="up">▲ 위 서가</button><div class="lh-level" id="lhLevelText">전체 보기</div><button type="button" data-act="down">▼ 아래 서가</button><button type="button" data-act="all">🗼 전체 보기</button>`;
  const card = document.createElement('div');
  card.id = 'lhSeatCard';
  document.body.append(overlay, levelsEl, card);

  levelsEl.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    if (act === 'all') return showAll();
    if (act === 'up') return focus(focusLevel < 0 ? 0 : Math.min(LEVELS - 1, focusLevel + 1));
    if (act === 'down') return focus(focusLevel < 0 ? 0 : Math.max(0, focusLevel - 1));
  });

  function syncLevelText() {
    const el = document.getElementById('lhLevelText');
    if (!el) return;
    if (focusLevel < 0) el.textContent = '전체 보기';
    else el.innerHTML = `서가 ${String(focusLevel + 1).padStart(2, '0')}<br>${focusLevel * PER_LEVEL + 1}~${(focusLevel + 1) * PER_LEVEL}번`;
  }
  function showAll() {
    focusLevel = -1;
    Object.assign(goal, { radius: 58, pitch: 0.36, ty: 12.5 });
    syncLevelText();
  }
  function focus(level) {
    focusLevel = level;
    Object.assign(goal, { radius: 21, pitch: 0.12, ty: floorY(level) + 1.3 });
    goal.yaw = Math.round(view.yaw / (Math.PI * 2)) * Math.PI * 2;
    syncLevelText();
  }

  // ---------- 씬 구성 (처음 들어갈 때 1회) ----------
  function build() {
    built = true;
    scene = new T.Scene();
    scene.background = new T.Color(0xf3b29a);
    scene.fog = new T.Fog(0xf2b8a8, 90, 320);
    camera = new T.PerspectiveCamera(48, 1, 0.3, 900);

    const M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.03, ...o });
    const cream = M(0xf3e6d0), creamDark = M(0xe2cfb2), sand = M(0xe8d3b4), stoneEdge = M(0xd2bb98);
    const wood = M(0x9b6b45), woodDark = M(0x6e4a2f), brass = M(0xc89a5c, { roughness: 0.4, metalness: 0.55 });
    const grass = M(0x8faa6a, { roughness: 0.95 }), rock = M(0xa38e86, { roughness: 0.95 });
    const warm = new T.MeshBasicMaterial({ color: 0xffd99a });
    const warmSoft = new T.MeshBasicMaterial({ color: 0xffe7c2 });

    // 하늘 (노을 그라데이션)
    {
      const g = new T.SphereGeometry(600, 32, 16);
      const pos = g.attributes.position, col = [];
      const c1 = new T.Color(0xffb27a), c2 = new T.Color(0xf49aa8), c3 = new T.Color(0xb59ad0), c4 = new T.Color(0x8e86c4);
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) / 600;
        const c = new T.Color();
        if (y < 0.08) c.copy(c1).lerp(c2, Math.max(0, y) / 0.08);
        else if (y < 0.3) c.copy(c2).lerp(c3, (y - 0.08) / 0.22);
        else c.copy(c3).lerp(c4, Math.min(1, (y - 0.3) / 0.5));
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      scene.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })));
      // 해 + 후광
      const sun = new T.Mesh(new T.CircleGeometry(9, 32), new T.MeshBasicMaterial({ color: 0xfff1c8, fog: false }));
      sun.position.set(-150, 14, -420);
      sun.lookAt(0, 14, 0);
      scene.add(sun);
      sunGlow = new T.Mesh(new T.CircleGeometry(34, 32), new T.MeshBasicMaterial({ color: 0xffc58a, transparent: true, opacity: 0.35, fog: false, depthWrite: false }));
      sunGlow.position.set(-150, 14, -419);
      sunGlow.lookAt(0, 14, 0);
      scene.add(sunGlow);
      // 구름 띠
      const cloudMat = new T.MeshBasicMaterial({ color: 0xffc9c0, transparent: true, opacity: 0.55, fog: false, depthWrite: false });
      for (let i = 0; i < 9; i++) {
        const cl = new T.Mesh(new T.PlaneGeometry(90 + hash(i) * 80, 6 + hash(i + 9) * 6), cloudMat);
        const a = -0.9 + i * 0.32;
        cl.position.set(Math.sin(a) * 430, 40 + hash(i + 3) * 70, -Math.cos(a) * 430);
        cl.lookAt(0, cl.position.y, 0);
        scene.add(cl);
      }
    }

    // 바다 + 윤슬
    {
      const sea = new T.Mesh(new T.CircleGeometry(620, 48), new T.MeshStandardMaterial({ color: 0x9a84b8, roughness: 0.32, metalness: 0.25 }));
      sea.rotation.x = -Math.PI / 2;
      sea.position.y = -3.2;
      scene.add(sea);
      const cv = document.createElement('canvas');
      cv.width = 64; cv.height = 256;
      const ctx = cv.getContext('2d');
      const gr = ctx.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, 'rgba(255,236,190,0.95)');
      gr.addColorStop(1, 'rgba(255,200,150,0)');
      ctx.fillStyle = gr;
      for (let i = 0; i < 90; i++) {
        const y = Math.random() * 256, w = 6 + Math.random() * 40 * (1 - y / 256);
        ctx.fillRect(32 - w / 2, y, w, 1 + Math.random() * 2);
      }
      const tex = new T.CanvasTexture(cv);
      waterGlint = new T.Mesh(new T.PlaneGeometry(70, 380), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
      waterGlint.rotation.x = -Math.PI / 2;
      waterGlint.rotation.z = Math.atan2(150, 420);
      waterGlint.position.set(-78, -3.1, -230);
      scene.add(waterGlint);
    }

    // 섬(언덕) + 광장 + 산책로
    {
      const island = new T.Mesh(new T.CylinderGeometry(46, 52, 7, 48), rock);
      island.position.y = -3.6;
      scene.add(island);
      const top = new T.Mesh(new T.CylinderGeometry(46, 46, 0.4, 48), grass);
      top.position.y = -0.2;
      scene.add(top);
      const plaza = new T.Mesh(new T.CylinderGeometry(15.5, 15.5, 0.3, 64), sand);
      plaza.position.y = 0.0;
      scene.add(plaza);
      const ring = new T.Mesh(new T.RingGeometry(15.5, 16.2, 64), stoneEdge);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.16;
      scene.add(ring);
      // 정문으로 이어지는 길
      const path = new T.Mesh(new T.BoxGeometry(5, 0.28, 32), sand);
      path.position.set(0, -0.02, 30);
      scene.add(path);
      const loop = new T.Mesh(new T.RingGeometry(24, 27.5, 72), sand);
      loop.rotation.x = -Math.PI / 2;
      loop.position.y = 0.01;
      scene.add(loop);
      // 해안 바위
      const rg = new T.DodecahedronGeometry(1, 0);
      const rocks = new T.InstancedMesh(rg, rock, 46);
      const d = new T.Object3D();
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2 + hash(i) * 0.1;
        const r = 45 + hash(i + 50) * 5;
        d.position.set(Math.sin(a) * r, -1.2 - hash(i + 7) * 1.2, Math.cos(a) * r);
        d.scale.set(2 + hash(i + 1) * 3, 1.5 + hash(i + 2) * 2.4, 2 + hash(i + 3) * 3);
        d.rotation.set(hash(i + 4) * 3, hash(i + 5) * 3, 0);
        d.updateMatrix();
        rocks.setMatrixAt(i, d.matrix);
      }
      scene.add(rocks);
    }

    // 산책로 볼라드 조명 + 꽃밭 + 억새 (인스턴싱)
    {
      const d = new T.Object3D();
      const posts = new T.InstancedMesh(new T.CylinderGeometry(0.16, 0.18, 0.9, 10), woodDark, 48);
      const caps = new T.InstancedMesh(new T.CylinderGeometry(0.17, 0.17, 0.22, 10), warm, 48);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r = i % 2 ? 23.6 : 27.9;
        d.position.set(Math.sin(a) * r, 0.45, Math.cos(a) * r);
        d.scale.setScalar(1); d.rotation.set(0, 0, 0); d.updateMatrix();
        posts.setMatrixAt(i, d.matrix);
        d.position.y = 1.0; d.updateMatrix();
        caps.setMatrixAt(i, d.matrix);
      }
      scene.add(posts, caps);
      const daisyGeo = new T.SphereGeometry(0.14, 6, 4);
      const daisies = new T.InstancedMesh(daisyGeo, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), 900);
      const yellow = new T.Color(0xffe07a), white = new T.Color(0xfffaf0);
      for (let i = 0; i < 900; i++) {
        const a = hash(i) * Math.PI * 2;
        const band = hash(i + 900);
        const r = band < 0.55 ? 17 + hash(i + 1800) * 6.4 : 28.2 + hash(i + 2700) * 15;
        d.position.set(Math.sin(a) * r, 0.18 + hash(i + 3) * 0.25, Math.cos(a) * r);
        if (Math.abs(d.position.x) < 3.4 && d.position.z > 14) d.position.x += 4 * Math.sign(d.position.x || 1);
        d.scale.setScalar(0.8 + hash(i + 5) * 0.8); d.updateMatrix();
        daisies.setMatrixAt(i, d.matrix);
        daisies.setColorAt(i, hash(i + 11) < 0.22 ? yellow : white);
      }
      scene.add(daisies);
      const pampas = new T.InstancedMesh(new T.ConeGeometry(0.35, 2.4, 6), new T.MeshStandardMaterial({ color: 0xecd9b8, roughness: 0.9 }), 110);
      for (let i = 0; i < 110; i++) {
        const a = hash(i + 400) * Math.PI * 2;
        const r = 30 + hash(i + 500) * 13;
        d.position.set(Math.sin(a) * r, 1.2, Math.cos(a) * r);
        d.rotation.set((hash(i) - 0.5) * 0.3, 0, (hash(i + 1) - 0.5) * 0.3);
        d.scale.setScalar(0.7 + hash(i + 2) * 0.6); d.updateMatrix();
        pampas.setMatrixAt(i, d.matrix);
      }
      scene.add(pampas);
    }

    // 등대 외벽 (앞쪽은 단면으로 열려 내부 서가가 보이는 구조)
    {
      const shell = new T.Mesh(new T.CylinderGeometry(R_TOP + 0.5, R_BOTTOM + 0.5, TOWER_H, 64, 1, true, THETA0 - 0.06, THETA_SPAN + 0.12), new T.MeshStandardMaterial({ color: 0xf4e7d2, roughness: 0.8, side: T.DoubleSide }));
      shell.position.y = TOWER_H / 2;
      scene.add(shell);
      // 단면 테두리 기둥 2개
      for (const a of [THETA0 - 0.06, THETA0 + THETA_SPAN + 0.06]) {
        const pillar = new T.Mesh(new T.BoxGeometry(0.9, TOWER_H, 0.9), creamDark);
        const r = (R_BOTTOM + R_TOP) / 2 + 0.2;
        pillar.position.set(Math.sin(a) * r, TOWER_H / 2, Math.cos(a) * r);
        pillar.rotation.y = a;
        scene.add(pillar);
      }
      // 층마다 외벽 띠 + 아치 창문 불빛
      const winGeo = new T.PlaneGeometry(1.3, 1.9);
      const windows = new T.InstancedMesh(winGeo, warmSoft, LEVELS * 6);
      const d = new T.Object3D();
      let wi = 0;
      for (let l = 0; l < LEVELS; l++) {
        const y = floorY(l);
        const band = new T.Mesh(new T.CylinderGeometry(radiusAt(y) + 0.62, radiusAt(y) + 0.62, 0.28, 64, 1, true, THETA0 - 0.06, THETA_SPAN + 0.12), creamDark);
        band.position.y = y;
        scene.add(band);
        for (let k = 0; k < 6; k++) {
          const a = THETA0 + 0.35 + (k / 5) * (THETA_SPAN - 0.7) + (l % 2) * 0.18;
          const r = radiusAt(y + 1.3) + 0.53;
          d.position.set(Math.sin(a) * r, y + 1.3, Math.cos(a) * r);
          d.rotation.set(0, a, 0); d.updateMatrix();
          windows.setMatrixAt(wi++, d.matrix);
        }
      }
      windows.count = wi;
      scene.add(windows);
      // 기단 + 지붕 테라스
      const plinth = new T.Mesh(new T.CylinderGeometry(R_BOTTOM + 1.3, R_BOTTOM + 1.6, 0.7, 64), creamDark);
      plinth.position.y = 0.25;
      scene.add(plinth);
      const roof = new T.Mesh(new T.CylinderGeometry(R_TOP + 1.2, R_TOP + 0.6, 0.6, 64), cream);
      roof.position.y = TOWER_H + 0.3;
      scene.add(roof);
      const rail = new T.Mesh(new T.TorusGeometry(R_TOP + 1.0, 0.07, 6, 64), woodDark);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = TOWER_H + 1.4;
      scene.add(rail);
      // 등불실 (꼭대기 유리 랜턴 + 돔)
      const neck = new T.Mesh(new T.CylinderGeometry(4.2, 5.4, 2.2, 32), cream);
      neck.position.y = TOWER_H + 1.7;
      scene.add(neck);
      lantern = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 3.6, 24), new T.MeshBasicMaterial({ color: 0xffdf9e, transparent: true, opacity: 0.92 }));
      lantern.position.y = TOWER_H + 4.6;
      scene.add(lantern);
      const mullions = new T.InstancedMesh(new T.BoxGeometry(0.14, 3.6, 0.14), woodDark, 12);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        d.position.set(Math.sin(a) * 3.45, TOWER_H + 4.6, Math.cos(a) * 3.45);
        d.rotation.set(0, a, 0); d.updateMatrix();
        mullions.setMatrixAt(i, d.matrix);
      }
      scene.add(mullions);
      const dome = new T.Mesh(new T.SphereGeometry(3.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x6f5a5a, { roughness: 0.5, metalness: 0.3 }));
      dome.position.y = TOWER_H + 6.4;
      scene.add(dome);
      const finial = new T.Mesh(new T.SphereGeometry(0.45, 12, 8), brass);
      finial.position.y = TOWER_H + 10.5;
      scene.add(finial);
      beam = new T.Mesh(new T.ConeGeometry(3.2, 60, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, fog: false }));
      beam.geometry.translate(0, -30, 0);
      beam.rotation.z = Math.PI / 2;
      const beamPivot = new T.Group();
      beamPivot.position.y = TOWER_H + 4.6;
      beamPivot.add(beam);
      scene.add(beamPivot);
      beam.userData.pivot = beamPivot;
    }

    // 내부 서가: 층마다 원형 벽에 4단 × 25열 = 100칸 → 10층 1,000칸
    {
      const frameGeo = new T.BoxGeometry(1.12, 0.5, 0.34);
      frames = new T.InstancedMesh(frameGeo, new T.MeshStandardMaterial({ color: 0xe4cfb1, roughness: 0.72 }), TOTAL);
      glows = new T.InstancedMesh(new T.PlaneGeometry(0.96, 0.38), new T.MeshBasicMaterial({ color: 0xffd896 }), TOTAL);
      const d = new T.Object3D();
      const occupiedByPhoto = PHOTO_KEYS.map(() => []);
      let gi = 0;
      for (let l = 0; l < LEVELS; l++) {
        for (let row = 0; row < ROWS; row++) {
          const y = floorY(l) + 0.62 + row * 0.56;
          const r = radiusAt(y) - 0.2;
          for (let col = 0; col < COLS; col++) {
            const n = row * COLS + col;
            const idx = l * PER_LEVEL + n;
            const a = THETA0 + 0.08 + (col + 0.5) * ((THETA_SPAN - 0.16) / COLS);
            d.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
            d.rotation.set(0, a + Math.PI, 0);
            d.scale.setScalar(1);
            d.updateMatrix();
            frames.setMatrixAt(idx, d.matrix);
            const occupied = hash(idx * 7 + 3) < 0.085;
            const pk = Math.floor(hash(idx + 77) * PHOTO_KEYS.length);
            seatMap[idx] = { level: l, n, id: seatId(l, n), occupied, name: occupied ? DEMO_NAMES[pk] : '', photo: occupied ? `assets/thumbs/${PHOTO_KEYS[pk]}.webp` : '' };
            // 칸 안쪽 면 (빈자리 = 은은한 불빛 / 등록 자리 = 사진)
            d.position.set(Math.sin(a) * (r - 0.19), y, Math.cos(a) * (r - 0.19));
            d.updateMatrix();
            glows.setMatrixAt(gi++, d.matrix);
            if (occupied) {
              d.position.set(Math.sin(a) * (r - 0.21), y, Math.cos(a) * (r - 0.21));
              d.updateMatrix();
              occupiedByPhoto[pk].push(d.matrix.clone());
            }
          }
        }
      }
      glows.count = gi;
      scene.add(frames, glows);
      const loader = new T.TextureLoader();
      PHOTO_KEYS.forEach((k, i) => {
        const list = occupiedByPhoto[i];
        if (!list.length) return;
        const mat = new T.MeshBasicMaterial({ color: 0xffffff });
        loader.load(`assets/thumbs/${k}.webp`, (tex) => { tex.colorSpace = T.SRGBColorSpace; mat.map = tex; mat.needsUpdate = true; });
        const m = new T.InstancedMesh(new T.PlaneGeometry(0.4, 0.36), mat, list.length);
        list.forEach((mx, j) => m.setMatrixAt(j, mx));
        scene.add(m);
        photoMeshes.push(m);
      });
      const empty = seatMap.filter((s) => !s.occupied).length;
      const cnt = document.getElementById('lhCount');
      if (cnt) cnt.textContent = `서가 10층 · 1,000칸 · 빈자리 ${empty.toLocaleString()}칸`;

      selectMesh = new T.Mesh(new T.BoxGeometry(1.3, 0.66, 0.4), new T.MeshBasicMaterial({ color: 0xff9e7a, transparent: true, opacity: 0.45, depthWrite: false }));
      selectMesh.visible = false;
      scene.add(selectMesh);
    }

    // 층 발코니 + 난간 + 나선 계단 + 중앙 아트리움
    {
      const d = new T.Object3D();
      for (let l = 1; l < LEVELS; l++) {
        const y = floorY(l);
        const rOut = radiusAt(y) - 0.38, rIn = rOut - 2.1;
        const deck = new T.Mesh(new T.RingGeometry(rIn, rOut, 64, 1, THETA0 - Math.PI / 2, THETA_SPAN), new T.MeshStandardMaterial({ color: 0xead8bd, roughness: 0.8, side: T.DoubleSide }));
        deck.rotation.x = -Math.PI / 2;
        deck.position.y = y;
        scene.add(deck);
        const edge = new T.Mesh(new T.CylinderGeometry(rIn, rIn, 0.24, 64, 1, true, THETA0, THETA_SPAN), creamDark);
        edge.position.y = y - 0.12;
        scene.add(edge);
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const a = THETA0 + (i / 40) * THETA_SPAN;
          pts.push(new T.Vector3(Math.sin(a) * (rIn + 0.08), y + 0.95, Math.cos(a) * (rIn + 0.08)));
        }
        scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.05, 5, false), woodDark));
        const posts = new T.InstancedMesh(new T.BoxGeometry(0.06, 0.95, 0.06), woodDark, 34);
        for (let i = 0; i < 34; i++) {
          const a = THETA0 + (i / 33) * THETA_SPAN;
          d.position.set(Math.sin(a) * (rIn + 0.08), y + 0.47, Math.cos(a) * (rIn + 0.08));
          d.rotation.set(0, 0, 0); d.updateMatrix();
          posts.setMatrixAt(i, d.matrix);
        }
        scene.add(posts);
      }
      // 나선 계단 (발코니 안쪽을 따라 감아 오르는 계단, 3개 층마다 한 바퀴)
      const steps = (LEVELS - 1) * 16;
      const stepMesh = new T.InstancedMesh(new T.BoxGeometry(1.7, 0.14, 0.62), new T.MeshStandardMaterial({ color: 0xf0e2cb, roughness: 0.75 }), steps);
      const railPts = [];
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const a = THETA0 + 0.2 + t * Math.PI * 2 * ((LEVELS - 1) / 3);
        const y = floorY(0) + t * (floorY(LEVELS - 1) - floorY(0));
        const r = radiusAt(y) - 0.38 - 2.1 - 0.9;
        d.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        d.rotation.set(0, a + Math.PI / 2, 0); d.updateMatrix();
        stepMesh.setMatrixAt(i, d.matrix);
        if (i % 3 === 0) railPts.push(new T.Vector3(Math.sin(a) * (r - 0.85), y + 0.9, Math.cos(a) * (r - 0.85)));
      }
      scene.add(stepMesh);
      scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(railPts), steps, 0.05, 5, false), woodDark));
      // 아트리움 바닥 + 중앙 꽃나무 + 원형 벤치
      const floor = new T.Mesh(new T.CircleGeometry(radiusAt(0.7) - 0.3, 64), M(0xead6b8));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = BASE_Y - 0.02;
      scene.add(floor);
      const inlay = new T.Mesh(new T.RingGeometry(2.6, 3.0, 48), stoneEdge);
      inlay.rotation.x = -Math.PI / 2;
      inlay.position.y = BASE_Y;
      scene.add(inlay);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.22, 0.38, 2.6, 8), wood);
      trunk.position.y = BASE_Y + 1.3;
      scene.add(trunk);
      const blossom = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: 0xfbe4ea, roughness: 0.8 }), 9);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        d.position.set(Math.sin(a) * 0.9 * (i % 3 ? 1 : 0.2), BASE_Y + 2.9 + hash(i) * 0.8, Math.cos(a) * 0.9 * (i % 3 ? 1 : 0.2));
        d.scale.setScalar(0.8 + hash(i + 3) * 0.5); d.rotation.set(0, 0, 0); d.updateMatrix();
        blossom.setMatrixAt(i, d.matrix);
      }
      scene.add(blossom);
      const bench = new T.Mesh(new T.TorusGeometry(2.1, 0.22, 6, 40, Math.PI * 1.6), wood);
      bench.rotation.x = Math.PI / 2;
      bench.rotation.z = Math.PI * 0.7;
      bench.position.y = BASE_Y + 0.42;
      scene.add(bench);
    }

    // 바깥 정원 소품: 공방 오두막, 정자 2개, 정문 아치 추모비, 벤치
    {
      const hut = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(7, 3.4, 5), M(0xe9d7bb));
      body.position.y = 1.7;
      const roofG = new T.ConeGeometry(5.6, 2.2, 4);
      const roofM = new T.Mesh(roofG, M(0x7c6a72, { roughness: 0.7 }));
      roofM.rotation.y = Math.PI / 4;
      roofM.scale.set(1.05, 1, 0.8);
      roofM.position.y = 4.5;
      const glowWin = new T.Mesh(new T.PlaneGeometry(4.6, 1.6), warmSoft);
      glowWin.position.set(0, 1.9, 2.51);
      hut.add(body, roofM, glowWin);
      hut.position.set(27, 0, -16);
      hut.rotation.y = -0.9;
      scene.add(hut);
      for (const [x, z, ry] of [[-25, 6, 0.6], [22, 15, -0.4]]) {
        const pg = new T.Group();
        for (const [px, pz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) {
          const p = new T.Mesh(new T.BoxGeometry(0.25, 2.8, 0.25), wood);
          p.position.set(px, 1.4, pz);
          pg.add(p);
        }
        const top = new T.Mesh(new T.ConeGeometry(3.4, 1.2, 4), M(0x8a5d3d));
        top.rotation.y = Math.PI / 4;
        top.position.y = 3.3;
        const seat = new T.Mesh(new T.BoxGeometry(2.6, 0.18, 0.7), wood);
        seat.position.y = 0.5;
        pg.add(top, seat);
        pg.position.set(x, 0, z);
        pg.rotation.y = ry;
        scene.add(pg);
      }
      const archGeo = new T.CylinderGeometry(1.1, 1.1, 0.7, 24, 1, false, -Math.PI / 2, Math.PI);
      for (const [x, z] of [[-6.5, 33], [6.5, 33]]) {
        const base = new T.Mesh(new T.BoxGeometry(2.2, 1.6, 0.7), cream);
        base.position.set(x, 0.8, z);
        const arch = new T.Mesh(archGeo, cream);
        arch.rotation.x = Math.PI / 2;
        arch.rotation.z = Math.PI / 2;
        arch.position.set(x, 1.6, z);
        const ph = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), warmSoft);
        ph.position.set(x, 1.3, z + 0.36);
        scene.add(base, arch, ph);
      }
      const benchGeo = new T.BoxGeometry(2.4, 0.16, 0.6);
      for (const [x, z, ry] of [[-12, 22, 0.5], [12, 22, -0.5], [-30, -10, 1.8], [33, 2, -1.6]]) {
        const b = new T.Mesh(benchGeo, wood);
        b.position.set(x, 0.55, z);
        b.rotation.y = ry;
        scene.add(b);
      }
    }

    // 조명: 따뜻한 노을 햇빛 + 하늘빛 + 등대 내부 불빛
    scene.add(new T.HemisphereLight(0xffd7c4, 0x8a6f7d, 1.35));
    const sunLight = new T.DirectionalLight(0xffb98a, 2.1);
    sunLight.position.set(-60, 40, -120);
    scene.add(sunLight);
    const front = new T.DirectionalLight(0xffe6d0, 0.9);
    front.position.set(20, 30, 80);
    scene.add(front);
    for (let i = 0; i < 3; i++) {
      const pl = new T.PointLight(0xffc98a, 30, 26, 2);
      pl.position.set(0, floorY(i * 4) + 2.2, -2);
      scene.add(pl);
    }
  }

  // ---------- 입력 (2층일 때만 가로채서 1층 조작과 분리) ----------
  const pointers = new Map();
  let downAt = null, lastPinch = 0;
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  function onCanvas(e) { return active && (e.target === canvas); }
  window.addEventListener('pointerdown', (e) => {
    if (!onCanvas(e)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
    canvas.setPointerCapture?.(e.pointerId);
  }, true);
  window.addEventListener('pointermove', (e) => {
    if (!active || !pointers.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    const p = pointers.get(e.pointerId);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 1) {
      goal.yaw -= dx * 0.006;
      goal.pitch = Math.max(-0.05, Math.min(1.25, goal.pitch + dy * 0.004));
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch) goal.radius = Math.max(9, Math.min(95, goal.radius * (lastPinch / dist)));
      lastPinch = dist;
    }
  }, true);
  const up = (e) => {
    if (!active || !pointers.has(e.pointerId)) return;
    e.stopImmediatePropagation();
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = 0;
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6 && performance.now() - downAt.t < 500) pick(e.clientX, e.clientY);
    downAt = null;
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  for (const type of ['click', 'dblclick', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) {
    window.addEventListener(type, (e) => { if (onCanvas(e)) e.stopImmediatePropagation(); }, true);
  }
  window.addEventListener('wheel', (e) => {
    if (!onCanvas(e)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    goal.radius = Math.max(9, Math.min(95, goal.radius * Math.exp(e.deltaY * 0.0012)));
  }, { capture: true, passive: false });
  window.addEventListener('keydown', (e) => {
    if (!active) return;
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
    const k = e.key.toLowerCase();
    const handled = { arrowleft: () => (goal.yaw += 0.12), a: () => (goal.yaw += 0.12), arrowright: () => (goal.yaw -= 0.12), d: () => (goal.yaw -= 0.12), arrowup: () => focus(focusLevel < 0 ? 0 : Math.min(LEVELS - 1, focusLevel + 1)), w: () => focus(focusLevel < 0 ? 0 : Math.min(LEVELS - 1, focusLevel + 1)), arrowdown: () => focus(focusLevel < 0 ? 0 : Math.max(0, focusLevel - 1)), s: () => focus(focusLevel < 0 ? 0 : Math.max(0, focusLevel - 1)), escape: () => (selected >= 0 ? clearSelection() : showAll()) }[k];
    if (handled) { e.stopImmediatePropagation(); e.preventDefault(); handled(); }
  }, true);
  window.addEventListener('keyup', (e) => { if (active && /^(arrow|[wasd]$)/i.test(e.key)) e.stopImmediatePropagation(); }, true);

  function pick(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(frames, false)[0];
    if (!hit || hit.instanceId == null) return clearSelection();
    select(hit.instanceId);
  }
  function clearSelection() {
    selected = -1;
    if (selectMesh) selectMesh.visible = false;
    card.classList.remove('is-on');
  }
  function select(idx) {
    selected = idx;
    const s = seatMap[idx];
    const m = new T.Matrix4();
    frames.getMatrixAt(idx, m);
    selectMesh.matrix.copy(m);
    selectMesh.matrixAutoUpdate = false;
    selectMesh.visible = true;
    const label = `서가 ${String(s.level + 1).padStart(2, '0')} · ${s.n + 1}번 칸`;
    card.innerHTML = s.occupied
      ? `<div class="lh-row"><img src="${s.photo}" alt=""><div><strong>${s.name}</strong><small>${label} · ${s.id}</small><br><small>예시로 등록된 자리예요</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button></div>`
      : `<div class="lh-row"><div><strong>빈자리 · ${label}</strong><small>등대 별빛 서고 · ${s.id}</small><br><small>노을 바다가 보이는 서가 자리예요</small></div></div><div class="lh-actions"><button type="button" data-act="close">닫기</button><button type="button" class="lh-primary" data-act="reg">이 자리 등록하기</button></div>`;
    card.classList.add('is-on');
    if (focusLevel !== s.level) focus(s.level);
  }
  card.addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'close') clearSelection();
    if (act === 'reg') notify('🗼 2층 등대 별빛 서고 자리 등록은 결제 연동과 함께 곧 열려요.');
  });

  // ---------- 1층 ↔ 2층 전환 버튼 (별빛 기능 독) ----------
  const switchBtn = document.createElement('button');
  switchBtn.type = 'button';
  switchBtn.id = 'slTheme2LighthouseBtn';
  switchBtn.className = 'sl-dock-btn';
  const syncBtn = () => { switchBtn.innerHTML = active ? '<span>🌸 1층 벚꽃 정원</span>' : '<span>🗼 2층 등대 별빛 서고</span>'; };
  syncBtn();
  switchBtn.addEventListener('click', () => setActive(!active));
  const mountBtn = () => {
    const grid = document.querySelector('.sl-dock-grid');
    if (grid && !switchBtn.isConnected) grid.append(switchBtn);
    return !!grid;
  };
  if (!mountBtn()) {
    const iv = setInterval(() => { if (mountBtn()) clearInterval(iv); }, 500);
    setTimeout(() => clearInterval(iv), 30000);
  }

  function setActive(on) {
    if (on && !built) build();
    active = !!on;
    overlay.classList.toggle('is-on', active);
    levelsEl.classList.toggle('is-on', active);
    document.body.classList.toggle('lh-theme2-on', active);
    if (!active) clearSelection();
    else { Object.assign(view, { yaw: -0.5, pitch: 0.5, radius: 80, ty: 14 }); showAll(); goal.yaw = 0; }
    syncBtn();
    notify(active ? '🗼 2층 · 등대 별빛 서고(1,000칸)로 이동했어요.' : '🌸 1층 · 별빛 벚꽃 정원으로 돌아왔어요.');
    try { sessionStorage.setItem('petstarway_theme2_lighthouse', active ? '1' : '0'); } catch {}
  }

  function render(dt, now) {
    if (!built) return;
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    if (Math.abs(camera.aspect - w / h) > 1e-3) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
    const k = 1 - Math.exp(-dt * 4.5);
    for (const key of ['yaw', 'pitch', 'radius', 'ty']) view[key] += (goal[key] - view[key]) * k;
    const cp = Math.cos(view.pitch);
    const fit = camera.aspect < 1 ? Math.min(2.1, 1.05 / camera.aspect) : 1;
    const rad = view.radius * fit;
    camera.position.set(Math.sin(view.yaw) * cp * rad, view.ty + Math.sin(view.pitch) * rad, Math.cos(view.yaw) * cp * rad);
    camera.lookAt(0, view.ty, 0);
    const t = now * 0.001;
    if (beam) beam.userData.pivot.rotation.y = t * 0.45;
    if (lantern) lantern.material.opacity = 0.86 + Math.sin(t * 2.1) * 0.06;
    if (sunGlow) sunGlow.material.opacity = 0.3 + Math.sin(t * 0.7) * 0.05;
    if (waterGlint) waterGlint.material.opacity = 0.75 + Math.sin(t * 1.7) * 0.2;
    renderer.render(scene, camera);
  }

  return {
    get active() { return active; },
    setActive,
    render,
    TOTAL,
  };
}
