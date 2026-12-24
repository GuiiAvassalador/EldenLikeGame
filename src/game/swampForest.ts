import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { groundHeightAt, sampleWorldGeo } from './worldMap';
import { WorldLayoutData } from './worldProps';
import { attachWorldCloudShadow } from './cloudShadows';
import { soundSynth } from './audio';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _segA = new THREE.Vector3();
const _segB = new THREE.Vector3();
const _segAB = new THREE.Vector3();
const _segAP = new THREE.Vector3();
const _closest = new THREE.Vector3();
const _ffTan = new THREE.Vector3();
const _ffToCam = new THREE.Vector3();
const _ffSide = new THREE.Vector3();

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Procedural mossy dark swamp bark texture + bump map
 */
function buildSwampBarkTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  aCtx.fillStyle = '#2d251b';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, size, size);

  // Deep vertical bark fissures & damp ridges
  for (let i = 0; i < 95; i++) {
    const x = seeded(i * 19.3 + 2.1) * size;
    const w = 1.6 + seeded(i * 11.7) * 4.4;
    const dark = i % 3 !== 0;
    aCtx.fillStyle = dark ? 'rgba(18, 14, 10, 0.7)' : 'rgba(58, 47, 34, 0.55)';
    bCtx.fillStyle = dark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(210, 210, 210, 0.65)';
    for (let ox = -1; ox <= 1; ox++) {
      aCtx.fillRect(x + ox * size, 0, w, size);
      bCtx.fillRect(x + ox * size, 0, w, size);
    }
  }

  // Clinging green/olive swamp moss patches along wet bark
  for (let i = 0; i < 48; i++) {
    const px = seeded(i * 29.7 + 4.3) * size;
    const py = seeded(i * 43.1 + 8.9) * size;
    const rx = 8 + seeded(i * 17.1) * 24;
    const ry = 14 + seeded(i * 23.3) * 34;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -rx || cx > size + rx || cy < -ry || cy > size + ry) continue;
        aCtx.save();
        aCtx.translate(cx, cy);
        aCtx.scale(1, ry / rx);
        const grad = aCtx.createRadialGradient(0, 0, 1, 0, 0, rx);
        grad.addColorStop(0, i % 2 === 0 ? 'rgba(46, 76, 30, 0.72)' : 'rgba(62, 82, 34, 0.62)');
        grad.addColorStop(1, 'rgba(46, 76, 30, 0)');
        aCtx.fillStyle = grad;
        aCtx.beginPath();
        aCtx.arc(0, 0, rx, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.restore();
      }
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.center.set(0.5, 0.5);
  map.rotation = Math.PI / 2;
  map.repeat.set(2.2, 1.3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.center.set(0.5, 0.5);
  bumpMap.rotation = Math.PI / 2;
  bumpMap.repeat.set(2.2, 1.3);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Procedural swirling deep toxic-green poison pool surface texture
 */
function buildPoisonPoolTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const tau = Math.PI * 2;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const idx = (py * size + px) * 4;
      const w1 = Math.sin(nx * tau * 2 + Math.cos(ny * tau * 2) * 1.4) * Math.cos(ny * tau * 2 + Math.sin(nx * tau * 2));
      const w2 = Math.sin(nx * tau * 4 - ny * tau * 3 + 0.8) * 0.5 + Math.cos(nx * tau * 5 + ny * tau * 4) * 0.5;
      const swirl = Math.max(0, Math.min(1, 0.45 + w1 * 0.34 + w2 * 0.24));
      const scum = Math.max(0, (swirl - 0.64) / 0.36);

      // Deep murky toxic emerald water with viscous bright-olive/toxic-lime swirls
      const r = Math.round(12 + swirl * 24 + scum * 62);
      const g = Math.round(54 + swirl * 62 + scum * 98);
      const b = Math.round(18 + swirl * 16 + scum * 12);
      d[idx] = Math.min(205, r);
      d[idx + 1] = Math.min(242, g);
      d[idx + 2] = Math.min(130, b);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Seamless 512x512 wispy rolling ground mist texture for ankle-height swamp fog layers
 */
function buildSwampMistTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Soft wrap-around wispy fog clouds with open clearings between wisps
  for (let i = 0; i < 42; i++) {
    const px = seeded(i * 23.1 + 3.7) * size;
    const py = seeded(i * 41.9 + 7.1) * size;
    const rx = 58 + seeded(i * 13.7) * 98;
    const ry = 36 + seeded(i * 17.3) * 68;
    const ang = seeded(i * 19.9) * Math.PI * 2;
    const alpha = 0.08 + seeded(i * 29.3) * 0.13;

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -rx - 10 || cx > size + rx + 10 || cy < -ry - 10 || cy > size + ry + 10) continue;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        grad.addColorStop(0, `rgba(225, 240, 232, ${alpha})`);
        grad.addColorStop(0.52, `rgba(205, 224, 214, ${alpha * 0.52})`);
        grad.addColorStop(1, 'rgba(195, 215, 205, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft circular radial wisp sprite texture for low ankle-height mist particles
 */
function buildMistPuffTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, size * 0.5);
  grad.addColorStop(0, 'rgba(218, 234, 226, 0.52)');
  grad.addColorStop(0.55, 'rgba(198, 218, 208, 0.22)');
  grad.addColorStop(1, 'rgba(185, 208, 198, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Radial bioluminescent core + soft golden-lime halo sprite texture for Swamp fireflies
 */
function buildFireflyGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 232, 1.0)');
  grad.addColorStop(0.18, 'rgba(235, 255, 130, 0.95)');
  grad.addColorStop(0.45, 'rgba(182, 245, 72, 0.42)');
  grad.addColorStop(0.76, 'rgba(135, 220, 48, 0.12)');
  grad.addColorStop(1.0, 'rgba(110, 200, 40, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function normalizeGeo(raw: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = raw.index ? raw.toNonIndexed() : raw.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return g;
}

function addVertexColorGeo(raw: THREE.BufferGeometry, r: number, g: number, b: number): THREE.BufferGeometry {
  const geo = normalizeGeo(raw);
  const count = geo.attributes.position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = r;
    colors[i * 3 + 1] = g;
    colors[i * 3 + 2] = b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/**
 * Builds one Monumental Giant Mangrove Swamp Tree archetype:
 * - woodGeo: twisted ancient trunk + 5 arched aerial mangrove stilt roots + 4 gnarled sprawling limbs
 * - vineGeo: hanging moss & vine curtains draped from the limbs
 * - canopyGeo: wide, dense, dark-emerald multi-cluster closed canopy casting deep shade
 */
function createGiantMangroveArchetype(seed: number): {
  woodGeo: THREE.BufferGeometry;
  vineGeo: THREE.BufferGeometry;
  canopyGeo: THREE.BufferGeometry;
  canopyCenterY: number;
  canopyRadius: number;
} {
  const woodParts: THREE.BufferGeometry[] = [];
  const vineParts: THREE.BufferGeometry[] = [];
  const canopyParts: THREE.BufferGeometry[] = [];

  // 1. Wide gnarled twisted trunk using TubeGeometry + CatmullRomCurve3
  const leanX = (seeded(seed + 1) - 0.5) * 0.7;
  const leanZ = (seeded(seed + 2) - 0.5) * 0.7;
  const trunkH = 5.4 + seeded(seed + 3) * 1.1;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.35, 0),
    new THREE.Vector3(leanX * 0.32, trunkH * 0.3, leanZ * 0.32),
    new THREE.Vector3(leanX * 0.85, trunkH * 0.65, leanZ * 0.78),
    new THREE.Vector3(leanX * 0.65, trunkH, leanZ * 0.65),
  ]);
  const trunkTube = new THREE.TubeGeometry(trunkCurve, 12, 0.54, 8, false);
  // Taper trunk smoothly from thick flared base to upper crown
  const tPos = trunkTube.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const y = tPos.getY(i);
    const hT = Math.max(0, Math.min(1, y / trunkH));
    const center = trunkCurve.getPoint(hT);
    const radialScale = hT < 0.2 ? 1.38 - hT * 1.45 : 1.09 - (hT - 0.2) * 0.48;
    tPos.setX(i, center.x + (tPos.getX(i) - center.x) * radialScale);
    tPos.setZ(i, center.z + (tPos.getZ(i) - center.z) * radialScale);
  }
  trunkTube.computeVertexNormals();
  woodParts.push(normalizeGeo(trunkTube));

  // 2. 5 Arched Aerial Mangrove Stilt Roots springing from trunk and plunging into the mud
  const rootCount = 5;
  for (let r = 0; r < rootCount; r++) {
    const ang = (r / rootCount) * Math.PI * 2 + (seeded(seed + r * 11 + 5) - 0.5) * 0.42;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const startY = 1.15 + seeded(seed + r * 13 + 7) * 1.05;
    const archReach = 1.65 + seeded(seed + r * 17 + 9) * 1.1;
    const archPeakY = startY + 0.32 + seeded(seed + r * 19) * 0.35;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(leanX * 0.2 + cos * 0.38, startY, leanZ * 0.2 + sin * 0.38),
      new THREE.Vector3(cos * (archReach * 0.52), archPeakY, sin * (archReach * 0.52)),
      new THREE.Vector3(cos * (archReach * 0.88), startY * 0.42, sin * (archReach * 0.88)),
      new THREE.Vector3(cos * archReach, -0.45, sin * archReach),
    ]);
    const rTube = new THREE.TubeGeometry(curve, 10, 0.16 + seeded(seed + r * 23) * 0.06, 6, false);
    woodParts.push(normalizeGeo(rTube));

    // Secondary forked mangrove prop root on alternating roots
    if (r % 2 === 0) {
      const subAng = ang + 0.34;
      const subCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cos * (archReach * 0.56), archPeakY * 0.78, sin * (archReach * 0.56)),
        new THREE.Vector3(Math.cos(subAng) * (archReach * 0.95), startY * 0.35, Math.sin(subAng) * (archReach * 0.95)),
        new THREE.Vector3(Math.cos(subAng) * (archReach * 1.15), -0.4, Math.sin(subAng) * (archReach * 1.15)),
      ]);
      woodParts.push(normalizeGeo(new THREE.TubeGeometry(subCurve, 7, 0.11, 5, false)));
    }
  }

  // 3. 4 Heavy Gnarled Sprawling Boughs + Hanging Moss / Vine Curtains + Broad Canopy Clusters
  const crownCenterX = leanX * 0.65;
  const crownCenterZ = leanZ * 0.65;
  const boughCount = 4;

  // Central overarching dome clusters so the canopy is broad & closed
  const domeOffsets: Array<[number, number, number, number, number, number]> = [
    [crownCenterX, trunkH + 1.55, crownCenterZ, 2.35, 1.35, 2.25],
    [crownCenterX + 0.85, trunkH + 1.2, crownCenterZ - 0.6, 1.85, 1.1, 1.75],
    [crownCenterX - 0.8, trunkH + 1.15, crownCenterZ + 0.7, 1.8, 1.05, 1.75],
  ];
  for (const [dx, dy, dz, sx, sy, sz] of domeOffsets) {
    const puff = new THREE.SphereGeometry(1.0, 11, 8);
    const pPos = puff.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i);
      const vy = pPos.getY(i);
      const vz = pPos.getZ(i);
      const ruffle = 0.88 + Math.sin(vx * 3.8 + seed) * Math.cos(vz * 4.1 - vy * 2.9) * 0.14;
      pPos.setXYZ(i, vx * sx * ruffle + dx, vy * sy * ruffle + dy, vz * sz * ruffle + dz);
    }
    puff.computeVertexNormals();
    const shade = 0.74 + seeded(dx * 11 + dy * 7) * 0.24;
    canopyParts.push(addVertexColorGeo(puff, shade * 0.82, shade * 1.02, shade * 0.8));
  }

  for (let b = 0; b < boughCount; b++) {
    const ang = (b / boughCount) * Math.PI * 2 + seeded(seed + b * 29 + 13) * 0.55;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const reach = 2.75 + seeded(seed + b * 31) * 1.15;
    const bStartY = trunkH * 0.76 + (b % 2) * 0.55;
    const bEndY = trunkH + 0.55 + seeded(seed + b * 37) * 0.7;

    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(crownCenterX * 0.85, bStartY, crownCenterZ * 0.85),
      new THREE.Vector3(crownCenterX + cos * (reach * 0.55), (bStartY + bEndY) * 0.54 + 0.25, crownCenterZ + sin * (reach * 0.55)),
      new THREE.Vector3(crownCenterX + cos * reach, bEndY, crownCenterZ + sin * reach),
    ]);
    woodParts.push(normalizeGeo(new THREE.TubeGeometry(bCurve, 8, 0.22, 6, false)));

    // Broad spreading foliage canopy clusters over each bough
    for (let c = 0; c < 3; c++) {
      const frac = 0.52 + c * 0.26;
      const pt = bCurve.getPoint(Math.min(1, frac));
      const radX = 1.35 + seeded(seed + b * 41 + c * 7) * 0.72;
      const radY = 0.78 + seeded(seed + b * 43 + c * 11) * 0.42;
      const radZ = 1.32 + seeded(seed + b * 47 + c * 13) * 0.7;
      const puff = new THREE.SphereGeometry(1.0, 10, 8);
      const pPos = puff.attributes.position;
      for (let i = 0; i < pPos.count; i++) {
        const vx = pPos.getX(i);
        const vy = pPos.getY(i);
        const vz = pPos.getZ(i);
        const ruffle = 0.87 + Math.sin(vx * 4.2 + b * 2.1) * Math.cos(vz * 3.9 + c * 1.7) * 0.15;
        pPos.setXYZ(
          i,
          vx * radX * ruffle + pt.x + (c - 1) * 0.35,
          vy * radY * ruffle + pt.y + 0.48 + (c === 1 ? 0.25 : 0),
          vz * radZ * ruffle + pt.z
        );
      }
      puff.computeVertexNormals();
      const shade = 0.7 + c * 0.1 + seeded(seed + b * 53 + c) * 0.18;
      canopyParts.push(addVertexColorGeo(puff, shade * 0.8, shade * 1.0, shade * 0.78));
    }

    // Hanging Spanish moss & swamp vine curtains draping below each bough
    for (let v = 0; v < 4; v++) {
      const vt = 0.38 + v * 0.18;
      const anchor = bCurve.getPoint(Math.min(0.96, vt));
      const hangLen = 1.25 + seeded(seed + b * 61 + v * 17) * 1.45;
      const vineW = 0.16 + seeded(seed + b * 67 + v * 19) * 0.14;
      const offX = (seeded(seed + b * 71 + v) - 0.5) * 0.7;
      const offZ = (seeded(seed + b * 73 + v) - 0.5) * 0.7;

      // Crossed tapered moss curtain strip
      const strip = new THREE.ConeGeometry(vineW, hangLen, 4, 3, true);
      strip.rotateX(Math.PI); // tip pointing downward
      strip.translate(anchor.x + offX, anchor.y - hangLen * 0.5 + 0.05, anchor.z + offZ);
      const vCol = 0.68 + seeded(seed + b * 79 + v * 7) * 0.32;
      vineParts.push(addVertexColorGeo(strip, vCol * 0.76, vCol * 0.96, vCol * 0.62));
    }
  }

  return {
    woodGeo: mergeGeometries(woodParts, false)!,
    vineGeo: mergeGeometries(vineParts, false)!,
    canopyGeo: mergeGeometries(canopyParts, false)!,
    canopyCenterY: trunkH + 1.15,
    canopyRadius: 4.3,
  };
}

