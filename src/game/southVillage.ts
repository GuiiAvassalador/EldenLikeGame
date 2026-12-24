import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { attachWorldCloudShadow } from './cloudShadows';
import { applyFoliageWindSwayShader, createBroadleafTreeAssets } from './terrain';
import { groundHeightAt, sampleWorldGeo } from './worldMap';
import {
  SouthVillageLayout,
  VillageHouseSpec,
  VillageHouseVariant,
  getSouthVillageLayout,
} from './southVillageData';
import { buildSouthHarbor } from './southHarbor';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Normalizes a BufferGeometry (non-indexed, position + normal + uv) so mergeGeometries never fails.
 */
function prepGeo(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  // Remove tangent or extra attributes that might differ across primitives
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      g.deleteAttribute(key);
    }
  }
  return g;
}

function mergeList(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepped = geos.map(prepGeo);
  const merged = mergeGeometries(prepped, false);
  for (const g of prepped) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge South Village geometry batch');
  }
  return merged;
}

function boxGeo(
  w: number,
  h: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  if (x !== 0 || y !== 0 || z !== 0) g.translate(x, y, z);
  return g;
}

function cylGeo(
  rt: number,
  rb: number,
  h: number,
  segs: number,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, segs);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  if (x !== 0 || y !== 0 || z !== 0) g.translate(x, y, z);
  return g;
}

function gableTriangleGeo(width: number, height: number, depth: number, zCenter: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, 0);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, zCenter - depth * 0.5);
  return g;
}

interface VillageTexturePack {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  woodWallMap: THREE.CanvasTexture;
  woodWallBump: THREE.CanvasTexture;
  thatchMap: THREE.CanvasTexture;
  thatchBump: THREE.CanvasTexture;
  timberRoofMap: THREE.CanvasTexture;
  timberRoofBump: THREE.CanvasTexture;
  slateRoofMap: THREE.CanvasTexture;
  slateRoofBump: THREE.CanvasTexture;
  plankMap: THREE.CanvasTexture;
  plankBump: THREE.CanvasTexture;
}

function createVillageTextures(maxAniso: number): VillageTexturePack {
  const finish = (canvas: HTMLCanvasElement, isColor: boolean, repX = 2, repY = 2): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    tex.anisotropy = Math.min(8, maxAniso);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // 1. Irregular Stacked Gray Dry-Stone Masonry (Image 2 stone bases & chimneys)
  const sCol = document.createElement('canvas');
  const sBmp = document.createElement('canvas');
  sCol.width = sBmp.width = 256;
  sCol.height = sBmp.height = 256;
  const sc = sCol.getContext('2d')!;
  const sb = sBmp.getContext('2d')!;
  sc.fillStyle = '#33363b';
  sc.fillRect(0, 0, 256, 256);
  sb.fillStyle = '#202020';
  sb.fillRect(0, 0, 256, 256);

  const rows = 10;
  const rowH = 256 / rows;
  let stoneSeed = 11;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2 === 0 ? 0 : -14) - 8;
    const y = r * rowH;
    while (x < 268) {
      const w = 22 + seeded(stoneSeed++) * 26;
      const h = rowH - 2.6 + (seeded(stoneSeed++) - 0.5) * 3.0;
      const tone = 104 + Math.round(seeded(stoneSeed++) * 58);
      const warm = Math.round((seeded(stoneSeed++) - 0.45) * 14);
      sc.fillStyle = `rgb(${tone + warm}, ${tone + Math.round(warm * 0.5)}, ${tone - Math.round(warm * 0.3)})`;
      sc.beginPath();
      sc.roundRect(x + 1.5, y + 1.5, w - 3, Math.max(8, h), 4);
      sc.fill();
      // Highlight top lip
      sc.fillStyle = 'rgba(220,224,230,0.18)';
      sc.fillRect(x + 4, y + 2.5, Math.max(4, w - 8), 2.2);

      const bumpVal = 155 + Math.round(seeded(stoneSeed++) * 80);
      sb.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      sb.beginPath();
      sb.roundRect(x + 1.8, y + 1.8, w - 3.6, Math.max(8, h - 0.5), 4);
      sb.fill();
      x += w;
    }
  }
  // Subtle moss specks in stone crevices
  for (let i = 0; i < 40; i++) {
    sc.fillStyle = 'rgba(72, 92, 52, 0.25)';
    sc.beginPath();
    sc.arc(seeded(i * 13 + 7) * 256, seeded(i * 29 + 3) * 256, 3 + seeded(i * 5) * 6, 0, Math.PI * 2);
    sc.fill();
  }

  // 2. Dark Weathered Vertical Wood Planks (Image 2 gables & walls)
  const wCol = document.createElement('canvas');
  const wBmp = document.createElement('canvas');
  wCol.width = wBmp.width = 256;
  wCol.height = wBmp.height = 256;
  const wc = wCol.getContext('2d')!;
  const wb = wBmp.getContext('2d')!;
  wc.fillStyle = '#2d231b';
  wc.fillRect(0, 0, 256, 256);
  wb.fillStyle = '#707070';
  wb.fillRect(0, 0, 256, 256);

  const plankCols = 10;
  const pw = 256 / plankCols;
  for (let p = 0; p < plankCols; p++) {
    const px = p * pw;
    const base = 54 + Math.round(seeded(p * 17 + 3) * 24);
    wc.fillStyle = `rgb(${base + 14}, ${base + 2}, ${base - 8})`;
    wc.fillRect(px + 1, 0, pw - 2, 256);
    wb.fillStyle = `rgb(${135 + (p % 3) * 18}, ${135 + (p % 3) * 18}, ${135 + (p % 3) * 18})`;
    wb.fillRect(px + 1.5, 0, pw - 3, 256);

    // Vertical grain lines
    for (let g = 0; g < 6; g++) {
      const gx = px + 3 + seeded(p * 31 + g * 7) * (pw - 6);
      wc.fillStyle = g % 2 === 0 ? 'rgba(22,16,12,0.28)' : 'rgba(120,104,88,0.16)';
      wc.fillRect(gx, 0, 1.3, 256);
      wb.fillStyle = 'rgba(90,90,90,0.4)';
      wb.fillRect(gx, 0, 1.2, 256);
    }
    // Deep vertical plank gap
    wc.fillStyle = '#18120d';
    wc.fillRect(px, 0, 1.6, 256);
    wb.fillStyle = '#141414';
    wb.fillRect(px, 0, 2.0, 256);
  }
  // Subtle horizontal cross-brace weathering
  wc.fillStyle = 'rgba(20, 16, 12, 0.25)';
  wc.fillRect(0, 214, 256, 42);

  // 3. Weathered Gray-Tan Thatch Roof (Image 2 Nordic roofs)
  const tCol = document.createElement('canvas');
  const tBmp = document.createElement('canvas');
  tCol.width = tBmp.width = 256;
  tCol.height = tBmp.height = 256;
  const tc = tCol.getContext('2d')!;
  const tb = tBmp.getContext('2d')!;
  tc.fillStyle = '#8b8373';
  tc.fillRect(0, 0, 256, 256);
  tb.fillStyle = '#808080';
  tb.fillRect(0, 0, 256, 256);

  // Layered thatch courses
  for (let layer = 0; layer < 8; layer++) {
    const ly = layer * 32;
    tc.fillStyle = 'rgba(42, 38, 30, 0.34)';
    tc.fillRect(0, ly + 28, 256, 4);
    tb.fillStyle = 'rgba(30, 30, 30, 0.55)';
    tb.fillRect(0, ly + 28, 256, 4);
  }
  for (let i = 0; i < 650; i++) {
    const sx = seeded(i * 19 + 5) * 256;
    const sy = seeded(i * 29 + 11) * 256;
    const len = 16 + seeded(i * 7 + 2) * 26;
    const v = 104 + Math.round(seeded(i * 13 + 17) * 68);
    tc.strokeStyle = `rgba(${v + 10}, ${v + 4}, ${v - 10}, 0.58)`;
    tc.lineWidth = 1.2 + seeded(i * 3) * 1.4;
    tc.beginPath();
    tc.moveTo(sx, sy);
    tc.lineTo(sx + (seeded(i * 41) - 0.5) * 4, sy + len);
    tc.stroke();

    const bv = 75 + Math.round(seeded(i * 23) * 145);
    tb.strokeStyle = `rgba(${bv},${bv},${bv},0.6)`;
    tb.lineWidth = 1.4;
    tb.beginPath();
    tb.moveTo(sx, sy);
    tb.lineTo(sx, sy + len);
    tb.stroke();
  }
  // Subtle green-gray roof moss patches
  for (let i = 0; i < 18; i++) {
    const mx = seeded(i * 37 + 1) * 256;
    const my = seeded(i * 47 + 9) * 256;
    const mr = 10 + seeded(i * 11) * 18;
    const g = tc.createRadialGradient(mx, my, 2, mx, my, mr);
    g.addColorStop(0, 'rgba(84, 96, 62, 0.32)');
    g.addColorStop(1, 'rgba(84, 96, 62, 0)');
    tc.fillStyle = g;
    tc.beginPath();
    tc.arc(mx, my, mr, 0, Math.PI * 2);
    tc.fill();
  }

  // 4. Aged Dark Timber Shingle Roof (Variant C workshops/barns)
  const trCol = document.createElement('canvas');
  const trBmp = document.createElement('canvas');
  trCol.width = trBmp.width = 256;
  trCol.height = trBmp.height = 256;
  const trc = trCol.getContext('2d')!;
  const trb = trBmp.getContext('2d')!;
  trc.fillStyle = '#40342b';
  trc.fillRect(0, 0, 256, 256);
  trb.fillStyle = '#505050';
  trb.fillRect(0, 0, 256, 256);
  const shRows = 12;
  const shH = 256 / shRows;
  for (let r = 0; r < shRows; r++) {
    const off = (r % 2) * 12;
    for (let x = -16; x < 268; x += 22) {
      const shade = 52 + Math.round(seeded(r * 41 + x * 7) * 32);
      trc.fillStyle = `rgb(${shade + 16}, ${shade + 6}, ${shade - 4})`;
      trc.fillRect(x + off + 1, r * shH + 1, 20, shH - 2);
      trc.fillStyle = 'rgba(14,10,8,0.45)';
      trc.fillRect(x + off, (r + 1) * shH - 2, 22, 2.2);
      trb.fillStyle = `rgb(${155 + (r % 3) * 15},${155 + (r % 3) * 15},${155 + (r % 3) * 15})`;
      trb.fillRect(x + off + 1.5, r * shH + 1, 19, shH - 3);
    }
  }

  // 5. Dark Slate Stone Roof Tiles (Landmark Great Hall — Image 1 gray building!)
  const slCol = document.createElement('canvas');
  const slBmp = document.createElement('canvas');
  slCol.width = slBmp.width = 256;
  slCol.height = slBmp.height = 256;
  const slc = slCol.getContext('2d')!;
  const slb = slBmp.getContext('2d')!;
  slc.fillStyle = '#3c434d';
  slc.fillRect(0, 0, 256, 256);
  slb.fillStyle = '#454545';
  slb.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) {
    const off = (r % 2) * 14;
    for (let x = -16; x < 268; x += 26) {
      const v = 64 + Math.round(seeded(r * 53 + x * 11) * 30);
      slc.fillStyle = `rgb(${v - 2}, ${v + 4}, ${v + 12})`;
      slc.fillRect(x + off + 1, r * shH + 1, 24, shH - 2);
      slc.fillStyle = 'rgba(18, 22, 28, 0.5)';
      slc.fillRect(x + off, (r + 1) * shH - 2, 26, 2.2);
      slb.fillStyle = `rgb(${165 + (x % 3) * 14},${165 + (x % 3) * 14},${165 + (x % 3) * 14})`;
      slb.fillRect(x + off + 1.5, r * shH + 1.5, 23, shH - 3.5);
    }
  }

  // 6. Aged Timber Plank / Crate / Barrel Texture
  const pCol = document.createElement('canvas');
  const pBmp = document.createElement('canvas');
  pCol.width = pBmp.width = 128;
  pCol.height = pBmp.height = 128;
  const pc = pCol.getContext('2d')!;
  const pb = pBmp.getContext('2d')!;
  pc.fillStyle = '#5c432d';
  pc.fillRect(0, 0, 128, 128);
  pb.fillStyle = '#808080';
  pb.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    const v = 76 + Math.round(seeded(y * 13 + 7) * 28);
    pc.fillStyle = `rgb(${v + 20}, ${v + 2}, ${v - 18})`;
    pc.fillRect(0, y + 1, 128, 14);
    pc.fillStyle = 'rgba(24,16,10,0.5)';
    pc.fillRect(0, y, 128, 1.5);
    pb.fillStyle = '#c8c8c8';
    pb.fillRect(0, y + 2, 128, 12);
    pb.fillStyle = '#202020';
    pb.fillRect(0, y, 128, 2);
  }

  return {
    stoneMap: finish(sCol, true, 2, 1.4),
    stoneBump: finish(sBmp, false, 2, 1.4),
    woodWallMap: finish(wCol, true, 2, 1.5),
    woodWallBump: finish(wBmp, false, 2, 1.5),
    thatchMap: finish(tCol, true, 2.5, 1.8),
    thatchBump: finish(tBmp, false, 2.5, 1.8),
    timberRoofMap: finish(trCol, true, 2.4, 1.8),
    timberRoofBump: finish(trBmp, false, 2.4, 1.8),
    slateRoofMap: finish(slCol, true, 3.0, 2.0),
    slateRoofBump: finish(slBmp, false, 3.0, 2.0),
    plankMap: finish(pCol, true, 1, 1),
    plankBump: finish(pBmp, false, 1, 1),
  };
}

