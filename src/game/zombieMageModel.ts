import * as THREE from 'three';
import type { RigHandles } from './models';

let sharedTatteredClothTex: { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } | null = null;
let sharedDecayedSkinBump: THREE.CanvasTexture | null = null;

function getTatteredClothTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  if (sharedTatteredClothTex) return sharedTatteredClothTex;

  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Dusty decayed dark slate-taupe robe base
  cCtx.fillStyle = '#3d3935';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Coarse burlap weave + dust blotches + worn fray lines
  for (let y = 0; y < size; y += 3) {
    const shade = 52 + ((y * 19) % 16);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 8}, 0.35)`;
    cCtx.fillRect(0, y, size, 1);
    bCtx.fillStyle = y % 6 === 0 ? 'rgba(170,170,170,0.45)' : 'rgba(90,90,90,0.45)';
    bCtx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    cCtx.fillStyle = 'rgba(28, 25, 23, 0.25)';
    cCtx.fillRect(x, 0, 1, size);
    bCtx.fillStyle = 'rgba(110, 110, 110, 0.32)';
    bCtx.fillRect(x, 0, 1, size);
  }

  // Dusty crypt grime patches & worn faded hem discoloration
  for (let i = 0; i < 42; i++) {
    const px = ((i * 73) % size);
    const py = ((i * 137) % size);
    const r = 10 + (i % 18);
    const dusty = i % 3 === 0;
    const g = cCtx.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, dusty ? 'rgba(128, 120, 106, 0.34)' : 'rgba(22, 20, 24, 0.42)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(px, py, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Subtle vertical tears & frayed seams
  cCtx.strokeStyle = 'rgba(16, 14, 18, 0.55)';
  cCtx.lineWidth = 1.6;
  for (let i = 0; i < 14; i++) {
    const sx = ((i * 53 + 17) % size);
    const sy = ((i * 41) % size);
    cCtx.beginPath();
    cCtx.moveTo(sx, sy);
    cCtx.lineTo(sx + ((i % 3) - 1) * 5, sy + 24 + (i % 18));
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);

  sharedTatteredClothTex = { map, bump };
  return sharedTatteredClothTex;
}

function getDecayedSkinBump(): THREE.CanvasTexture {
  if (sharedDecayedSkinBump) return sharedDecayedSkinBump;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = (i * 37) % size;
    const y = (i * 61) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(55,55,55,0.45)' : 'rgba(175,175,175,0.35)';
    ctx.fillRect(x, y, 4 + (i % 6), 2 + (i % 4));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  sharedDecayedSkinBump = tex;
  return tex;
}

function regMesh(mesh: THREE.Mesh, hitMeshes: THREE.Mesh[], castShadow = true): THREE.Mesh {
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  hitMeshes.push(mesh);
  return mesh;
}

/**
 * Builds a ragged torn cloth strip/panel with irregular jagged bottom edge via ExtrudeGeometry.
 */
function createRaggedClothPanel(
  topWidth: number,
  bottomWidth: number,
  height: number,
  seed: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-topWidth * 0.5, 0);
  shape.lineTo(topWidth * 0.5, 0);
  shape.lineTo(bottomWidth * 0.5, -height * 0.78);
  // Jagged tattered hem teeth
  const teeth = 5;
  for (let i = teeth; i >= 0; i--) {
    const u = i / teeth;
    const x = THREE.MathUtils.lerp(-bottomWidth * 0.5, bottomWidth * 0.5, u);
    const jag = ((Math.sin(i * 2.7 + seed * 4.1) * 0.5 + 0.5) * 0.24 + (i % 2 === 0 ? 0.08 : -0.14)) * height;
    shape.lineTo(x, -height * 0.88 - jag);
  }
  shape.lineTo(-topWidth * 0.5, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.015);
  return geo;
}

/**
 * Builds the long, crooked ancient carved staff via TubeGeometry + LatheGeometry collars
 * crowned with carved claws holding a glowing arcane-shadow crystal core.
 */
function buildAncientMageStaff(
  woodMat: THREE.MeshStandardMaterial,
  bronzeMat: THREE.MeshStandardMaterial,
  gemMat: THREE.MeshStandardMaterial,
  haloMat: THREE.MeshBasicMaterial
): { staffGroup: THREE.Group; haloMesh: THREE.Mesh } {
  const staffGroup = new THREE.Group();

  // Slightly gnarled ancient staff shaft (length ~1.95m, held near y = 0)
  const shaftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.82, 0),
    new THREE.Vector3(0.025, -0.25, 0.015),
    new THREE.Vector3(-0.02, 0.35, -0.02),
    new THREE.Vector3(0.03, 0.82, 0.025),
    new THREE.Vector3(0, 1.06, 0),
  ]);
  const shaft = new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 16, 0.036, 7, false), woodMat);
  shaft.castShadow = true;
  staffGroup.add(shaft);

  // Turned decorative ancient bronze collars (LatheGeometry)
  const collarPts = [
    new THREE.Vector2(0.032, 0),
    new THREE.Vector2(0.056, 0.02),
    new THREE.Vector2(0.044, 0.055),
    new THREE.Vector2(0.068, 0.095),
    new THREE.Vector2(0.052, 0.135),
    new THREE.Vector2(0.034, 0.16),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPts, 10);
  const topCollar = new THREE.Mesh(collarGeo, bronzeMat);
  topCollar.position.y = 0.88;
  topCollar.castShadow = true;
  staffGroup.add(topCollar);

  const gripCollar = new THREE.Mesh(collarGeo, bronzeMat);
  gripCollar.position.y = -0.1;
  gripCollar.scale.set(0.85, 0.72, 0.85);
  staffGroup.add(gripCollar);

  // Bottom worn iron ferrule tip
  const ferrule = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 6), bronzeMat);
  ferrule.rotation.x = Math.PI;
  ferrule.position.y = -0.88;
  staffGroup.add(ferrule);

  // Sculpted crooked cradle prongs framing the magical gem at the staff head (3 curved arches)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const prongCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.055, 1.0, sa * 0.055),
      new THREE.Vector3(ca * 0.17, 1.15, sa * 0.17),
      new THREE.Vector3(ca * 0.14, 1.32, sa * 0.14),
      new THREE.Vector3(ca * 0.045, 1.41, sa * 0.045),
    ]);
    const prong = new THREE.Mesh(new THREE.TubeGeometry(prongCurve, 9, 0.017, 5, false), bronzeMat);
    prong.castShadow = true;
    staffGroup.add(prong);
  }

  // Faceted glowing magical crystal core suspended inside the cradle
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), gemMat);
  gem.scale.set(0.85, 1.35, 0.85);
  gem.position.y = 1.21;
  staffGroup.add(gem);

  // Translucent outer aura halo pulsing during spellcasting & Vendaval
  const haloMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.165, 1), haloMat);
  haloMesh.scale.set(0.95, 1.25, 0.95);
  haloMesh.position.y = 1.21;
  haloMesh.renderOrder = 4;
  staffGroup.add(haloMesh);

  return { staffGroup, haloMesh };
}

/**
 * Builds the Zumbi Mago (Undead Decayed Mage) for Dungeon 1 (Bastilha das Planícies):
 * - Gaunt hunched silhouette wrapped in dusty, ragged, tattered robes & torn cloak
 * - Cadaverous withered skin, bony clawed hands, and tarnished ancient brow circlet
 * - Long crooked carved staff with glowing arcane crystal core
 */
export function createZombieMageModel(isElite = false): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.22 : 1.04;

  // Ground contact shadow flush on dungeon floor
  const shadowGeo = new THREE.CircleGeometry(0.62 * baseScale, 20);
  shadowGeo.rotateX(-Math.PI / 2);
  const contactShadow = new THREE.Mesh(
    shadowGeo,
    new THREE.MeshBasicMaterial({
      color: 0x050508,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    })
  );
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  const clothTex = getTatteredClothTextures();
  const skinBump = getDecayedSkinBump();

  // Varied PBR materials (roughness differs >= 0.35 between cloth, bone/skin, bronze circlet, and crystal)
  const robeMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x4b3f54 : 0x5c564e,
    map: clothTex.map,
    bumpMap: clothTex.bump,
    bumpScale: 0.025,
    roughness: 0.92,
    metalness: 0.04,
  });
  const innerTunicMat = new THREE.MeshStandardMaterial({
    color: 0x2c2827,
    bumpMap: clothTex.bump,
    bumpScale: 0.02,
    roughness: 0.94,
    metalness: 0.03,
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x382d44 : 0x45403a,
    map: clothTex.map,
    bumpMap: clothTex.bump,
    bumpScale: 0.03,
    roughness: 0.9,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const corpseSkinMat = new THREE.MeshStandardMaterial({
    color: 0x7c8274,
    bumpMap: skinBump,
    bumpScale: 0.02,
    roughness: 0.82,
    metalness: 0.05,
    flatShading: true,
  });
  const witheredBoneMat = new THREE.MeshStandardMaterial({
    color: 0x999585,
    roughness: 0.72,
    metalness: 0.06,
    flatShading: true,
  });
  const ancientBronzeMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xb48a3e : 0x7c6848,
    roughness: 0.42,
    metalness: 0.74,
    flatShading: true,
  });
  const staffWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c20,
    bumpMap: skinBump,
    bumpScale: 0.025,
    roughness: 0.86,
    metalness: 0.08,
  });
  const staffGemMat = new THREE.MeshStandardMaterial({
    color: 0xa7f3d0,
    emissive: 0x6d28d9,
    emissiveIntensity: 1.35,
    roughness: 0.16,
    metalness: 0.18,
    flatShading: true,
  });
  const staffHaloMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x99f6e4 });

  // Main articulated body pivot
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.74 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // --- GAUNT HUNCHED TORSO & LAYERED TATTERED ROBES ---
  const spineCore = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.62, 7), innerTunicMat),
    hitMeshes
  );
  spineCore.position.set(0, 0.28, 0.02);
  spineCore.rotation.x = 0.16;
  bodyPivot.add(spineCore);

  // Worn draped vestment over upper chest & hunched shoulders
  const upperRobe = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.44, 7), robeMat),
    hitMeshes
  );
  upperRobe.position.set(0, 0.37, 0.03);
  upperRobe.scale.set(1.06, 1.0, 0.84);
  upperRobe.rotation.x = 0.14;
  bodyPivot.add(upperRobe);

  // Dusty frayed rope sash / belt knotted at waist
  const ropeBelt = regMesh(
    new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.032, 6, 12), ancientBronzeMat),
    hitMeshes
  );
  ropeBelt.rotation.x = Math.PI / 2 + 0.08;
  ropeBelt.position.set(0, 0.06, 0.02);
  bodyPivot.add(ropeBelt);

  // Tattered shawl / dusty collar draped across hunched shoulders
  const shawlCollar = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.18, 8, 1, true), cloakMat),
    hitMeshes
  );
  shawlCollar.position.set(0, 0.54, 0.01);
  shawlCollar.rotation.x = 0.18;
  bodyPivot.add(shawlCollar);

  // Irregular hanging tattered skirt panels around lower robe (ExtrudeGeometry with jagged hems)
  const tatteredHemMeshes: THREE.Mesh[] = [];
  const skirtAngles = [-2.5, -1.65, -0.78, 0.0, 0.82, 1.7, 2.55];
  for (let i = 0; i < skirtAngles.length; i++) {
    const a = skirtAngles[i];
    const panelGeo = createRaggedClothPanel(0.22, 0.29, 0.62 + (i % 3) * 0.08, i + 1);
    const panel = regMesh(new THREE.Mesh(panelGeo, i % 2 === 0 ? robeMat : cloakMat), hitMeshes);
    panel.position.set(Math.sin(a) * 0.19, 0.07, Math.cos(a) * 0.17);
    panel.rotation.y = a;
    panel.rotation.x = -0.1;
    bodyPivot.add(panel);
    tatteredHemMeshes.push(panel);
  }

  // Torn trailing hooded mantle / cloak hanging off hunched back
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.58, -0.14);
  bodyPivot.add(capePivot);

  const cloakGeo = createRaggedClothPanel(0.54, 0.78, 1.12, 11);
  const capeMesh = regMesh(new THREE.Mesh(cloakGeo, cloakMat), hitMeshes);
  capeMesh.position.set(0, 0.02, -0.02);
  capeMesh.rotation.x = 0.18;
  capePivot.add(capeMesh);

  // Secondary overlapping torn back strip for layered depth
  const backShredGeo = createRaggedClothPanel(0.28, 0.42, 0.84, 23);
  const backShred = new THREE.Mesh(backShredGeo, robeMat);
  backShred.position.set(0.06, -0.02, -0.055);
  backShred.rotation.set(0.24, 0.08, -0.06);
  capePivot.add(backShred);

  // --- CADAVEROUS HEAD & ANCIENT BROW CIRCLET ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.64, 0.11);
  bodyPivot.add(headPivot);

  // Thin weathered neck
  const neck = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.16, 6), corpseSkinMat),
    hitMeshes
  );
  neck.position.set(0, 0.04, -0.01);
  neck.rotation.x = 0.24;
  headPivot.add(neck);

  // Gaunt skull cranium + hollow cheek/jaw contour
  const cranium = regMesh(
    new THREE.Mesh(new THREE.SphereGeometry(0.155, 8, 7), corpseSkinMat),
    hitMeshes
  );
  cranium.scale.set(0.88, 1.05, 0.96);
  cranium.position.set(0, 0.19, 0.02);
  headPivot.add(cranium);

  const jaw = regMesh(
    new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.12, 6), corpseSkinMat),
    hitMeshes
  );
  jaw.position.set(0, 0.075, 0.065);
  jaw.rotation.x = 0.12;
  headPivot.add(jaw);

  // Hollow shadowed sockets + eerie pale-cyan undead pinprick eyes
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x0b0a10 });
  const socketL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), socketMat);
  socketL.position.set(-0.056, 0.2, 0.132);
  const socketR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), socketMat);
  socketR.position.set(0.056, 0.2, 0.132);
  const eyeL = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), eyeMat);
  eyeL.position.set(-0.056, 0.2, 0.156);
  const eyeR = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), eyeMat);
  eyeR.position.set(0.056, 0.2, 0.156);
  headPivot.add(socketL, socketR, eyeL, eyeR);

  // Ancient corroded bronze forehead circlet/headband + central decayed rune crest
  const circlet = regMesh(
    new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 6, 14), ancientBronzeMat),
    hitMeshes
  );
  circlet.rotation.x = Math.PI / 2 - 0.12;
  circlet.position.set(0, 0.255, 0.025);
  headPivot.add(circlet);

  const crest = regMesh(
    new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), ancientBronzeMat),
    hitMeshes
  );
  crest.scale.set(0.85, 1.35, 0.55);
  crest.position.set(0, 0.275, 0.165);
  headPivot.add(crest);

  // Tattered decayed cloth cowl / hair-shroud hanging down the back of the skull
  const cowlBack = regMesh(
    new THREE.Mesh(createRaggedClothPanel(0.24, 0.3, 0.34, 7), cloakMat),
    hitMeshes
  );
  cowlBack.position.set(0, 0.28, -0.09);
  cowlBack.rotation.x = 0.22;
  headPivot.add(cowlBack);

  // --- WITHERED CADAVEROUS ARMS, TATTERED SLEEVES & STAFF ---
  const buildUndeadArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 0.52, 0.04);
    bodyPivot.add(pivot);

    // Gaunt ragged shoulder sleeve
    const upperSleeve = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.3, 6), robeMat),
      hitMeshes
    );
    upperSleeve.position.y = -0.14;
    pivot.add(upperSleeve);

    // Withered bony forearm
    const forearm = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.32, 6), corpseSkinMat),
      hitMeshes
    );
    forearm.position.set(0, -0.4, 0.06);
    forearm.rotation.x = -0.35;
    pivot.add(forearm);

    // Hanging tattered sleeve drape dangling from elbow/wrist
    const sleeveDrape = new THREE.Mesh(createRaggedClothPanel(0.13, 0.19, 0.34, side === -1 ? 15 : 19), cloakMat);
    sleeveDrape.position.set(0, -0.26, 0.02);
    sleeveDrape.rotation.y = side * Math.PI * 0.5;
    pivot.add(sleeveDrape);

    // Cadaverous bony hand + 3 crooked fingers
    const hand = regMesh(
      new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.075, 0.055), witheredBoneMat),
      hitMeshes
    );
    hand.position.set(0, -0.56, 0.13);
    pivot.add(hand);

    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.095, 4), witheredBoneMat);
      finger.position.set(f * 0.022, -0.62, 0.165);
      finger.rotation.x = Math.PI * 0.8;
      pivot.add(finger);
    }

    return pivot;
  };

  const armLPivot = buildUndeadArm(-1);
  const armRPivot = buildUndeadArm(1);

  // Attach long ancient carved staff to right hand
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.56, 0.16);
  weaponPivot.rotation.set(0.28, 0, -0.06);
  armRPivot.add(weaponPivot);

  const staff = buildAncientMageStaff(staffWoodMat, ancientBronzeMat, staffGemMat, staffHaloMat);
  weaponPivot.add(staff.staffGroup);

  // --- THIN ASYMMETRIC UNDEAD LEGS ---
  const buildUndeadLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, -0.02, 0);
    bodyPivot.add(pivot);

    const thigh = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.36, 6), innerTunicMat),
      hitMeshes
    );
    thigh.position.y = -0.18;
    pivot.add(thigh);

    // Exposed bony shin & dusty wrappings
    const shin = regMesh(
      new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.36, 6), corpseSkinMat),
      hitMeshes
    );
    shin.position.set(0, -0.52, -0.01);
    pivot.add(shin);

    const foot = regMesh(
      new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.065, 0.16), innerTunicMat),
      hitMeshes
    );
    foot.position.set(0, -0.7, 0.04);
    pivot.add(foot);

    return pivot;
  };

  const legLPivot = buildUndeadLeg(-1);
  const legRPivot = buildUndeadLeg(1);

  // Default hunched shambling stance
  bodyPivot.rotation.set(0.26, 0, 0.06);
  headPivot.rotation.set(-0.14, 0, 0.18);
  armLPivot.rotation.set(-0.52, 0, -0.16);
  armRPivot.rotation.set(-0.34, 0, 0.12);

  return {
    root,
    bodyPivot,
    headPivot,
    capePivot,
    capeMesh,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    zombieMageRig: {
      staffGemMat,
      staffHaloMesh: staff.haloMesh,
      staffHaloMat,
      tatteredHemMeshes,
    },
  };
}
