import * as THREE from 'three';

export const RARE_SWORD_IDS = new Set<string>([
  'wp_zweihander',
  'wp_katana',
  'wp_eel_tooth_sword',
  'wp_golden_cross_sword',
  'wp_frozen_rapier',
]);

function markBladeMesh(mesh: THREE.Mesh, isBlade = true): THREE.Mesh {
  if (isBlade) {
    mesh.userData.isSwordBlade = true;
  }
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * 1) Zweihander (Rare / Blue)
 * Extra-long dark-grey forged steel greatsword: long two-handed grip, wide straight crossguard
 * with side rings, bare ricasso, and two prominent sweeping parrying hooks/flukes on the blade.
 * Coordinate convention: grip centered at (0,0,0), blade along +Z, profile in X-Z plane.
 */
export function createZweihanderModel(): THREE.Group {
  const root = new THREE.Group();

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x5c6470,
    metalness: 0.84,
    roughness: 0.34,
  });
  const edgeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x8d97a6,
    metalness: 0.9,
    roughness: 0.24,
  });
  const guardIronMat = new THREE.MeshStandardMaterial({
    color: 0x353a42,
    metalness: 0.76,
    roughness: 0.44,
  });
  const leatherGripMat = new THREE.MeshStandardMaterial({
    color: 0x221f24,
    metalness: 0.14,
    roughness: 0.86,
  });

  // Long two-handed wrapped grip (-0.48 to +0.06 along Z)
  const gripGeo = new THREE.CylinderGeometry(0.029, 0.025, 0.54, 10);
  gripGeo.rotateX(Math.PI / 2);
  const grip = new THREE.Mesh(gripGeo, leatherGripMat);
  grip.position.z = -0.21;
  root.add(markBladeMesh(grip, false));

  // Decorative grip bands (mid-riser + collars)
  for (const bz of [-0.41, -0.22, -0.02]) {
    const bandGeo = new THREE.TorusGeometry(0.031, 0.008, 6, 12);
    const band = new THREE.Mesh(bandGeo, guardIronMat);
    band.position.z = bz;
    root.add(markBladeMesh(band, false));
  }

  // Faceted heavy iron pear/scent-stopper pommel
  const pommelGeo = new THREE.OctahedronGeometry(0.056, 1);
  pommelGeo.scale(0.95, 0.82, 1.15);
  const pommel = new THREE.Mesh(pommelGeo, guardIronMat);
  pommel.position.z = -0.50;
  root.add(markBladeMesh(pommel, false));

  // Central crossguard hub
  const hubGeo = new THREE.BoxGeometry(0.11, 0.056, 0.07);
  const hub = new THREE.Mesh(hubGeo, guardIronMat);
  hub.position.z = 0.07;
  root.add(markBladeMesh(hub, false));

  // Wide straight/gently swept crossguard quillions along +-X
  for (const side of [-1, 1] as const) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, 0, 0.07),
      new THREE.Vector3(side * 0.19, 0, 0.085),
      new THREE.Vector3(side * 0.34, 0, 0.115),
    ]);
    const armGeo = new THREE.TubeGeometry(armCurve, 10, 0.017, 7, false);
    const arm = new THREE.Mesh(armGeo, guardIronMat);
    root.add(markBladeMesh(arm, false));

    // Quillion finial knob
    const finialGeo = new THREE.SphereGeometry(0.024, 8, 8);
    const finial = new THREE.Mesh(finialGeo, guardIronMat);
    finial.position.set(side * 0.345, 0, 0.118);
    root.add(markBladeMesh(finial, false));

    // Characteristic Zweihander side rings near the guard/ricasso junction
    const sideRingGeo = new THREE.TorusGeometry(0.046, 0.009, 6, 14);
    const sideRing = new THREE.Mesh(sideRingGeo, guardIronMat);
    sideRing.position.set(side * 0.075, 0, 0.125);
    sideRing.rotation.x = Math.PI / 2;
    root.add(markBladeMesh(sideRing, false));
  }

  // Long dark steel ricasso (0.09 to 0.38)
  const ricassoGeo = new THREE.BoxGeometry(0.072, 0.026, 0.30);
  const ricasso = new THREE.Mesh(ricassoGeo, guardIronMat);
  ricasso.position.z = 0.24;
  root.add(markBladeMesh(ricasso, true));

  // Signature Twin Parrying Hooks / Flukes (Parierhaken) at z ~ 0.39
  const flukeHubGeo = new THREE.BoxGeometry(0.092, 0.036, 0.055);
  const flukeHub = new THREE.Mesh(flukeHubGeo, darkSteelMat);
  flukeHub.position.z = 0.39;
  root.add(markBladeMesh(flukeHub, true));

  for (const side of [-1, 1] as const) {
    const flukeShape = new THREE.Shape();
    flukeShape.moveTo(0, -0.022);
    flukeShape.quadraticCurveTo(0.11, -0.01, 0.22, 0.055);
    flukeShape.quadraticCurveTo(0.11, 0.032, 0, 0.024);
    flukeShape.closePath();

    const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    flukeGeo.translate(0, 0, -0.007);
    // Extrude is in XY -> rotate so X stays X and Y maps to +Z
    flukeGeo.rotateX(Math.PI / 2);
    if (side === -1) {
      flukeGeo.scale(-1, 1, 1);
    }
    const fluke = new THREE.Mesh(flukeGeo, edgeSteelMat);
    fluke.position.set(side * 0.036, 0, 0.395);
    root.add(markBladeMesh(fluke, true));
  }

  // Massive extra-long double-edged Zweihander main blade (0.41 to 1.68)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.044, 0.40);
  bladeShape.lineTo(-0.038, 1.48);
  bladeShape.lineTo(0, 1.70);
  bladeShape.lineTo(0.038, 1.48);
  bladeShape.lineTo(0.044, 0.40);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.008);
  bladeGeo.rotateX(Math.PI / 2);
  const blade = new THREE.Mesh(bladeGeo, edgeSteelMat);
  root.add(markBladeMesh(blade, true));

  // Dark central fuller spine running down the blade
  const fullerGeo = new THREE.BoxGeometry(0.022, 0.034, 1.06);
  const fuller = new THREE.Mesh(fullerGeo, darkSteelMat);
  fuller.position.z = 0.94;
  root.add(markBladeMesh(fuller, true));

  return root;
}

