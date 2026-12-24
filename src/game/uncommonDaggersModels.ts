import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Uncommon (Green) Daggers:
 * 1) Adaga de Presa Venenosa (`wp_poison_fang_dagger`) — greenish toxic chitin adaptation
 * 2) Adaga Nobre Antiga (`wp_ancient_noble_dagger`) — NO pedestal
 * 3) Adaga de Bandido (`wp_bandit_dagger`) — NO pedestal
 * 4) Adaga Curva (`wp_curved_dagger`)
 * 5) Adaga Ritualística (`wp_ritualistic_dagger`)
 *
 * Coordinate convention matches `commonDaggersModels.ts`:
 * - Origin (0, 0, 0) sits at the center of the grip inside the hero's hand.
 * - Pommel extends along -Z; guard around +0.10..+0.18; blade extends along +Z.
 * - Blade meshes carry `userData.isSwordBlade = true` for subtle emissive tinting.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy per-weapon construction.
 */

export const UNCOMMON_DAGGER_IDS = new Set<string>([
  'wp_poison_fang_dagger',
  'wp_ancient_noble_dagger',
  'wp_bandit_dagger',
  'wp_curved_dagger',
  'wp_ritualistic_dagger',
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

function getPoisonChitinTex(): THREE.CanvasTexture {
  return makeCachedTex('udg_poison_chitin', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#1a2e16');
    g.addColorStop(0.45, '#365314');
    g.addColorStop(0.8, '#4d7c0f');
    g.addColorStop(1, '#84cc16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(163,230,53,0.28)' : 'rgba(15,28,12,0.38)';
      ctx.beginPath();
      ctx.ellipse((i * 29) % s, (i * 19) % s, 3 + (i % 6), 6 + (i % 10), (i % 5) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(190,242,100,0.28)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const sx = (i * 17) % s;
      ctx.beginPath();
      ctx.moveTo(sx, s);
      ctx.quadraticCurveTo(sx + 12, s * 0.5, (sx + 24) % s, 0);
      ctx.stroke();
    }
  });
}

function getWornSteelTex(): THREE.CanvasTexture {
  return makeCachedTex('udg_worn_steel', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#474c54');
    g.addColorStop(0.45, '#8f96a1');
    g.addColorStop(0.7, '#5a6069');
    g.addColorStop(1, '#a5adb8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 72; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(20,24,30,0.26)';
      ctx.fillRect((i * 19) % s, (i * 29) % s, 10 + (i % 18), 2);
    }
  });
}

function getNobleIvoryTex(): THREE.CanvasTexture {
  return makeCachedTex('udg_noble_ivory', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#d6cfc9');
    g.addColorStop(0.5, '#b8a9a1');
    g.addColorStop(1, '#d8d2cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,245,0.22)' : 'rgba(68,54,48,0.18)';
      ctx.fillRect((i * 23) % s, (i * 17) % s, 8 + (i % 14), 2);
    }
  });
}

function getStainedDarkSteelTex(): THREE.CanvasTexture {
  return makeCachedTex('udg_stained_dark', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#2e2a29');
    g.addColorStop(0.5, '#524b48');
    g.addColorStop(1, '#231f1e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 4 === 0 ? 'rgba(110,48,44,0.2)' : 'rgba(14,12,12,0.34)';
      ctx.fillRect((i * 23) % s, (i * 31) % s, 6 + (i % 14), 8 + (i % 18));
    }
  });
}

function markBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * 1) Adaga de Presa Venenosa (`wp_poison_fang_dagger`) — curved toxic green chitin fang blade,
 * sharp short metallic guard, dark ringed grip, sculpted pommel.
 */
function createPoisonFangDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const chitinTex = getPoisonChitinTex();
  const steelTex = getWornSteelTex();

  const gripMat = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.78, metalness: 0.25 });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    map: steelTex,
    roughness: 0.42,
    metalness: 0.78,
  });
  const fangMat = new THREE.MeshStandardMaterial({
    color: 0x4d7c0f,
    map: chitinTex,
    emissive: 0x1a3306,
    emissiveIntensity: 0.34,
    roughness: 0.38,
    metalness: 0.22,
  });
  const toxicTipMat = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    emissive: 0x3f6212,
    emissiveIntensity: 0.48,
    roughness: 0.28,
    metalness: 0.18,
  });

  // Grip along -0.14 .. +0.09
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.26, 8), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.02;
  g.add(grip);

  // Ringed collar bands near guard
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.032 + i * 0.004, 0.009, 6, 10), metalMat);
    band.position.z = 0.05 + i * 0.028;
    g.add(band);
  }

  // Sculpted dark silver pommel
  const pommel = new THREE.Mesh(new THREE.DodecahedronGeometry(0.044, 0), metalMat);
  pommel.scale.set(0.92, 0.86, 1.32);
  pommel.position.z = -0.18;
  g.add(pommel);

  // Sharp short crossguard with swept points
  const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.034), metalMat);
  guardBar.position.z = 0.14;
  g.add(guardBar);
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.08, 4), metalMat);
    tip.rotation.z = -s * (Math.PI / 2);
    tip.position.set(s * 0.15, 0, 0.14);
    g.add(tip);
  }

  // Curved organic toxic-green fang blade (+Z = 0.15 .. +0.76)
  const fangShape = new THREE.Shape();
  fangShape.moveTo(0, -0.068);
  fangShape.quadraticCurveTo(0.18, -0.095, 0.34, -0.025);
  fangShape.quadraticCurveTo(0.48, 0.025, 0.62, -0.05);
  fangShape.quadraticCurveTo(0.46, 0.09, 0.24, 0.095);
  fangShape.quadraticCurveTo(0.11, 0.085, 0, 0.064);
  fangShape.closePath();

  const fangGeo = new THREE.ExtrudeGeometry(fangShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  fangGeo.center();
  fangGeo.rotateY(-Math.PI / 2);
  const fang = markBlade(new THREE.Mesh(fangGeo, fangMat));
  fang.position.set(0, 0.006, 0.45);
  g.add(fang);

  // Toxic glowing vein ridge along tip edge
  const veinGeo = new THREE.ConeGeometry(0.016, 0.28, 4);
  veinGeo.rotateX(Math.PI / 2 - 0.12);
  const vein = markBlade(new THREE.Mesh(veinGeo, toxicTipMat));
  vein.position.set(0, -0.022, 0.6);
  g.add(vein);

  return g;
}

/**
 * 2) Adaga Nobre Antiga (`wp_ancient_noble_dagger`) — NO pedestal!
 * Short dark worn steel blade with chipped serrated notches, pale ivory/silver sculpted grip, fleur-de-lis pommel.
 */
function createAncientNobleDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const steelTex = getWornSteelTex();
  const ivoryTex = getNobleIvoryTex();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x626770,
    map: steelTex,
    roughness: 0.36,
    metalness: 0.78,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xcbc0ba,
    map: ivoryTex,
    roughness: 0.48,
    metalness: 0.28,
  });

  // Sculpted pale ivory/silver baluster grip (-0.16 .. +0.13)
  const gripPts = [
    new THREE.Vector2(0.022, 0),
    new THREE.Vector2(0.036, 0.04),
    new THREE.Vector2(0.024, 0.11),
    new THREE.Vector2(0.044, 0.18),
    new THREE.Vector2(0.038, 0.24),
    new THREE.Vector2(0.056, 0.28),
  ];
  const gripGeo = new THREE.LatheGeometry(gripPts, 10);
  gripGeo.rotateX(Math.PI / 2);
  const grip = new THREE.Mesh(gripGeo, ivoryMat);
  grip.position.z = -0.15;
  g.add(grip);

  // Fleur-de-lis / crown pommel at -Z
  const crownCenter = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 5), ivoryMat);
  crownCenter.rotation.x = -Math.PI / 2;
  crownCenter.position.z = -0.21;
  g.add(crownCenter);
  for (const s of [-1, 1]) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 5), ivoryMat);
    petal.scale.set(1.25, 0.65, 0.9);
    petal.position.set(0, s * 0.032, -0.175);
    g.add(petal);
  }

  // Ornate collared bolster guard
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.055, 10), ivoryMat);
  bolster.rotation.x = Math.PI / 2;
  bolster.position.z = 0.14;
  g.add(bolster);

  // Chipped / notched short dark-steel blade (+0.16 .. +0.76)
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.058);
  shape.lineTo(0.14, -0.046);
  shape.lineTo(0.17, -0.022); // chip 1
  shape.lineTo(0.21, -0.04);
  shape.lineTo(0.29, -0.032);
  shape.lineTo(0.32, -0.012); // chip 2
  shape.lineTo(0.36, -0.028);
  shape.lineTo(0.44, -0.02);
  shape.lineTo(0.48, -0.004); // chip 3
  shape.lineTo(0.6, 0.0); // sharp tip
  shape.lineTo(0.32, 0.04);
  shape.lineTo(0, 0.056);
  shape.closePath();

  const bGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  bGeo.center();
  bGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bGeo, bladeMat));
  blade.position.z = 0.45;
  g.add(blade);

  return g;
}

/**
 * 3) Adaga de Bandido (`wp_bandit_dagger`) — NO pedestal!
 * Curved rustic steel blade with serrated spine, triangular bolster with center circle, curved wrapped grip.
 */
function createBanditDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const steelTex = getWornSteelTex();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x7b818c,
    map: steelTex,
    roughness: 0.34,
    metalness: 0.82,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x3b3f47,
    map: steelTex,
    roughness: 0.56,
    metalness: 0.65,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x4c4a46,
    roughness: 0.86,
    metalness: 0.14,
  });

  // Slightly curved wrapped grip (-0.18 .. +0.08)
  const gripCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.025, -0.18),
    new THREE.Vector3(0, 0.008, -0.06),
    new THREE.Vector3(0, 0.0, 0.09),
  ]);
  const grip = new THREE.Mesh(new THREE.TubeGeometry(gripCurve, 8, 0.024, 8, false), wrapMat);
  g.add(grip);

  // Small iron pommel cap
  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.03, 8), darkIronMat);
  pommel.rotation.x = Math.PI / 2 - 0.18;
  pommel.position.set(0, 0.028, -0.195);
  g.add(pommel);

  // Triangular bolster guard with circular medallion detail
  const bolsterGeo = new THREE.CylinderGeometry(0.028, 0.072, 0.11, 3);
  bolsterGeo.rotateX(Math.PI / 2);
  bolsterGeo.rotateZ(Math.PI / 2);
  bolsterGeo.scale(0.42, 1.0, 1.0);
  const bolster = new THREE.Mesh(bolsterGeo, darkIronMat);
  bolster.position.z = 0.13;
  g.add(bolster);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 10), steelMat);
  ring.rotation.y = Math.PI / 2;
  ring.position.set(0.018, 0, 0.135);
  g.add(ring);
  const ringL = ring.clone();
  ringL.position.x = -0.018;
  g.add(ringL);

  // Curved steel blade with serrated spine teeth (+0.16 .. +0.76)
  const bShape = new THREE.Shape();
  bShape.moveTo(0, -0.06);
  bShape.quadraticCurveTo(0.24, -0.072, 0.44, -0.024);
  bShape.lineTo(0.6, 0.06); // sharp upswept point
  // Serrated spine back
  bShape.lineTo(0.5, 0.044);
  bShape.lineTo(0.46, 0.064);
  bShape.lineTo(0.41, 0.034);
  bShape.lineTo(0.36, 0.056);
  bShape.lineTo(0.31, 0.028);
  bShape.lineTo(0.25, 0.052);
  bShape.lineTo(0.2, 0.026);
  bShape.lineTo(0.14, 0.05);
  bShape.lineTo(0, 0.058);
  bShape.closePath();

  const bGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  bGeo.center();
  bGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bGeo, steelMat));
  blade.position.set(0, -0.01, 0.46);
  g.add(blade);

  return g;
}

