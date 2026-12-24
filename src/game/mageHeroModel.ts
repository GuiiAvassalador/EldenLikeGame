import * as THREE from 'three';
import type { RigHandles } from './models';

interface MageHeroTextures {
  steelColor: THREE.CanvasTexture;
  steelBump: THREE.CanvasTexture;
  steelRough: THREE.CanvasTexture;
  chainmailColor: THREE.CanvasTexture;
  chainmailBump: THREE.CanvasTexture;
  hatCloakColor: THREE.CanvasTexture;
  hatCloakBump: THREE.CanvasTexture;
  navyQuiltedColor: THREE.CanvasTexture;
  navyQuiltedBump: THREE.CanvasTexture;
  navyTunicSkirtColor: THREE.CanvasTexture;
  navySleeveColor: THREE.CanvasTexture;
  leatherColor: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
}

let cachedMageTextures: MageHeroTextures | null = null;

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
 * Draws a subtle geometric Greek-key / meander embroidered band across a canvas strip
 * matching the battle-mage's navy tunic lower hem and short sleeve cuffs.
 */
function drawGreekKeyBorder(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  bandHeight: number,
  width: number
): void {
  ctx.save();
  // Subtle darker backing band
  ctx.fillStyle = 'rgba(13, 21, 36, 0.58)';
  ctx.fillRect(0, yTop, width, bandHeight);

  // Fine upper and lower border trim threads
  ctx.fillStyle = 'rgba(142, 160, 186, 0.55)';
  ctx.fillRect(0, yTop + 1, width, 2);
  ctx.fillRect(0, yTop + bandHeight - 3, width, 2);

  // Repeating meander / Greek-key fret motif
  const cell = 16;
  const padY = 5;
  const h = bandHeight - padY * 2;
  ctx.strokeStyle = 'rgba(148, 168, 194, 0.62)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  for (let x = 0; x < width + cell; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, yTop + padY + h);
    ctx.lineTo(x, yTop + padY);
    ctx.lineTo(x + cell * 0.72, yTop + padY);
    ctx.lineTo(x + cell * 0.72, yTop + padY + h * 0.68);
    ctx.lineTo(x + cell * 0.34, yTop + padY + h * 0.68);
    ctx.lineTo(x + cell * 0.34, yTop + padY + h * 0.34);
    ctx.lineTo(x + cell * 0.52, yTop + padY + h * 0.34);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + cell * 0.72, yTop + padY + h);
    ctx.lineTo(x + cell, yTop + padY + h);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Generates lightweight cached procedural textures (256x256) for the Battle-Mage:
 * - Weathered dark gunmetal steel (breastplate, pauldron, poleyns, brooches)
 * - Interlocking dark metallic chainmail (arms beneath sleeves)
 * - Worn dark charcoal / matte-black felt & woven wool (wide hat & tattered cloak)
 * - Deep navy-blue/indigo quilted gambeson & geometric-bordered tunic/sleeves
 * - Weathered matte brown leather (bandolier, double belt, hip pouch, bracers, boots)
 * - Carved dark hardwood (battle-mage quarterstaff)
 */
