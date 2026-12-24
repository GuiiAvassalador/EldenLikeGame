import * as THREE from 'three';
import type { RigHandles } from './models';

export interface BellGiantRigHandles {
  torsoPivot: THREE.Group;
  bellPivot: THREE.Group;
  bellClapperPivot: THREE.Group;
  cloakFrontL: THREE.Group;
  cloakFrontR: THREE.Group;
  cloakSideL: THREE.Group;
  cloakSideR: THREE.Group;
  cloakBackPivots: THREE.Group[];
  hairPivots: THREE.Group[];
  chainLeftPivots: THREE.Group[];
  chainRightPivots: THREE.Group[];
  leftHandGrabAnchor: THREE.Object3D;
  axeBladeTipAnchor: THREE.Object3D;
  grabGlowMesh: THREE.Mesh;
  grabGlowMat: THREE.MeshBasicMaterial;
}

interface SharedBellGiantTextures {
  cloakMap: THREE.CanvasTexture;
  cloakAlpha: THREE.CanvasTexture;
  cloakBump: THREE.CanvasTexture;
  hairMap: THREE.CanvasTexture;
  hairAlpha: THREE.CanvasTexture;
  skinMap: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  bellMap: THREE.CanvasTexture;
  bellBump: THREE.CanvasTexture;
  axeBladeMap: THREE.CanvasTexture;
  axeBladeBump: THREE.CanvasTexture;
}

let sharedBellGiantTex: SharedBellGiantTextures | null = null;

