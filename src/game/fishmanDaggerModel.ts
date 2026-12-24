import * as THREE from 'three';
import type { RigHandles } from './models';

export interface FishmanDaggerRigHandles {
  torsoPivot: THREE.Group;
  finPivots: THREE.Group[];
  netPivots: THREE.Group[];
  daggerLGroup: THREE.Group;
  daggerRGroup: THREE.Group;
  glintMeshL: THREE.Mesh;
  glintMeshR: THREE.Mesh;
  glintMatL: THREE.MeshBasicMaterial;
  glintMatR: THREE.MeshBasicMaterial;
}

interface SharedFishmanTextures {
  scaleMap: THREE.CanvasTexture;
  scaleBump: THREE.CanvasTexture;
  finMap: THREE.CanvasTexture;
  finAlpha: THREE.CanvasTexture;
  netMap: THREE.CanvasTexture;
  netAlpha: THREE.CanvasTexture;
  daggerBladeMap: THREE.CanvasTexture;
}

let cachedFishmanTextures: SharedFishmanTextures | null = null;
let cachedThrownDaggerBladeGeo: THREE.ExtrudeGeometry | null = null;

function hash2(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getSharedFishmanTextures(): SharedFishmanTextures {
  if (cachedFishmanTextures) return cachedFishmanTextures;

  // 1. Wet dark blue-grey & abyssal sea-green fish-scale skin (albedo + bump)
  const scCanvas = document.createElement('canvas');
  scCanvas.width = 256;
  scCanvas.height = 256;
  const scCtx = scCanvas.getContext('2d')!;

  const scBumpCanvas = document.createElement('canvas');
  scBumpCanvas.width = 256;
  scBumpCanvas.height = 256;
  const scBumpCtx = scBumpCanvas.getContext('2d')!;

  const grad = scCtx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#22363e');
  grad.addColorStop(0.5, '#2b454c');
  grad.addColorStop(1, '#1c2f36');
  scCtx.fillStyle = grad;
  scCtx.fillRect(0, 0, 256, 256);

  scBumpCtx.fillStyle = '#585858';
  scBumpCtx.fillRect(0, 0, 256, 256);

  // Overlapping imbricated fish scales
  const rows = 18;
  const cols = 16;
  const cellW = 256 / cols;
  const cellH = 256 / rows;
  for (let r = -1; r <= rows; r++) {
    const offsetX = r % 2 === 0 ? 0 : cellW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const cx = c * cellW + offsetX;
      const cy = r * cellH;
      const seed = r * 31 + c * 17;
      const tone = hash2(seed);
      const rad = cellW * 0.56;

      // Scale interior fill (wet sea-slate to abyssal teal)
      const g = scCtx.createRadialGradient(cx, cy - rad * 0.15, rad * 0.1, cx, cy, rad);
      if (tone > 0.65) {
        g.addColorStop(0, '#496e72');
        g.addColorStop(0.65, '#2b474d');
        g.addColorStop(1, '#142228');
      } else if (tone > 0.3) {
        g.addColorStop(0, '#3a5760');
        g.addColorStop(0.65, '#233a42');
        g.addColorStop(1, '#111d24');
      } else {
        g.addColorStop(0, '#2f4c49');
        g.addColorStop(0.65, '#1d3434');
        g.addColorStop(1, '#0e1b1d');
      }
      scCtx.fillStyle = g;
      scCtx.beginPath();
      scCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      scCtx.fill();

      // Subtle glossy wet rim along lower scale edge
      scCtx.strokeStyle = 'rgba(135, 195, 200, 0.18)';
      scCtx.lineWidth = 1;
      scCtx.beginPath();
      scCtx.arc(cx, cy, rad * 0.88, 0.25 * Math.PI, 0.75 * Math.PI);
      scCtx.stroke();

      // Bump height per scale
      const bg = scBumpCtx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      bg.addColorStop(0, '#dcdcdc');
      bg.addColorStop(0.72, '#9a9a9a');
      bg.addColorStop(1, '#262626');
      scBumpCtx.fillStyle = bg;
      scBumpCtx.beginPath();
      scBumpCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      scBumpCtx.fill();
    }
  }

  // Mottled briny streaks
  for (let i = 0; i < 65; i++) {
    scCtx.fillStyle = hash2(i + 200) > 0.5 ? 'rgba(20, 48, 44, 0.24)' : 'rgba(110, 148, 152, 0.12)';
    scCtx.beginPath();
    scCtx.ellipse(
      hash2(i * 3.1) * 256,
      hash2(i * 5.7) * 256,
      8 + hash2(i * 2.3) * 18,
      4 + hash2(i * 7.1) * 9,
      hash2(i * 1.9) * Math.PI,
      0,
      Math.PI * 2
    );
    scCtx.fill();
  }

  const scaleMap = new THREE.CanvasTexture(scCanvas);
  scaleMap.colorSpace = THREE.SRGBColorSpace;
  scaleMap.wrapS = THREE.RepeatWrapping;
  scaleMap.wrapT = THREE.RepeatWrapping;
  scaleMap.repeat.set(2, 2);

  const scaleBump = new THREE.CanvasTexture(scBumpCanvas);
  scaleBump.wrapS = THREE.RepeatWrapping;
  scaleBump.wrapT = THREE.RepeatWrapping;
  scaleBump.repeat.set(2, 2);

  // 2. Jagged tattered dorsal fin membrane (color + ragged alpha)
  const finCanvas = document.createElement('canvas');
  finCanvas.width = 256;
  finCanvas.height = 256;
  const finCtx = finCanvas.getContext('2d')!;

  const finAlphaCanvas = document.createElement('canvas');
  finAlphaCanvas.width = 256;
  finAlphaCanvas.height = 256;
  const finAlphaCtx = finAlphaCanvas.getContext('2d')!;

  const fGrad = finCtx.createLinearGradient(0, 0, 256, 256);
  fGrad.addColorStop(0, '#1e3338');
  fGrad.addColorStop(0.55, '#2b4744');
  fGrad.addColorStop(1, '#121f22');
  finCtx.fillStyle = fGrad;
  finCtx.fillRect(0, 0, 256, 256);

  // Dark spine ribs & webbing streaks radiating from left edge (x=0) to ragged right tip (x=256)
  for (let ray = 0; ray < 9; ray++) {
    const ry = 18 + ray * 27;
    finCtx.strokeStyle = 'rgba(130, 168, 162, 0.34)';
    finCtx.lineWidth = 3.2;
    finCtx.beginPath();
    finCtx.moveTo(0, ry);
    finCtx.quadraticCurveTo(128, ry + (hash2(ray * 7) - 0.5) * 26, 252, ry + (hash2(ray * 13) - 0.5) * 44);
    finCtx.stroke();
  }

  // Ragged shredded fin alpha mask (solid along spine at x=0, spiky serrated tears toward x=256)
  finAlphaCtx.fillStyle = '#000000';
  finAlphaCtx.fillRect(0, 0, 256, 256);
  finAlphaCtx.fillStyle = '#ffffff';
  finAlphaCtx.beginPath();
  finAlphaCtx.moveTo(0, 8);
  const notches = 22;
  for (let i = 0; i <= notches; i++) {
    const y = 8 + (i / notches) * 240;
    const isSpike = i % 2 === 0;
    const reach = isSpike ? 195 + hash2(i * 11.3) * 58 : 88 + hash2(i * 19.7) * 65;
    finAlphaCtx.lineTo(reach, y);
  }
  finAlphaCtx.lineTo(0, 248);
  finAlphaCtx.closePath();
  finAlphaCtx.fill();

  // Small battle-torn holes in the fin membrane
  finAlphaCtx.fillStyle = '#000000';
  for (let h = 0; h < 10; h++) {
    finAlphaCtx.beginPath();
    finAlphaCtx.ellipse(
      70 + hash2(h * 13.7) * 115,
      28 + hash2(h * 29.1) * 200,
      5 + hash2(h * 5.3) * 12,
      2.5 + hash2(h * 8.9) * 5,
      hash2(h * 3.7) * 0.8 - 0.4,
      0,
      Math.PI * 2
    );
    finAlphaCtx.fill();
  }

  const finMap = new THREE.CanvasTexture(finCanvas);
  finMap.colorSpace = THREE.SRGBColorSpace;
  const finAlpha = new THREE.CanvasTexture(finAlphaCanvas);

  // 3. Torn brine-soaked diamond fishing net texture (color + alpha)
  const netCanvas = document.createElement('canvas');
  netCanvas.width = 256;
  netCanvas.height = 256;
  const netCtx = netCanvas.getContext('2d')!;

  const netAlphaCanvas = document.createElement('canvas');
  netAlphaCanvas.width = 256;
  netAlphaCanvas.height = 256;
  const netAlphaCtx = netAlphaCanvas.getContext('2d')!;

  netCtx.fillStyle = '#3a3d31';
  netCtx.fillRect(0, 0, 256, 256);

  netAlphaCtx.fillStyle = '#000000';
  netAlphaCtx.fillRect(0, 0, 256, 256);

  // Thick top waist hem
  netCtx.fillStyle = '#2d3129';
  netCtx.fillRect(0, 0, 256, 26);
  netAlphaCtx.fillStyle = '#ffffff';
  netAlphaCtx.fillRect(0, 0, 256, 24);

  // Diamond knotted twine grid
  const step = 22;
  for (let offset = -256; offset <= 512; offset += step) {
    netCtx.strokeStyle = hash2(offset * 0.17) > 0.45 ? '#5b5e4c' : '#3d4539';
    netCtx.lineWidth = 4.2;
    netCtx.beginPath();
    netCtx.moveTo(offset, 0);
    netCtx.lineTo(offset + 256, 256);
    netCtx.stroke();

    netCtx.beginPath();
    netCtx.moveTo(offset, 0);
    netCtx.lineTo(offset - 256, 256);
    netCtx.stroke();

    netAlphaCtx.strokeStyle = '#ffffff';
    netAlphaCtx.lineWidth = 4.6;
    netAlphaCtx.beginPath();
    netAlphaCtx.moveTo(offset, 0);
    netAlphaCtx.lineTo(offset + 256, 256);
    netAlphaCtx.stroke();

    netAlphaCtx.beginPath();
    netAlphaCtx.moveTo(offset, 0);
    netAlphaCtx.lineTo(offset - 256, 256);
    netAlphaCtx.stroke();
  }

  // Ragged bottom edge cut-outs so the net hangs in torn strips
  netAlphaCtx.fillStyle = '#000000';
  for (let x = 0; x < 256; x += 6) {
    const tearH = 148 + Math.sin(x * 0.085) * 42 + hash2(x * 1.9) * 48;
    netAlphaCtx.fillRect(x, tearH, 7, 256 - tearH);
  }
  // Tangled kelp/algae knots on the net
  for (let k = 0; k < 18; k++) {
    const kx = 14 + hash2(k * 9.1) * 228;
    const ky = 28 + hash2(k * 14.3) * 145;
    netCtx.fillStyle = '#294235';
    netCtx.beginPath();
    netCtx.arc(kx, ky, 5 + hash2(k * 4.2) * 5, 0, Math.PI * 2);
    netCtx.fill();
  }

  const netMap = new THREE.CanvasTexture(netCanvas);
  netMap.colorSpace = THREE.SRGBColorSpace;
  const netAlpha = new THREE.CanvasTexture(netAlphaCanvas);

  // 4. Rusted curved fisherman dagger blade texture
  const dagCanvas = document.createElement('canvas');
  dagCanvas.width = 128;
  dagCanvas.height = 128;
  const dagCtx = dagCanvas.getContext('2d')!;
  const dGrad = dagCtx.createLinearGradient(0, 0, 128, 128);
  dGrad.addColorStop(0, '#5a6168');
  dGrad.addColorStop(0.5, '#7e868d');
  dGrad.addColorStop(1, '#b6bec4');
  dagCtx.fillStyle = dGrad;
  dagCtx.fillRect(0, 0, 128, 128);
  // Salt-water rust blotches
  for (let i = 0; i < 36; i++) {
    dagCtx.fillStyle = hash2(i * 4.7) > 0.5 ? 'rgba(118, 56, 28, 0.55)' : 'rgba(72, 34, 18, 0.45)';
    dagCtx.beginPath();
    dagCtx.ellipse(
      hash2(i * 8.3) * 110,
      hash2(i * 5.9) * 128,
      5 + hash2(i * 2.1) * 14,
      3 + hash2(i * 3.7) * 9,
      hash2(i * 1.4) * Math.PI,
      0,
      Math.PI * 2
    );
    dagCtx.fill();
  }
  const daggerBladeMap = new THREE.CanvasTexture(dagCanvas);
  daggerBladeMap.colorSpace = THREE.SRGBColorSpace;

  cachedFishmanTextures = {
    scaleMap,
    scaleBump,
    finMap,
    finAlpha,
    netMap,
    netAlpha,
    daggerBladeMap,
  };
  return cachedFishmanTextures;
}

