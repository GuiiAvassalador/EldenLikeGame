import * as THREE from 'three';

/**
 * Shared procedural 3D models for the 5 Common (Gray) Spears:
 * 1) Lança Rápida (`wp_swift_spear`)
 * 2) Lança de Espinhos (`wp_spiked_spear`)
 * 3) Pilar de Tocha (`wp_torch_pole`)
 * 4) Lança de Madeira (`wp_wooden_spear`)
 * 5) Lança de Metal (`wp_metal_spear`)
 *
 * Coordinate convention matches `commonSwordsModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the shaft.
 * - Butt extends along -Z (~ -0.92 .. -1.05); spearhead / torch tip extends along +Z (~ +1.55 .. +1.82).
 * - Blade/head meshes carry `userData.isSwordBlade = true` so emissive glows work cleanly.
 * - ZERO dynamic PointLights: `wp_torch_pole` uses AdditiveBlending layered emissive flame geometry.
 */

export const COMMON_SPEAR_IDS = new Set<string>([
  'wp_swift_spear',
  'wp_spiked_spear',
  'wp_torch_pole',
  'wp_wooden_spear',
  'wp_metal_spear',
]);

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

/**
 * Diamond-cross-section leaf spearhead extending along +Z from zBase -> zMid -> zTip.
 */
function buildLeafSpearheadGeometry(
  zBase: number,
  zWide: number,
  zTip: number,
  halfWidthBase: number,
  halfWidthWide: number,
  halfThickBase: number,
  halfThickWide: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const pushTri = (a: [number, number, number], b: [number, number, number], c: [number, number, number]) => {
    positions.push(...a, ...b, ...c);
  };

  const r0: [number, number, number][] = [
    [0, halfThickBase, zBase],
    [halfWidthBase, 0, zBase],
    [0, -halfThickBase, zBase],
    [-halfWidthBase, 0, zBase],
  ];
  const r1: [number, number, number][] = [
    [0, halfThickWide, zWide],
    [halfWidthWide, 0, zWide],
    [0, -halfThickWide, zWide],
    [-halfWidthWide, 0, zWide],
  ];
  const tip: [number, number, number] = [0, 0, zTip];
  const baseCenter: [number, number, number] = [0, 0, zBase];

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    pushTri(r0[i], r0[j], r1[j]);
    pushTri(r0[i], r1[j], r1[i]);
    pushTri(r1[i], r1[j], tip);
    pushTri(baseCenter, r0[j], r0[i]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * 1) Lança Rápida (`wp_swift_spear`)
 * Long slender dark-iron shaft completely ringed/ribbed from end to end,
 * narrow compact dark metallic spearhead at top, and small sharp butt-spike at bottom.
 */
export function createSwiftSpearModel(): THREE.Group {
  const spear = new THREE.Group();

  const ironShaftMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    metalness: 0.78,
    roughness: 0.36,
    flatShading: true,
  });
  const ironRingMat = new THREE.MeshStandardMaterial({
    color: 0x676f7a,
    metalness: 0.84,
    roughness: 0.28,
    flatShading: true,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x2c3037,
    metalness: 0.85,
    roughness: 0.26,
    flatShading: true,
  });

  // Ringed/ribbed full-length slender shaft via LatheGeometry (single draw call!)
  const shaftPts: THREE.Vector2[] = [];
  const zMin = -0.92;
  const zMax = 1.24;
  const segments = 46;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = zMin + t * (zMax - zMin);
    const isRing = i % 2 === 0;
    const taper = t > 0.9 ? 1.0 + (t - 0.9) * 2.2 : t < 0.08 ? 0.72 + (t / 0.08) * 0.28 : 1.0;
    const r = (isRing ? 0.032 : 0.023) * taper;
    shaftPts.push(new THREE.Vector2(r, z));
  }
  const shaft = shadow(new THREE.Mesh(new THREE.LatheGeometry(shaftPts, 8), ironShaftMat));
  shaft.rotation.x = Math.PI / 2;
  spear.add(shaft);

  // Distinct brighter steel shoulder rings near top & butt
  for (const rz of [-0.84, -0.76, 1.12, 1.2, 1.26]) {
    const ring = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0085, 5, 9), ironRingMat));
    ring.position.z = rz;
    spear.add(ring);
  }

  // Compact metallic shoulder flange right beneath the narrow spearhead
  const collar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.075, 8), tipMat));
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 1.3;
  spear.add(collar);

  // Narrow short dark metallic spearhead
  const head = tagBlade(
    new THREE.Mesh(buildLeafSpearheadGeometry(1.32, 1.44, 1.72, 0.034, 0.05, 0.022, 0.018), tipMat)
  );
  spear.add(head);

  // Small sharp butt-spike at bottom (-Z)
  const buttSpike = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.19, 6), ironRingMat));
  buttSpike.rotation.x = -Math.PI / 2;
  buttSpike.position.z = -1.01;
  spear.add(buttSpike);

  return spear;
}

