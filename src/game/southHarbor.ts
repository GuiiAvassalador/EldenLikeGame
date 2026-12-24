import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  HARBOR_BOULDERS,
  HARBOR_BUILDINGS,
  HARBOR_CRANES,
  HARBOR_GANGPLANK_OBB,
  HARBOR_LANTERNS,
  HARBOR_MOLE_SEGMENTS,
  HARBOR_NET_RACKS,
  HARBOR_PIER_SEGMENTS,
  HARBOR_PIER_Y,
  HARBOR_PROPS,
  HARBOR_QUAY_SEGMENTS,
  HARBOR_ROWBOATS,
  HARBOR_SHIP,
  HARBOR_SHIP_DECK_Y,
  HARBOR_STAIR_RAMPS,
  HARBOR_TRAPICHE_SEGMENTS,
  HARBOR_WATER_LEVEL,
  HarborOBB,
  fromOBBLocal,
  getShipOuterHalfWidthAtX,
} from './southHarborData';
import { attachWorldCloudShadow } from './cloudShadows';

export interface SouthHarborRuntime {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ---------------------------------------------------------------------------
// Geometry Normalization & Safe Merging
// ---------------------------------------------------------------------------
function normalizeGeo(raw: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = raw.index ? raw.toNonIndexed() : raw.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  const keep = new Set(['position', 'normal', 'uv']);
  for (const key of Object.keys(g.attributes)) {
    if (!keep.has(key)) g.deleteAttribute(key);
  }
  raw.dispose();
  return g;
}

function safeMerge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (geos.length === 0) return new THREE.BoxGeometry(0.01, 0.01, 0.01);
  const norm = geos.map((g) => normalizeGeo(g));
  const merged = mergeGeometries(norm, false);
  for (const g of norm) g.dispose();
  if (!merged) return new THREE.BoxGeometry(0.01, 0.01, 0.01);
  merged.computeBoundingSphere();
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
  if (rx || ry || rz) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
    g.applyMatrix4(m);
  }
  g.translate(x, y, z);
  return g;
}

// ---------------------------------------------------------------------------
// Cached Procedural Canvas Textures (128x128 / 256x256, zero 404s)
// ---------------------------------------------------------------------------
interface HarborTextures {
  cobbleMap: THREE.CanvasTexture;
  masonryMap: THREE.CanvasTexture;
  plankMap: THREE.CanvasTexture;
  shingleMap: THREE.CanvasTexture;
  burlapMap: THREE.CanvasTexture;
  netAlphaMap: THREE.CanvasTexture;
  foamRingMap: THREE.CanvasTexture;
  glowSpriteMap: THREE.CanvasTexture;
  mistSpriteMap: THREE.CanvasTexture;
  awningMaps: THREE.CanvasTexture[];
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
  srgb = true
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.repeat.set(repeatX, repeatY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(4, maxAniso);
  t.needsUpdate = true;
  return t;
}

function buildHarborTextures(maxAniso: number): HarborTextures {
  // 1. Irregular damp cobblestone quay (256x256)
  const [cobC, cob] = createCanvas(256);
  cob.fillStyle = '#2b2d2b';
  cob.fillRect(0, 0, 256, 256);
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const y0 = (r / rows) * 256;
    const h = 256 / rows;
    const cols = 6 + (r % 2);
    const xOff = (r % 2) * 18;
    for (let c = -1; c <= cols; c++) {
      const w = 256 / cols;
      const s = seeded(r * 31 + c * 17 + 7);
      const sx = c * w + xOff + (s - 0.5) * 4;
      const sy = y0 + 2 + (seeded(r * 13 + c * 29) - 0.5) * 1.5;
      const base = Math.round(68 + s * 36);
      const moss = seeded(r * 47 + c * 11) > 0.72 ? 12 : 0;
      cob.fillStyle = `rgb(${base - Math.round(moss * 0.4)}, ${base + moss}, ${base - 4})`;
      cob.beginPath();
      cob.roundRect(sx + 2, sy, w - 5, h - 5, 5);
      cob.fill();
      cob.fillStyle = `rgba(255,255,255,${0.06 + s * 0.05})`;
      cob.fillRect(sx + 5, sy + 2, w - 12, 3);
      cob.fillStyle = 'rgba(0,0,0,0.22)';
      cob.fillRect(sx + 4, sy + h - 8, w - 10, 3);
    }
  }
  const cobbleMap = finalizeTex(cobC, 2, 2, maxAniso);

  // 2. Weathered damp stone masonry (256x256)
  const [masC, mas] = createCanvas(256);
  mas.fillStyle = '#242624';
  mas.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const y = r * 32;
    const off = (r % 2) * 28;
    for (let c = -1; c < 5; c++) {
      const s = seeded(r * 19 + c * 37 + 3);
      const shade = Math.round(64 + s * 38);
      const green = r > 5 ? 10 : seeded(r * 7 + c * 53) > 0.65 ? 8 : 0;
      mas.fillStyle = `rgb(${shade}, ${shade + green}, ${shade - 3})`;
      mas.fillRect(c * 64 + off + 2, y + 2, 60, 28);
      mas.fillStyle = 'rgba(0,0,0,0.2)';
      mas.fillRect(c * 64 + off + 2, y + 24, 60, 6);
    }
  }
  const masonryMap = finalizeTex(masC, 2, 2, maxAniso);

  // 3. Weathered timber dock planks (256x256)
  const [plC, pl] = createCanvas(256);
  pl.fillStyle = '#2d2015';
  pl.fillRect(0, 0, 256, 256);
  const plankRows = 8;
  for (let r = 0; r < plankRows; r++) {
    const y = (r / plankRows) * 256;
    const h = 256 / plankRows;
    const s = seeded(r * 41 + 9);
    const rv = Math.round(78 + s * 34);
    const gv = Math.round(54 + s * 22);
    const bv = Math.round(35 + s * 14);
    pl.fillStyle = `rgb(${rv},${gv},${bv})`;
    pl.fillRect(0, y + 1.5, 256, h - 3);
    for (let k = 0; k < 18; k++) {
      const gy = y + 3 + seeded(r * 17 + k * 23) * (h - 6);
      pl.fillStyle = k % 2 === 0 ? 'rgba(20,12,6,0.22)' : 'rgba(200,160,120,0.08)';
      pl.fillRect(0, gy, 256, 1.3);
    }
    // Iron nail heads
    const seam = Math.round(48 + seeded(r * 73) * 160);
    pl.fillStyle = '#1b1410';
    pl.fillRect(seam, y + 1.5, 2, h - 3);
    pl.fillStyle = '#161414';
    pl.fillRect(seam - 7, y + 6, 3, 3);
    pl.fillRect(seam - 7, y + h - 9, 3, 3);
    pl.fillRect(seam + 6, y + 6, 3, 3);
    pl.fillRect(seam + 6, y + h - 9, 3, 3);
  }
  const plankMap = finalizeTex(plC, 2, 2, maxAniso);

  // 4. Dark slate shingle roof (128x128)
  const [shC, sh] = createCanvas(128);
  sh.fillStyle = '#1b1e22';
  sh.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 8; r++) {
    const y = r * 16;
    const off = (r % 2) * 8;
    for (let c = -1; c < 9; c++) {
      const s = seeded(r * 23 + c * 13);
      const b = Math.round(38 + s * 22);
      const moss = seeded(r * 41 + c * 59) > 0.78 ? 10 : 0;
      sh.fillStyle = `rgb(${b - 2}, ${b + moss}, ${b + 7})`;
      sh.beginPath();
      sh.roundRect(c * 16 + off + 1, y + 1, 14, 15, [0, 0, 3, 3]);
      sh.fill();
    }
  }
  const shingleMap = finalizeTex(shC, 3, 2, maxAniso);

  // 5. Burlap sack weave (128x128)
  const [buC, bu] = createCanvas(128);
  bu.fillStyle = '#6f5b40';
  bu.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {
    bu.fillStyle = i % 8 === 0 ? 'rgba(30,20,10,0.18)' : 'rgba(220,195,150,0.12)';
    bu.fillRect(0, i, 128, 1.5);
    bu.fillRect(i, 0, 1.5, 128);
  }
  const burlapMap = finalizeTex(buC, 1, 1, maxAniso);

  // 6. Alpha-cutout hanging fishing net (128x128)
  const [ntC, nt] = createCanvas(128);
  nt.clearRect(0, 0, 128, 128);
  nt.strokeStyle = '#9a8668';
  nt.lineWidth = 2.6;
  for (let i = -128; i < 256; i += 14) {
    nt.beginPath();
    nt.moveTo(i, 0);
    nt.lineTo(i + 128, 128);
    nt.stroke();
    nt.beginPath();
    nt.moveTo(i + 128, 0);
    nt.lineTo(i, 128);
    nt.stroke();
  }
  // Irregular torn bottom fade
  nt.globalCompositeOperation = 'destination-in';
  const netGrad = nt.createLinearGradient(0, 0, 0, 128);
  netGrad.addColorStop(0.0, 'rgba(255,255,255,1)');
  netGrad.addColorStop(0.76, 'rgba(255,255,255,0.95)');
  netGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  nt.fillStyle = netGrad;
  nt.fillRect(0, 0, 128, 128);
  const netAlphaMap = finalizeTex(ntC, 1, 1, maxAniso);

  // 7. Pale coastal shoreline foam collar ring (128x128)
  const [fmC, fm] = createCanvas(128);
  fm.clearRect(0, 0, 128, 128);
  const fGrad = fm.createRadialGradient(64, 64, 24, 64, 64, 62);
  fGrad.addColorStop(0.0, 'rgba(205,222,226,0.0)');
  fGrad.addColorStop(0.45, 'rgba(205,222,226,0.34)');
  fGrad.addColorStop(0.68, 'rgba(218,232,236,0.16)');
  fGrad.addColorStop(1.0, 'rgba(205,222,226,0.0)');
  fm.fillStyle = fGrad;
  fm.fillRect(0, 0, 128, 128);
  const foamRingMap = finalizeTex(fmC, 1, 1, maxAniso);

  // 8. Soft amber lantern glow sprite (128x128) — ZERO dynamic PointLight!
  const [glC, gl] = createCanvas(128);
  const gGrad = gl.createRadialGradient(64, 64, 4, 64, 64, 62);
  gGrad.addColorStop(0.0, 'rgba(255, 224, 150, 0.92)');
  gGrad.addColorStop(0.28, 'rgba(245, 165, 68, 0.48)');
  gGrad.addColorStop(0.62, 'rgba(185, 92, 24, 0.14)');
  gGrad.addColorStop(1.0, 'rgba(120, 48, 8, 0.0)');
  gl.fillStyle = gGrad;
  gl.fillRect(0, 0, 128, 128);
  const glowSpriteMap = finalizeTex(glC, 1, 1, maxAniso);

  // 9. Subtle coastal mist sprite (128x128)
  const [msC, ms] = createCanvas(128);
  const mGrad = ms.createRadialGradient(64, 64, 8, 64, 64, 62);
  mGrad.addColorStop(0.0, 'rgba(162, 184, 194, 0.34)');
  mGrad.addColorStop(0.55, 'rgba(116, 142, 154, 0.14)');
  mGrad.addColorStop(1.0, 'rgba(84, 108, 120, 0.0)');
  ms.fillStyle = mGrad;
  ms.fillRect(0, 0, 128, 128);
  const mistSpriteMap = finalizeTex(msC, 1, 1, maxAniso);

  // 10. 3 Salt-stained torn linen market stall awnings (128x128)
  const awningPalettes: Array<[string, string]> = [
    ['#6c5d49', '#514433'], // weathered sailcloth ochre-grey
    ['#5d3533', '#422524'], // faded oxblood burgundy
    ['#364956', '#26343e'], // salt-stained slate blue
  ];
  const awningMaps = awningPalettes.map(([a, b], idx) => {
    const [awC, aw] = createCanvas(128);
    aw.fillStyle = a;
    aw.fillRect(0, 0, 128, 128);
    for (let s = 0; s < 8; s++) {
      aw.fillStyle = s % 2 === 0 ? a : b;
      aw.fillRect(s * 16, 0, 16, 128);
    }
    // Weathered grime smudges
    for (let g = 0; g < 18; g++) {
      aw.fillStyle = 'rgba(20,18,16,0.12)';
      aw.beginPath();
      aw.arc(
        seeded(g * 19 + idx * 7) * 128,
        seeded(g * 31 + idx * 11) * 128,
        8 + seeded(g * 7) * 14,
        0,
        Math.PI * 2
      );
      aw.fill();
    }
    // Irregular tattered fringe alpha
    aw.globalCompositeOperation = 'destination-in';
    aw.fillStyle = '#fff';
    aw.fillRect(0, 0, 128, 108);
    for (let x = 0; x < 128; x += 6) {
      const h = 10 + seeded(x * 13 + idx * 29) * 18;
      aw.fillRect(x, 104, 6, h);
    }
    return finalizeTex(awC, 1, 1, maxAniso);
  });

  return {
    cobbleMap,
    masonryMap,
    plankMap,
    shingleMap,
    burlapMap,
    netAlphaMap,
    foamRingMap,
    glowSpriteMap,
    mistSpriteMap,
    awningMaps,
  };
}

