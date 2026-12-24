import * as THREE from 'three';
import type { RigHandles } from './models';

interface SharedBossTextures {
  maskMap: THREE.CanvasTexture;
  maskBump: THREE.CanvasTexture;
  capeMap: THREE.CanvasTexture;
  capeBump: THREE.CanvasTexture;
  skinMap: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  clubMap: THREE.CanvasTexture;
  clubBump: THREE.CanvasTexture;
}

let sharedBossTex: SharedBossTextures | null = null;

function getSharedBossTextures(): SharedBossTextures {
  if (sharedBossTex) return sharedBossTex;

  // 1. Weathered mid-gray aged iron mask texture with subtle scratches & forged wear
  const mSize = 256;
  const mCol = document.createElement('canvas');
  mCol.width = mSize;
  mCol.height = mSize;
  const mc = mCol.getContext('2d')!;
  const mBmp = document.createElement('canvas');
  mBmp.width = mSize;
  mBmp.height = mSize;
  const mb = mBmp.getContext('2d')!;

  mc.fillStyle = '#9ca6b4';
  mc.fillRect(0, 0, mSize, mSize);
  mb.fillStyle = '#808080';
  mb.fillRect(0, 0, mSize, mSize);

  // Forged steel/iron mottling & light patina
  for (let i = 0; i < 65; i++) {
    const x = (i * 71 + 19) % mSize;
    const y = (i * 113 + 37) % mSize;
    const r = 10 + (i % 24);
    const dark = i % 2 === 0;
    const g = mc.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, dark ? 'rgba(84, 92, 104, 0.26)' : 'rgba(212, 220, 232, 0.24)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    mc.fillStyle = g;
    mc.beginPath();
    mc.arc(x, y, r, 0, Math.PI * 2);
    mc.fill();
  }

  // Fine metallic battle scratches & pitting
  for (let i = 0; i < 42; i++) {
    const x1 = (i * 59 + 11) % mSize;
    const y1 = (i * 83 + 23) % mSize;
    const len = 10 + (i % 26);
    const ang = ((i * 37) % 100) / 100 * Math.PI;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;
    mc.strokeStyle = i % 3 === 0 ? 'rgba(232, 238, 246, 0.42)' : 'rgba(54, 60, 70, 0.42)';
    mc.lineWidth = 0.8 + (i % 2) * 0.5;
    mc.beginPath();
    mc.moveTo(x1, y1);
    mc.lineTo(x2, y2);
    mc.stroke();

    mb.strokeStyle = i % 3 === 0 ? 'rgba(195,195,195,0.45)' : 'rgba(40,40,40,0.55)';
    mb.lineWidth = 1.0;
    mb.beginPath();
    mb.moveTo(x1, y1);
    mb.lineTo(x2, y2);
    mb.stroke();
  }

  const maskMap = new THREE.CanvasTexture(mCol);
  maskMap.colorSpace = THREE.SRGBColorSpace;
  const maskBump = new THREE.CanvasTexture(mBmp);

  // 2. Grimy, weathered dark tattered cape cloth texture
  const cSize = 256;
  const cCol = document.createElement('canvas');
  cCol.width = cSize;
  cCol.height = cSize;
  const cc = cCol.getContext('2d')!;
  const cBmp = document.createElement('canvas');
  cBmp.width = cSize;
  cBmp.height = cSize;
  const cb = cBmp.getContext('2d')!;

  cc.fillStyle = '#252226';
  cc.fillRect(0, 0, cSize, cSize);
  cb.fillStyle = '#808080';
  cb.fillRect(0, 0, cSize, cSize);

  for (let y = 0; y < cSize; y += 3) {
    const v = 34 + ((y * 17) % 14);
    cc.fillStyle = `rgba(${v}, ${v - 2}, ${v + 2}, 0.42)`;
    cc.fillRect(0, y, cSize, 1);
    cb.fillStyle = y % 6 === 0 ? 'rgba(175,175,175,0.48)' : 'rgba(85,85,85,0.48)';
    cb.fillRect(0, y, cSize, 1);
  }
  for (let x = 0; x < cSize; x += 4) {
    cc.fillStyle = 'rgba(15, 13, 16, 0.3)';
    cc.fillRect(x, 0, 1, cSize);
    cb.fillStyle = 'rgba(110,110,110,0.35)';
    cb.fillRect(x, 0, 1, cSize);
  }
  // Dust/mud grime stains near bottom hem
  const grimeGrad = cc.createLinearGradient(0, cSize * 0.55, 0, cSize);
  grimeGrad.addColorStop(0, 'rgba(66, 56, 46, 0)');
  grimeGrad.addColorStop(1, 'rgba(72, 62, 52, 0.52)');
  cc.fillStyle = grimeGrad;
  cc.fillRect(0, 0, cSize, cSize);

  for (let i = 0; i < 36; i++) {
    const px = (i * 67) % cSize;
    const py = (i * 109) % cSize;
    const r = 10 + (i % 18);
    const g = cc.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(78, 69, 58, 0.34)' : 'rgba(12, 10, 14, 0.44)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cc.fillStyle = g;
    cc.beginPath();
    cc.arc(px, py, r, 0, Math.PI * 2);
    cc.fill();
  }

  const capeMap = new THREE.CanvasTexture(cCol);
  capeMap.colorSpace = THREE.SRGBColorSpace;
  capeMap.wrapS = capeMap.wrapT = THREE.RepeatWrapping;
  const capeBump = new THREE.CanvasTexture(cBmp);
  capeBump.wrapS = capeBump.wrapT = THREE.RepeatWrapping;

  // 3. Weathered scarred muscular skin texture
  const sSize = 256;
  const sCol = document.createElement('canvas');
  sCol.width = sSize;
  sCol.height = sSize;
  const sc = sCol.getContext('2d')!;
  const sBmp = document.createElement('canvas');
  sBmp.width = sSize;
  sBmp.height = sSize;
  const sb = sBmp.getContext('2d')!;

  sc.fillStyle = '#856c5e';
  sc.fillRect(0, 0, sSize, sSize);
  sb.fillStyle = '#808080';
  sb.fillRect(0, 0, sSize, sSize);

  for (let i = 0; i < 55; i++) {
    const px = (i * 89) % sSize;
    const py = (i * 53) % sSize;
    const r = 12 + (i % 20);
    const g = sc.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(62, 47, 42, 0.34)' : 'rgba(155, 130, 114, 0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    sc.fillStyle = g;
    sc.beginPath();
    sc.arc(px, py, r, 0, Math.PI * 2);
    sc.fill();
  }
  // Old battle scars & grime streaks
  for (let i = 0; i < 18; i++) {
    const x1 = (i * 47 + 15) % sSize;
    const y1 = (i * 73 + 9) % sSize;
    const x2 = x1 + ((i % 2 === 0 ? 1 : -1) * (12 + (i % 16)));
    const y2 = y1 + 10 + (i % 18);
    sc.strokeStyle = 'rgba(56, 38, 36, 0.38)';
    sc.lineWidth = 1.6;
    sc.beginPath();
    sc.moveTo(x1, y1);
    sc.lineTo(x2, y2);
    sc.stroke();

    sb.strokeStyle = 'rgba(50,50,50,0.45)';
    sb.lineWidth = 2;
    sb.beginPath();
    sb.moveTo(x1, y1);
    sb.lineTo(x2, y2);
    sb.stroke();
  }

  const skinMap = new THREE.CanvasTexture(sCol);
  skinMap.colorSpace = THREE.SRGBColorSpace;
  skinMap.wrapS = skinMap.wrapT = THREE.RepeatWrapping;
  const skinBump = new THREE.CanvasTexture(sBmp);
  skinBump.wrapS = skinBump.wrapT = THREE.RepeatWrapping;

  // 4. Crude heavy rusted-metal greatclub head texture
  const kSize = 256;
  const kCol = document.createElement('canvas');
  kCol.width = kSize;
  kCol.height = kSize;
  const kc = kCol.getContext('2d')!;
  const kBmp = document.createElement('canvas');
  kBmp.width = kSize;
  kBmp.height = kSize;
  const kb = kBmp.getContext('2d')!;

  kc.fillStyle = '#5c524b';
  kc.fillRect(0, 0, kSize, kSize);
  kb.fillStyle = '#808080';
  kb.fillRect(0, 0, kSize, kSize);

  for (let i = 0; i < 95; i++) {
    const px = (i * 43 + 7) % kSize;
    const py = (i * 97 + 13) % kSize;
    const r = 6 + (i % 16);
    kc.fillStyle =
      i % 4 === 0
        ? 'rgba(148, 70, 34, 0.54)'
        : i % 4 === 1
        ? 'rgba(118, 56, 28, 0.48)'
        : i % 4 === 2
        ? 'rgba(46, 42, 40, 0.55)'
        : 'rgba(138, 134, 130, 0.36)';
    kc.beginPath();
    kc.arc(px, py, r, 0, Math.PI * 2);
    kc.fill();

    kb.fillStyle = i % 2 === 0 ? 'rgba(35,35,35,0.65)' : 'rgba(215,215,215,0.55)';
    kb.beginPath();
    kb.arc(px, py, r * 0.85, 0, Math.PI * 2);
    kb.fill();
  }
  // Oxidized corrosion seams & forged cracks
  kc.strokeStyle = 'rgba(48, 24, 14, 0.72)';
  kc.lineWidth = 2.0;
  kb.strokeStyle = 'rgba(20, 20, 20, 0.85)';
  kb.lineWidth = 2.4;
  for (let i = 0; i < 16; i++) {
    let cx = (i * 53) % kSize;
    let cy = (i * 67) % kSize;
    kc.beginPath();
    kb.beginPath();
    kc.moveTo(cx, cy);
    kb.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += ((i + s * 7) % 3 - 1) * 14;
      cy += 9 + ((i + s) % 8);
      kc.lineTo(cx, cy);
      kb.lineTo(cx, cy);
    }
    kc.stroke();
    kb.stroke();
  }

  const clubMap = new THREE.CanvasTexture(kCol);
  clubMap.colorSpace = THREE.SRGBColorSpace;
  clubMap.wrapS = clubMap.wrapT = THREE.RepeatWrapping;
  const clubBump = new THREE.CanvasTexture(kBmp);
  clubBump.wrapS = clubBump.wrapT = THREE.RepeatWrapping;

  sharedBossTex = { maskMap, maskBump, capeMap, capeBump, skinMap, skinBump, clubMap, clubBump };
  return sharedBossTex;
}

