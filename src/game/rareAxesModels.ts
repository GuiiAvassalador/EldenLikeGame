import * as THREE from 'three';

/**
 * Procedural 3D models for the 5 Rare (Blue) Axes:
 * 1) Machado de Ossos (`wp_bone_axe`)
 * 2) Machado da Geada (`wp_frost_axe`)
 * 3) Machado Real (`wp_royal_axe`) + conjured Light energy replica (`createRoyalLightAxeModel`)
 * 4) Maça Grande (`wp_great_mace`)
 * 5) Estrela da Manhã (`wp_morning_star`)
 *
 * Also exports `createGroundBoneSpikeCluster()` for Machado de Ossos's erupting bone spikes.
 *
 * Coordinate convention matches `commonAxesModels.ts` / `uncommonAxesModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the haft.
 * - Butt/pommel extends along -Z; axe/mace head sits along +Z.
 * - Primary cutting edge extends along -X; counterweight/horn/2nd blade along +X.
 * - Blade/impact meshes carry `userData.isSwordBlade = true`.
 * - ZERO dynamic PointLights (emissive materials only).
 * - Module-level 128x128 CanvasTexture cache + lazy construction on demand.
 */

export const RARE_AXE_IDS = new Set<string>([
  'wp_bone_axe',
  'wp_frost_axe',
  'wp_royal_axe',
  'wp_great_mace',
  'wp_morning_star',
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

function getAgedBoneTex(): THREE.CanvasTexture {
  return makeCachedTex('rax_aged_bone', (ctx, s) => {
    ctx.fillStyle = '#c4baa8';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(232,226,214,0.28)' : 'rgba(62,56,48,0.26)';
      ctx.fillRect((i * 29) % s, (i * 19) % s, 8 + (i % 16), 2 + (i % 5));
    }
    ctx.strokeStyle = 'rgba(42,36,30,0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const sx = (i * 23) % s;
      const sy = (i * 37) % s;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 10, sy + 14);
      ctx.lineTo(sx + 20, sy + 8);
      ctx.stroke();
    }
  });
}

function getFrostCrystalTex(): THREE.CanvasTexture {
  return makeCachedTex('rax_frost_crystal', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#bae6fd');
    g.addColorStop(0.5, '#64748b');
    g.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(240,249,255,0.34)' : 'rgba(30,58,82,0.22)';
      ctx.beginPath();
      const x = (i * 31) % s;
      const y = (i * 17) % s;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 12, y - 6);
      ctx.lineTo(x + 18, y + 10);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function getRoyalBronzeTex(): THREE.CanvasTexture {
  return makeCachedTex('rax_royal_bronze', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#5a4d3a');
    g.addColorStop(0.5, '#3b3329');
    g.addColorStop(1, '#6b5a41');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 52; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196,164,104,0.16)' : 'rgba(20,16,12,0.32)';
      ctx.fillRect((i * 23) % s, (i * 41) % s, 10 + (i % 18), 2 + (i % 3));
    }
  });
}