/**
 * 2) Lança de Espinhos (`wp_spiked_spear`)
 * Long dark metal shaft topped with a thick elongated cylindrical/spindle metal head
 * studded with protruding iron spikes right below a long thin piercing needle tip.
 */
export function createSpikedSpearModel(): THREE.Group {
  const spear = new THREE.Group();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x454643,
    metalness: 0.72,
    roughness: 0.42,
    flatShading: true,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x56544a,
    metalness: 0.76,
    roughness: 0.38,
    flatShading: true,
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0x8e939c,
    metalness: 0.86,
    roughness: 0.26,
    flatShading: true,
  });

  // Long dark slender metal shaft
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 1.98, 8), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.02;
  spear.add(shaft);

  // Subtle pommel cap at bottom
  const cap = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.028, 0.08, 8), headMat));
  cap.rotation.x = Math.PI / 2;
  cap.position.z = -0.98;
  spear.add(cap);

  // Thick elongated cylindrical/spindle-like metal sleeve head
  const sleevePts = [
    new THREE.Vector2(0.034, 0.96),
    new THREE.Vector2(0.056, 1.0),
    new THREE.Vector2(0.068, 1.08),
    new THREE.Vector2(0.074, 1.24),
    new THREE.Vector2(0.068, 1.42),
    new THREE.Vector2(0.054, 1.5),
    new THREE.Vector2(0.028, 1.54),
  ];
  const sleeve = tagBlade(new THREE.Mesh(new THREE.LatheGeometry(sleevePts, 8), headMat));
  sleeve.rotation.x = Math.PI / 2;
  spear.add(sleeve);

  // Collars framing the spiked cylinder
  for (const cz of [0.99, 1.51]) {
    const collar = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.011, 5, 10), spikeMat));
    collar.position.z = cz;
    spear.add(collar);
  }

  // Rings of protruding iron spikes studded along the thick head
  const spikeGeo = new THREE.ConeGeometry(0.013, 0.082, 4);
  const ringZValues = [1.08, 1.2, 1.32, 1.43];
  ringZValues.forEach((rz, ringIdx) => {
    const spikesInRing = 6;
    const angleOffset = (ringIdx % 2) * (Math.PI / spikesInRing);
    const radiusAtZ = ringIdx === 0 || ringIdx === 3 ? 0.062 : 0.07;
    for (let s = 0; s < spikesInRing; s++) {
      const a = (s / spikesInRing) * Math.PI * 2 + angleOffset;
      const spike = shadow(new THREE.Mesh(spikeGeo, spikeMat));
      spike.position.set(Math.cos(a) * (radiusAtZ + 0.024), Math.sin(a) * (radiusAtZ + 0.024), rz);
      spike.rotation.z = a - Math.PI / 2;
      spike.rotation.x = 0.14;
      spear.add(spike);
    }
  });

  // Long thin needle-like piercing steel point extending beyond the spiked head
  const needle = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.027, 0.34, 6), spikeMat));
  needle.rotation.x = Math.PI / 2;
  needle.position.z = 1.71;
  spear.add(needle);

  return spear;
}

/**
 * 3) Pilar de Tocha (`wp_torch_pole`)
 * Long dark charred wood/iron pole, ribbed metallic brazier collar/cup at top,
 * and a LIVE animated AdditiveBlending flame at the tip (ZERO dynamic PointLight!).
 */
