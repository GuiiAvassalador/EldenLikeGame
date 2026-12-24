import * as THREE from 'three';

/**
 * Lightweight procedural 3D models for the 5 Common (Gray) Staffs:
 * 1) Cajado Rústico (`wp_staff_rustic`)
 * 2) Cajado Antigo (`wp_staff_ancient`)
 * 3) Cajado de Batalha (`wp_staff_battle`)
 * 4) Cajado de Aprendiz de Mago (`wp_staff_apprentice`)
 * 5) Cajado Improvisado (`wp_staff_improvised`)
 *
 * Coordinate convention matches `mageHeroModel.ts` (`createBattleMageStaff`) & `getStaffTipWorldPosition`:
 * - Origin (0, 0, 0) sits at the hero's right-hand grip inside `weaponPivot`.
 * - Lower shaft extends along -Z (~ -0.56); spell-casting tip sits cleanly around z = +1.36 .. +1.42.
 * - ZERO dynamic PointLights — crystals use lightweight emissive PBR materials for 60 FPS.
 */

export const COMMON_STAFF_IDS = new Set<string>([
  'wp_staff_rustic',
  'wp_staff_ancient',
  'wp_staff_battle',
  'wp_staff_apprentice',
  'wp_staff_improvised',
]);

let cachedDarkWoodTex: THREE.CanvasTexture | null = null;
let cachedGreyBarkTex: THREE.CanvasTexture | null = null;
let cachedPaleBranchTex: THREE.CanvasTexture | null = null;
let cachedDarkIronTex: THREE.CanvasTexture | null = null;

function createBarkTexture(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  seedInit: number
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = seedInit;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 64; i++) {
    const x = rand() * size;
    const w = 1 + rand() * 3.2;
    ctx.fillStyle = rand() < 0.62 ? darkHex : lightHex;
    ctx.globalAlpha = 0.22 + rand() * 0.28;
    ctx.fillRect(x, 0, w, size);
  }
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = darkHex;
    ctx.globalAlpha = 0.34;
    ctx.fillRect(x, y, 2 + rand() * 6, 1.5);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

function getDarkWoodTexture(): THREE.CanvasTexture {
  if (!cachedDarkWoodTex) {
    cachedDarkWoodTex = createBarkTexture('#463024', '#24160f', '#6b4d3a', 19127);
  }
  return cachedDarkWoodTex;
}

function getGreyBarkTexture(): THREE.CanvasTexture {
  if (!cachedGreyBarkTex) {
    cachedGreyBarkTex = createBarkTexture('#484640', '#252420', '#6c685e', 44219);
  }
  return cachedGreyBarkTex;
}

function getPaleBranchTexture(): THREE.CanvasTexture {
  if (!cachedPaleBranchTex) {
    cachedPaleBranchTex = createBarkTexture('#c5c1b8', '#8d8980', '#e3e0d8', 77313);
  }
  return cachedPaleBranchTex;
}

function getDarkIronTexture(): THREE.CanvasTexture {
  if (!cachedDarkIronTex) {
    cachedDarkIronTex = createBarkTexture('#343942', '#191c22', '#5c6472', 91823);
  }
  return cachedDarkIronTex;
}

function castMesh<T extends THREE.Mesh>(m: T, cast = true): T {
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

/**
 * 1) Cajado Rústico (`wp_staff_rustic`)
 * Long, straight dark worn hardwood shaft with small carved rings near the top
 * and a small glowing cyan-blue faceted crystal embedded in the tip.
 */
function createRusticStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getDarkWoodTexture(),
    roughness: 0.86,
    metalness: 0.05,
  });
  const carvedRingMat = new THREE.MeshStandardMaterial({
    color: 0x2a1c14,
    roughness: 0.9,
    metalness: 0.06,
  });
  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.15,
  });

  // Main straight slightly tapered wooden shaft (z = -0.56 .. +1.26)
  const shaft = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 1.82, 10), woodMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.35;
  g.add(shaft);

  // Rounded worn butt end
  const butt = castMesh(new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), carvedRingMat), false);
  butt.position.z = -0.56;
  g.add(butt);

  // Carved subtle bands near the upper grip/neck (faithful to Image 1)
  for (const bz of [1.04, 1.1, 1.16]) {
    const ring = castMesh(new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.0055, 5, 10), carvedRingMat), false);
    ring.position.z = bz;
    g.add(ring);
  }

  // Tapered wooden socket collar holding the cyan stone
  const socket = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.11, 10), carvedRingMat), false);
  socket.rotation.x = Math.PI / 2;
  socket.position.z = 1.29;
  g.add(socket);

  // Small bright cyan-blue crystal point mounted right at z = 1.38
  const crystal = castMesh(new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 0), cyanCrystalMat), false);
  crystal.scale.set(0.76, 0.76, 1.55);
  crystal.position.z = 1.38;
  g.add(crystal);

  return g;
}