function getGraphiteSteelTex(): THREE.CanvasTexture {
  return makeCachedTex('rax_graphite_steel', (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#4d525c');
    g.addColorStop(0.5, '#25282e');
    g.addColorStop(1, '#585e69');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 56; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(226,232,240,0.18)' : 'rgba(10,12,16,0.28)';
      ctx.fillRect((i * 19) % s, (i * 29) % s, 16 + (i % 24), 2);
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

/** Deterministic watertight rock/skull vertex bump (zero cracks on non-indexed geometries). */
function sculptWatertight(geo: THREE.BufferGeometry, amp: number, freq: number): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const qx = Math.round(vx * 1000) / 1000;
    const qy = Math.round(vy * 1000) / 1000;
    const qz = Math.round(vz * 1000) / 1000;
    const n =
      Math.sin(qx * freq * 1.13 + qy * freq * 0.77 + qz * freq * 1.41) *
      Math.cos(qx * freq * 0.69 - qy * freq * 1.31 + qz * freq * 0.93);
    const s = 1 + n * amp;
    pos.setXYZ(i, vx * s, vy * s, vz * s);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/** 1) Machado de Ossos (`wp_bone_axe`) — gnarled bone haft, skull cluster head, curved rear horn. */
export function createBoneAxeModel(): THREE.Group {
  const g = new THREE.Group();
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.9,
    metalness: 0.08,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    map: getAgedBoneTex(),
    color: 0xd8cfc0,
    roughness: 0.82,
    metalness: 0.06,
  });
  const darkHornMat = new THREE.MeshStandardMaterial({
    color: 0x26211f,
    roughness: 0.76,
    metalness: 0.14,
  });
  const socketMat = new THREE.MeshStandardMaterial({
    color: 0x161210,
    roughness: 0.95,
    metalness: 0.02,
  });

  // Crooked gnarled haft along Z (-0.54..+0.96)
  const haftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.56),
    new THREE.Vector3(0.028, 0.01, -0.18),
    new THREE.Vector3(-0.022, -0.012, 0.25),
    new THREE.Vector3(0.03, 0.01, 0.62),
    new THREE.Vector3(0, 0, 0.98),
  ]);
  const haft = shadow(new THREE.Mesh(new THREE.TubeGeometry(haftCurve, 12, 0.04, 7, false), darkWoodMat));
  g.add(haft);

  // Knots/vertebrae bumps along the shaft
  for (const [bx, bz, r] of [
    [0.01, -0.44, 0.064],
    [0.024, -0.15, 0.056],
    [-0.02, 0.24, 0.058],
    [0.028, 0.6, 0.062],
  ] as [number, number, number][]) {
    const knot = shadow(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 0.08, 7), boneMat));
    knot.rotation.x = Math.PI / 2;
    knot.position.set(bx, 0, bz);
    g.add(knot);
  }

  // Pointed butt spike (-Z)
  const butt = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 6), darkHornMat));
  butt.rotation.x = -Math.PI / 2;
  butt.position.z = -0.62;
  g.add(butt);

  // Bulky fused skull cluster head (+Z)
  const mainSkullGeo = new THREE.IcosahedronGeometry(0.24, 1);
  sculptWatertight(mainSkullGeo, 0.14, 7.2);
  const mainSkull = tagBlade(new THREE.Mesh(mainSkullGeo, boneMat));
  mainSkull.scale.set(1.22, 0.82, 1.32);
  mainSkull.position.set(-0.08, 0, 0.98);
  g.add(mainSkull);

  // Side skull lobes & brow ridges forming the macabre axe face (-X)
  for (const [ox, oy, oz, sx, sy, sz] of [
    [-0.22, 0.04, 1.06, 0.16, 0.12, 0.19],
    [-0.24, -0.05, 0.88, 0.15, 0.11, 0.16],
    [0.08, 0.05, 1.04, 0.15, 0.12, 0.17],
    [0.06, -0.05, 0.9, 0.13, 0.11, 0.15],
  ] as [number, number, number, number, number, number][]) {
    const sGeo = new THREE.DodecahedronGeometry(sx, 0);
    sculptWatertight(sGeo, 0.1, 8.5);
    const skull = tagBlade(new THREE.Mesh(sGeo, boneMat));
    skull.scale.set(1.1, sy / sx, sz / sx);
    skull.position.set(ox, oy, oz);
    g.add(skull);
  }

  // Serrated bone ridge crest along cutting front (-X)
  for (let i = 0; i < 4; i++) {
    const tooth = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 5), boneMat));
    tooth.rotation.z = Math.PI / 2;
    tooth.position.set(-0.34, 0, 0.8 + i * 0.12);
    g.add(tooth);
  }

  // Hollow dark eye sockets on both faces
  for (const side of [-1, 1]) {
    for (const ez of [0.95, 1.08]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 5), socketMat);
      eye.scale.set(1.1, 0.5, 0.9);
      eye.position.set(-0.16 + (ez > 1 ? 0.04 : 0), side * 0.155, ez);
      g.add(eye);
    }
  }

  // Curved dark horn / rib projecting out the back (+X)
  const hornCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0, 0.96),
    new THREE.Vector3(0.28, 0, 1.04),
    new THREE.Vector3(0.46, 0, 1.22),
  ]);
  const horn = tagBlade(new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 8, 0.042, 6, false), darkHornMat));
  g.add(horn);
  const hornTip = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 6), darkHornMat));
  hornTip.position.set(0.49, 0, 1.25);
  hornTip.rotation.z = -0.65;
  hornTip.rotation.x = Math.PI / 2;
  g.add(hornTip);

  return g;
}

