import * as THREE from 'three';

/**
 * Coastal headland camp coordinates on the eastern promontory of Planícies Floridas (Blossom Plains),
 * cleanly visible, flat, and far from wolf/goblin spawn clusters.
 */
export const WOUNDED_KNIGHT_NPC_ID = 'npc_wounded_knight';
export const WOUNDED_KNIGHT_NPC_NAME = 'Guerreiro Ferido';
export const WOUNDED_KNIGHT_CAMP_POS = { x: -15, z: 98 } as const;
export const WOUNDED_KNIGHT_CAMP_YAW = -0.58;
export const WOUNDED_KNIGHT_TALK_RADIUS = 4.8;
export const WOUNDED_KNIGHT_CAMP_CLEARANCE = 8.5;

/** Exact 6-line dialogue sequence for the Wounded Knight NPC */
export const WOUNDED_KNIGHT_DIALOGUE_LINES: readonly string[] = [
  '"Olha só... mais duas pessoas vagando por essa terra sem vida."',
  '*O cavaleiro lhe inspeciona de cima a baixo com a cabeça e tosse depois.*',
  '"Sabe, eu já fui como vocês, mas como pode perceber, não acabou bem... Eu sinto o sangue sair, sei que não vou durar mais muito tempo..."',
  '"Diga-me, cavaleiro, você tem uma filha? Eu tinha uma, mas ela foi levada dos meus braços por essas criaturas patéticas... ou talvez seja eu o patético, já que não consigo dar conta deles, hehe... *tosse*"',
  '"Sabe, eu já estou no fim da linha. Poderia fazer um favor para um homem necessitado? Se tiver tempo, é claro — algo raro nesses tempos. Fui ferido desta forma enquanto saía da minha cidade antes das pessoas começarem a se transformar naquelas feras. Foi um deles que me deixou assim... matei alguns milhares, mas quanto mais você mata, mais acaba aparecendo."',
  '"Um deles roubou o colar da minha pequena. Peço que, caso passe por lá e encontre meu colar, por favor traga ele para mim, assim poderei morrer junto de algo que me lembre dela, da minha pequena. Te recompensarei com algo bom, pode ter certeza."',
];

export interface WoundedKnightCampRuntime {
  group: THREE.Group;
  /** World-space position of the campfire flame center (for optional pooled firelight) */
  campfireWorldOffset: { x: number; y: number; z: number };
  update: (dt: number, elapsed: number, nightFactor: number) => void;
  triggerReaction: (kind: 'inspect_cough' | 'cough' | 'nod') => void;
  dispose: () => void;
}

function createBloodstainedTabardTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Weathered dirty linen base
  ctx.fillStyle = '#8b7e6b';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven linen grain & dirt smudges
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 256;
    const y = (i * 139) % 256;
    const shade = i % 2 === 0 ? 'rgba(55,46,36,0.14)' : 'rgba(180,168,148,0.11)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 4 + (i % 5), 2);
  }

  // Mud / grime along lower hem
  const grime = ctx.createLinearGradient(0, 175, 0, 256);
  grime.addColorStop(0, 'rgba(42,33,24,0)');
  grime.addColorStop(1, 'rgba(38,29,20,0.68)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, 175, 256, 81);

  // Dried crimson wound bloodstains across right-center chest & diagonal slash
  const drawStain = (cx: number, cy: number, rx: number, ry: number, alpha: number) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, `rgba(92, 16, 18, ${alpha})`);
    g.addColorStop(0.55, `rgba(116, 24, 24, ${alpha * 0.72})`);
    g.addColorStop(1, 'rgba(92, 16, 18, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawStain(138, 128, 44, 34, 0.84);
  drawStain(166, 148, 32, 22, 0.75);
  drawStain(112, 152, 24, 28, 0.55);

  // Diagonal gash tear mark
  ctx.strokeStyle = 'rgba(64, 10, 12, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(118, 112);
  ctx.lineTo(176, 146);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function createBatteredArmorTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6c7075';
  ctx.fillRect(0, 0, 256, 256);

  // Mottled steel patina & grime
  for (let i = 0; i < 600; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(35,37,42,0.18)' : 'rgba(195,200,208,0.12)';
    ctx.fillRect(x, y, 6 + (i % 8), 3 + (i % 5));
  }

  // Battle scratches
  ctx.strokeStyle = 'rgba(218, 224, 232, 0.34)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const x = (i * 41 + 13) % 230;
    const y = (i * 67 + 19) % 230;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14 + (i % 18), y + ((i % 3) - 1) * 10);
    ctx.stroke();
  }

  // Subtle rust & dried blood flecks
  for (let i = 0; i < 24; i++) {
    const x = (i * 83 + 21) % 240;
    const y = (i * 37 + 44) % 240;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(98, 46, 26, 0.25)' : 'rgba(104, 22, 22, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, 4 + (i % 7), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function createSoftHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
  grad.addColorStop(0.28, 'rgba(255, 142, 42, 0.52)');
  grad.addColorStop(0.65, 'rgba(215, 72, 16, 0.16)');
  grad.addColorStop(1, 'rgba(180, 40, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSmokeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
  grad.addColorStop(0, 'rgba(195, 198, 205, 0.45)');
  grad.addColorStop(0.55, 'rgba(140, 144, 152, 0.22)');
  grad.addColorStop(1, 'rgba(110, 114, 122, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(8, 7, 10, 0.56)');
  grad.addColorStop(0.6, 'rgba(8, 7, 10, 0.22)');
  grad.addColorStop(1, 'rgba(8, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the Wounded Knight roadside camp for Planícies Floridas:
 * - Stone-ringed rustic campfire with flickering layered flames, glowing embers,
 *   lightweight additive glow halo, rising ember sparks, and soft smoke wisps.
 * - Weathered armored knight seated facing the campfire (no helmet, bloodstained tabard,
 *   worn hooded cloak, heavy breathing idle + inspect/cough reaction animation).
 * - Dropped steel longsword lying on one side, battered iron great helm on the other side.
 * - Weathered split-rail wooden fence & colorful Blossom Plains wildflowers framing the camp.
 */
export function buildWoundedKnightCamp(maxAniso = 4): WoundedKnightCampRuntime {
  const root = new THREE.Group();
  root.name = 'WoundedKnightCamp';
  // Orient camp so the knight faces South-West toward the approaching Blossom Plains meadow & camera
  const campYaw = WOUNDED_KNIGHT_CAMP_YAW;
  root.rotation.y = campYaw;

  const disposables: Array<{ dispose: () => void }> = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  // Shared procedural textures & materials
  const tabardTex = trackTex(createBloodstainedTabardTexture(maxAniso));
  const armorTex = trackTex(createBatteredArmorTexture(maxAniso));
  const haloTex = trackTex(createSoftHaloTexture());
  const smokeTex = trackTex(createSmokeTexture());
  const shadowTex = trackTex(createContactShadowTexture());

  const armorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb9bec6,
      map: armorTex,
      metalness: 0.72,
      roughness: 0.42,
    })
  );
  const darkIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x454952,
      map: armorTex,
      metalness: 0.78,
      roughness: 0.48,
    })
  );
  const chainmailMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x575b63,
      metalness: 0.65,
      roughness: 0.56,
    })
  );
  const cloakMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c4d3e,
      roughness: 0.92,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );
  const tabardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4c9b8,
      map: tabardTex,
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const leatherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x463222,
      roughness: 0.82,
      metalness: 0.08,
    })
  );
  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b7644,
      metalness: 0.76,
      roughness: 0.36,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc29273,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  const hairBeardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x47392e,
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b6a67,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    })
  );
  const charredWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c2019,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const fenceWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5b4a3b,
      roughness: 0.92,
      metalness: 0.03,
      flatShading: true,
    })
  );
  const bladeSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8d0da,
      map: armorTex,
      metalness: 0.86,
      roughness: 0.28,
    })
  );

  // Subtle contact shadow grounding beneath knight, helmet & campfire
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    })
  );
  const knightShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.3, 2.0)), shadowMat);
  knightShadow.rotation.x = -Math.PI / 2;
  knightShadow.position.set(0, 0.02, -0.15);
  root.add(knightShadow);

  // ============================================================================
  // 1. RUSTIC CAMPFIRE (in front of the knight at local z = +1.35)
  // ============================================================================
  const fireGroup = new THREE.Group();
  const fireLocalX = 0.08;
  const fireLocalZ = 1.38;
  fireGroup.position.set(fireLocalX, 0, fireLocalZ);
  root.add(fireGroup);

  // Ash & glowing ember bed
  const ashDisc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.62, 0.7, 0.08, 14)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x241d1a,
        roughness: 0.96,
      })
    )
  );
  ashDisc.position.y = 0.04;
  ashDisc.receiveShadow = true;
  fireGroup.add(ashDisc);

  const emberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b1208,
      emissive: 0xff4d0a,
      emissiveIntensity: 2.1,
      roughness: 0.8,
    })
  );
  const emberBed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 0.09, 12)), emberMat);
  emberBed.position.y = 0.065;
  fireGroup.add(emberBed);

  // Warm additive ground bounce glow around campfire (zero PointLight cost)
  const groundBounceMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: haloTex,
      color: 0xff7b29,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const groundBounce = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 4.4)), groundBounceMat);
  groundBounce.rotation.x = -Math.PI / 2;
  groundBounce.position.y = 0.03;
  fireGroup.add(groundBounce);

  // Ring of 11 irregular fieldstones
  const stoneGeo = trackGeo(new THREE.DodecahedronGeometry(0.19, 0));
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.08;
    const rad = 0.64 + (i % 3) * 0.04;
    const stone = new THREE.Mesh(stoneGeo, stoneMat);
    stone.position.set(Math.cos(a) * rad, 0.11, Math.sin(a) * rad);
    stone.scale.set(0.95 + (i % 3) * 0.16, 0.62 + (i % 2) * 0.16, 0.88 + ((i + 1) % 3) * 0.14);
    stone.rotation.set(i * 0.7, a + i * 0.5, i * 0.3);
    stone.castShadow = true;
    stone.receiveShadow = true;
    fireGroup.add(stone);
  }

  // 5 crossed charred firewood logs
  const logGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.82, 7));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const log = new THREE.Mesh(logGeo, charredWoodMat);
    log.position.set(Math.cos(a) * 0.22, 0.16, Math.sin(a) * 0.22);
    log.rotation.z = Math.PI * 0.34;
    log.rotation.y = a;
    log.castShadow = true;
    fireGroup.add(log);
  }

  // Multi-layered flickering flames
  const flameOuterMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff5a12,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const flameMidMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffa624,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const flameCoreMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff0a6,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const flames: Array<{ mesh: THREE.Mesh; baseY: number; phase: number; baseScale: [number, number, number] }> = [];
  const flameSpecs: Array<{
    x: number;
    z: number;
    r: number;
    h: number;
    mat: THREE.MeshBasicMaterial;
    phase: number;
  }> = [
    { x: 0, z: 0, r: 0.24, h: 0.74, mat: flameOuterMat, phase: 0.0 },
    { x: 0.1, z: -0.07, r: 0.16, h: 0.56, mat: flameOuterMat, phase: 1.7 },
    { x: -0.1, z: 0.06, r: 0.15, h: 0.52, mat: flameMidMat, phase: 3.1 },
    { x: 0.02, z: 0.02, r: 0.15, h: 0.58, mat: flameMidMat, phase: 4.5 },
    { x: 0, z: 0, r: 0.09, h: 0.36, mat: flameCoreMat, phase: 2.3 },
  ];
  for (const fs of flameSpecs) {
    const geo = trackGeo(new THREE.ConeGeometry(fs.r, fs.h, 6));
    geo.translate(0, fs.h * 0.5, 0);
    const mesh = new THREE.Mesh(geo, fs.mat);
    mesh.position.set(fs.x, 0.12, fs.z);
    fireGroup.add(mesh);
    flames.push({ mesh, baseY: 0.12, phase: fs.phase, baseScale: [1, 1, 1] });
  }

  // Soft additive glow halo sprite over campfire
  const fireHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffa038,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fireHalo = new THREE.Sprite(fireHaloMat);
  fireHalo.position.set(0, 0.58, 0);
  fireHalo.scale.set(2.3, 2.3, 1);
  fireGroup.add(fireHalo);

  // Subtle rising ember sparks (14 lightweight glowing motes)
  interface SparkState {
    mesh: THREE.Mesh;
    age: number;
    life: number;
    vx: number;
    vz: number;
    speedY: number;
    phase: number;
  }
  const sparks: SparkState[] = [];
  const sparkGeo = trackGeo(new THREE.OctahedronGeometry(0.028, 0));
  const sparkMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffcb5e,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(sparkGeo, sparkMat);
    fireGroup.add(m);
    sparks.push({
      mesh: m,
      age: (i / 14) * 1.9,
      life: 1.45 + (i % 5) * 0.28,
      vx: Math.cos(i * 2.1) * 0.16,
      vz: Math.sin(i * 2.1) * 0.16,
      speedY: 0.72 + (i % 4) * 0.22,
      phase: i * 1.37,
    });
  }

  // Subtle rising smoke wisps (7 soft sprites)
  interface SmokeState {
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    age: number;
    life: number;
    driftX: number;
    driftZ: number;
  }
  const smokes: SmokeState[] = [];
  for (let i = 0; i < 7; i++) {
    const smat = trackMat(
      new THREE.SpriteMaterial({
        map: smokeTex,
        color: 0xd4d0ca,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    const sp = new THREE.Sprite(smat);
    fireGroup.add(sp);
    smokes.push({
      sprite: sp,
      mat: smat,
      age: (i / 7) * 2.8,
      life: 2.6 + (i % 3) * 0.5,
      driftX: ((i % 3) - 1) * 0.14,
      driftZ: (((i + 1) % 3) - 1) * 0.12,
    });
  }

  // ============================================================================
  // 2. WOUNDED KNIGHT SEATED ON THE GROUND (facing +Z toward the campfire)
  // ============================================================================
  const knightGroup = new THREE.Group();
  knightGroup.position.set(-0.08, 0, -0.32);
  root.add(knightGroup);

  // Pelvis / seated base flush with ground
  const pelvis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.24, 0.42)), chainmailMat);
  pelvis.position.set(0, 0.15, 0);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  knightGroup.add(pelvis);

  // Cloak trailing pool on ground behind & beside him
  const cloakTrail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.78, 0.12, 10)), cloakMat);
  cloakTrail.position.set(-0.08, 0.06, -0.26);
  cloakTrail.scale.set(1.15, 1.0, 0.92);
  cloakTrail.receiveShadow = true;
  knightGroup.add(cloakTrail);

  // --- RIGHT LEG (bent knee raised up, forearm rests on it like in reference) ---
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.16, 0.12);
  knightGroup.add(rightLeg);

  const rThigh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.115, 0.36, 4, 8)), leatherMat);
  rThigh.position.set(0.06, 0.18, 0.18);
  rThigh.rotation.set(0.82, 0.16, -0.14);
  rThigh.castShadow = true;
  rightLeg.add(rThigh);

  const rKnee = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 8, 8)), armorMat);
  rKnee.position.set(0.12, 0.35, 0.36);
  rKnee.castShadow = true;
  rightLeg.add(rKnee);

  const rGreave = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.075, 0.44, 8)), armorMat);
  rGreave.position.set(0.14, 0.18, 0.56);
  rGreave.rotation.set(-0.56, 0.1, -0.08);
  rGreave.castShadow = true;
  rightLeg.add(rGreave);

  const rBoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.12, 0.28)), leatherMat);
  rBoot.position.set(0.16, 0.06, 0.74);
  rBoot.rotation.y = 0.24;
  rBoot.castShadow = true;
  rightLeg.add(rBoot);

  // --- LEFT LEG (extended more forward & slightly lower on the grass) ---
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.14, 0.12);
  knightGroup.add(leftLeg);

  const lThigh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.115, 0.38, 4, 8)), leatherMat);
  lThigh.position.set(-0.08, 0.06, 0.24);
  lThigh.rotation.set(1.38, -0.22, 0.08);
  lThigh.castShadow = true;
  leftLeg.add(lThigh);

  const lKnee = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 8)), armorMat);
  lKnee.position.set(-0.15, 0.14, 0.48);
  lKnee.castShadow = true;
  leftLeg.add(lKnee);

  const lGreave = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.092, 0.074, 0.45, 8)), armorMat);
  lGreave.position.set(-0.14, 0.1, 0.74);
  lGreave.rotation.set(1.36, -0.1, 0.08);
  lGreave.castShadow = true;
  leftLeg.add(lGreave);

  const lBoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.12, 0.28)), leatherMat);
  lBoot.position.set(-0.1, 0.07, 0.96);
  lBoot.rotation.set(-0.22, -0.18, 0);
  lBoot.castShadow = true;
  leftLeg.add(lBoot);

  // --- ARTICULATED UPPER BODY (leans forward heavily, breathes slowly) ---
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.24, 0.02);
  torsoPivot.rotation.x = 0.26; // Tired forward slump
  knightGroup.add(torsoPivot);

  // Main armored chest with bloodstained tabard
  const chest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.62, 0.34)), tabardMat);
  chest.position.set(0, 0.32, 0.02);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torsoPivot.add(chest);

  // Leather baldric cross-strap + waist belt
  const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.59, 0.1, 0.37)), leatherMat);
  belt.position.set(0, 0.08, 0.02);
  torsoPivot.add(belt);

  const strap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.68, 0.365)), leatherMat);
  strap.position.set(0.02, 0.34, 0.02);
  strap.rotation.z = -0.68;
  torsoPivot.add(strap);

  // Draped brown hooded mantle / shoulder shawl + bronze clasp
  const mantle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.44, 0.32, 10, 1, false)), cloakMat);
  mantle.position.set(0, 0.56, -0.02);
  mantle.scale.set(1.22, 1.0, 0.92);
  mantle.castShadow = true;
  torsoPivot.add(mantle);

  const backCape = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.66, 0.08)), cloakMat);
  backCape.position.set(0, 0.28, -0.2);
  backCape.rotation.x = 0.18;
  backCape.castShadow = true;
  torsoPivot.add(backCape);

  const clasp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 10)), bronzeMat);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(0.14, 0.54, 0.2);
  torsoPivot.add(clasp);

  // Pauldrons (battered iron shoulder plates)
  const pauldronGeo = trackGeo(new THREE.SphereGeometry(0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62));
  const rPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  rPauldron.position.set(0.36, 0.55, 0.02);
  rPauldron.rotation.z = -0.45;
  rPauldron.castShadow = true;
  torsoPivot.add(rPauldron);

  const lPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  lPauldron.position.set(-0.36, 0.55, 0.02);
  lPauldron.rotation.z = 0.45;
  lPauldron.castShadow = true;
  torsoPivot.add(lPauldron);

  // --- RIGHT ARM (draped heavily over raised right knee) ---
  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 0.52, 0.04);
  torsoPivot.add(rightArm);

  const rUpperArm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.085, 0.26, 4, 8)), chainmailMat);
  rUpperArm.position.set(0.04, -0.14, 0.12);
  rUpperArm.rotation.set(-0.62, 0, -0.18);
  rUpperArm.castShadow = true;
  rightArm.add(rUpperArm);

  const rVambrace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.078, 0.068, 0.3, 8)), armorMat);
  rVambrace.position.set(0.02, -0.27, 0.31);
  rVambrace.rotation.set(1.18, 0.25, 0.12);
  rVambrace.castShadow = true;
  rightArm.add(rVambrace);

  const rHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 8, 8)), skinMat);
  rHand.position.set(-0.02, -0.34, 0.46);
  rightArm.add(rHand);

  // --- LEFT ARM (resting weary along left thigh) ---
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.35, 0.52, 0.04);
  torsoPivot.add(leftArm);

  const lUpperArm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.085, 0.26, 4, 8)), chainmailMat);
  lUpperArm.position.set(-0.05, -0.18, 0.06);
  lUpperArm.rotation.set(-0.28, 0, 0.22);
  lUpperArm.castShadow = true;
  leftArm.add(lUpperArm);

  const lVambrace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.076, 0.066, 0.3, 8)), armorMat);
  lVambrace.position.set(-0.04, -0.36, 0.22);
  lVambrace.rotation.set(0.95, -0.35, -0.18);
  lVambrace.castShadow = true;
  leftArm.add(lVambrace);

  const lHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.066, 8, 8)), skinMat);
  lHand.position.set(0.06, -0.45, 0.36);
  leftArm.add(lHand);

  // --- ARTICULATED HEAD (bareheaded weathered knight with beard & tousled hair) ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.68, 0.05);
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.1, 0.12, 8)), skinMat);
  neck.position.y = 0.03;
  headPivot.add(neck);

  const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 12, 10)), skinMat);
  cranium.position.set(0, 0.17, 0.01);
  cranium.scale.set(0.92, 1.06, 0.98);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Nose bridge
  const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.028, 0.075, 5)), skinMat);
  nose.position.set(0, 0.165, 0.165);
  nose.rotation.x = Math.PI * 0.45;
  headPivot.add(nose);

  // Deep-set somber eyes & furrowed brow
  const eyeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1614, roughness: 0.5 }));
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.018, 6, 6));
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.054, 0.19, 0.145);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.054, 0.19, 0.145);
  headPivot.add(eyeL, eyeR);

  const brow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.025, 0.04)), hairBeardMat);
  brow.position.set(0, 0.218, 0.142);
  headPivot.add(brow);

  // Tousled hair cap + hanging side locks
  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.176, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairBeardMat
  );
  hairCap.position.set(0, 0.19, -0.01);
  hairCap.scale.set(0.96, 1.02, 1.04);
  hairCap.castShadow = true;
  headPivot.add(hairCap);

  const hairBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.17, 0.12)), hairBeardMat);
  hairBack.position.set(0, 0.14, -0.11);
  headPivot.add(hairBack);

  // Full weathered beard & jaw framing
  const beard = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.138, 10, 8)), hairBeardMat);
  beard.position.set(0, 0.085, 0.068);
  beard.scale.set(0.95, 0.85, 0.88);
  headPivot.add(beard);

  // ============================================================================
  // 3. PROPS BESIDE HIM: GREAT HELM (one side) + DROPPED LONGSWORD (other side)
  // ============================================================================

  // A. Great Helm resting upright on the grass to his RIGHT (viewer's left near fire)
  const helmGroup = new THREE.Group();
  helmGroup.position.set(0.96, 0, 0.52);
  helmGroup.rotation.y = -0.58;
  root.add(helmGroup);

  const helmShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.75, 0.75)), shadowMat);
  helmShadow.rotation.x = -Math.PI / 2;
  helmShadow.position.y = 0.02;
  helmGroup.add(helmShadow);

  const helmBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.23, 0.44, 12)), darkIronMat);
  helmBody.position.y = 0.22;
  helmBody.castShadow = true;
  helmBody.receiveShadow = true;
  helmGroup.add(helmBody);

  const helmCrown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.17, 0.195, 0.05, 12)), armorMat);
  helmCrown.position.y = 0.45;
  helmCrown.castShadow = true;
  helmGroup.add(helmCrown);

  // Front cross-reinforcement band + dark eye slit visor
  const visorMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x0b0a0c }));
  const eyeSlit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.036, 0.05)), visorMat);
  eyeSlit.position.set(0, 0.28, 0.195);
  helmGroup.add(eyeSlit);

  const nasalBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.36, 0.05)), armorMat);
  nasalBand.position.set(0, 0.24, 0.205);
  helmGroup.add(nasalBand);

  const browBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.208, 0.018, 6, 16)), armorMat);
  browBand.rotation.x = Math.PI / 2;
  browBand.position.y = 0.33;
  helmGroup.add(browBand);

  // Subtle breathing slits on lower helm face
  const breathGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.075, 0.03));
  for (const bx of [-0.095, -0.055, 0.055, 0.095]) {
    const slot = new THREE.Mesh(breathGeo, visorMat);
    slot.position.set(bx, 0.14, 0.21);
    helmGroup.add(slot);
  }

  // B. Dropped Longsword lying flat on the ground to his LEFT (viewer's right)
  const swordGroup = new THREE.Group();
  swordGroup.position.set(-0.98, 0.045, 0.42);
  swordGroup.rotation.y = 0.42;
  swordGroup.rotation.z = 0.05;
  root.add(swordGroup);

  // Longsword steel blade lying along +Z
  const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.088, 0.022, 1.24)), bladeSteelMat);
  blade.position.set(0, 0.015, 0.48);
  blade.castShadow = true;
  blade.receiveShadow = true;
  swordGroup.add(blade);

  const bladeTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.22, 4)), bladeSteelMat);
  bladeTip.rotation.x = Math.PI / 2;
  bladeTip.rotation.y = Math.PI / 4;
  bladeTip.scale.set(1.12, 1.0, 0.3);
  bladeTip.position.set(0, 0.015, 1.21);
  swordGroup.add(bladeTip);

  const fuller = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.024, 0.028, 0.88)), darkIronMat);
  fuller.position.set(0, 0.015, 0.36);
  swordGroup.add(fuller);

  // Straight iron crossguard
  const guard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.042, 0.052)), darkIronMat);
  guard.position.set(0, 0.022, -0.14);
  guard.castShadow = true;
  swordGroup.add(guard);

  // Leather-wrapped grip + rounded steel pommel
  const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.03, 0.3, 8)), leatherMat);
  grip.rotation.x = Math.PI / 2;
  grip.position.set(0, 0.022, -0.32);
  swordGroup.add(grip);

  const pommel = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), darkIronMat);
  pommel.position.set(0, 0.024, -0.49);
  pommel.scale.set(1.1, 0.78, 1.0);
  swordGroup.add(pommel);

  // ============================================================================
  // 4. RUSTIC BACKGROUND FENCE & BLOSSOM WILDFLOWERS (echoing reference scene)
  // ============================================================================
  const fenceGroup = new THREE.Group();
  fenceGroup.position.set(0, 0, -1.55);
  root.add(fenceGroup);

  const postGeo = trackGeo(new THREE.BoxGeometry(0.18, 1.42, 0.18));
  for (const px of [-2.0, -0.55, 1.15, 2.25]) {
    const post = new THREE.Mesh(postGeo, fenceWoodMat);
    post.position.set(px, 0.66, (px === 1.15 ? 0.06 : 0));
    post.rotation.z = (px * 0.035) % 0.08;
    post.castShadow = true;
    post.receiveShadow = true;
    fenceGroup.add(post);
  }
  const railGeoLong = trackGeo(new THREE.BoxGeometry(4.4, 0.14, 0.08));
  const railTop = new THREE.Mesh(railGeoLong, fenceWoodMat);
  railTop.position.set(0.1, 1.08, 0.05);
  railTop.rotation.z = -0.025;
  railTop.castShadow = true;
  const railMid = new THREE.Mesh(railGeoLong, fenceWoodMat);
  railMid.position.set(0.12, 0.64, 0.04);
  railMid.rotation.z = 0.015;
  railMid.castShadow = true;
  fenceGroup.add(railTop, railMid);

  // Small accents of crimson/orange/golden wildflowers framing the clearing
  const flowerColors = [0xdc3c28, 0xf59e0b, 0xea580c, 0xfacc15];
  const flowerMats = flowerColors.map((hex) =>
    trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85, flatShading: true }))
  );
  const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6b2c, roughness: 0.9 }));
  const petalGeo = trackGeo(new THREE.ConeGeometry(0.12, 0.08, 5));
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 5));

  const flowerOffsets: Array<[number, number]> = [
    [-1.65, -0.35],
    [-1.45, 0.18],
    [-1.32, 0.88],
    [-0.72, 1.18],
    [1.48, -0.25],
    [1.56, 0.44],
    [1.34, 1.12],
    [0.88, -0.82],
    [-1.12, -0.92],
    [1.92, -0.78],
  ];
  for (let i = 0; i < flowerOffsets.length; i++) {
    const [fx, fz] = flowerOffsets[i];
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.set(fx, 0.12, fz);
    const bloom = new THREE.Mesh(petalGeo, flowerMats[i % flowerMats.length]);
    bloom.position.set(fx, 0.25, fz);
    bloom.rotation.x = Math.PI;
    bloom.rotation.y = i * 1.1;
    root.add(stem, bloom);
  }

  // ============================================================================
  // ANIMATION STATE (Heavy breathing idle + Inspect/Cough dialogue reactions)
  // ============================================================================
  let reactionKind: 'none' | 'inspect_cough' | 'cough' | 'nod' = 'none';
  let reactionTimer = 0;
  let reactionDuration = 0;

  const triggerReaction = (kind: 'inspect_cough' | 'cough' | 'nod') => {
    reactionKind = kind;
    reactionTimer = 0;
    reactionDuration = kind === 'inspect_cough' ? 2.1 : kind === 'cough' ? 1.15 : 0.7;
  };

  const update = (dt: number, elapsed: number, nightFactor: number) => {
    // 1. Heavy, laboured breathing idle
    const breathCycle = Math.sin(elapsed * 1.45);
    const breathLift = breathCycle * 0.022;
    let torsoPitch = 0.26 + breathCycle * 0.032;
    let headPitch = 0.22 - breathCycle * 0.025;
    let headYaw = Math.sin(elapsed * 0.55) * 0.08;

    // 2. Dialogue reaction animations (inspect player head-to-toe & cough)
    if (reactionKind !== 'none') {
      reactionTimer += dt;
      const p = Math.min(1, reactionTimer / Math.max(0.01, reactionDuration));
      if (reactionKind === 'inspect_cough') {
        if (p < 0.52) {
          // Inspect up and down with head
          const t = p / 0.52;
          headPitch = -0.14 + Math.sin(t * Math.PI * 1.5) * 0.24;
          headYaw = Math.sin(t * Math.PI) * 0.22;
          torsoPitch = 0.22;
        } else {
          // Double forward in a raspy cough shudder
          const ct = (p - 0.52) / 0.48;
          const shudder = Math.sin(ct * Math.PI * 5) * (1 - ct);
          torsoPitch = 0.34 + Math.abs(shudder) * 0.14;
          headPitch = 0.38 + shudder * 0.18;
        }
      } else if (reactionKind === 'cough') {
        const shudder = Math.sin(p * Math.PI * 5) * (1 - p);
        torsoPitch = 0.32 + Math.abs(shudder) * 0.13;
        headPitch = 0.34 + shudder * 0.16;
      } else if (reactionKind === 'nod') {
        headPitch = 0.16 + Math.sin(p * Math.PI) * 0.16;
      }
      if (reactionTimer >= reactionDuration) {
        reactionKind = 'none';
      }
    }

    torsoPivot.position.y = 0.24 + breathLift;
    torsoPivot.rotation.x = torsoPitch;
    headPivot.rotation.x = headPitch;
    headPivot.rotation.y = headYaw;

    // 3. Campfire flames, ember pulse, additive glow halo
    const nightBoost = 1 + nightFactor * 0.45;
    const flicker = 0.92 + Math.sin(elapsed * 11.4) * 0.08 + Math.sin(elapsed * 19.2) * 0.05;
    emberMat.emissiveIntensity = (1.9 + Math.sin(elapsed * 4.2) * 0.35) * nightBoost;
    fireHaloMat.opacity = Math.min(0.88, (0.48 + nightFactor * 0.28) * flicker);
    const haloScale = 2.15 + flicker * 0.26 + nightFactor * 0.45;
    fireHalo.scale.set(haloScale, haloScale, 1);
    groundBounceMat.opacity = Math.min(0.62, (0.24 + nightFactor * 0.26) * flicker);

    for (let i = 0; i < flames.length; i++) {
      const f = flames[i];
      const sway = Math.sin(elapsed * 9.5 + f.phase);
      const stretch = 0.86 + Math.sin(elapsed * 13.2 + f.phase * 1.4) * 0.22;
      f.mesh.scale.set(0.92 + sway * 0.12, stretch, 0.92 - sway * 0.12);
      f.mesh.rotation.z = sway * 0.12;
      f.mesh.rotation.y = elapsed * 1.4 + f.phase;
    }

    // 4. Rising sparks
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        s.age = 0;
      }
      const t = s.age / s.life;
      const swayX = Math.sin(elapsed * 3.8 + s.phase) * 0.14 * t;
      const swayZ = Math.cos(elapsed * 3.2 + s.phase) * 0.14 * t;
      s.mesh.position.set(s.vx * t + swayX, 0.25 + s.speedY * s.age, s.vz * t + swayZ);
      const sc = Math.max(0.01, (1 - t) * (0.7 + 0.5 * Math.sin(t * Math.PI)));
      s.mesh.scale.setScalar(sc);
    }

    // 5. Rising smoke wisps
    for (let i = 0; i < smokes.length; i++) {
      const sm = smokes[i];
      sm.age += dt;
      if (sm.age >= sm.life) {
        sm.age = 0;
      }
      const t = sm.age / sm.life;
      sm.sprite.position.set(
        sm.driftX * sm.age + Math.sin(elapsed * 1.2 + i) * 0.1 * t,
        0.75 + t * 2.15,
        sm.driftZ * sm.age + Math.cos(elapsed * 1.1 + i) * 0.1 * t
      );
      const size = 0.42 + t * 1.05;
      sm.sprite.scale.set(size, size, 1);
      sm.mat.opacity = Math.sin(t * Math.PI) * (0.24 - nightFactor * 0.06);
    }
  };

  // Compute world-space offset of campfire from camp center after campYaw rotation
  const cosY = Math.cos(campYaw);
  const sinY = Math.sin(campYaw);
  const campfireWorldOffset = {
    x: fireLocalX * cosY + fireLocalZ * sinY,
    y: 0.65,
    z: -fireLocalX * sinY + fireLocalZ * cosY,
  };

  const dispose = () => {
    for (let i = 0; i < disposables.length; i++) {
      disposables[i].dispose();
    }
  };

  return {
    group: root,
    campfireWorldOffset,
    update,
    triggerReaction,
    dispose,
  };
}
