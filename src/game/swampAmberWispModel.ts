import * as THREE from 'three';
import type { RigHandles } from './models';

export interface SwampAmberWispRigHandles {
  bulbMesh: THREE.Mesh;
  bulbMat: THREE.MeshStandardMaterial;
  noduleMat: THREE.MeshStandardMaterial;
  heatHaloMesh: THREE.Mesh;
  heatHaloMat: THREE.MeshBasicMaterial;
  wingOuterL: THREE.Group;
  wingOuterR: THREE.Group;
  wingInnerL: THREE.Group;
  wingInnerR: THREE.Group;
  hangingTendrils: THREE.Group[];
  branchPivot: THREE.Group;
  branchFilaments: THREE.Group[];
}

let sharedAmberBulbTex: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
let sharedLeafWingTex: { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture } | null = null;

function getAmberBulbTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (sharedAmberBulbTex) return sharedAmberBulbTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Rich burnt-gold to ochre glowing amber gradient
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#7c4410');
  baseGrad.addColorStop(0.28, '#c9821e');
  baseGrad.addColorStop(0.56, '#e5aa32');
  baseGrad.addColorStop(0.82, '#a85a14');
  baseGrad.addColorStop(1, '#4f2608');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Organic amber honeycomb/pustule cells (matches the textured golden bulb core)
  for (let i = 0; i < 64; i++) {
    const cx = ((i * 67 + 23) % size);
    const cy = ((i * 97 + 19) % size);
    const r = 10 + (i % 16);

    const cellGrad = cCtx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 1, cx, cy, r);
    cellGrad.addColorStop(0, 'rgba(255, 224, 128, 0.85)');
    cellGrad.addColorStop(0.45, 'rgba(218, 146, 36, 0.58)');
    cellGrad.addColorStop(0.85, 'rgba(92, 46, 10, 0.62)');
    cellGrad.addColorStop(1, 'rgba(42, 20, 6, 0)');
    cCtx.fillStyle = cellGrad;
    cCtx.beginPath();
    cCtx.arc(cx, cy, r, 0, Math.PI * 2);
    cCtx.fill();

    const bGrad = bCtx.createRadialGradient(cx, cy, 1, cx, cy, r);
    bGrad.addColorStop(0, 'rgba(235, 235, 235, 0.72)');
    bGrad.addColorStop(0.8, 'rgba(90, 90, 90, 0.3)');
    bGrad.addColorStop(1, 'rgba(40, 40, 40, 0)');
    bCtx.fillStyle = bGrad;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine dark organic fissures & root-imprint lines
  cCtx.strokeStyle = 'rgba(32, 16, 6, 0.58)';
  bCtx.strokeStyle = 'rgba(25, 25, 25, 0.75)';
  for (let i = 0; i < 18; i++) {
    const sx = (i * 41) % size;
    cCtx.lineWidth = 1.6 + (i % 2);
    bCtx.lineWidth = 2.0;
    cCtx.beginPath();
    bCtx.beginPath();
    cCtx.moveTo(sx, 0);
    bCtx.moveTo(sx, 0);
    for (let y = 16; y <= size; y += 24) {
      const ox = sx + Math.sin(y * 0.045 + i * 1.3) * 18;
      cCtx.lineTo(ox, y);
      bCtx.lineTo(ox, y);
    }
    cCtx.stroke();
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  sharedAmberBulbTex = { map, bump };
  return sharedAmberBulbTex;
}

