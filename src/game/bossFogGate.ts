import * as THREE from 'three';

export interface FogGateDoorSpec {
  id: string;
  worldX: number;
  worldZ: number;
  span: number;
  height?: number;
  orientation: 'x' | 'z';
  baseY?: number;
}

interface ActiveFogGateInstance {
  spec: FogGateDoorSpec;
  group: THREE.Group;
  primaryMat: THREE.MeshBasicMaterial;
  secondaryMat: THREE.MeshBasicMaterial;
  rimMat: THREE.MeshBasicMaterial;
  wispMat: THREE.MeshBasicMaterial;
  primaryTex: THREE.CanvasTexture;
  secondaryTex: THREE.CanvasTexture;
  wispTex: THREE.CanvasTexture;
  phaseOffset: number;
}

function createSwirlingFogTexture(seedOffset: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Deep charcoal-ash Dark Fantasy base
  ctx.fillStyle = '#191714';
  ctx.fillRect(0, 0, size, size);

  // Tileable multi-octave billowing smoke clouds (wrapped across edges for seamless scrolling)
  const puffs = 58;
  for (let i = 0; i < puffs; i++) {
    const t = i + seedOffset * 37;
    const x = ((Math.sin(t * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const y = ((Math.sin(t * 78.233) * 24634.6345) % 1 + 1) % 1;
    const rNorm = ((Math.sin(t * 45.164) * 19384.231) % 1 + 1) % 1;
    const cx = x * size;
    const cy = y * size;
    const radius = 26 + rNorm * 58;

    const isWarmGold = i % 5 === 0;
    const isLightMist = i % 3 === 0;
    const colInner = isWarmGold
      ? 'rgba(202, 168, 102, 0.34)'
      : isLightMist
      ? 'rgba(164, 154, 134, 0.30)'
      : 'rgba(66, 62, 56, 0.36)';

    // Draw wrapped across all 9 tile neighbors for true seamless RepeatWrapping
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        const px = cx + ox * size;
        const py = cy + oy * size;
        if (px + radius < 0 || px - radius > size || py + radius < 0 || py - radius > size) {
          continue;
        }
        const grad = ctx.createRadialGradient(px, py, radius * 0.08, px, py, radius);
        grad.addColorStop(0, colInner);
        grad.addColorStop(0.55, isWarmGold ? 'rgba(138, 114, 72, 0.14)' : 'rgba(54, 51, 46, 0.14)');
        grad.addColorStop(1, 'rgba(20, 18, 16, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Subtle vertical swirling mist streaks
  for (let i = 0; i < 24; i++) {
    const t = i * 3.17 + seedOffset * 19;
    const sx = (((Math.sin(t * 17.3) * 12345.67) % 1 + 1) % 1) * size;
    const w = 8 + (i % 4) * 5;
    const grad = ctx.createLinearGradient(sx - w, 0, sx + w, 0);
    grad.addColorStop(0, 'rgba(210, 184, 128, 0)');
    grad.addColorStop(0.5, i % 2 === 0 ? 'rgba(218, 188, 126, 0.14)' : 'rgba(148, 142, 130, 0.12)');
    grad.addColorStop(1, 'rgba(210, 184, 128, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(sx - w, 0, w * 2, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createFogEdgeGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  ctx.clearRect(0, 0, size, size);

  // Luminous golden-ash frame glow around the left, right, top, and floor edges
  const leftGrad = ctx.createLinearGradient(0, 0, size * 0.28, 0);
  leftGrad.addColorStop(0, 'rgba(236, 198, 118, 0.85)');
  leftGrad.addColorStop(0.35, 'rgba(196, 158, 92, 0.30)');
  leftGrad.addColorStop(1, 'rgba(196, 158, 92, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, size * 0.28, size);

  const rightGrad = ctx.createLinearGradient(size, 0, size * 0.72, 0);
  rightGrad.addColorStop(0, 'rgba(236, 198, 118, 0.85)');
  rightGrad.addColorStop(0.35, 'rgba(196, 158, 92, 0.30)');
  rightGrad.addColorStop(1, 'rgba(196, 158, 92, 0)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(size * 0.72, 0, size * 0.28, size);

  const topGrad = ctx.createLinearGradient(0, 0, 0, size * 0.22);
  topGrad.addColorStop(0, 'rgba(232, 196, 122, 0.72)');
  topGrad.addColorStop(0.45, 'rgba(182, 146, 86, 0.22)');
  topGrad.addColorStop(1, 'rgba(182, 146, 86, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, size, size * 0.22);

  const bottomGrad = ctx.createLinearGradient(0, size, 0, size * 0.76);
  bottomGrad.addColorStop(0, 'rgba(218, 182, 116, 0.62)');
  bottomGrad.addColorStop(0.5, 'rgba(154, 134, 96, 0.20)');
  bottomGrad.addColorStop(1, 'rgba(154, 134, 96, 0)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, size * 0.76, size, size * 0.24);

  // Subtle central spectral shimmer
  const centerGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.05,
    size * 0.5,
    size * 0.5,
    size * 0.46
  );
  centerGrad.addColorStop(0, 'rgba(214, 186, 128, 0.18)');
  centerGrad.addColorStop(1, 'rgba(214, 186, 128, 0)');
  ctx.fillStyle = centerGrad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Reusable Dark Fantasy boss arena Fog Gate visual controller.
 * Creates multi-layered scrolling smoke walls with subtle golden edge luminescence
 * across any number of dungeon boss entrances/exits without adding dynamic lights.
 */
export class BossFogGateManager {
  private readonly root = new THREE.Group();
  private readonly sharedEdgeTex: THREE.CanvasTexture;
  private gates: ActiveFogGateInstance[] = [];
  private sealedDoorIds = new Set<string>();
  private state: 'idle' | 'sealing' | 'sealed' | 'dissipating' = 'idle';
  private opacityFactor = 0;

  constructor(private readonly scene: THREE.Scene) {
    this.root.name = 'boss_fog_gates_root';
    this.sharedEdgeTex = createFogEdgeGlowTexture();
    this.scene.add(this.root);
  }

  public isActive(): boolean {
    return this.state === 'sealing' || this.state === 'sealed';
  }

  public getSealedDoorIds(): ReadonlySet<string> {
    return this.sealedDoorIds;
  }

  public seal(doors: FogGateDoorSpec[]): void {
    this.clearMeshes();
    this.sealedDoorIds.clear();

    for (let i = 0; i < doors.length; i++) {
      const spec = doors[i];
      this.sealedDoorIds.add(spec.id);

      const height = spec.height ?? 3.16;
      const baseY = spec.baseY ?? 0;
      const group = new THREE.Group();
      group.position.set(spec.worldX, baseY, spec.worldZ);
      // orientation 'z' means the passage runs along X (west-east), so the wall spans along Z
      if (spec.orientation === 'z') {
        group.rotation.y = Math.PI * 0.5;
      }

      const primaryTex = createSwirlingFogTexture(1.3 + i * 2.7);
      primaryTex.repeat.set(1.25, 1.15);
      const secondaryTex = createSwirlingFogTexture(4.9 + i * 3.1);
      secondaryTex.repeat.set(1.6, 1.4);
      const wispTex = createSwirlingFogTexture(8.1 + i * 1.9);
      wispTex.repeat.set(2.0, 0.9);

      const primaryGeo = new THREE.PlaneGeometry(spec.span, height);
      const primaryMat = new THREE.MeshBasicMaterial({
        map: primaryTex,
        color: 0xc9b998,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const primaryMesh = new THREE.Mesh(primaryGeo, primaryMat);
      primaryMesh.position.y = height * 0.5;
      primaryMesh.renderOrder = 6;
      group.add(primaryMesh);

      const secondaryGeo = new THREE.PlaneGeometry(spec.span, height);
      const secondaryMat = new THREE.MeshBasicMaterial({
        map: secondaryTex,
        color: 0x9c8e74,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const secondaryFront = new THREE.Mesh(secondaryGeo, secondaryMat);
      secondaryFront.position.set(0, height * 0.5, 0.09);
      secondaryFront.renderOrder = 7;
      group.add(secondaryFront);

      const secondaryBack = new THREE.Mesh(secondaryGeo, secondaryMat);
      secondaryBack.position.set(0, height * 0.5, -0.09);
      secondaryBack.renderOrder = 7;
      group.add(secondaryBack);

      const rimGeo = new THREE.PlaneGeometry(spec.span * 0.99, height * 0.99);
      const rimMat = new THREE.MeshBasicMaterial({
        map: this.sharedEdgeTex,
        color: 0xf4cf80,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const rimFront = new THREE.Mesh(rimGeo, rimMat);
      rimFront.position.set(0, height * 0.5, 0.14);
      rimFront.renderOrder = 8;
      group.add(rimFront);

      const rimBack = new THREE.Mesh(rimGeo, rimMat);
      rimBack.position.set(0, height * 0.5, -0.14);
      rimBack.renderOrder = 8;
      group.add(rimBack);

      // Subtle rising floor mist skirt along the base of the fog wall (contained inside doorway jambs)
      const wispHeight = Math.min(1.15, height * 0.36);
      const wispGeo = new THREE.PlaneGeometry(spec.span * 0.98, wispHeight);
      const wispMat = new THREE.MeshBasicMaterial({
        map: wispTex,
        color: 0xdcc596,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const wispMesh = new THREE.Mesh(wispGeo, wispMat);
      wispMesh.position.set(0, wispHeight * 0.5, 0.17);
      wispMesh.renderOrder = 9;
      group.add(wispMesh);

      const wispBack = new THREE.Mesh(wispGeo, wispMat);
      wispBack.position.set(0, wispHeight * 0.5, -0.17);
      wispBack.renderOrder = 9;
      group.add(wispBack);

      this.root.add(group);
      this.gates.push({
        spec,
        group,
        primaryMat,
        secondaryMat,
        rimMat,
        wispMat,
        primaryTex,
        secondaryTex,
        wispTex,
        phaseOffset: i * 1.7,
      });
    }

    this.state = 'sealing';
    this.opacityFactor = 0.05;
  }

  public dissipate(): void {
    this.sealedDoorIds.clear();
    if (this.gates.length === 0) {
      this.state = 'idle';
      this.opacityFactor = 0;
      return;
    }
    this.state = 'dissipating';
  }

  public resetImmediate(): void {
    this.sealedDoorIds.clear();
    this.clearMeshes();
    this.state = 'idle';
    this.opacityFactor = 0;
  }

  public update(dt: number, elapsed: number): void {
    if (this.state === 'idle' || this.gates.length === 0) return;

    if (this.state === 'sealing') {
      this.opacityFactor = Math.min(1, this.opacityFactor + dt * 2.4);
      if (this.opacityFactor >= 1) {
        this.state = 'sealed';
      }
    } else if (this.state === 'dissipating') {
      this.opacityFactor = Math.max(0, this.opacityFactor - dt * 0.82);
      if (this.opacityFactor <= 0.001) {
        this.resetImmediate();
        return;
      }
    }

    const fade = this.opacityFactor;

    for (const gate of this.gates) {
      const t = elapsed + gate.phaseOffset;
      const pulse = 0.86 + Math.sin(t * 2.15) * 0.14;

      // Continuous opposing mist scroll for dense volumetric fog-gate look
      gate.primaryTex.offset.y = -(t * 0.14) % 1;
      gate.primaryTex.offset.x = Math.sin(t * 0.42) * 0.08;

      gate.secondaryTex.offset.y = -(t * 0.22 + 0.35) % 1;
      gate.secondaryTex.offset.x = (t * 0.055) % 1;

      gate.wispTex.offset.y = -(t * 0.32) % 1;
      gate.wispTex.offset.x = -((t * 0.07) % 1);

      gate.primaryMat.opacity = 0.90 * fade;
      gate.secondaryMat.opacity = 0.56 * fade;
      gate.rimMat.opacity = 0.52 * pulse * fade;
      gate.wispMat.opacity = 0.28 * pulse * fade;
      gate.group.position.y = gate.spec.baseY ?? 0;
    }
  }

  private clearMeshes(): void {
    for (const gate of this.gates) {
      this.root.remove(gate.group);
      const disposedGeos = new Set<THREE.BufferGeometry>();
      gate.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
      });
      gate.primaryMat.dispose();
      gate.secondaryMat.dispose();
      gate.rimMat.dispose();
      gate.wispMat.dispose();
      gate.primaryTex.dispose();
      gate.secondaryTex.dispose();
      gate.wispTex.dispose();
    }
    this.gates = [];
  }

  public dispose(): void {
    this.clearMeshes();
    this.sharedEdgeTex.dispose();
    this.scene.remove(this.root);
  }
}