/**
 * 2) Cajado Antigo (`wp_staff_ancient`)
 * Worn, slightly sinuous grey-dark gnarled wood staff with carved ribs along the shaft,
 * sharpened bottom tip, and a hooked shepherd crown holding a pendant glowing turquoise crystal.
 */
function createAncientStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getGreyBarkTexture(),
    roughness: 0.88,
    metalness: 0.08,
  });
  const darkBarkMat = new THREE.MeshStandardMaterial({
    color: 0x2b2a26,
    roughness: 0.92,
    metalness: 0.06,
  });
  const turquoiseMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 1.45,
    roughness: 0.18,
    metalness: 0.14,
  });

  // Gently sinuous ancient shaft curving into a hook at the apex
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.015, -0.52),
    new THREE.Vector3(0.012, 0.012, -0.1),
    new THREE.Vector3(-0.01, -0.01, 0.34),
    new THREE.Vector3(0.008, 0.025, 0.78),
    new THREE.Vector3(0.0, 0.075, 1.08),
    new THREE.Vector3(0.0, 0.155, 1.28),
    new THREE.Vector3(0.0, 0.145, 1.42),
    new THREE.Vector3(0.0, 0.065, 1.45),
  ]);
  const shaftGeo = new THREE.TubeGeometry(curve, 26, 0.031, 8, false);
  const shaft = castMesh(new THREE.Mesh(shaftGeo, woodMat));
  g.add(shaft);

  // Sharply tapered ancient lower point
  const buttSpike = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.029, 0.24, 7), darkBarkMat), false);
  buttSpike.rotation.x = -Math.PI / 2;
  buttSpike.position.set(0, -0.018, -0.62);
  g.add(buttSpike);

  // Carved knotted ribs / spiral ridges along mid-upper shaft (faithful to Image 2)
  for (let i = 0; i < 7; i++) {
    const t = 0.34 + i * 0.055;
    const pt = curve.getPoint(t);
    const rib = castMesh(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 5, 8), darkBarkMat), false);
    rib.position.copy(pt);
    rib.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.25;
    g.add(rib);
  }

  // Carved decorative side spur along upper-middle bend
  const spur = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.14, 5), darkBarkMat), false);
  spur.position.set(0, 0.032, 0.06);
  spur.rotation.x = Math.PI * 0.42;
  g.add(spur);

  // Small dark clasp & glowing turquoise/teal teardrop crystal hanging inside the hook curve
  const clasp = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.04, 6), darkBarkMat), false);
  clasp.position.set(0, 0.115, 1.36);
  clasp.rotation.x = 0.25;
  g.add(clasp);

  const crystal = castMesh(new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), turquoiseMat), false);
  crystal.scale.set(0.66, 1.35, 0.72);
  crystal.position.set(0, 0.062, 1.35);
  crystal.rotation.x = 0.28;
  g.add(crystal);

  return g;
}

/**
 * 3) Cajado de Batalha (`wp_staff_battle`)
 * Heavy imposing dark-iron spiral-twisted shaft, pointed metallic collar guard at the upper third,
 * and a sharp spear-like indigo/violet-blue crystal blade at the apex.
 */
function createBattleStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getDarkIronTexture(),
    roughness: 0.42,
    metalness: 0.78,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    roughness: 0.48,
    metalness: 0.72,
  });
  const indigoCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x818cf8,
    emissive: 0x4f46e5,
    emissiveIntensity: 1.3,
    roughness: 0.16,
    metalness: 0.28,
  });

  // Core solid dark-iron shaft (z = -0.52 .. +1.18)
  const core = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 1.7, 10), darkIronMat));
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.33;
  g.add(core);

  // Spiral-twisted twin forged iron ribs coiling along the entire battle staff
  for (let strand = 0; strand < 2; strand++) {
    const phase = strand * Math.PI;
    const pts: THREE.Vector3[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = -0.46 + t * 1.62;
      const a = phase + t * Math.PI * 5.2;
      const r = 0.026 + t * 0.008;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
    }
    const twistCurve = new THREE.CatmullRomCurve3(pts);
    const twistMesh = castMesh(
      new THREE.Mesh(new THREE.TubeGeometry(twistCurve, 26, 0.013, 6, false), ironMat),
      false
    );
    g.add(twistMesh);
  }

  // Tapered iron bottom spike
  const buttCap = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.16, 6), ironMat), false);
  buttCap.rotation.x = -Math.PI / 2;
  buttCap.position.z = -0.58;
  g.add(buttCap);

  // Pointed metallic collar guard at the upper third (z = 0.62, faithful to Image 3)
  const collarBand = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.09, 8), ironMat), false);
  collarBand.rotation.x = Math.PI / 2;
  collarBand.position.z = 0.54;
  g.add(collarBand);

  const guardRing = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.038, 0.1, 8), darkIronMat));
  guardRing.rotation.x = Math.PI / 2;
  guardRing.position.z = 0.66;
  g.add(guardRing);

  // Twin pointed wing prongs flaring symmetrically from the upper collar guard
  for (const side of [-1, 1] as const) {
    const wing = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.125, 5), ironMat), false);
    wing.position.set(0, side * 0.068, 0.68);
    wing.rotation.x = side * 0.65;
    wing.rotation.z = side * 0.12;
    g.add(wing);
  }

  // Dark metal mount socket at z = 1.18 cradling the crystal spearhead
  const headSocket = castMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.12, 8), darkIronMat), false);
  headSocket.rotation.x = Math.PI / 2;
  headSocket.position.z = 1.18;
  g.add(headSocket);

  // Sharp spear-tip indigo/violet-blue crystal blade (z = 1.20 .. 1.48)
  const bladeCone = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.29, 4), indigoCrystalMat));
  bladeCone.rotation.x = Math.PI / 2;
  bladeCone.scale.set(0.64, 1.0, 1.18);
  bladeCone.position.z = 1.35;
  g.add(bladeCone);

  const bladeBase = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.07, 4), indigoCrystalMat), false);
  bladeBase.rotation.x = -Math.PI / 2;
  bladeBase.scale.set(0.64, 1.0, 1.18);
  bladeBase.position.z = 1.19;
  g.add(bladeBase);

  return g;
}

