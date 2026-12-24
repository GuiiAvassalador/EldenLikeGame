import * as THREE from 'three';

/**
 * Shared procedural 3D models for the 5 Common (Gray) Axes:
 * 1) Machado de Ferreiro (`wp_blacksmith_axe`)
 * 2) Machado de Mão (`wp_hand_axe`)
 * 3) Machado Bifurcado (`wp_forked_hatchet`)
 * 4) Machado de Lenhador (`wp_woodcutter_axe`)
 * 5) Machado de Batalha (`wp_battle_axe`)
 *
 * Coordinate convention matches `commonSwordsModels.ts` & `commonSpearsModels.ts`:
 * - Origin (0, 0, 0) sits at the hero's hand grip along the haft.
 * - Butt/pommel extends along -Z; axe head sits along +Z.
 * - Primary cutting edge extends along -X (matching preview orientation & reference silhouettes);
 *   rear hammer/counterweight extends along +X.
 * - Blade meshes carry `userData.isSwordBlade = true` so emissive skill/buff tints work cleanly
 *   with ZERO dynamic PointLights.
 */

export const COMMON_AXE_IDS = new Set<string>([
  'wp_blacksmith_axe',
  'wp_hand_axe',
  'wp_forked_hatchet',
  'wp_woodcutter_axe',
  'wp_battle_axe',
]);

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
 * Helper to place a 2D shape extruded along thickness Y into the weapon's X-Z plane
 * (shape X -> weapon X, shape Y -> weapon Z, extrusion thickness centered on Y = 0).
 */
function buildPlaneExtrusion(
  shape: THREE.Shape,
  thickness: number,
  bevelThickness: number,
  bevelSize: number,
  material: THREE.Material,
  asBlade = true
): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Center extrusion depth on local Z = 0, then rotate +90deg around X so shape (X,Y) maps to (X,Z)
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  return asBlade ? tagBlade(mesh) : shadow(mesh);
}

/**
 * 1) Machado de Ferreiro (`wp_blacksmith_axe`)
 * Utility forged dark-iron blacksmith axe: straight blackened iron shaft with subtle flared pommel,
 * narrow curved bearded blade on one side, flared hammer counterweight on the rear, and short top nub.
 */
export function createBlacksmithAxeModel(): THREE.Group {
  const axe = new THREE.Group();

  const forgedBlackMat = new THREE.MeshStandardMaterial({
    color: 0x26282c,
    metalness: 0.72,
    roughness: 0.52,
    flatShading: true,
  });
  const ironEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x7b828c,
    metalness: 0.88,
    roughness: 0.28,
    flatShading: true,
  });
  const handleGripMat = new THREE.MeshStandardMaterial({
    color: 0x1e2024,
    metalness: 0.55,
    roughness: 0.68,
    flatShading: true,
  });

  // Straight dark forged-iron handle with flared pommel & protruding top nub
  const haftPts = [
    new THREE.Vector2(0.012, -0.34),
    new THREE.Vector2(0.044, -0.31),
    new THREE.Vector2(0.036, -0.22),
    new THREE.Vector2(0.031, 0.15),
    new THREE.Vector2(0.036, 0.68),
    new THREE.Vector2(0.048, 0.78),
    new THREE.Vector2(0.048, 0.92),
    new THREE.Vector2(0.038, 0.96),
    new THREE.Vector2(0.035, 1.07),
    new THREE.Vector2(0.022, 1.09),
  ];
  const haft = shadow(new THREE.Mesh(new THREE.LatheGeometry(haftPts, 8), handleGripMat));
  haft.rotation.x = Math.PI / 2;
  axe.add(haft);

  // Narrow curved utility blade on -X (bearded downward sweep)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.02, 0.89);
  bladeShape.quadraticCurveTo(-0.14, 0.96, -0.28, 1.01);
  bladeShape.quadraticCurveTo(-0.36, 0.86, -0.39, 0.65);
  bladeShape.quadraticCurveTo(-0.35, 0.55, -0.28, 0.52);
  bladeShape.quadraticCurveTo(-0.26, 0.68, -0.17, 0.76);
  bladeShape.quadraticCurveTo(-0.09, 0.79, -0.02, 0.79);
  bladeShape.closePath();
  axe.add(buildPlaneExtrusion(bladeShape, 0.034, 0.014, 0.012, forgedBlackMat, true));

  // Subtle honed metallic bevel along the curved cutting arc
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(-0.275, 1.005);
  edgeShape.quadraticCurveTo(-0.375, 0.855, -0.405, 0.645);
  edgeShape.quadraticCurveTo(-0.365, 0.545, -0.295, 0.515);
  edgeShape.quadraticCurveTo(-0.34, 0.64, -0.32, 0.84);
  edgeShape.quadraticCurveTo(-0.29, 0.94, -0.25, 0.985);
  edgeShape.closePath();
  axe.add(buildPlaneExtrusion(edgeShape, 0.014, 0.008, 0.006, ironEdgeMat, true));

  // Flared rear hammer / counterweight poll on +X
  const hammerShape = new THREE.Shape();
  hammerShape.moveTo(0.02, 0.89);
  hammerShape.quadraticCurveTo(0.14, 0.88, 0.24, 0.94);
  hammerShape.lineTo(0.32, 0.95);
  hammerShape.quadraticCurveTo(0.35, 0.82, 0.32, 0.66);
  hammerShape.lineTo(0.24, 0.68);
  hammerShape.quadraticCurveTo(0.14, 0.78, 0.02, 0.78);
  hammerShape.closePath();
  axe.add(buildPlaneExtrusion(hammerShape, 0.056, 0.016, 0.012, forgedBlackMat, false));

  // Forged iron socket boss collar
  const socket = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.092, 0.15), forgedBlackMat));
  socket.position.set(0, 0, 0.84);
  axe.add(socket);

  return axe;
}