/**
 * 3D Multi-Frond Arching Swamp Fern Geometry (8 curved ribbed fronds radiating from mossy crown)
 */
function buildSwampFernGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const frondCount = 8;
  for (let i = 0; i < frondCount; i++) {
    const ang = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.18;
    const len = 0.78 + (i % 3) * 0.18;
    const maxW = 0.19 + (i % 2) * 0.04;
    const lift = 0.34 + (i % 3) * 0.11;
    const segs = 4;

    const verts: number[] = [];
    const cols: number[] = [];
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const perpX = -sin;
    const perpZ = cos;

    const ptAt = (t: number, side: number): [number, number, number] => {
      const dist = t * len;
      // Graceful arching fern parabola
      const y = Math.sin(t * Math.PI * 0.86) * lift + 0.04;
      const width = Math.sin(Math.pow(t, 0.7) * Math.PI) * maxW;
      const vFold = Math.abs(side) * 0.03;
      return [
        cos * dist + perpX * side * width,
        y + vFold,
        sin * dist + perpZ * side * width,
      ];
    };

    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const c0 = ptAt(t0, 0);
      const l0 = ptAt(t0, -1);
      const r0 = ptAt(t0, 1);
      const c1 = ptAt(t1, 0);
      const l1 = ptAt(t1, -1);
      const r1 = ptAt(t1, 1);

      // Left half quad (2 tris)
      verts.push(...c0, ...l0, ...l1, ...c0, ...l1, ...c1);
      // Right half quad (2 tris)
      verts.push(...c0, ...r1, ...r0, ...c0, ...c1, ...r1);

      const shade0 = 0.56 + t0 * 0.55;
      const shade1 = 0.56 + t1 * 0.55;
      const triShades = [shade0, shade0, shade1, shade0, shade1, shade1, shade0, shade1, shade0, shade0, shade1, shade1];
      for (const sh of triShades) {
        cols.push(sh * 0.9, sh * 1.06, sh * 0.84);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    parts.push(g);
  }
  return mergeGeometries(parts, false)!;
}

/**
 * 3D Bog Reeds, Marsh Sedge & Cattails Clump Geometry
 */
function buildSwampReedClumpGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const stalks = 9;
  for (let i = 0; i < stalks; i++) {
    const ang = (i / stalks) * Math.PI * 2 + seeded(i * 19.3) * 0.45;
    const rad = 0.05 + seeded(i * 13.1) * 0.28;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad;
    const h = 0.95 + seeded(i * 23.7) * 0.85;
    const lean = 0.14 + seeded(i * 29.1) * 0.24;
    const stalk = new THREE.CylinderGeometry(0.012, 0.032, h, 4, 3);
    const pos = stalk.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const t = (pos.getY(k) + h * 0.5) / h;
      pos.setY(k, t * h);
      pos.setX(k, pos.getX(k) + bx + Math.cos(ang) * t * t * lean);
      pos.setZ(k, pos.getZ(k) + bz + Math.sin(ang) * t * t * lean);
    }
    stalk.computeVertexNormals();
    const sh = 0.72 + seeded(i * 31.7) * 0.34;
    parts.push(addVertexColorGeo(stalk, sh * 0.9, sh * 1.05, sh * 0.82));

    // Add velvet brown cattail seed head on 2 tallest reeds per clump
    if (i === 1 || i === 5) {
      const head = new THREE.CylinderGeometry(0.044, 0.044, 0.26, 6);
      head.translate(
        bx + Math.cos(ang) * 0.72 * lean,
        h * 0.82,
        bz + Math.sin(ang) * 0.72 * lean
      );
      parts.push(addVertexColorGeo(head, 0.48, 0.32, 0.2));
    }
  }
  return mergeGeometries(parts, false)!;
}

/**
 * 3D Closed Low Swamp Undergrowth Shrub & Moss Mound Geometry
 */
function buildSwampShrubGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const lobes: Array<[number, number, number, number, number, number, number]> = [
    [0, 0.26, 0, 0.62, 0.42, 0.58, 0.85],
    [0.36, 0.22, 0.2, 0.44, 0.34, 0.42, 0.98],
    [-0.34, 0.24, 0.24, 0.46, 0.35, 0.44, 0.78],
    [0.1, 0.22, -0.34, 0.45, 0.33, 0.45, 0.92],
    [-0.24, 0.38, -0.1, 0.36, 0.3, 0.36, 1.08],
  ];
  for (const [x, y, z, sx, sy, sz, shade] of lobes) {
    const g = new THREE.DodecahedronGeometry(1.0, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const ruffle = 0.85 + Math.sin(vx * 5.2 + x * 3) * Math.cos(vz * 5.0 - vy * 3) * 0.16;
      p.setXYZ(i, vx * sx * ruffle + x, Math.max(0.02, vy * sy * ruffle + y), vz * sz * ruffle + z);
    }
    g.computeVertexNormals();
    parts.push(addVertexColorGeo(g, shade * 0.84, shade * 1.02, shade * 0.8));
  }
  return mergeGeometries(parts, false)!;
}

/**
 * 3D Notched Floating Lily Pad Geometry (with subtle upturned rim + occasional small pale bud)
 */
function buildLilyPadGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const r = 0.36;
  const notch = 0.26;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, r, notch, Math.PI * 2 - notch, false);
  shape.lineTo(0, 0);

  const geo = new THREE.ShapeGeometry(shape, 14);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const dist = Math.hypot(pos.getX(i), pos.getZ(i)) / r;
    pos.setY(i, dist * dist * 0.032 + 0.015);
  }
  geo.computeVertexNormals();
  return addVertexColorGeo(geo, 0.88, 1.04, 0.85);
}

/**
 * Builds an articulated 3D Crow (body, sculpted head, beak, glinting eyes, tail, talons, & 2 bevel-feathered wing pivots)
 */
function createCrowModel(): {
  root: THREE.Group;
  headPivot: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  tail: THREE.Mesh;
} {
  const root = new THREE.Group();

  const featherMat = new THREE.MeshLambertMaterial({
    color: 0x141720
  });
  const wingFeatherMat = new THREE.MeshLambertMaterial({
    color: 0x1b2030
  });
  const beakMat = new THREE.MeshLambertMaterial({
    color: 0x262933
  });
  const eyeMat = new THREE.MeshLambertMaterial({
    color: 0xdbeafe,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.75
  });

  // Sleek angled raven/crow torso
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), featherMat);
  body.scale.set(0.82, 0.88, 1.48);
  body.position.set(0, 0.22, 0);
  body.rotation.x = -0.22;
  body.castShadow = true;
  root.add(body);

  // Chest ruff
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.125, 8, 7), featherMat);
  chest.position.set(0, 0.27, 0.14);
  root.add(chest);

  // Head pivot for subtle idle crow glancing
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.34, 0.2);
  root.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 9, 8), featherMat);
  head.scale.set(0.92, 0.94, 1.12);
  head.castShadow = true;
  headPivot.add(head);

  // Sharp curved crow beak
  const upperBeak = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.17, 5), beakMat);
  upperBeak.rotation.x = Math.PI / 2 + 0.14;
  upperBeak.position.set(0, -0.008, 0.155);
  headPivot.add(upperBeak);

  const lowerBeak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.13, 5), beakMat);
  lowerBeak.rotation.x = Math.PI / 2 - 0.04;
  lowerBeak.position.set(0, -0.032, 0.135);
  headPivot.add(lowerBeak);

  // Subtle pale glinting eyes
  const eyeGeo = new THREE.SphereGeometry(0.02, 6, 5);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.072, 0.022, 0.068);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.072, 0.022, 0.068);
  headPivot.add(eyeL, eyeR);

  // Fanned tail feathers
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(-0.09, -0.26);
  tailShape.lineTo(0, -0.29);
  tailShape.lineTo(0.09, -0.26);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.018, bevelEnabled: false });
  tailGeo.rotateX(Math.PI / 2 + 0.26);
  const tail = new THREE.Mesh(tailGeo, wingFeatherMat);
  tail.position.set(0, 0.17, -0.18);
  tail.castShadow = true;
  root.add(tail);

  // Legs & talons gripping perch
  const legGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.14, 5);
  const legL = new THREE.Mesh(legGeo, beakMat);
  legL.position.set(-0.055, 0.07, 0.02);
  const legR = new THREE.Mesh(legGeo, beakMat);
  legR.position.set(0.055, 0.07, 0.02);
  root.add(legL, legR);

  // Articulated beveled wings (folded neatly at rest, spread wide in flight)
  const makeWing = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.115, 0.25, 0.04);

    const wShape = new THREE.Shape();
    wShape.moveTo(0, 0.04);
    wShape.quadraticCurveTo(side * 0.28, 0.08, side * 0.56, 0.02);
    wShape.lineTo(side * 0.52, -0.07);
    wShape.lineTo(side * 0.42, -0.04);
    wShape.lineTo(side * 0.36, -0.11);
    wShape.lineTo(side * 0.26, -0.08);
    wShape.lineTo(side * 0.18, -0.14);
    wShape.lineTo(0, -0.1);
    wShape.closePath();

    const wGeo = new THREE.ExtrudeGeometry(wShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
    });
    wGeo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(wGeo, wingFeatherMat);
    mesh.castShadow = true;
    pivot.add(mesh);
    return pivot;
  };

  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  // Folded perched pose
  wingL.rotation.set(0.18, 1.32, -1.24);
  wingR.rotation.set(0.18, -1.32, 1.24);
  root.add(wingL, wingR);

  root.scale.setScalar(1.22);
  return { root, headPivot, wingL, wingR, tail };
}

/**
 * Computes shortest distance from point P to 3D line segment A->B (zero allocation)
 */
function pointToSegmentDistSq(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number
): { distSq: number; t: number } {
  _segA.set(ax, ay, az);
  _segB.set(bx, by, bz);
  _segAB.subVectors(_segB, _segA);
  _segAP.set(px - ax, py - ay, pz - az);
  const lenSq = Math.max(0.0001, _segAB.lengthSq());
  const t = Math.max(0, Math.min(1, _segAP.dot(_segAB) / lenSq));
  _closest.copy(_segA).addScaledVector(_segAB, t);
  const dx = px - _closest.x;
  const dy = py - _closest.y;
  const dz = pz - _closest.z;
  return { distSq: dx * dx + dy * dy + dz * dz, t };
}

interface OccludableCanopy {
  x: number;
  y: number;
  z: number;
  radius: number;
  mat: THREE.MeshLambertMaterial;
  currentOpacity: number;
}

interface InteractiveCrow {
  perchX: number;
  perchY: number;
  perchZ: number;
  yaw: number;
  pitchMult: number;
  branchPivot: THREE.Group;
  branchBaseRotX: number;
  branchBaseRotZ: number;
  branchAngle: number;
  branchVel: number;
  crowRoot: THREE.Group;
  headPivot: THREE.Group;
  wingL: THREE.Group;
  wingR: THREE.Group;
  tail: THREE.Mesh;
  state: 'perched' | 'flying' | 'gone';
  flightTime: number;
  goneTimer: number;
  flightDirX: number;
  flightDirZ: number;
  turnSign: number;
  idleSeed: number;
}

interface MistPuffParticle {
  x: number;
  z: number;
  yOff: number;
  vx: number;
  vz: number;
  scale: number;
  phase: number;
}

export const FIREFLY_TRAIL_POINTS = 12;

export interface SwampFireflyState {
  x: number;
  y: number;
  z: number;
  heading: number;
  speed: number;
  baseYOff: number;
  phase: number;
  blinkFreq: number;
  wanderFreq: number;
  r: number;
  g: number;
  b: number;
  trailSampleTimer: number;
  trailX: Float32Array;
  trailY: Float32Array;
  trailZ: Float32Array;
}

export interface SwampForestRuntime {
  update: (
    dt: number,
    elapsed: number,
    cameraPos: THREE.Vector3,
    p1Pos: { x: number; y: number; z: number; alive: boolean },
    p2Pos: { x: number; y: number; z: number; alive: boolean },
    inDungeon: boolean
  ) => void;
  getInteractiveCrowCount: () => number;
  getOccludedCanopyCount: () => number;
  getFireflyCount: () => number;
}

