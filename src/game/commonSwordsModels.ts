import * as THREE from 'three';

/**
 * Shared procedural 3D models for the 5 Common (Gray) Straight Swords:
 * 1) Espada Reta do Nobre (`wp_noble_straight_sword`)
 * 2) Espada do Caçador (`wp_hunter_sword`)
 * 3) Espada Longa (`wp_longsword_common`)
 * 4) Espada Enferrujada (`wp_rusty_sword`)
 * 5) Espada do Aprendiz de Mago (`wp_mage_apprentice_sword`)
 *
 * Coordinate convention matches `createKnightStraightSwordModel`:
 * - Origin (0, 0, 0) sits at the center of the grip inside the hero's hand.
 * - Pommel extends along -Z; guard sits around +0.16..+0.24; blade extends along +Z.
 * - Blade meshes carry `userData.isSwordBlade = true` so weapon skills (Warcry, Minor Arcane Bolt)
 *   can tint emissive cleanly with ZERO dynamic PointLights.
 */

export const COMMON_STRAIGHT_SWORD_IDS = new Set<string>([
  'wp_noble_straight_sword',
  'wp_hunter_sword',
  'wp_longsword_common',
  'wp_rusty_sword',
  'wp_mage_apprentice_sword',
]);

let cachedRustAlbedo: THREE.CanvasTexture | null = null;
let cachedRustRoughness: THREE.CanvasTexture | null = null;

function getRustTextures(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  if (cachedRustAlbedo && cachedRustRoughness) {
    return { map: cachedRustAlbedo, roughnessMap: cachedRustRoughness };
  }

  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  // Base pitted corroded iron
  const baseGrad = ctx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0, '#5a5f64');
  baseGrad.addColorStop(0.5, '#7c8187');
  baseGrad.addColorStop(1, '#54585d');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random rust blotches concentrated along edges and tip
  let seed = 41927;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#808080';
  rctx.fillRect(0, 0, size, size);

  const rustTones = ['#7c2d12', '#9a3412', '#b45309', '#c2410c', '#6b2710', '#854d0e'];
  for (let i = 0; i < 420; i++) {
    const edgeBias = rand() < 0.68 ? (rand() < 0.5 ? rand() * 0.28 : 1 - rand() * 0.28) : rand();
    const x = edgeBias * size;
    const y = rand() * size;
    const rx = 4 + rand() * 20;
    const ry = 5 + rand() * 26;
    ctx.fillStyle = rustTones[Math.floor(rand() * rustTones.length)];
    ctx.globalAlpha = 0.35 + rand() * 0.55;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    // Rust is much rougher than bare steel
    rctx.fillStyle = '#e8e8e8';
    rctx.globalAlpha = 0.45 + rand() * 0.4;
    rctx.beginPath();
    rctx.ellipse(x, y, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
    rctx.fill();
  }
  ctx.globalAlpha = 1;
  rctx.globalAlpha = 1;

  // Fine dark corrosion pits
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.4;
    ctx.fillStyle = rand() < 0.6 ? '#3a1b0c' : '#2c2f33';
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  cachedRustAlbedo = map;
  cachedRustRoughness = roughnessMap;
  return { map, roughnessMap };
}

/**
 * Builds a clean diamond-cross-section straight blade extending along +Z
 * from `zStart` to `zTip`, with optional edge width taper.
 */
