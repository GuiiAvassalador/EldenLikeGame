import * as THREE from 'three';
import type { RigHandles } from './models';

export const TEST_AREA_HALF_SIZE = 25.5;
export const TEST_AREA_PLAYER_SPAWN = { x: 0, z: 3.8 } as const;
export const TEST_AREA_DUMMY_POS = { x: 0, z: -4.2 } as const;

/**
 * Generates a crisp procedural dark-fantasy stone arena floor texture
 * with subtle weathered flagstones and engraved concentric distance rings
 * (for measuring melee reach, spear range, and thrown weapons).
 */
function createTestArenaFloorTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep charcoal-slate stone base
    const bgGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, 40, size * 0.5, size * 0.5, size * 0.62);
    bgGrad.addColorStop(0, '#323640');
    bgGrad.addColorStop(0.55, '#272a33');
    bgGrad.addColorStop(1, '#1b1d24');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle ashlar stone tile grid (28x28 tiles across 56m => 2m per stone slab)
    const tiles = 28;
    const step = size / tiles;
    for (let gx = 0; gx < tiles; gx++) {
      for (let gz = 0; gz < tiles; gz++) {
        // Deterministic pseudo-random tone variation per slab
        const hash = Math.sin(gx * 127.1 + gz * 311.7) * 43758.5453;
        const n = hash - Math.floor(hash);
        const shade = Math.round(35 + n * 16);
        const blueShift = Math.round(shade + 4);
        ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${blueShift})`;
        ctx.fillRect(gx * step + 1.5, gz * step + 1.5, step - 3, step - 3);

        // Subtle stone bevel highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx * step + 2, gz * step + 2, step - 4, step - 4);
      }
    }

    // Fine stone grain speckles
    for (let i = 0; i < 4200; i++) {
      const h1 = Math.sin(i * 12.9898) * 43758.5453;
      const h2 = Math.sin(i * 78.233) * 43758.5453;
      const rx = (h1 - Math.floor(h1)) * size;
      const ry = (h2 - Math.floor(h2)) * size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(rx, ry, 2, 2);
    }

    // Engraved Dark Fantasy brass/gold distance rings centered around the Training Dummy (0, -4.2)
    // Arena plane is 56m x 56m (-28 to +28) => 1m = size / 56 px
    const pxPerMeter = size / 56;
    const dummyCx = size * 0.5 + TEST_AREA_DUMMY_POS.x * pxPerMeter;
    const dummyCy = size * 0.5 + TEST_AREA_DUMMY_POS.z * pxPerMeter;

    // Crosshair sightlines
    ctx.strokeStyle = 'rgba(212, 168, 79, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dummyCx, 28);
    ctx.lineTo(dummyCx, size - 28);
    ctx.moveTo(28, dummyCy);
    ctx.lineTo(size - 28, dummyCy);
    ctx.stroke();

    // Concentric range rings at 2m, 4m, 6m, 10m, 14m from dummy
    const radiiMeters = [2, 4, 6, 10, 14];
    for (let i = 0; i < radiiMeters.length; i++) {
      const rPx = radiiMeters[i] * pxPerMeter;
      ctx.beginPath();
      ctx.arc(dummyCx, dummyCy, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? 'rgba(217, 155, 38, 0.34)' : 'rgba(212, 168, 79, 0.22)';
      ctx.lineWidth = i === 0 ? 2.4 : 1.6;
      ctx.stroke();

      // Subtle diamond compass ticks on N/S/E/W of each ring
      ctx.fillStyle = 'rgba(217, 155, 38, 0.38)';
      const dirs = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ];
      for (const [dx, dz] of dirs) {
        const tx = dummyCx + dx * rPx;
        const ty = dummyCy + dz * rPx;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }

    // Subtle inlaid center seal beneath the dummy
    ctx.beginPath();
    ctx.arc(dummyCx, dummyCy, 1.05 * pxPerMeter, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(18, 20, 26, 0.45)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Outer perimeter border inlay at +-25.5m
    const borderMargin = (28 - TEST_AREA_HALF_SIZE) * pxPerMeter;
    ctx.strokeStyle = 'rgba(217, 155, 38, 0.32)';
    ctx.lineWidth = 3;
    ctx.strokeRect(borderMargin, borderMargin, size - borderMargin * 2, size - borderMargin * 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAniso));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the ultra-lightweight flat arena floor and subtle perimeter stone rim.
 * Uses zero PointLights — relies strictly on Hemisphere + Directional lighting.
 */
export function buildTestArenaEnvironment(scene: THREE.Scene, maxAniso: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const floorTex = createTestArenaFloorTexture(maxAniso);

  const floorGeo = new THREE.PlaneGeometry(56, 56);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.86,
    metalness: 0.08,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle low gothic stone curb along the invisible boundary (keeps arena visually framed without clutter)
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0x262932,
    roughness: 0.85,
    metalness: 0.16,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xa67c32,
    roughness: 0.42,
    metalness: 0.72,
  });

  const wallSpan = TEST_AREA_HALF_SIZE * 2 + 1.2;
  const northSouthGeo = new THREE.BoxGeometry(wallSpan, 0.42, 0.85);
  const eastWestGeo = new THREE.BoxGeometry(0.85, 0.42, wallSpan);

  const northCurb = new THREE.Mesh(northSouthGeo, curbMat);
  northCurb.position.set(0, 0.21, -(TEST_AREA_HALF_SIZE + 0.55));
  northCurb.receiveShadow = true;

  const southCurb = new THREE.Mesh(northSouthGeo, curbMat);
  southCurb.position.set(0, 0.21, TEST_AREA_HALF_SIZE + 0.55);
  southCurb.receiveShadow = true;

  const westCurb = new THREE.Mesh(eastWestGeo, curbMat);
  westCurb.position.set(-(TEST_AREA_HALF_SIZE + 0.55), 0.21, 0);
  westCurb.receiveShadow = true;

  const eastCurb = new THREE.Mesh(eastWestGeo, curbMat);
  eastCurb.position.set(TEST_AREA_HALF_SIZE + 0.55, 0.21, 0);
  eastCurb.receiveShadow = true;

  group.add(northCurb, southCurb, westCurb, eastCurb);

  // 4 low corner obelisk markers with muted gold bands (zero PointLights)
  const postGeo = new THREE.BoxGeometry(1.15, 2.4, 1.15);
  const capGeo = new THREE.ConeGeometry(0.82, 0.7, 4);
  const bandGeo = new THREE.BoxGeometry(1.22, 0.14, 1.22);
  const cornerDist = TEST_AREA_HALF_SIZE + 0.55;
  const corners: Array<[number, number]> = [
    [-cornerDist, -cornerDist],
    [cornerDist, -cornerDist],
    [-cornerDist, cornerDist],
    [cornerDist, cornerDist],
  ];
  for (const [cx, cz] of corners) {
    const post = new THREE.Mesh(postGeo, curbMat);
    post.position.set(cx, 1.2, cz);
    post.castShadow = true;
    post.receiveShadow = true;
    const cap = new THREE.Mesh(capGeo, curbMat);
    cap.position.set(cx, 2.75, cz);
    cap.rotation.y = Math.PI / 4;
    const band = new THREE.Mesh(bandGeo, brassMat);
    band.position.set(cx, 2.15, cz);
    group.add(post, cap, band);
  }

  scene.add(group);

  return {
    group,
    dispose: () => {
      scene.remove(group);
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      northSouthGeo.dispose();
      eastWestGeo.dispose();
      postGeo.dispose();
      capGeo.dispose();
      bandGeo.dispose();
      curbMat.dispose();
      brassMat.dispose();
    },
  };
}

/**
 * Builds a composite Dark Fantasy Armored Training Dummy (Alvo de Treino)
 * grounded cleanly at y = 0, compatible with RigHandles so hit flashes,
 * embedded throwable weapons (Rusty Sword / Wooden Spear / Hand Axe),
 * status VFX, and hit-recoil animations work seamlessly.
 */
export function createTrainingDummyRig(): RigHandles {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  const armLPivot = new THREE.Group();
  const armRPivot = new THREE.Group();
  const legLPivot = new THREE.Group();
  const legRPivot = new THREE.Group();
  const weaponPivot = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const registerHit = (mesh: THREE.Mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    hitMeshes.push(mesh);
    return mesh;
  };

  // Materials
  const darkOakMat = new THREE.MeshStandardMaterial({
    color: 0x4b3625,
    roughness: 0.88,
    metalness: 0.05,
  });
  const strawMat = new THREE.MeshStandardMaterial({
    color: 0xb69554,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x525763,
    roughness: 0.44,
    metalness: 0.78,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2c303a,
    roughness: 0.5,
    metalness: 0.72,
  });
  const brassTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc2933a,
    roughness: 0.36,
    metalness: 0.82,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b261b,
    roughness: 0.8,
    metalness: 0.08,
  });

  // Grounded contact shadow at y = 0.02
  const shadowGeo = new THREE.CircleGeometry(0.92, 24);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05070b,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Heavy octagonal iron-and-oak plinth base (stationary on floor y = 0)
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.76, 0.16, 8), darkSteelMat);
  baseDisc.position.y = 0.08;
  baseDisc.castShadow = true;
  baseDisc.receiveShadow = true;
  root.add(baseDisc);

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.14, 8), ironMat);
  baseRing.position.y = 0.21;
  baseRing.castShadow = true;
  root.add(baseRing);

  // Cross-beam timber braces on base
  const braceA = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.18), darkOakMat);
  braceA.position.y = 0.17;
  const braceB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 1.18), darkOakMat);
  braceB.position.y = 0.17;
  root.add(braceA, braceB);

  // Body pivot anchored at post base so hit-recoil tilts the upper dummy naturally!
  bodyPivot.position.set(0, 0.22, 0);
  root.add(bodyPivot);

  // Central sturdy oak post
  const post = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.48, 10), darkOakMat));
  post.position.y = 0.74;
  bodyPivot.add(post);

  // Wrapped straw core & reinforced leather belt
  const lowerTorso = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.56, 12), strawMat));
  lowerTorso.position.y = 0.92;
  bodyPivot.add(lowerTorso);

  const belt = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.31, 0.13, 12), leatherMat));
  belt.position.y = 0.78;
  bodyPivot.add(belt);

  const beltBuckle = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), brassTrimMat));
  beltBuckle.position.set(0, 0.78, 0.31);
  bodyPivot.add(beltBuckle);

  // Sculpted armored breastplate with brass target emblem on chest
  const cuirass = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.3, 0.58, 12), ironMat));
  cuirass.scale.set(1.06, 1, 0.82);
  cuirass.position.y = 1.24;
  bodyPivot.add(cuirass);

  const chestRidge = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.1), brassTrimMat));
  chestRidge.position.set(0, 1.24, 0.29);
  bodyPivot.add(chestRidge);

  const targetRingOuter = registerHit(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 18), brassTrimMat));
  targetRingOuter.position.set(0, 1.25, 0.31);
  bodyPivot.add(targetRingOuter);

  const collar = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.33, 0.12, 10), darkSteelMat));
  collar.position.y = 1.56;
  bodyPivot.add(collar);

  // Hanging leather tassets around waist
  for (const side of [-1, 1]) {
    const tasset = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.08), leatherMat));
    tasset.position.set(side * 0.21, 0.62, 0.16);
    tasset.rotation.z = side * -0.14;
    bodyPivot.add(tasset);
  }

  // Horizontal oak practice crossbar arms + iron pauldrons
  const crossbar = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.46, 8), darkOakMat));
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 1.38;
  bodyPivot.add(crossbar);

  armLPivot.position.set(-0.46, 1.38, 0);
  armRPivot.position.set(0.46, 1.38, 0);
  bodyPivot.add(armLPivot, armRPivot);

  for (const [side, pivot] of [
    [-1, armLPivot],
    [1, armRPivot],
  ] as const) {
    const pauldron = registerHit(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), ironMat));
    pauldron.position.set(0, 0.05, 0);
    pauldron.rotation.z = side * -0.35;
    pivot.add(pauldron);

    const pauldronTrim = registerHit(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 6, 14), brassTrimMat));
    pauldronTrim.rotation.x = Math.PI / 2;
    pauldronTrim.position.set(0, 0.01, 0);
    pivot.add(pauldronTrim);

    const cuff = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 8), darkSteelMat));
    cuff.rotation.z = Math.PI / 2;
    cuff.position.set(side * 0.26, 0, 0);
    pivot.add(cuff);
  }

  // Dummy Head: straw sack topped with dark-fantasy barred training helm & gold crest
  headPivot.position.set(0, 1.66, 0);
  bodyPivot.add(headPivot);

  const headCore = registerHit(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), strawMat));
  headCore.position.y = 0.16;
  headPivot.add(headCore);

  const helmDome = registerHit(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.36, 10), darkSteelMat));
  helmDome.position.y = 0.18;
  headPivot.add(helmDome);

  const helmTop = registerHit(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 10), ironMat));
  helmTop.position.y = 0.44;
  headPivot.add(helmTop);

  const helmVisor = registerHit(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), brassTrimMat));
  helmVisor.position.set(0, 0.21, 0.23);
  headPivot.add(helmVisor);

  const helmSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.03, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x0b0d12 })
  );
  helmSlit.position.set(0, 0.17, 0.25);
  headPivot.add(helmSlit);

  // Dummy leg/weapon anchors kept as empty groups to satisfy RigHandles
  legLPivot.position.set(-0.18, 0.35, 0);
  legRPivot.position.set(0.18, 0.35, 0);
  bodyPivot.add(legLPivot, legRPivot);
  armRPivot.add(weaponPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale: 1.08,
  };
}
