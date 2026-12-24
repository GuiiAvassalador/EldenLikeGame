import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  CLOUD_SHADOW_FRAG_DECL,
  CLOUD_SHADOW_LIGHTS_SNIPPET,
  CLOUD_SHADOW_LIGHTS_SNIPPET_LAMBERT,
  CLOUD_SHADOW_VERT_DECL,
  CLOUD_SHADOW_VERT_PROJ,
  attachWorldCloudShadow,
  buildCloudShadowFragmentSnippet,
  cloudShadowUniforms,
  ensureCloudShadowUniforms,
} from './cloudShadows';
import { isHazardZoneAt } from './rules';
import { BiomeId } from './types';
import {
  BRIDGES,
  ROADS,
  WORLD_HALF_X,
  WORLD_HALF_Z,
  WorldRegionId,
  getBridgeDeckY,
  groundHeightAt,
  sampleWorldGeo,
} from './worldMap';
import { WorldLayoutData, getContinentWorldLayout, isBlossomClearing } from './worldProps';
import {
  SOUTH_VILLAGE_CROSSROADS,
  SOUTH_VILLAGE_LANDMARK,
  SOUTH_VILLAGE_PLAZA,
  SOUTH_VILLAGE_ROADS,
  getSouthVillageLayout,
} from './southVillageData';
import { SOUTHEAST_DESERT_CHESTS, getSoutheastDesertLayout } from './southeastDesert';
import {
  HARBOR_BUILDINGS,
  HARBOR_GANGPLANK_OBB,
  HARBOR_MOLE_SEGMENTS,
  HARBOR_PIER_SEGMENTS,
  HARBOR_QUAY_SEGMENTS,
  HARBOR_SHIP,
  HARBOR_TRAPICHE_SEGMENTS,
  getOBBCorners,
  getShipOuterHalfWidthAtX,
} from './southHarborData';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _curColor = new THREE.Color();

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const REGION_PALETTE: Record<WorldRegionId, [number, number, number]> = {
  ocean: [10, 44, 62],
  frost: [212, 228, 240],
  steppes: [186, 166, 108],
  swamp_forest: [38, 62, 32],
  abyss_island: [32, 28, 44],
  canyon: [168, 134, 98],
  volcanic: [192, 74, 24],
  blossom_plains: [76, 124, 34],
  archipelago: [138, 136, 56],
  desert_ruins: [236, 206, 134],
  south_plains: [82, 124, 36],
  sw_highlands: [226, 217, 198],
  atoll: [132, 134, 62],
};

/**
 * Generates a crisp 2D atlas canvas of the exact portrait continent, coastlines, biomes, roads & bridges
 * for both the HUD Minimap and the full Continent Map modal.
 */