function getMageHeroTextures(): MageHeroTextures {
  if (cachedMageTextures) return cachedMageTextures;

  const size = 256;

  // 1. Weathered Dark Gunmetal Steel (Color, Bump, Roughness)
  const [steelC, sCtx] = makeCanvas(size);
  const [steelB, sbCtx] = makeCanvas(size);
  const [steelR, srCtx] = makeCanvas(size);

  const sGrad = sCtx.createLinearGradient(0, 0, 0, size);
  sGrad.addColorStop(0, '#595f68');
  sGrad.addColorStop(0.45, '#434851');
  sGrad.addColorStop(1, '#2d3138');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, size, size);

  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, size, size);

  srCtx.fillStyle = '#747474';
  srCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const x = hash2(i, 1.7) * size;
    const y = hash2(i, 5.1) * size;
    const r = 3 + hash2(i, 8.9) * 14;
    const bright = hash2(i, 12.3) > 0.5;
    sCtx.fillStyle = bright ? 'rgba(138, 145, 156, 0.08)' : 'rgba(18, 20, 25, 0.14)';
    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fill();

    sbCtx.fillStyle = bright ? 'rgba(162, 162, 162, 0.11)' : 'rgba(96, 96, 96, 0.13)';
    sbCtx.beginPath();
    sbCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    sbCtx.fill();

    srCtx.fillStyle = bright ? 'rgba(96, 96, 96, 0.14)' : 'rgba(148, 148, 148, 0.15)';
    srCtx.beginPath();
    srCtx.arc(x, y, r, 0, Math.PI * 2);
    srCtx.fill();
  }

  // Fine worn battle scratches
  for (let i = 0; i < 72; i++) {
    const x = hash2(i + 410, 2.3) * size;
    const y = hash2(i + 410, 7.1) * size;
    const len = 8 + hash2(i + 410, 4.4) * 28;
    const ang = -0.9 + hash2(i + 410, 9.7) * 1.8;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;

    sCtx.strokeStyle = 'rgba(176, 184, 194, 0.22)';
    sCtx.lineWidth = 0.8 + hash2(i, 15.2) * 0.8;
    sCtx.beginPath();
    sCtx.moveTo(x, y);
    sCtx.lineTo(ex, ey);
    sCtx.stroke();

    sbCtx.strokeStyle = 'rgba(42, 42, 42, 0.38)';
    sbCtx.lineWidth = 1.0;
    sbCtx.beginPath();
    sbCtx.moveTo(x, y);
    sbCtx.lineTo(ex, ey);
    sbCtx.stroke();

    srCtx.strokeStyle = 'rgba(60, 60, 60, 0.3)';
    srCtx.lineWidth = 0.9;
    srCtx.beginPath();
    srCtx.moveTo(x, y);
    srCtx.lineTo(ex, ey);
    srCtx.stroke();
  }

  // Subtle seam darkening along borders
  sCtx.strokeStyle = 'rgba(16, 18, 22, 0.32)';
  sCtx.lineWidth = 5;
  sCtx.strokeRect(2.5, 2.5, size - 5, size - 5);

  // 2. Dark Interlocking Chainmail (Color + Bump)
  const [mailC, mCtx] = makeCanvas(size);
  const [mailB, mbCtx] = makeCanvas(size);
  mCtx.fillStyle = '#111419';
  mCtx.fillRect(0, 0, size, size);
  mbCtx.fillStyle = '#222222';
  mbCtx.fillRect(0, 0, size, size);

  const stepX = 12;
  const stepY = 10;
  for (let row = -1; row <= size / stepY + 1; row++) {
    const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
    for (let col = -1; col <= size / stepX + 1; col++) {
      const cx = col * stepX + offsetX;
      const cy = row * stepY;
      const tone = Math.floor(52 + hash2(col + row * 17, 2.9) * 30);

      mCtx.strokeStyle = `rgb(${tone - 16}, ${tone - 14}, ${tone - 10})`;
      mCtx.lineWidth = 2.5;
      mCtx.beginPath();
      mCtx.arc(cx, cy, 4.3, 0, Math.PI * 2);
      mCtx.stroke();

      mCtx.strokeStyle = `rgb(${tone + 34}, ${tone + 38}, ${tone + 44})`;
      mCtx.lineWidth = 1.2;
      mCtx.beginPath();
      mCtx.arc(cx, cy - 0.5, 4.0, Math.PI * 1.1, Math.PI * 1.9);
      mCtx.stroke();

      mbCtx.strokeStyle = '#d2d2d2';
      mbCtx.lineWidth = 2.3;
      mbCtx.beginPath();
      mbCtx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      mbCtx.stroke();
    }
  }

  // 3. Worn Dark Charcoal / Matte-Black Cloth (Hat & Tattered Cloak)
  const [hatC, hCtx] = makeCanvas(size);
  const [hatB, hbCtx] = makeCanvas(size);

  const hatGrad = hCtx.createLinearGradient(0, 0, 0, size);
  hatGrad.addColorStop(0, '#36393f');
  hatGrad.addColorStop(0.55, '#2a2d33');
  hatGrad.addColorStop(0.88, '#202226');
  hatGrad.addColorStop(1, '#191a1d');
  hCtx.fillStyle = hatGrad;
  hCtx.fillRect(0, 0, size, size);

  hbCtx.fillStyle = '#808080';
  hbCtx.fillRect(0, 0, size, size);

  // Coarse dark wool weave & subtle road dust smudges
  for (let y = 0; y < size; y += 3) {
    const a = 0.045 + hash2(y, 1.4) * 0.05;
    hCtx.fillStyle = y % 6 === 0 ? `rgba(115, 118, 124, ${a})` : `rgba(12, 13, 16, ${a * 1.2})`;
    hCtx.fillRect(0, y, size, 1.2);
    hbCtx.fillStyle = y % 6 === 0 ? 'rgba(195, 195, 195, 0.24)' : 'rgba(65, 65, 65, 0.22)';
    hbCtx.fillRect(0, y, size, 1.2);
  }
  for (let x = 0; x < size; x += 4) {
    const a = 0.04 + hash2(x, 4.7) * 0.04;
    hCtx.fillStyle = x % 8 === 0 ? `rgba(108, 110, 116, ${a})` : `rgba(10, 11, 13, ${a * 1.2})`;
    hCtx.fillRect(x, 0, 1.3, size);
    hbCtx.fillStyle = x % 8 === 0 ? 'rgba(182, 182, 182, 0.2)' : 'rgba(72, 72, 72, 0.18)';
    hbCtx.fillRect(x, 0, 1.3, size);
  }
  for (let i = 0; i < 110; i++) {
    const x = hash2(i + 100, 1.9) * size;
    const y = hash2(i + 100, 5.4) * size;
    const r = 6 + hash2(i + 100, 8.3) * 22;
    const dusty = hash2(i + 100, 13.7) > 0.55;
    hCtx.fillStyle = dusty ? 'rgba(116, 110, 100, 0.07)' : 'rgba(12, 13, 16, 0.1)';
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }

  // 4. Deep Navy-Blue / Indigo Quilted Gambeson (Collar & Upper Tunic)
  const [quiltC, qCtx] = makeCanvas(size);
  const [quiltB, qbCtx] = makeCanvas(size);

  const qGrad = qCtx.createLinearGradient(0, 0, 0, size);
  qGrad.addColorStop(0, '#2a3d61');
  qGrad.addColorStop(0.5, '#21314f');
  qGrad.addColorStop(1, '#18243c');
  qCtx.fillStyle = qGrad;
  qCtx.fillRect(0, 0, size, size);

  qbCtx.fillStyle = '#9a9a9a';
  qbCtx.fillRect(0, 0, size, size);

  // Subtle fabric weave
  for (let y = 0; y < size; y += 3) {
    qCtx.fillStyle = y % 6 === 0 ? 'rgba(130, 155, 200, 0.05)' : 'rgba(10, 14, 24, 0.08)';
    qCtx.fillRect(0, y, size, 1.1);
  }
  // Diamond quilting stitch grid
  const qStep = 24;
  qCtx.strokeStyle = 'rgba(12, 18, 32, 0.52)';
  qCtx.lineWidth = 1.6;
  qbCtx.strokeStyle = '#363636';
  qbCtx.lineWidth = 2.2;
  for (let o = -size; o <= size * 2; o += qStep) {
    qCtx.beginPath();
    qCtx.moveTo(o, 0);
    qCtx.lineTo(o + size, size);
    qCtx.moveTo(o, size);
    qCtx.lineTo(o + size, 0);
    qCtx.stroke();

    qbCtx.beginPath();
    qbCtx.moveTo(o, 0);
    qbCtx.lineTo(o + size, size);
    qbCtx.moveTo(o, size);
    qbCtx.lineTo(o + size, 0);
    qbCtx.stroke();
  }
  // Subtle highlight on quilted diamond centers
  for (let r = 0; r < size; r += qStep) {
    for (let c = 0; c < size; c += qStep) {
      qCtx.fillStyle = 'rgba(110, 136, 182, 0.08)';
      qCtx.beginPath();
      qCtx.arc(c + qStep * 0.5, r + qStep * 0.5, 5, 0, Math.PI * 2);
      qCtx.fill();
    }
  }

  // 5. Deep Navy Tunic Skirt (with subtle vertical folds, road dust & Greek-key embroidered lower border)
  const [skirtC, skCtx] = makeCanvas(size);
  const skGrad = skCtx.createLinearGradient(0, 0, 0, size);
  skGrad.addColorStop(0, '#1c2b46');
  skGrad.addColorStop(0.52, '#243554');
  skGrad.addColorStop(0.82, '#1d2b45');
  skGrad.addColorStop(1, '#162136');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, size, size);

  // Fine woven texture & vertical drapery shading
  for (let x = 0; x < size; x += 2) {
    const fold = Math.sin((x / size) * Math.PI * 10) * 0.5 + 0.5;
    skCtx.fillStyle = fold > 0.5
      ? `rgba(115, 140, 184, ${(fold - 0.5) * 0.12})`
      : `rgba(10, 14, 24, ${(0.5 - fold) * 0.18})`;
    skCtx.fillRect(x, 0, 2, size);
  }
  for (let y = 0; y < size; y += 3) {
    skCtx.fillStyle = y % 6 === 0 ? 'rgba(140, 160, 195, 0.04)' : 'rgba(8, 12, 22, 0.06)';
    skCtx.fillRect(0, y, size, 1.1);
  }
  // Subtle weathered dust & wear near bottom of tunic
  for (let i = 0; i < 65; i++) {
    const x = hash2(i + 300, 1.1) * size;
    const y = size * 0.62 + hash2(i + 300, 6.2) * size * 0.36;
    const r = 5 + hash2(i + 300, 9.8) * 16;
    skCtx.fillStyle = 'rgba(116, 100, 82, 0.08)';
    skCtx.beginPath();
    skCtx.arc(x, y, r, 0, Math.PI * 2);
    skCtx.fill();
  }
  // Embroidered geometric Greek-key hem border near bottom (v ~ 0.80..0.94 on cylinder)
  drawGreekKeyBorder(skCtx, Math.floor(size * 0.78), 32, size);

  // 6. Short Navy Sleeve Texture (with matching Greek-key embroidered cuff trim at bottom)
  const [sleeveC, slCtx] = makeCanvas(size);
  slCtx.fillStyle = '#213150';
  slCtx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    slCtx.fillStyle = y % 6 === 0 ? 'rgba(130, 152, 190, 0.05)' : 'rgba(10, 14, 24, 0.08)';
    slCtx.fillRect(0, y, size, 1.2);
  }
  drawGreekKeyBorder(slCtx, Math.floor(size * 0.72), 40, size);

  // 7. Weathered Matte Brown Leather (Color + Bump)
  const [leatherC, lCtx] = makeCanvas(size);
  const [leatherB, lbCtx] = makeCanvas(size);
  const lGrad = lCtx.createLinearGradient(0, 0, 0, size);
  lGrad.addColorStop(0, '#5a3d2a');
  lGrad.addColorStop(0.55, '#4b3222');
  lGrad.addColorStop(1, '#392417');
  lCtx.fillStyle = lGrad;
  lCtx.fillRect(0, 0, size, size);

  lbCtx.fillStyle = '#808080';
  lbCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = hash2(i + 700, 2.2) * size;
    const y = hash2(i + 700, 6.7) * size;
    const w = 4 + hash2(i + 700, 4.1) * 18;
    const h = 1.5 + hash2(i + 700, 9.4) * 4.5;
    const light = hash2(i + 700, 3.3) > 0.5;
    lCtx.fillStyle = light ? 'rgba(128, 92, 64, 0.16)' : 'rgba(24, 14, 8, 0.2)';
    lCtx.fillRect(x, y, w, h);

    lbCtx.fillStyle = light ? 'rgba(170, 170, 170, 0.2)' : 'rgba(70, 70, 70, 0.22)';
    lbCtx.fillRect(x, y, w, h);
  }
  // Subtle leather edge stitching line
  lCtx.strokeStyle = 'rgba(150, 118, 86, 0.28)';
  lCtx.lineWidth = 1.4;
  lCtx.setLineDash([4, 4]);
  lCtx.strokeRect(8, 8, size - 16, size - 16);
  lCtx.setLineDash([]);

  // 8. Carved Dark Hardwood Staff Texture
  const [woodC, wCtx] = makeCanvas(size);
  wCtx.fillStyle = '#473427';
  wCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 2) {
    const grain = hash2(x, 4.5);
    wCtx.fillStyle = grain > 0.5 ? 'rgba(98, 74, 54, 0.22)' : 'rgba(24, 16, 11, 0.28)';
    wCtx.fillRect(x, 0, 2, size);
  }

  cachedMageTextures = {
    steelColor: finalizeTexture(steelC, true, 1, 1),
    steelBump: finalizeTexture(steelB, false, 1, 1),
    steelRough: finalizeTexture(steelR, false, 1, 1),
    chainmailColor: finalizeTexture(mailC, true, 2.2, 2.2),
    chainmailBump: finalizeTexture(mailB, false, 2.2, 2.2),
    hatCloakColor: finalizeTexture(hatC, true, 1.2, 1.2),
    hatCloakBump: finalizeTexture(hatB, false, 1.5, 1.5),
    navyQuiltedColor: finalizeTexture(quiltC, true, 1.5, 1.5),
    navyQuiltedBump: finalizeTexture(quiltB, false, 1.5, 1.5),
    navyTunicSkirtColor: finalizeTexture(skirtC, true, 2, 1),
    navySleeveColor: finalizeTexture(sleeveC, true, 1.5, 1),
    leatherColor: finalizeTexture(leatherC, true, 1, 1),
    leatherBump: finalizeTexture(leatherB, false, 1.2, 1.2),
    woodColor: finalizeTexture(woodC, true, 1, 2),
  };

  return cachedMageTextures;
}