/** 2) Machado da Geada (`wp_frost_axe`) — dark ringed shaft, spear tip, ice-encrusted triangular blade. */
export function createFrostAxeModel(): THREE.Group {
  const g = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x262b33,
    roughness: 0.42,
    metalness: 0.78,
  });
  const trimSteelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.34,
    metalness: 0.82,
  });
  const frostBladeMat = new THREE.MeshStandardMaterial({
    map: getFrostCrystalTex(),
    color: 0xcbe8f6,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.35,
  });
  const iceShardMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.32,
    roughness: 0.18,
    metalness: 0.18,
    transparent: true,
    opacity: 0.9,
  });

  // Straight dark-iron segmented shaft (-0.56..+1.06)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 1.62, 8), ironMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.25;
  g.add(shaft);

  // Reinforcement rings
  for (const rz of [-0.52, -0.18, 0.22, 0.62, 0.86]) {
    const ring = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.048, 8), trimSteelMat));
    ring.rotation.x = Math.PI / 2;
    ring.position.z = rz;
    g.add(ring);
  }

  // Sharp metallic spear tip (+Z)
  const tip = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.3, 4), trimSteelMat));
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 1.21;
  g.add(tip);

  // Short rear counterweight lug (+X)
  const lug = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), ironMat));
  lug.position.set(0.1, 0, 0.92);
  g.add(lug);

  // Wide triangular frost-encrusted blade (-X)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.04, 0.78);
  bladeShape.lineTo(-0.56, 1.22);
  bladeShape.lineTo(-0.48, 0.68);
  bladeShape.lineTo(-0.04, 0.96);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.018,
    bevelSegments: 2,
  });
  bladeGeo.rotateX(Math.PI / 2);
  const bladeMesh = tagBlade(new THREE.Mesh(bladeGeo, frostBladeMat));
  bladeMesh.position.y = 0.04;
  g.add(bladeMesh);

  // Jagged frost crystal spikes projecting from blade edges (-X & +Z)
  const shards: [number, number, number, number, number][] = [
    [-0.5, 0.02, 1.18, 0.18, 1.12],
    [-0.54, -0.02, 1.0, 0.16, 1.48],
    [-0.5, 0.03, 0.82, 0.15, 1.72],
    [-0.32, 0.05, 1.12, 0.14, 0.62],
    [-0.28, -0.05, 0.92, 0.12, 1.32],
    [-0.16, 0.04, 1.02, 0.11, 0.85],
  ];
  for (const [sx, sy, sz, h, rz] of shards) {
    const c = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.042, h, 4), iceShardMat));
    c.position.set(sx, sy, sz);
    c.rotation.z = rz;
    c.rotation.x = 0.3;
    g.add(c);
  }

  return g;
}