function buildDiamondBladeGeometry(
  zStart: number,
  zMid: number,
  zTip: number,
  halfWidthBase: number,
  halfWidthMid: number,
  halfThickBase: number,
  halfThickMid: number
): THREE.BufferGeometry {
  // 4-sided diamond rings along Z: top (+Y), right (+X), bottom (-Y), left (-X)
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    ua: [number, number],
    ub: [number, number],
    uc: [number, number]
  ) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...ua, ...ub, ...uc);
  };

  const r0: [number, number, number][] = [
    [0, halfThickBase, zStart],
    [halfWidthBase, 0, zStart],
    [0, -halfThickBase, zStart],
    [-halfWidthBase, 0, zStart],
  ];
  const r1: [number, number, number][] = [
    [0, halfThickMid, zMid],
    [halfWidthMid, 0, zMid],
    [0, -halfThickMid, zMid],
    [-halfWidthMid, 0, zMid],
  ];
  const tip: [number, number, number] = [0, 0, zTip];
  const baseCenter: [number, number, number] = [0, 0, zStart];

  const uCoords = [0.5, 1.0, 0.5, 0.0];
  const vMid = (zMid - zStart) / Math.max(0.01, zTip - zStart);

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const ui = uCoords[i];
    const uj = uCoords[j];
    // Lower shaft quad
    pushTri(r0[i], r0[j], r1[j], [ui, 0], [uj, 0], [uj, vMid]);
    pushTri(r0[i], r1[j], r1[i], [ui, 0], [uj, vMid], [ui, vMid]);
    // Tapered tip triangle
    pushTri(r1[i], r1[j], tip, [ui, vMid], [uj, vMid], [0.5, 1]);
    // Base cap
    pushTri(baseCenter, r0[j], r0[i], [0.5, 0], [uj, 0], [ui, 0]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function tagBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function shadow(mesh: THREE.Mesh): THREE.Mesh {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * 1) Espada Reta do Nobre (`wp_noble_straight_sword`)
 * Slender darkened-steel straight blade, bold wide crescent/half-moon aged-bronze crossguard
 * curving back toward the grip, sculpted bronze grip and vase finial pommel.
 */
export function createNobleStraightSwordModel(): THREE.Group {
  const sword = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x626873,
    metalness: 0.8,
    roughness: 0.32,
    flatShading: true,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x826543,
    metalness: 0.72,
    roughness: 0.38,
    flatShading: true,
  });
  const bronzeDarkMat = new THREE.MeshStandardMaterial({
    color: 0x523e27,
    metalness: 0.64,
    roughness: 0.48,
  });

  // Sculpted bronze grip with decorative center swell
  const gripPts = [
    new THREE.Vector2(0.032, -0.17),
    new THREE.Vector2(0.042, -0.13),
    new THREE.Vector2(0.036, -0.07),
    new THREE.Vector2(0.044, -0.02),
    new THREE.Vector2(0.038, 0.04),
    new THREE.Vector2(0.052, 0.085),
    new THREE.Vector2(0.034, 0.125),
    new THREE.Vector2(0.048, 0.175),
  ];
  const grip = shadow(new THREE.Mesh(new THREE.LatheGeometry(gripPts, 10), bronzeDarkMat));
  grip.rotation.x = Math.PI / 2;
  sword.add(grip);

  // Ornamental grip rings
  for (const rz of [-0.11, -0.02, 0.085]) {
    const ring = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 6, 10), bronzeMat));
    ring.position.z = rz;
    sword.add(ring);
  }

  // Ornate bronze urn/vase pommel + tip finial
  const pommelPts = [
    new THREE.Vector2(0.014, -0.29),
    new THREE.Vector2(0.034, -0.265),
    new THREE.Vector2(0.056, -0.235),
    new THREE.Vector2(0.044, -0.195),
    new THREE.Vector2(0.028, -0.17),
  ];
  const pommel = shadow(new THREE.Mesh(new THREE.LatheGeometry(pommelPts, 10), bronzeMat));
  pommel.rotation.x = Math.PI / 2;
  sword.add(pommel);

  // Wide curved crescent / half-moon aged-bronze guard (sweeping back toward hilt)
  const guardShape = new THREE.Shape();
  guardShape.moveTo(0, 0.11);
  guardShape.bezierCurveTo(0.11, 0.105, 0.215, 0.04, 0.23, -0.055);
  guardShape.bezierCurveTo(0.24, -0.12, 0.185, -0.16, 0.135, -0.125);
  guardShape.bezierCurveTo(0.105, -0.10, 0.13, -0.05, 0.09, -0.015);
  guardShape.quadraticCurveTo(0.045, 0.02, 0, 0.022);
  guardShape.quadraticCurveTo(-0.045, 0.02, -0.09, -0.015);
  guardShape.bezierCurveTo(-0.13, -0.05, -0.105, -0.10, -0.135, -0.125);
  guardShape.bezierCurveTo(-0.185, -0.16, -0.24, -0.12, -0.23, -0.055);
  guardShape.bezierCurveTo(-0.215, 0.04, -0.11, 0.105, 0, 0.11);

  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  guardGeo.center();
  const guard = shadow(new THREE.Mesh(guardGeo, bronzeMat));
  guard.rotation.x = Math.PI / 2;
  guard.position.set(0, 0, 0.195);
  sword.add(guard);

  // Embossed central bronze ridge along crescent guard
  const guardCrest = shadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.046, 0), bronzeDarkMat));
  guardCrest.scale.set(1.3, 0.65, 1.2);
  guardCrest.position.set(0, 0, 0.22);
  sword.add(guardCrest);

  // Decorative bronze ricasso collar on blade base
  const ricasso = shadow(new THREE.Mesh(buildDiamondBladeGeometry(0.23, 0.44, 0.56, 0.068, 0.048, 0.024, 0.016), bronzeMat));
  sword.add(ricasso);

  // Slender darkened-steel straight blade
  const blade = tagBlade(
    new THREE.Mesh(buildDiamondBladeGeometry(0.24, 1.38, 1.78, 0.062, 0.036, 0.02, 0.013), bladeMat)
  );
  sword.add(blade);

  return sword;
}