/**
 * Builds a draped cloth panel with subtle vertical folds and lightly tattered bottom edge
 * for the Mage's long charcoal cloak.
 */
function createTatteredCloakGeometry(opts: {
  topWidth: number;
  bottomWidth: number;
  height: number;
  cols: number;
  rows: number;
  curveZ: number;
  archX: number;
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
    jaggedAmp,
    seed = 1,
  } = opts;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const rowWidth = topWidth + (bottomWidth - topWidth) * v;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const uCentered = u - 0.5;
      const x = uCentered * rowWidth;

      const tearRaw =
        Math.sin(u * Math.PI * 6.0 + seed * 1.9) * 0.42 +
        Math.cos(u * Math.PI * 13.0 - seed * 1.1) * 0.34 +
        (hash2(c + seed * 19, 3.7) - 0.5) * 0.52;
      const tearWeight = v * v;
      const y = -v * height - tearWeight * jaggedAmp * (0.25 + tearRaw);

      const pleat = Math.sin(u * Math.PI * 5.0 + seed * 0.7) * 0.024 * v;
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
 * Builds the iconic wide, wavy, slightly tattered wizard/witch hat brim.
 * Reads unmistakably from the 45-degree overhead gameplay camera and turntable preview.
 */
function createWideHatBrimGeometry(): THREE.BufferGeometry {
  const segs = 36;
  const rings = 4;
  const innerR = 0.165;
  const outerR = 0.49;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings; // 0 = inner crown base, 1 = outer brim edge
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const a = u * Math.PI * 2;
      // Slightly wider side-to-side & organic weathered notch irregularities along outer edge
      const oval = 1.0 + Math.cos(a * 2) * 0.06;
      const notch =
        (Math.sin(a * 7 + 0.8) * 0.018 +
          Math.cos(a * 11 - 0.5) * 0.012 +
          (hash2(s, 9.1) - 0.5) * 0.018) *
        t *
        t;
      const radius = (innerR + (outerR - innerR) * t) * oval + notch;

      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius;

      // Graceful dark-fantasy wavy brim contour: gently arches down over brow & back, undulating along sides
      const wave =
        Math.sin(a * 2 - 0.6) * 0.042 +
        Math.cos(a * 3 + 0.4) * 0.022 +
        Math.sin(a * 5 + 1.2) * 0.012;
      const droop = -0.055 * t * t + wave * t * t;
      // Slight subtle forward tilt over the eyes (+Z)
      const browDip = Math.max(0, Math.sin(a)) * -0.018 * t;
      const y = droop + browDip;

      positions.push(x, y, z);
      uvs.push(u * 2, t);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const i0 = r * (segs + 1) + s;
      const i1 = i0 + 1;
      const i2 = i0 + (segs + 1);
      const i3 = i2 + 1;
      indices.push(i0, i1, i2, i1, i3, i2);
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
 * Builds the tall crumpled conical wizard hat crown with a bent/hooked tip at the apex,
 * faithful to the weathered dark cloth witch/battle-mage hat in the reference art.
 */
function createCrookedHatCrownGeometry(): THREE.BufferGeometry {
  const segs = 20;
  const rings = 12;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings; // 0 = base at brim, 1 = hooked tip

    // Curved spine of the hat: rises cleanly, bends slightly back & right, then hooks sharply downward at the tip
    let cx = 0;
    let cy = 0;
    let cz = 0;
    let rad = 0.185;

    if (t <= 0.72) {
      const u = t / 0.72;
      cx = Math.pow(u, 1.7) * 0.068;
      cy = u * 0.36;
      cz = -Math.pow(u, 1.6) * 0.082;
      // Subtle cloth slouch creases in the mid-crown
      const crease = Math.sin(u * Math.PI * 3.0) * 0.011;
      rad = 0.184 * (1 - u * 0.74) + crease;
    } else {
      // Bent / folded hooked tip curving back-right and slightly downward
      const u = (t - 0.72) / 0.28;
      cx = 0.068 + u * 0.125;
      cy = 0.36 + Math.sin(u * Math.PI * 0.62) * 0.045 - u * u * 0.095;
      cz = -0.082 - u * 0.05;
      rad = Math.max(0.004, 0.048 * (1 - u * 0.94));
    }

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const a = u * Math.PI * 2;
      // Organic crumpled folds along the vertical cloth cone
      const fold = 1.0 + Math.sin(a * 3 + t * 5.2) * 0.065 * (1 - t * 0.5) + Math.cos(a * 5 - t * 3.4) * 0.035;
      const localR = rad * fold;

      const x = cx + Math.cos(a) * localR;
      const z = cz + Math.sin(a) * localR * 1.04;
      const y = cy + Math.sin(a * 2 + t * 4) * 0.008 * (1 - t);

      positions.push(x, y, z);
      uvs.push(u * 1.5, t * 1.4);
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
 * Builds a fitted, slightly slimmer anatomical battle-mage breastplate (cuirass)
 * with subtle central sternum ridge and clean waist taper.
 */
function createMageCuirassGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.245, 0.192, 0.42, 14, 4, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    x *= 1.13;
    z *= 0.80;

    // Gentle chest contour & central vertical armor ridge on front (+Z)
    const chestBand = Math.max(0, 1 - Math.abs(y - 0.05) / 0.21);
    if (z > 0) {
      const keel = Math.max(0, 1 - Math.abs(x) / 0.19);
      z += chestBand * (0.042 + keel * 0.026);
    } else {
      z -= chestBand * 0.016;
    }

    // Scoop neckline slightly lower at front center so quilted navy collar shows clearly above
    let yAdj = y;
    if (y > 0.14 && z > 0.05) {
      const neckCenter = Math.max(0, 1 - Math.abs(x) / 0.14);
      yAdj -= neckCenter * 0.045;
    }

    pos.setXYZ(i, x, yAdj, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the navy tunic lower skirt with natural vertical drape folds and gentle flare
 * so the geometric embroidered hem sits cleanly around mid-thigh.
 */
function createNavyTunicSkirtGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.218, 0.295, 0.42, 18, 5, true);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const v = 0.5 - y / 0.42; // 0 = waist top, 1 = hem bottom
    x *= 1.1;
    z *= 0.86;

    const ang = Math.atan2(z, x);
    const pleat = (Math.sin(ang * 7) * 0.014 + Math.cos(ang * 4 + 0.5) * 0.01) * v;
    const len = Math.hypot(x, z) || 1;
    x += (x / len) * pleat;
    z += (z / len) * pleat;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an angular faceted dark-steel knee guard (poleyn).
 */
function createMagePoleynGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.088);
  shape.lineTo(0.076, 0.022);
  shape.lineTo(0.064, -0.064);
  shape.lineTo(0, -0.098);
  shape.lineTo(-0.064, -0.064);
  shape.lineTo(-0.076, 0.022);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.009,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.016);
  return geo;
}