function getOrganicLeafWingTextures(): { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture } {
  if (sharedLeafWingTex) return sharedLeafWingTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const aCtx = alphaCanvas.getContext('2d')!;

  // Dried golden-brown organic leaf/membrane gradient
  const grad = cCtx.createLinearGradient(0, size, size * 0.75, 0);
  grad.addColorStop(0, '#5a3a18');
  grad.addColorStop(0.28, '#c89b3c');
  grad.addColorStop(0.62, '#a97128');
  grad.addColorStop(0.88, '#6e4519');
  grad.addColorStop(1, '#42280e');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = '#efefef';
  aCtx.fillRect(0, 0, size, size);

  // Subtle parchment/dried-leaf mottling
  for (let i = 0; i < 36; i++) {
    const px = (i * 83 + 17) % size;
    const py = (i * 59 + 29) % size;
    const rad = 12 + (i % 20);
    const tone = i % 3 === 0 ? 'rgba(225, 174, 72, 0.34)' : 'rgba(66, 38, 12, 0.32)';
    const g = cCtx.createRadialGradient(px, py, 1, px, py, rad);
    g.addColorStop(0, tone);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Dark organic leaf/insect venation branching from base
  cCtx.strokeStyle = 'rgba(34, 20, 8, 0.78)';
  cCtx.lineCap = 'round';
  for (let v = 0; v < 7; v++) {
    const frac = v / 6;
    cCtx.lineWidth = v === 3 ? 3.2 : 2.1;
    cCtx.beginPath();
    cCtx.moveTo(size * 0.14, size * 0.94);
    const cpX = size * (0.25 + frac * 0.45);
    const cpY = size * (0.58 - frac * 0.14);
    const endX = size * (0.16 + frac * 0.76);
    const endY = size * (0.06 + Math.abs(frac - 0.5) * 0.28);
    cCtx.quadraticCurveTo(cpX, cpY, endX, endY);
    cCtx.stroke();

    // Fine cross-veins
    cCtx.lineWidth = 1.05;
    for (let s = 1; s <= 4; s++) {
      const t = s / 5;
      const vx = (1 - t) * (1 - t) * (size * 0.14) + 2 * (1 - t) * t * cpX + t * t * endX;
      const vy = (1 - t) * (1 - t) * (size * 0.94) + 2 * (1 - t) * t * cpY + t * t * endY;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      cCtx.lineTo(vx + (v % 2 === 0 ? 18 : -18), vy - 14);
      cCtx.stroke();
    }
  }

  // Small weathered holes/tears in dried leaf edges (alpha cutout)
  aCtx.fillStyle = '#000000';
  for (let h = 0; h < 6; h++) {
    const hx = 36 + ((h * 53) % (size - 72));
    const hy = 24 + ((h * 41) % (size - 90));
    aCtx.beginPath();
    aCtx.ellipse(hx, hy, 4 + (h % 5), 2.5 + (h % 3), h * 0.7, 0, Math.PI * 2);
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alpha = new THREE.CanvasTexture(alphaCanvas);

  sharedLeafWingTex = { map, alpha };
  return sharedLeafWingTex;
}

function buildOuterLeafWingGeometry(mirrorX: 1 | -1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Elongated, irregular dried-leaf wing rising upward and sweeping outward
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.18 * mirrorX, 0.34, 0.36 * mirrorX, 0.74);
  shape.lineTo(0.46 * mirrorX, 1.06);
  shape.lineTo(0.39 * mirrorX, 1.24);
  shape.lineTo(0.48 * mirrorX, 1.48);
  shape.quadraticCurveTo(0.44 * mirrorX, 1.72, 0.32 * mirrorX, 1.88);
  shape.lineTo(0.24 * mirrorX, 1.66);
  shape.lineTo(0.18 * mirrorX, 1.46);
  shape.lineTo(0.22 * mirrorX, 1.22);
  shape.lineTo(0.11 * mirrorX, 0.88);
  shape.quadraticCurveTo(0.06 * mirrorX, 0.42, -0.02 * mirrorX, 0.06);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 6);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const hFrac = Math.max(0, Math.min(1, y / 1.9));
    // Natural leaf arch & gentle twist along its length
    const zCurve = -Math.sin(hFrac * Math.PI) * 0.16 + (x * mirrorX) * 0.12;
    pos.setZ(i, zCurve);
    uv.setXY(i, Math.min(1, Math.max(0, Math.abs(x) / 0.55)), Math.min(1, Math.max(0, 1 - hFrac)));
  }
  geo.computeVertexNormals();
  return geo;
}