/**
 * 2) Machado de Mão (`wp_hand_axe`)
 * Compact one-handed hatchet: short slightly curved dark wood grip,
 * dark forged iron wedge/fan head with bright honed cutting edge.
 */
export function createHandAxeModel(): THREE.Group {
  const axe = new THREE.Group();

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c22,
    metalness: 0.06,
    roughness: 0.84,
    flatShading: true,
  });
  const ironBodyMat = new THREE.MeshStandardMaterial({
    color: 0x31363f,
    metalness: 0.8,
    roughness: 0.42,
    flatShading: true,
  });
  const brightEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xb4bec9,
    metalness: 0.92,
    roughness: 0.22,
    flatShading: true,
  });

  // Short slightly S-curved dark wood handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 0, -0.26),
    new THREE.Vector3(-0.015, 0, -0.05),
    new THREE.Vector3(0.015, 0, 0.26),
    new THREE.Vector3(0.0, 0, 0.62),
    new THREE.Vector3(0.0, 0, 0.84),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 14, 0.036, 8, false);
  axe.add(shadow(new THREE.Mesh(handleGeo, darkWoodMat)));

  // Flared butt cap on handle base
  const butt = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, 0.08, 8), darkWoodMat));
  butt.rotation.x = Math.PI / 2;
  butt.position.set(0.03, 0, -0.26);
  axe.add(butt);

  // Heavy iron socket eye collar
  const socket = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.095, 0.16), ironBodyMat));
  socket.position.set(0.015, 0, 0.72);
  axe.add(socket);

  // Wedge / fan-shaped iron axe head on -X
  const headShape = new THREE.Shape();
  headShape.moveTo(0.02, 0.79);
  headShape.quadraticCurveTo(-0.14, 0.85, -0.32, 0.95);
  headShape.quadraticCurveTo(-0.4, 0.78, -0.36, 0.56);
  headShape.quadraticCurveTo(-0.18, 0.63, 0.02, 0.65);
  headShape.closePath();
  axe.add(buildPlaneExtrusion(headShape, 0.042, 0.016, 0.012, ironBodyMat, true));

  // Bright honed steel cutting bevel along the fan blade
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(-0.31, 0.945);
  edgeShape.quadraticCurveTo(-0.415, 0.78, -0.375, 0.555);
  edgeShape.quadraticCurveTo(-0.335, 0.565, -0.31, 0.60);
  edgeShape.quadraticCurveTo(-0.34, 0.76, -0.27, 0.91);
  edgeShape.closePath();
  axe.add(buildPlaneExtrusion(edgeShape, 0.016, 0.008, 0.006, brightEdgeMat, true));

  return axe;
}

