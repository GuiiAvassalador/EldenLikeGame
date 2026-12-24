import * as THREE from 'three';
import type { RigHandles } from './models';

export interface ClotBulbHandle {
  mesh: THREE.Mesh;
  baseScale: number;
  phase: number;
}

export interface SwampClotHostRigHandles {
  torsoPivot: THREE.Group;
  clotHeadGroup: THREE.Group;
  clotBulbs: ClotBulbHandle[];
  clotMat: THREE.MeshStandardMaterial;
  tendrilMat: THREE.MeshStandardMaterial;
  neckStumpGroup: THREE.Group;
  neckSpectralGroup: THREE.Group;
  neckSpectralRingMat: THREE.MeshBasicMaterial;
  neckSpectralWisps: THREE.Mesh[];
  loinFlaps: THREE.Group[];
}

export interface PoisonPuddleVisual {
  group: THREE.Group;
  discMesh: THREE.Mesh;
  discMat: THREE.MeshStandardMaterial;
  rimMat: THREE.MeshBasicMaterial;
  bubbles: Array<{ mesh: THREE.Mesh; bx: number; bz: number; phase: number; speed: number; maxR: number }>;
}

interface SharedClotTextures {
  skinMap: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  clotMap: THREE.CanvasTexture;
  clotBump: THREE.CanvasTexture;
  ragMap: THREE.CanvasTexture;
  puddleMap: THREE.CanvasTexture;
  puddleAlpha: THREE.CanvasTexture;
}

let cachedClotTextures: SharedClotTextures | null = null;