function reg(mesh: THREE.Mesh, hitMeshes: THREE.Mesh[], castShadow = true): THREE.Mesh {
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  hitMeshes.push(mesh);
  return mesh;
}

/**
 * Builds the smooth, expressionless oval full-face metal mask matching the 2nd reference image:
 * - Curved oval silhouette tapering gently toward the chin
 * - Smooth nose bridge, subtle brow ridge & cheekbones, faint blank mouth indent
 * - Recessed hollow dark almond eye openings
 */
function buildExpressionlessIronMask(
  maskMat: THREE.MeshStandardMaterial,
  darkVoidMat: THREE.MeshStandardMaterial,
  ironStrapMat: THREE.MeshStandardMaterial,
  hitMeshes: THREE.Mesh[]
): THREE.Group {
  const group = new THREE.Group();

  // Front-facing half-ellipsoid sculpted vertex-by-vertex into a smooth blank human mask
  const geo = new THREE.SphereGeometry(0.24, 28, 24, -Math.PI * 0.5, Math.PI, 0.08, Math.PI - 0.16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Oval proportions (taller face, slightly narrower jaw tapering toward chin)
    const yn = y / 0.24; // -1..1
    const chinTaper = yn < 0 ? 1 + yn * 0.26 : 1 - yn * 0.06;
    x *= 0.84 * chinTaper;
    y *= 1.16;
    z *= 0.54;

    // Gentle nose bridge ridge along center X near middle-lower face
    const noseX = Math.exp(-Math.pow(x / 0.032, 2));
    const noseY = Math.exp(-Math.pow((y + 0.015) / 0.075, 2));
    const noseTip = Math.exp(-Math.pow((y + 0.048) / 0.028, 2)) * noseX;
    z += noseX * noseY * 0.032 + noseTip * 0.022;

    // Subtle smooth brow & cheekbone fullness
    const brow = Math.exp(-Math.pow((y - 0.068) / 0.036, 2)) * (1 - Math.abs(x) * 2.2);
    z += Math.max(0, brow) * 0.014;
    const cheekL = Math.exp(-Math.pow((x + 0.085) / 0.055, 2) - Math.pow((y + 0.035) / 0.055, 2));
    const cheekR = Math.exp(-Math.pow((x - 0.085) / 0.055, 2) - Math.pow((y + 0.035) / 0.055, 2));
    z += (cheekL + cheekR) * 0.015;

    // Subtle eye socket depression around left/right almond eye positions
    const eyeL = Math.exp(-Math.pow((x + 0.068) / 0.038, 2) - Math.pow((y - 0.022) / 0.022, 2));
    const eyeR = Math.exp(-Math.pow((x - 0.068) / 0.038, 2) - Math.pow((y - 0.022) / 0.022, 2));
    z -= (eyeL + eyeR) * 0.022;

    // Faint expressionless closed lip contour
    const lip = Math.exp(-Math.pow(x / 0.046, 2) - Math.pow((y + 0.118) / 0.012, 2));
    z += lip * 0.009;
    const mouthLine = Math.exp(-Math.pow(x / 0.042, 2) - Math.pow((y + 0.122) / 0.005, 2));
    z -= mouthLine * 0.007;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();

  const faceShell = reg(new THREE.Mesh(geo, maskMat), hitMeshes);
  faceShell.position.set(0, 0.01, 0.08);
  group.add(faceShell);

  // Almond-shaped dark hollow eye openings (recessed dark cutouts matching Image 2)
  const eyeShape = new THREE.Shape();
  eyeShape.moveTo(-0.042, 0);
  eyeShape.quadraticCurveTo(0, 0.024, 0.042, 0);
  eyeShape.quadraticCurveTo(0, -0.022, -0.042, 0);
  const eyeGeo = new THREE.ExtrudeGeometry(eyeShape, {
    depth: 0.016,
    bevelEnabled: false,
    curveSegments: 10,
  });

  for (const side of [-1, 1] as const) {
    const eyeCut = new THREE.Mesh(eyeGeo, darkVoidMat);
    eyeCut.position.set(side * 0.07, 0.034, 0.172);
    eyeCut.rotation.y = side * 0.24;
    eyeCut.rotation.z = side * -0.05;
    group.add(eyeCut);

    // Subtle dark metallic rim bevel around each eye opening
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.034, 0.005, 6, 14),
      ironStrapMat
    );
    rimRing.scale.set(1.22, 0.56, 0.7);
    rimRing.position.set(side * 0.07, 0.034, 0.184);
    rimRing.rotation.y = side * 0.24;
    group.add(rimRing);

    // Side metal strap rivets holding the mask onto the head
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 8), ironStrapMat);
    rivet.rotation.z = Math.PI / 2;
    rivet.position.set(side * 0.19, 0.025, 0.085);
    group.add(rivet);
  }

  // Iron & leather head-strap wrapping around the back of the skull
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.016, 6, 18, Math.PI * 1.15), ironStrapMat);
  strap.rotation.x = Math.PI / 2;
  strap.rotation.z = Math.PI * 0.425;
  strap.position.set(0, 0.03, 0.01);
  group.add(strap);

  return group;
}

