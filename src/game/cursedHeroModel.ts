import * as THREE from 'three';
import type { RigHandles } from './models';

function regMesh(mesh: THREE.Mesh, hitMeshes: THREE.Mesh[], castShadow = true): THREE.Mesh {
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  hitMeshes.push(mesh);
  return mesh;
}

function createBossContactShadow(radius: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x090612,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  return mesh;
}

/**
 * Creates a tapered organic tube geometry along a 3D curve (used for curved avian wing leading-edge bones).
 */
function createTaperedWingArchGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusStart: number,
  radiusEnd: number,
  tubularSegments: number,
  radialSegments: number
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geo.attributes.position;
  const ringStride = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const radius = THREE.MathUtils.lerp(radiusStart, radiusEnd, Math.pow(t, 0.85));
    for (let j = 0; j < ringStride; j++) {
      const idx = i * ringStride + j;
      const dx = pos.getX(idx) - center.x;
      const dy = pos.getY(idx) - center.y;
      const dz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + dx * radius, center.y + dy * radius, center.z + dz * radius);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted, broad, cambered feather blade with a subtle central quill ridge and
 * smooth vertex-color gradient from dark spectral plumage at the root to pale luminous edges/tips.
 */
function createCurvedFeatherGeometry(
  length: number,
  width: number,
  sweepX: number,
  camberZ: number,
  rootColorHex: number,
  midColorHex: number,
  tipColorHex: number
): THREE.BufferGeometry {
  const segsY = 7;
  const cols = 5; // left edge, left mid, central rachis ridge, right mid, right edge
  const uOffsets = [-1.0, -0.52, 0.0, 0.52, 1.0];

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cRoot = new THREE.Color(rootColorHex);
  const cMid = new THREE.Color(midColorHex);
  const cTip = new THREE.Color(tipColorHex);
  const tmpColor = new THREE.Color();

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    // Broad organic avian vane profile: widens rapidly from base, stays lush through mid-body, tapers to sharp tip
    let halfW: number;
    if (v <= 0.001) {
      halfW = width * 0.14;
    } else if (v >= 0.999) {
      halfW = 0.004;
    } else {
      const swell = Math.sin(Math.pow(v, 0.62) * Math.PI);
      const shoulderFill = v < 0.45 ? 0.22 * (1 - v / 0.45) : 0;
      halfW = width * 0.5 * Math.max(0.02, swell + shoulderFill * Math.sin(v * Math.PI));
    }

    const y = v * length;
    const xCenter = sweepX * Math.pow(v, 1.55);
    // Gentle 3D longitudinal arc cupping back slightly like real flight plumage
    const zArch = -camberZ * Math.sin(v * Math.PI * 0.82) - camberZ * 0.35 * v * v;

    for (let ix = 0; ix < cols; ix++) {
      const u = uOffsets[ix];
      const absU = Math.abs(u);
      // Slight asymmetry: outer vane slightly broader, central rachis slightly raised for crisp shading
      const x = xCenter + u * halfW;
      const ridgeZ = (1 - absU * absU) * (0.026 * (1 - v * 0.55));
      const z = zArch + ridgeZ;
      positions.push(x, y, z);
      uvs.push(u * 0.5 + 0.5, v);

      // Dark root -> smoky spectral mid -> pale luminous outer edge & sharp tip
      const edgeBright = Math.pow(absU, 1.7) * 0.26 * Math.min(1, v * 1.6);
      const gradT = Math.min(1, v * 0.95 + edgeBright);
      if (gradT < 0.48) {
        tmpColor.copy(cRoot).lerp(cMid, gradT / 0.48);
      } else {
        tmpColor.copy(cMid).lerp(cTip, (gradT - 0.48) / 0.52);
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ix = 0; ix < cols - 1; ix++) {
      const a = iy * cols + ix;
      const b = a + 1;
      const c = (iy + 1) * cols + ix;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds one massive, arched, organic layered feathered wing:
 * - Curved rising leading-edge wing arch (CatmullRomCurve3 + tapered TubeGeometry)
 * - Soft translucent dark-spectral inner wing veil to give cohesive volume with zero comb gaps
 * - 3 dense overlapping tiers of broad, sculpted, cambered feathers transitioning from
 *   darkened ancient plumage at the shoulder to ghostly pale luminous outer flight tips.
 */
function buildArticulatedWing(
  side: -1 | 1,
  hitMeshes: THREE.Mesh[],
  boneMat: THREE.MeshStandardMaterial,
  covertMat: THREE.MeshStandardMaterial,
  secondaryMat: THREE.MeshStandardMaterial,
  primaryMat: THREE.MeshStandardMaterial,
  veilMat: THREE.MeshStandardMaterial
): { wingPivot: THREE.Group; wingOuterPivot: THREE.Group } {
  const wingPivot = new THREE.Group();
  const wingOuterPivot = new THREE.Group();

  // --- 1. ARCHED CURVED LEADING EDGE (Shoulder -> High Crest -> Wrist Joint -> Swept Wingtip) ---
  const innerArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.28, 0.34, -0.04),
    new THREE.Vector3(side * 0.64, 0.54, -0.09),
    new THREE.Vector3(side * 0.96, 0.48, -0.14),
  ]);
  const innerBone = regMesh(
    new THREE.Mesh(createTaperedWingArchGeometry(innerArchCurve, 0.088, 0.056, 12, 7), boneMat),
    hitMeshes,
    true
  );
  wingPivot.add(innerBone);

  // Subtle armored wing-bend cap at wrist joint
  const wristCrest = regMesh(
    new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), boneMat),
    hitMeshes,
    true
  );
  wristCrest.position.set(side * 0.96, 0.48, -0.13);
  wristCrest.scale.set(1.25, 0.85, 0.8);
  wingPivot.add(wristCrest);

  // Outer pinion pivot attached smoothly at the curved wrist joint
  wingOuterPivot.position.set(side * 0.96, 0.48, -0.14);
  wingPivot.add(wingOuterPivot);

  const outerArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.46, 0.14, -0.08),
    new THREE.Vector3(side * 1.04, 0.02, -0.22),
    new THREE.Vector3(side * 1.56, -0.22, -0.42),
  ]);
  const outerBone = regMesh(
    new THREE.Mesh(createTaperedWingArchGeometry(outerArchCurve, 0.056, 0.018, 12, 6), boneMat),
    hitMeshes,
    true
  );
  wingOuterPivot.add(outerBone);

  // --- 2. SOFT SPECTRAL INNER-WING BACKING VEIL (Eliminates any comb-like gaps between feathers) ---
  const innerVeilShape = new THREE.Shape();
  innerVeilShape.moveTo(0, 0.02);
  innerVeilShape.quadraticCurveTo(side * 0.48, 0.56, side * 0.98, 0.46);
  innerVeilShape.quadraticCurveTo(side * 1.12, -0.35, side * 0.88, -0.78);
  innerVeilShape.quadraticCurveTo(side * 0.42, -0.92, side * 0.04, -0.68);
  innerVeilShape.closePath();
  const innerVeilGeo = new THREE.ShapeGeometry(innerVeilShape, 8);
  const innerVeil = new THREE.Mesh(innerVeilGeo, veilMat);
  innerVeil.position.set(0, 0, -0.16);
  wingPivot.add(innerVeil);

  const outerVeilShape = new THREE.Shape();
  outerVeilShape.moveTo(0, 0);
  outerVeilShape.quadraticCurveTo(side * 0.65, 0.16, side * 1.48, -0.22);
  outerVeilShape.quadraticCurveTo(side * 1.15, -0.92, side * 0.42, -1.24);
  outerVeilShape.quadraticCurveTo(side * 0.12, -0.96, -side * 0.04, -0.95);
  outerVeilShape.closePath();
  const outerVeilGeo = new THREE.ShapeGeometry(outerVeilShape, 8);
  const outerVeil = new THREE.Mesh(outerVeilGeo, veilMat);
  outerVeil.position.set(0, 0, -0.12);
  outerVeil.rotation.y = side * 0.22;
  wingOuterPivot.add(outerVeil);

  // --- 3. SHARED SCULPTED BROAD CURVED FEATHER GEOMETRIES (3 DENSE OVERLAPPING TIERS) ---
  // Note: feathers extend along local +Y; after flipping outward by Rz(-side * fanAngle), local -side X curves outward toward wingtip
  const covertGeo = createCurvedFeatherGeometry(0.68, 0.42, -side * 0.12, 0.08, 0x1b1621, 0x3b3347, 0x7b7496);
  const secondaryGeo = createCurvedFeatherGeometry(1.22, 0.45, -side * 0.20, 0.14, 0x221b2d, 0x676384, 0xcfd2e8);
  const primaryGeo = createCurvedFeatherGeometry(1.68, 0.40, -side * 0.26, 0.18, 0x2b243b, 0x8f8bb5, 0xf2edff);

  // TIER 1A: Inner Upper Coverts (8 broad shingled dark feathers hugging the rising shoulder arch)
  for (let i = 0; i < 8; i++) {
    const t = 0.08 + (i / 7) * 0.88;
    const pt = innerArchCurve.getPointAt(t);
    const f = new THREE.Mesh(covertGeo, covertMat);
    f.position.set(pt.x, pt.y - 0.02, pt.z - 0.025 - i * 0.008);
    // Point downward & fan smoothly outward (-side * fanAngle) and slightly backward (+side * yaw)
    const fanAngle = Math.PI - 0.14 - t * 0.42;
    f.rotation.set(0.14 + t * 0.06, side * (0.10 + t * 0.14), -side * fanAngle);
    f.scale.set(0.92 + t * 0.24, 0.82 + Math.sin(t * Math.PI * 0.85) * 0.36, 1);
    f.castShadow = true;
    wingPivot.add(f);
  }

  // TIER 1B: Outer Wrist/Median Coverts (6 broad overlapping feathers smoothing the wrist transition)
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const pt = outerArchCurve.getPointAt(t * 0.68);
    const f = new THREE.Mesh(covertGeo, covertMat);
    f.position.set(pt.x, pt.y - 0.02, pt.z - 0.018 - i * 0.009);
    const fanAngle = Math.PI - 0.54 - t * 0.44;
    f.rotation.set(0.16 + t * 0.06, side * (0.16 + t * 0.16), -side * fanAngle);
    f.scale.set(1.06 - t * 0.16, 1.05 - t * 0.18, 1);
    f.castShadow = true;
    wingOuterPivot.add(f);
  }

  // TIER 2: Mid-Wing Secondary Feathers (10 wide overlapping spectral-gradient feathers on inner arch)
  for (let i = 0; i < 10; i++) {
    const t = 0.06 + (i / 9) * 0.92;
    const pt = innerArchCurve.getPointAt(t);
    const f = new THREE.Mesh(secondaryGeo, secondaryMat);
    f.position.set(pt.x, pt.y - 0.05, pt.z - 0.075 - i * 0.008);
    // Fan smoothly from steep downward near spine to sweeping outward near wrist
    const fanAngle = Math.PI - 0.10 - t * 0.48;
    f.rotation.set(0.18 + t * 0.08, side * (0.08 + t * 0.16), -side * fanAngle);
    const lenScale = 0.84 + Math.sin(t * Math.PI * 0.78) * 0.34 + t * 0.14;
    f.scale.set(0.96 + t * 0.14, lenScale, 1);
    f.castShadow = true;
    wingPivot.add(f);
  }

  // TIER 3: Outer Primary Flight Feathers (11 lush, overlapping long pointed feathers fanning along curved pinion)
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const pt = outerArchCurve.getPointAt(t);
    const f = new THREE.Mesh(primaryGeo, primaryMat);
    f.position.set(pt.x, pt.y - 0.03, pt.z - 0.05 - i * 0.009);
    // Continuous avian primary fan: inner primaries sweep down-out, outer primaries sweep back-out to sharp wingtip
    const fanAngle = Math.PI - 0.56 - t * 0.78;
    f.rotation.set(0.12 + t * 0.10, side * (0.14 + t * 0.24), -side * fanAngle);
    // Organic wing-profile envelope: longest sweeping feathers around mid-outer wing, tapering cleanly at tip
    const lenEnvelope = 0.86 + Math.sin(Math.pow(t, 0.78) * Math.PI * 0.88) * 0.42;
    const widthEnvelope = 1.08 - t * 0.24;
    f.scale.set(widthEnvelope, lenEnvelope, 1);
    f.castShadow = true;
    wingOuterPivot.add(f);
  }

  return { wingPivot, wingOuterPivot };
}

