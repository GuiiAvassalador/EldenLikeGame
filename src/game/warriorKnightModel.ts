import * as THREE from 'three';
import type { RigHandles } from './models';

interface WarriorKnightTextures {
  steelColor: THREE.CanvasTexture;
  steelBump: THREE.CanvasTexture;
  steelRough: THREE.CanvasTexture;
  chainmailColor: THREE.CanvasTexture;
  chainmailBump: THREE.CanvasTexture;
  clothColor: THREE.CanvasTexture;
  clothBump: THREE.CanvasTexture;
  leatherColor: THREE.CanvasTexture;
}

let cachedWarriorTextures: WarriorKnightTextures | null = null;

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates lightweight reusable procedural textures (256x256) for the Fallen Knight:
 * - Worn dark graphite steel with fine hammered grain & battle scratches
 * - Interlocking dark metallic chainmail weave
 * - Weathered off-white / grey-beige tattered linen with soot-stained edges
 * - Distressed dark brown leather for crossed belts & straps
 */
function getWarriorKnightTextures(): WarriorKnightTextures {
  if (cachedWarriorTextures) return cachedWarriorTextures;

  const size = 256;

  // 1. Worn Dark Graphite Steel (Color, Bump, Roughness)
  const [steelC, sCtx] = makeCanvas(size);
  const [steelB, sbCtx] = makeCanvas(size);
  const [steelR, srCtx] = makeCanvas(size);

  const grad = sCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#5a6069');
  grad.addColorStop(0.45, '#41464f');
  grad.addColorStop(1, '#2f343c');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, size, size);

  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, size, size);

  srCtx.fillStyle = '#6c6c6c';
  srCtx.fillRect(0, 0, size, size);

  // Hammered mottling & oxidation patches
  for (let i = 0; i < 420; i++) {
    const x = hash2(i, 1.3) * size;
    const y = hash2(i, 4.7) * size;
    const r = 3 + hash2(i, 8.2) * 14;
    const bright = hash2(i, 11.9) > 0.5;
    sCtx.fillStyle = bright ? 'rgba(135, 144, 158, 0.09)' : 'rgba(18, 20, 24, 0.14)';
    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fill();

    sbCtx.fillStyle = bright ? 'rgba(165, 165, 165, 0.12)' : 'rgba(95, 95, 95, 0.14)';
    sbCtx.beginPath();
    sbCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    sbCtx.fill();

    srCtx.fillStyle = bright ? 'rgba(90, 90, 90, 0.15)' : 'rgba(148, 148, 148, 0.16)';
    srCtx.beginPath();
    srCtx.arc(x, y, r, 0, Math.PI * 2);
    srCtx.fill();
  }

  // Fine sword scratches & worn metal edge glints
  for (let i = 0; i < 85; i++) {
    const x = hash2(i + 500, 2.1) * size;
    const y = hash2(i + 500, 7.4) * size;
    const len = 10 + hash2(i + 500, 3.8) * 34;
    const ang = -0.8 + hash2(i + 500, 9.5) * 1.6;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;

    sCtx.strokeStyle = 'rgba(180, 188, 198, 0.24)';
    sCtx.lineWidth = 0.8 + hash2(i, 17.1) * 0.9;
    sCtx.beginPath();
    sCtx.moveTo(x, y);
    sCtx.lineTo(ex, ey);
    sCtx.stroke();

    sbCtx.strokeStyle = 'rgba(40, 40, 40, 0.42)';
    sbCtx.lineWidth = 1.1;
    sbCtx.beginPath();
    sbCtx.moveTo(x, y);
    sbCtx.lineTo(ex, ey);
    sbCtx.stroke();

    srCtx.strokeStyle = 'rgba(55, 55, 55, 0.35)';
    srCtx.lineWidth = 1.0;
    srCtx.beginPath();
    srCtx.moveTo(x, y);
    srCtx.lineTo(ex, ey);
    srCtx.stroke();
  }

  // Subtle dark border seam shading for layered plate definition
  sCtx.strokeStyle = 'rgba(16, 18, 22, 0.38)';
  sCtx.lineWidth = 6;
  sCtx.strokeRect(3, 3, size - 6, size - 6);

  // 2. Interlocking Dark Chainmail (Color + Bump)
  const [mailC, mCtx] = makeCanvas(size);
  const [mailB, mbCtx] = makeCanvas(size);
  mCtx.fillStyle = '#12151a';
  mCtx.fillRect(0, 0, size, size);
  mbCtx.fillStyle = '#202020';
  mbCtx.fillRect(0, 0, size, size);

  const stepX = 12;
  const stepY = 10;
  for (let row = -1; row <= size / stepY + 1; row++) {
    const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
    for (let col = -1; col <= size / stepX + 1; col++) {
      const cx = col * stepX + offsetX;
      const cy = row * stepY;
      const tone = Math.floor(54 + hash2(col + row * 19, 3.1) * 32);

      // Ring shadow base
      mCtx.strokeStyle = `rgb(${tone - 18}, ${tone - 16}, ${tone - 12})`;
      mCtx.lineWidth = 2.6;
      mCtx.beginPath();
      mCtx.arc(cx, cy, 4.4, 0, Math.PI * 2);
      mCtx.stroke();

      // Upper metallic catchlight on each ring
      mCtx.strokeStyle = `rgb(${tone + 34}, ${tone + 38}, ${tone + 44})`;
      mCtx.lineWidth = 1.25;
      mCtx.beginPath();
      mCtx.arc(cx, cy - 0.5, 4.1, Math.PI * 1.1, Math.PI * 1.9);
      mCtx.stroke();

      mbCtx.strokeStyle = '#d4d4d4';
      mbCtx.lineWidth = 2.4;
      mbCtx.beginPath();
      mbCtx.arc(cx, cy, 4.3, 0, Math.PI * 2);
      mbCtx.stroke();
    }
  }

  // 3. Weathered Off-White / Grey-Beige Tattered Cloth (Color + Bump)
  const [clothC, cCtx] = makeCanvas(size);
  const [clothB, cbCtx] = makeCanvas(size);

  const clothGrad = cCtx.createLinearGradient(0, 0, 0, size);
  clothGrad.addColorStop(0, '#cfc7b9');
  clothGrad.addColorStop(0.62, '#b4ab9c');
  clothGrad.addColorStop(0.86, '#877e70');
  clothGrad.addColorStop(1, '#5d554a');
  cCtx.fillStyle = clothGrad;
  cCtx.fillRect(0, 0, size, size);

  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, size, size);

  // Coarse woven linen fibers
  for (let y = 0; y < size; y += 3) {
    const alpha = 0.05 + hash2(y, 1.7) * 0.06;
    cCtx.fillStyle = y % 6 === 0 ? `rgba(245, 240, 230, ${alpha})` : `rgba(48, 42, 34, ${alpha})`;
    cCtx.fillRect(0, y, size, 1.2);
    cbCtx.fillStyle = y % 6 === 0 ? 'rgba(205, 205, 205, 0.28)' : 'rgba(65, 65, 65, 0.25)';
    cbCtx.fillRect(0, y, size, 1.2);
  }
  for (let x = 0; x < size; x += 4) {
    const alpha = 0.04 + hash2(x, 6.3) * 0.05;
    cCtx.fillStyle = x % 8 === 0 ? `rgba(240, 234, 224, ${alpha})` : `rgba(42, 38, 32, ${alpha})`;
    cCtx.fillRect(x, 0, 1.3, size);
    cbCtx.fillStyle = x % 8 === 0 ? 'rgba(185, 185, 185, 0.22)' : 'rgba(80, 80, 80, 0.2)';
    cbCtx.fillRect(x, 0, 1.3, size);
  }

  // Subtle weathered dirt / fold shading blotches
  for (let i = 0; i < 95; i++) {
    const x = hash2(i + 200, 1.2) * size;
    const y = hash2(i + 200, 5.9) * size;
    const r = 6 + hash2(i + 200, 9.1) * 20;
    const dark = hash2(i + 200, 14.3) > 0.35;
    cCtx.fillStyle = dark ? 'rgba(54, 48, 40, 0.08)' : 'rgba(232, 225, 214, 0.07)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // 4. Distressed Dark Brown Leather
  const [leatherC, lCtx] = makeCanvas(size);
  lCtx.fillStyle = '#472f21';
  lCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 180; i++) {
    const x = hash2(i + 800, 2.2) * size;
    const y = hash2(i + 800, 6.7) * size;
    const w = 4 + hash2(i + 800, 4.1) * 18;
    const h = 1.5 + hash2(i + 800, 9.4) * 4;
    lCtx.fillStyle = hash2(i, 3.3) > 0.5 ? 'rgba(98, 66, 44, 0.16)' : 'rgba(26, 15, 10, 0.2)';
    lCtx.fillRect(x, y, w, h);
  }

  cachedWarriorTextures = {
    steelColor: finalizeTexture(steelC, true, 1, 1),
    steelBump: finalizeTexture(steelB, false, 1, 1),
    steelRough: finalizeTexture(steelR, false, 1, 1),
    chainmailColor: finalizeTexture(mailC, true, 2.2, 2.2),
    chainmailBump: finalizeTexture(mailB, false, 2.2, 2.2),
    clothColor: finalizeTexture(clothC, true, 1, 1),
    clothBump: finalizeTexture(clothB, false, 1.4, 1.4),
    leatherColor: finalizeTexture(leatherC, true, 1, 1),
  };

  return cachedWarriorTextures;
}