function hash2(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getSharedClotTextures(): SharedClotTextures {
  if (cachedClotTextures) return cachedClotTextures;

  // 1. Pale cadaverous grey-ash skin with delicate branching purple veins (matching reference!)
  const skCanvas = document.createElement('canvas');
  skCanvas.width = 256;
  skCanvas.height = 256;
  const skCtx = skCanvas.getContext('2d')!;

  const skBumpCanvas = document.createElement('canvas');
  skBumpCanvas.width = 256;
  skBumpCanvas.height = 256;
  const skBumpCtx = skBumpCanvas.getContext('2d')!;

  const skGrad = skCtx.createLinearGradient(0, 0, 0, 256);
  skGrad.addColorStop(0, '#9ba2a7');
  skGrad.addColorStop(0.5, '#8a9196');
  skGrad.addColorStop(1, '#798087');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, 256, 256);

  skBumpCtx.fillStyle = '#7c7c7c';
  skBumpCtx.fillRect(0, 0, 256, 256);

  // Subtle pale mottling & gaunt shading
  for (let i = 0; i < 90; i++) {
    skCtx.fillStyle = hash2(i * 3.7) > 0.5 ? 'rgba(180, 188, 194, 0.14)' : 'rgba(65, 62, 74, 0.14)';
    skCtx.beginPath();
    skCtx.ellipse(
      hash2(i * 5.1) * 256,
      hash2(i * 8.3) * 256,
      10 + hash2(i * 2.7) * 22,
      5 + hash2(i * 6.9) * 12,
      hash2(i * 4.3) * Math.PI,
      0,
      Math.PI * 2
    );
    skCtx.fill();
  }

  // Fine branching purple-violet infection veins creeping across the pale corpse skin
  for (let v = 0; v < 26; v++) {
    let vx = hash2(v * 11.3) * 256;
    let vy = hash2(v * 17.9) * 256;
    let ang = hash2(v * 5.7) * Math.PI * 2;
    skCtx.strokeStyle = v % 3 === 0 ? 'rgba(104, 52, 118, 0.56)' : 'rgba(72, 42, 86, 0.44)';
    skCtx.lineWidth = 1.1 + hash2(v * 9.1) * 1.1;
    skBumpCtx.strokeStyle = '#a8a8a8';
    skBumpCtx.lineWidth = 1.4;
    skCtx.beginPath();
    skBumpCtx.beginPath();
    skCtx.moveTo(vx, vy);
    skBumpCtx.moveTo(vx, vy);
    for (let s = 0; s < 5; s++) {
      ang += (hash2(v * 31 + s * 7.3) - 0.5) * 1.1;
      vx += Math.cos(ang) * 14;
      vy += Math.sin(ang) * 14;
      skCtx.lineTo(vx, vy);
      skBumpCtx.lineTo(vx, vy);
    }
    skCtx.stroke();
    skBumpCtx.stroke();
  }

  const skinMap = new THREE.CanvasTexture(skCanvas);
  skinMap.colorSpace = THREE.SRGBColorSpace;
  skinMap.wrapS = THREE.RepeatWrapping;
  skinMap.wrapT = THREE.RepeatWrapping;

  const skinBump = new THREE.CanvasTexture(skBumpCanvas);
  skinBump.wrapS = THREE.RepeatWrapping;
  skinBump.wrapT = THREE.RepeatWrapping;

  // 2. Viscous glossy purple organic clot bulb texture (cellular lobes + glistening violet veins)
  const clCanvas = document.createElement('canvas');
  clCanvas.width = 256;
  clCanvas.height = 256;
  const clCtx = clCanvas.getContext('2d')!;

  const clBumpCanvas = document.createElement('canvas');
  clBumpCanvas.width = 256;
  clBumpCanvas.height = 256;
  const clBumpCtx = clBumpCanvas.getContext('2d')!;

  const clGrad = clCtx.createRadialGradient(128, 128, 12, 128, 128, 150);
  clGrad.addColorStop(0, '#9d62b8');
  clGrad.addColorStop(0.55, '#6a3382');
  clGrad.addColorStop(1, '#3b184a');
  clCtx.fillStyle = clGrad;
  clCtx.fillRect(0, 0, 256, 256);

  clBumpCtx.fillStyle = '#707070';
  clBumpCtx.fillRect(0, 0, 256, 256);

  // Organic blistered sub-lobes & dark fleshy crevices
  for (let i = 0; i < 42; i++) {
    const cx = hash2(i * 7.1 + 10) * 256;
    const cy = hash2(i * 13.3 + 4) * 256;
    const rad = 14 + hash2(i * 4.9) * 26;
    const g = clCtx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, rad * 0.1, cx, cy, rad);
    g.addColorStop(0, 'rgba(196, 134, 224, 0.45)');
    g.addColorStop(0.65, 'rgba(116, 56, 146, 0.35)');
    g.addColorStop(1, 'rgba(42, 14, 56, 0.55)');
    clCtx.fillStyle = g;
    clCtx.beginPath();
    clCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    clCtx.fill();

    const bg = clBumpCtx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
    bg.addColorStop(0, '#e5e5e5');
    bg.addColorStop(0.75, '#8a8a8a');
    bg.addColorStop(1, '#242424');
    clBumpCtx.fillStyle = bg;
    clBumpCtx.beginPath();
    clBumpCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    clBumpCtx.fill();
  }

  // Dark fibrous webbing across the purple bulbs
  for (let w = 0; w < 22; w++) {
    clCtx.strokeStyle = 'rgba(34, 12, 46, 0.52)';
    clCtx.lineWidth = 1.6;
    clCtx.beginPath();
    const sx = hash2(w * 9.7) * 256;
    const sy = hash2(w * 3.3) * 256;
    clCtx.moveTo(sx, sy);
    clCtx.quadraticCurveTo(
      sx + (hash2(w * 6.1) - 0.5) * 90,
      sy + (hash2(w * 8.9) - 0.5) * 90,
      sx + (hash2(w * 2.3) - 0.5) * 140,
      sy + (hash2(w * 5.5) - 0.5) * 140
    );
    clCtx.stroke();
  }

  const clotMap = new THREE.CanvasTexture(clCanvas);
  clotMap.colorSpace = THREE.SRGBColorSpace;
  clotMap.wrapS = THREE.RepeatWrapping;
  clotMap.wrapT = THREE.RepeatWrapping;

  const clotBump = new THREE.CanvasTexture(clBumpCanvas);
  clotBump.wrapS = THREE.RepeatWrapping;
  clotBump.wrapT = THREE.RepeatWrapping;

  // 3. Tattered muddy brown cloth rag texture
  const ragCanvas = document.createElement('canvas');
  ragCanvas.width = 128;
  ragCanvas.height = 128;
  const ragCtx = ragCanvas.getContext('2d')!;
  ragCtx.fillStyle = '#4e3d2f';
  ragCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 140; i++) {
    ragCtx.fillStyle = hash2(i * 2.9) > 0.5 ? 'rgba(98, 78, 58, 0.35)' : 'rgba(32, 24, 18, 0.38)';
    ragCtx.fillRect(hash2(i * 4.1) * 128, hash2(i * 7.7) * 128, 2 + hash2(i * 1.7) * 10, 1 + hash2(i * 6.3) * 8);
  }
  const ragMap = new THREE.CanvasTexture(ragCanvas);
  ragMap.colorSpace = THREE.SRGBColorSpace;

  // 4. Translucent organic purple poison puddle texture (color + organic blotchy alpha)
  const pdCanvas = document.createElement('canvas');
  pdCanvas.width = 256;
  pdCanvas.height = 256;
  const pdCtx = pdCanvas.getContext('2d')!;

  const pdAlphaCanvas = document.createElement('canvas');
  pdAlphaCanvas.width = 256;
  pdAlphaCanvas.height = 256;
  const pdAlphaCtx = pdAlphaCanvas.getContext('2d')!;

  const pGrad = pdCtx.createRadialGradient(128, 128, 10, 128, 128, 122);
  pGrad.addColorStop(0, '#c084fc');
  pGrad.addColorStop(0.45, '#9333ea');
  pGrad.addColorStop(0.82, '#6b21a8');
  pGrad.addColorStop(1, '#3b0764');
  pdCtx.fillStyle = pGrad;
  pdCtx.fillRect(0, 0, 256, 256);

  // Inner toxic swirl blotches
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const rr = 25 + hash2(i * 7.3) * 62;
    pdCtx.fillStyle = i % 2 === 0 ? 'rgba(232, 121, 249, 0.36)' : 'rgba(88, 28, 135, 0.45)';
    pdCtx.beginPath();
    pdCtx.arc(128 + Math.cos(ang) * rr, 128 + Math.sin(ang) * rr, 10 + hash2(i * 3.1) * 16, 0, Math.PI * 2);
    pdCtx.fill();
  }

  // Organic wavy splash alpha mask (no harsh square edge!)
  pdAlphaCtx.fillStyle = '#000000';
  pdAlphaCtx.fillRect(0, 0, 256, 256);
  pdAlphaCtx.fillStyle = '#ffffff';
  pdAlphaCtx.beginPath();
  const lobes = 28;
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const rad = 96 + Math.sin(a * 5 + 0.7) * 14 + Math.cos(a * 8) * 9 + hash2(i * 5.9) * 10;
    const x = 128 + Math.cos(a) * rad;
    const y = 128 + Math.sin(a) * rad;
    if (i === 0) pdAlphaCtx.moveTo(x, y);
    else pdAlphaCtx.lineTo(x, y);
  }
  pdAlphaCtx.closePath();
  pdAlphaCtx.fill();

  // Soft edge feather
  const edgeGrad = pdAlphaCtx.createRadialGradient(128, 128, 72, 128, 128, 126);
  edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(0.82, 'rgba(0,0,0,0.28)');
  edgeGrad.addColorStop(1, 'rgba(0,0,0,1)');
  pdAlphaCtx.fillStyle = edgeGrad;
  pdAlphaCtx.fillRect(0, 0, 256, 256);

  const puddleMap = new THREE.CanvasTexture(pdCanvas);
  puddleMap.colorSpace = THREE.SRGBColorSpace;
  const puddleAlpha = new THREE.CanvasTexture(pdAlphaCanvas);

  cachedClotTextures = {
    skinMap,
    skinBump,
    clotMap,
    clotBump,
    ragMap,
    puddleMap,
    puddleAlpha,
  };
  return cachedClotTextures;
}