/**
 * 3) Machado Bifurcado (`wp_forked_hatchet`)
 * Sinister dark-iron hatchet: short curved weathered handle with metallic collar ferrule,
 * and a curved spine splitting into TWO wavy, forked sharp horn/prong blades.
 */
export function createForkedHatchetModel(): THREE.Group {
  const axe = new THREE.Group();

  const wornHandleMat = new THREE.MeshStandardMaterial({
    color: 0x453b31,
    metalness: 0.12,
    roughness: 0.82,
    flatShading: true,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x26292d,
    metalness: 0.82,
    roughness: 0.4,
    flatShading: true,
  });
  const crimsonTintEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x6f7782,
    metalness: 0.9,
    roughness: 0.25,
    flatShading: true,
  });

  // Short curved dark grip handle
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0, -0.26),
    new THREE.Vector3(-0.01, 0, -0.02),
    new THREE.Vector3(0.02, 0, 0.22),
    new THREE.Vector3(0.0, 0, 0.44),
  ]);
  axe.add(shadow(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.036, 8, false), wornHandleMat)));

  // Curved pommel knob
  const pommel = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 6), wornHandleMat));
  pommel.scale.set(1.05, 0.85, 1.15);
  pommel.position.set(-0.045, 0, -0.27);
  axe.add(pommel);

  // Decorative stepped iron ferrule collar below the forked blade
  const collarPts = [
    new THREE.Vector2(0.04, 0.36),
    new THREE.Vector2(0.068, 0.41),
    new THREE.Vector2(0.052, 0.46),
    new THREE.Vector2(0.064, 0.51),
    new THREE.Vector2(0.046, 0.56),
  ];
  const collar = shadow(new THREE.Mesh(new THREE.LatheGeometry(collarPts, 10), darkIronMat));
  collar.rotation.x = Math.PI / 2;
  axe.add(collar);

  // Sinister twin-forked wavy horn blade (faithful to Image 3)
  const forkShape = new THREE.Shape();
  // Base neck emerging from collar
  forkShape.moveTo(-0.03, 0.50);
  forkShape.lineTo(0.04, 0.50);
  // Outer sweeping back spine curving up and forward into the long upper wavy horn
  forkShape.bezierCurveTo(0.18, 0.64, 0.25, 0.88, 0.14, 1.04);
  forkShape.bezierCurveTo(0.04, 1.15, -0.14, 1.13, -0.24, 1.24);
  // Sharp tip of upper wavy prong
  forkShape.lineTo(-0.33, 1.32);
  // Inner curve of upper prong back down to the fork cleft
  forkShape.bezierCurveTo(-0.25, 1.18, -0.12, 1.07, 0.01, 1.00);
  forkShape.bezierCurveTo(0.09, 0.94, 0.10, 0.82, 0.02, 0.77);
  // Fork cleft sweeping out into the second shorter lower wavy prong
  forkShape.bezierCurveTo(-0.08, 0.79, -0.18, 0.84, -0.27, 0.92);
  forkShape.lineTo(-0.34, 0.97);
  // Lower edge of second prong returning to neck
  forkShape.bezierCurveTo(-0.24, 0.84, -0.16, 0.72, -0.06, 0.65);
  forkShape.quadraticCurveTo(-0.04, 0.58, -0.03, 0.50);
  forkShape.closePath();
  axe.add(buildPlaneExtrusion(forkShape, 0.026, 0.011, 0.009, darkIronMat, true));

  // Honed steel edge highlights on both horn tips
  const tip1 = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.14, 4), crimsonTintEdgeMat));
  tip1.position.set(-0.27, 0, 1.26);
  tip1.rotation.set(Math.PI / 2, 0, 0.72);
  const tip2 = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.12, 4), crimsonTintEdgeMat));
  tip2.position.set(-0.29, 0, 0.93);
  tip2.rotation.set(Math.PI / 2, 0, 0.88);
  axe.add(tip1, tip2);

  return axe;
}

/**
 * 4) Machado de Lenhador (`wp_woodcutter_axe`)
 * Robust long-hafted woodcutter's axe: gently curved wooden shaft wrapped in dark leather straps,
 * downward-tilted bearded iron blade on -X, and small straight rear lug behind the eye.
 */
