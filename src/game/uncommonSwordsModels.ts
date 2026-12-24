import * as THREE from 'three';

/**
 * Shared procedural 3D models for the 5 Uncommon (Green) Swords:
 * 1) Espada Curva Negra (`wp_black_curved_sword`)
 * 2) Florete Real (`wp_royal_rapier`)
 * 3) Espada de Ossos (`wp_bone_sword`)
 * 4) Cimitarra (`wp_scimitar`)
 * 5) O Anzol (`wp_the_hook`)
 *
 * Plus lightweight 3D skill VFX meshes (ZERO dynamic PointLights):
 * - `createBoneSpikeProjectileMesh()` for the 3 homing bone spikes
 * - `createScimitarWhirlDiscMesh()` for the spinning frontal blade barrier
 *
 * Coordinate convention matches `commonSwordsModels.ts` & `commonAxesModels.ts`:
 * - Origin (0, 0, 0) sits at grip center inside the hero's hand.
 * - Pommel extends along -Z; guard sits near +0.16..+0.24; blade extends along +Z.
 * - Blade silhouette lies in the X-Z plane (thickness centered on Y = 0),
 *   so preview rotation `rotation.x = -Math.PI / 2` presents the full profile cleanly.
 * - Blade meshes carry `userData.isSwordBlade = true` for emissive skill/buff tinting.
 */

