import {footPose} from './gait.js';
import * as THREE from '../../vendor/three.module.js';

function hexToRgb(hex) {
  const m = String(hex || '#8d9b80').replace('#', '');
  const full = m.length === 3 ? m.split('').map(c => c + c).join('') : m.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shadeHex(hex, delta) {
  const { r, g, b } = hexToRgb(hex);
  const cl = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${cl(r + delta)}${cl(g + delta)}${cl(b + delta)}`;
}

const fabricTexCache = new Map();
function getFabricTexture(pattern = 'solid', baseHex = '#8d9b80', accentHex = '#ffffff') {
  if (!pattern || pattern === 'solid' || typeof document === 'undefined') return null;
  const key = `${pattern}|${baseHex}|${accentHex}`;
  if (fabricTexCache.has(key)) return fabricTexCache.get(key);

  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (pattern === 'knit') {
    const dark = shadeHex(baseHex, -28);
    const light = shadeHex(baseHex, 26);
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, 0, 4, 256);
      ctx.fillStyle = light;
      ctx.fillRect(x + 14, 0, 3, 256);
      ctx.strokeStyle = light;
      ctx.lineWidth = 3.2;
      for (let y = -16; y < 272; y += 20) {
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 8);
        ctx.lineTo(x + 15, y);
        ctx.lineTo(x + 25, y + 8);
        ctx.stroke();
      }
    }
  } else if (pattern === 'stripe') {
    ctx.fillStyle = accentHex || '#ffffff';
    ctx.globalAlpha = 0.78;
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 12);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'check') {
    ctx.fillStyle = shadeHex(baseHex, -38);
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 256; i += 48) {
      ctx.fillRect(i, 0, 20, 256);
      ctx.fillRect(0, i, 256, 20);
    }
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = accentHex || '#ffe6a8';
    ctx.lineWidth = 3;
    for (let i = 24; i < 256; i += 48) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'star') {
    ctx.fillStyle = accentHex || '#fff4b8';
    const drawStar = (cx, cy, r) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.fill();
    };
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        drawStar(col * 64 + (row % 2 ? 48 : 16), row * 64 + 28, 12);
      }
    }
  } else if (pattern === 'heart') {
    ctx.fillStyle = accentHex || '#ffd6e8';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillText('♥', col * 64 + (row % 2 ? 48 : 16), row * 64 + 32);
      }
    }
  } else if (pattern === 'suit' || pattern === 'tuxedo') {
    // 테일러드 정장 울 원단 핀스트라이프 질감
    const stripe = shadeHex(baseHex, 24);
    ctx.strokeStyle = stripe;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'hanbok') {
    // 은은한 전통 비단 결
    ctx.strokeStyle = shadeHex(baseHex, 30);
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'hoodie') {
    // 포근한 코튼 플리스 결 + 하단 캥거루 포켓 스티치
    ctx.fillStyle = shadeHex(baseHex, -18);
    ctx.fillRect(68, 178, 120, 60);
    ctx.strokeStyle = shadeHex(baseHex, 28);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(68, 178, 120, 60);
  } else if (pattern === 'dress') {
    // 로맨틱 레이스/진주 도트
    ctx.fillStyle = accentHex || '#fff5fa';
    ctx.globalAlpha = 0.55;
    for (let y = 16; y < 256; y += 36) {
      for (let x = 16; x < 256; x += 36) {
        ctx.beginPath();
        ctx.arc(x + ((y / 36) % 2 ? 12 : 0), y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'denim') {
    const light = shadeHex(baseHex, 20);
    const dark = shadeHex(baseHex, -22);
    ctx.strokeStyle = light;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.35;
    for (let i = -256; i < 512; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#e5be78';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(128, 0); ctx.lineTo(128, 256); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark;
    ctx.fillRect(0, 236, 256, 20);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  if (fabricTexCache.size > 48) {
    const oldest = fabricTexCache.keys().next().value;
    fabricTexCache.get(oldest)?.dispose();
    fabricTexCache.delete(oldest);
  }
  fabricTexCache.set(key, tex);
  return tex;
}

// Original stylized visitor + modular AI custom 3D parts & procedural fabric textures.
export function createCharacter(color='#8d9b80'){
  const g=new THREE.Group,cloth=new THREE.MeshStandardMaterial({color,roughness:.92}),skin=new THREE.MeshStandardMaterial({color:'#e4c5a5',roughness:.85}),hair=new THREE.MeshStandardMaterial({color:'#493c33',roughness:.94}),pants=new THREE.MeshStandardMaterial({color:'#d1c6b1',roughness:.93}),shoe=new THREE.MeshStandardMaterial({color:'#eee7d7',roughness:.8}),ink=new THREE.MeshStandardMaterial({color:'#3b3732',roughness:.8});
  function mesh(geo,m,x,y,z,p=g){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
  function ell(r,m,x,y,z,sx=1,sy=1,sz=1,p=g){let o=mesh(new THREE.SphereGeometry(r,20,14),m,x,y,z,p);o.scale.set(sx,sy,sz);return o}
  function capsule(r,len,m,p=g){return mesh(new THREE.CapsuleGeometry(r,len,5,12),m,0,0,0,p)}

  const body=new THREE.Group;g.add(body);body.position.y=.56;
  const profile=[[.16,0],[.22,.03],[.25,.16],[.255,.33],[.235,.43],[.15,.48],[.11,.49]].map(([x,y])=>new THREE.Vector2(x,y));
  const torso=mesh(new THREE.LatheGeometry(profile,24),cloth,0,0,0,body);torso.scale.z=.72;
  ell(.105,skin,0,.49,0,1,.75,1,body);

  const head=new THREE.Group;head.position.y=1.32;g.add(head);
  ell(.30,skin,0,0,0,1,.97,.91,head);
  ell(.31,hair,0,.115,-.025,1,.70,.94,head);
  ell(.18,hair,-.15,.12,.16,1,.48,.5,head);
  ell(.17,hair,.13,.13,.17,1,.43,.5,head);
  for(let x of [-.29,.29])ell(.052,skin,x,-.015,0,.65,1,1,head);
  for(let x of [-.10,.10]){ell(.029,ink,x,-.015,.263,.85,1,.5,head);ell(.009,shoe,x-.006,-.006,.277,.7,.7,.4,head)}
  ell(.025,skin,0,-.065,.28,1,.7,1,head);
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.035,.006,5,16,Math.PI*.65),ink);
  smile.position.set(.025,-.103,.26);smile.rotation.z=Math.PI*1.18;head.add(smile);

  const arms=[];for(let s of [-1,1]){let arm=new THREE.Group;arm.position.set(s*.265,.97,0);g.add(arm);let sleeve=capsule(.082,.17,cloth,arm);sleeve.position.y=-.10;let fore=capsule(.064,.11,cloth,arm);fore.position.set(0,-.275,.01);ell(.061,skin,0,-.37,.015,1,1.08,.9,arm);arm.rotation.z=s*.10;arms.push(arm)}
  const legs=[];for(let s of [-1,1]){let thigh=capsule(.087,.11,pants),shin=capsule(.075,.10,pants),foot=ell(.095,shoe,s*.12,.065,.045,1,.66,1.55);legs.push({s,thigh,shin,foot})}
  const up=new THREE.Vector3(0,1,0);function segment(o,a,b){o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())}

  // ===== 커스텀 3D 모듈형 파츠 (머리띠 7종 · 헤어스타일 4종 · 등/목 코디 파츠 4종 · 안경) =====
  const accMat=new THREE.MeshStandardMaterial({color:'#f4a8cf',roughness:.55}),
        accInnerMat=new THREE.MeshStandardMaterial({color:'#fff2f7',roughness:.72}),
        haloMat=new THREE.MeshStandardMaterial({color:'#ffe596',emissive:'#ffcf66',emissiveIntensity:.85,roughness:.25}),
        wingMat=new THREE.MeshStandardMaterial({color:'#fffdf8',emissive:'#ffeac2',emissiveIntensity:.28,roughness:.35}),
        extraMat=new THREE.MeshStandardMaterial({color:'#f4a8cf',roughness:.68}),
        glassMat=new THREE.MeshStandardMaterial({color:'#d8b46a',metalness:.65,roughness:.28});

  const accessories={};
  const hairStyles={};
  const extraItems={};
  const outfitParts={};
  let glassesGroup=null;
  let femaleFaceGroup=null;
  let accAttached=false;
  const shirtWhiteMat=new THREE.MeshStandardMaterial({color:'#fafbfe',roughness:.55});
  const tieSilkMat=new THREE.MeshStandardMaterial({color:'#b83244',roughness:.36,metalness:.1});
  const goldTrimMat=new THREE.MeshStandardMaterial({color:'#e8c166',metalness:.75,roughness:.28});
  const beltDarkMat=new THREE.MeshStandardMaterial({color:'#232024',roughness:.45});
  const blushMat=new THREE.MeshStandardMaterial({color:'#f498aa',roughness:.9});
  const lipMat=new THREE.MeshStandardMaterial({color:'#d66579',roughness:.65});

  function makeAccMesh(geo,m,x,y,z,p){
    const o=new THREE.Mesh(geo,m);
    o.position.set(x,y,z);
    o.userData.noBatch=true;
    p.add(o);
    return o;
  }

  function attachAccessories(){
    if(accAttached)return;
    accAttached=true;
    const headRoot=new THREE.Group();
    headRoot.userData.noBatch=true;
    head.add(headRoot);

    const bodyRoot=new THREE.Group();
    bodyRoot.userData.noBatch=true;
    body.add(bodyRoot);

    // 1) 토끼 귀 머리띠
    const rabbit=new THREE.Group();
    makeAccMesh(new THREE.TorusGeometry(.275,.018,8,20,Math.PI),accMat,0,.09,0,rabbit);
    for(const s of [-1,1]){
      const ear=makeAccMesh(new THREE.CapsuleGeometry(.052,.19,6,12),accMat,s*.115,.405,.01,rabbit);
      ear.scale.set(1,1,.55);ear.rotation.z=-s*.14;
      const inner=makeAccMesh(new THREE.CapsuleGeometry(.028,.13,6,10),accInnerMat,s*.115,.395,.032,rabbit);
      inner.scale.set(1,1,.45);inner.rotation.z=-s*.14;
    }
    rabbit.visible=false;headRoot.add(rabbit);accessories.rabbit=rabbit;

    // 2) 고양이 귀 머리띠
    const cat=new THREE.Group();
    makeAccMesh(new THREE.TorusGeometry(.275,.016,8,20,Math.PI),accMat,0,.09,0,cat);
    for(const s of [-1,1]){
      const ear=makeAccMesh(new THREE.ConeGeometry(.088,.175,4),accMat,s*.165,.33,.015,cat);
      ear.rotation.z=-s*.26;ear.rotation.y=Math.PI*.25;
      const inner=makeAccMesh(new THREE.ConeGeometry(.048,.11,4),accInnerMat,s*.162,.32,.042,cat);
      inner.rotation.z=-s*.26;inner.rotation.y=Math.PI*.25;
    }
    cat.visible=false;headRoot.add(cat);accessories.cat=cat;

    // 3) 강아지 귀 머리띠 (귀엽게 접힌 플로피 이어)
    const puppy=new THREE.Group();
    makeAccMesh(new THREE.TorusGeometry(.275,.016,8,20,Math.PI),accMat,0,.09,0,puppy);
    for(const s of [-1,1]){
      const ear=makeAccMesh(new THREE.CapsuleGeometry(.068,.16,6,10),accMat,s*.27,.16,.02,puppy);
      ear.scale.set(.62,1,.88);ear.rotation.z=s*.52;
    }
    puppy.visible=false;headRoot.add(puppy);accessories.puppy=puppy;

    // 4) 별빛 천사 링
    const halo=new THREE.Group();
    const ring=makeAccMesh(new THREE.TorusGeometry(.22,.024,10,28),haloMat,0,.43,-.02,halo);
    ring.rotation.x=Math.PI*.48;
    halo.visible=false;headRoot.add(halo);accessories.halo=halo;

    // 5) 미니 왕관
    const crown=new THREE.Group();
    makeAccMesh(new THREE.CylinderGeometry(.13,.11,.085,12),haloMat,0,.325,0,crown);
    for(let i=0;i<5;i++){
      const a=(i/5)*Math.PI*2;
      makeAccMesh(new THREE.ConeGeometry(.034,.078,6),haloMat,Math.cos(a)*.108,.395,Math.sin(a)*.108,crown);
    }
    crown.visible=false;headRoot.add(crown);accessories.crown=crown;

    // 6) 포근 베레모
    const beret=new THREE.Group();
    const cap=makeAccMesh(new THREE.SphereGeometry(.29,20,14),accMat,.03,.275,-.02,beret);
    cap.scale.set(1.06,.34,1.02);cap.rotation.z=-.14;
    const stem=makeAccMesh(new THREE.CapsuleGeometry(.018,.045,4,8),accMat,.05,.38,-.02,beret);
    stem.rotation.z=-.18;
    beret.visible=false;headRoot.add(beret);accessories.beret=beret;

    // 7) 빅 리본 머리띠
    const ribbon=new THREE.Group();
    makeAccMesh(new THREE.TorusGeometry(.275,.016,8,20,Math.PI),accMat,0,.09,0,ribbon);
    makeAccMesh(new THREE.SphereGeometry(.045,10,8),accMat,0,.33,.08,ribbon);
    for(const s of [-1,1]){
      const bow=makeAccMesh(new THREE.ConeGeometry(.085,.16,10),accMat,s*.095,.335,.08,ribbon);
      bow.rotation.z=s*Math.PI*.5;
      bow.scale.set(.72,1,.55);
    }
    ribbon.visible=false;headRoot.add(ribbon);accessories.ribbon=ribbon;

    // ===== 헤어스타일 확장 파츠 (hair 머티리얼 공유) =====
    // 단발 보브컷 (bob)
    const bob=new THREE.Group();
    for(const s of [-1,1]){
      const sideLock=makeAccMesh(new THREE.CapsuleGeometry(.095,.20,6,10),hair,s*.245,-.03,-.02,bob);
      sideLock.scale.set(.72,1,1.12);
    }
    const backBob=makeAccMesh(new THREE.SphereGeometry(.29,16,12),hair,0,-.01,-.09,bob);
    backBob.scale.set(.96,.72,.68);
    bob.visible=false;headRoot.add(bob);hairStyles.bob=bob;

    // 포니테일 (ponytail)
    const ponytail=new THREE.Group();
    makeAccMesh(new THREE.TorusGeometry(.058,.02,8,14),accMat,0,.15,-.26,ponytail);
    const tail=makeAccMesh(new THREE.CapsuleGeometry(.092,.24,6,10),hair,0,.04,-.34,ponytail);
    tail.rotation.x=.55;
    ponytail.visible=false;headRoot.add(ponytail);hairStyles.ponytail=ponytail;

    // 양갈래 트윈테일 (twintail)
    const twintail=new THREE.Group();
    for(const s of [-1,1]){
      makeAccMesh(new THREE.TorusGeometry(.042,.015,8,12),accMat,s*.26,.09,-.08,twintail);
      const twin=makeAccMesh(new THREE.CapsuleGeometry(.074,.22,6,10),hair,s*.31,-.05,-.10,twintail);
      twin.rotation.z=s*.28;
    }
    twintail.visible=false;headRoot.add(twintail);hairStyles.twintail=twintail;

    // 긴 생머리 / 웨이브 롱헤어 (long)
    const longHair=new THREE.Group();
    for(const s of [-1,1]){
      const sideLock=makeAccMesh(new THREE.CapsuleGeometry(.088,.34,6,10),hair,s*.245,-.11,-.02,longHair);
      sideLock.scale.set(.68,1,1.05);
      sideLock.rotation.z=-s*.06;
    }
    const backTop=makeAccMesh(new THREE.SphereGeometry(.305,16,12),hair,0,-.02,-.095,longHair);
    backTop.scale.set(.98,.85,.72);
    const backCurtain=makeAccMesh(new THREE.CylinderGeometry(.25,.30,.40,18),hair,0,-.23,-.12,longHair);
    backCurtain.scale.set(.95,1,.42);
    longHair.visible=false;headRoot.add(longHair);hairStyles.long=longHair;

    // ===== 여성 캐릭터 전용 얼굴 디테일 (속눈썹 · 볼터치 · 장밋빛 립) =====
    femaleFaceGroup=new THREE.Group();
    for(const s of [-1,1]){
      const lash=makeAccMesh(new THREE.BoxGeometry(.032,.009,.012),ink,s*.124,.008,.264,femaleFaceGroup);
      lash.rotation.z=s*.32;
      const lash2=makeAccMesh(new THREE.BoxGeometry(.024,.007,.012),ink,s*.128,-.004,.262,femaleFaceGroup);
      lash2.rotation.z=s*.15;
      const blush=makeAccMesh(new THREE.SphereGeometry(.034,10,8),blushMat,s*.155,-.062,.242,femaleFaceGroup);
      blush.scale.set(1.25,.65,.28);
    }
    const lip=makeAccMesh(new THREE.TorusGeometry(.034,.008,6,14,Math.PI*.65),lipMat,.023,-.103,.261,femaleFaceGroup);
    lip.rotation.z=Math.PI*1.18;
    femaleFaceGroup.visible=false;headRoot.add(femaleFaceGroup);

    // ===== 동그란 3D 안경 (glasses) =====
    glassesGroup=new THREE.Group();
    for(const s of [-1,1]){
      const rim=makeAccMesh(new THREE.TorusGeometry(.068,.010,8,20),glassMat,s*.105,-.012,.278,glassesGroup);
      rim.scale.set(1.06,.96,1);
    }
    const bridge=makeAccMesh(new THREE.CylinderGeometry(.008,.008,.075,6),glassMat,0,-.006,.282,glassesGroup);
    bridge.rotation.z=Math.PI*.5;
    glassesGroup.visible=false;
    headRoot.add(glassesGroup);

    // ===== 등·목 3D 코디 파츠 (wings / scarf / cape / backpack) =====
    // 1) 천사 날개 (wings)
    const wings=new THREE.Group();
    for(const s of [-1,1]){
      for(let f=0;f<4;f++){
        const len=.28-f*.042;
        const feather=makeAccMesh(new THREE.CapsuleGeometry(.038-f*.004,len,5,8),wingMat,s*(.13+f*.055),.34-f*.055,-.175-f*.008,wings);
        feather.rotation.z=s*(-.58-f*.22);
        feather.rotation.y=-s*.22;
      }
    }
    wings.visible=false;bodyRoot.add(wings);extraItems.wings=wings;

    // 2) 포근 니트 목도리 (scarf)
    const scarf=new THREE.Group();
    const neckRing=makeAccMesh(new THREE.TorusGeometry(.165,.052,10,22),extraMat,0,.445,0,scarf);
    neckRing.rotation.x=Math.PI*.5;
    neckRing.scale.set(1,.82,1);
    const scarfTail=makeAccMesh(new THREE.CapsuleGeometry(.044,.19,5,8),extraMat,.085,.30,.155,scarf);
    scarfTail.scale.set(1.1,1,.48);
    scarfTail.rotation.z=-.12;
    scarf.visible=false;bodyRoot.add(scarf);extraItems.scarf=scarf;

    // 3) 별빛 망토 (cape)
    const cape=new THREE.Group();
    const capeMesh=makeAccMesh(new THREE.CylinderGeometry(.15,.31,.52,16,1,true,-Math.PI*.42,Math.PI*.84),extraMat,0,.21,-.06,cape);
    capeMesh.material = extraMat;
    extraMat.side = THREE.DoubleSide;
    capeMesh.rotation.y=Math.PI;
    capeMesh.rotation.x=.16;
    const clasp=makeAccMesh(new THREE.SphereGeometry(.032,10,8),haloMat,0,.44,.16,cape);
    clasp.scale.set(1.2,.8,.5);
    cape.visible=false;bodyRoot.add(cape);extraItems.cape=cape;

    // 4) 미니 백팩 가방 (backpack)
    const backpack=new THREE.Group();
    const packMain=makeAccMesh(new THREE.BoxGeometry(.24,.27,.13),extraMat,0,.25,-.20,backpack);
    packMain.geometry.translate(0,0,0);
    makeAccMesh(new THREE.BoxGeometry(.17,.12,.05),accInnerMat,0,.19,-.265,backpack);
    backpack.visible=false;bodyRoot.add(backpack);extraItems.backpack=backpack;

    // ===== 3D 테일러드 의상 실루엣 파츠 (정장 suit / 턱시도 tuxedo / 한복 hanbok / 후드 hoodie / 드레스 dress) =====
    // A. 정장(suit) & 여성 정장(suitFemale) & 턱시도(tuxedo) 공통 헬퍼
    function buildSuitMesh(mode='suit'){
      const isTuxedo=(mode==='tuxedo');
      const isFemaleSuit=(mode==='suitFemale');
      const grp=new THREE.Group();
      // 1) 화이트 드레스 셔츠/블라우스 칼라 + 앞 V존 플래킷
      const shirtNeck=makeAccMesh(new THREE.TorusGeometry(.118,.026,8,20),shirtWhiteMat,0,.468,.006,grp);
      shirtNeck.rotation.x=Math.PI*.5;
      const shirtFront=makeAccMesh(new THREE.BoxGeometry(.095,.25,.055),shirtWhiteMat,0,.355,.162,grp);
      shirtFront.rotation.x=-.08;

      // 2) 좌·우 3D 테일러드 재킷 라펠 (V자로 벌어지는 입체 깃)
      for(const s of [-1,1]){
        const lapel=makeAccMesh(new THREE.BoxGeometry(.052,.235,.036),cloth,s*.075,.355,.176,grp);
        lapel.rotation.z=s*.30;
        lapel.rotation.y=-s*.18;
      }

      // 3) 넥타이 (정장) 또는 보우타이 (턱시도)
      if(isTuxedo){
        makeAccMesh(new THREE.SphereGeometry(.022,10,8),tieSilkMat,0,.435,.186,grp);
        for(const s of [-1,1]){
          const wing=makeAccMesh(new THREE.ConeGeometry(.032,.068,8),tieSilkMat,s*.042,.435,.185,grp);
          wing.rotation.z=s*Math.PI*.5;
          wing.scale.set(.68,1,.48);
        }
      }else{
        const knot=makeAccMesh(new THREE.SphereGeometry(.025,10,8),tieSilkMat,0,.432,.192,grp);
        knot.scale.set(1.1,.85,.7);
        const tieBody=makeAccMesh(new THREE.BoxGeometry(.038,.175,.018),tieSilkMat,0,.335,.188,grp);
        tieBody.rotation.x=-.08;
        const tieTip=makeAccMesh(new THREE.ConeGeometry(.026,.045,4),tieSilkMat,0,.236,.192,grp);
        tieTip.rotation.z=Math.PI;
        tieTip.rotation.y=Math.PI*.25;
      }

      // 4) 좌측 가슴 실크 포켓 스퀘어 + 재킷 금장 단추 2개 + 허리 가죽 벨트 버클
      const pocket=makeAccMesh(new THREE.BoxGeometry(.048,.024,.014),tieSilkMat,.115,.365,.174,grp);
      pocket.rotation.z=-.12;
      for(const by of [.205,.125]){
        const btn=makeAccMesh(new THREE.CylinderGeometry(.014,.014,.012,12),goldTrimMat,0,by,.184,grp);
        btn.rotation.x=Math.PI*.5;
      }
      const belt=makeAccMesh(new THREE.CylinderGeometry(.192,.182,.04,20),beltDarkMat,0,.042,0,grp);
      belt.scale.z=.74;
      makeAccMesh(new THREE.BoxGeometry(.046,.034,.022),goldTrimMat,0,.042,.142,grp);

      // 5) 재킷 밑단 또는 여성 정장 H라인 펜슬 스커트
      if(isFemaleSuit){
        const skirt=makeAccMesh(new THREE.CylinderGeometry(.182,.222,.22,24),cloth,0,-.065,0,grp);
        skirt.scale.z=.76;
      }else{
        const hem=makeAccMesh(new THREE.CylinderGeometry(.215,.225,.12,24,1,true),cloth,0,-.01,0,grp);
        hem.scale.z=.74;
      }
      return grp;
    }

    const suitGrp=buildSuitMesh('suit');
    suitGrp.visible=false;bodyRoot.add(suitGrp);outfitParts.suit=suitGrp;

    const suitFemaleGrp=buildSuitMesh('suitFemale');
    suitFemaleGrp.visible=false;bodyRoot.add(suitFemaleGrp);outfitParts.suitFemale=suitFemaleGrp;

    const tuxedoGrp=buildSuitMesh('tuxedo');
    tuxedoGrp.visible=false;bodyRoot.add(tuxedoGrp);outfitParts.tuxedo=tuxedoGrp;

    // B. 한복 (hanbok): 전통 흰 동정 V칼라 + 가슴 고름 리본 + 쾌자/치마 매듭
    const hanbokGrp=new THREE.Group();
    for(const s of [-1,1]){
      const dongjeong=makeAccMesh(new THREE.BoxGeometry(.032,.22,.028),shirtWhiteMat,s*.055,.375,.175,hanbokGrp);
      dongjeong.rotation.z=s*.36;
    }
    makeAccMesh(new THREE.SphereGeometry(.028,10,8),tieSilkMat,.06,.31,.192,hanbokGrp);
    const goreumA=makeAccMesh(new THREE.BoxGeometry(.036,.19,.016),tieSilkMat,.05,.21,.192,hanbokGrp);
    goreumA.rotation.z=.22;
    const goreumB=makeAccMesh(new THREE.BoxGeometry(.032,.15,.016),tieSilkMat,.095,.23,.188,hanbokGrp);
    goreumB.rotation.z=-.14;
    hanbokGrp.visible=false;bodyRoot.add(hanbokGrp);outfitParts.hanbok=hanbokGrp;

    // C. 후드티 (hoodie): 뒤 목선 입체 후드 모자 + 앞 스트링 끈 2줄
    const hoodieGrp=new THREE.Group();
    const hoodCollar=makeAccMesh(new THREE.TorusGeometry(.14,.045,10,20,Math.PI*1.35),cloth,0,.465,-.03,hoodieGrp);
    hoodCollar.rotation.x=Math.PI*.42;
    hoodCollar.rotation.z=-Math.PI*.18;
    for(const s of [-1,1]){
      makeAccMesh(new THREE.CylinderGeometry(.007,.007,.15,6),shirtWhiteMat,s*.05,.36,.176,hoodieGrp);
    }
    hoodieGrp.visible=false;bodyRoot.add(hoodieGrp);outfitParts.hoodie=hoodieGrp;

    // D. 원피스/드레스 (dress): 플레어 A라인 스커트 + 진주 허리 리본
    const dressGrp=new THREE.Group();
    const skirt=makeAccMesh(new THREE.CylinderGeometry(.175,.31,.24,24),cloth,0,-.06,0,dressGrp);
    skirt.scale.z=.78;
    const sash=makeAccMesh(new THREE.CylinderGeometry(.182,.182,.038,24),tieSilkMat,0,.058,0,dressGrp);
    sash.scale.z=.74;
    makeAccMesh(new THREE.SphereGeometry(.026,10,8),shirtWhiteMat,0,.058,.145,dressGrp);
    dressGrp.visible=false;bodyRoot.add(dressGrp);outfitParts.dress=dressGrp;
  }

  function applyAppearance(opts={}){
    const hexRe=/^#[0-9a-fA-F]{6}$/;
    const clothHex = hexRe.test(opts.cloth||'') ? opts.cloth : '#8d9b80';
    const pantsHex = hexRe.test(opts.pants||'') ? opts.pants : '#d1c6b1';
    const accColorHex = hexRe.test(opts.accessoryColor||'') ? opts.accessoryColor : '#f4a8cf';

    const cPattern = opts.clothPattern || 'solid';
    const pPattern = opts.pantsPattern || 'solid';

    const clothTex = getFabricTexture(cPattern, clothHex, accColorHex);
    if (clothTex) {
      cloth.color.set('#ffffff');
      cloth.map = clothTex;
    } else {
      cloth.map = null;
      cloth.color.set(clothHex);
    }
    cloth.needsUpdate = true;

    const pantsTex = getFabricTexture(pPattern, pantsHex, '#ffffff');
    if (pantsTex) {
      pants.color.set('#ffffff');
      pants.map = pantsTex;
    } else {
      pants.map = null;
      pants.color.set(pantsHex);
    }
    pants.needsUpdate = true;

    if(hexRe.test(opts.hair||''))hair.color.set(opts.hair);
    if(hexRe.test(opts.skin||''))skin.color.set(opts.skin);
    if(hexRe.test(opts.shoe||''))shoe.color.set(opts.shoe);
    if(hexRe.test(accColorHex)){
      accMat.color.set(accColorHex);
      haloMat.color.set(accColorHex);
      haloMat.emissive.set(accColorHex);
      extraMat.color.set(hexRe.test(opts.extraColor||'') ? opts.extraColor : accColorHex);
      tieSilkMat.color.set(accColorHex);
    }
    if(!accAttached)attachAccessories();
    if(typeof opts.accessory==='string'){
      for(const [k,grp]of Object.entries(accessories))grp.visible=(k===opts.accessory);
    }
    const wantedHair = opts.hairStyle || 'default';
    for(const [k,grp]of Object.entries(hairStyles))grp.visible=(k===wantedHair);

    const isFemale = opts.gender === 'female' || (opts.gender !== 'male' && (wantedHair === 'long' || wantedHair === 'ponytail' || wantedHair === 'twintail'));
    if(femaleFaceGroup) femaleFaceGroup.visible = isFemale;

    const wantedExtra = opts.extra || 'none';
    for(const [k,grp]of Object.entries(extraItems))grp.visible=(k===wantedExtra);

    const effectiveOutfitKey = (cPattern === 'suit' && isFemale) ? 'suitFemale' : cPattern;
    for(const [k,grp]of Object.entries(outfitParts))grp.visible=(k===effectiveOutfitKey);

    if(glassesGroup) glassesGroup.visible = Boolean(opts.glasses);
  }

  let smooth=0,nod=0,sitting=false;
  function update(dt,speed=0,phase=0,time=0){
    smooth+=(Math.min(1,speed/1.65)-smooth)*(1-Math.exp(-dt*12));
    nod=Math.max(0,nod-dt);
    body.position.y=(sitting?.70:.56)+Math.sin(phase*2)*.009*smooth+Math.sin(time*1.6)*.003;
    head.rotation.x=nod>0?Math.sin((1.1-nod)*Math.PI*2)*.12:0;
    head.position.y=(sitting?1.46:1.32)+Math.sin(phase*2)*.006*smooth;
    arms.forEach((a,i)=>{a.position.y=sitting?1.11:.97;a.rotation.x=sitting?-.35:-Math.cos(phase+i*Math.PI)*.25*smooth;});
    for(let {s,thigh,shin,foot} of legs){
      let p=phase+(s<0?0:Math.PI),pose=footPose(p,smooth),fz=sitting?.34:pose.z,fy=(sitting?.20:.065)+pose.lift;
      const hip=new THREE.Vector3(s*.12,sitting?.68:.54,0),ankle=new THREE.Vector3(s*.12,fy+.03,fz),d=Math.min(.455,hip.distanceTo(ankle)),mid=hip.clone().add(ankle).multiplyScalar(.5),bend=Math.sqrt(Math.max(0,.23*.23-d*d/4));
      mid.z+=bend;segment(thigh,hip,mid);segment(shin,mid,ankle);foot.position.set(s*.12,fy,fz+.04);foot.rotation.x=-Math.max(0,Math.sin(p))*.14*smooth;
    }
  }
  update(1,0,0,0);
  return{g,setSitting(value){sitting=value;},body:torso,limbs:[],update,nod(){nod=1.1},attachAccessories,applyAppearance};
}