interface HouseTemplateGeos {
  stone: THREE.BufferGeometry;
  wood: THREE.BufferGeometry;
  roof: THREE.BufferGeometry;
  windowGlow: THREE.BufferGeometry;
}

/**
 * Builds merged per-material geometries for one of the 4 Nordic/medieval house archetypes
 * (thick irregular stone lower walls + stone chimney, dark vertical plank upper facades,
 * pitched thatch/timber roof, crossed X ridge beams along the crest, recessed timber doorway).
 */
function buildHouseVariantGeos(variant: VillageHouseVariant): HouseTemplateGeos {
  const stoneParts: THREE.BufferGeometry[] = [];
  const woodParts: THREE.BufferGeometry[] = [];
  const roofParts: THREE.BufferGeometry[] = [];
  const winParts: THREE.BufferGeometry[] = [];

  const dims: Record<VillageHouseVariant, { w: number; d: number; stoneH: number; wallH: number; roofH: number }> = {
    longhouse: { w: 7.4, d: 4.5, stoneH: 1.55, wallH: 2.35, roofH: 2.45 },
    cottage: { w: 5.8, d: 4.3, stoneH: 1.65, wallH: 2.25, roofH: 2.35 },
    workshop: { w: 6.6, d: 4.7, stoneH: 1.05, wallH: 2.65, roofH: 2.65 },
    hut: { w: 4.9, d: 3.9, stoneH: 1.45, wallH: 1.95, roofH: 2.15 },
  };
  const { w, d, stoneH, wallH, roofH } = dims[variant];
  const skirt = 0.85; // Extends below y = 0 so sloped village ground never leaves floating corners

  // 1. Irregular Stacked Stone Foundation + Lower Masonry Walls
  stoneParts.push(boxGeo(w + 0.24, stoneH + skirt, d + 0.24, 0, (stoneH - skirt) * 0.5, 0));
  // Protruding corner stone buttress quoins (authentic dry-stone heft from Image 2)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stoneParts.push(
        boxGeo(0.52, stoneH + skirt + 0.12, 0.52, sx * (w * 0.5 + 0.04), (stoneH - skirt) * 0.5 + 0.05, sz * (d * 0.5 + 0.04))
      );
    }
  }
  // Stone entrance step
  stoneParts.push(boxGeo(1.75, 0.34, 0.65, 0, 0.08, d * 0.5 + 0.32));

  // Stone Chimney on longhouse, cottage, and hut
  if (variant !== 'workshop') {
    const chimX = variant === 'cottage' ? -w * 0.36 : w * 0.36;
    const chimZ = -d * 0.28;
    const chimH = wallH + roofH + 0.85;
    stoneParts.push(boxGeo(1.05, chimH + skirt, 1.05, chimX, (chimH - skirt) * 0.5, chimZ));
    // Flared chimney cap
    stoneParts.push(boxGeo(1.26, 0.24, 1.26, chimX, chimH + 0.08, chimZ));
  }

  // 2. Dark Vertical-Plank Upper Walls + Gable Pediments + Framing + Doorway
  const upperH = Math.max(0.55, wallH - stoneH + 0.25);
  woodParts.push(boxGeo(w - 0.08, upperH, d - 0.08, 0, stoneH + upperH * 0.5 - 0.12, 0));

  // Front & back gable triangles (ridge runs along local X for longhouse/cottage/hut, or along Z for workshop!)
  const ridgeAlongX = variant !== 'workshop';
  if (ridgeAlongX) {
    // Gables on left/right (-X / +X)
    const gL = gableTriangleGeo(d - 0.06, roofH, 0.28, 0);
    gL.rotateY(Math.PI * 0.5);
    gL.translate(-w * 0.5 + 0.14, wallH - 0.06, 0);
    woodParts.push(gL);

    const gR = gableTriangleGeo(d - 0.06, roofH, 0.28, 0);
    gR.rotateY(Math.PI * 0.5);
    gR.translate(w * 0.5 - 0.14, wallH - 0.06, 0);
    woodParts.push(gR);

    // Pitched Roof Slopes (facing +Z and -Z)
    const halfSpan = d * 0.5 + 0.58;
    const slopeLen = Math.hypot(halfSpan, roofH + 0.18);
    const slopeAng = Math.atan2(roofH, halfSpan);
    const roofLenX = w + 1.05;

    for (const side of [-1, 1]) {
      roofParts.push(
        boxGeo(
          roofLenX,
          0.26,
          slopeLen,
          0,
          wallH + roofH * 0.5 - 0.06,
          side * halfSpan * 0.5,
          side * slopeAng,
          0,
          0
        )
      );
      // Timber bargeboard fascia trim on gable ends
      for (const gx of [-1, 1]) {
        woodParts.push(
          boxGeo(
            0.18,
            0.22,
            slopeLen + 0.12,
            gx * (roofLenX * 0.5 - 0.06),
            wallH + roofH * 0.5 - 0.1,
            side * halfSpan * 0.5,
            side * slopeAng,
            0,
            0
          )
        );
      }
    }

    // Timber ridge pole + Crossed Nordic X-beams along roof crest (iconic detail from Image 2!)
    const crestY = wallH + roofH;
    woodParts.push(boxGeo(roofLenX + 0.18, 0.2, 0.2, 0, crestY - 0.02, 0));
    const xCount = Math.max(4, Math.floor(roofLenX / 1.15));
    for (let i = 0; i < xCount; i++) {
      const tx = -roofLenX * 0.44 + (i / (xCount - 1)) * (roofLenX * 0.88);
      woodParts.push(boxGeo(0.11, 0.92, 0.11, tx, crestY + 0.14, 0, 0.62, 0, 0));
      woodParts.push(boxGeo(0.11, 0.92, 0.11, tx, crestY + 0.14, 0, -0.62, 0, 0));
    }
  } else {
    // Workshop: ridge runs along Z, wide imposing plank gable facing the street (+Z)!
    const gF = gableTriangleGeo(w - 0.06, roofH, 0.28, d * 0.5 - 0.14);
    gF.translate(0, wallH - 0.06, 0);
    woodParts.push(gF);

    const gB = gableTriangleGeo(w - 0.06, roofH, 0.28, -d * 0.5 + 0.14);
    gB.translate(0, wallH - 0.06, 0);
    woodParts.push(gB);

    const halfSpan = w * 0.5 + 0.58;
    const slopeLen = Math.hypot(halfSpan, roofH + 0.18);
    const slopeAng = Math.atan2(roofH, halfSpan);
    const roofLenZ = d + 1.05;

    for (const side of [-1, 1]) {
      roofParts.push(
        boxGeo(
          slopeLen,
          0.26,
          roofLenZ,
          side * halfSpan * 0.5,
          wallH + roofH * 0.5 - 0.06,
          0,
          0,
          0,
          -side * slopeAng
        )
      );
      for (const gz of [-1, 1]) {
        woodParts.push(
          boxGeo(
            slopeLen + 0.12,
            0.22,
            0.18,
            side * halfSpan * 0.5,
            wallH + roofH * 0.5 - 0.1,
            gz * (roofLenZ * 0.5 - 0.06),
            0,
            0,
            -side * slopeAng
          )
        );
      }
    }

    const crestY = wallH + roofH;
    woodParts.push(boxGeo(0.2, 0.2, roofLenZ + 0.18, 0, crestY - 0.02, 0));
    const xCount = 5;
    for (let i = 0; i < xCount; i++) {
      const tz = -roofLenZ * 0.42 + (i / (xCount - 1)) * (roofLenZ * 0.84);
      woodParts.push(boxGeo(0.11, 0.94, 0.11, 0, crestY + 0.14, tz, 0, 0, 0.62));
      woodParts.push(boxGeo(0.11, 0.94, 0.11, 0, crestY + 0.14, tz, 0, 0, -0.62));
    }
  }

  // Heavy Timber Front Doorway & Frame facing street (+Z)
  const doorZ = d * 0.5 + 0.14;
  woodParts.push(boxGeo(1.16, 1.82, 0.18, 0, 0.94, doorZ));
  // Door jambs & heavy timber lintel
  woodParts.push(boxGeo(0.2, 2.02, 0.28, -0.62, 1.01, doorZ + 0.03));
  woodParts.push(boxGeo(0.2, 2.02, 0.28, 0.62, 1.01, doorZ + 0.03));
  woodParts.push(boxGeo(1.66, 0.24, 0.34, 0, 1.98, doorZ + 0.05));

  // Cottage gets a rustic timber porch overhang above the front door (as in Image 2 right building!)
  if (variant === 'cottage') {
    woodParts.push(boxGeo(2.05, 0.14, 1.25, 0, 2.22, doorZ + 0.45, 0.28, 0, 0));
    woodParts.push(cylGeo(0.08, 0.09, 2.15, 6, -0.88, 1.05, doorZ + 0.9));
    woodParts.push(cylGeo(0.08, 0.09, 2.15, 6, 0.88, 1.05, doorZ + 0.9));
  }

  // Shuttered warm hearth windows on front/sides
  const winOffsetX = variant === 'hut' ? 1.4 : Math.min(w * 0.32, 2.2);
  for (const sx of variant === 'hut' ? [1] : [-1, 1]) {
    const wx = sx * winOffsetX;
    const wy = 1.62;
    const wz = d * 0.5 + 0.15;
    woodParts.push(boxGeo(0.84, 0.84, 0.16, wx, wy, wz));
    winParts.push(boxGeo(0.56, 0.56, 0.1, wx, wy, wz + 0.05));
  }

  return {
    stone: mergeList(stoneParts),
    wood: mergeList(woodParts),
    roof: mergeList(roofParts),
    windowGlow: mergeList(winParts),
  };
}

