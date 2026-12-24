import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Rare (Blue) Daggers:
 * 1) Adaga de Cristal (`wp_crystal_dagger`) — curved dark blue & translucent cyan crystal
 * 2) Adaga Turva (`wp_murky_dagger`) — slender dark steel, murky-blue emblem — NO pedestal
 * 3) Adaga do Antigo Herói (`wp_ancient_hero_dagger`) — sinuous braided base, crimson grip
 * 4) Adaga Umbral (`wp_umbral_dagger`) — stiletto pale steel, ornate gold guard & pommel
 * 5) Adaga da Serpente (`wp_serpent_dagger`) — sinuous pale bone with cutouts — NO pedestal
 *
 * Also exports `createAlliedSerpentModel()` for the articulated allied serpent summon.
 *
 * Coordinate convention matches `commonDaggersModels.ts` / `uncommonDaggersModels.ts`:
 * - Origin (0, 0, 0) sits at the center of the grip inside the hero's hand.
 * - Pommel extends along -Z; guard around +0.10..+0.18; blade extends along +Z.
 * - Blade meshes carry `userData.isSwordBlade = true` for subtle emissive tinting.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy per-weapon construction.
 */

export const RARE_DAGGER_IDS = new Set<string>([
  'wp_crystal_dagger',
  'wp_murky_dagger',
  'wp_ancient_hero_dagger',
  'wp_umbral_dagger',
  'wp_serpent_dagger',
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

function getCrystalTex(): THREE.CanvasTexture {
  return makeCachedTex('rdg_crystal', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#0c2340');
    g.addColorStop(0.35, '#1d4f8a');
    g.addColorStop(0.68, '#0ea5e9');
    g.addColorStop(1, '#102d4f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 42; i++) {
      const x = (i * 31) % s;
      const y = (i * 19) % s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(125,211,252,0.34)' : 'rgba(8,22,42,0.38)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 16 + (i % 12), y + 4);
      ctx.lineTo(x + 8, y + 22 + (i % 10));
      ctx.closePath();
      ctx.fill();
    }
  });
}

function getMurkySteelTex(): THREE.CanvasTexture {
  return makeCachedTex('rdg_murky_steel', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#1e293b');
    g.addColorStop(0.45, '#475569');
    g.addColorStop(0.75, '#2b3a4f');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(96,165,250,0.14)' : 'rgba(10,14,22,0.32)';
      ctx.fillRect((i * 17) % s, (i * 29) % s, 8 + (i % 14), 3);
    }
  });
}

function getAntiqueSilverTex(): THREE.CanvasTexture {
  return makeCachedTex('rdg_antique_silver', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#525866');
    g.addColorStop(0.5, '#b8c0cc');
    g.addColorStop(1, '#6b7280');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(25,28,36,0.22)';
      ctx.fillRect((i * 23) % s, (i * 19) % s, 12 + (i % 14), 2);
    }
  });
}

