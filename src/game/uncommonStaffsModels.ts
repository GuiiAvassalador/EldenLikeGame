import * as THREE from 'three';

/**
 * Lightweight procedural 3D models for the 5 Uncommon (Green) Staffs:
 * 1) Cajado Esquelético (`wp_skeletal_staff`) — bent pale bone shaft ending in a clawed skeletal hand
 * 2) Cajado do Sacerdote (`wp_priest_staff`) — aged bronze rod with serpent band, cross flange & top brass bell
 * 3) Cajado Negro (`wp_black_staff`) — sleek obsidian notched wand-staff with dark crowned tip
 * 4) Cajado de Cristal (`wp_crystal_staff`) — indigo-blue shaft, crystal collar & crescent frame cradling a glowing gem
 * 5) Cajado Bifurcado (`wp_forked_staff`) — weathered bronze-wood staff flaring into a U-shaped fork tipped with crimson orbs
 *
 * Coordinate convention matches `commonStaffsModels.ts` & `getStaffTipWorldPosition`:
 * - Origin (0, 0, 0) sits at the hero's right-hand grip inside `weaponPivot`.
 * - Shaft runs along -Z (~ -0.58) to +Z (~ +1.36 .. +1.42).
 * - Uses MeshStandardMaterial for hero metallic/bone highlights (zero dynamic PointLights).
 */

export const UNCOMMON_STAFF_IDS = new Set<string>([
  'wp_skeletal_staff',
  'wp_priest_staff',
  'wp_black_staff',
  'wp_crystal_staff',
  'wp_forked_staff',
]);

let cachedBoneTex: THREE.CanvasTexture | null = null;
let cachedObsidianTex: THREE.CanvasTexture | null = null;

function createStripedTex(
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
    const w = 1 + rand() * 3.0;
    ctx.fillStyle = rand() < 0.6 ? darkHex : lightHex;
    ctx.globalAlpha = 0.2 + rand() * 0.26;
    ctx.fillRect(x, 0, w, size);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

function getBoneTexture(): THREE.CanvasTexture {
  if (!cachedBoneTex) {
    cachedBoneTex = createStripedTex('#8a8884', '#504e4b', '#bcb9b2', 31019);
  }
  return cachedBoneTex;
}

function getObsidianTexture(): THREE.CanvasTexture {
  if (!cachedObsidianTex) {
    cachedObsidianTex = createStripedTex('#222126', '#0e0d12', '#3c3a44', 82411);
  }
  return cachedObsidianTex;
}

function addMesh<T extends THREE.Mesh>(m: T, cast = true): T {
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
}

/**
 * 1) Cajado Esquelético (`wp_skeletal_staff`)
 * Pale ash-grey curved skeletal arm/spine shaft bent below the grip,
 * ending at the top in a grasping bony hand with curled pale claws.
 */
function createSkeletalStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getBoneTexture(),
    roughness: 0.78,
    metalness: 0.08,
  });
  const jointMat = new THREE.MeshStandardMaterial({
    color: 0x5c5853,
    roughness: 0.85,
    metalness: 0.06,
  });
  const coreGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });

  // Bent lower elbow shaft curving cleanly along -Z .. +Z
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0, -0.58),
    new THREE.Vector3(-0.08, 0.02, -0.22),
    new THREE.Vector3(0.0, 0.0, 0.14),
    new THREE.Vector3(0.03, -0.02, 0.62),
    new THREE.Vector3(0.01, 0.01, 1.06),
  ]);
  const shaftGeo = new THREE.TubeGeometry(lowerCurve, 18, 0.044, 8, false);
  g.add(addMesh(new THREE.Mesh(shaftGeo, boneMat)));

  // Knobby elbow & wrist vertebrae joints
  for (const [x, y, z, s] of [
    [-0.13, 0, -0.56, 0.064],
    [-0.08, 0.02, -0.2, 0.056],
    [0.02, -0.01, 0.58, 0.052],
    [0.01, 0.01, 1.02, 0.062],
  ]) {
    const knob = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), jointMat);
    knob.position.set(x, y, z);
    g.add(addMesh(knob));
  }

  // Sculpted skeletal palm & 4 curled claw fingers grasping upward at the tip
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.16), boneMat);
  palm.position.set(0.01, 0.01, 1.12);
  g.add(addMesh(palm));

  const fingerAngles = [-0.46, -0.15, 0.16, 0.48];
  for (let i = 0; i < fingerAngles.length; i++) {
    const fa = fingerAngles[i];
    const lenScale = i === 1 || i === 2 ? 1.0 : 0.84;
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(fa * 0.18, 0.01, 1.16),
      new THREE.Vector3(fa * 0.28, 0.06 * lenScale, 1.32 * lenScale + 0.16 * (1 - lenScale)),
      new THREE.Vector3(fa * 0.12, 0.01, 1.44 * lenScale + 0.18 * (1 - lenScale)),
    ]);
    const fGeo = new THREE.TubeGeometry(fCurve, 7, 0.019, 5, false);
    g.add(addMesh(new THREE.Mesh(fGeo, boneMat)));
  }
  // Opposing thumb claw
  const thumbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.09, -0.03, 1.12),
    new THREE.Vector3(0.14, -0.09, 1.24),
    new THREE.Vector3(0.08, -0.06, 1.35),
  ]);
  g.add(addMesh(new THREE.Mesh(new THREE.TubeGeometry(thumbCurve, 6, 0.018, 5, false), boneMat)));

  // Faint warm-yellow inner ember speck nested between the claws
  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), coreGlowMat);
  ember.position.set(0.01, 0.01, 1.28);
  g.add(ember);

  return g;
}