export function renderContinentAtlasCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const data = img.data;

  for (let py = 0; py < height; py++) {
    const wz = (py / (height - 1)) * (WORLD_HALF_Z * 2) - WORLD_HALF_Z;
    for (let px = 0; px < width; px++) {
      const wx = (px / (width - 1)) * (WORLD_HALF_X * 2) - WORLD_HALF_X;
      const s = sampleWorldGeo(wx, wz);
      const idx = (py * width + px) * 4;

      let r = 8;
      let g = 38;
      let b = 54;

      if (!s.isLand) {
        // Turquoise shallow coastal aura around islands & shorelines
        const shallow = Math.max(0, Math.min(1, (s.landValue - 0.16) / 0.26));
        const abyssBay = Math.max(0, 1 - Math.hypot(wx - -24, wz - -148) / 68);
        r = Math.round(8 + shallow * 16 - abyssBay * 4);
        g = Math.round(38 + shallow * 82 - abyssBay * 20);
        b = Math.round(54 + shallow * 84 - abyssBay * 18);
      } else {
        const base = REGION_PALETTE[s.region];
        const shade =
          s.region === 'desert_ruins'
            ? (s.elevation - 2.9) * 11.5
            : Math.sin(wx * 0.08 + wz * 0.06) * 8 + s.mountainFactor * 28 - s.lakeFactor * 20;
        r = Math.max(12, Math.min(250, Math.round(base[0] + shade)));
        g = Math.max(12, Math.min(250, Math.round(base[1] + shade * (s.region === 'desert_ruins' ? 0.88 : 1))));
        b = Math.max(12, Math.min(250, Math.round(base[2] + shade * (s.region === 'desert_ruins' ? 0.68 : 1))));

        // Shoreline sandy rim
        if (s.landValue < 0.46) {
          r = Math.round(r * 0.6 + 85);
          g = Math.round(g * 0.6 + 82);
          b = Math.round(b * 0.6 + 52);
        }
        if (s.roadFactor > 0.2) {
          r = Math.round(r * (1 - s.roadFactor * 0.35) + 178 * s.roadFactor * 0.35);
          g = Math.round(g * (1 - s.roadFactor * 0.35) + 152 * s.roadFactor * 0.35);
          b = Math.round(b * (1 - s.roadFactor * 0.35) + 112 * s.roadFactor * 0.35);
        }
      }

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Draw Bridges clearly on atlas
  const toX = (wx: number) => ((wx + WORLD_HALF_X) / (WORLD_HALF_X * 2)) * width;
  const toY = (wz: number) => ((wz + WORLD_HALF_Z) / (WORLD_HALF_Z * 2)) * height;

  ctx.save();
  for (const br of BRIDGES) {
    ctx.strokeStyle = br.style === 'obsidian' ? '#a855f7' : br.style === 'wood' ? '#d97706' : '#cbd5e1';
    ctx.lineWidth = Math.max(1.5, width * 0.015);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(toX(br.x1), toY(br.z1));
    ctx.lineTo(toX(br.x2), toY(br.z2));
    ctx.stroke();
  }

  // Draw Vila da Península Sul streets, houses, and slate Great Hall landmark
  const villageLayout = getSouthVillageLayout((wx, wz) => sampleWorldGeo(wx, wz));
  const scaleX = width / (WORLD_HALF_X * 2);
  const scaleY = height / (WORLD_HALF_Z * 2);

  // Village dirt street network & open plazas
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d4c2a1';
  for (const rd of SOUTH_VILLAGE_ROADS) {
    ctx.lineWidth = Math.max(1.1, rd.width * scaleX * 0.72);
    ctx.beginPath();
    ctx.moveTo(toX(rd.x1), toY(rd.z1));
    ctx.lineTo(toX(rd.x2), toY(rd.z2));
    ctx.stroke();
  }
  ctx.fillStyle = '#d4c2a1';
  for (const plaza of [SOUTH_VILLAGE_PLAZA, SOUTH_VILLAGE_CROSSROADS]) {
    ctx.beginPath();
    ctx.ellipse(
      toX(plaza.x),
      toY(plaza.z),
      Math.max(1.4, plaza.radius * scaleX * 0.78),
      Math.max(1.4, plaza.radius * scaleY * 0.78),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Oriented rustic houses lining the streets
  for (const h of villageLayout.houses) {
    const hx = toX(h.x);
    const hy = toY(h.z);
    const hw = Math.max(1.4, h.width * h.scale * scaleX * 0.95);
    const hd = Math.max(1.1, h.depth * h.scale * scaleY * 0.95);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-h.yaw);
    ctx.fillStyle = '#8b5a36';
    ctx.fillRect(-hw * 0.5, -hd * 0.5, hw, hd);
    ctx.strokeStyle = '#29180e';
    ctx.lineWidth = Math.max(0.45, width * 0.0022);
    ctx.strokeRect(-hw * 0.5, -hd * 0.5, hw, hd);
    ctx.restore();
  }

  // Landmark Great Hall (dark slate roof)
  {
    const lm = SOUTH_VILLAGE_LANDMARK;
    const lx = toX(lm.x);
    const ly = toY(lm.z);
    const lw = Math.max(2.6, lm.width * scaleX * 1.15);
    const ld = Math.max(1.8, lm.depth * scaleY * 1.15);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-lm.yaw);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-lw * 0.5, -ld * 0.5, lw, ld);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(0.7, width * 0.004);
    ctx.strokeRect(-lw * 0.5, -ld * 0.5, lw, ld);
    ctx.restore();
  }

  // Dark Fantasy Harbor: organic curved stone quay, breakwater mole, west trapiche, interconnected docks, catwalk, buildings & docked ship
  const fillHarborOBB = (obb: (typeof HARBOR_QUAY_SEGMENTS)[number], color: string) => {
    const cs = getOBBCorners(obb);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(toX(cs[0].x), toY(cs[0].z));
    for (let i = 1; i < cs.length; i++) ctx.lineTo(toX(cs[i].x), toY(cs[i].z));
    ctx.closePath();
    ctx.fill();
  };
  for (const q of HARBOR_QUAY_SEGMENTS) fillHarborOBB(q, '#6b7280');
  for (const m of HARBOR_MOLE_SEGMENTS) fillHarborOBB(m, '#575e64');
  for (const t of HARBOR_TRAPICHE_SEGMENTS) fillHarborOBB(t, '#6e4a2e');
  for (const p of HARBOR_PIER_SEGMENTS) fillHarborOBB(p, '#7c5332');
  fillHarborOBB(HARBOR_GANGPLANK_OBB, '#a16f45');
  for (const b of HARBOR_BUILDINGS) {
    ctx.save();
    ctx.translate(toX(b.x), toY(b.z));
    ctx.rotate(-b.yaw);
    ctx.fillStyle = b.kind === 'lighthouse' ? '#cbd5e1' : b.kind === 'warehouse' ? '#475569' : b.kind === 'fisherman_cabin' ? '#5c4028' : '#786652';
    const bw = Math.max(1.2, b.width * scaleX);
    const bd = Math.max(1.0, b.depth * scaleY);
    ctx.fillRect(-bw * 0.5, -bd * 0.5, bw, bd);
    ctx.restore();
  }
  ctx.fillStyle = '#4e331f';
  ctx.strokeStyle = '#1c120b';
  ctx.lineWidth = Math.max(0.5, width * 0.0025);
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const sx = HARBOR_SHIP.sternX + ((HARBOR_SHIP.bowX - HARBOR_SHIP.sternX) * i) / 12;
    const hw = getShipOuterHalfWidthAtX(sx);
    if (i === 0) ctx.moveTo(toX(sx), toY(HARBOR_SHIP.centerZ + hw));
    else ctx.lineTo(toX(sx), toY(HARBOR_SHIP.centerZ + hw));
  }
  for (let i = 12; i >= 0; i--) {
    const sx = HARBOR_SHIP.sternX + ((HARBOR_SHIP.bowX - HARBOR_SHIP.sternX) * i) / 12;
    const hw = getShipOuterHalfWidthAtX(sx);
    ctx.lineTo(toX(sx), toY(HARBOR_SHIP.centerZ - hw));
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw Deserto do Sudeste sandstone mountains, buried ruin colonnades/pillars, obelisks & Epic purple chest markers
  const desertLayout = getSoutheastDesertLayout((wx, wz) => sampleWorldGeo(wx, wz));
  for (const m of desertLayout.mesas) {
    const mx = toX(m.x);
    const my = toY(m.z);
    const rx = Math.max(1.8, m.radiusX * scaleX * 0.96);
    const rz = Math.max(1.5, m.radiusZ * scaleY * 0.96);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-m.yaw);
    ctx.fillStyle = '#8b4425';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, rz, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4e2311';
    ctx.lineWidth = Math.max(0.55, width * 0.003);
    ctx.stroke();
    ctx.fillStyle = '#b46234';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.14, -rz * 0.14, rx * 0.56, rz * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#5c301c';
  for (const colDef of desertLayout.colonnades) {
    const cx = toX(colDef.x);
    const cy = toY(colDef.z);
    const len = Math.max(2.0, (colDef.columnCount - 1) * colDef.spacing * scaleX);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-colDef.yaw);
    ctx.fillRect(-len * 0.5, -Math.max(0.8, 1.1 * scaleY), len, Math.max(1.6, 2.2 * scaleY));
    ctx.restore();
  }
  for (const p of desertLayout.pillars) {
    ctx.beginPath();
    ctx.arc(toX(p.x), toY(p.z), Math.max(0.75, p.radius * scaleX * 1.15), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f2012';
  for (const ob of desertLayout.obelisks) {
    ctx.beginPath();
    ctx.arc(toX(ob.x), toY(ob.z), Math.max(1.1, ob.baseWidth * scaleX * 0.9), 0, Math.PI * 2);
    ctx.fill();
  }
  // Preserve Epic (Purple) rarity markers on the Southeast Desert atlas
  for (const ch of SOUTHEAST_DESERT_CHESTS) {
    const cx = toX(ch.x);
    const cy = toY(ch.z);
    const d = Math.max(1.4, width * 0.0085);
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.moveTo(cx, cy - d);
    ctx.lineTo(cx + d, cy);
    ctx.lineTo(cx, cy + d);
    ctx.lineTo(cx - d, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = Math.max(0.45, width * 0.0022);
    ctx.stroke();
  }

  ctx.restore();

  return canvas;
}

function buildTileableRoadDetailTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const cells = 14;
  const ptsX = new Float32Array(cells * cells);
  const ptsY = new Float32Array(cells * cells);
  for (let cy = 0; cy < cells; cy++) {
    for (let cx = 0; cx < cells; cx++) {
      const idx = cy * cells + cx;
      ptsX[idx] = cx + 0.16 + seeded(idx * 13.7 + 1.3) * 0.68;
      ptsY[idx] = cy + 0.16 + seeded(idx * 29.1 + 5.7) * 0.68;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const tau = Math.PI * 2;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      // Seamless organic wobble so dirt fractures are irregular rather than uniform tiles
      const gx = (nx + Math.sin(ny * tau * 3) * 0.024 + Math.cos(nx * tau * 4) * 0.014) * cells;
      const gy = (ny + Math.cos(nx * tau * 3) * 0.024 + Math.sin(ny * tau * 4) * 0.014) * cells;
      const cx0 = Math.floor(gx);
      const cy0 = Math.floor(gy);

      let d1 = 99;
      let d2 = 99;
      let bestDx = 0;
      let bestDy = 0;

      for (let oy = -1; oy <= 1; oy++) {
        const wy = ((cy0 + oy) % cells + cells) % cells;
        for (let ox = -1; ox <= 1; ox++) {
          const wx = ((cx0 + ox) % cells + cells) % cells;
          const idx = wy * cells + wx;
          const pxCell = ptsX[idx] + (cx0 + ox - wx);
          const pyCell = ptsY[idx] + (cy0 + oy - wy);
          const dx = gx - pxCell;
          const dy = gy - pyCell;
          const dist = Math.hypot(dx, dy);
          if (dist < d1) {
            d2 = d1;
            d1 = dist;
            bestDx = dx;
            bestDy = dy;
          } else if (dist < d2) {
            d2 = dist;
          }
        }
      }

      const crackFade = 0.38 + 0.62 * Math.max(0, Math.sin(nx * tau * 3 + ny * tau * 2) * 0.5 + 0.5);
      const edge = d2 - d1;
      const crack = (1 - Math.min(1, Math.max(0, (edge - 0.018) / 0.085))) * crackFade;
      const bevel = Math.max(-0.1, Math.min(0.1, (-bestDx - bestDy) * 0.13)) * crackFade;

      // Seamless periodic soil micro-grain & subtle grit
      const g1 = Math.sin(nx * tau * 6 + Math.cos(ny * tau * 5) * 1.1) * Math.cos(ny * tau * 7);
      const g2 = Math.sin(nx * tau * 17 + ny * tau * 13) * Math.cos(nx * tau * 19 - ny * tau * 15);
      const g3 = Math.sin(nx * tau * 31 - ny * tau * 29) * 0.5;

      // Center multiplier around ~128 (0.5 => 1.0x multiplier in shader)
      const luma = Math.max(
        56,
        Math.min(218, Math.round(132 + bevel * 68 + g1 * 14 + g2 * 13 + g3 * 8 - crack * 44))
      );
      const warm = Math.max(80, Math.min(185, Math.round(128 + g1 * 16 - crack * 14)));
      const rough = Math.max(40, Math.min(245, Math.round(156 - crack * 50 + g2 * 30)));

      const o = (py * size + px) * 4;
      data[o] = luma;
      data[o + 1] = warm;
      data[o + 2] = rough;
      data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Seamless wrapped soil mottling patches + sharp multi-tone pebbles & grit chips
  for (let i = 0; i < 36; i++) {
    const px = seeded(i * 17.3 + 2) * size;
    const py = seeded(i * 23.9 + 7) * size;
    const rad = 14 + seeded(i * 7.1) * 28;
    const dark = i % 2 === 0;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
        grad.addColorStop(0, dark ? 'rgba(84,74,64,0.22)' : 'rgba(176,164,148,0.18)');
        grad.addColorStop(1, 'rgba(128,128,128,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, tau);
        ctx.fill();
      }
    }
  }

  for (let i = 0; i < 290; i++) {
    const px = seeded(i * 41.3 + 11) * size;
    const py = seeded(i * 59.7 + 19) * size;
    const rx = 1.4 + seeded(i * 3.7) * 4.2;
    const ry = rx * (0.58 + seeded(i * 9.3) * 0.36);
    const rot = seeded(i * 13.1) * Math.PI;
    const shade = 92 + Math.round(seeded(i * 19.7) * 105);
    const warmShift = 112 + Math.round(seeded(i * 27.3) * 40);

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -12 || cx > size + 12 || cy < -12 || cy > size + 12) continue;
        // Tiny dark drop-shadow rim under pebble
        ctx.save();
        ctx.translate(cx + 0.9, cy + 1.0);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(54,48,42,0.52)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx + 0.5, ry + 0.4, 0, 0, tau);
        ctx.fill();
        ctx.restore();

        // Crisp stone face
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.fillStyle = `rgb(${shade},${warmShift},210)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, tau);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildTileableBarkTexture(maxAnisotropy: number): THREE.CanvasTexture {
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
      const ridge =
        Math.sin(nx * tau * 11 + Math.sin(ny * tau * 2) * 1.45) * 0.55 +
        Math.sin(nx * tau * 23 - Math.cos(ny * tau * 3) * 0.9) * 0.3 +
        Math.cos(nx * tau * 41 + ny * tau * 5) * 0.15;
      const knot = Math.sin(ny * tau * 4 + Math.cos(nx * tau * 6) * 1.3) * 0.25;
      const luma = Math.max(92, Math.min(242, Math.round(182 + ridge * 46 + knot * 22)));
      const o = (py * size + px) * 4;
      d[o] = luma;
      d[o + 1] = Math.round(luma * 0.97);
      d[o + 2] = Math.round(luma * 0.92);
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-resolution seamless wind-rippled pale coastal beach sand textures
 * (luminous ivory crests, soft warm-taupe shadow troughs, organic bifurcating ripples & fine sand micro-grain).
 */
function buildTileableBeachSandTextures(maxAnisotropy: number): {
  albedoTex: THREE.CanvasTexture;
  dataTex: THREE.CanvasTexture;
} {
  const width = 512;
  const tileH = 508;
  const sliceH = 512; // 2px periodic gutter top & bottom so bilinear wrap never bleeds across slices
  const totalH = sliceH * 2;
  const tau = Math.PI * 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = totalH;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(width, totalH);
  const aPix = aImg.data;

  const dataCanvas = document.createElement('canvas');
  dataCanvas.width = width;
  dataCanvas.height = totalH;
  const dCtx = dataCanvas.getContext('2d')!;
  const dImg = dCtx.createImageData(width, totalH);
  const dPix = dImg.data;

  // Deterministic tileable micro-hash for crisp fine sand grains
  const grainHash = (ix: number, iy: number): number => {
    const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  // Slice 0 (y = 0..511): Praia Distante pale wind-rippled coastal beach sand
  for (let py = 0; py < sliceH; py++) {
    const ty = (((py - 2) % tileH) + tileH) % tileH;
    const ny = ty / tileH;
    for (let px = 0; px < width; px++) {
      const nx = px / width;

      // Organic domain-warped wind-blown sand ripples (gently meandering & bifurcating horizontal ridges)
      const warpA =
        Math.sin(nx * tau * 2 + Math.cos(ny * tau * 2) * 0.85) * 0.42 +
        Math.cos(nx * tau * 3 - ny * tau * 1) * 0.24 +
        Math.sin(nx * tau * 5 + ny * tau * 3) * 0.1;

      const phase1 = ny * tau * 9.0 + warpA * 2.15;
      const phase2 = ny * tau * 18.0 + warpA * 3.1 + Math.sin(nx * tau * 4 + ny * tau * 2) * 0.9;

      // Asymmetric ripple profile: smooth windward climb, steeper shadowed leeward face
      const rawWave = Math.sin(phase1) + 0.28 * Math.sin(phase1 * 2.0 - 0.65);
      const ampMod = 0.76 + 0.24 * Math.sin(nx * tau * 3 + ny * tau * 2 + 0.9) * Math.cos(nx * tau * 2 - ny * tau * 3);
      const ridgeH = (rawWave / 1.28) * ampMod + Math.sin(phase2) * 0.1;

      const slopeY =
        (Math.cos(phase1) + 0.56 * Math.cos(phase1 * 2.0 - 0.65)) * ampMod +
        Math.cos(phase2) * 0.18;

      const duneCloud =
        Math.sin(nx * tau * 1 + ny * tau * 2) * 0.5 +
        Math.cos(nx * tau * 2 - ny * tau * 1) * 0.5;

      const gFine = grainHash(px, ty) - 0.5;
      const gCoarse = grainHash(px >> 1, ty >> 1) - 0.5;
      const sandSpeckle = gFine * 0.68 + gCoarse * 0.32;
      const brightSparkle = gFine > 0.44 ? (gFine - 0.44) * 1.4 : 0;

      const lightTerm = ridgeH * 0.34 + slopeY * 0.54 + duneCloud * 0.1;
      const baseR = 230 + lightTerm * 22 + sandSpeckle * 22 + brightSparkle * 18;
      const baseG = 221 + lightTerm * 23 + sandSpeckle * 21 + brightSparkle * 17;
      const baseB = 202 + lightTerm * 24 + sandSpeckle * 18 + brightSparkle * 15;

      const o = (py * width + px) * 4;
      aPix[o] = Math.max(152, Math.min(252, Math.round(baseR)));
      aPix[o + 1] = Math.max(142, Math.min(248, Math.round(baseG)));
      aPix[o + 2] = Math.max(122, Math.min(235, Math.round(baseB)));
      aPix[o + 3] = 255;

      const heightByte = Math.max(0, Math.min(255, Math.round(128 + ridgeH * 72 + sandSpeckle * 38)));
      const grainByte = Math.max(0, Math.min(255, Math.round(128 + sandSpeckle * 120 + brightSparkle * 90)));
      dPix[o] = heightByte;
      dPix[o + 1] = grainByte;
      dPix[o + 2] = Math.max(0, Math.min(255, Math.round(128 + slopeY * 80)));
      dPix[o + 3] = 255;
    }
  }

  // Slice 1 (y = 512..1023): Deserto do Sudeste warm beige-gold sand faithful to Reference Image 1
  for (let py = 0; py < sliceH; py++) {
    const ty = (((py - 2) % tileH) + tileH) % tileH;
    const tv = (ty / tileH) * tau;
    const dstY = sliceH + py;
    for (let px = 0; px < width; px++) {
      const tu = (px / width) * tau;

      // Seamless diagonal wind ripples (matching Image 1's gentle diagonal sand waves)
      const diagPhase = tu * 3.0 + tv * 3.0;
      const windWarp =
        Math.sin(tu * 2.0 - tv * 1.0 + 0.6) * 0.58 +
        Math.cos(tu * 1.0 + tv * 2.0 - 0.9) * 0.42;
      const rawWave = Math.sin(diagPhase + windWarp);
      const ripple = rawWave * 0.72 + Math.sin(diagPhase * 2.0 + windWarp * 1.6 - 0.55) * 0.28;
      const macroDrift =
        Math.sin(tu * 1.0 - tv * 2.0 + 0.4) * 0.5 + Math.cos(tu * 2.0 + tv * 1.0 - 0.7) * 0.5;

      // Fine granular quartz sand noise (periodic on tile)
      const h1 = seeded(px * 19.37 + ty * 57.11 + 11.7);
      const h2 = seeded(px * 73.13 + ty * 31.89 + 4.3);
      const fineGrain = (h1 - 0.5) * 20.0 + (h2 - 0.5) * 11.0;

      // Warm golden-beige base (#e2cca3) modulated by soft ripple shadows & sunlit crests
      const rippleShade = ripple * 11.5 + macroDrift * 4.5;
      let r = 226 + rippleShade + fineGrain * 0.92;
      let g = 204 + rippleShade * 0.94 + fineGrain * 0.86;
      let b = 162 + rippleShade * 0.84 + fineGrain * 0.76;

      // Subtle scattered tiny dark-brown / ochre mineral specks & pale quartz glints
      const speckRoll = seeded(px * 131.7 + ty * 241.3 + 9.1);
      if (speckRoll > 0.9942) {
        const darkMix = 0.45 + (speckRoll - 0.9942) * 75;
        r = r * (1 - darkMix) + 86 * darkMix;
        g = g * (1 - darkMix) + 64 * darkMix;
        b = b * (1 - darkMix) + 44 * darkMix;
      } else if (speckRoll > 0.985 && speckRoll <= 0.9942) {
        r -= 14;
        g -= 17;
        b -= 22;
      } else if (speckRoll < 0.014) {
        r += 15;
        g += 14;
        b += 11;
      }

      const o = (dstY * width + px) * 4;
      aPix[o] = Math.max(60, Math.min(248, Math.round(r)));
      aPix[o + 1] = Math.max(50, Math.min(238, Math.round(g)));
      aPix[o + 2] = Math.max(36, Math.min(208, Math.round(b)));
      aPix[o + 3] = 255;

      const heightByte = Math.max(0, Math.min(255, Math.round(128 + ripple * 48 + fineGrain * 2.1)));
      const sparkByte = Math.max(0, Math.min(255, Math.round(128 + (h1 - 0.5) * 145 + (speckRoll < 0.014 ? 55 : 0))));
      const rippleByte = Math.max(0, Math.min(255, Math.round(128 + ripple * 68 + macroDrift * 22)));
      dPix[o] = heightByte;
      dPix[o + 1] = sparkByte;
      dPix[o + 2] = rippleByte;
      dPix[o + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  dCtx.putImageData(dImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.generateMipmaps = false;
  albedoTex.minFilter = THREE.LinearFilter;
  albedoTex.magFilter = THREE.LinearFilter;
  albedoTex.flipY = false;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = maxAnisotropy;
  albedoTex.needsUpdate = true;

  const dataTex = new THREE.CanvasTexture(dataCanvas);
  dataTex.wrapS = THREE.RepeatWrapping;
  dataTex.wrapT = THREE.ClampToEdgeWrapping;
  dataTex.generateMipmaps = false;
  dataTex.minFilter = THREE.LinearFilter;
  dataTex.magFilter = THREE.LinearFilter;
  dataTex.flipY = false;
  dataTex.colorSpace = THREE.NoColorSpace;
  dataTex.anisotropy = maxAnisotropy;
  dataTex.needsUpdate = true;

  return { albedoTex, dataTex };
}

function buildTileableMeadowDetailTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const tau = Math.PI * 2;

  // 1. Paint mip-readable organic turf clumps, moss pores & crisp micro grass-blade clusters
  const microCanvas = document.createElement('canvas');
  microCanvas.width = size;
  microCanvas.height = size;
  const mCtx = microCanvas.getContext('2d')!;
  mCtx.fillStyle = 'rgb(128,128,128)';
  mCtx.fillRect(0, 0, size, size);

  // Medium-scale organic turf clumps & mossy soil hollows (readable from isometric camera height)
  for (let i = 0; i < 240; i++) {
    const px = seeded(i * 19.3 + 4.1) * size;
    const py = seeded(i * 31.7 + 8.3) * size;
    const rad = 7 + seeded(i * 11.9) * 20;
    const bright = seeded(i * 7.3 + 2.1) > 0.46;
    const alpha = 0.14 + seeded(i * 13.7) * 0.16;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -rad || cx > size + rad || cy < -rad || cy > size + rad) continue;
        const grad = mCtx.createRadialGradient(cx, cy, 0.5, cx, cy, rad);
        grad.addColorStop(0, bright ? `rgba(202,202,202,${alpha})` : `rgba(54,54,54,${alpha})`);
        grad.addColorStop(1, 'rgba(128,128,128,0)');
        mCtx.fillStyle = grad;
        mCtx.beginPath();
        mCtx.arc(cx, cy, rad, 0, tau);
        mCtx.fill();
      }
    }
  }

  // Dense crisp turf blade tufts & tiny organic speckles (sunlit tips + deep thatch contrast)
  for (let i = 0; i < 4200; i++) {
    const px = seeded(i * 23.1 + 3.7) * size;
    const py = seeded(i * 47.9 + 11.2) * size;
    const angle = seeded(i * 17.3 + 1.9) * tau;
    const len = 3.2 + seeded(i * 29.3) * 6.2;
    const width = 1.15 + seeded(i * 37.1) * 1.45;
    const toneRoll = seeded(i * 43.7 + 5.1);
    const luma =
      toneRoll < 0.36
        ? 54 + Math.round(seeded(i * 53.3) * 28) // dark thatch shadow
        : toneRoll < 0.72
        ? 148 + Math.round(seeded(i * 59.1) * 28) // mid blade body
        : 194 + Math.round(seeded(i * 61.7) * 38); // sunlit blade tip
    const alpha = 0.46 + seeded(i * 67.3) * 0.36;

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -10 || cx > size + 10 || cy < -10 || cy > size + 10) continue;
        mCtx.save();
        mCtx.translate(cx, cy);
        mCtx.rotate(angle);
        mCtx.strokeStyle = `rgba(${luma},${luma},${luma},${alpha})`;
        mCtx.lineWidth = width;
        mCtx.lineCap = 'round';
        mCtx.beginPath();
        mCtx.moveTo(-len * 0.5, 0);
        mCtx.quadraticCurveTo(0, -width * 0.5, len * 0.5, 0.35);
        mCtx.stroke();
        mCtx.restore();
      }
    }
  }

  // 2. Merge crisp turf fiber (R), seamless multi-octave sunlit/moss cloud variation (G), and roughness (B)
  const mData = mCtx.getImageData(0, 0, size, size).data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = size;
  outCanvas.height = size;
  const oCtx = outCanvas.getContext('2d')!;
  const outImg = oCtx.createImageData(size, size);
  const d = outImg.data;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const idx = (py * size + px) * 4;

      // Seamless periodic multi-octave organic meadow clouds (sunlit lime-chartreuse vs deep moss shadow)
      const c1 = Math.sin(nx * tau * 1 + Math.cos(ny * tau * 1) * 1.15) * Math.cos(ny * tau * 1 - Math.sin(nx * tau * 1) * 0.85);
      const c2 = Math.sin(nx * tau * 2 - ny * tau * 3 + 0.7) * Math.cos(nx * tau * 3 + ny * tau * 2 - 0.4);
      const c3 = Math.sin(nx * tau * 5 + ny * tau * 4) * 0.35 + Math.cos(nx * tau * 7 - ny * tau * 6) * 0.2;
      const cloud = c1 * 0.52 + c2 * 0.32 + c3 * 0.16;

      // Periodic organic turf cell & fine thatch speckle
      const microNoise =
        Math.sin(nx * tau * 13 + ny * tau * 11) * Math.cos(nx * tau * 17 - ny * tau * 9) * 16 +
        Math.sin(nx * tau * 29 - ny * tau * 23) * 10;

      const fiber = mData[idx];
      const rVal = Math.max(32, Math.min(236, Math.round(fiber + microNoise + cloud * 14)));
      const gVal = Math.max(24, Math.min(238, Math.round(128 + cloud * 88 + (fiber - 128) * 0.16)));
      const bVal = Math.max(64, Math.min(244, Math.round(192 - (fiber - 128) * 0.38 - cloud * 22)));

      d[idx] = rVal;
      d[idx + 1] = gVal;
      d[idx + 2] = bVal;
      d[idx + 3] = 255;
    }
  }
  oCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-resolution 1024x1024 seamless top-down procedural Forest & Swamp ground texture pair:
 * - albedoTex (sRGB): dark wet mud channels, rich dark-green/olive moss cushions, tangled undergrowth & fallen leaves
 * - dataTex (linear): R = relief/bump contrast, G = wetness mask (1 = glistening mud, 0 = matte moss), B = tonal micro-grain
 */
function buildTileableSwampGroundTextures(maxAnisotropy: number): {
  albedoTex: THREE.CanvasTexture;
  dataTex: THREE.CanvasTexture;
} {
  const size = 1024;
  const tau = Math.PI * 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const dataCanvas = document.createElement('canvas');
  dataCanvas.width = size;
  dataCanvas.height = size;
  const dCtx = dataCanvas.getContext('2d')!;

  // 1. Base periodic dark peat & damp mud/moss field
  const aImg = aCtx.createImageData(size, size);
  const dImg = dCtx.createImageData(size, size);
  const aData = aImg.data;
  const dData = dImg.data;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const idx = (py * size + px) * 4;

      // Seamless multi-octave mud vs moss basins
      const w1 =
        Math.sin(nx * tau * 2 + Math.cos(ny * tau * 2) * 1.2) *
        Math.cos(ny * tau * 2 - Math.sin(nx * tau * 2) * 1.0);
      const w2 = Math.sin(nx * tau * 4 - ny * tau * 3 + 0.9) * Math.cos(nx * tau * 3 + ny * tau * 5 - 0.6);
      const w3 = Math.sin(nx * tau * 9 + ny * tau * 7) * 0.35 + Math.cos(nx * tau * 13 - ny * tau * 11) * 0.25;
      const micro = Math.sin(nx * tau * 29 + ny * tau * 23) * Math.cos(nx * tau * 37 - ny * tau * 31);

      const basin = w1 * 0.54 + w2 * 0.31 + w3 * 0.15;
      // mossT: 0 = deep dark wet mud, 1 = raised dark-green/olive moss blanket
      const mossRaw = Math.max(0, Math.min(1, (basin + 0.12) / 0.72));
      const mossT = mossRaw * mossRaw * (3 - 2 * mossRaw);

      // Olive variation inside moss mounds
      const oliveShift = Math.max(0, Math.min(1, 0.5 + w2 * 0.65));

      const mudR = 35 + micro * 6;
      const mudG = 29 + micro * 5;
      const mudB = 20 + micro * 4;

      const mossR = 34 + oliveShift * 26 + micro * 7;
      const mossG = 58 + oliveShift * 22 + micro * 9;
      const mossB = 26 + oliveShift * 8 + micro * 5;

      const r = Math.max(14, Math.min(220, Math.round(mudR * (1 - mossT) + mossR * mossT)));
      const g = Math.max(16, Math.min(220, Math.round(mudG * (1 - mossT) + mossG * mossT)));
      const b = Math.max(11, Math.min(200, Math.round(mudB * (1 - mossT) + mossB * mossT)));

      aData[idx] = r;
      aData[idx + 1] = g;
      aData[idx + 2] = b;
      aData[idx + 3] = 255;

      // R: bump relief (moss cushions higher, mud hollows lower), G: wet mud gloss mask, B: grain
      const bump = Math.max(20, Math.min(240, Math.round(86 + mossT * 94 + micro * 24)));
      const wet = Math.max(0, Math.min(255, Math.round((1 - mossT) * (1 - mossT) * 235)));
      const grainByte = Math.max(30, Math.min(230, Math.round(128 + micro * 42 + w3 * 22)));

      dData[idx] = bump;
      dData[idx + 1] = wet;
      dData[idx + 2] = grainByte;
      dData[idx + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  dCtx.putImageData(dImg, 0, 0);

  // 2. Wrap-around dark slick mud puddles & mossy islands
  for (let i = 0; i < 64; i++) {
    const px = seeded(i * 23.7 + 1.3) * size;
    const py = seeded(i * 41.3 + 5.7) * size;
    const rx = 26 + seeded(i * 13.1) * 62;
    const ry = 18 + seeded(i * 17.9) * 48;
    const ang = seeded(i * 19.3) * tau;
    const isMud = i % 3 !== 0;

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -rx - 10 || cx > size + rx + 10 || cy < -ry - 10 || cy > size + ry + 10) continue;

        aCtx.save();
        aCtx.translate(cx, cy);
        aCtx.rotate(ang);
        aCtx.scale(1, ry / rx);
        const grad = aCtx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
        if (isMud) {
          grad.addColorStop(0, 'rgba(22, 19, 13, 0.72)');
          grad.addColorStop(0.62, 'rgba(34, 28, 19, 0.48)');
          grad.addColorStop(1, 'rgba(34, 28, 19, 0)');
        } else {
          grad.addColorStop(0, 'rgba(54, 79, 32, 0.62)');
          grad.addColorStop(0.65, 'rgba(38, 62, 26, 0.36)');
          grad.addColorStop(1, 'rgba(38, 62, 26, 0)');
        }
        aCtx.fillStyle = grad;
        aCtx.beginPath();
        aCtx.arc(0, 0, rx, 0, tau);
        aCtx.fill();
        aCtx.restore();

        if (isMud) {
          dCtx.save();
          dCtx.translate(cx, cy);
          dCtx.rotate(ang);
          dCtx.scale(1, ry / rx);
          const wGrad = dCtx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
          wGrad.addColorStop(0, 'rgba(56, 245, 110, 0.75)');
          wGrad.addColorStop(1, 'rgba(56, 245, 110, 0)');
          dCtx.fillStyle = wGrad;
          dCtx.beginPath();
          dCtx.arc(0, 0, rx, 0, tau);
          dCtx.fill();
          dCtx.restore();
        }
      }
    }
  }

  // 3. Serpentine root veins etched across the mud & moss floor (wrap-around)
  for (let i = 0; i < 42; i++) {
    const sx = seeded(i * 31.1 + 7.4) * size;
    const sy = seeded(i * 53.9 + 2.1) * size;
    const baseAng = seeded(i * 11.7) * tau;
    const segs = 5;
    const stepLen = 28 + seeded(i * 19.1) * 26;
    const pts: Array<[number, number]> = [[sx, sy]];
    let curAng = baseAng;
    for (let s = 1; s <= segs; s++) {
      curAng += (seeded(i * 71 + s * 13) - 0.5) * 0.9;
      const prev = pts[s - 1];
      pts.push([prev[0] + Math.cos(curAng) * stepLen, prev[1] + Math.sin(curAng) * stepLen]);
    }
    const rootW = 4.2 + seeded(i * 29.3) * 5.8;

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        aCtx.save();
        aCtx.translate(ox * size, oy * size);
        aCtx.lineCap = 'round';
        aCtx.lineJoin = 'round';
        // Dark muddy trench shadow underneath root
        aCtx.strokeStyle = 'rgba(14, 12, 9, 0.55)';
        aCtx.lineWidth = rootW + 3.2;
        aCtx.beginPath();
        aCtx.moveTo(pts[0][0], pts[0][1] + 2);
        for (let s = 1; s < pts.length; s++) aCtx.lineTo(pts[s][0], pts[s][1] + 2);
        aCtx.stroke();

        // Gnarled wet bark body
        aCtx.strokeStyle = i % 2 === 0 ? 'rgba(56, 44, 30, 0.85)' : 'rgba(46, 48, 28, 0.82)';
        aCtx.lineWidth = rootW;
        aCtx.beginPath();
        aCtx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 1; s < pts.length; s++) aCtx.lineTo(pts[s][0], pts[s][1]);
        aCtx.stroke();

        // Mossy ridge highlight on root crest
        aCtx.strokeStyle = 'rgba(72, 94, 42, 0.45)';
        aCtx.lineWidth = rootW * 0.42;
        aCtx.beginPath();
        aCtx.moveTo(pts[0][0], pts[0][1] - 0.8);
        for (let s = 1; s < pts.length; s++) aCtx.lineTo(pts[s][0], pts[s][1] - 0.8);
        aCtx.stroke();
        aCtx.restore();

        // Raised bump ridge on data canvas
        dCtx.save();
        dCtx.translate(ox * size, oy * size);
        dCtx.lineCap = 'round';
        dCtx.lineJoin = 'round';
        dCtx.strokeStyle = 'rgba(235, 36, 170, 0.72)';
        dCtx.lineWidth = rootW;
        dCtx.beginPath();
        dCtx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 1; s < pts.length; s++) dCtx.lineTo(pts[s][0], pts[s][1]);
        dCtx.stroke();
        dCtx.restore();
      }
    }
  }

  // 4. Fine undergrowth blades, damp moss stippling & fallen olive/brown leaves
  for (let i = 0; i < 4200; i++) {
    const px = seeded(i * 17.3 + 9.2) * size;
    const py = seeded(i * 37.7 + 4.8) * size;
    const ang = seeded(i * 29.1) * tau;
    const len = 3.5 + seeded(i * 43.3) * 7.5;
    const w = 1.2 + seeded(i * 53.7) * 1.8;
    const tone = seeded(i * 61.9);
    const col =
      tone < 0.34
        ? 'rgba(26, 46, 20, 0.65)'
        : tone < 0.68
        ? 'rgba(58, 82, 32, 0.58)'
        : tone < 0.88
        ? 'rgba(78, 92, 38, 0.52)'
        : 'rgba(76, 56, 34, 0.52)';
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = px + ox * size;
        const cy = py + oy * size;
        if (cx < -12 || cx > size + 12 || cy < -12 || cy > size + 12) continue;
        aCtx.save();
        aCtx.translate(cx, cy);
        aCtx.rotate(ang);
        aCtx.fillStyle = col;
        aCtx.beginPath();
        aCtx.ellipse(0, 0, len * 0.5, w * 0.5, 0, 0, tau);
        aCtx.fill();
        aCtx.restore();
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = maxAnisotropy;
  albedoTex.needsUpdate = true;

  const dataTex = new THREE.CanvasTexture(dataCanvas);
  dataTex.wrapS = THREE.RepeatWrapping;
  dataTex.wrapT = THREE.RepeatWrapping;
  dataTex.colorSpace = THREE.NoColorSpace;
  dataTex.anisotropy = maxAnisotropy;
  dataTex.needsUpdate = true;

  return { albedoTex, dataTex };
}

/**
 * Generates high-definition procedural biome albedo, bump, roughness, and emissive maps
 * for the entire 460m x 740m portrait continent & ocean floor.
 */
export function buildProceduralTerrainMesh(
  maxAnisotropy: number
): { mesh: THREE.Mesh; animatedBubbles: THREE.Mesh[]; flameFissures: THREE.Mesh[]; shoreTex: THREE.DataTexture } {
  const spanX = WORLD_HALF_X * 2 + 60; // 480m
  const spanZ = WORLD_HALF_Z * 2 + 60; // 740m

  const sampleW = 640;
  const sampleH = 980;
  const texW = 2048;
  const texH = 3072;

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = sampleW;
  baseCanvas.height = sampleH;
  const baseCtx = baseCanvas.getContext('2d')!;
  const img = baseCtx.createImageData(sampleW, sampleH);
  const data = img.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = sampleW;
  bumpCanvas.height = sampleH;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(sampleW, sampleH);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = sampleW;
  roughCanvas.height = sampleH;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(sampleW, sampleH);

  const emisCanvas = document.createElement('canvas');
  emisCanvas.width = sampleW;
  emisCanvas.height = sampleH;
  const eCtx = emisCanvas.getContext('2d')!;
  const eImg = eCtx.createImageData(sampleW, sampleH);
  const blossomGrid = new Uint8Array(sampleW * sampleH);
  const swampGrid = new Uint8Array(sampleW * sampleH);
  const beachGrid = new Uint8Array(sampleW * sampleH);

  for (let py = 0; py < sampleH; py++) {
    const wz = (py / (sampleH - 1)) * spanZ - spanZ / 2;
    for (let px = 0; px < sampleW; px++) {
      const wx = (px / (sampleW - 1)) * spanX - spanX / 2;
      const s = sampleWorldGeo(wx, wz);
      const cellIdx = py * sampleW + px;
      const idx = cellIdx * 4;
      if (s.isLand && (s.region === 'blossom_plains' || s.region === 'south_plains')) {
        blossomGrid[cellIdx] = 255;
      } else if (s.isLand && s.region === 'swamp_forest') {
        swampGrid[cellIdx] = 255;
      } else if (s.region === 'sw_highlands' && s.landValue > 0.34) {
        beachGrid[cellIdx] = 255;
      }

      const grain = Math.sin(wx * 0.65) * Math.cos(wz * 0.65) * 10 + Math.sin(wx * 1.4 - wz * 1.2) * 6;
      let r = 8;
      let g = 36;
      let b = 52;
      let bump = 128;
      let rough = 220;
      let er = 0;
      let eg = 0;
      let eb = 0;

      if (!s.isLand) {
        const shallow = Math.max(0, Math.min(1, (s.landValue - 0.14) / 0.28));
        const bedT = Math.max(0, Math.min(1, (s.landValue - 0.2) / 0.22));
        const bedSmooth = bedT * bedT * (3 - 2 * bedT);
        const abyssBay = Math.max(0, 1 - Math.hypot(wx - -24, wz - -148) / 72);

        // Deep seabed tint
        const deepR = 7 + shallow * 12 - abyssBay * 4;
        const deepG = 36 + shallow * 52 - abyssBay * 18;
        const deepB = 52 + shallow * 60 - abyssBay * 16;

        // Natural submerged bank sediment (wet sand, swamp silt, volcanic basalt, or frost slate)
        const isFrostCoast = wz < -180;
        const isVolcanicCoast =
          (wx > 35 && wz > -175 && wz < 45) || Math.hypot(wx - -24, wz - -148) < 42;
        const isSwampCoast = wx < -55 && wz > -190 && wz < -5;

        let bedR = 148 + grain * 0.7;
        let bedG = 134 + grain * 0.6;
        let bedB = 96 + grain * 0.5;
        if (isFrostCoast) {
          bedR = 112 + grain * 0.6;
          bedG = 138 + grain * 0.6;
          bedB = 160 + grain * 0.6;
        } else if (isVolcanicCoast) {
          bedR = 38 + grain * 0.4;
          bedG = 31 + grain * 0.4;
          bedB = 29 + grain * 0.4;
        } else if (isSwampCoast) {
          bedR = 56 + grain * 0.5;
          bedG = 62 + grain * 0.5;
          bedB = 38 + grain * 0.4;
        }

        r = Math.max(6, Math.min(245, Math.round(deepR * (1 - bedSmooth) + bedR * bedSmooth)));
        g = Math.max(12, Math.min(245, Math.round(deepG * (1 - bedSmooth) + bedG * bedSmooth)));
        b = Math.max(16, Math.min(245, Math.round(deepB * (1 - bedSmooth) + bedB * bedSmooth)));
        bump = Math.round(118 + grain * 1.4);
        rough = Math.round(90 + bedSmooth * 55);
      } else {
        const pal = REGION_PALETTE[s.region];
        const mShade = s.mountainFactor * 32;
        r = Math.max(10, Math.min(252, Math.round(pal[0] + grain + mShade)));
        g = Math.max(10, Math.min(252, Math.round(pal[1] + grain + mShade)));
        b = Math.max(10, Math.min(252, Math.round(pal[2] + grain * 0.7 + mShade)));

        if (s.region === 'blossom_plains' || s.region === 'south_plains') {
          // Organic sunlit lime-chartreuse vs rich moss shadow clouds inspired by lush meadow turf
          const sunWave =
            Math.sin(wx * 0.055 + Math.cos(wz * 0.048) * 1.35) *
            Math.cos(wz * 0.052 - Math.sin(wx * 0.042) * 1.1);
          const mottleWave = Math.sin(wx * 0.14 - wz * 0.11) * Math.cos(wx * 0.12 + wz * 0.16);
          const meadowCloud = sunWave * 0.62 + mottleWave * 0.38;
          if (meadowCloud >= 0) {
            r += Math.round(meadowCloud * 26);
            g += Math.round(meadowCloud * 24);
            b += Math.round(meadowCloud * 5);
          } else {
            const shade = -meadowCloud;
            r -= Math.round(shade * 26);
            g -= Math.round(shade * 26);
            b -= Math.round(shade * 10);
          }
          if (s.region === 'blossom_plains' && isBlossomClearing(wx, wz)) {
            r += 10;
            g += 10;
            b += 2;
          }
          r = Math.max(18, Math.min(238, r));
          g = Math.max(28, Math.min(240, g));
          b = Math.max(14, Math.min(210, b));
        } else if (s.region === 'desert_ruins') {
          // Warm sunlit beige-gold sand with gentle macro dune ridge warmth vs soft golden-ochre troughs
          const uDune = wx * 0.78 + wz * 0.62;
          const vDune = -wx * 0.62 + wz * 0.78;
          const duneShade = Math.sin(uDune * 0.125 + Math.cos(vDune * 0.052) * 1.25);
          r = Math.max(160, Math.min(244, Math.round(225 + duneShade * 12 + grain * 0.55)));
          g = Math.max(138, Math.min(224, Math.round(202 + duneShade * 11 + grain * 0.5)));
          b = Math.max(100, Math.min(186, Math.round(158 + duneShade * 9 + grain * 0.42)));
        }

        bump = Math.max(20, Math.min(245, Math.round(128 + grain * 2.5 + s.mountainFactor * 60)));
        rough = s.region === 'frost' ? 145 : s.region === 'swamp_forest' ? 165 : s.region === 'desert_ruins' ? 232 : 220;

        // Organic coastal bank transitioning smoothly from wet riverbank sediment -> warm sand -> biome grass
        const bankWobble =
          Math.sin(wx * 0.34 + wz * 0.29) * 0.022 + Math.cos(wx * 0.78 - wz * 0.71) * 0.011;
        const bankBand = 0.56 + bankWobble;
        if (s.landValue < bankBand && s.region !== 'frost') {
          const rawT = 1 - Math.max(0, (s.landValue - 0.42) / Math.max(0.05, bankBand - 0.42));
          const t = rawT * rawT * (3 - 2 * rawT);
          const waterEdge = Math.max(0, 1 - Math.max(0, (s.landValue - 0.42) / 0.045));
          if (s.region === 'volcanic' || s.region === 'abyss_island') {
            r = Math.round(r * (1 - t * 0.5) + 42 * t * 0.5);
            g = Math.round(g * (1 - t * 0.5) + 34 * t * 0.5);
            b = Math.round(b * (1 - t * 0.5) + 32 * t * 0.5);
          } else if (s.region === 'swamp_forest') {
            r = Math.round(r * (1 - t * 0.55) + 64 * t * 0.55);
            g = Math.round(g * (1 - t * 0.55) + 68 * t * 0.55);
            b = Math.round(b * (1 - t * 0.55) + 42 * t * 0.55);
          } else if (s.region === 'sw_highlands') {
            const sandR = 232 * (1 - waterEdge * 0.24) + 178 * waterEdge * 0.24;
            const sandG = 223 * (1 - waterEdge * 0.24) + 168 * waterEdge * 0.24;
            const sandB = 204 * (1 - waterEdge * 0.24) + 146 * waterEdge * 0.24;
            r = Math.round(r * (1 - t * 0.72) + sandR * t * 0.72);
            g = Math.round(g * (1 - t * 0.72) + sandG * t * 0.72);
            b = Math.round(b * (1 - t * 0.72) + sandB * t * 0.72);
          } else {
            const sandR = 206 * (1 - waterEdge * 0.28) + 148 * waterEdge * 0.28;
            const sandG = 186 * (1 - waterEdge * 0.28) + 134 * waterEdge * 0.28;
            const sandB = 136 * (1 - waterEdge * 0.28) + 96 * waterEdge * 0.28;
            r = Math.round(r * (1 - t * 0.78) + sandR * t * 0.78);
            g = Math.round(g * (1 - t * 0.78) + sandG * t * 0.78);
            b = Math.round(b * (1 - t * 0.78) + sandB * t * 0.78);
          }
        }

        // Packed earth trails subtle blend in base pass (detailed ruts & pebbles painted at full res below)
        if (s.roadFactor > 0.14) {
          const rf = Math.min(1, s.roadFactor);
          r = Math.round(r * (1 - rf * 0.25) + 148 * rf * 0.25);
          g = Math.round(g * (1 - rf * 0.25) + 128 * rf * 0.25);
          b = Math.round(b * (1 - rf * 0.25) + 94 * rf * 0.25);
        }

        // Glowing lava rivers/veins in volcanic & abyss island
        if (s.region === 'volcanic' || s.region === 'abyss_island') {
          const lavaWave = Math.abs(Math.sin(wx * 0.09 + Math.cos(wz * 0.07) * 1.6));
          if (lavaWave < 0.08) {
            const glow = 1 - lavaWave / 0.08;
            if (s.region === 'abyss_island') {
              er = Math.round(70 * glow);
              eg = Math.round(180 * glow);
              eb = Math.round(255 * glow);
            } else {
              r = Math.round(r * (1 - glow) + 255 * glow);
              g = Math.round(g * (1 - glow) + 110 * glow);
              b = Math.round(b * (1 - glow) + 20 * glow);
              er = Math.round(240 * glow);
              eg = Math.round(85 * glow);
              eb = Math.round(15 * glow);
            }
          }
        }

        // Swamp dark wet silt hollows & subtle toxic bog luminescence
        if (s.region === 'swamp_forest') {
          const mudWave =
            Math.sin(wx * 0.095 + Math.cos(wz * 0.082) * 1.3) *
            Math.cos(wz * 0.092 - Math.sin(wx * 0.075) * 1.1);
          if (mudWave < -0.1) {
            const mT = Math.min(1, (-mudWave - 0.1) / 0.7);
            r = Math.round(r * (1 - mT * 0.42) + 28 * mT * 0.42);
            g = Math.round(g * (1 - mT * 0.48) + 24 * mT * 0.48);
            b = Math.round(b * (1 - mT * 0.45) + 17 * mT * 0.45);
            rough = Math.max(68, Math.round(rough - mT * 85));
          }
          const bog = Math.sin(wx * 0.14) * Math.cos(wz * 0.14);
          if (bog > 0.78) {
            const gGlow = (bog - 0.78) / 0.22;
            er = Math.round(48 * gGlow);
            eg = Math.round(115 * gGlow);
            eb = Math.round(18 * gGlow);
          }
        }
      }

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;

      bImg.data[idx] = bump;
      bImg.data[idx + 1] = bump;
      bImg.data[idx + 2] = bump;
      bImg.data[idx + 3] = 255;

      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;

      eImg.data[idx] = er;
      eImg.data[idx + 1] = eg;
      eImg.data[idx + 2] = eb;
      eImg.data[idx + 3] = 255;
    }
  }

  baseCtx.putImageData(img, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  // Upscale smoothly to high-res albedo & bump canvases and paint battlemap-quality dirt roads
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = texW;
  albedoCanvas.height = texH;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.drawImage(baseCanvas, 0, 0, texW, texH);

  const bumpHiCanvas = document.createElement('canvas');
  bumpHiCanvas.width = texW;
  bumpHiCanvas.height = texH;
  const bHiCtx = bumpHiCanvas.getContext('2d')!;
  bHiCtx.drawImage(bumpCanvas, 0, 0, texW, texH);

  const aImgHi = aCtx.getImageData(0, 0, texW, texH);
  const bImgHi = bHiCtx.getImageData(0, 0, texW, texH);
  const aPix = aImgHi.data;
  const bPix = bImgHi.data;

  // Compute organic high-res dirt road mask across bounding boxes of ROADS segments
  const roadMask = new Float32Array(texW * texH);
  for (let rIdx = 0; rIdx < ROADS.length; rIdx++) {
    const rd = ROADS[rIdx];
    const pad = rd.width + 2.8;
    const minWx = Math.min(rd.x1, rd.x2) - pad;
    const maxWx = Math.max(rd.x1, rd.x2) + pad;
    const minWz = Math.min(rd.z1, rd.z2) - pad;
    const maxWz = Math.max(rd.z1, rd.z2) + pad;

    const px0 = Math.max(0, Math.floor(((minWx + spanX / 2) / spanX) * (texW - 1)));
    const px1 = Math.min(texW - 1, Math.ceil(((maxWx + spanX / 2) / spanX) * (texW - 1)));
    const py0 = Math.max(0, Math.floor(((minWz + spanZ / 2) / spanZ) * (texH - 1)));
    const py1 = Math.min(texH - 1, Math.ceil(((maxWz + spanZ / 2) / spanZ) * (texH - 1)));

    const vx = rd.x2 - rd.x1;
    const vz = rd.z2 - rd.z1;
    const lenSq = Math.max(0.001, vx * vx + vz * vz);
    const halfW = rd.width * 0.68;

    for (let py = py0; py <= py1; py++) {
      const wz = (py / (texH - 1)) * spanZ - spanZ / 2;
      for (let px = px0; px <= px1; px++) {
        const wx = (px / (texW - 1)) * spanX - spanX / 2;
        const t = Math.max(0, Math.min(1, ((wx - rd.x1) * vx + (wz - rd.z1) * vz) / lenSq));
        const cx = rd.x1 + vx * t;
        const cz = rd.z1 + vz * t;
        const dist = Math.hypot(wx - cx, wz - cz);

        const roadWobble =
          Math.sin(wx * 0.31 + wz * 0.27) * 0.95 +
          Math.cos(wx * 0.67 - wz * 0.59) * 0.52 +
          Math.sin(wx * 1.25 + wz * 1.15) * 0.25;
        const effDist = Math.max(0, dist + roadWobble * 0.85);
        if (effDist < halfW) {
          const f = 1 - effDist / halfW;
          const cell = py * texW + px;
          if (f > roadMask[cell]) roadMask[cell] = f;
        }
      }
    }
  }

  // Stamp South Village packed-earth plazas cleanly into the high-res roadMask
  for (const plaza of [SOUTH_VILLAGE_PLAZA, SOUTH_VILLAGE_CROSSROADS]) {
    const pad = plaza.radius + 2.5;
    const px0 = Math.max(0, Math.floor(((plaza.x - pad + spanX / 2) / spanX) * (texW - 1)));
    const px1 = Math.min(texW - 1, Math.ceil(((plaza.x + pad + spanX / 2) / spanX) * (texW - 1)));
    const py0 = Math.max(0, Math.floor(((plaza.z - pad + spanZ / 2) / spanZ) * (texH - 1)));
    const py1 = Math.min(texH - 1, Math.ceil(((plaza.z + pad + spanZ / 2) / spanZ) * (texH - 1)));
    for (let py = py0; py <= py1; py++) {
      const wz = (py / (texH - 1)) * spanZ - spanZ / 2;
      for (let px = px0; px <= px1; px++) {
        const wx = (px / (texW - 1)) * spanX - spanX / 2;
        const dist = Math.hypot(wx - plaza.x, wz - plaza.z);
        const wobble = Math.sin(wx * 0.29 + wz * 0.25) * 0.85;
        const effDist = Math.max(0, dist + wobble);
        if (effDist < plaza.radius) {
          const f = Math.min(1, (1 - effDist / plaza.radius) * 1.35);
          const cell = py * texW + px;
          if (f > roadMask[cell]) roadMask[cell] = f;
        }
      }
    }
  }

  // Shade continuous compacted earth, twin wheel tracks, center grass flecks, soil cracks & pebbles
  for (let py = 0; py < texH; py++) {
    const wz = (py / (texH - 1)) * spanZ - spanZ / 2;
    const row = py * texW;
    for (let px = 0; px < texW; px++) {
      const rf = roadMask[row + px];
      if (rf <= 0.04) continue;
      const wx = (px / (texW - 1)) * spanX - spanX / 2;
      const geo = sampleWorldGeo(wx, wz);
      if (!geo.isLand || geo.landValue < 0.45) continue;

      const idx = (row + px) * 4;
      const soilCrack = Math.sin(wx * 4.2 + Math.cos(wz * 3.8) * 1.4) * Math.cos(wz * 4.5 - Math.sin(wx * 3.1) * 1.2);
      const fineGrain = Math.sin(wx * 11.3 + wz * 9.7) * Math.cos(wx * 8.1 - wz * 10.9);
      const pebbleHit = Math.sin(wx * 17.3 + wz * 23.1) * Math.cos(wx * 19.7 - wz * 14.3);

      let dr = 134;
      let dg = 110;
      let db = 74;
      if (geo.region === 'frost') {
        dr = 152;
        dg = 166;
        db = 182;
      } else if (geo.region === 'volcanic' || geo.region === 'abyss_island') {
        dr = 68;
        dg = 54;
        db = 48;
      } else if (geo.region === 'swamp_forest') {
        dr = 92;
        dg = 78;
        db = 52;
      } else if (geo.region === 'sw_highlands') {
        // Keep Praia Distante trail as soft compacted pale beach sand rather than dark mud
        dr = 212;
        dg = 202;
        db = 180;
      } else if (geo.region === 'desert_ruins') {
        // Keep Southeast Desert paths as subtle sun-warmed packed sand instead of dark muddy earth
        dr = 210;
        dg = 184;
        db = 136;
      }

      // Twin darker compacted wagon/footpath tracks + slightly mossy/grassy crown & dark shoulder
      const rutFactor = Math.exp(-Math.pow((rf - 0.56) / 0.16, 2));
      const crownMoss = rf > 0.78 && fineGrain > 0.32 ? (fineGrain - 0.32) * 1.15 : 0;
      const crackShade = soilCrack * 20 + fineGrain * 11 - rutFactor * 18;
      const pebbleBoost = pebbleHit > 0.72 ? (pebbleHit - 0.72) * 135 : 0;

      // Blend from organic dark-earth/mossy edge (0.04..0.28) into full dirt road (0.28..1.0)
      const edgeBlend = Math.min(1, Math.max(0, (rf - 0.04) / 0.24));
      const shoulderTint = rf < 0.3 ? -22 : 0;

      const targetR = Math.max(18, Math.min(242, dr + crackShade + pebbleBoost + shoulderTint - crownMoss * 22));
      const targetG = Math.max(18, Math.min(242, dg + crackShade * 0.92 + pebbleBoost + shoulderTint + crownMoss * 10));
      const targetB = Math.max(18, Math.min(242, db + crackShade * 0.78 + pebbleBoost + shoulderTint - crownMoss * 18));

      aPix[idx] = Math.round(aPix[idx] * (1 - edgeBlend) + targetR * edgeBlend);
      aPix[idx + 1] = Math.round(aPix[idx + 1] * (1 - edgeBlend) + targetG * edgeBlend);
      aPix[idx + 2] = Math.round(aPix[idx + 2] * (1 - edgeBlend) + targetB * edgeBlend);

      const bumpTarget = Math.max(25, Math.min(245, 118 + soilCrack * 36 + fineGrain * 18 + pebbleBoost * 1.4 - rutFactor * 18));
      const bVal = Math.round(bPix[idx] * (1 - edgeBlend) + bumpTarget * edgeBlend);
      bPix[idx] = bVal;
      bPix[idx + 1] = bVal;
      bPix[idx + 2] = bVal;
    }
  }

  aCtx.putImageData(aImgHi, 0, 0);
  bHiCtx.putImageData(bImgHi, 0, 0);

  const toPxX = (wx: number) => ((wx + spanX / 2) / spanX) * texW;
  const toPxY = (wz: number) => ((wz + spanZ / 2) / spanZ) * texH;

  // Hazard pools painted directly into terrain & emissive maps + 3D bubbles/fissures
  const animatedBubbles: THREE.Mesh[] = [];
  const flameFissures: THREE.Mesh[] = [];
  const lavaShardGeo = new THREE.OctahedronGeometry(0.35, 0);
  const lavaShardMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  for (let gx = -WORLD_HALF_X + 12; gx <= WORLD_HALF_X - 12; gx += 16) {
    for (let gz = -WORLD_HALF_Z + 12; gz <= WORLD_HALF_Z - 12; gz += 16) {
      const hz = isHazardZoneAt(gx, gz);
      if (!hz) continue;
      if (hz === 'poison') {
        const cx = toPxX(gx);
        const cy = toPxY(gz);
        const grad = aCtx.createRadialGradient(cx, cy, 3, cx, cy, 22);
        grad.addColorStop(0, '#173818');
        grad.addColorStop(0.65, '#1d3017');
        grad.addColorStop(1, 'rgba(26,34,19,0)');
        aCtx.fillStyle = grad;
        aCtx.beginPath();
        aCtx.arc(cx, cy, 22, 0, Math.PI * 2);
        aCtx.fill();
      } else if (hz === 'lava') {
        const fissure = new THREE.Mesh(lavaShardGeo, lavaShardMat);
        fissure.scale.set(1.8, 0.35, 0.7);
        fissure.position.set(gx, groundHeightAt(gx, gz) + 0.1, gz);
        fissure.rotation.y = seeded(gx + gz) * 3.14;
        flameFissures.push(fissure);
      }
    }
  }

  // Build GPU mask DataTexture (1024x1536): R = road mask, G = Blossom Plains meadow mask
  const maskW = Math.floor(texW / 2);
  const maskH = Math.floor(texH / 2);
  const maskBytes = new Uint8Array(maskW * maskH * 4);
  for (let py = 0; py < maskH; py++) {
    const srcRow = py * 2 * texW;
    const dstRow = py * maskW;
    const gyF = (py / (maskH - 1)) * (sampleH - 1);
    const gy0 = Math.min(sampleH - 1, Math.floor(gyF));
    const gy1 = Math.min(sampleH - 1, gy0 + 1);
    const ty = gyF - gy0;
    for (let px = 0; px < maskW; px++) {
      const rf = Math.min(1, Math.max(0, roadMask[srcRow + px * 2]));
      const val = Math.round(rf * 255);
      const gxF = (px / (maskW - 1)) * (sampleW - 1);
      const gx0 = Math.min(sampleW - 1, Math.floor(gxF));
      const gx1 = Math.min(sampleW - 1, gx0 + 1);
      const tx = gxF - gx0;
      const b00 = blossomGrid[gy0 * sampleW + gx0];
      const b10 = blossomGrid[gy0 * sampleW + gx1];
      const b01 = blossomGrid[gy1 * sampleW + gx0];
      const b11 = blossomGrid[gy1 * sampleW + gx1];
      const blossomMaskVal = Math.round(
        (b00 * (1 - tx) + b10 * tx) * (1 - ty) + (b01 * (1 - tx) + b11 * tx) * ty
      );
      const s00 = swampGrid[gy0 * sampleW + gx0];
      const s10 = swampGrid[gy0 * sampleW + gx1];
      const s01 = swampGrid[gy1 * sampleW + gx0];
      const s11 = swampGrid[gy1 * sampleW + gx1];
      const swampMaskVal = Math.round(
        (s00 * (1 - tx) + s10 * tx) * (1 - ty) + (s01 * (1 - tx) + s11 * tx) * ty
      );
      const d00 = beachGrid[gy0 * sampleW + gx0];
      const d10 = beachGrid[gy0 * sampleW + gx1];
      const d01 = beachGrid[gy1 * sampleW + gx0];
      const d11 = beachGrid[gy1 * sampleW + gx1];
      const beachMaskVal = Math.round(
        (d00 * (1 - tx) + d10 * tx) * (1 - ty) + (d01 * (1 - tx) + d11 * tx) * ty
      );
      const o = (dstRow + px) * 4;
      maskBytes[o] = val;
      maskBytes[o + 1] = blossomMaskVal;
      maskBytes[o + 2] = swampMaskVal;
      maskBytes[o + 3] = beachMaskVal;
    }
  }
  const roadMaskTex = new THREE.DataTexture(maskBytes, maskW, maskH, THREE.RGBAFormat);
  roadMaskTex.minFilter = THREE.LinearFilter;
  roadMaskTex.magFilter = THREE.LinearFilter;
  roadMaskTex.wrapS = THREE.ClampToEdgeWrapping;
  roadMaskTex.wrapT = THREE.ClampToEdgeWrapping;
  roadMaskTex.flipY = false;
  roadMaskTex.needsUpdate = true;

  const roadDetailTex = buildTileableRoadDetailTexture(maxAnisotropy);
  const meadowDetailTex = buildTileableMeadowDetailTexture(maxAnisotropy);
  const { albedoTex: swampAlbedoTex, dataTex: swampDataTex } = buildTileableSwampGroundTextures(maxAnisotropy);
  const { albedoTex: beachSandAlbedoTex, dataTex: beachSandDataTex } =
    buildTileableBeachSandTextures(maxAnisotropy);

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpHiCanvas);
  bumpTex.anisotropy = maxAnisotropy;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.anisotropy = maxAnisotropy;

  const emisTex = new THREE.CanvasTexture(emisCanvas);
  emisTex.colorSpace = THREE.SRGBColorSpace;

  const shoreSpanX = WORLD_HALF_X * 2 + 80;
  const shoreSpanZ = WORLD_HALF_Z * 2 + 80;
  const shoreTex = buildShoreDistanceTexture(shoreSpanX, shoreSpanZ);

  const geo = new THREE.PlaneGeometry(spanX, spanZ, 260, 400);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, sampleWorldGeo(x, z).elevation);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: albedoTex,
    emissive: 0xffffff,
    emissiveMap: emisTex,
    emissiveIntensity: 1.25,
  });

  ensureCloudShadowUniforms(maxAnisotropy);
  mat.customProgramCacheKey = () => 'terrain-world-cloud-swamp-beach-desert-v9-lambert';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRoadMaskTex = { value: roadMaskTex };
    shader.uniforms.uRoadDetailTex = { value: roadDetailTex };
    shader.uniforms.uMeadowDetailTex = { value: meadowDetailTex };
    shader.uniforms.uSwampAlbedoTex = { value: swampAlbedoTex };
    shader.uniforms.uSwampDataTex = { value: swampDataTex };
    shader.uniforms.uBeachSandAlbedoTex = { value: beachSandAlbedoTex };
    shader.uniforms.uBeachSandDataTex = { value: beachSandDataTex };
    shader.uniforms.uTerrainSpan = { value: new THREE.Vector2(spanX, spanZ) };
    shader.uniforms.uShoreTex = { value: shoreTex };
    shader.uniforms.uShoreSpan = { value: new THREE.Vector2(shoreSpanX, shoreSpanZ) };
    shader.uniforms.uCloudTex = cloudShadowUniforms.uCloudTex;
    shader.uniforms.uCloudTime = cloudShadowUniforms.uCloudTime;
    shader.uniforms.uCloudStrength = cloudShadowUniforms.uCloudStrength;

    shader.vertexShader =
      `varying vec2 vTerrainWorldXZ;\n` +
      CLOUD_SHADOW_VERT_DECL +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vec4 terrainWorldPos = modelMatrix * vec4(transformed, 1.0);
         vTerrainWorldXZ = terrainWorldPos.xz;
         vCloudWorldXZ = terrainWorldPos.xz;`
      );

    shader.fragmentShader =
      `uniform sampler2D uRoadMaskTex;\nuniform sampler2D uRoadDetailTex;\nuniform sampler2D uMeadowDetailTex;\nuniform sampler2D uSwampAlbedoTex;\nuniform sampler2D uSwampDataTex;\nuniform sampler2D uBeachSandAlbedoTex;\nuniform sampler2D uBeachSandDataTex;\nuniform vec2 uTerrainSpan;\nuniform sampler2D uShoreTex;\nuniform vec2 uShoreSpan;\nvarying vec2 vTerrainWorldXZ;\n` +
      CLOUD_SHADOW_FRAG_DECL +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec2 roadMaskUV = clamp((vTerrainWorldXZ + uTerrainSpan * 0.5) / uTerrainSpan, 0.0, 1.0);
           vec4 maskSample = texture2D(uRoadMaskTex, roadMaskUV);
           float roadMaskVal = maskSample.r;
           float blossomMaskVal = maskSample.g;
           float swampMaskVal = maskSample.b;
           float beachMaskVal = maskSample.a;

           vec2 terrainShoreUV = clamp((vTerrainWorldXZ + uShoreSpan * 0.5) / uShoreSpan, 0.0, 1.0);
           vec4 shoreSampleTex = texture2D(uShoreTex, terrainShoreUV);
           float shoreDepth = shoreSampleTex.g * 4.0 - 1.5;
           float elevAboveWater = -shoreDepth;
           float desertMaskVal = shoreSampleTex.b;

           float roadWeight = smoothstep(0.05, 0.34, roadMaskVal) * (1.0 - beachMaskVal * 0.88) * (1.0 - desertMaskVal * 0.86);
           vec3 roadDetail = texture2D(uRoadDetailTex, vTerrainWorldXZ * 0.19).rgb;
           vec3 roadMicro = texture2D(uRoadDetailTex, vTerrainWorldXZ * 0.53 + vec2(0.37, 0.71)).rgb;
           float detailLuma = mix(roadDetail.r * 2.0, roadMicro.r * 2.0, 0.24);
           float detailWarm = (roadDetail.g - 0.5) * 0.14;
           float rutShade = exp(-pow((roadMaskVal - 0.56) / 0.15, 2.0));
           vec3 roadTint = vec3(detailLuma + detailWarm, detailLuma + detailWarm * 0.45, detailLuma - detailWarm * 0.6);
           vec3 detailedRoad = diffuseColor.rgb * roadTint * (1.0 - rutShade * 0.16);
           diffuseColor.rgb = mix(diffuseColor.rgb, detailedRoad, roadWeight);

           float blossomWeight = blossomMaskVal * (1.0 - roadWeight) * smoothstep(0.14, 0.58, elevAboveWater);
           vec3 meadowMacro = texture2D(uMeadowDetailTex, vTerrainWorldXZ * 0.032 + vec2(0.13, 0.27)).rgb;
           vec3 meadowMid = texture2D(uMeadowDetailTex, vTerrainWorldXZ * 0.135 + vec2(0.41, 0.19)).rgb;
           vec2 meadowRotUV = vec2(
             vTerrainWorldXZ.x * 0.866 - vTerrainWorldXZ.y * 0.5,
             vTerrainWorldXZ.x * 0.5 + vTerrainWorldXZ.y * 0.866
           );
           vec3 meadowMicro = texture2D(uMeadowDetailTex, meadowRotUV * 0.34 + vec2(0.67, 0.31)).rgb;
           float turfFiber = mix(meadowMid.r, meadowMicro.r, 0.45);
           float turfMul = clamp(0.62 + turfFiber * 0.82, 0.72, 1.26);
           float sunCloud = clamp((meadowMacro.g * 0.60 + meadowMid.g * 0.40 - 0.5) * 1.9, -1.0, 1.0);
           vec3 meadowLit = diffuseColor.rgb * turfMul;
           vec3 meadowSunTint = meadowLit * vec3(1.18, 1.18, 0.84) + vec3(0.01, 0.02, 0.0);
           vec3 meadowShadowTint = meadowLit * vec3(0.76, 0.86, 0.76);
           meadowLit = mix(meadowLit, meadowSunTint, max(0.0, sunCloud) * 0.52);
           meadowLit = mix(meadowLit, meadowShadowTint, max(0.0, -sunCloud) * 0.26);
           diffuseColor.rgb = mix(diffuseColor.rgb, meadowLit, blossomWeight);

           // High-resolution Forest & Swamp mud + olive moss + root-vein top-down detail
           float swampWeight = swampMaskVal * (1.0 - roadWeight * 0.72) * smoothstep(0.04, 0.38, elevAboveWater);
           vec2 swampUV1 = vTerrainWorldXZ * 0.078;
           vec2 swampUV2 = vec2(
             vTerrainWorldXZ.x * 0.707 - vTerrainWorldXZ.y * 0.707,
             vTerrainWorldXZ.x * 0.707 + vTerrainWorldXZ.y * 0.707
           ) * 0.145 + vec2(0.37, 0.61);
           vec3 swampCol1 = texture2D(uSwampAlbedoTex, swampUV1).rgb;
           vec3 swampCol2 = texture2D(uSwampAlbedoTex, swampUV2).rgb;
           vec3 swampDat1 = texture2D(uSwampDataTex, swampUV1).rgb;
           vec3 swampDat2 = texture2D(uSwampDataTex, swampUV2).rgb;
           float swampRelief = mix(swampDat1.r, swampDat2.r, 0.38);
           float swampWet = clamp(swampDat1.g * 0.72 + swampDat2.g * 0.28, 0.0, 1.0);
           vec3 swampRich = mix(swampCol1, swampCol2, 0.32) * (0.76 + swampRelief * 0.52);
           diffuseColor.rgb = mix(diffuseColor.rgb, swampRich, swampWeight * 0.92);

           // High-resolution Praia Distante fine wind-rippled pale coastal sand (Slice 0 of padded sand atlas)
           float beachWeight = beachMaskVal * smoothstep(-0.35, 0.12, elevAboveWater);
           vec2 beachWarp = vec2(
             sin(vTerrainWorldXZ.y * 0.11 + vTerrainWorldXZ.x * 0.05) * 0.24,
             cos(vTerrainWorldXZ.x * 0.09 - vTerrainWorldXZ.y * 0.06) * 0.18
           );
           vec2 beachRaw1 = (vTerrainWorldXZ + beachWarp) * 0.115;
           vec2 beachRaw2 = (vTerrainWorldXZ * 0.33) + vec2(0.41, 0.29);
           vec2 beachUV1 = vec2(beachRaw1.x, (2.0 + fract(beachRaw1.y) * 508.0) / 1024.0);
           vec2 beachUV2 = vec2(beachRaw2.x, (2.0 + fract(beachRaw2.y) * 508.0) / 1024.0);
           vec3 beachCol1 = texture2D(uBeachSandAlbedoTex, beachUV1).rgb;
           vec3 beachCol2 = texture2D(uBeachSandAlbedoTex, beachUV2).rgb;
           vec3 beachDat1 = texture2D(uBeachSandDataTex, beachUV1).rgb;
           vec3 beachDat2 = texture2D(uBeachSandDataTex, beachUV2).rgb;
           float beachRippleShade = 0.85 + (beachDat1.b - 0.5) * 0.34 + (beachDat2.g - 0.5) * 0.12;
           // Soft subtle trail brightening/compaction where beach path runs without dark muddy soil
           float beachTrailCompaction = 1.0 - smoothstep(0.15, 0.65, roadMaskVal) * 0.065;
           vec3 beachRippled = mix(beachCol1, beachCol2, 0.24) * beachRippleShade * beachTrailCompaction;
           diffuseColor.rgb = mix(diffuseColor.rgb, beachRippled, beachWeight * 0.96);

           // High-resolution Southeast Desert warm beige-gold sand with anti-tiling dual-scale wind ripples (Slice 1)
           float desertWeight = desertMaskVal * smoothstep(-0.28, 0.16, elevAboveWater);
           vec2 desertWarp = vec2(
             sin(vTerrainWorldXZ.y * 0.075 + vTerrainWorldXZ.x * 0.042) * 0.36,
             cos(vTerrainWorldXZ.x * 0.068 - vTerrainWorldXZ.y * 0.048) * 0.28
           );
           vec2 desertRaw1 = (vTerrainWorldXZ + desertWarp) * 0.105;
           vec2 desertRotUV = vec2(
             vTerrainWorldXZ.x * 0.866 + vTerrainWorldXZ.y * 0.5,
             -vTerrainWorldXZ.x * 0.5 + vTerrainWorldXZ.y * 0.866
           );
           vec2 desertRaw2 = desertRotUV * 0.29 + vec2(0.53, 0.19);
           vec2 desertUV1 = vec2(desertRaw1.x, (514.0 + fract(desertRaw1.y) * 508.0) / 1024.0);
           vec2 desertUV2 = vec2(desertRaw2.x, (514.0 + fract(desertRaw2.y) * 508.0) / 1024.0);
           vec3 desertCol1 = texture2D(uBeachSandAlbedoTex, desertUV1).rgb;
           vec3 desertCol2 = texture2D(uBeachSandAlbedoTex, desertUV2).rgb;
           vec3 desertDat1 = texture2D(uBeachSandDataTex, desertUV1).rgb;
           vec3 desertDat2 = texture2D(uBeachSandDataTex, desertUV2).rgb;
           float desertMacroWave = 0.96 + 0.065 * sin(vTerrainWorldXZ.x * 0.048 + vTerrainWorldXZ.y * 0.038 + cos(vTerrainWorldXZ.y * 0.031));
           float desertRippleShade = 0.90 + (desertDat1.b - 0.5) * 0.24 + (desertDat2.g - 0.5) * 0.10;
           float desertTrailCompaction = 1.0 - smoothstep(0.18, 0.72, roadMaskVal) * 0.075;
           vec3 desertRippled = mix(desertCol1, desertCol2, 0.30) * desertRippleShade * desertMacroWave * desertTrailCompaction;
           diffuseColor.rgb = mix(diffuseColor.rgb, desertRippled, desertWeight * 0.97);

           float shoreBand = (1.0 - smoothstep(0.08, 0.68, elevAboveWater)) * smoothstep(-0.78, -0.05, elevAboveWater);
           float wetSand = (1.0 - smoothstep(-0.02, 0.36, elevAboveWater)) * smoothstep(-0.75, -0.04, elevAboveWater);
           float notSnow = smoothstep(0.90, 0.72, diffuseColor.b);
           float sandGrain = mix(1.0, 0.84 + roadMicro.r * 0.32, shoreBand * (1.0 - roadWeight) * (1.0 - max(beachWeight, desertWeight) * 0.85) * notSnow * 0.65);
           diffuseColor.rgb *= sandGrain;
           diffuseColor.rgb *= mix(1.0, 0.78, wetSand * mix(0.35, 0.82, max(notSnow, max(beachWeight, desertWeight))));

           ${buildCloudShadowFragmentSnippet(1.0)}`
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>\n${CLOUD_SHADOW_LIGHTS_SNIPPET_LAMBERT}`
        );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;

  return { mesh, animatedBubbles, flameFissures, shoreTex };
}