/**
 * Builds a ragged torn cape panel with irregular jagged slits & bottom edge via ExtrudeGeometry.
 */
function buildTornCapeStrip(
  topW: number,
  botW: number,
  length: number,
  seed: number,
  mat: THREE.MeshStandardMaterial
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-topW * 0.5, 0);
  shape.lineTo(topW * 0.5, 0);

  // Right edge with small frayed notches
  const sideSegs = 4;
  for (let i = 1; i <= sideSegs; i++) {
    const t = i / sideSegs;
    const x = THREE.MathUtils.lerp(topW * 0.5, botW * 0.5, t) + Math.sin(seed * 7 + i * 2.4) * 0.035;
    shape.lineTo(x, -length * t);
  }

  // Jagged torn hem across bottom
  const teeth = 6;
  for (let i = teeth - 1; i >= 1; i--) {
    const frac = i / teeth;
    const bx = THREE.MathUtils.lerp(-botW * 0.5, botW * 0.5, frac);
    const tearDepth = (i % 2 === 1 ? 0.24 : 0.04) + Math.abs(Math.sin(seed * 13 + i * 3.1)) * 0.14;
    shape.lineTo(bx, -length * (1 - tearDepth));
  }

  // Left edge back to top
  for (let i = sideSegs; i >= 1; i--) {
    const t = i / sideSegs;
    const x = THREE.MathUtils.lerp(-topW * 0.5, -botW * 0.5, t) - Math.cos(seed * 5 + i * 2.1) * 0.035;
    shape.lineTo(x, -length * t);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: false,
    curveSegments: 2,
  });
  // Slight gentle outward drape curve along length
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.min(1, Math.max(0, -y / Math.max(0.1, length)));
    pos.setZ(i, pos.getZ(i) - t * t * 0.16);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds the colossal heavy stone/iron greatclub from the 1st reference image:
 * Long reinforced timber/iron shaft with leather grip wraps and an enormous crude irregular rock-iron head.
 */