function buildInnerLeafWingGeometry(mirrorX: 1 | -1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Shorter inner leaf wing with serrated/tattered tips
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.14 * mirrorX, 0.25, 0.24 * mirrorX, 0.54);
  shape.lineTo(0.28 * mirrorX, 0.78);
  shape.lineTo(0.2 * mirrorX, 0.96);
  shape.lineTo(0.12 * mirrorX, 0.82);
  shape.lineTo(0.06 * mirrorX, 0.9);
  shape.quadraticCurveTo(0.03 * mirrorX, 0.5, -0.01 * mirrorX, 0.08);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const hFrac = Math.max(0, Math.min(1, y / 0.98));
    pos.setZ(i, Math.sin(hFrac * Math.PI) * 0.1 - 0.04);
    uv.setXY(i, Math.min(1, Math.max(0, Math.abs(x) / 0.34)), Math.min(1, Math.max(0, 1 - hFrac)));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Second exclusive Poison Swamp creature ("Esporo Âmbar do Brejo"):
 * - Organic floating amber/burnt-gold emissive central bulb (zero PointLights)
 * - Dense web of dark-brown/black twisting roots hugging the bulb & dangling underneath
 * - Dotted with small glowing amber-orange nodules
 * - 4 organic dried-leaf/membrane wings (2 large outer + 2 smaller inner)
 * - Twisted lateral upper branch ending in flowing reddish-brown undulating filaments
 * - Ground circular contact shadow pinned at y = 0.03 for 45° depth readability
 */