function getFishmanDaggerBladeGeometry(): THREE.ExtrudeGeometry {
  if (cachedThrownDaggerBladeGeo) return cachedThrownDaggerBladeGeo;
  // Curved fisherman gutting/fillet dagger blade pointing forward along +Z (after rotation)
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.025);
  shape.quadraticCurveTo(0.036, 0.14, 0.012, 0.34); // Curved cutting edge
  shape.lineTo(-0.022, 0.40); // Hooked sharp needle point
  shape.quadraticCurveTo(-0.028, 0.19, -0.024, -0.025); // Thick spine back
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geo.translate(0, 0, -0.006);
  // Orient so blade extends along +Z, curved edge faces downward (-Y)
  geo.rotateX(Math.PI * 0.5);
  geo.rotateZ(Math.PI * 0.5);
  cachedThrownDaggerBladeGeo = geo;
  return geo;
}

function buildCurvedFishermanDagger(
  bladeMat: THREE.Material,
  hiltMat: THREE.Material,
  metalGuardMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  // Twine-wrapped bone/driftwood hilt
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.021, 0.16, 7), hiltMat);
  hilt.rotation.x = Math.PI * 0.5;
  hilt.position.set(0, 0, -0.07);
  hilt.castShadow = true;
  g.add(hilt);

  // Rusted iron bolster guard
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.075, 0.022), metalGuardMat);
  guard.position.set(0, 0.006, 0.01);
  g.add(guard);

  // Curved rusted blade
  const blade = new THREE.Mesh(getFishmanDaggerBladeGeometry(), bladeMat);
  blade.position.set(0, 0, 0.02);
  blade.castShadow = true;
  g.add(blade);
  return g;
}