/**
 * Builds one long curved Black-Light imbued sword:
 * - Ornate tarnished avian crossguard & pommel
 * - Deep pitch-black void curved serrated blade core
 * - Translucent luminous Black-Light outer energy sheath (pale dark-gold + violet-black aura)
 */
function buildBlackLightCurvedSword(
  side: -1 | 1,
  bronzeMat: THREE.MeshStandardMaterial,
  darkGripMat: THREE.MeshStandardMaterial,
  voidCoreMat: THREE.MeshStandardMaterial,
  blackLightRimMat: THREE.MeshBasicMaterial,
  blackLightVioletMat: THREE.MeshBasicMaterial
): { swordGroup: THREE.Group; bladeAuraMesh: THREE.Mesh } {
  const swordGroup = new THREE.Group();

  // Grip
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 8), darkGripMat);
  grip.position.y = -0.08;
  swordGroup.add(grip);

  // Pommel claw finial
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), bronzeMat);
  pommel.position.y = -0.27;
  swordGroup.add(pommel);

  // Ornate swept avian crossguard (like Ref 1 curved hooked guard)
  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.24, -0.04);
  guardShape.quadraticCurveTo(-0.12, 0.06, 0, 0.045);
  guardShape.quadraticCurveTo(0.12, 0.06, 0.24, -0.04);
  guardShape.lineTo(0.19, -0.08);
  guardShape.quadraticCurveTo(0, -0.01, -0.19, -0.08);
  guardShape.closePath();
  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  guardGeo.translate(0, 0, -0.025);
  const guard = new THREE.Mesh(guardGeo, bronzeMat);
  guard.position.y = 0.11;
  swordGroup.add(guard);

  // Long sweeping curved serrated blade silhouette (ExtrudeGeometry)
  const curveSign = side;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.045, 0);
  bladeShape.lineTo(0.05, 0);
  // Outer sweeping curved cutting edge
  bladeShape.quadraticCurveTo(0.085 * curveSign + 0.04, 0.62, 0.17 * curveSign + 0.02, 1.38);
  bladeShape.quadraticCurveTo(0.24 * curveSign, 1.72, 0.15 * curveSign, 1.98);
  // Back edge with wicked curved notches/serrations like Ref 1 & Ref 2
  bladeShape.lineTo(0.09 * curveSign - 0.03, 1.62);
  bladeShape.lineTo(0.12 * curveSign - 0.05, 1.44);
  bladeShape.lineTo(0.05 * curveSign - 0.045, 1.12);
  bladeShape.lineTo(0.075 * curveSign - 0.06, 0.84);
  bladeShape.quadraticCurveTo(0.02 * curveSign - 0.05, 0.42, -0.045, 0);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 8,
  });
  bladeGeo.translate(0, 0.12, -0.013);

  // 1. Pitch-black void core
  const bladeCore = new THREE.Mesh(bladeGeo, voidCoreMat);
  bladeCore.castShadow = true;
  swordGroup.add(bladeCore);

  // 2. Translucent luminous Black-Light outer aura shell (pale dark-gold halo)
  const bladeAuraMesh = new THREE.Mesh(bladeGeo, blackLightRimMat);
  bladeAuraMesh.scale.set(1.42, 1.03, 2.25);
  bladeAuraMesh.position.y = -0.01;
  bladeAuraMesh.renderOrder = 5;
  swordGroup.add(bladeAuraMesh);

  // 3. Violet-black outer spectral glow veil around blade
  const violetVeil = new THREE.Mesh(bladeGeo, blackLightVioletMat);
  violetVeil.scale.set(1.78, 1.05, 3.0);
  violetVeil.position.y = -0.02;
  violetVeil.renderOrder = 4;
  swordGroup.add(violetVeil);

  return { swordGroup, bladeAuraMesh };
}