/** Internal shared builder for Machado Real & its translucent Golden-White Light replica. */
function buildRoyalAxeGeometry(isLightEnergy: boolean): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = isLightEnergy
    ? new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xfef08a,
        emissiveIntensity: 1.05,
        roughness: 0.2,
        metalness: 0.1,
        transparent: true,
        opacity: 0.78,
      })
    : new THREE.MeshStandardMaterial({
        color: 0x3a3228,
        roughness: 0.44,
        metalness: 0.78,
      });

  const headMat = isLightEnergy
    ? new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfde047,
        emissiveIntensity: 1.25,
        roughness: 0.15,
        metalness: 0.12,
        transparent: true,
        opacity: 0.86,
      })
    : new THREE.MeshStandardMaterial({
        map: getRoyalBronzeTex(),
        color: 0x5f503c,
        roughness: 0.36,
        metalness: 0.8,
      });

  const crestMat = isLightEnergy
    ? new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef9c3,
        emissiveIntensity: 1.5,
        roughness: 0.12,
        transparent: true,
        opacity: 0.92,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xc29b52,
        roughness: 0.28,
        metalness: 0.88,
      });

  // Long straight slender shaft (-0.62..+1.16)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.78, 8), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.27;
  g.add(shaft);

  // Pommel cap (-Z)
  const pommel = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.028, 0.1, 8), crestMat));
  pommel.rotation.x = Math.PI / 2;
  pommel.position.z = -0.62;
  g.add(pommel);

  // Symmetrical double scalloped royal blades (-X & +X)
  const buildSideBlade = (dir: -1 | 1): THREE.Mesh => {
    const s = new THREE.Shape();
    s.moveTo(dir * 0.04, 0.86);
    s.quadraticCurveTo(dir * 0.24, 0.8, dir * 0.38, 0.68);
    s.lineTo(dir * 0.44, 0.8);
    s.quadraticCurveTo(dir * 0.56, 1.0, dir * 0.44, 1.2);
    s.lineTo(dir * 0.38, 1.32);
    s.quadraticCurveTo(dir * 0.24, 1.2, dir * 0.04, 1.14);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.055,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    const m = tagBlade(new THREE.Mesh(geo, headMat));
    m.position.y = 0.0275;
    return m;
  };
  g.add(buildSideBlade(-1));
  g.add(buildSideBlade(1));

  // Central royal emblem body & gold relief ribs
  const corePlate = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.32), headMat));
  corePlate.position.z = 1.0;
  g.add(corePlate);

  for (const sy of [-0.056, 0.056]) {
    const emblem = shadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), crestMat));
    emblem.scale.set(0.95, 0.28, 1.35);
    emblem.position.set(0, sy, 1.0);
    g.add(emblem);
  }

  // Flat straight royal crown cap at top (+Z)
  const cap = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.08), crestMat));
  cap.position.z = 1.2;
  g.add(cap);

  return g;
}

/** 3a) Machado Real (`wp_royal_axe`) — noble bronze/steel symmetrical double-bladed royal axe. */
export function createRoyalAxeModel(): THREE.Group {
  return buildRoyalAxeGeometry(false);
}

/** 3b) Conjured Machado de Luz — translucent golden-white emissive energy replica (ZERO PointLight!). */
export function createRoyalLightAxeModel(): THREE.Group {
  const g = buildRoyalAxeGeometry(true);
  g.name = 'royalLightAxeVisual';
  return g;
}

/** 4) Maça Grande (`wp_great_mace`) — heavy polished graphite steel flanged war mace. */
export function createGreatMaceModel(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: getGraphiteSteelTex(),
    color: 0x4b515c,
    roughness: 0.28,
    metalness: 0.88,
  });
  const darkGripMat = new THREE.MeshStandardMaterial({
    color: 0x1f2228,
    roughness: 0.56,
    metalness: 0.58,
  });

  // Heavy straight shaft (-0.56..+0.96)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.52, 8), darkGripMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.2;
  g.add(shaft);

  // Pommel sphere + grip rings
  const pommel = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 7), steelMat));
  pommel.position.z = -0.58;
  g.add(pommel);
  for (const rz of [-0.46, -0.18, 0.36, 0.68]) {
    const ring = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.042, 8), steelMat));
    ring.rotation.x = Math.PI / 2;
    ring.position.z = rz;
    g.add(ring);
  }

  // Central bulbous mace core (+Z)
  const core = tagBlade(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.48, 8), steelMat));
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.98;
  g.add(core);

  // 6 sharp vertical metal flanges radiating outward
  const flangeShape = new THREE.Shape();
  flangeShape.moveTo(0.05, 0.72);
  flangeShape.lineTo(0.14, 0.82);
  flangeShape.lineTo(0.24, 1.06);
  flangeShape.lineTo(0.14, 1.24);
  flangeShape.lineTo(0.05, 1.24);
  flangeShape.closePath();
  const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
    depth: 0.028,
    bevelEnabled: false,
  });
  flangeGeo.translate(0, 0, -0.014);
  for (let i = 0; i < 6; i++) {
    const f = tagBlade(new THREE.Mesh(flangeGeo, steelMat));
    f.rotation.x = Math.PI / 2;
    f.rotation.z = (i * Math.PI * 2) / 6;
    g.add(f);
  }

  // Short top finial spike
  const topSpike = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 6), steelMat));
  topSpike.rotation.x = Math.PI / 2;
  topSpike.position.z = 1.3;
  g.add(topSpike);

  return g;
}