function buildColossalGreatclub(
  clubHeadMat: THREE.MeshStandardMaterial,
  darkIronMat: THREE.MeshStandardMaterial,
  woodMat: THREE.MeshStandardMaterial,
  leatherMat: THREE.MeshStandardMaterial,
  hitMeshes: THREE.Mesh[]
): THREE.Group {
  const club = new THREE.Group();

  // Long thick wooden/iron-core shaft (origin sits near the upper right-hand grip)
  const shaftLen = 2.55;
  const shaft = reg(
    new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, shaftLen, 10), woodMat),
    hitMeshes
  );
  shaft.position.y = 0.42;
  club.add(shaft);

  // Heavy iron pommel cap & reinforcement collars along shaft
  const pommel = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.18, 8), darkIronMat);
  pommel.rotation.x = Math.PI;
  pommel.position.y = -0.92;
  club.add(pommel);

  for (const ry of [-0.62, -0.18, 0.25, 0.82, 1.18]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.09, 10), darkIronMat);
    band.position.y = ry;
    club.add(band);
  }

  // Diagonal worn leather grip wraps (two-handed grip zones)
  for (let i = 0; i < 8; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 6, 10), leatherMat);
    wrap.rotation.x = Math.PI * 0.44;
    wrap.rotation.y = i * 0.4;
    wrap.position.y = -0.52 + i * 0.11;
    club.add(wrap);
  }

  // Enormous crude, lumpy, irregular solid stone/iron club head (sculpted displaced icosahedron)
  const headGeo = new THREE.IcosahedronGeometry(0.45, 2);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const vx = hPos.getX(i);
    const vy = hPos.getY(i);
    const vz = hPos.getZ(i);
    const len = Math.max(0.001, Math.hypot(vx, vy, vz));
    const nx = vx / len;
    const ny = vy / len;
    const nz = vz / len;
    // Crude hammered rock-and-iron ridges, lumps, and asymmetric massing
    const lump =
      1.0 +
      0.18 * Math.sin(nx * 5.2 + ny * 3.7) +
      0.14 * Math.cos(nz * 6.1 - ny * 4.3) +
      0.09 * Math.sin((nx + nz) * 8.4);
    const stretchY = 1.24;
    const taperBottom = ny < -0.2 ? 0.84 : 1.04;
    hPos.setXYZ(i, vx * lump * taperBottom, vy * stretchY * lump, vz * lump * taperBottom);
  }
  headGeo.computeVertexNormals();

  const headMesh = reg(new THREE.Mesh(headGeo, clubHeadMat), hitMeshes);
  headMesh.position.y = 1.66;
  club.add(headMesh);

  // Rough secondary stone/iron jutting chunks bolted onto the head
  const chunkOffsets: [number, number, number, number][] = [
    [0.24, 1.72, 0.16, 0.22],
    [-0.26, 1.58, 0.14, 0.2],
    [0.14, 1.88, -0.22, 0.21],
    [-0.18, 1.44, -0.2, 0.18],
    [0.02, 2.08, 0.04, 0.24],
  ];
  for (const [cx, cy, cz, cr] of chunkOffsets) {
    const chunk = reg(new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), clubHeadMat), hitMeshes);
    chunk.position.set(cx, cy, cz);
    chunk.rotation.set(cx * 3, cy * 2, cz * 4);
    club.add(chunk);
  }

  // Heavy forged iron straps & blunt rusted spikes clamping the stone mass to the shaft
  for (const ang of [0, Math.PI * 0.5]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 6, 14), darkIronMat);
    strap.scale.set(0.95, 1.22, 0.95);
    strap.rotation.y = ang;
    strap.position.y = 1.66;
    club.add(strap);
  }
  const neckClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.11, 0.34, 8), darkIronMat);
  neckClamp.position.y = 1.24;
  club.add(neckClamp);

  // Blunt iron crown spike & side studs on the greatclub head
  const crownSpike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 6), darkIronMat);
  crownSpike.position.set(0, 2.24, 0);
  club.add(crownSpike);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const stud = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 5), darkIronMat);
    stud.position.set(Math.cos(a) * 0.42, 1.68 + (i % 2 === 0 ? 0.14 : -0.1), Math.sin(a) * 0.42);
    stud.rotation.z = -Math.cos(a) * 1.25;
    stud.rotation.x = Math.sin(a) * 1.25;
    club.add(stud);
  }

  return club;
}