/**
 * Pure helper for damped spring oscillation on perched crow branches (also unit-testable)
 */
export function stepBranchSpring(
  angle: number,
  velocity: number,
  dt: number,
  stiffness = 62,
  damping = 4.6
): { angle: number; velocity: number } {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  const accel = -stiffness * angle - damping * velocity;
  const nextVel = velocity + accel * clampedDt;
  const nextAngle = angle + nextVel * clampedDt;
  if (Math.abs(nextAngle) < 0.0005 && Math.abs(nextVel) < 0.001) {
    return { angle: 0, velocity: 0 };
  }
  return { angle: nextAngle, velocity: nextVel };
}

/**
 * Pure helper advancing one Swamp firefly's organic wandering flight & light-trail history buffer
 */
export function stepSwampFirefly(
  f: SwampFireflyState,
  dt: number,
  elapsed: number,
  groundY: number,
  centerX: number,
  centerZ: number,
  span = 38
): { glow: number; wrapped: boolean } {
  const clampedDt = Math.min(0.05, Math.max(0, dt));
  const turnRate =
    Math.sin(elapsed * f.wanderFreq + f.phase) * 1.45 +
    Math.cos(elapsed * (f.wanderFreq * 0.57) + f.phase * 1.7) * 0.95;
  f.heading += turnRate * clampedDt;

  const speedPulse = f.speed * (0.76 + 0.36 * Math.sin(elapsed * 1.55 + f.phase * 1.1));
  f.x += Math.cos(f.heading) * speedPulse * clampedDt;
  f.z += Math.sin(f.heading) * speedPulse * clampedDt;

  const half = span * 0.5;
  let wrapped = false;
  if (f.x - centerX > half) {
    f.x -= span;
    wrapped = true;
  } else if (f.x - centerX < -half) {
    f.x += span;
    wrapped = true;
  }
  if (f.z - centerZ > half) {
    f.z -= span;
    wrapped = true;
  } else if (f.z - centerZ < -half) {
    f.z += span;
    wrapped = true;
  }

  f.y = groundY + f.baseYOff + Math.sin(elapsed * 1.85 + f.phase * 1.3) * 0.36;

  if (wrapped) {
    for (let k = 0; k < f.trailX.length; k++) {
      f.trailX[k] = f.x;
      f.trailY[k] = f.y;
      f.trailZ[k] = f.z;
    }
    f.trailSampleTimer = 0;
  } else {
    f.trailSampleTimer += clampedDt;
    const sampleInterval = 0.042;
    if (f.trailSampleTimer >= sampleInterval) {
      f.trailSampleTimer -= sampleInterval;
      for (let k = f.trailX.length - 1; k > 0; k--) {
        f.trailX[k] = f.trailX[k - 1];
        f.trailY[k] = f.trailY[k - 1];
        f.trailZ[k] = f.trailZ[k - 1];
      }
    }
    f.trailX[0] = f.x;
    f.trailY[0] = f.y;
    f.trailZ[0] = f.z;
  }

  const blinkWave = 0.5 + 0.5 * Math.sin(elapsed * f.blinkFreq + f.phase * 2.1);
  const glow = 0.36 + 0.64 * (blinkWave * blinkWave);
  return { glow, wrapped };
}

/**
 * Builds the complete Forest & Swamp 3D overhaul inside the swamp_forest region:
 * 1. Monumental Giant Mangrove Trees with aerial stilt roots, hanging moss, dense shadows & 45° canopy fade
 * 2. Sculpted glossy toxic poison pools with swirling texture & popping bubbles
 * 3. Serpentine surface roots hugging the muddy floor
 * 4. Instanced 3D ferns, bog reeds/cattails, low shrubs & floating lily pads with gentle wind sway
 * 5. Multi-layer ankle-height rolling ground mist + low mist particles
 * 6. Interactive 3D perched crows with curved flight, spring-recoil branch physics & procedural caw audio
 */