export const UNCOMMON_SWORD_IDS = new Set<string>([
  'wp_black_curved_sword',
  'wp_royal_rapier',
  'wp_bone_sword',
  'wp_scimitar',
  'wp_the_hook',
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
 * Extrudes a 2D shape in the X-Z plane (shape.x -> weapon.x, shape.y -> weapon.z),
 * centered on Y = 0.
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
    curveSegments: 14,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  return asBlade ? tagBlade(mesh) : shadow(mesh);
}

/**
 * 1) Espada Curva Negra (`wp_black_curved_sword`)
 * - Dark blackened weathered steel curved blade widening near ricasso
 *   with 3 deep serrated/hooked scalloped cutouts along the inner concave edge near the hooked tip.
 * - Short dark metal crossguard with scrolled/curled tips & riveted center medallion.
 * - Ringed dark grip & sculpted rosette wheel pommel.
 */
export function createBlackCurvedSwordModel(): THREE.Group {
  const g = new THREE.Group();

  const blackenedBladeMat = new THREE.MeshStandardMaterial({
    color: 0x3b3839,
    roughness: 0.44,
    metalness: 0.78,
  });
  const bevelEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x625f62,
    roughness: 0.3,
    metalness: 0.88,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x262528,
    roughness: 0.52,
    metalness: 0.74,
  });
  const gripWrapMat = new THREE.MeshStandardMaterial({
    color: 0x1d1c1f,
    roughness: 0.82,
    metalness: 0.25,
  });

  // Ringed dark grip along Z [-0.21..+0.15]
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 10), gripWrapMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.03;
  g.add(grip);

  for (let i = 0; i < 5; i++) {
    const ring = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12), darkIronMat));
    ring.position.z = -0.17 + i * 0.072;
    g.add(ring);
  }

  // Sculpted rosette wheel pommel at -Z
  const pommelNeck = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.06, 8), darkIronMat));
  pommelNeck.rotation.x = Math.PI / 2;
  pommelNeck.position.z = -0.22;
  g.add(pommelNeck);

  const rosette = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.038, 16), darkIronMat));
  rosette.position.z = -0.29;
  g.add(rosette);

  const rosetteRim = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.011, 6, 16), bevelEdgeMat));
  rosetteRim.rotation.x = Math.PI / 2;
  rosetteRim.position.z = -0.29;
  g.add(rosetteRim);

  for (let r = 0; r < 6; r++) {
    const spoke = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.044, 0.012), bevelEdgeMat));
    spoke.position.z = -0.29;
    spoke.rotation.y = (r * Math.PI) / 6;
    g.add(spoke);
  }

  // Scrolled curved crossguard with curled tips + center medallion
  const guardCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0, 0.145),
    new THREE.Vector3(-0.24, 0, 0.195),
    new THREE.Vector3(-0.16, 0, 0.215),
    new THREE.Vector3(0, 0, 0.178),
    new THREE.Vector3(0.16, 0, 0.215),
    new THREE.Vector3(0.24, 0, 0.195),
    new THREE.Vector3(0.22, 0, 0.145),
  ]);
  const guardBar = shadow(new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 22, 0.022, 8, false), darkIronMat));
  g.add(guardBar);

  for (const side of [-1, 1]) {
    const curl = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.011, 6, 12, Math.PI * 1.4), darkIronMat));
    curl.rotation.x = Math.PI / 2;
    curl.rotation.z = side > 0 ? 0.5 : Math.PI - 0.5;
    curl.position.set(side * 0.21, 0, 0.145);
    g.add(curl);
  }

  const guardBoss = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.056, 12), bevelEdgeMat));
  guardBoss.position.set(0, 0, 0.18);
  g.add(guardBoss);

  // Curved blackened blade silhouette with 3 deep serrated hooked notches along inner (+X) edge
  const bladeShape = new THREE.Shape();
  // Start at ricasso near guard
  bladeShape.moveTo(-0.075, 0.195);
  // Slight angular ricasso flare on spine (-X) side
  bladeShape.lineTo(-0.095, 0.32);
  bladeShape.lineTo(-0.068, 0.37);
  // Smooth outer convex spine curving toward +X toward the hooked tip
  bladeShape.bezierCurveTo(-0.064, 0.72, -0.055, 1.12, 0.01, 1.38);
  bladeShape.bezierCurveTo(0.055, 1.54, 0.145, 1.66, 0.23, 1.72);
  // Sharp forward-hooked tip pointing back-inward
  bladeShape.bezierCurveTo(0.165, 1.61, 0.145, 1.52, 0.175, 1.46);
  // Deep scalloped cutout #1 (near tip, bold hooked tooth)
  bladeShape.bezierCurveTo(0.125, 1.49, 0.075, 1.45, 0.095, 1.38);
  bladeShape.lineTo(0.165, 1.34);
  // Deep scalloped cutout #2 (middle serrated hook)
  bladeShape.bezierCurveTo(0.11, 1.33, 0.065, 1.27, 0.095, 1.2);
  bladeShape.lineTo(0.145, 1.16);
  // Deep scalloped cutout #3 (lower serrated hook)
  bladeShape.bezierCurveTo(0.095, 1.14, 0.058, 1.07, 0.085, 0.99);
  bladeShape.lineTo(0.115, 0.96);
  // Return smoothly down inner cutting edge to widened ricasso
  bladeShape.bezierCurveTo(0.078, 0.78, 0.062, 0.54, 0.078, 0.34);
  bladeShape.lineTo(0.105, 0.29);
  bladeShape.lineTo(0.065, 0.195);
  bladeShape.closePath();

  const blade = buildPlaneExtrusion(bladeShape, 0.022, 0.011, 0.012, blackenedBladeMat, true);
  g.add(blade);

  // Subtle metallic fuller ridge along upper spine for readable specular catch
  const ridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.24),
    new THREE.Vector3(-0.015, 0, 0.65),
    new THREE.Vector3(0.0, 0, 1.05),
    new THREE.Vector3(0.07, 0, 1.42),
  ]);
  const ridge = tagBlade(new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 18, 0.01, 6, false), bevelEdgeMat));
  ridge.scale.set(1, 1.45, 1);
  g.add(ridge);

  return g;
}

/**
 * 2) Florete Real (`wp_royal_rapier`)
 * - Long, ultra-slender polished/darkened steel thrusting blade.
 * - Ornate closed sweeping knuckle-bow guard curving around the grip + ricasso filigree curls.
 * - Sculpted slender grip and signature long spiraled/twisted spire pommel.
 */