function buildShoreDistanceTexture(spanX: number, spanZ: number): THREE.DataTexture {
  const texW = 760;
  const texH = 1160;
  const maxDistM = 18.0;
  const cellX = spanX / (texW - 1);
  const cellZ = spanZ / (texH - 1);
  const stepOrtho = (cellX + cellZ) * 0.5;
  const stepDiag = Math.hypot(cellX, cellZ);

  const dist = new Float32Array(texW * texH);
  const depthArr = new Float32Array(texW * texH);
  const desertArr = new Uint8Array(texW * texH);
  for (let py = 0; py < texH; py++) {
    const wz = (py / (texH - 1)) * spanZ - spanZ * 0.5;
    for (let px = 0; px < texW; px++) {
      const wx = (px / (texW - 1)) * spanX - spanX * 0.5;
      const geo = sampleWorldGeo(wx, wz);
      const elev = geo.elevation;
      const i = py * texW + px;
      dist[i] = elev >= -0.58 ? 0 : 999;
      depthArr[i] = -0.58 - elev;
      desertArr[i] = geo.region === 'desert_ruins' && geo.landValue > 0.35 ? 255 : 0;
    }
  }

  // Forward Chamfer pass
  for (let py = 0; py < texH; py++) {
    const row = py * texW;
    for (let px = 0; px < texW; px++) {
      let d = dist[row + px];
      if (d === 0) continue;
      if (px > 0) d = Math.min(d, dist[row + px - 1] + stepOrtho);
      if (py > 0) {
        const up = row - texW;
        d = Math.min(d, dist[up + px] + stepOrtho);
        if (px > 0) d = Math.min(d, dist[up + px - 1] + stepDiag);
        if (px < texW - 1) d = Math.min(d, dist[up + px + 1] + stepDiag);
      }
      dist[row + px] = d;
    }
  }

  // Backward Chamfer pass
  for (let py = texH - 1; py >= 0; py--) {
    const row = py * texW;
    for (let px = texW - 1; px >= 0; px--) {
      let d = dist[row + px];
      if (d === 0) continue;
      if (px < texW - 1) d = Math.min(d, dist[row + px + 1] + stepOrtho);
      if (py < texH - 1) {
        const dn = row + texW;
        d = Math.min(d, dist[dn + px] + stepOrtho);
        if (px > 0) d = Math.min(d, dist[dn + px - 1] + stepDiag);
        if (px < texW - 1) d = Math.min(d, dist[dn + px + 1] + stepDiag);
      }
      dist[row + px] = d;
    }
  }

  const bytes = new Uint8Array(texW * texH * 4);
  for (let i = 0; i < texW * texH; i++) {
    const normDist = Math.max(0, Math.min(1, dist[i] / maxDistM));
    const normDepth = Math.max(0, Math.min(1, (depthArr[i] + 1.5) / 4.0));
    const distByte = Math.round(normDist * 255);
    const depthByte = Math.round(normDepth * 255);
    const o = i * 4;
    bytes[o] = distByte;
    bytes[o + 1] = depthByte;
    bytes[o + 2] = desertArr[i];
    bytes[o + 3] = 255;
  }

  const tex = new THREE.DataTexture(bytes, texW, texH, THREE.RGBAFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the surrounding Ocean plane with animated beach shoreline foam + sculpted 3D bridges
 * across every strait & island crossing.
 */
export function buildOceanAndBridges(
  scene: THREE.Scene,
  sharedShoreTex?: THREE.DataTexture
): {
  waterMesh: THREE.Mesh;
  bridgeFlames: THREE.Mesh[];
  updateWater: (elapsed: number) => void;
} {
  const shoreSpanX = WORLD_HALF_X * 2 + 80;
  const shoreSpanZ = WORLD_HALF_Z * 2 + 80;
  const shoreTex = sharedShoreTex ?? buildShoreDistanceTexture(shoreSpanX, shoreSpanZ);
  const waterTimeUniform = { value: 0 };

  const waterGeo = new THREE.PlaneGeometry(WORLD_HALF_X * 3.2, WORLD_HALF_Z * 2.8, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshLambertMaterial({
    color: 0x0d4f63,
    transparent: true,
    opacity: 0.9,
  });

  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uShoreTex = { value: shoreTex };
    shader.uniforms.uWaterTime = waterTimeUniform;
    shader.uniforms.uShoreSpan = { value: new THREE.Vector2(shoreSpanX, shoreSpanZ) };

    shader.vertexShader =
      `varying vec2 vWaterWorldXZ;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vec4 waterWorldPos = modelMatrix * vec4(transformed, 1.0);
         vWaterWorldXZ = waterWorldPos.xz;`
      );

    shader.fragmentShader =
      `uniform sampler2D uShoreTex;\nuniform float uWaterTime;\nuniform vec2 uShoreSpan;\nvarying vec2 vWaterWorldXZ;\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec2 shoreUV = (vWaterWorldXZ + uShoreSpan * 0.5) / uShoreSpan;
           float inBounds = step(0.0, shoreUV.x) * step(shoreUV.x, 1.0) * step(0.0, shoreUV.y) * step(shoreUV.y, 1.0);
           vec4 shoreSample = texture2D(uShoreTex, clamp(shoreUV, 0.0, 1.0));
           float shoreNorm = mix(1.0, shoreSample.r, inBounds);
           float shoreM = shoreNorm * 18.0;

           float w1 = sin(vWaterWorldXZ.x * 0.52 + vWaterWorldXZ.y * 0.41 + uWaterTime * 0.65);
           float w2 = cos(vWaterWorldXZ.x * 1.32 - vWaterWorldXZ.y * 1.18 - uWaterTime * 0.92);
           float w3 = sin(vWaterWorldXZ.x * 2.85 + vWaterWorldXZ.y * 2.55 + uWaterTime * 1.45);
           float organic = w1 * 0.55 + w2 * 0.30 + w3 * 0.15;

           float rawDepth = mix(2.5, shoreSample.g * 4.0 - 1.5, inBounds);
           float effDepth = rawDepth + 0.055 * sin(vWaterWorldXZ.x * 0.85 + vWaterWorldXZ.y * 0.72 + uWaterTime * 1.45) + 0.03 * organic;
           float edgeAlpha = smoothstep(-0.02, 0.28, effDepth);

           // Shallow turquoise water gradient near beaches
           float shallowT = 1.0 - smoothstep(0.5, 13.5, shoreM + organic * 0.65);
           vec3 shallowCol = vec3(0.09, 0.54, 0.61);
           diffuseColor.rgb = mix(diffuseColor.rgb, shallowCol, shallowT * 0.82);

           // Rolling rhythmic beach surf bands moving toward shore
           float wavePhase = shoreM * 1.48 + uWaterTime * 2.35 + organic * 1.15;
           float waveBand = smoothstep(0.56, 0.97, sin(wavePhase));
           float waveEnvelope = (1.0 - smoothstep(1.1, 8.6, shoreM)) * smoothstep(0.25, 1.15, shoreM);
           float waveFoam = waveBand * waveEnvelope * smoothstep(0.06, 0.24, effDepth);

           // Frothy seafoam lace pattern
           float frothNoise = smoothstep(-0.32, 0.55, sin(vWaterWorldXZ.x * 3.3 + organic * 2.1) * cos(vWaterWorldXZ.y * 3.1 - uWaterTime * 1.1));

           // Soft feathered surf hugging shallow water without creating a hard wall at depth = 0
           float tideSurge = 1.25 + 0.48 * sin(uWaterTime * 1.65 + organic * 0.85);
           float edgeFoam = (1.0 - smoothstep(0.32, tideSurge + 0.95, shoreM + organic * 0.32)) * smoothstep(0.02, 0.18, effDepth);
           edgeFoam *= mix(0.55, 1.0, frothNoise);

           float beachFoam = clamp(edgeFoam * 0.82 + waveFoam * mix(0.45, 0.92, frothNoise) * 0.84, 0.0, 1.0);
           vec3 foamCol = vec3(0.95, 0.99, 1.0);
           diffuseColor.rgb = mix(diffuseColor.rgb, foamCol, beachFoam);
           diffuseColor.a = mix(mix(0.92, 0.62, shallowT), 0.92, beachFoam * 0.78) * edgeAlpha;

           // Deep Dark Fantasy petrol-blue coastal water & subdued froth inside Porto da Península Sul
           vec2 hDelta = (vWaterWorldXZ - vec2(-4.0, 314.0)) / vec2(52.0, 30.0);
           float harborMask = 1.0 - smoothstep(0.55, 1.15, length(hDelta) + organic * 0.06);
           vec3 harborDeepCol = vec3(0.015, 0.052, 0.072);
           vec3 harborShallowCol = vec3(0.028, 0.088, 0.106);
           vec3 harborTarget = mix(harborDeepCol, harborShallowCol, shallowT * 0.65);
           vec3 harborFoamCol = vec3(0.52, 0.62, 0.66);
           harborTarget = mix(harborTarget, harborFoamCol, beachFoam * 0.34);
           diffuseColor.rgb = mix(diffuseColor.rgb, harborTarget, harborMask * 0.94);
           diffuseColor.a = mix(diffuseColor.a, max(0.86, diffuseColor.a) * edgeAlpha, harborMask * 0.85);`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           totalEmissiveRadiance += vec3(0.24, 0.28, 0.32) * beachFoam;`
        );
  };

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.58;
  waterMesh.receiveShadow = true;
  scene.add(waterMesh);

  const bridgeFlames: THREE.Mesh[] = [];
  const woodMat = attachWorldCloudShadow(new THREE.MeshLambertMaterial({ color: 0x6b4423 }), 0.9);
  const stoneMat = attachWorldCloudShadow(new THREE.MeshLambertMaterial({ color: 0x64605c }), 0.9);
  const obsMat = attachWorldCloudShadow(
    new THREE.MeshLambertMaterial({ color: 0x1e1b29 }),
    0.72
  );

  for (const br of BRIDGES) {
    const dx = br.x2 - br.x1;
    const dz = br.z2 - br.z1;
    const spanLen = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const mx = (br.x1 + br.x2) / 2;
    const mz = (br.z1 + br.z2) / 2;

    const bg = new THREE.Group();
    bg.position.set(mx, 0, mz);
    bg.rotation.y = angle;

    const mat = br.style === 'obsidian' ? obsMat : br.style === 'wood' ? woodMat : stoneMat;
    const segments = Math.max(8, Math.round(spanLen / 4.5));
    const segLen = spanLen / segments;

    for (let s = 0; s < segments; s++) {
      const t0 = s / segments;
      const t1 = (s + 1) / segments;
      const y0 = getBridgeDeckY(t0);
      const y1 = getBridgeDeckY(t1);
      const yMid = (y0 + y1) * 0.5;
      const zMid = ((t0 + t1) * 0.5 - 0.5) * spanLen;
      const pitch = -Math.atan2(y1 - y0, segLen);
      const hypLen = Math.hypot(segLen, y1 - y0) + 0.14;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(br.width, 0.44, hypLen), mat);
      slab.position.set(0, yMid - 0.22, zMid);
      slab.rotation.x = pitch;
      slab.receiveShadow = true;
      slab.castShadow = true;
      bg.add(slab);

      // Continuous pitched side rails
      [-br.width * 0.47, br.width * 0.47].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, hypLen), mat);
        rail.position.set(rx, yMid + 0.36, zMid);
        rail.rotation.x = pitch;
        rail.castShadow = true;
        bg.add(rail);
      });

      // Support piers descending cleanly into the sea bed
      if (s % 2 === 1 && t0 > 0.12 && t1 < 0.88) {
        [-br.width * 0.42, br.width * 0.42].forEach((rx) => {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 4.0, 6), mat);
          pier.position.set(rx, yMid - 2.15, zMid);
          bg.add(pier);
        });
      }
    }

    // Sloped shore abutment ramps at both ends connecting deck cleanly into coastal ground
    const rampLen = 4.2;
    const endY = getBridgeDeckY(0);
    const groundEndY = 0.12;
    const rampPitch = Math.atan2(endY - groundEndY, rampLen);
    const rampHyp = Math.hypot(rampLen, endY - groundEndY);
    [-1, 1].forEach((dir) => {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(br.width, 0.44, rampHyp), mat);
      ramp.position.set(0, (endY + groundEndY) * 0.5 - 0.22, dir * (spanLen * 0.5 + rampLen * 0.48));
      ramp.rotation.x = dir * rampPitch;
      ramp.receiveShadow = true;
      bg.add(ramp);
    });

    // Twin glowing entrance braziers seated at the exact shoreline thresholds
    const flameColor = br.style === 'obsidian' ? 0x38bdf8 : br.style === 'wood' ? 0xfbbf24 : 0xf97316;
    const flameMat = new THREE.MeshLambertMaterial({
      color: flameColor,
      emissive: flameColor,
      emissiveIntensity: 2.2,
    });
    [-spanLen * 0.48, spanLen * 0.48].forEach((ez) => {
      [-br.width * 0.47, br.width * 0.47].forEach((ex) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.4, 6), mat);
        post.position.set(ex, endY + 0.65, ez);
        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), flameMat);
        flame.position.set(ex, endY + 1.5, ez);
        bridgeFlames.push(flame);
        bg.add(post, flame);
      });
    });

    scene.add(bg);
  }

  return {
    waterMesh,
    bridgeFlames,
    updateWater: (elapsed: number) => {
      waterTimeUniform.value = elapsed;
    },
  };
}

function applyVertexAOColors(
  geo: THREE.BufferGeometry,
  colorFn: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => [number, number, number]
): void {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const [cr, cg, cb] = colorFn(
      pos.getX(i),
      pos.getY(i),
      pos.getZ(i),
      norm.getX(i),
      norm.getY(i),
      norm.getZ(i)
    );
    cols[i * 3] = cr;
    cols[i * 3 + 1] = cg;
    cols[i * 3 + 2] = cb;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
}

const _segUp = new THREE.Vector3(0, 1, 0);
const _segDir = new THREE.Vector3();
const _segQuat = new THREE.Quaternion();
const _segMat4 = new THREE.Matrix4();

function addTreeSegment(
  parts: THREE.BufferGeometry[],
  p0: [number, number, number],
  p1: [number, number, number],
  r0: number,
  r1: number,
  radialSegs: number,
  pad = 0.03
): void {
  _segDir.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const len = _segDir.length();
  if (len < 0.001) return;
  _segDir.divideScalar(len);
  _segQuat.setFromUnitVectors(_segUp, _segDir);
  const seg = new THREE.CylinderGeometry(r1, r0, len + pad, radialSegs);
  _segMat4.makeRotationFromQuaternion(_segQuat);
  _segMat4.setPosition(
    (p0[0] + p1[0]) * 0.5,
    (p0[1] + p1[1]) * 0.5,
    (p0[2] + p1[2]) * 0.5
  );
  seg.applyMatrix4(_segMat4);
  parts.push(seg);
}

export function applyFoliageWindSwayShader(
  mat: THREE.MeshStandardMaterial | THREE.MeshLambertMaterial,
  windUniform: { value: number },
  amplitude: number,
  normH: number,
  leafStipple = false
): void {
  const isLam = (mat as THREE.MeshLambertMaterial).isMeshLambertMaterial === true;
  mat.customProgramCacheKey = () => `wind-sway-cloud-${leafStipple ? 'leaf' : 'plain'}-v4-${isLam ? 'L' : 'P'}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniform;
    shader.uniforms.uCloudTex = cloudShadowUniforms.uCloudTex;
    shader.uniforms.uCloudTime = cloudShadowUniforms.uCloudTime;
    shader.uniforms.uCloudStrength = cloudShadowUniforms.uCloudStrength;
    shader.vertexShader =
      `uniform float uWindTime;\n` +
      CLOUD_SHADOW_VERT_DECL +
      (leafStipple ? `varying vec3 vFoliageLocalPos;\n` : '') +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           ${leafStipple ? 'vFoliageLocalPos = position;' : ''}
           #ifdef USE_INSTANCING
             float windPhase = instanceMatrix[3].x * 0.28 + instanceMatrix[3].z * 0.22;
           #else
             float windPhase = 0.0;
           #endif
           float hNorm = clamp(position.y / ${normH.toFixed(2)}, 0.0, 1.35);
           float gust = sin(uWindTime * 2.35 + windPhase) + 0.42 * sin(uWindTime * 4.15 + windPhase * 1.85);
           float sway = gust * ${amplitude.toFixed(3)} * hNorm * hNorm;
           transformed.x += sway;
           transformed.z += sway * 0.55;`
        )
        .replace('#include <project_vertex>', `#include <project_vertex>\n${CLOUD_SHADOW_VERT_PROJ}`);
    shader.fragmentShader =
      CLOUD_SHADOW_FRAG_DECL +
      (leafStipple ? `varying vec3 vFoliageLocalPos;\n` : '') +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           ${
             leafStipple
               ? `float leafA = sin(vFoliageLocalPos.x * 16.0 + cos(vFoliageLocalPos.z * 14.0) * 1.4);
                  float leafB = cos(vFoliageLocalPos.y * 18.0 - sin(vFoliageLocalPos.x * 15.0) * 1.3);
                  float leafTex = leafA * leafB;
                  diffuseColor.rgb *= (0.93 + leafTex * 0.11);`
               : ''
           }
           ${buildCloudShadowFragmentSnippet(0.95)}`
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>\n${(mat as THREE.MeshLambertMaterial).isMeshLambertMaterial ? CLOUD_SHADOW_LIGHTS_SNIPPET_LAMBERT : CLOUD_SHADOW_LIGHTS_SNIPPET}`
        );
  };
}

