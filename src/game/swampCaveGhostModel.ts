import * as THREE from 'three';
import type { RigHandles } from './models';

export interface SwampCaveGhostRigHandles {
  spectralMats: THREE.MeshStandardMaterial[];
  bladeAuraMesh: THREE.Mesh;
  bladeAuraMat: THREE.MeshBasicMaterial;
  headTentacles: THREE.Group[];
  shroudStrips: THREE.Group[];
  tailTipPivot: THREE.Group;
  baseOpacities: number[];
}

export interface PossessionAuraHandles {
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  wisps: THREE.Mesh[];
  wispMat: THREE.MeshBasicMaterial;
}

let sharedGhostClothTex: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
let sharedRuneMedallionTex: THREE.CanvasTexture | null = null;

function getGhostClothTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (sharedGhostClothTex) return sharedGhostClothTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Pale ghostly blue-grey slate base gradient
  const grad = cCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#a6b8c4');
  grad.addColorStop(0.45, '#869aa8');
  grad.addColorStop(0.85, '#687b8a');
  grad.addColorStop(1, '#4d5d6a');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Soft vertical drapery folds & spectral mist grain
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * size;
    const w = 5 + (i % 5) * 2.2;
    const shade = i % 2 === 0 ? 'rgba(42, 54, 66, 0.24)' : 'rgba(205, 224, 236, 0.16)';
    cCtx.fillStyle = shade;
    cCtx.fillRect(x, 0, w, size);

    bCtx.fillStyle = i % 2 === 0 ? 'rgba(55, 55, 55, 0.35)' : 'rgba(215, 215, 215, 0.28)';
    bCtx.fillRect(x, 0, w * 0.75, size);
  }

  // Subtle weathered horizontal weave & faint wisps
  for (let i = 0; i < 48; i++) {
    const y = (i * 19) % size;
    cCtx.strokeStyle = i % 3 === 0 ? 'rgba(210, 230, 244, 0.12)' : 'rgba(34, 44, 54, 0.14)';
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    for (let x = 24; x <= size; x += 24) {
      cCtx.lineTo(x, y + Math.sin(x * 0.05 + i) * 3.5);
    }
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  sharedGhostClothTex = { map, bump };
  return sharedGhostClothTex;
}

function getRuneMedallionTexture(): THREE.CanvasTexture {
  if (sharedRuneMedallionTex) return sharedRuneMedallionTex;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Slate circular engraved emblem (matches reference mantle shoulder/chest seals)
  const bg = ctx.createRadialGradient(cx - 8, cy - 8, 6, cx, cy, 56);
  bg.addColorStop(0, '#b5c7d4');
  bg.addColorStop(0.65, '#7e93a2');
  bg.addColorStop(1, '#4c5c69');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#33424e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.stroke();

  // Carved radial triskelion / arcane wheel spokes
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
    ctx.quadraticCurveTo(
      cx + Math.cos(a + 0.35) * 26,
      cy + Math.sin(a + 0.35) * 26,
      cx + Math.cos(a + 0.12) * 38,
      cy + Math.sin(a + 0.12) * 38
    );
    ctx.stroke();
  }

  ctx.fillStyle = '#c9dce8';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  sharedRuneMedallionTex = tex;
  return tex;
}

/**
 * Builds the Fantasma Espadachim (Swamp Cave exclusive spectral swordsman)
 * faithful to the attached reference: pale slate-blue translucent phantom,
 * wide-brimmed organic helm ringed by short curved tentacles, circular mantle emblems,
 * belt pouches, tattered floating shroud tapering into a spectral point (no legs),
 * and a slender straight spectral steel sword. (Zero dynamic PointLights.)
 */
