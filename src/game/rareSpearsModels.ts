import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Rare (Blue) Spears:
 * 1) Lança de Sangue Negro (`wp_black_blood_spear`)
 * 2) Lança de Ritual (`wp_ritual_spear`)
 * 3) Lança de Gárgula (`wp_gargoyle_spear`)
 * 4) Lança Multifaceta (`wp_twinblade_spear`)
 * 5) Castiçal do Inquisitor (`wp_inquisitor_candlestick`)
 *
 * Also exports `createInquisitorProngModel(side)` for Castiçal do Inquisitor's
 * detached floating side prongs (zero PointLights, emissive glow only).
 *
 * Coordinate convention matches `commonSpearsModels.ts` / `uncommonSpearsModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the shaft.
 * - Butt extends along -Z (~ -0.92 .. -1.12); spearhead extends along +Z (~ +1.55 .. +2.05).
 * - Blade / glowing meshes carry `userData.isSwordBlade = true`.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy per-weapon construction.
 */

export const RARE_SPEAR_IDS = new Set<string>([
  'wp_black_blood_spear',
  'wp_ritual_spear',
  'wp_gargoyle_spear',
  'wp_twinblade_spear',
  'wp_inquisitor_candlestick',
]);

const _texCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTex(
  key: string,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void
): THREE.CanvasTexture {
  const cached = _texCache.get(key);
  if (cached) return cached;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _texCache.set(key, tex);
  return tex;
}

function getBlackBloodTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_black_blood', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#1e0b10');
    g.addColorStop(0.5, '#4b111b');
    g.addColorStop(1, '#120609');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(153,27,48,0.28)' : 'rgba(12,4,8,0.42)';
      ctx.fillRect((i * 23) % s, (i * 17) % s, 6 + (i % 14), 10 + (i % 24));
    }
    ctx.strokeStyle = 'rgba(220,38,68,0.25)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const x = (i * 19) % s;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + ((i % 2) * 2 - 1) * 10, s);
      ctx.stroke();
    }
  });
}

function getCrimsonWrapTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_crimson_wrap', (ctx, s) => {
    ctx.fillStyle = '#472529';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? '#693438' : '#2d1417';
      ctx.fillRect(0, y, s, 5);
      ctx.fillStyle = 'rgba(15,6,8,0.5)';
      ctx.fillRect(0, y + 5, s, 3);
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(180,145,140,0.14)';
      ctx.fillRect((i * 29) % s, (i * 13) % s, 8, 2);
    }
  });
}

function getRitualBoneBrassTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_ritual_bone', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#c6bd9d');
    g.addColorStop(0.5, '#8f8464');
    g.addColorStop(1, '#b8af8e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 72; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(245,238,214,0.22)' : 'rgba(54,47,34,0.26)';
      ctx.fillRect((i * 19) % s, (i * 31) % s, 10 + (i % 16), 2 + (i % 4));
    }
  });
}

function getGargoyleStoneIronTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_gargoyle_stone', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#62676f');
    g.addColorStop(0.5, '#31353b');
    g.addColorStop(1, '#4c5158');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 84; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(203,213,225,0.16)' : 'rgba(12,14,18,0.34)';
      ctx.fillRect((i * 27) % s, (i * 13) % s, 5 + (i % 12), 4 + (i % 8));
    }
  });
}

function getTwinbladeSteelTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_twinblade_steel', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#64748b');
    g.addColorStop(0.35, '#cbd5e1');
    g.addColorStop(0.55, '#f1f5f9');
    g.addColorStop(0.85, '#475569');
    g.addColorStop(1, '#94a3b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)';
      ctx.fillRect((i * 17) % s, 0, 1, s);
    }
  });
}

function getSilverCandelabrumTex(): THREE.CanvasTexture {
  return makeCachedTex('rsp_silver_candle', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#9fa6b0');
    g.addColorStop(0.45, '#e2e6ec');
    g.addColorStop(0.75, '#686e77');
    g.addColorStop(1, '#cfd5de');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,252,240,0.22)' : 'rgba(30,32,38,0.2)';
      ctx.fillRect((i * 23) % s, (i * 19) % s, 12 + (i % 14), 2);
    }
  });
}

function markBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * 1) Lança de Sangue Negro (`wp_black_blood_spear`) — dark ringed/nodular shaft,
 * wrapped dark-crimson collar, and split 3-prong blackened/crimson fork blade tip.
 */
function createBlackBloodSpearModel(): THREE.Group {
  const g = new THREE.Group();
  const bloodTex = getBlackBloodTex();
  const wrapTex = getCrimsonWrapTex();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x523b3f,
    map: wrapTex,
    roughness: 0.72,
    metalness: 0.34,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x3b262a,
    roughness: 0.58,
    metalness: 0.48,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x733c40,
    map: wrapTex,
    roughness: 0.85,
    metalness: 0.14,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x45121d,
    map: bloodTex,
    emissive: 0x3a0712,
    emissiveIntensity: 0.42,
    roughness: 0.32,
    metalness: 0.72,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x9f1239,
    emissive: 0x4c0519,
    emissiveIntensity: 0.48,
    roughness: 0.24,
    metalness: 0.82,
  });

  // Main long dark shaft (-0.98 .. +0.96)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.96, 10), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -0.01;
  shaft.castShadow = true;
  g.add(shaft);

  // Flared butt cap
  const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.056, 0.1, 10), nodeMat);
  butt.rotation.x = Math.PI / 2;
  butt.position.z = -1.01;
  g.add(butt);

  // Organic ringed nodules along the shaft
  const nodePositions = [-0.76, -0.52, -0.26, 0.04, 0.28, 0.52, 0.72];
  for (let i = 0; i < nodePositions.length; i++) {
    const r = i % 2 === 0 ? 0.038 : 0.034;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), nodeMat);
    knot.scale.set(1.0, 1.0, 1.35);
    knot.position.z = nodePositions[i];
    g.add(knot);
  }

  // Coiled sinew/cloth wrap collar at the neck
  const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.042, 0.28, 10), wrapMat);
  collarBase.rotation.x = Math.PI / 2;
  collarBase.position.z = 1.04;
  collarBase.castShadow = true;
  g.add(collarBase);

  for (let i = 0; i < 4; i++) {
    const z = 0.94 + i * 0.065;
    const r = 0.052 + i * 0.014;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 6, 12), wrapMat);
    ring.position.z = z;
    ring.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.18;
    g.add(ring);
  }

  // Split 3-prong blackened/crimson forked blades
  const createProng = (xOffset: number, len: number, width: number, tiltZ: number, zBase: number) => {
    const prong = new THREE.Group();
    prong.position.set(xOffset, 0, zBase);
    prong.rotation.y = tiltZ;

    const mainGeo = new THREE.ConeGeometry(width, len, 4);
    mainGeo.scale(0.55, 1.0, 1.0);
    mainGeo.rotateX(Math.PI / 2);
    const body = markBlade(new THREE.Mesh(mainGeo, bladeMat));
    body.position.z = len * 0.5;
    prong.add(body);

    const veinGeo = new THREE.ConeGeometry(width * 0.42, len * 0.96, 4);
    veinGeo.scale(0.5, 1.0, 1.0);
    veinGeo.rotateX(Math.PI / 2);
    const vein = markBlade(new THREE.Mesh(veinGeo, edgeMat));
    vein.position.set(0, 0.01, len * 0.52);
    prong.add(vein);

    // Jagged barb near base
    const barb = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.12, 4), bladeMat);
    barb.rotation.z = xOffset >= 0 ? -2.2 : 2.2;
    barb.position.set(xOffset >= 0 ? 0.025 : -0.025, 0, 0.1);
    prong.add(barb);

    return prong;
  };

  g.add(createProng(-0.072, 0.72, 0.048, -0.075, 1.15));
  g.add(createProng(0.072, 0.72, 0.048, 0.075, 1.15));
  // Shorter central dark-crimson split blade
  g.add(createProng(0, 0.56, 0.04, 0, 1.18));

  return g;
}

/**
 * 2) Lança de Ritual (`wp_ritual_spear`) — pale bone/aged-brass knotted shaft
 * with ornate hollow spiky halo/cage head topped by a long finial spike.
 */
function createRitualSpearModel(): THREE.Group {
  const g = new THREE.Group();
  const boneTex = getRitualBoneBrassTex();

  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xc2b99a,
    map: boneTex,
    roughness: 0.52,
    metalness: 0.32,
  });
  const agedBrassMat = new THREE.MeshStandardMaterial({
    color: 0x8e8363,
    map: boneTex,
    roughness: 0.42,
    metalness: 0.58,
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2b8,
    emissive: 0x2d291b,
    emissiveIntensity: 0.18,
    roughness: 0.3,
    metalness: 0.68,
  });

  // Knotted pale bone/brass shaft (-0.98 .. +0.94)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 1.92, 10), boneMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -0.02;
  shaft.castShadow = true;
  g.add(shaft);

  // Butt collar & finial
  const butt = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 8), agedBrassMat);
  butt.rotation.x = -Math.PI / 2;
  butt.position.z = -1.03;
  g.add(butt);

  // Jointed bone-like swellings
  for (const z of [-0.66, -0.22, 0.3, 0.72, 0.92]) {
    const joint = new THREE.Mesh(new THREE.DodecahedronGeometry(0.056, 0), agedBrassMat);
    joint.scale.set(0.95, 0.95, 1.25);
    joint.position.z = z;
    joint.castShadow = true;
    g.add(joint);
  }

  // Hollow spiky ritual halo/cage head centered at z = 1.24
  const head = new THREE.Group();
  head.position.z = 1.24;

  // Primary vertical oval ring in XY plane
  const ringA = markBlade(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 7, 16), agedBrassMat));
  ringA.scale.set(0.88, 1.18, 1.0);
  head.add(ringA);

  // Crossed hollow cage ring rotated 90 deg around Z
  const ringB = markBlade(new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 7, 16), boneMat));
  ringB.rotation.y = Math.PI / 2;
  ringB.scale.set(1.18, 0.92, 1.0);
  head.add(ringB);

  // Inner smaller eye ring
  const innerRing = markBlade(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 6, 12), agedBrassMat));
  innerRing.rotation.x = Math.PI / 2;
  head.add(innerRing);

  // Radiating ritual spikes around the cage
  const spikeDefs: Array<{ x: number; y: number; z: number; rx: number; ry: number; rz: number; h: number; r: number }> = [
    // Left & right wide main thorns
    { x: -0.25, y: 0, z: 0.02, rx: 0, ry: 0, rz: Math.PI / 2 - 0.16, h: 0.24, r: 0.032 },
    { x: 0.25, y: 0, z: 0.02, rx: 0, ry: 0, rz: -Math.PI / 2 + 0.16, h: 0.24, r: 0.032 },
    // Upper diagonal thorns
    { x: -0.17, y: 0.15, z: 0.1, rx: -0.45, ry: 0, rz: 0.72, h: 0.18, r: 0.024 },
    { x: 0.17, y: 0.15, z: 0.1, rx: -0.45, ry: 0, rz: -0.72, h: 0.18, r: 0.024 },
    // Lower backward thorns
    { x: -0.16, y: -0.13, z: -0.09, rx: 0.52, ry: 0, rz: 2.35, h: 0.17, r: 0.022 },
    { x: 0.16, y: -0.13, z: -0.09, rx: 0.52, ry: 0, rz: -2.35, h: 0.17, r: 0.022 },
    // Dorsal/ventral cage thorns
    { x: 0, y: 0.22, z: 0, rx: 0.18, ry: 0, rz: 0, h: 0.15, r: 0.022 },
    { x: 0, y: -0.22, z: 0, rx: Math.PI - 0.18, ry: 0, rz: 0, h: 0.15, r: 0.022 },
  ];
  for (const s of spikeDefs) {
    const sp = markBlade(new THREE.Mesh(new THREE.ConeGeometry(s.r, s.h, 5), spikeMat));
    sp.position.set(s.x, s.y, s.z);
    sp.rotation.set(s.rx, s.ry, s.rz);
    head.add(sp);
  }

  // Long piercing finial spike at +Z
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.068, 0.14, 8), agedBrassMat);
  neck.rotation.x = Math.PI / 2;
  neck.position.z = 0.21;
  head.add(neck);

  const finialGeo = new THREE.ConeGeometry(0.046, 0.44, 6);
  finialGeo.rotateX(Math.PI / 2);
  const finial = markBlade(new THREE.Mesh(finialGeo, spikeMat));
  finial.position.z = 0.48;
  head.add(finial);

  g.add(head);
  return g;
}

/**
 * 3) Lança de Gárgula (`wp_gargoyle_spear`) — gothic dark stone/iron lance
 * with thin tapered butt, fluted flared bell/gargoyle guard collar,
 * and very long slender tapering needle tip.
 */
function createGargoyleSpearModel(): THREE.Group {
  const g = new THREE.Group();
  const stoneTex = getGargoyleStoneIronTex();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x5c626c,
    map: stoneTex,
    roughness: 0.62,
    metalness: 0.42,
  });
  const ironDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2e3239,
    map: stoneTex,
    roughness: 0.46,
    metalness: 0.68,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x8f96a3,
    map: stoneTex,
    roughness: 0.28,
    metalness: 0.8,
  });

  // Thin tapered tail shaft behind grip (-0.86 .. +0.18)
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 1.04, 8), tipMat);
  tail.rotation.x = Math.PI / 2;
  tail.position.z = -0.34;
  tail.castShadow = true;
  g.add(tail);

  // Small tail pommel band
  const pommelBand = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 10), ironDarkMat);
  pommelBand.position.z = -0.68;
  g.add(pommelBand);

  // Fluted flared bell/gargoyle guard collar (+0.16 .. +0.58)
  const bellPts = [
    new THREE.Vector2(0.028, 0),
    new THREE.Vector2(0.145, 0.05),
    new THREE.Vector2(0.115, 0.14),
    new THREE.Vector2(0.095, 0.24),
    new THREE.Vector2(0.125, 0.34),
    new THREE.Vector2(0.072, 0.44),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 10);
  bellGeo.rotateX(Math.PI / 2);
  const bell = new THREE.Mesh(bellGeo, stoneMat);
  bell.position.z = 0.16;
  bell.castShadow = true;
  g.add(bell);

  // Carved gothic flutes/ribs around the guard bell
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 0.34), ironDarkMat);
    rib.position.set(Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0.36);
    rib.rotation.z = a;
    g.add(rib);
  }

  // Heavy lower lance cone (+0.58 .. +1.28) with sculpted stone ring bands
  const lowerLanceGeo = new THREE.CylinderGeometry(0.036, 0.074, 0.72, 8);
  lowerLanceGeo.rotateX(Math.PI / 2);
  const lowerLance = markBlade(new THREE.Mesh(lowerLanceGeo, stoneMat));
  lowerLance.position.z = 0.94;
  g.add(lowerLance);

  for (const z of [0.76, 1.05, 1.28]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.058 - (z - 0.76) * 0.032, 0.014, 6, 8), ironDarkMat);
    band.position.z = z;
    g.add(band);
  }

  // Very long slender tapering gothic needle tip (+1.28 .. +2.06)
  const needleGeo = new THREE.ConeGeometry(0.036, 0.82, 6);
  needleGeo.rotateX(Math.PI / 2);
  const needle = markBlade(new THREE.Mesh(needleGeo, tipMat));
  needle.position.z = 1.68;
  g.add(needle);

  return g;
}

/**
 * 4) Lança Multifaceta (`wp_twinblade_spear`) — straight dark metallic central shaft
 * with two guard rings and two long sleek spear blades pointing both +Z and -Z.
 */
function createTwinbladeSpearModel(): THREE.Group {
  const g = new THREE.Group();
  const steelTex = getTwinbladeSteelTex();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x3b414c,
    roughness: 0.44,
    metalness: 0.74,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x525a67,
    roughness: 0.36,
    metalness: 0.82,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: steelTex,
    roughness: 0.22,
    metalness: 0.9,
  });

  // Straight dark metallic central grip shaft (-0.42 .. +0.42)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.86, 10), shaftMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.castShadow = true;
  g.add(shaft);

  // Two twinblade guard rings at ±0.42
  for (const dir of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 7, 12), guardMat);
    ring.position.z = dir * 0.42;
    g.add(ring);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.08, 8), guardMat);
    collar.rotation.x = dir * (Math.PI / 2);
    collar.position.z = dir * 0.46;
    g.add(collar);

    // Long sleek double-edged spear blade pointing outward along ±Z
    const bladeGeo = new THREE.ConeGeometry(0.044, 0.88, 4);
    bladeGeo.scale(0.36, 1.0, 1.0);
    bladeGeo.rotateX(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    const blade = markBlade(new THREE.Mesh(bladeGeo, bladeMat));
    blade.position.z = dir * 0.92;
    g.add(blade);

    // Inner fuller ridge bar for crisp silhouette
    const fuller = markBlade(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.024, 0.48), guardMat));
    fuller.position.z = dir * 0.72;
    g.add(fuller);
  }

  return g;
}

/**
 * Helper: builds one curved thorny side prong (with candle-cup spear tip)
 * used both inside `createInquisitorCandlestickModel()` AND as the detached
 * hovering shoulder weapon during Castiçal do Inquisitor's 30s skill.
 */
export function createInquisitorProngModel(side: -1 | 1): THREE.Group {
  const prong = new THREE.Group();
  const silverTex = getSilverCandelabrumTex();

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8d2,
    map: silverTex,
    roughness: 0.3,
    metalness: 0.84,
  });
  const darkSilverMat = new THREE.MeshStandardMaterial({
    color: 0x626973,
    map: silverTex,
    roughness: 0.46,
    metalness: 0.76,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0x4b5563,
    emissiveIntensity: 0.32,
    roughness: 0.18,
    metalness: 0.94,
  });

  // Curved S-arc arm sweeping outward in X and forward in +Z
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.02, 0, 0.0),
    new THREE.Vector3(side * 0.19, 0, 0.04),
    new THREE.Vector3(side * 0.28, 0, 0.24),
    new THREE.Vector3(side * 0.24, 0, 0.44),
    new THREE.Vector3(side * 0.34, 0, 0.56),
  ]);
  const arm = markBlade(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.024, 7, false), silverMat));
  prong.add(arm);

  // Small decorative thorns along the outer curve
  const thornOffsets = [
    { x: side * 0.18, z: 0.03, rz: -side * 1.9 },
    { x: side * 0.29, z: 0.18, rz: -side * 1.45 },
    { x: side * 0.29, z: 0.32, rz: -side * 1.2 },
    { x: side * 0.21, z: 0.17, rz: side * 1.55 },
  ];
  for (const t of thornOffsets) {
    const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.075, 4), darkSilverMat);
    thorn.position.set(t.x, 0, t.z);
    thorn.rotation.z = t.rz;
    prong.add(thorn);
  }

  // Ornate curl scroll under the candle cup
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 12, Math.PI * 1.4), darkSilverMat);
  scroll.position.set(side * 0.36, 0, 0.52);
  scroll.rotation.z = side > 0 ? 0.5 : Math.PI - 0.5;
  prong.add(scroll);

  // Flared candle cup collar
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.036, 0.06, 10), silverMat);
  cup.rotation.x = Math.PI / 2;
  cup.position.set(side * 0.34, 0, 0.6);
  cup.castShadow = true;
  prong.add(cup);

  // Sharp candle-spike spear tip pointing along +Z
  const spikeGeo = new THREE.ConeGeometry(0.032, 0.28, 6);
  spikeGeo.rotateX(Math.PI / 2);
  const spike = markBlade(new THREE.Mesh(spikeGeo, tipMat));
  spike.position.set(side * 0.34, 0, 0.77);
  prong.add(spike);

  return prong;
}

/**
 * 5) Castiçal do Inquisitor (`wp_inquisitor_candlestick`) — ornate silver/iron
 * candelabrum trident spear with segmented ringed shaft, pointed tail finial,
 * central spike prong with candle cup, and two separately addressable curved
 * thorny side prongs (`candlestickSideL` / `candlestickSideR`).
 */
function createInquisitorCandlestickModel(): THREE.Group {
  const g = new THREE.Group();
  const silverTex = getSilverCandelabrumTex();

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xbec5cf,
    map: silverTex,
    roughness: 0.32,
    metalness: 0.84,
  });
  const darkSilverMat = new THREE.MeshStandardMaterial({
    color: 0x5d646e,
    map: silverTex,
    roughness: 0.48,
    metalness: 0.75,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    emissive: 0x475569,
    emissiveIntensity: 0.26,
    roughness: 0.18,
    metalness: 0.94,
  });

  // Segmented ornate silver shaft (-0.98 .. +0.96)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 1.94, 10), silverMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -0.01;
  shaft.castShadow = true;
  g.add(shaft);

  // Decorative ringed knops along shaft
  for (const z of [-0.88, -0.68, -0.44, -0.18, 0.14, 0.42, 0.68, 0.92]) {
    const knop = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 6), darkSilverMat);
    knop.scale.set(1.0, 1.0, 0.68);
    knop.position.z = z;
    g.add(knop);

    const flange = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 6, 10), silverMat);
    flange.position.z = z;
    g.add(flange);
  }

  // Pointed tail finial (-Z)
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 6), darkSilverMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.z = -1.09;
  g.add(tail);

  // Central prong & candle cup (+0.96 .. +1.76)
  const centerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, 0.48, 8), silverMat);
  centerStem.rotation.x = Math.PI / 2;
  centerStem.position.z = 1.2;
  g.add(centerStem);

  const centerRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 10), darkSilverMat);
  centerRing.position.z = 1.22;
  g.add(centerRing);

  const centerCup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.038, 0.065, 10), silverMat);
  centerCup.rotation.x = Math.PI / 2;
  centerCup.position.z = 1.44;
  centerCup.castShadow = true;
  g.add(centerCup);

  const centerSpikeGeo = new THREE.ConeGeometry(0.034, 0.34, 6);
  centerSpikeGeo.rotateX(Math.PI / 2);
  const centerSpike = markBlade(new THREE.Mesh(centerSpikeGeo, tipMat));
  centerSpike.position.z = 1.63;
  g.add(centerSpike);

  // Separately addressable left & right curved thorny side prongs
  const sideL = createInquisitorProngModel(-1);
  sideL.name = 'candlestickSideL';
  sideL.position.z = 0.94;
  g.add(sideL);

  const sideR = createInquisitorProngModel(1);
  sideR.name = 'candlestickSideR';
  sideR.position.z = 0.94;
  g.add(sideR);

  return g;
}

export function createRareSpearModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_black_blood_spear':
      return createBlackBloodSpearModel();
    case 'wp_ritual_spear':
      return createRitualSpearModel();
    case 'wp_gargoyle_spear':
      return createGargoyleSpearModel();
    case 'wp_twinblade_spear':
      return createTwinbladeSpearModel();
    case 'wp_inquisitor_candlestick':
      return createInquisitorCandlestickModel();
    default:
      return null;
  }
}
