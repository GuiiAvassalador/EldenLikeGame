import * as THREE from 'three';

interface MistWisp {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  wx: number;
  wz: number;
  baseY: number;
  vx: number;
  vz: number;
  rotSpeed: number;
  phase: number;
  baseScale: number;
  baseOpacity: number;
  isVerticalWisp: boolean;
}

function createSoftMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Rich, dense layered smoky cloud puffs with soft feathered edges (zero hard box seams)
  const puffs = [
    { x: 128, y: 128, r: 112, a: 0.72 },
    { x: 92, y: 116, r: 78, a: 0.58 },
    { x: 164, y: 136, r: 74, a: 0.56 },
    { x: 122, y: 88, r: 68, a: 0.52 },
    { x: 136, y: 166, r: 70, a: 0.5 },
    { x: 82, y: 154, r: 58, a: 0.42 },
    { x: 172, y: 98, r: 56, a: 0.42 },
  ];

  for (const p of puffs) {
    const grad = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, p.r);
    grad.addColorStop(0, `rgba(226, 236, 248, ${p.a})`);
    grad.addColorStop(0.42, `rgba(196, 212, 230, ${p.a * 0.68})`);
    grad.addColorStop(0.75, `rgba(162, 180, 204, ${p.a * 0.24})`);
    grad.addColorStop(1, 'rgba(140, 160, 185, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * True world-space low-lying dungeon mist carpeting the stone floor around the character's feet.
 * Stays anchored in 3D world space (never drags with the camera/screen) and gently parts
 * when the hero walks or rolls through it. Visible exclusively inside dungeons.
 */
export class DungeonFootMist {
  private group = new THREE.Group();
  private wisps: MistWisp[] = [];
  private flatGeo: THREE.PlaneGeometry;
  private uprightGeo: THREE.PlaneGeometry;
  private texture: THREE.CanvasTexture;
  private fade = 0;
  private prevAnchorX = 0;
  private prevAnchorZ = 0;
  private initialized = false;
  private readonly outerRadius = 15.5;

  constructor(scene: THREE.Scene) {
    this.texture = createSoftMistTexture();
    this.flatGeo = new THREE.PlaneGeometry(1, 1);
    this.flatGeo.rotateX(-Math.PI / 2);

    // Angled knee/ankle-height curling mist ribbons clearly visible from the 45-degree camera
    this.uprightGeo = new THREE.PlaneGeometry(1, 0.56);
    this.uprightGeo.rotateX(-Math.PI * 0.22);

    const floorColors = [0xc8d8ea, 0xb6c8de, 0xd8e4f2, 0xa8bcd4];

    // Layer 1: 34 world-space floor-hugging creeping fog banks (y = 0.08..0.34)
    for (let i = 0; i < 34; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.texture,
        color: floorColors[i % floorColors.length],
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.flatGeo, mat);
      mesh.renderOrder = 3;
      const baseScale = 3.8 + (i % 5) * 0.85;
      const baseY = 0.08 + (i % 6) * 0.044;
      mesh.rotation.y = (i * 1.37) % (Math.PI * 2);
      mesh.scale.setScalar(baseScale);
      this.group.add(mesh);

      const driftAngle = (i * 2.39996) % (Math.PI * 2);
      const driftSpd = 0.34 + (i % 4) * 0.14;
      this.wisps.push({
        mesh,
        mat,
        wx: 0,
        wz: 0,
        baseY,
        vx: Math.cos(driftAngle) * driftSpd,
        vz: Math.sin(driftAngle) * driftSpd,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.16 + (i % 5) * 0.045),
        phase: i * 1.13,
        baseScale,
        baseOpacity: 0.44 + (i % 3) * 0.06,
        isVerticalWisp: false,
      });
    }

    // Layer 2: 22 ankle-to-shin curling mist tendrils that rise subtly off the floor
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.texture,
        color: i % 2 === 0 ? 0xdbe7f5 : 0xbfd1e6,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.uprightGeo, mat);
      mesh.renderOrder = 4;
      const baseScale = 2.6 + (i % 4) * 0.52;
      const baseY = 0.28 + (i % 4) * 0.095;
      mesh.scale.setScalar(baseScale);
      this.group.add(mesh);

      const driftAngle = (i * 2.39996 + 0.8) % (Math.PI * 2);
      const driftSpd = 0.42 + (i % 3) * 0.16;
      this.wisps.push({
        mesh,
        mat,
        wx: 0,
        wz: 0,
        baseY,
        vx: Math.cos(driftAngle) * driftSpd,
        vz: Math.sin(driftAngle) * driftSpd,
        rotSpeed: 0,
        phase: i * 1.71 + 0.5,
        baseScale,
        baseOpacity: 0.36 + (i % 3) * 0.05,
        isVerticalWisp: true,
      });
    }

    this.group.visible = false;
    scene.add(this.group);
  }

  private scatterAround(anchorX: number, anchorZ: number): void {
    const total = this.wisps.length;
    for (let i = 0; i < total; i++) {
      const w = this.wisps[i];
      // Golden-angle disk distribution so mist carpets the floor evenly with no clumps or gaps
      const angle = i * 2.399963229728653;
      const frac = Math.sqrt((i + 0.5) / total);
      const radius = frac * (this.outerRadius * 0.94);
      w.wx = anchorX + Math.cos(angle) * radius;
      w.wz = anchorZ + Math.sin(angle) * radius;
    }
  }

  public update(
    dt: number,
    elapsed: number,
    anchorX: number,
    anchorY: number,
    anchorZ: number,
    inDungeon: boolean,
    isRolling: boolean
  ): void {
    const targetFade = inDungeon ? 1 : 0;
    this.fade = THREE.MathUtils.lerp(this.fade, targetFade, Math.min(1, dt * (inDungeon ? 3.5 : 8.0)));
    if (this.fade < 0.005) {
      this.fade = 0;
      this.group.visible = false;
      this.initialized = false;
      return;
    }

    this.group.visible = true;

    const jumpDist = this.initialized ? Math.hypot(anchorX - this.prevAnchorX, anchorZ - this.prevAnchorZ) : Infinity;
    if (!this.initialized || jumpDist > 12) {
      this.scatterAround(anchorX, anchorZ);
      this.initialized = true;
    }

    const playerSpeed = jumpDist < 12 && dt > 0.0001 ? jumpDist / dt : 0;
    this.prevAnchorX = anchorX;
    this.prevAnchorZ = anchorZ;

    const radiusLimit = this.outerRadius;

    for (let i = 0; i < this.wisps.length; i++) {
      const w = this.wisps[i];

      // Pure world-space slow drift — stays fixed on the dungeon floor as the camera moves!
      w.wx += w.vx * dt;
      w.wz += w.vz * dt;

      let dx = w.wx - anchorX;
      let dz = w.wz - anchorZ;
      let dist = Math.hypot(dx, dz);

      // Gently part/swirl world-space mist underfoot when the character runs or rolls through it
      const disturbRadius = isRolling ? 2.6 : 1.75;
      if ((isRolling || playerSpeed > 1.2) && dist < disturbRadius && dist > 0.05) {
        const strength = (1 - dist / disturbRadius) * (isRolling ? 4.8 : 1.65) * dt;
        const nx = dx / dist;
        const nz = dz / dist;
        // Push slightly outward + tangential swirl
        w.wx += (nx * 0.78 - nz * 0.62) * strength;
        w.wz += (nz * 0.78 + nx * 0.62) * strength;
        dx = w.wx - anchorX;
        dz = w.wz - anchorZ;
        dist = Math.hypot(dx, dz);
      }

      // Seamlessly recycle puffs that fall far behind the player to the opposite outer rim
      // (outer rim opacity smoothly reaches 0, so recycling is completely invisible!)
      if (dist > radiusLimit) {
        const nx = dx / dist;
        const nz = dz / dist;
        const jitter = Math.sin(elapsed * 3.1 + w.phase) * 0.45;
        const cosJ = Math.cos(jitter);
        const sinJ = Math.sin(jitter);
        const rx = -(nx * cosJ - nz * sinJ);
        const rz = -(nx * sinJ + nz * cosJ);
        const spawnR = radiusLimit * (0.88 + 0.09 * ((i % 3) * 0.5));
        w.wx = anchorX + rx * spawnR;
        w.wz = anchorZ + rz * spawnR;
        dx = w.wx - anchorX;
        dz = w.wz - anchorZ;
        dist = Math.hypot(dx, dz);
      }

      // Smooth fade at outer boundary (strong near feet & room floor, 0 at outer rim)
      const edgeT = Math.max(0, Math.min(1, (dist - radiusLimit * 0.45) / (radiusLimit * 0.55)));
      const radialFalloff = 1 - edgeT * edgeT * (3 - 2 * edgeT);
      const pulse = 0.86 + 0.14 * Math.sin(elapsed * 1.15 + w.phase);
      const yFloat = w.baseY + Math.sin(elapsed * 0.9 + w.phase) * 0.06;

      w.mesh.position.set(w.wx, anchorY + yFloat, w.wz);

      if (w.isVerticalWisp) {
        w.mesh.rotation.y = Math.sin(elapsed * 0.55 + w.phase) * 0.22;
        const s = w.baseScale * (0.94 + 0.08 * Math.sin(elapsed * 0.8 + w.phase));
        w.mesh.scale.set(s, s, 1);
      } else {
        w.mesh.rotation.y += w.rotSpeed * dt;
        const s = w.baseScale * (0.93 + 0.09 * Math.sin(elapsed * 0.72 + w.phase));
        w.mesh.scale.set(s, s, 1);
      }

      w.mat.opacity = w.baseOpacity * pulse * radialFalloff * this.fade;
    }
  }

  public dispose(): void {
    this.flatGeo.dispose();
    this.uprightGeo.dispose();
    this.texture.dispose();
    for (const w of this.wisps) {
      w.mat.dispose();
    }
  }
}