/**
 * 2) Katana (Rare / Blue)
 * Sleek polished light-grey slightly curved single-edged blade, small dark circular tsuba,
 * and long dark wrapped tsuka handle.
 */
export function createKatanaModel(): THREE.Group {
  const root = new THREE.Group();

  const polishedBladeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.18,
  });
  const spineSteelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.85,
    roughness: 0.32,
  });
  const tsubaMat = new THREE.MeshStandardMaterial({
    color: 0x1e222a,
    metalness: 0.72,
    roughness: 0.45,
  });
  const tsukaMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    metalness: 0.12,
    roughness: 0.88,
  });
  const habakiMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    metalness: 0.84,
    roughness: 0.28,
  });

  // Long oval dark wrapped tsuka handle (-0.36 to +0.04)
  const tsukaGeo = new THREE.CylinderGeometry(0.022, 0.020, 0.40, 10);
  tsukaGeo.rotateX(Math.PI / 2);
  tsukaGeo.scale(1.18, 0.82, 1.0);
  const tsuka = new THREE.Mesh(tsukaGeo, tsukaMat);
  tsuka.position.z = -0.16;
  root.add(markBladeMesh(tsuka, false));

  // Subtle dark cord-wrap ridges along tsuka
  for (let i = 0; i < 8; i++) {
    const wrapGeo = new THREE.TorusGeometry(0.022, 0.004, 5, 10);
    wrapGeo.scale(1.18, 0.82, 1.0);
    const wrap = new THREE.Mesh(wrapGeo, tsubaMat);
    wrap.position.z = -0.32 + i * 0.044;
    root.add(markBladeMesh(wrap, false));
  }

  // Kashira pommel cap
  const capGeo = new THREE.CylinderGeometry(0.023, 0.021, 0.032, 10);
  capGeo.rotateX(Math.PI / 2);
  capGeo.scale(1.18, 0.82, 1.0);
  const cap = new THREE.Mesh(capGeo, tsubaMat);
  cap.position.z = -0.365;
  root.add(markBladeMesh(cap, false));

  // Classic small circular dark iron tsuba guard
  const tsubaGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.018, 18);
  tsubaGeo.rotateX(Math.PI / 2);
  const tsuba = new THREE.Mesh(tsubaGeo, tsubaMat);
  tsuba.position.z = 0.05;
  root.add(markBladeMesh(tsuba, false));

  // Habaki blade collar
  const habakiGeo = new THREE.BoxGeometry(0.044, 0.026, 0.06);
  const habaki = new THREE.Mesh(habakiGeo, habakiMat);
  habaki.position.z = 0.09;
  root.add(markBladeMesh(habaki, false));

  // Slender gently curved single-edged katana blade (0.11 to 1.32)
  const bladeShape = new THREE.Shape();
  // Spine (mune) gently curves toward +X along length
  bladeShape.moveTo(-0.018, 0.10);
  bladeShape.quadraticCurveTo(-0.004, 0.72, 0.058, 1.24);
  // Kissaki sharp point
  bladeShape.lineTo(0.092, 1.34);
  // Sharp curved cutting edge (ha) returning smoothly
  bladeShape.quadraticCurveTo(0.028, 0.74, 0.022, 0.10);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.0055);
  bladeGeo.rotateX(Math.PI / 2);
  const blade = new THREE.Mesh(bladeGeo, polishedBladeMat);
  root.add(markBladeMesh(blade, true));

  // Darker brushed steel spine accent (shinogi-ji)
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.014, 0, 0.11),
    new THREE.Vector3(-0.001, 0, 0.70),
    new THREE.Vector3(0.056, 0, 1.24),
  ]);
  const spineGeo = new THREE.TubeGeometry(spineCurve, 14, 0.007, 6, false);
  const spine = new THREE.Mesh(spineGeo, spineSteelMat);
  root.add(markBladeMesh(spine, true));

  return root;
}