/**
 * Creates a translucent glossy purple poison puddle visual with animated bubbling spheres (zero PointLight).
 */
export function createPurplePoisonPuddleVisual(radius: number): PoisonPuddleVisual {
  const tex = getSharedClotTextures();
  const group = new THREE.Group();

  const discMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    map: tex.puddleMap,
    alphaMap: tex.puddleAlpha,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.62,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const discMesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.15, radius * 2.15), discMat);
  discMesh.rotation.x = -Math.PI * 0.5;
  discMesh.position.y = 0.04;
  group.add(discMesh);

  // Subtle glowing violet edge ring
  const rimMat = new THREE.MeshBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rim = new THREE.Mesh(new THREE.RingGeometry(radius * 0.72, radius * 0.94, 20), rimMat);
  rim.rotation.x = -Math.PI * 0.5;
  rim.position.y = 0.05;
  group.add(rim);

  // 3 tiny toxic bubbles popping gently across the puddle surface
  const bubbleGeo = new THREE.SphereGeometry(0.11, 7, 6);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xd8b4fe,
    emissive: 0x9333ea,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    transparent: true,
    opacity: 0.78,
  });

  const bubbles: PoisonPuddleVisual['bubbles'] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.random() * 0.9;
    const dist = radius * (0.22 + Math.random() * 0.44);
    const bx = Math.cos(a) * dist;
    const bz = Math.sin(a) * dist;
    const bm = new THREE.Mesh(bubbleGeo, bubbleMat);
    bm.position.set(bx, 0.05, bz);
    group.add(bm);
    bubbles.push({
      mesh: bm,
      bx,
      bz,
      phase: Math.random() * Math.PI * 2,
      speed: 2.2 + Math.random() * 1.4,
      maxR: 0.75 + Math.random() * 0.55,
    });
  }

  return { group, discMesh, discMat, rimMat, bubbles };
}