export function createTorchPoleModel(): THREE.Group {
  const spear = new THREE.Group();

  const charredWoodMat = new THREE.MeshStandardMaterial({
    color: 0x35251e,
    metalness: 0.16,
    roughness: 0.84,
    flatShading: true,
  });
  const ironCupMat = new THREE.MeshStandardMaterial({
    color: 0x4b4846,
    metalness: 0.72,
    roughness: 0.44,
    flatShading: true,
  });
  const emberCoalMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d12,
    emissive: 0xea580c,
    emissiveIntensity: 1.5,
    roughness: 0.6,
  });

  // Long dark charred wooden shaft
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.034, 2.22, 8), charredWoodMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.14;
  spear.add(shaft);

  // Ribbed metallic collar/brazier neck near the top
  const cupPts = [
    new THREE.Vector2(0.034, 1.12),
    new THREE.Vector2(0.044, 1.15),
    new THREE.Vector2(0.038, 1.18),
    new THREE.Vector2(0.048, 1.22),
    new THREE.Vector2(0.042, 1.26),
    new THREE.Vector2(0.056, 1.3),
    new THREE.Vector2(0.115, 1.345), // flared shield disk
    new THREE.Vector2(0.115, 1.375),
    new THREE.Vector2(0.068, 1.39),
  ];
  const brazier = shadow(new THREE.Mesh(new THREE.LatheGeometry(cupPts, 10), ironCupMat));
  brazier.rotation.x = Math.PI / 2;
  spear.add(brazier);

  // Glowing ember wick/coal bed inside the torch cup
  const coal = tagBlade(new THREE.Mesh(new THREE.DodecahedronGeometry(0.062, 0), emberCoalMat));
  coal.scale.set(0.95, 0.95, 1.25);
  coal.position.z = 1.42;
  spear.add(coal);

  // Layered AdditiveBlending live flame (ZERO dynamic PointLight — ultra cheap 60 FPS!)
  const flameRoot = new THREE.Group();
  flameRoot.position.set(0, 0, 1.44);
  flameRoot.userData.isTorchFlameRoot = true;

  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const midFlameMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const coreFlameMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Outer dancing flame cone
  const outerConeGeo = new THREE.ConeGeometry(0.105, 0.44, 7);
  outerConeGeo.rotateX(Math.PI / 2);
  outerConeGeo.translate(0, 0, 0.2);
  const outerFlame = new THREE.Mesh(outerConeGeo, outerFlameMat);
  outerFlame.userData.isTorchFlamePart = true;
  outerFlame.userData.flameLayer = 0;
  flameRoot.add(outerFlame);

  // Mid amber flame tongue (slightly offset for organic lick)
  const midConeGeo = new THREE.ConeGeometry(0.078, 0.34, 6);
  midConeGeo.rotateX(Math.PI / 2);
  midConeGeo.translate(0, 0, 0.15);
  const midFlame = new THREE.Mesh(midConeGeo, midFlameMat);
  midFlame.userData.isTorchFlamePart = true;
  midFlame.userData.flameLayer = 1;
  flameRoot.add(midFlame);

  // Hot white-yellow inner core
  const coreGeo = new THREE.OctahedronGeometry(0.056, 0);
  coreGeo.scale(0.85, 0.85, 1.85);
  coreGeo.translate(0, 0, 0.1);
  const coreFlame = new THREE.Mesh(coreGeo, coreFlameMat);
  coreFlame.userData.isTorchFlamePart = true;
  coreFlame.userData.flameLayer = 2;
  flameRoot.add(coreFlame);

  // Two small detached additive flame wisps flickering ahead of the tip
  const wispGeo = new THREE.OctahedronGeometry(0.028, 0);
  for (let w = 0; w < 2; w++) {
    const wisp = new THREE.Mesh(wispGeo, w === 0 ? midFlameMat : outerFlameMat);
    wisp.position.set(w === 0 ? 0.03 : -0.03, w === 0 ? 0.025 : -0.02, 0.34 + w * 0.08);
    wisp.userData.isTorchFlamePart = true;
    wisp.userData.flameLayer = 3 + w;
    flameRoot.add(wisp);
  }

  spear.add(flameRoot);
  return spear;
}

/**
 * Animates the additive flame meshes on any equipped/previewed Pilar de Tocha.
 * Zero allocations, zero PointLights.
 */