/**
 * Builds the Village's Great Landmark Hall (dark slate-stone roof & massive stone walls,
 * equivalent to the prominent gray landmark building in Image 1).
 */
function buildGreatHallLandmark(
  x: number,
  z: number,
  yaw: number,
  stoneMat: THREE.MeshLambertMaterial,
  woodMat: THREE.MeshLambertMaterial,
  slateRoofMat: THREE.MeshLambertMaterial,
  winMat: THREE.MeshLambertMaterial,
  ironMat: THREE.MeshLambertMaterial
): THREE.Group {
  const g = new THREE.Group();
  const gy = groundHeightAt(x, z);
  g.position.set(x, gy, z);
  g.rotation.y = yaw;

  const w = 12.6;
  const d = 7.4;
  const stoneH = 2.65;
  const wallH = 3.85;
  const roofH = 4.25;
  const skirt = 1.1;

  const stoneParts: THREE.BufferGeometry[] = [];
  const woodParts: THREE.BufferGeometry[] = [];
  const roofParts: THREE.BufferGeometry[] = [];
  const winParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];

  // Massive stone base hall
  stoneParts.push(boxGeo(w, stoneH + skirt, d, 0, (stoneH - skirt) * 0.5, 0));

  // Heavy exterior stone buttresses framing the long walls
  for (const bx of [-w * 0.46, -w * 0.16, w * 0.16, w * 0.46]) {
    for (const bz of [-d * 0.5 - 0.25, d * 0.5 + 0.25]) {
      stoneParts.push(boxGeo(0.76, stoneH + skirt + 0.65, 0.68, bx, (stoneH - skirt) * 0.5 + 0.3, bz));
    }
  }
  // End stone buttresses
  for (const bx of [-w * 0.5 - 0.25, w * 0.5 + 0.25]) {
    stoneParts.push(boxGeo(0.72, stoneH + skirt + 0.8, 1.4, bx, (stoneH - skirt) * 0.5 + 0.35, 0));
  }

  // Grand entrance stone staircase & landing facing the West Plaza (+Z)
  stoneParts.push(boxGeo(4.4, 0.55 + skirt, 1.9, 0, (0.55 - skirt) * 0.5, d * 0.5 + 0.95));
  stoneParts.push(boxGeo(4.8, 0.3 + skirt, 0.9, 0, (0.3 - skirt) * 0.5, d * 0.5 + 2.1));

  // Monumental twin-flue stone chimney on the rear corner
  const chimH = wallH + roofH + 1.4;
  stoneParts.push(boxGeo(1.75, chimH + skirt, 1.55, -w * 0.38, (chimH - skirt) * 0.5, -d * 0.34));
  stoneParts.push(boxGeo(2.05, 0.36, 1.85, -w * 0.38, chimH + 0.14, -d * 0.34));

  // Upper dark-timber clerestory & gable pediments
  woodParts.push(boxGeo(w - 0.25, wallH - stoneH + 0.3, d - 0.25, 0, stoneH + (wallH - stoneH) * 0.5, 0));
  for (const side of [-1, 1]) {
    const gEnd = gableTriangleGeo(d - 0.15, roofH, 0.36, 0);
    gEnd.rotateY(Math.PI * 0.5);
    gEnd.translate(side * (w * 0.5 - 0.18), wallH - 0.05, 0);
    woodParts.push(gEnd);
  }

  // Grand steep dark-slate pitched roof (matching Image 1's gray slate landmark!)
  const halfSpan = d * 0.5 + 0.85;
  const slopeLen = Math.hypot(halfSpan, roofH + 0.24);
  const slopeAng = Math.atan2(roofH, halfSpan);
  const roofLenX = w + 1.5;

  for (const side of [-1, 1]) {
    roofParts.push(
      boxGeo(
        roofLenX,
        0.34,
        slopeLen,
        0,
        wallH + roofH * 0.5 - 0.08,
        side * halfSpan * 0.5,
        side * slopeAng,
        0,
        0
      )
    );
    // Stone-capped gable verge trim
    for (const gx of [-1, 1]) {
      stoneParts.push(
        boxGeo(
          0.32,
          0.34,
          slopeLen + 0.2,
          gx * (roofLenX * 0.5 - 0.12),
          wallH + roofH * 0.5 - 0.04,
          side * halfSpan * 0.5,
          side * slopeAng,
          0,
          0
        )
      );
    }
  }

  // Heavy central entrance gable porch projecting toward the plaza (+Z)
  const porchW = 3.8;
  const porchD = 2.0;
  const porchRoofH = 2.1;
  const porchGable = gableTriangleGeo(porchW, porchRoofH, 0.3, d * 0.5 + porchD * 0.85);
  porchGable.translate(0, 2.95, 0);
  woodParts.push(porchGable);
  const pHalf = porchW * 0.5 + 0.42;
  const pSlope = Math.hypot(pHalf, porchRoofH);
  const pAng = Math.atan2(porchRoofH, pHalf);
  for (const side of [-1, 1]) {
    roofParts.push(
      boxGeo(
        pSlope,
        0.26,
        porchD + 0.7,
        side * pHalf * 0.5,
        2.95 + porchRoofH * 0.5,
        d * 0.5 + porchD * 0.45,
        0,
        0,
        -side * pAng
      )
    );
  }
  // Porch timber pillars
  for (const sx of [-1.62, 1.62]) {
    woodParts.push(cylGeo(0.16, 0.19, 2.9, 8, sx, 1.65, d * 0.5 + 1.55));
  }

  // Grand arched double timber doors with forged iron bands
  const doorZ = d * 0.5 + 0.15;
  woodParts.push(boxGeo(2.35, 2.65, 0.24, 0, 1.62, doorZ));
  ironParts.push(boxGeo(2.38, 0.12, 0.28, 0, 1.0, doorZ + 0.02));
  ironParts.push(boxGeo(2.38, 0.12, 0.28, 0, 2.15, doorZ + 0.02));
  ironParts.push(boxGeo(0.1, 2.65, 0.28, 0, 1.62, doorZ + 0.02));

  // Ridge crest beam + forged crossed Nordic finials along the Great Hall roof
  const crestY = wallH + roofH;
  woodParts.push(boxGeo(roofLenX + 0.35, 0.28, 0.28, 0, crestY, 0));
  for (let i = 0; i < 9; i++) {
    const tx = -roofLenX * 0.45 + (i / 8) * (roofLenX * 0.9);
    woodParts.push(boxGeo(0.14, 1.25, 0.14, tx, crestY + 0.2, 0, 0.58, 0, 0));
    woodParts.push(boxGeo(0.14, 1.25, 0.14, tx, crestY + 0.2, 0, -0.58, 0, 0));
  }
  // Tall iron spire finials at each roof peak end
  for (const gx of [-1, 1]) {
    ironParts.push(cylGeo(0.03, 0.09, 1.65, 6, gx * (roofLenX * 0.5 - 0.12), crestY + 0.72, 0));
  }

  // Tall glowing hall windows along front & back facades
  for (const wx of [-3.9, 3.9]) {
    for (const side of [-1, 1]) {
      const wz = side * (d * 0.5 + 0.12);
      woodParts.push(boxGeo(1.12, 1.48, 0.22, wx, 2.2, wz));
      winParts.push(boxGeo(0.74, 1.12, 0.12, wx, 2.2, wz + side * 0.07));
    }
  }

  const addMesh = (geos: THREE.BufferGeometry[], mat: THREE.Material, cast = true) => {
    const mesh = new THREE.Mesh(mergeList(geos), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    g.add(mesh);
  };
  addMesh(stoneParts, stoneMat, true);
  addMesh(woodParts, woodMat, true);
  addMesh(roofParts, slateRoofMat, true);
  addMesh(winParts, winMat, false);
  addMesh(ironParts, ironMat, true);

  return g;
}

