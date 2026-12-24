import * as THREE from 'three';

/**
 * Lightweight procedural 3D models for the 5 Common (Gray) Daggers:
 * 1) Adaga de Ferro Velha (`wp_old_iron_dagger`)
 * 2) Adaga de Marfim (`wp_ivory_dagger`)
 * 3) Adaga de Cavalheiro (`wp_gentleman_dagger`)
 * 4) Faca de Açougueiro (`wp_butcher_knife`)
 * 5) Adaga de Aparagem (`wp_parrying_dagger`)
 *
 * Coordinate convention matches `commonSwordsModels.ts`, `commonAxesModels.ts`, and `uncommonSwordsModels.ts`:
 * - Origin (0, 0, 0) sits at the center of the grip inside the hero's hand.
 * - Pommel extends along -Z; guard sits around +0.11..+0.18; blade extends forward along +Z.
 * - Blade meshes carry `userData.isSwordBlade = true` so weapon skills (Foco de Marfim, etc.)
 *   can tint emissive cleanly with ZERO dynamic PointLights.
 */

export const COMMON_DAGGER_IDS = new Set<string>([
  'wp_old_iron_dagger',
  'wp_ivory_dagger',
  'wp_gentleman_dagger',
  'wp_butcher_knife',
  'wp_parrying_dagger',
]);

let cachedAgedIronTex: THREE.CanvasTexture | null = null;
let cachedIvoryTex: THREE.CanvasTexture | null = null;

function getAgedIronTexture(): THREE.CanvasTexture {
  if (cachedAgedIronTex) return cachedAgedIronTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#4d4a44');
  grad.addColorStop(0.5, '#68655e');
  grad.addColorStop(1, '#393734');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  let seed = 88123;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5;
    ctx.fillStyle = rand() < 0.55 ? 'rgba(34,30,27,0.45)' : 'rgba(135,130,122,0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fine worn steel scratches along the blade
  ctx.strokeStyle = 'rgba(195,190,180,0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(rand() * size * 0.4, y);
    ctx.lineTo(size * (0.5 + rand() * 0.5), y + (rand() - 0.5) * 14);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  cachedAgedIronTex = tex;
  return tex;
}

function getAgedIvoryTexture(): THREE.CanvasTexture {
  if (cachedIvoryTex) return cachedIvoryTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#e3d3b4');
  grad.addColorStop(0.55, '#c7ae84');
  grad.addColorStop(1, '#8c6f4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  let seed = 55391;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(92, 66, 38, 0.22)' : 'rgba(248, 240, 220, 0.24)';
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 14, 1 + rand() * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  cachedIvoryTex = tex;
  return tex;
}

function markBlade(mesh: THREE.Mesh): THREE.Mesh {
  mesh.userData.isSwordBlade = true;
  mesh.castShadow = true;
  return mesh;
}

/**
 * 1) Adaga de Ferro Velha (`wp_old_iron_dagger`)
 * Short curved dark aged-iron dagger with worn central groove, small flared base (no long guard),
 * and short tapered dark grip.
 */
function createOldIronDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const ironTex = getAgedIronTexture();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ironTex,
    metalness: 0.68,
    roughness: 0.48,
  });
  const grooveMat = new THREE.MeshStandardMaterial({
    color: 0x262422,
    metalness: 0.52,
    roughness: 0.72,
  });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x2c2a29,
    metalness: 0.35,
    roughness: 0.78,
  });

  // Short tapered dark grip flaring into compact iron butt pommel
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.029, 0.22, 8), hiltMat);
  grip.rotation.x = Math.PI / 2;
  grip.scale.set(0.84, 1.0, 1.12);
  grip.position.z = -0.02;
  grip.castShadow = true;
  g.add(grip);

  const pommelFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.055, 8), hiltMat);
  pommelFlare.rotation.x = Math.PI / 2;
  pommelFlare.scale.set(0.78, 1.0, 1.18);
  pommelFlare.position.z = -0.145;
  pommelFlare.castShadow = true;
  g.add(pommelFlare);

  // Subtle grip wear rings
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 5, 10), grooveMat);
    ring.scale.set(0.84, 1.1, 1.0);
    ring.position.z = -0.09 + i * 0.048;
    g.add(ring);
  }

  // Small flared bolster base (no long crossguard)
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.028, 0.065, 6), grooveMat);
  bolster.rotation.x = Math.PI / 2;
  bolster.scale.set(0.72, 1.0, 1.38);
  bolster.position.z = 0.11;
  bolster.castShadow = true;
  g.add(bolster);

  // Short curved dark aged-iron blade (curves downward along -Y as it extends +Z)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0.044);
  bladeShape.quadraticCurveTo(0.24, 0.028, 0.49, -0.105);
  bladeShape.lineTo(0.52, -0.135);
  bladeShape.quadraticCurveTo(0.25, -0.058, 0.0, -0.036);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 14,
  });
  bladeGeo.translate(0, 0, -0.007);
  // Map shape X -> world +Z, shape Y -> world +Y, depth Z -> world X
  bladeGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bladeGeo, bladeMat));
  blade.position.set(0, 0.005, 0.125);
  g.add(blade);

  // Recessed dark weathered central fuller groove curving along the blade
  const groovePts = [
    new THREE.Vector3(0, 0.012, 0.17),
    new THREE.Vector3(0, -0.002, 0.3),
    new THREE.Vector3(0, -0.036, 0.43),
    new THREE.Vector3(0, -0.078, 0.53),
  ];
  const grooveCurve = new THREE.CatmullRomCurve3(groovePts);
  const grooveGeo = new THREE.TubeGeometry(grooveCurve, 12, 0.0075, 6, false);
  grooveGeo.scale(1.55, 0.85, 1.0);
  const groove = new THREE.Mesh(grooveGeo, grooveMat);
  g.add(groove);

  return g;
}