export function updateTorchPoleFlameVisual(root: THREE.Object3D, elapsed: number): void {
  root.traverse((obj) => {
    if (!obj.userData?.isTorchFlamePart) return;
    const layer = obj.userData.flameLayer as number;
    if (layer === 0) {
      const f1 = Math.sin(elapsed * 14.5) * 0.11 + Math.cos(elapsed * 23.0) * 0.06;
      obj.scale.set(1 + f1 * 0.7, 1 - f1 * 0.45, 1 + f1 * 1.15);
      obj.rotation.x = Math.sin(elapsed * 11.2) * 0.1;
      obj.rotation.y = Math.cos(elapsed * 9.8) * 0.1;
    } else if (layer === 1) {
      const f2 = Math.sin(elapsed * 18.2 + 1.1) * 0.12;
      obj.scale.set(1 - f2 * 0.5, 1 + f2 * 0.6, 1 + f2 * 1.2);
      obj.rotation.x = Math.cos(elapsed * 13.4) * 0.14;
      obj.rotation.y = Math.sin(elapsed * 12.1) * 0.14;
    } else if (layer === 2) {
      const f3 = 1 + Math.sin(elapsed * 21.0) * 0.1;
      obj.scale.set(f3, f3, 1 + Math.cos(elapsed * 19.0) * 0.14);
    } else {
      const phase = (elapsed * (2.6 + (layer - 3) * 0.65) + (layer - 3) * 0.5) % 1;
      obj.position.z = 0.24 + phase * 0.26;
      obj.position.x = Math.sin(elapsed * 9 + layer * 2.1) * (0.03 + phase * 0.04);
      obj.position.y = Math.cos(elapsed * 8.2 + layer * 1.7) * (0.025 + phase * 0.035);
      const s = Math.max(0.15, (1 - phase) * 1.15);
      obj.scale.setScalar(s);
    }
  });
}

/**
 * 4) Lança de Madeira (`wp_wooden_spear`)
 * Rustic dark gnarled/twisted irregular wooden pole with protruding twig/root loop & knots,
 * carved wooden backward-facing barbs right below a sharp dark wooden/flint point.
 */
export function createWoodenSpearModel(): THREE.Group {
  const spear = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2d24,
    metalness: 0.04,
    roughness: 0.9,
    flatShading: true,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x281e17,
    metalness: 0.06,
    roughness: 0.86,
    flatShading: true,
  });
  const pointMat = new THREE.MeshStandardMaterial({
    color: 0x4f4338,
    metalness: 0.15,
    roughness: 0.78,
    flatShading: true,
  });

  // Gnarled, slightly crooked irregular branch shaft (TubeGeometry along organic curve)
  const branchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.015, 0.01, -0.96),
    new THREE.Vector3(0.014, -0.012, -0.52),
    new THREE.Vector3(-0.01, 0.012, -0.08),
    new THREE.Vector3(0.016, 0.008, 0.36),
    new THREE.Vector3(-0.018, -0.01, 0.78),
    new THREE.Vector3(0.012, 0.006, 1.1),
    new THREE.Vector3(0, 0, 1.34),
  ]);
  const branchGeo = new THREE.TubeGeometry(branchCurve, 22, 0.032, 7, false);
  // Subtle organic thickness knots along the shaft
  const pos = branchGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = (z + 0.96) / 2.3;
    const swell = (1.16 - t * 0.34) * (1 + Math.sin(z * 11.5) * 0.14);
    pos.setX(i, pos.getX(i) * swell);
    pos.setY(i, pos.getY(i) * swell);
  }
  branchGeo.computeVertexNormals();
  const shaft = shadow(new THREE.Mesh(branchGeo, barkMat));
  spear.add(shaft);

  // Signature curled twig / root loop protruding off the lower-mid shaft (as in reference image!)
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0, -0.18),
    new THREE.Vector3(0.095, 0.02, -0.12),
    new THREE.Vector3(0.115, 0.035, 0.02),
    new THREE.Vector3(0.055, 0.015, 0.08),
    new THREE.Vector3(0.018, 0, 0.02),
  ]);
  const twigLoop = shadow(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 12, 0.014, 5, false), darkWoodMat));
  spear.add(twigLoop);

  // Small jagged side splinter twigs along the mid/upper branch
  const twigGeo = new THREE.ConeGeometry(0.012, 0.09, 4);
  const twigPlacements: Array<[number, number, number, number, number]> = [
    [-0.035, 0.01, 0.42, 0.55, 0.8],
    [0.032, -0.015, 0.72, -0.45, -0.75],
    [-0.028, 0.015, -0.68, 0.6, 0.9],
  ];
  for (const [tx, ty, tz, rx, rz] of twigPlacements) {
    const twig = shadow(new THREE.Mesh(twigGeo, darkWoodMat));
    twig.position.set(tx, ty, tz);
    twig.rotation.set(rx, 0, rz);
    spear.add(twig);
  }

  // Carved backward-facing wooden barbs/serrations right beneath the spearhead
  const barbGeo = new THREE.ConeGeometry(0.016, 0.11, 4);
  for (let b = 0; b < 4; b++) {
    const bz = 1.04 + b * 0.075;
    const side = b < 3 ? -1 : 1;
    const barb = shadow(new THREE.Mesh(barbGeo, darkWoodMat));
    barb.position.set(side * 0.044, 0, bz);
    barb.rotation.set(-Math.PI * 0.72, 0, side * -0.58);
    spear.add(barb);
  }
  // Larger opposing barb right at spearhead base
  const bigBarb = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.145, 4), darkWoodMat));
  bigBarb.position.set(0.055, 0, 1.24);
  bigBarb.rotation.set(-Math.PI * 0.74, 0, -0.52);
  spear.add(bigBarb);

  // Rough sharpened dark wood / chipped flint spearhead tip
  const head = tagBlade(
    new THREE.Mesh(buildLeafSpearheadGeometry(1.26, 1.4, 1.76, 0.038, 0.064, 0.026, 0.022), pointMat)
  );
  spear.add(head);

  return spear;
}