/**
 * 3) Espada de Dente de Enguia (Rare / Blue)
 * Sinister dark organic/bony charcoal curved blade with a strongly hooked crescent tip lined
 * internally with sharp needle teeth/spines, a curved mid-blade spur, and hooked spike pommel.
 */
export function createEelToothSwordModel(): THREE.Group {
  const root = new THREE.Group();

  const darkChitinMat = new THREE.MeshStandardMaterial({
    color: 0x3b3835,
    metalness: 0.58,
    roughness: 0.48,
  });
  const bonyEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x6f6b64,
    metalness: 0.68,
    roughness: 0.34,
  });
  const toothSpineMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    metalness: 0.76,
    roughness: 0.28,
  });
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x262422,
    metalness: 0.42,
    roughness: 0.66,
  });

  // Organic slender dark hilt curving slightly into a sharp hooked pommel spur
  const hiltCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0, 0.08),
    new THREE.Vector3(0.0, 0, -0.14),
    new THREE.Vector3(0.015, 0, -0.32),
  ]);
  const hiltGeo = new THREE.TubeGeometry(hiltCurve, 10, 0.021, 7, false);
  const hilt = new THREE.Mesh(hiltGeo, hiltMat);
  root.add(markBladeMesh(hilt, false));

  // Curved pommel spike (distinctive rear talon from reference image)
  const pommelShape = new THREE.Shape();
  pommelShape.moveTo(-0.016, -0.28);
  pommelShape.quadraticCurveTo(0.045, -0.34, 0.085, -0.47);
  pommelShape.quadraticCurveTo(0.018, -0.40, -0.028, -0.35);
  pommelShape.closePath();
  const pommelGeo = new THREE.ExtrudeGeometry(pommelShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  pommelGeo.translate(0, 0, -0.007);
  pommelGeo.rotateX(Math.PI / 2);
  const pommelSpur = new THREE.Mesh(pommelGeo, bonyEdgeMat);
  root.add(markBladeMesh(pommelSpur, false));

  // Organic twisted sinewy main blade with wide hooked crescent tip (0.06 to 1.32)
  const bladeShape = new THREE.Shape();
  // Outer back spine sweeping gently S-curved then hooking dramatically at tip
  bladeShape.moveTo(-0.022, 0.06);
  bladeShape.bezierCurveTo(-0.055, 0.34, -0.04, 0.66, 0.03, 0.92);
  bladeShape.bezierCurveTo(0.11, 1.12, 0.24, 1.24, 0.34, 1.22);
  // Broad dark organic hook crest bending back toward inner side
  bladeShape.bezierCurveTo(0.39, 1.18, 0.38, 1.04, 0.29, 0.92);
  // Sharp hooked fang tip
  bladeShape.lineTo(0.24, 0.87);
  // Concave inner hollow of the crescent hook (where needle teeth sit)
  bladeShape.bezierCurveTo(0.26, 0.99, 0.22, 1.09, 0.12, 1.07);
  bladeShape.bezierCurveTo(0.03, 1.04, -0.03, 0.91, -0.055, 0.72);
  // Mid-blade curved barb/spur pointing backward
  bladeShape.quadraticCurveTo(-0.145, 0.65, -0.175, 0.56);
  bladeShape.quadraticCurveTo(-0.095, 0.58, -0.04, 0.48);
  // Taper back to organic hilt
  bladeShape.quadraticCurveTo(-0.01, 0.28, 0.022, 0.06);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.01);
  bladeGeo.rotateX(Math.PI / 2);
  const blade = new THREE.Mesh(bladeGeo, darkChitinMat);
  root.add(markBladeMesh(blade, true));

  // Highlighted organic rib crest along the outer hook
  const ribCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.012, 0, 0.14),
    new THREE.Vector3(-0.028, 0, 0.52),
    new THREE.Vector3(0.06, 0, 0.92),
    new THREE.Vector3(0.24, 0, 1.15),
    new THREE.Vector3(0.30, 0, 0.98),
  ]);
  const ribGeo = new THREE.TubeGeometry(ribCurve, 16, 0.012, 6, false);
  const rib = new THREE.Mesh(ribGeo, bonyEdgeMat);
  root.add(markBladeMesh(rib, true));

  // Sharp needle eel-teeth lining the inner concave crescent curve
  const teethSpecs: Array<{ base: [number, number]; tip: [number, number]; rad: number }> = [
    { base: [0.245, 0.96], tip: [0.12, 0.89], rad: 0.009 },
    { base: [0.23, 1.03], tip: [0.06, 0.95], rad: 0.01 },
    { base: [0.19, 1.075], tip: [0.055, 1.005], rad: 0.0085 },
    { base: [0.145, 1.078], tip: [0.04, 1.035], rad: 0.0075 },
  ];
  for (const t of teethSpecs) {
    const start = new THREE.Vector3(t.base[0], 0, t.base[1]);
    const end = new THREE.Vector3(t.tip[0], 0, t.tip[1]);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const coneGeo = new THREE.ConeGeometry(t.rad, len, 6);
    coneGeo.translate(0, len * 0.5, 0);
    const tooth = new THREE.Mesh(coneGeo, toothSpineMat);
    tooth.position.copy(start);
    tooth.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    root.add(markBladeMesh(tooth, true));
  }

  return root;
}