/**
 * 2) Adaga de Marfim (`wp_ivory_dagger`)
 * Aged ivory/bone sickle-dagger with elongated spiraled/braided handle
 * and strongly curved thin hook blade.
 */
function createIvoryDaggerModel(): THREE.Group {
  const g = new THREE.Group();
  const ivoryTex = getAgedIvoryTexture();

  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf4e8ce,
    map: ivoryTex,
    metalness: 0.12,
    roughness: 0.56,
  });
  const ivoryDarkMat = new THREE.MeshStandardMaterial({
    color: 0x7e613e,
    metalness: 0.14,
    roughness: 0.68,
  });

  // Curved flared ivory pommel butt & small end cap
  const pommelCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.11, 10), ivoryMat);
  pommelCuff.rotation.x = Math.PI / 2;
  pommelCuff.position.set(0, 0.01, -0.155);
  pommelCuff.rotation.y = 0.08;
  pommelCuff.castShadow = true;
  g.add(pommelCuff);

  const pommelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.032, 8), ivoryDarkMat);
  pommelTip.rotation.x = Math.PI / 2;
  pommelTip.position.set(0, 0.015, -0.22);
  g.add(pommelTip);

  const cuffCollar = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.007, 6, 12), ivoryMat);
  cuffCollar.position.set(0, 0.006, -0.098);
  g.add(cuffCollar);

  // Elongated central bone core shaft with spiraled/braided helical ribs
  const coreShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.02, 0.25, 10), ivoryDarkMat);
  coreShaft.rotation.x = Math.PI / 2;
  coreShaft.position.z = 0.025;
  coreShaft.castShadow = true;
  g.add(coreShaft);

  // Twin intertwined braided spiral strands wrapping the handle
  for (let strand = 0; strand < 2; strand++) {
    const pts: THREE.Vector3[] = [];
    const phase = strand * Math.PI;
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = -0.095 + t * 0.245;
      const a = t * Math.PI * 7.5 + phase;
      const rad = 0.021;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, Math.sin(a) * rad, z));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(pts);
    const spiralMesh = new THREE.Mesh(new THREE.TubeGeometry(spiralCurve, 28, 0.0078, 6, false), ivoryMat);
    spiralMesh.castShadow = true;
    g.add(spiralMesh);
  }

  // Stepped ivory bolster collar at the base of the sickle hook
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.075, 10), ivoryMat);
  bolster.rotation.x = Math.PI / 2;
  bolster.position.z = 0.185;
  bolster.castShadow = true;
  g.add(bolster);

  const bolsterRing = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0075, 6, 12), ivoryMat);
  bolsterRing.position.z = 0.22;
  g.add(bolsterRing);

  // Strongly curved fine ivory sickle-hook blade
  const hookShape = new THREE.Shape();
  hookShape.moveTo(0.0, 0.024);
  hookShape.lineTo(0.095, 0.032);
  hookShape.quadraticCurveTo(0.24, 0.026, 0.34, -0.055);
  hookShape.quadraticCurveTo(0.415, -0.145, 0.34, -0.245);
  hookShape.quadraticCurveTo(0.265, -0.32, 0.165, -0.255);
  hookShape.quadraticCurveTo(0.115, -0.21, 0.095, -0.145);
  // Needle tip curving sharply back
  hookShape.lineTo(0.078, -0.13);
  hookShape.quadraticCurveTo(0.125, -0.205, 0.175, -0.222);
  hookShape.quadraticCurveTo(0.255, -0.245, 0.295, -0.175);
  hookShape.quadraticCurveTo(0.325, -0.105, 0.23, -0.038);
  hookShape.lineTo(0.085, -0.022);
  hookShape.lineTo(0.0, -0.024);
  hookShape.closePath();

  const hookGeo = new THREE.ExtrudeGeometry(hookShape, {
    depth: 0.015,
    bevelEnabled: true,
    bevelThickness: 0.0045,
    bevelSize: 0.0045,
    bevelSegments: 2,
    curveSegments: 16,
  });
  hookGeo.translate(0, 0, -0.0075);
  hookGeo.rotateY(-Math.PI / 2);
  const hookBlade = markBlade(new THREE.Mesh(hookGeo, ivoryMat));
  hookBlade.position.set(0, 0.01, 0.22);
  g.add(hookBlade);

  return g;
}

