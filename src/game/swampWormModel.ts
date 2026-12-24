import * as THREE from 'three';
import type { RigHandles } from './models';

export interface SwampWormRigHandles {
  /** Upper active half: rocky mound + 9 thick purple chitin segments + tight muscular maw & extendable tongue */
  headRoot: THREE.Group;
  headMound: THREE.Group;
  headArchSegments: THREE.Group[];
  headJawRoot: THREE.Group;
  headMawCollar: THREE.Mesh;
  headTeethGroup: THREE.Group;
  headTongueRoot: THREE.Group;
  headTongueMesh: THREE.Mesh;
  headMandibleL: THREE.Group;
  headMandibleR: THREE.Group;

  /** Lower active half: rocky mound + 8 thick purple chitin segments + SINGLE curved gray venomous stinger */
  tailRoot: THREE.Group;
  tailMound: THREE.Group;
  tailArchSegments: THREE.Group[];
  tailStingerRoot: THREE.Group;
  tailStingerPivot: THREE.Group;
  venomDrips: THREE.Mesh[];

  /** 14-segment continuous arching worm shown during wall-to-wall sweeps (ends in single venomous stinger) */
  sweepRoot: THREE.Group;
  sweepSegments: THREE.Group[];

  /** World-space crimson warning overlays (strictly ZERO PointLights!) */
  trailGroup: THREE.Group;
  sweepRibbonGroup: THREE.Group;
  sweepRibbonBase: THREE.Mesh;
  sweepChevrons: THREE.Mesh[];
  sweepGlowMat: THREE.MeshBasicMaterial;
  headEmergeRing: THREE.Group;
  headEmergeInnerMat: THREE.MeshBasicMaterial;
  headEmergeOuterMat: THREE.MeshBasicMaterial;
  tailEmergeRing: THREE.Group;
  tailEmergeInnerMat: THREE.MeshBasicMaterial;
  tailEmergeOuterMat: THREE.MeshBasicMaterial;
  tailAmbushRing: THREE.Group;
  tailAmbushInnerMat: THREE.MeshBasicMaterial;
  tailAmbushOuterMat: THREE.MeshBasicMaterial;

  /** Shared chitin materials for hit flash feedback */
  bodyMats: THREE.MeshStandardMaterial[];
  venomTipMat: THREE.MeshStandardMaterial;
}

let cachedChitinTex: THREE.CanvasTexture | null = null;
let cachedChitinBump: THREE.CanvasTexture | null = null;
let cachedRockTex: THREE.CanvasTexture | null = null;
let cachedArrowTex: THREE.CanvasTexture | null = null;

interface SharedWormGeos {
  segCore: THREE.CylinderGeometry;
  segRim: THREE.TorusGeometry;
  segCap: THREE.SphereGeometry;
  dorsalSpine: THREE.ConeGeometry;
  sideSpine: THREE.ConeGeometry;
  tooth: THREE.ConeGeometry;
  mandible: THREE.ConeGeometry;
  mawInner: THREE.CylinderGeometry;
  mawCollar: THREE.TorusGeometry;
  mawLipTight: THREE.TorusGeometry;
  tongueShaft: THREE.CylinderGeometry;
  tongueTip: THREE.ConeGeometry;
  rockChunk: THREE.DodecahedronGeometry;
  stingerBase: THREE.CylinderGeometry;
  stingerMid: THREE.CylinderGeometry;
  stingerTip: THREE.ConeGeometry;
  drip: THREE.SphereGeometry;
  planeUnit: THREE.PlaneGeometry;
  ringInner: THREE.RingGeometry;
  ringOuter: THREE.RingGeometry;
}

let sharedGeos: SharedWormGeos | null = null;

