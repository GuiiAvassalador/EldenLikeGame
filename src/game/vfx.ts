import * as THREE from 'three';

const MAX_PARTICLES = 360;
const MAX_SHARDS = 140;
const MAX_SLASHES = 18;
const MAX_TELEGRAPHS = 16;
const MAX_BLADE_TRAILS = 6;
const MAX_TRAIL_SAMPLES = 20;
const MAX_THRUST_WAVES = 6;
const MAX_WIND_GUSTS = 6;
const MAX_HOT_MISTS = 4;
const MAX_REPEL_WHIRLWINDS = 4;

interface ParticleSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  scale: number;
  gravity: number;
  color: THREE.Color;
}

interface ShardSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  floorY: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  age: number;
  life: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  color: THREE.Color;
}

interface SlashSlot {
  active: boolean;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  startYaw: number;
  sweepDir: 1 | -1;
  tiltZ: number;
  baseScale: number;
}

interface TrailSample {
  bx: number;
  by: number;
  bz: number;
  tx: number;
  ty: number;
  tz: number;
  age: number;
  life: number;
}

interface BladeTrailSlot {
  id: number;
  active: boolean;
  recording: boolean;
  sampleCount: number;
  samples: TrailSample[];
  mesh: THREE.Mesh;
  geo: THREE.BufferGeometry;
  mat: THREE.MeshBasicMaterial;
  posAttr: THREE.BufferAttribute;
  colAttr: THREE.BufferAttribute;
  color: THREE.Color;
}

interface ThrustWaveSlot {
  active: boolean;
  group: THREE.Group;
  coneMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  coneMat: THREE.MeshBasicMaterial;
  ringMat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  dirX: number;
  dirZ: number;
  startX: number;
  startY: number;
  startZ: number;
}

interface TelegraphSlot {
  active: boolean;
  group: THREE.Group;
  fillMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  fillMat: THREE.MeshBasicMaterial;
  ringMat: THREE.MeshBasicMaterial;
  age: number;
  duration: number;
  radius: number;
}

interface WindGustSlot {
  active: boolean;
  group: THREE.Group;
  rings: THREE.Mesh[];
  mats: THREE.MeshBasicMaterial[];
  age: number;
  life: number;
  dirX: number;
  dirZ: number;
  startX: number;
  startY: number;
  startZ: number;
  radius: number;
}

interface HotMistSlot {
  active: boolean;
  group: THREE.Group;
  layers: THREE.Mesh[];
  layerMats: THREE.MeshBasicMaterial[];
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  radius: number;
}

interface XSlashSlot {
  active: boolean;
  group: THREE.Group;
  barA: THREE.Mesh;
  barB: THREE.Mesh;
  matA: THREE.MeshBasicMaterial;
  matB: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  baseScale: number;
}

interface WarCryWaveSlot {
  active: boolean;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  innerRingMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  innerRingMat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  maxRadius: number;
}

interface RepelWhirlwindSlot {
  active: boolean;
  group: THREE.Group;
  spirals: THREE.Mesh[];
  mats: THREE.MeshBasicMaterial[];
  baseRing: THREE.Mesh;
  baseRingMat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  radius: number;
}

interface ElectricDischargeSlot {
  active: boolean;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  boltMeshes: THREE.Mesh[];
  boltMats: THREE.MeshBasicMaterial[];
  age: number;
  life: number;
  radius: number;
}

let sharedMistCloudTex: THREE.CanvasTexture | null = null;
function getMistCloudTexture(): THREE.CanvasTexture {
  if (sharedMistCloudTex) return sharedMistCloudTex;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Soft billowing radial heat-mist disc with mottled steam pockets
  const cx = size * 0.5;
  const cy = size * 0.5;
  const baseGrad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.48);
  baseGrad.addColorStop(0, 'rgba(255, 224, 178, 0.92)');
  baseGrad.addColorStop(0.38, 'rgba(249, 115, 22, 0.72)');
  baseGrad.addColorStop(0.76, 'rgba(185, 48, 20, 0.46)');
  baseGrad.addColorStop(1, 'rgba(120, 24, 12, 0)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.25;
    const dist = (0.14 + ((i * 37) % 100) / 310) * size;
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist;
    const rad = 22 + (i % 18);
    const puff = ctx.createRadialGradient(px, py, 2, px, py, rad);
    puff.addColorStop(0, i % 2 === 0 ? 'rgba(255, 168, 88, 0.42)' : 'rgba(220, 56, 22, 0.36)');
    puff.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  sharedMistCloudTex = tex;
  return tex;
}

const _dummyObj = new THREE.Object3D();
const _tempColor = new THREE.Color();

export class VfxManager {
  private particles: ParticleSlot[] = [];
  private instancedParticles: THREE.InstancedMesh;
  private particleCursor = 0;

  private shards: ShardSlot[] = [];
  private instancedShards: THREE.InstancedMesh;
  private shardCursor = 0;

  private slashes: SlashSlot[] = [];
  private darkSlashes: SlashSlot[] = [];
  private bladeTrails: BladeTrailSlot[] = [];
  private bladeTrailCursor = 0;
  private nextTrailId = 1;
  private thrustWaves: ThrustWaveSlot[] = [];
  private windGusts: WindGustSlot[] = [];
  private windGustGeos: THREE.BufferGeometry[] = [];
  private hotMists: HotMistSlot[] = [];
  private hotMistGeos: THREE.BufferGeometry[] = [];
  private xSlashes: XSlashSlot[] = [];
  private xSlashGeo: THREE.BufferGeometry;
  private warcryWaves: WarCryWaveSlot[] = [];
  private warcryRingGeo: THREE.BufferGeometry;
  private repelWhirlwinds: RepelWhirlwindSlot[] = [];
  private repelWhirlwindGeos: THREE.BufferGeometry[] = [];
  private electricDischarges: ElectricDischargeSlot[] = [];
  private electricDischargeGeos: THREE.BufferGeometry[] = [];
  private telegraphs: TelegraphSlot[] = [];
  private laneTelegraphGroup: THREE.Group;
  private laneFillMesh: THREE.Mesh;
  private laneFillMat: THREE.MeshBasicMaterial;
  private laneBorderL: THREE.Mesh;
  private laneBorderR: THREE.Mesh;
  private laneBorderMat: THREE.MeshBasicMaterial;
  private laneChevrons: THREE.Mesh[] = [];
  private laneChevronMat: THREE.MeshBasicMaterial;
  private laneActive = false;