/**
 * Reusable 3D curved rusted fisherman dagger projectile mesh for thrown single & 3-fan attacks.
 */
export function createThrownFishmanDaggerMesh(): THREE.Group {
  const tex = getSharedFishmanTextures();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8de,
    map: tex.daggerBladeMap,
    emissive: 0x3b4e54,
    emissiveIntensity: 0.35,
    roughness: 0.42,
    metalness: 0.72,
  });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x453425,
    roughness: 0.9,
    metalness: 0.06,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x5c4738,
    roughness: 0.6,
    metalness: 0.65,
  });

  const root = new THREE.Group();
  const dagger = buildCurvedFishermanDagger(bladeMat, hiltMat, guardMat);
  dagger.scale.setScalar(1.48);
  root.add(dagger);
  return root;
}

function createRaggedFinPanelGeo(width: number, length: number, archCurve: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(length, width, 5, 3);
  // Shift so x=0 is attached along the spine and x=+length sweeps backward/upward
  geo.translate(length * 0.5, 0, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const frac = x / Math.max(0.01, length);
    // Arch outward and flutter slightly on Z
    const waveZ = Math.sin(frac * Math.PI * 1.4 + y * 5) * 0.025 * frac;
    const sweepY = y + frac * frac * archCurve;
    pos.setY(i, sweepY);
    pos.setZ(i, waveZ);
  }
  geo.computeVertexNormals();
  // Rotate so x -> -Z (sweeping backward behind the hunched back!)
  geo.rotateY(Math.PI * 0.5);
  return geo;
}