/**
 * 4) Espada da Cruz Dourada (Rare / Blue)
 * Ornate ceremonial straight sword in aged gold & burnished bronze, dark spiral grip,
 * crown pommel, wide gothic crossguard with hanging filigree fringes, and a radiant
 * circular solar-cross emblem sculpted near the tip.
 */
export function createGoldenCrossSwordModel(): THREE.Group {
  const root = new THREE.Group();

  const agedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd4ae4f,
    metalness: 0.86,
    roughness: 0.28,
    emissive: 0x5c4310,
    emissiveIntensity: 0.22,
  });
  const radiantGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf6de87,
    metalness: 0.9,
    roughness: 0.2,
    emissive: 0xb48a28,
    emissiveIntensity: 0.34,
  });
  const burnishedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8f6b2c,
    metalness: 0.78,
    roughness: 0.38,
  });
  const darkGripMat = new THREE.MeshStandardMaterial({
    color: 0x261e1a,
    metalness: 0.18,
    roughness: 0.84,
  });

  // Dark spiral-wrapped grip (-0.28 to +0.04)
  const gripGeo = new THREE.CylinderGeometry(0.025, 0.023, 0.32, 10);
  gripGeo.rotateX(Math.PI / 2);
  const grip = new THREE.Mesh(gripGeo, darkGripMat);
  grip.position.z = -0.12;
  root.add(markBladeMesh(grip, false));

  // Spiral golden wire ribs around grip
  for (let i = 0; i < 6; i++) {
    const wireGeo = new THREE.TorusGeometry(0.026, 0.0045, 5, 10);
    const wire = new THREE.Mesh(wireGeo, agedGoldMat);
    wire.position.z = -0.25 + i * 0.05;
    wire.rotation.x = 0.28;
    root.add(markBladeMesh(wire, false));
  }

  // Ornate stepped golden crown pommel
  const pommelBaseGeo = new THREE.CylinderGeometry(0.042, 0.028, 0.055, 8);
  pommelBaseGeo.rotateX(Math.PI / 2);
  const pommelBase = new THREE.Mesh(pommelBaseGeo, agedGoldMat);
  pommelBase.position.z = -0.31;
  root.add(markBladeMesh(pommelBase, false));

  const pommelGemGeo = new THREE.OctahedronGeometry(0.032, 0);
  const pommelGem = new THREE.Mesh(pommelGemGeo, radiantGoldMat);
  pommelGem.position.z = -0.35;
  root.add(markBladeMesh(pommelGem, false));

  // Wide gothic crossguard bar along +-X
  const guardHubGeo = new THREE.OctahedronGeometry(0.062, 0);
  guardHubGeo.scale(1.1, 0.65, 1.0);
  const guardHub = new THREE.Mesh(guardHubGeo, agedGoldMat);
  guardHub.position.z = 0.07;
  root.add(markBladeMesh(guardHub, false));

  const crossBarGeo = new THREE.BoxGeometry(0.62, 0.034, 0.044);
  const crossBar = new THREE.Mesh(crossBarGeo, agedGoldMat);
  crossBar.position.z = 0.07;
  root.add(markBladeMesh(crossBar, false));

  // Gothic fleur-de-lis tips & hanging filigree pendants under crossguard
  for (const side of [-1, 1] as const) {
    const tipGeo = new THREE.ConeGeometry(0.032, 0.09, 6);
    tipGeo.rotateZ(-side * (Math.PI / 2));
    const tip = new THREE.Mesh(tipGeo, radiantGoldMat);
    tip.position.set(side * 0.34, 0, 0.07);
    root.add(markBladeMesh(tip, false));

    // Hanging pointed gothic filigree ornaments descending toward -Z (guard underside)
    for (const fx of [0.11, 0.19, 0.27]) {
      const len = fx === 0.19 ? 0.095 : 0.068;
      const fringeGeo = new THREE.ConeGeometry(0.015, len, 5);
      fringeGeo.rotateX(-Math.PI / 2);
      const fringe = new THREE.Mesh(fringeGeo, burnishedBronzeMat);
      fringe.position.set(side * fx, 0, 0.07 - len * 0.55);
      root.add(markBladeMesh(fringe, false));
    }
  }

  // Ceremonial straight double-edged golden-bronze blade (0.09 to 1.24)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.056, 0.08);
  bladeShape.lineTo(-0.044, 1.04);
  bladeShape.lineTo(0, 1.26);
  bladeShape.lineTo(0.044, 1.04);
  bladeShape.lineTo(0.056, 0.08);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.009,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, -0.008);
  bladeGeo.rotateX(Math.PI / 2);
  const blade = new THREE.Mesh(bladeGeo, agedGoldMat);
  root.add(markBladeMesh(blade, true));

  // Burnished engraved central fuller ridge
  const fullerGeo = new THREE.BoxGeometry(0.022, 0.032, 0.72);
  const fuller = new THREE.Mesh(fullerGeo, burnishedBronzeMat);
  fuller.position.z = 0.48;
  root.add(markBladeMesh(fuller, true));

  // Signature Radiant Circular Solar-Cross Emblem sculpted near the upper blade (z ~ 0.90)
  const emblemZ = 0.90;
  const solarRingGeo = new THREE.TorusGeometry(0.095, 0.015, 7, 20);
  solarRingGeo.rotateX(Math.PI / 2);
  const solarRing = new THREE.Mesh(solarRingGeo, radiantGoldMat);
  solarRing.position.z = emblemZ;
  root.add(markBladeMesh(solarRing, true));

  const solarCrossHGeo = new THREE.BoxGeometry(0.24, 0.022, 0.026);
  const solarCrossH = new THREE.Mesh(solarCrossHGeo, radiantGoldMat);
  solarCrossH.position.z = emblemZ;
  root.add(markBladeMesh(solarCrossH, true));

  const solarCoreGeo = new THREE.OctahedronGeometry(0.038, 0);
  solarCoreGeo.scale(1.0, 0.65, 1.0);
  const solarCore = new THREE.Mesh(solarCoreGeo, radiantGoldMat);
  solarCore.position.z = emblemZ;
  root.add(markBladeMesh(solarCore, true));

  // Diagonal sunburst rays around the circular emblem
  for (let r = 0; r < 4; r++) {
    const ang = Math.PI * 0.25 + r * (Math.PI * 0.5);
    const rayGeo = new THREE.ConeGeometry(0.014, 0.08, 4);
    rayGeo.rotateX(Math.PI / 2);
    const ray = new THREE.Mesh(rayGeo, radiantGoldMat);
    ray.position.set(Math.sin(ang) * 0.11, 0, emblemZ + Math.cos(ang) * 0.11);
    ray.rotation.y = ang;
    root.add(markBladeMesh(ray, true));
  }

  return root;
}