/**
 * Builds Valdris, Herói Amaldiçoado — the Epic (Purple) Boss of Praia Distante.
 * Combines:
 * - Ref 1: Avian crowned helm, ancient ornate armor, taloned/clawed greaves, two massive
 *   layered feathered wings, and dual long curved swords (one per hand).
 * - Ref 2: Ghostly spectral aesthetic (darkened weathered armor mixed with semi-transparent
 *   ethereal ash-white shroud, ghostly glowing rim, rising spirit wisps, and Black-Light swords).
 */
export function createCursedAvianHeroModel(): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = 1.66;

  // Ground shadow + Epic Purple cursed boss ring
  const contactShadow = createBossContactShadow(1.42 * baseScale);
  root.add(contactShadow);

  const auraGeo = new THREE.RingGeometry(1.18 * baseScale, 1.46 * baseScale, 36);
  auraGeo.rotateX(-Math.PI / 2);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const auraRing = new THREE.Mesh(auraGeo, auraMat);
  auraRing.position.y = 0.035;
  root.add(auraRing);

  // Materials: weathered darkened ancient bronze + ghostly translucent spectral shroud + Black Light
  const tarnishedArmorMat = new THREE.MeshStandardMaterial({
    color: 0x4b3f30,
    roughness: 0.44,
    metalness: 0.74,
    flatShading: true,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b26,
    roughness: 0.52,
    metalness: 0.68,
    flatShading: true,
  });
  const antiqueGoldTrimMat = new THREE.MeshStandardMaterial({
    color: 0x8b7346,
    roughness: 0.36,
    metalness: 0.82,
    emissive: 0x261c0c,
    emissiveIntensity: 0.35,
    flatShading: true,
  });
  // Semi-transparent ghostly ethereal shroud & mantle (Ref 2 spectral feel)
  const spectralShroudMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce8,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.62,
    roughness: 0.42,
    metalness: 0.12,
    transparent: true,
    opacity: 0.54,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const spectralBodyCoreMat = new THREE.MeshStandardMaterial({
    color: 0x221d2d,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.32,
    roughness: 0.65,
    metalness: 0.25,
    transparent: true,
    opacity: 0.84,
  });
  const covertFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x221830,
    emissiveIntensity: 0.26,
    roughness: 0.62,
    metalness: 0.2,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
  const secondaryFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x5b4a82,
    emissiveIntensity: 0.34,
    roughness: 0.48,
    metalness: 0.14,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
  });
  const primaryFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    emissive: 0x9b72cf,
    emissiveIntensity: 0.48,
    roughness: 0.38,
    metalness: 0.12,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wingVeilMat = new THREE.MeshStandardMaterial({
    color: 0x1c1628,
    emissive: 0x3b285c,
    emissiveIntensity: 0.25,
    roughness: 0.72,
    metalness: 0.1,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const spectralEyeMat = new THREE.MeshBasicMaterial({
    color: 0xf3e8ff,
  });
  const voidBladeCoreMat = new THREE.MeshStandardMaterial({
    color: 0x05030a,
    emissive: 0x12061f,
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.92,
    flatShading: true,
  });
  const blackLightRimMat = new THREE.MeshBasicMaterial({
    color: 0xefd085,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const blackLightVioletMat = new THREE.MeshBasicMaterial({
    color: 0x9333ea,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Main articulated body pivot
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.88 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // --- TORSO & WEATHERED ANCIENT BREASTPLATE ---
  const torsoCore = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.23, 0.72, 8), spectralBodyCoreMat),
    hitMeshes
  );
  torsoCore.position.y = 0.28;
  bodyPivot.add(torsoCore);

  // Layered ornate breastplate ribs
  const chestPlate = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.26, 0.44, 6), tarnishedArmorMat),
    hitMeshes
  );
  chestPlate.position.set(0, 0.39, 0.04);
  chestPlate.scale.set(1.06, 1, 0.86);
  bodyPivot.add(chestPlate);

  // Diagonal draped ghostly spectral sash across chest (Ref 1 silhouette + Ref 2 ghostly white drapery)
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.44), spectralShroudMat);
  sash.position.set(0, 0.4, 0.05);
  sash.rotation.z = -0.48;
  bodyPivot.add(sash);

  // Antique tarnished gorget / collar
  const gorget = regMesh(
    new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 6, 10), antiqueGoldTrimMat),
    hitMeshes
  );
  gorget.rotation.x = Math.PI / 2;
  gorget.position.y = 0.64;
  bodyPivot.add(gorget);

  // Belt + ornate lamellar fauld/tasset skirts (Ref 1 layered thigh armor)
  const belt = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.11, 8), antiqueGoldTrimMat),
    hitMeshes
  );
  belt.position.y = -0.02;
  bodyPivot.add(belt);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const tasset = regMesh(
      new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.055), i % 2 === 0 ? tarnishedArmorMat : darkIronMat),
      hitMeshes
    );
    tasset.position.set(Math.sin(ang) * 0.27, -0.24, Math.cos(ang) * 0.24);
    tasset.rotation.y = ang;
    tasset.rotation.x = 0.14;
    bodyPivot.add(tasset);
  }

  // Translucent spectral tattered cloak / phantom mantle flowing from the shoulders (Ref 2!)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.6, -0.18);
  bodyPivot.add(capePivot);
  const capeGeo = new THREE.PlaneGeometry(0.95, 1.28, 3, 4);
  const posAttr = capeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vy = posAttr.getY(i);
    const vx = posAttr.getX(i);
    if (vy < -0.1) {
      // Taper & tatters near bottom edge
      posAttr.setX(i, vx * (1 + (-vy) * 0.35));
      posAttr.setZ(i, Math.sin(vx * 5.0) * 0.08 - (vy + 0.64) * 0.12);
    }
  }
  capeGeo.computeVertexNormals();
  const capeMesh = new THREE.Mesh(capeGeo, spectralShroudMat);
  capeMesh.position.set(0, -0.58, -0.08);
  capeMesh.rotation.x = 0.2;
  capePivot.add(capeMesh);

  // --- AVIAN CROWNED HELM (Ref 1 silhouette + Ref 2 ghostly crown wisps) ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0.03);
  bodyPivot.add(headPivot);

  // Hollow shadowy interior skull
  const shadowFace = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), voidBladeCoreMat);
  shadowFace.position.y = 0.16;
  headPivot.add(shadowFace);

  // Avian armored helmet dome
  const helmDome = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.32, 7), antiqueGoldTrimMat),
    hitMeshes
  );
  helmDome.position.set(0, 0.19, -0.01);
  headPivot.add(helmDome);

  // Sharp hooked eagle/raptor beak protruding forward
  const beakUpper = regMesh(
    new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 5), antiqueGoldTrimMat),
    hitMeshes
  );
  beakUpper.rotation.x = Math.PI * 0.58;
  beakUpper.position.set(0, 0.15, 0.24);
  headPivot.add(beakUpper);

  const beakHook = regMesh(
    new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 4), tarnishedArmorMat),
    hitMeshes
  );
  beakHook.rotation.x = Math.PI * 0.88;
  beakHook.position.set(0, 0.08, 0.34);
  headPivot.add(beakHook);

  // Eerie pale spectral eyes glowing under the avian brow
  const eyeL = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), spectralEyeMat);
  eyeL.position.set(-0.085, 0.2, 0.165);
  const eyeR = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), spectralEyeMat);
  eyeR.position.set(0.085, 0.2, 0.165);
  headPivot.add(eyeL, eyeR);

  // Radiating avian crown plumage spikes around the helm (Ref 1 + spectral antlers nod to Ref 2)
  const crownAngles = [-1.15, -0.72, -0.35, 0, 0.35, 0.72, 1.15];
  for (let i = 0; i < crownAngles.length; i++) {
    const a = crownAngles[i];
    const isOuterSpectral = i === 1 || i === 5;
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, isOuterSpectral ? 0.38 : 0.26, 4),
      isOuterSpectral ? spectralShroudMat : antiqueGoldTrimMat
    );
    spike.position.set(Math.sin(a) * 0.17, 0.36 + (i === 3 ? 0.05 : 0), -0.02 + Math.cos(a) * 0.06);
    spike.rotation.z = -a * 0.65;
    spike.rotation.x = -0.32;
    headPivot.add(spike);
  }

  // --- TWO MASSIVE ARTICULATED ARCHED FEATHERED WINGS ---
  const leftWing = buildArticulatedWing(
    -1,
    hitMeshes,
    tarnishedArmorMat,
    covertFeatherMat,
    secondaryFeatherMat,
    primaryFeatherMat,
    wingVeilMat
  );
  leftWing.wingPivot.position.set(-0.2, 0.56, -0.18);
  bodyPivot.add(leftWing.wingPivot);

  const rightWing = buildArticulatedWing(
    1,
    hitMeshes,
    tarnishedArmorMat,
    covertFeatherMat,
    secondaryFeatherMat,
    primaryFeatherMat,
    wingVeilMat
  );
  rightWing.wingPivot.position.set(0.2, 0.56, -0.18);
  bodyPivot.add(rightWing.wingPivot);

  // --- ARMS & DUAL BLACK-LIGHT CURVED SWORDS ---
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.42, 0.54, 0.02);
    bodyPivot.add(pivot);

    // Ornate layered pauldron
    const pauldron = regMesh(
      new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), tarnishedArmorMat),
      hitMeshes
    );
    pauldron.scale.set(1.15, 0.78, 1.05);
    pauldron.position.set(side * 0.04, 0.04, 0);
    pivot.add(pauldron);

    // Upper arm + spectral vambrace
    const upper = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.36, 7), darkIronMat),
      hitMeshes
    );
    upper.position.y = -0.18;
    pivot.add(upper);

    const forearm = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.38, 7), tarnishedArmorMat),
      hitMeshes
    );
    forearm.position.set(0, -0.46, 0.06);
    forearm.rotation.x = -0.22;
    pivot.add(forearm);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0, -0.64, 0.14);
    weaponPivot.rotation.x = Math.PI * 0.44;
    pivot.add(weaponPivot);

    const sword = buildBlackLightCurvedSword(
      side,
      antiqueGoldTrimMat,
      darkIronMat,
      voidBladeCoreMat,
      blackLightRimMat,
      blackLightVioletMat
    );
    weaponPivot.add(sword.swordGroup);

    return { pivot, weaponPivot, bladeAuraMesh: sword.bladeAuraMesh };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // --- CLAWED / TALONED GREAVES (Ref 1 raptor talons!) ---
  const buildTalonedLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.21, -0.05, 0);
    bodyPivot.add(pivot);

    const thigh = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.42, 7), darkIronMat),
      hitMeshes
    );
    thigh.position.y = -0.22;
    pivot.add(thigh);

    // Banded avian greave
    const shin = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.46, 7), tarnishedArmorMat),
      hitMeshes
    );
    shin.position.set(0, -0.6, -0.02);
    pivot.add(shin);

    const kneeGuard = regMesh(
      new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), antiqueGoldTrimMat),
      hitMeshes
    );
    kneeGuard.position.set(0, -0.4, 0.09);
    pivot.add(kneeGuard);

    // Raptor talons (3 curved forward claws + 1 rear spur)
    const clawAngles = [-0.36, 0, 0.36];
    for (const ca of clawAngles) {
      const talon = regMesh(
        new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 5), antiqueGoldTrimMat),
        hitMeshes
      );
      talon.position.set(Math.sin(ca) * 0.09, -0.84, 0.12 + Math.cos(ca) * 0.05);
      talon.rotation.set(Math.PI * 0.58, ca, 0);
      pivot.add(talon);
    }
    const rearSpur = regMesh(
      new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.17, 5), tarnishedArmorMat),
      hitMeshes
    );
    rearSpur.position.set(0, -0.82, -0.14);
    rearSpur.rotation.x = -Math.PI * 0.56;
    pivot.add(rearSpur);

    return pivot;
  };

  const legLPivot = buildTalonedLeg(-1);
  const legRPivot = buildTalonedLeg(1);

  // --- ETHEREAL SMOKE / SPIRIT WISPS (orbiting & drifting upward around body/wings) ---
  const ghostWisps: THREE.Mesh[] = [];
  const wispGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 10; i++) {
    const isDark = i % 3 === 0;
    const wMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x1e1033 : i % 2 === 0 ? 0xe9d5ff : 0xfde68a,
      transparent: true,
      opacity: isDark ? 0.58 : 0.42,
      blending: isDark ? THREE.NormalBlending : THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wisp = new THREE.Mesh(wispGeo, wMat);
    const a = (i / 10) * Math.PI * 2;
    wisp.position.set(Math.cos(a) * 0.85, 0.3 + (i % 4) * 0.3, Math.sin(a) * 0.65);
    bodyPivot.add(wisp);
    ghostWisps.push(wisp);
  }

  // Aggressive hunched cursed-swordsman default idle pose
  bodyPivot.rotation.x = 0.16;
  armLPivotInit(armL.pivot, armR.pivot);

  return {
    root,
    bodyPivot,
    headPivot,
    capePivot,
    capeMesh,
    armLPivot: armL.pivot,
    armRPivot: armR.pivot,
    legLPivot,
    legRPivot,
    weaponPivot: armR.weaponPivot,
    wingLPivot: leftWing.wingPivot,
    wingRPivot: rightWing.wingPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    cursedHeroRig: {
      weaponPivotL: armL.weaponPivot,
      weaponPivotR: armR.weaponPivot,
      wingOuterL: leftWing.wingOuterPivot,
      wingOuterR: rightWing.wingOuterPivot,
      bladeAuraL: armL.bladeAuraMesh,
      bladeAuraR: armR.bladeAuraMesh,
      blackLightRimMat,
      blackLightVioletMat,
      spectralShroudMat,
      auraRingMat: auraMat,
      ghostWisps,
    },
  };
}

function armLPivotInit(armL: THREE.Group, armR: THREE.Group): void {
  // Keep both arms separated outward on each flank (negative Z abducts left arm to -X; positive Z abducts right arm to +X)
  armL.rotation.set(0.14, 0, -0.58);
  armR.rotation.set(0.14, 0, 0.58);
}