/**
 * Builds an irregular jagged cloth panel (for the tattered cape, chest scarf tail,
 * and hanging chainmail apron) with natural draping curvature and ragged hem teeth.
 */
function createTatteredDrapeGeometry(opts: {
  topWidth: number;
  bottomWidth: number;
  height: number;
  cols: number;
  rows: number;
  curveZ: number;
  archX: number;
  skewBottomX?: number;
  jaggedAmp: number;
  seed?: number;
}): THREE.BufferGeometry {
  const {
    topWidth,
    bottomWidth,
    height,
    cols,
    rows,
    curveZ,
    archX,
    skewBottomX = 0,
    jaggedAmp,
    seed = 1,
  } = opts;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows; // 0 = top, 1 = bottom
    const rowWidth = topWidth + (bottomWidth - topWidth) * v;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols; // 0 = left, 1 = right
      const uCentered = u - 0.5;
      const x = uCentered * rowWidth + skewBottomX * v;

      // Ragged saw-tooth & uneven tear depth concentrated toward the bottom edge
      const tearRaw =
        Math.sin(u * Math.PI * 5.0 + seed * 2.1) * 0.45 +
        Math.cos(u * Math.PI * 11.0 - seed * 1.3) * 0.35 +
        (hash2(c + seed * 17, 4.2) - 0.5) * 0.6;
      const tearWeight = v * v;
      const y = -v * height - tearWeight * jaggedAmp * (0.3 + tearRaw);

      // Gentle outward billow + subtle vertical pleat ripples
      const pleat = Math.sin(u * Math.PI * 4.0 + seed) * 0.022 * v;
      const arch = -(uCentered * uCentered) * archX * (0.55 + 0.45 * v);
      const z = curveZ * v * v + arch + pleat;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c;
      const i1 = i0 + 1;
      const i2 = i0 + (cols + 1);
      const i3 = i2 + 1;
      indices.push(i0, i2, i1, i1, i2, i3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a faceted cylindrical Great Helm shell with a subtle medieval prow/keel ridge
 * down the front (+Z) face and flat top crown.
 */
function createGreatHelmShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.168, 0.184, 0.365, 16, 4, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Subtle angular front keel ridge (+Z) and slight cheek narrowing near chin
    if (z > 0.01) {
      const centerFactor = Math.max(0, 1 - Math.abs(x) / 0.17);
      z += centerFactor * 0.028;
    }
    if (y < -0.05) {
      const lowerT = (-y - 0.05) / 0.14;
      x *= 1 - lowerT * 0.06;
      if (z > 0.02) {
        y -= Math.max(0, 1 - Math.abs(x) / 0.15) * 0.028 * lowerT;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a tapered anatomical dark-steel cuirass (broad chest tapering cleanly to waist
 * with a raised central ridge).
 */
function createCuirassGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.285, 0.215, 0.50, 12, 4, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    // Broaden X relative to Z for heroic armored torso silhouette
    x *= 1.12;
    z *= 0.80;
    // Slight chest swell & central sternum ridge in upper front
    const chestBand = Math.max(0, 1 - Math.abs(y - 0.09) / 0.24);
    if (z > 0) {
      const keel = Math.max(0, 1 - Math.abs(x) / 0.22);
      z += chestBand * (0.045 + keel * 0.032);
    } else {
      z -= chestBand * 0.02;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an angular armored hip tasset plate that flares slightly outward over the thigh.
 */
function createTassetPlateGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.095, 0.0);
  shape.lineTo(0.095, 0.0);
  shape.lineTo(0.115, -0.19);
  shape.lineTo(0.025, -0.255);
  shape.lineTo(-0.085, -0.21);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.014);
  return geo;
}

/**
 * Builds a sharp pointed faceted medieval knee guard (poleyn).
 */
function createPoleynGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.095);
  shape.lineTo(0.082, 0.02);
  shape.lineTo(0.068, -0.068);
  shape.lineTo(0, -0.105);
  shape.lineTo(-0.068, -0.068);
  shape.lineTo(-0.082, 0.02);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.018);
  return geo;
}