export function createSwampCaveGhostModel(isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const spectralMats: THREE.MeshStandardMaterial[] = [];
  const baseOpacities: number[] = [];
  const baseScale = isElite ? 1.24 : 1.04;

  const { map: clothMap, bump: clothBump } = getGhostClothTextures();
  const runeTex = getRuneMedallionTexture();

  const regSpectralMat = (mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => {
    spectralMats.push(mat);
    baseOpacities.push(mat.opacity);
    return mat;
  };

  // Primary spectral cloth / mantle material (translucent pale slate blue-grey)
  const robeMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0x9ab0be,
      map: clothMap,
      bumpMap: clothBump,
      bumpScale: 0.035,
      roughness: 0.72,
      metalness: 0.12,
      emissive: 0x3b596e,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.83,
      side: THREE.DoubleSide,
    })
  );

  // Slightly darker inner tunic / gauntlets / pouches for silhouette depth
  const darkSlateMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0x627585,
      map: clothMap,
      roughness: 0.56,
      metalness: 0.24,
      emissive: 0x2a4354,
      emissiveIntensity: 0.34,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    })
  );

  // Helm & organic mask material (smoother, ghostly pale alabaster-slate)
  const helmMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0xaabec9,
      bumpMap: clothBump,
      bumpScale: 0.02,
      roughness: 0.42,
      metalness: 0.22,
      emissive: 0x486b82,
      emissiveIntensity: 0.48,
      transparent: true,
      opacity: 0.86,
    })
  );

  // Hollow shadowy sockets inside the mask
  const hollowMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2a33,
      roughness: 0.9,
      metalness: 0.05,
      emissive: 0x101c24,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.9,
    })
  );

  // Circular engraved mantle emblems
  const emblemMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0xc2d4df,
      map: runeTex,
      roughness: 0.48,
      metalness: 0.28,
      emissive: 0x4c7188,
      emissiveIntensity: 0.44,
      transparent: true,
      opacity: 0.88,
    })
  );

  // Spectral steel sword blade
  const bladeMat = regSpectralMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8dce8,
      roughness: 0.24,
      metalness: 0.68,
      emissive: 0x5c859e,
      emissiveIntensity: 0.52,
      transparent: true,
      opacity: 0.88,
    })
  );

  // Faint ghostly shadow smudge underneath (very subtle because it hovers)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62 * baseScale, 18),
    new THREE.MeshBasicMaterial({
      color: 0x1d303d,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  const registerMesh = (mesh: THREE.Mesh): THREE.Mesh => {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Main hovering body pivot (sits aloft above floor — NO legs!)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.02 * baseScale;
  root.add(bodyPivot);

  // 1. Torso & Rounded Mantle / Capelet
  const torsoCore = registerMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.24 * baseScale, 0.29 * baseScale, 0.58 * baseScale, 12), darkSlateMat)
  );
  torsoCore.position.y = 0.24 * baseScale;
  bodyPivot.add(torsoCore);

  // Sculpted rounded draped shoulder mantle (LatheGeometry)
  const mantlePts = [
    new THREE.Vector2(0.18 * baseScale, 0.56 * baseScale),
    new THREE.Vector2(0.37 * baseScale, 0.5 * baseScale),
    new THREE.Vector2(0.45 * baseScale, 0.36 * baseScale),
    new THREE.Vector2(0.42 * baseScale, 0.21 * baseScale),
    new THREE.Vector2(0.32 * baseScale, 0.16 * baseScale),
  ];
  const mantleMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(mantlePts, 16), robeMat));
  mantleMesh.scale.set(1.06, 1.0, 0.88);
  bodyPivot.add(mantleMesh);

  // Carved circular emblems on chest & both rounded shoulders (signature detail from reference!)
  const emblemGeo = new THREE.CylinderGeometry(0.11 * baseScale, 0.11 * baseScale, 0.032 * baseScale, 14);
  const chestEmblem = registerMesh(new THREE.Mesh(emblemGeo, emblemMat));
  chestEmblem.position.set(0.05 * baseScale, 0.36 * baseScale, 0.36 * baseScale);
  chestEmblem.rotation.x = Math.PI * 0.45;
  bodyPivot.add(chestEmblem);

  const shoulderEmblemR = registerMesh(new THREE.Mesh(emblemGeo, emblemMat));
  shoulderEmblemR.scale.setScalar(0.86);
  shoulderEmblemR.position.set(-0.36 * baseScale, 0.38 * baseScale, 0.16 * baseScale);
  shoulderEmblemR.rotation.set(0.32, -0.82, Math.PI * 0.46);
  bodyPivot.add(shoulderEmblemR);

  const shoulderEmblemL = registerMesh(new THREE.Mesh(emblemGeo, emblemMat));
  shoulderEmblemL.scale.setScalar(0.84);
  shoulderEmblemL.position.set(0.36 * baseScale, 0.38 * baseScale, 0.16 * baseScale);
  shoulderEmblemL.rotation.set(0.32, 0.82, -Math.PI * 0.46);
  bodyPivot.add(shoulderEmblemL);

  // Waist sash & twin rounded belt pouches (matching reference)
  const sash = registerMesh(
    new THREE.Mesh(new THREE.TorusGeometry(0.28 * baseScale, 0.052 * baseScale, 8, 16), darkSlateMat)
  );
  sash.rotation.x = Math.PI / 2;
  sash.position.y = -0.02 * baseScale;
  bodyPivot.add(sash);

  for (const side of [-1, 1] as const) {
    const pouch = registerMesh(
      new THREE.Mesh(new THREE.DodecahedronGeometry(0.135 * baseScale, 1), robeMat)
    );
    pouch.scale.set(1.05, 1.28, 0.72);
    pouch.position.set(side * 0.17 * baseScale, -0.09 * baseScale, 0.25 * baseScale);
    pouch.rotation.z = side * 0.16;
    bodyPivot.add(pouch);
  }

  // 2. Lower Shroud Skirt + Tattered Floating Strips + Tapered Spectral Tail Point (NO legs)
  const skirtPts = [
    new THREE.Vector2(0.28 * baseScale, -0.02 * baseScale),
    new THREE.Vector2(0.35 * baseScale, -0.24 * baseScale),
    new THREE.Vector2(0.41 * baseScale, -0.52 * baseScale),
    new THREE.Vector2(0.34 * baseScale, -0.62 * baseScale),
  ];
  const skirtMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 14), robeMat));
  bodyPivot.add(skirtMesh);

  // Tapered ghostly ectoplasm point extending downward below the shroud
  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, -0.5 * baseScale, 0);
  bodyPivot.add(tailTipPivot);

  const tailCone = registerMesh(
    new THREE.Mesh(new THREE.ConeGeometry(0.21 * baseScale, 0.62 * baseScale, 9), darkSlateMat)
  );
  tailCone.rotation.x = Math.PI;
  tailCone.position.y = -0.31 * baseScale;
  tailTipPivot.add(tailCone);

  // 10 tattered floating cloth strips flaring around the bottom hem
  const shroudStrips: THREE.Group[] = [];
  const stripCount = 10;
  for (let i = 0; i < stripCount; i++) {
    const a = (i / stripCount) * Math.PI * 2;
    const stripPivot = new THREE.Group();
    const r = 0.36 * baseScale;
    stripPivot.position.set(Math.cos(a) * r, -0.52 * baseScale, Math.sin(a) * r);
    stripPivot.rotation.y = -a + Math.PI * 0.5;

    const len = (0.34 + (i % 3) * 0.085) * baseScale;
    const width = (0.095 + (i % 2) * 0.03) * baseScale;
    const flare = i % 2 === 0 ? 0.22 : 0.42;

    const stripCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -len * 0.48, flare * 0.45 * baseScale),
      new THREE.Vector3(0, -len, flare * baseScale),
    ]);
    const stripGeo = new THREE.TubeGeometry(stripCurve, 6, width * 0.46, 5, false);
    stripGeo.scale(1.35, 1.0, 0.45);
    const stripMesh = registerMesh(new THREE.Mesh(stripGeo, i % 2 === 0 ? robeMat : darkSlateMat));
    stripPivot.add(stripMesh);

    bodyPivot.add(stripPivot);
    shroudStrips.push(stripPivot);
  }

  // 3. Head / Organic Wide-Brimmed Helmet & Radiating Curved Spectral Tentacles
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.64 * baseScale, 0.03 * baseScale);
  bodyPivot.add(headPivot);

  // Organic wide curved helm brim/collar
  const brimPts = [
    new THREE.Vector2(0.16 * baseScale, -0.02 * baseScale),
    new THREE.Vector2(0.32 * baseScale, 0.02 * baseScale),
    new THREE.Vector2(0.36 * baseScale, 0.09 * baseScale),
    new THREE.Vector2(0.24 * baseScale, 0.14 * baseScale),
  ];
  const brimMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(brimPts, 14), darkSlateMat));
  brimMesh.scale.set(1.12, 1.0, 0.92);
  brimMesh.rotation.x = 0.14;
  headPivot.add(brimMesh);

  // Sculpted organic domed skull/helm
  const helmDome = registerMesh(
    new THREE.Mesh(new THREE.DodecahedronGeometry(0.235 * baseScale, 2), helmMat)
  );
  helmDome.scale.set(0.95, 1.08, 1.14);
  helmDome.position.set(0, 0.17 * baseScale, 0.03 * baseScale);
  headPivot.add(helmDome);

  // Slight organic hooked nasal/mask beak ridge on the front
  const maskRidge = registerMesh(
    new THREE.Mesh(new THREE.ConeGeometry(0.08 * baseScale, 0.2 * baseScale, 6), helmMat)
  );
  maskRidge.position.set(0, 0.11 * baseScale, 0.24 * baseScale);
  maskRidge.rotation.x = Math.PI * 0.68;
  headPivot.add(maskRidge);

  // Shadowy eye hollows
  for (const side of [-1, 1] as const) {
    const eyeHollow = new THREE.Mesh(
      new THREE.SphereGeometry(0.044 * baseScale, 8, 6),
      hollowMat
    );
    eyeHollow.scale.set(1.15, 0.85, 0.6);
    eyeHollow.position.set(side * 0.082 * baseScale, 0.145 * baseScale, 0.215 * baseScale);
    headPivot.add(eyeHollow);
  }

  // 8 short curved spectral tentacles/ribbons radiating around the head & brim (signature reference silhouette!)
  const headTentacles: THREE.Group[] = [];
  const tentacleAngles = [-2.55, -2.05, -1.45, -0.82, 0.82, 1.45, 2.05, 2.55];
  for (let i = 0; i < tentacleAngles.length; i++) {
    const angle = tentacleAngles[i];
    const side = angle >= 0 ? 1 : -1;
    const tPivot = new THREE.Group();
    const ox = Math.sin(angle) * 0.23 * baseScale;
    const oz = Math.cos(angle) * 0.2 * baseScale;
    const oy = (0.14 + (i % 3) * 0.04) * baseScale;
    tPivot.position.set(ox, oy, oz);

    const outX = Math.sin(angle);
    const outZ = Math.cos(angle);
    const curlSign = i % 2 === 0 ? 1 : -1;
    const tLen = (0.28 + (i % 3) * 0.055) * baseScale;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(outX * tLen * 0.48, 0.05 * curlSign * baseScale, outZ * tLen * 0.48),
      new THREE.Vector3(
        outX * tLen * 0.88 + side * 0.04 * baseScale,
        -0.02 * curlSign * baseScale,
        outZ * tLen * 0.88
      ),
      new THREE.Vector3(
        outX * tLen * 1.05,
        0.11 * curlSign * baseScale,
        outZ * tLen * 0.96
      ),
    ]);
    const tMesh = registerMesh(
      new THREE.Mesh(new THREE.TubeGeometry(curve, 9, 0.022 * baseScale, 5, false), helmMat)
    );
    tPivot.add(tMesh);
    headPivot.add(tPivot);
    headTentacles.push(tPivot);
  }

  // 4. Articulated Arms with Gauntlets & One-Handed Straight Spectral Sword
  const buildGhostArm = (side: -1 | 1, holdsSword: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.4 * baseScale, 0.36 * baseScale, 0.02 * baseScale);

    const upper = registerMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.088 * baseScale, 0.072 * baseScale, 0.32 * baseScale, 8), robeMat)
    );
    upper.position.set(side * 0.04 * baseScale, -0.15 * baseScale, 0.02 * baseScale);
    upper.rotation.z = side * 0.16;
    pivot.add(upper);

    // Armored spectral gauntlet forearm
    const forearm = registerMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.074 * baseScale, 0.056 * baseScale, 0.32 * baseScale, 8), darkSlateMat)
    );
    forearm.position.set(side * 0.08 * baseScale, -0.42 * baseScale, holdsSword ? 0.1 * baseScale : 0.06 * baseScale);
    forearm.rotation.x = holdsSword ? -0.34 : -0.16;
    forearm.rotation.z = side * 0.08;
    pivot.add(forearm);

    if (!holdsSword) {
      // Clearly empty, clenched free gauntlet on the opposite side
      const fist = registerMesh(
        new THREE.Mesh(new THREE.DodecahedronGeometry(0.068 * baseScale, 0), darkSlateMat)
      );
      fist.position.set(side * 0.09 * baseScale, -0.57 * baseScale, 0.1 * baseScale);
      pivot.add(fist);
    }

    return pivot;
  };

  // Right arm (empty free gauntlet for balance) & Left arm (one-handed grip on the straight spectral sword)
  const armRPivot = buildGhostArm(-1, false);
  const armLPivot = buildGhostArm(1, true);
  bodyPivot.add(armRPivot);
  bodyPivot.add(armLPivot);

  // Straight slender spectral steel sword firmly gripped inside the left gauntlet hand
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.1 * baseScale, -0.57 * baseScale, 0.17 * baseScale);
  armLPivot.add(weaponPivot);

  // Sculpted armored gauntlet hand + curled fingers + thumb gripping directly around the hilt
  const gripPalm = registerMesh(
    new THREE.Mesh(new THREE.BoxGeometry(0.085 * baseScale, 0.095 * baseScale, 0.125 * baseScale), darkSlateMat)
  );
  gripPalm.position.set(0.015 * baseScale, 0.005 * baseScale, 0.02 * baseScale);
  weaponPivot.add(gripPalm);

  const curledFingers = registerMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.044 * baseScale, 0.042 * baseScale, 0.12 * baseScale, 7), helmMat)
  );
  curledFingers.rotation.x = Math.PI * 0.5;
  curledFingers.position.set(-0.028 * baseScale, -0.014 * baseScale, 0.025 * baseScale);
  weaponPivot.add(curledFingers);

  const gripThumb = registerMesh(
    new THREE.Mesh(new THREE.CapsuleGeometry(0.021 * baseScale, 0.055 * baseScale, 4, 6), helmMat)
  );
  gripThumb.rotation.x = Math.PI * 0.36;
  gripThumb.rotation.z = -0.35;
  gripThumb.position.set(-0.024 * baseScale, 0.036 * baseScale, 0.068 * baseScale);
  weaponPivot.add(gripThumb);

  const hilt = registerMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.022 * baseScale, 0.02 * baseScale, 0.25 * baseScale, 6), darkSlateMat)
  );
  hilt.rotation.x = Math.PI * 0.5;
  hilt.position.z = 0.02 * baseScale;
  weaponPivot.add(hilt);

  const pommel = registerMesh(
    new THREE.Mesh(new THREE.OctahedronGeometry(0.04 * baseScale, 0), helmMat)
  );
  pommel.position.z = -0.11 * baseScale;
  weaponPivot.add(pommel);

  const guard = registerMesh(
    new THREE.Mesh(new THREE.BoxGeometry(0.26 * baseScale, 0.034 * baseScale, 0.044 * baseScale), darkSlateMat)
  );
  guard.position.z = 0.145 * baseScale;
  weaponPivot.add(guard);

  // Slender tapered straight spectral blade extending cleanly forward out of the single gripping hand
  const bladeLen = 1.12 * baseScale;
  const blade = registerMesh(
    new THREE.Mesh(new THREE.BoxGeometry(0.064 * baseScale, 0.018 * baseScale, bladeLen), bladeMat)
  );
  blade.position.z = 0.16 * baseScale + bladeLen * 0.5;
  weaponPivot.add(blade);

  const bladeTip = registerMesh(
    new THREE.Mesh(new THREE.ConeGeometry(0.046 * baseScale, 0.21 * baseScale, 4), bladeMat)
  );
  bladeTip.rotation.x = Math.PI * 0.5;
  bladeTip.rotation.z = Math.PI * 0.25;
  bladeTip.scale.set(1.0, 1.0, 0.36);
  bladeTip.position.z = 0.16 * baseScale + bladeLen + 0.1 * baseScale;
  weaponPivot.add(bladeTip);

  // Subtle translucent spectral sword glow sheath (flares during slashes & feint lunge)
  const bladeAuraMat = new THREE.MeshBasicMaterial({
    color: 0xaad4e8,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const bladeAuraMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.11 * baseScale, 0.042 * baseScale, bladeLen + 0.18 * baseScale),
    bladeAuraMat
  );
  bladeAuraMesh.position.z = 0.18 * baseScale + (bladeLen + 0.1) * 0.5;
  weaponPivot.add(bladeAuraMesh);

  // Dummy empty leg pivots to satisfy RigHandles interface cleanly (ghost has no legs!)
  const legLPivot = new THREE.Group();
  const legRPivot = new THREE.Group();
  bodyPivot.add(legLPivot);
  bodyPivot.add(legRPivot);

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
    baseScale,
    swampCaveGhostRig: {
      spectralMats,
      bladeAuraMesh,
      bladeAuraMat,
      headTentacles,
      shroudStrips,
      tailTipPivot,
      baseOpacities,
    },
  };
}

/**
 * Lightweight spectral blue-grey possession aura attached to a reanimated Swamp Cave host.
 * Uses only translucent additive meshes (zero dynamic PointLights).
 */
export function createPossessionAuraGroup(scale = 1.0): PossessionAuraHandles {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x8fc5de,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.62 * scale, 1.08 * scale, 24),
    ringMat
  );
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.09;
  group.add(ringMesh);

  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xb7dff0,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const wispGeo = new THREE.OctahedronGeometry(0.14 * scale, 0);
  const wisps: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const w = new THREE.Mesh(wispGeo, wispMat);
    const a = (i / 6) * Math.PI * 2;
    w.position.set(Math.cos(a) * 0.72 * scale, 0.4 + (i % 3) * 0.42 * scale, Math.sin(a) * 0.72 * scale);
    group.add(w);
    wisps.push(w);
  }

  return { group, ringMesh, ringMat, wisps, wispMat };
}