function hash1(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getSharedBellGiantTextures(): SharedBellGiantTextures {
  if (sharedBellGiantTex) return sharedBellGiantTex;

  const size = 256;

  // 1. Tattered light-grey / dirty off-white mantle cloth with subtle ornate weave & shredded bottom fringes
  const cCol = document.createElement('canvas');
  cCol.width = size;
  cCol.height = size;
  const cc = cCol.getContext('2d')!;

  const cAlp = document.createElement('canvas');
  cAlp.width = size;
  cAlp.height = size;
  const ca = cAlp.getContext('2d')!;

  const cBmp = document.createElement('canvas');
  cBmp.width = size;
  cBmp.height = size;
  const cb = cBmp.getContext('2d')!;

  const cloakGrad = cc.createLinearGradient(0, 0, 0, size);
  cloakGrad.addColorStop(0, '#cfd2cf');
  cloakGrad.addColorStop(0.35, '#babdb9');
  cloakGrad.addColorStop(0.75, '#969994');
  cloakGrad.addColorStop(1, '#6f716c');
  cc.fillStyle = cloakGrad;
  cc.fillRect(0, 0, size, size);

  ca.fillStyle = '#000000';
  ca.fillRect(0, 0, size, size);
  ca.fillStyle = '#ffffff';
  ca.fillRect(0, 0, size, Math.floor(size * 0.64));

  cb.fillStyle = '#787878';
  cb.fillRect(0, 0, size, size);

  // Subtle woven embroidery/damask lines on upper mantle
  for (let y = 0; y < size * 0.45; y += 6) {
    cc.strokeStyle = y % 12 === 0 ? 'rgba(235, 238, 236, 0.28)' : 'rgba(92, 96, 98, 0.22)';
    cc.lineWidth = 1.4;
    cc.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const wy = y + Math.sin(x * 0.14 + y * 0.2) * 2.5;
      if (x === 0) cc.moveTo(x, wy);
      else cc.lineTo(x, wy);
    }
    cc.stroke();
  }

  // Vertical fabric folds, tears, and long tattered strips reaching the bottom
  for (let i = 0; i < 64; i++) {
    const x0 = (i / 64) * size + (hash1(i * 3.1) - 0.5) * 4;
    const drift = (hash1(i * 7.3) - 0.5) * 10;
    const reach = size * (0.68 + hash1(i * 11.7) * 0.31);
    const w = 2.6 + hash1(i * 5.9) * 5.2;

    const shade = Math.round((hash1(i * 13.3) - 0.5) * 34);
    const tone = Math.max(96, Math.min(224, 178 + shade));
    cc.strokeStyle = `rgba(${tone}, ${tone + 1}, ${tone - 2}, 0.78)`;
    cc.lineWidth = w;
    cc.beginPath();
    cc.moveTo(x0, 0);
    cc.quadraticCurveTo(x0 + drift * 0.45, size * 0.52, x0 + drift, reach);
    cc.stroke();

    // Crease shadow
    cc.strokeStyle = 'rgba(42, 45, 48, 0.42)';
    cc.lineWidth = 1.3;
    cc.beginPath();
    cc.moveTo(x0 + w * 0.48, 0);
    cc.quadraticCurveTo(x0 + w * 0.48 + drift * 0.45, size * 0.52, x0 + w * 0.48 + drift, reach * 0.94);
    cc.stroke();

    // Shredded cloth ribbons in alpha map
    ca.strokeStyle = '#ffffff';
    ca.lineWidth = w + 1.8;
    ca.beginPath();
    ca.moveTo(x0, size * 0.52);
    ca.quadraticCurveTo(x0 + drift * 0.45, size * 0.72, x0 + drift, reach);
    ca.stroke();

    cb.strokeStyle = i % 2 === 0 ? 'rgba(210,210,210,0.65)' : 'rgba(55,55,55,0.58)';
    cb.lineWidth = w * 0.8;
    cb.beginPath();
    cb.moveTo(x0, 0);
    cb.quadraticCurveTo(x0 + drift * 0.45, size * 0.52, x0 + drift, reach);
    cb.stroke();
  }

  // Deep triangular tears chewed into the lower hem
  for (let i = 0; i < 12; i++) {
    const nx = ((i + 0.4) / 12) * size + (hash1(i * 19.1) - 0.5) * 10;
    const ny = size * (0.56 + hash1(i * 23.7) * 0.14);
    const halfW = 4.5 + hash1(i * 29.3) * 7;
    ca.fillStyle = '#000000';
    ca.beginPath();
    ca.moveTo(nx - halfW, size);
    ca.lineTo(nx, ny);
    ca.lineTo(nx + halfW, size);
    ca.closePath();
    ca.fill();
  }

  // Road soot & damp village mud along the bottom 30%
  for (let i = 0; i < 22; i++) {
    const px = hash1(i * 41.3) * size;
    const py = size * (0.64 + hash1(i * 47.9) * 0.34);
    const r = 10 + hash1(i * 53.1) * 18;
    const g = cc.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, 'rgba(42, 41, 38, 0.55)');
    g.addColorStop(1, 'rgba(42, 41, 38, 0)');
    cc.fillStyle = g;
    cc.beginPath();
    cc.arc(px, py, r, 0, Math.PI * 2);
    cc.fill();
  }

  const cloakMap = new THREE.CanvasTexture(cCol);
  cloakMap.colorSpace = THREE.SRGBColorSpace;
  cloakMap.wrapS = THREE.RepeatWrapping;
  cloakMap.wrapT = THREE.ClampToEdgeWrapping;

  const cloakAlpha = new THREE.CanvasTexture(cAlp);
  cloakAlpha.wrapS = THREE.RepeatWrapping;
  cloakAlpha.wrapT = THREE.ClampToEdgeWrapping;

  const cloakBump = new THREE.CanvasTexture(cBmp);
  cloakBump.wrapS = THREE.RepeatWrapping;
  cloakBump.wrapT = THREE.ClampToEdgeWrapping;

  // 2. Long wispy silver-grey / grizzled hair strands
  const hCol = document.createElement('canvas');
  hCol.width = 128;
  hCol.height = 256;
  const hc = hCol.getContext('2d')!;

  const hAlp = document.createElement('canvas');
  hAlp.width = 128;
  hAlp.height = 256;
  const ha = hAlp.getContext('2d')!;

  hc.fillStyle = '#8b9197';
  hc.fillRect(0, 0, 128, 256);
  ha.fillStyle = '#000000';
  ha.fillRect(0, 0, 128, 256);
  ha.fillStyle = '#ffffff';
  ha.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 68; i++) {
    const x0 = (i / 68) * 128;
    const drift = (hash1(i * 9.1 + 100) - 0.5) * 12;
    const reach = 148 + hash1(i * 15.7 + 100) * 106;
    const tone = 154 + Math.round((hash1(i * 21.3 + 100) - 0.5) * 62);
    hc.strokeStyle = `rgba(${tone}, ${tone + 3}, ${tone + 6}, 0.88)`;
    hc.lineWidth = 1.4 + hash1(i * 7.7) * 2.0;
    hc.beginPath();
    hc.moveTo(x0, 0);
    hc.quadraticCurveTo(x0 + drift * 0.5, 118, x0 + drift, reach);
    hc.stroke();

    ha.strokeStyle = '#ffffff';
    ha.lineWidth = 2.0 + hash1(i * 11.1) * 2.2;
    ha.beginPath();
    ha.moveTo(x0, 96);
    ha.quadraticCurveTo(x0 + drift * 0.5, 165, x0 + drift, reach);
    ha.stroke();
  }

  const hairMap = new THREE.CanvasTexture(hCol);
  hairMap.colorSpace = THREE.SRGBColorSpace;
  hairMap.wrapS = THREE.RepeatWrapping;
  hairMap.wrapT = THREE.ClampToEdgeWrapping;

  const hairAlpha = new THREE.CanvasTexture(hAlp);
  hairAlpha.wrapS = THREE.RepeatWrapping;
  hairAlpha.wrapT = THREE.ClampToEdgeWrapping;

  // 3. Dark cadaverous blue-grey / blackened skin with gaunt sinew & rib striations
  const sCol = document.createElement('canvas');
  sCol.width = size;
  sCol.height = size;
  const sc = sCol.getContext('2d')!;

  const sBmp = document.createElement('canvas');
  sBmp.width = size;
  sBmp.height = size;
  const sb = sBmp.getContext('2d')!;

  sc.fillStyle = '#252c38';
  sc.fillRect(0, 0, size, size);
  sb.fillStyle = '#707070';
  sb.fillRect(0, 0, size, size);

  for (let i = 0; i < 90; i++) {
    const x = hash1(i * 17.1 + 200) * size;
    const y = hash1(i * 23.9 + 200) * size;
    const r = 8 + hash1(i * 31.7 + 200) * 22;
    const light = i % 3 === 0;
    const g = sc.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, light ? 'rgba(68, 79, 96, 0.34)' : 'rgba(14, 17, 23, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sc.fillStyle = g;
    sc.beginPath();
    sc.arc(x, y, r, 0, Math.PI * 2);
    sc.fill();
  }
  // Stretched vertical sinew fibers
  for (let i = 0; i < 48; i++) {
    const x = hash1(i * 43.1 + 220) * size;
    sc.strokeStyle = i % 2 === 0 ? 'rgba(84, 96, 114, 0.22)' : 'rgba(12, 14, 19, 0.36)';
    sc.lineWidth = 1.6;
    sc.beginPath();
    sc.moveTo(x, 0);
    sc.lineTo(x + (hash1(i * 51.3) - 0.5) * 14, size);
    sc.stroke();

    sb.strokeStyle = i % 2 === 0 ? 'rgba(185,185,185,0.45)' : 'rgba(42,42,42,0.5)';
    sb.lineWidth = 1.8;
    sb.beginPath();
    sb.moveTo(x, 0);
    sb.lineTo(x + (hash1(i * 51.3) - 0.5) * 14, size);
    sb.stroke();
  }

  const skinMap = new THREE.CanvasTexture(sCol);
  skinMap.colorSpace = THREE.SRGBColorSpace;
  skinMap.wrapS = THREE.RepeatWrapping;
  skinMap.wrapT = THREE.RepeatWrapping;

  const skinBump = new THREE.CanvasTexture(sBmp);
  skinBump.wrapS = THREE.RepeatWrapping;
  skinBump.wrapT = THREE.RepeatWrapping;

  // 4. Aged hammered bronze / tarnished brass chest bell texture
  const bCol = document.createElement('canvas');
  bCol.width = 128;
  bCol.height = 128;
  const bc = bCol.getContext('2d')!;

  const bBmp = document.createElement('canvas');
  bBmp.width = 128;
  bBmp.height = 128;
  const bb = bBmp.getContext('2d')!;

  const bellGrad = bc.createLinearGradient(0, 0, 0, 128);
  bellGrad.addColorStop(0, '#786132');
  bellGrad.addColorStop(0.45, '#a88c4b');
  bellGrad.addColorStop(0.82, '#8b7139');
  bellGrad.addColorStop(1, '#584725');
  bc.fillStyle = bellGrad;
  bc.fillRect(0, 0, 128, 128);
  bb.fillStyle = '#808080';
  bb.fillRect(0, 0, 128, 128);

  // Engraved ornamental bands & verdigris tarnish
  for (const bandY of [28, 86, 106]) {
    bc.fillStyle = 'rgba(218, 192, 124, 0.45)';
    bc.fillRect(0, bandY, 128, 4);
    bc.fillStyle = 'rgba(34, 28, 15, 0.55)';
    bc.fillRect(0, bandY + 4, 128, 2);
    bb.fillStyle = '#d4d4d4';
    bb.fillRect(0, bandY, 128, 4);
  }
  for (let i = 0; i < 36; i++) {
    const px = hash1(i * 19.3 + 400) * 128;
    const py = hash1(i * 29.7 + 400) * 128;
    const r = 3 + hash1(i * 37.1 + 400) * 9;
    bc.fillStyle = i % 3 === 0 ? 'rgba(62, 82, 64, 0.3)' : 'rgba(36, 28, 14, 0.28)';
    bc.beginPath();
    bc.arc(px, py, r, 0, Math.PI * 2);
    bc.fill();
  }

  const bellMap = new THREE.CanvasTexture(bCol);
  bellMap.colorSpace = THREE.SRGBColorSpace;
  bellMap.wrapS = THREE.RepeatWrapping;
  bellMap.wrapT = THREE.ClampToEdgeWrapping;

  const bellBump = new THREE.CanvasTexture(bBmp);
  bellBump.wrapS = THREE.RepeatWrapping;
  bellBump.wrapT = THREE.ClampToEdgeWrapping;

  // 5. Colossal dark forged iron axe blade heavily stained with dried dark blood
  const aCol = document.createElement('canvas');
  aCol.width = size;
  aCol.height = size;
  const ac = aCol.getContext('2d')!;

  const aBmp = document.createElement('canvas');
  aBmp.width = size;
  aBmp.height = size;
  const ab = aBmp.getContext('2d')!;

  const bladeGrad = ac.createLinearGradient(0, 0, size, 0);
  bladeGrad.addColorStop(0, '#3e4248');
  bladeGrad.addColorStop(0.55, '#595f68');
  bladeGrad.addColorStop(0.88, '#737982');
  bladeGrad.addColorStop(1, '#9298a1');
  ac.fillStyle = bladeGrad;
  ac.fillRect(0, 0, size, size);

  ab.fillStyle = '#7c7c7c';
  ab.fillRect(0, 0, size, size);

  // Forged metal pitting & drag scratches
  for (let i = 0; i < 70; i++) {
    const x1 = hash1(i * 13.7 + 600) * size;
    const y1 = hash1(i * 27.3 + 600) * size;
    const len = 14 + hash1(i * 31.1 + 600) * 44;
    ac.strokeStyle = i % 2 === 0 ? 'rgba(204, 210, 218, 0.28)' : 'rgba(24, 26, 30, 0.4)';
    ac.lineWidth = 1.2;
    ac.beginPath();
    ac.moveTo(x1, y1);
    ac.lineTo(x1 + len * 0.85, y1 + (hash1(i * 41.9) - 0.5) * 14);
    ac.stroke();

    ab.strokeStyle = i % 2 === 0 ? 'rgba(205,205,205,0.55)' : 'rgba(35,35,35,0.55)';
    ab.lineWidth = 1.4;
    ab.beginPath();
    ab.moveTo(x1, y1);
    ab.lineTo(x1 + len * 0.85, y1 + (hash1(i * 41.9) - 0.5) * 14);
    ab.stroke();
  }

  // Heavy dried dark crimson blood crust & streaks across the cutting edge
  for (let i = 0; i < 42; i++) {
    const px = size * (0.34 + hash1(i * 53.7 + 700) * 0.66);
    const py = hash1(i * 61.3 + 700) * size;
    const rx = 14 + hash1(i * 67.9 + 700) * 38;
    const ry = 10 + hash1(i * 73.1 + 700) * 28;
    const g = ac.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
    g.addColorStop(0, i % 3 === 0 ? 'rgba(72, 10, 14, 0.88)' : 'rgba(104, 18, 22, 0.72)');
    g.addColorStop(0.6, 'rgba(62, 12, 15, 0.42)');
    g.addColorStop(1, 'rgba(52, 10, 12, 0)');
    ac.fillStyle = g;
    ac.beginPath();
    ac.ellipse(px, py, rx, ry, (hash1(i * 19.7) - 0.5) * 0.8, 0, Math.PI * 2);
    ac.fill();
  }

  const axeBladeMap = new THREE.CanvasTexture(aCol);
  axeBladeMap.colorSpace = THREE.SRGBColorSpace;
  axeBladeMap.wrapS = THREE.ClampToEdgeWrapping;
  axeBladeMap.wrapT = THREE.ClampToEdgeWrapping;

  const axeBladeBump = new THREE.CanvasTexture(aBmp);

  sharedBellGiantTex = {
    cloakMap,
    cloakAlpha,
    cloakBump,
    hairMap,
    hairAlpha,
    skinMap,
    skinBump,
    bellMap,
    bellBump,
    axeBladeMap,
    axeBladeBump,
  };
  return sharedBellGiantTex;
}