/**
 * 2) Espada do Caçador (`wp_hunter_sword`)
 * Narrow weathered steel straight blade, compact metallic collar ferrule (no wide guard),
 * and long ringed dark wood/bone cane handle curving into a signature hunter hook.
 */
export function createHunterSwordModel(): THREE.Group {
  const sword = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x7a818c,
    metalness: 0.78,
    roughness: 0.38,
    flatShading: true,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x806c50,
    metalness: 0.68,
    roughness: 0.42,
    flatShading: true,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b221a,
    metalness: 0.08,
    roughness: 0.76,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x26140f,
    metalness: 0.06,
    roughness: 0.82,
  });

  // Long ringed dark wood/bone grip
  const gripPts = [
    new THREE.Vector2(0.034, -0.25),
    new THREE.Vector2(0.045, -0.21),
    new THREE.Vector2(0.033, -0.17),
    new THREE.Vector2(0.043, -0.12),
    new THREE.Vector2(0.032, -0.07),
    new THREE.Vector2(0.042, -0.02),
    new THREE.Vector2(0.033, 0.03),
    new THREE.Vector2(0.044, 0.08),
    new THREE.Vector2(0.036, 0.13),
    new THREE.Vector2(0.046, 0.17),
  ];
  const grip = shadow(new THREE.Mesh(new THREE.LatheGeometry(gripPts, 9), woodMat));
  grip.rotation.x = Math.PI / 2;
  sword.add(grip);

  // Curved cane/hunter hook at pommel (-Z)
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.23),
    new THREE.Vector3(0.015, 0, -0.32),
    new THREE.Vector3(0.075, 0, -0.37),
    new THREE.Vector3(0.145, 0, -0.33),
    new THREE.Vector3(0.165, 0, -0.255),
    new THREE.Vector3(0.135, 0, -0.21),
  ]);
  const hookGeo = new THREE.TubeGeometry(hookCurve, 14, 0.028, 7, false);
  const hook = shadow(new THREE.Mesh(hookGeo, darkWoodMat));
  sword.add(hook);

  // Tapered hook tip spur
  const hookTip = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.075, 6), darkWoodMat));
  hookTip.position.set(0.128, 0, -0.19);
  hookTip.rotation.set(Math.PI * 0.42, 0, 0.35);
  sword.add(hookTip);

  // Discreet stepped metallic ferrule collar (no wide guard)
  const collar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.072, 10), collarMat));
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 0.195;
  sword.add(collar);

  const collarRim = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 6, 10), collarMat));
  collarRim.position.z = 0.228;
  sword.add(collarRim);

  // Narrow weathered straight blade with subtle fuller
  const blade = tagBlade(
    new THREE.Mesh(buildDiamondBladeGeometry(0.22, 1.54, 1.72, 0.048, 0.038, 0.018, 0.013), bladeMat)
  );
  sword.add(blade);

  const fuller = shadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.025, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x454b54, metalness: 0.65, roughness: 0.55 })
    )
  );
  fuller.position.z = 0.82;
  sword.add(fuller);

  return sword;
}