/**
 * 2) Cajado do Sacerdote (`wp_priest_staff`)
 * Weathered bronze-grey rod with cross-guard flanges, coiled serpent band,
 * and a rounded antique brass bell/censer chalice crowning the tip.
 */
function createPriestStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const rodMat = new THREE.MeshStandardMaterial({
    color: 0x6b6456,
    roughness: 0.56,
    metalness: 0.42,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb8a369,
    roughness: 0.36,
    metalness: 0.68,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x3b372f,
    roughness: 0.55,
    metalness: 0.52,
  });
  const bellGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xeab308,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });

  // Main straight rod
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.66, 10), rodMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0, 0.25);
  g.add(addMesh(shaft));

  // Coiled wrap band along middle shaft
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.013, 6, 12), darkMetalMat);
    ring.position.set(0.01 * (i % 2 === 0 ? 1 : -1), 0, 0.48 + i * 0.09);
    ring.rotation.x = 0.28;
    g.add(addMesh(ring));
  }

  // Cross-guard flange below the bell
  const guard = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.28, 6), rodMat);
  guard.rotation.z = Math.PI / 2;
  guard.position.set(-0.12, 0, 0.96);
  const guardR = guard.clone();
  guardR.rotation.z = -Math.PI / 2;
  guardR.position.x = 0.12;
  g.add(addMesh(guard), addMesh(guardR));

  // Top antique brass bell / chalice profile (LatheGeometry)
  const bellPts = [
    new THREE.Vector2(0.035, 0),
    new THREE.Vector2(0.06, 0.05),
    new THREE.Vector2(0.14, 0.13),
    new THREE.Vector2(0.165, 0.24),
    new THREE.Vector2(0.145, 0.34),
    new THREE.Vector2(0.125, 0.36),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 14);
  bellGeo.rotateX(Math.PI / 2);
  const bell = new THREE.Mesh(bellGeo, brassMat);
  bell.position.set(0, 0, 1.02);
  bell.name = 'priestBellHead';
  g.add(addMesh(bell));

  // Decorative relief rings around the bell
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.016, 6, 16), darkMetalMat);
  rim.position.set(0, 0, 1.24);
  g.add(addMesh(rim));

  // Glowing golden clapper inside the bell mouth
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), bellGlowMat);
  clapper.position.set(0, 0, 1.32);
  g.add(clapper);

  // Butt cap
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), brassMat);
  pommel.position.set(0, 0, -0.58);
  g.add(addMesh(pommel));

  return g;
}

/**
 * 3) Cajado Negro (`wp_black_staff`)
 * Sleek dark obsidian/charcoal notched wand-staff with subtle segmented rings,
 * tapered collar near the head, and a small crested dark crown.
 */
function createBlackStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getObsidianTexture(),
    roughness: 0.42,
    metalness: 0.56,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x16141d,
    roughness: 0.35,
    metalness: 0.68,
  });
  const darkCoreMat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  // Tapered obsidian rod
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.026, 1.88, 9), obsidianMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0, 0.36);
  g.add(addMesh(shaft));

  // Subtle carved segment notches along the length
  for (let i = 0; i < 6; i++) {
    const z = -0.25 + i * 0.24;
    const r = 0.036 + i * 0.0028;
    const notch = new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 5, 10), collarMat);
    notch.position.set(0, 0, z);
    g.add(addMesh(notch));
  }

  // Flared winged collar near the crown
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.044, 0.14, 6), collarMat);
  flare.rotation.x = Math.PI / 2;
  flare.position.set(0, 0, 1.02);
  g.add(addMesh(flare));

  // Sculpted upper grip-crown & hollow tip prongs
  const upperNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.3, 8), obsidianMat);
  upperNeck.rotation.x = Math.PI / 2;
  upperNeck.position.set(0, 0, 1.2);
  g.add(addMesh(upperNeck));

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 5), collarMat);
    prong.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, 1.38);
    prong.rotation.x = Math.PI / 2;
    g.add(addMesh(prong));
  }

  // Subtle dark violet void core recessed inside crown
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), darkCoreMat);
  core.position.set(0, 0, 1.36);
  g.add(core);

  return g;
}