/**
 * Hospedeiro do Coágulo (Caverna do Pântano):
 * Gaunt pale-grey undead humanoid with branching purple veins and tattered brown loincloth,
 * crowned by a large pulsating cluster of glossy purple organic poison bulbs connected by fleshy
 * purple tendrils (detachable on death so the headless corpse remains eligible for Ghost possession).
 * Zero dynamic PointLights.
 */
export function createSwampClotHostModel(isElite = false): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.24 : 1.08;
  const tex = getSharedClotTextures();

  const skinMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x9da3aa : 0xadb4bb,
    map: tex.skinMap,
    bumpMap: tex.skinBump,
    bumpScale: 0.025,
    roughness: 0.78,
    metalness: 0.04,
  });

  const ragMat = new THREE.MeshStandardMaterial({
    color: 0x62503e,
    map: tex.ragMap,
    roughness: 0.94,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Glossy wet purple clot bulbs with subtle purple emissive (no PointLight!)
  const clotMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x9333ea : 0xa855f7,
    map: tex.clotMap,
    bumpMap: tex.clotBump,
    bumpScale: 0.036,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.34,
    roughness: 0.24,
    metalness: 0.08,
  });

  const tendrilMat = new THREE.MeshStandardMaterial({
    color: 0x6b21a8,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.26,
    roughness: 0.34,
    metalness: 0.05,
  });

  const poreMat = new THREE.MeshStandardMaterial({
    color: 0x2e0b42,
    emissive: 0x9333ea,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });

  const stumpMat = new THREE.MeshStandardMaterial({
    color: 0x4a2540,
    roughness: 0.62,
    metalness: 0.04,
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

  // Ground contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 18),
    new THREE.MeshBasicMaterial({
      color: 0x09060e,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Pelvis / body pivot at y = 0.90 so bare undead feet rest flush at y = 0
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.90, 0);
  root.add(bodyPivot);

  // Gaunt pelvis + tattered brown loincloth waist wrap
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.14, 0.155, 0.21, 9), skinMat, [0, 0.02, 0]);
  addMesh(bodyPivot, new THREE.CylinderGeometry(0.165, 0.195, 0.24, 9), ragMat, [0, 0.0, 0]);
  // Rope/cloth waist tie
  addMesh(bodyPivot, new THREE.TorusGeometry(0.165, 0.02, 6, 12), ragMat, [0, 0.10, 0], [Math.PI * 0.5, 0, 0], false);

  // Shredded brown loincloth flaps hanging around thighs
  const loinFlaps: THREE.Group[] = [];
  const flapSpecs: Array<{ x: number; z: number; yaw: number; w: number; h: number }> = [
    { x: 0, z: 0.165, yaw: 0, w: 0.30, h: 0.42 },
    { x: 0, z: -0.165, yaw: Math.PI, w: 0.32, h: 0.44 },
    { x: -0.165, z: 0.02, yaw: -Math.PI * 0.48, w: 0.24, h: 0.36 },
    { x: 0.165, z: 0.02, yaw: Math.PI * 0.48, w: 0.24, h: 0.36 },
  ];
  for (const fs of flapSpecs) {
    const fp = new THREE.Group();
    fp.position.set(fs.x, -0.05, fs.z);
    fp.rotation.y = fs.yaw;
    bodyPivot.add(fp);
    const flapGeo = new THREE.PlaneGeometry(fs.w, fs.h, 3, 3);
    flapGeo.translate(0, -fs.h * 0.5, 0);
    // Jagged tattered bottom edge
    const pos = flapGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) < -fs.h * 0.8) {
        pos.setY(i, pos.getY(i) + (hash2(i * 9.3 + fs.x * 17) - 0.5) * 0.11);
      }
    }
    flapGeo.computeVertexNormals();
    const fm = addMesh(fp, flapGeo, ragMat, undefined, [0.1, 0, 0], false);
    fm.castShadow = false;
    loinFlaps.push(fp);
  }

  // === GAUNT UNDEAD TORSO ===
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.11, 0);
  bodyPivot.add(torsoPivot);

  // Sunken abdomen & lean cadaverous ribcage
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.118, 0.135, 0.24, 9), skinMat, [0, 0.12, 0]);
  const chestGeo = new THREE.CylinderGeometry(0.195, 0.125, 0.40, 10);
  chestGeo.scale(1.16, 1.0, 0.78);
  addMesh(torsoPivot, chestGeo, skinMat, [0, 0.41, 0.01]);

  // Subtle gaunt rib & collarbone contour
  for (let r = 0; r < 4; r++) {
    const ribGeo = new THREE.TorusGeometry(0.145 + (r === 2 ? 0.018 : 0), 0.01, 5, 10, Math.PI * 0.92);
    ribGeo.scale(1.0, 0.65, 0.78);
    addMesh(torsoPivot, ribGeo, skinMat, [0, 0.28 + r * 0.058, 0.04], [Math.PI * 0.5 + 0.12, 0, 0.04], false);
  }
  // Pale gaunt neck column
  addMesh(torsoPivot, new THREE.CylinderGeometry(0.068, 0.09, 0.15, 8), skinMat, [0, 0.64, 0.01]);

  // === HEAD PIVOT (Holds either the living Pulsating Purple Clot Head OR the Headless Stump + Spectral Aura!) ===
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.70, 0.01);
  torsoPivot.add(headPivot);

  // 1) Living Organic Purple Clot Cluster (explodes and hides on first death!)
  const clotHeadGroup = new THREE.Group();
  headPivot.add(clotHeadGroup);

  // Stretching purple organic filaments / tendrils gripping neck & shoulders (matching reference!)
  const tendrilSpecs: Array<{ sx: number; sz: number; tx: number; tz: number; r: number }> = [
    { sx: -0.09, sz: 0.05, tx: -0.18, tz: 0.04, r: 0.016 },
    { sx: 0.09, sz: 0.05, tx: 0.18, tz: 0.04, r: 0.016 },
    { sx: -0.05, sz: 0.08, tx: -0.09, tz: 0.09, r: 0.013 },
    { sx: 0.05, sz: 0.08, tx: 0.09, tz: 0.09, r: 0.013 },
    { sx: -0.08, sz: -0.06, tx: -0.15, tz: -0.06, r: 0.015 },
    { sx: 0.08, sz: -0.06, tx: 0.15, tz: -0.06, r: 0.015 },
    { sx: 0, sz: 0.09, tx: 0.0, tz: 0.10, r: 0.014 },
    { sx: 0, sz: -0.08, tx: 0.0, tz: -0.09, r: 0.015 },
  ];
  for (const ts of tendrilSpecs) {
    const midX = (ts.sx + ts.tx) * 0.5;
    const midZ = (ts.sz + ts.tz) * 0.5;
    const tMesh = addMesh(
      clotHeadGroup,
      new THREE.CylinderGeometry(ts.r * 1.25, ts.r * 0.75, 0.28, 6),
      tendrilMat,
      [midX, 0.06, midZ],
      [(ts.sz - ts.tz) * 2.2, 0, -(ts.sx - ts.tx) * 2.2],
      false
    );
    tMesh.castShadow = false;
  }

  // Large bulbous organic purple cluster (~14 overlapping glossy purple globes!)
  const clotBulbs: ClotBulbHandle[] = [];
  const bulbSpecs: Array<[number, number, number, number]> = [
    // Massive central core & front showcase bulb (like the reference image!)
    [0.0, 0.30, 0.02, 0.22],
    [0.02, 0.30, 0.17, 0.175],
    [-0.17, 0.31, 0.10, 0.155],
    [0.18, 0.30, 0.08, 0.15],
    [0.0, 0.47, 0.05, 0.165],
    [-0.14, 0.44, -0.05, 0.145],
    [0.14, 0.43, -0.06, 0.14],
    [-0.18, 0.22, -0.09, 0.145],
    [0.18, 0.21, -0.09, 0.14],
    [0.0, 0.28, -0.17, 0.165],
    [-0.08, 0.17, 0.15, 0.115],
    [0.11, 0.18, 0.14, 0.11],
    [-0.03, 0.43, -0.15, 0.135],
    [0.09, 0.48, 0.13, 0.105],
  ];
  const sharedBulbGeo = new THREE.SphereGeometry(1, 11, 9);
  for (let i = 0; i < bulbSpecs.length; i++) {
    const [bx, by, bz, br] = bulbSpecs[i];
    const bm = addMesh(clotHeadGroup, sharedBulbGeo, clotMat, [bx, by, bz]);
    bm.scale.set(br * (0.95 + hash2(i * 3.1) * 0.14), br * (0.94 + hash2(i * 5.7) * 0.14), br * (0.95 + hash2(i * 7.9) * 0.14));
    clotBulbs.push({ mesh: bm, baseScale: br, phase: i * 0.72 });
  }

  // Dark weeping venom pores embedded around the cluster (360° spray nozzles!)
  const poreAngles = [0.35, 1.85, 3.35, 4.95];
  for (const pa of poreAngles) {
    addMesh(
      clotHeadGroup,
      new THREE.TorusGeometry(0.038, 0.015, 5, 9),
      poreMat,
      [Math.sin(pa) * 0.29, 0.30 + Math.cos(pa * 2) * 0.06, Math.cos(pa) * 0.29],
      [0, pa, 0],
      false
    );
  }

  // 2) Headless Neck Stump (hidden while alive; revealed after clot head explodes on death!)
  const neckStumpGroup = new THREE.Group();
  neckStumpGroup.visible = false;
  headPivot.add(neckStumpGroup);
  addMesh(neckStumpGroup, new THREE.CylinderGeometry(0.064, 0.072, 0.05, 8), stumpMat, [0, 0.0, 0], undefined, false);
  for (let s = 0; s < 5; s++) {
    const sa = (s / 5) * Math.PI * 2;
    addMesh(
      neckStumpGroup,
      new THREE.ConeGeometry(0.014, 0.06, 4),
      tendrilMat,
      [Math.cos(sa) * 0.048, 0.025, Math.sin(sa) * 0.048],
      [Math.sin(sa) * 0.45, 0, -Math.cos(sa) * 0.45],
      false
    );
  }

  // 3) Spectral Neck Aura (shown ONLY when headless Clot Host corpse is reanimated by a Swamp Cave Ghost!)
  const neckSpectralGroup = new THREE.Group();
  neckSpectralGroup.position.set(0, 0.06, 0);
  neckSpectralGroup.visible = false;
  headPivot.add(neckSpectralGroup);

  const neckSpectralRingMat = new THREE.MeshBasicMaterial({
    color: 0xa5e4ff,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const neckRing = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.17, 16), neckSpectralRingMat);
  neckRing.rotation.x = -Math.PI * 0.5;
  neckSpectralGroup.add(neckRing);

  const neckWispMat = new THREE.MeshBasicMaterial({
    color: 0xd8f3ff,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const neckSpectralWisps: THREE.Mesh[] = [];
  for (let w = 0; w < 4; w++) {
    const wm = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 5), neckWispMat);
    const wa = (w / 4) * Math.PI * 2;
    wm.position.set(Math.cos(wa) * 0.07, 0.10, Math.sin(wa) * 0.07);
    neckSpectralGroup.add(wm);
    neckSpectralWisps.push(wm);
  }

  // === GAUNT UNDEAD ARMS (for heavy punches!) ===
  const buildUndeadArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.26, 0.55, 0.02);
    torsoPivot.add(armPivot);

    addMesh(armPivot, new THREE.SphereGeometry(0.064, 8, 7), skinMat, [0, 0, 0]);
    addMesh(armPivot, new THREE.CylinderGeometry(0.052, 0.042, 0.38, 8), skinMat, [0, -0.19, 0]);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.38, 0);
    armPivot.add(elbowPivot);

    addMesh(elbowPivot, new THREE.SphereGeometry(0.044, 7, 6), skinMat, [0, 0, 0]);
    addMesh(elbowPivot, new THREE.CylinderGeometry(0.042, 0.034, 0.36, 8), skinMat, [0, -0.18, 0.02], [-0.1, 0, 0]);
    // Heavy pale clenched undead fist / clawing hand
    addMesh(elbowPivot, new THREE.BoxGeometry(0.082, 0.11, 0.078), skinMat, [0, -0.39, 0.04]);

    return { armPivot, elbowPivot };
  };

  const leftArm = buildUndeadArm(-1);
  const rightArm = buildUndeadArm(1);

  // Dummy weaponPivot required by RigHandles (unarmed brawler)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.39, 0.04);
  rightArm.elbowPivot.add(weaponPivot);

  // === BARE CADAVEROUS LEGS & FEET (flush at y = 0!) ===
  const buildUndeadLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.125, -0.04, 0);
    bodyPivot.add(legPivot);

    addMesh(legPivot, new THREE.CylinderGeometry(0.064, 0.048, 0.43, 8), skinMat, [0, -0.215, 0]);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.43, 0);
    legPivot.add(kneePivot);

    addMesh(kneePivot, new THREE.SphereGeometry(0.046, 7, 6), skinMat, [0, 0, 0]);
    addMesh(kneePivot, new THREE.CylinderGeometry(0.046, 0.036, 0.39, 8), skinMat, [0, -0.195, 0]);
    // Bare pale-grey foot resting flush at y = -0.43 (0.90 - 0.04 - 0.43 - 0.43 = 0.00)
    addMesh(kneePivot, new THREE.BoxGeometry(0.095, 0.042, 0.21), skinMat, [0, -0.409, 0.055]);

    return { legPivot, kneePivot };
  };

  const leftLeg = buildUndeadLeg(-1);
  const rightLeg = buildUndeadLeg(1);

  root.scale.setScalar(baseScale);

  const swampClotHostRig: SwampClotHostRigHandles = {
    torsoPivot,
    clotHeadGroup,
    clotBulbs,
    clotMat,
    tendrilMat,
    neckStumpGroup,
    neckSpectralGroup,
    neckSpectralRingMat,
    neckSpectralWisps,
    loinFlaps,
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
    swampClotHostRig,
  };
}
