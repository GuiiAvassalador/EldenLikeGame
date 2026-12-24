import * as THREE from 'three';
import type { RigHandles } from './models';

interface NinjaHeroTextures {
  tunicColor: THREE.CanvasTexture;
  tunicBump: THREE.CanvasTexture;
  pantsColor: THREE.CanvasTexture;
  pantsBump: THREE.CanvasTexture;
  wrapColor: THREE.CanvasTexture;
  wrapBump: THREE.CanvasTexture;
  hairColor: THREE.CanvasTexture;
}

let cachedNinjaTextures: NinjaHeroTextures | null = null;

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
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
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates and caches lightweight 256x256 procedural textures for the Ninja shinobi model:
 * - Matte charcoal woven shinobi tunic / face mask + subtle drape folds
 * - Distinct dark olive-graphite hakama trousers weave + vertical pleats (contrast vs black tunic/wraps)
 * - Overlapping spiral bandage wraps for forearms, hands, waist obi, and shin gaiters (kyahan)
 * - Sleek jet-black hair strands with soft graphite sheen
 */
function getNinjaHeroTextures(): NinjaHeroTextures {
  if (cachedNinjaTextures) return cachedNinjaTextures;

  const size = 256;

  // 1. Matte Charcoal Shinobi Vest & Mask Fabric (color + bump)
  const [tunicColC, tunicCol] = createCanvas(size);
  const [tunicBmpC, tunicBmp] = createCanvas(size);
  tunicCol.fillStyle = '#20232a';
  tunicCol.fillRect(0, 0, size, size);
  tunicBmp.fillStyle = '#808080';
  tunicBmp.fillRect(0, 0, size, size);

  // Subtle woven linen/cotton crosshatch
  for (let y = 0; y < size; y += 3) {
    const tone = y % 6 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.065)';
    tunicCol.fillStyle = tone;
    tunicCol.fillRect(0, y, size, 1.5);
    tunicBmp.fillStyle = y % 6 === 0 ? 'rgba(220,220,220,0.09)' : 'rgba(40,40,40,0.1)';
    tunicBmp.fillRect(0, y, size, 1.5);
  }
  for (let x = 0; x < size; x += 4) {
    tunicCol.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.05)';
    tunicCol.fillRect(x, 0, 1.5, size);
    tunicBmp.fillStyle = x % 8 === 0 ? 'rgba(210,210,210,0.07)' : 'rgba(45,45,45,0.08)';
    tunicBmp.fillRect(x, 0, 1.5, size);
  }
  // Soft diagonal tension creases across the sleeveless wrap tunic
  for (let i = 0; i < 9; i++) {
    const y0 = (i / 9) * size;
    const grad = tunicCol.createLinearGradient(0, y0, size, y0 + 28);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.45, 'rgba(6,8,12,0.22)');
    grad.addColorStop(0.55, 'rgba(72,78,92,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    tunicCol.strokeStyle = grad;
    tunicCol.lineWidth = 6 + (i % 3) * 2;
    tunicCol.beginPath();
    tunicCol.moveTo(0, y0);
    tunicCol.lineTo(size, y0 + 24);
    tunicCol.stroke();

    tunicBmp.strokeStyle = 'rgba(30,30,30,0.22)';
    tunicBmp.lineWidth = 5;
    tunicBmp.beginPath();
    tunicBmp.moveTo(0, y0);
    tunicBmp.lineTo(size, y0 + 24);
    tunicBmp.stroke();
  }

  // 2. Dark Olive-Graphite Hakama Pants Fabric (distinct value/hue separation from black tunic & wraps)
  const [pantsColC, pantsCol] = createCanvas(size);
  const [pantsBmpC, pantsBmp] = createCanvas(size);
  pantsCol.fillStyle = '#3b3e33';
  pantsCol.fillRect(0, 0, size, size);
  pantsBmp.fillStyle = '#808080';
  pantsBmp.fillRect(0, 0, size, size);

  // Subtle heavier cotton twill weave
  for (let y = 0; y < size; y += 3) {
    pantsCol.fillStyle = y % 6 === 0 ? 'rgba(255,252,235,0.032)' : 'rgba(0,0,0,0.055)';
    pantsCol.fillRect(0, y, size, 1.5);
    pantsBmp.fillStyle = y % 6 === 0 ? 'rgba(215,215,215,0.08)' : 'rgba(45,45,45,0.08)';
    pantsBmp.fillRect(0, y, size, 1.5);
  }
  // Vertical hakama fold shadows & soft ridge highlights
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) * (size / 8);
    const foldGrad = pantsCol.createLinearGradient(x - 16, 0, x + 16, 0);
    foldGrad.addColorStop(0, 'rgba(0,0,0,0)');
    foldGrad.addColorStop(0.36, 'rgba(18,20,15,0.34)');
    foldGrad.addColorStop(0.55, 'rgba(98,104,86,0.16)');
    foldGrad.addColorStop(1, 'rgba(0,0,0,0)');
    pantsCol.fillStyle = foldGrad;
    pantsCol.fillRect(x - 16, 0, 32, size);

    const bmpGrad = pantsBmp.createLinearGradient(x - 14, 0, x + 14, 0);
    bmpGrad.addColorStop(0, 'rgba(128,128,128,0)');
    bmpGrad.addColorStop(0.38, 'rgba(42,42,42,0.52)');
    bmpGrad.addColorStop(0.58, 'rgba(212,212,212,0.44)');
    bmpGrad.addColorStop(1, 'rgba(128,128,128,0)');
    pantsBmp.fillStyle = bmpGrad;
    pantsBmp.fillRect(x - 14, 0, 28, size);
  }

  // 3. Layered Cloth Bandage Wraps (forearms, hands, waist obi, shin gaiters)
  const [wrapColC, wrapCol] = createCanvas(size);
  const [wrapBmpC, wrapBmp] = createCanvas(size);
  wrapCol.fillStyle = '#181a20';
  wrapCol.fillRect(0, 0, size, size);
  wrapBmp.fillStyle = '#787878';
  wrapBmp.fillRect(0, 0, size, size);

  const bandStep = 28;
  for (let y = -bandStep; y < size + bandStep; y += bandStep) {
    // Slightly tilted overlapping cloth strip
    wrapCol.save();
    wrapCol.beginPath();
    wrapCol.moveTo(0, y);
    wrapCol.lineTo(size, y + 14);
    wrapCol.lineTo(size, y + bandStep + 14);
    wrapCol.lineTo(0, y + bandStep);
    wrapCol.closePath();
    const stripGrad = wrapCol.createLinearGradient(0, y, 0, y + bandStep);
    stripGrad.addColorStop(0, '#0d0f13');
    stripGrad.addColorStop(0.14, '#2b2f39');
    stripGrad.addColorStop(0.52, '#1d2028');
    stripGrad.addColorStop(0.88, '#13151b');
    stripGrad.addColorStop(1, '#090a0d');
    wrapCol.fillStyle = stripGrad;
    wrapCol.fill();
    wrapCol.restore();

    wrapBmp.save();
    wrapBmp.beginPath();
    wrapBmp.moveTo(0, y);
    wrapBmp.lineTo(size, y + 14);
    wrapBmp.lineTo(size, y + bandStep + 14);
    wrapBmp.lineTo(0, y + bandStep);
    wrapBmp.closePath();
    const bmpStrip = wrapBmp.createLinearGradient(0, y, 0, y + bandStep);
    bmpStrip.addColorStop(0, '#1e1e1e');
    bmpStrip.addColorStop(0.16, '#dadada');
    bmpStrip.addColorStop(0.55, '#929292');
    bmpStrip.addColorStop(0.92, '#4a4a4a');
    bmpStrip.addColorStop(1, '#1a1a1a');
    wrapBmp.fillStyle = bmpStrip;
    wrapBmp.fill();
    wrapBmp.restore();
  }
  // Fine linen grain across wraps
  for (let y = 0; y < size; y += 3) {
    wrapCol.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    wrapCol.fillRect(0, y, size, 1);
  }

  // 4. Sleek Jet-Black Hair Strands Texture
  const [hairColC, hairCol] = createCanvas(size);
  hairCol.fillStyle = '#15171d';
  hairCol.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const shade = (Math.sin(x * 0.42) + Math.cos(x * 0.19)) * 0.5;
    if (shade > 0.25) {
      hairCol.fillStyle = `rgba(64,72,88,${(shade - 0.2) * 0.34})`;
    } else {
      hairCol.fillStyle = `rgba(4,5,8,${(0.35 - shade) * 0.38})`;
    }
    hairCol.fillRect(x, 0, 2, size);
  }

  cachedNinjaTextures = {
    tunicColor: finalizeTexture(tunicColC, true, 1.4, 1.4),
    tunicBump: finalizeTexture(tunicBmpC, false, 1.4, 1.4),
    pantsColor: finalizeTexture(pantsColC, true, 1.6, 1.4),
    pantsBump: finalizeTexture(pantsBmpC, false, 1.6, 1.4),
    wrapColor: finalizeTexture(wrapColC, true, 1.2, 1.8),
    wrapBump: finalizeTexture(wrapBmpC, false, 1.2, 1.8),
    hairColor: finalizeTexture(hairColC, true, 1.0, 1.0),
  };

  return cachedNinjaTextures;
}