/**
 * 4) Adaga Curva (`wp_curved_dagger`) — sleek silver-steel crescent sickle blade,
 * small backward-curved spur at base, simple straight dark grip.
 */
function createCurvedDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const steelTex = getWornSteelTex();

  const gripMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.72, metalness: 0.34 });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xbac3d0,
    map: steelTex,
    roughness: 0.24,
    metalness: 0.88,
  });

  // Simple straight dark metal/leather grip (-0.17 .. +0.10)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.027, 0.28, 8), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), steelMat);
  pommel.position.z = -0.18;
  g.add(pommel);

  // Sleek strongly-curved sickle/crescent blade with backward spur at base
  const s = new THREE.Shape();
  s.moveTo(0, -0.035);
  // Small backward spur at base of blade
  s.quadraticCurveTo(-0.04, -0.11, -0.09, -0.13);
  s.quadraticCurveTo(0.03, -0.07, 0.14, -0.028);
  // Outer sweeping sickle arc
  s.quadraticCurveTo(0.36, 0.02, 0.62, -0.18);
  // Inner razor crescent curve returning to collar
  s.quadraticCurveTo(0.42, 0.1, 0.18, 0.068);
  s.quadraticCurveTo(0.08, 0.058, 0, 0.04);
  s.closePath();

  const bGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  bGeo.center();
  bGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bGeo, steelMat));
  blade.position.set(0, -0.035, 0.42);
  g.add(blade);

  return g;
}

/**
 * 5) Adaga Ritualística (`wp_ritualistic_dagger`) — guardless dark ritual dagger,
 * straight stained dark steel blade tapering to a slightly curved tip, irregular grooved dark grip.
 */
function createRitualisticDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const darkTex = getStainedDarkSteelTex();

  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x3b3330,
    map: darkTex,
    roughness: 0.85,
    metalness: 0.22,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x4f4845,
    map: darkTex,
    roughness: 0.44,
    metalness: 0.66,
  });

  // Irregular grooved wrapped grip (-0.18 .. +0.11)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.3, 9), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  for (let i = 0; i < 4; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0075, 5, 10), gripMat);
    wrap.position.z = -0.11 + i * 0.062;
    wrap.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.2;
    g.add(wrap);
  }

  // Blunt rounded pommel
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), gripMat);
  pommel.scale.set(0.95, 0.95, 1.15);
  pommel.position.z = -0.19;
  g.add(pommel);

  // Guardless stained dark ritual blade tapering to slightly curved tip (+0.11 .. +0.76)
  const rShape = new THREE.Shape();
  rShape.moveTo(0, -0.044);
  rShape.lineTo(0.42, -0.032);
  rShape.quadraticCurveTo(0.56, -0.022, 0.64, -0.088); // subtle downward hook tip
  rShape.quadraticCurveTo(0.54, 0.03, 0.36, 0.038);
  rShape.lineTo(0, 0.044);
  rShape.closePath();

  const bGeo = new THREE.ExtrudeGeometry(rShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  bGeo.center();
  bGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bGeo, bladeMat));
  blade.position.set(0, -0.012, 0.43);
  g.add(blade);

  return g;
}

export function createUncommonDaggerModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_poison_fang_dagger':
      return createPoisonFangDaggerModel();
    case 'wp_ancient_noble_dagger':
      return createAncientNobleDaggerModel();
    case 'wp_bandit_dagger':
      return createBanditDaggerModel();
    case 'wp_curved_dagger':
      return createCurvedDaggerModel();
    case 'wp_ritualistic_dagger':
      return createRitualisticDaggerModel();
    default:
      return null;
  }
}
