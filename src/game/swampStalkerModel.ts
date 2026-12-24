import * as THREE from 'three';
import type { RigHandles } from './models';

export interface SwampStalkerRigHandles {
  torsoPivot: THREE.Group;
  hairFrontPivots: THREE.Group[];
  hairSidePivots: THREE.Group[];
  hairBackPivots: THREE.Group[];
  bandageTails: THREE.Mesh[];
  clawLPivot: THREE.Group;
  clawRPivot: THREE.Group;
  mudGlobMesh: THREE.Mesh;
  burrowMoundGroup: THREE.Group;
  burrowClods: THREE.Mesh[];
  slashArcL: THREE.Mesh;
  slashArcR: THREE.Mesh;
  slashArcMatL: THREE.MeshBasicMaterial;
  slashArcMatR: THREE.MeshBasicMaterial;
}

let sharedHairTextures: {
  map: THREE.CanvasTexture;
  alpha: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} | null = null;

let sharedBandageTextures: {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} | null = null;

function getMattedMossHairTextures(): {
  map: THREE.CanvasTexture;
  alpha: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  if (sharedHairTextures) return sharedHairTextures;

  const w = 256;
  const h = 256;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base murky olive-grey weathered cloth & matted moss tone
  const bgGrad = cCtx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, '#85886d');
  bgGrad.addColorStop(0.42, '#6b7057');
  bgGrad.addColorStop(0.76, '#505340');
  bgGrad.addColorStop(1, '#39362b');
  cCtx.fillStyle = bgGrad;
  cCtx.fillRect(0, 0, w, h);

  // Full solid upper bulk, tattered ragged fringes toward the bottom
  aCtx.fillStyle = '#000000';
  aCtx.fillRect(0, 0, w, h);
  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, w, Math.floor(h * 0.68));

  bCtx.fillStyle = '#686868';
  bCtx.fillRect(0, 0, w, h);

  // Dense vertical tangled hair strands & mossy rag fibers
  const strandCount = 92;
  for (let i = 0; i < strandCount; i++) {
    const t = i / strandCount;
    const x0 = t * w + Math.sin(i * 17.3) * 4;
    const drift = Math.sin(i * 5.7) * 9;
    const reach = h * (0.72 + ((i * 37) % 28) / 100);
    const width = 2.2 + ((i * 13) % 5);

    const shade = ((i * 29) % 36) - 18;
    const isMoss = i % 3 === 0;
    const r = Math.max(46, Math.min(168, (isMoss ? 104 : 118) + shade));
    const g = Math.max(48, Math.min(172, (isMoss ? 114 : 116) + shade));
    const b = Math.max(38, Math.min(148, (isMoss ? 80 : 96) + shade));

    cCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
    cCtx.lineWidth = width;
    cCtx.beginPath();
    cCtx.moveTo(x0, 0);
    cCtx.bezierCurveTo(x0 + drift * 0.4, h * 0.35, x0 - drift * 0.5, h * 0.65, x0 + drift, reach);
    cCtx.stroke();

    // Dark recessed crease beside thick matted lock
    if (i % 2 === 0) {
      cCtx.strokeStyle = 'rgba(20, 22, 18, 0.72)';
      cCtx.lineWidth = 1.4;
      cCtx.beginPath();
      cCtx.moveTo(x0 + width * 0.6, 0);
      cCtx.bezierCurveTo(
        x0 + width * 0.6 + drift * 0.4,
        h * 0.35,
        x0 + width * 0.6 - drift * 0.5,
        h * 0.65,
        x0 + width * 0.6 + drift,
        reach * 0.96
      );
      cCtx.stroke();
    }

    // Alpha tattered locks extending past solid hem
    aCtx.strokeStyle = '#ffffff';
    aCtx.lineWidth = width + 2.2;
    aCtx.beginPath();
    aCtx.moveTo(x0, h * 0.55);
    aCtx.bezierCurveTo(x0 + drift * 0.3, h * 0.7, x0 - drift * 0.4, h * 0.84, x0 + drift, reach);
    aCtx.stroke();

    // Bump ridges
    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(220, 220, 220, 0.72)' : 'rgba(42, 42, 42, 0.68)';
    bCtx.lineWidth = width * 0.85;
    bCtx.beginPath();
    bCtx.moveTo(x0, 0);
    bCtx.bezierCurveTo(x0 + drift * 0.4, h * 0.35, x0 - drift * 0.5, h * 0.65, x0 + drift, reach);
    bCtx.stroke();
  }

  // Mud-caked tips & swamp muck clots along bottom third
  for (let i = 0; i < 24; i++) {
    const px = (i * 61 + 17) % w;
    const py = Math.floor(h * 0.56) + ((i * 43) % Math.floor(h * 0.4));
    const rad = 7 + (i % 13);
    const grad = cCtx.createRadialGradient(px, py, 1, px, py, rad);
    grad.addColorStop(0, 'rgba(34, 29, 22, 0.72)');
    grad.addColorStop(0.65, 'rgba(42, 37, 27, 0.32)');
    grad.addColorStop(1, 'rgba(42, 37, 27, 0)');
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Carve a few irregular vertical notches in the bottom hem alpha
  for (let i = 0; i < 11; i++) {
    const nx = (i * 23 + 11) % w;
    const ny = h * (0.64 + (i % 4) * 0.05);
    aCtx.fillStyle = '#000000';
    aCtx.beginPath();
    aCtx.moveTo(nx - 5, h);
    aCtx.lineTo(nx, ny);
    aCtx.lineTo(nx + 6, h);
    aCtx.closePath();
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const alpha = new THREE.CanvasTexture(alphaCanvas);
  alpha.wrapS = THREE.RepeatWrapping;
  alpha.wrapT = THREE.ClampToEdgeWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;

  sharedHairTextures = { map, alpha, bump };
  return sharedHairTextures;
}

function getGauntBandageTextures(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  if (sharedBandageTextures) return sharedBandageTextures;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Gaunt dark ash-grey skin beneath tattered wraps
  cCtx.fillStyle = '#3f4346';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#525252';
  bCtx.fillRect(0, 0, size, size);

  // Diagonal soiled off-white/ash linen bandages
  const bands = 13;
  for (let i = -bands; i < bands * 2; i++) {
    const y0 = (i / bands) * size;
    const tone = 104 + ((i * 23) & 31);
    cCtx.strokeStyle = `rgba(${tone}, ${tone - 3}, ${tone - 11}, 0.82)`;
    cCtx.lineWidth = 10 + (Math.abs(i) % 5);
    cCtx.beginPath();
    cCtx.moveTo(-16, y0);
    cCtx.lineTo(size + 16, y0 + 38);
    cCtx.stroke();

    // Recessed fold shadow
    cCtx.strokeStyle = 'rgba(24, 25, 23, 0.78)';
    cCtx.lineWidth = 2.2;
    cCtx.beginPath();
    cCtx.moveTo(-16, y0 + 6);
    cCtx.lineTo(size + 16, y0 + 44);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(210, 210, 210, 0.7)';
    bCtx.lineWidth = 8;
    bCtx.beginPath();
    bCtx.moveTo(-16, y0);
    bCtx.lineTo(size + 16, y0 + 38);
    bCtx.stroke();

    bCtx.strokeStyle = 'rgba(28, 28, 28, 0.85)';
    bCtx.lineWidth = 2.4;
    bCtx.beginPath();
    bCtx.moveTo(-16, y0 + 6);
    bCtx.lineTo(size + 16, y0 + 44);
    bCtx.stroke();
  }

  // Mud grime splatters
  for (let i = 0; i < 18; i++) {
    const px = (i * 73 + 29) % size;
    const py = (i * 97 + 13) % size;
    const rad = 8 + (i % 14);
    const grad = cCtx.createRadialGradient(px, py, 1, px, py, rad);
    grad.addColorStop(0, 'rgba(38, 31, 22, 0.65)');
    grad.addColorStop(1, 'rgba(38, 31, 22, 0)');
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  sharedBandageTextures = { map, bump };
  return sharedBandageTextures;
}

/**
 * Builds the Poison Swamp wandering creature ("Espreitador da Lama"):
 * - Gaunt, deeply hunched humanoid with elongated ash-grey limbs wrapped in dirty bandages
 * - Long mud-caked claws on both hands
 * - Dense, hanging olive-mossy & muddy-grey matted hair/rag mantle completely shrouding head, face, and shoulders
 * - Secondary articulated pivots so locks sway during feral sprints, shrieks, and claw swipes
 * - Built-in rumble dirt-mound telegraph group for underground burrow emergence (zero dynamic PointLights)
 */
export function createSwampStalkerModel(isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.24 : 1.05;

  const hairTex = getMattedMossHairTextures();
  const bandageTex = getGauntBandageTextures();

  // Per-rig materials so hit-flash never bleeds across multiple creatures
  const skinMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x6b7075 : 0x787e84,
    roughness: 0.88,
    metalness: 0.04,
  });

  const faceShadowMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d1c,
    roughness: 0.96,
    metalness: 0.02,
  });

  const paleEyeMat = new THREE.MeshStandardMaterial({
    color: 0x9aa392,
    emissive: 0x3b4432,
    emissiveIntensity: 0.35,
    roughness: 0.5,
  });

  const bandageMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xb5b3a6 : 0xc4c2b6,
    map: bandageTex.map,
    bumpMap: bandageTex.bump,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0.03,
  });

  // Solid draped cloth/moss shroud resting over the head & upper shoulders (bright multiplier prevents darkening to black)
  const shroudHoodMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xc2c7ab : 0xd6d9c2,
    map: hairTex.map,
    bumpMap: hairTex.bump,
    bumpScale: 0.045,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Tattered fringed hanging cloth/hair panels continuing downward from the hood rim
  const hairMantleMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xbfc4a8 : 0xd2d6be,
    map: hairTex.map,
    alphaMap: hairTex.alpha,
    bumpMap: hairTex.bump,
    bumpScale: 0.045,
    alphaTest: 0.4,
    roughness: 0.94,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const mudClawMat = new THREE.MeshStandardMaterial({
    color: 0x2d241c,
    roughness: 0.62,
    metalness: 0.14,
  });

  const mudHandMat = new THREE.MeshStandardMaterial({
    color: 0x3b3127,
    roughness: 0.88,
    metalness: 0.05,
  });

  const moundDirtMat = new THREE.MeshStandardMaterial({
    color: 0x3a3022,
    roughness: 0.96,
    metalness: 0.02,
  });

  const moundMossMat = new THREE.MeshStandardMaterial({
    color: 0x3a4a2a,
    roughness: 0.94,
    metalness: 0.02,
  });

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    trackHit = true
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, mat);
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (trackHit) hitMeshes.push(mesh);
    return mesh;
  };

  // Contact shadow disc
  const shadowGeo = new THREE.CircleGeometry(0.68, 16);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x050806,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // Pelvis / body pivot
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.94, 0);
  root.add(bodyPivot);

  // Gaunt pelvis & ragged swamp loincloth
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.14, 0.16, 0.22, 8), skinMat, [0, 0.02, 0]);
  const loinFront = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.32, 0.56, 2, 3),
    hairMantleMat,
    [0, -0.26, 0.14],
    [0.12, 0, 0]
  );
  loinFront.castShadow = false;
  const loinBack = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.38, 0.62, 2, 3),
    hairMantleMat,
    [0, -0.28, -0.14],
    [-0.14, Math.PI, 0]
  );
  loinBack.castShadow = false;

  // Hunched upper torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.12, 0.02);
  torsoPivot.rotation.x = 0.42; // Strong natural hunch
  bodyPivot.add(torsoPivot);

  // Emaciated abdomen, bandaged ribcage, and hunched upper shoulders (anatomical spine, no black balls)
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.12, 0.14, 0.34, 8), skinMat, [0, 0.16, 0.02], [0.14, 0, 0]);
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.21, 0.13, 0.38, 9), bandageMat, [0, 0.44, 0.07], [0.22, 0, 0]);
  // Gaunt hunched shoulder collar & upper spine ridge
  const upperBackGeo = new THREE.CylinderGeometry(0.17, 0.21, 0.22, 9);
  upperBackGeo.scale(1.22, 1.0, 0.88);
  addMesh(torsoPivot, upperBackGeo, bandageMat, [0, 0.61, 0.05], [0.32, 0, 0]);
  // Slender hunched neck connecting spine cleanly to the sculpted head
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.068, 0.088, 0.22, 8), skinMat, [0, 0.69, 0.12], [0.36, 0, 0]);

  // Head pivot perched forward from the hunched neck
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.77, 0.18);
  torsoPivot.add(headPivot);

  // === SCULPTED GAUNT HUMANOID HEAD (underneath the draped cloth shroud) ===
  // Cranium (pale ash-grey emaciated skull)
  const craniumGeo = new THREE.SphereGeometry(0.155, 12, 10);
  craniumGeo.scale(0.88, 1.05, 1.06);
  addMesh(headPivot, craniumGeo, skinMat, [0, 0.03, 0.0]);

  // Prominent gaunt brow ridge overhanging sunken sockets
  const browGeo = new THREE.BoxGeometry(0.2, 0.045, 0.09);
  addMesh(headPivot, browGeo, skinMat, [0, 0.055, 0.125], [0.14, 0, 0]);

  // Gaunt sunken cheekbones & narrow nose bridge
  addMesh(headPivot, new THREE.BoxGeometry(0.036, 0.068, 0.055), skinMat, [0, 0.005, 0.148], [-0.15, 0, 0]);
  addMesh(headPivot, new THREE.SphereGeometry(0.048, 7, 6), skinMat, [-0.075, -0.015, 0.112]);
  addMesh(headPivot, new THREE.SphereGeometry(0.048, 7, 6), skinMat, [0.075, -0.015, 0.112]);

  // Sunken dark eye sockets with faint eerie pale irises deep inside
  addMesh(headPivot, new THREE.SphereGeometry(0.032, 7, 6), faceShadowMat, [-0.052, 0.025, 0.132], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.032, 7, 6), faceShadowMat, [0.052, 0.025, 0.132], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.013, 6, 5), paleEyeMat, [-0.052, 0.024, 0.158], undefined, false);
  addMesh(headPivot, new THREE.SphereGeometry(0.013, 6, 5), paleEyeMat, [0.052, 0.024, 0.158], undefined, false);

  // Emaciated elongated lower jaw & sunken hollow mouth
  const jawGeo = new THREE.CylinderGeometry(0.088, 0.052, 0.145, 8);
  jawGeo.scale(0.92, 1.0, 1.08);
  addMesh(headPivot, jawGeo, skinMat, [0, -0.095, 0.058], [0.12, 0, 0]);
  addMesh(headPivot, new THREE.BoxGeometry(0.078, 0.032, 0.042), faceShadowMat, [0, -0.082, 0.128], undefined, false);

  // === CONTINUOUS DRAPED CLOTH / MOSS SHROUD RESTING OVER TOP OF THE HEAD ===
  const createDrapedShroudHoodGeo = (): THREE.BufferGeometry => {
    const radialSegs = 22;
    const rings = 9;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let r = 0; r <= rings; r++) {
      const u = r / rings; // 0 = crown top, 1 = lower draped rim over brow / cheeks / shoulders / back
      const domeHoriz = Math.sin(u * Math.PI * 0.5);
      const domeDrop = 1 - Math.cos(u * Math.PI * 0.5);

      for (let s = 0; s <= radialSegs; s++) {
        const theta = (s / radialSegs) * Math.PI * 2; // 0 = front (+Z), PI = back (-Z)
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const frontFactor = Math.max(0, cosT);
        const backFactor = Math.max(0, -cosT);
        const sideFactor = Math.abs(sinT);

        // Organic cloth folds along the hanging shroud
        const pleat = (Math.sin(theta * 7 + u * 1.2) * 0.012 + Math.cos(theta * 4) * 0.008) * u;

        // Radius hugs head cleanly at top, then flares gently over shoulders & back while overhanging brow in front
        const flareX = 0.168 * domeHoriz + sideFactor * 0.155 * Math.pow(u, 1.75) + pleat;
        const flareZFront = 0.188 * domeHoriz + frontFactor * 0.035 * Math.pow(u, 1.4) + pleat;
        const flareZBack = 0.185 * domeHoriz + backFactor * 0.145 * Math.pow(u, 1.65) + pleat;
        const rz = cosT >= 0 ? flareZFront : flareZBack;

        // Front edge stops at brow height so the gaunt head/face is visible beneath; sides & back cascade lower
        const maxDrop = 0.165 * frontFactor + 0.38 * sideFactor * (1 - frontFactor * 0.45) + 0.48 * backFactor;
        const y = 0.215 - domeDrop * maxDrop;

        const x = sinT * flareX;
        const z = cosT * rz - backFactor * 0.04 * u;

        positions.push(x, y, z);
        uvs.push((s / radialSegs) * 2.0, u * 0.65);
      }
    }

    const rowStride = radialSegs + 1;
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = r * rowStride + s;
        const b = a + 1;
        const c = (r + 1) * rowStride + s;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  addMesh(headPivot, createDrapedShroudHoodGeo(), shroudHoodMat, [0, 0, 0], undefined, true);

  // Helper to build a curved tapered cloth/hair panel anchored cleanly at y = 0, pre-oriented by yawY
  // so every animated pivot keeps clean (0,0,0) creature axes with zero Euler gimbal twisting!
  const createDrapeStripGeo = (
    widthTop: number,
    widthBot: number,
    length: number,
    curveOut: number,
    yawY: number
  ): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(1, length, 3, 6);
    const pos = geo.attributes.position;
    const cosY = Math.cos(yawY);
    const sinY = Math.sin(yawY);
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i);
      const frac = 0.5 - ly / length; // 0 at top edge, 1 at tattered bottom edge
      const w = THREE.MathUtils.lerp(widthTop, widthBot, frac);
      const px = lx * w;
      const py = -frac * length;
      // Gentle outward drape bow + slight concave wrap around the body
      const pz = Math.sin(frac * Math.PI * 0.85) * curveOut - (lx * lx) * 0.08;
      // Pre-rotate into creature local axes around Y
      pos.setX(i, px * cosY + pz * sinY);
      pos.setY(i, py);
      pos.setZ(i, -px * sinY + pz * cosY);
    }
    geo.computeVertexNormals();
    return geo;
  };

  // Front face-framing tattered locks anchored smoothly along the temple/brow rim of the hood
  // (frames the gaunt sculpted face while leaving the brow, sunken eyes, and jaw readable underneath)
  const hairFrontPivots: THREE.Group[] = [];
  const frontSpecs: { x: number; y: number; z: number; yawY: number; wt: number; wb: number; len: number }[] = [
    { x: -0.155, y: 0.02, z: 0.145, yawY: -0.58, wt: 0.16, wb: 0.12, len: 0.96 },
    { x: 0.155, y: 0.02, z: 0.145, yawY: 0.58, wt: 0.16, wb: 0.12, len: 0.98 },
    { x: -0.095, y: 0.06, z: 0.185, yawY: -0.26, wt: 0.11, wb: 0.075, len: 0.62 },
    { x: 0.095, y: 0.06, z: 0.185, yawY: 0.26, wt: 0.11, wb: 0.075, len: 0.64 },
  ];
  for (const s of frontSpecs) {
    const p = new THREE.Group();
    p.position.set(s.x, s.y, s.z);
    headPivot.add(p);
    addMesh(p, createDrapeStripGeo(s.wt, s.wb, s.len, 0.045, s.yawY), hairMantleMat, undefined, undefined, false);
    hairFrontPivots.push(p);
  }

  // Long side shoulder drapes anchored flush to the hood's lateral shoulder rim
  const hairSidePivots: THREE.Group[] = [];
  const sideSpecs: { x: number; y: number; z: number; yawY: number; wt: number; wb: number; len: number }[] = [
    { x: -0.27, y: -0.11, z: 0.03, yawY: -Math.PI * 0.52, wt: 0.28, wb: 0.24, len: 1.32 },
    { x: 0.27, y: -0.11, z: 0.03, yawY: Math.PI * 0.52, wt: 0.28, wb: 0.24, len: 1.32 },
    { x: -0.26, y: -0.15, z: -0.1, yawY: -Math.PI * 0.72, wt: 0.3, wb: 0.28, len: 1.42 },
    { x: 0.26, y: -0.15, z: -0.1, yawY: Math.PI * 0.72, wt: 0.3, wb: 0.28, len: 1.42 },
  ];
  for (const s of sideSpecs) {
    const p = new THREE.Group();
    p.position.set(s.x, s.y, s.z);
    headPivot.add(p);
    addMesh(p, createDrapeStripGeo(s.wt, s.wb, s.len, 0.065, s.yawY), hairMantleMat, undefined, undefined, false);
    hairSidePivots.push(p);
  }

  // Wide ragged back cloth mantle continuing seamlessly from the hood's rear rim down almost to the ground
  const hairBackPivots: THREE.Group[] = [];
  const backSpecs: { x: number; y: number; z: number; yawY: number; wt: number; wb: number; len: number }[] = [
    { x: 0, y: 0.56, z: -0.16, yawY: Math.PI, wt: 0.44, wb: 0.52, len: 1.42 },
    { x: -0.2, y: 0.55, z: -0.12, yawY: Math.PI + 0.36, wt: 0.34, wb: 0.38, len: 1.38 },
    { x: 0.2, y: 0.55, z: -0.12, yawY: Math.PI - 0.36, wt: 0.34, wb: 0.38, len: 1.38 },
  ];
  for (const s of backSpecs) {
    const p = new THREE.Group();
    p.position.set(s.x, s.y, s.z);
    torsoPivot.add(p);
    addMesh(p, createDrapeStripGeo(s.wt, s.wb, s.len, 0.08, s.yawY), hairMantleMat, undefined, undefined, false);
    hairBackPivots.push(p);
  }

  // Elongated gaunt arms wrapped in soiled bandages with long mud-stained claws
  const bandageTails: THREE.Mesh[] = [];
  const buildArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group; clawPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.31, 0.56, 0.08);
    torsoPivot.add(armPivot);

    // Narrow bony shoulder joint
    addMesh(armPivot, new THREE.SphereGeometry(0.085, 8, 7), bandageMat, [0, 0, 0]);
    // Elongated thin upper arm with soiled bandage wraps
    addMesh(armPivot, new THREE.CylinderGeometry(0.068, 0.056, 0.52, 8), bandageMat, [0, -0.26, 0]);

    // Loose dangling tattered bandage ribbon at elbow
    const tail = addMesh(
      armPivot,
      new THREE.PlaneGeometry(0.08, 0.34),
      hairMantleMat,
      [side * 0.05, -0.5, -0.04],
      [0.12, side * 0.4, side * 0.1],
      false
    );
    bandageTails.push(tail);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.52, 0);
    armPivot.add(elbowPivot);

    addMesh(elbowPivot, new THREE.SphereGeometry(0.058, 7, 6), skinMat, [0, 0, 0]);
    // Long gaunt forearm wrapped in frayed bandages transitioning to muddy wrist
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.056, 0.044, 0.48, 8), bandageMat, [0, -0.22, 0.03], [-0.12, 0, 0]);
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.048, 0.042, 0.14, 7), mudHandMat, [0, -0.44, 0.06], [-0.14, 0, 0]);

    // Hand & long mud-caked curved claws
    const clawPivot = new THREE.Group();
    clawPivot.position.set(0, -0.5, 0.07);
    elbowPivot.add(clawPivot);

    addMesh(clawPivot, new THREE.BoxGeometry(0.09, 0.13, 0.06), mudHandMat, [0, -0.06, 0.01]);

    // 4 long filthy curved claws splayed menacingly
    for (let c = 0; c < 4; c++) {
      const spreadX = (c - 1.5) * 0.032;
      const clawLen = c === 1 || c === 2 ? 0.28 : 0.23;
      const clawBase = new THREE.Group();
      clawBase.position.set(spreadX, -0.11, 0.025);
      clawBase.rotation.set(0.32, 0, spreadX * 1.4);
      clawPivot.add(clawBase);

      addMesh(clawBase, new THREE.ConeGeometry(0.014, clawLen, 5), mudClawMat, [0, -clawLen * 0.5, 0.02], [Math.PI + 0.18, 0, 0]);
    }
    // Opposable thumb claw
    addMesh(
      clawPivot,
      new THREE.ConeGeometry(0.014, 0.17, 5),
      mudClawMat,
      [-side * 0.055, -0.09, 0.045],
      [Math.PI + 0.3, 0, -side * 0.55]
    );

    return { armPivot, elbowPivot, clawPivot };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Weapon pivot (compatibility handle on right hand) + mud glob held during mud-scoop telegraph
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.12, 0.08);
  rightArm.clawPivot.add(weaponPivot);

  const mudGlobMesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.16, 1),
    new THREE.MeshStandardMaterial({
      color: 0x3b2818,
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  mudGlobMesh.visible = false;
  weaponPivot.add(mudGlobMesh);

  // Long thin gaunt legs with tattered bandage wraps and muddy bare clawed feet
  const buildLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.15, -0.04, 0);
    bodyPivot.add(legPivot);

    addMesh(legPivot, new THREE.CylinderGeometry(0.072, 0.056, 0.48, 7), skinMat, [0, -0.24, 0]);
    addMesh(legPivot, new THREE.CylinderGeometry(0.066, 0.058, 0.24, 7), bandageMat, [0, -0.32, 0]);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.48, 0);
    legPivot.add(kneePivot);

    addMesh(kneePivot, new THREE.SphereGeometry(0.052, 6, 6), skinMat, [0, 0, 0]);
    addMesh(kneePivot, new THREE.CylinderGeometry(0.052, 0.04, 0.46, 7), bandageMat, [0, -0.23, 0]);
    // Mud-caked bare foot with 3 long toes
    addMesh(kneePivot, new THREE.BoxGeometry(0.11, 0.06, 0.22), mudHandMat, [0, -0.44, 0.06]);
    for (let t = -1; t <= 1; t++) {
      addMesh(
        kneePivot,
        new THREE.ConeGeometry(0.015, 0.11, 5),
        mudClawMat,
        [t * 0.036, -0.45, 0.19],
        [Math.PI * 0.54, 0, 0],
        false
      );
    }

    return { legPivot, kneePivot };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Subtle translucent claw slash arcs for the 3-hit feral swipe combo (no PointLight!)
  const slashArcGeo = new THREE.RingGeometry(0.62, 1.28, 16, 1, -Math.PI * 0.34, Math.PI * 0.68);
  const slashArcMatL = new THREE.MeshBasicMaterial({
    color: 0xd6d3c8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashArcL = new THREE.Mesh(slashArcGeo, slashArcMatL);
  slashArcL.position.set(0, 0.42, 0.56);
  slashArcL.rotation.set(Math.PI * 0.45, 0.12, -0.35);
  slashArcL.visible = false;
  bodyPivot.add(slashArcL);

  const slashArcMatR = new THREE.MeshBasicMaterial({
    color: 0xd6d3c8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashArcR = new THREE.Mesh(slashArcGeo, slashArcMatR);
  slashArcR.position.set(0, 0.42, 0.56);
  slashArcR.rotation.set(Math.PI * 0.45, -0.12, 0.35);
  slashArcR.visible = false;
  bodyPivot.add(slashArcR);

  // Burrow dirt-mound group (hidden normally; visible & bubbling at emerge spot before bursting out)
  const burrowMoundGroup = new THREE.Group();
  burrowMoundGroup.visible = false;
  root.add(burrowMoundGroup);

  const mainMoundGeo = new THREE.ConeGeometry(0.95, 0.52, 9);
  const mainMound = new THREE.Mesh(mainMoundGeo, moundDirtMat);
  mainMound.position.y = 0.24;
  mainMound.scale.set(1.05, 0.82, 1.0);
  mainMound.receiveShadow = true;
  burrowMoundGroup.add(mainMound);

  const burrowClods: THREE.Mesh[] = [];
  const clodGeo = new THREE.DodecahedronGeometry(0.22, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const rad = 0.55 + (i % 2) * 0.2;
    const clod = new THREE.Mesh(clodGeo, i % 3 === 0 ? moundMossMat : moundDirtMat);
    clod.position.set(Math.cos(a) * rad, 0.12 + (i % 2) * 0.06, Math.sin(a) * rad);
    clod.rotation.set(i * 0.9, i * 1.3, 0.4);
    clod.scale.set(1.0, 0.65, 0.9);
    burrowMoundGroup.add(clod);
    burrowClods.push(clod);
  }

  root.scale.setScalar(baseScale);

  const swampStalkerRig: SwampStalkerRigHandles = {
    torsoPivot,
    hairFrontPivots,
    hairSidePivots,
    hairBackPivots,
    bandageTails,
    clawLPivot: leftArm.clawPivot,
    clawRPivot: rightArm.clawPivot,
    mudGlobMesh,
    burrowMoundGroup,
    burrowClods,
    slashArcL,
    slashArcR,
    slashArcMatL,
    slashArcMatR,
  };

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    armLPivot: leftArm.armPivot,
    armRPivot: rightArm.armPivot,
    elbowLPivot: leftArm.elbowPivot,
    elbowRPivot: rightArm.elbowPivot,
    legLPivot: leftLeg.legPivot,
    legRPivot: rightLeg.legPivot,
    kneeLPivot: leftLeg.kneePivot,
    kneeRPivot: rightLeg.kneePivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    swampStalkerRig,
  };
}