/**
 * 5) Rapieira Congelada (Rare / Blue)
 * Ultra-slim needle-sharp thrusting rapier in frosted pale silver-ice-blue steel,
 * swept frosted shell cup guard enclosing the hand, and jagged ice crystals clinging to the ricasso.
 */
export function createFrozenRapierModel(): THREE.Group {
  const root = new THREE.Group();

  const frostSteelMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.88,
    roughness: 0.18,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.22,
  });
  const iceCrystalMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    metalness: 0.25,
    roughness: 0.12,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.86,
  });
  const cupSteelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.82,
    roughness: 0.26,
    emissive: 0x1e3a5f,
    emissiveIntensity: 0.16,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.32,
    roughness: 0.72,
  });

  // Slim frost-wrapped grip (-0.25 to +0.03)
  const gripGeo = new THREE.CylinderGeometry(0.019, 0.017, 0.28, 10);
  gripGeo.rotateX(Math.PI / 2);
  const grip = new THREE.Mesh(gripGeo, gripMat);
  grip.position.z = -0.11;
  root.add(markBladeMesh(grip, false));

  // Rounded frosted pommel
  const pommelGeo = new THREE.SphereGeometry(0.036, 10, 10);
  pommelGeo.scale(0.95, 0.95, 1.15);
  const pommel = new THREE.Mesh(pommelGeo, cupSteelMat);
  pommel.position.z = -0.27;
  root.add(markBladeMesh(pommel, false));

  // Sculpted swept frosted shell cup guard enclosing the hand
  const cupPts: THREE.Vector2[] = [
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.075, 0.015),
    new THREE.Vector2(0.118, 0.055),
    new THREE.Vector2(0.126, 0.105),
    new THREE.Vector2(0.102, 0.135),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, 14);
  // Open bowl faces toward -Z (enclosing the hand) while convex shell faces +Z
  cupGeo.rotateX(-Math.PI / 2);
  const cup = new THREE.Mesh(cupGeo, cupSteelMat);
  cup.position.z = 0.125;
  root.add(markBladeMesh(cup, false));

  // Swept knuckle-bow filigree curving from cup rim back to pommel
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.105, 0, 0.03),
    new THREE.Vector3(0.132, 0, -0.10),
    new THREE.Vector3(0.085, 0, -0.22),
    new THREE.Vector3(0.022, 0, -0.265),
  ]);
  const bowGeo = new THREE.TubeGeometry(bowCurve, 12, 0.010, 6, false);
  const bow = new THREE.Mesh(bowGeo, frostSteelMat);
  root.add(markBladeMesh(bow, false));

  // Small cross-quillions emerging from the frost shell guard
  for (const side of [-1, 1] as const) {
    const qCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.06, 0, 0.10),
      new THREE.Vector3(side * 0.16, 0, 0.11),
      new THREE.Vector3(side * 0.21, 0, 0.15),
    ]);
    const qGeo = new THREE.TubeGeometry(qCurve, 8, 0.009, 6, false);
    const qMesh = new THREE.Mesh(qGeo, frostSteelMat);
    root.add(markBladeMesh(qMesh, false));
  }

  // Ultra-slim sharp needle rapier blade (0.11 to 1.38)
  const needleGeo = new THREE.ConeGeometry(0.024, 1.28, 4);
  needleGeo.rotateX(Math.PI / 2);
  needleGeo.rotateZ(Math.PI / 4);
  needleGeo.scale(1.15, 0.55, 1.0);
  const needle = new THREE.Mesh(needleGeo, frostSteelMat);
  needle.position.z = 0.75;
  root.add(markBladeMesh(needle, true));

  // Jagged translucent ice crystals clinging to the ricasso / base of blade
  const shardSpecs: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    r: number;
    h: number;
  }> = [
    { pos: [0.028, 0.01, 0.19], rot: [0.95, 0.25, -0.45], r: 0.022, h: 0.14 },
    { pos: [-0.032, -0.006, 0.22], rot: [1.05, -0.35, 0.55], r: 0.020, h: 0.13 },
    { pos: [0.015, 0.02, 0.29], rot: [1.22, 0.18, -0.25], r: 0.016, h: 0.11 },
    { pos: [-0.018, 0.016, 0.34], rot: [1.28, -0.2, 0.3], r: 0.014, h: 0.095 },
    { pos: [0.055, 0.0, 0.12], rot: [0.6, 0.4, -0.7], r: 0.019, h: 0.10 },
    { pos: [-0.055, 0.0, 0.12], rot: [0.6, -0.4, 0.7], r: 0.019, h: 0.10 },
  ];
  for (const s of shardSpecs) {
    const sGeo = new THREE.ConeGeometry(s.r, s.h, 5);
    const sMesh = new THREE.Mesh(sGeo, iceCrystalMat);
    sMesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
    sMesh.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
    root.add(markBladeMesh(sMesh, true));
  }

  return root;
}