export function createRoyalRapierModel(): THREE.Group {
  const g = new THREE.Group();

  const bladeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ae,
    roughness: 0.22,
    metalness: 0.9,
  });
  const darkSilverMat = new THREE.MeshStandardMaterial({
    color: 0x4b515b,
    roughness: 0.34,
    metalness: 0.86,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d34,
    roughness: 0.68,
    metalness: 0.35,
  });

  // Slender tapered royal grip
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.3, 10), gripMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.02;
  g.add(grip);

  // Mid-grip swelling bead & pommel collar
  const gripBead = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), darkSilverMat));
  gripBead.scale.set(1, 1, 1.45);
  gripBead.position.z = -0.02;
  g.add(gripBead);

  const collar = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), darkSilverMat));
  collar.position.z = -0.18;
  g.add(collar);

  // Signature long spiraled/twisted spire pommel extending along -Z
  const spirePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const z = -0.2 - t * 0.34;
    const radius = 0.028 * (1 - t * 0.82);
    const angle = t * Math.PI * 5.2;
    spirePoints.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z));
  }
  const spiralSpire = shadow(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spirePoints), 28, 0.011, 6, false),
      bladeSteelMat
    )
  );
  g.add(spiralSpire);

  const spireCore = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.36, 8), darkSilverMat));
  spireCore.rotation.x = -Math.PI / 2;
  spireCore.position.z = -0.37;
  g.add(spireCore);

  // Ornate sweeping knuckle-bow guard looping around -X side from guard base to pommel collar
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.11, 0, 0.145),
    new THREE.Vector3(0.02, 0, 0.165),
    new THREE.Vector3(-0.11, 0, 0.165),
    new THREE.Vector3(-0.195, 0, 0.08),
    new THREE.Vector3(-0.205, 0, -0.06),
    new THREE.Vector3(-0.135, 0, -0.185),
    new THREE.Vector3(-0.02, 0, -0.23),
  ]);
  const knuckleBow = shadow(new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 26, 0.018, 8, false), darkSilverMat));
  g.add(knuckleBow);

  // Secondary delicate inner guard rib
  const innerRibCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0, 0.16),
    new THREE.Vector3(-0.14, 0.028, 0.07),
    new THREE.Vector3(-0.145, 0.022, -0.06),
    new THREE.Vector3(-0.06, 0, -0.18),
  ]);
  const innerRib = shadow(new THREE.Mesh(new THREE.TubeGeometry(innerRibCurve, 16, 0.009, 6, false), bladeSteelMat));
  g.add(innerRib);

  // Delicate ricasso curls & guard cup collar at z = +0.16..+0.27
  const guardCup = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.036, 0.06, 12), darkSilverMat));
  guardCup.rotation.x = Math.PI / 2;
  guardCup.position.z = 0.165;
  g.add(guardCup);

  for (const side of [-1, 1]) {
    const ricassoLoop = shadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0075, 6, 12), darkSilverMat)
    );
    ricassoLoop.rotation.x = Math.PI / 2;
    ricassoLoop.position.set(side * 0.036, 0, 0.235);
    g.add(ricassoLoop);
  }

  // Ultra-slender, long tapered diamond-section rapier needle blade
  const bladeLen = 1.62;
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.034, 0.19);
  bladeShape.lineTo(-0.022, 0.56);
  bladeShape.lineTo(-0.013, 1.24);
  bladeShape.lineTo(0.0, 0.19 + bladeLen);
  bladeShape.lineTo(0.013, 1.24);
  bladeShape.lineTo(0.022, 0.56);
  bladeShape.lineTo(0.034, 0.19);
  bladeShape.closePath();

  const blade = buildPlaneExtrusion(bladeShape, 0.011, 0.008, 0.005, bladeSteelMat, true);
  g.add(blade);

  // Crisp center spine ridge running down the rapier blade
  const spine = tagBlade(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.014, bladeLen * 0.94, 4), bladeSteelMat));
  spine.rotation.x = Math.PI / 2;
  spine.position.z = 0.2 + bladeLen * 0.47;
  g.add(spine);

  return g;
}

/**
 * 3) Espada de Ossos (`wp_bone_sword`)
 * - Macabre straight blade crafted from dark aged bone/vertebrae spine.
 * - Both edges lined with sharp outward/forward-angled bone spikes growing longer near the tip.
 * - Flared curved skeletal bone crossguard, ribbed dark bone grip, jagged bone pommel.
 */