/**
 * 3) Adaga de Cavalheiro (`wp_gentleman_dagger`)
 * Clean classic straight dark-polished steel dagger with symmetrical pointed blade,
 * thin straight crossguard with slightly rounded tips, smooth dark grip & simple metallic pommel.
 */
function createGentlemanDaggerModel(): THREE.Group {
  const g = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x525864,
    metalness: 0.86,
    roughness: 0.24,
  });
  const edgeHighlightMat = new THREE.MeshStandardMaterial({
    color: 0x8d95a3,
    metalness: 0.9,
    roughness: 0.18,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x202229,
    metalness: 0.22,
    roughness: 0.52,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x3b4049,
    metalness: 0.82,
    roughness: 0.28,
  });

  // Smooth dark slightly contoured gentleman's grip
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.027, 0.22, 12), gripMat);
  grip.rotation.x = Math.PI / 2;
  grip.scale.set(0.86, 1.0, 1.12);
  grip.position.z = -0.01;
  grip.castShadow = true;
  g.add(grip);

  // Subtle pommel ring + simple flared steel pommel cap
  const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 12), guardMat);
  pommelRing.position.z = -0.125;
  g.add(pommelRing);

  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.032, 0.055, 10), guardMat);
  pommel.rotation.x = Math.PI / 2;
  pommel.position.z = -0.155;
  pommel.castShadow = true;
  g.add(pommel);

  // Thin straight metallic crossguard with slightly rounded quillon tips
  const guardBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.27, 8), guardMat);
  guardBar.rotation.z = Math.PI / 2;
  guardBar.position.z = 0.115;
  guardBar.castShadow = true;
  g.add(guardBar);

  const guardCenter = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.03, 0.032), guardMat);
  guardCenter.position.z = 0.115;
  g.add(guardCenter);

  for (const side of [-1, 1] as const) {
    const tipKnob = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 8, 6), guardMat);
    tipKnob.position.set(side * 0.142, 0, 0.115);
    g.add(tipKnob);
  }

  // Symmetrical straight double-edged tapering dark-steel blade
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0.038);
  bladeShape.lineTo(0.41, 0.025);
  bladeShape.lineTo(0.56, 0.0);
  bladeShape.lineTo(0.41, -0.025);
  bladeShape.lineTo(0.0, -0.038);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.006);
  bladeGeo.rotateY(-Math.PI / 2);
  // Rotate 90deg around Z so blade width sits cleanly vertically/horizontally aligned with crossguard
  bladeGeo.rotateZ(Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bladeGeo, bladeMat));
  blade.position.z = 0.125;
  g.add(blade);

  // Crisp polished steel center spine highlight
  const ridge = markBlade(new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.45), edgeHighlightMat));
  ridge.position.z = 0.36;
  g.add(ridge);

  return g;
}