/**
 * 4) Cajado de Cristal (`wp_crystal_staff`)
 * Slender royal indigo-blue metallic shaft with faceted crystal collar cluster
 * beneath an arched crescent-moon cradle enclosing a floating glowing crystal orb.
 */
function createCrystalStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x2f3b6e,
    roughness: 0.34,
    metalness: 0.72,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.35,
  });
  const brightOrbMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.45,
    roughness: 0.12,
    metalness: 0.2,
  });

  // Slender blue-steel rod
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 1.72, 10), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0, 0.24);
  g.add(addMesh(shaft));

  // Small metallic pommel tip
  const butt = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 6), shaftMat);
  butt.rotation.x = -Math.PI / 2;
  butt.position.set(0, 0, -0.66);
  g.add(addMesh(butt));

  // Faceted crystal cluster collar radiating beneath the crescent
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.19, 5), crystalMat);
    shard.position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 1.04);
    shard.rotation.z = -a - Math.PI / 2;
    shard.rotation.x = 0.45;
    g.add(addMesh(shard, false));
  }

  // Arched crescent frame crowning the staff
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.185, 0.026, 8, 18, Math.PI * 1.15),
    shaftMat
  );
  arch.position.set(0, 0, 1.24);
  arch.rotation.z = -Math.PI * 0.075;
  g.add(addMesh(arch));

  // Supporting V-struts linking collar to crescent ends
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 6), shaftMat);
    strut.position.set(side * 0.095, 0, 1.13);
    strut.rotation.x = Math.PI / 2;
    strut.rotation.z = -side * 0.52;
    g.add(addMesh(strut));
  }

  // Floating glowing sapphire crystal orb nested inside the crescent
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.078, 1), brightOrbMat);
  orb.position.set(0, 0, 1.28);
  g.add(orb);

  return g;
}

/**
 * 5) Cajado Bifurcado (`wp_forked_staff`)
 * Straight weathered bronze-wood shaft flaring at the top into a U-shaped
 * tuning-fork cradle tipped with two dark crimson spheres.
 */
function createForkedStaffModel(): THREE.Group {
  const g = new THREE.Group();
  const woodBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x736348,
    roughness: 0.62,
    metalness: 0.34,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x4f4331,
    roughness: 0.54,
    metalness: 0.45,
  });
  const crimsonOrbMat = new THREE.MeshStandardMaterial({
    color: 0x9f1239,
    emissive: 0xbe123c,
    emissiveIntensity: 0.62,
    roughness: 0.26,
    metalness: 0.28,
  });

  // Straight weathered bronze-wood rod
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 1.68, 10), woodBronzeMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0, 0.22);
  g.add(addMesh(shaft));

  // Tapered flared base ferrule
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.03, 0.09, 8), collarMat);
  pommel.rotation.x = Math.PI / 2;
  pommel.position.set(0, 0, -0.62);
  g.add(addMesh(pommel));

  // Thick collar below the fork
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.04, 0.16, 10), collarMat);
  neck.rotation.x = Math.PI / 2;
  neck.position.set(0, 0, 1.06);
  g.add(addMesh(neck));

  // Symmetrical U-shaped fork cradle opening toward +Z
  const forkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.185, 0, 1.38),
    new THREE.Vector3(-0.19, 0, 1.2),
    new THREE.Vector3(-0.09, 0, 1.11),
    new THREE.Vector3(0.0, 0, 1.09),
    new THREE.Vector3(0.09, 0, 1.11),
    new THREE.Vector3(0.19, 0, 1.2),
    new THREE.Vector3(0.185, 0, 1.38),
  ]);
  const forkMesh = new THREE.Mesh(
    new THREE.TubeGeometry(forkCurve, 18, 0.034, 8, false),
    woodBronzeMat
  );
  g.add(addMesh(forkMesh));

  // Twin dark crimson gems capping both prongs of the fork
  for (const sx of [-0.185, 0.185]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 10), crimsonOrbMat);
    cap.position.set(sx, 0, 1.41);
    g.add(cap);
  }

  return g;
}

const modelCache = new Map<string, THREE.Group>();

function buildUncommonStaffPrototype(id: string): THREE.Group | null {
  switch (id) {
    case 'wp_skeletal_staff':
      return createSkeletalStaffModel();
    case 'wp_priest_staff':
      return createPriestStaffModel();
    case 'wp_black_staff':
      return createBlackStaffModel();
    case 'wp_crystal_staff':
      return createCrystalStaffModel();
    case 'wp_forked_staff':
      return createForkedStaffModel();
    default:
      return null;
  }
}

/**
 * Lazy-loaded + globally cached clone factory matching `commonStaffsModels.ts`.
 */
export function createUncommonStaffModel(weaponId: string): THREE.Group | null {
  if (!UNCOMMON_STAFF_IDS.has(weaponId)) return null;
  let proto = modelCache.get(weaponId);
  if (!proto) {
    const built = buildUncommonStaffPrototype(weaponId);
    if (!built) return null;
    proto = built;
    modelCache.set(weaponId, proto);
  }
  return proto.clone(true);
}
