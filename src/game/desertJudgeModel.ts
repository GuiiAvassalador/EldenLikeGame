import * as THREE from 'three';
import type { RigHandles } from './models';

export interface DesertJudgeRigHandles {
  coatFrontLPivot: THREE.Group;
  coatFrontRPivot: THREE.Group;
  coatBackPivot: THREE.Group;
  shoulderCapePivot: THREE.Group;
  handL: THREE.Group;
  handR: THREE.Group;
  flashMats: THREE.MeshStandardMaterial[];
  baseEmissives: number[];
}

/**
 * Generates a high-resolution clean painterly CanvasTexture for O Juiz's face
 * centered at UV (0.5, 0.5), paired with a sphere rotated -PI/2 on Y so it faces +Z cleanly.
 * Features corpse-pale white skin, stark brow/cheek hollows, small pale reddish-rimmed eyes,
 * and a wide fixed disturbing grin showing weathered teeth.
 */
function buildJudgeFaceTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base corpse-pale chalk skin wrapping cleanly around the entire bald head
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#dcd9d3');
  baseGrad.addColorStop(0.28, '#ebe8e2');
  baseGrad.addColorStop(0.62, '#e8e5df');
  baseGrad.addColorStop(0.88, '#c8c3bb');
  baseGrad.addColorStop(1, '#9d978e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient skull shading around the rear/temples so the front face glows ominously pale
  const faceGlow = ctx.createRadialGradient(256, 250, 26, 256, 250, 140);
  faceGlow.addColorStop(0, 'rgba(255, 253, 249, 0.45)');
  faceGlow.addColorStop(0.6, 'rgba(235, 232, 226, 0.12)');
  faceGlow.addColorStop(1, 'rgba(65, 62, 60, 0.32)');
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, w, h);

  // Soft brow/forehead contour (no hair — completely bald imposing dome)
  const browShade = ctx.createRadialGradient(256, 178, 8, 256, 186, 62);
  browShade.addColorStop(0, 'rgba(70, 68, 66, 0.25)');
  browShade.addColorStop(1, 'rgba(70, 68, 66, 0.0)');
  ctx.fillStyle = browShade;
  ctx.beginPath();
  ctx.ellipse(256, 184, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep stark shadowed diagonal streaks under eyes & cheekbones (faithful to reference portrait)
  const drawHollow = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 + side * 12, 222);
    ctx.quadraticCurveTo(256 + side * 34, 210, 256 + side * 56, 232);
    ctx.quadraticCurveTo(256 + side * 66, 258, 256 + side * 58, 272);
    ctx.quadraticCurveTo(256 + side * 32, 256, 256 + side * 12, 242);
    ctx.closePath();
    const hg = ctx.createLinearGradient(256 + side * 12, 218, 256 + side * 62, 268);
    hg.addColorStop(0, 'rgba(18, 17, 20, 0.88)');
    hg.addColorStop(0.55, 'rgba(24, 23, 27, 0.72)');
    hg.addColorStop(1, 'rgba(24, 23, 27, 0.0)');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.restore();

    // Heavy crease under brow sweeping across bridge
    ctx.save();
    ctx.strokeStyle = 'rgba(26, 24, 28, 0.65)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256 + side * 10, 211);
    ctx.quadraticCurveTo(256 + side * 28, 202, 256 + side * 46, 216);
    ctx.stroke();
    ctx.restore();
  };
  drawHollow(-1);
  drawHollow(1);

  // Dark vertical shadow running sharply down the broad nose bridge & nostrils
  const noseGrad = ctx.createLinearGradient(256, 202, 256, 262);
  noseGrad.addColorStop(0, 'rgba(22, 20, 24, 0.82)');
  noseGrad.addColorStop(0.65, 'rgba(18, 16, 20, 0.75)');
  noseGrad.addColorStop(1, 'rgba(22, 20, 24, 0.15)');
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.moveTo(246, 205);
  ctx.lineTo(266, 205);
  ctx.lineTo(271, 256);
  ctx.lineTo(241, 256);
  ctx.closePath();
  ctx.fill();

  // Pale bulbous nose tip highlight + dark nostrils
  ctx.fillStyle = '#e6e2dc';
  ctx.beginPath();
  ctx.ellipse(256, 253, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141114';
  ctx.beginPath();
  ctx.ellipse(247, 258, 5, 3, 0.25, 0, Math.PI * 2);
  ctx.ellipse(265, 258, 5, 3, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Small intense unblinking eyes with pale reddish-tinted sclera & pinpoint dark pupils
  const drawEye = (side: -1 | 1) => {
    const ex = 256 + side * 24;
    const ey = 224;
    // Deep socket shadow
    ctx.fillStyle = 'rgba(14, 12, 16, 0.92)';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 11.5, 6.2, side * -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Small unsettling pale-pink eye
    ctx.fillStyle = '#e8d4d2';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 7.8, 3.9, side * -0.06, 0, Math.PI * 2);
    ctx.fill();
    // Faint crimson-brown iris & tiny sharp pupil
    ctx.fillStyle = '#7c2b2c';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e090a';
    ctx.beginPath();
    ctx.arc(ex, ey, 1.35, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(-1);
  drawEye(1);

  // Dark upper-lip shadow & sharp smile folds around the wide pale cheeks
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 17, 20, 0.85)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(206, 276);
  ctx.quadraticCurveTo(256, 258, 306, 276);
  ctx.stroke();

  // Cheeks bulging heavily pale around the wide fixed grin
  const cheekL = ctx.createRadialGradient(212, 302, 6, 212, 302, 32);
  cheekL.addColorStop(0, 'rgba(252, 250, 245, 0.65)');
  cheekL.addColorStop(1, 'rgba(235, 232, 226, 0.0)');
  ctx.fillStyle = cheekL;
  ctx.beginPath();
  ctx.arc(212, 302, 32, 0, Math.PI * 2);
  ctx.fill();
  const cheekR = ctx.createRadialGradient(300, 302, 6, 300, 302, 32);
  cheekR.addColorStop(0, 'rgba(252, 250, 245, 0.65)');
  cheekR.addColorStop(1, 'rgba(235, 232, 226, 0.0)');
  ctx.fillStyle = cheekR;
  ctx.beginPath();
  ctx.arc(300, 302, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Wide fixed disturbing grin showing weathered ivory-ochre teeth
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(202, 282);
  ctx.quadraticCurveTo(256, 274, 310, 282);
  ctx.quadraticCurveTo(298, 322, 256, 324);
  ctx.quadraticCurveTo(214, 322, 202, 282);
  ctx.closePath();
  ctx.fillStyle = '#180f0d';
  ctx.fill();
  ctx.clip();

  // Individual slightly irregular weathered teeth (upper & lower rows)
  const toothColors = ['#b7a683', '#c8b895', '#a99572', '#cfc09d'];
  const upperCount = 10;
  for (let i = 0; i < upperCount; i++) {
    const t = i / (upperCount - 1);
    const tx = 208 + t * 96;
    const arch = Math.pow(t - 0.5, 2) * 14;
    ctx.fillStyle = toothColors[(i * 3) % toothColors.length];
    ctx.fillRect(tx - 4.4, 278 + arch * 0.45, 8.8, 17);
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx - 4.4, 278 + arch * 0.45, 8.8, 17);
  }
  const lowerCount = 9;
  for (let i = 0; i < lowerCount; i++) {
    const t = i / (lowerCount - 1);
    const tx = 213 + t * 86;
    const arch = Math.pow(t - 0.5, 2) * 10;
    ctx.fillStyle = toothColors[(i + 1) % toothColors.length];
    ctx.fillRect(tx - 4.1, 300 - arch * 0.25, 8.2, 16);
    ctx.strokeStyle = '#241812';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(tx - 4.1, 300 - arch * 0.25, 8.2, 16);
  }
  ctx.restore();

  // Crisp dark grin outline + deep chin cleft shadow
  ctx.save();
  ctx.strokeStyle = '#171212';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(200, 282);
  ctx.quadraticCurveTo(256, 274, 312, 282);
  ctx.quadraticCurveTo(298, 323, 256, 325);
  ctx.quadraticCurveTo(214, 323, 200, 282);
  ctx.stroke();

  const chinShadow = ctx.createRadialGradient(256, 338, 4, 256, 344, 34);
  chinShadow.addColorStop(0, 'rgba(22, 19, 22, 0.65)');
  chinShadow.addColorStop(1, 'rgba(22, 19, 22, 0.0)');
  ctx.fillStyle = chinShadow;
  ctx.beginPath();
  ctx.ellipse(256, 340, 38, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds O Juiz, the imposing colossal secondary boss of the Southeast Desert.
 * Proportions: ~1.72x player height (~2.95u standing), very broad shoulders, bald corpse-pale head,
 * wide charcoal-black brimmed hat, heavy dark overcoat with shoulder cape & high collar,
 * deep dark-crimson neckcloth, articulated knees/elbows/hands for both seated pose & brutal melee.
 * Zero dynamic PointLights are created.
 */
export function createDesertJudgeModel(): RigHandles {
  const root = new THREE.Group();
  root.name = 'desert_judge_root';

  const hitMeshes: THREE.Mesh[] = [];
  const flashMats: THREE.MeshStandardMaterial[] = [];

  const coatMat = new THREE.MeshStandardMaterial({
    color: 0x17171c,
    roughness: 0.88,
    metalness: 0.05,
  });
  const coatShadeMat = new THREE.MeshStandardMaterial({
    color: 0x101014,
    roughness: 0.92,
    metalness: 0.04,
  });
  const lapelMat = new THREE.MeshStandardMaterial({
    color: 0x22222a,
    roughness: 0.82,
    metalness: 0.08,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.84,
    metalness: 0.06,
  });
  const hatBandMat = new THREE.MeshStandardMaterial({
    color: 0x292528,
    roughness: 0.65,
    metalness: 0.14,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0x6f141b,
    roughness: 0.86,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xc9c3b8,
    roughness: 0.9,
    metalness: 0.0,
  });
  const paleSkinMat = new THREE.MeshStandardMaterial({
    color: 0xe6e2dc,
    roughness: 0.78,
    metalness: 0.02,
  });
  const faceTex = buildJudgeFaceTexture();
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.76,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1a1b22,
    roughness: 0.9,
    metalness: 0.04,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x0f0f12,
    roughness: 0.66,
    metalness: 0.16,
  });

  flashMats.push(coatMat, coatShadeMat, lapelMat, scarfMat, paleSkinMat, faceMat);
  const baseEmissives = flashMats.map((m) => m.emissiveIntensity);

  const registerHit = (mesh: THREE.Mesh, castShadow = true): THREE.Mesh => {
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Contact shadow (kept visible when standing/walking; toned subtly when seated)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.08, 22),
    new THREE.MeshBasicMaterial({
      color: 0x181008,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  // Body pivot positioned at hip height (~1.42 standing; lowered to ~0.92 when seated)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.42;
  root.add(bodyPivot);

  // Pelvis / heavy dark coat waist block
  const pelvis = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.56), coatShadeMat));
  pelvis.position.set(0, 0.04, 0);
  bodyPivot.add(pelvis);

  // Imposing broad torso pivot (leans forward slightly when seated)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.18, 0);
  bodyPivot.add(torsoPivot);

  // Broad upper chest/back core
  const torsoMesh = registerHit(new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.96, 0.64), coatMat));
  torsoMesh.position.set(0, 0.48, 0);
  torsoPivot.add(torsoMesh);

  // Subtle broad shoulder ridge pads under the coat mantle
  const shoulderRidge = registerHit(new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 0.68), coatMat));
  shoulderRidge.position.set(0, 0.88, 0.01);
  torsoPivot.add(shoulderRidge);

  // Pale dress shirt V-front peeking beneath crimson scarf
  const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), shirtMat);
  shirtV.position.set(0, 0.78, 0.30);
  torsoPivot.add(shirtV);

  // Coat lapels framing the pale shirt & dark crimson scarf
  for (const side of [-1, 1] as const) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.11), lapelMat);
    lapel.position.set(side * 0.22, 0.66, 0.31);
    lapel.rotation.z = side * -0.22;
    torsoPivot.add(lapel);
  }

  // Deep crimson neckcloth / scarf wrapped snugly at the throat
  const scarfWrap = registerHit(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 10, 18), scarfMat));
  scarfWrap.rotation.x = Math.PI * 0.52;
  scarfWrap.scale.set(1.05, 0.92, 0.95);
  scarfWrap.position.set(0, 0.94, 0.05);
  torsoPivot.add(scarfWrap);

  const scarfKnot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.11), scarfMat);
  scarfKnot.position.set(0, 0.88, 0.29);
  scarfKnot.rotation.x = -0.18;
  torsoPivot.add(scarfKnot);

  // Raised dark high coat collar framing back & sides of neck
  const collarGeo = new THREE.CylinderGeometry(0.36, 0.31, 0.26, 12, 1, true, Math.PI * 0.65, Math.PI * 1.7);
  const collarMat = lapelMat.clone();
  collarMat.side = THREE.DoubleSide;
  const highCollar = new THREE.Mesh(collarGeo, collarMat);
  highCollar.position.set(0, 1.01, -0.02);
  torsoPivot.add(highCollar);
  flashMats.push(collarMat);
  baseEmissives.push(collarMat.emissiveIntensity);

  // Heavy draped shoulder cape / mantle
  const shoulderCapePivot = new THREE.Group();
  shoulderCapePivot.position.set(0, 0.96, -0.04);
  torsoPivot.add(shoulderCapePivot);

  const capeMantle = registerHit(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.68, 0.72), coatShadeMat));
  capeMantle.scale.set(1, 1, 0.56);
  capeMantle.position.set(0, -0.34, -0.14);
  capeMantle.rotation.x = 0.08;
  shoulderCapePivot.add(capeMantle);

  // Split overcoat tails so sitting spreads them cleanly without clipping through the boulder
  const coatFrontLPivot = new THREE.Group();
  coatFrontLPivot.position.set(-0.34, 0.06, 0.02);
  bodyPivot.add(coatFrontLPivot);
  const tailFL = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.16), coatMat));
  tailFL.position.set(0, -0.46, 0.24);
  coatFrontLPivot.add(tailFL);

  const coatFrontRPivot = new THREE.Group();
  coatFrontRPivot.position.set(0.34, 0.06, 0.02);
  bodyPivot.add(coatFrontRPivot);
  const tailFR = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.96, 0.16), coatMat));
  tailFR.position.set(0, -0.46, 0.24);
  coatFrontRPivot.add(tailFR);

  const coatBackPivot = new THREE.Group();
  coatBackPivot.position.set(0, 0.08, -0.26);
  bodyPivot.add(coatBackPivot);
  const tailBack = registerHit(new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.08, 0.16), coatShadeMat));
  tailBack.position.set(0, -0.52, -0.02);
  coatBackPivot.add(tailBack);

  // Head & Neck Pivot (rotates smoothly for unsettling random-target gaze tracking!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.04, 0.03);
  torsoPivot.add(headPivot);

  // Thick pale corpse-white neck
  const neck = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 12), paleSkinMat));
  neck.position.set(0, 0.06, 0);
  headPivot.add(neck);

  // Broad imposing bald head (rotated -PI/2 on Y so CanvasTexture UV center aligns dead-front +Z)
  const headMesh = registerHit(new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 18), faceMat));
  headMesh.scale.set(0.95, 1.08, 0.98);
  headMesh.position.set(0, 0.34, 0.02);
  headMesh.rotation.y = -Math.PI * 0.5;
  headPivot.add(headMesh);

  // Ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), paleSkinMat);
    ear.scale.set(0.48, 1.05, 0.72);
    ear.position.set(side * 0.285, 0.32, 0.01);
    headPivot.add(ear);
  }

  // Wide-brimmed black/charcoal hat (parented to headPivot so it turns with the Judge's head)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.50, 0.02);
  hatGroup.rotation.x = -0.06;
  headPivot.add(hatGroup);

  const brim = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.71, 0.048, 22), hatMat));
  brim.scale.set(1.02, 1, 1.08);
  hatGroup.add(brim);

  const brimLip = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.026, 8, 24), hatMat);
  brimLip.rotation.x = Math.PI * 0.5;
  brimLip.scale.set(1.02, 1.08, 1);
  brimLip.position.y = 0.018;
  hatGroup.add(brimLip);

  const crown = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.34, 18), hatMat));
  crown.position.y = 0.17;
  hatGroup.add(crown);

  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.348, 0.065, 18), hatBandMat);
  crownBand.position.y = 0.055;
  hatGroup.add(crownBand);

  // Articulated Arms (heavy broad sleeves + elbows + large bare pale hands)
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.68, 0.80, 0.02);
    torsoPivot.add(armPivot);

    const shoulderBall = registerHit(new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), coatMat));
    armPivot.add(shoulderBall);

    const upperArm = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.145, 0.56, 10), coatMat));
    upperArm.position.set(0, -0.28, 0);
    armPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.56, 0);
    armPivot.add(elbowPivot);

    const forearm = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.50, 10), coatMat));
    forearm.position.set(0, -0.25, 0);
    elbowPivot.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.118, 0.07, 10), shirtMat);
    cuff.position.set(0, -0.49, 0);
    elbowPivot.add(cuff);

    const hand = new THREE.Group();
    hand.position.set(0, -0.57, 0.01);
    elbowPivot.add(hand);

    const palm = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.21, 0.13), paleSkinMat));
    palm.position.set(0, -0.06, 0);
    hand.add(palm);

    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.1), paleSkinMat);
    fingers.position.set(0, -0.17, 0.02);
    hand.add(fingers);

    return { armPivot, elbowPivot, hand };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Invisible weapon pivot kept for RigHandles compatibility
  const weaponPivot = new THREE.Group();
  armR.hand.add(weaponPivot);

  // Articulated Legs (thighs + knees + sturdy shins + heavy worn black boots)
  const buildLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.27, -0.04, 0);
    bodyPivot.add(legPivot);

    const thigh = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.155, 0.68, 10), pantsMat));
    thigh.position.set(0, -0.34, 0);
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.68, 0);
    legPivot.add(kneePivot);

    const shin = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.60, 10), pantsMat));
    shin.position.set(0, -0.30, 0);
    kneePivot.add(shin);

    const bootShaft = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.13, 0.22, 10), bootMat));
    bootShaft.position.set(0, -0.58, 0.01);
    kneePivot.add(bootShaft);

    const bootFoot = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.44), bootMat));
    bootFoot.position.set(0, -0.67, 0.11);
    kneePivot.add(bootFoot);

    return { legPivot, kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  const capePivot = shoulderCapePivot;

  return {
    root,
    bodyPivot,
    torsoPivot,
    headPivot,
    capePivot,
    armLPivot: armL.armPivot,
    armRPivot: armR.armPivot,
    elbowLPivot: armL.elbowPivot,
    elbowRPivot: armR.elbowPivot,
    legLPivot: legL.legPivot,
    legRPivot: legR.legPivot,
    kneeLPivot: legL.kneePivot,
    kneeRPivot: legR.kneePivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale: 1.0,
    desertJudgeRig: {
      coatFrontLPivot,
      coatFrontRPivot,
      coatBackPivot,
      shoulderCapePivot,
      handL: armL.hand,
      handR: armR.hand,
      flashMats,
      baseEmissives,
    },
  };
}