/** 5) Estrela da Manhã (`wp_morning_star`) — blackened iron long spiked mace with bristling sphere. */
export function createMorningStarModel(): THREE.Group {
  const g = new THREE.Group();
  const blackIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e2025,
    roughness: 0.42,
    metalness: 0.84,
  });
  const spikeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x454a54,
    roughness: 0.3,
    metalness: 0.88,
  });

  // Long straight blackened shaft (-0.60..+0.96)
  const shaft = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.56, 8), blackIronMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.18;
  g.add(shaft);

  // Spiked pommel (-Z)
  const pommel = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 6), blackIronMat));
  pommel.position.z = -0.56;
  g.add(pommel);
  for (let i = 0; i < 5; i++) {
    const ang = (i * Math.PI * 2) / 5;
    const sp = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.1, 4), spikeSteelMat));
    sp.position.set(Math.cos(ang) * 0.08, Math.sin(ang) * 0.08, -0.56);
    sp.rotation.z = ang - Math.PI / 2;
    g.add(sp);
  }
  const tailSpike = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 4), spikeSteelMat));
  tailSpike.rotation.x = -Math.PI / 2;
  tailSpike.position.z = -0.66;
  g.add(tailSpike);

  // Two spiked reinforcement collars below head
  for (const [cz, rad] of [
    [0.64, 0.066],
    [0.8, 0.082],
  ] as [number, number][]) {
    const col = shadow(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.88, 0.085, 8), blackIronMat));
    col.rotation.x = Math.PI / 2;
    col.position.z = cz;
    g.add(col);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + 0.4;
      const cs = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 4), spikeSteelMat));
      cs.position.set(Math.cos(ang) * (rad + 0.045), Math.sin(ang) * (rad + 0.045), cz);
      cs.rotation.z = ang - Math.PI / 2;
      g.add(cs);
    }
  }

  // Massive spiked sphere head (+Z)
  const sphere = tagBlade(new THREE.Mesh(new THREE.IcosahedronGeometry(0.185, 1), blackIronMat));
  sphere.position.z = 1.02;
  g.add(sphere);

  // Long conical spikes bristling evenly in all directions (Fibonacci sphere)
  const spikeCount = 14;
  const up = new THREE.Vector3(0, 1, 0);
  const goldAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < spikeCount; i++) {
    const y = 1 - (i / (spikeCount - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldAngle * i;
    const dir = new THREE.Vector3(Math.cos(theta) * rAtY, y, Math.sin(theta) * rAtY).normalize();
    const spike = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.24, 4), spikeSteelMat));
    spike.position.set(dir.x * 0.24, dir.y * 0.24, 1.02 + dir.z * 0.24);
    spike.quaternion.setFromUnitVectors(up, dir);
    g.add(spike);
  }

  return g;
}

/** Shared helper for Machado de Ossos skill: lightweight bone spike cluster emerging from ground (Y=0 base). */
export function createGroundBoneSpikeCluster(): THREE.Group {
  const g = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    map: getAgedBoneTex(),
    color: 0xd8cfc0,
    roughness: 0.8,
    metalness: 0.05,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x2f2822,
    roughness: 0.96,
    metalness: 0.02,
  });
  const main = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.55, 5), boneMat));
  main.position.y = 0.77;
  g.add(main);
  const side1 = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.05, 5), boneMat));
  side1.position.set(0.16, 0.48, 0.08);
  side1.rotation.z = -0.26;
  side1.rotation.x = 0.14;
  g.add(side1);
  const side2 = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.92, 5), boneMat));
  side2.position.set(-0.15, 0.42, -0.1);
  side2.rotation.z = 0.3;
  side2.rotation.x = -0.16;
  g.add(side2);
  const dirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.08, 7), baseMat);
  dirt.position.y = 0.02;
  g.add(dirt);
  return g;
}

/** Dispatcher for lazy loading & global caching of all 5 Rare (Blue) Axes. */
export function createRareAxeModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_bone_axe':
      return createBoneAxeModel();
    case 'wp_frost_axe':
      return createFrostAxeModel();
    case 'wp_royal_axe':
      return createRoyalAxeModel();
    case 'wp_great_mace':
      return createGreatMaceModel();
    case 'wp_morning_star':
      return createMorningStarModel();
    default:
      return null;
  }
}