/**
 * Builds the battle-mage's weathered dark hardwood quarterstaff with leather grip wraps,
 * forged dark-iron ferrules, and an arcane iron finial right at local z = 1.38
 * (matching engine.ts getStaffTipWorldPosition). ZERO fire or glowing neon primitives.
 */
function createBattleMageStaff(
  tex: MageHeroTextures,
  hitMeshes: THREE.Mesh[]
): THREE.Group {
  const staff = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xa48a74,
    map: tex.woodColor,
    roughness: 0.84,
    metalness: 0.06,
  });
  const wrapLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x7d5840,
    map: tex.leatherColor,
    roughness: 0.82,
    metalness: 0.08,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ae,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.016,
    metalness: 0.72,
    roughness: 0.42,
  });

  const reg = <T extends THREE.Mesh>(mesh: T, cast = true): T => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Main carved hardwood shaft spanning z = -0.56 .. +1.34 (total length 1.90)
  const shaft = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.037, 1.9, 10), woodMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.39;
  staff.add(shaft);

  // Wrapped weathered leather grip around the hand hold (z = -0.14 .. +0.26)
  const grip = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.4, 10), wrapLeatherMat), false);
  grip.rotation.x = Math.PI / 2;
  grip.position.z = 0.06;
  staff.add(grip);

  // Leather spiral grip ridges
  for (let i = 0; i < 6; i++) {
    const ridge = reg(new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.006, 5, 10), wrapLeatherMat), false);
    ridge.position.z = -0.1 + i * 0.065;
    ridge.rotation.y = 0.14;
    staff.add(ridge);
  }

  // Dark forged iron binding collars & ferrules along the staff (matching reference)
  const bandPositions = [-0.52, -0.22, 0.34, 0.72, 1.12, 1.28];
  for (const bz of bandPositions) {
    const isEndCap = bz < -0.45 || bz > 1.2;
    const band = reg(
      new THREE.Mesh(
        new THREE.CylinderGeometry(isEndCap ? 0.042 : 0.038, isEndCap ? 0.044 : 0.038, isEndCap ? 0.085 : 0.045, 10),
        ironMat
      ),
      false
    );
    band.rotation.x = Math.PI / 2;
    band.position.z = bz;
    staff.add(band);
  }

  // Refined dark-steel forged staff head finial centered cleanly at z = 1.38 (projectile origin)
  const finialRing = reg(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.015, 6, 12), ironMat));
  finialRing.position.z = 1.36;
  staff.add(finialRing);

  const finialTip = reg(new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 6), ironMat), false);
  finialTip.rotation.x = Math.PI / 2;
  finialTip.position.z = 1.43;
  staff.add(finialTip);

  return staff;
}

export interface CreateMageHeroParams {
  isPartner: boolean;
  contactShadow: THREE.Mesh;
}

/**
 * Builds the upgraded dark-fantasy Battle-Mage 3D hero model matching the reference artwork:
 * - Wide irregular wavy dark charcoal witch/wizard hat with folded crooked tip
 * - Sculpted face under brim shadow + layered ash-blonde hair locks
 * - Deep navy-blue/indigo quilted high-collar tunic with geometric Greek-key hem & sleeve embroidery
 * - Fitted riveted dark gunmetal steel breastplate & segmented dark-steel pauldron(s)
 * - Dark chainmail sleeves underneath short embroidered sleeves
 * - Long tattered dark charcoal cloak fastened by twin circular engraved metallic brooches
 * - Weathered brown leather diagonal cross-strap, double waist belt & left hip pouch
 * - Dark leather/steel bracers, fitted leather gloves, dark trousers, angular poleyns & folded-cuff boots
 * - ZERO fire effects, ZERO PointLights; preserves 100% of RigHandles pivots & animation contracts.
 */