function createHangingNetGeo(width: number, height: number, curveOut: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 3, 4);
  geo.translate(0, -height * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const vFrac = Math.min(1, Math.max(0, -y / Math.max(0.01, height)));
    const flare = 1 + vFrac * 0.25;
    pos.setX(i, x * flare);
    pos.setZ(i, pos.getZ(i) + curveOut * Math.sin(vFrac * Math.PI * 0.75) + Math.cos((x / Math.max(0.05, width)) * Math.PI) * 0.025);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Pescador-Peixe das Adagas (Vila da Península Sul):
 * Original articulated fish-humanoid skirmisher inspired by the hunched, long-armed, spiky-backed silhouette
 * of the reference image — featuring wet scaly blue-grey/abyssal-green skin, bulging pale fish eyes, gill slits,
 * encrusted shoulder barnacles, ragged jagged dorsal fins, webbed feet, torn fishing nets, and dual curved daggers.
 * Zero dynamic PointLights.
 */
export function createFishmanDaggerModel(isElite = false): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.18 : 1.04;
  const tex = getSharedFishmanTextures();

  // Wet glistening fish-scale skin (low roughness for authentic damp aquatic sheen!)
  const fishSkinMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x6f949a : 0x86aeb4,
    map: tex.scaleMap,
    bumpMap: tex.scaleBump,
    bumpScale: 0.032,
    roughness: 0.34,
    metalness: 0.14,
  });

  const bellySkinMat = new THREE.MeshStandardMaterial({
    color: 0x5c7575,
    map: tex.scaleMap,
    roughness: 0.42,
    metalness: 0.08,
  });

  const gillMat = new THREE.MeshStandardMaterial({
    color: 0x3b1d22,
    roughness: 0.45,
    metalness: 0.06,
  });

  const barnacleMat = new THREE.MeshStandardMaterial({
    color: 0xa7a598,
    roughness: 0.88,
    metalness: 0.02,
  });

  const fishEyeMat = new THREE.MeshStandardMaterial({
    color: 0xd9e0c8,
    emissive: 0x6e8562,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.05,
  });

  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x090c0e,
    roughness: 0.25,
  });

  const finMembraneMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x456968 : 0x557e7b,
    map: tex.finMap,
    alphaMap: tex.finAlpha,
    alphaTest: 0.38,
    roughness: 0.42,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const finSpineMat = new THREE.MeshStandardMaterial({
    color: 0x1c2c30,
    roughness: 0.48,
    metalness: 0.14,
  });

  const wetClothMat = new THREE.MeshStandardMaterial({
    color: 0x1e2528,
    roughness: 0.82,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const fishingNetMat = new THREE.MeshStandardMaterial({
    color: 0x8a917c,
    map: tex.netMap,
    alphaMap: tex.netAlpha,
    alphaTest: 0.35,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const daggerBladeMat = new THREE.MeshStandardMaterial({
    color: 0xd2d8de,
    map: tex.daggerBladeMap,
    roughness: 0.4,
    metalness: 0.72,
  });

  const daggerHiltMat = new THREE.MeshStandardMaterial({
    color: 0x473524,
    roughness: 0.88,
    metalness: 0.05,
  });

  const daggerGuardMat = new THREE.MeshStandardMaterial({
    color: 0x5e4938,
    roughness: 0.58,
    metalness: 0.62,
  });

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: [number, number, number],
    rot?: [number, number, number],
    trackHit = true
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (trackHit) hitMeshes.push(m);
    return m;
  };

  // Contact shadow disc grounded under feet
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.56, 18),
    new THREE.MeshBasicMaterial({
      color: 0x060a0c,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Pelvis / body pivot at y = 0.88 so crouched webbed feet touch y = 0 cleanly
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.88, 0);
  root.add(bodyPivot);

  // Wiry pelvis & soaked tattered fisherman breeches/loincloth
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.145, 0.16, 0.22, 9), wetClothMat, [0, 0.02, 0]);
  addMesh(bodyPivot, new THREE.TorusGeometry(0.155, 0.024, 6, 12), daggerHiltMat, [0, 0.11, 0], [Math.PI * 0.5, 0, 0], false);

  // Soaked tattered fisherman loincloth flaps
  const clothFront = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.26, 0.34, 2, 2),
    wetClothMat,
    [0, -0.18, 0.145],
    [0.12, 0, 0],
    false
  );
  clothFront.castShadow = false;
  const clothBack = addMesh(
    bodyPivot,
    new THREE.PlaneGeometry(0.28, 0.38, 2, 2),
    wetClothMat,
    [0, -0.2, -0.15],
    [-0.14, Math.PI, 0],
    false
  );
  clothBack.castShadow = false;

  // Torn fishing net strips hanging around waist & back (articulated to swing with hops!)
  const netPivots: THREE.Group[] = [];
  const netSpecs: Array<{ x: number; y: number; z: number; yaw: number; w: number; h: number }> = [
    { x: 0, y: 0.09, z: -0.16, yaw: Math.PI, w: 0.44, h: 0.64 },
    { x: -0.17, y: 0.08, z: -0.06, yaw: -Math.PI * 0.62, w: 0.32, h: 0.52 },
    { x: 0.17, y: 0.08, z: -0.06, yaw: Math.PI * 0.62, w: 0.32, h: 0.52 },
  ];
  for (const ns of netSpecs) {
    const np = new THREE.Group();
    np.position.set(ns.x, ns.y, ns.z);
    np.rotation.y = ns.yaw;
    bodyPivot.add(np);
    const nm = addMesh(np, createHangingNetGeo(ns.w, ns.h, 0.055), fishingNetMat, undefined, undefined, false);
    nm.castShadow = false;
    netPivots.push(np);
  }

  // === HUNCHED TORSO PIVOT (distinctive bowed forward spine like the reference silhouette!) ===
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.1, 0);
  bodyPivot.add(torsoPivot);

  // Gaunt sunken abdomen curving forward into hunched ribcage
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.115, 0.13, 0.28, 8), bellySkinMat, [0, 0.12, 0.02], [0.22, 0, 0]);
  const chestGeo = new THREE.CylinderGeometry(0.19, 0.125, 0.44, 10);
  chestGeo.scale(1.06, 1.0, 0.92);
  addMesh(torsoPivot, chestGeo, fishSkinMat, [0, 0.40, 0.13], [0.56, 0, 0]);

  // Sculpted hunched upper-back spine ridge
  const humpGeo = new THREE.SphereGeometry(0.185, 10, 8);
  humpGeo.scale(1.04, 0.88, 1.15);
  addMesh(torsoPivot, humpGeo, fishSkinMat, [0, 0.56, 0.08]);

  // Prominent gill slits sculpted along both flanks of upper ribcage
  for (const side of [-1, 1] as const) {
    for (let g = 0; g < 3; g++) {
      addMesh(
        torsoPivot,
        new THREE.BoxGeometry(0.016, 0.075, 0.014),
        gillMat,
        [side * 0.175, 0.39 + g * 0.048, 0.17 - g * 0.015],
        [0.42, side * 0.25, side * 0.16],
        false
      );
    }
  }

  // Crusty pale barnacle clusters encrusted on shoulders & hunched back (high roughness contrast!)
  const barnacleSpots: Array<[number, number, number, number]> = [
    [-0.19, 0.62, 0.09, 0.032],
    [-0.14, 0.66, 0.04, 0.024],
    [-0.22, 0.58, 0.14, 0.022],
    [0.19, 0.61, 0.08, 0.030],
    [0.15, 0.67, 0.03, 0.021],
    [0.04, 0.69, 0.02, 0.026],
    [-0.06, 0.64, -0.05, 0.023],
  ];
  for (let i = 0; i < barnacleSpots.length; i++) {
    const [bx, by, bz, br] = barnacleSpots[i];
    addMesh(
      torsoPivot,
      new THREE.CylinderGeometry(br * 0.52, br, br * 1.15, 6),
      barnacleMat,
      [bx, by, bz],
      [hash2(i * 4.1) * 0.5 - 0.25, 0, hash2(i * 7.3) * 0.6 - 0.3],
      false
    );
  }

  // === JAGGED RAGGED DORSAL FIN SWEEPING BACKWARD (iconic spiky silhouette from reference!) ===
  const finPivots: THREE.Group[] = [];
  const finSpecs: Array<{
    x: number;
    y: number;
    z: number;
    pitch: number;
    yaw: number;
    w: number;
    len: number;
    arch: number;
    spineLen: number;
  }> = [
    // Tall dramatic main crest sweeping up-and-back from upper hump
    { x: 0, y: 0.62, z: -0.02, pitch: 0.42, yaw: 0, w: 0.32, len: 0.78, arch: 0.20, spineLen: 0.72 },
    // Mid-spine jagged fan
    { x: 0, y: 0.42, z: -0.04, pitch: 0.12, yaw: 0, w: 0.28, len: 0.66, arch: 0.08, spineLen: 0.58 },
    // Flanking torn side-fin streamers (matching the dramatic flaring fronds in reference)
    { x: -0.09, y: 0.55, z: -0.03, pitch: 0.26, yaw: -0.24, w: 0.24, len: 0.68, arch: 0.14, spineLen: 0.60 },
    { x: 0.09, y: 0.55, z: -0.03, pitch: 0.26, yaw: 0.24, w: 0.24, len: 0.68, arch: 0.14, spineLen: 0.60 },
    // Lower back ragged tail-fin ridge
    { x: 0, y: 0.22, z: -0.06, pitch: -0.22, yaw: 0, w: 0.22, len: 0.52, arch: -0.06, spineLen: 0.44 },
  ];
  for (const fs of finSpecs) {
    const fp = new THREE.Group();
    fp.position.set(fs.x, fs.y, fs.z);
    fp.rotation.set(fs.pitch, fs.yaw, 0);
    torsoPivot.add(fp);

    // Tapered dorsal fin spine bone ray
    addMesh(
      fp,
      new THREE.ConeGeometry(0.018, fs.spineLen, 5),
      finSpineMat,
      [0, fs.arch * 0.45, -fs.spineLen * 0.48],
      [-Math.PI * 0.5 + 0.12, 0, 0],
      false
    );
    // Ragged fin membrane web
    addMesh(fp, createRaggedFinPanelGeo(fs.w, fs.len, fs.arch), finMembraneMat, undefined, undefined, false);
    finPivots.push(fp);
  }

  // Extra torn fishing-net shoulder drape hanging from the hunched back
  const backNetPivot = new THREE.Group();
  backNetPivot.position.set(0, 0.52, -0.09);
  backNetPivot.rotation.set(0.24, Math.PI, 0);
  torsoPivot.add(backNetPivot);
  const backNetMesh = addMesh(backNetPivot, createHangingNetGeo(0.42, 0.58, 0.06), fishingNetMat, undefined, undefined, false);
  backNetMesh.castShadow = false;
  netPivots.push(backNetPivot);

  // === ELONGATED FISH-HYBRID HEAD (pushed forward off hunched shoulders) ===
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.58, 0.30);
  torsoPivot.add(headPivot);

  // Forward-jutting fish neck with gill frills
  addMesh(headPivot, new THREE.CylinderGeometry(0.075, 0.092, 0.16, 8), fishSkinMat, [0, -0.02, -0.06], [0.92, 0, 0]);
  for (const side of [-1, 1] as const) {
    addMesh(headPivot, new THREE.BoxGeometry(0.015, 0.06, 0.045), gillMat, [side * 0.078, -0.02, -0.04], [0.1, side * 0.35, 0], false);
  }

  // Elongated narrow fish cranium & tapering snout
  const skullGeo = new THREE.SphereGeometry(0.115, 10, 8);
  skullGeo.scale(0.84, 0.92, 1.38);
  addMesh(headPivot, skullGeo, fishSkinMat, [0, 0.02, 0.04]);

  // Swept-back head crest finlet & forehead barnacles
  addMesh(headPivot, new THREE.ConeGeometry(0.022, 0.16, 5), finSpineMat, [0, 0.11, -0.02], [-1.05, 0, 0], false);
  addMesh(headPivot, new THREE.CylinderGeometry(0.012, 0.022, 0.025, 6), barnacleMat, [0.055, 0.095, 0.01], [0.2, 0, -0.35], false);
  addMesh(headPivot, new THREE.CylinderGeometry(0.010, 0.019, 0.022, 6), barnacleMat, [-0.048, 0.09, 0.03], [0.25, 0, 0.3], false);

  // Bulging glossy pale fish eyes set on the sides of the elongated snout
  for (const side of [-1, 1] as const) {
    addMesh(headPivot, new THREE.SphereGeometry(0.034, 8, 7), fishEyeMat, [side * 0.076, 0.042, 0.095], undefined, false);
    addMesh(headPivot, new THREE.SphereGeometry(0.014, 6, 5), pupilMat, [side * 0.092, 0.042, 0.116], undefined, false);
  }

  // Gaping lower fish jaw & jagged needle teeth
  const jawGeo = new THREE.BoxGeometry(0.11, 0.048, 0.14);
  addMesh(headPivot, jawGeo, bellySkinMat, [0, -0.068, 0.095], [0.22, 0, 0]);
  addMesh(headPivot, new THREE.BoxGeometry(0.088, 0.036, 0.09), gillMat, [0, -0.042, 0.115], undefined, false);
  for (let t = -2; t <= 2; t++) {
    addMesh(
      headPivot,
      new THREE.ConeGeometry(0.006, 0.026, 4),
      barnacleMat,
      [t * 0.018, -0.048, 0.158],
      [0.15, 0, 0],
      false
    );
  }

  // === LONG SINEWY HANGING ARMS & DUAL CURVED FISHERMAN DAGGERS ===
  const buildFishmanArm = (
    side: -1 | 1
  ): {
    armPivot: THREE.Group;
    elbowPivot: THREE.Group;
    handPivot: THREE.Group;
    daggerGroup: THREE.Group;
    glintMesh: THREE.Mesh;
    glintMat: THREE.MeshBasicMaterial;
  } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.22, 0.54, 0.17);
    torsoPivot.add(armPivot);

    // Wiry fishman shoulder & elongated upper arm (matching reference's long hanging reach!)
    addMesh(armPivot, new THREE.SphereGeometry(0.056, 8, 6), fishSkinMat, [0, 0, 0]);
    addMesh(armPivot, new THREE.CylinderGeometry(0.042, 0.034, 0.42, 8), fishSkinMat, [0, -0.21, 0]);
    // Small jagged forearm finlet on outer elbow
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.42, 0);
    armPivot.add(elbowPivot);

    addMesh(elbowPivot, new THREE.SphereGeometry(0.038, 7, 6), fishSkinMat, [0, 0, 0]);
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.035, 0.026, 0.40, 8), fishSkinMat, [0, -0.20, 0.02], [-0.08, 0, 0]);
    addMesh(
      elbowPivot,
      new THREE.ConeGeometry(0.026, 0.15, 4),
      finSpineMat,
      [side * 0.032, -0.14, -0.04],
      [-0.75, 0, side * 0.25],
      false
    );
    // Soaked twine wrist wrap
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.034, 0.031, 0.075, 7), wetClothMat, [0, -0.35, 0.03], [-0.08, 0, 0], false);

    const handPivot = new THREE.Group();
    handPivot.position.set(0, -0.41, 0.04);
    elbowPivot.add(handPivot);

    // Webbed clawed fishman hand
    addMesh(handPivot, new THREE.BoxGeometry(0.062, 0.09, 0.042), fishSkinMat, [0, -0.045, 0]);
    for (let f = -1; f <= 1; f++) {
      addMesh(
        handPivot,
        new THREE.ConeGeometry(0.008, 0.085, 4),
        fishSkinMat,
        [f * 0.022, -0.115, 0.018],
        [Math.PI - 0.35, 0, 0],
        false
      );
    }

    // Small curved rusted fisherman dagger held visibly in each hand!
    const daggerGroup = buildCurvedFishermanDagger(daggerBladeMat, daggerHiltMat, daggerGuardMat);
    daggerGroup.position.set(0, -0.08, 0.04);
    daggerGroup.rotation.set(0.18, 0, side * 0.1);
    handPivot.add(daggerGroup);

    // Subtle metallic glint ring at dagger tip for throw telegraph (no PointLight!)
    const glintMat = new THREE.MeshBasicMaterial({
      color: 0xe2f4f8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glintMesh = new THREE.Mesh(new THREE.RingGeometry(0.04, 0.12, 10), glintMat);
    glintMesh.position.set(0, -0.08, 0.36);
    glintMesh.visible = false;
    handPivot.add(glintMesh);

    return { armPivot, elbowPivot, handPivot, daggerGroup, glintMesh, glintMat };
  };

  const leftArm = buildFishmanArm(-1);
  const rightArm = buildFishmanArm(1);

  // === AGILE CROUCHED LEGS & WEBBED FEET (flush at y = 0) ===
  const buildFishmanLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.13, -0.04, 0);
    bodyPivot.add(legPivot);

    // Sinewy fishman thigh & tattered breeches cuff
    addMesh(legPivot, new THREE.CylinderGeometry(0.056, 0.042, 0.42, 8), fishSkinMat, [0, -0.21, 0]);
    addMesh(legPivot, new THREE.CylinderGeometry(0.068, 0.054, 0.19, 8), wetClothMat, [0, -0.10, 0], undefined, false);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.42, 0);
    legPivot.add(kneePivot);

    addMesh(kneePivot, new THREE.SphereGeometry(0.044, 7, 6), fishSkinMat, [0, 0, 0]);
    // Barnacles on knee
    addMesh(kneePivot, new THREE.CylinderGeometry(0.01, 0.018, 0.022, 5), barnacleMat, [side * 0.02, 0.01, 0.042], [1.2, 0, 0], false);
    // Agile lower shin
    addMesh(kneePivot, new THREE.CylinderGeometry(0.040, 0.030, 0.39, 8), fishSkinMat, [0, -0.195, 0]);
    // Calf finlet
    addMesh(kneePivot, new THREE.ConeGeometry(0.024, 0.14, 4), finSpineMat, [0, -0.15, -0.045], [-0.95, 0, 0], false);

    // Webbed fishman foot resting flush at y = -0.42 (0.88 - 0.04 - 0.42 - 0.42 = 0.00!)
    addMesh(kneePivot, new THREE.BoxGeometry(0.09, 0.036, 0.19), fishSkinMat, [0, -0.402, 0.055]);
    // Splayed webbed toes + inter-toe fin membrane
    for (let t = -1; t <= 1; t++) {
      addMesh(
        kneePivot,
        new THREE.CylinderGeometry(0.009, 0.006, 0.125, 5),
        fishSkinMat,
        [t * 0.042, -0.412, 0.175],
        [Math.PI * 0.5, 0, -t * 0.24],
        false
      );
    }
    const webFootGeo = new THREE.ConeGeometry(0.095, 0.15, 3);
    webFootGeo.scale(1.15, 1.0, 0.12);
    addMesh(
      kneePivot,
      webFootGeo,
      finMembraneMat,
      [0, -0.414, 0.165],
      [-Math.PI * 0.5, 0, 0],
      false
    );

    return { legPivot, kneePivot };
  };

  const leftLeg = buildFishmanLeg(-1);
  const rightLeg = buildFishmanLeg(1);

  root.scale.setScalar(baseScale);

  const fishmanDaggerRig: FishmanDaggerRigHandles = {
    torsoPivot,
    finPivots,
    netPivots,
    daggerLGroup: leftArm.daggerGroup,
    daggerRGroup: rightArm.daggerGroup,
    glintMeshL: leftArm.glintMesh,
    glintMeshR: rightArm.glintMesh,
    glintMatL: leftArm.glintMat,
    glintMatR: rightArm.glintMat,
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
    weaponPivot: rightArm.daggerGroup,
    hitMeshes,
    contactShadow,
    baseScale,
    fishmanDaggerRig,
  };
}