function hash2d(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getChitinTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  if (cachedChitinTex && cachedChitinBump) {
    return { map: cachedChitinTex, bumpMap: cachedChitinBump };
  }

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Organic dark purple / purplish-gray chitin base matching reference miniature
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#362742');
  grad.addColorStop(0.22, '#5c3c6b');
  grad.addColorStop(0.5, '#6d4a7d');
  grad.addColorStop(0.8, '#4f355c');
  grad.addColorStop(1, '#2f2338');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6; i++) {
    const y = (i / 6) * size;
    ctx.strokeStyle = 'rgba(26, 16, 36, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();

    bctx.strokeStyle = '#303030';
    bctx.lineWidth = 6;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(size, y);
    bctx.stroke();
  }

  for (let i = 0; i < 480; i++) {
    const rx = hash2d(i * 1.73 + 2.1) * size;
    const ry = hash2d(i * 2.41 + 9.3) * size;
    const rad = 1.2 + hash2d(i * 3.17) * 4.5;
    const bright = hash2d(i * 4.13) > 0.52;
    ctx.fillStyle = bright ? 'rgba(138, 114, 152, 0.22)' : 'rgba(34, 20, 44, 0.30)';
    ctx.beginPath();
    ctx.ellipse(rx, ry, rad * 1.4, rad * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = bright ? 'rgba(235, 235, 235, 0.36)' : 'rgba(32, 32, 32, 0.38)';
    bctx.beginPath();
    bctx.ellipse(rx, ry, rad * 1.2, rad * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);

  cachedChitinTex = map;
  cachedChitinBump = bumpMap;
  return { map, bumpMap };
}

function getRockTexture(): THREE.CanvasTexture {
  if (cachedRockTex) return cachedRockTex;
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#383d39';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 200; i++) {
    const x = hash2d(i * 2.1) * size;
    const y = hash2d(i * 3.3) * size;
    const r = 2 + hash2d(i * 5.7) * 7;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(72, 82, 66, 0.35)' : 'rgba(30, 32, 30, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  cachedRockTex = tex;
  return tex;
}

function getChevronArrowTexture(): THREE.CanvasTexture {
  if (cachedArrowTex) return cachedArrowTex;
  const w = 128;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.shadowColor = '#ff2222';
  ctx.shadowBlur = 16;
  ctx.strokeStyle = '#ff3838';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(20, 88);
  ctx.lineTo(64, 24);
  ctx.lineTo(108, 88);
  ctx.stroke();

  ctx.shadowBlur = 6;
  ctx.strokeStyle = '#ff9c9c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, 84);
  ctx.lineTo(64, 32);
  ctx.lineTo(100, 84);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedArrowTex = tex;
  return tex;
}

function getSharedGeos(): SharedWormGeos {
  if (sharedGeos) return sharedGeos;
  sharedGeos = {
    // Taller, overlapping organic core so consecutive rings fuse cleanly without gaps
    segCore: new THREE.CylinderGeometry(0.98, 1.06, 0.88, 12, 1),
    segRim: new THREE.TorusGeometry(0.98, 0.16, 7, 12),
    segCap: new THREE.SphereGeometry(0.98, 10, 7),
    dorsalSpine: new THREE.ConeGeometry(0.11, 0.44, 5),
    sideSpine: new THREE.ConeGeometry(0.085, 0.34, 5),
    tooth: new THREE.ConeGeometry(0.072, 0.42, 5),
    mandible: new THREE.ConeGeometry(0.095, 0.72, 6),
    // Tighter contracted muscular maw (no hollow pipe silhouette!)
    mawInner: new THREE.CylinderGeometry(0.36, 0.24, 0.56, 12),
    mawCollar: new THREE.TorusGeometry(0.68, 0.28, 8, 14),
    mawLipTight: new THREE.TorusGeometry(0.46, 0.165, 8, 14),
    // Muscular extendable tongue (centered to scale forward cleanly from z = 0)
    tongueShaft: new THREE.CylinderGeometry(0.14, 0.22, 1.0, 8),
    tongueTip: new THREE.ConeGeometry(0.145, 0.42, 8),
    rockChunk: new THREE.DodecahedronGeometry(0.68, 0),
    // Single long curved gray chitin/bone stinger (thick base -> razor venomous tip)
    stingerBase: new THREE.CylinderGeometry(0.36, 0.52, 0.85, 8),
    stingerMid: new THREE.CylinderGeometry(0.18, 0.36, 1.05, 8),
    stingerTip: new THREE.ConeGeometry(0.18, 1.15, 8),
    drip: new THREE.SphereGeometry(0.085, 6, 6),
    planeUnit: new THREE.PlaneGeometry(1, 1),
    ringInner: new THREE.RingGeometry(0.72, 1.0, 24),
    ringOuter: new THREE.RingGeometry(1.05, 1.22, 24),
  };
  return sharedGeos;
}

function buildRockMound(geos: SharedWormGeos, rockMat: THREE.MeshStandardMaterial, radius: number, seed: number): THREE.Group {
  const mound = new THREE.Group();
  const count = 11;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + hash2d(seed + i * 3.7) * 0.35;
    const dist = radius * (0.72 + hash2d(seed + i * 7.1) * 0.42);
    const rock = new THREE.Mesh(geos.rockChunk, rockMat);
    const sc = 0.62 + hash2d(seed + i * 5.3) * 0.56;
    rock.scale.set(sc * 1.18, sc * 0.68, sc * 0.98);
    rock.position.set(Math.cos(ang) * dist, sc * 0.22 - 0.08, Math.sin(ang) * dist);
    rock.rotation.set(
      hash2d(seed + i * 11.1) * Math.PI,
      hash2d(seed + i * 13.7) * Math.PI,
      hash2d(seed + i * 17.3) * 0.8
    );
    rock.castShadow = true;
    rock.receiveShadow = true;
    mound.add(rock);
  }
  return mound;
}

function buildWormSegment(
  geos: SharedWormGeos,
  bodyMat: THREE.MeshStandardMaterial,
  foldMat: THREE.MeshStandardMaterial,
  spineMat: THREE.MeshStandardMaterial,
  radius: number,
  spineCount = 5
): THREE.Group {
  const seg = new THREE.Group();
  const core = new THREE.Mesh(geos.segCore, bodyMat);
  core.scale.set(radius, 1.0, radius);
  core.castShadow = true;
  core.receiveShadow = true;
  seg.add(core);

  // Rounded overlap cushion so bent/arching curves stay organically seamless
  const cap = new THREE.Mesh(geos.segCap, bodyMat);
  cap.scale.set(radius * 0.97, radius * 0.52, radius * 0.97);
  cap.position.y = -0.34;
  seg.add(cap);

  const rim = new THREE.Mesh(geos.segRim, foldMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(radius * 0.95, radius * 0.95, 1.05);
  rim.position.y = 0.30;
  seg.add(rim);

  for (let s = 0; s < spineCount; s++) {
    const a = ((s / spineCount) - 0.5) * Math.PI * 1.45;
    const isDorsal = s === Math.floor(spineCount / 2);
    const spike = new THREE.Mesh(isDorsal ? geos.dorsalSpine : geos.sideSpine, spineMat);
    const radOut = radius * 0.94;
    spike.position.set(Math.sin(a) * radOut, 0.02, -Math.cos(a) * radOut);
    spike.rotation.x = -Math.PI * 0.42;
    spike.rotation.z = -a * 0.85;
    spike.scale.setScalar(0.85 + radius * 0.22);
    seg.add(spike);
  }
  return seg;
}

/** Builds a single long curved gray chitin stinger dripping toxic green poison. */
function buildSingleVenomStinger(
  geos: SharedWormGeos,
  grayBoneMat: THREE.MeshStandardMaterial,
  foldMat: THREE.MeshStandardMaterial,
  venomTipMat: THREE.MeshStandardMaterial,
  withDrips: boolean
): { root: THREE.Group; drips: THREE.Mesh[] } {
  const root = new THREE.Group();

  const collar = new THREE.Mesh(geos.segRim, foldMat);
  collar.rotation.x = Math.PI / 2;
  collar.scale.setScalar(0.56);
  collar.position.y = 0.02;
  root.add(collar);

  // Heavy curved chitin base
  const base = new THREE.Mesh(geos.stingerBase, grayBoneMat);
  base.position.set(0, 0.42, 0.04);
  base.rotation.x = 0.14;
  base.castShadow = true;
  root.add(base);

  // Tapered mid curve angling forward toward target
  const mid = new THREE.Mesh(geos.stingerMid, grayBoneMat);
  mid.position.set(0, 1.24, 0.28);
  mid.rotation.x = 0.44;
  mid.castShadow = true;
  root.add(mid);

  // Long razor-sharp tip stained bright toxic green
  const tip = new THREE.Mesh(geos.stingerTip, venomTipMat);
  tip.position.set(0, 2.02, 0.82);
  tip.rotation.x = 0.82;
  tip.castShadow = true;
  root.add(tip);

  const drips: THREE.Mesh[] = [];
  if (withDrips) {
    for (let d = 0; d < 4; d++) {
      const drip = new THREE.Mesh(geos.drip, venomTipMat);
      drip.position.set((d % 2 === 0 ? -0.07 : 0.07), 2.15 - d * 0.25, 1.05 + (d % 2) * 0.1);
      root.add(drip);
      drips.push(drip);
    }
  }
  return { root, drips };
}

function buildTightMawGroup(
  geos: SharedWormGeos,
  foldMat: THREE.MeshStandardMaterial,
  primaryMat: THREE.MeshStandardMaterial,
  grayBoneMat: THREE.MeshStandardMaterial,
  darkMawMat: THREE.MeshStandardMaterial,
  tongueMat: THREE.MeshStandardMaterial
): {
  jawRoot: THREE.Group;
  collarMesh: THREE.Mesh;
  teethGroup: THREE.Group;
  tongueRoot: THREE.Group;
  tongueMesh: THREE.Mesh;
  mandibleL: THREE.Group;
  mandibleR: THREE.Group;
} {
  const jawRoot = new THREE.Group();

  // Thick muscular contracted outer cowl/collar wrapping tightly around the face
  const collarMesh = new THREE.Mesh(geos.mawCollar, primaryMat);
  collarMesh.scale.set(1.06, 1.06, 1.25);
  collarMesh.position.z = -0.18;
  collarMesh.castShadow = true;
  jawRoot.add(collarMesh);

  // Contracted inner fleshy lip ring (dramatically smaller opening than old wide pipe)
  const innerLip = new THREE.Mesh(geos.mawLipTight, foldMat);
  innerLip.scale.set(1.02, 1.02, 1.12);
  innerLip.position.z = 0.04;
  jawRoot.add(innerLip);

  // Dark deep throat recessed tightly inside
  const mawInside = new THREE.Mesh(geos.mawInner, darkMawMat);
  mawInside.rotation.x = Math.PI / 2;
  mawInside.position.z = -0.24;
  jawRoot.add(mawInside);

  // Dense ring of 12 sharp gray teeth angled sharply inward toward center so mouth feels vicious & shut
  const teethGroup = new THREE.Group();
  const toothCount = 12;
  for (let t = 0; t < toothCount; t++) {
    const ang = (t / toothCount) * Math.PI * 2;
    const tooth = new THREE.Mesh(geos.tooth, grayBoneMat);
    tooth.position.set(Math.cos(ang) * 0.43, Math.sin(ang) * 0.43, 0.14);
    tooth.rotation.z = ang + Math.PI / 2;
    tooth.rotation.x = 0.92; // Strongly hooked inward
    tooth.scale.setScalar(t % 2 === 0 ? 1.12 : 0.86);
    teethGroup.add(tooth);
  }
  jawRoot.add(teethGroup);

  // Extendable long muscular tongue (rests hidden inside throat at scale.z = 0.15, shoots out up to 8.5m!)
  const tongueRoot = new THREE.Group();
  tongueRoot.position.set(0, -0.04, 0.05);
  const tongueMesh = new THREE.Mesh(geos.tongueShaft, tongueMat);
  tongueMesh.rotation.x = Math.PI / 2;
  tongueMesh.position.z = 0.5;
  tongueRoot.add(tongueMesh);

  const tongueTip = new THREE.Mesh(geos.tongueTip, tongueMat);
  tongueTip.rotation.x = Math.PI / 2;
  tongueTip.position.z = 1.18;
  tongueRoot.add(tongueTip);
  tongueRoot.visible = false;
  jawRoot.add(tongueRoot);

  // Compact hooked outer gray cheek mandibles hugging the tight jaw
  const mandibleL = new THREE.Group();
  mandibleL.position.set(-0.54, -0.08, 0.10);
  const mandMeshL = new THREE.Mesh(geos.mandible, grayBoneMat);
  mandMeshL.rotation.x = Math.PI * 0.54;
  mandMeshL.rotation.z = -0.48;
  mandMeshL.position.set(0.14, 0, 0.28);
  mandibleL.add(mandMeshL);
  jawRoot.add(mandibleL);

  const mandibleR = new THREE.Group();
  mandibleR.position.set(0.54, -0.08, 0.10);
  const mandMeshR = new THREE.Mesh(geos.mandible, grayBoneMat);
  mandMeshR.rotation.x = Math.PI * 0.54;
  mandMeshR.rotation.z = 0.48;
  mandMeshR.position.set(-0.14, 0, 0.28);
  mandibleR.add(mandMeshR);
  jawRoot.add(mandibleR);

  return { jawRoot, collarMesh, teethGroup, tongueRoot, tongueMesh, mandibleL, mandibleR };
}

function buildEmergeRingGroup(
  geos: SharedWormGeos
): {
  group: THREE.Group;
  innerMat: THREE.MeshBasicMaterial;
  outerMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xff2b2b,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xff6b6b,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const inner = new THREE.Mesh(geos.ringInner, innerMat);
  inner.rotation.x = -Math.PI / 2;
  inner.renderOrder = 8;
  group.add(inner);

  const outer = new THREE.Mesh(geos.ringOuter, outerMat);
  outer.rotation.x = -Math.PI / 2;
  outer.renderOrder = 8;
  group.add(outer);

  group.visible = false;
  return { group, innerMat, outerMat };
}

/**
 * Refined colossal Swamp Cave Venom Worm ("Verme Colossal Venenoso"):
 * - Tighter muscular contracted maw with inward-curved close gray teeth + extendable tongue.
 * - Single long curved gray chitin venomous stinger replacing the old double pincers.
 * - Continuous overlapping purple chitin segments + wall-to-wall rush body ending in the stinger.
 * - Strictly ZERO dynamic PointLights for 60 FPS inside the Swamp Cave.
 */
export function createSwampWormModel(): RigHandles {
  const geos = getSharedGeos();
  const { map: chitinMap, bumpMap: chitinBump } = getChitinTextures();
  const rockTex = getRockTexture();
  const arrowTex = getChevronArrowTexture();

  const primaryMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a6e,
    map: chitinMap,
    bumpMap: chitinBump,
    bumpScale: 0.14,
    roughness: 0.62,
    metalness: 0.12,
    emissive: 0x1b0e24,
    emissiveIntensity: 0.18,
  });
  const foldMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c47,
    bumpMap: chitinBump,
    bumpScale: 0.1,
    roughness: 0.74,
    metalness: 0.08,
  });
  const grayBoneMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a8,
    roughness: 0.46,
    metalness: 0.18,
  });
  const darkMawMat = new THREE.MeshStandardMaterial({
    color: 0x170a1b,
    roughness: 0.88,
    metalness: 0.04,
  });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d52,
    emissive: 0x2b0b1a,
    emissiveIntensity: 0.18,
    roughness: 0.36,
    metalness: 0.06,
  });
  const venomTipMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 0.68,
    roughness: 0.22,
    metalness: 0.08,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x4a4f4a,
    map: rockTex,
    roughness: 0.92,
    metalness: 0.04,
  });

  const bodyMats: THREE.MeshStandardMaterial[] = [primaryMat, foldMat, grayBoneMat];
  const hitMeshes: THREE.Mesh[] = [];

  const root = new THREE.Group();
  root.name = 'swamp_venom_worm_root';

  // ---- 1. HEAD + LONG NECK HALF ----
  const headRoot = new THREE.Group();
  const headMound = buildRockMound(geos, rockMat, 1.55, 11);
  headRoot.add(headMound);

  const headArchSegments: THREE.Group[] = [];
  const headSegRadii = [1.26, 1.22, 1.17, 1.11, 1.06, 1.02, 0.98, 0.93, 0.87];
  for (let i = 0; i < headSegRadii.length; i++) {
    const seg = buildWormSegment(geos, primaryMat, foldMat, grayBoneMat, headSegRadii[i], i < 2 ? 3 : 5);
    headRoot.add(seg);
    headArchSegments.push(seg);
    seg.traverse((obj) => {
      if (obj instanceof THREE.Mesh) hitMeshes.push(obj);
    });
  }

  const maw = buildTightMawGroup(geos, foldMat, primaryMat, grayBoneMat, darkMawMat, tongueMat);
  headRoot.add(maw.jawRoot);
  root.add(headRoot);

  // ---- 2. LOWER BODY + SINGLE CURVED GRAY VENOMOUS STINGER ----
  const tailRoot = new THREE.Group();
  const tailMound = buildRockMound(geos, rockMat, 1.42, 47);
  tailRoot.add(tailMound);

  const tailArchSegments: THREE.Group[] = [];
  const tailSegRadii = [1.22, 1.14, 1.05, 0.96, 0.87, 0.77, 0.66, 0.55];
  for (let i = 0; i < tailSegRadii.length; i++) {
    const seg = buildWormSegment(geos, primaryMat, foldMat, grayBoneMat, tailSegRadii[i], 4);
    tailRoot.add(seg);
    tailArchSegments.push(seg);
    seg.traverse((obj) => {
      if (obj instanceof THREE.Mesh) hitMeshes.push(obj);
    });
  }

  const tailStingerRoot = new THREE.Group();
  const tailStingerPivot = new THREE.Group();
  const stinger = buildSingleVenomStinger(geos, grayBoneMat, foldMat, venomTipMat, true);
  tailStingerPivot.add(stinger.root);
  tailStingerRoot.add(tailStingerPivot);
  tailRoot.add(tailStingerRoot);
  root.add(tailRoot);

  // ---- 3. SWEEP RUSH BODY (continuous 14-segment worm ending in single venomous stinger) ----
  const sweepRoot = new THREE.Group();
  const sweepSegments: THREE.Group[] = [];
  const sweepCount = 14;
  for (let i = 0; i < sweepCount; i++) {
    const u = i / (sweepCount - 1);
    const rad = i === 0 ? 0.96 : 0.50 + Math.sin(u * Math.PI) * 0.66;
    const seg = buildWormSegment(geos, primaryMat, foldMat, grayBoneMat, rad, i === 0 ? 0 : 4);
    sweepRoot.add(seg);
    sweepSegments.push(seg);
  }
  // Tight contracted toothed maw on front segment 0
  const sweepMaw = new THREE.Mesh(geos.mawLipTight, foldMat);
  sweepMaw.rotation.x = Math.PI / 2;
  sweepMaw.position.y = 0.42;
  sweepMaw.scale.setScalar(1.35);
  sweepSegments[0].add(sweepMaw);
  const sweepCollar = new THREE.Mesh(geos.mawCollar, primaryMat);
  sweepCollar.rotation.x = Math.PI / 2;
  sweepCollar.position.y = 0.25;
  sweepCollar.scale.setScalar(1.18);
  sweepSegments[0].add(sweepCollar);
  // Single gray venomous stinger on last segment so tail visibly crosses the entire arena into the opposite wall
  const sweepStinger = buildSingleVenomStinger(geos, grayBoneMat, foldMat, venomTipMat, false);
  sweepStinger.root.rotation.x = Math.PI; // Points backward behind the rushing tail
  sweepStinger.root.position.set(0, -0.35, 0);
  sweepStinger.root.scale.setScalar(0.95);
  sweepSegments[sweepCount - 1].add(sweepStinger.root);
  sweepRoot.visible = false;
  root.add(sweepRoot);

  // ---- 4. RED GLOWING SWEEP TRAILS, EMERGENCE RINGS & TAIL AMBUSH RING ----
  const trailGroup = new THREE.Group();
  trailGroup.name = 'swamp_worm_red_trails';

  const sweepRibbonGroup = new THREE.Group();
  const sweepGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff2828,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sweepRibbonBase = new THREE.Mesh(geos.planeUnit, sweepGlowMat);
  sweepRibbonBase.rotation.x = -Math.PI / 2;
  sweepRibbonBase.position.y = 0.14;
  sweepRibbonBase.renderOrder = 7;
  sweepRibbonGroup.add(sweepRibbonBase);

  const sweepChevrons: THREE.Mesh[] = [];
  const chevronMat = new THREE.MeshBasicMaterial({
    map: arrowTex,
    color: 0xff3b3b,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 6; i++) {
    const ch = new THREE.Mesh(geos.planeUnit, chevronMat);
    ch.rotation.x = -Math.PI / 2;
    ch.scale.set(2.8, 2.35, 1);
    ch.position.y = 0.18;
    ch.renderOrder = 8;
    sweepRibbonGroup.add(ch);
    sweepChevrons.push(ch);
  }
  sweepRibbonGroup.visible = false;
  trailGroup.add(sweepRibbonGroup);

  const headRing = buildEmergeRingGroup(geos);
  const tailRing = buildEmergeRingGroup(geos);
  const ambushRing = buildEmergeRingGroup(geos);
  trailGroup.add(headRing.group, tailRing.group, ambushRing.group);

  // Dummy pivots required by RigHandles interface
  const bodyPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  const armLPivot = new THREE.Group();
  const armRPivot = new THREE.Group();
  const legLPivot = new THREE.Group();
  const legRPivot = new THREE.Group();
  const weaponPivot = new THREE.Group();

  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x090b0b,
    transparent: true,
    opacity: 0.01,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(new THREE.CircleGeometry(0.2, 8), shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.visible = false;
  root.add(contactShadow);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale: 1.0,
    swampWormRig: {
      headRoot,
      headMound,
      headArchSegments,
      headJawRoot: maw.jawRoot,
      headMawCollar: maw.collarMesh,
      headTeethGroup: maw.teethGroup,
      headTongueRoot: maw.tongueRoot,
      headTongueMesh: maw.tongueMesh,
      headMandibleL: maw.mandibleL,
      headMandibleR: maw.mandibleR,
      tailRoot,
      tailMound,
      tailArchSegments,
      tailStingerRoot,
      tailStingerPivot,
      venomDrips: stinger.drips,
      sweepRoot,
      sweepSegments,
      trailGroup,
      sweepRibbonGroup,
      sweepRibbonBase,
      sweepChevrons,
      sweepGlowMat,
      headEmergeRing: headRing.group,
      headEmergeInnerMat: headRing.innerMat,
      headEmergeOuterMat: headRing.outerMat,
      tailEmergeRing: tailRing.group,
      tailEmergeInnerMat: tailRing.innerMat,
      tailEmergeOuterMat: tailRing.outerMat,
      tailAmbushRing: ambushRing.group,
      tailAmbushInnerMat: ambushRing.innerMat,
      tailAmbushOuterMat: ambushRing.outerMat,
      bodyMats,
      venomTipMat,
    },
  };
}