function getSerpentBoneTex(): THREE.CanvasTexture {
  return makeCachedTex('rdg_serpent_bone', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#787570');
    g.addColorStop(0.5, '#aba69e');
    g.addColorStop(1, '#5d5a55');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(235,230,222,0.22)' : 'rgba(38,36,32,0.24)';
      ctx.beginPath();
      ctx.ellipse((i * 29) % s, (i * 17) % s, 3 + (i % 6), 5 + (i % 8), (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function getSerpentScaleTex(): THREE.CanvasTexture {
  return makeCachedTex('rdg_serpent_scale', (ctx, s) => {
    ctx.fillStyle = '#252a2b';
    ctx.fillRect(0, 0, s, s);
    const step = 16;
    for (let y = 0; y < s; y += step / 2) {
      const ox = ((y / (step / 2)) % 2) * (step / 2);
      for (let x = -step; x < s + step; x += step) {
        ctx.fillStyle = (x + y) % 3 === 0 ? '#363d3f' : '#2c3431';
        ctx.beginPath();
        ctx.arc(x + ox, y, step * 0.48, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130,148,140,0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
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
 * 1) Adaga de Cristal (`wp_crystal_dagger`) — curved faceted dark-blue & translucent cyan crystal,
 * jagged flared crystal guard, dark wrapped grip, blue crystal pommel tip.
 */
function createCrystalDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const cTex = getCrystalTex();

  const darkCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x1e4d8c,
    map: cTex,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.42,
    roughness: 0.16,
    metalness: 0.32,
    transparent: true,
    opacity: 0.9,
  });
  const cyanCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    map: cTex,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.84,
  });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.82, metalness: 0.22 });
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.72 });

  // Dark wrapped grip (-0.15 .. +0.10)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.031, 0.27, 8), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.02;
  g.add(grip);

  for (let i = 0; i < 2; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.007, 5, 10), ringMat);
    band.position.z = -0.1 + i * 0.16;
    g.add(band);
  }

  // Faceted blue crystal pommel spike
  const pommel = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 5), cyanCrystalMat);
  pommel.rotation.x = -Math.PI / 2;
  pommel.position.z = -0.21;
  g.add(pommel);

  // Flared jagged crystal guard cluster
  for (const s of [-1, 1]) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.13, 5), s > 0 ? cyanCrystalMat : darkCrystalMat);
    shard.rotation.z = -s * 1.1;
    shard.rotation.x = 0.22;
    shard.position.set(s * 0.05, s * 0.032, 0.135);
    g.add(shard);
  }
  const guardCollar = new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), darkCrystalMat);
  guardCollar.scale.set(0.85, 1.35, 0.78);
  guardCollar.position.z = 0.135;
  g.add(guardCollar);

  // Curved raw faceted crystal blade (+0.15 .. +0.80)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.072);
  bladeShape.quadraticCurveTo(0.22, -0.082, 0.44, -0.022);
  bladeShape.quadraticCurveTo(0.56, 0.02, 0.66, -0.068);
  bladeShape.quadraticCurveTo(0.49, 0.082, 0.24, 0.092);
  bladeShape.quadraticCurveTo(0.11, 0.09, 0, 0.074);
  bladeShape.closePath();

  const bGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  bGeo.center();
  bGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bGeo, darkCrystalMat));
  blade.position.set(0, -0.004, 0.47);
  g.add(blade);

  // Translucent cyan inner crystal core facet
  const coreGeo = new THREE.ConeGeometry(0.03, 0.44, 4);
  coreGeo.rotateX(Math.PI / 2 - 0.08);
  const core = markBlade(new THREE.Mesh(coreGeo, cyanCrystalMat));
  core.scale.set(0.6, 1.3, 1.0);
  core.position.set(0, 0.004, 0.48);
  g.add(core);

  return g;
}

/**
 * 2) Adaga Turva (`wp_murky_dagger`) — NO pedestal!
 * Slender straight dark blue-grey steel blade, pointed crossguard with murky-blue center crystal, smooth black grip.
 */
function createMurkyDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const sTex = getMurkySteelTex();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x3b485b,
    map: sTex,
    roughness: 0.34,
    metalness: 0.82,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x2f3a4a,
    map: sTex,
    roughness: 0.42,
    metalness: 0.78,
  });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.78, metalness: 0.25 });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.62,
    roughness: 0.2,
    metalness: 0.3,
  });

  // Smooth black tapered grip (-0.17 .. +0.10)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.28, 8), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  // Discrete pointed pommel
  const pommel = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.068, 6), guardMat);
  pommel.rotation.x = -Math.PI / 2;
  pommel.position.z = -0.2;
  g.add(pommel);

  // Slender pointed crossguard
  for (const s of [-1, 1]) {
    const quillon = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.14, 4), guardMat);
    quillon.rotation.z = -s * (Math.PI / 2);
    quillon.position.set(s * 0.095, 0, 0.13);
    g.add(quillon);
  }
  const hub = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.048, 0.048), guardMat);
  hub.position.z = 0.13;
  g.add(hub);

  // Small murky-blue center crystal emblem on both sides of the crossguard
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), gemMat);
  gem.scale.set(1.25, 1.0, 0.8);
  gem.position.set(0, 0, 0.13);
  g.add(gem);

  // Slender straight tapering dark-blue steel blade (+0.15 .. +0.84)
  const bGeo = new THREE.ConeGeometry(0.036, 0.72, 4);
  bGeo.rotateX(Math.PI / 2);
  bGeo.scale(0.36, 1.15, 1.0);
  const blade = markBlade(new THREE.Mesh(bGeo, bladeMat));
  blade.position.z = 0.5;
  g.add(blade);

  return g;
}

/**
 * 3) Adaga do Antigo Herói (`wp_ancient_hero_dagger`) — sinuous braided twisted base segment
 * tapering to curved tip, thin silver crossguard, worn dark-crimson wrapped grip, simple silver pommel.
 */
function createAncientHeroDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const sTex = getAntiqueSilverTex();

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3b0,
    map: sTex,
    roughness: 0.28,
    metalness: 0.86,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x6f1d28,
    roughness: 0.82,
    metalness: 0.16,
  });

  // Worn dark-crimson wrapped grip (-0.17 .. +0.10)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.027, 0.27, 8), crimsonMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  for (let i = 0; i < 4; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 5, 10), crimsonMat);
    wrap.position.z = -0.1 + i * 0.06;
    wrap.rotation.x = 0.24;
    g.add(wrap);
  }

  // Simple silver pommel cap
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), silverMat);
  pommel.scale.set(0.85, 0.85, 1.15);
  pommel.position.z = -0.18;
  g.add(pommel);

  // Thin metallic crossguard curving slightly forward
  const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.024), silverMat);
  guardBar.position.z = 0.125;
  g.add(guardBar);

  // Sinuous braided twisted double-helix base (+0.14 .. +0.52)
  for (const phase of [0, Math.PI]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const z = 0.14 + t * 0.36;
      const amp = (1 - t * 0.55) * 0.028;
      pts.push(new THREE.Vector3(Math.sin(t * Math.PI * 3.0 + phase) * amp * 0.45, Math.cos(t * Math.PI * 3.0 + phase) * amp, z));
    }
    const strand = markBlade(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.012, 6, false), silverMat)
    );
    g.add(strand);
  }

  // Slender curved tapering blade tip (+0.48 .. +0.86)
  const tipShape = new THREE.Shape();
  tipShape.moveTo(0, -0.022);
  tipShape.quadraticCurveTo(0.18, -0.024, 0.38, -0.068);
  tipShape.quadraticCurveTo(0.22, 0.026, 0, 0.024);
  tipShape.closePath();

  const tGeo = new THREE.ExtrudeGeometry(tipShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  tGeo.center();
  tGeo.rotateY(-Math.PI / 2);
  const tip = markBlade(new THREE.Mesh(tGeo, silverMat));
  tip.position.set(0, -0.018, 0.67);
  g.add(tip);

  return g;
}

/**
 * 4) Adaga Umbral (`wp_umbral_dagger`) — ultra-slender pale-grey stiletto blade,
 * short ornate aged gold/bronze guard with notched tips, thin dark grip, elongated pointed gold pommel.
 */
function createUmbralDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const sTex = getAntiqueSilverTex();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    map: sTex,
    roughness: 0.2,
    metalness: 0.9,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xb89748,
    roughness: 0.32,
    metalness: 0.84,
  });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.78, metalness: 0.25 });

  // Thin dark grip (-0.17 .. +0.10)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.27, 8), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  // Elongated pointed gold pommel
  const pommel = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.11, 6), goldMat);
  pommel.rotation.x = -Math.PI / 2;
  pommel.position.z = -0.22;
  g.add(pommel);

  // Short ornate aged-gold crossguard with notched curled tips
  const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.024, 0.028), goldMat);
  guardBar.position.z = 0.125;
  g.add(guardBar);
  for (const s of [-1, 1]) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.056, 0.028), goldMat);
    notch.position.set(s * 0.118, 0, 0.125);
    notch.rotation.z = s * 0.25;
    g.add(notch);
  }
  const centerBoss = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), goldMat);
  centerBoss.scale.set(0.85, 1.0, 0.95);
  centerBoss.position.z = 0.125;
  g.add(centerBoss);

  // Ultra-slender pale-grey needle stiletto blade (+0.14 .. +0.92)
  const bGeo = new THREE.ConeGeometry(0.028, 0.8, 4);
  bGeo.rotateX(Math.PI / 2);
  bGeo.scale(0.32, 0.95, 1.0);
  const blade = markBlade(new THREE.Mesh(bGeo, bladeMat));
  blade.position.z = 0.54;
  g.add(blade);

  return g;
}

/**
 * 5) Adaga da Serpente (`wp_serpent_dagger`) — NO pedestal!
 * Organic sinuous pale bone/grey stone dagger with wavy serpent silhouette,
 * hollow cutouts along the shaft/blade, and curved tip.
 */
function createSerpentDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const boneTex = getSerpentBoneTex();

  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xb6b0a6,
    map: boneTex,
    roughness: 0.62,
    metalness: 0.18,
  });

  // Single organic sculpted sinuous serpent-bone silhouette with hollow fenestrations
  const shape = new THREE.Shape();
  shape.moveTo(-0.22, -0.028);
  shape.quadraticCurveTo(-0.08, 0.042, 0.12, 0.012);
  shape.quadraticCurveTo(0.28, -0.04, 0.44, 0.056);
  shape.quadraticCurveTo(0.62, 0.08, 0.78, -0.036); // curved serpent tip
  shape.quadraticCurveTo(0.6, -0.018, 0.42, -0.078);
  shape.quadraticCurveTo(0.24, -0.092, 0.08, -0.048);
  shape.quadraticCurveTo(-0.08, -0.008, -0.22, -0.055);
  shape.closePath();

  // Cutout hole 1 (grip bone hollow)
  const h1 = new THREE.Path();
  h1.absellipse(-0.05, -0.004, 0.046, 0.016, 0, Math.PI * 2, true, 0.12);
  shape.holes.push(h1);

  // Cutout hole 2 (mid-blade hollow)
  const h2 = new THREE.Path();
  h2.absellipse(0.27, -0.026, 0.052, 0.02, 0, Math.PI * 2, true, -0.18);
  shape.holes.push(h2);

  // Cutout hole 3 (upper sinuous hollow)
  const h3 = new THREE.Path();
  h3.absellipse(0.49, 0.006, 0.048, 0.018, 0, Math.PI * 2, true, 0.16);
  shape.holes.push(h3);

  const bGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  bGeo.rotateY(-Math.PI / 2);
  // Shift slightly so grip center aligns at z = 0
  bGeo.translate(0.011, 0.005, 0.02);
  const body = markBlade(new THREE.Mesh(bGeo, boneMat));
  g.add(body);

  return g;
}

export function createRareDaggerModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_crystal_dagger':
      return createCrystalDaggerModel();
    case 'wp_murky_dagger':
      return createMurkyDaggerModel();
    case 'wp_ancient_hero_dagger':
      return createAncientHeroDaggerModel();
    case 'wp_umbral_dagger':
      return createUmbralDaggerModel();
    case 'wp_serpent_dagger':
      return createSerpentDaggerModel();
    default:
      return null;
  }
}

export interface AlliedSerpentRig {
  root: THREE.Group;
  segments: THREE.Mesh[];
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  eyeMat: THREE.MeshStandardMaterial;
}

/**
 * Lightweight articulated 3D allied Serpent summoned by Adaga da Serpente.
 * Flush to ground Y=0 at bottom-center, ZERO PointLight (subtle emissive eyes only).
 */
export function createAlliedSerpentModel(): AlliedSerpentRig {
  const root = new THREE.Group();
  const scaleTex = getSerpentScaleTex();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b4540,
    map: scaleTex,
    roughness: 0.46,
    metalness: 0.24,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0x8f8a7f,
    roughness: 0.62,
    metalness: 0.14,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xbef264,
    emissive: 0x84cc16,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.1,
  });

  // Sculpted head group at front (+Z)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.26, 0.56);

  const cranium = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 6), bodyMat);
  cranium.rotation.x = Math.PI / 2;
  cranium.scale.set(1.18, 1.0, 0.62);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Subtle hood flares
  for (const s of [-1, 1]) {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.2), bodyMat);
    hood.position.set(s * 0.11, 0.0, -0.14);
    hood.rotation.y = s * 0.42;
    headGroup.add(hood);
  }

  // Emissive eyes (zero PointLight!)
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), eyeMat);
    eye.position.set(s * 0.072, 0.042, 0.06);
    headGroup.add(eye);
  }

  // Hinged jaw with twin pale fangs for bite animation
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.02, 0.02);
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.2), bellyMat);
  jaw.position.set(0, -0.015, 0.06);
  jawGroup.add(jaw);
  for (const s of [-1, 1]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.085, 4), bellyMat);
    fang.rotation.x = Math.PI;
    fang.position.set(s * 0.046, -0.018, 0.12);
    jawGroup.add(fang);
  }
  headGroup.add(jawGroup);
  root.add(headGroup);

  // 9 tapered undulating body segments trailing behind (-Z)
  const segments: THREE.Mesh[] = [];
  const count = 9;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const radius = THREE.MathUtils.lerp(0.108, 0.032, t);
    const seg = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), i % 3 === 0 ? bodyMat : bodyMat);
    seg.scale.set(1.05, 0.78, 1.55);
    seg.position.set(0, radius * 0.8 + (1 - t) * 0.06, 0.34 - i * 0.19);
    seg.castShadow = i < 5;
    root.add(seg);
    segments.push(seg);
  }

  return { root, segments, headGroup, jawGroup, eyeMat };
}