export function createBoneSwordModel(): THREE.Group {
  const g = new THREE.Group();

  const darkBoneMat = new THREE.MeshStandardMaterial({
    color: 0x5c534d,
    roughness: 0.7,
    metalness: 0.18,
  });
  const paleBoneMat = new THREE.MeshStandardMaterial({
    color: 0x8a7f74,
    roughness: 0.58,
    metalness: 0.14,
  });
  const charredCoreMat = new THREE.MeshStandardMaterial({
    color: 0x2c2623,
    roughness: 0.84,
    metalness: 0.2,
  });

  // Skeletal ribbed grip
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.35, 8), charredCoreMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.02;
  g.add(grip);

  for (let i = 0; i < 6; i++) {
    const rib = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 5, 10), darkBoneMat));
    rib.position.z = -0.16 + i * 0.056;
    g.add(rib);
  }

  // Jagged bone knuckle pommel
  const pommel = shadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.058, 0), darkBoneMat));
  pommel.scale.set(1.05, 0.82, 1.15);
  pommel.position.z = -0.24;
  g.add(pommel);

  // Flared skeletal bone crossguard sweeping slightly forward
  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.24, 0.18);
  guardShape.quadraticCurveTo(-0.12, 0.16, -0.05, 0.14);
  guardShape.lineTo(0.05, 0.14);
  guardShape.quadraticCurveTo(0.12, 0.16, 0.24, 0.18);
  guardShape.lineTo(0.27, 0.22);
  guardShape.quadraticCurveTo(0.13, 0.26, 0.075, 0.36);
  guardShape.lineTo(-0.075, 0.36);
  guardShape.quadraticCurveTo(-0.13, 0.26, -0.27, 0.22);
  guardShape.closePath();

  const boneGuard = buildPlaneExtrusion(guardShape, 0.036, 0.012, 0.01, darkBoneMat, false);
  g.add(boneGuard);

  // Hollow skeletal ridge detail at guard center
  const guardCrest = shadow(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.052, 0.12), charredCoreMat));
  guardCrest.position.set(0, 0, 0.25);
  g.add(guardCrest);

  // Central vertebrae bone spine blade
  const spineCore = tagBlade(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.052, 1.36, 7), darkBoneMat));
  spineCore.rotation.x = Math.PI / 2;
  spineCore.scale.set(1.35, 1, 0.62);
  spineCore.position.z = 0.92;
  g.add(spineCore);

  // Sharp bone spear-like terminal tip
  const boneTip = tagBlade(new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.24, 6), paleBoneMat));
  boneTip.rotation.x = Math.PI / 2;
  boneTip.scale.set(1.2, 1, 0.55);
  boneTip.position.z = 1.66;
  g.add(boneTip);

  // Vertebral joint knuckles + pairs of sharp outward/forward-angled bone spikes along BOTH edges
  // Growing noticeably longer near the tip (matching Image 3!)
  const pairCount = 11;
  for (let i = 0; i < pairCount; i++) {
    const t = i / (pairCount - 1); // 0 near guard -> 1 near tip
    const z = 0.34 + t * 1.16;

    // Vertebral ridge segment
    const vertebra = tagBlade(
      new THREE.Mesh(new THREE.CylinderGeometry(0.044 - t * 0.012, 0.048 - t * 0.012, 0.052, 7), paleBoneMat)
    );
    vertebra.rotation.x = Math.PI / 2;
    vertebra.scale.set(1.18, 1, 0.68);
    vertebra.position.z = z;
    g.add(vertebra);

    // Spike length grows dramatically on the last 3 pairs near the tip
    const tipBoost = i >= 8 ? 1.42 + (i - 8) * 0.32 : 0.82 + t * 0.32;
    const spikeLen = 0.13 * tipBoost;
    const spikeRadius = 0.017 + (i >= 8 ? 0.005 : 0);

    for (const side of [-1, 1]) {
      const spike = tagBlade(
        new THREE.Mesh(new THREE.ConeGeometry(spikeRadius, spikeLen, 5), i >= 7 ? paleBoneMat : darkBoneMat)
      );
      // Point outward along side*X and angled forward along +Z
      const outOffset = 0.042 + spikeLen * 0.36;
      spike.position.set(side * outOffset, 0, z + spikeLen * 0.22);
      // Cone points along +Y by default; rotate into X-Z plane pointing (side, 0, +0.62)
      const dir = new THREE.Vector3(side * 0.85, 0, 0.52).normalize();
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(spike);
    }
  }

  return g;
}

/**
 * 4) Cimitarra (`wp_scimitar`)
 * - Clean, sharp light-gray curved steel blade with subtle belly near the tip.
 * - Signature pointed 4-point star / cruciform crossguard.
 * - Slim slightly back-curved dark grip & compact ringed knob pommel.
 */