/**
 * 4) Faca de Açougueiro (`wp_butcher_knife`)
 * Heavy broad thick downward-curved matte dark-steel blade, thin S-curved metallic guard,
 * and broad dark-wood ergonomic grip with metallic rivets.
 */
function createButcherKnifeModel(): THREE.Group {
  const g = new THREE.Group();
  const ironTex = getAgedIronTexture();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xa2a6ad,
    map: ironTex,
    metalness: 0.64,
    roughness: 0.54,
  });
  const guardMat = new THREE.MeshStandardMaterial({
    color: 0x3b3f46,
    metalness: 0.78,
    roughness: 0.36,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x2f221c,
    roughness: 0.82,
    metalness: 0.08,
  });
  const rivetMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2ae,
    metalness: 0.88,
    roughness: 0.22,
  });

  // Broad curved dark wood handle with subtle flared pommel heel
  const handleShape = new THREE.Shape();
  handleShape.moveTo(0.0, 0.032);
  handleShape.lineTo(0.24, 0.028);
  handleShape.quadraticCurveTo(0.28, 0.025, 0.28, 0.0);
  handleShape.lineTo(0.28, -0.028);
  handleShape.lineTo(0.06, -0.032);
  handleShape.quadraticCurveTo(0.01, -0.036, -0.015, -0.056);
  handleShape.lineTo(-0.035, -0.015);
  handleShape.quadraticCurveTo(-0.02, 0.025, 0.0, 0.032);
  handleShape.closePath();

  const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  handleGeo.translate(0, 0, -0.017);
  handleGeo.rotateY(-Math.PI / 2);
  const handle = new THREE.Mesh(handleGeo, woodMat);
  handle.position.set(0, 0, -0.17);
  handle.castShadow = true;
  g.add(handle);

  // Two prominent metallic rivets passing through the broad wood handle
  for (const rz of [-0.095, 0.005]) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.047, 8), rivetMat);
    rivet.rotation.z = Math.PI / 2;
    rivet.position.set(0, -0.002, rz);
    g.add(rivet);
  }

  // Thin metallic S-curved guard
  const sCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.095, 0.145),
    new THREE.Vector3(0, 0.048, 0.118),
    new THREE.Vector3(0, 0.0, 0.115),
    new THREE.Vector3(0, -0.048, 0.112),
    new THREE.Vector3(0, -0.088, 0.085),
  ]);
  const sGuard = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 14, 0.0085, 6, false), guardMat);
  sGuard.scale.set(1.9, 1.0, 1.0);
  sGuard.castShadow = true;
  g.add(sGuard);

  // Heavy broad thick downward-curved butcher blade with notched spine choil
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0.048);
  bladeShape.lineTo(0.048, 0.072); // thumb-ramp choil
  bladeShape.quadraticCurveTo(0.24, 0.052, 0.42, -0.03);
  bladeShape.quadraticCurveTo(0.51, -0.092, 0.56, -0.195); // heavy downward curved point
  bladeShape.quadraticCurveTo(0.45, -0.165, 0.34, -0.105);
  bladeShape.quadraticCurveTo(0.18, -0.052, 0.0, -0.042);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 16,
  });
  bladeGeo.translate(0, 0, -0.01);
  bladeGeo.rotateY(-Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bladeGeo, bladeMat));
  blade.position.set(0, 0.01, 0.118);
  g.add(blade);

  return g;
}

/**
 * 5) Adaga de Aparagem (`wp_parrying_dagger`)
 * Elegant parrying dagger with narrow straight pale-grey steel blade,
 * wide antique bronze/gold guard curving down toward the blade (parrying hooks),
 * brown leather-wrapped grip & ornate metallic pommel.
 */
