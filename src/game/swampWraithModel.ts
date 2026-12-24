import * as THREE from 'three';
import type { RigHandles } from './models';

export interface SwampWraithRigHandles {
  wingUpperL: THREE.Group;
  wingUpperR: THREE.Group;
  wingLowerL: THREE.Group;
  wingLowerR: THREE.Group;
  abdomenPivot: THREE.Group;
  insectLegPivots: THREE.Group[];
  jawMesh: THREE.Mesh;
  spitGlowMesh: THREE.Mesh;
  spitGlowMat: THREE.MeshBasicMaterial;
  danglingStrips: THREE.Mesh[];
}

let sharedBandageTex: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
let sharedWingTex: { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture } | null = null;

function getGrimyBandageTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (sharedBandageTex) return sharedBandageTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Dirty weathered ash-grey bandage base
  cCtx.fillStyle = '#6c6b64';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7c7c7c';
  bCtx.fillRect(0, 0, size, size);

  // Diagonal criss-crossing mummy linen strips
  const stripCount = 14;
  for (let i = -stripCount; i < stripCount * 2; i++) {
    const y0 = (i / stripCount) * size;
    const tone = 92 + ((i * 29) & 31);
    const r = tone;
    const g = tone - 1;
    const b = tone - 8;

    cCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.78)`;
    cCtx.lineWidth = 11 + (Math.abs(i) % 5);
    cCtx.beginPath();
    cCtx.moveTo(-20, y0);
    cCtx.lineTo(size + 20, y0 + 54);
    cCtx.stroke();

    // Dark recessed bandage seam shadow
    cCtx.strokeStyle = 'rgba(28, 30, 26, 0.72)';
    cCtx.lineWidth = 2.2;
    cCtx.beginPath();
    cCtx.moveTo(-20, y0 + 6);
    cCtx.lineTo(size + 20, y0 + 60);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(208, 208, 208, 0.65)';
    bCtx.lineWidth = 9;
    bCtx.beginPath();
    bCtx.moveTo(-20, y0);
    bCtx.lineTo(size + 20, y0 + 54);
    bCtx.stroke();

    bCtx.strokeStyle = 'rgba(32, 32, 32, 0.85)';
    bCtx.lineWidth = 2.5;
    bCtx.beginPath();
    bCtx.moveTo(-20, y0 + 6);
    bCtx.lineTo(size + 20, y0 + 60);
    bCtx.stroke();
  }

  // Subtle cross-wrapped strips & linen weave grain
  for (let y = 0; y < size; y += 3) {
    cCtx.fillStyle = y % 6 === 0 ? 'rgba(35, 36, 32, 0.22)' : 'rgba(138, 136, 126, 0.14)';
    cCtx.fillRect(0, y, size, 1);
  }

  // Sparse dark mossy-green swamp grime & muck splatters (muted, non-vibrant)
  for (let i = 0; i < 22; i++) {
    const px = (i * 79 + 19) % size;
    const py = (i * 113 + 31) % size;
    const rad = 7 + (i % 15);
    const isMoss = i % 3 === 0;
    const grad = cCtx.createRadialGradient(px, py, 1, px, py, rad);
    if (isMoss) {
      grad.addColorStop(0, 'rgba(46, 62, 37, 0.56)');
      grad.addColorStop(0.65, 'rgba(38, 50, 32, 0.24)');
      grad.addColorStop(1, 'rgba(38, 50, 32, 0)');
    } else {
      grad.addColorStop(0, 'rgba(34, 34, 31, 0.48)');
      grad.addColorStop(1, 'rgba(34, 34, 31, 0)');
    }
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.5, 1.5);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(1.5, 1.5);

  sharedBandageTex = { map, bump };
  return sharedBandageTex;
}

function getTatteredWingTextures(): { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture } {
  if (sharedWingTex) return sharedWingTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d')!;

  // Translucent decayed dirty-grey insect wing parchment
  const baseGrad = cCtx.createLinearGradient(0, size * 0.5, size, size * 0.4);
  baseGrad.addColorStop(0, '#50534a');
  baseGrad.addColorStop(0.45, '#7c7e74');
  baseGrad.addColorStop(0.85, '#5a5f52');
  baseGrad.addColorStop(1, '#3b4135');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = '#cfcfcf';
  aCtx.fillRect(0, 0, size, size);

  // Sparse dark mossy stains near the base & trailing wing edges
  for (let i = 0; i < 16; i++) {
    const px = 22 + ((i * 67) % (size - 40));
    const py = 24 + ((i * 97) % (size - 48));
    const r = 14 + (i % 22);
    const g = cCtx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(48, 66, 39, 0.52)' : 'rgba(32, 34, 30, 0.42)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(px, py, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Branching dark chitinous wing veins radiating from root (left-bottom) toward tip
  cCtx.lineCap = 'round';
  aCtx.lineCap = 'round';
  const mainVeins: Array<Array<[number, number]>> = [
    [[0, size * 0.62], [size * 0.35, size * 0.42], [size * 0.72, size * 0.25], [size, size * 0.14]],
    [[0, size * 0.66], [size * 0.38, size * 0.52], [size * 0.76, size * 0.44], [size, size * 0.38]],
    [[0, size * 0.7], [size * 0.32, size * 0.66], [size * 0.68, size * 0.64], [size * 0.96, size * 0.62]],
    [[0, size * 0.74], [size * 0.28, size * 0.78], [size * 0.58, size * 0.84], [size * 0.84, size * 0.88]],
  ];

  for (const vein of mainVeins) {
    cCtx.strokeStyle = 'rgba(34, 38, 31, 0.88)';
    cCtx.lineWidth = 4.2;
    cCtx.beginPath();
    cCtx.moveTo(vein[0][0], vein[0][1]);
    for (let k = 1; k < vein.length; k++) cCtx.lineTo(vein[k][0], vein[k][1]);
    cCtx.stroke();

    aCtx.strokeStyle = '#ffffff';
    aCtx.lineWidth = 4.5;
    aCtx.beginPath();
    aCtx.moveTo(vein[0][0], vein[0][1]);
    for (let k = 1; k < vein.length; k++) aCtx.lineTo(vein[k][0], vein[k][1]);
    aCtx.stroke();
  }

  // Fine cross-vein cellular webbing
  cCtx.strokeStyle = 'rgba(42, 46, 38, 0.45)';
  cCtx.lineWidth = 1.4;
  for (let i = 0; i < 28; i++) {
    const x1 = 24 + ((i * 47) % (size - 48));
    const y1 = 28 + ((i * 71) % (size - 56));
    cCtx.beginPath();
    cCtx.moveTo(x1, y1);
    cCtx.lineTo(x1 + ((i % 3) - 1) * 24 + 14, y1 + ((i % 5) - 2) * 14);
    cCtx.stroke();
  }

  // Small torn perforations & weathered holes in the alpha channel
  aCtx.fillStyle = '#000000';
  for (let i = 0; i < 7; i++) {
    const hx = size * 0.42 + ((i * 53) % Math.floor(size * 0.5));
    const hy = size * 0.26 + ((i * 67) % Math.floor(size * 0.58));
    aCtx.beginPath();
    aCtx.ellipse(hx, hy, 4 + (i % 4), 2.5 + (i % 3), i * 0.6, 0, Math.PI * 2);
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const alpha = new THREE.CanvasTexture(alphaCanvas);
  alpha.needsUpdate = true;

  sharedWingTex = { map, alpha };
  return sharedWingTex;
}

function createTatteredWingGeometry(length: number, width: number, seed: number): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  // Root at (0, 0), sweeping outward along +X and upward along +Y with jagged tattered notches
  s.moveTo(0, 0);
  s.quadraticCurveTo(length * 0.34, width * 0.52, length * 0.74, width * 0.64);
  s.lineTo(length * 0.94, width * 0.54);
  // Jagged outer/tip tear
  s.lineTo(length, width * 0.32);
  s.lineTo(length * 0.86, width * 0.19);
  s.lineTo(length * 0.96, width * 0.04);
  s.lineTo(length * 0.78, -width * 0.08);
  // Torn trailing notches along bottom margin
  const notches = 4;
  for (let i = notches; i >= 1; i--) {
    const u = i / (notches + 1);
    const x = length * (0.14 + u * 0.6);
    const dip = (i % 2 === 0 ? -0.18 : -0.04) * width + Math.sin(seed * 3.1 + i * 2.2) * width * 0.05;
    s.lineTo(x, dip);
  }
  s.quadraticCurveTo(length * 0.08, -width * 0.14, 0, 0);
  s.closePath();

  const geo = new THREE.ShapeGeometry(s, 6);
  // Normalize UVs cleanly into [0, 1] across the wing blade
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const spanX = Math.max(0.001, bb.max.x - bb.min.x);
  const spanY = Math.max(0.001, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / spanX;
    const v = 1 - (pos.getY(i) - bb.min.y) / spanY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

function regMesh(mesh: THREE.Mesh, hitMeshes: THREE.Mesh[], castShadow = true): THREE.Mesh {
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  hitMeshes.push(mesh);
  return mesh;
}

/**
 * Builds the exclusive Poison Swamp creature ("Múmia Alada do Brejo"):
 * - Gaunt hunched humanoid-insectoid torso & drooping head wrapped in dirty-grey bandages
 * - Sparse muted dark mossy-green grime stains on wings, joints, and wrappings (no vibrant tones)
 * - Long outstretched bandage-wrapped arms with 4 sharp dark claws per hand
 * - Slender articulated insectoid hind/side legs and segmented insect abdomen
 * - Large irregular tattered translucent membranous wings that beat rapidly in flight
 * - Dedicated ground contact shadow disk for crisp 45° depth readability while hovering
 */
export function createSwampWraithMothModel(isElite = false): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.2 : 1.02;

  // Ground contact shadow stays anchored at floor height (engine offsets its Y by -hoverY)
  const shadowGeo = new THREE.CircleGeometry(0.76 * baseScale, 20);
  shadowGeo.rotateX(-Math.PI / 2);
  const contactShadow = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      color: 0x050705,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  const bandageTex = getGrimyBandageTextures();
  const wingTex = getTatteredWingTextures();

  // Muted dirty-grey linen, dark skeletal chitin, and sparse dark mossy accents
  const bandageMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x8a8c82 : 0x94948c,
    map: bandageTex.map,
    bumpMap: bandageTex.bump,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0.03,
  });
  const darkWrapMat = new THREE.MeshStandardMaterial({
    color: 0x555751,
    map: bandageTex.map,
    bumpMap: bandageTex.bump,
    bumpScale: 0.025,
    roughness: 0.9,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const mossJointMat = new THREE.MeshStandardMaterial({
    color: 0x34472c, // dark muted swamp moss
    roughness: 0.84,
    metalness: 0.06,
    flatShading: true,
  });
  const chitinClawMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d29,
    roughness: 0.48,
    metalness: 0.24,
    flatShading: true,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x89917e : 0x93988c,
    map: wingTex.map,
    alphaMap: wingTex.alpha,
    transparent: true,
    alphaTest: 0.14,
    opacity: 0.86,
    roughness: 0.72,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xbec99c }); // pale sickly bone-olive pinpoint
  const spitGlowMat = new THREE.MeshBasicMaterial({
    color: 0x3b5c28,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  // Main articulated body pivot (hover height is controlled dynamically in engine)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.05 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // --- HUNCHED BANDAGED HUMANOID-INSECTOID TORSO ---
  const chest = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.56, 8), bandageMat),
    hitMeshes
  );
  chest.position.set(0, 0.12, 0.14);
  chest.rotation.x = Math.PI * 0.38;
  chest.scale.set(1.04, 1.0, 0.82);
  bodyPivot.add(chest);

  // Hunched upper back carapace ridge + crossed bandage bindings
  const hunch = regMesh(
    new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), darkWrapMat),
    hitMeshes
  );
  hunch.scale.set(1.05, 0.78, 1.22);
  hunch.position.set(0, 0.24, 0.02);
  bodyPivot.add(hunch);

  // Subtle dark mossy grime patch across shoulders/spine
  const mossBack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), mossJointMat);
  mossBack.scale.set(1.25, 0.45, 1.1);
  mossBack.position.set(0, 0.31, -0.05);
  bodyPivot.add(mossBack);

  // --- SEGMENTED INSECTOID ABDOMEN EXTENDING REARWARD ---
  const abdomenPivot = new THREE.Group();
  abdomenPivot.position.set(0, 0.14, -0.14);
  bodyPivot.add(abdomenPivot);

  const abdSegments: Array<[number, number, number, number]> = [
    [0.14, 0.16, -0.14, 0.04],
    [0.16, 0.13, -0.34, 0.02],
    [0.13, 0.09, -0.52, -0.04],
    [0.09, 0.03, -0.68, -0.11],
  ];
  for (let i = 0; i < abdSegments.length; i++) {
    const [rTop, rBot, pz, py] = abdSegments[i];
    const seg = regMesh(
      new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, 0.22, 7),
        i === 1 ? mossJointMat : i % 2 === 0 ? darkWrapMat : bandageMat
      ),
      hitMeshes
    );
    seg.rotation.x = Math.PI * 0.54 + i * 0.08;
    seg.position.set(0, py, pz);
    abdomenPivot.add(seg);
  }

  // --- DROOPING BANDAGED HEAD & DANGLING CLOTH STRIPS ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.18, 0.42);
  bodyPivot.add(headPivot);

  const neck = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.18, 6), darkWrapMat),
    hitMeshes
  );
  neck.rotation.x = Math.PI * 0.34;
  neck.position.set(0, 0.02, 0.03);
  headPivot.add(neck);

  // Bandaged drooping cranium
  const cranium = regMesh(
    new THREE.Mesh(new THREE.SphereGeometry(0.165, 9, 8), bandageMat),
    hitMeshes
  );
  cranium.scale.set(0.86, 1.08, 0.96);
  cranium.position.set(0, -0.04, 0.13);
  headPivot.add(cranium);

  // Asymmetric wrapped brow band across head
  const browWrap = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.026, 5, 10), darkWrapMat);
  browWrap.rotation.set(Math.PI * 0.46, 0.18, 0.25);
  browWrap.position.set(0, -0.01, 0.13);
  headPivot.add(browWrap);

  // Dark gaping lower jaw (animates during bites and venom spit)
  const jawMesh = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.13, 6), chitinClawMat),
    hitMeshes
  );
  jawMesh.position.set(0, -0.17, 0.15);
  jawMesh.rotation.x = 0.22;
  headPivot.add(jawMesh);

  // Subtle single/pair pale eye glint peeking through bandages
  const eyeL = new THREE.Mesh(new THREE.OctahedronGeometry(0.019, 0), eyeMat);
  eyeL.position.set(-0.052, -0.05, 0.265);
  const eyeR = new THREE.Mesh(new THREE.OctahedronGeometry(0.015, 0), eyeMat);
  eyeR.position.set(0.048, -0.055, 0.262);
  headPivot.add(eyeL, eyeR);

  // Venom charge orb inside mouth (invisible except during spit windup)
  const spitGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 7), spitGlowMat);
  spitGlowMesh.position.set(0, -0.16, 0.24);
  spitGlowMesh.scale.setScalar(0.01);
  headPivot.add(spitGlowMesh);

  // Dangling frayed bandage tails hanging off head & wrists
  const danglingStrips: THREE.Mesh[] = [];
  const headStripGeo = new THREE.BoxGeometry(0.045, 0.34, 0.012);
  headStripGeo.translate(0, -0.17, 0);
  const faceTailL = new THREE.Mesh(headStripGeo, bandageMat);
  faceTailL.position.set(-0.095, -0.08, 0.22);
  faceTailL.rotation.z = 0.14;
  headPivot.add(faceTailL);
  danglingStrips.push(faceTailL);

  const faceTailR = new THREE.Mesh(headStripGeo, darkWrapMat);
  faceTailR.position.set(0.088, -0.1, 0.18);
  faceTailR.scale.set(0.85, 0.78, 1);
  faceTailR.rotation.z = -0.18;
  headPivot.add(faceTailR);
  danglingStrips.push(faceTailR);

  // --- LONG OUTSTRETCHED BANDAGED ARMS WITH SHARP CLAWS ---
  const buildClawedArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.18, 0.24);
    bodyPivot.add(pivot);

    // Mossy dark shoulder joint
    const shoulder = regMesh(
      new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 0), mossJointMat),
      hitMeshes
    );
    pivot.add(shoulder);

    // Long slender wrapped upper arm extending forward & downward
    const upperArm = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.56, 6), bandageMat),
      hitMeshes
    );
    upperArm.position.set(side * 0.09, -0.22, 0.18);
    upperArm.rotation.set(Math.PI * 0.22, 0, side * 0.22);
    pivot.add(upperArm);

    // Elbow bandage wrap + dangling moss-stained rag
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 5), darkWrapMat);
    elbow.position.set(side * 0.17, -0.45, 0.34);
    pivot.add(elbow);

    const rag = new THREE.Mesh(headStripGeo, darkWrapMat);
    rag.scale.set(0.8, 0.72, 1);
    rag.position.set(side * 0.17, -0.46, 0.34);
    pivot.add(rag);
    danglingStrips.push(rag);

    // Elongated wrapped forearm reaching forward
    const forearm = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.62, 6), bandageMat),
      hitMeshes
    );
    forearm.position.set(side * 0.2, -0.68, 0.56);
    forearm.rotation.set(Math.PI * 0.26, 0, side * 0.08);
    pivot.add(forearm);

    // Skeletal clawed hand + 4 long curved dark claws
    const hand = regMesh(
      new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.13), chitinClawMat),
      hitMeshes
    );
    hand.position.set(side * 0.22, -0.92, 0.78);
    hand.rotation.x = 0.42;
    pivot.add(hand);

    for (let c = 0; c < 4; c++) {
      const spread = (c - 1.5) * 0.036;
      const clawLen = c === 1 || c === 2 ? 0.26 : 0.2;
      const claw = regMesh(
        new THREE.Mesh(new THREE.ConeGeometry(0.015, clawLen, 4), chitinClawMat),
        hitMeshes
      );
      claw.position.set(side * 0.22 + spread, -0.98, 0.88 + Math.abs(spread) * 0.15);
      claw.rotation.set(Math.PI * 0.64, 0, -spread * 2.1);
      pivot.add(claw);
    }

    return pivot;
  };

  const armLPivot = buildClawedArm(-1);
  const armRPivot = buildClawedArm(1);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.22, -0.92, 0.82);
  armRPivot.add(weaponPivot);

  // --- THIN ARTICULATED INSECTOID LEGS (SIDE & HIND PAIRS) ---
  const insectLegPivots: THREE.Group[] = [];
  const buildInsectLeg = (side: -1 | 1, isHind: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (isHind ? 0.18 : 0.2), isHind ? 0.06 : 0.1, isHind ? -0.32 : -0.06);
    bodyPivot.add(pivot);

    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 5), mossJointMat);
    pivot.add(joint);

    // Femur angled outward & up like an insect leg
    const femurLen = isHind ? 0.58 : 0.48;
    const femur = regMesh(
      new THREE.Mesh(
        new THREE.CylinderGeometry(isHind ? 0.042 : 0.032, isHind ? 0.034 : 0.024, femurLen, 5),
        isHind ? bandageMat : chitinClawMat
      ),
      hitMeshes
    );
    femur.position.set(side * (isHind ? 0.22 : 0.24), isHind ? -0.12 : -0.14, isHind ? -0.12 : 0.04);
    femur.rotation.set(isHind ? -0.45 : 0.18, 0, side * -0.78);
    pivot.add(femur);

    // Knee joint
    const kneeX = side * (isHind ? 0.42 : 0.44);
    const kneeY = isHind ? -0.26 : -0.28;
    const kneeZ = isHind ? -0.24 : 0.08;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.042, 5, 5), mossJointMat);
    knee.position.set(kneeX, kneeY, kneeZ);
    pivot.add(knee);

    // Slender downward-reaching tibia
    const tibiaLen = isHind ? 0.64 : 0.56;
    const tibia = regMesh(
      new THREE.Mesh(
        new THREE.CylinderGeometry(isHind ? 0.032 : 0.024, 0.015, tibiaLen, 5),
        chitinClawMat
      ),
      hitMeshes
    );
    tibia.position.set(kneeX + side * 0.08, kneeY - tibiaLen * 0.46, kneeZ + (isHind ? -0.08 : 0.06));
    tibia.rotation.set(isHind ? 0.22 : -0.15, 0, side * 0.22);
    pivot.add(tibia);

    // 3-clawed insect foot tip
    const footX = kneeX + side * 0.14;
    const footY = kneeY - tibiaLen * 0.92;
    const footZ = kneeZ + (isHind ? -0.14 : 0.1);
    for (let t = -1; t <= 1; t++) {
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.13, 4), chitinClawMat);
      toe.position.set(footX + t * 0.025, footY - 0.04, footZ + 0.04);
      toe.rotation.set(Math.PI * 0.68, 0, t * 0.35);
      pivot.add(toe);
    }

    insectLegPivots.push(pivot);
    return pivot;
  };

  const legLPivot = buildInsectLeg(-1, true);
  const legRPivot = buildInsectLeg(1, true);
  buildInsectLeg(-1, false);
  buildInsectLeg(1, false);

  // --- LARGE IRREGULAR TATTERED MEMBRANOUS WINGS (UPPER & LOWER PAIRS) ---
  const upperWingGeo = createTatteredWingGeometry(1.52, 0.72, 1.3);
  const lowerWingGeo = createTatteredWingGeometry(1.12, 0.52, 4.7);

  const buildWingPivot = (side: -1 | 1, isUpper: boolean): THREE.Group => {
    const wp = new THREE.Group();
    wp.position.set(side * 0.13, isUpper ? 0.3 : 0.24, isUpper ? -0.02 : -0.14);
    bodyPivot.add(wp);

    const mesh = regMesh(
      new THREE.Mesh(isUpper ? upperWingGeo : lowerWingGeo, wingMat),
      hitMeshes,
      false
    );
    if (side === -1) {
      mesh.scale.x = -1;
    }
    mesh.rotation.y = side * (isUpper ? -0.26 : -0.44);
    mesh.rotation.x = isUpper ? -0.12 : 0.08;
    wp.add(mesh);

    // Subtle dark chitin leading-edge wing spar for crisp silhouette against fog
    const sparLen = isUpper ? 1.32 : 0.94;
    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, sparLen, 5), chitinClawMat);
    spar.rotation.z = side * -Math.PI * 0.36;
    spar.rotation.y = side * (isUpper ? -0.26 : -0.44);
    spar.position.set(side * sparLen * 0.42, sparLen * 0.24, -sparLen * 0.12);
    wp.add(spar);

    return wp;
  };

  const wingUpperL = buildWingPivot(-1, true);
  const wingUpperR = buildWingPivot(1, true);
  const wingLowerL = buildWingPivot(-1, false);
  const wingLowerR = buildWingPivot(1, false);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    wingLPivot: wingUpperL,
    wingRPivot: wingUpperR,
    hitMeshes,
    contactShadow,
    baseScale,
    swampWraithRig: {
      wingUpperL,
      wingUpperR,
      wingLowerL,
      wingLowerR,
      abdomenPivot,
      insectLegPivots,
      jawMesh,
      spitGlowMesh,
      spitGlowMat,
      danglingStrips,
    },
  };
}