export function buildSwampForestEcosystem(
  scene: THREE.Scene,
  layout: WorldLayoutData,
  maxAnisotropy: number
): SwampForestRuntime {
  const group = new THREE.Group();
  group.name = 'SwampForestEcosystem';
  scene.add(group);

  const { map: barkMap, bumpMap: barkBump } = buildSwampBarkTextures(maxAnisotropy);
  const woodMat = attachWorldCloudShadow(
    new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: barkMap
    }),
    0.85,
    maxAnisotropy
  );

  const vineWindUniforms = { uSwampTime: { value: 0 } };
  const addWindSway = (mat: THREE.MeshLambertMaterial, amp: number, heightPivot: number, key: string) => {
    mat.customProgramCacheKey = () => key;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSwampTime = vineWindUniforms.uSwampTime;
      shader.vertexShader =
        `uniform float uSwampTime;\n` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float swH = clamp((position.y - ${heightPivot.toFixed(2)}), 0.0, 2.5);
           #ifdef USE_INSTANCING
             float swSeed = instanceMatrix[3][0] * 0.37 + instanceMatrix[3][2] * 0.29;
           #else
             float swSeed = position.x * 0.65 + position.z * 0.55;
           #endif
           float swWave = sin(uSwampTime * 1.75 + swSeed) * ${amp.toFixed(3)} * swH;
           transformed.x += swWave;
           transformed.z += cos(uSwampTime * 1.35 + swSeed * 1.1) * ${(amp * 0.6).toFixed(3)} * swH;`
        );
    };
  };

  const vineMat = new THREE.MeshLambertMaterial({
    color: 0x455c2b,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  addWindSway(vineMat, 0.045, 0.0, 'swamp-vine-wind-v1');

  // ── 1. Giant Mangrove Trees with 45° Camera Occlusion Fade ──
  const archetypes = [
    createGiantMangroveArchetype(11.3),
    createGiantMangroveArchetype(47.9),
    createGiantMangroveArchetype(93.7),
  ];

  const occludableCanopies: OccludableCanopy[] = [];
  const treeCanopyShades = [0x1c3d1e, 0x244822, 0x2a4f23, 0x19371b];

  // Map tree index in layout.trees -> world coordinates for crow branch attachments
  const treeCrowMap = new Map<number, typeof layout.swampCrows[number]>();
  for (const c of layout.swampCrows) {
    if (c.perchKind === 'branch' && c.treeIdx >= 0) {
      treeCrowMap.set(c.treeIdx, c);
    }
  }

  const crows: InteractiveCrow[] = [];

  for (let i = 0; i < layout.trees.length; i++) {
    const t = layout.trees[i];
    if (t.region !== 'swamp_forest') continue;

    const arch = archetypes[i % archetypes.length];
    const y = groundHeightAt(t.x, t.z);
    const treeGroup = new THREE.Group();
    treeGroup.position.set(t.x, y, t.z);
    treeGroup.rotation.y = t.rot;
    treeGroup.scale.setScalar(t.scale);

    const woodMesh = new THREE.Mesh(arch.woodGeo, woodMat);
    woodMesh.castShadow = true;
    woodMesh.receiveShadow = true;
    treeGroup.add(woodMesh);

    const vineMesh = new THREE.Mesh(arch.vineGeo, vineMat);
    vineMesh.castShadow = false;
    vineMesh.receiveShadow = true;
    treeGroup.add(vineMesh);

    // Individual lightweight canopy material so only canopies occluding the player fade smoothly
    const canopyMat = new THREE.MeshLambertMaterial({
      color: treeCanopyShades[i % treeCanopyShades.length],
      vertexColors: true,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
    });
    const canopyMesh = new THREE.Mesh(arch.canopyGeo, canopyMat);
    canopyMesh.castShadow = true; // ALWAYS casts dense shadow onto the swamp floor even when faded!
    canopyMesh.receiveShadow = true;
    treeGroup.add(canopyMesh);

    group.add(treeGroup);

    occludableCanopies.push({
      x: t.x,
      y: y + arch.canopyCenterY * t.scale,
      z: t.z,
      radius: arch.canopyRadius * t.scale,
      mat: canopyMat,
      currentOpacity: 1.0,
    });

    // Attach spring-hinged low gnarled branch + perched crow if assigned to this tree
    const crowSpec = treeCrowMap.get(i);
    if (crowSpec) {
      const branchPivot = new THREE.Group();
      const perchLocalY = 1.95;
      branchPivot.position.set(t.x, y + perchLocalY * t.scale, t.z);
      branchPivot.rotation.y = crowSpec.yaw;

      const branchCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.05, 0.2),
        new THREE.Vector3(0.08, -0.06, 0.95),
        new THREE.Vector3(-0.04, 0.04, 1.85),
        new THREE.Vector3(0.06, 0.14, 2.3),
      ]);
      const branchGeo = new THREE.TubeGeometry(branchCurve, 8, 0.085, 6, false);
      const branchMesh = new THREE.Mesh(branchGeo, woodMat);
      branchMesh.castShadow = true;
      branchPivot.add(branchMesh);
      group.add(branchPivot);

      const crow = createCrowModel();
      const perchDist = 1.62;
      const perchWorldX = t.x + Math.sin(crowSpec.yaw) * perchDist;
      const perchWorldZ = t.z + Math.cos(crowSpec.yaw) * perchDist;
      const perchWorldY = y + perchLocalY * t.scale + 0.05;

      crow.root.position.set(perchWorldX, perchWorldY, perchWorldZ);
      crow.root.rotation.y = crowSpec.yaw + Math.PI * 0.25;
      group.add(crow.root);

      const flyAngle = crowSpec.yaw + 0.65;
      crows.push({
        perchX: perchWorldX,
        perchY: perchWorldY,
        perchZ: perchWorldZ,
        yaw: crow.root.rotation.y,
        pitchMult: 0.88 + (crows.length % 5) * 0.07,
        branchPivot,
        branchBaseRotX: 0,
        branchBaseRotZ: 0,
        branchAngle: 0,
        branchVel: 0,
        crowRoot: crow.root,
        headPivot: crow.headPivot,
        wingL: crow.wingL,
        wingR: crow.wingR,
        tail: crow.tail,
        state: 'perched',
        flightTime: 0,
        goneTimer: 0,
        flightDirX: Math.sin(flyAngle),
        flightDirZ: Math.cos(flyAngle),
        turnSign: crows.length % 2 === 0 ? 1 : -1,
        idleSeed: crows.length * 4.7 + 1.3,
      });
    }
  }

  // Fallen mossy logs with protruding springy twigs & perched crows
  const mossCapMat = new THREE.MeshLambertMaterial({ color: 0x355924
});
  for (const crowSpec of layout.swampCrows) {
    if (crowSpec.perchKind !== 'log') continue;
    const ly = groundHeightAt(crowSpec.x, crowSpec.z);

    const logGroup = new THREE.Group();
    logGroup.position.set(crowSpec.x, ly, crowSpec.z);
    logGroup.rotation.y = crowSpec.yaw;

    const logCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.35, 0.22, -0.1),
      new THREE.Vector3(-0.35, 0.34, 0.08),
      new THREE.Vector3(0.65, 0.28, -0.05),
      new THREE.Vector3(1.4, 0.16, 0.12),
    ]);
    const logMesh = new THREE.Mesh(new THREE.TubeGeometry(logCurve, 10, 0.28, 7, false), woodMat);
    logMesh.castShadow = false;
    logMesh.receiveShadow = true;
    logGroup.add(logMesh);

    const mossPillow = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mossCapMat);
    mossPillow.scale.set(2.1, 0.45, 0.95);
    mossPillow.position.set(-0.2, 0.56, 0.04);
    logGroup.add(mossPillow);
    group.add(logGroup);

    // Spring-hinged protruding side branch from the fallen log
    const branchPivot = new THREE.Group();
    branchPivot.position.set(crowSpec.x, ly + 0.44, crowSpec.z);
    branchPivot.rotation.y = crowSpec.yaw;
    const twigCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.05, 0.36, 0.28),
      new THREE.Vector3(0.02, 0.62, 0.66),
    ]);
    const twigMesh = new THREE.Mesh(new THREE.TubeGeometry(twigCurve, 7, 0.058, 5, false), woodMat);
    twigMesh.castShadow = false;
    branchPivot.add(twigMesh);
    group.add(branchPivot);

    const sinY = Math.sin(crowSpec.yaw);
    const cosY = Math.cos(crowSpec.yaw);
    const perchWorldX = crowSpec.x + sinY * 0.56;
    const perchWorldZ = crowSpec.z + cosY * 0.56;
    const perchWorldY = ly + 1.02;

    const crow = createCrowModel();
    crow.root.position.set(perchWorldX, perchWorldY, perchWorldZ);
    crow.root.rotation.y = crowSpec.yaw + 0.5;
    group.add(crow.root);

    const flyAngle = crowSpec.yaw - 0.8;
    crows.push({
      perchX: perchWorldX,
      perchY: perchWorldY,
      perchZ: perchWorldZ,
      yaw: crow.root.rotation.y,
      pitchMult: 0.92 + (crows.length % 4) * 0.065,
      branchPivot,
      branchBaseRotX: 0,
      branchBaseRotZ: 0,
      branchAngle: 0,
      branchVel: 0,
      crowRoot: crow.root,
      headPivot: crow.headPivot,
      wingL: crow.wingL,
      wingR: crow.wingR,
      tail: crow.tail,
      state: 'perched',
      flightTime: 0,
      goneTimer: 0,
      flightDirX: Math.sin(flyAngle),
      flightDirZ: Math.cos(flyAngle),
      turnSign: crows.length % 2 === 0 ? 1 : -1,
      idleSeed: crows.length * 5.3 + 2.1,
    });
  }

  // ── 2. Serpentine Ground-Hugging Surface Roots (TubeGeometry) ──
  const rootGeos: THREE.BufferGeometry[] = [];
  for (const r of layout.swampSurfaceRoots) {
    const pts3 = r.points.map(([rx, rz], idx) => {
      const gy = groundHeightAt(rx, rz);
      const arch = idx === 1 || idx === 2 ? r.radius * 0.65 : r.radius * 0.25;
      return new THREE.Vector3(rx, gy + arch, rz);
    });
    const curve = new THREE.CatmullRomCurve3(pts3);
    const tube = new THREE.TubeGeometry(curve, 12, r.radius, 6, false);
    rootGeos.push(normalizeGeo(tube));
  }
  if (rootGeos.length > 0) {
    const mergedRoots = mergeGeometries(rootGeos, false)!;
    const rootMesh = new THREE.Mesh(mergedRoots, woodMat);
    rootMesh.castShadow = false;
    rootMesh.receiveShadow = true;
    group.add(rootMesh);
  }

  // ── 3. Sculpted Glossy Deep Toxic-Green Poison Pools + Animated Bubbles ──
  const poolTex = buildPoisonPoolTexture(maxAnisotropy);
  poolTex.repeat.set(2.2, 2.2);
  const poolMat = new THREE.MeshLambertMaterial({
    color: 0xd0f5be,
    map: poolTex,
    emissive: 0x267a1c,
    emissiveMap: poolTex,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const mudRimMat = new THREE.MeshLambertMaterial({
    color: 0x221c14,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const bubbleSpecs: Array<{ x: number; y: number; z: number; phase: number; speed: number; maxScale: number }> = [];

  for (const pool of layout.swampPools) {
    const py = groundHeightAt(pool.x, pool.z);
    // Organic multi-lobed pond silhouette
    const makeOrganicDisk = (scaleMult: number): THREE.ShapeGeometry => {
      const shape = new THREE.Shape();
      const segs = 24;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wobble =
          1.0 +
          Math.sin(a * 3 + pool.seed) * 0.14 +
          Math.cos(a * 5 - pool.seed * 1.3) * 0.08;
        const rad = pool.radius * scaleMult * wobble;
        const px = Math.cos(a) * rad;
        const pz = Math.sin(a) * rad;
        if (i === 0) shape.moveTo(px, pz);
        else shape.lineTo(px, pz);
      }
      const g = new THREE.ShapeGeometry(shape, 1);
      g.rotateX(-Math.PI / 2);
      // Normalize UVs to [0, 1] across disk
      const pos = g.attributes.position;
      const uvs = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uvs[i * 2] = pos.getX(i) / (pool.radius * 2) + 0.5;
        uvs[i * 2 + 1] = pos.getZ(i) / (pool.radius * 2) + 0.5;
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      return g;
    };

    const rimMesh = new THREE.Mesh(makeOrganicDisk(1.16), mudRimMat);
    rimMesh.position.set(pool.x, py + 0.045, pool.z);
    rimMesh.rotation.y = pool.rot;
    rimMesh.receiveShadow = true;
    rimMesh.renderOrder = 1;
    group.add(rimMesh);

    const waterMesh = new THREE.Mesh(makeOrganicDisk(1.0), poolMat);
    waterMesh.position.set(pool.x, py + 0.085, pool.z);
    waterMesh.rotation.y = pool.rot;
    waterMesh.receiveShadow = true;
    waterMesh.renderOrder = 2;
    group.add(waterMesh);

    // 3–4 occasional popping toxic bubbles per pool
    const bCount = 3 + (Math.floor(pool.seed) % 2);
    for (let b = 0; b < bCount; b++) {
      const ang = seeded(pool.seed * 7 + b * 19) * Math.PI * 2;
      const dist = pool.radius * (0.15 + seeded(pool.seed * 13 + b * 23) * 0.58);
      const bx = pool.x + Math.cos(ang) * dist;
      const bz = pool.z + Math.sin(ang) * dist;
      bubbleSpecs.push({
        x: bx,
        y: groundHeightAt(bx, bz) + 0.1,
        z: bz,
        phase: seeded(pool.seed * 17 + b * 31) * Math.PI * 2,
        speed: 1.3 + seeded(pool.seed * 29 + b) * 1.1,
        maxScale: 0.75 + seeded(pool.seed * 37 + b) * 0.65,
      });
    }
  }

  let bubbleInst: THREE.InstancedMesh | null = null;
  if (bubbleSpecs.length > 0) {
    const bubbleGeo = new THREE.SphereGeometry(0.14, 7, 5);
    const bubbleMat = new THREE.MeshLambertMaterial({
      color: 0x84cc16,
      emissive: 0x65a30d,
      emissiveIntensity: 1.45,
      transparent: true,
      opacity: 0.86,
    });
    bubbleInst = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleSpecs.length);
    bubbleInst.frustumCulled = false;
    group.add(bubbleInst);
  }

  // ── 4. Instanced 3D Swamp Vegetation (Ferns, Bog Reeds/Cattails, Shrubs, Lily Pads) ──
  const fernGeo = buildSwampFernGeometry();
  const fernMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  addWindSway(fernMat, 0.09, 0.08, 'swamp-fern-wind-v1');
  if (layout.swampFerns.length > 0) {
    const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, layout.swampFerns.length);
    fernInst.castShadow = false;
    fernInst.receiveShadow = true;
    fernInst.frustumCulled = false;
    layout.swampFerns.forEach((f, idx) => {
      _dummy.position.set(f.x, groundHeightAt(f.x, f.z) - 0.02, f.z);
      _dummy.rotation.set(0, f.rot, 0);
      _dummy.scale.setScalar(f.scale);
      _dummy.updateMatrix();
      fernInst.setMatrixAt(idx, _dummy.matrix);
      fernInst.setColorAt(idx, _color.setHex(f.color));
    });
    fernInst.instanceMatrix.needsUpdate = true;
    if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
    group.add(fernInst);
  }

  const reedGeo = buildSwampReedClumpGeometry();
  const reedMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true
  });
  addWindSway(reedMat, 0.11, 0.15, 'swamp-reed-wind-v1');
  if (layout.swampReeds.length > 0) {
    const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, layout.swampReeds.length);
    reedInst.castShadow = false;
    reedInst.receiveShadow = true;
    reedInst.frustumCulled = false;
    layout.swampReeds.forEach((r, idx) => {
      _dummy.position.set(r.x, groundHeightAt(r.x, r.z) - 0.05, r.z);
      _dummy.rotation.set(0, r.rot, 0);
      _dummy.scale.setScalar(r.scale);
      _dummy.updateMatrix();
      reedInst.setMatrixAt(idx, _dummy.matrix);
      reedInst.setColorAt(idx, _color.setHex(r.color));
    });
    reedInst.instanceMatrix.needsUpdate = true;
    if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
    group.add(reedInst);
  }

  const shrubGeo = buildSwampShrubGeometry();
  const shrubMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true
  });
  addWindSway(shrubMat, 0.04, 0.15, 'swamp-shrub-wind-v1');
  if (layout.swampShrubs.length > 0) {
    const shrubInst = new THREE.InstancedMesh(shrubGeo, shrubMat, layout.swampShrubs.length);
    shrubInst.castShadow = false;
    shrubInst.receiveShadow = true;
    shrubInst.frustumCulled = false;
    layout.swampShrubs.forEach((sh, idx) => {
      _dummy.position.set(sh.x, groundHeightAt(sh.x, sh.z) - 0.04, sh.z);
      _dummy.rotation.set(0, sh.rot, 0);
      _dummy.scale.set(sh.scale, sh.scale * 0.85, sh.scale);
      _dummy.updateMatrix();
      shrubInst.setMatrixAt(idx, _dummy.matrix);
      shrubInst.setColorAt(idx, _color.setHex(sh.color));
    });
    shrubInst.instanceMatrix.needsUpdate = true;
    if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
    group.add(shrubInst);
  }

  let lilyInst: THREE.InstancedMesh | null = null;
  if (layout.swampLilyPads.length > 0) {
    const lilyGeo = buildLilyPadGeometry();
    const lilyMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      vertexColors: true,
      side: THREE.DoubleSide,
    });
    lilyInst = new THREE.InstancedMesh(lilyGeo, lilyMat, layout.swampLilyPads.length);
    lilyInst.receiveShadow = true;
    lilyInst.frustumCulled = false;
    lilyInst.renderOrder = 3;
    layout.swampLilyPads.forEach((lp, idx) => {
      _dummy.position.set(lp.x, groundHeightAt(lp.x, lp.z) + 0.095, lp.z);
      _dummy.rotation.set(0, lp.rot, 0);
      _dummy.scale.setScalar(lp.scale);
      _dummy.updateMatrix();
      lilyInst!.setMatrixAt(idx, _dummy.matrix);
      lilyInst!.setColorAt(idx, _color.setHex(lp.color));
    });
    lilyInst.instanceMatrix.needsUpdate = true;
    if (lilyInst.instanceColor) lilyInst.instanceColor.needsUpdate = true;
    group.add(lilyInst);
  }

  // ── 5. Ankle-Height Rolling Ground Mist (Layered Conformed Sheets + Low Mist Wisps) ──
  const mistTexA = buildSwampMistTexture(maxAnisotropy);
  mistTexA.repeat.set(5.5, 8.5);
  const mistTexB = mistTexA.clone();
  mistTexB.needsUpdate = true;
  mistTexB.repeat.set(4.2, 6.4);
  mistTexB.offset.set(0.37, 0.61);

  const buildConformedSwampMistSheet = (
    yOffset: number,
    tex: THREE.CanvasTexture,
    tintHex: number,
    opacity: number,
    renderOrder: number
  ): THREE.Mesh => {
    const minX = -208;
    const maxX = -72;
    const minZ = -212;
    const maxZ = 14;
    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;
    const segX = 46;
    const segZ = 72;

    const geo = new THREE.PlaneGeometry(spanX, spanZ, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 4);
    const tint = new THREE.Color(tintHex);

    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + (minX + maxX) * 0.5;
      const wz = pos.getZ(i) + (minZ + maxZ) * 0.5;
      const s = sampleWorldGeo(wx, wz);
      pos.setX(i, wx);
      pos.setZ(i, wz);
      pos.setY(i, Math.max(-0.2, s.elevation) + yOffset);

      // Smooth fade strictly inside swamp_forest land so other regions stay 100% crisp
      let alpha = 0;
      if (s.region === 'swamp_forest' && s.isLand && !s.onBridge) {
        const edgeFade = Math.max(0, Math.min(1, (s.landValue - 0.44) / 0.14));
        const borderFade =
          Math.min(1, Math.max(0, (wx - minX) / 14)) *
          Math.min(1, Math.max(0, (maxX - wx) / 14)) *
          Math.min(1, Math.max(0, (wz - minZ) / 14)) *
          Math.min(1, Math.max(0, (maxZ - wz) / 14));
        alpha = edgeFade * borderFade;
      }

      colors[i * 4] = tint.r;
      colors[i * 4 + 1] = tint.g;
      colors[i * 4 + 2] = tint.b;
      colors[i * 4 + 3] = alpha;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    geo.computeVertexNormals();

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = renderOrder;
    mesh.frustumCulled = false;
    return mesh;
  };

  const mistLayerLow = buildConformedSwampMistSheet(0.16, mistTexA, 0xc3d8cb, 0.44, 4);
  const mistLayerMid = buildConformedSwampMistSheet(0.36, mistTexB, 0xa8c2b4, 0.30, 5);
  group.add(mistLayerLow, mistLayerMid);

  // Low drifting ankle-height mist puffs curling around player feet inside swamp_forest
  const mistPuffCount = 72;
  const mistPuffGeo = new THREE.PlaneGeometry(3.4, 3.4);
  mistPuffGeo.rotateX(-Math.PI / 2);
  const mistPuffMat = new THREE.MeshBasicMaterial({
    map: buildMistPuffTexture(),
    color: 0xc2d8ca,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const mistPuffInst = new THREE.InstancedMesh(mistPuffGeo, mistPuffMat, mistPuffCount);
  mistPuffInst.frustumCulled = false;
  mistPuffInst.renderOrder = 6;
  group.add(mistPuffInst);

  const mistPuffs: MistPuffParticle[] = [];
  for (let i = 0; i < mistPuffCount; i++) {
    mistPuffs.push({
      x: -136 + (seeded(i * 19 + 3) - 0.5) * 44,
      z: -98 + (seeded(i * 23 + 7) - 0.5) * 44,
      yOff: 0.14 + seeded(i * 31 + 11) * 0.32,
      vx: 0.42 + seeded(i * 37 + 13) * 0.55,
      vz: 0.24 + seeded(i * 41 + 17) * 0.42,
      scale: 0.85 + seeded(i * 43 + 19) * 1.15,
      phase: seeded(i * 47 + 23) * Math.PI * 2,
    });
  }

  // ── 6. Drifting Swamp Fireflies with Soft Bioluminescent Glow & Light Trails ──
  const fireflyCount = 18;
  const fireflySpan = 42;
  const fireflyPalette: Array<[number, number, number]> = [
    [0.92, 1.0, 0.42], // bright chartreuse-gold
    [1.0, 0.92, 0.46], // warm amber-yellow
    [0.78, 1.0, 0.48], // soft lime-bioluminescent
  ];
  const fireflies: SwampFireflyState[] = [];
  for (let i = 0; i < fireflyCount; i++) {
    const fx = -136 + (seeded(i * 29 + 511) - 0.5) * fireflySpan;
    const fz = -98 + (seeded(i * 31 + 523) - 0.5) * fireflySpan;
    const heading = seeded(i * 37 + 541) * Math.PI * 2;
    const speed = 1.45 + seeded(i * 41 + 547) * 1.35;
    const baseYOff = 0.72 + seeded(i * 43 + 557) * 1.65;
    const fy = groundHeightAt(fx, fz) + baseYOff;
    const [r, g, b] = fireflyPalette[i % fireflyPalette.length];

    const trailX = new Float32Array(FIREFLY_TRAIL_POINTS);
    const trailY = new Float32Array(FIREFLY_TRAIL_POINTS);
    const trailZ = new Float32Array(FIREFLY_TRAIL_POINTS);
    // Pre-seed a short natural wake behind each firefly so trails read immediately on arrival
    for (let k = 0; k < FIREFLY_TRAIL_POINTS; k++) {
      const back = k * 0.085;
      const sway = Math.sin(k * 0.45 + i) * 0.05;
      trailX[k] = fx - Math.cos(heading) * back - Math.sin(heading) * sway;
      trailY[k] = fy - Math.sin(k * 0.35 + i) * 0.04;
      trailZ[k] = fz - Math.sin(heading) * back + Math.cos(heading) * sway;
    }

    fireflies.push({
      x: fx,
      y: fy,
      z: fz,
      heading,
      speed,
      baseYOff,
      phase: seeded(i * 47 + 563) * Math.PI * 2,
      blinkFreq: 1.7 + seeded(i * 53 + 569) * 1.85,
      wanderFreq: 0.75 + seeded(i * 59 + 577) * 0.95,
      r,
      g,
      b,
      trailSampleTimer: 0,
      trailX,
      trailY,
      trailZ,
    });
  }

  const fireflyGlowGeo = new THREE.PlaneGeometry(0.46, 0.46);
  const fireflyGlowMat = new THREE.MeshBasicMaterial({
    map: buildFireflyGlowTexture(),
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fireflyInst = new THREE.InstancedMesh(fireflyGlowGeo, fireflyGlowMat, fireflyCount);
  fireflyInst.frustumCulled = false;
  fireflyInst.renderOrder = 8;
  for (let i = 0; i < fireflyCount; i++) {
    const f = fireflies[i];
    _color.setRGB(f.r, f.g, f.b);
    fireflyInst.setColorAt(i, _color);
  }
  if (fireflyInst.instanceColor) fireflyInst.instanceColor.needsUpdate = true;
  group.add(fireflyInst);

  // Batched camera-facing tapered glowing light trail ribbon for all fireflies (1 draw call, zero-GC)
  const vertsPerFirefly = FIREFLY_TRAIL_POINTS * 2;
  const totalTrailVerts = fireflyCount * vertsPerFirefly;
  const trailPositions = new Float32Array(totalTrailVerts * 3);
  const trailColors = new Float32Array(totalTrailVerts * 3);
  const segsPerFirefly = FIREFLY_TRAIL_POINTS - 1;
  const trailIndices = new Uint16Array(fireflyCount * segsPerFirefly * 6);
  let idxPtr = 0;
  for (let i = 0; i < fireflyCount; i++) {
    const baseV = i * vertsPerFirefly;
    for (let k = 0; k < segsPerFirefly; k++) {
      const v0 = baseV + k * 2;
      const v1 = v0 + 1;
      const v2 = v0 + 2;
      const v3 = v0 + 3;
      trailIndices[idxPtr++] = v0;
      trailIndices[idxPtr++] = v2;
      trailIndices[idxPtr++] = v1;
      trailIndices[idxPtr++] = v1;
      trailIndices[idxPtr++] = v2;
      trailIndices[idxPtr++] = v3;
    }
  }
  const trailGeo = new THREE.BufferGeometry();
  const trailPosAttr = new THREE.BufferAttribute(trailPositions, 3);
  trailPosAttr.setUsage(THREE.DynamicDrawUsage);
  const trailColAttr = new THREE.BufferAttribute(trailColors, 3);
  trailColAttr.setUsage(THREE.DynamicDrawUsage);
  trailGeo.setAttribute('position', trailPosAttr);
  trailGeo.setAttribute('color', trailColAttr);
  trailGeo.setIndex(new THREE.BufferAttribute(trailIndices, 1));

  const trailMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const fireflyTrailMesh = new THREE.Mesh(trailGeo, trailMat);
  fireflyTrailMesh.frustumCulled = false;
  fireflyTrailMesh.renderOrder = 7;
  group.add(fireflyTrailMesh);

  let lastOccludedCount = 0;

  return {
    getInteractiveCrowCount: () => crows.length,
    getOccludedCanopyCount: () => lastOccludedCount,
    getFireflyCount: () => fireflies.length,
    update: (dt, elapsed, cameraPos, p1Pos, p2Pos, inDungeon) => {
      group.visible = !inDungeon;
      if (inDungeon) return;

      // 1. Update wind & poison pool surface scroll
      vineWindUniforms.uSwampTime.value = elapsed;
      poolTex.offset.x = (elapsed * 0.018) % 1;
      poolTex.offset.y = (elapsed * 0.012) % 1;

      // 2. Scroll ankle-height ground mist sheets slowly in opposing diagonal drifts
      mistTexA.offset.x = (elapsed * 0.014) % 1;
      mistTexA.offset.y = (elapsed * 0.0085) % 1;
      mistTexB.offset.x = (-elapsed * 0.0095 + 0.37) % 1;
      mistTexB.offset.y = (elapsed * 0.0125 + 0.61) % 1;

      // 3. Animate occasional toxic poison pool bubbles
      if (bubbleInst) {
        for (let i = 0; i < bubbleSpecs.length; i++) {
          const b = bubbleSpecs[i];
          const cyc = ((elapsed * b.speed + b.phase) % (Math.PI * 2)) / (Math.PI * 2);
          // Rise & swell smoothly, then pop briefly invisible
          const active = cyc < 0.72;
          const t = active ? cyc / 0.72 : 0;
          const sc = active ? Math.sin(t * Math.PI) * b.maxScale : 0.0001;
          _dummy.position.set(b.x, b.y + t * 0.22, b.z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(sc, sc * 0.78, sc);
          _dummy.updateMatrix();
          bubbleInst.setMatrixAt(i, _dummy.matrix);
        }
        bubbleInst.instanceMatrix.needsUpdate = true;
      }

      // 4. Low ankle-height mist particles & wandering bioluminescent fireflies around player in swamp_forest
      const nearSwamp = p1Pos.x < -50 && p1Pos.z > -225 && p1Pos.z < 35;
      mistPuffInst.visible = nearSwamp;
      fireflyInst.visible = nearSwamp;
      fireflyTrailMesh.visible = nearSwamp;
      if (nearSwamp) {
        const span = 44;
        const half = span * 0.5;
        for (let i = 0; i < mistPuffs.length; i++) {
          const mp = mistPuffs[i];
          mp.x += mp.vx * dt;
          mp.z += mp.vz * dt;
          while (mp.x - p1Pos.x > half) mp.x -= span;
          while (mp.x - p1Pos.x < -half) mp.x += span;
          while (mp.z - p1Pos.z > half) mp.z -= span;
          while (mp.z - p1Pos.z < -half) mp.z += span;

          const s = sampleWorldGeo(mp.x, mp.z);
          if (s.region === 'swamp_forest' && s.isLand && !s.onBridge) {
            const pulse = 0.88 + Math.sin(elapsed * 0.9 + mp.phase) * 0.14;
            _dummy.position.set(mp.x, s.elevation + mp.yOff, mp.z);
            _dummy.rotation.set(0, elapsed * 0.08 + mp.phase, 0);
            _dummy.scale.setScalar(mp.scale * pulse);
          } else {
            _dummy.position.set(mp.x, -50, mp.z);
            _dummy.scale.setScalar(0.0001);
          }
          _dummy.updateMatrix();
          mistPuffInst.setMatrixAt(i, _dummy.matrix);
        }
        mistPuffInst.instanceMatrix.needsUpdate = true;

        // Update drifting Swamp fireflies & tapered additive light trails
        for (let i = 0; i < fireflies.length; i++) {
          const f = fireflies[i];
          const s = sampleWorldGeo(f.x, f.z);
          const { glow } = stepSwampFirefly(
            f,
            dt,
            elapsed,
            s.elevation,
            p1Pos.x,
            p1Pos.z,
            fireflySpan
          );
          const sAfter = sampleWorldGeo(f.x, f.z);
          const insideSwamp = sAfter.region === 'swamp_forest' && sAfter.isLand && !sAfter.onBridge;

          if (insideSwamp) {
            _dummy.position.set(f.x, f.y, f.z);
            _dummy.lookAt(cameraPos);
            _dummy.scale.setScalar(0.7 + glow * 0.65);
            _dummy.updateMatrix();
            fireflyInst.setMatrixAt(i, _dummy.matrix);
            _color.setRGB(f.r * (0.55 + glow * 0.65), f.g * (0.55 + glow * 0.65), f.b * (0.45 + glow * 0.55));
            fireflyInst.setColorAt(i, _color);

            const baseV = i * vertsPerFirefly;
            for (let k = 0; k < FIREFLY_TRAIL_POINTS; k++) {
              const px = f.trailX[k];
              const py = f.trailY[k];
              const pz = f.trailZ[k];

              const nextK = Math.min(FIREFLY_TRAIL_POINTS - 1, k + 1);
              const prevK = Math.max(0, k - 1);
              _ffTan.set(
                f.trailX[prevK] - f.trailX[nextK],
                f.trailY[prevK] - f.trailY[nextK],
                f.trailZ[prevK] - f.trailZ[nextK]
              );
              if (_ffTan.lengthSq() < 1e-6) {
                _ffTan.set(Math.cos(f.heading), 0, Math.sin(f.heading));
              } else {
                _ffTan.normalize();
              }

              _ffToCam.set(cameraPos.x - px, cameraPos.y - py, cameraPos.z - pz).normalize();
              _ffSide.crossVectors(_ffTan, _ffToCam);
              if (_ffSide.lengthSq() < 1e-6) {
                _ffSide.set(1, 0, 0);
              } else {
                _ffSide.normalize();
              }

              const frac = k / (FIREFLY_TRAIL_POINTS - 1);
              const taper = 1 - frac;
              const halfWidth = (0.006 + 0.058 * taper) * (0.72 + glow * 0.38);
              const fade = taper * taper * glow * 0.92;

              const vL = (baseV + k * 2) * 3;
              const vR = vL + 3;
              trailPositions[vL] = px - _ffSide.x * halfWidth;
              trailPositions[vL + 1] = py - _ffSide.y * halfWidth;
              trailPositions[vL + 2] = pz - _ffSide.z * halfWidth;
              trailPositions[vR] = px + _ffSide.x * halfWidth;
              trailPositions[vR + 1] = py + _ffSide.y * halfWidth;
              trailPositions[vR + 2] = pz + _ffSide.z * halfWidth;

              const cr = f.r * fade;
              const cg = f.g * fade;
              const cb = f.b * fade * 0.78;
              trailColors[vL] = cr;
              trailColors[vL + 1] = cg;
              trailColors[vL + 2] = cb;
              trailColors[vR] = cr;
              trailColors[vR + 1] = cg;
              trailColors[vR + 2] = cb;
            }
          } else {
            _dummy.position.set(f.x, -50, f.z);
            _dummy.scale.setScalar(0.0001);
            _dummy.updateMatrix();
            fireflyInst.setMatrixAt(i, _dummy.matrix);

            const baseV = i * vertsPerFirefly;
            for (let k = 0; k < vertsPerFirefly; k++) {
              const v = (baseV + k) * 3;
              trailPositions[v] = 0;
              trailPositions[v + 1] = -50;
              trailPositions[v + 2] = 0;
              trailColors[v] = 0;
              trailColors[v + 1] = 0;
              trailColors[v + 2] = 0;
            }
          }
        }
        fireflyInst.instanceMatrix.needsUpdate = true;
        if (fireflyInst.instanceColor) fireflyInst.instanceColor.needsUpdate = true;
        trailPosAttr.needsUpdate = true;
        trailColAttr.needsUpdate = true;
      }

      // 5. 45° Camera Canopy Occlusion Fade (smooth opacity drop WITHOUT disabling ground shadow!)
      let occludedCount = 0;
      const targetY = p1Pos.y + 1.15;
      for (let i = 0; i < occludableCanopies.length; i++) {
        const c = occludableCanopies[i];
        // Quick 2D horizontal reject before 3D ray segment test
        const dx = c.x - p1Pos.x;
        const dz = c.z - p1Pos.z;
        let wantOpacity = 1.0;
        if (dx * dx + dz * dz < 420) {
          const { distSq, t } = pointToSegmentDistSq(
            c.x,
            c.y,
            c.z,
            cameraPos.x,
            cameraPos.y,
            cameraPos.z,
            p1Pos.x,
            targetY,
            p1Pos.z
          );
          // Fade when canopy sits between camera and player (or overhangs directly above player)
          const padRadius = c.radius + 1.85;
          if (t > 0.08 && t <= 1.0 && distSq < padRadius * padRadius) {
            wantOpacity = 0.1;
            occludedCount++;
          }
        }
        const nextOp = THREE.MathUtils.damp(c.currentOpacity, wantOpacity, 7.5, dt);
        if (Math.abs(nextOp - c.currentOpacity) > 0.002) {
          c.currentOpacity = nextOp;
          const isFaded = nextOp < 0.96;
          if (c.mat.transparent !== isFaded) {
            c.mat.transparent = isFaded;
            c.mat.needsUpdate = true;
          }
          c.mat.opacity = nextOp;
          c.mat.depthWrite = nextOp > 0.85;
        }
      }
      lastOccludedCount = occludedCount;

      // 6. Interactive Perched Crows (Proximity Takeoff, Curved Ascent, Spring Branch Physics & Caw Audio)
      const detectRadius = 7.8;
      for (let i = 0; i < crows.length; i++) {
        const cr = crows[i];

        // Damped physical spring oscillation on perch branch
        if (cr.branchAngle !== 0 || cr.branchVel !== 0) {
          const next = stepBranchSpring(cr.branchAngle, cr.branchVel, dt);
          cr.branchAngle = next.angle;
          cr.branchVel = next.velocity;
          cr.branchPivot.rotation.x = cr.branchBaseRotX + cr.branchAngle;
          cr.branchPivot.rotation.z = cr.branchBaseRotZ + cr.branchAngle * 0.35;
        }

        const d1 = p1Pos.alive ? Math.hypot(p1Pos.x - cr.perchX, p1Pos.z - cr.perchZ) : Infinity;
        const d2 = p2Pos.alive ? Math.hypot(p2Pos.x - cr.perchX, p2Pos.z - cr.perchZ) : Infinity;
        const minDist = Math.min(d1, d2);

        if (cr.state === 'perched') {
          // Subtle alive perched idle motion (head glancing + tail twitch)
          const lookWave = Math.sin(elapsed * 1.45 + cr.idleSeed);
          cr.headPivot.rotation.y = lookWave > 0.4 ? (lookWave - 0.4) * 1.15 : lookWave < -0.5 ? (lookWave + 0.5) * 1.1 : 0;
          cr.headPivot.rotation.z = Math.sin(elapsed * 0.9 + cr.idleSeed) * 0.14;
          cr.tail.rotation.x = Math.sin(elapsed * 2.1 + cr.idleSeed) * 0.08;

          if (minDist < detectRadius) {
            cr.state = 'flying';
            cr.flightTime = 0;
            // Launch away from closest actor along a curved ascending arc
            const closer = d1 <= d2 ? p1Pos : p2Pos;
            const awayX = cr.perchX - closer.x;
            const awayZ = cr.perchZ - closer.z;
            const awayLen = Math.max(0.01, Math.hypot(awayX, awayZ));
            cr.flightDirX = awayX / awayLen;
            cr.flightDirZ = awayZ / awayLen;

            // Physical branch recoil impulse from crow kicking off
            cr.branchVel = -4.6;
            soundSynth.playCrowCaw(cr.pitchMult);
          }
        } else if (cr.state === 'flying') {
          cr.flightTime += dt;
          const t = cr.flightTime;
          // Smooth curved ascending flight path spiraling upward into the dense canopy
          const curveAng = t * 0.68 * cr.turnSign;
          const cosA = Math.cos(curveAng);
          const sinA = Math.sin(curveAng);
          const vx = (cr.flightDirX * cosA - cr.flightDirZ * sinA) * 7.8;
          const vz = (cr.flightDirX * sinA + cr.flightDirZ * cosA) * 7.8;
          const vy = 3.2 + t * 2.65;

          cr.crowRoot.position.x += vx * dt;
          cr.crowRoot.position.z += vz * dt;
          cr.crowRoot.position.y += vy * dt;
          cr.crowRoot.rotation.y = Math.atan2(vx, vz);
          cr.crowRoot.rotation.x = -0.34; // pitched upward climbing
          cr.crowRoot.rotation.z = -0.32 * cr.turnSign; // banking into the turn

          // Vigorous open-wing flapping
          const flap = Math.sin(t * 21.0) * 0.95;
          cr.wingL.rotation.set(0.08, 0.05, flap + 0.15);
          cr.wingR.rotation.set(0.08, -0.05, -flap - 0.15);
          cr.headPivot.rotation.set(-0.18, 0, 0);

          // Fade smoothly into upper canopy leaves after ascending
          if (t > 2.35) {
            const vanishT = Math.min(1, (t - 2.35) / 0.85);
            cr.crowRoot.scale.setScalar(1.22 * Math.max(0.001, 1 - vanishT));
            if (vanishT >= 1) {
              cr.state = 'gone';
              cr.crowRoot.visible = false;
              cr.goneTimer = 38;
            }
          }
        } else {
          // Quietly return crow to its perch only after a long delay & once players leave the area
          cr.goneTimer = Math.max(0, cr.goneTimer - dt);
          if (cr.goneTimer <= 0 && minDist > 26) {
            cr.state = 'perched';
            cr.crowRoot.visible = true;
            cr.crowRoot.position.set(cr.perchX, cr.perchY, cr.perchZ);
            cr.crowRoot.rotation.set(0, cr.yaw, 0);
            cr.crowRoot.scale.setScalar(1.22);
            cr.wingL.rotation.set(0.18, 1.32, -1.24);
            cr.wingR.rotation.set(0.18, -1.32, 1.24);
          }
        }
      }
    },
  };
}