export interface CreateWarriorKnightParams {
  isPartner: boolean;
  contactShadow: THREE.Mesh;
  createDefaultSword: (hitMeshes: THREE.Mesh[]) => THREE.Group;
}

/**
 * Builds the upgraded Fallen Knight / Great Helm 3D Warrior rig matching the reference art:
 * - Enclosed flat-top dark steel Great Helm (cross/T front band, eye slit, rivets, breathing slots)
 * - Draped off-white/grey-beige tattered scarf & long sweeping ragged cape
 * - Sculpted dark graphite cuirass & overlapping layered pauldrons with subtle metal spikes
 * - Chainmail sleeves, angular couters, spiked vambraces, articulated gauntlets
 * - Crossed double dark brown leather belts, angular hip tassets & central triangular chainmail apron
 * - Armored thighs, pointed poleyns, sculpted greaves & tapered armored sabatons
 * Preserves 100% of RigHandles pivots, weapon sockets, cosmetic sockets & collision height.
 */
export function createWarriorKnightModel(params: CreateWarriorKnightParams): RigHandles {
  const { isPartner, contactShadow, createDefaultSword } = params;
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const tex = getWarriorKnightTextures();

  const reg = <T extends THREE.Mesh>(mesh: T, cast = true): T => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Per-rig materials (safe to dispose on preview teardown, sharing cached lightweight CanvasTextures)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xbac2cc,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.022,
    roughnessMap: tex.steelRough,
    metalness: 0.72,
    roughness: 0.42,
  });

  const steelTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7e0,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.018,
    metalness: 0.8,
    roughness: 0.34,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x7e8690,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.02,
    metalness: 0.68,
    roughness: 0.48,
  });

  const chainmailMat = new THREE.MeshStandardMaterial({
    color: 0xc8d0da,
    map: tex.chainmailColor,
    bumpMap: tex.chainmailBump,
    bumpScale: 0.036,
    metalness: 0.76,
    roughness: 0.46,
    side: THREE.DoubleSide,
  });

  const clothMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    map: tex.clothColor,
    bumpMap: tex.clothBump,
    bumpScale: 0.028,
    metalness: 0.04,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  const clothShadowMat = new THREE.MeshStandardMaterial({
    color: 0xd4cbc0,
    map: tex.clothColor,
    bumpMap: tex.clothBump,
    bumpScale: 0.028,
    metalness: 0.04,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0xc2a38d,
    map: tex.leatherColor,
    metalness: 0.1,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  const darkLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x7e6452,
    map: tex.leatherColor,
    metalness: 0.08,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });

  const slitVoidMat = new THREE.MeshBasicMaterial({
    color: 0x060709,
  });

  root.add(contactShadow);

  // Subtle player indicator ring on ground (matches all other hero classes)
  const ringGeo = new THREE.RingGeometry(0.68, 0.8, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: isPartner ? 0x38bdf8 : 0xfbbf24,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const playerRing = new THREE.Mesh(ringGeo, ringMat);
  playerRing.position.y = 0.095;
  playerRing.renderOrder = 3;
  root.add(playerRing);

  // ============================================================================
  // BODY PIVOT (Matches y = 0.72 baseline in engine.ts animateRig)
  // ============================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Pelvis / Armored Under-Gambeson (stays on bodyPivot so hips twist independently from upper torso)
  const pelvis = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.235, 0.22, 10), darkSteelMat));
  pelvis.scale.set(1.1, 1, 0.82);
  pelvis.position.y = 0.04;
  bodyPivot.add(pelvis);

  // Subtle waist fauld plate bands bridging cuirass & belts
  const fauldBand = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.252, 0.11, 12), darkSteelMat));
  fauldBand.scale.set(1.12, 1, 0.82);
  fauldBand.position.y = 0.16;
  bodyPivot.add(fauldBand);

  // Articulated Upper Torso Pivot (enables true spine counter-rotation, breathing & dynamic lean)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  // Sculpted Dark Graphite Plate Cuirass (Chest + Backplate)
  const cuirass = reg(new THREE.Mesh(createCuirassGeometry(), steelMat));
  cuirass.position.y = 0.27;
  torsoPivot.add(cuirass);

  // Subtle shoulder collar guard plates under the scarf
  const gorget = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.28, 0.13, 12), darkSteelMat));
  gorget.scale.set(1.14, 1, 0.86);
  gorget.position.y = 0.53;
  torsoPivot.add(gorget);

  // ============================================================================
  // DOUBLE ASYMMETRIC DARK BROWN LEATHER BELTS, TASSETS & CHAINMAIL APRON
  // ============================================================================
  const beltUpper = reg(new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.032, 7, 18), leatherMat));
  beltUpper.rotation.x = Math.PI / 2 + 0.05;
  beltUpper.scale.set(1.08, 0.84, 1.0);
  beltUpper.position.set(0, 0.18, 0.01);
  bodyPivot.add(beltUpper);

  const beltLower = reg(new THREE.Mesh(new THREE.TorusGeometry(0.264, 0.03, 7, 18), leatherMat));
  beltLower.rotation.x = Math.PI / 2 - 0.1;
  beltLower.rotation.y = 0.14;
  beltLower.scale.set(1.09, 0.85, 1.0);
  beltLower.position.set(0, 0.125, 0.012);
  bodyPivot.add(beltLower);

  // Iron Belt Buckle & Hanging Leather Strap End (offset slightly right of center like reference)
  const buckle = reg(new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.072, 0.034), steelTrimMat));
  buckle.position.set(0.065, 0.165, 0.228);
  buckle.rotation.z = -0.1;
  bodyPivot.add(buckle);

  const buckleCenter = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.04, 0.038), darkLeatherMat);
  buckleCenter.position.set(0.065, 0.165, 0.228);
  bodyPivot.add(buckleCenter);

  const beltTail = reg(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.018), leatherMat));
  beltTail.position.set(0.01, 0.08, 0.232);
  beltTail.rotation.z = 0.34;
  beltTail.rotation.x = -0.1;
  bodyPivot.add(beltTail);

  // Small vertical leather suspension straps for the hip tassets
  const strapPositions: Array<[number, number, number]> = [
    [-0.17, 0.09, 0.165],
    [-0.25, 0.09, 0.065],
    [0.17, 0.09, 0.165],
    [0.25, 0.09, 0.065],
  ];
  const strapGeo = new THREE.BoxGeometry(0.032, 0.11, 0.018);
  for (const [sx, sy, sz] of strapPositions) {
    const strap = reg(new THREE.Mesh(strapGeo, leatherMat), false);
    strap.position.set(sx, sy, sz);
    strap.rotation.y = Math.atan2(sx, sz);
    bodyPivot.add(strap);
  }

  // Angular Dark Steel Hip Tassets (Left & Right) + Tattered Dark Leather Hip Under-Skirts
  const tassetGeo = createTassetPlateGeometry();
  const sideSkirtGeo = createTatteredDrapeGeometry({
    topWidth: 0.24,
    bottomWidth: 0.3,
    height: 0.36,
    cols: 5,
    rows: 4,
    curveZ: 0.04,
    archX: 0.05,
    jaggedAmp: 0.05,
    seed: 3,
  });

  for (const side of [-1, 1] as const) {
    const tasset = reg(new THREE.Mesh(tassetGeo, steelMat));
    tasset.position.set(side * 0.23, 0.11, 0.09);
    tasset.rotation.y = side * 0.85;
    tasset.rotation.x = -0.16;
    bodyPivot.add(tasset);

    // Subtle steel edge trim strip along tasset top
    const tassetRiv = reg(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.034), steelTrimMat), false);
    tassetRiv.position.set(side * 0.228, 0.105, 0.092);
    tassetRiv.rotation.y = side * 0.85;
    bodyPivot.add(tassetRiv);

    const leatherSkirt = reg(new THREE.Mesh(sideSkirtGeo, darkLeatherMat));
    leatherSkirt.position.set(side * 0.22, 0.10, 0.02);
    leatherSkirt.rotation.y = side * 1.15;
    leatherSkirt.rotation.x = -0.1;
    bodyPivot.add(leatherSkirt);
  }

  // Central Triangular Dark Chainmail Apron Hanging Between the Legs
  const mailApronGeo = createTatteredDrapeGeometry({
    topWidth: 0.25,
    bottomWidth: 0.15,
    height: 0.36,
    cols: 6,
    rows: 5,
    curveZ: 0.02,
    archX: 0.04,
    jaggedAmp: 0.055,
    seed: 7,
  });
  const mailApronFront = reg(new THREE.Mesh(mailApronGeo, chainmailMat));
  mailApronFront.position.set(0, 0.09, 0.205);
  mailApronFront.rotation.x = -0.06;
  bodyPivot.add(mailApronFront);

  const mailApronBack = reg(new THREE.Mesh(mailApronGeo, chainmailMat));
  mailApronBack.position.set(0, 0.08, -0.185);
  mailApronBack.rotation.y = Math.PI;
  mailApronBack.rotation.x = -0.08;
  bodyPivot.add(mailApronBack);

  // ============================================================================
  // SIGNATURE WEATHERED OFF-WHITE / GREY-BEIGE DRAPED SCARF & TWO-TIER RAGGED CAPE
  // ============================================================================
  // Layered chunky folded scarf coils around neck & upper chest
  const scarfCoil1 = reg(new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.072, 9, 20), clothMat));
  scarfCoil1.rotation.x = Math.PI / 2 + 0.14;
  scarfCoil1.rotation.y = -0.08;
  scarfCoil1.scale.set(1.16, 0.96, 1.05);
  scarfCoil1.position.set(-0.01, 0.58, 0.02);
  torsoPivot.add(scarfCoil1);

  const scarfCoil2 = reg(new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.065, 9, 20), clothShadowMat));
  scarfCoil2.rotation.x = Math.PI / 2 + 0.22;
  scarfCoil2.rotation.y = 0.1;
  scarfCoil2.scale.set(1.18, 0.95, 1.0);
  scarfCoil2.position.set(-0.015, 0.51, 0.035);
  torsoPivot.add(scarfCoil2);

  // Extra asymmetric cloth shoulder drape sweeping over the left shoulder (-X) into the cape
  const shoulderDrape = reg(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.056, 8, 16, Math.PI * 1.18), clothMat));
  shoulderDrape.position.set(-0.22, 0.54, -0.01);
  shoulderDrape.rotation.set(0.32, -0.45, 0.62);
  torsoPivot.add(shoulderDrape);

  // Jagged Tattered Front Scarf Tail Draping Asymmetrically Down the Chest (reactive secondary pivot!)
  const scarfTailPivot = new THREE.Group();
  scarfTailPivot.position.set(-0.02, 0.52, 0.245);
  torsoPivot.add(scarfTailPivot);

  const scarfFrontTailGeo = createTatteredDrapeGeometry({
    topWidth: 0.44,
    bottomWidth: 0.12,
    height: 0.42,
    cols: 8,
    rows: 6,
    curveZ: 0.03,
    archX: 0.18,
    skewBottomX: -0.07,
    jaggedAmp: 0.068,
    seed: 11,
  });
  const scarfFrontTail = reg(new THREE.Mesh(scarfFrontTailGeo, clothMat));
  scarfFrontTail.rotation.x = -0.06;
  scarfTailPivot.add(scarfFrontTail);

  // Two-Tier Flowing Long Ragged Cape (upper capeMesh + delayed lower capeMidPivot for organic billowing)
  const capePivot = new THREE.Group();
  capePivot.position.set(-0.04, 0.54, -0.17);
  torsoPivot.add(capePivot);

  const upperCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.56,
    bottomWidth: 0.72,
    height: 0.48,
    cols: 10,
    rows: 4,
    curveZ: -0.08,
    archX: -0.11,
    skewBottomX: -0.06,
    jaggedAmp: 0.018,
    seed: 21,
  });
  const capeMesh = reg(new THREE.Mesh(upperCapeGeo, clothMat));
  capeMesh.rotation.x = 0.06;
  capePivot.add(capeMesh);

  // Upper overlapping asymmetrical left-sweeping cloak wing (parented to capeMesh so cosmetic hide toggles all!)
  const upperWingCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.30,
    bottomWidth: 0.39,
    height: 0.46,
    cols: 6,
    rows: 4,
    curveZ: -0.07,
    archX: -0.07,
    skewBottomX: -0.09,
    jaggedAmp: 0.018,
    seed: 33,
  });
  const upperWingCape = reg(new THREE.Mesh(upperWingCapeGeo, clothShadowMat));
  upperWingCape.position.set(-0.22, -0.01, 0.03);
  upperWingCape.rotation.set(0.06, -0.34, -0.1);
  capeMesh.add(upperWingCape);

  // Articulated Lower Ragged Cape Tier (parented under capeMesh so hiding cape hides both seamlessly)
  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(-0.06, -0.45, -0.08);
  capeMesh.add(capeMidPivot);

  const lowerCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.72,
    bottomWidth: 0.88,
    height: 0.64,
    cols: 10,
    rows: 6,
    curveZ: -0.15,
    archX: -0.12,
    skewBottomX: -0.09,
    jaggedAmp: 0.125,
    seed: 29,
  });
  const lowerCapeMesh = reg(new THREE.Mesh(lowerCapeGeo, clothMat));
  capeMidPivot.add(lowerCapeMesh);

  const lowerWingCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.38,
    bottomWidth: 0.48,
    height: 0.60,
    cols: 6,
    rows: 5,
    curveZ: -0.13,
    archX: -0.08,
    skewBottomX: -0.14,
    jaggedAmp: 0.13,
    seed: 37,
  });
  const lowerWingCape = reg(new THREE.Mesh(lowerWingCapeGeo, clothShadowMat));
  lowerWingCape.position.set(-0.24, 0.01, 0.04);
  lowerWingCape.rotation.set(0.05, -0.32, -0.08);
  capeMidPivot.add(lowerWingCape);

  // ============================================================================
  // HEAD PIVOT: ENCLOSED FLAT-TOP DARK STEEL GREAT HELM + CHAINMAIL COIF
  // ============================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.62, 0);
  torsoPivot.add(headPivot);

  // Dark Chainmail Neck Coif tucked beneath the helm
  const neckCoif = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.178, 0.17, 12), chainmailMat));
  neckCoif.position.y = 0.05;
  headPivot.add(neckCoif);

  // Dark inner void core so visor slit & breathing slots read with real hollow depth
  const helmCore = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.168, 0.33, 12), slitVoidMat);
  helmCore.position.y = 0.255;
  headPivot.add(helmCore);

  // Great Helm Flat-Topped Cylindrical Steel Shell (100% enclosed, zero exposed face)
  const helmShell = reg(new THREE.Mesh(createGreatHelmShellGeometry(), steelMat));
  helmShell.position.y = 0.265;
  headPivot.add(helmShell);

  // Upper Crown Rim Band & Rivets along the top edge
  const crownRim = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.178, 0.034, 16), steelTrimMat));
  crownRim.position.y = 0.422;
  headPivot.add(crownRim);

  const rivetGeo = new THREE.SphereGeometry(0.011, 6, 5);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rx = Math.sin(a) * 0.178;
    const rz = Math.cos(a) * 0.178 + (Math.cos(a) > 0 ? Math.cos(a) * 0.018 : 0);
    const rivet = reg(new THREE.Mesh(rivetGeo, steelTrimMat), false);
    rivet.position.set(rx, 0.422, rz);
    headPivot.add(rivet);
  }

  // Reinforced Cross / T-Face Plate Band (Vertical nose spine + horizontal visor brow bar)
  const crossVertical = reg(new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.37, 0.036), steelTrimMat));
  crossVertical.position.set(0, 0.258, 0.194);
  headPivot.add(crossVertical);

  const crossHorizontal = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.188, 0.036, 16, 1, false, -Math.PI * 0.46, Math.PI * 0.92), steelTrimMat));
  crossHorizontal.position.set(0, 0.295, 0.014);
  headPivot.add(crossHorizontal);

  // Narrow Horizontal Eye Slit (Dark recessed slot left & right of central cross bar)
  const eyeSlitL = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.022), slitVoidMat);
  eyeSlitL.position.set(-0.072, 0.273, 0.188);
  eyeSlitL.rotation.y = -0.28;
  const eyeSlitR = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.022), slitVoidMat);
  eyeSlitR.position.set(0.072, 0.273, 0.188);
  eyeSlitR.rotation.y = 0.28;
  headPivot.add(eyeSlitL, eyeSlitR);

  // Lower Cheek Vertical Breathing Slits (2 rows x 3 slots on each cheek flanking the cross spine)
  const breathGeo = new THREE.BoxGeometry(0.011, 0.044, 0.016);
  for (const side of [-1, 1] as const) {
    for (let col = 0; col < 3; col++) {
      const ang = side * (0.21 + col * 0.18);
      const bx = Math.sin(ang) * 0.191;
      const bz = Math.cos(ang) * 0.191 + (1 - col * 0.28) * 0.016;
      for (const rowY of [0.205, 0.145]) {
        const slot = new THREE.Mesh(breathGeo, slitVoidMat);
        slot.position.set(bx, rowY, bz);
        slot.rotation.y = ang;
        headPivot.add(slot);
      }
    }
  }

  // ============================================================================
  // ARMS: LAYERED SPIKED PAULDRONS, CHAINMAIL SLEEVES, COUTERS, ELBOW PIVOT, SPIKED VAMBRACES & GAUNTLETS
  // ============================================================================
  const buildArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.375, 0.49, 0);
    torsoPivot.add(armPivot);

    // Upper Layered Pauldron Group (attached to armPivot so it articulates naturally during combos!)
    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.02, 0.045, 0);
    armPivot.add(pauldronGroup);

    // Main curved pauldron dome (layered plates, NOT a plain sphere)
    const pauldronDome = reg(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
        steelMat
      )
    );
    pauldronDome.scale.set(1.06, 0.92, 1.12);
    pauldronDome.rotation.z = -side * 0.42;
    pauldronGroup.add(pauldronDome);

    // Raised collar lip flange on inner-top edge of pauldron
    const pauldronFlange = reg(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 6, 12, Math.PI * 0.95), steelTrimMat));
    pauldronFlange.position.set(-side * 0.05, 0.06, 0);
    pauldronFlange.rotation.set(Math.PI / 2, side * 0.8, Math.PI * 0.5);
    pauldronGroup.add(pauldronFlange);

    // 3 Overlapping Cascading Pauldron Lames (segmented shoulder armor plates)
    for (let l = 0; l < 3; l++) {
      const lame = reg(
        new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.132 - l * 0.01,
            0.142 - l * 0.01,
            0.056,
            10,
            1,
            false,
            side > 0 ? -Math.PI * 0.25 : Math.PI * 0.25,
            Math.PI * 1.15
          ),
          l % 2 === 0 ? darkSteelMat : steelMat
        )
      );
      lame.position.set(side * (0.045 - l * 0.008), -0.045 - l * 0.048, 0);
      lame.rotation.z = -side * (0.22 - l * 0.04);
      pauldronGroup.add(lame);
    }

    // Subtle dark metallic conical spikes studding the pauldron dome (faithful to reference!)
    const pSpikeGeo = new THREE.ConeGeometry(0.02, 0.072, 6);
    const pSpikeOffsets: Array<[number, number, number, number, number]> = [
      [side * 0.135, 0.075, 0.0, 0, -side * 1.05],
      [side * 0.115, 0.05, 0.09, 0.52, -side * 0.92],
      [side * 0.115, 0.05, -0.09, -0.52, -side * 0.92],
    ];
    for (const [sx, sy, sz, rx, rz] of pSpikeOffsets) {
      const spike = reg(new THREE.Mesh(pSpikeGeo, steelTrimMat), false);
      spike.position.set(sx, sy, sz);
      spike.rotation.set(rx, 0, rz);
      pauldronGroup.add(spike);
    }

    // Upper Arm Dark Chainmail Sleeve peeking below pauldron lames
    const chainSleeve = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.23, 10), chainmailMat));
    chainSleeve.position.set(0, -0.13, 0);
    armPivot.add(chainSleeve);

    // Chainmail elbow core sphere so flexing the forearm never opens a gap
    const elbowCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 6), chainmailMat), false);
    elbowCore.position.set(0, -0.23, 0);
    armPivot.add(elbowCore);

    // Angular Winged Elbow Guard (Couter)
    const couter = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.092, 0), steelMat));
    couter.scale.set(1.15, 0.95, 1.05);
    couter.position.set(side * 0.028, -0.23, -0.015);
    couter.rotation.z = side * 0.35;
    armPivot.add(couter);

    // Articulated Forearm Elbow Pivot
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    armPivot.add(elbowPivot);

    // Tapered Dark Steel Vambrace (Forearm Armor)
    const vambrace = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.068, 0.21, 10), steelMat));
    vambrace.position.set(0, -0.09, 0.02);
    vambrace.rotation.x = -0.12;
    elbowPivot.add(vambrace);

    // Leather forearm binding straps
    const strapTop = reg(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 6, 12), leatherMat), false);
    strapTop.rotation.x = Math.PI / 2 - 0.12;
    strapTop.position.set(0, -0.04, 0.015);
    const strapBot = reg(new THREE.Mesh(new THREE.TorusGeometry(0.073, 0.012, 6, 12), leatherMat), false);
    strapBot.rotation.x = Math.PI / 2 - 0.12;
    strapBot.position.set(0, -0.13, 0.026);
    elbowPivot.add(strapTop, strapBot);

    // 3 Small Forearm Vambrace Ridge Spikes along outer edge
    const vSpikeGeo = new THREE.ConeGeometry(0.013, 0.048, 5);
    for (let s = 0; s < 3; s++) {
      const vSpike = reg(new THREE.Mesh(vSpikeGeo, steelTrimMat), false);
      vSpike.position.set(side * (0.086 - s * 0.004), -0.035 - s * 0.052, 0.01 + s * 0.008);
      vSpike.rotation.z = -side * 1.48;
      elbowPivot.add(vSpike);
    }

    // Articulated Armored Gauntlet & Plated Hand
    const gauntletCuff = reg(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.115), darkSteelMat));
    gauntletCuff.position.set(0, -0.195, 0.055);
    elbowPivot.add(gauntletCuff);

    const knucklePlate = reg(new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.045, 0.095), steelTrimMat));
    knucklePlate.position.set(0, -0.225, 0.085);
    elbowPivot.add(knucklePlate);

    return { armPivot, elbowPivot };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  const armLPivot = armL.armPivot;
  const armRPivot = armR.armPivot;
  const elbowLPivot = armL.elbowPivot;
  const elbowRPivot = armR.elbowPivot;

  // Primary Weapon Pivot on Right Hand (exact same rest offset from shoulder: -0.23 + -0.19 = -0.42!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.19, 0.12);
  elbowRPivot.add(weaponPivot);

  const defaultWeaponGroup = new THREE.Group();
  defaultWeaponGroup.name = 'defaultClassWeapon';
  weaponPivot.add(defaultWeaponGroup);
  defaultWeaponGroup.add(createDefaultSword(hitMeshes));

  // ============================================================================
  // LEGS: ARMORED THIGHS, KNEE PIVOT, POINTED POLEYNS, SCULPTED GREAVES & TAPERED SABATONS
  // ============================================================================
  const poleynGeo = createPoleynGeometry();

  const buildLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.145, 0.0, 0);
    bodyPivot.add(legPivot);

    // Dark Armored Thigh (Cuisse) over dark chainmail/leather base
    const thigh = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.086, 0.34, 10), darkSteelMat));
    thigh.position.set(0, -0.17, 0);
    legPivot.add(thigh);

    // Outer thigh plate reinforcement
    const cuissePlate = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.092, 0.25, 8, 1, false, -Math.PI * 0.45, Math.PI * 0.9), steelMat));
    cuissePlate.position.set(0, -0.18, 0.015);
    legPivot.add(cuissePlate);

    // Dark armored knee core so knee bending stays solid and seamless
    const kneeCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.084, 8, 6), chainmailMat), false);
    kneeCore.position.set(0, -0.345, 0);
    legPivot.add(kneeCore);

    // Articulated Knee Pivot (rotates +X to flex shin backward naturally!)
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);
    legPivot.add(kneePivot);

    // Sharp Pointed / Faceted Knee Guard (Poleyn)
    const poleyn = reg(new THREE.Mesh(poleynGeo, steelTrimMat));
    poleyn.position.set(0, 0.0, 0.088);
    poleyn.rotation.x = 0.08;
    kneePivot.add(poleyn);

    // Small lateral knee wing fin
    const kneeWing = reg(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.08, 0.06), darkSteelMat), false);
    kneeWing.position.set(side * 0.084, 0.0, 0.03);
    kneeWing.rotation.y = side * 0.4;
    kneePivot.add(kneeWing);

    // Sculpted Tapered Shin Greave
    const greave = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.068, 0.30, 10), steelMat));
    greave.position.set(0, -0.165, 0.005);
    kneePivot.add(greave);

    // Raised vertical shin ridge on front of greave
    const shinRidge = reg(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.26, 0.042), steelTrimMat), false);
    shinRidge.position.set(0, -0.165, 0.072);
    kneePivot.add(shinRidge);

    // Armored Sabaton (Sleek Tapered Medieval Boot — completely replaces blocky feet!)
    const sabatonGroup = new THREE.Group();
    sabatonGroup.position.set(0, -0.32, 0.02);
    kneePivot.add(sabatonGroup);

    // Heel & ankle shell (sole sits flush at y = -0.72 relative to bodyPivot -> y = 0 world ground)
    const heel = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.11, 8), darkSteelMat));
    heel.position.set(0, 0.0, -0.01);
    sabatonGroup.add(heel);

    // Segmented armored instep arch
    const instep = reg(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.072, 0.12), steelMat));
    instep.position.set(0, -0.015, 0.06);
    instep.rotation.x = 0.22;
    sabatonGroup.add(instep);

    // Tapered pointed armored toe cap
    const toeCone = reg(new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.145, 6), steelTrimMat));
    toeCone.rotation.x = Math.PI / 2;
    toeCone.scale.set(1.08, 1.0, 0.68);
    toeCone.position.set(0, -0.025, 0.145);
    sabatonGroup.add(toeCone);

    return { legPivot, kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  const legLPivot = legL.legPivot;
  const legRPivot = legR.legPivot;
  const kneeLPivot = legL.kneePivot;
  const kneeRPivot = legR.kneePivot;

  // ============================================================================
  // COSMETIC SOCKETS (Preserved at exact compatible positions)
  // ============================================================================
  const headSocket = new THREE.Group();
  headPivot.add(headSocket);
  const cloakSocket = new THREE.Group();
  capePivot.add(cloakSocket);
  const shoulderLSocket = new THREE.Group();
  shoulderLSocket.position.set(-0.375, 0.53, 0);
  torsoPivot.add(shoulderLSocket);
  const shoulderRSocket = new THREE.Group();
  shoulderRSocket.position.set(0.375, 0.53, 0);
  torsoPivot.add(shoulderRSocket);

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    capePivot,
    capeMidPivot,
    capeMesh,
    scarfTailPivot,
    armLPivot,
    armRPivot,
    elbowLPivot,
    elbowRPivot,
    legLPivot,
    legRPivot,
    kneeLPivot,
    kneeRPivot,
    weaponPivot,
    cosmeticAnchors: {
      headSocket,
      cloakSocket,
      shoulderLSocket,
      shoulderRSocket,
    },
    hitMeshes,
    contactShadow,
    baseScale: 1,
  };
}