/**
 * Builds an athletic V-taper sleeveless shinobi torso (broad chest/lats, lean waist, sculpted chest plane).
 */
function createShinobiTorsoGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.245, 0.176, 0.46, 16, 6, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalized height: 0 = waist bottom (-0.23), 1 = upper chest/collar top (+0.23)
    const h = (y + 0.23) / 0.46;

    // Athletic V-taper silhouette: wider shoulders/lats, slim agile waist
    const widthCurve = 0.94 + Math.sin(h * Math.PI * 0.78) * 0.24;
    x *= widthCurve;
    z *= 0.76 + Math.sin(h * Math.PI * 0.85) * 0.08;

    // Subtle chest pectoral volume on front (+Z) and back shoulder blades (-Z)
    const chestBand = Math.max(0, 1 - Math.abs(h - 0.68) / 0.34);
    if (z > 0) {
      const pec = Math.sin(Math.min(1, Math.abs(x) / 0.22) * Math.PI) * 0.022;
      z += chestBand * (0.026 + pec);
    } else {
      z -= chestBand * 0.014;
    }

    // Slight taper inward at the very top toward the neck collar
    if (h > 0.88) {
      const collarT = (h - 0.88) / 0.12;
      x *= 1 - collarT * 0.18;
      z *= 1 - collarT * 0.14;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the fitted shinobi lower-face mask wrapping tightly over the nose bridge,
 * cheeks, mouth, and jaw before merging seamlessly into the high turtleneck collar.
 */
function createShinobiFaceMaskGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.162, 18, 12, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.52);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    y *= 1.15;
    x *= 0.935;

    // Raise the upper-front rim slightly over the nose bridge (authentic shinobi mask profile)
    if (z > 0.04 && y > -0.02) {
      const noseCenter = Math.max(0, 1 - Math.abs(x) / 0.095);
      y += noseCenter * 0.036;
      z += noseCenter * 0.026;
    }

    // Taper smoothly down the jaw/chin toward the high collar
    if (y < -0.02) {
      const chinT = Math.min(1, (-y - 0.02) / 0.15);
      x *= 1 - chinT * 0.24;
      if (z > 0) z += chinT * 0.012;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an articulated curved hair-strand bundle for the upper or lower ponytail tier.
 * Tapered oval ribbon cross-section with soft longitudinal strand grooves so it reads
 * sleek and volumetric from all 360° camera angles (never a flat plane or stiff cylinder).
 */
function createPonytailTierGeometry(opts: {
  length: number;
  topRx: number;
  topRz: number;
  midRx: number;
  midRz: number;
  botRx: number;
  botRz: number;
  archOutZ: number;
  endZ: number;
  curveX?: number;
}): THREE.BufferGeometry {
  const rings = 10;
  const segs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    // Smooth two-segment radius interpolation (top -> mid -> bottom tip)
    let rx: number;
    let rz: number;
    if (t < 0.45) {
      const u = t / 0.45;
      rx = THREE.MathUtils.lerp(opts.topRx, opts.midRx, u);
      rz = THREE.MathUtils.lerp(opts.topRz, opts.midRz, u);
    } else {
      const u = (t - 0.45) / 0.55;
      rx = THREE.MathUtils.lerp(opts.midRx, opts.botRx, u * u * 0.65 + u * 0.35);
      rz = THREE.MathUtils.lerp(opts.midRz, opts.botRz, u * u * 0.65 + u * 0.35);
    }

    const cy = -t * opts.length;
    const cz = -Math.sin(t * Math.PI * 0.72) * opts.archOutZ + t * opts.endZ;
    const cx = (opts.curveX ?? 0) * t * t;

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const a = u * Math.PI * 2;
      // Subtle sculpted strand flutes along the hair lock
      const strandGroove = 1 + Math.sin(a * 4 + t * 2.2) * 0.08 * (1 - t * 0.35);
      const px = cx + Math.cos(a) * rx * strandGroove;
      const pz = cz + Math.sin(a) * rz * strandGroove;

      positions.push(px, cy, pz);
      uvs.push(u, t);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const i0 = r * (segs + 1) + s;
      const i1 = i0 + 1;
      const i2 = i0 + (segs + 1);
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
 * Builds an exposed muscular athletic upper arm (defined bicep swell + tricep back contour)
 * tapering cleanly from the shoulder deltoid down to the elbow.
 */
function createMuscularUpperArmGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.082, 0.068, 0.23, 12, 5, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const h = (y + 0.115) / 0.23; // 0 = elbow, 1 = shoulder
    const midBelly = Math.sin(h * Math.PI);
    // Bicep fullness on +Z front and subtle tricep fullness on -Z back
    if (z > 0) {
      z += midBelly * 0.015;
    } else {
      z -= midBelly * 0.011;
    }
    x *= 1 + midBelly * 0.06;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds loose, baggy pleated shinobi/hakama trouser thighs that puff naturally through the thigh
 * and gather tightly into a bloused fold just above the wrapped shin gaiters (kyahan).
 */
function createHakamaThighGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.128, 0.095, 0.39, 14, 6, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const h = (y + 0.195) / 0.39; // 0 = bottom cuff near knee, 1 = hip top
    // Loose draped hakama volume peaking in the mid-lower thigh before cinching at the knee wrap
    const billow =
      h < 0.22
        ? 0.88 + (h / 0.22) * 0.36
        : 1.24 - Math.pow((h - 0.35) / 0.65, 2) * 0.18;

    const ang = Math.atan2(z, x);
    // Soft vertical hakama trouser pleats
    const pleat = 1 + Math.sin(ang * 5) * 0.055 * (1 - Math.abs(h - 0.45)) + Math.cos(ang * 3 + 0.7) * 0.035;

    x *= billow * 1.04 * pleat;
    z *= billow * 1.12 * pleat;

    // Slight rearward drape puff above the shin wrap cuff
    if (h > 0.08 && h < 0.42 && z < 0) {
      z -= Math.sin(((h - 0.08) / 0.34) * Math.PI) * 0.022;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the Ninja's sleek default forged shinobi tantō / kunai blade (used ONLY when no custom
 * inventory weapon model is active; cleanly hidden by applyHeroEquippedWeaponVisual for all
 * equippable Daggers, Swords, Spears, Axes, and Staffs).
 */
function createDefaultShinobiTanto(hitMeshes: THREE.Mesh[]): THREE.Group {
  const tanto = new THREE.Group();

  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d24,
    roughness: 0.86,
    metalness: 0.08,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2c313a,
    roughness: 0.44,
    metalness: 0.74,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xa4adb9,
    roughness: 0.26,
    metalness: 0.86,
  });

  const reg = <T extends THREE.Mesh>(mesh: T, cast = true): T => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Wrapped hilt centered at grip (z = -0.10 .. +0.10)
  const hilt = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.22, 8), wrapMat), false);
  hilt.rotation.x = Math.PI / 2;
  hilt.scale.set(0.82, 1, 1.12);
  tanto.add(hilt);

  // Subtle dark iron pommel & rectangular shinobi tsuba guard
  const pommel = reg(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.044, 0.026), ironMat), false);
  pommel.position.z = -0.115;
  tanto.add(pommel);

  const tsuba = reg(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.092, 0.016), ironMat), false);
  tsuba.position.z = 0.115;
  tanto.add(tsuba);

  // Forged single-edged tapered tantō blade extending along +Z
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.028);
  bladeShape.lineTo(0.46, -0.022);
  bladeShape.lineTo(0.56, 0.014);
  bladeShape.lineTo(0.42, 0.03);
  bladeShape.lineTo(0, 0.03);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  bladeGeo.translate(0, 0, -0.006);
  // Orient blade along +Z with cutting edge aligned cleanly
  bladeGeo.rotateY(-Math.PI / 2);

  const bladeMesh = reg(new THREE.Mesh(bladeGeo, bladeMat));
  bladeMesh.position.z = 0.12;
  tanto.add(bladeMesh);

  return tanto;
}