export function createRareSwordModel(weaponId: string): THREE.Group | null {
  switch (weaponId) {
    case 'wp_zweihander':
      return createZweihanderModel();
    case 'wp_katana':
      return createKatanaModel();
    case 'wp_eel_tooth_sword':
      return createEelToothSwordModel();
    case 'wp_golden_cross_sword':
      return createGoldenCrossSwordModel();
    case 'wp_frozen_rapier':
      return createFrozenRapierModel();
    default:
      return null;
  }
}

/**
 * Translucent faceted ice-crystal shell attached to a Frozen enemy (ZERO PointLight).
 */
export function createEnemyFreezeShellMesh(): THREE.Group {
  const group = new THREE.Group();

  const outerIceMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.42,
    metalness: 0.15,
    roughness: 0.12,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const shardIceMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.52,
    metalness: 0.2,
    roughness: 0.1,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const frostBaseMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Main faceted crystal block encasing the enemy torso
  const coreGeo = new THREE.CylinderGeometry(0.68, 0.86, 1.95, 6);
  const core = new THREE.Mesh(coreGeo, outerIceMat);
  core.position.y = 0.98;
  core.renderOrder = 6;
  group.add(core);

  // Diagonal crystalline spires jutting out around the base
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.25;
    const h = 0.85 + (i % 2) * 0.38;
    const spireGeo = new THREE.ConeGeometry(0.24, h, 5);
    const spire = new THREE.Mesh(spireGeo, shardIceMat);
    spire.position.set(Math.cos(ang) * 0.58, h * 0.42, Math.sin(ang) * 0.58);
    spire.rotation.z = -Math.cos(ang) * 0.34;
    spire.rotation.x = Math.sin(ang) * 0.34;
    spire.renderOrder = 7;
    group.add(spire);
  }

  // Ground frost ring
  const ringGeo = new THREE.RingGeometry(0.72, 1.08, 18);
  ringGeo.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, frostBaseMat);
  ring.position.y = 0.06;
  ring.renderOrder = 5;
  group.add(ring);

  group.visible = false;
  return group;
}