export function createWoodcutterAxeModel(): THREE.Group {
  const axe = new THREE.Group();

  const oakWoodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3e26,
    metalness: 0.05,
    roughness: 0.82,
    flatShading: true,
  });
  const leatherWrapMat = new THREE.MeshStandardMaterial({
    color: 0x261f1a,
    metalness: 0.08,
    roughness: 0.92,
    flatShading: true,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x33373e,
    metalness: 0.78,
    roughness: 0.44,
    flatShading: true,
  });
  const edgeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b0,
    metalness: 0.9,
    roughness: 0.24,
    flatShading: true,
  });

  // Long gently S-curved wooden shaft
  const haftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.035, 0, -0.44),
    new THREE.Vector3(-0.015, 0, -0.08),
    new THREE.Vector3(0.02, 0, 0.36),
    new THREE.Vector3(-0.01, 0, 0.76),
    new THREE.Vector3(0.0, 0, 1.06),
  ]);
  axe.add(shadow(new THREE.Mesh(new THREE.TubeGeometry(haftCurve, 18, 0.036, 8, false), oakWoodMat)));

  // Dark leather grip straps wrapped along lower/middle shaft
  const wrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 0, -0.38),
    new THREE.Vector3(-0.01, 0, -0.08),
    new THREE.Vector3(0.014, 0, 0.24),
  ]);
  axe.add(shadow(new THREE.Mesh(new THREE.TubeGeometry(wrapCurve, 12, 0.041, 8, false), leatherWrapMat)));

  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const z = -0.34 + t * 0.56;
    const pt = haftCurve.getPointAt(THREE.MathUtils.clamp((z + 0.44) / 1.5, 0.05, 0.95));
    const band = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.009, 6, 10), leatherWrapMat));
    band.position.set(pt.x, 0, z);
    band.rotation.y = 0.28;
    axe.add(band);
  }

  // Heavy iron socket eye + small straight rear lug/poll on +X
  const eye = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.095, 0.17), darkIronMat));
  eye.position.set(0.01, 0, 0.96);
  const rearLug = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.072, 0.095), darkIronMat));
  rearLug.position.set(0.11, 0, 0.98);
  axe.add(eye, rearLug);

  // Downward-tilted bearded axe blade on -X (faithful to Image 4)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.02, 1.04);
  bladeShape.quadraticCurveTo(-0.18, 1.07, -0.37, 1.11);
  // Long curved cutting edge sweeping downward to a sharp bearded point
  bladeShape.quadraticCurveTo(-0.46, 0.88, -0.39, 0.62);
  // Inner beard cutout curving back up to lower socket
  bladeShape.quadraticCurveTo(-0.27, 0.67, -0.22, 0.80);
  bladeShape.quadraticCurveTo(-0.14, 0.88, -0.02, 0.88);
  bladeShape.closePath();
  axe.add(buildPlaneExtrusion(bladeShape, 0.036, 0.015, 0.012, darkIronMat, true));

  // Honed metallic edge strip along the bearded cutting edge
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(-0.365, 1.105);
  edgeShape.quadraticCurveTo(-0.475, 0.88, -0.405, 0.615);
  edgeShape.quadraticCurveTo(-0.365, 0.635, -0.34, 0.68);
  edgeShape.quadraticCurveTo(-0.395, 0.88, -0.315, 1.075);
  edgeShape.closePath();
  axe.add(buildPlaneExtrusion(edgeShape, 0.014, 0.008, 0.006, edgeSteelMat, true));

  return axe;
}

/**
 * 5) Machado de Batalha (`wp_battle_axe`)
 * Imposing classic war axe: straight reinforced dark shaft with collared pommel,
 * broad half-moon dark steel blade with bright polished bevel, pointed top spike,
 * and sturdy curved rear counterweight lug.
 */