interface SmokePuff {
  originX: number;
  originY: number;
  originZ: number;
  phase: number;
  speed: number;
  driftX: number;
  driftZ: number;
  baseScale: number;
}

export interface SouthVillageRuntime {
  group: THREE.Group;
  layout: SouthVillageLayout;
  update: (dt: number, elapsed: number, nightFactor: number) => void;
  dispose: () => void;
}

/**
 * Builds the entire South Peninsula Nordic/Medieval Village in Three.js using
 * batched InstancedMeshes, merged multi-part houses, procedural CanvasTextures + bumpMaps,
 * lit lanterns, and animated cauldron/campfire smoke.
 */
export function buildSouthVillageScene(
  scene: THREE.Scene,
  maxAniso: number
): SouthVillageRuntime {
  const layout = getSouthVillageLayout((x, z) => sampleWorldGeo(x, z));
  const tex = createVillageTextures(maxAniso);
  const group = new THREE.Group();
  group.name = 'south_peninsula_village';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Lightweight MeshLambertMaterial pipeline for mobile-ready 60 FPS (zero PBR overhead)
  const stoneMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xd8dce2,
      map: tex.stoneMap,
    })
  );
  attachWorldCloudShadow(stoneMat);

  const woodWallMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xcab8a6,
      map: tex.woodWallMap,
    })
  );
  attachWorldCloudShadow(woodWallMat);

  const thatchMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xd6cfc0,
      map: tex.thatchMap,
    })
  );
  attachWorldCloudShadow(thatchMat);

  const timberRoofMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xc4b09e,
      map: tex.timberRoofMap,
    })
  );
  attachWorldCloudShadow(timberRoofMat);

  const slateRoofMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xbac4d0,
      map: tex.slateRoofMap,
    })
  );
  attachWorldCloudShadow(slateRoofMat);

  const plankMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xbca287,
      map: tex.plankMap,
    })
  );
  attachWorldCloudShadow(plankMat);

  const ironMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x3a3f48,
    })
  );

  const windowGlowMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xffd28a,
      emissive: 0xff9d2e,
      emissiveIntensity: 0.65,
    })
  );

  const lanternGlowMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xffe4a8,
      emissive: 0xffa638,
      emissiveIntensity: 1.9,
    })
  );

  const flameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff9b30,
      transparent: true,
      opacity: 0.9,
    })
  );

  const emberMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x3a1810,
      emissive: 0xff5a18,
      emissiveIntensity: 1.6,
    })
  );

  // =========================================================================
  // 1. LANDMARK BUILDING: Grande Salão de Pedra e Ardósia
  // =========================================================================
  const lm = layout.landmark;
  const greatHall = buildGreatHallLandmark(
    lm.x,
    lm.z,
    lm.yaw,
    stoneMat,
    woodWallMat,
    slateRoofMat,
    windowGlowMat,
    ironMat
  );
  group.add(greatHall);

  // =========================================================================
  // 2. INSTANCED VILLAGE HOUSES (4 distinct Nordic variants batched by material)
  // =========================================================================
  const housesByVariant: Record<VillageHouseVariant, VillageHouseSpec[]> = {
    longhouse: [],
    cottage: [],
    workshop: [],
    hut: [],
  };
  for (const h of layout.houses) {
    housesByVariant[h.variant].push(h);
  }

  const variants: VillageHouseVariant[] = ['longhouse', 'cottage', 'workshop', 'hut'];
  const roofTints = [0xffffff, 0xf2ebe0, 0xe8e3d6, 0xddd6c7];
  const stoneTints = [0xffffff, 0xf0f2f5, 0xe7e5df, 0xdde2e8];

  for (const variant of variants) {
    const list = housesByVariant[variant];
    if (list.length === 0) continue;
    const geos = buildHouseVariantGeos(variant);
    trackGeo(geos.stone);
    trackGeo(geos.wood);
    trackGeo(geos.roof);
    trackGeo(geos.windowGlow);

    const roofMat = variant === 'workshop' ? timberRoofMat : thatchMat;
    const stoneInst = new THREE.InstancedMesh(geos.stone, stoneMat, list.length);
    const woodInst = new THREE.InstancedMesh(geos.wood, woodWallMat, list.length);
    const roofInst = new THREE.InstancedMesh(geos.roof, roofMat, list.length);
    const winInst = new THREE.InstancedMesh(geos.windowGlow, windowGlowMat, list.length);

    stoneInst.castShadow = stoneInst.receiveShadow = true;
    woodInst.castShadow = woodInst.receiveShadow = true;
    roofInst.castShadow = roofInst.receiveShadow = true;
    winInst.castShadow = false;
    winInst.receiveShadow = false;

    for (let i = 0; i < list.length; i++) {
      const h = list[i];
      const gy = groundHeightAt(h.x, h.z);
      _dummy.position.set(h.x, gy, h.z);
      _dummy.rotation.set(0, h.yaw, 0);
      _dummy.scale.setScalar(h.scale);
      _dummy.updateMatrix();

      stoneInst.setMatrixAt(i, _dummy.matrix);
      woodInst.setMatrixAt(i, _dummy.matrix);
      roofInst.setMatrixAt(i, _dummy.matrix);
      winInst.setMatrixAt(i, _dummy.matrix);

      stoneInst.setColorAt(i, _color.setHex(stoneTints[i % stoneTints.length]));
      roofInst.setColorAt(i, _color.setHex(roofTints[i % roofTints.length]));
    }
    for (const im of [stoneInst, woodInst, roofInst, winInst]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
  }

  // =========================================================================
  // 3. TRANSVERSE WOODEN BOARDWALK PLANKS ACROSS MUDDY ROADS (InstancedMesh)
  // =========================================================================
  const plankTransforms: Array<{ x: number; y: number; z: number; yaw: number; len: number; thick: number }> = [];
  let bwSeed = 19;
  for (const bw of layout.boardwalks) {
    const dirX = Math.sin(bw.yaw);
    const dirZ = Math.cos(bw.yaw);
    for (let p = 0; p < bw.plankCount; p++) {
      const offset = (p - (bw.plankCount - 1) * 0.5) * 0.44 + (seeded(bwSeed++) - 0.5) * 0.08;
      const px = bw.x + dirX * offset;
      const pz = bw.z + dirZ * offset;
      const py = groundHeightAt(px, pz) + 0.045;
      plankTransforms.push({
        x: px,
        y: py,
        z: pz,
        yaw: bw.yaw + (seeded(bwSeed++) - 0.5) * 0.14,
        len: bw.width * (0.86 + seeded(bwSeed++) * 0.24),
        thick: 0.22 + seeded(bwSeed++) * 0.08,
      });
    }
  }
  if (plankTransforms.length > 0) {
    const plankGeo = trackGeo(new THREE.BoxGeometry(1, 0.09, 1));
    const plankInst = new THREE.InstancedMesh(plankGeo, plankMat, plankTransforms.length);
    plankInst.receiveShadow = true;
    plankInst.castShadow = false;
    for (let i = 0; i < plankTransforms.length; i++) {
      const pt = plankTransforms[i];
      _dummy.position.set(pt.x, pt.y, pt.z);
      _dummy.rotation.set(0, pt.yaw, 0);
      _dummy.scale.set(pt.len, 1, pt.thick);
      _dummy.updateMatrix();
      plankInst.setMatrixAt(i, _dummy.matrix);
      plankInst.setColorAt(i, _color.setHex(i % 2 === 0 ? 0xd9cbb8 : 0xbda992));
    }
    plankInst.instanceMatrix.needsUpdate = true;
    if (plankInst.instanceColor) plankInst.instanceColor.needsUpdate = true;
    plankInst.computeBoundingSphere();
    group.add(plankInst);
  }

  // =========================================================================
  // 4. WOODEN STAKE FENCES & LOW STACKED DRY-STONE WALLS (InstancedMesh)
  // =========================================================================
  const woodFenceRuns = layout.fences.filter((f) => f.kind === 'wood');
  const stoneFenceRuns = layout.fences.filter((f) => f.kind === 'stone');

  if (woodFenceRuns.length > 0) {
    // 1.4m stake fence module: 4 rough stakes + 2 rails
    const fParts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 4; k++) {
      const sx = -0.52 + k * 0.35;
      const h = 1.15 + ((k * 17) % 3) * 0.12;
      fParts.push(cylGeo(0.055, 0.075, h, 5, sx, h * 0.5 - 0.1, 0, (k % 2 === 0 ? 0.04 : -0.04), 0, (k % 3 - 1) * 0.03));
    }
    fParts.push(boxGeo(1.42, 0.09, 0.07, 0, 0.42, 0.06));
    fParts.push(boxGeo(1.42, 0.09, 0.07, 0, 0.84, 0.06));
    const fenceGeo = trackGeo(mergeList(fParts));

    const segs: Array<{ x: number; z: number; yaw: number; scaleX: number }> = [];
    for (const run of woodFenceRuns) {
      const len = Math.hypot(run.x2 - run.x1, run.z2 - run.z1);
      const count = Math.max(1, Math.round(len / 1.35));
      const yaw = Math.atan2(-(run.z2 - run.z1), run.x2 - run.x1);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        segs.push({
          x: run.x1 + (run.x2 - run.x1) * t,
          z: run.z1 + (run.z2 - run.z1) * t,
          yaw,
          scaleX: (len / count) / 1.35,
        });
      }
    }
    const fenceInst = new THREE.InstancedMesh(fenceGeo, plankMat, segs.length);
    fenceInst.castShadow = false;
    fenceInst.receiveShadow = true;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      _dummy.position.set(s.x, groundHeightAt(s.x, s.z), s.z);
      _dummy.rotation.set(0, s.yaw, 0);
      _dummy.scale.set(s.scaleX, 1, 1);
      _dummy.updateMatrix();
      fenceInst.setMatrixAt(i, _dummy.matrix);
    }
    fenceInst.instanceMatrix.needsUpdate = true;
    fenceInst.computeBoundingSphere();
    group.add(fenceInst);
  }

  if (stoneFenceRuns.length > 0) {
    const swGeo = trackGeo(
      mergeList([
        boxGeo(1.5, 0.92, 0.58, 0, 0.26, 0),
        boxGeo(0.74, 0.2, 0.64, -0.35, 0.74, 0.02, 0, 0.04, 0),
        boxGeo(0.72, 0.18, 0.62, 0.36, 0.72, -0.02, 0, -0.05, 0),
      ])
    );
    const segs: Array<{ x: number; z: number; yaw: number; scaleX: number }> = [];
    for (const run of stoneFenceRuns) {
      const len = Math.hypot(run.x2 - run.x1, run.z2 - run.z1);
      const count = Math.max(1, Math.round(len / 1.45));
      const yaw = Math.atan2(-(run.z2 - run.z1), run.x2 - run.x1);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        segs.push({
          x: run.x1 + (run.x2 - run.x1) * t,
          z: run.z1 + (run.z2 - run.z1) * t,
          yaw,
          scaleX: (len / count) / 1.45,
        });
      }
    }
    const wallInst = new THREE.InstancedMesh(swGeo, stoneMat, segs.length);
    wallInst.castShadow = false;
    wallInst.receiveShadow = true;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      _dummy.position.set(s.x, groundHeightAt(s.x, s.z), s.z);
      _dummy.rotation.set(0, s.yaw, 0);
      _dummy.scale.set(s.scaleX, 1, 1);
      _dummy.updateMatrix();
      wallInst.setMatrixAt(i, _dummy.matrix);
    }
    wallInst.instanceMatrix.needsUpdate = true;
    wallInst.computeBoundingSphere();
    group.add(wallInst);
  }

  // =========================================================================
  // 5. BARRELS, HEAVY CRATES, FIREWOOD PILES & WOODEN CARTS (InstancedMesh)
  // =========================================================================
  if (layout.barrels.length > 0) {
    const barrelPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.3, 0),
      new THREE.Vector2(0.38, 0.32),
      new THREE.Vector2(0.39, 0.52),
      new THREE.Vector2(0.37, 0.72),
      new THREE.Vector2(0.3, 0.96),
      new THREE.Vector2(0.01, 0.96),
    ];
    const barrelWoodGeo = trackGeo(new THREE.LatheGeometry(barrelPts, 12));
    const barrelHoopGeo = trackGeo(
      mergeList([
        cylGeo(0.355, 0.345, 0.07, 12, 0, 0.18, 0),
        cylGeo(0.388, 0.388, 0.07, 12, 0, 0.52, 0),
        cylGeo(0.345, 0.355, 0.07, 12, 0, 0.82, 0),
      ])
    );
    const bWoodInst = new THREE.InstancedMesh(barrelWoodGeo, plankMat, layout.barrels.length);
    const bHoopInst = new THREE.InstancedMesh(barrelHoopGeo, ironMat, layout.barrels.length);
    bWoodInst.castShadow = false;
    bWoodInst.receiveShadow = true;
    bHoopInst.castShadow = false;
    for (let i = 0; i < layout.barrels.length; i++) {
      const b = layout.barrels[i];
      _dummy.position.set(b.x, groundHeightAt(b.x, b.z) - 0.04, b.z);
      _dummy.rotation.set(0, b.yaw, 0);
      _dummy.scale.setScalar(b.scale);
      _dummy.updateMatrix();
      bWoodInst.setMatrixAt(i, _dummy.matrix);
      bHoopInst.setMatrixAt(i, _dummy.matrix);
    }
    for (const im of [bWoodInst, bHoopInst]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
  }

  if (layout.crates.length > 0) {
    const crateGeo = trackGeo(
      mergeList([
        boxGeo(0.86, 0.82, 0.86, 0, 0.41, 0),
        // Corner frame cleats
        boxGeo(0.94, 0.12, 0.94, 0, 0.08, 0),
        boxGeo(0.94, 0.12, 0.94, 0, 0.76, 0),
        // Diagonal brace slats
        boxGeo(0.92, 0.1, 0.08, 0, 0.42, 0.44, 0, 0, 0.75),
        boxGeo(0.92, 0.1, 0.08, 0, 0.42, -0.44, 0, 0, -0.75),
      ])
    );
    const crateInst = new THREE.InstancedMesh(crateGeo, plankMat, layout.crates.length);
    crateInst.castShadow = false;
    crateInst.receiveShadow = true;
    for (let i = 0; i < layout.crates.length; i++) {
      const c = layout.crates[i];
      _dummy.position.set(c.x, groundHeightAt(c.x, c.z) - 0.04, c.z);
      _dummy.rotation.set(0, c.yaw, 0);
      _dummy.scale.setScalar(c.scale);
      _dummy.updateMatrix();
      crateInst.setMatrixAt(i, _dummy.matrix);
      crateInst.setColorAt(i, _color.setHex(i % 2 === 0 ? 0xd2beaa : 0xbba48d));
    }
    crateInst.instanceMatrix.needsUpdate = true;
    if (crateInst.instanceColor) crateInst.instanceColor.needsUpdate = true;
    crateInst.computeBoundingSphere();
    group.add(crateInst);
  }

  if (layout.firewood.length > 0) {
    const fwParts: THREE.BufferGeometry[] = [];
    // Stacked firewood logs in 3 tiers
    for (let row = 0; row < 3; row++) {
      const count = 4 - row;
      for (let k = 0; k < count; k++) {
        const lx = (k - (count - 1) * 0.5) * 0.22;
        fwParts.push(cylGeo(0.095, 0.1, 0.92, 6, lx, 0.1 + row * 0.17, 0, Math.PI * 0.5, 0, 0));
      }
    }
    const fwGeo = trackGeo(mergeList(fwParts));
    const fwInst = new THREE.InstancedMesh(fwGeo, woodWallMat, layout.firewood.length);
    fwInst.castShadow = false;
    fwInst.receiveShadow = true;
    for (let i = 0; i < layout.firewood.length; i++) {
      const fw = layout.firewood[i];
      _dummy.position.set(fw.x, groundHeightAt(fw.x, fw.z) - 0.03, fw.z);
      _dummy.rotation.set(0, fw.yaw, 0);
      _dummy.scale.setScalar(1.0);
      _dummy.updateMatrix();
      fwInst.setMatrixAt(i, _dummy.matrix);
    }
    fwInst.instanceMatrix.needsUpdate = true;
    fwInst.computeBoundingSphere();
    group.add(fwInst);
  }

  if (layout.carts.length > 0) {
    const cartWoodParts: THREE.BufferGeometry[] = [
      // Bed floor & side walls
      boxGeo(1.45, 0.12, 2.35, 0, 0.72, 0),
      boxGeo(0.12, 0.62, 2.38, -0.68, 1.04, 0),
      boxGeo(0.12, 0.62, 2.38, 0.68, 1.04, 0),
      boxGeo(1.45, 0.56, 0.12, 0, 1.02, -1.14),
      boxGeo(1.45, 0.42, 0.12, 0, 0.95, 1.14),
      // Pull shafts extending forward (+Z)
      boxGeo(0.11, 0.11, 1.55, -0.52, 0.68, 1.85, 0.16, 0, 0),
      boxGeo(0.11, 0.11, 1.55, 0.52, 0.68, 1.85, 0.16, 0, 0),
      // Axle
      cylGeo(0.08, 0.08, 1.85, 6, 0, 0.56, -0.15, 0, 0, Math.PI * 0.5),
    ];
    // 2 Spoked Wooden Wheels
    for (const sx of [-0.88, 0.88]) {
      const rim = new THREE.TorusGeometry(0.52, 0.065, 6, 14);
      rim.rotateY(Math.PI * 0.5);
      rim.translate(sx, 0.54, -0.15);
      cartWoodParts.push(rim);
      for (let sp = 0; sp < 4; sp++) {
        cartWoodParts.push(boxGeo(0.06, 0.98, 0.07, sx, 0.54, -0.15, (sp / 4) * Math.PI, 0, 0));
      }
    }
    const cartGeo = trackGeo(mergeList(cartWoodParts));
    const cartInst = new THREE.InstancedMesh(cartGeo, plankMat, layout.carts.length);
    cartInst.castShadow = false;
    cartInst.receiveShadow = true;
    for (let i = 0; i < layout.carts.length; i++) {
      const ct = layout.carts[i];
      _dummy.position.set(ct.x, groundHeightAt(ct.x, ct.z) - 0.03, ct.z);
      _dummy.rotation.set(0, ct.yaw, 0);
      _dummy.scale.setScalar(1.0);
      _dummy.updateMatrix();
      cartInst.setMatrixAt(i, _dummy.matrix);
    }
    cartInst.instanceMatrix.needsUpdate = true;
    cartInst.computeBoundingSphere();
    group.add(cartInst);
  }

  // =========================================================================
  // 6. LIT LANTERNS ON BARRELS & POSTS (zero dynamic PointLights for mobile performance)
  // =========================================================================
  if (layout.lanterns.length > 0) {
    const postLanterns = layout.lanterns.filter((l) => l.mount === 'post');
    if (postLanterns.length > 0) {
      const postGeo = trackGeo(
        mergeList([
          cylGeo(0.09, 0.13, 2.85, 6, 0, 1.35, 0),
          boxGeo(0.82, 0.11, 0.11, 0.36, 2.66, 0),
          boxGeo(0.1, 0.5, 0.1, 0.2, 2.42, 0, 0, 0, -0.78),
        ])
      );
      const postInst = new THREE.InstancedMesh(postGeo, woodWallMat, postLanterns.length);
      postInst.castShadow = false;
      postInst.receiveShadow = true;
      for (let i = 0; i < postLanterns.length; i++) {
        const l = postLanterns[i];
        _dummy.position.set(l.x, groundHeightAt(l.x, l.z) - 0.06, l.z);
        _dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        postInst.setMatrixAt(i, _dummy.matrix);
      }
      postInst.instanceMatrix.needsUpdate = true;
      postInst.computeBoundingSphere();
      group.add(postInst);
    }

    const lanternCageGeo = trackGeo(
      mergeList([
        boxGeo(0.26, 0.05, 0.26, 0, 0.02, 0),
        boxGeo(0.28, 0.07, 0.28, 0, 0.36, 0),
        cylGeo(0.03, 0.14, 0.14, 4, 0, 0.45, 0),
        boxGeo(0.04, 0.34, 0.04, -0.1, 0.19, -0.1),
        boxGeo(0.04, 0.34, 0.04, 0.1, 0.19, -0.1),
        boxGeo(0.04, 0.34, 0.04, -0.1, 0.19, 0.1),
        boxGeo(0.04, 0.34, 0.04, 0.1, 0.19, 0.1),
      ])
    );
    const lanternCoreGeo = trackGeo(new THREE.BoxGeometry(0.17, 0.26, 0.17));
    lanternCoreGeo.translate(0, 0.19, 0);

    const cageInst = new THREE.InstancedMesh(lanternCageGeo, ironMat, layout.lanterns.length);
    const coreInst = new THREE.InstancedMesh(lanternCoreGeo, lanternGlowMat, layout.lanterns.length);

    let postIdx = 0;
    for (let i = 0; i < layout.lanterns.length; i++) {
      const l = layout.lanterns[i];
      const gy = groundHeightAt(l.x, l.z);
      let lx = l.x;
      let ly = gy + 0.94;
      let lz = l.z;
      if (l.mount === 'post') {
        const ang = (postIdx * 1.1) % (Math.PI * 2);
        lx = l.x + Math.cos(ang) * 0.64;
        lz = l.z - Math.sin(ang) * 0.64;
        ly = gy + 2.15;
        postIdx++;
      }
      _dummy.position.set(lx, ly, lz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      cageInst.setMatrixAt(i, _dummy.matrix);
      coreInst.setMatrixAt(i, _dummy.matrix);
    }
    for (const im of [cageInst, coreInst]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
  }

  // =========================================================================
  // 7. CAMPFIRES WITH DARK IRON CAULDRONS & ANIMATED RISING SMOKE
  // =========================================================================
  const flameMeshes: Array<{ mesh: THREE.Mesh; phase: number; baseY: number }> = [];
  const smokePuffs: SmokePuff[] = [];

  if (layout.campfires.length > 0) {
    // Shared fire ring stones, logs, embers, cauldron
    const fireStoneParts: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      fireStoneParts.push(boxGeo(0.32, 0.22, 0.24, Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62, 0, a, 0));
    }
    const fireRingGeo = trackGeo(mergeList(fireStoneParts));
    const fireLogGeo = trackGeo(
      mergeList([
        cylGeo(0.07, 0.08, 0.95, 6, 0, 0.1, 0, Math.PI * 0.45, 0.4, 0),
        cylGeo(0.07, 0.08, 0.95, 6, 0, 0.1, 0, Math.PI * 0.45, -0.7, 0),
        cylGeo(0.07, 0.08, 0.95, 6, 0, 0.1, 0, Math.PI * 0.45, 1.5, 0),
      ])
    );
    const emberGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.54, 0.1, 10));
    emberGeo.translate(0, 0.05, 0);
    const flameGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.64, 6));
    flameGeo.translate(0, 0.32, 0);

    // Dark iron cauldron + 3 tripod legs (exactly like Image 2 right foreground!)
    const cauldronPts = [
      new THREE.Vector2(0.01, 0.42),
      new THREE.Vector2(0.3, 0.45),
      new THREE.Vector2(0.46, 0.66),
      new THREE.Vector2(0.42, 0.95),
      new THREE.Vector2(0.36, 1.05),
      new THREE.Vector2(0.4, 1.1),
      new THREE.Vector2(0.32, 1.06),
    ];
    const cauldronParts: THREE.BufferGeometry[] = [new THREE.LatheGeometry(cauldronPts, 12)];
    for (let leg = 0; leg < 3; leg++) {
      const a = (leg / 3) * Math.PI * 2 + 0.3;
      cauldronParts.push(
        cylGeo(0.035, 0.04, 1.65, 5, Math.cos(a) * 0.38, 0.78, Math.sin(a) * 0.38, Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28)
      );
    }
    const cauldronGeo = trackGeo(mergeList(cauldronParts));

    for (let i = 0; i < layout.campfires.length; i++) {
      const cf = layout.campfires[i];
      const gy = groundHeightAt(cf.x, cf.z);
      const cfGroup = new THREE.Group();
      cfGroup.position.set(cf.x, gy, cf.z);

      const ringM = new THREE.Mesh(fireRingGeo, stoneMat);
      ringM.receiveShadow = true;
      const logM = new THREE.Mesh(fireLogGeo, woodWallMat);
      const embM = new THREE.Mesh(emberGeo, emberMat);
      const flM = new THREE.Mesh(flameGeo, flameMat);
      flM.position.y = 0.08;
      cfGroup.add(ringM, logM, embM, flM);
      flameMeshes.push({ mesh: flM, phase: i * 1.7, baseY: 0.08 });

      if (cf.hasCauldron) {
        const caulM = new THREE.Mesh(cauldronGeo, ironMat);
        caulM.castShadow = false;
        caulM.receiveShadow = true;
        cfGroup.add(caulM);
      }

      // 5 soft smoke puffs per campfire
      for (let p = 0; p < 5; p++) {
        smokePuffs.push({
          originX: cf.x,
          originY: gy + (cf.hasCauldron ? 1.15 : 0.65),
          originZ: cf.z,
          phase: p / 5 + i * 0.19,
          speed: 0.28 + seeded(i * 17 + p * 7) * 0.12,
          driftX: 0.45 + seeded(i * 11 + p) * 0.3,
          driftZ: -0.25 + seeded(i * 23 + p) * 0.35,
          baseScale: 0.26 + seeded(i * 31 + p) * 0.14,
        });
      }
      group.add(cfGroup);
    }
  }

  // Also add light chimney smoke on the Great Hall + a few nearby village houses for living atmosphere
  const chimneySources: Array<{ x: number; y: number; z: number }> = [
    {
      x: lm.x - Math.cos(lm.yaw) * 4.6 - Math.sin(lm.yaw) * 2.5,
      y: groundHeightAt(lm.x, lm.z) + 9.4,
      z: lm.z + Math.sin(lm.yaw) * 4.6 - Math.cos(lm.yaw) * 2.5,
    },
  ];
  for (let i = 0; i < layout.houses.length; i += 6) {
    const h = layout.houses[i];
    if (h.variant === 'workshop') continue;
    chimneySources.push({
      x: h.x,
      y: groundHeightAt(h.x, h.z) + 5.6 * h.scale,
      z: h.z,
    });
  }
  for (let c = 0; c < chimneySources.length; c++) {
    const src = chimneySources[c];
    for (let p = 0; p < 3; p++) {
      smokePuffs.push({
        originX: src.x,
        originY: src.y,
        originZ: src.z,
        phase: p / 3 + c * 0.31,
        speed: 0.2 + seeded(c * 19 + p) * 0.08,
        driftX: 0.75,
        driftZ: -0.35,
        baseScale: 0.34,
      });
    }
  }

  let smokeInst: THREE.InstancedMesh | null = null;
  if (smokePuffs.length > 0) {
    const smokeGeo = trackGeo(new THREE.DodecahedronGeometry(0.45, 0));
    const smokeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd0d4dc,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    smokeInst = new THREE.InstancedMesh(smokeGeo, smokeMat, smokePuffs.length);
    smokeInst.frustumCulled = false;
    group.add(smokeInst);
  }

  // =========================================================================
  // 8. VILLAGE YARD TREES (Sculpted Flower-Plains-grade Broadleaf Trees) & WALL-EDGE GRASS
  // =========================================================================
  const villageWindUniform = { value: 0 };
  let treeBarkTex: THREE.CanvasTexture | null = null;
  if (layout.yardTrees.length > 0) {
    const treeAssets = createBroadleafTreeAssets(Math.min(8, maxAniso), villageWindUniform);
    trackGeo(treeAssets.trunkGeo);
    trackGeo(treeAssets.canopyGeo);
    trackMat(treeAssets.trunkMat);
    trackMat(treeAssets.canopyMat);
    treeBarkTex = treeAssets.barkTex;

    const trunkInst = new THREE.InstancedMesh(
      treeAssets.trunkGeo,
      treeAssets.trunkMat,
      layout.yardTrees.length
    );
    const canopyInst = new THREE.InstancedMesh(
      treeAssets.canopyGeo,
      treeAssets.canopyMat,
      layout.yardTrees.length
    );
    trunkInst.castShadow = trunkInst.receiveShadow = true;
    canopyInst.castShadow = canopyInst.receiveShadow = true;

    const barkTints = [0x61442d, 0x593e29, 0x6a4b32, 0x543a27];
    const canopyShades = [0x4f7d32, 0x5d8a36, 0x748834, 0x45702d, 0x658b37];
    for (let i = 0; i < layout.yardTrees.length; i++) {
      const t = layout.yardTrees[i];
      _dummy.position.set(t.x, groundHeightAt(t.x, t.z) - 0.02, t.z);
      _dummy.rotation.set(0, t.rot, 0);
      _dummy.scale.setScalar(t.scale * 1.06);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(i, _dummy.matrix);
      canopyInst.setMatrixAt(i, _dummy.matrix);
      trunkInst.setColorAt(i, _color.setHex(barkTints[i % barkTints.length]));
      canopyInst.setColorAt(i, _color.setHex(canopyShades[i % canopyShades.length]));
    }
    for (const im of [trunkInst, canopyInst]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      group.add(im);
    }
  }

  if (layout.wallGrass.length > 0) {
    const tuftParts: THREE.BufferGeometry[] = [];
    for (let b = 0; b < 8; b++) {
      const angle = (b / 8) * Math.PI * 2 + (b % 3) * 0.24;
      const radial = 0.07 + ((b * 5) % 4) * 0.09;
      const bladeH = 0.56 + (b % 4) * 0.065;
      const blade = new THREE.ConeGeometry(0.085, bladeH, 3);
      blade.translate(0, bladeH * 0.5, 0);
      blade.rotateZ(0.14 + (b % 3) * 0.1);
      blade.rotateY(angle);
      blade.translate(Math.cos(angle) * radial, 0, Math.sin(angle) * radial);
      tuftParts.push(blade);
    }
    const tuftGeo = trackGeo(mergeList(tuftParts));
    const tuftMat = trackMat(
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    applyFoliageWindSwayShader(tuftMat, villageWindUniform, 0.15, 0.62);

    const grassInst = new THREE.InstancedMesh(tuftGeo, tuftMat, layout.wallGrass.length);
    grassInst.receiveShadow = true;
    grassInst.castShadow = false;
    for (let i = 0; i < layout.wallGrass.length; i++) {
      const g = layout.wallGrass[i];
      _dummy.position.set(g.x, groundHeightAt(g.x, g.z) - 0.03, g.z);
      _dummy.rotation.set(0, g.rot, 0);
      _dummy.scale.setScalar(g.scale);
      _dummy.updateMatrix();
      grassInst.setMatrixAt(i, _dummy.matrix);
      grassInst.setColorAt(i, _color.setHex(g.color));
    }
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    grassInst.computeBoundingSphere();
    group.add(grassInst);
  }

  // Build the Dark Fantasy Harbor along the southern coast of Vila da Península Sul
  const southHarbor = buildSouthHarbor(group, maxAniso);

  scene.add(group);

  // Per-frame zero-GC animation update (campfire flicker, smoke drift, tree & grass wind sway, warm dusk/night glow, harbor waves/mist)
  const update = (dt: number, elapsed: number, nightFactor: number): void => {
    villageWindUniform.value = elapsed;
    southHarbor.update(elapsed);
    const glowBoost = 0.65 + nightFactor * 1.45;
    windowGlowMat.emissiveIntensity = glowBoost * 0.72;
    lanternGlowMat.emissiveIntensity = 1.55 + nightFactor * 1.25;

    for (let i = 0; i < flameMeshes.length; i++) {
      const fm = flameMeshes[i];
      const f = Math.sin(elapsed * 11.5 + fm.phase) * 0.14 + Math.cos(elapsed * 17.3 + fm.phase) * 0.08;
      fm.mesh.scale.set(1 + f * 0.6, 1 + f * 1.4, 1 - f * 0.5);
      fm.mesh.rotation.y = elapsed * 1.8 + fm.phase;
    }

    if (smokeInst) {
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        sp.phase = (sp.phase + dt * sp.speed) % 1;
        const t = sp.phase;
        const sway = Math.sin(elapsed * 1.4 + i) * 0.22 * t;
        const sx = sp.originX + sp.driftX * t + sway;
        const sy = sp.originY + t * 3.4;
        const sz = sp.originZ + sp.driftZ * t + sway * 0.5;
        const sc = sp.baseScale * (0.45 + t * 1.75) * (1 - t * 0.45);
        _dummy.position.set(sx, sy, sz);
        _dummy.rotation.set(t * 1.4, elapsed * 0.4 + i, t * 0.9);
        _dummy.scale.setScalar(Math.max(0.01, sc));
        _dummy.updateMatrix();
        smokeInst.setMatrixAt(i, _dummy.matrix);
      }
      smokeInst.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = (): void => {
    southHarbor.dispose();
    scene.remove(group);
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of Object.values(tex)) t.dispose();
    treeBarkTex?.dispose();
  };

  return { group, layout, update, dispose };
}