export function createSwampAmberWispModel(isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const baseScale = isElite ? 1.2 : 1.05;
  const hitMeshes: THREE.Mesh[] = [];

  const { map: bulbMap, bump: bulbBump } = getAmberBulbTextures();
  const { map: wingMap, alpha: wingAlpha } = getOrganicLeafWingTextures();

  // Primary silhouette: Organic glowing amber bulb (no dynamic PointLight)
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xd9922b,
    map: bulbMap,
    bumpMap: bulbBump,
    bumpScale: 0.055,
    emissive: 0xc96c0e,
    emissiveIntensity: 0.58,
    roughness: 0.42,
    metalness: 0.08,
  });

  // Dark gnarled root/tendril material (matte organic contrast, roughness diff >= 0.4)
  const darkRootMat = new THREE.MeshStandardMaterial({
    color: 0x1a130e,
    roughness: 0.9,
    metalness: 0.03,
  });

  const branchBarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c22,
    roughness: 0.86,
    metalness: 0.04,
  });

  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0x6b2816,
    emissive: 0x3d1206,
    emissiveIntensity: 0.25,
    roughness: 0.72,
    metalness: 0.05,
  });

  // Glowing amber-orange nodules sprinkled along roots & neck
  const noduleMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xea580c,
    emissiveIntensity: 1.05,
    roughness: 0.3,
    metalness: 0.05,
  });

  // 4 Organic dried-leaf/membrane wings
  const outerWingMat = new THREE.MeshStandardMaterial({
    color: 0xc2933f,
    map: wingMap,
    alphaMap: wingAlpha,
    alphaTest: 0.28,
    emissive: 0x3d2208,
    emissiveIntensity: 0.16,
    roughness: 0.76,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const innerWingMat = new THREE.MeshStandardMaterial({
    color: 0xd9842b,
    map: wingMap,
    alphaMap: wingAlpha,
    alphaTest: 0.28,
    emissive: 0x7c3309,
    emissiveIntensity: 0.34,
    roughness: 0.68,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  // Soft emissive aura halo behind/around bulb during heat charge (additive, zero PointLights)
  const heatHaloMat = new THREE.MeshBasicMaterial({
    color: 0xff6b1a,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  // Direct-child ground circular contact shadow (stays flush on swamp ground)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.76 * baseScale, 20),
    new THREE.MeshBasicMaterial({
      color: 0x050705,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(baseScale);
  bodyPivot.position.y = 0.96 * baseScale;
  root.add(bodyPivot);

  // 1. Central Bulb Core (organic LatheGeometry teardrop/gourd profile)
  const bulbPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.44),
    new THREE.Vector2(0.22, -0.4),
    new THREE.Vector2(0.39, -0.24),
    new THREE.Vector2(0.45, -0.02),
    new THREE.Vector2(0.41, 0.22),
    new THREE.Vector2(0.27, 0.4),
    new THREE.Vector2(0.11, 0.52),
    new THREE.Vector2(0.01, 0.56),
  ];
  const bulbGeo = new THREE.LatheGeometry(bulbPoints, 18);
  const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
  bulbMesh.castShadow = true;
  bulbMesh.receiveShadow = true;
  bodyPivot.add(bulbMesh);
  hitMeshes.push(bulbMesh);

  // Subtle translucent inner-heat halo sphere around bulb (scales up while charging hot mist)
  const heatHaloMesh = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 12), heatHaloMat);
  heatHaloMesh.position.y = 0.02;
  heatHaloMesh.renderOrder = 4;
  bodyPivot.add(heatHaloMesh);

  // Dark gnarled stem/neck where wings & lateral branch emerge
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.42, 0),
    new THREE.Vector3(0.02, 0.56, 0.01),
    new THREE.Vector3(0, 0.72, -0.01),
  ]);
  const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.075, 7, false), darkRootMat);
  stemMesh.castShadow = true;
  bodyPivot.add(stemMesh);
  hitMeshes.push(stemMesh);

  // 2. Dense Wrapping Web of Dark Roots hugging the bulb from neck to underside
  const noduleGeo = new THREE.IcosahedronGeometry(0.042, 0);
  const wrapCount = 12;
  for (let i = 0; i < wrapCount; i++) {
    const baseAngle = (i / wrapCount) * Math.PI * 2;
    const twistDir = i % 2 === 0 ? 1 : -1;
    const pts: THREE.Vector3[] = [];
    const steps = 6;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps; // 0 = neck top, 1 = bottom root cluster
      const y = 0.64 - t * 1.12;
      // Follow bulb outer radius + subtle gap so dark roots visibly cage the glowing amber core
      const rProfile = Math.sin(Math.max(0.05, Math.min(0.98, t)) * Math.PI) * 0.47 + 0.06;
      const ang = baseAngle + twistDir * (t * 1.35 + Math.sin(t * Math.PI * 2 + i) * 0.25);
      pts.push(new THREE.Vector3(Math.cos(ang) * rProfile, y, Math.sin(ang) * rProfile));
    }
    const rootCurve = new THREE.CatmullRomCurve3(pts);
    const radius = i % 3 === 0 ? 0.032 : 0.022;
    const rootMesh = new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 12, radius, 5, false), darkRootMat);
    rootMesh.castShadow = true;
    bodyPivot.add(rootMesh);

    // Place small glowing amber-orange nodules along select wrapping roots
    if (i % 2 === 0) {
      const np = rootCurve.getPoint(0.28 + (i % 3) * 0.22);
      const nod = new THREE.Mesh(noduleGeo, noduleMat);
      nod.position.copy(np);
      nod.scale.setScalar(0.85 + (i % 3) * 0.28);
      bodyPivot.add(nod);
    }
  }

  // Extra horizontal criss-cross root rings around bulb belly for authentic tangled web
  for (let r = 0; r < 3; r++) {
    const yOff = -0.18 + r * 0.2;
    const ringR = 0.455 - Math.abs(r - 1) * 0.04;
    const ringPts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const wobbleY = yOff + Math.sin(a * 3 + r * 1.8) * 0.08;
      ringPts.push(new THREE.Vector3(Math.cos(a) * ringR, wobbleY, Math.sin(a) * ringR));
    }
    const ringCurve = new THREE.CatmullRomCurve3(ringPts, true);
    const ringMesh = new THREE.Mesh(new THREE.TubeGeometry(ringCurve, 18, 0.019, 5, true), darkRootMat);
    bodyPivot.add(ringMesh);
  }

  // Cluster of bright orange nodules around the dark neck collar (just like the reference)
  for (let n = 0; n < 5; n++) {
    const na = (n / 5) * Math.PI * 2 + 0.3;
    const nod = new THREE.Mesh(noduleGeo, noduleMat);
    nod.position.set(Math.cos(na) * 0.095, 0.52 + (n % 2) * 0.09, Math.sin(na) * 0.095);
    nod.scale.setScalar(0.95 + (n % 2) * 0.3);
    bodyPivot.add(nod);
  }

  // 3. Hanging Trailing Root Tendrils swaying below the bulb
  const hangingTendrils: THREE.Group[] = [];
  const tendrilCount = 9;
  for (let t = 0; t < tendrilCount; t++) {
    const pivot = new THREE.Group();
    const ang = (t / tendrilCount) * Math.PI * 2;
    const rAnchor = 0.14 + (t % 3) * 0.09;
    pivot.position.set(Math.cos(ang) * rAnchor, -0.34 - (t % 2) * 0.06, Math.sin(ang) * rAnchor);

    const len = 0.56 + (t % 4) * 0.16;
    // Sweep gracefully slightly backward/sideways like the drifting tendrils in the artwork
    const driftX = Math.cos(ang) * 0.16 + 0.24;
    const driftZ = Math.sin(ang) * 0.14 - 0.12;
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(driftX * 0.35, -len * 0.36, driftZ * 0.35),
      new THREE.Vector3(driftX * 0.72 + (t % 2 === 0 ? 0.08 : -0.06), -len * 0.72, driftZ * 0.65),
      new THREE.Vector3(driftX * 1.15, -len, driftZ * 0.9),
    ]);
    const tMesh = new THREE.Mesh(
      new THREE.TubeGeometry(tCurve, 10, 0.017 - (t % 2) * 0.004, 4, false),
      darkRootMat
    );
    pivot.add(tMesh);

    // Dotted glowing amber nodules on select trailing tendrils
    if (t % 2 === 0) {
      const np = tCurve.getPoint(0.45);
      const nod = new THREE.Mesh(noduleGeo, noduleMat);
      nod.position.copy(np);
      nod.scale.setScalar(0.72);
      pivot.add(nod);
    }

    bodyPivot.add(pivot);
    hangingTendrils.push(pivot);
  }

  // 4. Four Organic Wings (2 large elongated outer + 2 smaller inner) emerging from the top neck
  const wingOuterL = new THREE.Group();
  wingOuterL.position.set(-0.07, 0.66, -0.02);
  const outerLMesh = new THREE.Mesh(buildOuterLeafWingGeometry(-1), outerWingMat);
  outerLMesh.castShadow = true;
  wingOuterL.add(outerLMesh);
  hitMeshes.push(outerLMesh);
  bodyPivot.add(wingOuterL);

  const wingOuterR = new THREE.Group();
  wingOuterR.position.set(0.07, 0.66, -0.02);
  const outerRMesh = new THREE.Mesh(buildOuterLeafWingGeometry(1), outerWingMat);
  outerRMesh.castShadow = true;
  wingOuterR.add(outerRMesh);
  hitMeshes.push(outerRMesh);
  bodyPivot.add(wingOuterR);

  const wingInnerL = new THREE.Group();
  wingInnerL.position.set(-0.04, 0.68, 0.05);
  const innerLMesh = new THREE.Mesh(buildInnerLeafWingGeometry(-1), innerWingMat);
  innerLMesh.castShadow = true;
  wingInnerL.add(innerLMesh);
  bodyPivot.add(wingInnerL);

  const wingInnerR = new THREE.Group();
  wingInnerR.position.set(0.04, 0.68, 0.05);
  const innerRMesh = new THREE.Mesh(buildInnerLeafWingGeometry(1), innerWingMat);
  innerRMesh.castShadow = true;
  wingInnerR.add(innerRMesh);
  bodyPivot.add(wingInnerR);

  // 5. Twisted Lateral Upper Branch Appendage with flowing reddish-brown filaments
  const branchPivot = new THREE.Group();
  branchPivot.position.set(0.14, 0.68, -0.03);
  bodyPivot.add(branchPivot);

  const mainBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.32, 0.24, -0.04),
    new THREE.Vector3(0.68, 0.2, 0.06),
    new THREE.Vector3(0.95, -0.08, -0.02),
    new THREE.Vector3(1.16, -0.22, 0.05),
  ]);
  const mainBranchMesh = new THREE.Mesh(
    new THREE.TubeGeometry(mainBranchCurve, 14, 0.036, 6, false),
    branchBarkMat
  );
  mainBranchMesh.castShadow = true;
  branchPivot.add(mainBranchMesh);

  // Small forked twigs along the lateral branch
  const twig1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, 0.21, 0.05),
    new THREE.Vector3(0.84, 0.34, 0.09),
    new THREE.Vector3(1.02, 0.39, 0.04),
  ]);
  branchPivot.add(new THREE.Mesh(new THREE.TubeGeometry(twig1Curve, 6, 0.015, 4, false), branchBarkMat));

  const twig2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.82, 0.06, 0.01),
    new THREE.Vector3(0.98, 0.14, -0.08),
    new THREE.Vector3(1.1, 0.1, -0.13),
  ]);
  branchPivot.add(new THREE.Mesh(new THREE.TubeGeometry(twig2Curve, 6, 0.012, 4, false), branchBarkMat));

  // Glowing amber nodules perched on top of the lateral branch shoulder (matches reference)
  for (const frac of [0.22, 0.38, 0.54]) {
    const bp = mainBranchCurve.getPoint(frac);
    const bNod = new THREE.Mesh(noduleGeo, noduleMat);
    bNod.position.set(bp.x, bp.y + 0.04, bp.z);
    bNod.scale.setScalar(1.05 - frac * 0.4);
    branchPivot.add(bNod);
  }

  // Flowing reddish-brown filaments streaming from the tip of the lateral branch
  const branchFilaments: THREE.Group[] = [];
  const tipPos = mainBranchCurve.getPoint(1);
  for (let f = 0; f < 5; f++) {
    const fPivot = new THREE.Group();
    fPivot.position.copy(tipPos);
    const spreadY = (f - 2) * 0.065;
    const spreadZ = ((f % 3) - 1) * 0.08;
    const fLen = 0.46 + (f % 3) * 0.14;
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(fLen * 0.35, spreadY * 0.6 - 0.04, spreadZ * 0.5),
      new THREE.Vector3(fLen * 0.72, spreadY - 0.12, spreadZ),
      new THREE.Vector3(fLen, spreadY * 1.2 - 0.2, spreadZ * 0.7),
    ]);
    const fMesh = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 8, 0.011, 4, false), filamentMat);
    fPivot.add(fMesh);
    branchPivot.add(fPivot);
    branchFilaments.push(fPivot);
  }

  // Dummy required RigHandles pivots so engine interfaces remain cleanly satisfied
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.62, 0);
  bodyPivot.add(headPivot);
  const armLPivot = new THREE.Group();
  const armRPivot = new THREE.Group();
  const legLPivot = new THREE.Group();
  const legRPivot = new THREE.Group();
  const weaponPivot = new THREE.Group();
  bodyPivot.add(armLPivot, armRPivot, legLPivot, legRPivot, weaponPivot);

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
    swampAmberWispRig: {
      bulbMesh,
      bulbMat,
      noduleMat,
      heatHaloMesh,
      heatHaloMat,
      wingOuterL,
      wingOuterR,
      wingInnerL,
      wingInnerR,
      hangingTendrils,
      branchPivot,
      branchFilaments,
    },
  };
}