/**
 * 3) Espada Longa (`wp_longsword_common`)
 * Classic clean medieval straight sword: visibly longer clean steel blade,
 * crisp simple cruciform crossguard, dark wrapped grip, circular wheel pommel.
 */
export function createCommonLongswordModel(): THREE.Group {
  const sword = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xb4bdc7,
    metalness: 0.84,
    roughness: 0.25,
    flatShading: true,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x626973,
    metalness: 0.78,
    roughness: 0.34,
    flatShading: true,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x2f2d30,
    metalness: 0.12,
    roughness: 0.84,
  });

  // Clean slightly longer knightly grip
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.36, 10), gripMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.01;
  sword.add(grip);

  // Classic circular wheel pommel
  const pommelDisk = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.044, 14), guardMat));
  pommelDisk.position.z = -0.225;
  sword.add(pommelDisk);

  const pommelBoss = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), bladeMat));
  pommelBoss.scale.set(1, 0.62, 1);
  pommelBoss.position.z = -0.225;
  sword.add(pommelBoss);

  const peen = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.035, 6), guardMat));
  peen.rotation.x = -Math.PI / 2;
  peen.position.z = -0.305;
  sword.add(peen);

  // Simple slender straight cruciform crossguard
  const guardBar = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.044), guardMat));
  guardBar.position.z = 0.185;
  sword.add(guardBar);

  for (const side of [-1, 1] as const) {
    const quillonTip = shadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), guardMat));
    quillonTip.scale.set(1.2, 0.8, 0.9);
    quillonTip.position.set(side * 0.235, 0, 0.185);
    sword.add(quillonTip);
  }

  // Visibly LONGER clean straight blade (reaches z = +2.08!)
  const blade = tagBlade(
    new THREE.Mesh(buildDiamondBladeGeometry(0.2, 1.72, 2.08, 0.068, 0.048, 0.022, 0.014), bladeMat)
  );
  sword.add(blade);

  // Central polished fuller line
  const fuller = shadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.03, 1.32),
      new THREE.MeshStandardMaterial({ color: 0x7b8591, metalness: 0.8, roughness: 0.3 })
    )
  );
  fuller.position.z = 0.9;
  sword.add(fuller);

  return sword;
}

/**
 * 4) Espada Enferrujada (`wp_rusty_sword`)
 * Shorter, stockier iron blade heavily crusted in orange-brown rust with visible edge chips,
 * short down-curved corroded crossguard, worn leather-wrapped grip and battered pommel.
 */