export function createScimitarModel(): THREE.Group {
  const g = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xb2b8c0,
    roughness: 0.28,
    metalness: 0.88,
  });
  const guardBronzeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x77736a,
    roughness: 0.36,
    metalness: 0.82,
  });
  const darkGripMat = new THREE.MeshStandardMaterial({
    color: 0x332d2b,
    roughness: 0.78,
    metalness: 0.2,
  });

  // Slightly back-curved slim grip
  const gripCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0, 0.15),
    new THREE.Vector3(-0.004, 0, 0.02),
    new THREE.Vector3(-0.018, 0, -0.11),
    new THREE.Vector3(-0.042, 0, -0.23),
  ]);
  const grip = shadow(new THREE.Mesh(new THREE.TubeGeometry(gripCurve, 12, 0.028, 8, false), darkGripMat));
  g.add(grip);

  // Small ringed knob pommel at curved butt
  const pommelCollar = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), guardBronzeSteelMat));
  pommelCollar.position.set(-0.044, 0, -0.24);
  g.add(pommelCollar);

  const pommelKnob = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), guardBronzeSteelMat));
  pommelKnob.position.set(-0.052, 0, -0.275);
  g.add(pommelKnob);

  // Signature pointed 4-point star / cruciform crossguard
  const starGuardShape = new THREE.Shape();
  starGuardShape.moveTo(0, 0.31); // forward point along blade
  starGuardShape.quadraticCurveTo(0.035, 0.215, 0.22, 0.195); // +X quillon tip
  starGuardShape.quadraticCurveTo(0.035, 0.17, 0, 0.07); // rear point along grip
  starGuardShape.quadraticCurveTo(-0.035, 0.17, -0.22, 0.195); // -X quillon tip
  starGuardShape.quadraticCurveTo(-0.035, 0.215, 0, 0.31);
  starGuardShape.closePath();

  const starGuard = buildPlaneExtrusion(starGuardShape, 0.036, 0.012, 0.008, guardBronzeSteelMat, false);
  g.add(starGuard);

  // Clean light-gray curved scimitar blade with subtle widening near the sweeping tip
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.042, 0.21);
  // Straight-to-gently-curving spine (-X side)
  bladeShape.bezierCurveTo(-0.04, 0.65, -0.025, 1.08, 0.045, 1.44);
  bladeShape.bezierCurveTo(0.085, 1.6, 0.155, 1.72, 0.235, 1.81);
  // Sweeping sharp tip back into the curved outer cutting belly (+X side)
  bladeShape.bezierCurveTo(0.195, 1.64, 0.16, 1.49, 0.125, 1.37);
  // Subtle clipped step along belly matching reference image
  bladeShape.lineTo(0.095, 1.31);
  bladeShape.bezierCurveTo(0.068, 1.04, 0.052, 0.62, 0.048, 0.21);
  bladeShape.closePath();

  const blade = buildPlaneExtrusion(bladeShape, 0.016, 0.009, 0.008, steelMat, true);
  g.add(blade);

  return g;
}

/**
 * 5) O Anzol (`wp_the_hook`)
 * - Extreme S-to-C curved dark-steel hook/sickle blade ending in a long needle tip.
 * - Signature cool-blue metallic sheen along the inner bevel.
 * - Compact ornate crossguard, ribbed dark hilt & tiered pommel.
 */