export function createMageHeroModel(params: CreateMageHeroParams): RigHandles {
  const { isPartner, contactShadow } = params;
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const tex = getMageHeroTextures();

  const reg = <T extends THREE.Mesh>(mesh: T, cast = true): T => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Per-rig materials (safe to dispose on preview teardown, sharing cached lightweight CanvasTextures)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xaab2bd,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.02,
    roughnessMap: tex.steelRough,
    metalness: 0.68,
    roughness: 0.46,
  });

  const steelTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc2cad4,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.016,
    metalness: 0.76,
    roughness: 0.36,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x767e88,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.018,
    metalness: 0.65,
    roughness: 0.5,
  });

  const chainmailMat = new THREE.MeshStandardMaterial({
    color: 0xc0c8d2,
    map: tex.chainmailColor,
    bumpMap: tex.chainmailBump,
    bumpScale: 0.034,
    metalness: 0.72,
    roughness: 0.48,
  });

  const hatClothMat = new THREE.MeshStandardMaterial({
    color: 0xc4c8cf,
    map: tex.hatCloakColor,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.028,
    metalness: 0.04,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const cloakClothMat = new THREE.MeshStandardMaterial({
    color: 0xb0b5bd,
    map: tex.hatCloakColor,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.026,
    metalness: 0.04,
    roughness: 0.91,
    side: THREE.DoubleSide,
  });

  const cloakShadowMat = new THREE.MeshStandardMaterial({
    color: 0x8e939c,
    map: tex.hatCloakColor,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.026,
    metalness: 0.04,
    roughness: 0.93,
    side: THREE.DoubleSide,
  });

  const navyQuiltedMat = new THREE.MeshStandardMaterial({
    color: 0xd0dbf0,
    map: tex.navyQuiltedColor,
    bumpMap: tex.navyQuiltedBump,
    bumpScale: 0.024,
    metalness: 0.05,
    roughness: 0.86,
  });

  const navySkirtMat = new THREE.MeshStandardMaterial({
    color: 0xd2dcf0,
    map: tex.navyTunicSkirtColor,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.016,
    metalness: 0.05,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  const navySleeveMat = new THREE.MeshStandardMaterial({
    color: 0xd2dcf0,
    map: tex.navySleeveColor,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.016,
    metalness: 0.05,
    roughness: 0.88,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0xc7a387,
    map: tex.leatherColor,
    bumpMap: tex.leatherBump,
    bumpScale: 0.02,
    metalness: 0.08,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const darkLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x856651,
    map: tex.leatherColor,
    bumpMap: tex.leatherBump,
    bumpScale: 0.022,
    metalness: 0.08,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  const trouserMat = new THREE.MeshStandardMaterial({
    color: 0x2a2725,
    bumpMap: tex.hatCloakBump,
    bumpScale: 0.016,
    metalness: 0.04,
    roughness: 0.9,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd8b194,
    metalness: 0.03,
    roughness: 0.68,
  });

  const skinShadowMat = new THREE.MeshStandardMaterial({
    color: 0xb78d70,
    metalness: 0.03,
    roughness: 0.72,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xb29f7a,
    metalness: 0.06,
    roughness: 0.76,
    side: THREE.DoubleSide,
  });

  const hairDarkMat = new THREE.MeshStandardMaterial({
    color: 0x887654,
    metalness: 0.05,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const eyeDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26292e,
    roughness: 0.35,
    metalness: 0.1,
  });

  root.add(contactShadow);

  // Subtle player indicator ring on ground (identical to Knight & all playable classes)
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
  // BODY PIVOT (Matches y = 0.72 baseline in heroLocomotion.ts & engine.ts)
  // ============================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Inner dark trousers pelvis base
  const pelvisCore = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.2, 10), trouserMat));
  pelvisCore.scale.set(1.08, 1, 0.82);
  pelvisCore.position.y = 0.02;
  bodyPivot.add(pelvisCore);

  // Deep Navy-Blue / Indigo Long Tunic Skirt with Embroidered Greek-Key Hem (reaches mid-thigh)
  const tunicSkirt = reg(new THREE.Mesh(createNavyTunicSkirtGeometry(), navySkirtMat));
  tunicSkirt.position.y = -0.055;
  bodyPivot.add(tunicSkirt);

  // Articulated Upper Torso Pivot (spine counter-rotation, breathing & forward run drive)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  // Quilted Deep Navy Gambeson Under-Torso (visible at shoulders, sides & collar)
  const quiltedUnderTorso = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.2, 0.48, 12), navyQuiltedMat));
  quiltedUnderTorso.scale.set(1.12, 1, 0.79);
  quiltedUnderTorso.position.y = 0.285;
  torsoPivot.add(quiltedUnderTorso);

  // High Quilted Navy Collar rising around neck with small front clasps
  const highCollar = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.17, 0.135, 12), navyQuiltedMat));
  highCollar.scale.set(1.05, 1, 0.96);
  highCollar.position.set(0, 0.545, 0.005);
  torsoPivot.add(highCollar);

  // Small horizontal leather/metal throat clasps on the high quilted collar
  for (const cy of [0.515, 0.56]) {
    const claspBar = reg(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.012, 0.016), leatherMat), false);
    claspBar.position.set(0, cy, 0.155);
    torsoPivot.add(claspBar);
    for (const sx of [-0.032, 0.032]) {
      const stud = reg(new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), steelTrimMat), false);
      stud.position.set(sx, cy, 0.16);
      torsoPivot.add(stud);
    }
  }

  // Fitted Weathered Dark-Steel Breastplate (Cuirass) over the Navy Tunic
  const cuirass = reg(new THREE.Mesh(createMageCuirassGeometry(), steelMat));
  cuirass.position.y = 0.265;
  torsoPivot.add(cuirass);

  // Subtle metallic lower waist rim & neckline trim of breastplate
  const waistRim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.015, 6, 18), darkSteelMat), false);
  waistRim.rotation.x = Math.PI / 2;
  waistRim.scale.set(1.08, 0.82, 1.0);
  waistRim.position.set(0, 0.06, 0.006);
  torsoPivot.add(waistRim);

  // Discreet rivets studding the edges of the dark-steel breastplate
  const rivetGeo = new THREE.SphereGeometry(0.0095, 6, 5);
  const chestRivets: Array<[number, number, number]> = [
    [-0.155, 0.40, 0.175],
    [-0.085, 0.41, 0.212],
    [0.085, 0.41, 0.212],
    [0.155, 0.40, 0.175],
    [-0.175, 0.26, 0.165],
    [0.175, 0.26, 0.165],
    [-0.135, 0.11, 0.172],
    [0.0, 0.10, 0.195],
    [0.135, 0.11, 0.172],
  ];
  for (const [rx, ry, rz] of chestRivets) {
    const riv = reg(new THREE.Mesh(rivetGeo, steelTrimMat), false);
    riv.position.set(rx, ry, rz);
    torsoPivot.add(riv);
  }

  // Subtle side buckle straps joining breastplate and backplate on both flanks
  for (const side of [-1, 1] as const) {
    for (const sy of [0.16, 0.27]) {
      const sideStrap = reg(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.14), leatherMat), false);
      sideStrap.position.set(side * 0.245, sy, 0.0);
      torsoPivot.add(sideStrap);
      const sideBuckle = reg(new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.028), steelTrimMat), false);
      sideBuckle.position.set(side * 0.248, sy, 0.035);
      torsoPivot.add(sideBuckle);
    }
  }

  // ============================================================================
  // WEATHERED BROWN LEATHER DIAGONAL CROSS-STRAP, DOUBLE WAIST BELT & HIP POUCH
  // ============================================================================
  // Diagonal Bandolier Cross-Strap across the breastplate (from right shoulder down to left hip)
  const crossStrapFront = reg(new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.56, 0.018), leatherMat), false);
  crossStrapFront.position.set(0.0, 0.26, 0.228);
  crossStrapFront.rotation.z = 0.68;
  crossStrapFront.rotation.x = 0.08;
  torsoPivot.add(crossStrapFront);

  const crossStrapBack = reg(new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.56, 0.018), leatherMat), false);
  crossStrapBack.position.set(0.0, 0.26, -0.188);
  crossStrapBack.rotation.z = -0.68;
  torsoPivot.add(crossStrapBack);

  // Small metal buckle on the diagonal chest strap
  const crossBuckle = reg(new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.056, 0.028), steelTrimMat), false);
  crossBuckle.position.set(0.085, 0.34, 0.236);
  crossBuckle.rotation.z = 0.68;
  torsoPivot.add(crossBuckle);

  // Double Weathered Brown Leather Waist Belt (on bodyPivot so it moves with hips/skirt)
  const beltUpper = reg(new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.026, 7, 18), leatherMat));
  beltUpper.rotation.x = Math.PI / 2 + 0.04;
  beltUpper.scale.set(1.09, 0.84, 1.0);
  beltUpper.position.set(0, 0.165, 0.008);
  bodyPivot.add(beltUpper);

  const beltLower = reg(new THREE.Mesh(new THREE.TorusGeometry(0.246, 0.024, 7, 18), leatherMat));
  beltLower.rotation.x = Math.PI / 2 - 0.11;
  beltLower.rotation.y = -0.15;
  beltLower.scale.set(1.09, 0.85, 1.0);
  beltLower.position.set(0, 0.11, 0.01);
  bodyPivot.add(beltLower);

  // Iron Belt Buckle & Hanging Strap Tail with Metallic Tip
  const beltBuckle = reg(new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.064, 0.03), steelTrimMat));
  beltBuckle.position.set(0.03, 0.155, 0.214);
  beltBuckle.rotation.z = -0.06;
  bodyPivot.add(beltBuckle);

  const beltBuckleVoid = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.034, 0.034), darkLeatherMat);
  beltBuckleVoid.position.set(0.03, 0.155, 0.214);
  bodyPivot.add(beltBuckleVoid);

  const beltTail = reg(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.175, 0.016), leatherMat), false);
  beltTail.position.set(-0.045, 0.055, 0.224);
  beltTail.rotation.z = -0.22;
  beltTail.rotation.x = -0.12;
  bodyPivot.add(beltTail);

  const beltTailTip = reg(new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.045, 4), steelTrimMat), false);
  beltTailTip.position.set(-0.066, -0.04, 0.236);
  beltTailTip.rotation.z = Math.PI - 0.22;
  beltTailTip.rotation.y = Math.PI / 4;
  bodyPivot.add(beltTailTip);

  // Small Sculpted Weathered Brown Leather Pouch on the Left Hip (-X side)
  const hipPouch = new THREE.Group();
  hipPouch.position.set(-0.225, 0.075, 0.11);
  hipPouch.rotation.set(-0.06, -0.58, 0.08);
  bodyPivot.add(hipPouch);

  const pouchBody = reg(new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.135, 0.068), leatherMat));
  hipPouch.add(pouchBody);

  const pouchFlap = reg(new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.068, 0.076), darkLeatherMat), false);
  pouchFlap.position.set(0, 0.042, 0.006);
  pouchFlap.rotation.x = 0.08;
  hipPouch.add(pouchFlap);

  const pouchClasp = reg(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.042, 0.016), steelTrimMat), false);
  pouchClasp.position.set(0, 0.005, 0.042);
  hipPouch.add(pouchClasp);

  // ============================================================================
  // LONG DARK CHARCOAL TATTERED CLOAK + TWIN COLLARBONE METALLIC BROOCHES
  // ============================================================================
  // Draped charcoal cloak mantle pooling across the upper shoulders & neck
  const cloakMantle = reg(new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.062, 8, 20, Math.PI * 1.48), cloakClothMat));
  cloakMantle.rotation.x = Math.PI / 2 + 0.16;
  cloakMantle.rotation.z = Math.PI * 0.76;
  cloakMantle.scale.set(1.16, 0.94, 1.0);
  cloakMantle.position.set(0, 0.515, -0.025);
  torsoPivot.add(cloakMantle);

  // Secondary shoulder cloak fold draping naturally over the left shoulder (-X)
  const leftShoulderMantle = reg(
    new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.052, 7, 14, Math.PI * 1.08), cloakShadowMat)
  );
  leftShoulderMantle.position.set(-0.23, 0.51, -0.015);
  leftShoulderMantle.rotation.set(0.26, -0.35, 0.56);
  torsoPivot.add(leftShoulderMantle);

  // Twin Circular Engraved Metallic Collarbone Brooches fastening the cloak
  const broochGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.016, 12);
  broochGeo.rotateX(Math.PI / 2);
  const broochRimGeo = new THREE.TorusGeometry(0.036, 0.008, 6, 12);
  for (const side of [-1, 1] as const) {
    const bx = side * 0.152;
    const by = 0.468;
    const bz = 0.188;

    const brooch = reg(new THREE.Mesh(broochGeo, steelTrimMat), false);
    brooch.position.set(bx, by, bz);
    brooch.rotation.y = side * 0.34;
    torsoPivot.add(brooch);

    const broochRim = reg(new THREE.Mesh(broochRimGeo, darkSteelMat), false);
    broochRim.position.set(bx, by, bz + 0.006);
    broochRim.rotation.y = side * 0.34;
    torsoPivot.add(broochRim);

    // Small brown leather tab connecting each brooch down to the cuirass rim
    const tab = reg(new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.068, 0.014), leatherMat), false);
    tab.position.set(bx * 0.96, by - 0.042, bz + 0.005);
    tab.rotation.y = side * 0.32;
    torsoPivot.add(tab);
  }

  // Two-Tier Reactive Long Tattered Charcoal Cloak (wired directly into heroLocomotion.ts!)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.51, -0.165);
  torsoPivot.add(capePivot);

  const upperCloakGeo = createTatteredCloakGeometry({
    topWidth: 0.56,
    bottomWidth: 0.72,
    height: 0.50,
    cols: 10,
    rows: 4,
    curveZ: -0.075,
    archX: -0.11,
    jaggedAmp: 0.016,
    seed: 14,
  });
  const capeMesh = reg(new THREE.Mesh(upperCloakGeo, cloakClothMat));
  capeMesh.rotation.x = 0.05;
  capePivot.add(capeMesh);

  // Subtle side cloak wrap wings on upper tier (parented under capeMesh so cosmetic swap hides all)
  for (const side of [-1, 1] as const) {
    const wingGeo = createTatteredCloakGeometry({
      topWidth: 0.22,
      bottomWidth: 0.28,
      height: 0.48,
      cols: 5,
      rows: 4,
      curveZ: -0.06,
      archX: -0.06,
      jaggedAmp: 0.016,
      seed: 20 + side * 5,
    });
    const wing = reg(new THREE.Mesh(wingGeo, cloakShadowMat));
    wing.position.set(side * 0.25, -0.01, 0.035);
    wing.rotation.set(0.05, side * 0.42, side * 0.08);
    capeMesh.add(wing);
  }

  // Lower Articulated Cloak Tier with lightly tattered/frayed bottom hem
  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(0, -0.47, -0.075);
  capeMesh.add(capeMidPivot);

  const lowerCloakGeo = createTatteredCloakGeometry({
    topWidth: 0.72,
    bottomWidth: 0.92,
    height: 0.68,
    cols: 12,
    rows: 6,
    curveZ: -0.14,
    archX: -0.12,
    jaggedAmp: 0.095,
    seed: 31,
  });
  const lowerCloakMesh = reg(new THREE.Mesh(lowerCloakGeo, cloakClothMat));
  capeMidPivot.add(lowerCloakMesh);

  // ============================================================================
  // HEAD PIVOT: SCULPTED FACE, ASH-BLONDE HAIR LOCKS & ICONIC WIDE CROOKED HAT
  // ============================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.60, 0);
  torsoPivot.add(headPivot);

  // Neck column connecting high quilted collar to jaw
  const neck = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.092, 0.13, 10), skinShadowMat), false);
  neck.position.set(0, 0.04, 0.008);
  headPivot.add(neck);

  // Sculpted stylized cranium & slightly tapered heroic jawline (NOT a plain raw sphere)
  const headGeo = new THREE.SphereGeometry(0.158, 16, 14);
  const hPos = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);

    y *= 1.16; // Slightly oval anatomical head
    x *= 0.92;
    // Taper lower jaw & chin cleanly
    if (y < -0.02) {
      const chinT = Math.min(1, (-y - 0.02) / 0.16);
      x *= 1 - chinT * 0.28;
      if (z > 0) z += chinT * 0.015;
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const headMesh = reg(new THREE.Mesh(headGeo, skinMat));
  headMesh.position.set(0, 0.195, 0.01);
  headPivot.add(headMesh);

  // Subtle nose bridge & brow ridge under the hat shadow
  const nose = reg(new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.052, 5), skinMat), false);
  nose.position.set(0, 0.188, 0.165);
  nose.rotation.x = 0.22;
  headPivot.add(nose);

  const browRidge = reg(new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.018, 0.032), skinShadowMat), false);
  browRidge.position.set(0, 0.224, 0.145);
  headPivot.add(browRidge);

  // Determined dark eyes (NO bright glowing neon eyes)
  const eyeGeo = new THREE.SphereGeometry(0.016, 8, 6);
  for (const side of [-1, 1] as const) {
    const eye = new THREE.Mesh(eyeGeo, eyeDarkMat);
    eye.scale.set(1.2, 0.72, 0.7);
    eye.position.set(side * 0.048, 0.205, 0.145);
    headPivot.add(eye);
  }

  // Layered Short / Medium Ash-Blonde Hair Locks framing both cheeks, temples & nape
  const hairBackCap = reg(
    new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), hairDarkMat),
    false
  );
  hairBackCap.position.set(0, 0.21, -0.015);
  hairBackCap.rotation.x = -0.35;
  headPivot.add(hairBackCap);

  const lockGeo = new THREE.ConeGeometry(0.034, 0.22, 6);
  lockGeo.scale(0.82, 1.0, 0.45);

  const hairLockSpecs: Array<[number, number, number, number, number, number, boolean]> = [
    // Left & right cheek framing locks peeking cleanly from under hat brim
    [-0.132, 0.145, 0.088, 0.18, 0.45, 0.14, false],
    [-0.152, 0.13, 0.035, 0.12, 0.2, 0.2, true],
    [-0.142, 0.12, -0.045, -0.08, -0.15, 0.16, false],
    [0.132, 0.145, 0.088, 0.18, -0.45, -0.14, false],
    [0.152, 0.13, 0.035, 0.12, -0.2, -0.2, true],
    [0.142, 0.12, -0.045, -0.08, 0.15, -0.16, false],
    // Subtle parted forehead bangs peeking beneath hat brim
    [-0.068, 0.21, 0.132, 0.28, 0.35, 0.38, false],
    [0.068, 0.21, 0.132, 0.28, -0.35, -0.38, false],
    // Back-of-neck layered strands
    [-0.085, 0.11, -0.128, -0.22, 0.1, 0.1, true],
    [0.0, 0.105, -0.142, -0.26, 0.0, 0.0, true],
    [0.085, 0.11, -0.128, -0.22, -0.1, -0.1, true],
  ];

  for (const [lx, ly, lz, rx, ry, rz, darker] of hairLockSpecs) {
    const lock = reg(new THREE.Mesh(lockGeo, darker ? hairDarkMat : hairMat), false);
    lock.position.set(lx, ly, lz);
    // Point cone tip downward
    lock.rotation.set(Math.PI + rx, ry, rz);
    headPivot.add(lock);
  }

  // ICONIC WIDE-BRIMMED CROOKED-TIP DARK CHARCOAL WIZARD HAT
  const hatGroup = new THREE.Group();
  hatGroup.name = 'defaultClassHat';
  hatGroup.position.set(0, 0.285, -0.01);
  hatGroup.rotation.x = -0.08;
  hatGroup.rotation.z = -0.03;
  headPivot.add(hatGroup);

  const hatBrim = reg(new THREE.Mesh(createWideHatBrimGeometry(), hatClothMat));
  hatGroup.add(hatBrim);

  // Folded cloth hatband wrapping the base of the crown
  const hatBand = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.194, 0.075, 18), darkLeatherMat), false);
  hatBand.position.y = 0.036;
  hatGroup.add(hatBand);

  const hatBandCord = reg(new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.012, 6, 18), cloakShadowMat), false);
  hatBandCord.rotation.x = Math.PI / 2;
  hatBandCord.position.y = 0.056;
  hatGroup.add(hatBandCord);

  // Tall crumpled crooked conical crown with folded/hooked tip
  const hatCrown = reg(new THREE.Mesh(createCrookedHatCrownGeometry(), hatClothMat));
  hatCrown.position.y = 0.012;
  hatGroup.add(hatCrown);

  // ============================================================================
  // ARMS: SEGMENTED DARK-STEEL PAULDRON(S), EMBROIDERED NAVY SLEEVES,
  // DARK CHAINMAIL ARMS, LEATHER/METAL BRACERS & FITTED LEATHER GLOVES
  // ============================================================================
  const buildArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.345, 0.485, 0);
    torsoPivot.add(armPivot);

    // Segmented Dark-Steel Pauldron (prominent layered plates on weapon shoulder +X,
    // lighter sleek under-cloak steel shoulder cap on off-hand -X — NEVER smooth spheres!)
    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.015, 0.035, 0);
    armPivot.add(pauldronGroup);

    if (side > 0) {
      // Full layered segmented battle-mage steel pauldron (3 articulated overlapping lames)
      const topPlate = reg(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.118, 0.145, 0.078, 10, 1, false, -Math.PI * 0.35, Math.PI * 1.35),
          steelMat
        )
      );
      topPlate.position.set(0.02, 0.025, 0);
      topPlate.rotation.z = -0.38;
      pauldronGroup.add(topPlate);

      const topTrim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.013, 6, 12, Math.PI * 1.15), steelTrimMat), false);
      topTrim.position.set(0.01, 0.055, 0);
      topTrim.rotation.set(Math.PI / 2, 0.35, 0.35);
      pauldronGroup.add(topTrim);

      for (let l = 0; l < 2; l++) {
        const lame = reg(
          new THREE.Mesh(
            new THREE.CylinderGeometry(
              0.128 - l * 0.01,
              0.138 - l * 0.01,
              0.055,
              10,
              1,
              false,
              -Math.PI * 0.32,
              Math.PI * 1.25
            ),
            l === 0 ? darkSteelMat : steelMat
          )
        );
        lame.position.set(0.032 - l * 0.008, -0.035 - l * 0.048, 0);
        lame.rotation.z = -0.22 + l * 0.04;
        pauldronGroup.add(lame);
      }

      // Leather binding strap beneath pauldron
      const pStrap = reg(new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.011, 5, 12), leatherMat), false);
      pStrap.rotation.x = Math.PI / 2;
      pStrap.position.set(0.01, -0.11, 0);
      pauldronGroup.add(pStrap);
    } else {
      // Sleek dark-steel segmented shoulder cap under the draped charcoal cloak on left shoulder
      const capPlate = reg(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.105, 0.128, 0.068, 10, 1, false, Math.PI * 0.15, Math.PI * 1.2),
          darkSteelMat
        )
      );
      capPlate.position.set(-0.015, 0.015, 0);
      capPlate.rotation.z = 0.34;
      pauldronGroup.add(capPlate);

      const capLame = reg(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.116, 0.124, 0.048, 10, 1, false, Math.PI * 0.2, Math.PI * 1.1),
          steelMat
        )
      );
      capLame.position.set(-0.025, -0.038, 0);
      capLame.rotation.z = 0.2;
      pauldronGroup.add(capLame);
    }

    // Short Embroidered Navy-Blue Tunic Sleeve (with Greek-key cuff border)
    const shortSleeve = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.092, 0.175, 10), navySleeveMat));
    shortSleeve.position.set(0, -0.075, 0);
    armPivot.add(shortSleeve);

    // Dark Chainmail Lower Bicep & Elbow Joint peeking beneath the short navy sleeve
    const chainUpperArm = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.072, 0.15, 10), chainmailMat));
    chainUpperArm.position.set(0, -0.18, 0);
    armPivot.add(chainUpperArm);

    const elbowCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 6), chainmailMat), false);
    elbowCore.position.set(0, -0.23, 0);
    armPivot.add(elbowCore);

    // Articulated Forearm Elbow Pivot (matches warriorKnightModel.ts at y = -0.23!)
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    armPivot.add(elbowPivot);

    // Dark Chainmail Upper Forearm peeking above the leather bracer
    const chainForearm = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.09, 10), chainmailMat));
    chainForearm.position.set(0, -0.035, 0.008);
    elbowPivot.add(chainForearm);

    // Weathered Dark Brown Leather & Metal-Trimmed Forearm Bracer
    const bracer = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.061, 0.165, 10), darkLeatherMat));
    bracer.position.set(0, -0.105, 0.02);
    bracer.rotation.x = -0.1;
    elbowPivot.add(bracer);

    // Subtle dark-steel bracer splint plate along the outer forearm
    const bracerSplint = reg(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.145, 0.056), darkSteelMat), false);
    bracerSplint.position.set(side * 0.064, -0.105, 0.018);
    bracerSplint.rotation.x = -0.1;
    elbowPivot.add(bracerSplint);

    // Twin leather fastening straps with tiny buckles around the bracer
    for (const sy of [-0.06, -0.145]) {
      const bStrap = reg(new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.01, 5, 12), leatherMat), false);
      bStrap.rotation.x = Math.PI / 2 - 0.1;
      bStrap.position.set(0, sy, 0.018);
      elbowPivot.add(bStrap);
    }

    // Fitted Dark Leather Glove (sculpted palm & fingers, zero blocky boxes)
    const glovePalm = reg(new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.088, 0.096), darkLeatherMat));
    glovePalm.position.set(0, -0.195, 0.048);
    elbowPivot.add(glovePalm);

    const gloveFingers = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.072, 8), darkLeatherMat), false);
    gloveFingers.position.set(0, -0.23, 0.072);
    gloveFingers.rotation.x = 0.35;
    gloveFingers.scale.set(1.08, 1.0, 0.78);
    elbowPivot.add(gloveFingers);

    return { armPivot, elbowPivot };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  const armLPivot = armL.armPivot;
  const armRPivot = armR.armPivot;
  const elbowLPivot = armL.elbowPivot;
  const elbowRPivot = armR.elbowPivot;

  // Primary Weapon Pivot on Right Hand (exact same rest offset from shoulder: -0.23 + -0.19 = -0.42)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.19, 0.12);
  elbowRPivot.add(weaponPivot);

  const defaultWeaponGroup = new THREE.Group();
  defaultWeaponGroup.name = 'defaultClassWeapon';
  weaponPivot.add(defaultWeaponGroup);
  defaultWeaponGroup.add(createBattleMageStaff(tex, hitMeshes));

  // ============================================================================
  // LEGS: DARK TROUSERS, ANGULAR DARK-STEEL POLEYNS & TALL FOLDED-CUFF BOOTS
  // ============================================================================
  const poleynGeo = createMagePoleynGeometry();

  const buildLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.138, 0.0, 0);
    bodyPivot.add(legPivot);

    // Dark Fitted Cloth Trousers (upper thigh)
    const thigh = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.082, 0.34, 10), trouserMat));
    thigh.position.set(0, -0.17, 0);
    legPivot.add(thigh);

    // Knee core so flexing never leaves gaps
    const kneeCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), trouserMat), false);
    kneeCore.position.set(0, -0.345, 0);
    legPivot.add(kneeCore);

    // Articulated Knee Pivot (exact same y = -0.345 as warriorKnightModel.ts!)
    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);
    legPivot.add(kneePivot);

    // Angular Dark-Steel Knee Guard (Poleyn) with leather strap around knee back
    const poleyn = reg(new THREE.Mesh(poleynGeo, steelMat));
    poleyn.position.set(0, 0.005, 0.082);
    poleyn.rotation.x = 0.08;
    kneePivot.add(poleyn);

    const kneeStrap = reg(new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 5, 12), leatherMat), false);
    kneeStrap.rotation.x = Math.PI / 2;
    kneeStrap.position.set(0, 0.0, 0.0);
    kneePivot.add(kneeStrap);

    // Tall Weathered Brown Leather Boot: Folded Cuff below the knee guard
    const bootCuff = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.084, 0.105, 10), leatherMat));
    bootCuff.position.set(0, -0.105, 0.004);
    kneePivot.add(bootCuff);

    // Subtle darker V-notch shadow slit at the front of the folded boot cuff
    const cuffSplit = reg(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.068, 0.026), trouserMat), false);
    cuffSplit.position.set(0, -0.128, 0.085);
    kneePivot.add(cuffSplit);

    // Tapered Weathered Brown Leather Boot Shaft
    const bootShaft = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.064, 0.225, 10), darkLeatherMat));
    bootShaft.position.set(0, -0.22, 0.004);
    kneePivot.add(bootShaft);

    // Sculpted Leather Foot (sole rests cleanly at y = -0.72 relative to bodyPivot -> y = 0 world ground)
    const bootFootGroup = new THREE.Group();
    bootFootGroup.position.set(0, -0.32, 0.02);
    kneePivot.add(bootFootGroup);

    const heel = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.11, 8), darkLeatherMat));
    heel.position.set(0, 0.0, -0.012);
    bootFootGroup.add(heel);

    const instep = reg(new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.068, 0.12), leatherMat));
    instep.position.set(0, -0.016, 0.056);
    instep.rotation.x = 0.2;
    bootFootGroup.add(instep);

    // Smooth rounded/tapered leather toe (NO blocky boot cubes!)
    const toeCap = reg(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), leatherMat));
    toeCap.scale.set(0.98, 0.64, 1.55);
    toeCap.position.set(0, -0.024, 0.125);
    bootFootGroup.add(toeCap);

    // Thin dark boot sole rim
    const sole = reg(new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.02, 0.245), trouserMat), false);
    sole.position.set(0, -0.048, 0.078);
    bootFootGroup.add(sole);

    return { legPivot, kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  const legLPivot = legL.legPivot;
  const legRPivot = legR.legPivot;
  const kneeLPivot = legL.kneePivot;
  const kneeRPivot = legR.kneePivot;

  // ============================================================================
  // COSMETIC SOCKETS (Exact compatible positions with applyCosmeticMeshes)
  // ============================================================================
  const headSocket = new THREE.Group();
  headPivot.add(headSocket);
  const cloakSocket = new THREE.Group();
  capePivot.add(cloakSocket);
  const shoulderLSocket = new THREE.Group();
  shoulderLSocket.position.set(-0.345, 0.52, 0);
  torsoPivot.add(shoulderLSocket);
  const shoulderRSocket = new THREE.Group();
  shoulderRSocket.position.set(0.345, 0.52, 0);
  torsoPivot.add(shoulderRSocket);

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    capePivot,
    capeMidPivot,
    capeMesh,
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