export function createRustySwordModel(): THREE.Group {
  const sword = new THREE.Group();
  const { map, roughnessMap } = getRustTextures();

  const rustyBladeMat = new THREE.MeshStandardMaterial({
    color: 0xd4c8be,
    map,
    roughnessMap,
    metalness: 0.45,
    roughness: 0.85,
  });
  const rustyGuardMat = new THREE.MeshStandardMaterial({
    color: 0x8f4318,
    map,
    roughnessMap,
    metalness: 0.38,
    roughness: 0.88,
  });
  const leatherGripMat = new THREE.MeshStandardMaterial({
    color: 0x4b3423,
    metalness: 0.04,
    roughness: 0.92,
  });

  // Worn cord-wrapped leather grip (ribbed LatheGeometry)
  const gripPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = -0.16 + t * 0.32;
    const rib = i % 2 === 0 ? 0.045 : 0.038;
    gripPts.push(new THREE.Vector2(rib, y));
  }
  const grip = shadow(new THREE.Mesh(new THREE.LatheGeometry(gripPts, 9), leatherGripMat));
  grip.rotation.x = Math.PI / 2;
  sword.add(grip);

  // Bulbous corroded iron pommel
  const pommel = shadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.064, 0), rustyGuardMat));
  pommel.scale.set(1.06, 0.82, 0.95);
  pommel.position.z = -0.21;
  sword.add(pommel);

  // Short slightly curved corroded crossguard arching gently toward the blade
  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.21, 0.045);
  guardShape.quadraticCurveTo(0, -0.025, 0.21, 0.045);
  guardShape.lineTo(0.205, 0.01);
  guardShape.quadraticCurveTo(0, -0.068, -0.205, 0.01);
  guardShape.closePath();
  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  guardGeo.center();
  const guard = shadow(new THREE.Mesh(guardGeo, rustyGuardMat));
  guard.rotation.x = Math.PI / 2;
  guard.position.z = 0.175;
  sword.add(guard);

  // Shorter, wider rugged iron blade with visible chipped notches along the edges
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.088, 0);
  bladeShape.lineTo(-0.084, 0.34);
  bladeShape.lineTo(-0.064, 0.38); // chip 1
  bladeShape.lineTo(-0.083, 0.42);
  bladeShape.lineTo(-0.078, 0.88);
  bladeShape.lineTo(-0.056, 0.93); // chip 2
  bladeShape.lineTo(-0.072, 0.98);
  bladeShape.lineTo(-0.054, 1.12);
  bladeShape.lineTo(0, 1.26); // rugged tip
  bladeShape.lineTo(0.054, 1.10);
  bladeShape.lineTo(0.042, 1.04); // chip 3 near tip
  bladeShape.lineTo(0.074, 0.97);
  bladeShape.lineTo(0.082, 0.56);
  bladeShape.lineTo(0.065, 0.52); // chip 4
  bladeShape.lineTo(0.085, 0.48);
  bladeShape.lineTo(0.088, 0);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  bladeGeo.translate(0, 0, -0.009);
  const blade = tagBlade(new THREE.Mesh(bladeGeo, rustyBladeMat));
  blade.rotation.x = Math.PI / 2;
  blade.position.z = 0.18;
  sword.add(blade);

  // Darker rusty central fuller channel
  const fuller = shadow(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.04, 0.82),
      new THREE.MeshStandardMaterial({ color: 0x562814, roughness: 0.92, metalness: 0.3 })
    )
  );
  fuller.position.z = 0.68;
  sword.add(fuller);

  return sword;
}

/**
 * 5) Espada do Aprendiz de Mago (`wp_mage_apprentice_sword`)
 * Dark-silver straight steel blade with ornate pierced arabesque/volute metallic crossguard
 * and sculpted silver-iron finial pommel. Blade glows light-blue during Disparo Arcano Menor.
 */