// ---------------------------------------------------------------------------
// Sloped/Flat OBB Deck Builders
// ---------------------------------------------------------------------------
function buildOBBBox(
  o: HarborOBB,
  thickness: number,
  topOffset = 0
): THREE.BufferGeometry {
  const segsZ = o.yStart !== undefined && o.yEnd !== undefined ? 6 : 1;
  const g = new THREE.BoxGeometry(o.halfW * 2, thickness, o.halfD * 2, 1, 1, segsZ);
  if (o.yStart !== undefined && o.yEnd !== undefined) {
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const t = Math.max(0, Math.min(1, (z + o.halfD) / Math.max(0.001, o.halfD * 2)));
      const topY = o.yStart + (o.yEnd - o.yStart) * t + topOffset;
      const isTop = pos.getY(i) > 0;
      pos.setY(i, isTop ? topY : topY - thickness);
    }
    g.computeVertexNormals();
  } else {
    g.translate(0, o.y - thickness * 0.5 + topOffset, 0);
  }
  g.rotateY(o.yaw);
  g.translate(o.cx, 0, o.cz);
  return g;
}

// ---------------------------------------------------------------------------
// Build the Large Docked Dark Fantasy Ship (Walkable Upper Deck, Low Stub Masts)
// ---------------------------------------------------------------------------
function buildDockedShip(
  hullMat: THREE.Material,
  deckMat: THREE.Material,
  trimMat: THREE.Material,
  ironMat: THREE.Material,
  sailMat: THREE.Material,
  foamMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.Group {
  const s = HARBOR_SHIP;
  const ship = new THREE.Group();
  const hullParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const deckParts: THREE.BufferGeometry[] = [];

  const stations = 22;
  const yDeck = s.deckY;
  const yWater = HARBOR_WATER_LEVEL;
  const yMid = yWater + 0.55;
  const yBot = yWater - 1.25;

  // 1. Flat walkable upper deck surface
  const deckPositions: number[] = [];
  const deckUVs: number[] = [];
  for (let i = 0; i < stations; i++) {
    const x1 = s.sternX + ((s.bowX - s.sternX) * i) / stations;
    const x2 = s.sternX + ((s.bowX - s.sternX) * (i + 1)) / stations;
    const hw1 = Math.max(0.08, getShipOuterHalfWidthAtX(x1) - 0.1);
    const hw2 = Math.max(0.08, getShipOuterHalfWidthAtX(x2) - 0.1);
    deckPositions.push(
      x1, yDeck, s.centerZ - hw1,
      x1, yDeck, s.centerZ + hw1,
      x2, yDeck, s.centerZ + hw2,
      x1, yDeck, s.centerZ - hw1,
      x2, yDeck, s.centerZ + hw2,
      x2, yDeck, s.centerZ - hw2
    );
    const u1 = (x1 - s.sternX) * 0.25;
    const u2 = (x2 - s.sternX) * 0.25;
    deckUVs.push(
      u1, -hw1 * 0.25, u1, hw1 * 0.25, u2, hw2 * 0.25,
      u1, -hw1 * 0.25, u2, hw2 * 0.25, u2, -hw2 * 0.25
    );
  }
  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3));
  deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(deckUVs, 2));
  deckGeo.computeVertexNormals();
  deckParts.push(deckGeo);

  // 2. Robust outer clinker hull curving clearly above the real ocean waterline (-0.58)
  const hullPos: number[] = [];
  const hullUV: number[] = [];
  const pushQuad = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
    dx: number, dy: number, dz: number,
    u1: number, u2: number, v1: number, v2: number
  ) => {
    hullPos.push(
      ax, ay, az, bx, by, bz, cx, cy, cz,
      ax, ay, az, cx, cy, cz, dx, dy, dz
    );
    hullUV.push(u1, v1, u2, v1, u2, v2, u1, v1, u2, v2, u1, v2);
  };

  for (let i = 0; i < stations; i++) {
    const x1 = s.sternX + ((s.bowX - s.sternX) * i) / stations;
    const x2 = s.sternX + ((s.bowX - s.sternX) * (i + 1)) / stations;
    const hw1 = Math.max(0.05, getShipOuterHalfWidthAtX(x1));
    const hw2 = Math.max(0.05, getShipOuterHalfWidthAtX(x2));
    const u1 = i / 4;
    const u2 = (i + 1) / 4;
    const sheer1 = x1 > s.midEndX ? ((x1 - s.midEndX) / (s.bowX - s.midEndX)) * 0.42 : x1 < s.midStartX ? ((s.midStartX - x1) / (s.midStartX - s.sternX)) * 0.34 : 0;
    const sheer2 = x2 > s.midEndX ? ((x2 - s.midEndX) / (s.bowX - s.midEndX)) * 0.42 : x2 < s.midStartX ? ((s.midStartX - x2) / (s.midStartX - s.sternX)) * 0.34 : 0;

    for (const side of [-1, 1] as const) {
      const zTop1 = s.centerZ + side * (hw1 + 0.06);
      const zTop2 = s.centerZ + side * (hw2 + 0.06);
      const zMid1 = s.centerZ + side * hw1 * 1.06;
      const zMid2 = s.centerZ + side * hw2 * 1.06;
      const zBot1 = s.centerZ + side * hw1 * 0.56;
      const zBot2 = s.centerZ + side * hw2 * 0.56;

      if (side === 1) {
        pushQuad(x1, yMid, zMid1, x2, yMid, zMid2, x2, yDeck + 0.1 + sheer2, zTop2, x1, yDeck + 0.1 + sheer1, zTop1, u1, u2, 0.3, 1.0);
        pushQuad(x1, yBot, zBot1, x2, yBot, zBot2, x2, yMid, zMid2, x1, yMid, zMid1, u1, u2, 0, 0.3);
      } else {
        pushQuad(x2, yMid, zMid2, x1, yMid, zMid1, x1, yDeck + 0.1 + sheer1, zTop1, x2, yDeck + 0.1 + sheer2, zTop2, u1, u2, 0.3, 1.0);
        pushQuad(x2, yBot, zBot2, x1, yBot, zBot1, x1, yMid, zMid1, x2, yMid, zMid2, u1, u2, 0, 0.3);
      }
    }
  }
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(hullPos, 3));
  hullGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hullUV, 2));
  hullGeo.computeVertexNormals();
  hullParts.push(hullGeo);

  // Blunt rounded transom stern cap
  const sternHW = Math.max(0.2, getShipOuterHalfWidthAtX(s.sternX));
  hullParts.push(boxGeo(0.55, yDeck + 0.44 - yBot, sternHW * 2.08, s.sternX - 0.18, (yDeck + 0.44 + yBot) * 0.5, s.centerZ));
  // Stern iron bands & rudder
  trimParts.push(boxGeo(0.32, 0.24, sternHW * 2.2, s.sternX - 0.42, yDeck + 0.18, s.centerZ));
  trimParts.push(boxGeo(0.95, 1.55, 0.22, s.sternX - 0.72, yWater - 0.12, s.centerZ));

  // 3. Low protective wooden bulwark rail (OPEN across gangplank mouth!)
  const railH = 0.58;
  for (let i = 0; i < stations; i++) {
    const x1 = s.sternX + ((s.bowX - s.sternX) * i) / stations;
    const x2 = s.sternX + ((s.bowX - s.sternX) * (i + 1)) / stations;
    const mx = (x1 + x2) * 0.5;
    const segLen = Math.hypot(x2 - x1, 0);
    const hw1 = getShipOuterHalfWidthAtX(x1);
    const hw2 = getShipOuterHalfWidthAtX(x2);
    const mhw = (hw1 + hw2) * 0.5 - 0.12;
    const ang = Math.atan2(hw2 - hw1, x2 - x1);
    const sheer = mx > s.midEndX ? ((mx - s.midEndX) / (s.bowX - s.midEndX)) * 0.36 : mx < s.midStartX ? ((s.midStartX - mx) / (s.midStartX - s.sternX)) * 0.28 : 0;

    for (const side of [-1, 1] as const) {
      // Leave wide unobstructed gap on north side (-1) right at the gangplank mouth!
      if (side === -1 && mx >= s.gangplankGapX1 && mx <= s.gangplankGapX2) continue;
      const mz = s.centerZ + side * mhw;
      const yaw = side === 1 ? -ang : ang;
      hullParts.push(boxGeo(segLen + 0.14, railH + sheer * 0.5, 0.32, mx, yDeck + (railH + sheer * 0.5) * 0.5, mz, 0, yaw, 0));
      trimParts.push(boxGeo(segLen + 0.18, 0.12, 0.44, mx, yDeck + railH + sheer * 0.5 + 0.04, mz, 0, yaw, 0));
      if (i % 2 === 0) {
        ironParts.push(boxGeo(0.08, railH * 0.9, 0.38, mx, yDeck + railH * 0.45, mz, 0, yaw, 0));
      }
    }
  }
  // Stern cap bulwark
  hullParts.push(boxGeo(0.36, railH + 0.22, sternHW * 2.02, s.sternX + 0.12, yDeck + (railH + 0.22) * 0.5, s.centerZ));
  trimParts.push(boxGeo(0.48, 0.14, sternHW * 2.1, s.sternX + 0.12, yDeck + railH + 0.28, s.centerZ));

  // Heavy side rubbing wales along the waterline above sea level
  for (const side of [-1, 1] as const) {
    const zWale = s.centerZ + side * (s.halfWidth + 0.15);
    trimParts.push(boxGeo(s.midEndX - s.midStartX + 1.0, 0.24, 0.26, (s.midStartX + s.midEndX) * 0.5, yDeck - 0.14, zWale));
    trimParts.push(boxGeo(s.midEndX - s.midStartX + 0.4, 0.2, 0.22, (s.midStartX + s.midEndX) * 0.5, yWater + 0.48, zWale));
    // Iron hull strake bolts
    for (let x = s.midStartX; x <= s.midEndX; x += 2.6) {
      ironParts.push(boxGeo(0.16, 0.92, 0.16, x, yWater + 0.85, zWale + side * 0.06));
    }
  }

  // 4. Flat recessed iron-grated cargo hatches (100% flush walkable!)
  const hatchXs = [0.2, 10.6];
  for (const hx of hatchXs) {
    const hw = 3.2;
    const hd = 2.6;
    trimParts.push(boxGeo(hw + 0.36, 0.09, hd + 0.36, hx, yDeck + 0.02, s.centerZ));
    // Flat iron grate slats
    for (let gx = -1.25; gx <= 1.25; gx += 0.5) {
      ironParts.push(boxGeo(0.12, 0.11, hd - 0.1, hx + gx, yDeck + 0.03, s.centerZ));
    }
    for (let gz = -1.0; gz <= 1.0; gz += 0.5) {
      ironParts.push(boxGeo(hw - 0.1, 0.11, 0.12, hx, yDeck + 0.03, s.centerZ + gz));
    }
  }

  // 5. Pointed bowsprit & iron anchor chain at prow (+X)
  trimParts.push(boxGeo(5.8, 0.32, 0.32, s.bowX + 1.85, yDeck + 1.15, s.centerZ, 0, 0, 0.24));
  ironParts.push(boxGeo(0.38, 0.42, 0.42, s.bowX - 0.1, yDeck + 0.68, s.centerZ));
  // Figurehead dark iron prow plate
  ironParts.push(boxGeo(1.1, 1.35, 0.24, s.bowX + 0.18, yDeck + 0.15, s.centerZ, 0, 0, -0.35));

  // 6. Short/Broken Stub Masts + Furled Torn Sail (unobstructed 45° camera view!)
  // Rear stub mainmast (snapped off cleanly at ~3.0m height with lowered crow's nest ring)
  const mastMainX = 5.4;
  const mastMainH = 3.1;
  const mainMast = new THREE.CylinderGeometry(0.24, 0.32, mastMainH, 10);
  mainMast.translate(mastMainX, yDeck + mastMainH * 0.5, s.centerZ);
  trimParts.push(mainMast);
  // Splintered jagged stub top
  const stubTop = new THREE.ConeGeometry(0.22, 0.55, 6);
  stubTop.rotateZ(0.18);
  stubTop.translate(mastMainX + 0.04, yDeck + mastMainH + 0.2, s.centerZ);
  trimParts.push(stubTop);
  // Iron mast collar bands
  for (const by of [0.35, 1.35, 2.3]) {
    const band = new THREE.CylinderGeometry(0.31, 0.32, 0.14, 10);
    band.translate(mastMainX, yDeck + by, s.centerZ);
    ironParts.push(band);
  }
  // Low horizontal yardarm holding a compact furled torn sail (angled clear of camera)
  const yard = new THREE.CylinderGeometry(0.08, 0.08, 6.2, 8);
  yard.rotateX(Math.PI * 0.5);
  yard.rotateY(0.24);
  yard.translate(mastMainX - 0.15, yDeck + 2.55, s.centerZ);
  trimParts.push(yard);
  const furledSailGeo = new THREE.CylinderGeometry(0.26, 0.22, 5.2, 9);
  furledSailGeo.rotateX(Math.PI * 0.5);
  furledSailGeo.rotateY(0.24);
  furledSailGeo.translate(mastMainX - 0.15, yDeck + 2.32, s.centerZ);
  ship.add(new THREE.Mesh(trackGeo(furledSailGeo), sailMat));

  // Shorter snapped foremast stump near bow
  const foreX = 14.8;
  const foreH = 1.9;
  const foreMast = new THREE.CylinderGeometry(0.2, 0.27, foreH, 9);
  foreMast.translate(foreX, yDeck + foreH * 0.5, s.centerZ);
  trimParts.push(foreMast);
  const foreBand = new THREE.CylinderGeometry(0.26, 0.27, 0.12, 9);
  foreBand.translate(foreX, yDeck + 0.3, s.centerZ);
  ironParts.push(foreBand);

  // Subtle starboard mooring hawsers linking ship hull down to pier bollards
  const ropePositions: Array<[number, number, number, number, number, number]> = [
    [1.6, HARBOR_PIER_Y + 0.42, 318.6, 1.4, yDeck + 0.45, s.centerZ - s.halfWidth],
    [17.4, HARBOR_PIER_Y + 0.42, 318.6, 16.4, yDeck + 0.45, s.centerZ - s.halfWidth * 0.86],
  ];
  for (const [x1, y1, z1, x2, y2, z2] of ropePositions) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x1, y1, z1),
      new THREE.Vector3((x1 + x2) * 0.5, Math.min(y1, y2) - 0.22, (z1 + z2) * 0.5),
      new THREE.Vector3(x2, y2, z2)
    );
    const tube = new THREE.TubeGeometry(curve, 8, 0.055, 5, false);
    trimParts.push(tube);
  }

  const hullMesh = new THREE.Mesh(trackGeo(safeMerge(hullParts)), hullMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  ship.add(hullMesh);

  const deckMesh = new THREE.Mesh(trackGeo(safeMerge(deckParts)), deckMat);
  deckMesh.receiveShadow = true;
  ship.add(deckMesh);

  const trimMesh = new THREE.Mesh(trackGeo(safeMerge(trimParts)), trimMat);
  trimMesh.castShadow = true;
  trimMesh.receiveShadow = true;
  ship.add(trimMesh);

  const ironMesh = new THREE.Mesh(trackGeo(safeMerge(ironParts)), ironMat);
  ship.add(ironMesh);

  // Waterline foam skirt hugging the real ocean surface (-0.58 + 0.035)
  const foamRingGeo = trackGeo(new THREE.PlaneGeometry(31.5, 11.4));
  foamRingGeo.rotateX(-Math.PI * 0.5);
  const foamMesh = new THREE.Mesh(foamRingGeo, foamMat);
  foamMesh.position.set(s.centerX + 0.4, HARBOR_WATER_LEVEL + 0.035, s.centerZ);
  ship.add(foamMesh);

  return ship;
}