export function createTheHookModel(): THREE.Group {
  const g = new THREE.Group();

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4250,
    roughness: 0.34,
    metalness: 0.86,
  });
  const blueSheenBevelMat = new THREE.MeshStandardMaterial({
    color: 0x4c78b8,
    emissive: 0x1e3a6e,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.9,
  });
  const hiltMetalMat = new THREE.MeshStandardMaterial({
    color: 0x4a505e,
    roughness: 0.44,
    metalness: 0.78,
  });

  // Compact ribbed grip
  const grip = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.3, 10), hiltMetalMat));
  grip.rotation.x = Math.PI / 2;
  grip.position.z = -0.02;
  g.add(grip);

  for (let i = 0; i < 4; i++) {
    const band = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.007, 6, 12), darkSteelMat));
    band.position.z = -0.12 + i * 0.068;
    g.add(band);
  }

  // Tiered compact pommel
  const pommel = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), hiltMetalMat));
  pommel.scale.set(0.95, 0.85, 1.35);
  pommel.position.z = -0.22;
  g.add(pommel);

  // Short ornate curled crossguard
  const guardCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, 0, 0.165),
    new THREE.Vector3(-0.08, 0, 0.19),
    new THREE.Vector3(0, 0, 0.175),
    new THREE.Vector3(0.08, 0, 0.195),
    new THREE.Vector3(0.16, 0, 0.16),
  ]);
  const guard = shadow(new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 18, 0.022, 8, false), hiltMetalMat));
  g.add(guard);

  // Dramatic S-curve into massive C-hook silhouette matching Image 5!
  const hookShape = new THREE.Shape();
  // Start wide at guard base
  hookShape.moveTo(-0.07, 0.18);
  // Outer curve swings slightly -X then arcs wide into a deep sweeping C-hook
  hookShape.bezierCurveTo(-0.11, 0.44, -0.06, 0.68, 0.04, 0.92);
  hookShape.bezierCurveTo(0.16, 1.18, 0.24, 1.46, 0.12, 1.69);
  hookShape.bezierCurveTo(-0.02, 1.9, -0.34, 1.9, -0.56, 1.66);
  // Sharp inward-curved needle tip
  hookShape.bezierCurveTo(-0.64, 1.56, -0.68, 1.45, -0.71, 1.37);
  // Return along the inner razor edge of the deep hook
  hookShape.bezierCurveTo(-0.63, 1.46, -0.56, 1.56, -0.46, 1.63);
  hookShape.bezierCurveTo(-0.28, 1.77, -0.03, 1.77, 0.07, 1.6);
  hookShape.bezierCurveTo(0.15, 1.44, 0.09, 1.2, -0.01, 0.96);
  hookShape.bezierCurveTo(-0.1, 0.72, -0.14, 0.48, 0.02, 0.26);
  hookShape.lineTo(0.075, 0.18);
  hookShape.closePath();

  const hookBlade = buildPlaneExtrusion(hookShape, 0.018, 0.009, 0.008, darkSteelMat, true);
  g.add(hookBlade);

  // Subtle cool-blue metallic bevel strip following the inner hook arc
  const blueBevelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0, 0.24),
    new THREE.Vector3(-0.07, 0, 0.54),
    new THREE.Vector3(0.02, 0, 0.88),
    new THREE.Vector3(0.11, 0, 1.28),
    new THREE.Vector3(0.08, 0, 1.58),
    new THREE.Vector3(-0.14, 0, 1.78),
    new THREE.Vector3(-0.44, 0, 1.69),
    new THREE.Vector3(-0.64, 0, 1.46),
  ]);
  const blueBevel = tagBlade(
    new THREE.Mesh(new THREE.TubeGeometry(blueBevelCurve, 28, 0.011, 6, false), blueSheenBevelMat)
  );
  blueBevel.scale.set(1, 1.15, 1);
  g.add(blueBevel);

  return g;
}

/**
 * Dispatcher for the 5 Uncommon (Green) Swords.
 * Returns null if `weaponId` is not one of these 5 models.
 */
export function createUncommonSwordModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_black_curved_sword':
      return createBlackCurvedSwordModel();
    case 'wp_royal_rapier':
      return createRoyalRapierModel();
    case 'wp_bone_sword':
      return createBoneSwordModel();
    case 'wp_scimitar':
      return createScimitarModel();
    case 'wp_the_hook':
      return createTheHookModel();
    default:
      return null;
  }
}

/**
 * Lightweight 3D homing bone spike projectile mesh for Espada de Ossos (`bone_spike_barrage`).
 * Oriented pointing forward along +Z; ZERO PointLights.
 */
export function createBoneSpikeProjectileMesh(): THREE.Group {
  const g = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xd6cbb8,
    emissive: 0x6b5c49,
    emissiveIntensity: 0.42,
    roughness: 0.52,
    metalness: 0.14,
  });
  const darkBaseMat = new THREE.MeshStandardMaterial({
    color: 0x453b34,
    roughness: 0.72,
    metalness: 0.18,
  });

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.58, 6), boneMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.16;
  g.add(tip);

  const root = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 6), darkBaseMat);
  root.rotation.x = -Math.PI / 2;
  root.position.z = -0.22;
  g.add(root);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 5, 10), boneMat);
  ring.position.z = -0.08;
  g.add(ring);

  return g;
}

/**
 * Lightweight translucent spinning slash disc mesh for Cimitarra (`scimitar_whirl_guard`).
 * Mounted in front of the hero during channeling; ZERO PointLights.
 */
export function createScimitarWhirlDiscMesh(): THREE.Group {
  const g = new THREE.Group();

  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 1.06, 28), outerMat);
  g.add(outerRing);

  const innerDisc = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.68, 24), innerMat);
  g.add(innerDisc);

  // Two opposing curved steel glint arcs that spin visibly
  for (let i = 0; i < 2; i++) {
    const arc = new THREE.Mesh(
      new THREE.RingGeometry(0.76, 1.1, 14, 1, i * Math.PI, Math.PI * 0.58),
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    arc.position.z = 0.015;
    g.add(arc);
  }

  return g;
}