export interface BroadleafTreeAssets {
  trunkGeo: THREE.BufferGeometry;
  canopyGeo: THREE.BufferGeometry;
  barkTex: THREE.CanvasTexture;
  trunkMat: THREE.MeshLambertMaterial;
  canopyMat: THREE.MeshLambertMaterial;
  windUniform: { value: number };
}

/**
 * Creates the sculpted Flower-Plains-grade organic broadleaf tree assets:
 * curved multi-segment trunk + 5 flared buttress roots + 4 forked limbs/twigs + tileable bark texture
 * + 18-cluster ruffled canopy with 3D vertex AO, procedural leaf stipple, cloud shadows & living wind sway.
 */
export function createBroadleafTreeAssets(
  maxAnisotropy = 4,
  sharedWindUniform?: { value: number }
): BroadleafTreeAssets {
  // 1. Sculpted Organic Broadleaf Trunk + Seamless Flared Buttress Roots + Forked Branches & Twigs
  const trunkParts: THREE.BufferGeometry[] = [];
  const trunkSpine: Array<[number, number, number, number]> = [
    [0.0, -0.08, 0.0, 0.42],
    [0.03, 0.55, -0.02, 0.27],
    [-0.04, 1.24, 0.04, 0.21],
    [0.02, 1.92, -0.01, 0.16],
    [0.0, 2.45, 0.0, 0.11],
  ];
  for (let s = 0; s < trunkSpine.length - 1; s++) {
    const [x0, y0, z0, r0] = trunkSpine[s];
    const [x1, y1, z1, r1] = trunkSpine[s + 1];
    addTreeSegment(trunkParts, [x0, y0, z0], [x1, y1, z1], r0, r1, 8, 0.06);
  }
  // 5 seamless 2-segment flared buttress roots gripping directly into the soil
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + (r % 2) * 0.24;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const knee: [number, number, number] = [ca * 0.42, 0.16, sa * 0.42];
    const tip: [number, number, number] = [ca * 0.78, -0.06, sa * 0.78];
    addTreeSegment(trunkParts, [ca * 0.12, 0.48, sa * 0.12], knee, 0.15, 0.085, 6, 0.04);
    addTreeSegment(trunkParts, knee, tip, 0.085, 0.03, 5, 0.04);
  }
  // 4 asymmetric primary limbs + forked secondary twigs anchored directly inside trunk spine
  const limbTargets: Array<[[number, number, number], [number, number, number], [number, number, number]]> = [
    [[0.0, 1.82, 0.0], [-0.74, 2.48, 0.34], [-1.04, 2.74, 0.54]],
    [[0.0, 1.92, 0.0], [0.72, 2.58, -0.28], [1.02, 2.86, -0.44]],
    [[0.0, 2.02, 0.0], [0.24, 2.66, 0.72], [0.42, 2.94, 0.96]],
    [[0.0, 2.12, 0.0], [-0.28, 2.72, -0.68], [-0.46, 2.98, -0.92]],
  ];
  for (const [base, mid, tip] of limbTargets) {
    addTreeSegment(trunkParts, base, mid, 0.12, 0.065, 6, 0.04);
    addTreeSegment(trunkParts, mid, tip, 0.062, 0.028, 5, 0.03);
  }
  const trunkGeo = mergeGeometries(trunkParts)!;
  for (const p of trunkParts) p.dispose();
  trunkGeo.computeVertexNormals();
  applyVertexAOColors(trunkGeo, (_x, y) => {
    const rootShade = Math.min(1, Math.max(0.58, 0.62 + (y / 1.45) * 0.38));
    return [rootShade * 0.95, rootShade, rootShade * 0.92];
  });

  // 2. Sculpted Multi-Cluster Organic Broadleaf / Blossom Canopy (18 ruffled clusters + deep 3D AO)
  const canopyParts: THREE.BufferGeometry[] = [];
  const canopyClusters: Array<[number, number, number, number, number, number, number]> = [
    [0.0, 3.05, 0.0, 1.05, 1.15, 0.78, 1.12],
    [-0.86, 2.68, 0.42, 0.8, 1.1, 0.72, 1.04],
    [0.84, 2.74, -0.36, 0.84, 1.08, 0.74, 1.08],
    [0.26, 2.64, 0.84, 0.78, 1.12, 0.72, 1.02],
    [-0.3, 2.72, -0.82, 0.76, 1.06, 0.74, 1.05],
    [-1.04, 2.46, -0.26, 0.64, 1.05, 0.68, 0.98],
    [1.0, 2.48, 0.34, 0.66, 1.08, 0.68, 1.0],
    [-0.5, 3.3, 0.46, 0.74, 1.05, 0.78, 1.04],
    [0.54, 3.34, -0.4, 0.72, 1.04, 0.76, 1.02],
    [0.14, 3.44, 0.5, 0.66, 1.02, 0.75, 1.02],
    [-0.18, 3.4, -0.46, 0.64, 1.02, 0.74, 1.0],
    [0.04, 3.84, 0.06, 0.7, 1.06, 0.82, 1.05],
    [-0.6, 3.02, -0.44, 0.64, 1.08, 0.72, 1.0],
    [0.58, 3.04, 0.5, 0.66, 1.05, 0.74, 1.02],
    [-0.78, 2.9, 0.02, 0.6, 1.06, 0.72, 0.96],
    [0.8, 2.92, -0.04, 0.62, 1.04, 0.7, 0.98],
    [0.36, 3.62, 0.14, 0.54, 1.0, 0.78, 0.98],
    [-0.34, 3.6, -0.16, 0.52, 1.02, 0.76, 0.96],
  ];
  for (let c = 0; c < canopyClusters.length; c++) {
    const [cx, cy, cz, rad, sx, sy, sz] = canopyClusters[c];
    const lobe = new THREE.IcosahedronGeometry(rad, 1);
    const lPos = lobe.attributes.position;
    for (let v = 0; v < lPos.count; v++) {
      const vx = lPos.getX(v);
      const vy = lPos.getY(v);
      const vz = lPos.getZ(v);
      const bump = 1 + 0.18 * Math.sin(vx * 4.5 + c * 1.9) * Math.cos(vy * 4.1 - vz * 4.3);
      lPos.setXYZ(v, vx * sx * bump, vy * sy * bump, vz * sz * bump);
    }
    lobe.translate(cx, cy, cz);
    canopyParts.push(lobe);
  }
  const canopyGeo = mergeGeometries(canopyParts)!;
  for (const p of canopyParts) p.dispose();
  canopyGeo.computeVertexNormals();
  applyVertexAOColors(canopyGeo, (x, y, z, _nx, ny) => {
    const hT = Math.max(0, Math.min(1, (y - 2.05) / 2.2));
    const rDist = Math.min(1, Math.hypot(x, z) / 1.55);
    const sunFace = Math.max(0, Math.min(1, ny * 0.5 + 0.5));
    const shade = 0.44 + hT * 0.34 + sunFace * 0.26 + rDist * 0.14;
    return [shade * 1.02, shade * 1.04, shade * 0.96];
  });

  ensureCloudShadowUniforms(maxAnisotropy);
  const windUniform = sharedWindUniform ?? { value: 0 };
  const barkTex = buildTileableBarkTexture(maxAnisotropy);
  const trunkMat = attachWorldCloudShadow(
    new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: barkTex,
      vertexColors: true,
    }),
    0.85,
    maxAnisotropy
  );
  const canopyMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true,
  });
  applyFoliageWindSwayShader(canopyMat, windUniform, 0.055, 3.6, true);

  return {
    trunkGeo,
    canopyGeo,
    barkTex,
    trunkMat,
    canopyMat,
    windUniform,
  };
}

