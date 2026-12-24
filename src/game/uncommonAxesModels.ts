import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Uncommon (Green) Axes:
 * 1) Picareta de Mineração (`wp_mining_pickaxe`)
 * 2) Martelo de Pedra (`wp_stone_hammer`)
 * 3) Machado Longo de Metal (`wp_long_metal_axe`)
 * 4) Machado Sagrado (`wp_sacred_axe`)
 * 5) Machado Bi-Laminado (`wp_double_bladed_axe`)
 *
 * Coordinate convention matches `commonAxesModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the haft.
 * - Butt/pommel extends along -Z; axe head sits along +Z.
 * - Primary cutting edge extends along -X; counterweight/hammer/2nd blade along +X.
 * - Blade meshes carry `userData.isSwordBlade = true`.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy construction on demand.
 */

export const UNCOMMON_AXE_IDS = new Set<string>([
  'wp_mining_pickaxe',
  'wp_stone_hammer',
  'wp_long_metal_axe',
  'wp_sacred_axe',
  'wp_double_bladed_axe',
]);

const _texCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTex(
  key: string,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void
): THREE.CanvasTexture {
  const cached = _texCache.get(key);
  if (cached) return cached;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _texCache.set(key, tex);
  return tex;
}

function getWornIronTex(): THREE.CanvasTexture {
  return makeCachedTex('uax_worn_iron', (ctx, s) => {
    ctx.fillStyle = '#33363b';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,138,150,0.16)' : 'rgba(14,16,20,0.32)';
      ctx.fillRect((i * 37) % s, (i * 19) % s, 14 + (i % 26), 2 + (i % 4));
    }
  });
}

function getCarvedStoneTex(): THREE.CanvasTexture {
  return makeCachedTex('uax_carved_stone', (ctx, s) => {
    ctx.fillStyle = '#4a4c4f';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 95; i++) {
      const x = (i * 29) % s;
      const y = (i * 43) % s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(115,118,124,0.22)' : 'rgba(24,25,28,0.32)';
      ctx.fillRect(x, y, 6 + (i % 12), 4 + (i % 8));
    }
    ctx.strokeStyle = 'rgba(20,21,24,0.42)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      const sx = (i * 19) % s;
      const sy = (i * 31) % s;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 18, sy + 11);
      ctx.lineTo(sx + 30, sy + 6);
      ctx.stroke();
    }
  });
}

function getSacredSilverTex(): THREE.CanvasTexture {
  return makeCachedTex('uax_sacred_silver', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#eef2f7');
    g.addColorStop(0.5, '#9ca5b2');
    g.addColorStop(1, '#dce3ed');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(80,90,105,0.14)';
      ctx.fillRect((i * 13) % s, 0, 2, s);
    }
  });
}

function getDarkBlackenedIronTex(): THREE.CanvasTexture {
  return makeCachedTex('uax_black_iron', (ctx, s) => {
    ctx.fillStyle = '#202226';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,98,108,0.16)' : 'rgba(8,9,12,0.34)';
      ctx.fillRect((i * 23) % s, (i * 37) % s, 12 + (i % 18), 2 + (i % 3));
    }
  });
}

function shadow(mesh: THREE.Mesh): THREE.Mesh {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function tagBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildPlaneExtrusion(
  shape: THREE.Shape,
  thickness: number,
  bevelThickness: number,
  bevelSize: number,
  material: THREE.Material,
  asBlade = true
): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  return asBlade ? tagBlade(mesh) : shadow(mesh);
}

/**
 * 1) Picareta de Mineração (`wp_mining_pickaxe`)
 * Rustic worn dark iron pickaxe with slightly sinuous/curved handle near top,
 * long thin downward-curved spike on -X, small square hammer block on +X, and short top spike.
 */
export function createMiningPickaxeModel(): THREE.Group {
  const g = new THREE.Group();
  const tex = getWornIronTex();

  const haftMat = new THREE.MeshStandardMaterial({
    color: 0x3b3d42,
    map: tex,
    metalness: 0.65,
    roughness: 0.58,
    flatShading: true,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x2b2d31,
    map: tex,
    metalness: 0.84,
    roughness: 0.4,
    flatShading: true,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x6f7580,
    map: tex,
    metalness: 0.88,
    roughness: 0.28,
    flatShading: true,
  });

  // Slightly sinuous/curved handle near top (-0.52 -> +1.0)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.52),
    new THREE.Vector3(-0.008, 0, -0.15),
    new THREE.Vector3(0.012, 0, 0.34),
    new THREE.Vector3(-0.025, 0, 0.72),
    new THREE.Vector3(0.0, 0, 1.0),
  ]);
  const shaft = shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.032, 7, false), haftMat));
  g.add(shaft);

  // Subtle grip wraps & collar bands
  for (const z of [-0.08, 0.14, 0.86]) {
    const band = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.055, 8), edgeMat));
    band.rotation.x = Math.PI / 2;
    band.position.set(z > 0.5 ? -0.012 : 0, 0, z);
    g.add(band);
  }

  // Heavy forged head socket
  const socket = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.22, 8), headMat));
  socket.rotation.x = Math.PI / 2;
  socket.position.set(0, 0, 0.98);
  g.add(socket);

  // Long thin downward-curved pick spike on -X (sweeping toward -Z)
  const pickCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0, 1.02),
    new THREE.Vector3(-0.22, 0, 1.01),
    new THREE.Vector3(-0.44, 0, 0.92),
    new THREE.Vector3(-0.62, 0, 0.78),
  ]);
  const pickBody = tagBlade(new THREE.Mesh(new THREE.TubeGeometry(pickCurve, 14, 0.036, 5, false), headMat));
  // Taper vertices along tube length toward the sharp tip
  const pickTip = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 4), edgeMat));
  pickTip.position.set(-0.68, 0, 0.72);
  pickTip.rotation.set(Math.PI * 0.5, 0, 2.38);
  g.add(pickBody, pickTip);

  // Reinforced collar lug at base of pick spike
  const pickLug = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.14), edgeMat));
  pickLug.position.set(-0.14, 0, 1.01);
  g.add(pickLug);

  // Small straight square hammer block on +X
  const hammerNeck = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.14, 6), headMat));
  hammerNeck.rotation.z = Math.PI / 2;
  hammerNeck.position.set(0.11, 0, 0.99);
  const hammerBlock = tagBlade(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.125, 0.135), edgeMat));
  hammerBlock.position.set(0.21, 0, 0.99);
  g.add(hammerNeck, hammerBlock);

  // Short pointed top spike (+Z)
  const topSpike = tagBlade(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.068, 0.18), headMat));
  topSpike.position.set(0, 0, 1.15);
  g.add(topSpike);

  return g;
}

/**
 * 2) Martelo de Pedra (`wp_stone_hammer`)
 * Heavy brutal hammer with straight reinforced dark handle and massive rectangular
 * carved/irregular dark-gray stone head using deterministic position-based closed deformation (zero seams).
 */
export function createStoneHammerModel(): THREE.Group {
  const g = new THREE.Group();
  const stoneTex = getCarvedStoneTex();
  const ironTex = getWornIronTex();

  const haftMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    map: ironTex,
    metalness: 0.35,
    roughness: 0.78,
    flatShading: true,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x4f4e52,
    map: ironTex,
    metalness: 0.74,
    roughness: 0.45,
    flatShading: true,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x5c5e62,
    map: stoneTex,
    metalness: 0.08,
    roughness: 0.94,
    flatShading: true,
  });

  // Straight dark reinforced handle (-0.56 -> +0.88)
  const haft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.44, 8), haftMat));
  haft.rotation.x = Math.PI / 2;
  haft.position.z = 0.16;
  g.add(haft);

  // Flared iron butt cap
  const pommel = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.046, 0.09, 8), collarMat));
  pommel.rotation.x = Math.PI / 2;
  pommel.position.z = -0.54;
  g.add(pommel);

  // Reinforced grip rings along handle
  for (const rz of [-0.14, 0.02, 0.18, 0.62, 0.72]) {
    const ring = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.045, 8), collarMat));
    ring.rotation.x = Math.PI / 2;
    ring.position.z = rz;
    g.add(ring);
  }

  // Heavy mounting collar under stone block
  const collar = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.14), collarMat));
  collar.position.set(0, 0, 0.84);
  g.add(collar);

  // Massive rectangular carved stone head with deterministic position-based closed deformation (zero cracks!)
  const headGeo = new THREE.BoxGeometry(0.72, 0.34, 0.42, 6, 4, 4);
  const pos = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Quantize rounded coordinates so shared corners deform identically -> 100% watertight
    const qx = Math.round(x * 1000) / 1000;
    const qy = Math.round(y * 1000) / 1000;
    const qz = Math.round(z * 1000) / 1000;
    const n =
      Math.sin(qx * 17.3 + qy * 11.7 + qz * 13.9) * 0.014 +
      Math.cos(qx * 23.1 - qz * 19.4 + qy * 7.2) * 0.009;
    // Slight chamfer rounding near edges for authentic chiseled rock block
    const edgeBevel =
      Math.abs(qx) > 0.32 && Math.abs(qz) > 0.17 ? 0.93 : 1.0;
    pos.setXYZ(i, (x + Math.sign(x || 1) * n) * edgeBevel, y + n * 0.8, (z + n) * edgeBevel);
  }
  headGeo.computeVertexNormals();
  const stoneHead = tagBlade(new THREE.Mesh(headGeo, stoneMat));
  stoneHead.position.set(0, 0, 1.07);
  g.add(stoneHead);

  // Carved stone horizontal groove ridge band for extra silhouette detail
  const groove = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.12), collarMat));
  groove.position.set(0, 0, 1.07);
  groove.scale.set(0.99, 1.0, 0.95);
  g.add(groove);

  return g;
}

/**
 * 3) Machado Longo de Metal (`wp_long_metal_axe`)
 * Very long blackened steel/iron haft, heavy wide bearded downward-angled dark blade,
 * and small sharp top spike.
 */
export function createLongMetalAxeModel(): THREE.Group {
  const g = new THREE.Group();
  const tex = getDarkBlackenedIronTex();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x26282c,
    map: tex,
    metalness: 0.78,
    roughness: 0.44,
    flatShading: true,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    map: tex,
    metalness: 0.86,
    roughness: 0.34,
    flatShading: true,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x646b78,
    map: tex,
    metalness: 0.92,
    roughness: 0.24,
    flatShading: true,
  });

  // Extra-long blackened steel shaft (-0.82 -> +1.5)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 2.32, 8), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.34;
  g.add(shaft);

  // Reinforced grip rings
  for (const rz of [-0.62, 0.02, 0.46, 1.18, 1.38]) {
    const ring = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.05, 8), edgeMat));
    ring.rotation.x = Math.PI / 2;
    ring.position.z = rz;
    g.add(ring);
  }

  // Heavy bearded axe head angled downward (-X)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.02, 1.44);
  bladeShape.quadraticCurveTo(-0.2, 1.48, -0.44, 1.54);
  bladeShape.quadraticCurveTo(-0.56, 1.24, -0.58, 0.9);
  bladeShape.quadraticCurveTo(-0.34, 0.96, -0.18, 1.18);
  bladeShape.quadraticCurveTo(-0.09, 1.26, -0.02, 1.24);
  bladeShape.closePath();
  g.add(buildPlaneExtrusion(bladeShape, 0.055, 0.014, 0.012, bladeMat, true));

  // Beveled sharp outer cutting strip
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(-0.42, 1.54);
  edgeShape.quadraticCurveTo(-0.56, 1.24, -0.58, 0.9);
  edgeShape.quadraticCurveTo(-0.5, 0.92, -0.48, 0.94);
  edgeShape.quadraticCurveTo(-0.48, 1.22, -0.37, 1.49);
  edgeShape.closePath();
  g.add(buildPlaneExtrusion(edgeShape, 0.026, 0.008, 0.006, edgeMat, true));

  // Rear counterweight lug (+X)
  const rearLug = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.16), shaftMat));
  rearLug.position.set(0.08, 0, 1.36);
  g.add(rearLug);

  // Small sharp top spike (+Z)
  const topSpike = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 4), edgeMat));
  topSpike.rotation.x = Math.PI / 2;
  topSpike.position.set(0, 0, 1.63);
  g.add(topSpike);

  return g;
}

/**
 * 4) Machado Sagrado (`wp_sacred_axe`) — ZERO PointLight
 * Ceremonial axe with straight dark handle, ornate collar, and huge polished silver
 * hollow crescent/disc blade with intricate inner filigrees and aged-gold rim.
 */
export function createSacredAxeModel(): THREE.Group {
  const g = new THREE.Group();
  const silverTex = getSacredSilverTex();
  const ironTex = getWornIronTex();

  const haftMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    map: ironTex,
    metalness: 0.45,
    roughness: 0.65,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec,
    map: silverTex,
    metalness: 0.9,
    roughness: 0.2,
    emissive: 0x2b281c,
    emissiveIntensity: 0.16,
    flatShading: true,
  });
  const agedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xc2a85f,
    metalness: 0.86,
    roughness: 0.28,
    emissive: 0x5c4314,
    emissiveIntensity: 0.28,
    flatShading: true,
  });

  // Straight dark ceremonial shaft (-0.64 -> +1.18)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.82, 8), haftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.27;
  g.add(shaft);

  // Ornate silver/gold pommel
  const pommel = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.1, 8), silverMat));
  pommel.rotation.x = Math.PI / 2;
  pommel.position.z = -0.64;
  g.add(pommel);

  // Ornate layered collar right below crescent disc
  const collarA = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.12, 8), agedGoldMat));
  collarA.rotation.x = Math.PI / 2;
  collarA.position.z = 0.72;
  const collarB = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.014, 6, 12), silverMat));
  collarB.position.z = 0.66;
  g.add(collarA, collarB);

  // Huge polished silver hollow crescent/disc blade with aged-gold outer rim
  const outerRim = new THREE.Shape();
  outerRim.absarc(0, 1.12, 0.48, Math.PI * 0.22, Math.PI * 1.78, false);
  outerRim.absarc(0.14, 1.12, 0.34, Math.PI * 1.62, Math.PI * 0.38, true);
  outerRim.closePath();
  g.add(buildPlaneExtrusion(outerRim, 0.036, 0.01, 0.008, silverMat, true));

  // Aged-gold bevel band hugging the outer crescent curve
  const goldArcPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * 0.22 + (i / 24) * Math.PI * 1.56;
    goldArcPts.push(new THREE.Vector3(Math.cos(a) * 0.48, 0, 1.12 + Math.sin(a) * 0.48));
  }
  const goldRim = tagBlade(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(goldArcPts), 24, 0.022, 6, false), agedGoldMat)
  );
  g.add(goldRim);

  // Intricate hollow inner filigree spokes & ornamental ring
  const innerRing = tagBlade(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 16), silverMat));
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.set(-0.08, 0, 1.12);
  g.add(innerRing);

  const hubDisc = tagBlade(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.052, 8), agedGoldMat));
  hubDisc.position.set(-0.06, 0, 1.12);
  g.add(hubDisc);

  for (const ang of [0.4, 1.1, 1.85, 2.6, 3.65, 4.4, 5.15, 5.85]) {
    const spoke = tagBlade(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.026, 0.026), silverMat));
    spoke.position.set(-0.08 + Math.cos(ang) * 0.22, 0, 1.12 + Math.sin(ang) * 0.22);
    spoke.rotation.y = -ang;
    g.add(spoke);
  }

  // Central shaft spire piercing through the filigree disc
  const spire = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.34, 4), agedGoldMat));
  spire.rotation.x = Math.PI / 2;
  spire.position.set(0, 0, 1.48);
  g.add(spire);

  return g;
}

/**
 * 5) Machado Bi-Laminado (`wp_double_bladed_axe`)
 * Imposing symmetrical double-headed war axe in matte black iron/steel with ribbed grip rings
 * and two huge half-moon blades facing opposite sides + small central top spike.
 */
export function createDoubleBladedAxeModel(): THREE.Group {
  const g = new THREE.Group();
  const tex = getDarkBlackenedIronTex();

  const blackIronMat = new THREE.MeshStandardMaterial({
    color: 0x202226,
    map: tex,
    metalness: 0.78,
    roughness: 0.42,
    flatShading: true,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x525862,
    map: tex,
    metalness: 0.88,
    roughness: 0.3,
    flatShading: true,
  });

  // Straight dark handle with pronounced ribbed grip rings/gomos (-0.58 -> +1.18)
  const haft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.76, 8), blackIronMat));
  haft.rotation.x = Math.PI / 2;
  haft.position.z = 0.3;
  g.add(haft);

  for (const rz of [-0.52, -0.02, 0.14, 0.3, 0.46, 0.62, 0.78]) {
    const rib = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 5, 10), edgeMat));
    rib.position.z = rz;
    g.add(rib);
  }

  // Heavy central head socket
  const socket = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.34, 8), blackIronMat));
  socket.rotation.x = Math.PI / 2;
  socket.position.z = 0.98;
  g.add(socket);

  // Two symmetrical large wide half-moon crescent blades (-X and +X)
  for (const side of [-1, 1] as const) {
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(side * 0.05, 1.08);
    bladeShape.quadraticCurveTo(side * 0.28, 1.18, side * 0.44, 1.44);
    bladeShape.quadraticCurveTo(side * 0.68, 1.02, side * 0.44, 0.6);
    bladeShape.quadraticCurveTo(side * 0.28, 0.82, side * 0.05, 0.88);
    bladeShape.closePath();
    g.add(buildPlaneExtrusion(bladeShape, 0.048, 0.012, 0.01, blackIronMat, true));

    // Sharpened matte-steel outer cutting rim
    const edgePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const z = 1.44 - t * 0.84;
      const x = side * (0.44 + Math.sin(t * Math.PI) * 0.16);
      edgePts.push(new THREE.Vector3(x, 0, z));
    }
    const rim = tagBlade(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts), 14, 0.014, 5, false), edgeMat)
    );
    g.add(rim);
  }

  // Small central pointed top spike (+Z)
  const topSpike = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 4), edgeMat));
  topSpike.rotation.x = Math.PI / 2;
  topSpike.position.set(0, 0, 1.24);
  g.add(topSpike);

  return g;
}

export function createUncommonAxeModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_mining_pickaxe':
      return createMiningPickaxeModel();
    case 'wp_stone_hammer':
      return createStoneHammerModel();
    case 'wp_long_metal_axe':
      return createLongMetalAxeModel();
    case 'wp_sacred_axe':
      return createSacredAxeModel();
    case 'wp_double_bladed_axe':
      return createDoubleBladedAxeModel();
    default:
      return null;
  }
}