/**
 * Builds the South Peninsula Village exclusive towering enemy ("Gigante do Sino"):
 * - ~2.55x player height (~4.55m tall), gaunt & cadaverous dark blue-grey/blackened physique with exposed ribs
 * - Wide-brimmed dark weathered hat over long thin silver-grey hair falling over face & shoulders
 * - Broad light-grey / dirty off-white tattered shawl/mantle hanging in long shredded strips almost to the ground
 * - Large aged bronze/brass chest bell hanging on a heavy rusted chain, swinging continuously with steps
 * - Bare dark clawed feet with soiled ankle wraps & trailing rusted iron chains
 * - Colossal ornate blood-stained battle axe held in one hand, dragging along the ground
 * - Zero dynamic PointLights; lightweight procedural PBR assets for smooth 60 FPS
 */
export function createBellGiantModel(isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  // Unscaled height is ~1.98u -> baseScale 2.30 gives ~4.55u tall (~2.6x player height!)
  const baseScale = isElite ? 2.48 : 2.30;

  const tex = getSharedBellGiantTextures();

  // Per-rig materials so hit-flash never bleeds between the two village giants
  const skinMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x8690a0 : 0x9aa4b4,
    map: tex.skinMap,
    bumpMap: tex.skinBump,
    bumpScale: 0.025,
    roughness: 0.86,
    metalness: 0.06,
  });

  const ribBoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b4452,
    roughness: 0.82,
    metalness: 0.08,
  });

  const eyeSocketMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    roughness: 0.96,
    metalness: 0.02,
  });

  const dimEyeMat = new THREE.MeshStandardMaterial({
    color: 0xaab4be,
    emissive: 0x3b4452,
    emissiveIntensity: 0.35,
    roughness: 0.45,
  });

  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x1d1e22,
    roughness: 0.94,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xd0d5da,
    map: tex.hairMap,
    alphaMap: tex.hairAlpha,
    alphaTest: 0.38,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const mantleSolidMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xc2c5c1 : 0xd6d9d5,
    map: tex.cloakMap,
    bumpMap: tex.cloakBump,
    bumpScale: 0.035,
    roughness: 0.92,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const cloakStripMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xc0c4c0 : 0xd4d7d3,
    map: tex.cloakMap,
    alphaMap: tex.cloakAlpha,
    bumpMap: tex.cloakBump,
    bumpScale: 0.038,
    alphaTest: 0.38,
    roughness: 0.94,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const darkRagMat = new THREE.MeshStandardMaterial({
    color: 0x2c2b2c,
    bumpMap: tex.cloakBump,
    bumpScale: 0.025,
    roughness: 0.95,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xd8c28c,
    map: tex.bellMap,
    bumpMap: tex.bellBump,
    bumpScale: 0.03,
    roughness: 0.42,
    metalness: 0.74,
    side: THREE.DoubleSide,
  });

  const rustChainMat = new THREE.MeshStandardMaterial({
    color: 0x4b3b30,
    roughness: 0.68,
    metalness: 0.62,
  });

  const axeShaftMat = new THREE.MeshStandardMaterial({
    color: 0x2d1e17,
    roughness: 0.86,
    metalness: 0.08,
  });

  const axeFiligreeMat = new THREE.MeshStandardMaterial({
    color: 0x8e959e,
    roughness: 0.42,
    metalness: 0.78,
  });

  const axeBladeMat = new THREE.MeshStandardMaterial({
    color: 0xcfd3d8,
    map: tex.axeBladeMap,
    bumpMap: tex.axeBladeBump,
    bumpScale: 0.032,
    roughness: 0.44,
    metalness: 0.68,
  });

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    trackHit = true
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, mat);
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (trackHit) hitMeshes.push(mesh);
    return mesh;
  };

  // Contact shadow disc grounded under the giant's feet
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 22),
    new THREE.MeshBasicMaterial({
      color: 0x050608,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Pelvis / root body pivot at hip height (y = 1.00 unscaled -> legs reach exactly y = 0)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 1.0, 0);
  root.add(bodyPivot);

  // Emaciated pelvis & layered tattered dark loincloth rags
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.115, 0.13, 0.19, 9), skinMat, [0, 0.02, 0]);
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.138, 0.152, 0.22, 9), darkRagMat, [0, 0.01, 0]);

  const loinFront = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.24, 0.42, 2, 3),
    darkRagMat,
    [0, -0.22, 0.135],
    [0.08, 0, 0],
    false
  );
  loinFront.castShadow = false;
  const loinBack = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.26, 0.44, 2, 3),
    darkRagMat,
    [0, -0.23, -0.135],
    [-0.08, Math.PI, 0],
    false
  );
  loinBack.castShadow = false;

  // === TORSO PIVOT ===
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.11, 0);
  bodyPivot.add(torsoPivot);

  // Very gaunt, sunken abdomen & slender skeletal ribcage
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.105, 0.112, 0.25, 8), skinMat, [0, 0.12, 0]);
  const chestGeo = new THREE.CylinderGeometry(0.175, 0.115, 0.4, 10);
  chestGeo.scale(1.18, 1.0, 0.78);
  addMesh(torsoPivot, chestGeo, skinMat, [0, 0.42, 0.01]);

  // Sculpted exposed rib arches flanking the hollowed sternum (prominent cadaverous detail)
  for (let r = 0; r < 5; r++) {
    const ry = 0.28 + r * 0.064;
    const radX = 0.14 + (r === 2 || r === 3 ? 0.032 : r === 4 ? 0.02 : 0.008);
    const ribGeo = new THREE.TorusGeometry(radX, 0.012, 5, 12, Math.PI * 1.12);
    ribGeo.scale(1.0, 0.66, 0.76);
    addMesh(torsoPivot, ribGeo, ribBoneMat, [0, ry, 0.035], [Math.PI * 0.5 + 0.14, 0, -Math.PI * 0.06], false);
  }
  // Sternum & collarbones
  addMesh(torsoPivot, new THREE.BoxGeometry(0.038, 0.28, 0.034), ribBoneMat, [0, 0.44, 0.125], [0.06, 0, 0], false);
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.018, 0.016, 0.36, 6), ribBoneMat, [0, 0.6, 0.09], [0, 0, Math.PI * 0.5], false);

  // Gaunt elongated neck tilted slightly forward
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.056, 0.074, 0.16, 8), skinMat, [0, 0.67, 0.03], [0.16, 0, 0]);

  // === BROAD TATTERED SHOULDER MANTLE (LIGHT GREY / DIRTY OFF-WHITE) ===
  // Sculpted draped upper shawl framing the shoulders while leaving the central V-chest & bell fully exposed!
  const buildShoulderShawlHalf = (side: -1 | 1): THREE.BufferGeometry => {
    const uSegs = 8;
    const vSegs = 6;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let v = 0; v <= vSegs; v++) {
      const vf = v / vSegs; // 0 = neck collar, 1 = outer draped shoulder hem
      for (let u = 0; u <= uSegs; u++) {
        const uf = u / uSegs; // 0 = front chest lapel (open center), 0.5 = outer shoulder, 1 = center back
        const angle = THREE.MathUtils.lerp(0.32, Math.PI * 0.98, uf) * side;
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle);
        const pleat = Math.sin(uf * Math.PI * 5 + vf * 1.4) * 0.014 * vf;

        const rCollarX = 0.11;
        const rOuterX = 0.37 + Math.sin(uf * Math.PI) * 0.06;
        const rCollarZ = 0.11;
        const rOuterZ = 0.24;

        const rx = THREE.MathUtils.lerp(rCollarX, rOuterX, Math.pow(vf, 0.8)) + pleat;
        const rz = THREE.MathUtils.lerp(rCollarZ, rOuterZ, Math.pow(vf, 0.85)) + pleat;
        const y = 0.66 - Math.pow(vf, 1.35) * (0.28 + Math.sin(uf * Math.PI) * 0.08);

        positions.push(sinA * rx, y, cosA * rz - 0.015);
        uvs.push(uf, vf * 0.58);
      }
    }

    const row = uSegs + 1;
    for (let v = 0; v < vSegs; v++) {
      for (let u = 0; u < uSegs; u++) {
        const a = v * row + u;
        const b = a + 1;
        const c = (v + 1) * row + u;
        const d = c + 1;
        if (side === 1) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  addMesh(torsoPivot, buildShoulderShawlHalf(-1), mantleSolidMat);
  addMesh(torsoPivot, buildShoulderShawlHalf(1), mantleSolidMat);

  // Helper for curved hanging shredded cloak strips anchored cleanly at y = 0 with pre-rotated Y orientation
  const createTatteredCloakPanelGeo = (
    widthTop: number,
    widthBot: number,
    length: number,
    bowOut: number,
    yawY: number
  ): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(1, length, 3, 7);
    const pos = geo.attributes.position;
    const cosY = Math.cos(yawY);
    const sinY = Math.sin(yawY);
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i);
      const frac = 0.5 - ly / length; // 0 = shoulder anchor, 1 = tattered hem near ground
      const w = THREE.MathUtils.lerp(widthTop, widthBot, frac);
      const px = lx * w;
      const py = -frac * length;
      const pz = Math.sin(frac * Math.PI * 0.85) * bowOut - lx * lx * 0.07;
      pos.setX(i, px * cosY + pz * sinY);
      pos.setY(i, py);
      pos.setZ(i, -px * sinY + pz * cosY);
    }
    geo.computeVertexNormals();
    return geo;
  };

  // Front-left & front-right cascading shredded panels framing the exposed chest & bell
  const cloakFrontL = new THREE.Group();
  cloakFrontL.position.set(-0.23, 0.52, 0.16);
  torsoPivot.add(cloakFrontL);
  addMesh(cloakFrontL, createTatteredCloakPanelGeo(0.24, 0.30, 1.24, 0.055, -0.34), cloakStripMat, undefined, undefined, false);

  const cloakFrontR = new THREE.Group();
  cloakFrontR.position.set(0.23, 0.52, 0.16);
  torsoPivot.add(cloakFrontR);
  addMesh(cloakFrontR, createTatteredCloakPanelGeo(0.24, 0.30, 1.24, 0.055, 0.34), cloakStripMat, undefined, undefined, false);

  // Broad lateral tattered cape flanks cascading over the gaunt arms
  const cloakSideL = new THREE.Group();
  cloakSideL.position.set(-0.37, 0.44, 0.0);
  torsoPivot.add(cloakSideL);
  addMesh(cloakSideL, createTatteredCloakPanelGeo(0.34, 0.44, 1.32, 0.08, -Math.PI * 0.5), cloakStripMat, undefined, undefined, false);

  const cloakSideR = new THREE.Group();
  cloakSideR.position.set(0.37, 0.44, 0.0);
  torsoPivot.add(cloakSideR);
  addMesh(cloakSideR, createTatteredCloakPanelGeo(0.34, 0.44, 1.32, 0.08, Math.PI * 0.5), cloakStripMat, undefined, undefined, false);

  // Wide tattered back cloak falling nearly to the ground
  const cloakBackPivots: THREE.Group[] = [];
  const backPanelSpecs: { x: number; y: number; z: number; yawY: number; wt: number; wb: number; len: number }[] = [
    { x: 0, y: 0.47, z: -0.2, yawY: Math.PI, wt: 0.42, wb: 0.56, len: 1.44 },
    { x: -0.25, y: 0.45, z: -0.16, yawY: Math.PI + 0.38, wt: 0.34, wb: 0.44, len: 1.40 },
    { x: 0.25, y: 0.45, z: -0.16, yawY: Math.PI - 0.38, wt: 0.34, wb: 0.44, len: 1.40 },
  ];
  for (const s of backPanelSpecs) {
    const p = new THREE.Group();
    p.position.set(s.x, s.y, s.z);
    torsoPivot.add(p);
    addMesh(p, createTatteredCloakPanelGeo(s.wt, s.wb, s.len, 0.09, s.yawY), cloakStripMat, undefined, undefined, false);
    cloakBackPivots.push(p);
  }

  // === LARGE AGED BRONZE/BRASS CHEST BELL ON HEAVY RUSTED CHAIN ===
  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 0.62, 0.115);
  torsoPivot.add(bellPivot);

  // Heavy V-chain descending from neck to bell crown
  const chainCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.075, 0.02, -0.02),
    new THREE.Vector3(-0.052, -0.09, 0.03),
    new THREE.Vector3(-0.015, -0.19, 0.045),
  ]);
  const chainCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.075, 0.02, -0.02),
    new THREE.Vector3(0.052, -0.09, 0.03),
    new THREE.Vector3(0.015, -0.19, 0.045),
  ]);
  addMesh(bellPivot, new THREE.TubeGeometry(chainCurveL, 8, 0.013, 6, false), rustChainMat, undefined, undefined, false);
  addMesh(bellPivot, new THREE.TubeGeometry(chainCurveR, 8, 0.013, 6, false), rustChainMat, undefined, undefined, false);
  // Decorative suspension ring at top of bell
  addMesh(bellPivot, new THREE.TorusGeometry(0.024, 0.008, 6, 10), rustChainMat, [0, -0.195, 0.045], [0, Math.PI * 0.5, 0], false);

  // Sculpted flared bronze bell via LatheGeometry
  const bellProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.036, -0.004),
    new THREE.Vector2(0.048, -0.025),
    new THREE.Vector2(0.056, -0.07),
    new THREE.Vector2(0.068, -0.12),
    new THREE.Vector2(0.092, -0.162),
    new THREE.Vector2(0.106, -0.184),
    new THREE.Vector2(0.096, -0.188),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, 16);
  addMesh(bellPivot, bellGeo, bellMat, [0, -0.205, 0.045]);

  // Swinging bronze clapper hanging inside the bell mouth
  const bellClapperPivot = new THREE.Group();
  bellClapperPivot.position.set(0, -0.255, 0.045);
  bellPivot.add(bellClapperPivot);
  addMesh(bellClapperPivot, new THREE.CylinderGeometry(0.008, 0.008, 0.14, 5), rustChainMat, [0, -0.07, 0], undefined, false);
  addMesh(bellClapperPivot, new THREE.SphereGeometry(0.024, 7, 6), rustChainMat, [0, -0.145, 0], undefined, false);

  // === HEAD PIVOT: CADAVEROUS SKULL FACE, LONG WISPY GREY HAIR & WIDE-BRIMMED DARK HAT ===
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.76, 0.055);
  torsoPivot.add(headPivot);

  // Gaunt blue-blackened cranium
  const craniumGeo = new THREE.SphereGeometry(0.096, 12, 10);
  craniumGeo.scale(0.84, 1.08, 0.96);
  addMesh(headPivot, craniumGeo, skinMat, [0, 0.03, 0]);

  // Hollow brow, gaunt cheekbones, narrow nose, elongated skeletal jaw
  addMesh(headPivot, new THREE.BoxGeometry(0.125, 0.026, 0.052), skinMat, [0, 0.048, 0.072], [0.1, 0, 0]);
  addMesh(headPivot, new THREE.BoxGeometry(0.022, 0.046, 0.035), skinMat, [0, 0.012, 0.092], [-0.14, 0, 0]);
  addMesh(headPivot, new THREE.SphereGeometry(0.028, 7, 6), skinMat, [-0.046, -0.008, 0.068]);
  addMesh(headPivot, new THREE.SphereGeometry(0.028, 7, 6), skinMat, [0.046, -0.008, 0.068]);
  const jawGeo = new THREE.CylinderGeometry(0.054, 0.034, 0.095, 8);
  jawGeo.scale(0.88, 1.0, 1.02);
  addMesh(headPivot, jawGeo, skinMat, [0, -0.064, 0.034], [0.1, 0, 0]);

  // Sunken dark eye hollows with faint eerie dim eyes
  addMesh(headPivot, new THREE.SphereGeometry(0.02, 6, 5), eyeSocketMat, [-0.031, 0.024, 0.078], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.02, 6, 5), eyeSocketMat, [0.031, 0.024, 0.078], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.008, 5, 5), dimEyeMat, [-0.031, 0.023, 0.095], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.008, 5, 5), dimEyeMat, [0.031, 0.023, 0.095], undefined, false);
  // Gaunt dark mouth hollow
  addMesh(headPivot, new THREE.BoxGeometry(0.046, 0.018, 0.026), eyeSocketMat, [0, -0.055, 0.076], undefined, false);

  // Wide-brimmed dark weathered hat (tilted slightly like the reference image!)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.008, 0.098, -0.004);
  hatGroup.rotation.set(-0.08, 0.06, -0.13);
  headPivot.add(hatGroup);

  // Wavy ragged wide brim
  const brimGeo = new THREE.CylinderGeometry(0.245, 0.258, 0.012, 20, 1, false);
  const bPos = brimGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const vx = bPos.getX(i);
    const vz = bPos.getZ(i);
    const r = Math.hypot(vx, vz);
    if (r > 0.11) {
      const ang = Math.atan2(vz, vx);
      const droop = -0.026 * ((r - 0.11) / 0.145) + Math.sin(ang * 3 + 0.5) * 0.014 + Math.cos(ang * 5) * 0.007;
      const jag = 1 + Math.sin(ang * 9) * 0.045;
      bPos.setX(i, vx * jag);
      bPos.setZ(i, vz * jag);
      bPos.setY(i, bPos.getY(i) + droop);
    }
  }
  brimGeo.computeVertexNormals();
  addMesh(hatGroup, brimGeo, hatMat, [0, 0, 0]);
  // Battered low hat crown
  const crownGeo = new THREE.CylinderGeometry(0.076, 0.108, 0.092, 12);
  addMesh(hatGroup, crownGeo, hatMat, [0, 0.044, 0], [0.04, 0, 0.03]);

  // Long thin silver-grey / grizzled hair locks streaming from beneath the hat over face & shoulders
  const hairPivots: THREE.Group[] = [];
  const hairSpecs: { x: number; y: number; z: number; yawY: number; wt: number; wb: number; len: number }[] = [
    { x: -0.088, y: 0.082, z: 0.062, yawY: -0.52, wt: 0.10, wb: 0.085, len: 0.44 },
    { x: 0.088, y: 0.082, z: 0.062, yawY: 0.52, wt: 0.10, wb: 0.085, len: 0.46 },
    { x: -0.042, y: 0.086, z: 0.092, yawY: -0.22, wt: 0.07, wb: 0.055, len: 0.24 },
    { x: 0.046, y: 0.086, z: 0.090, yawY: 0.25, wt: 0.065, wb: 0.05, len: 0.22 },
    { x: -0.11, y: 0.072, z: -0.01, yawY: -Math.PI * 0.55, wt: 0.14, wb: 0.15, len: 0.48 },
    { x: 0.11, y: 0.072, z: -0.01, yawY: Math.PI * 0.55, wt: 0.14, wb: 0.15, len: 0.48 },
    { x: 0, y: 0.074, z: -0.095, yawY: Math.PI, wt: 0.20, wb: 0.24, len: 0.50 },
  ];
  for (const hs of hairSpecs) {
    const hp = new THREE.Group();
    hp.position.set(hs.x, hs.y, hs.z);
    headPivot.add(hp);
    addMesh(hp, createTatteredCloakPanelGeo(hs.wt, hs.wb, hs.len, 0.032, hs.yawY), hairMat, undefined, undefined, false);
    hairPivots.push(hp);
  }

  // === ELONGATED GAUNT ARMS ===
  const buildArm = (
    side: -1 | 1
  ): { armPivot: THREE.Group; elbowPivot: THREE.Group; handPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.27, 0.56, 0.01);
    torsoPivot.add(armPivot);

    // Bony shoulder & long gaunt upper arm
    addMesh(armPivot, new THREE.SphereGeometry(0.066, 8, 7), skinMat, [0, 0, 0]);
    addMesh(armPivot, new THREE.CylinderGeometry(0.054, 0.044, 0.44, 8), skinMat, [0, -0.22, 0]);
    // Torn dark rag cuff near elbow
    addMesh(armPivot, new THREE.CylinderGeometry(0.052, 0.048, 0.12, 7), darkRagMat, [0, -0.36, 0], undefined, false);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.44, 0);
    armPivot.add(elbowPivot);

    addMesh(elbowPivot, new THREE.SphereGeometry(0.046, 7, 6), skinMat, [0, 0, 0]);
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.044, 0.035, 0.42, 8), skinMat, [0, -0.21, 0.02], [-0.08, 0, 0]);
    // Wrist bandage wrap
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.042, 0.038, 0.09, 7), darkRagMat, [0, -0.37, 0.035], [-0.08, 0, 0], false);

    const handPivot = new THREE.Group();
    handPivot.position.set(0, -0.43, 0.04);
    elbowPivot.add(handPivot);

    // Large skeletal clutching hand with long bony fingers
    addMesh(handPivot, new THREE.BoxGeometry(0.075, 0.11, 0.045), skinMat, [0, -0.055, 0]);
    for (let f = 0; f < 4; f++) {
      const fx = (f - 1.5) * 0.021;
      const fLen = f === 1 || f === 2 ? 0.125 : 0.105;
      addMesh(
        handPivot,
        new THREE.CylinderGeometry(0.0085, 0.0055, fLen, 5),
        skinMat,
        [fx, -0.135, 0.02],
        [0.35, 0, fx * 0.8],
        false
      );
    }
    addMesh(
      handPivot,
      new THREE.CylinderGeometry(0.0095, 0.0065, 0.085, 5),
      skinMat,
      [-side * 0.044, -0.08, 0.032],
      [0.45, 0, -side * 0.6],
      false
    );

    return { armPivot, elbowPivot, handPivot };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Free left-hand grab anchor & subtle telegraph grab glow ring (zero PointLight!)
  const leftHandGrabAnchor = new THREE.Object3D();
  leftHandGrabAnchor.position.set(0, -0.14, 0.09);
  leftArm.handPivot.add(leftHandGrabAnchor);

  const grabGlowMat = new THREE.MeshBasicMaterial({
    color: 0xd97706,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const grabGlowMesh = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.19, 14), grabGlowMat);
  grabGlowMesh.position.set(0, -0.12, 0.08);
  grabGlowMesh.visible = false;
  leftArm.handPivot.add(grabGlowMesh);

  // === COLOSSAL ORNATE BLOOD-STAINED BATTLE AXE (RIGHT HAND) ===
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.10, 0.04);
  rightArm.handPivot.add(weaponPivot);

  // Massive dark timber shaft extending downward/forward so the blade scrapes the ground when walking!
  // Local +Y is grip-upward, local -Y extends long toward the giant axe head at y = -1.16
  addMesh(weaponPivot, new THREE.CylinderGeometry(0.028, 0.033, 1.56, 8), axeShaftMat, [0, -0.52, 0]);
  // Heavy iron butt-cap pommel
  addMesh(weaponPivot, new THREE.CylinderGeometry(0.042, 0.034, 0.09, 8), axeFiligreeMat, [0, 0.25, 0], undefined, false);
  // Ornate carved silver-iron filigree collars & heavy socket banding (matching the reference image!)
  addMesh(weaponPivot, new THREE.CylinderGeometry(0.041, 0.041, 0.075, 10), axeFiligreeMat, [0, -0.12, 0], undefined, false);
  addMesh(weaponPivot, new THREE.CylinderGeometry(0.048, 0.056, 0.28, 10), axeFiligreeMat, [0, -0.82, 0]);
  addMesh(weaponPivot, new THREE.TorusGeometry(0.054, 0.012, 6, 10), axeFiligreeMat, [0, -0.68, 0], [Math.PI * 0.5, 0, 0], false);
  addMesh(weaponPivot, new THREE.TorusGeometry(0.06, 0.013, 6, 10), axeFiligreeMat, [0, -0.96, 0], [Math.PI * 0.5, 0, 0], false);
  // Heavy iron blade housing & brutal rear counter-spike
  addMesh(weaponPivot, new THREE.BoxGeometry(0.11, 0.34, 0.14), axeFiligreeMat, [0, -1.14, 0.02]);
  addMesh(
    weaponPivot,
    new THREE.ConeGeometry(0.046, 0.22, 6),
    axeFiligreeMat,
    [0, -1.14, -0.14],
    [-Math.PI * 0.5, 0, 0],
    false
  );

  // Colossal curved crescent axe blade via ExtrudeGeometry with bevels
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.02, 0.18);
  bladeShape.quadraticCurveTo(0.24, 0.22, 0.42, 0.38);
  bladeShape.quadraticCurveTo(0.56, 0.02, 0.46, -0.44);
  bladeShape.quadraticCurveTo(0.22, -0.24, 0.02, -0.16);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.016,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Center thickness around X=0 and orient blade edge pointing along +Z (forward)
  bladeGeo.translate(0, 0, -0.016);
  bladeGeo.rotateY(-Math.PI * 0.5);
  // Normalize UVs cleanly onto [0..1] so the forged iron + bloodstain texture maps crisply across the crescent
  const bUv = bladeGeo.attributes.uv;
  const bPosAttr = bladeGeo.attributes.position;
  for (let i = 0; i < bUv.count; i++) {
    const pz = bPosAttr.getZ(i);
    const py = bPosAttr.getY(i);
    bUv.setXY(i, THREE.MathUtils.clamp(pz / 0.56, 0, 1), THREE.MathUtils.clamp((py + 0.44) / 0.84, 0, 1));
  }
  addMesh(weaponPivot, bladeGeo, axeBladeMat, [0, -1.14, 0.04]);

  // Tip anchor at the bottom cutting edge of the blade for real-time ground scrape sparks & dust
  const axeBladeTipAnchor = new THREE.Object3D();
  axeBladeTipAnchor.position.set(0, -1.52, 0.42);
  weaponPivot.add(axeBladeTipAnchor);

  // === LONG GAUNT LEGS, BARE FEET & TRAILING ANKLE CHAINS ===
  const buildLeg = (
    side: -1 | 1
  ): { legPivot: THREE.Group; kneePivot: THREE.Group; chainPivots: THREE.Group[] } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.125, -0.04, 0);
    bodyPivot.add(legPivot);

    // Long skeletal thigh
    addMesh(legPivot, new THREE.CylinderGeometry(0.062, 0.048, 0.48, 8), skinMat, [0, -0.24, 0]);
    // Torn knee rag wrap
    addMesh(legPivot, new THREE.CylinderGeometry(0.056, 0.052, 0.14, 7), darkRagMat, [0, -0.44, 0], undefined, false);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.48, 0);
    legPivot.add(kneePivot);

    addMesh(kneePivot, new THREE.SphereGeometry(0.048, 7, 6), skinMat, [0, 0, 0]);
    // Long gaunt shin
    addMesh(kneePivot, new THREE.CylinderGeometry(0.046, 0.036, 0.44, 8), skinMat, [0, -0.22, 0]);
    // Soiled ankle bandage wraps
    addMesh(kneePivot, new THREE.CylinderGeometry(0.048, 0.046, 0.11, 8), darkRagMat, [0, -0.37, 0], undefined, false);
    // Heavy rusted iron ankle shackle cuff
    addMesh(kneePivot, new THREE.TorusGeometry(0.05, 0.014, 6, 12), rustChainMat, [0, -0.41, 0], [Math.PI * 0.5, 0, 0], false);

    // Bare gaunt dark blue-grey foot with long splayed toes resting flush at y = -0.48 (root y = 0)
    addMesh(kneePivot, new THREE.BoxGeometry(0.095, 0.044, 0.21), skinMat, [0, -0.458, 0.055]);
    for (let t = -2; t <= 2; t++) {
      addMesh(
        kneePivot,
        new THREE.CylinderGeometry(0.0085, 0.006, 0.085, 5),
        skinMat,
        [t * 0.02, -0.468, 0.185],
        [Math.PI * 0.5, 0, t * 0.08],
        false
      );
    }

    // Trailing rusted iron chain links dragging behind the ankle along the ground
    const chainPivots: THREE.Group[] = [];
    let parentChain: THREE.Object3D = kneePivot;
    const linkGeo = new THREE.TorusGeometry(0.032, 0.01, 5, 8);
    linkGeo.scale(0.68, 1.35, 1.0);
    for (let c = 0; c < 4; c++) {
      const cp = new THREE.Group();
      if (c === 0) {
        cp.position.set(side * 0.025, -0.445, -0.055);
      } else {
        cp.position.set(0, 0, -0.085);
      }
      parentChain.add(cp);
      addMesh(
        cp,
        linkGeo,
        rustChainMat,
        [0, 0, -0.042],
        [Math.PI * 0.5, c % 2 === 0 ? 0 : Math.PI * 0.5, 0],
        false
      );
      chainPivots.push(cp);
      parentChain = cp;
    }

    return { legPivot, kneePivot, chainPivots };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  root.scale.setScalar(baseScale);

  const bellGiantRig: BellGiantRigHandles = {
    torsoPivot,
    bellPivot,
    bellClapperPivot,
    cloakFrontL,
    cloakFrontR,
    cloakSideL,
    cloakSideR,
    cloakBackPivots,
    hairPivots,
    chainLeftPivots: leftLeg.chainPivots,
    chainRightPivots: rightLeg.chainPivots,
    leftHandGrabAnchor,
    axeBladeTipAnchor,
    grabGlowMesh,
    grabGlowMat,
  };

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    armLPivot: leftArm.armPivot,
    armRPivot: rightArm.armPivot,
    elbowLPivot: leftArm.elbowPivot,
    elbowRPivot: rightArm.elbowPivot,
    legLPivot: leftLeg.legPivot,
    legRPivot: rightLeg.legPivot,
    kneeLPivot: leftLeg.kneePivot,
    kneeRPivot: rightLeg.kneePivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    bellGiantRig,
  };
}