export function createBattleAxeModel(): THREE.Group {
  const axe = new THREE.Group();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x25282e,
    metalness: 0.66,
    roughness: 0.48,
    flatShading: true,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x3b414b,
    metalness: 0.84,
    roughness: 0.34,
    flatShading: true,
  });
  const polishedEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xc2ccd6,
    metalness: 0.94,
    roughness: 0.18,
    flatShading: true,
  });
  const collarTrimMat = new THREE.MeshStandardMaterial({
    color: 0x525a66,
    metalness: 0.86,
    roughness: 0.32,
    flatShading: true,
  });

  // Straight reinforced dark war shaft with bulbous pommel & collar rings
  const shaftPts = [
    new THREE.Vector2(0.012, -0.45),
    new THREE.Vector2(0.052, -0.41),
    new THREE.Vector2(0.036, -0.36),
    new THREE.Vector2(0.034, 0.42),
    new THREE.Vector2(0.044, 0.54),
    new THREE.Vector2(0.040, 0.72),
    new THREE.Vector2(0.052, 0.82),
    new THREE.Vector2(0.052, 1.06),
    new THREE.Vector2(0.036, 1.12),
  ];
  const shaft = shadow(new THREE.Mesh(new THREE.LatheGeometry(shaftPts, 10), shaftMat));
  shaft.rotation.x = Math.PI / 2;
  axe.add(shaft);

  // Decorative collar bands below socket
  for (const rz of [-0.34, 0.56, 0.72, 0.80]) {
    const ring = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 12), collarTrimMat));
    ring.position.set(0, 0, rz);
    axe.add(ring);
  }

  // Heavy engraved socket block
  const socket = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.22), darkSteelMat));
  socket.position.set(0.01, 0, 0.94);
  axe.add(socket);

  // Broad imposing half-moon crescent war blade on -X (faithful to Image 5)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.02, 1.04);
  bladeShape.quadraticCurveTo(-0.18, 1.14, -0.32, 1.32);
  // Sweeping wide crescent outer arc
  bladeShape.bezierCurveTo(-0.56, 1.14, -0.58, 0.74, -0.34, 0.58);
  // Inner graceful concave neck curves returning to socket
  bladeShape.quadraticCurveTo(-0.22, 0.73, -0.02, 0.82);
  bladeShape.closePath();
  axe.add(buildPlaneExtrusion(bladeShape, 0.036, 0.016, 0.014, darkSteelMat, true));

  // Wide bright polished steel cutting edge along the crescent arc
  const edgeShape = new THREE.Shape();
  edgeShape.moveTo(-0.315, 1.325);
  edgeShape.bezierCurveTo(-0.585, 1.14, -0.605, 0.735, -0.345, 0.575);
  edgeShape.quadraticCurveTo(-0.31, 0.60, -0.30, 0.65);
  edgeShape.bezierCurveTo(-0.50, 0.78, -0.49, 1.10, -0.275, 1.265);
  edgeShape.closePath();
  axe.add(buildPlaneExtrusion(edgeShape, 0.014, 0.008, 0.006, polishedEdgeMat, true));

  // Raised dark-iron decorative cheek plate near the socket
  const cheek = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.072, 8), collarTrimMat));
  cheek.position.set(-0.12, 0, 0.94);
  axe.add(cheek);

  // Pointed top spike protruding above socket along +Z
  const topSpike = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.24, 4), polishedEdgeMat));
  topSpike.rotation.x = Math.PI / 2;
  topSpike.position.set(0, 0, 1.22);
  axe.add(topSpike);

  // Sturdy curved rear counterweight lug on +X
  const rearShape = new THREE.Shape();
  rearShape.moveTo(0.04, 1.03);
  rearShape.quadraticCurveTo(0.18, 1.06, 0.26, 0.98);
  rearShape.quadraticCurveTo(0.28, 0.88, 0.21, 0.80);
  rearShape.quadraticCurveTo(0.14, 0.74, 0.08, 0.78);
  rearShape.quadraticCurveTo(0.10, 0.84, 0.04, 0.85);
  rearShape.closePath();
  axe.add(buildPlaneExtrusion(rearShape, 0.054, 0.014, 0.012, darkSteelMat, false));

  return axe;
}

export function createCommonAxeModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_blacksmith_axe':
      return createBlacksmithAxeModel();
    case 'wp_hand_axe':
      return createHandAxeModel();
    case 'wp_forked_hatchet':
      return createForkedHatchetModel();
    case 'wp_woodcutter_axe':
      return createWoodcutterAxeModel();
    case 'wp_battle_axe':
      return createBattleAxeModel();
    default:
      return null;
  }
}