// ---------------------------------------------------------------------------
// Build Main Harbor Scene
// ---------------------------------------------------------------------------
export function buildSouthHarbor(parentGroup: THREE.Group, maxAniso: number): SouthHarborRuntime {
  const group = new THREE.Group();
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

  const tex = buildHarborTextures(maxAniso);

  // Lightweight MeshLambertMaterial pipeline for mobile-ready 60 FPS (ZERO PointLight)
  const cobbleMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        map: tex.cobbleMap,
        color: 0xbcbab0,
      }),
      0.92
    )
  );
  const masonryMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        map: tex.masonryMap,
        color: 0xa4a8a0,
      }),
      0.9
    )
  );
  const plankDeckMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        map: tex.plankMap,
        color: 0xa9927a,
      }),
      0.92
    )
  );
  const plankInstMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        map: tex.plankMap,
        color: 0xffffff,
      }),
      0.92
    )
  );
  const darkTimberMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        color: 0x3b2a1d,
      }),
      0.88
    )
  );
  const wetPilingMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x261d16,
    })
  );
  const shingleMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        map: tex.shingleMap,
        color: 0xadb4bc,
      }),
      0.88
    )
  );
  const ironMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x2b2e33,
    })
  );
  const burlapMat = trackMat(
    new THREE.MeshLambertMaterial({
      map: tex.burlapMap,
      color: 0xbfa984,
    })
  );
  const ropeMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x826946,
    })
  );
  const boulderMat = trackMat(
    attachWorldCloudShadow(
      new THREE.MeshLambertMaterial({
        color: 0x4b4f4e,
      }),
      0.88
    )
  );
  const mossMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x3c5228,
    })
  );
  const sailMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0x6f6758,
      side: THREE.DoubleSide,
    })
  );
  const netMat = trackMat(
    new THREE.MeshLambertMaterial({
      map: tex.netAlphaMap,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    })
  );
  const lanternGlassMat = trackMat(
    new THREE.MeshLambertMaterial({
      color: 0xffd188,
      emissive: 0xff9a2e,
      emissiveIntensity: 2.35,
    })
  );
  const foamMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: tex.foamRingMap,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  const glowSpriteMat = trackMat(
    new THREE.SpriteMaterial({
      map: tex.glowSpriteMap,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.66,
    })
  );
  const mistMat = trackMat(
    new THREE.SpriteMaterial({
      map: tex.mistSpriteMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.36,
    })
  );
  const awningMats = tex.awningMaps.map((m) =>
    trackMat(
      new THREE.MeshLambertMaterial({
        map: m,
        alphaTest: 0.3,
        side: THREE.DoubleSide,
      })
    )
  );

  // =========================================================================
  // 1. ORGANIC CURVED STONE QUAY, RAMPS & SE BREAKWATER MOLE
  // =========================================================================
  const stoneQuayParts: THREE.BufferGeometry[] = [];
  const seawallParts: THREE.BufferGeometry[] = [];
  const curbParts: THREE.BufferGeometry[] = [];
  const mossParts: THREE.BufferGeometry[] = [];

  const ySeaBottom = HARBOR_WATER_LEVEL - 1.35;

  for (const o of HARBOR_QUAY_SEGMENTS) {
    stoneQuayParts.push(buildOBBBox(o, 0.38, 0));
    const wallH = o.y - 0.32 - ySeaBottom;
    const base = new THREE.BoxGeometry(o.halfW * 2.04, wallH, o.halfD * 2.04);
    base.translate(0, ySeaBottom + wallH * 0.5, 0);
    base.rotateY(o.yaw);
    base.translate(o.cx, 0, o.cz);
    seawallParts.push(base);

    // Subtle mossy stone curbing along seaward south rim
    const curbLen = o.halfW * 1.92;
    const curb = boxGeo(curbLen, 0.16, 0.38, 0, o.y + 0.06, o.halfD - 0.16);
    curb.rotateY(o.yaw);
    curb.translate(o.cx, 0, o.cz);
    curbParts.push(curb);
  }

  for (const o of HARBOR_MOLE_SEGMENTS) {
    stoneQuayParts.push(buildOBBBox(o, 0.42, 0));
    const wallH = (o.yStart !== undefined ? Math.max(o.yStart, o.yEnd ?? o.y) : o.y) - 0.25 - ySeaBottom;
    const base = new THREE.BoxGeometry(o.halfW * 2.1, wallH, o.halfD * 2.06);
    base.translate(0, ySeaBottom + wallH * 0.5, 0);
    base.rotateY(o.yaw);
    base.translate(o.cx, 0, o.cz);
    seawallParts.push(base);
  }

  for (const r of HARBOR_STAIR_RAMPS) {
    stoneQuayParts.push(buildOBBBox(r, 0.55, 0));
    // Sculpted subtle stone step treads down the slope
    const stepCount = 6;
    for (let i = 0; i < stepCount; i++) {
      const t = (i + 0.5) / stepCount;
      const lz = -r.halfD + t * (r.halfD * 2);
      const sy = (r.yStart ?? r.y) + ((r.yEnd ?? r.y) - (r.yStart ?? r.y)) * t;
      const tread = boxGeo(r.halfW * 1.96, 0.1, (r.halfD * 2) / stepCount + 0.08, 0, sy - 0.02, lz);
      tread.rotateY(r.yaw);
      tread.translate(r.cx, 0, r.cz);
      curbParts.push(tread);
    }
  }

  // Organic mossy tufts hugging coastal stone borders
  for (let i = 0; i < 36; i++) {
    const seg = HARBOR_QUAY_SEGMENTS[i % HARBOR_QUAY_SEGMENTS.length];
    const side = i % 3 === 0 ? 1 : -1;
    const lx = (seeded(i * 19.3) - 0.5) * seg.halfW * 1.75;
    const lz = side * (seg.halfD - 0.22);
    const wp = fromOBBLocal(seg, lx, lz);
    mossParts.push(boxGeo(0.55 + seeded(i * 7.1) * 0.45, 0.1, 0.42, wp.x, seg.y + 0.04, wp.z, 0, seeded(i) * 3.1, 0));
  }

  const quayTopMesh = new THREE.Mesh(trackGeo(safeMerge(stoneQuayParts)), cobbleMat);
  quayTopMesh.receiveShadow = true;
  group.add(quayTopMesh);

  const seawallMesh = new THREE.Mesh(trackGeo(safeMerge(seawallParts)), masonryMat);
  seawallMesh.castShadow = true;
  seawallMesh.receiveShadow = true;
  group.add(seawallMesh);

  const curbMesh = new THREE.Mesh(trackGeo(safeMerge(curbParts)), masonryMat);
  curbMesh.receiveShadow = true;
  group.add(curbMesh);

  const mossMesh = new THREE.Mesh(trackGeo(safeMerge(mossParts)), mossMat);
  group.add(mossMesh);

  // =========================================================================
  // 2. WOODEN DOCKS, TRAPICHE, DIAGONAL CATWALK & BOARDING GANGPLANK
  //    (Individual varied-tint planks + pilings via InstancedMesh!)
  // =========================================================================
  const allWoodOBBs: HarborOBB[] = [
    ...HARBOR_TRAPICHE_SEGMENTS,
    ...HARBOR_PIER_SEGMENTS,
    HARBOR_GANGPLANK_OBB,
  ];
  const woodFrameParts: THREE.BufferGeometry[] = [];
  const woodDeckBackParts: THREE.BufferGeometry[] = [];
  const pilingMatrices: THREE.Matrix4[] = [];
  const foamRingData: Array<{ x: number; z: number; scale: number }> = [];
  const plankTransforms: Array<{ mat: THREE.Matrix4; tint: number }> = [];
  const _mat = new THREE.Matrix4();
  const _quat = new THREE.Quaternion();
  const _euler = new THREE.Euler();
  const _pos = new THREE.Vector3();
  const _scl = new THREE.Vector3();
  const _color = new THREE.Color();

  const plankTints = [0x9d8670, 0x87705a, 0x7a6450, 0xb0987e, 0x6f6254, 0x8f7c66];

  let plankSeed = 11;
  for (const o of allWoodOBBs) {
    // Solid support deck slab slightly below individual plank layer
    woodDeckBackParts.push(buildOBBBox(o, 0.22, -0.025));

    const isSloped = o.yStart !== undefined && o.yEnd !== undefined;
    // Cross stringer beams underneath
    for (const sideX of [-o.halfW * 0.78, o.halfW * 0.78]) {
      const beam = buildOBBBox(
        {
          ...o,
          halfW: 0.16,
          halfD: o.halfD,
          cx: fromOBBLocal(o, sideX, 0).x,
          cz: fromOBBLocal(o, sideX, 0).z,
          y: o.y - 0.18,
          yStart: isSloped ? (o.yStart ?? o.y) - 0.18 : undefined,
          yEnd: isSloped ? (o.yEnd ?? o.y) - 0.18 : undefined,
        },
        0.24,
        0
      );
      woodFrameParts.push(beam);
    }

    // Individual weathered planks laid transversely across local X
    const plankStep = 0.62;
    const alongLen = o.halfW > o.halfD * 1.4 ? o.halfW * 2 : o.halfD * 2;
    const runAlongX = o.halfW > o.halfD * 1.4 && !isSloped;
    const count = Math.max(4, Math.floor(alongLen / plankStep));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const s = seeded(plankSeed++ * 13.7);
      if (runAlongX) {
        const lx = -o.halfW + t * o.halfW * 2;
        const wp = fromOBBLocal(o, lx, 0);
        _euler.set(0, o.yaw + (s - 0.5) * 0.025, 0);
        _quat.setFromEuler(_euler);
        _pos.set(wp.x, o.y - 0.005 + (s - 0.5) * 0.012, wp.z);
        _scl.set(0.52, 0.075, o.halfD * 1.97 + (s - 0.5) * 0.08);
      } else {
        const lz = -o.halfD + t * o.halfD * 2;
        const py = isSloped ? (o.yStart ?? o.y) + ((o.yEnd ?? o.y) - (o.yStart ?? o.y)) * t : o.y;
        const slopePitch = isSloped ? -Math.atan2((o.yEnd ?? o.y) - (o.yStart ?? o.y), o.halfD * 2) : 0;
        const wp = fromOBBLocal(o, 0, lz);
        _euler.set(slopePitch, o.yaw + (s - 0.5) * 0.02, 0);
        _quat.setFromEuler(_euler);
        _pos.set(wp.x, py - 0.005 + (s - 0.5) * 0.012, wp.z);
        _scl.set(o.halfW * 1.97 + (s - 0.5) * 0.08, 0.075, 0.52);
      }
      _mat.compose(_pos, _quat, _scl);
      plankTransforms.push({
        mat: _mat.clone(),
        tint: plankTints[Math.floor(s * plankTints.length) % plankTints.length],
      });
    }

    // Timber pilings extending into dark seabed + waterline foam collars
    if (o.pilings) {
      const lenAxis = Math.max(o.halfW, o.halfD) * 2;
      const numRows = Math.max(2, Math.floor(lenAxis / 3.4) + 1);
      for (let r = 0; r < numRows; r++) {
        const t = numRows === 1 ? 0.5 : r / (numRows - 1);
        for (const side of [-1, 1] as const) {
          const lx = o.halfW > o.halfD ? -o.halfW + 0.38 + t * (o.halfW * 2 - 0.76) : side * (o.halfW - 0.36);
          const lz = o.halfW > o.halfD ? side * (o.halfD - 0.36) : -o.halfD + 0.38 + t * (o.halfD * 2 - 0.76);
          const wp = fromOBBLocal(o, lx, lz);
          const topY = (isSloped ? (o.yStart ?? o.y) + ((o.yEnd ?? o.y) - (o.yStart ?? o.y)) * (lz + o.halfD) / (o.halfD * 2) : o.y) + 0.42;
          const pH = topY - (HARBOR_WATER_LEVEL - 1.35);
          _euler.set(0, seeded(wp.x + wp.z) * 3.1, 0);
          _quat.setFromEuler(_euler);
          _pos.set(wp.x, (HARBOR_WATER_LEVEL - 1.35) + pH * 0.5, wp.z);
          _scl.set(1, pH, 1);
          _mat.compose(_pos, _quat, _scl);
          pilingMatrices.push(_mat.clone());
          foamRingData.push({ x: wp.x, z: wp.z, scale: 1.0 + seeded(wp.x * 7.3) * 0.25 });
        }
      }
    }

    // Low rustic timber curb / rope-rail on diagonal catwalks & gangplank
    if (o.railings) {
      const alongX = o.zone === 'catwalk' || (o.halfW > o.halfD && o.zone !== 'gangplank');
      if (alongX) {
        for (const side of [-1, 1] as const) {
          const lz = side * (o.halfD - 0.14);
          const railY1 = isSloped ? (o.yStart ?? o.y) + 0.46 : o.y + 0.52;
          const rail = buildOBBBox(
            {
              ...o,
              halfW: o.halfW,
              halfD: 0.08,
              cx: fromOBBLocal(o, 0, lz).x,
              cz: fromOBBLocal(o, 0, lz).z,
              y: railY1,
              yStart: isSloped ? (o.yStart ?? o.y) + 0.52 : undefined,
              yEnd: isSloped ? (o.yEnd ?? o.y) + 0.52 : undefined,
            },
            0.09,
            0
          );
          woodFrameParts.push(rail);
        }
      } else {
        for (const side of [-1, 1] as const) {
          const lx = side * (o.halfW - 0.14);
          const wp = fromOBBLocal(o, lx, 0);
          const curb = buildOBBBox(
            {
              ...o,
              halfW: 0.12,
              halfD: o.halfD,
              cx: wp.x,
              cz: wp.z,
              y: o.y + 0.16,
              yStart: isSloped ? (o.yStart ?? o.y) + 0.22 : undefined,
              yEnd: isSloped ? (o.yEnd ?? o.y) + 0.22 : undefined,
            },
            0.22,
            0
          );
          woodFrameParts.push(curb);
        }
      }
    }
  }

  const woodDeckMesh = new THREE.Mesh(trackGeo(safeMerge(woodDeckBackParts)), darkTimberMat);
  woodDeckMesh.receiveShadow = true;
  group.add(woodDeckMesh);

  const woodFrameMesh = new THREE.Mesh(trackGeo(safeMerge(woodFrameParts)), darkTimberMat);
  woodFrameMesh.castShadow = false;
  woodFrameMesh.receiveShadow = true;
  group.add(woodFrameMesh);

  if (plankTransforms.length > 0) {
    const pGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const pInst = new THREE.InstancedMesh(pGeo, plankInstMat, plankTransforms.length);
    pInst.receiveShadow = true;
    pInst.castShadow = false;
    for (let i = 0; i < plankTransforms.length; i++) {
      pInst.setMatrixAt(i, plankTransforms[i].mat);
      pInst.setColorAt(i, _color.setHex(plankTransforms[i].tint));
    }
    pInst.instanceMatrix.needsUpdate = true;
    if (pInst.instanceColor) pInst.instanceColor.needsUpdate = true;
    group.add(pInst);
  }

  if (pilingMatrices.length > 0) {
    const pileGeo = trackGeo(new THREE.CylinderGeometry(0.19, 0.22, 1, 8));
    const pileInst = new THREE.InstancedMesh(pileGeo, wetPilingMat, pilingMatrices.length);
    pileInst.castShadow = false;
    for (let i = 0; i < pilingMatrices.length; i++) {
      pileInst.setMatrixAt(i, pilingMatrices[i]);
    }
    pileInst.instanceMatrix.needsUpdate = true;
    group.add(pileInst);
  }

  // =========================================================================
  // 3. HARBOR BUILDINGS (Warehouse, Fisherman's Cabin, Lighthouse, Market Stalls)
  // =========================================================================
  const lanternSprites: Array<{ sprite: THREE.Sprite; baseScale: number; phase: number }> = [];

  for (const b of HARBOR_BUILDINGS) {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, b.y, b.z);
    bGroup.rotation.y = b.yaw;

    if (b.kind === 'warehouse') {
      // Damp stone lower walls + dark timber framing + pitched slate roof + cargo overhang
      const stoneParts: THREE.BufferGeometry[] = [];
      const timberParts: THREE.BufferGeometry[] = [];
      const roofParts: THREE.BufferGeometry[] = [];
      const hw = b.width * 0.5;
      const hd = b.depth * 0.5;

      // Solid stone plinth & walls
      stoneParts.push(boxGeo(b.width + 0.3, 0.5, b.depth + 0.3, 0, 0.25, 0));
      stoneParts.push(boxGeo(b.width, 3.2, b.depth, 0, 2.0, 0));
      // Timber framing corner posts & horizontal beams
      for (const sx of [-hw, 0, hw]) {
        for (const sz of [-hd, hd]) {
          timberParts.push(boxGeo(0.28, 3.6, 0.28, sx, 1.85, sz));
        }
      }
      timberParts.push(boxGeo(b.width + 0.24, 0.24, b.depth + 0.24, 0, 3.55, 0));
      timberParts.push(boxGeo(b.width + 0.2, 0.2, 0.24, 0, 1.95, hd + 0.05));
      // Wide double wooden cargo doors facing harbor square (+Z)
      timberParts.push(boxGeo(2.5, 2.4, 0.2, 0, 1.35, hd + 0.08));
      // Front covered cargo overhang canopy supported by timber posts + knee braces
      roofParts.push(boxGeo(b.width + 0.4, 0.16, 2.1, 0, 2.85, hd + 0.95, 0.22, 0, 0));
      for (const sx of [-hw + 0.5, -1.65, 1.65, hw - 0.5]) {
        timberParts.push(boxGeo(0.22, 2.75, 0.22, sx, 1.38, hd + 1.72));
        timberParts.push(boxGeo(0.16, 0.85, 0.16, sx, 2.45, hd + 1.4, -0.78, 0, 0));
      }
      // Pitched slate shingle roof
      const slopeLen = Math.hypot(hd + 0.75, 2.15);
      const slopeAng = Math.atan2(2.15, hd + 0.75);
      roofParts.push(boxGeo(b.width + 0.9, 0.24, slopeLen, 0, 4.42, (hd + 0.75) * 0.48, slopeAng, 0, 0));
      roofParts.push(boxGeo(b.width + 0.9, 0.24, slopeLen, 0, 4.42, -(hd + 0.75) * 0.48, -slopeAng, 0, 0));
      timberParts.push(boxGeo(b.width + 1.05, 0.28, 0.28, 0, 5.45, 0));
      // Stone gable ends
      for (const gx of [-hw + 0.12, hw - 0.12]) {
        const gShape = new THREE.Shape();
        gShape.moveTo(-hd, 0);
        gShape.lineTo(hd, 0);
        gShape.lineTo(0, 2.15);
        gShape.closePath();
        const gable = new THREE.ExtrudeGeometry(gShape, { depth: 0.28, bevelEnabled: false });
        gable.rotateY(Math.PI * 0.5);
        gable.translate(gx - 0.14, 3.4, 0);
        stoneParts.push(gable);
      }
      // Small chimney stack
      stoneParts.push(boxGeo(0.85, 2.1, 0.85, -hw + 1.4, 5.2, -0.9));
      // Warm emissive warehouse transom window (no PointLight!)
      const winMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.65, 0.12)), lanternGlassMat);
      winMesh.position.set(hw - 1.9, 2.25, hd + 0.06);
      bGroup.add(winMesh);
      const wGlow = new THREE.Sprite(glowSpriteMat);
      wGlow.position.set(hw - 1.9, 2.25, hd + 0.25);
      wGlow.scale.set(2.4, 2.4, 1);
      bGroup.add(wGlow);
      lanternSprites.push({ sprite: wGlow, baseScale: 2.4, phase: 0.8 });

      const sm = new THREE.Mesh(trackGeo(safeMerge(stoneParts)), masonryMat);
      sm.castShadow = true;
      sm.receiveShadow = true;
      bGroup.add(sm);
      const tm = new THREE.Mesh(trackGeo(safeMerge(timberParts)), darkTimberMat);
      tm.castShadow = true;
      bGroup.add(tm);
      const rm = new THREE.Mesh(trackGeo(safeMerge(roofParts)), shingleMat);
      rm.castShadow = true;
      bGroup.add(rm);
    } else if (b.kind === 'fisherman_cabin') {
      // Elevated wooden cabin on stout water pilings over Enseada dos Pescadores
      const timberParts: THREE.BufferGeometry[] = [];
      const roofParts: THREE.BufferGeometry[] = [];
      const hw = b.width * 0.5;
      const hd = b.depth * 0.5;
      const stiltsDrop = b.y - (HARBOR_WATER_LEVEL - 1.2);
      for (const sx of [-hw + 0.3, 0, hw - 0.3]) {
        for (const sz of [-hd + 0.3, hd + 0.95]) {
          const p = new THREE.CylinderGeometry(0.18, 0.22, stiltsDrop, 8);
          p.translate(sx, -stiltsDrop * 0.5, sz);
          timberParts.push(p);
          const wp = {
            x: b.x + sx * Math.cos(b.yaw) + sz * Math.sin(b.yaw),
            z: b.z - sx * Math.sin(b.yaw) + sz * Math.cos(b.yaw),
          };
          foamRingData.push({ x: wp.x, z: wp.z, scale: 1.05 });
        }
      }
      // Deck floor + open front porch facing water
      timberParts.push(boxGeo(b.width + 0.5, 0.24, b.depth + 1.65, 0, 0.08, 0.55));
      // Timber cabin body
      const wallMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.width, 2.5, b.depth)), plankDeckMat);
      wallMesh.position.set(0, 1.4, -0.15);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      bGroup.add(wallMesh);
      // Porch posts & rail
      for (const sx of [-hw - 0.05, hw + 0.05]) {
        timberParts.push(boxGeo(0.16, 2.25, 0.16, sx, 1.25, hd + 1.15));
      }
      timberParts.push(boxGeo(b.width + 0.3, 0.12, 0.12, 0, 0.9, hd + 1.15));
      // Pitched dark slate roof covering cabin + porch overhang
      const rLen = Math.hypot(hd + 1.45, 1.75);
      const rAng = Math.atan2(1.75, hd + 1.45);
      roofParts.push(boxGeo(b.width + 0.85, 0.2, rLen, 0, 3.35, 0.82, rAng * 0.86, 0, 0));
      roofParts.push(boxGeo(b.width + 0.85, 0.2, rLen * 0.78, 0, 3.35, -1.25, -rAng, 0, 0));
      timberParts.push(boxGeo(b.width + 0.95, 0.22, 0.22, 0, 4.18, -0.1));
      // Warm emissive cabin window
      const cw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.72, 0.1)), lanternGlassMat);
      cw.position.set(-1.35, 1.55, hd - 0.12);
      bGroup.add(cw);
      const cg = new THREE.Sprite(glowSpriteMat);
      cg.position.set(-1.35, 1.55, hd + 0.18);
      cg.scale.set(2.2, 2.2, 1);
      bGroup.add(cg);
      lanternSprites.push({ sprite: cg, baseScale: 2.2, phase: 2.3 });

      const tm = new THREE.Mesh(trackGeo(safeMerge(timberParts)), darkTimberMat);
      tm.castShadow = true;
      bGroup.add(tm);
      const rm = new THREE.Mesh(trackGeo(safeMerge(roofParts)), shingleMat);
      rm.castShadow = true;
      bGroup.add(rm);
    } else if (b.kind === 'lighthouse') {
      // Low octagonal Dark Fantasy Watchtower / Harbor Lighthouse on SE Stone Breakwater
      const stoneParts: THREE.BufferGeometry[] = [];
      const timberParts: THREE.BufferGeometry[] = [];
      const ironParts: THREE.BufferGeometry[] = [];

      const plinth = new THREE.CylinderGeometry(2.55, 2.95, 1.65, 8);
      plinth.translate(0, 0.45, 0);
      stoneParts.push(plinth);
      const shaft = new THREE.CylinderGeometry(1.72, 2.22, 4.4, 8);
      shaft.translate(0, 3.35, 0);
      stoneParts.push(shaft);
      // Timber observation balcony deck & railing
      const gallery = new THREE.CylinderGeometry(2.35, 1.98, 0.36, 8);
      gallery.translate(0, 5.65, 0);
      timberParts.push(gallery);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        timberParts.push(boxGeo(0.14, 0.78, 0.14, Math.cos(a) * 2.15, 6.2, Math.sin(a) * 2.15));
        const a2 = ((i + 0.5) / 8) * Math.PI * 2;
        timberParts.push(boxGeo(1.72, 0.1, 0.12, Math.cos(a2) * 2.02, 6.52, Math.sin(a2) * 2.02, 0, -a2 + Math.PI * 0.5, 0));
      }
      // Lantern cupola frame & glowing amber beacon core (ZERO dynamic PointLight!)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ironParts.push(boxGeo(0.12, 1.75, 0.12, Math.cos(a) * 1.15, 6.72, Math.sin(a) * 1.15));
      }
      const beacon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 1.4, 8)), lanternGlassMat);
      beacon.position.set(0, 6.68, 0);
      bGroup.add(beacon);

      const beaconGlow = new THREE.Sprite(glowSpriteMat);
      beaconGlow.position.set(0, 6.8, 0);
      beaconGlow.scale.set(9.2, 9.2, 1);
      bGroup.add(beaconGlow);
      lanternSprites.push({ sprite: beaconGlow, baseScale: 9.2, phase: 0.4 });

      // Conical dark slate roof & wrought-iron finial
      const cupolaRoof = new THREE.ConeGeometry(1.78, 1.85, 8);
      cupolaRoof.translate(0, 8.45, 0);
      const finial = new THREE.CylinderGeometry(0.05, 0.1, 0.95, 6);
      finial.translate(0, 9.6, 0);
      ironParts.push(finial);
      // Entry arched door on stone base facing breakwater deck
      timberParts.push(boxGeo(1.1, 1.85, 0.25, -1.78, 1.1, 0, 0, Math.PI * 0.5, 0));

      const sm = new THREE.Mesh(trackGeo(safeMerge(stoneParts)), masonryMat);
      sm.castShadow = true;
      sm.receiveShadow = true;
      bGroup.add(sm);
      const tm = new THREE.Mesh(trackGeo(safeMerge(timberParts)), darkTimberMat);
      tm.castShadow = true;
      bGroup.add(tm);
      const im = new THREE.Mesh(trackGeo(safeMerge(ironParts)), ironMat);
      bGroup.add(im);
      const rm = new THREE.Mesh(trackGeo(cupolaRoof), shingleMat);
      rm.castShadow = true;
      bGroup.add(rm);
    } else if (b.kind === 'stall') {
      // Torn-canvas coastal fish & cargo market stall
      const timberParts: THREE.BufferGeometry[] = [];
      const hw = b.width * 0.5;
      const hd = b.depth * 0.5;
      timberParts.push(boxGeo(0.14, 2.55, 0.14, -hw + 0.1, 1.28, -hd + 0.1));
      timberParts.push(boxGeo(0.14, 2.55, 0.14, hw - 0.1, 1.28, -hd + 0.1));
      timberParts.push(boxGeo(0.14, 2.05, 0.14, -hw + 0.1, 1.02, hd - 0.1));
      timberParts.push(boxGeo(0.14, 2.05, 0.14, hw - 0.1, 1.02, hd - 0.1));
      timberParts.push(boxGeo(b.width + 0.1, 0.1, 0.1, 0, 2.52, -hd + 0.1));
      timberParts.push(boxGeo(b.width + 0.1, 0.1, 0.1, 0, 2.02, hd - 0.1));
      // Display counter table
      timberParts.push(boxGeo(b.width - 0.25, 0.12, b.depth * 0.58, 0, 0.88, 0.18));
      timberParts.push(boxGeo(b.width - 0.35, 0.82, 0.12, 0, 0.44, 0.18));

      const tm = new THREE.Mesh(trackGeo(safeMerge(timberParts)), darkTimberMat);
      tm.castShadow = true;
      tm.receiveShadow = true;
      bGroup.add(tm);

      // Slanted tattered cloth awning
      const awningGeo = trackGeo(new THREE.PlaneGeometry(b.width + 0.45, b.depth + 0.72, 4, 2));
      awningGeo.rotateX(-Math.PI * 0.5 + 0.24);
      const awPos = awningGeo.attributes.position;
      for (let i = 0; i < awPos.count; i++) {
        const ax = awPos.getX(i);
        awPos.setY(i, awPos.getY(i) - Math.cos(ax * 0.8) * 0.08);
      }
      awningGeo.computeVertexNormals();
      const awMesh = new THREE.Mesh(awningGeo, awningMats[(b.colorVariant ?? 0) % awningMats.length]);
      awMesh.position.set(0, 2.34, 0.08);
      awMesh.castShadow = false;
      bGroup.add(awMesh);
    }

    group.add(bGroup);
  }

  // =========================================================================
  // 4. FISHERMAN'S NET-DRYING RACKS (West Cove)
  // =========================================================================
  for (const nr of HARBOR_NET_RACKS) {
    const rack = new THREE.Group();
    rack.position.set(nr.x, nr.y, nr.z);
    rack.rotation.y = nr.yaw;
    const hw = nr.width * 0.5;
    const parts = [
      boxGeo(0.14, 1.95, 0.14, -hw, 0.98, 0),
      boxGeo(0.14, 1.95, 0.14, hw, 0.98, 0),
      boxGeo(nr.width + 0.35, 0.12, 0.12, 0, 1.88, 0),
      boxGeo(0.1, 0.75, 0.1, -hw, 0.32, 0.28, -0.6, 0, 0),
      boxGeo(0.1, 0.75, 0.1, hw, 0.32, 0.28, -0.6, 0, 0),
    ];
    const rm = new THREE.Mesh(trackGeo(safeMerge(parts)), darkTimberMat);
    rm.castShadow = false;
    rack.add(rm);
    const netGeo = trackGeo(new THREE.PlaneGeometry(nr.width - 0.18, 1.55, 3, 2));
    const netMesh = new THREE.Mesh(netGeo, netMat);
    netMesh.position.set(0, 1.12, 0.08);
    netMesh.rotation.x = 0.08;
    rack.add(netMesh);
    group.add(rack);
  }

  // =========================================================================
  // 5. DETAILED WOODEN CARGO CRANE (Angled beams, triangular brace, pulley, load)
  // =========================================================================
  let hangingLoadPivot: THREE.Group | null = null;
  for (const cr of HARBOR_CRANES) {
    const crane = new THREE.Group();
    crane.position.set(cr.x, cr.y, cr.z);
    crane.rotation.y = cr.yaw;
    const woodParts: THREE.BufferGeometry[] = [];
    const ironParts: THREE.BufferGeometry[] = [];

    // Heavy timber base frame & octagonal swivel collar
    woodParts.push(boxGeo(1.75, 0.28, 1.75, 0, 0.14, 0));
    const mast = boxGeo(0.38, 4.9, 0.38, 0, 2.55, 0);
    woodParts.push(mast);
    // 4 diagonal base gusset struts
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      woodParts.push(boxGeo(0.18, 1.45, 0.18, Math.cos(a) * 0.45, 0.72, Math.sin(a) * 0.45, 0, -a, 0.58));
    }
    ironParts.push(boxGeo(0.52, 0.22, 0.52, 0, 1.65, 0));
    ironParts.push(boxGeo(0.5, 0.22, 0.5, 0, 4.75, 0));

    // Angled jib boom & strong triangular brace
    const boomAng = 0.56;
    const boomMidX = Math.cos(boomAng) * cr.boomLen * 0.5;
    const boomMidY = 2.6 + Math.sin(boomAng) * cr.boomLen * 0.5;
    woodParts.push(boxGeo(cr.boomLen, 0.28, 0.28, boomMidX, boomMidY, 0, 0, 0, boomAng));
    // Rear counterweight brace & diagonal strut
    woodParts.push(boxGeo(2.85, 0.22, 0.22, 1.25, 3.85, 0, 0, 0, -0.45));
    // Hand winch drum
    const drum = new THREE.CylinderGeometry(0.24, 0.24, 0.72, 10);
    drum.rotateX(Math.PI * 0.5);
    drum.translate(-0.46, 1.55, 0);
    woodParts.push(drum);
    ironParts.push(boxGeo(0.12, 0.52, 0.12, -0.46, 1.55, 0.44));

    // Boom tip pulley wheel
    const tipX = Math.cos(boomAng) * cr.boomLen;
    const tipY = 2.6 + Math.sin(boomAng) * cr.boomLen;
    const pulley = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10);
    pulley.rotateX(Math.PI * 0.5);
    pulley.translate(tipX, tipY - 0.2, 0);
    ironParts.push(pulley);
    // Winch cable running up to pulley
    const cableLen = Math.hypot(tipX + 0.46, tipY - 1.55);
    const cableAng = Math.atan2(tipY - 1.55, tipX + 0.46);
    const cableGeo = new THREE.CylinderGeometry(0.032, 0.032, cableLen, 5);
    cableGeo.rotateZ(cableAng - Math.PI * 0.5);
    cableGeo.translate((tipX - 0.46) * 0.5, (tipY + 1.55) * 0.5, 0);
    crane.add(new THREE.Mesh(trackGeo(cableGeo), ropeMat));

    const wm = new THREE.Mesh(trackGeo(safeMerge(woodParts)), darkTimberMat);
    wm.castShadow = false;
    wm.receiveShadow = true;
    crane.add(wm);
    const im = new THREE.Mesh(trackGeo(safeMerge(ironParts)), ironMat);
    crane.add(im);

    // Suspended swaying wooden cargo crate hanging below tip pulley
    const pivot = new THREE.Group();
    pivot.position.set(tipX, tipY - 0.22, 0);
    const ropeDrop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 5)), ropeMat);
    ropeDrop.position.set(0, -1.18, 0);
    pivot.add(ropeDrop);
    const loadCrate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.92, 1.05)), plankDeckMat);
    loadCrate.position.set(0, -2.55, 0);
    loadCrate.castShadow = false;
    pivot.add(loadCrate);
    const strap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.08, 1.1)), ropeMat);
    strap.position.set(0, -2.55, 0);
    pivot.add(strap);
    crane.add(pivot);
    hangingLoadPivot = pivot;

    group.add(crane);
  }

  // =========================================================================
  // 6. RUGGED COASTAL BOULDERS & BREAKWATER ROCK ARMORING (InstancedMesh)
  // =========================================================================
  if (HARBOR_BOULDERS.length > 0) {
    const rockBase = trackGeo(new THREE.DodecahedronGeometry(1, 1));
    const rPos = rockBase.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const vx = rPos.getX(i);
      const vy = rPos.getY(i);
      const vz = rPos.getZ(i);
      const n = 0.86 + seeded(vx * 11.3 + vy * 17.7 + vz * 23.1) * 0.28;
      rPos.setXYZ(i, vx * n, vy * (vy < 0 ? 0.65 : 0.92) * n, vz * n);
    }
    rockBase.computeVertexNormals();
    const rockInst = new THREE.InstancedMesh(rockBase, boulderMat, HARBOR_BOULDERS.length);
    rockInst.castShadow = false;
    rockInst.receiveShadow = true;
    for (let i = 0; i < HARBOR_BOULDERS.length; i++) {
      const b = HARBOR_BOULDERS[i];
      _euler.set(0, b.yaw, 0);
      _quat.setFromEuler(_euler);
      _pos.set(b.x, b.y, b.z);
      _scl.set(b.rx, b.ry, b.rz);
      _mat.compose(_pos, _quat, _scl);
      rockInst.setMatrixAt(i, _mat);
      const cVal = b.moss ? 0x626b5c : 0x5c6062;
      rockInst.setColorAt(i, _color.setHex(cVal));
      foamRingData.push({ x: b.x, z: b.z, scale: Math.max(b.rx, b.rz) * 1.45 });
    }
    rockInst.instanceMatrix.needsUpdate = true;
    if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
    group.add(rockInst);
  }

  // =========================================================================
  // 7. DETAILED PORT PROPS (Barrels, Diagonal Crates, Sack Piles, Ropes, Anchors, Bollards, Baskets)
  // =========================================================================
  const byKind = (k: string) => HARBOR_PROPS.filter((p) => p.kind === k);

  // Iron-banded wooden barrels (Lathe stave profile)
  const barrels = byKind('barrel');
  if (barrels.length > 0) {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.35, 0.24),
      new THREE.Vector2(0.36, 0.44),
      new THREE.Vector2(0.33, 0.68),
      new THREE.Vector2(0.27, 0.88),
      new THREE.Vector2(0, 0.88),
    ];
    const bGeo = trackGeo(new THREE.LatheGeometry(pts, 10));
    const bInst = new THREE.InstancedMesh(bGeo, plankDeckMat, barrels.length);
    bInst.castShadow = false;
    bInst.receiveShadow = true;
    const hoopGeo = trackGeo(
      safeMerge([
        (() => {
          const g = new THREE.CylinderGeometry(0.34, 0.34, 0.055, 10, 1, true);
          g.translate(0, 0.2, 0);
          return g;
        })(),
        (() => {
          const g = new THREE.CylinderGeometry(0.34, 0.34, 0.055, 10, 1, true);
          g.translate(0, 0.68, 0);
          return g;
        })(),
      ])
    );
    const hInst = new THREE.InstancedMesh(hoopGeo, ironMat, barrels.length);
    for (let i = 0; i < barrels.length; i++) {
      const p = barrels[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      bInst.setMatrixAt(i, _mat);
      hInst.setMatrixAt(i, _mat);
    }
    bInst.instanceMatrix.needsUpdate = true;
    hInst.instanceMatrix.needsUpdate = true;
    group.add(bInst, hInst);
  }

  // Framed wooden crates with diagonal X-slat braces
  const crates = byKind('crate');
  if (crates.length > 0) {
    const cGeo = trackGeo(new THREE.BoxGeometry(0.86, 0.82, 0.86));
    cGeo.translate(0, 0.41, 0);
    const cInst = new THREE.InstancedMesh(cGeo, plankDeckMat, crates.length);
    cInst.castShadow = false;
    cInst.receiveShadow = true;

    const frameParts: THREE.BufferGeometry[] = [];
    for (const sx of [-0.41, 0.41]) {
      for (const sz of [-0.41, 0.41]) frameParts.push(boxGeo(0.08, 0.85, 0.08, sx, 0.425, sz));
    }
    for (const sy of [0.06, 0.78]) {
      frameParts.push(boxGeo(0.9, 0.08, 0.9, 0, sy, 0));
    }
    // Diagonal cross-braces on front & back
    frameParts.push(boxGeo(0.96, 0.08, 0.05, 0, 0.42, 0.43, 0, 0, 0.72));
    frameParts.push(boxGeo(0.96, 0.08, 0.05, 0, 0.42, -0.43, 0, 0, -0.72));
    const fInst = new THREE.InstancedMesh(trackGeo(safeMerge(frameParts)), darkTimberMat, crates.length);

    for (let i = 0; i < crates.length; i++) {
      const p = crates[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      cInst.setMatrixAt(i, _mat);
      fInst.setMatrixAt(i, _mat);
    }
    cInst.instanceMatrix.needsUpdate = true;
    fInst.instanceMatrix.needsUpdate = true;
    group.add(cInst, fInst);
  }

  // Irregular slumped burlap sack piles (3 organic sacks per cluster)
  const sacks = byKind('sack');
  if (sacks.length > 0) {
    const sParts: THREE.BufferGeometry[] = [];
    for (const [ox, oz, oy, sx, sy, sz, rot] of [
      [-0.22, -0.1, 0.24, 0.42, 0.28, 0.34, 0.2],
      [0.24, 0.14, 0.22, 0.38, 0.25, 0.32, -0.35],
      [0.02, 0.02, 0.5, 0.36, 0.24, 0.3, 0.6],
    ]) {
      const g = new THREE.SphereGeometry(1, 8, 6);
      g.scale(sx, sy, sz);
      g.rotateY(rot);
      g.translate(ox, oy, oz);
      sParts.push(g);
    }
    const sInst = new THREE.InstancedMesh(trackGeo(safeMerge(sParts)), burlapMat, sacks.length);
    sInst.castShadow = false;
    sInst.receiveShadow = true;
    for (let i = 0; i < sacks.length; i++) {
      const p = sacks[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      sInst.setMatrixAt(i, _mat);
    }
    sInst.instanceMatrix.needsUpdate = true;
    group.add(sInst);
  }

  // Thick coiled hemp rope stacks
  const ropes = byKind('rope');
  if (ropes.length > 0) {
    const rParts: THREE.BufferGeometry[] = [];
    for (let layer = 0; layer < 3; layer++) {
      const tor = new THREE.TorusGeometry(0.32 - layer * 0.055, 0.068, 6, 14);
      tor.rotateX(Math.PI * 0.5);
      tor.translate(0, 0.065 + layer * 0.095, 0);
      rParts.push(tor);
    }
    const rInst = new THREE.InstancedMesh(trackGeo(safeMerge(rParts)), ropeMat, ropes.length);
    for (let i = 0; i < ropes.length; i++) {
      const p = ropes[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      rInst.setMatrixAt(i, _mat);
    }
    rInst.instanceMatrix.needsUpdate = true;
    group.add(rInst);
  }

  // Cast-iron mooring bollards
  const bollards = byKind('bollard');
  if (bollards.length > 0) {
    const blParts = [
      (() => {
        const g = new THREE.CylinderGeometry(0.24, 0.28, 0.14, 8);
        g.translate(0, 0.07, 0);
        return g;
      })(),
      (() => {
        const g = new THREE.CylinderGeometry(0.16, 0.19, 0.52, 8);
        g.translate(0, 0.36, 0);
        return g;
      })(),
      (() => {
        const g = new THREE.CylinderGeometry(0.22, 0.2, 0.12, 8);
        g.translate(0, 0.62, 0);
        return g;
      })(),
    ];
    const blInst = new THREE.InstancedMesh(trackGeo(safeMerge(blParts)), ironMat, bollards.length);
    blInst.castShadow = false;
    for (let i = 0; i < bollards.length; i++) {
      const p = bollards[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      blInst.setMatrixAt(i, _mat);
    }
    blInst.instanceMatrix.needsUpdate = true;
    group.add(blInst);
  }

  // Forged-iron ship anchors resting on stone
  const anchors = byKind('anchor');
  if (anchors.length > 0) {
    const aParts: THREE.BufferGeometry[] = [
      boxGeo(0.16, 1.35, 0.16, 0, 0.14, 0, Math.PI * 0.5, 0, 0),
      boxGeo(0.75, 0.14, 0.14, 0, 0.14, -0.45),
      (() => {
        const g = new THREE.TorusGeometry(0.45, 0.08, 6, 10, Math.PI);
        g.rotateX(Math.PI * 0.5);
        g.translate(0, 0.14, 0.6);
        return g;
      })(),
      (() => {
        const g = new THREE.TorusGeometry(0.14, 0.04, 6, 10);
        g.rotateX(Math.PI * 0.5);
        g.translate(0, 0.14, -0.76);
        return g;
      })(),
    ];
    const aInst = new THREE.InstancedMesh(trackGeo(safeMerge(aParts)), ironMat, anchors.length);
    aInst.castShadow = false;
    for (let i = 0; i < anchors.length; i++) {
      const p = anchors[i];
      _euler.set(0, p.rot, 0.08);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      aInst.setMatrixAt(i, _mat);
    }
    aInst.instanceMatrix.needsUpdate = true;
    group.add(aInst);
  }

  // Woven fisherman's baskets
  const baskets = byKind('basket');
  if (baskets.length > 0) {
    const bkGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.44, 9));
    bkGeo.translate(0, 0.22, 0);
    const bkInst = new THREE.InstancedMesh(bkGeo, burlapMat, baskets.length);
    bkInst.castShadow = false;
    for (let i = 0; i < baskets.length; i++) {
      const p = baskets[i];
      _euler.set(0, p.rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(p.x, p.y, p.z);
      _scl.setScalar(p.scale);
      _mat.compose(_pos, _quat, _scl);
      bkInst.setMatrixAt(i, _mat);
    }
    bkInst.instanceMatrix.needsUpdate = true;
    group.add(bkInst);
  }

  // =========================================================================
  // 8. WROUGHT-IRON HARBOR LANTERN POSTS (Emissive Glass + Glow Sprite, ZERO PointLight!)
  // =========================================================================
  for (let i = 0; i < HARBOR_LANTERNS.length; i++) {
    const l = HARBOR_LANTERNS[i];
    const lp = new THREE.Group();
    lp.position.set(l.x, l.y, l.z);
    lp.rotation.y = l.yaw;

    const ironParts = [
      boxGeo(0.28, 0.14, 0.28, 0, 0.07, 0),
      boxGeo(0.11, l.height, 0.11, 0, l.height * 0.5, 0),
      boxGeo(0.68, 0.08, 0.08, 0.3, l.height - 0.12, 0),
      boxGeo(0.42, 0.06, 0.06, 0.18, l.height - 0.32, 0, 0, 0, 0.72),
      // Cage hood
      (() => {
        const g = new THREE.ConeGeometry(0.2, 0.18, 4);
        g.rotateY(Math.PI * 0.25);
        g.translate(0.58, l.height - 0.22, 0);
        return g;
      })(),
    ];
    const im = new THREE.Mesh(trackGeo(safeMerge(ironParts)), ironMat);
    im.castShadow = false;
    lp.add(im);

    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.28, 0.19)), lanternGlassMat);
    glass.position.set(0.58, l.height - 0.42, 0);
    lp.add(glass);

    const spr = new THREE.Sprite(glowSpriteMat);
    spr.position.set(0.58, l.height - 0.42, 0);
    const bScale = 2.6;
    spr.scale.set(bScale, bScale, 1);
    lp.add(spr);
    lanternSprites.push({ sprite: spr, baseScale: bScale, phase: i * 1.15 });

    group.add(lp);
  }

  // =========================================================================
  // 9. LARGE DOCKED SHIP (Walkable Deck, Stub Masts, Unobstructed 45° Camera)
  // =========================================================================
  const shipGroup = buildDockedShip(
    darkTimberMat,
    plankDeckMat,
    wetPilingMat,
    ironMat,
    sailMat,
    foamMat,
    trackGeo
  );
  group.add(shipGroup);

  // =========================================================================
  // 10. SMALL WOODEN ROWBOATS FLOATING ON REAL OCEAN SURFACE (-0.58)
  // =========================================================================
  const rowboats: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
  for (const rb of HARBOR_ROWBOATS) {
    const bg = new THREE.Group();
    const hullParts: THREE.BufferGeometry[] = [];
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.75, 0.08),
      new THREE.Vector2(0.95, 0.42),
    ];
    const body = new THREE.LatheGeometry(pts, 10);
    body.scale(0.88, 1.0, 2.05);
    hullParts.push(body);
    // Thwart wooden bench seats
    hullParts.push(boxGeo(1.38, 0.09, 0.34, 0, 0.32, -0.45));
    hullParts.push(boxGeo(1.32, 0.09, 0.34, 0, 0.32, 0.55));
    // Oar resting diagonally across seats
    hullParts.push(boxGeo(0.08, 0.06, 2.4, 0.28, 0.38, 0.05, 0, 0.22, 0));
    const bm = new THREE.Mesh(trackGeo(safeMerge(hullParts)), plankDeckMat);
    bm.castShadow = false;
    bg.add(bm);

    // Subtle waterline foam collar around floating boat
    const fGeo = trackGeo(new THREE.PlaneGeometry(2.6, 4.9));
    fGeo.rotateX(-Math.PI * 0.5);
    const fm = new THREE.Mesh(fGeo, foamMat);
    fm.position.set(0, -0.02, 0);
    bg.add(fm);

    const baseY = HARBOR_WATER_LEVEL + 0.04;
    bg.position.set(rb.x, baseY, rb.z);
    bg.rotation.y = rb.yaw;
    bg.scale.setScalar(rb.scale);
    group.add(bg);
    rowboats.push({ group: bg, baseY, phase: rb.phase });
  }

  // =========================================================================
  // 11. INSTANCED PALE SHORELINE FOAM COLLARS (Pilings & Breakwater Rocks)
  // =========================================================================
  if (foamRingData.length > 0) {
    const fPlane = trackGeo(new THREE.PlaneGeometry(1.15, 1.15));
    fPlane.rotateX(-Math.PI * 0.5);
    const fInst = new THREE.InstancedMesh(fPlane, foamMat, foamRingData.length);
    for (let i = 0; i < foamRingData.length; i++) {
      const fd = foamRingData[i];
      _euler.set(0, seeded(i * 17.3) * Math.PI * 2, 0);
      _quat.setFromEuler(_euler);
      _pos.set(fd.x, HARBOR_WATER_LEVEL + 0.032, fd.z);
      _scl.setScalar(fd.scale);
      _mat.compose(_pos, _quat, _scl);
      fInst.setMatrixAt(i, _mat);
    }
    fInst.instanceMatrix.needsUpdate = true;
    group.add(fInst);
  }

  // =========================================================================
  // 12. SUBTLE COASTAL MIST WISPS OVER SHELTERED DARK COVES
  // =========================================================================
  const mistPositions: Array<{ x: number; z: number; scale: number; phase: number }> = [
    { x: -36.5, z: 309.0, scale: 11.0, phase: 0.3 },
    { x: -20.5, z: 309.5, scale: 10.5, phase: 1.7 },
    { x: -5.5, z: 307.5, scale: 11.5, phase: 2.9 },
    { x: -12.5, z: 326.0, scale: 13.0, phase: 4.1 },
    { x: 24.5, z: 323.5, scale: 12.5, phase: 5.2 },
  ];
  const mistSprites: Array<{ sprite: THREE.Sprite; baseX: number; baseZ: number; phase: number }> = [];
  for (const mp of mistPositions) {
    const ms = new THREE.Sprite(mistMat);
    ms.position.set(mp.x, HARBOR_WATER_LEVEL + 1.15, mp.z);
    ms.scale.set(mp.scale, mp.scale * 0.45, 1);
    group.add(ms);
    mistSprites.push({ sprite: ms, baseX: mp.x, baseZ: mp.z, phase: mp.phase });
  }

  parentGroup.add(group);

  // Zero-GC per-frame coastal ambiance animation
  const update = (elapsed: number): void => {
    for (let i = 0; i < rowboats.length; i++) {
      const b = rowboats[i];
      b.group.position.y = b.baseY + Math.sin(elapsed * 1.15 + b.phase) * 0.065;
      b.group.rotation.z = Math.sin(elapsed * 0.85 + b.phase) * 0.036;
      b.group.rotation.x = Math.cos(elapsed * 0.95 + b.phase * 1.3) * 0.024;
    }
    if (hangingLoadPivot) {
      hangingLoadPivot.rotation.z = Math.sin(elapsed * 0.72) * 0.055;
      hangingLoadPivot.rotation.x = Math.cos(elapsed * 0.54) * 0.032;
    }
    for (let i = 0; i < lanternSprites.length; i++) {
      const ls = lanternSprites[i];
      const pulse = 1 + Math.sin(elapsed * 4.2 + ls.phase) * 0.085;
      ls.sprite.scale.set(ls.baseScale * pulse, ls.baseScale * pulse, 1);
    }
    for (let i = 0; i < mistSprites.length; i++) {
      const ms = mistSprites[i];
      ms.sprite.position.x = ms.baseX + Math.sin(elapsed * 0.22 + ms.phase) * 1.4;
      ms.sprite.position.z = ms.baseZ + Math.cos(elapsed * 0.18 + ms.phase) * 0.85;
    }
  };

  const dispose = (): void => {
    parentGroup.remove(group);
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of Object.values(tex)) {
      if (Array.isArray(t)) {
        for (const sub of t) sub.dispose();
      } else {
        t.dispose();
      }
    }
  };

  return { group, update, dispose };
}