export interface CreateNinjaHeroParams {
  isPartner: boolean;
  contactShadow: THREE.Mesh;
}

/**
 * Builds the upgraded athletic 3D Shinobi / Ninja hero model matching the reference artwork:
 * - Sculpted head with serious eyes/brows, fitted dark matte shinobi face mask + high neck collar
 * - Smooth black hair with loose front framing bangs and a very long high ponytail wired into
 *   secondary cloth physics (capePivot + capeMidPivot) for fluid motion while running & fighting
 * - Sleeveless dark charcoal-black cross-wrap shinobi tunic with wide wrapped obi waist sash
 * - Exposed athletic muscular shoulders, biceps & upper arms (zero old spherical shoulder pads)
 * - Tightly wrapped dark cloth forearm & hand bandages with exposed skin fingers aligned to weaponPivot
 * - Sleek aesthetic matte-black diagonal back scabbard (saya) that never blocks equipped weapons
 * - Baggy pleated dark olive-graphite hakama trousers, black wrapped shin gaiters (kyahan) & split-toe tabi boots
 * - ZERO PointLights; 100% compatible with RigHandles, heroLocomotion, cosmetics & all equippable weapons.
 */
export function createNinjaHeroModel(params: CreateNinjaHeroParams): RigHandles {
  const { isPartner, contactShadow } = params;
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const tex = getNinjaHeroTextures();

  const reg = <T extends THREE.Mesh>(mesh: T, cast = true): T => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // ============================================================================
  // PBR MATERIALS (Tonal separation: matte charcoal tunic vs dark olive-graphite hakama vs wrapped bandages)
  // ============================================================================
  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.tunicColor,
    bumpMap: tex.tunicBump,
    bumpScale: 0.022,
    metalness: 0.05,
    roughness: 0.86,
  });

  const tunicShadowMat = new THREE.MeshStandardMaterial({
    color: 0xd0d4de,
    map: tex.tunicColor,
    bumpMap: tex.tunicBump,
    bumpScale: 0.024,
    metalness: 0.06,
    roughness: 0.9,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.pantsColor,
    bumpMap: tex.pantsBump,
    bumpScale: 0.028,
    metalness: 0.04,
    roughness: 0.88,
  });

  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.wrapColor,
    bumpMap: tex.wrapBump,
    bumpScale: 0.032,
    metalness: 0.06,
    roughness: 0.82,
  });

  const obiCordMat = new THREE.MeshStandardMaterial({
    color: isPartner ? 0x3b5870 : 0x262932,
    metalness: 0.14,
    roughness: 0.72,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd8b08c,
    metalness: 0.02,
    roughness: 0.62,
  });

  const skinShadowMat = new THREE.MeshStandardMaterial({
    color: 0xb98d6a,
    metalness: 0.02,
    roughness: 0.68,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.hairColor,
    metalness: 0.12,
    roughness: 0.46,
  });

  const hairDarkMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    metalness: 0.1,
    roughness: 0.54,
  });

  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2d8,
    metalness: 0.0,
    roughness: 0.4,
  });

  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x12141a,
    metalness: 0.15,
    roughness: 0.2,
  });

  const scabbardMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    metalness: 0.28,
    roughness: 0.36,
  });

  const scabbardMetalMat = new THREE.MeshStandardMaterial({
    color: 0x454c59,
    metalness: 0.74,
    roughness: 0.38,
  });

  const tabiMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c22,
    metalness: 0.08,
    roughness: 0.76,
  });

  const tabiSoleMat = new THREE.MeshStandardMaterial({
    color: 0x101115,
    metalness: 0.05,
    roughness: 0.92,
  });

  root.add(contactShadow);

  // Subtle player indicator ring on ground (matches Knight & Mage hero classes)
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
  // BODY PIVOT (Exact y = 0.72 baseline matching Knight, Mage & heroLocomotion.ts)
  // ============================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Draped Dark Olive-Graphite Hakama Pelvis Base (seamless transition into wide thighs)
  const hakamaPelvis = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.262, 0.24, 14), pantsMat));
  hakamaPelvis.scale.set(1.08, 1.0, 0.88);
  hakamaPelvis.position.set(0, 0.015, 0);
  bodyPivot.add(hakamaPelvis);

  // Subtle central front & back hakama crotch drape pleats so wide strides stay fully enclosed
  const frontPleat = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.24, 8), pantsMat), false);
  frontPleat.scale.set(1.1, 1.0, 0.56);
  frontPleat.position.set(0, -0.055, 0.115);
  bodyPivot.add(frontPleat);

  const backPleat = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.135, 0.24, 8), pantsMat), false);
  backPleat.scale.set(1.1, 1.0, 0.56);
  backPleat.position.set(0, -0.055, -0.11);
  bodyPivot.add(backPleat);

  // Wide Wrapped Dark Cloth Obi Waist Sash (layered folds cinching vest over hakama)
  const obiCore = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.226, 0.165, 16), wrapMat));
  obiCore.scale.set(1.07, 1.0, 0.82);
  obiCore.position.set(0, 0.155, 0);
  bodyPivot.add(obiCore);

  // Sculpted overlapping cloth wrap bands on the obi sash
  const obiBandOffsets: Array<[number, number, number]> = [
    [0.195, 0.05, 0.214],
    [0.15, -0.04, 0.222],
    [0.105, 0.03, 0.232],
  ];
  for (const [by, tilt, rad] of obiBandOffsets) {
    const band = reg(new THREE.Mesh(new THREE.TorusGeometry(rad, 0.022, 6, 18), wrapMat), false);
    band.rotation.x = Math.PI / 2 + tilt;
    band.scale.set(1.05, 0.81, 1.0);
    band.position.set(0, by, 0.004);
    bodyPivot.add(band);
  }

  // Discreet waist tie cord / sash fold knot on left-front hip (subtle partner tint on J2 IA)
  const obiCord = reg(new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.011, 6, 18), obiCordMat), false);
  obiCord.rotation.x = Math.PI / 2 - 0.03;
  obiCord.scale.set(1.05, 0.82, 1.0);
  obiCord.position.set(0, 0.145, 0.005);
  bodyPivot.add(obiCord);

  const obiKnot = reg(new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.032), wrapMat), false);
  obiKnot.position.set(-0.14, 0.135, 0.155);
  obiKnot.rotation.set(0.08, -0.62, 0.18);
  bodyPivot.add(obiKnot);

  // ============================================================================
  // TORSO PIVOT: SLEEVELESS CROSS-WRAP SHINOBI VEST, HIGH COLLAR & DIAGONAL BACK SCABBARD
  // ============================================================================
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  // Athletic V-Taper Sleeveless Vest Core
  const torsoMesh = reg(new THREE.Mesh(createShinobiTorsoGeometry(), tunicMat));
  torsoMesh.position.set(0, 0.295, 0);
  torsoPivot.add(torsoMesh);

  // Sculpted Diagonal Cross-Wrap Chest Lapels (traditional left-over-right folded shinobi vest)
  const rightUnderLapel = reg(new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.44, 0.034), tunicShadowMat), false);
  rightUnderLapel.position.set(0.015, 0.315, 0.168);
  rightUnderLapel.rotation.set(-0.08, 0.08, 0.46);
  torsoPivot.add(rightUnderLapel);

  const leftOverLapel = reg(new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.46, 0.038), tunicMat), false);
  leftOverLapel.position.set(-0.012, 0.325, 0.178);
  leftOverLapel.rotation.set(-0.09, -0.06, -0.46);
  torsoPivot.add(leftOverLapel);

  // Crisp folded edge lapel ridge highlighting the diagonal cross-wrap line
  const lapelSeam = reg(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.45, 0.016), tunicShadowMat), false);
  lapelSeam.position.set(0.035, 0.33, 0.194);
  lapelSeam.rotation.set(-0.09, -0.06, -0.46);
  torsoPivot.add(lapelSeam);

  // Subtle folded cloth shoulder straps/trim bordering the sleeveless armholes (so exposed deltoids pop cleanly)
  for (const side of [-1, 1] as const) {
    const armholeHem = reg(new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.017, 6, 14), tunicShadowMat), false);
    armholeHem.position.set(side * 0.245, 0.455, 0);
    armholeHem.rotation.y = Math.PI / 2;
    armholeHem.rotation.x = side * 0.16;
    armholeHem.scale.set(0.95, 1.15, 1.0);
    torsoPivot.add(armholeHem);

    // Subtle collarbone shoulder fabric cap tapering inward toward neck
    const shoulderYoke = reg(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.05, 0.21), tunicMat), false);
    shoulderYoke.position.set(side * 0.185, 0.515, 0);
    shoulderYoke.rotation.z = -side * 0.22;
    torsoPivot.add(shoulderYoke);
  }

  // Fitted High Shinobi Turtleneck Collar bridging vest to face mask
  const highCollarBase = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.132, 0.125, 14), tunicMat));
  highCollarBase.position.set(0, 0.555, 0.005);
  torsoPivot.add(highCollarBase);

  const collarFold1 = reg(new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.016, 6, 16), tunicShadowMat), false);
  collarFold1.rotation.x = Math.PI / 2 + 0.08;
  collarFold1.position.set(0, 0.545, 0.008);
  torsoPivot.add(collarFold1);

  const collarFold2 = reg(new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.014, 6, 16), tunicMat), false);
  collarFold2.rotation.x = Math.PI / 2 - 0.05;
  collarFold2.position.set(0, 0.585, 0.008);
  torsoPivot.add(collarFold2);

  // Aesthetic Diagonal Back Scabbard (Saya) — flush against upper back, zero clipping with ponytail or hand weapons
  const scabbardGroup = new THREE.Group();
  scabbardGroup.position.set(0.02, 0.34, -0.158);
  // Tilted diagonally so mouth peeks behind right shoulder (-X/+X matching reference silhouette)
  scabbardGroup.rotation.set(0.06, 0.04, -0.58);
  torsoPivot.add(scabbardGroup);

  const sayaBody = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.019, 0.86, 10), scabbardMat), false);
  sayaBody.scale.set(0.72, 1.0, 1.22);
  scabbardGroup.add(sayaBody);

  // Scabbard mouth collar (koiguchi) peeking above shoulder
  const koiguchi = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.027, 0.055, 10), scabbardMetalMat), false);
  koiguchi.scale.set(0.76, 1.0, 1.24);
  koiguchi.position.y = 0.42;
  scabbardGroup.add(koiguchi);

  // Dark inner recess at scabbard mouth
  const mouthVoid = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 8), hairDarkMat);
  mouthVoid.scale.set(0.72, 1.0, 1.2);
  mouthVoid.position.y = 0.448;
  scabbardGroup.add(mouthVoid);

  // Bottom scabbard end cap (kojiri)
  const kojiri = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.05, 10), scabbardMetalMat), false);
  kojiri.scale.set(0.75, 1.0, 1.22);
  kojiri.position.y = -0.425;
  scabbardGroup.add(kojiri);

  // Wrapped sageo cord bands around upper scabbard + subtle back strap across shoulder
  const sageoWrap = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.026, 0.095, 10), wrapMat), false);
  sageoWrap.scale.set(0.78, 1.0, 1.26);
  sageoWrap.position.y = 0.21;
  scabbardGroup.add(sageoWrap);

  const backHarnessStrap = reg(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.44, 0.014), wrapMat), false);
  backHarnessStrap.position.set(0.01, 0.34, -0.145);
  backHarnessStrap.rotation.z = 0.62;
  torsoPivot.add(backHarnessStrap);

  // ============================================================================
  // HEAD PIVOT: SCULPTED FACE, FITTED SHINOBI MASK, FRONT BANGS & LONG FLOWING PONYTAIL
  // ============================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.61, 0);
  torsoPivot.add(headPivot);

  // Upper neck sheath tucked seamlessly between high collar and shinobi face mask
  const maskNeck = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.104, 0.12, 12), tunicMat), false);
  maskNeck.position.set(0, 0.045, 0.006);
  headPivot.add(maskNeck);

  // Sculpted stylized athletic cranium & tapered jawline
  const headGeo = new THREE.SphereGeometry(0.154, 16, 14);
  const hPos = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);

    y *= 1.15;
    x *= 0.91;
    if (y < -0.02) {
      const chinT = Math.min(1, (-y - 0.02) / 0.155);
      x *= 1 - chinT * 0.27;
      if (z > 0) z += chinT * 0.014;
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const headMesh = reg(new THREE.Mesh(headGeo, skinMat));
  headMesh.position.set(0, 0.195, 0.01);
  headPivot.add(headMesh);

  // Sculpted matte-charcoal Shinobi Half-Face Mask (covers nose, mouth, cheeks & chin smoothly)
  const faceMask = reg(new THREE.Mesh(createShinobiFaceMaskGeometry(), tunicMat));
  faceMask.position.set(0, 0.19, 0.012);
  headPivot.add(faceMask);

  // Subtle upper mask edge trim & cloth bridge fold over the nose
  const maskBridgeFold = reg(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.022, 0.022), tunicShadowMat), false);
  maskBridgeFold.position.set(0, 0.19, 0.168);
  maskBridgeFold.rotation.x = 0.25;
  headPivot.add(maskBridgeFold);

  // Sculpted ears peeking cleanly between mask edge and pulled-back side hair
  const earGeo = new THREE.SphereGeometry(0.024, 6, 6);
  for (const side of [-1, 1] as const) {
    const ear = reg(new THREE.Mesh(earGeo, skinShadowMat), false);
    ear.scale.set(0.45, 1.25, 0.8);
    ear.position.set(side * 0.142, 0.195, -0.005);
    headPivot.add(ear);
  }

  // Serious stylized eyes & sharp angled dark eyebrows (crisp, non-glowing, dark fantasy)
  for (const side of [-1, 1] as const) {
    // Subtle recessed brow shadow
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.022, 0.014), skinShadowMat);
    socket.position.set(side * 0.047, 0.222, 0.141);
    socket.rotation.y = side * 0.18;
    headPivot.add(socket);

    // Clean narrow sclera almond
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.015, 0.012), scleraMat);
    sclera.position.set(side * 0.048, 0.221, 0.146);
    sclera.rotation.set(0, side * 0.2, -side * 0.08);
    headPivot.add(sclera);

    // Focused dark obsidian iris
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 8, 6), irisMat);
    iris.scale.set(1.05, 0.85, 0.55);
    iris.position.set(side * 0.046, 0.221, 0.151);
    headPivot.add(iris);

    // Sharp upper lash line
    const lash = new THREE.Mesh(new THREE.BoxGeometry(0.041, 0.006, 0.012), hairDarkMat);
    lash.position.set(side * 0.048, 0.229, 0.148);
    lash.rotation.set(0, side * 0.2, -side * 0.1);
    headPivot.add(lash);

    // Serious angled eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.0095, 0.014), hairDarkMat);
    brow.position.set(side * 0.049, 0.244, 0.148);
    brow.rotation.set(0.05, side * 0.22, -side * 0.18);
    headPivot.add(brow);
  }

  // Smooth Pulled-Back Jet-Black Hair Crown & Side Sweeps
  const hairCrownGeo = new THREE.SphereGeometry(0.164, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const hcPos = hairCrownGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hcPos.count; i++) {
    let x = hcPos.getX(i);
    let y = hcPos.getY(i);
    let z = hcPos.getZ(i);
    y *= 1.12;
    x *= 0.935;
    // Sweep hair slightly fuller toward the high back ponytail gather
    if (z < 0 && y > 0.02) {
      z -= 0.022 * Math.min(1, -z / 0.14);
      y += 0.012 * Math.min(1, -z / 0.14);
    }
    hcPos.setXYZ(i, x, y, z);
  }
  hairCrownGeo.computeVertexNormals();
  const hairCrown = reg(new THREE.Mesh(hairCrownGeo, hairMat));
  hairCrown.position.set(0, 0.21, -0.005);
  hairCrown.rotation.x = -0.22;
  headPivot.add(hairCrown);

  // Lower nape hair base pulled cleanly upward toward the high ponytail tie
  const napeHair = reg(new THREE.Mesh(new THREE.SphereGeometry(0.148, 12, 8, Math.PI * 0.65, Math.PI * 0.7, Math.PI * 0.35, Math.PI * 0.52), hairDarkMat), false);
  napeHair.position.set(0, 0.185, -0.025);
  headPivot.add(napeHair);

  // Swept-back side temple ridges
  for (const side of [-1, 1] as const) {
    const sideSweep = reg(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.088, 0.155), hairMat), false);
    sideSweep.position.set(side * 0.132, 0.245, -0.025);
    sideSweep.rotation.set(0.24, side * 0.18, side * 0.12);
    headPivot.add(sideSweep);
  }

  // Loose Front Framing Hair Bangs / Strands (faithful to reference: long sharp strands framing forehead & cheeks)
  const bangGeo = new THREE.ConeGeometry(0.022, 0.185, 6);
  bangGeo.scale(0.88, 1.0, 0.42);

  const bangSpecs: Array<[number, number, number, number, number, number, number]> = [
    // Prominent long right-side framing strand sweeping down past right eye/cheek
    [0.095, 0.215, 0.136, 0.18, -0.32, -0.14, 1.15],
    [0.048, 0.245, 0.148, 0.24, -0.14, -0.26, 0.82],
    // Asymmetric parted forehead/left-temple framing strands
    [-0.088, 0.222, 0.135, 0.18, 0.3, 0.18, 1.02],
    [-0.032, 0.258, 0.15, 0.26, 0.12, 0.28, 0.74],
    // Sideburn wisps framing the jaw/mask edge
    [0.124, 0.185, 0.082, 0.08, -0.42, -0.08, 0.88],
    [-0.124, 0.185, 0.082, 0.08, 0.42, 0.08, 0.88],
  ];
  for (const [bx, by, bz, rx, ry, rz, sc] of bangSpecs) {
    const strand = reg(new THREE.Mesh(bangGeo, hairMat), false);
    strand.position.set(bx, by, bz);
    strand.rotation.set(Math.PI + rx, ry, rz);
    strand.scale.setScalar(sc);
    headPivot.add(strand);
  }

  // High Ponytail Knot & Hair Tie Cord at Upper Back of Head
  const knotBase = reg(new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), hairDarkMat), false);
  knotBase.scale.set(0.95, 0.88, 1.15);
  knotBase.position.set(0, 0.278, -0.152);
  headPivot.add(knotBase);

  const hairTie = reg(new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 6, 14), obiCordMat), false);
  hairTie.position.set(0, 0.278, -0.165);
  hairTie.rotation.x = 0.22;
  headPivot.add(hairTie);

  // ============================================================================
  // LONG FLOWING HIGH PONYTAIL WIRED TO CLOTH PHYSICS (capePivot -> capeMidPivot)
  // Driven dynamically by heroLocomotion.ts during running, turning, attacking & rolling!
  // ============================================================================
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.278, -0.168);
  headPivot.add(capePivot);

  // Upper Ponytail Volume (arches cleanly back past the shoulders & clears the diagonal scabbard)
  const upperPonytailGeo = createPonytailTierGeometry({
    length: 0.46,
    topRx: 0.036,
    topRz: 0.032,
    midRx: 0.068,
    midRz: 0.044,
    botRx: 0.056,
    botRz: 0.036,
    archOutZ: 0.095,
    endZ: -0.125,
  });
  const upperPonytail = reg(new THREE.Mesh(upperPonytailGeo, hairMat));
  capePivot.add(upperPonytail);

  // Flanking slender upper hair wisps for organic silhouette width
  const upperWispGeo = createPonytailTierGeometry({
    length: 0.36,
    topRx: 0.018,
    topRz: 0.016,
    midRx: 0.026,
    midRz: 0.018,
    botRx: 0.004,
    botRz: 0.004,
    archOutZ: 0.085,
    endZ: -0.105,
    curveX: 0.035,
  });
  const wispR = reg(new THREE.Mesh(upperWispGeo, hairDarkMat), false);
  wispR.position.set(0.025, -0.02, -0.01);
  capePivot.add(wispR);

  const wispL = reg(new THREE.Mesh(upperWispGeo, hairDarkMat), false);
  wispL.scale.x = -1;
  wispL.position.set(-0.025, -0.02, -0.01);
  capePivot.add(wispL);

  // Lower Articulated Ponytail Tier (reaches waist height & whips smoothly with delayed secondary wave)
  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(0, -0.44, -0.125);
  capePivot.add(capeMidPivot);

  const lowerPonytailGeo = createPonytailTierGeometry({
    length: 0.54,
    topRx: 0.054,
    topRz: 0.034,
    midRx: 0.046,
    midRz: 0.028,
    botRx: 0.005,
    botRz: 0.004,
    archOutZ: 0.035,
    endZ: -0.055,
    curveX: -0.028,
  });
  const lowerPonytail = reg(new THREE.Mesh(lowerPonytailGeo, hairMat));
  capeMidPivot.add(lowerPonytail);

  // Split secondary trailing hair tip (subtle layered fork at the bottom like reference artwork)
  const splitTipGeo = createPonytailTierGeometry({
    length: 0.44,
    topRx: 0.028,
    topRz: 0.02,
    midRx: 0.024,
    midRz: 0.016,
    botRx: 0.003,
    botRz: 0.003,
    archOutZ: 0.042,
    endZ: -0.068,
    curveX: 0.048,
  });
  const splitTip = reg(new THREE.Mesh(splitTipGeo, hairDarkMat), false);
  splitTip.position.set(0.012, -0.03, -0.005);
  capeMidPivot.add(splitTip);

  // ============================================================================
  // ARMS: EXPOSED MUSCULAR SHOULDERS & UPPER ARMS + BANDAGED FOREARMS & HANDS
  // (ZERO old spherical black shoulder pads!)
  // ============================================================================
  const upperArmGeo = createMuscularUpperArmGeometry();

  const buildArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.34, 0.49, 0);
    torsoPivot.add(armPivot);

    // Sculpted Exposed Muscular Deltoid Shoulder Cap (natural warm skin contrast vs matte black vest)
    const deltoid = reg(new THREE.Mesh(new THREE.SphereGeometry(0.104, 12, 10), skinMat));
    deltoid.scale.set(0.96, 1.18, 0.96);
    deltoid.position.set(-side * 0.018, 0.008, 0);
    deltoid.rotation.z = side * 0.14;
    armPivot.add(deltoid);

    // Exposed Muscular Upper Arm (Bicep + Tricep contour)
    const upperArm = reg(new THREE.Mesh(upperArmGeo, skinMat));
    upperArm.position.set(0, -0.12, 0);
    armPivot.add(upperArm);

    // Seamless skin elbow core sphere so flexing forearms in fast combos never opens a seam
    const elbowCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), skinShadowMat), false);
    elbowCore.position.set(0, -0.23, 0);
    armPivot.add(elbowCore);

    // Articulated Forearm Elbow Pivot (matches Knight & Mage exact -0.23 shoulder-to-elbow offset)
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    armPivot.add(elbowPivot);

    // Short exposed skin upper-forearm transition right below elbow crease
    const upperForearmSkin = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.067, 0.055, 10), skinMat), false);
    upperForearmSkin.position.set(0, -0.025, 0.005);
    upperForearmSkin.rotation.x = -0.1;
    elbowPivot.add(upperForearmSkin);

    // Tightly Wrapped Matte-Black Cloth Forearm Bandages (from upper forearm down to wrist)
    const forearmWrap = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.056, 0.175, 12), wrapMat));
    forearmWrap.position.set(0, -0.115, 0.022);
    forearmWrap.rotation.x = -0.12;
    elbowPivot.add(forearmWrap);

    // Sculpted overlapping bandage wrap ridges so spiral silhouette reads crisply at 45° camera
    for (let b = 0; b < 4; b++) {
      const r = 0.072 - b * 0.004;
      const bandRing = reg(new THREE.Mesh(new THREE.TorusGeometry(r, 0.0095, 5, 12), wrapMat), false);
      bandRing.rotation.x = Math.PI / 2 - 0.12 + (b % 2 === 0 ? 0.12 : -0.1);
      bandRing.position.set(0, -0.048 - b * 0.042, 0.012 + b * 0.005);
      elbowPivot.add(bandRing);
    }

    // Bandaged Wrist & Back of Hand Wrap + Exposed Warm-Skin Fingers
    const handWrap = reg(new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.078, 0.094), wrapMat));
    handWrap.position.set(0, -0.205, 0.058);
    elbowPivot.add(handWrap);

    // Exposed skin knuckles & curled fingers aligned cleanly with weaponPivot
    const palmFingers = reg(new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.056, 0.064), skinMat), false);
    palmFingers.position.set(0, -0.228, 0.095);
    palmFingers.rotation.x = 0.25;
    elbowPivot.add(palmFingers);

    const thumb = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.056, 6), skinMat), false);
    thumb.position.set(-side * 0.042, -0.215, 0.092);
    thumb.rotation.set(0.65, 0, side * 0.45);
    elbowPivot.add(thumb);

    return { armPivot, elbowPivot };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  const armLPivot = armL.armPivot;
  const armRPivot = armR.armPivot;
  const elbowLPivot = armL.elbowPivot;
  const elbowRPivot = armR.elbowPivot;

  // Primary Weapon Pivot on Right Hand (exact same -0.23 + -0.19 = -0.42 reach as Knight & Mage!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.19, 0.12);
  elbowRPivot.add(weaponPivot);

  const defaultWeaponGroup = new THREE.Group();
  defaultWeaponGroup.name = 'defaultClassWeapon';
  weaponPivot.add(defaultWeaponGroup);
  defaultWeaponGroup.add(createDefaultShinobiTanto(hitMeshes));

  // ============================================================================
  // LEGS: BAGGY DARK OLIVE-GRAPHITE HAKAMA PANTS, BLACK SHIN WRAPS (KYAHAN) & TABI BOOTS
  // ============================================================================
  const hakamaThighGeo = createHakamaThighGeometry();

  const buildLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.145, 0.0, 0);
    bodyPivot.add(legPivot);

    // Voluminous Pleated Dark Olive-Graphite Hakama Thigh
    const thigh = reg(new THREE.Mesh(hakamaThighGeo, pantsMat));
    thigh.position.set(side * 0.008, -0.185, 0);
    legPivot.add(thigh);

    // Bloused fabric fold gathering snugly right above the knee shin wrap
    const kneeBlouse = reg(new THREE.Mesh(new THREE.SphereGeometry(0.112, 10, 8), pantsMat), false);
    kneeBlouse.scale.set(1.06, 0.72, 1.12);
    kneeBlouse.position.set(side * 0.006, -0.335, 0.005);
    legPivot.add(kneeBlouse);

    // Articulated Knee Pivot (exact -0.345 offset matching Knight & Mage!)
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);
    legPivot.add(kneePivot);

    // Fitted Matte-Black Shin Wraps / Gaiters (Kyahan) tapering cleanly down to the ankle
    const shinWrap = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.056, 0.315, 12), wrapMat));
    shinWrap.position.set(0, -0.16, 0.005);
    kneePivot.add(shinWrap);

    // Overlapping horizontal/tilted shin wrap tie bands (distinct silhouette below the baggy hakama)
    for (let s = 0; s < 4; s++) {
      const sr = 0.083 - s * 0.006;
      const shinBand = reg(new THREE.Mesh(new THREE.TorusGeometry(sr, 0.009, 5, 12), wrapMat), false);
      shinBand.rotation.x = Math.PI / 2 + (s % 2 === 0 ? 0.09 : -0.08);
      shinBand.position.set(0, -0.045 - s * 0.068, 0.006);
      kneePivot.add(shinBand);
    }

    // Sleek Low-Profile Black Split-Toe Tabi Boot (grounded cleanly at y = -0.72 -> world y = 0)
    const tabiGroup = new THREE.Group();
    tabiGroup.position.set(0, -0.33, 0.015);
    kneePivot.add(tabiGroup);

    // Contoured ankle & heel shell
    const heel = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.09, 10), tabiMat));
    heel.position.set(0, 0.0, -0.015);
    tabiGroup.add(heel);

    // Slim tapered midfoot / instep arch
    const instep = reg(new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.058, 0.115), tabiMat));
    instep.position.set(0, -0.016, 0.052);
    instep.rotation.x = 0.24;
    tabiGroup.add(instep);

    // Split-Toe Forefoot (inner big-toe lobe + outer toe lobe with clean tabi split cleft!)
    const bigToeLobe = reg(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), tabiMat), false);
    bigToeLobe.scale.set(0.88, 0.62, 1.85);
    bigToeLobe.position.set(-side * 0.025, -0.026, 0.132);
    tabiGroup.add(bigToeLobe);

    const outerToeLobe = reg(new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), tabiMat), false);
    outerToeLobe.scale.set(1.05, 0.6, 1.72);
    outerToeLobe.position.set(side * 0.018, -0.026, 0.125);
    outerToeLobe.rotation.y = side * 0.12;
    tabiGroup.add(outerToeLobe);

    // Thin dark flexible rubberized tabi sole (bottom sits cleanly at y = -0.045 -> total -0.72)
    const sole = reg(new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.016, 0.215), tabiSoleMat), false);
    sole.position.set(0, -0.041, 0.065);
    tabiGroup.add(sole);

    return { legPivot, kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  const legLPivot = legL.legPivot;
  const legRPivot = legR.legPivot;
  const kneeLPivot = legL.kneePivot;
  const kneeRPivot = legR.kneePivot;

  // ============================================================================
  // COSMETIC SOCKETS (Preserved at compatible anatomical positions; ponytail stays visible!)
  // ============================================================================
  const headSocket = new THREE.Group();
  headPivot.add(headSocket);
  const cloakSocket = new THREE.Group();
  cloakSocket.position.set(0, 0.52, -0.175);
  torsoPivot.add(cloakSocket);
  const shoulderLSocket = new THREE.Group();
  shoulderLSocket.position.set(-0.34, 0.52, 0);
  torsoPivot.add(shoulderLSocket);
  const shoulderRSocket = new THREE.Group();
  shoulderRSocket.position.set(0.34, 0.52, 0);
  torsoPivot.add(shoulderRSocket);

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    capePivot,
    capeMidPivot,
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