  constructor(private scene: THREE.Scene) {
    // Zero-GC InstancedMesh particle ring buffer
    const pGeo = new THREE.OctahedronGeometry(0.18, 0);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
    });
    this.instancedParticles = new THREE.InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.instancedParticles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedParticles.frustumCulled = false;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -500,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        life: 1,
        scale: 0,
        gravity: 9.8,
        color: new THREE.Color(0xffffff),
      });
      _dummyObj.position.set(0, -500, 0);
      _dummyObj.scale.set(0, 0, 0);
      _dummyObj.updateMatrix();
      this.instancedParticles.setMatrixAt(i, _dummyObj.matrix);
      this.instancedParticles.setColorAt(i, _tempColor.setHex(0xffffff));
    }
    this.instancedParticles.instanceMatrix.needsUpdate = true;
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
    scene.add(this.instancedParticles);

    // Zero-GC InstancedMesh 3D ceramic debris shards (flat jagged pottery fragments)
    const shardGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.045, 5, 1);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.05,
    });
    this.instancedShards = new THREE.InstancedMesh(shardGeo, shardMat, MAX_SHARDS);
    this.instancedShards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedShards.frustumCulled = false;
    this.instancedShards.castShadow = true;

    for (let i = 0; i < MAX_SHARDS; i++) {
      this.shards.push({
        active: false,
        x: 0,
        y: -500,
        z: 0,
        floorY: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        vrz: 0,
        age: 0,
        life: 2.2,
        scaleX: 1,
        scaleY: 1,
        scaleZ: 1,
        color: new THREE.Color(0x9b6e52),
      });
      _dummyObj.position.set(0, -500, 0);
      _dummyObj.scale.set(0, 0, 0);
      _dummyObj.updateMatrix();
      this.instancedShards.setMatrixAt(i, _dummyObj.matrix);
      this.instancedShards.setColorAt(i, _tempColor.setHex(0x9b6e52));
    }
    this.instancedShards.instanceMatrix.needsUpdate = true;
    if (this.instancedShards.instanceColor) {
      this.instancedShards.instanceColor.needsUpdate = true;
    }
    scene.add(this.instancedShards);

    // Weapon slash arc pool
    const arcGeo = new THREE.RingGeometry(1.15, 2.35, 20, 1, -Math.PI * 0.45, Math.PI * 0.9);
    arcGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < MAX_SLASHES; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(arcGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 5;
      scene.add(mesh);
      this.slashes.push({
        active: false,
        mesh,
        mat,
        age: 0,
        life: 0.22,
        startYaw: 0,
        sweepDir: 1,
        tiltZ: 0,
        baseScale: 1,
      });
    }

    // Dark-core Black-Light slash arc pool (NormalBlending void core paired with glowing outer rim)
    const darkArcGeo = new THREE.RingGeometry(1.02, 2.15, 20, 1, -Math.PI * 0.45, Math.PI * 0.9);
    darkArcGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x05020a,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      const mesh = new THREE.Mesh(darkArcGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 4;
      scene.add(mesh);
      this.darkSlashes.push({
        active: false,
        mesh,
        mat,
        age: 0,
        life: 0.26,
        startYaw: 0,
        sweepDir: 1,
        tiltZ: 0,
        baseScale: 1,
      });
    }

    // Dynamic 3D blade trail ribbons pool (zero-GC vertex buffers)
    const maxVerts = MAX_TRAIL_SAMPLES * 2;
    const indices: number[] = [];
    for (let s = 0; s < MAX_TRAIL_SAMPLES - 1; s++) {
      const a = s * 2;
      const b = s * 2 + 1;
      const c = (s + 1) * 2;
      const d = (s + 1) * 2 + 1;
      indices.push(a, b, c, b, d, c);
    }
    for (let i = 0; i < MAX_BLADE_TRAILS; i++) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(maxVerts * 3);
      const colors = new Float32Array(maxVerts * 3);
      const posAttr = new THREE.BufferAttribute(positions, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      const colAttr = new THREE.BufferAttribute(colors, 3);
      colAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position', posAttr);
      geo.setAttribute('color', colAttr);
      geo.setIndex(indices);
      geo.setDrawRange(0, 0);

      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      scene.add(mesh);

      const samples: TrailSample[] = [];
      for (let s = 0; s < MAX_TRAIL_SAMPLES; s++) {
        samples.push({ bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, age: 0, life: 0.2 });
      }
      this.bladeTrails.push({
        id: 0,
        active: false,
        recording: false,
        sampleCount: 0,
        samples,
        mesh,
        geo,
        mat,
        posAttr,
        colAttr,
        color: new THREE.Color(0xfbbf24),
      });
    }

    // Piercing thrust wave pool (Stage 3 heavy lunge finisher)
    const coneGeo = new THREE.ConeGeometry(0.42, 2.35, 12, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0, 1.15);
    const thrustRingGeo = new THREE.RingGeometry(0.28, 0.56, 20);
    for (let i = 0; i < MAX_THRUST_WAVES; i++) {
      const group = new THREE.Group();
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const coneMesh = new THREE.Mesh(coneGeo, coneMat);
      const ringMesh = new THREE.Mesh(thrustRingGeo, ringMat);
      ringMesh.position.z = 0.35;
      group.add(coneMesh, ringMesh);
      group.visible = false;
      group.renderOrder = 6;
      scene.add(group);
      this.thrustWaves.push({
        active: false,
        group,
        coneMesh,
        ringMesh,
        coneMat,
        ringMat,
        age: 0,
        life: 0.24,
        dirX: 0,
        dirZ: 1,
        startX: 0,
        startY: 0,
        startZ: 0,
      });
    }

    // Vendaval swirling wind-gust vortex pool (expanding spinning pale gale rings + ribbon arcs)
    const windOuterGeo = new THREE.RingGeometry(0.62, 0.98, 22, 1, 0, Math.PI * 1.48);
    windOuterGeo.rotateX(-Math.PI / 2);
    const windTorusGeo = new THREE.TorusGeometry(0.76, 0.065, 6, 22, Math.PI * 1.55);
    windTorusGeo.rotateX(Math.PI / 2);
    const windInnerGeo = new THREE.RingGeometry(0.32, 0.56, 18, 1, 0.6, Math.PI * 1.35);
    windInnerGeo.rotateX(-Math.PI / 2);
    this.windGustGeos.push(windOuterGeo, windTorusGeo, windInnerGeo);

    for (let i = 0; i < MAX_WIND_GUSTS; i++) {
      const group = new THREE.Group();
      const rings: THREE.Mesh[] = [];
      const mats: THREE.MeshBasicMaterial[] = [];
      const geos = [windOuterGeo, windTorusGeo, windInnerGeo];
      const colors = [0xdbeafe, 0xa5f3fc, 0xe2e8f0];
      const heights = [0.32, 0.88, 1.42];

      for (let r = 0; r < 3; r++) {
        const mat = new THREE.MeshBasicMaterial({
          color: colors[r],
          transparent: true,
          opacity: 0.72,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const mesh = new THREE.Mesh(geos[r], mat);
        mesh.position.y = heights[r];
        mesh.rotation.z = (r - 1) * 0.14;
        mesh.renderOrder = 6;
        group.add(mesh);
        rings.push(mesh);
        mats.push(mat);
      }

      group.visible = false;
      scene.add(group);
      this.windGusts.push({
        active: false,
        group,
        rings,
        mats,
        age: 0,
        life: 0.58,
        dirX: 0,
        dirZ: 1,
        startX: 0,
        startY: 0,
        startZ: 0,
        radius: 4.5,
      });
    }

    // 360-degree Hot Mist / Scalding Steam Blast pool (Swamp Amber Wisp AoE)
    const mistTex = getMistCloudTexture();
    const mistDiscGeo = new THREE.CircleGeometry(1, 32);
    mistDiscGeo.rotateX(-Math.PI / 2);
    const mistRingGeo = new THREE.RingGeometry(0.76, 1.0, 36);
    mistRingGeo.rotateX(-Math.PI / 2);
    this.hotMistGeos.push(mistDiscGeo, mistRingGeo);

    for (let i = 0; i < MAX_HOT_MISTS; i++) {
      const group = new THREE.Group();
      const layers: THREE.Mesh[] = [];
      const layerMats: THREE.MeshBasicMaterial[] = [];
      const layerColors = [0xf97316, 0xea580c, 0xfb923c];
      const layerHeights = [0.22, 0.68, 1.18];

      for (let l = 0; l < 3; l++) {
        const mat = new THREE.MeshBasicMaterial({
          color: layerColors[l],
          map: mistTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(mistDiscGeo, mat);
        mesh.position.y = layerHeights[l];
        mesh.renderOrder = 7;
        group.add(mesh);
        layers.push(mesh);
        layerMats.push(mat);
      }

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff6b1a,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(mistRingGeo, ringMat);
      ringMesh.position.y = 0.28;
      ringMesh.renderOrder = 8;
      group.add(ringMesh);

      group.visible = false;
      scene.add(group);
      this.hotMists.push({
        active: false,
        group,
        layers,
        layerMats,
        ringMesh,
        ringMat,
        age: 0,
        life: 1.15,
        radius: 6.5,
      });
    }

    // Luminous metallic X-Slash pool (Hunter Sword "Corte em X", zero PointLight)
    const xSlashShape = new THREE.Shape();
    xSlashShape.moveTo(-1.15, 0);
    xSlashShape.quadraticCurveTo(0, 0.16, 1.15, 0);
    xSlashShape.quadraticCurveTo(0, -0.16, -1.15, 0);
    this.xSlashGeo = new THREE.ShapeGeometry(xSlashShape, 8);
    for (let i = 0; i < 6; i++) {
      const group = new THREE.Group();
      const matA = new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const matB = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const barA = new THREE.Mesh(this.xSlashGeo, matA);
      barA.rotation.z = Math.PI * 0.25;
      barA.renderOrder = 10;
      const barB = new THREE.Mesh(this.xSlashGeo, matB);
      barB.rotation.z = -Math.PI * 0.25;
      barB.renderOrder = 10;
      group.add(barA, barB);
      group.visible = false;
      scene.add(group);
      this.xSlashes.push({
        active: false,
        group,
        barA,
        barB,
        matA,
        matB,
        age: 0,
        life: 0.32,
        baseScale: 1,
      });
    }

    // Golden-bronze Warcry shockwave ring pool (Common Longsword "Grito de Guerra", zero PointLight)
    this.warcryRingGeo = new THREE.RingGeometry(0.76, 1.0, 40);
    this.warcryRingGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(this.warcryRingGeo, ringMat);
      ringMesh.renderOrder = 9;
      const innerRingMesh = new THREE.Mesh(this.warcryRingGeo, innerRingMat);
      innerRingMesh.position.y = 0.45;
      innerRingMesh.renderOrder = 9;
      group.add(ringMesh, innerRingMesh);
      group.visible = false;
      scene.add(group);
      this.warcryWaves.push({
        active: false,
        group,
        ringMesh,
        innerRingMesh,
        ringMat,
        innerRingMat,
        age: 0,
        life: 0.55,
        maxRadius: 3.6,
      });
    }

    // Ancient Staff: Redemoinho Repulsor translucent blue-teal spiral whirlwind pool (ZERO PointLight)
    const wwBandLowGeo = new THREE.TorusGeometry(0.46, 0.055, 6, 22, Math.PI * 1.62);
    wwBandLowGeo.rotateX(Math.PI / 2);
    const wwBandMidGeo = new THREE.TorusGeometry(0.68, 0.062, 6, 24, Math.PI * 1.56);
    wwBandMidGeo.rotateX(Math.PI / 2);
    const wwBandHighGeo = new THREE.TorusGeometry(0.92, 0.055, 6, 24, Math.PI * 1.48);
    wwBandHighGeo.rotateX(Math.PI / 2);
    const wwRibbonGeo = new THREE.RingGeometry(0.48, 0.88, 22, 1, 0, Math.PI * 1.42);
    wwRibbonGeo.rotateX(-Math.PI / 2);
    const wwBaseRingGeo = new THREE.RingGeometry(0.72, 1.0, 32);
    wwBaseRingGeo.rotateX(-Math.PI / 2);
    this.repelWhirlwindGeos.push(wwBandLowGeo, wwBandMidGeo, wwBandHighGeo, wwRibbonGeo, wwBaseRingGeo);

    for (let i = 0; i < MAX_REPEL_WHIRLWINDS; i++) {
      const group = new THREE.Group();
      const spirals: THREE.Mesh[] = [];
      const mats: THREE.MeshBasicMaterial[] = [];
      const geos = [wwBandLowGeo, wwRibbonGeo, wwBandMidGeo, wwBandHighGeo];
      const colors = [0x2dd4bf, 0x38bdf8, 0x67e8f9, 0xa5f3fc];
      const heights = [0.22, 0.58, 1.04, 1.54];
      const tilts = [0.1, -0.14, 0.12, -0.1];

      for (let s = 0; s < 4; s++) {
        const mat = new THREE.MeshBasicMaterial({
          color: colors[s],
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const mesh = new THREE.Mesh(geos[s], mat);
        mesh.position.y = heights[s];
        mesh.rotation.z = tilts[s];
        mesh.renderOrder = 8;
        group.add(mesh);
        spirals.push(mesh);
        mats.push(mat);
      }

      const baseRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const baseRing = new THREE.Mesh(wwBaseRingGeo, baseRingMat);
      baseRing.position.y = 0.08;
      baseRing.renderOrder = 7;
      group.add(baseRing);

      group.visible = false;
      scene.add(group);
      this.repelWhirlwinds.push({
        active: false,
        group,
        spirals,
        mats,
        baseRing,
        baseRingMat,
        age: 0,
        life: 0.92,
        radius: 2.85,
      });
    }

    // 360-degree Electric Discharge pool (Espada de Dente de Enguia, ZERO PointLight)
    const elecRingGeo = new THREE.RingGeometry(0.74, 1.0, 36);
    elecRingGeo.rotateX(-Math.PI / 2);
    const zigzagPtsA = [
      new THREE.Vector3(0.08, 0.42, 0),
      new THREE.Vector3(0.32, 0.72, 0.12),
      new THREE.Vector3(0.56, 0.34, -0.14),
      new THREE.Vector3(0.78, 0.62, 0.1),
      new THREE.Vector3(1.0, 0.18, 0),
    ];
    const zigzagPtsB = [
      new THREE.Vector3(0.08, 0.55, 0),
      new THREE.Vector3(0.28, 0.24, -0.12),
      new THREE.Vector3(0.52, 0.68, 0.14),
      new THREE.Vector3(0.76, 0.28, -0.09),
      new THREE.Vector3(1.0, 0.15, 0),
    ];
    const boltGeoA = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(zigzagPtsA, false, 'catmullrom', 0.08),
      12,
      0.032,
      5,
      false
    );
    const boltGeoB = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(zigzagPtsB, false, 'catmullrom', 0.08),
      12,
      0.026,
      5,
      false
    );
    this.electricDischargeGeos.push(elecRingGeo, boltGeoA, boltGeoB);

    for (let i = 0; i < 4; i++) {
      const group = new THREE.Group();
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ringMesh = new THREE.Mesh(elecRingGeo, ringMat);
      ringMesh.position.y = 0.16;
      ringMesh.renderOrder = 9;
      group.add(ringMesh);

      const boltMeshes: THREE.Mesh[] = [];
      const boltMats: THREE.MeshBasicMaterial[] = [];
      for (let b = 0; b < 8; b++) {
        const bMat = new THREE.MeshBasicMaterial({
          color: b % 2 === 0 ? 0xe0f2fe : 0x38bdf8,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const bolt = new THREE.Mesh(b % 2 === 0 ? boltGeoA : boltGeoB, bMat);
        bolt.rotation.y = (b / 8) * Math.PI * 2;
        bolt.renderOrder = 10;
        group.add(bolt);
        boltMeshes.push(bolt);
        boltMats.push(bMat);
      }

      group.visible = false;
      scene.add(group);
      this.electricDischarges.push({
        active: false,
        group,
        ringMesh,
        ringMat,
        boltMeshes,
        boltMats,
        age: 0,
        life: 0.44,
        radius: 4.8,
      });
    }

    // Ground telegraph pool (high segment count so large AoE rings remain crisp)
    const fillGeo = new THREE.CircleGeometry(1, 56);
    fillGeo.rotateX(-Math.PI / 2);
    const ringGeo = new THREE.RingGeometry(0.92, 1.0, 56);
    ringGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < MAX_TELEGRAPHS; i++) {
      const group = new THREE.Group();
      const fillMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf87171,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const fillMesh = new THREE.Mesh(fillGeo, fillMat);
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      fillMesh.position.y = 0.05;
      ringMesh.position.y = 0.07;
      fillMesh.renderOrder = 6;
      ringMesh.renderOrder = 7;
      group.add(fillMesh, ringMesh);
      group.visible = false;
      scene.add(group);
      this.telegraphs.push({
        active: false,
        group,
        fillMesh,
        ringMesh,
        fillMat,
        ringMat,
        age: 0,
        duration: 1,
        radius: 3,
      });
    }

    // Aerial Swoop Ground Danger-Lane Telegraph (clearly readable on pale beach sand!)
    this.laneTelegraphGroup = new THREE.Group();
    const lanePlaneGeo = new THREE.PlaneGeometry(1, 1);
    lanePlaneGeo.rotateX(-Math.PI / 2);
    this.laneFillMat = new THREE.MeshBasicMaterial({
      color: 0x2e1065,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.laneFillMesh = new THREE.Mesh(lanePlaneGeo, this.laneFillMat);
    this.laneFillMesh.position.y = 0.08;
    this.laneFillMesh.renderOrder = 7;

    this.laneBorderMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const borderGeo = new THREE.PlaneGeometry(0.24, 1);
    borderGeo.rotateX(-Math.PI / 2);
    this.laneBorderL = new THREE.Mesh(borderGeo, this.laneBorderMat);
    this.laneBorderR = new THREE.Mesh(borderGeo, this.laneBorderMat);
    this.laneBorderL.position.y = 0.1;
    this.laneBorderR.position.y = 0.1;
    this.laneBorderL.renderOrder = 8;
    this.laneBorderR.renderOrder = 8;

    // Directional chevrons gliding along the danger strip to show swoop direction
    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.72);
    chevShape.lineTo(0.95, -0.25);
    chevShape.lineTo(0.58, -0.52);
    chevShape.lineTo(0, 0.14);
    chevShape.lineTo(-0.58, -0.52);
    chevShape.lineTo(-0.95, -0.25);
    chevShape.closePath();
    const chevGeo = new THREE.ShapeGeometry(chevShape);
    chevGeo.rotateX(-Math.PI / 2);
    this.laneChevronMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.laneTelegraphGroup.add(this.laneFillMesh, this.laneBorderL, this.laneBorderR);
    for (let c = 0; c < 6; c++) {
      const cm = new THREE.Mesh(chevGeo, this.laneChevronMat);
      cm.position.y = 0.12;
      cm.renderOrder = 9;
      this.laneChevrons.push(cm);
      this.laneTelegraphGroup.add(cm);
    }
    this.laneTelegraphGroup.visible = false;
    scene.add(this.laneTelegraphGroup);
  }

  public spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count = 14,
    speed = 5.5,
    scale = 1.0,
    gravity = 9.0
  ): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;

      const angle = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 0.35;
      slot.y = y + Math.random() * 0.35;
      slot.z = z + (Math.random() - 0.5) * 0.35;
      slot.vx = Math.cos(angle) * spd;
      slot.vy = (0.4 + Math.random() * 0.9) * speed * 0.75;
      slot.vz = Math.sin(angle) * spd;
      slot.age = 0;
      slot.life = 0.3 + Math.random() * 0.38;
      slot.scale = scale * (0.65 + Math.random() * 0.7);
      slot.gravity = gravity;
      slot.color.setHex(colorHex);
      this.instancedParticles.setColorAt(
        (this.particleCursor - 1 + MAX_PARTICLES) % MAX_PARTICLES,
        slot.color
      );
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  public spawnSlashArc(
    x: number,
    y: number,
    z: number,
    yaw: number,
    colorHex: number,
    radiusScale = 1.0,
    sweepDir: 1 | -1 = 1,
    tiltZ = 0
  ): void {
    const slot = this.slashes.find((s) => !s.active) || this.slashes[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.22;
    slot.startYaw = yaw;
    slot.sweepDir = sweepDir;
    slot.tiltZ = tiltZ;
    slot.baseScale = radiusScale;
    slot.mesh.position.set(x, y + 0.98, z);
    slot.mesh.rotation.set(0, yaw, tiltZ);
    slot.mesh.scale.set(radiusScale, 1, radiusScale);
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.88;
    slot.mesh.visible = true;
  }

  /**
   * Dual-layer Black-Light slash arc:
   * - Pitch-black void inner arc (NormalBlending)
   * - Luminous pale-gold / dark-violet Black-Light outer rim (AdditiveBlending)
   */
  public spawnBlackLightSlashArc(
    x: number,
    y: number,
    z: number,
    yaw: number,
    radiusScale = 1.55,
    sweepDir: 1 | -1 = 1,
    tiltZ = 0.22
  ): void {
    // 1. Pitch-black void inner slash
    const dark = this.darkSlashes.find((s) => !s.active) || this.darkSlashes[0];
    dark.active = true;
    dark.age = 0;
    dark.life = 0.28;
    dark.startYaw = yaw;
    dark.sweepDir = sweepDir;
    dark.tiltZ = tiltZ;
    dark.baseScale = radiusScale * 1.02;
    dark.mesh.position.set(x, y + 1.25, z);
    dark.mesh.rotation.set(0, yaw, tiltZ);
    dark.mesh.scale.set(dark.baseScale, 1, dark.baseScale);
    dark.mat.opacity = 0.92;
    dark.mesh.visible = true;

    // 2. Luminous pale-gold & dark-violet Black-Light outer rim arcs
    this.spawnSlashArc(x, y + 0.3, z, yaw, 0xe8c77a, radiusScale * 1.09, sweepDir, tiltZ);
    this.spawnSlashArc(x, y + 0.26, z, yaw, 0xa855f7, radiusScale * 0.95, sweepDir, tiltZ);
  }

  /**
   * Projects a clearly readable ground danger strip for the Praia Distante Epic Boss aerial swoop.
   */
  public showLaneTelegraph(
    startX: number,
    startZ: number,
    endX: number,
    endZ: number,
    groundY: number,
    halfWidth: number,
    progress01: number,
    elapsed: number
  ): void {
    const dx = endX - startX;
    const dz = endZ - startZ;
    const len = Math.max(2, Math.hypot(dx, dz));
    const midX = (startX + endX) * 0.5;
    const midZ = (startZ + endZ) * 0.5;
    const yaw = Math.atan2(dx, dz);

    this.laneActive = true;
    this.laneTelegraphGroup.visible = true;
    this.laneTelegraphGroup.position.set(midX, groundY + 0.06, midZ);
    this.laneTelegraphGroup.rotation.set(0, yaw, 0);

    const width = halfWidth * 2;
    this.laneFillMesh.scale.set(width, 1, len);
    this.laneBorderL.scale.set(1, 1, len);
    this.laneBorderR.scale.set(1, 1, len);
    this.laneBorderL.position.x = -halfWidth;
    this.laneBorderR.position.x = halfWidth;

    const pulse = 0.5 + 0.5 * Math.sin(elapsed * (10 + progress01 * 14));
    this.laneFillMat.color.setHex(progress01 > 0.78 ? 0x581c87 : 0x1e0b36);
    this.laneFillMat.opacity = 0.36 + progress01 * 0.26 + pulse * 0.08;
    this.laneBorderMat.color.setHex(progress01 > 0.78 ? 0xfde68a : 0xc084fc);
    this.laneBorderMat.opacity = 0.75 + pulse * 0.25;
    this.laneChevronMat.opacity = 0.6 + pulse * 0.35;

    const count = this.laneChevrons.length;
    const scroll = (elapsed * 1.45) % 1;
    for (let i = 0; i < count; i++) {
      const frac = ((i / count) + scroll) % 1;
      const zLocal = (frac - 0.5) * (len - 2.2);
      const chev = this.laneChevrons[i];
      chev.position.set(0, 0.14, zLocal);
      chev.scale.setScalar(Math.min(1.35, halfWidth * 0.52));
    }
  }

  public hideLaneTelegraph(): void {
    if (!this.laneActive) return;
    this.laneActive = false;
    this.laneTelegraphGroup.visible = false;
  }

  public startBladeTrail(colorHex = 0xfbbf24): number {
    const slot =
      this.bladeTrails.find((t) => !t.active) ||
      this.bladeTrails[(this.bladeTrailCursor++) % MAX_BLADE_TRAILS];
    slot.id = this.nextTrailId++;
    slot.active = true;
    slot.recording = true;
    slot.sampleCount = 0;
    slot.color.setHex(colorHex);
    slot.geo.setDrawRange(0, 0);
    slot.mesh.visible = true;
    return slot.id;
  }

  public pushBladeTrailSample(trailId: number, base: THREE.Vector3, tip: THREE.Vector3): void {
    if (trailId <= 0) return;
    const slot = this.bladeTrails.find((t) => t.active && t.id === trailId);
    if (!slot || !slot.recording) return;

    // Avoid duplicate degenerate samples if blade hasn't moved
    if (slot.sampleCount > 0) {
      const head = slot.samples[0];
      const distSq =
        (head.tx - tip.x) * (head.tx - tip.x) +
        (head.ty - tip.y) * (head.ty - tip.y) +
        (head.tz - tip.z) * (head.tz - tip.z);
      if (distSq < 0.0025) return;
    }

    const limit = Math.min(slot.sampleCount, MAX_TRAIL_SAMPLES - 1);
    for (let i = limit; i > 0; i--) {
      const dst = slot.samples[i];
      const src = slot.samples[i - 1];
      dst.bx = src.bx;
      dst.by = src.by;
      dst.bz = src.bz;
      dst.tx = src.tx;
      dst.ty = src.ty;
      dst.tz = src.tz;
      dst.age = src.age;
      dst.life = src.life;
    }
    const s0 = slot.samples[0];
    s0.bx = base.x;
    s0.by = base.y;
    s0.bz = base.z;
    s0.tx = tip.x;
    s0.ty = tip.y;
    s0.tz = tip.z;
    s0.age = 0;
    s0.life = 0.21;
    slot.sampleCount = Math.min(MAX_TRAIL_SAMPLES, slot.sampleCount + 1);
  }

  public stopBladeTrail(trailId: number): void {
    if (trailId <= 0) return;
    const slot = this.bladeTrails.find((t) => t.active && t.id === trailId);
    if (slot) slot.recording = false;
  }

  public spawnThrustWave(
    x: number,
    y: number,
    z: number,
    yaw: number,
    colorHex = 0xfde047
  ): void {
    const slot = this.thrustWaves.find((w) => !w.active) || this.thrustWaves[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.24;
    slot.dirX = Math.sin(yaw);
    slot.dirZ = Math.cos(yaw);
    slot.startX = x + slot.dirX * 0.75;
    slot.startY = y + 1.02;
    slot.startZ = z + slot.dirZ * 0.75;
    slot.group.position.set(slot.startX, slot.startY, slot.startZ);
    slot.group.rotation.set(0, yaw, 0);
    slot.coneMesh.scale.set(1, 1, 0.7);
    slot.ringMesh.scale.setScalar(0.5);
    slot.coneMat.color.setHex(colorHex);
    slot.ringMat.color.setHex(0xffffff);
    slot.coneMat.opacity = 0.88;
    slot.ringMat.opacity = 0.95;
    slot.group.visible = true;
  }

  /**
   * Vendaval: visible expanding whirlwind gust with spinning pale gale rings & swept wind particles.
   */
  public spawnWindGust(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    radius = 4.6
  ): void {
    const len = Math.max(0.001, Math.hypot(dirX, dirZ));
    const nx = dirX / len;
    const nz = dirZ / len;
    const slot = this.windGusts.find((g) => !g.active) ?? this.windGusts[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.58;
    slot.dirX = nx;
    slot.dirZ = nz;
    slot.startX = x + nx * 0.6;
    slot.startY = y + 0.08;
    slot.startZ = z + nz * 0.6;
    slot.radius = radius;
    slot.group.position.set(slot.startX, slot.startY, slot.startZ);
    slot.group.rotation.y = Math.atan2(nx, nz);
    slot.rings.forEach((ring, idx) => {
      ring.rotation.y = idx * 2.1;
      ring.scale.setScalar(0.55);
    });
    slot.mats.forEach((mat, idx) => {
      mat.opacity = idx === 1 ? 0.85 : 0.72;
    });
    slot.group.visible = true;

    // Sweeping pale gale wind streaks & dust particles blown forward
    for (let i = 0; i < 24; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const p = this.particles[idx];
      const spread = (Math.random() - 0.5) * 1.15;
      const cosS = Math.cos(spread);
      const sinS = Math.sin(spread);
      const vxDir = nx * cosS - nz * sinS;
      const vzDir = nx * sinS + nz * cosS;
      const speed = 7.5 + Math.random() * 8.5;

      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.9;
      p.y = y + 0.25 + Math.random() * 1.35;
      p.z = z + (Math.random() - 0.5) * 0.9;
      p.vx = vxDir * speed;
      p.vy = 0.5 + Math.random() * 2.1;
      p.vz = vzDir * speed;
      p.age = 0;
      p.life = 0.36 + Math.random() * 0.26;
      p.scale = 0.65 + Math.random() * 0.85;
      p.gravity = 1.2;
      p.color.setHex(i % 3 === 0 ? 0xa5f3fc : i % 3 === 1 ? 0xe2e8f0 : 0xcbd5e1);
      this.instancedParticles.setColorAt(idx, p.color);
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  public spawnTelegraph(
    x: number,
    y: number,
    z: number,
    radius: number,
    duration: number,
    colorHex = 0xef4444
  ): number {
    const idx = this.telegraphs.findIndex((t) => !t.active);
    const slot = idx >= 0 ? this.telegraphs[idx] : this.telegraphs[0];
    slot.active = true;
    slot.age = 0;
    slot.duration = Math.max(0.2, duration);
    slot.radius = radius;
    slot.group.position.set(x, y + (radius >= 8 ? 0.16 : 0.03), z);
    slot.ringMesh.scale.setScalar(radius);
    slot.fillMesh.scale.setScalar(0.1);
    slot.fillMat.color.setHex(colorHex);
    slot.ringMat.color.setHex(colorHex);
    slot.group.visible = true;
    return idx >= 0 ? idx : 0;
  }

  public moveTelegraph(idx: number, x: number, y: number, z: number): void {
    const slot = this.telegraphs[idx];
    if (!slot || !slot.active) return;
    slot.group.position.set(x, y + 0.03, z);
  }

  public cancelTelegraph(idx: number): void {
    const slot = this.telegraphs[idx];
    if (!slot) return;
    slot.active = false;
    slot.group.visible = false;
  }

  /**
   * 360-degree scalding orange-red hot mist eruption covering the entire red telegraph radius
   * with layered billowing steam discs, additive thermal shockwave ring, and buoyant embers.
   */
  public spawnHotMistBlast(x: number, y: number, z: number, radius: number): void {
    const slot = this.hotMists.find((m) => !m.active) ?? this.hotMists[0];
    slot.active = true;
    slot.age = 0;
    slot.life = radius >= 8 ? 1.38 : 1.18;
    slot.radius = radius;
    slot.group.position.set(x, y + (radius >= 8 ? 0.16 : 0.04), z);
    slot.group.visible = true;
    for (let l = 0; l < slot.layers.length; l++) {
      slot.layers[l].scale.setScalar(0.25);
      slot.layers[l].rotation.y = Math.random() * Math.PI * 2;
      slot.layerMats[l].opacity = 0.82 - l * 0.14;
    }
    slot.ringMesh.scale.setScalar(0.25);
    slot.ringMat.opacity = 0.94;

    // 360° dense scalding orange-red steam clouds + light glowing embers shooting outward
    const steamCount = Math.min(82, Math.round(38 + radius * 3.4));
    const puffScaleMult = Math.max(1.0, radius / 7.2);
    for (let i = 0; i < steamCount; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const p = this.particles[idx];
      const ang = (i / steamCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const outSpeed = (radius * (0.78 + Math.random() * 0.52)) / 0.85;
      const isEmber = i % 4 === 0;

      p.active = true;
      p.x = x + Math.cos(ang) * 0.45;
      p.y = y + (isEmber ? 0.6 : 0.38) + Math.random() * 0.72;
      p.z = z + Math.sin(ang) * 0.45;
      p.vx = Math.cos(ang) * outSpeed;
      p.vy = isEmber ? 2.2 + Math.random() * 2.9 : 0.75 + Math.random() * 1.45;
      p.vz = Math.sin(ang) * outSpeed;
      p.age = 0;
      p.life = isEmber ? 0.9 + Math.random() * 0.48 : 0.85 + Math.random() * 0.42;
      p.scale = (isEmber ? 0.72 + Math.random() * 0.5 : 1.8 + Math.random() * 1.3) * puffScaleMult;
      p.gravity = isEmber ? 2.4 : -1.05; // Steam drifts gently upward while embers arc lightly
      p.color.setHex(
        isEmber ? 0xfde047 : i % 3 === 0 ? 0xf97316 : i % 3 === 1 ? 0xdc2626 : 0xfb923c
      );
      this.instancedParticles.setColorAt(idx, p.color);
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  /**
   * Living Jar shattering ceramic explosion:
   * - 3D tumbling clay/ceramic shards with gravity + floor bounce + smooth fade
   * - Bright fiery/energy blast sparks + rising dark smoke puffs
   */
  public spawnCeramicExplosion(
    x: number,
    y: number,
    z: number,
    radius: number,
    ceramicColorHex: number
  ): void {
    const sizeMult = Math.max(0.75, Math.min(1.45, radius / 3.4));
    // Fiery blast core + incandescent orange embers
    this.spawnBurst(x, y + 0.55, z, 0xff6b1a, Math.round(24 * sizeMult), 8.2 * sizeMult, 1.45 * sizeMult, 7.5);
    this.spawnBurst(x, y + 0.65, z, 0xfef08a, Math.round(16 * sizeMult), 10.5 * sizeMult, 1.05 * sizeMult, 5.5);
    // Billowing dark smoke rising slowly
    this.spawnBurst(x, y + 0.45, z, 0x292524, Math.round(14 * sizeMult), 3.4 * sizeMult, 2.2 * sizeMult, -1.8);

    // 3D tumbling pottery shards
    const shardCount = Math.round(28 * sizeMult);
    const baseCol = new THREE.Color(ceramicColorHex);
    const innerClay = baseCol.clone().multiplyScalar(0.62);
    const warmRim = baseCol.clone().lerp(new THREE.Color(0xd97706), 0.25);

    for (let i = 0; i < shardCount; i++) {
      const idx = this.shardCursor;
      this.shardCursor = (this.shardCursor + 1) % MAX_SHARDS;
      const sh = this.shards[idx];

      const ang = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const horizSpd = (3.2 + Math.random() * 5.8) * sizeMult;
      sh.active = true;
      sh.x = x + (Math.random() - 0.5) * 0.45;
      sh.y = y + 0.35 + Math.random() * 0.75;
      sh.z = z + (Math.random() - 0.5) * 0.45;
      sh.floorY = y + 0.03;
      sh.vx = Math.cos(ang) * horizSpd;
      sh.vy = (4.2 + Math.random() * 5.6) * sizeMult;
      sh.vz = Math.sin(ang) * horizSpd;
      sh.rx = Math.random() * Math.PI * 2;
      sh.ry = Math.random() * Math.PI * 2;
      sh.rz = Math.random() * Math.PI * 2;
      sh.vrx = (Math.random() - 0.5) * 18;
      sh.vry = (Math.random() - 0.5) * 16;
      sh.vrz = (Math.random() - 0.5) * 18;
      sh.age = 0;
      sh.life = 1.95 + Math.random() * 0.95;
      const sz = (0.7 + Math.random() * 0.85) * sizeMult;
      sh.scaleX = sz * (0.75 + Math.random() * 0.65);
      sh.scaleY = sz * (0.7 + Math.random() * 0.55);
      sh.scaleZ = sz * (0.75 + Math.random() * 0.65);

      const pick = Math.random();
      sh.color.copy(pick < 0.58 ? baseCol : pick < 0.84 ? innerClay : warmRim);
      this.instancedShards.setColorAt(idx, sh.color);
    }
    if (this.instancedShards.instanceColor) {
      this.instancedShards.instanceColor.needsUpdate = true;
    }
  }

  /**
   * Colossal seismic club impact:
   * - Expanding dusty shockwave rings across the stone floor
   * - Billowing stone dust clouds + sharp impact sparks
   * - 3D tumbling jagged grey stone chips erupting outward
   */
  public spawnSeismicSlam(x: number, y: number, z: number, radius: number): void {
    const scale = Math.max(0.7, Math.min(1.65, radius / 4.2));
    // Radial shockwave arcs forming a full 360-degree impact wave
    for (let k = 0; k < 4; k++) {
      this.spawnSlashArc(x, y + 0.14, z, k * (Math.PI * 0.5), 0xd6d3d1, radius * 0.52, 1, 0);
    }
    this.spawnSlashArc(x, y + 0.22, z, 0.4, 0xf59e0b, radius * 0.36, -1, 0);
    this.spawnSlashArc(x, y + 0.22, z, 0.4 + Math.PI, 0xf59e0b, radius * 0.36, 1, 0);

    // Billowing stone dust & gritty impact sparks
    this.spawnBurst(x, y + 0.35, z, 0xa8a29e, Math.round(28 * scale), 6.2 * scale, 1.9 * scale, -1.2);
    this.spawnBurst(x, y + 0.3, z, 0x57534e, Math.round(20 * scale), 5.0 * scale, 2.2 * scale, -0.8);
    this.spawnBurst(x, y + 0.45, z, 0xfbbf24, Math.round(14 * scale), 8.5 * scale, 0.75 * scale, 9.2);

    // 3D tumbling jagged dungeon stone chips
    const chipCount = Math.round(26 * scale);
    const colA = new THREE.Color(0x6b6660);
    const colB = new THREE.Color(0x4a4642);
    const colC = new THREE.Color(0x8c857d);
    for (let i = 0; i < chipCount; i++) {
      const idx = this.shardCursor;
      this.shardCursor = (this.shardCursor + 1) % MAX_SHARDS;
      const sh = this.shards[idx];
      const ang = (i / chipCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = (3.4 + Math.random() * 6.4) * scale;
      sh.active = true;
      sh.x = x + Math.cos(ang) * (0.25 + Math.random() * 0.65);
      sh.y = y + 0.16 + Math.random() * 0.35;
      sh.z = z + Math.sin(ang) * (0.25 + Math.random() * 0.65);
      sh.floorY = y + 0.03;
      sh.vx = Math.cos(ang) * spd;
      sh.vy = (4.8 + Math.random() * 5.8) * scale;
      sh.vz = Math.sin(ang) * spd;
      sh.rx = Math.random() * Math.PI * 2;
      sh.ry = Math.random() * Math.PI * 2;
      sh.rz = Math.random() * Math.PI * 2;
      sh.vrx = (Math.random() - 0.5) * 20;
      sh.vry = (Math.random() - 0.5) * 18;
      sh.vrz = (Math.random() - 0.5) * 20;
      sh.age = 0;
      sh.life = 1.65 + Math.random() * 0.9;
      const sz = (0.65 + Math.random() * 0.85) * scale;
      sh.scaleX = sz * (0.8 + Math.random() * 0.55);
      sh.scaleY = sz * (0.65 + Math.random() * 0.45);
      sh.scaleZ = sz * (0.8 + Math.random() * 0.55);
      sh.color.copy(i % 3 === 0 ? colA : i % 3 === 1 ? colB : colC);
      this.instancedShards.setColorAt(idx, sh.color);
    }
    if (this.instancedShards.instanceColor) {
      this.instancedShards.instanceColor.needsUpdate = true;
    }
  }

  public update(dt: number): void {
    let anyParticleUpdated = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyParticleUpdated = true;
      p.age += dt;
      if (p.age >= p.life) {
        p.active = false;
        _dummyObj.position.set(0, -500, 0);
        _dummyObj.scale.set(0, 0, 0);
        _dummyObj.updateMatrix();
        this.instancedParticles.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = 1 - p.age / p.life;
      const sc = p.scale * t;
      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.rotation.set(p.age * 5, p.age * 3, 0);
      _dummyObj.scale.setScalar(sc);
      _dummyObj.updateMatrix();
      this.instancedParticles.setMatrixAt(i, _dummyObj.matrix);
    }
    if (anyParticleUpdated) {
      this.instancedParticles.instanceMatrix.needsUpdate = true;
    }

    let anyShardUpdated = false;
    for (let i = 0; i < MAX_SHARDS; i++) {
      const sh = this.shards[i];
      if (!sh.active) continue;
      anyShardUpdated = true;
      sh.age += dt;
      if (sh.age >= sh.life) {
        sh.active = false;
        _dummyObj.position.set(0, -500, 0);
        _dummyObj.scale.set(0, 0, 0);
        _dummyObj.updateMatrix();
        this.instancedShards.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }
      sh.vy -= 17.5 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.z += sh.vz * dt;
      if (sh.y <= sh.floorY) {
        sh.y = sh.floorY;
        if (Math.abs(sh.vy) > 1.1) {
          sh.vy = -sh.vy * 0.34;
          sh.vx *= 0.62;
          sh.vz *= 0.62;
          sh.vrx *= 0.55;
          sh.vry *= 0.55;
          sh.vrz *= 0.55;
        } else {
          sh.vy = 0;
          sh.vx *= 0.82;
          sh.vz *= 0.82;
          sh.vrx *= 0.72;
          sh.vry *= 0.72;
          sh.vrz *= 0.72;
        }
      }
      sh.rx += sh.vrx * dt;
      sh.ry += sh.vry * dt;
      sh.rz += sh.vrz * dt;
      // Hold full size for first 68% of life, then shrink smoothly away
      const fadeFrac = sh.age / sh.life;
      const sc = fadeFrac < 0.68 ? 1.0 : Math.max(0.001, 1 - (fadeFrac - 0.68) / 0.32);
      _dummyObj.position.set(sh.x, sh.y, sh.z);
      _dummyObj.rotation.set(sh.rx, sh.ry, sh.rz);
      _dummyObj.scale.set(sh.scaleX * sc, sh.scaleY * sc, sh.scaleZ * sc);
      _dummyObj.updateMatrix();
      this.instancedShards.setMatrixAt(i, _dummyObj.matrix);
    }
    if (anyShardUpdated) {
      this.instancedShards.instanceMatrix.needsUpdate = true;
    }

    for (const s of this.slashes) {
      if (!s.active) continue;
      s.age += dt;
      const p = s.age / s.life;
      if (p >= 1) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      s.mesh.rotation.y = s.startYaw + (p - 0.5) * 1.15 * s.sweepDir;
      s.mesh.rotation.z = s.tiltZ;
      s.mat.opacity = (1 - p) * 0.85;
      const sc = s.baseScale * (0.85 + p * 0.35);
      s.mesh.scale.set(sc, 1, sc);
    }

    for (const ds of this.darkSlashes) {
      if (!ds.active) continue;
      ds.age += dt;
      const p = ds.age / ds.life;
      if (p >= 1) {
        ds.active = false;
        ds.mesh.visible = false;
        continue;
      }
      ds.mesh.rotation.y = ds.startYaw + (p - 0.5) * 1.18 * ds.sweepDir;
      ds.mesh.rotation.z = ds.tiltZ;
      ds.mat.opacity = (1 - p) * 0.92;
      const sc = ds.baseScale * (0.86 + p * 0.38);
      ds.mesh.scale.set(sc, 1, sc);
    }

    for (const tr of this.bladeTrails) {
      if (!tr.active) continue;
      for (let i = 0; i < tr.sampleCount; i++) {
        tr.samples[i].age += dt;
      }
      while (tr.sampleCount > 0 && tr.samples[tr.sampleCount - 1].age >= tr.samples[tr.sampleCount - 1].life) {
        tr.sampleCount--;
      }
      if (tr.sampleCount < 2) {
        tr.geo.setDrawRange(0, 0);
        if (!tr.recording && tr.sampleCount === 0) {
          tr.active = false;
          tr.mesh.visible = false;
        }
        continue;
      }

      const posArr = tr.posAttr.array as Float32Array;
      const colArr = tr.colAttr.array as Float32Array;
      const cr = tr.color.r;
      const cg = tr.color.g;
      const cb = tr.color.b;

      for (let i = 0; i < tr.sampleCount; i++) {
        const samp = tr.samples[i];
        const ageRatio = Math.min(1, samp.age / samp.life);
        const tailFrac = i / Math.max(1, tr.sampleCount - 1);
        const intensity = Math.max(0, (1 - ageRatio) * (1 - tailFrac * 0.65));

        // Taper inner edge subtly toward tip along tail so crescent narrows sharply
        const taper = tailFrac * 0.58;
        const bx = samp.bx + (samp.tx - samp.bx) * taper;
        const by = samp.by + (samp.ty - samp.by) * taper;
        const bz = samp.bz + (samp.tz - samp.bz) * taper;

        const vBase = i * 6;
        posArr[vBase] = bx;
        posArr[vBase + 1] = by;
        posArr[vBase + 2] = bz;
        posArr[vBase + 3] = samp.tx;
        posArr[vBase + 4] = samp.ty;
        posArr[vBase + 5] = samp.tz;

        // Inner blade edge slightly warmer/softer, outer tip brighter hot white-gold
        colArr[vBase] = cr * intensity * 0.55;
        colArr[vBase + 1] = cg * intensity * 0.55;
        colArr[vBase + 2] = cb * intensity * 0.55;
        colArr[vBase + 3] = Math.min(1, cr * 1.25 + 0.25) * intensity;
        colArr[vBase + 4] = Math.min(1, cg * 1.2 + 0.22) * intensity;
        colArr[vBase + 5] = Math.min(1, cb * 1.1 + 0.18) * intensity;
      }

      tr.posAttr.needsUpdate = true;
      tr.colAttr.needsUpdate = true;
      tr.geo.setDrawRange(0, (tr.sampleCount - 1) * 6);
    }

    for (const w of this.thrustWaves) {
      if (!w.active) continue;
      w.age += dt;
      const p = w.age / w.life;
      if (p >= 1) {
        w.active = false;
        w.group.visible = false;
        continue;
      }
      const easeOut = 1 - (1 - p) * (1 - p);
      const travel = easeOut * 1.75;
      w.group.position.set(
        w.startX + w.dirX * travel,
        w.startY,
        w.startZ + w.dirZ * travel
      );
      w.coneMesh.scale.set(1.15 - p * 0.45, 1.15 - p * 0.45, 0.75 + easeOut * 0.85);
      w.ringMesh.scale.setScalar(0.55 + easeOut * 1.65);
      w.coneMat.opacity = (1 - p) * 0.85;
      w.ringMat.opacity = (1 - p) * 0.9;
    }

    for (const g of this.windGusts) {
      if (!g.active) continue;
      g.age += dt;
      const p = g.age / g.life;
      if (p >= 1) {
        g.active = false;
        g.group.visible = false;
        continue;
      }
      const easeOut = 1 - (1 - p) * (1 - p);
      const travel = easeOut * (g.radius * 0.92);
      g.group.position.set(
        g.startX + g.dirX * travel,
        g.startY + easeOut * 0.28,
        g.startZ + g.dirZ * travel
      );
      const fade = Math.pow(1 - p, 1.35);
      for (let r = 0; r < g.rings.length; r++) {
        const ring = g.rings[r];
        const spinDir = r % 2 === 0 ? 1 : -1;
        ring.rotation.y += dt * (11.5 + r * 3.4) * spinDir;
        const sc = (0.65 + easeOut * (g.radius * 0.56)) * (0.82 + r * 0.14);
        ring.scale.set(sc, 1 + easeOut * 0.45, sc);
        g.mats[r].opacity = (r === 1 ? 0.85 : 0.68) * fade;
      }
    }

    for (const m of this.hotMists) {
      if (!m.active) continue;
      m.age += dt;
      const p = m.age / m.life;
      if (p >= 1) {
        m.active = false;
        m.group.visible = false;
        continue;
      }
      // Fast initial 360° steam expansion covering full radius, then lingering billowing fade
      const expand = 1 - Math.pow(1 - Math.min(1, p * 2.35), 3);
      const fade = p < 0.35 ? 1 : Math.pow(1 - (p - 0.35) / 0.65, 1.4);
      for (let l = 0; l < m.layers.length; l++) {
        const layer = m.layers[l];
        const sc = Math.max(0.2, m.radius * (0.9 + l * 0.08) * expand);
        layer.scale.set(sc, 1, sc);
        layer.position.y = 0.22 + l * 0.48 + p * (0.45 + l * 0.25);
        layer.rotation.y += dt * (l % 2 === 0 ? 1.4 : -1.2);
        m.layerMats[l].opacity = (0.72 - l * 0.14) * fade;
      }
      const ringExpand = 1 - Math.pow(1 - Math.min(1, p * 2.8), 2);
      m.ringMesh.scale.setScalar(Math.max(0.25, m.radius * 1.04 * ringExpand));
      m.ringMat.opacity = Math.max(0, (1 - p * 1.65) * 0.92);
    }

    for (const xs of this.xSlashes) {
      if (!xs.active) continue;
      xs.age += dt;
      const p = xs.age / xs.life;
      if (p >= 1) {
        xs.active = false;
        xs.group.visible = false;
        continue;
      }
      // First slash flashes immediately, second crosses 0.07s later for vivid double-slash "X" feel
      const pA = Math.min(1, p * 1.35);
      const pB = Math.max(0, Math.min(1, (p - 0.16) * 1.45));
      const lenA = (0.35 + Math.sin(pA * Math.PI * 0.5) * 0.95) * xs.baseScale;
      const thickA = Math.max(0.08, (1 - pA) * 1.15) * xs.baseScale;
      xs.barA.scale.set(lenA, thickA, 1);
      xs.matA.opacity = Math.max(0, (1 - pA) * 0.96);

      if (pB > 0) {
        xs.barB.visible = true;
        const lenB = (0.35 + Math.sin(pB * Math.PI * 0.5) * 0.95) * xs.baseScale;
        const thickB = Math.max(0.08, (1 - pB) * 1.15) * xs.baseScale;
        xs.barB.scale.set(lenB, thickB, 1);
        xs.matB.opacity = Math.max(0, (1 - pB) * 0.96);
      } else {
        xs.barB.visible = false;
      }
    }

    for (const wc of this.warcryWaves) {
      if (!wc.active) continue;
      wc.age += dt;
      const p = wc.age / wc.life;
      if (p >= 1) {
        wc.active = false;
        wc.group.visible = false;
        continue;
      }
      const easeOut = 1 - (1 - p) * (1 - p);
      const rOuter = 0.55 + easeOut * wc.maxRadius;
      const rInner = 0.35 + easeOut * (wc.maxRadius * 0.68);
      wc.ringMesh.scale.setScalar(rOuter);
      wc.innerRingMesh.scale.setScalar(rInner);
      wc.innerRingMesh.position.y = 0.32 + easeOut * 1.25;
      const fade = Math.pow(1 - p, 1.25);
      wc.ringMat.opacity = 0.88 * fade;
      wc.innerRingMat.opacity = 0.72 * fade;
    }

    for (const ww of this.repelWhirlwinds) {
      if (!ww.active) continue;
      ww.age += dt;
      const p = ww.age / ww.life;
      if (p >= 1) {
        ww.active = false;
        ww.group.visible = false;
        continue;
      }
      const expand = 1 - Math.pow(1 - Math.min(1, p * 2.6), 3);
      const fade = p < 0.28 ? Math.min(1, p / 0.14) : Math.pow(Math.max(0, 1 - (p - 0.28) / 0.72), 1.35);
      const baseScale = ww.radius * (0.42 + expand * 0.64);
      for (let s = 0; s < ww.spirals.length; s++) {
        const sp = ww.spirals[s];
        const spinDir = s % 2 === 0 ? 1 : -1;
        sp.rotation.y += dt * (14.5 + s * 2.8) * spinDir;
        const sc = baseScale * (0.68 + s * 0.16);
        sp.scale.set(sc, 1 + p * 0.45, sc);
        sp.position.y = 0.2 + s * 0.42 + p * (0.35 + s * 0.12);
        ww.mats[s].opacity = (s === 1 ? 0.68 : 0.78) * fade;
      }
      ww.baseRing.scale.setScalar(Math.max(0.3, ww.radius * (0.35 + expand * 0.72)));
      ww.baseRing.rotation.y -= dt * 8.0;
      ww.baseRingMat.opacity = 0.66 * fade;
    }

    for (const ed of this.electricDischarges) {
      if (!ed.active) continue;
      ed.age += dt;
      if (ed.age >= ed.life) {
        ed.active = false;
        ed.group.visible = false;
        continue;
      }
      const p = ed.age / ed.life;
      const easeOut = 1 - Math.pow(1 - p, 2.6);
      const scaleR = Math.max(0.45, ed.radius * (0.28 + easeOut * 0.78));
      ed.ringMesh.scale.setScalar(scaleR);
      ed.ringMat.opacity = 0.9 * (1 - p);

      const flicker = Math.sin(ed.age * 78) > -0.35 ? 1.0 : 0.42;
      for (let b = 0; b < ed.boltMeshes.length; b++) {
        const bolt = ed.boltMeshes[b];
        bolt.scale.set(scaleR, 1.0 + Math.sin(ed.age * 45 + b) * 0.22, scaleR);
        bolt.rotation.y += dt * (b % 2 === 0 ? 1.4 : -1.1);
        ed.boltMats[b].opacity = Math.max(0, (1 - p * 1.08) * flicker);
      }
    }

    for (const tg of this.telegraphs) {
      if (!tg.active) continue;
      tg.age += dt;
      const p = Math.min(1, tg.age / tg.duration);
      tg.fillMesh.scale.setScalar(Math.max(0.08, tg.radius * p));
      tg.fillMat.opacity = 0.16 + p * 0.32;
      if (tg.age >= tg.duration) {
        tg.active = false;
        tg.group.visible = false;
      }
    }
  }

  public spawnXSlash(x: number, y: number, z: number, yaw: number, scale = 1.25): void {
    const slot = this.xSlashes.find((s) => !s.active) ?? this.xSlashes[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.34;
    slot.baseScale = scale;
    slot.group.position.set(x, y, z);
    // Tilt gently toward the 45° isometric camera so the glowing "X" reads crisply
    slot.group.rotation.order = 'YXZ';
    slot.group.rotation.set(-0.48, yaw, 0);
    slot.barA.visible = true;
    slot.barB.visible = false;
    slot.matA.opacity = 0.96;
    slot.matB.opacity = 0.96;
    slot.group.visible = true;
  }

  public spawnWarCryWave(x: number, y: number, z: number, maxRadius = 3.8): void {
    const slot = this.warcryWaves.find((w) => !w.active) ?? this.warcryWaves[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.56;
    slot.maxRadius = maxRadius;
    slot.group.position.set(x, y + 0.14, z);
    slot.ringMesh.scale.setScalar(0.55);
    slot.innerRingMesh.scale.setScalar(0.35);
    slot.innerRingMesh.position.y = 0.32;
    slot.ringMat.opacity = 0.88;
    slot.innerRingMat.opacity = 0.72;
    slot.group.visible = true;
  }

  /**
   * Cajado Antigo: Redemoinho Repulsor — spinning translucent cyan-teal spiral vortex (ZERO PointLight).
   */
  public spawnRepelWhirlwind(
    x: number,
    y: number,
    z: number,
    radius = 2.85,
    duration = 0.92
  ): void {
    const slot = this.repelWhirlwinds.find((w) => !w.active) ?? this.repelWhirlwinds[0];
    slot.active = true;
    slot.age = 0;
    slot.life = duration;
    slot.radius = radius;
    slot.group.position.set(x, y + 0.04, z);
    slot.spirals.forEach((sp, idx) => {
      sp.rotation.y = idx * 1.55;
      sp.scale.setScalar(radius * 0.36);
      sp.position.y = 0.2 + idx * 0.42;
    });
    slot.mats.forEach((mat, idx) => {
      mat.opacity = idx === 1 ? 0.68 : 0.78;
    });
    slot.baseRing.scale.setScalar(radius * 0.35);
    slot.baseRingMat.opacity = 0.66;
    slot.group.visible = true;

    // Swirling translucent cyan-teal spiral particles lifted around the vortex
    for (let i = 0; i < 22; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const p = this.particles[idx];
      const ang = (i / 22) * Math.PI * 2 + Math.random() * 0.35;
      const rad = 0.35 + Math.random() * (radius * 0.55);
      const tangX = -Math.sin(ang);
      const tangZ = Math.cos(ang);
      const outX = Math.cos(ang);
      const outZ = Math.sin(ang);
      const spd = 4.2 + Math.random() * 4.4;

      p.active = true;
      p.x = x + outX * rad;
      p.y = y + 0.2 + Math.random() * 1.35;
      p.z = z + outZ * rad;
      p.vx = (tangX * 0.68 + outX * 0.74) * spd;
      p.vy = 1.6 + Math.random() * 2.6;
      p.vz = (tangZ * 0.68 + outZ * 0.74) * spd;
      p.age = 0;
      p.life = 0.42 + Math.random() * 0.32;
      p.scale = 0.58 + Math.random() * 0.62;
      p.gravity = 1.2;
      p.color.setHex(i % 3 === 0 ? 0x2dd4bf : i % 3 === 1 ? 0x38bdf8 : 0xa5f3fc);
      this.instancedParticles.setColorAt(idx, p.color);
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  /**
   * 360-degree Electric Discharge burst (Espada de Dente de Enguia, ZERO PointLight).
   */
  public spawnElectricDischarge(x: number, y: number, z: number, radius = 4.8): void {
    const slot = this.electricDischarges.find((d) => !d.active) ?? this.electricDischarges[0];
    slot.active = true;
    slot.age = 0;
    slot.life = 0.44;
    slot.radius = radius;
    slot.group.position.set(x, y + 0.04, z);
    slot.ringMesh.scale.setScalar(0.5);
    slot.ringMat.opacity = 0.92;
    slot.boltMeshes.forEach((b, idx) => {
      b.rotation.y = (idx / slot.boltMeshes.length) * Math.PI * 2 + Math.random() * 0.35;
      b.scale.set(0.5, 1, 0.5);
      slot.boltMats[idx].opacity = 0.96;
    });
    slot.group.visible = true;

    // Electric blue-white crackling sparks radiating 360 degrees
    for (let i = 0; i < 28; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const p = this.particles[idx];
      const ang = (i / 28) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 6.0 + Math.random() * 6.8;
      p.active = true;
      p.x = x + Math.cos(ang) * 0.45;
      p.y = y + 0.45 + Math.random() * 1.1;
      p.z = z + Math.sin(ang) * 0.45;
      p.vx = Math.cos(ang) * spd;
      p.vy = 1.6 + Math.random() * 3.2;
      p.vz = Math.sin(ang) * spd;
      p.age = 0;
      p.life = 0.26 + Math.random() * 0.24;
      p.scale = 0.55 + Math.random() * 0.58;
      p.gravity = 5.5;
      p.color.setHex(i % 3 === 0 ? 0xf8fafc : i % 3 === 1 ? 0x38bdf8 : 0x7dd3fc);
      this.instancedParticles.setColorAt(idx, p.color);
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  /**
   * Lightweight ice crystal shatter & cold mist burst (ZERO PointLight).
   */
  public spawnIceShatter(x: number, y: number, z: number, scale = 1.0): void {
    // Faceted crystalline shards bursting outward
    for (let i = 0; i < 14; i++) {
      const idx = this.shardCursor;
      this.shardCursor = (this.shardCursor + 1) % MAX_SHARDS;
      const s = this.shards[idx];
      const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const spd = (3.2 + Math.random() * 4.4) * scale;
      s.active = true;
      s.x = x + Math.cos(ang) * 0.25;
      s.y = y + 0.6 + Math.random() * 0.9;
      s.z = z + Math.sin(ang) * 0.25;
      s.vx = Math.cos(ang) * spd;
      s.vy = 2.6 + Math.random() * 3.2;
      s.vz = Math.sin(ang) * spd;
      s.rx = Math.random() * Math.PI;
      s.ry = Math.random() * Math.PI;
      s.rz = Math.random() * Math.PI;
      s.vrx = (Math.random() - 0.5) * 14;
      s.vry = (Math.random() - 0.5) * 14;
      s.vrz = (Math.random() - 0.5) * 14;
      s.age = 0;
      s.life = 0.52 + Math.random() * 0.34;
      s.floorY = y;
      const sc = (0.72 + Math.random() * 0.65) * scale;
      s.scaleX = sc * 0.72;
      s.scaleY = sc * 1.45;
      s.scaleZ = sc * 0.68;
      s.color.setHex(i % 2 === 0 ? 0xe0f2fe : 0x7dd3fc);
      this.instancedShards.setColorAt(idx, s.color);
    }
    if (this.instancedShards.instanceColor) {
      this.instancedShards.instanceColor.needsUpdate = true;
    }

    // Cold frost mist particles
    for (let i = 0; i < 16; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const p = this.particles[idx];
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.5 + Math.random() * 3.0) * scale;
      p.active = true;
      p.x = x + Math.cos(ang) * 0.3;
      p.y = y + 0.35 + Math.random() * 1.1;
      p.z = z + Math.sin(ang) * 0.3;
      p.vx = Math.cos(ang) * spd;
      p.vy = 0.8 + Math.random() * 1.8;
      p.vz = Math.sin(ang) * spd;
      p.age = 0;
      p.life = 0.42 + Math.random() * 0.3;
      p.scale = (0.65 + Math.random() * 0.55) * scale;
      p.gravity = 1.6;
      p.color.setHex(i % 2 === 0 ? 0xbae6fd : 0xf0f9ff);
      this.instancedParticles.setColorAt(idx, p.color);
    }
    if (this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.instancedParticles.geometry.dispose();
    (this.instancedParticles.material as THREE.Material).dispose();
    this.instancedShards.geometry.dispose();
    (this.instancedShards.material as THREE.Material).dispose();
    for (const tr of this.bladeTrails) {
      tr.geo.dispose();
      tr.mat.dispose();
    }
    for (const geo of this.windGustGeos) {
      geo.dispose();
    }
    for (const g of this.windGusts) {
      for (const m of g.mats) {
        m.dispose();
      }
    }
    for (const geo of this.hotMistGeos) {
      geo.dispose();
    }
    for (const m of this.hotMists) {
      for (const mat of m.layerMats) {
        mat.dispose();
      }
      m.ringMat.dispose();
    }
    this.xSlashGeo.dispose();
    for (const xs of this.xSlashes) {
      xs.matA.dispose();
      xs.matB.dispose();
    }
    this.warcryRingGeo.dispose();
    for (const wc of this.warcryWaves) {
      wc.ringMat.dispose();
      wc.innerRingMat.dispose();
    }
    for (const geo of this.repelWhirlwindGeos) {
      geo.dispose();
    }
    for (const ww of this.repelWhirlwinds) {
      for (const m of ww.mats) {
        m.dispose();
      }
      ww.baseRingMat.dispose();
    }
    for (const geo of this.electricDischargeGeos) {
      geo.dispose();
    }
    for (const ed of this.electricDischarges) {
      ed.ringMat.dispose();
      for (const bm of ed.boltMats) {
        bm.dispose();
      }
    }
  }
}