/**
 * Builds the Dungeon 1 Final Boss ("Malgor, O Carrasco Mascarado"):
 * - Colossal heavily-muscled hunched giant (Image 1 body & greatclub, NO pumpkin helmet)
 * - Smooth expressionless dark-gray aged metal mask with dark hollow eyes (Image 2)
 * - Long tattered, grimy dark cape with jagged torn strips
 * - Two-handed massive stone/iron greatclub
 */
export function createBastionColossusModel(): RigHandles {
  const tex = getSharedBossTextures();
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = 1.62;

  // PBR Materials with strong roughness/metalness contrast
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x9b8072,
    map: tex.skinMap,
    bumpMap: tex.skinBump,
    bumpScale: 0.032,
    roughness: 0.78,
    metalness: 0.04,
  });

  const maskMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0ea,
    map: tex.maskMap,
    bumpMap: tex.maskBump,
    bumpScale: 0.018,
    metalness: 0.62,
    roughness: 0.36,
    emissive: 0x2c3440,
    emissiveIntensity: 0.36,
  });

  const darkVoidMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 0.98,
    metalness: 0.0,
  });

  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x4b3b34,
    roughness: 0.56,
    metalness: 0.72,
  });

  const capeMat = new THREE.MeshStandardMaterial({
    color: 0x2a262b,
    map: tex.capeMap,
    bumpMap: tex.capeBump,
    bumpScale: 0.03,
    roughness: 0.94,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a20,
    roughness: 0.86,
    metalness: 0.08,
  });

  const ragClothMat = new THREE.MeshStandardMaterial({
    color: 0x38322c,
    map: tex.capeMap,
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x453022,
    roughness: 0.88,
    metalness: 0.08,
  });

  const clubHeadMat = new THREE.MeshStandardMaterial({
    color: 0xc8b2a2,
    map: tex.clubMap,
    bumpMap: tex.clubBump,
    bumpScale: 0.055,
    roughness: 0.7,
    metalness: 0.6,
  });

  // Ground contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.18 * baseScale, 24),
    new THREE.MeshBasicMaterial({
      color: 0x040508,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  // Body pivot centered at massive hips (~0.84 * baseScale off floor so boots/feet rest flush at y = 0)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.84 * baseScale, 0);
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // === TORSO: Colossal Broad-Shouldered Muscular Giant ===
  // Thick pelvic block & lower abdomen
  const pelvis = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.28, 12), leatherMat), hitMeshes);
  pelvis.position.set(0, 0.02, 0);
  bodyPivot.add(pelvis);

  const abs = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.30, 0.36, 12), skinMat), hitMeshes);
  abs.scale.set(1.12, 1, 0.86);
  abs.position.set(0, 0.28, 0.02);
  bodyPivot.add(abs);

  // Massive barrel ribcage & broad muscular upper chest
  const chest = reg(new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), skinMat), hitMeshes);
  chest.scale.set(1.24, 0.92, 0.88);
  chest.position.set(0, 0.64, 0.05);
  bodyPivot.add(chest);

  // Sculpted pectoral blocks
  for (const side of [-1, 1] as const) {
    const pec = reg(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat), hitMeshes);
    pec.scale.set(1.12, 0.82, 0.72);
    pec.position.set(side * 0.21, 0.68, 0.26);
    bodyPivot.add(pec);
  }

  // Heavy hunched trapezius / upper back musculature (characteristic giant brute silhouette from Image 1)
  const upperBack = reg(new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), skinMat), hitMeshes);
  upperBack.scale.set(1.36, 0.76, 0.92);
  upperBack.position.set(0, 0.88, -0.04);
  bodyPivot.add(upperBack);

  // Thick diagonal leather harness strap across bare muscular chest + iron clasp ring
  const chestStrap = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.042, 6, 18), leatherMat);
  chestStrap.scale.set(1.06, 0.96, 0.84);
  chestStrap.position.set(0, 0.56, 0.04);
  chestStrap.rotation.set(0.32, 0.22, 0.68);
  bodyPivot.add(chestStrap);

  // Heavy worn leather war belt with forged iron buckle & hanging tattered loincloth/leather strips
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.365, 0.14, 12), leatherMat);
  belt.scale.set(1.1, 1, 0.92);
  belt.position.set(0, 0.08, 0.01);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.06), darkIronMat);
  buckle.position.set(0, 0.08, 0.34);
  bodyPivot.add(buckle);

  // Hanging ragged cloth loincloth & worn leather waist tassets
  const frontLoin = buildTornCapeStrip(0.34, 0.42, 0.62, 1.7, ragClothMat);
  frontLoin.position.set(0, 0.02, 0.31);
  frontLoin.rotation.x = -0.06;
  bodyPivot.add(frontLoin);

  const backLoin = buildTornCapeStrip(0.44, 0.52, 0.58, 3.1, ragClothMat);
  backLoin.position.set(0, 0.02, -0.28);
  backLoin.rotation.x = 0.08;
  bodyPivot.add(backLoin);

  for (const side of [-1, 1] as const) {
    const tasset = buildTornCapeStrip(0.24, 0.30, 0.48, side > 0 ? 4.2 : 5.8, leatherMat);
    tasset.position.set(side * 0.36, 0.04, 0.02);
    tasset.rotation.y = side * (Math.PI * 0.5);
    tasset.rotation.x = -0.14;
    bodyPivot.add(tasset);
  }

  // === HEAD & DARK METAL EXPRESSIONLESS MASK (Image 2, NO Pumpkin Helmet!) ===
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.02, 0.14);
  bodyPivot.add(headPivot);

  // Thick muscular neck + ragged dark mantle collar wrapping base of neck
  const neck = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.24, 10), skinMat), hitMeshes);
  neck.position.set(0, -0.04, -0.04);
  headPivot.add(neck);

  const neckCowl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 14), capeMat);
  neckCowl.rotation.x = Math.PI * 0.46;
  neckCowl.position.set(0, -0.08, -0.03);
  headPivot.add(neckCowl);

  // Cranium behind the mask (weathered dark cloth/skin skull — strictly NO golden pumpkin helmet)
  const cranium = reg(new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), capeMat), hitMeshes);
  cranium.scale.set(0.95, 1.08, 1.02);
  cranium.position.set(0, 0.12, -0.01);
  headPivot.add(cranium);

  // Smooth expressionless dark-gray aged metal mask covering the entire front face
  const ironMask = buildExpressionlessIronMask(maskMat, darkVoidMat, darkIronMat, hitMeshes);
  ironMask.position.set(0, 0.11, 0.02);
  headPivot.add(ironMask);

  // === LONG TATTERED GRIMY CAPE ===
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.94, -0.22);
  bodyPivot.add(capePivot);

  // Shoulder mantle drape & forged iron shoulder clasps
  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.24, 12, 1, true), capeMat);
  mantle.scale.set(1.25, 1, 0.72);
  mantle.position.set(0, -0.05, 0.08);
  capePivot.add(mantle);

  for (const side of [-1, 1] as const) {
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), darkIronMat);
    clasp.position.set(side * 0.42, 0.02, 0.22);
    capePivot.add(clasp);
  }

  // Segmented overlapping tattered cape panels with irregular jagged bottom strips
  const capeStrips: THREE.Group[] = [];
  const stripSpecs = [
    { x: -0.34, z: 0.02, topW: 0.34, botW: 0.44, len: 1.48, ry: -0.18, seed: 1.2 },
    { x: -0.15, z: -0.04, topW: 0.36, botW: 0.48, len: 1.62, ry: -0.07, seed: 2.7 },
    { x: 0.02, z: -0.06, topW: 0.42, botW: 0.54, len: 1.68, ry: 0.0, seed: 4.1 },
    { x: 0.19, z: -0.04, topW: 0.36, botW: 0.46, len: 1.56, ry: 0.08, seed: 5.9 },
    { x: 0.35, z: 0.02, topW: 0.32, botW: 0.42, len: 1.44, ry: 0.18, seed: 7.3 },
  ];
  for (const sp of stripSpecs) {
    const stripPivot = new THREE.Group();
    stripPivot.position.set(sp.x, -0.06, sp.z);
    stripPivot.rotation.y = sp.ry;
    const stripMesh = buildTornCapeStrip(sp.topW, sp.botW, sp.len, sp.seed, capeMat);
    stripPivot.add(stripMesh);
    capePivot.add(stripPivot);
    capeStrips.push(stripPivot);
  }

  // === MASSIVE MUSCULAR ARMS ===
  const buildMassiveArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.56, 0.82, 0.04);

    // Huge rounded deltoid shoulder
    const deltoid = reg(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat), hitMeshes);
    deltoid.scale.set(1.06, 1.0, 0.96);
    armPivot.add(deltoid);

    // Tattered leather shoulder strap on left shoulder
    if (side === -1) {
      const guard = new THREE.Mesh(new THREE.SphereGeometry(0.235, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), leatherMat);
      guard.rotation.z = 0.28;
      guard.position.set(-0.02, 0.04, 0);
      armPivot.add(guard);
    }

    // Thick muscular bicep
    const bicep = reg(new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.28, 6, 10), skinMat), hitMeshes);
    bicep.position.set(side * 0.03, -0.26, 0.02);
    armPivot.add(bicep);

    // Powerful forearm with worn leather bracer wraps
    const forearm = reg(new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.32, 6, 10), skinMat), hitMeshes);
    forearm.position.set(side * 0.02, -0.62, 0.09);
    forearm.rotation.x = -0.26;
    armPivot.add(forearm);

    const bracer = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.26, 10), leatherMat);
    bracer.position.set(side * 0.02, -0.66, 0.1);
    bracer.rotation.x = -0.26;
    armPivot.add(bracer);

    for (const wy of [-0.58, -0.66, -0.74]) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.016, 6, 10), darkIronMat);
      strap.rotation.x = Math.PI * 0.42;
      strap.position.set(side * 0.02, wy, 0.11);
      armPivot.add(strap);
    }

    // Huge clenched fist
    const fist = reg(new THREE.Mesh(new THREE.DodecahedronGeometry(0.135, 1), skinMat), hitMeshes);
    fist.position.set(side * 0.01, -0.86, 0.16);
    armPivot.add(fist);

    return armPivot;
  };

  const armLPivot = buildMassiveArm(-1);
  const armRPivot = buildMassiveArm(1);
  bodyPivot.add(armLPivot, armRPivot);

  // Colossal Two-Handed Greatclub attached to right hand weaponPivot
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.01, -0.84, 0.16);
  armRPivot.add(weaponPivot);
  const greatclub = buildColossalGreatclub(clubHeadMat, darkIronMat, woodMat, leatherMat, hitMeshes);
  weaponPivot.add(greatclub);

  // === ROBUST MUSCULAR LEGS WITH WORN LEATHER & CLOTH SHIN WRAPS ===
  const buildMassiveLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.25, -0.02, 0);

    // Heavy thigh
    const thigh = reg(new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.30, 6, 10), skinMat), hitMeshes);
    thigh.position.set(0, -0.22, 0.02);
    legPivot.add(thigh);

    // Muscular calf + dirty cloth & crisscrossed leather shin bindings
    const calf = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.115, 0.38, 10), ragClothMat), hitMeshes);
    calf.position.set(0, -0.58, -0.01);
    legPivot.add(calf);

    for (let i = 0; i < 4; i++) {
      const bind = new THREE.Mesh(new THREE.TorusGeometry(0.135 - i * 0.005, 0.018, 6, 10), leatherMat);
      bind.rotation.x = Math.PI * 0.5 + (i % 2 === 0 ? 0.14 : -0.14);
      bind.position.set(0, -0.44 - i * 0.085, -0.01);
      legPivot.add(bind);
    }

    // Broad grounded foot resting flush on floor (y = -0.84 inside bodyPivot at y = 0.84 -> world y = 0)
    const foot = reg(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.36), skinMat), hitMeshes);
    foot.position.set(0, -0.785, 0.07);
    legPivot.add(foot);

    const sandalStrap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.18), leatherMat);
    sandalStrap.position.set(0, -0.77, 0.08);
    legPivot.add(sandalStrap);

    return legPivot;
  };

  const legLPivot = buildMassiveLeg(-1);
  const legRPivot = buildMassiveLeg(1);
  bodyPivot.add(legLPivot, legRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    capePivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    bastionBossRig: {
      capeStrips,
      clubGroup: greatclub,
    },
  };
}

/**
 * Builds a standalone copy of Malgor's enormous rusted-metal greatclub
 * for the Backlog 3D inspector and when equipped by a hero in-game.
 */
export function createRustedColossusClubModel(hitMeshes: THREE.Mesh[] = []): THREE.Group {
  const tex = getSharedBossTextures();
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x573d31,
    roughness: 0.56,
    metalness: 0.72,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x453022,
    roughness: 0.88,
    metalness: 0.08,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a20,
    roughness: 0.86,
    metalness: 0.08,
  });
  const clubHeadMat = new THREE.MeshStandardMaterial({
    color: 0xc8b2a2,
    map: tex.clubMap,
    bumpMap: tex.clubBump,
    bumpScale: 0.055,
    roughness: 0.7,
    metalness: 0.6,
  });
  return buildColossalGreatclub(clubHeadMat, darkIronMat, woodMat, leatherMat, hitMeshes);
}