function createParryingDaggerModel(): THREE.Group {
  const g = new THREE.Group();

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xaab2be,
    metalness: 0.86,
    roughness: 0.22,
  });
  const bladeRidgeMat = new THREE.MeshStandardMaterial({
    color: 0xd7dee8,
    metalness: 0.9,
    roughness: 0.16,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9c8647,
    metalness: 0.78,
    roughness: 0.3,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c28,
    roughness: 0.82,
    metalness: 0.06,
  });

  // Brown leather-wrapped ribbed grip
  const gripCore = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.025, 0.21, 10), leatherMat);
  gripCore.rotation.x = Math.PI / 2;
  gripCore.position.z = -0.005;
  gripCore.castShadow = true;
  g.add(gripCore);

  for (let i = 0; i < 7; i++) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.0245, 0.0055, 5, 12), leatherMat);
    wrap.position.z = -0.088 + i * 0.027;
    g.add(wrap);
  }

  // Ornate antique-bronze ferrules & tapered ornate pommel
  const topFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.032, 10), bronzeMat);
  topFerrule.rotation.x = Math.PI / 2;
  topFerrule.position.z = 0.105;
  g.add(topFerrule);

  const botFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.027, 0.028, 10), bronzeMat);
  botFerrule.rotation.x = Math.PI / 2;
  botFerrule.position.z = -0.115;
  g.add(botFerrule);

  const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.033, 0.068, 8), bronzeMat);
  pommel.rotation.x = Math.PI / 2;
  pommel.position.z = -0.158;
  pommel.castShadow = true;
  g.add(pommel);

  const pommelCrown = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), bronzeMat);
  pommelCrown.scale.set(1.0, 1.0, 0.65);
  pommelCrown.position.z = -0.194;
  g.add(pommelCrown);

  // Wide antique-bronze parrying-hook guard curving down toward the blade on both sides
  const guardHub = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.038, 0.036), bronzeMat);
  guardHub.position.z = 0.125;
  guardHub.castShadow = true;
  g.add(guardHub);

  for (const side of [-1, 1] as const) {
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.025, 0, 0.125),
      new THREE.Vector3(side * 0.135, 0, 0.138),
      new THREE.Vector3(side * 0.215, 0, 0.185),
      new THREE.Vector3(side * 0.21, 0, 0.265),
      new THREE.Vector3(side * 0.182, 0, 0.295),
    ]);
    const hookArm = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 16, 0.0115, 7, false), bronzeMat);
    hookArm.castShadow = true;
    g.add(hookArm);

    const hookTip = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 7, 6), bronzeMat);
    hookTip.position.set(side * 0.18, 0, 0.298);
    g.add(hookTip);
  }

  // Narrow, straight, sharply pointed pale-grey steel parrying blade
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0.028);
  bladeShape.lineTo(0.45, 0.016);
  bladeShape.lineTo(0.58, 0.0);
  bladeShape.lineTo(0.45, -0.016);
  bladeShape.lineTo(0.0, -0.028);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.0045,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.0055);
  bladeGeo.rotateY(-Math.PI / 2);
  bladeGeo.rotateZ(Math.PI / 2);
  const blade = markBlade(new THREE.Mesh(bladeGeo, bladeMat));
  blade.position.z = 0.135;
  g.add(blade);

  const centerRidge = markBlade(new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.016, 0.48), bladeRidgeMat));
  centerRidge.position.z = 0.375;
  g.add(centerRidge);

  return g;
}

/**
 * Returns a fresh 3D `THREE.Group` model if `weaponId` is one of the 5 Common Daggers,
 * or `null` otherwise.
 */
export function createCommonDaggerModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_old_iron_dagger':
      return createOldIronDaggerModel();
    case 'wp_ivory_dagger':
      return createIvoryDaggerModel();
    case 'wp_gentleman_dagger':
      return createGentlemanDaggerModel();
    case 'wp_butcher_knife':
      return createButcherKnifeModel();
    case 'wp_parrying_dagger':
      return createParryingDaggerModel();
    default:
      return null;
  }
}