export function createMageApprenticeSwordModel(): THREE.Group {
  const sword = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x858d99,
    metalness: 0.82,
    roughness: 0.27,
    flatShading: true,
  });
  const silverGuardMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    metalness: 0.8,
    roughness: 0.3,
    flatShading: true,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x3b404a,
    metalness: 0.52,
    roughness: 0.48,
  });

  // Fluted dark-silver grip
  const gripPts = [
    new THREE.Vector2(0.03, -0.17),
    new THREE.Vector2(0.04, -0.12),
    new THREE.Vector2(0.036, -0.04),
    new THREE.Vector2(0.044, 0.02),
    new THREE.Vector2(0.036, 0.09),
    new THREE.Vector2(0.048, 0.16),
  ];
  const grip = shadow(new THREE.Mesh(new THREE.LatheGeometry(gripPts, 10), gripMat));
  grip.rotation.x = Math.PI / 2;
  sword.add(grip);

  // Sculpted ornate tri-lobed pommel
  const pommelCore = shadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), silverGuardMat));
  pommelCore.scale.set(1.15, 0.8, 1.15);
  pommelCore.position.z = -0.22;
  sword.add(pommelCore);
  for (const side of [-1, 1] as const) {
    const ear = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.008, 5, 10), silverGuardMat));
    ear.rotation.x = Math.PI / 2;
    ear.position.set(side * 0.042, 0, -0.22);
    sword.add(ear);
  }

  // Ornate pierced arabesque/volute crossguard (open-work swept metallic curls on both sides)
  const collarHub = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.052, 0.068, 8), silverGuardMat));
  collarHub.rotation.x = Math.PI / 2;
  collarHub.position.z = 0.185;
  sword.add(collarHub);

  for (const side of [-1, 1] as const) {
    // Primary open volute ring (sweeping outward & slightly back)
    const outerLoop = shadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 6, 14, Math.PI * 1.55), silverGuardMat)
    );
    outerLoop.rotation.x = Math.PI / 2;
    outerLoop.rotation.z = side > 0 ? -0.35 : Math.PI + 0.35;
    outerLoop.position.set(side * 0.125, 0, 0.195);
    sword.add(outerLoop);

    // Secondary inner arabesque swirl
    const innerLoop = shadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 5, 12), silverGuardMat)
    );
    innerLoop.rotation.x = Math.PI / 2;
    innerLoop.position.set(side * 0.11, 0, 0.182);
    sword.add(innerLoop);

    // Forward decorative scroll tendril hugging the blade base
    const tendril = shadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 5, 10, Math.PI * 1.1), silverGuardMat)
    );
    tendril.rotation.x = Math.PI / 2;
    tendril.rotation.z = side > 0 ? 0.5 : Math.PI - 0.5;
    tendril.position.set(side * 0.072, 0, 0.255);
    sword.add(tendril);
  }

  // Straight dark-silver blade (emissive-capable for Disparo Arcano Menor)
  const blade = tagBlade(
    new THREE.Mesh(buildDiamondBladeGeometry(0.2, 1.46, 1.76, 0.062, 0.044, 0.02, 0.013), bladeMat)
  );
  sword.add(blade);

  // Engraved central arcane channel (also tagged as blade so it illuminates bright sky-blue!)
  const channel = tagBlade(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.028, 1.18),
      new THREE.MeshStandardMaterial({
        color: 0x525b68,
        metalness: 0.72,
        roughness: 0.35,
      })
    )
  );
  channel.position.z = 0.84;
  sword.add(channel);

  return sword;
}

/**
 * Dispatcher for the 5 new Common Straight Swords.
 * Returns null if the weaponId is not one of the 5 custom common straight swords.
 */
export function createCommonStraightSwordModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_noble_straight_sword':
      return createNobleStraightSwordModel();
    case 'wp_hunter_sword':
      return createHunterSwordModel();
    case 'wp_longsword_common':
      return createCommonLongswordModel();
    case 'wp_rusty_sword':
      return createRustySwordModel();
    case 'wp_mage_apprentice_sword':
      return createMageApprenticeSwordModel();
    default:
      return null;
  }
}

/**
 * Applies or clears a clean emissive glow on blade meshes inside a hero's weaponPivot
 * (e.g., golden sheen during Warcry, icy light-blue during Minor Arcane Bolt).
 * Uses zero dynamic PointLights.
 */
export function setWeaponPivotBladeGlow(
  weaponPivot: THREE.Group,
  hexColor: number,
  intensity: number
): void {
  weaponPivot.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.userData.isSwordBlade) return;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    if (!mat || !mat.emissive) return;
    if (intensity <= 0.001) {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
    } else {
      mat.emissive.setHex(hexColor);
      mat.emissiveIntensity = intensity;
    }
  });
}