/**
 * Soft golden ceremonial prayer aura around the hero for Prece Dourada (ZERO PointLight).
 */
export function createGoldenPrayerAuraMesh(): THREE.Group {
  const group = new THREE.Group();

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const softFillMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const outerRingGeo = new THREE.RingGeometry(1.12, 1.32, 32);
  outerRingGeo.rotateX(-Math.PI / 2);
  const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
  outerRing.position.y = 0.08;
  outerRing.renderOrder = 6;
  group.add(outerRing);

  // Subtle solar cross inside the prayer circle
  const crossBarGeo = new THREE.PlaneGeometry(2.2, 0.12);
  crossBarGeo.rotateX(-Math.PI / 2);
  const crossA = new THREE.Mesh(crossBarGeo, softFillMat);
  crossA.position.y = 0.07;
  crossA.renderOrder = 5;
  const crossB = new THREE.Mesh(crossBarGeo, softFillMat);
  crossB.position.y = 0.07;
  crossB.rotation.y = Math.PI / 2;
  crossB.renderOrder = 5;
  group.add(crossA, crossB);

  // Soft ascending translucent golden light column veil
  const columnGeo = new THREE.CylinderGeometry(0.95, 1.15, 2.2, 16, 1, true);
  const column = new THREE.Mesh(columnGeo, softFillMat);
  column.position.y = 1.1;
  column.renderOrder = 6;
  group.add(column);

  group.visible = false;
  return group;
}

/**
 * Subtle silver-azure guard stance arc at the hero's feet while Katana Defensive Stance is active (ZERO PointLight).
 */
export function createKatanaStanceIndicatorMesh(): THREE.Group {
  const group = new THREE.Group();
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const arcGeo = new THREE.RingGeometry(0.86, 0.98, 24, 1, -Math.PI * 0.42, Math.PI * 0.84);
  arcGeo.rotateX(-Math.PI / 2);
  const frontArc = new THREE.Mesh(arcGeo, arcMat);
  frontArc.position.y = 0.08;
  frontArc.renderOrder = 6;
  const backArc = new THREE.Mesh(arcGeo, arcMat);
  backArc.position.y = 0.08;
  backArc.rotation.y = Math.PI;
  backArc.renderOrder = 6;
  group.add(frontArc, backArc);
  group.visible = false;
  return group;
}