/**
 * 4) Cajado de Aprendiz de Mago (`wp_staff_apprentice`)
 * Slender, slightly crooked dark ash-grey wooden branch with natural knots/thorns
 * along its shaft and a glowing raw purple/amethyst crystal nestled in the top.
 */
function createApprenticeMageStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const branchMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getGreyBarkTexture(),
    roughness: 0.9,
    metalness: 0.04,
  });
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0x332f2b,
    roughness: 0.94,
    metalness: 0.04,
  });
  const amethystMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.16,
  });

  // Slender slightly crooked dark-grey natural branch
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.015, -0.56),
    new THREE.Vector3(0.014, 0.008, -0.14),
    new THREE.Vector3(-0.015, 0.022, 0.28),
    new THREE.Vector3(0.012, -0.008, 0.72),
    new THREE.Vector3(-0.006, 0.016, 1.05),
    new THREE.Vector3(0.0, 0.008, 1.28),
  ]);
  const branch = castMesh(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.024, 7, false), branchMat));
  g.add(branch);

  // Subtle tapered lower branch tip
  const butt = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.023, 0.14, 6), knotMat), false);
  butt.rotation.x = -Math.PI / 2;
  butt.position.set(0, -0.018, -0.62);
  g.add(butt);

  // Natural small knots & thorns sticking out along the branch (faithful to Image 4)
  const thornSpecs: Array<[number, number, number, number]> = [
    [0.18, 0.65, 0.048, 0.9],
    [0.36, -0.82, 0.052, -0.85],
    [0.54, 0.45, 0.056, 0.78],
    [0.72, -0.55, 0.06, -0.95],
    [0.86, 0.75, 0.05, 0.85],
  ];
  for (const [t, angZ, len, tiltX] of thornSpecs) {
    const pt = curve.getPoint(t);
    const thorn = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.011, len, 5), knotMat), false);
    thorn.position.copy(pt);
    thorn.rotation.set(tiltX, 0, angZ);
    thorn.translateY(len * 0.45);
    g.add(thorn);
  }

  // Gnarled wooden bark claws clasping the amethyst crystal at the apex
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + 0.35;
    const claw = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.125, 5), knotMat), false);
    claw.position.set(Math.cos(a) * 0.024, 0.008 + Math.sin(a) * 0.024, 1.31);
    claw.rotation.x = Math.PI / 2 + Math.sin(a) * 0.22;
    claw.rotation.z = -Math.cos(a) * 0.22;
    g.add(claw);
  }

  // Raw faceted purple/amethyst crystal cluster right at z = 1.38
  const mainGem = castMesh(new THREE.Mesh(new THREE.DodecahedronGeometry(0.052, 0), amethystMat), false);
  mainGem.scale.set(0.88, 0.88, 1.38);
  mainGem.position.set(0, 0.01, 1.37);
  mainGem.rotation.set(0.22, 0.4, 0.15);
  g.add(mainGem);

  const subGem = castMesh(new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), amethystMat), false);
  subGem.scale.set(0.82, 0.82, 1.25);
  subGem.position.set(0.026, 0.026, 1.35);
  subGem.rotation.set(-0.3, 0.2, 0.45);
  g.add(subGem);

  return g;
}

/**
 * 5) Cajado Improvisado (`wp_staff_improvised`)
 * Natural dry, crooked bleached pale whitish-grey branch with multiple thin dry forked twigs
 * branching upward near the top — NO crystals, NO metal, and NO circular base.
 */
function createImprovisedStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const paleBranchMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getPaleBranchTexture(),
    roughness: 0.93,
    metalness: 0.02,
  });
  const dryTipMat = new THREE.MeshStandardMaterial({
    color: 0xb6b1a6,
    roughness: 0.95,
    metalness: 0.02,
  });

  // Main crooked dry bleached trunk branch (z = -0.54 .. +1.28)
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.02, -0.54),
    new THREE.Vector3(-0.022, 0.012, -0.1),
    new THREE.Vector3(0.026, 0.028, 0.34),
    new THREE.Vector3(-0.018, 0.008, 0.76),
    new THREE.Vector3(0.022, 0.038, 1.12),
    new THREE.Vector3(-0.008, 0.062, 1.36),
  ]);
  const mainBranch = castMesh(new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 22, 0.029, 7, false), paleBranchMat));
  g.add(mainBranch);

  // Tapered jagged bottom broken wood tip (no circular pedestal!)
  const buttBreak = castMesh(new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.13, 6), dryTipMat), false);
  buttBreak.rotation.x = -Math.PI / 2;
  buttBreak.position.set(0, -0.022, -0.6);
  g.add(buttBreak);

  // Multiple thin crooked dry twigs & forks ramifying near the upper half (faithful to Image 5)
  const twigCurves: Array<{ pts: THREE.Vector3[]; rad: number }> = [
    // Prominent upper-right dry fork
    {
      pts: [
        new THREE.Vector3(0.014, 0.022, 0.62),
        new THREE.Vector3(0.082, 0.088, 0.92),
        new THREE.Vector3(0.118, 0.138, 1.24),
        new THREE.Vector3(0.135, 0.165, 1.44),
      ],
      rad: 0.014,
    },
    // Prominent upper-left crooked twig
    {
      pts: [
        new THREE.Vector3(-0.012, 0.014, 0.72),
        new THREE.Vector3(-0.095, 0.072, 1.0),
        new THREE.Vector3(-0.125, 0.112, 1.28),
        new THREE.Vector3(-0.115, 0.145, 1.46),
      ],
      rad: 0.013,
    },
    // Mid-upper downward-tilted dry offshoot
    {
      pts: [
        new THREE.Vector3(0.018, 0.028, 0.44),
        new THREE.Vector3(0.075, -0.048, 0.68),
        new THREE.Vector3(0.105, -0.072, 0.88),
      ],
      rad: 0.011,
    },
    // Crown central-top fine fork splitting off main tip
    {
      pts: [
        new THREE.Vector3(0.016, 0.036, 1.06),
        new THREE.Vector3(0.052, 0.095, 1.26),
        new THREE.Vector3(0.038, 0.125, 1.48),
      ],
      rad: 0.01,
    },
    // Lower subtle dry twig stub
    {
      pts: [
        new THREE.Vector3(-0.015, 0.015, 0.16),
        new THREE.Vector3(-0.068, 0.055, 0.36),
        new THREE.Vector3(-0.082, 0.078, 0.5),
      ],
      rad: 0.0095,
    },
    // Fine secondary sprig off the right fork
    {
      pts: [
        new THREE.Vector3(0.098, 0.11, 1.08),
        new THREE.Vector3(0.155, 0.078, 1.22),
        new THREE.Vector3(0.175, 0.065, 1.32),
      ],
      rad: 0.0075,
    },
  ];

  for (const spec of twigCurves) {
    const c = new THREE.CatmullRomCurve3(spec.pts);
    const twig = castMesh(new THREE.Mesh(new THREE.TubeGeometry(c, 10, spec.rad, 5, false), paleBranchMat), false);
    g.add(twig);

    // Sharp tapered dry twig tip cap
    const end = spec.pts[spec.pts.length - 1];
    const prev = spec.pts[spec.pts.length - 2];
    const dir = new THREE.Vector3().subVectors(end, prev).normalize();
    const tip = castMesh(new THREE.Mesh(new THREE.ConeGeometry(spec.rad * 1.05, 0.065, 5), dryTipMat), false);
    tip.position.copy(end).addScaledVector(dir, 0.025);
    tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(tip);
  }

  return g;
}

/**
 * Factory for the 5 Common (Gray) Staff 3D models.
 * Returns null for any weapon ID outside the 5 Common Staffs.
 */
export function createCommonStaffModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_staff_rustic':
      return createRusticStaffModel();
    case 'wp_staff_ancient':
      return createAncientStaffModel();
    case 'wp_staff_battle':
      return createBattleStaffModel();
    case 'wp_staff_apprentice':
      return createApprenticeMageStaffModel();
    case 'wp_staff_improvised':
      return createImprovisedStaffModel();
    default:
      return null;
  }
}
