import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Uncommon (Green) Spears:
 * 1) Harpão Metálico (`wp_metal_harpoon`)
 * 2) Ferro de Solda (`wp_soldering_iron`)
 * 3) Arado Afiado (`wp_sharpened_plow`)
 * 4) Lança de Batalha (`wp_battle_spear`)
 * 5) Partisan (`wp_partisan`)
 *
 * Coordinate convention matches `commonSpearsModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the shaft.
 * - Butt extends along -Z (~ -0.92 .. -1.06); spearhead extends along +Z (~ +1.55 .. +1.92).
 * - Blade / glowing meshes carry `userData.isSwordBlade = true`.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy per-weapon construction.
 */

export const UNCOMMON_SPEAR_IDS = new Set<string>([
  'wp_metal_harpoon',
  'wp_soldering_iron',
  'wp_sharpened_plow',
  'wp_battle_spear',
  'wp_partisan',
]);

const _texCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTexture(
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
  if (ctx) {
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _texCache.set(key, tex);
  return tex;
}

function getDarkIronTex(): THREE.CanvasTexture {
  return makeCachedTexture('usp_dark_iron', (ctx, s) => {
    ctx.fillStyle = '#33363c';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 65; i++) {
      const y = (i * 19) % s;
      const x = (i * 37) % s;
      const w = 16 + ((i * 13) % 34);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(130,138,150,0.16)' : 'rgba(15,17,22,0.28)';
      ctx.fillRect(x, y, w, 2 + (i % 3));
    }
    ctx.strokeStyle = 'rgba(180,190,205,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i * 7) % s);
      ctx.lineTo(s, ((i * 7) + 14) % s);
      ctx.stroke();
    }
  });
}

function getBrushedSilverTex(): THREE.CanvasTexture {
  return makeCachedTexture('usp_brushed_silver', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, 0);
    g.addColorStop(0, '#7c8591');
    g.addColorStop(0.5, '#d7dde6');
    g.addColorStop(1, '#6f7885');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      const x = (i * 17) % s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(30,36,46,0.12)';
      ctx.fillRect(x, 0, 1, s);
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(25,30,38,0.16)';
      ctx.fillRect((i * 29) % s, (i * 43) % s, 10 + (i % 14), 1);
    }
  });
}

function getEmberIronTex(): THREE.CanvasTexture {
  return makeCachedTexture('usp_ember_iron', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#f97316');
    g.addColorStop(0.45, '#b45309');
    g.addColorStop(0.8, '#5c1f14');
    g.addColorStop(1, '#2b1614');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(253,186,116,0.22)' : 'rgba(38,14,10,0.34)';
      ctx.fillRect((i * 31) % s, (i * 19) % s, 8 + (i % 12), 3 + (i % 5));
    }
  });
}

function getReddishWoodTex(): THREE.CanvasTexture {
  return makeCachedTexture('usp_reddish_wood', (ctx, s) => {
    ctx.fillStyle = '#6c382c';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 72; i++) {
      const x = (i * 11) % s;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(138,76,58,0.34)' : 'rgba(42,18,14,0.32)';
      ctx.fillRect(x, 0, 2 + (i % 3), s);
    }
  });
}

function getDarkWrapTex(): THREE.CanvasTexture {
  return makeCachedTexture('usp_dark_wrap', (ctx, s) => {
    ctx.fillStyle = '#3b2e31';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 28; i++) {
      const x = (i * 9) % s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,70,74,0.36)' : 'rgba(22,16,18,0.42)';
      ctx.fillRect(x, 0, 4, s);
    }
    ctx.strokeStyle = 'rgba(18,12,14,0.45)';
    ctx.lineWidth = 2;
    for (let y = 8; y < s; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y + 6);
      ctx.stroke();
    }
  });
}

function shadow(mesh: THREE.Mesh): THREE.Mesh {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function tagBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Diamond-cross-section triangular blade extending along +Z (for Partisan & Battle Spear).
 */
function buildRidgedTriangularBlade(
  zBase: number,
  zShoulder: number,
  zTip: number,
  halfWidthBase: number,
  halfWidthShoulder: number,
  halfThickBase: number,
  halfThickShoulder: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    ua: [number, number],
    ub: [number, number],
    uc: [number, number]
  ) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...ua, ...ub, ...uc);
  };

  const r0: [number, number, number][] = [
    [0, halfThickBase, zBase],
    [halfWidthBase, 0, zBase],
    [0, -halfThickBase, zBase],
    [-halfWidthBase, 0, zBase],
  ];
  const r1: [number, number, number][] = [
    [0, halfThickShoulder, zShoulder],
    [halfWidthShoulder, 0, zShoulder],
    [0, -halfThickShoulder, zShoulder],
    [-halfWidthShoulder, 0, zShoulder],
  ];
  const tip: [number, number, number] = [0, 0, zTip];
  const baseCenter: [number, number, number] = [0, 0, zBase];

  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const u0 = i / 4;
    const u1 = (i + 1) / 4;
    pushTri(r0[i], r0[j], r1[j], [u0, 0], [u1, 0], [u1, 0.25]);
    pushTri(r0[i], r1[j], r1[i], [u0, 0], [u1, 0.25], [u0, 0.25]);
    pushTri(r1[i], r1[j], tip, [u0, 0.25], [u1, 0.25], [(u0 + u1) * 0.5, 1]);
    pushTri(baseCenter, r0[j], r0[i], [0.5, 0], [u1, 0], [u0, 0]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * 1) Harpão Metálico (`wp_metal_harpoon`)
 * 100% dark metallic iron/steel harpoon with irregular twisted shaft,
 * lateral metal tether loop/ring, serrated sharp barbs, and long conical point.
 */
export function createMetalHarpoonModel(): THREE.Group {
  const g = new THREE.Group();
  const ironTex = getDarkIronTex();

  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x3b3d42,
    map: ironTex,
    metalness: 0.84,
    roughness: 0.38,
    flatShading: true,
  });
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x6f747d,
    map: ironTex,
    metalness: 0.88,
    roughness: 0.26,
    flatShading: true,
  });

  // Irregular twisted iron shaft from -1.02 to +1.28
  const spinePts: THREE.Vector3[] = [
    new THREE.Vector3(0.0, 0.0, -1.02),
    new THREE.Vector3(0.015, -0.01, -0.58),
    new THREE.Vector3(-0.012, 0.012, -0.14),
    new THREE.Vector3(0.008, -0.006, 0.32),
    new THREE.Vector3(-0.014, 0.01, 0.68),
    new THREE.Vector3(0.016, -0.012, 0.96),
    new THREE.Vector3(0.0, 0.0, 1.28),
  ];
  const shaftCurve = new THREE.CatmullRomCurve3(spinePts);
  const shaft = shadow(new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 26, 0.028, 7, false), darkIronMat));
  g.add(shaft);

  // Subtle twisted ridge spiral along upper shaft neck (characteristic harpoon forging)
  const twistPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const z = 0.26 + t * 0.96;
    const ang = t * Math.PI * 5.2;
    const r = 0.036 - t * 0.008;
    twistPts.push(new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, z));
  }
  const twistMesh = shadow(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twistPts), 22, 0.012, 5, false), edgeMat)
  );
  g.add(twistMesh);

  // Bottom butt fork/hook ring
  const buttCap = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 6), edgeMat));
  buttCap.rotation.x = -Math.PI / 2;
  buttCap.position.z = -1.07;
  g.add(buttCap);

  const buttRing = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 5, 10), darkIronMat));
  buttRing.position.set(0.035, 0, -0.92);
  buttRing.rotation.y = Math.PI * 0.35;
  g.add(buttRing);

  // Lateral metal tether loop/ring near grip/lower-middle
  const tetherCollar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.08, 8), edgeMat));
  tetherCollar.rotation.x = Math.PI / 2;
  tetherCollar.position.z = -0.18;
  g.add(tetherCollar);

  const tetherLoopA = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.013, 6, 14), edgeMat));
  tetherLoopA.position.set(-0.095, 0.012, -0.06);
  tetherLoopA.rotation.set(0.32, 0.15, 0.1);
  g.add(tetherLoopA);

  const tetherLoopB = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 5, 12), darkIronMat));
  tetherLoopB.position.set(-0.072, -0.025, 0.02);
  tetherLoopB.rotation.set(-0.28, 0.55, 0.25);
  g.add(tetherLoopB);

  // Collar before barbed head
  const headCollar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.14, 7), darkIronMat));
  headCollar.rotation.x = Math.PI / 2;
  headCollar.position.z = 1.24;
  g.add(headCollar);

  // Small lateral forged spurs right below main barbs
  for (const s of [-1, 1] as const) {
    const spur = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.15, 4), edgeMat));
    spur.position.set(s * 0.055, 0, 1.02);
    spur.rotation.z = s * -2.25;
    spur.rotation.x = -0.18;
    g.add(spur);
  }

  // Row of serrated sharp barbs sloping backward along the upper neck
  for (let i = 0; i < 4; i++) {
    const bz = 1.16 + i * 0.095;
    const scale = 1 - i * 0.08;
    const barb = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.022 * scale, 0.19 * scale, 4), edgeMat));
    barb.position.set(0.058 * scale, 0, bz - 0.05);
    barb.rotation.z = -2.35;
    g.add(barb);

    if (i < 2) {
      const barbOpp = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.024 * scale, 0.22 * scale, 4), edgeMat));
      barbOpp.position.set(-0.068 * scale, 0, bz - 0.05);
      barbOpp.rotation.z = 2.3;
      g.add(barbOpp);
    }
  }

  // Long conical ribbed harpoon point
  const headGeo = new THREE.ConeGeometry(0.072, 0.56, 6);
  headGeo.rotateX(Math.PI / 2);
  const headMesh = tagBlade(new THREE.Mesh(headGeo, edgeMat));
  headMesh.position.z = 1.56;
  headMesh.scale.set(0.9, 1.08, 1);
  g.add(headMesh);

  // Ribbed dark bands on conical point
  for (const rz of [1.34, 1.44, 1.54]) {
    const r = 0.058 - (rz - 1.34) * 0.07;
    const band = shadow(new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 5, 8), darkIronMat));
    band.position.z = rz;
    g.add(band);
  }

  return g;
}

/**
 * 2) Ferro de Solda (`wp_soldering_iron`) — NO pedestal, ZERO PointLight
 * Long thin dark heated iron rod ending in a wide semicircular/arched ember-orange branding cage.
 */
export function createSolderingIronModel(): THREE.Group {
  const g = new THREE.Group();
  const emberTex = getEmberIronTex();
  const ironTex = getDarkIronTex();

  const rodMat = new THREE.MeshStandardMaterial({
    color: 0x3b231e,
    map: ironTex,
    emissive: 0x3b0d06,
    emissiveIntensity: 0.35,
    metalness: 0.78,
    roughness: 0.44,
    flatShading: true,
  });

  const hotIronMat = new THREE.MeshStandardMaterial({
    color: 0xc2410c,
    map: emberTex,
    emissive: 0xea580c,
    emissiveIntensity: 1.05,
    metalness: 0.45,
    roughness: 0.34,
    flatShading: true,
  });

  const brightEmberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    map: emberTex,
    emissive: 0xff6b00,
    emissiveIntensity: 1.45,
    metalness: 0.3,
    roughness: 0.25,
    flatShading: true,
  });

  // Long thin dark heated iron rod (-0.98 -> +1.12)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 2.1, 8), rodMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.07;
  g.add(shaft);

  // Subtle grip ring & butt tip
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.26, 8), rodMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.05;
  g.add(grip);

  const neckCollar = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.03, 0.09, 8), hotIronMat));
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.z = 1.12;
  g.add(neckCollar);

  // Semicircular/arched glowing branding cage head (+1.12 .. +1.64)
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0, 1.56),
    new THREE.Vector3(-0.29, 0, 1.32),
    new THREE.Vector3(-0.14, 0, 1.16),
    new THREE.Vector3(0.0, 0, 1.13),
    new THREE.Vector3(0.14, 0, 1.16),
    new THREE.Vector3(0.29, 0, 1.32),
    new THREE.Vector3(0.34, 0, 1.56),
  ]);
  const outerBow = tagBlade(new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 22, 0.026, 6, false), hotIronMat));
  g.add(outerBow);

  // Central heated spine running from collar to top rim
  const centerBar = tagBlade(new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.48), hotIronMat));
  centerBar.position.set(0, 0, 1.36);
  g.add(centerBar);

  // Wide oval/arched glowing top branding ring (perp to shaft at tip)
  const rimCurvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rimCurvePts.push(new THREE.Vector3(Math.cos(a) * 0.34, Math.sin(a) * 0.14, 1.56 + Math.abs(Math.sin(a)) * 0.02));
  }
  const topRing = tagBlade(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimCurvePts, true), 26, 0.028, 6, true), brightEmberMat)
  );
  g.add(topRing);

  // Inner parallel cross bar inside branding ring
  const midRingCurvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    midRingCurvePts.push(new THREE.Vector3(Math.cos(a) * 0.33, Math.sin(a) * 0.11, 1.47));
  }
  const midRing = tagBlade(
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midRingCurvePts, true), 20, 0.019, 5, true), hotIronMat)
  );
  g.add(midRing);

  return g;
}

/**
 * 3) Arado Afiado (`wp_sharpened_plow`) — NO pedestal
 * Straight dark iron/wood shaft with a wide worn dark-steel socket and 4 curved pointed prongs.
 */
export function createSharpenedPlowModel(): THREE.Group {
  const g = new THREE.Group();
  const ironTex = getDarkIronTex();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x524c48,
    map: ironTex,
    metalness: 0.45,
    roughness: 0.72,
    flatShading: true,
  });
  const wornSteelMat = new THREE.MeshStandardMaterial({
    color: 0x454341,
    map: ironTex,
    metalness: 0.78,
    roughness: 0.42,
    flatShading: true,
  });
  const prongTipMat = new THREE.MeshStandardMaterial({
    color: 0x7b7874,
    map: ironTex,
    metalness: 0.85,
    roughness: 0.3,
    flatShading: true,
  });

  // Straight dark shaft (-0.98 -> +0.86)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.84, 7), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -0.06;
  g.add(shaft);

  // Heavy cylindrical base collar
  const socketRing = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.14, 8), wornSteelMat));
  socketRing.rotation.x = Math.PI / 2;
  socketRing.position.z = 0.88;
  g.add(socketRing);

  // Wide flared ribbed plow/pitchfork socket plate (fanning from collar to crossbar)
  const socketGeo = new THREE.BoxGeometry(0.46, 0.085, 0.36);
  const posAttr = socketGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const z = posAttr.getZ(i);
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    // Taper narrow at z < 0 (rear collar), flare wide at z > 0 (prongs base)
    const t = (z + 0.18) / 0.36;
    const widthScale = 0.32 + t * 0.72;
    const ribCurve = Math.cos((x / 0.24) * Math.PI * 0.4) * 0.03;
    posAttr.setX(i, x * widthScale);
    posAttr.setY(i, y * (0.88 - t * 0.22) + ribCurve);
  }
  socketGeo.computeVertexNormals();
  const socketBody = shadow(new THREE.Mesh(socketGeo, wornSteelMat));
  socketBody.position.set(0, 0.0, 1.12);
  g.add(socketBody);

  // Fluted forged ribs along the wide socket face
  const prongXs = [-0.21, -0.07, 0.07, 0.21];
  for (const px of prongXs) {
    const rib = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.34, 6), wornSteelMat));
    rib.rotation.x = Math.PI / 2;
    rib.position.set(px * 0.72, 0.032, 1.12);
    rib.rotation.y = px * 0.55;
    g.add(rib);

    // Long curved pointed tine/prong curving slightly upward (Y+) and outward
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px * 0.94, 0.01, 1.24),
      new THREE.Vector3(px * 1.12, 0.065, 1.48),
      new THREE.Vector3(px * 1.16, 0.085, 1.72),
      new THREE.Vector3(px * 1.12, 0.055, 1.92),
    ]);
    const tine = tagBlade(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.016, 5, false), prongTipMat));
    g.add(tine);

    // Sharp conical tip at end of each prong
    const tip = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.14, 4), prongTipMat));
    tip.rotation.x = Math.PI / 2 + 0.14;
    tip.position.set(px * 1.12, 0.048, 1.98);
    g.add(tip);
  }

  return g;
}

/**
 * 4) Lança de Batalha (`wp_battle_spear`) — NO pedestal
 * Long dark military shaft, bulky dark cloth/leather pleated wrap on upper third,
 * ornate metal collar/socket, and long silver pointed blade with small lugs/wings at base.
 */
export function createBattleSpearModel(): THREE.Group {
  const g = new THREE.Group();
  const silverTex = getBrushedSilverTex();
  const wrapTex = getDarkWrapTex();
  const ironTex = getDarkIronTex();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x4f4540,
    map: ironTex,
    metalness: 0.25,
    roughness: 0.78,
    flatShading: true,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x423336,
    map: wrapTex,
    metalness: 0.08,
    roughness: 0.92,
    flatShading: true,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x8f949c,
    map: silverTex,
    metalness: 0.84,
    roughness: 0.3,
    flatShading: true,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6e0,
    map: silverTex,
    metalness: 0.9,
    roughness: 0.2,
    flatShading: true,
  });

  // Long dark military shaft (-1.04 -> +1.06)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 2.1, 8), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.01;
  g.add(shaft);

  // Bulky pleated dark cloth/leather wrap on upper third (0.28 -> 0.84)
  const wrapPts: THREE.Vector2[] = [
    new THREE.Vector2(0.038, 0.24),
    new THREE.Vector2(0.092, 0.34),
    new THREE.Vector2(0.118, 0.48),
    new THREE.Vector2(0.105, 0.62),
    new THREE.Vector2(0.072, 0.76),
    new THREE.Vector2(0.044, 0.85),
  ];
  const wrapGeo = new THREE.LatheGeometry(wrapPts, 9);
  wrapGeo.rotateX(Math.PI / 2);
  // Subtle pleated folds for authentic silhouette
  const wPos = wrapGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < wPos.count; i++) {
    const x = wPos.getX(i);
    const y = wPos.getY(i);
    const r = Math.hypot(x, y);
    if (r > 0.05) {
      const ang = Math.atan2(y, x);
      const fold = 1 + Math.sin(ang * 5) * 0.12;
      wPos.setX(i, x * fold);
      wPos.setY(i, y * fold);
    }
  }
  wrapGeo.computeVertexNormals();
  const wrapMesh = shadow(new THREE.Mesh(wrapGeo, wrapMat));
  g.add(wrapMesh);

  // Tight strap band above wrap
  const upperBand = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.12, 8), wrapMat));
  upperBand.rotation.x = Math.PI / 2;
  upperBand.position.z = 0.9;
  g.add(upperBand);

  // Ornate tapered steel socket collar
  const socket = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.056, 0.34, 8), collarMat));
  socket.rotation.x = Math.PI / 2;
  socket.position.z = 1.12;
  g.add(socket);

  const guardRing = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.012, 6, 12), collarMat));
  guardRing.position.z = 0.97;
  g.add(guardRing);

  // Small lateral lugs/wings at blade base
  for (const s of [-1, 1] as const) {
    const lug = tagBlade(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.06), collarMat));
    lug.position.set(s * 0.055, 0, 1.3);
    lug.rotation.y = s * -0.4;
    g.add(lug);
  }

  // Long silver pointed blade (+1.28 -> +1.96)
  const bladeGeo = buildRidgedTriangularBlade(1.26, 1.4, 1.98, 0.045, 0.072, 0.02, 0.022);
  const blade = tagBlade(new THREE.Mesh(bladeGeo, bladeMat));
  g.add(blade);

  return g;
}

/**
 * 5) Partisan (`wp_partisan`) — NO pedestal
 * Straight reddish-brown wood shaft, polished steel socket collar,
 * and large wide triangular silver blade with crisp central ridge.
 */
export function createPartisanModel(): THREE.Group {
  const g = new THREE.Group();
  const woodTex = getReddishWoodTex();
  const silverTex = getBrushedSilverTex();

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x7a4033,
    map: woodTex,
    metalness: 0.05,
    roughness: 0.8,
  });
  const socketMat = new THREE.MeshStandardMaterial({
    color: 0x9fa7b2,
    map: silverTex,
    metalness: 0.86,
    roughness: 0.28,
    flatShading: true,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec,
    map: silverTex,
    metalness: 0.92,
    roughness: 0.18,
    flatShading: true,
  });

  // Straight reddish-brown wood shaft (-1.04 -> +0.86)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.9, 8), woodMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -0.09;
  g.add(shaft);

  // Subtle pommel ferrule at butt
  const buttFerrule = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.1, 8), socketMat));
  buttFerrule.rotation.x = Math.PI / 2;
  buttFerrule.position.z = -1.04;
  g.add(buttFerrule);

  // Polished steel tapered socket collar (+0.82 -> +1.18)
  const socket = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.34, 8), socketMat));
  socket.rotation.x = Math.PI / 2;
  socket.position.z = 0.98;
  g.add(socket);

  const socketFlare = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.09, 8), socketMat));
  socketFlare.rotation.x = Math.PI / 2;
  socketFlare.position.z = 0.83;
  g.add(socketFlare);

  const bladeGuardRing = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.05), socketMat));
  bladeGuardRing.position.z = 1.15;
  g.add(bladeGuardRing);

  // Large wide triangular silver blade (+1.14 -> +2.06) with prominent central ridge
  const bladeGeo = buildRidgedTriangularBlade(1.14, 1.24, 2.06, 0.145, 0.19, 0.028, 0.032);
  const blade = tagBlade(new THREE.Mesh(bladeGeo, bladeMat));
  g.add(blade);

  // Subtle central fuller ridge for specular glint
  const ridge = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.84, 4), socketMat));
  ridge.rotation.x = Math.PI / 2;
  ridge.scale.set(0.75, 1.15, 1);
  ridge.position.z = 1.56;
  g.add(ridge);

  return g;
}

export function createUncommonSpearModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_metal_harpoon':
      return createMetalHarpoonModel();
    case 'wp_soldering_iron':
      return createSolderingIronModel();
    case 'wp_sharpened_plow':
      return createSharpenedPlowModel();
    case 'wp_battle_spear':
      return createBattleSpearModel();
    case 'wp_partisan':
      return createPartisanModel();
    default:
      return null;
  }
}