/**
 * Builds dense InstancedMesh foliage, pink blossom trees, snowy pines, obsidian spires,
 * wind-swaying grass tufts, flowers, rocks, mushrooms & tombstones across the gigantic continent.
 */
export function buildInstancedNatureProps(
  scene: THREE.Scene,
  maxAnisotropy = 4,
  layoutOverride?: WorldLayoutData
): {
  updateWind: (elapsed: number) => void;
} {
  ensureCloudShadowUniforms(maxAnisotropy);
  const windUniform = { value: 0 };
  const applyWindSwayShader = (
    mat: THREE.MeshStandardMaterial | THREE.MeshLambertMaterial,
    amplitude: number,
    normH: number,
    leafStipple = false
  ) => applyFoliageWindSwayShader(mat, windUniform, amplitude, normH, leafStipple);

  const { trunkGeo, canopyGeo, trunkMat, canopyMat } = createBroadleafTreeAssets(
    maxAnisotropy,
    windUniform
  );
  const addSegment = addTreeSegment;

  // 3. Dedicated Conifer Trunk + 5-Tier Jagged Snow-Dusted Frost Pine Canopy
  const pineTrunkParts: THREE.BufferGeometry[] = [];
  addSegment(pineTrunkParts, [0, -0.08, 0], [0, 4.15, 0], 0.36, 0.06, 7, 0.04);
  for (let r = 0; r < 5; r++) {
    const a = (r / 5) * Math.PI * 2 + 0.25;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    addSegment(pineTrunkParts, [ca * 0.1, 0.36, sa * 0.1], [ca * 0.58, -0.05, sa * 0.58], 0.12, 0.035, 5, 0.03);
  }
  const pineTrunkGeo = mergeGeometries(pineTrunkParts)!;
  pineTrunkGeo.computeVertexNormals();
  applyVertexAOColors(pineTrunkGeo, (_x, y) => {
    const s = Math.min(1, Math.max(0.62, 0.65 + (y / 1.5) * 0.35));
    return [s, s, s];
  });

  const pineParts: THREE.BufferGeometry[] = [];
  const pineTiers = 5;
  for (let t = 0; t < pineTiers; t++) {
    const radius = 1.48 - t * 0.24;
    const height = 1.32 - t * 0.12;
    const yCenter = 1.65 + t * 0.74;
    const cone = new THREE.ConeGeometry(radius, height, 10, 2);
    const cPos = cone.attributes.position;
    for (let v = 0; v < cPos.count; v++) {
      const vx = cPos.getX(v);
      const vy = cPos.getY(v);
      const vz = cPos.getZ(v);
      const horiz = Math.hypot(vx, vz);
      if (horiz > 0.12) {
        const ang = Math.atan2(vz, vx);
        const jag = Math.sin(ang * 5 + t * 1.4) * 0.17 + Math.cos(ang * 3 - t) * 0.09;
        const skirtDroop = vy < -height * 0.16 ? -0.14 - Math.abs(jag) * 0.38 : 0;
        const scaleR = 1 + jag;
        cPos.setXYZ(v, vx * scaleR, vy + skirtDroop, vz * scaleR);
      }
    }
    cone.rotateY(t * 0.42);
    cone.translate(0, yCenter, 0);
    // Tag vertex height within this cone tier via UV.y so AO coloring snow-caps ONLY the upper frond ridges!
    const uvAttr = cone.attributes.uv;
    for (let v = 0; v < cPos.count; v++) {
      const localTop = Math.max(0, Math.min(1, (cPos.getY(v) - (yCenter - height * 0.5)) / height));
      uvAttr.setY(v, localTop);
    }
    pineParts.push(cone);
  }
  const pineGeo = mergeGeometries(pineParts)!;
  pineGeo.computeVertexNormals();
  {
    const pPos = pineGeo.attributes.position;
    const pNorm = pineGeo.attributes.normal;
    const pUv = pineGeo.attributes.uv;
    const cols = new Float32Array(pPos.count * 3);
    for (let i = 0; i < pPos.count; i++) {
      const tierTop = pUv.getY(i);
      const ny = pNorm.getY(i);
      const snowCap =
        Math.max(0, Math.min(1, (tierTop - 0.34) / 0.42)) *
        Math.max(0, Math.min(1, (ny + 0.15) / 0.65));
      const skirtAO = 0.42 + tierTop * 0.32;
      cols[i * 3] = skirtAO * 0.72 * (1 - snowCap) + 1.55 * snowCap;
      cols[i * 3 + 1] = skirtAO * 0.96 * (1 - snowCap) + 1.62 * snowCap;
      cols[i * 3 + 2] = skirtAO * 0.92 * (1 - snowCap) + 1.72 * snowCap;
    }
    pineGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  }

  // 4. Knee-Height Curved Multi-Blade Grass Cluster (10 fuller blades spanning ~1.15m cluster)
  const grassParts: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 10; b++) {
    const angle = (b / 10) * Math.PI * 2 + (b % 3) * 0.22;
    const radial = 0.08 + ((b * 7) % 5) * 0.11;
    const bladeH = 0.62 + (b % 4) * 0.065; // ~0.62-0.82m raw; scaled 0.94-1.36 reaches knee (0.36m) & lower thigh cleanly
    const blade = new THREE.ConeGeometry(0.086, bladeH, 3);
    blade.translate(0, bladeH * 0.5, 0);
    blade.rotateZ(0.14 + (b % 3) * 0.11);
    blade.rotateY(angle);
    blade.translate(Math.cos(angle) * radial, 0, Math.sin(angle) * radial);
    grassParts.push(blade);
  }
  const grassGeo = mergeGeometries(grassParts);

  const pineMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true,
  });
  applyWindSwayShader(pineMat, 0.045, 4.4, true);

  const grassMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  applyWindSwayShader(grassMat, 0.15, 0.62);

  const layout = layoutOverride ?? getContinentWorldLayout();
  const treePositions = layout.trees;
  const pinePositions = layout.pines;
  const grassPositions = layout.grass;
  const flowerPositions = layout.flowers;
  const rockPositions = layout.rocks;
  const mushroomPositions = layout.mushrooms;
  const tombPositions = layout.tombs;
  const pebblePositions = layout.pebbles;
  const leafPilePositions = layout.leafPiles;
  const reedPositions = layout.shoreReeds;

  // Instantiate Broadleaf + Blossom + Volcanic Trees
  if (treePositions.length > 0) {
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
    trunkInst.castShadow = canopyInst.castShadow = true;
    trunkInst.receiveShadow = canopyInst.receiveShadow = true;
    trunkInst.frustumCulled = canopyInst.frustumCulled = false;

    treePositions.forEach((t, idx) => {
      const y = groundHeightAt(t.x, t.z);
      _dummy.position.set(t.x, y, t.z);
      _dummy.rotation.set(0, t.rot, 0);
      _dummy.scale.setScalar(t.scale);
      _dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, _dummy.matrix);

      if (t.region === 'swamp_forest') {
        // Rendered by dedicated monumental Giant Mangrove Swamp Trees in swampForest.ts
        _dummy.scale.setScalar(0.0001);
        _dummy.updateMatrix();
        trunkInst.setMatrixAt(idx, _dummy.matrix);
        canopyInst.setMatrixAt(idx, _dummy.matrix);
      } else if (t.region === 'volcanic' || t.region === 'abyss_island') {
        _dummy.scale.setScalar(0.01);
        _dummy.updateMatrix();
        canopyInst.setMatrixAt(idx, _dummy.matrix);
        trunkInst.setColorAt(idx, _color.setHex(t.region === 'abyss_island' ? 0x1a1524 : 0x241917));
      } else if (t.isBlossom) {
        canopyInst.setMatrixAt(idx, _dummy.matrix);
        trunkInst.setColorAt(idx, _color.setHex(0x634532));
        canopyInst.setColorAt(idx, _color.setHex(idx % 2 === 0 ? 0xe879a8 : 0xd9689a));
      } else {
        canopyInst.setMatrixAt(idx, _dummy.matrix);
        trunkInst.setColorAt(idx, _color.setHex(0x61442d));
        canopyInst.setColorAt(idx, _color.setHex(idx % 2 === 0 ? 0x4f7d32 : 0x748834));
      }
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    canopyInst.instanceMatrix.needsUpdate = true;
    if (trunkInst.instanceColor) trunkInst.instanceColor.needsUpdate = true;
    if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
    scene.add(trunkInst, canopyInst);
  }

  // Instantiate Frost Pines
  if (pinePositions.length > 0) {
    const pTrunk = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pinePositions.length);
    const pCanopy = new THREE.InstancedMesh(pineGeo, pineMat, pinePositions.length);
    pTrunk.castShadow = pCanopy.castShadow = true;
    pTrunk.receiveShadow = pCanopy.receiveShadow = true;
    pTrunk.frustumCulled = pCanopy.frustumCulled = false;

    pinePositions.forEach((p, idx) => {
      const y = groundHeightAt(p.x, p.z);
      _dummy.position.set(p.x, y, p.z);
      _dummy.rotation.set(0, p.rot, 0);
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      pTrunk.setMatrixAt(idx, _dummy.matrix);
      pCanopy.setMatrixAt(idx, _dummy.matrix);
      pTrunk.setColorAt(idx, _color.setHex(0x47352b));
      pCanopy.setColorAt(idx, _color.setHex(idx % 2 === 0 ? 0x35645d : 0x457874));
    });
    pTrunk.instanceMatrix.needsUpdate = true;
    pCanopy.instanceMatrix.needsUpdate = true;
    if (pTrunk.instanceColor) pTrunk.instanceColor.needsUpdate = true;
    if (pCanopy.instanceColor) pCanopy.instanceColor.needsUpdate = true;
    scene.add(pTrunk, pCanopy);
  }

  // Instantiate Swaying Shoreline Reeds & Cattails along gentle riverbanks
  if (reedPositions.length > 0) {
    const reedParts: THREE.BufferGeometry[] = [];
    for (let r = 0; r < 7; r++) {
      const a = (r / 7) * Math.PI * 2 + (r % 2) * 0.25;
      const dist = 0.06 + (r % 3) * 0.08;
      const h = 0.72 + (r % 3) * 0.16;
      const stalk = new THREE.ConeGeometry(0.036, h, 4);
      stalk.translate(0, h * 0.5, 0);
      stalk.rotateZ(0.1 + (r % 3) * 0.08);
      stalk.rotateY(a);
      stalk.translate(Math.cos(a) * dist, 0, Math.sin(a) * dist);
      reedParts.push(stalk);
    }
    for (let c = 0; c < 2; c++) {
      const a = c * 2.4 + 0.6;
      const head = new THREE.CylinderGeometry(0.036, 0.036, 0.18, 6);
      head.translate(Math.cos(a) * 0.1, 0.88 + c * 0.06, Math.sin(a) * 0.1);
      reedParts.push(head);
    }
    const reedGeo = mergeGeometries(reedParts)!;
    reedGeo.computeVertexNormals();
    applyVertexAOColors(reedGeo, (_x, y) => {
      if (y > 0.79) return [0.58, 0.36, 0.2]; // warm brown cattail tip
      const baseT = Math.min(1, 0.72 + y * 0.35);
      return [baseT, baseT * 1.04, baseT * 0.85];
    });
    const reedMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      vertexColors: true,
    });
    applyWindSwayShader(reedMat, 0.14, 0.95);
    const reedInst = new THREE.InstancedMesh(reedGeo, reedMat, reedPositions.length);
    reedInst.receiveShadow = true;
    reedInst.frustumCulled = false;
    reedPositions.forEach((rd, idx) => {
      _dummy.position.set(rd.x, groundHeightAt(rd.x, rd.z), rd.z);
      _dummy.rotation.set(0, rd.rot, 0);
      _dummy.scale.setScalar(rd.scale);
      _dummy.updateMatrix();
      reedInst.setMatrixAt(idx, _dummy.matrix);
      reedInst.setColorAt(idx, _color.setHex(rd.color));
    });
    reedInst.instanceMatrix.needsUpdate = true;
    if (reedInst.instanceColor) reedInst.instanceColor.needsUpdate = true;
    scene.add(reedInst);
  }

  // Instantiate Wind-Swaying Grass Tufts
  if (grassPositions.length > 0) {
    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassPositions.length);
    grassInst.receiveShadow = true;
    grassInst.frustumCulled = false;
    grassPositions.forEach((g, idx) => {
      _dummy.position.set(g.x, groundHeightAt(g.x, g.z), g.z);
      _dummy.rotation.set(0, g.rot, 0);
      _dummy.scale.setScalar(g.scale);
      _dummy.updateMatrix();
      grassInst.setMatrixAt(idx, _dummy.matrix);
      grassInst.setColorAt(idx, _color.setHex(g.color));
    });
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    scene.add(grassInst);
  }

  // Instantiate Wind-Swaying Small Wildflowers (green stem + petite 4-petal bloom swaying together)
  if (flowerPositions.length > 0) {
    const stemParts: THREE.BufferGeometry[] = [];
    const stem = new THREE.CylinderGeometry(0.02, 0.028, 0.48, 4);
    stem.translate(0, 0.24, 0);
    stemParts.push(stem);
    for (let l = 0; l < 2; l++) {
      const leaf = new THREE.ConeGeometry(0.048, 0.16, 3);
      leaf.rotateZ((l === 0 ? 1 : -1) * 0.72);
      leaf.translate((l === 0 ? -1 : 1) * 0.055, 0.14, 0);
      stemParts.push(leaf);
    }
    const stemGeo = mergeGeometries(stemParts);
    const stemMat = new THREE.MeshLambertMaterial({ color: 0x4b7728 });
    applyWindSwayShader(stemMat, 0.15, 0.52);

    const petalParts: THREE.BufferGeometry[] = [];
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      const petal = new THREE.SphereGeometry(0.072, 5, 4);
      petal.scale(1.15, 0.46, 0.85);
      petal.translate(Math.cos(a) * 0.068, 0.48, Math.sin(a) * 0.068);
      petalParts.push(petal);
    }
    const centerBud = new THREE.SphereGeometry(0.046, 5, 4);
    centerBud.translate(0, 0.5, 0);
    petalParts.push(centerBud);

    const flGeo = mergeGeometries(petalParts);
    const flMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    applyWindSwayShader(flMat, 0.15, 0.52);

    const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, flowerPositions.length);
    const flInst = new THREE.InstancedMesh(flGeo, flMat, flowerPositions.length);
    stemInst.receiveShadow = true;
    flInst.receiveShadow = true;
    stemInst.frustumCulled = false;
    flInst.frustumCulled = false;

    flowerPositions.forEach((f, idx) => {
      _dummy.position.set(f.x, groundHeightAt(f.x, f.z), f.z);
      _dummy.rotation.set(0, f.rot || idx, 0);
      _dummy.scale.setScalar(f.scale);
      _dummy.updateMatrix();
      stemInst.setMatrixAt(idx, _dummy.matrix);
      flInst.setMatrixAt(idx, _dummy.matrix);
      flInst.setColorAt(idx, _color.setHex(f.color));
    });
    stemInst.instanceMatrix.needsUpdate = true;
    flInst.instanceMatrix.needsUpdate = true;
    if (flInst.instanceColor) flInst.instanceColor.needsUpdate = true;
    scene.add(stemInst, flInst);
  }

  // Instantiate Rocks & Boulders
  if (rockPositions.length > 0) {
    const rkGeo = new THREE.DodecahedronGeometry(0.75, 0);
    rkGeo.translate(0, 0.35, 0);
    const rkMat = attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      0.92,
      maxAnisotropy
    );
    const rkInst = new THREE.InstancedMesh(rkGeo, rkMat, rockPositions.length);
    rkInst.castShadow = false;
    rkInst.receiveShadow = true;
    rkInst.frustumCulled = false;
    rockPositions.forEach((r, idx) => {
      _dummy.position.set(r.x, groundHeightAt(r.x, r.z), r.z);
      _dummy.rotation.set(idx * 0.2, r.rot, 0);
      _dummy.scale.set(r.scale, r.scale * 0.72, r.scale);
      _dummy.updateMatrix();
      rkInst.setMatrixAt(idx, _dummy.matrix);
      const col =
        r.biome === 'volcanic'
          ? 0x2b211f
          : r.biome === 'frost'
          ? 0x7c93a8
          : r.biome === 'swamp'
          ? 0x3b4536
          : 0x7d7263;
      rkInst.setColorAt(idx, _color.setHex(col));
    });
    rkInst.instanceMatrix.needsUpdate = true;
    if (rkInst.instanceColor) rkInst.instanceColor.needsUpdate = true;
    scene.add(rkInst);
  }

  // Instantiate Glowing Mushrooms
  if (mushroomPositions.length > 0) {
    const capGeo = new THREE.ConeGeometry(0.28, 0.22, 7);
    capGeo.translate(0, 0.34, 0);
    const mMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      emissive: 0x4d7c0f,
      emissiveIntensity: 1.2,
    });
    const mInst = new THREE.InstancedMesh(capGeo, mMat, mushroomPositions.length);
    mInst.frustumCulled = false;
    mushroomPositions.forEach((m, idx) => {
      _dummy.position.set(m.x, groundHeightAt(m.x, m.z), m.z);
      _dummy.rotation.set(0, idx, 0);
      _dummy.scale.setScalar(m.scale);
      _dummy.updateMatrix();
      mInst.setMatrixAt(idx, _dummy.matrix);
      mInst.setColorAt(idx, _color.setHex(m.color));
    });
    mInst.instanceMatrix.needsUpdate = true;
    if (mInst.instanceColor) mInst.instanceColor.needsUpdate = true;
    scene.add(mInst);
  }

  // Instantiate Tombstones
  if (tombPositions.length > 0) {
    const tb = new THREE.BoxGeometry(0.65, 1.05, 0.22);
    tb.translate(0, 0.52, 0);
    const tbTop = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8);
    tbTop.rotateX(Math.PI / 2);
    tbTop.translate(0, 1.04, 0);
    const tombGeo = mergeGeometries([tb, tbTop]);
    const tombMat = attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({ color: 0x52525b }),
      0.85,
      maxAnisotropy
    );
    const tInst = new THREE.InstancedMesh(tombGeo, tombMat, tombPositions.length);
    tInst.castShadow = false;
    tInst.receiveShadow = true;
    tInst.frustumCulled = false;
    tombPositions.forEach((tbItem, idx) => {
      _dummy.position.set(tbItem.x, groundHeightAt(tbItem.x, tbItem.z), tbItem.z);
      _dummy.rotation.set((idx % 3 - 1) * 0.08, tbItem.rot, (idx % 2 === 0 ? 1 : -1) * 0.06);
      _dummy.scale.setScalar(1.0);
      _dummy.updateMatrix();
      tInst.setMatrixAt(idx, _dummy.matrix);
    });
    tInst.instanceMatrix.needsUpdate = true;
    scene.add(tInst);
  }

  // Instantiate Roadside Small Pebbles & Gravel Stones
  if (pebblePositions.length > 0) {
    const pbGeo = new THREE.DodecahedronGeometry(0.16, 0);
    pbGeo.scale(1.2, 0.52, 0.9);
    pbGeo.translate(0, 0.04, 0);
    const pbMat = attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      0.95,
      maxAnisotropy
    );
    const pbInst = new THREE.InstancedMesh(pbGeo, pbMat, pebblePositions.length);
    pbInst.receiveShadow = true;
    pbInst.frustumCulled = false;
    pebblePositions.forEach((p, idx) => {
      _dummy.position.set(p.x, groundHeightAt(p.x, p.z), p.z);
      _dummy.rotation.set((idx % 3 - 1) * 0.12, p.rot, 0);
      _dummy.scale.setScalar(p.scale);
      _dummy.updateMatrix();
      pbInst.setMatrixAt(idx, _dummy.matrix);
      pbInst.setColorAt(idx, _color.setHex(p.color));
    });
    pbInst.instanceMatrix.needsUpdate = true;
    if (pbInst.instanceColor) pbInst.instanceColor.needsUpdate = true;
    scene.add(pbInst);
  }

  // Instantiate Small Ground Fallen Leaf Piles
  if (leafPilePositions.length > 0) {
    const pileParts: THREE.BufferGeometry[] = [];
    for (let l = 0; l < 12; l++) {
      const a = (l / 12) * Math.PI * 2 + (l % 2) * 0.32;
      const dist = l < 2 ? 0.04 : 0.16 + (l % 3) * 0.14;
      const leaf = new THREE.ConeGeometry(0.135, 0.28, 3);
      leaf.rotateX(Math.PI * 0.5);
      leaf.scale(1.18, 0.2, 1.0);
      leaf.rotateZ((l % 3 - 1) * 0.16);
      leaf.rotateY(a + 0.4);
      leaf.translate(Math.cos(a) * dist, 0.03 + (l < 4 ? 0.04 : 0.012), Math.sin(a) * dist);
      pileParts.push(leaf);
    }
    const pileGeo = mergeGeometries(pileParts);
    const pileMat = attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({ color: 0xffffff }),
      0.95,
      maxAnisotropy
    );
    const pileInst = new THREE.InstancedMesh(pileGeo, pileMat, leafPilePositions.length);
    pileInst.receiveShadow = true;
    pileInst.frustumCulled = false;

    leafPilePositions.forEach((lp, idx) => {
      _dummy.position.set(lp.x, groundHeightAt(lp.x, lp.z), lp.z);
      _dummy.rotation.set(0, lp.rot, 0);
      _dummy.scale.setScalar(lp.scale);
      _dummy.updateMatrix();
      pileInst.setMatrixAt(idx, _dummy.matrix);
      pileInst.setColorAt(idx, _color.setHex(lp.color));
    });
    pileInst.instanceMatrix.needsUpdate = true;
    if (pileInst.instanceColor) pileInst.instanceColor.needsUpdate = true;
    scene.add(pileInst);
  }

  return {
    updateWind: (elapsed: number) => {
      windUniform.value = elapsed;
    },
  };
}