/**
 * 5) Lança de Metal (`wp_metal_spear`)
 * Classic balanced steel spear: straight dark shaft, reinforced dark metallic ferrule/socket,
 * transitioning cleanly into a polished silver leaf-shaped steel blade.
 */
export function createMetalSpearModel(): THREE.Group {
  const spear = new THREE.Group();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x3b3129,
    metalness: 0.18,
    roughness: 0.72,
  });
  const ferruleMat = new THREE.MeshStandardMaterial({
    color: 0x383d46,
    metalness: 0.78,
    roughness: 0.34,
    flatShading: true,
  });
  const silverSteelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7e2,
    metalness: 0.88,
    roughness: 0.2,
    flatShading: true,
  });

  // Clean straight dark shaft
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.031, 2.02, 10), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.02;
  spear.add(shaft);

  // Butt ferrule cap
  const buttCap = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.024, 0.1, 8), ferruleMat));
  buttCap.rotation.x = Math.PI / 2;
  buttCap.position.z = -1.0;
  spear.add(buttCap);

  // Dark metallic collar/ferrule at upper shaft junction
  const collar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.12, 10), ferruleMat));
  collar.rotation.x = Math.PI / 2;
  collar.position.z = 1.04;
  spear.add(collar);

  const collarRing = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.009, 5, 10), ferruleMat));
  collarRing.position.z = 1.095;
  spear.add(collarRing);

  // Tapered polished steel socket/neck
  const socket = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.04, 0.22, 10), silverSteelMat));
  socket.rotation.x = Math.PI / 2;
  socket.position.z = 1.2;
  spear.add(socket);

  // Clean polished silver leaf-shaped steel spear blade
  const blade = tagBlade(
    new THREE.Mesh(buildLeafSpearheadGeometry(1.29, 1.48, 1.82, 0.026, 0.088, 0.018, 0.022), silverSteelMat)
  );
  spear.add(blade);

  // Subtle central steel fuller ridge
  const ridge = tagBlade(
    new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.028, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.85, roughness: 0.28 })
    )
  );
  ridge.position.z = 1.5;
  spear.add(ridge);

  return spear;
}

/**
 * Dispatcher for the 5 Common Spears.
 * Returns null if the weaponId is not one of the 5 custom common spears.
 */
export function createCommonSpearModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_swift_spear':
      return createSwiftSpearModel();
    case 'wp_spiked_spear':
      return createSpikedSpearModel();
    case 'wp_torch_pole':
      return createTorchPoleModel();
    case 'wp_wooden_spear':
      return createWoodenSpearModel();
    case 'wp_metal_spear':
      return createMetalSpearModel();
    default:
      return null;
  }
}
