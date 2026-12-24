import * as THREE from 'three';
import { SunShadowProjection } from './rules';
import { PoiData } from './types';
import { SPAWN_X, SPAWN_Z, groundHeightAt } from './worldMap';
import { WorldLayoutData } from './worldProps';

const _dummy = new THREE.Object3D();

let sharedOvalShadowTex: THREE.CanvasTexture | null = null;
let sharedSoftRectShadowTex: THREE.CanvasTexture | null = null;

function getOvalShadowTex(): THREE.CanvasTexture {
  if (sharedOvalShadowTex) return sharedOvalShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 31);
  grad.addColorStop(0, 'rgba(255,255,255,0.96)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0.72)');
  grad.addColorStop(0.86, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  sharedOvalShadowTex = tex;
  return tex;
}

function getSoftRectShadowTex(): THREE.CanvasTexture {
  if (sharedSoftRectShadowTex) return sharedSoftRectShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  for (let i = 0; i < 6; i++) {
    const pad = 2 + i * 2.2;
    const alpha = 0.14 + i * 0.16;
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.94, alpha)})`;
    ctx.beginPath();
    ctx.roundRect(pad, pad, 64 - pad * 2, 64 - pad * 2, 10);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  sharedSoftRectShadowTex = tex;
  return tex;
}

interface DirectionalShadowSpec {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  baseYaw?: number;
  swayPhase?: number;
}

/**
 * Software-WebGL / wide-range directional sun ground shadow system for static scenario objects
 * (Trees, Pines, Dungeons, Ruins, Shops, Contracts, Rocks, Tombstones) that moves and stretches
 * dynamically with the Sun/Moon across Dia -> Tarde -> Noite.
 */
export class SunProjectedShadowSystem {
  private group = new THREE.Group();
  private ovalMat: THREE.MeshBasicMaterial;
  private rectMat: THREE.MeshBasicMaterial;

  private canopyInst: THREE.InstancedMesh | null = null;
  private canopySpecs: DirectionalShadowSpec[] = [];

  private pineInst: THREE.InstancedMesh | null = null;
  private pineSpecs: DirectionalShadowSpec[] = [];

  private ruinInst: THREE.InstancedMesh | null = null;
  private ruinSpecs: DirectionalShadowSpec[] = [];

  private structureInst: THREE.InstancedMesh | null = null;
  private structureSpecs: DirectionalShadowSpec[] = [];

  private lastYaw = -999;
  private lastStretch = -999;
  private lastSwayBucket = -999;

  constructor(
    scene: THREE.Scene,
    layout: WorldLayoutData,
    pois: PoiData[],
    extraRuins: Array<{ x: number; z: number; width: number; depth: number; height: number; yaw?: number }> = []
  ) {
    this.ovalMat = new THREE.MeshBasicMaterial({
      map: getOvalShadowTex(),
      color: 0x050810,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.rectMat = new THREE.MeshBasicMaterial({
      map: getSoftRectShadowTex(),
      color: 0x050810,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const unitQuad = new THREE.PlaneGeometry(1, 1);
    unitQuad.rotateX(-Math.PI / 2);

    // 1. Broadleaf, Blossom & Volcanic/Swamp Trees
    for (const t of layout.trees) {
      const dead = t.region === 'volcanic' || t.region === 'abyss_island';
      const isSwampGiant = t.region === 'swamp_forest';
      this.canopySpecs.push({
        x: t.x,
        z: t.z,
        width: (dead ? 0.95 : isSwampGiant ? 5.6 : 3.25) * t.scale,
        depth: (dead ? 0.95 : isSwampGiant ? 5.3 : 3.0) * t.scale,
        height: (dead ? 3.4 : isSwampGiant ? 6.6 : 4.2) * t.scale,
        swayPhase: t.x * 0.28 + t.z * 0.22,
      });
    }
    if (this.canopySpecs.length > 0) {
      this.canopyInst = new THREE.InstancedMesh(unitQuad, this.ovalMat, this.canopySpecs.length);
      this.canopyInst.frustumCulled = false;
      this.canopyInst.renderOrder = 2;
      this.group.add(this.canopyInst);
    }

    // 2. Frost Pines
    for (const p of layout.pines) {
      this.pineSpecs.push({
        x: p.x,
        z: p.z,
        width: 2.5 * p.scale,
        depth: 2.4 * p.scale,
        height: 4.8 * p.scale,
        swayPhase: p.x * 0.28 + p.z * 0.22,
      });
    }
    if (this.pineSpecs.length > 0) {
      this.pineInst = new THREE.InstancedMesh(unitQuad, this.ovalMat, this.pineSpecs.length);
      this.pineInst.frustumCulled = false;
      this.pineInst.renderOrder = 2;
      this.group.add(this.pineInst);
    }

    // 3. Gothic Ruins, Spawn Arch/Statues, Rocks, Tombstones & Torch Posts
    for (const r of layout.ruins) {
      if (r.kind === 'torch') {
        this.ruinSpecs.push({ x: r.x, z: r.z, width: 0.72, depth: 0.72, height: 2.2 });
      } else {
        const dims: Record<string, [number, number, number]> = {
          arch: [4.2, 1.35, 4.7],
          pillar: [1.45, 1.45, 3.6],
          wall: [4.0, 1.15, 2.3],
          statue: [1.55, 1.55, 2.95],
          altar: [3.2, 3.2, 1.45],
        };
        const [w, d, h] = dims[r.variant] ?? [1.8, 1.8, 2.5];
        this.ruinSpecs.push({ x: r.x, z: r.z, width: w, depth: d, height: h, baseYaw: r.yaw });
      }
    }
    for (const er of extraRuins) {
      this.ruinSpecs.push({
        x: er.x,
        z: er.z,
        width: er.width,
        depth: er.depth,
        height: er.height,
        baseYaw: er.yaw,
      });
    }
    for (const rk of layout.rocks) {
      this.ruinSpecs.push({
        x: rk.x,
        z: rk.z,
        width: 1.45 * rk.scale,
        depth: 1.35 * rk.scale,
        height: 0.95 * rk.scale,
      });
    }
    for (const tb of layout.tombs) {
      this.ruinSpecs.push({
        x: tb.x,
        z: tb.z,
        width: 0.85,
        depth: 0.45,
        height: 1.25,
        baseYaw: tb.rot,
      });
    }
    // Abyss island spires around (-24, -148)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.ruinSpecs.push({
        x: -24 + Math.cos(a) * 14,
        z: -148 + Math.sin(a) * 14,
        width: 1.8,
        depth: 1.8,
        height: 3.8,
      });
    }
    // Sanctuary Plaza subtle grounded rim
    this.ruinSpecs.push({ x: SPAWN_X, z: SPAWN_Z, width: 12.2, depth: 12.2, height: 0.35 });

    if (this.ruinSpecs.length > 0) {
      this.ruinInst = new THREE.InstancedMesh(unitQuad, this.ovalMat, this.ruinSpecs.length);
      this.ruinInst.frustumCulled = false;
      this.ruinInst.renderOrder = 2;
      this.group.add(this.ruinInst);
    }

    // 4. Dungeons (Bastion Keep + Portals), Merchant Stalls & Contract Outposts
    for (const poi of pois) {
      if (poi.id === 'poi_dungeon_plains') {
        // Multi-part enlarged Bastion architectural shadow (main ruined keep + taller flanking front towers)
        this.structureSpecs.push(
          { x: poi.x, z: poi.z - 0.8, width: 16.6, depth: 13.8, height: 7.4 },
          { x: poi.x - 5.9, z: poi.z + 4.35, width: 5.6, depth: 3.5, height: 8.2 },
          { x: poi.x + 5.9, z: poi.z + 4.35, width: 5.6, depth: 3.5, height: 7.6 }
        );
      } else if (poi.id === 'poi_dungeon_swamp') {
        // Mossy cave cliffside mass & flanking rock buttresses
        this.structureSpecs.push(
          { x: poi.x, z: poi.z - 2.6, width: 11.4, depth: 6.2, height: 5.4 },
          { x: poi.x - 4.8, z: poi.z + 0.1, width: 4.2, depth: 4.0, height: 5.2 },
          { x: poi.x + 4.8, z: poi.z + 0.1, width: 4.2, depth: 4.0, height: 5.2 }
        );
      } else if (poi.type === 'dungeon') {
        this.structureSpecs.push(
          { x: poi.x, z: poi.z, width: 4.9, depth: 2.6, height: 4.9 },
          { x: poi.x - 1.7, z: poi.z, width: 1.2, depth: 1.2, height: 4.4 },
          { x: poi.x + 1.7, z: poi.z, width: 1.2, depth: 1.2, height: 4.4 }
        );
      } else if (poi.type === 'merchant') {
        this.structureSpecs.push({ x: poi.x, z: poi.z, width: 4.8, depth: 3.1, height: 3.5 });
      } else {
        this.structureSpecs.push({ x: poi.x, z: poi.z, width: 3.4, depth: 2.3, height: 3.1 });
      }
    }
    if (this.structureSpecs.length > 0) {
      this.structureInst = new THREE.InstancedMesh(unitQuad, this.rectMat, this.structureSpecs.length);
      this.structureInst.frustumCulled = false;
      this.structureInst.renderOrder = 2;
      this.group.add(this.structureInst);
    }

    scene.add(this.group);
  }

  private applyBatch(
    inst: THREE.InstancedMesh | null,
    specs: DirectionalShadowSpec[],
    proj: SunShadowProjection,
    elapsedTime: number,
    withSway: boolean
  ): void {
    if (!inst) return;
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const offsetDist = s.height * proj.stretch * 0.45;
      const sway = withSway && s.swayPhase !== undefined ? Math.sin(elapsedTime * 2.35 + s.swayPhase) * 0.1 : 0;
      const sx = s.x + proj.dirX * offsetDist + sway;
      const sz = s.z + proj.dirZ * offsetDist + sway * 0.55;
      const baseY = groundHeightAt(s.x, s.z);
      const tipY = groundHeightAt(s.x + proj.dirX * offsetDist * 0.75, s.z + proj.dirZ * offsetDist * 0.75);
      const y = Math.max(baseY, tipY) + 0.085;

      // Project width/depth into sun-aligned shadow footprint
      let projWidth = s.width;
      if (s.baseYaw !== undefined) {
        const rel = Math.abs(Math.sin(proj.yaw - s.baseYaw));
        const perp = Math.abs(Math.cos(proj.yaw - s.baseYaw));
        projWidth = s.width * perp + s.depth * rel;
      }
      const projLen = s.depth + s.height * proj.stretch * 0.88;

      _dummy.position.set(sx, y, sz);
      _dummy.rotation.set(0, proj.yaw, 0);
      _dummy.scale.set(projWidth, 1, projLen);
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  public update(proj: SunShadowProjection, elapsedTime: number, inDungeon: boolean): void {
    this.group.visible = !inDungeon;
    if (inDungeon) return;

    this.ovalMat.opacity = Math.min(0.64, proj.opacity * 1.38);
    this.rectMat.opacity = Math.min(0.66, proj.opacity * 1.42);

    const swayBucket = Math.floor(elapsedTime * 12);
    const sunMoved =
      Math.abs(proj.yaw - this.lastYaw) > 0.008 ||
      Math.abs(proj.stretch - this.lastStretch) > 0.015;

    if (sunMoved) {
      this.lastYaw = proj.yaw;
      this.lastStretch = proj.stretch;
      this.lastSwayBucket = swayBucket;
      this.applyBatch(this.canopyInst, this.canopySpecs, proj, elapsedTime, true);
      this.applyBatch(this.pineInst, this.pineSpecs, proj, elapsedTime, true);
      this.applyBatch(this.ruinInst, this.ruinSpecs, proj, elapsedTime, false);
      this.applyBatch(this.structureInst, this.structureSpecs, proj, elapsedTime, false);
    } else if (swayBucket !== this.lastSwayBucket) {
      this.lastSwayBucket = swayBucket;
      this.applyBatch(this.canopyInst, this.canopySpecs, proj, elapsedTime, true);
      this.applyBatch(this.pineInst, this.pineSpecs, proj, elapsedTime, true);
    }
  }
}