/**
 * Ambient Biome World-Space Particles:
 * - Blossom Plains: colorful fluttering leaves & petals drifting freely across the screen independent of player movement
 * - Swamp: rising glowing lime spores
 * - Frost: falling diagonal snowflakes
 * - Volcanic: rising glowing embers
 */
export class AmbientBiomeParticles {
  private mesh: THREE.InstancedMesh;
  private count = 165;
  private particles: {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    phase: number;
    rotSpeed: number;
    scale: number;
    plainsColor: number;
  }[] = [];
  private mat: THREE.MeshBasicMaterial;
  private initialized = false;
  private lastCenterX = 0;
  private lastCenterZ = 0;
  private readonly boxSpan = 48;
  private readonly halfSpan = 24;

  constructor(scene: THREE.Scene) {
    // Tapered folded leaf geometry (great for fluttering leaves in Plains, scaled smaller for spores/snow/embers)
    const leafGeo = new THREE.BufferGeometry();
    const verts = new Float32Array([
      // Left half of leaf blade
      0.0, 0.0, 0.14,
      -0.08, 0.015, 0.0,
      0.0, 0.0, -0.14,
      // Right half of leaf blade (slightly V-folded for crisp 3D light & flutter)
      0.0, 0.0, 0.14,
      0.0, 0.0, -0.14,
      0.08, 0.015, 0.0,
    ]);
    leafGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    leafGeo.computeVertexNormals();

    this.mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(leafGeo, this.mat, this.count);
    this.mesh.frustumCulled = false;

    const plainsPalette = [0xf472b6, 0xfbbf24, 0x84cc16, 0xfb923c, 0xf9a8d4, 0xa3e635];
    for (let i = 0; i < this.count; i++) {
      const pColor = plainsPalette[i % plainsPalette.length];
      this.particles.push({
        x: (Math.random() - 0.5) * this.boxSpan,
        y: 0.5 + Math.random() * 6.8,
        z: (Math.random() - 0.5) * this.boxSpan,
        vx: 1.9 + Math.random() * 1.8,
        vy: -0.25 + Math.random() * 0.5,
        vz: 0.9 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: 1.5 + Math.random() * 2.2,
        scale: 0.85 + Math.random() * 0.65,
        plainsColor: pColor,
      });
      this.mesh.setColorAt(i, _color.setHex(pColor));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    scene.add(this.mesh);
  }

  public update(
    dt: number,
    elapsed: number,
    centerX: number,
    centerZ: number,
    biome: BiomeId | 'dungeon_dust' | 'beach_clear'
  ): void {
    if (biome === 'beach_clear') {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;

    if (!this.initialized || Math.hypot(centerX - this.lastCenterX, centerZ - this.lastCenterZ) > 90) {
      this.initialized = true;
      for (let i = 0; i < this.count; i++) {
        this.particles[i].x = centerX + (Math.random() - 0.5) * this.boxSpan;
        this.particles[i].z = centerZ + (Math.random() - 0.5) * this.boxSpan;
      }
    }
    this.lastCenterX = centerX;
    this.lastCenterZ = centerZ;

    const otherBiomeColors: Record<Exclude<BiomeId | 'dungeon_dust', 'plains'>, number> = {
      swamp: 0xa3e635,
      frost: 0xe0f2fe,
      volcanic: 0xfb923c,
      dungeon_dust: 0xcbd5e1,
    };

    const lerpT = 1 - Math.exp(-3 * dt);

    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];

      // Move purely in true world space (independent of player movement!)
      if (biome === 'plains') {
        const gust = 1 + 0.3 * Math.sin(elapsed * 0.9 + p.phase);
        p.x += p.vx * gust * dt;
        p.z += p.vz * gust * dt;
        p.y += (Math.sin(elapsed * 1.9 + p.phase) * 0.55 - 0.22) * dt;
        if (p.y < 0.35) p.y = 6.8;
        if (p.y > 7.4) p.y = 0.6;
      } else if (biome === 'frost') {
        p.x += (p.vx * 0.45 + Math.sin(elapsed + p.phase) * 0.4) * dt;
        p.z += p.vz * 0.4 * dt;
        p.y -= (0.9 + p.scale * 0.7) * dt;
        if (p.y < 0.25) p.y = 7.0;
      } else if (biome === 'dungeon_dust') {
        p.x += Math.sin(elapsed * 0.5 + p.phase) * 0.32 * dt;
        p.z += Math.cos(elapsed * 0.45 + p.phase) * 0.32 * dt;
        p.y += Math.sin(elapsed * 0.8 + p.phase * 1.4) * 0.16 * dt;
        if (p.y < 0.3) p.y = 3.2;
        if (p.y > 3.6) p.y = 0.45;
      } else {
        // Volcanic embers / Swamp spores
        p.x += Math.sin(elapsed * 0.9 + p.phase) * 0.6 * dt;
        p.z += Math.cos(elapsed * 0.8 + p.phase) * 0.6 * dt;
        p.y += (0.7 + p.scale * 0.55) * dt;
        if (p.y > 7.2) p.y = 0.25;
      }

      // Wrap off-screen particles smoothly around the camera/player window without shifting in-view particles
      while (p.x - centerX > this.halfSpan) p.x -= this.boxSpan;
      while (p.x - centerX < -this.halfSpan) p.x += this.boxSpan;
      while (p.z - centerZ > this.halfSpan) p.z -= this.boxSpan;
      while (p.z - centerZ < -this.halfSpan) p.z += this.boxSpan;

      const wy = Math.max(0, groundHeightAt(p.x, p.z)) + p.y;
      _dummy.position.set(p.x, wy, p.z);

      if (biome === 'plains') {
        _dummy.rotation.set(
          Math.sin(elapsed * p.rotSpeed + p.phase) * 1.15,
          elapsed * p.rotSpeed * 0.8 + p.phase,
          Math.cos(elapsed * p.rotSpeed * 0.9 + p.phase) * 0.95
        );
        _dummy.scale.setScalar(p.scale * 1.45);
      } else if (biome === 'dungeon_dust') {
        _dummy.rotation.set(elapsed * 0.7 + p.phase, elapsed * 0.5, 0);
        _dummy.scale.setScalar(p.scale * 0.36);
      } else {
        _dummy.rotation.set(elapsed * 1.3 + p.phase, elapsed * 0.9, 0);
        _dummy.scale.setScalar(biome === 'volcanic' ? p.scale * 0.65 : p.scale * 0.55);
      }
      _dummy.updateMatrix();
      this.mesh.setMatrixAt(i, _dummy.matrix);

      const targetHex = biome === 'plains' ? p.plainsColor : otherBiomeColors[biome];
      this.mesh.getColorAt(i, _curColor);
      _color.setHex(targetHex);
      _curColor.lerp(_color, lerpT);
      this.mesh.setColorAt(i, _curColor);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}
