import * as THREE from 'three';

const MAX_TRAIL_MIST = 160;
const MAX_STARDUST = 160;
const MAX_IMPACT_BURSTS = 18;
const IMPACT_DURATION = 0.36;

export interface ArcaneOrbHandle {
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  shellMesh: THREE.Mesh;
  haloSprite: THREE.Sprite;
  outerRingSprite: THREE.Sprite;
  haloMat: THREE.SpriteMaterial;
  outerRingMat: THREE.SpriteMaterial;
  spinOffset: number;
  trailMistTimer: number;
  stardustTimer: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  hasPrev: boolean;
}

interface MistParticle {
  active: boolean;
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  startScale: number;
  endScale: number;
  rot: number;
  rotSpeed: number;
  baseOpacity: number;
}

interface StardustParticle {
  active: boolean;
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  baseScale: number;
  twinklePhase: number;
}

interface ImpactBurstSlot {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  ringSprite: THREE.Sprite;
  ringMat: THREE.SpriteMaterial;
  flashSprite: THREE.Sprite;
  flashMat: THREE.SpriteMaterial;
}

interface ChargeVisual {
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  shellMesh: THREE.Mesh;
  haloSprite: THREE.Sprite;
  haloMat: THREE.SpriteMaterial;
  ringSprite: THREE.Sprite;
  ringMat: THREE.SpriteMaterial;
  sparkTimer: number;
  activeThisFrame: boolean;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Tileable 2D value noise for seamless swirling nebula canvas generation.
 */
function tileableNoise(u: number, v: number, freq: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const wrap = (n: number) => ((n % freq) + freq) % freq;
  const a = hash2(wrap(ix), wrap(iy));
  const b = hash2(wrap(ix + 1), wrap(iy));
  const c = hash2(wrap(ix), wrap(iy + 1));
  const d = hash2(wrap(ix + 1), wrap(iy + 1));

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')!];
}

/**
 * Generates a seamless swirling arcane nebula texture in deep sapphire, cerulean sky-blue,
 * icy cyan/white vortex ribbons, and tiny crisp stardust specks.
 */
function createVortexNebulaTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;

      // Seamless domain-warped vortex ribbons
      const w1 = tileableNoise(u, v, 4);
      const w2 = tileableNoise(u + 0.37, v + 0.61, 4);
      const su = u + (w1 - 0.5) * 0.28;
      const sv = v + (w2 - 0.5) * 0.28;

      const f1 = tileableNoise(su, sv, 6);
      const f2 = tileableNoise(su * 2 + 0.19, sv * 2 + 0.73, 6);
      const swirlBand = Math.sin((su * 3 + sv * 2 + f1 * 1.8) * Math.PI * 2) * 0.5 + 0.5;
      const filament = Math.pow(swirlBand * 0.68 + f2 * 0.32, 1.85);
      const brightWisp = Math.pow(Math.max(0, Math.sin((sv * 4 - su * 2 + f2 * 1.5) * Math.PI * 2)), 3.2);

      // Deep sapphire -> vibrant sky cyan -> icy white nebula curls
      const r = Math.min(255, Math.floor(14 + filament * 64 + brightWisp * 175));
      const g = Math.min(255, Math.floor(60 + filament * 145 + brightWisp * 175));
      const b = Math.min(255, Math.floor(126 + filament * 124 + brightWisp * 125));

      const idx = (y * size + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Sprinkle crisp tiny stardust / celestial specks inside the vortex
  for (let i = 0; i < 165; i++) {
    const sx = hash2(i, 2.7) * size;
    const sy = hash2(i, 8.3) * size;
    const rad = 0.65 + Math.pow(hash2(i, 4.9), 2.4) * 1.9;
    const alpha = 0.45 + hash2(i, 11.4) * 0.55;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 2.2);
    g.addColorStop(0, `rgba(240, 252, 255, ${alpha})`);
    g.addColorStop(0.45, `rgba(120, 224, 255, ${alpha * 0.65})`);
    g.addColorStop(1, 'rgba(60, 190, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an additive radial cyan-blue glow halo with soft irregular ethereal light rays
 * radiating outward around the orb (matching the attached reference image).
 */
function createEtherealHaloRaysTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Soft wide cyan-blue atmospheric bloom
  const baseGlow = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.48);
  baseGlow.addColorStop(0.0, 'rgba(185, 244, 255, 0.88)');
  baseGlow.addColorStop(0.24, 'rgba(62, 194, 242, 0.62)');
  baseGlow.addColorStop(0.52, 'rgba(30, 148, 212, 0.28)');
  baseGlow.addColorStop(0.8, 'rgba(16, 108, 178, 0.08)');
  baseGlow.addColorStop(1.0, 'rgba(8, 70, 130, 0.0)');
  ctx.fillStyle = baseGlow;
  ctx.fillRect(0, 0, size, size);

  // Soft irregular ethereal rays fanning out
  const rayCount = 16;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + (hash2(i, 3.1) - 0.5) * 0.24;
    const len = size * (0.31 + hash2(i, 7.6) * 0.17);
    const halfWidth = 0.08 + hash2(i, 5.2) * 0.11;
    const alpha = 0.22 + hash2(i, 9.8) * 0.24;

    ctx.save();
    ctx.rotate(angle);
    const rg = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, len);
    rg.addColorStop(0.0, `rgba(170, 240, 255, ${alpha})`);
    rg.addColorStop(0.42, `rgba(56, 192, 244, ${alpha * 0.68})`);
    rg.addColorStop(1.0, 'rgba(22, 130, 200, 0.0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-halfWidth) * len, Math.sin(-halfWidth) * len);
    ctx.lineTo(Math.cos(halfWidth) * len, Math.sin(halfWidth) * len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a delicate wispy translucent cyan-blue mist puff texture for the sinuous flight tail
 * and soft dissipation cloud on impact.
 */
function createMistWispTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  const cx = size * 0.5;
  const cy = size * 0.5;

  // Overlapping offset soft blobs for an organic swirling mist plume (not a plain dot)
  const blobs: Array<[number, number, number, number]> = [
    [0, 0, 0.42, 0.48],
    [-0.14, -0.06, 0.28, 0.36],
    [0.15, 0.08, 0.26, 0.34],
    [0.06, -0.14, 0.24, 0.28],
    [-0.08, 0.14, 0.22, 0.26],
  ];
  for (const [ox, oy, rad, alpha] of blobs) {
    const bx = cx + ox * size;
    const by = cy + oy * size;
    const br = rad * size;
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    g.addColorStop(0.0, `rgba(176, 240, 255, ${alpha})`);
    g.addColorStop(0.38, `rgba(46, 186, 238, ${alpha * 0.72})`);
    g.addColorStop(0.75, `rgba(18, 128, 198, ${alpha * 0.26})`);
    g.addColorStop(1.0, 'rgba(10, 88, 156, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle curved internal wisp streak
  ctx.strokeStyle = 'rgba(205, 246, 255, 0.26)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.62);
  ctx.bezierCurveTo(size * 0.4, size * 0.32, size * 0.62, size * 0.66, size * 0.78, size * 0.38);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp twinkling ice-blue / white starlight speck sprite for stardust particles.
 */
function createStardustTexture(): THREE.CanvasTexture {
  const size = 64;
  const [canvas, ctx] = makeCanvas(size);
  const c = size * 0.5;

  const glow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.9);
  glow.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  glow.addColorStop(0.22, 'rgba(190, 244, 255, 0.88)');
  glow.addColorStop(0.55, 'rgba(56, 196, 248, 0.32)');
  glow.addColorStop(1.0, 'rgba(20, 140, 220, 0.0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Subtle 4-point celestial glint
  ctx.save();
  ctx.translate(c, c);
  ctx.fillStyle = 'rgba(240, 253, 255, 0.75)';
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, c * 0.72, c * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a thin crisp luminous circular ring texture for the orb's faint outer aura ring
 * and the rapidly expanding impact shockwave ring.
 */
function createArcaneRingTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size);
  const c = size * 0.5;
  const r = size * 0.42;

  // Soft outer halo along the circle circumference
  ctx.strokeStyle = 'rgba(72, 206, 250, 0.48)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.stroke();

  // Thin sharp luminous icy-white inner filament
  ctx.strokeStyle = 'rgba(220, 250, 255, 0.92)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Manages shared procedural textures, geometries, shaders, active arcane orbs,
 * pooled sinuous mist & stardust trails, staff-tip charge condensation,
 * and impact dissipation bursts for the Mage's default arcane spell.
 * Zero dynamic PointLights; 100% pooled & reusable for rock-solid 60 FPS.
 */
export class ArcaneOrbVfxSystem {
  private vortexTex: THREE.CanvasTexture;
  private haloRaysTex: THREE.CanvasTexture;
  private mistTex: THREE.CanvasTexture;
  private stardustTex: THREE.CanvasTexture;
  private ringTex: THREE.CanvasTexture;

  private coreGeo: THREE.SphereGeometry;
  private shellGeo: THREE.SphereGeometry;
  private coreMat: THREE.ShaderMaterial;
  private shellMat: THREE.ShaderMaterial;

  private mistPool: MistParticle[] = [];
  private stardustPool: StardustParticle[] = [];
  private impactPool: ImpactBurstSlot[] = [];
  private chargeVisuals = new Map<'p1' | 'p2', ChargeVisual>();
  private elapsed = 0;

  constructor(private scene: THREE.Scene) {
    this.vortexTex = createVortexNebulaTexture();
    this.haloRaysTex = createEtherealHaloRaysTexture();
    this.mistTex = createMistWispTexture();
    this.stardustTex = createStardustTexture();
    this.ringTex = createArcaneRingTexture();

    this.coreGeo = new THREE.SphereGeometry(0.27, 22, 18);
    this.shellGeo = new THREE.SphereGeometry(0.325, 22, 18);

    // Rich deep-sapphire swirling vortex core (NormalBlending so it stays vivid in daylight Plains/Desert AND dark Swamp Cave)
    this.coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uVortexMap: { value: this.vortexTex },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uVortexMap;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec2 uvA = vUv * vec2(1.15, 1.0) + vec2(uTime * 0.24, sin(uTime * 1.1) * 0.04);
          vec2 uvB = vUv * vec2(1.55, 1.35) + vec2(-uTime * 0.16, uTime * 0.11);
          vec3 nA = texture2D(uVortexMap, uvA).rgb;
          vec3 nB = texture2D(uVortexMap, uvB).rgb;

          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float innerGlow = pow(ndotv, 0.75);
          float rimLift = pow(1.0 - ndotv, 2.2);

          vec3 sapphire = vec3(0.04, 0.21, 0.44);
          vec3 nebula = mix(nA, nB, 0.48);
          vec3 col = mix(sapphire, nebula * 1.18, 0.82);
          // Subtle inner swirl sheen + luminous ice-blue transition at edge
          col += vec3(0.24, 0.78, 1.0) * (rimLift * 0.62 + pow(max(nebula.b - 0.55, 0.0), 1.6) * 0.55 * innerGlow);
          gl_FragColor = vec4(col, 0.96);
        }
      `,
      transparent: true,
      depthWrite: true,
    });

    // Translucent outer energy bubble with sharp glowing ice-blue/white Fresnel edge
    this.shellMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewPos);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float rimSoft = pow(1.0 - ndotv, 2.1);
          float rimCrisp = pow(1.0 - ndotv, 5.2);
          float shimmer = 0.88 + 0.12 * sin(uTime * 8.0 + N.y * 9.0 + N.x * 7.0);

          vec3 skyBlue = vec3(0.14, 0.66, 0.96);
          vec3 iceCyan = vec3(0.60, 0.95, 1.0);
          vec3 whiteRim = vec3(0.95, 0.99, 1.0);

          vec3 col = mix(skyBlue, iceCyan, rimSoft) * rimSoft * 0.95 + whiteRim * rimCrisp * 1.15;
          float alpha = clamp((rimSoft * 0.58 + rimCrisp * 0.95) * shimmer, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    // Pre-allocate mist trail pool
    for (let i = 0; i < MAX_TRAIL_MIST; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.mistTex,
        color: 0x4dd6ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 11;
      this.scene.add(sprite);
      this.mistPool.push({
        active: false,
        sprite,
        mat,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        life: 0.35,
        startScale: 0.4,
        endScale: 0.08,
        rot: 0,
        rotSpeed: 0,
        baseOpacity: 0.5,
      });
    }

    // Pre-allocate stardust sparkle pool
    for (let i = 0; i < MAX_STARDUST; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.stardustTex,
        color: 0xdff8ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 13;
      this.scene.add(sprite);
      this.stardustPool.push({
        active: false,
        sprite,
        mat,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        life: 0.3,
        baseScale: 0.16,
        twinklePhase: 0,
      });
    }

    // Pre-allocate impact shockwave burst pool
    for (let i = 0; i < MAX_IMPACT_BURSTS; i++) {
      const ringMat = new THREE.SpriteMaterial({
        map: this.ringTex,
        color: 0x9befff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringSprite = new THREE.Sprite(ringMat);
      ringSprite.visible = false;
      ringSprite.renderOrder = 14;
      this.scene.add(ringSprite);

      const flashMat = new THREE.SpriteMaterial({
        map: this.haloRaysTex,
        color: 0x7de3ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const flashSprite = new THREE.Sprite(flashMat);
      flashSprite.visible = false;
      flashSprite.renderOrder = 13;
      this.scene.add(flashSprite);

      this.impactPool.push({
        active: false,
        age: 0,
        life: IMPACT_DURATION,
        x: 0,
        y: 0,
        z: 0,
        ringSprite,
        ringMat,
        flashSprite,
        flashMat,
      });
    }

    // Pre-allocate staff-tip charge visuals for both P1 and J2 AI
    for (const id of ['p1', 'p2'] as const) {
      const group = new THREE.Group();
      group.visible = false;

      const coreMesh = new THREE.Mesh(this.coreGeo, this.coreMat);
      coreMesh.renderOrder = 12;
      group.add(coreMesh);

      const shellMesh = new THREE.Mesh(this.shellGeo, this.shellMat);
      shellMesh.renderOrder = 13;
      group.add(shellMesh);

      const haloMat = new THREE.SpriteMaterial({
        map: this.haloRaysTex,
        color: 0x62d9ff,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloSprite = new THREE.Sprite(haloMat);
      haloSprite.scale.setScalar(1.25);
      haloSprite.renderOrder = 11;
      group.add(haloSprite);

      const ringMat = new THREE.SpriteMaterial({
        map: this.ringTex,
        color: 0xb6f3ff,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringSprite = new THREE.Sprite(ringMat);
      ringSprite.scale.setScalar(0.95);
      ringSprite.renderOrder = 14;
      group.add(ringSprite);

      this.scene.add(group);
      this.chargeVisuals.set(id, {
        group,
        coreMesh,
        shellMesh,
        haloSprite,
        haloMat,
        ringSprite,
        ringMat,
        sparkTimer: 0,
        activeThisFrame: false,
      });
    }
  }

  /**
   * Lazily creates a lightweight reusable Arcane Orb Group for a projectile pool slot.
   * Shares core/shell geometries, shaders, and textures across all orbs.
   */
  public createOrbHandle(): ArcaneOrbHandle {
    const group = new THREE.Group();
    group.visible = false;

    const coreMesh = new THREE.Mesh(this.coreGeo, this.coreMat);
    coreMesh.renderOrder = 12;
    group.add(coreMesh);

    const shellMesh = new THREE.Mesh(this.shellGeo, this.shellMat);
    shellMesh.renderOrder = 13;
    group.add(shellMesh);

    const haloMat = new THREE.SpriteMaterial({
      map: this.haloRaysTex,
      color: 0x64dcff,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.scale.setScalar(1.48);
    haloSprite.renderOrder = 11;
    group.add(haloSprite);

    const outerRingMat = new THREE.SpriteMaterial({
      map: this.ringTex,
      color: 0xaef1ff,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerRingSprite = new THREE.Sprite(outerRingMat);
    outerRingSprite.scale.setScalar(0.92);
    outerRingSprite.renderOrder = 14;
    group.add(outerRingSprite);

    this.scene.add(group);
    return {
      group,
      coreMesh,
      shellMesh,
      haloSprite,
      outerRingSprite,
      haloMat,
      outerRingMat,
      spinOffset: Math.random() * Math.PI * 2,
      trailMistTimer: 0,
      stardustTimer: 0,
      prevX: 0,
      prevY: 0,
      prevZ: 0,
      hasPrev: false,
    };
  }

  public activateOrb(handle: ArcaneOrbHandle, x: number, y: number, z: number): void {
    handle.group.position.set(x, y, z);
    handle.group.scale.setScalar(1);
    handle.group.visible = true;
    handle.trailMistTimer = 0;
    handle.stardustTimer = 0;
    handle.prevX = x;
    handle.prevY = y;
    handle.prevZ = z;
    handle.hasPrev = true;
    handle.spinOffset = Math.random() * Math.PI * 2;
    // Initial crisp puff right out of the staff tip
    this.spawnMist(x, y, z, 0, 0.25, 0, 0.56, 0.16, 0.26, 0.62);
  }

  public deactivateOrb(handle: ArcaneOrbHandle): void {
    handle.group.visible = false;
    handle.hasPrev = false;
  }

  /**
   * Updates an in-flight orb's dual-axis swirling rotation, pulsing ray halo,
   * sinuous mist trail, and twinkling stardust specks.
   */
  public stepOrb(
    handle: ArcaneOrbHandle,
    x: number,
    y: number,
    z: number,
    vx: number,
    vz: number,
    dt: number
  ): void {
    handle.group.position.set(x, y, z);

    // Dual-axis continuous vortex spin
    handle.coreMesh.rotation.y += dt * 4.6;
    handle.coreMesh.rotation.x += dt * 2.9;
    handle.shellMesh.rotation.y -= dt * 1.4;

    // Gentle ethereal halo & ray pulse
    const pulse = 1 + Math.sin(this.elapsed * 12 + handle.spinOffset) * 0.085;
    handle.haloSprite.scale.setScalar(1.48 * pulse);
    handle.haloMat.rotation += dt * 0.65;
    handle.haloMat.opacity = 0.78 + Math.sin(this.elapsed * 9 + handle.spinOffset) * 0.12;
    handle.outerRingSprite.scale.setScalar(0.92 + Math.sin(this.elapsed * 10 + handle.spinOffset) * 0.045);

    const speed = Math.hypot(vx, vz) || 1;
    const dirX = vx / speed;
    const dirZ = vz / speed;
    // Perpendicular vector for subtle sinuous wave drift along trail
    const perpX = -dirZ;
    const perpZ = dirX;

    // Sinuous mist ribbon trail (interpolated slightly backward between prev & current pos for continuity)
    handle.trailMistTimer += dt;
    if (handle.trailMistTimer >= 0.022) {
      handle.trailMistTimer = 0;
      const sway = Math.sin(this.elapsed * 18 + handle.spinOffset) * 0.1;
      const spawnX = handle.hasPrev ? (x + handle.prevX) * 0.5 : x;
      const spawnY = handle.hasPrev ? (y + handle.prevY) * 0.5 : y;
      const spawnZ = handle.hasPrev ? (z + handle.prevZ) * 0.5 : z;

      this.spawnMist(
        spawnX - dirX * 0.16 + perpX * sway,
        spawnY + (Math.random() - 0.5) * 0.08,
        spawnZ - dirZ * 0.16 + perpZ * sway,
        -dirX * 1.25 + perpX * sway * 4.5,
        (Math.random() - 0.35) * 0.4,
        -dirZ * 1.25 + perpZ * sway * 4.5,
        0.64 + Math.random() * 0.14,
        0.08,
        0.34 + Math.random() * 0.08,
        0.54
      );
    }

    // Sparkling white-cyan stardust specks peeling off into the wake
    handle.stardustTimer += dt;
    if (handle.stardustTimer >= 0.028) {
      handle.stardustTimer = 0;
      const rAngle = Math.random() * Math.PI * 2;
      const rDist = 0.14 + Math.random() * 0.24;
      this.spawnStardust(
        x - dirX * 0.1 + Math.cos(rAngle) * rDist * 0.8,
        y + (Math.random() - 0.5) * 0.34,
        z - dirZ * 0.1 + Math.sin(rAngle) * rDist * 0.8,
        -dirX * (1.0 + Math.random() * 1.8) + (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.4) * 1.1,
        -dirZ * (1.0 + Math.random() * 1.8) + (Math.random() - 0.5) * 1.4,
        0.13 + Math.random() * 0.12,
        0.28 + Math.random() * 0.22
      );
    }

    handle.prevX = x;
    handle.prevY = y;
    handle.prevZ = z;
    handle.hasPrev = true;
  }

  /**
   * Condenses shimmering ice-blue arcane energy right at the Mage's raised/spinning staff tip
   * prior to projectile launch. Works independently for both P1 and J2 AI.
   */
  public updateStaffCharge(
    actorId: 'p1' | 'p2',
    x: number,
    y: number,
    z: number,
    progress01: number,
    dt: number
  ): void {
    const vis = this.chargeVisuals.get(actorId);
    if (!vis) return;
    vis.activeThisFrame = true;
    vis.group.visible = true;
    vis.group.position.set(x, y, z);

    const p = THREE.MathUtils.clamp(progress01, 0, 1);
    const ease = 1 - Math.pow(1 - p, 2);
    const pulse = 1 + Math.sin(this.elapsed * 26) * 0.08 * p;
    const scale = (0.18 + ease * 0.68) * pulse;

    vis.coreMesh.scale.setScalar(scale);
    vis.shellMesh.scale.setScalar(scale * 1.04);
    vis.coreMesh.rotation.y += dt * (4 + p * 8);
    vis.coreMesh.rotation.x += dt * (2.4 + p * 5);

    vis.haloSprite.scale.setScalar((0.55 + ease * 1.05) * pulse);
    vis.haloMat.opacity = 0.35 + ease * 0.58;
    vis.haloMat.rotation += dt * (1.8 + p * 2.5);

    // Contracting arcane ring pulls inward toward staff tip as spell finishes condensing
    vis.ringSprite.scale.setScalar(Math.max(0.32, 1.38 - ease * 0.85));
    vis.ringMat.opacity = 0.25 + Math.sin(p * Math.PI) * 0.58;

    vis.sparkTimer += dt;
    if (vis.sparkTimer >= 0.045) {
      vis.sparkTimer = 0;
      const a = Math.random() * Math.PI * 2;
      const dist = 0.48 - ease * 0.24;
      const sx = x + Math.cos(a) * dist;
      const sy = y + (Math.random() - 0.5) * 0.35;
      const sz = z + Math.sin(a) * dist;
      // Gently pull sparks inward toward tip
      this.spawnStardust(
        sx,
        sy,
        sz,
        (x - sx) * 4.2,
        (y - sy) * 4.2,
        (z - sz) * 4.2,
        0.13 + p * 0.06,
        0.18
      );
    }
  }

  public hideStaffCharge(actorId: 'p1' | 'p2'): void {
    const vis = this.chargeVisuals.get(actorId);
    if (!vis) return;
    vis.group.visible = false;
    vis.activeThisFrame = false;
  }

  /**
   * Triggers a clean, crisp dissipation burst (~0.36s): expanding luminous ring,
   * soft cyan-blue mist puff cloud, and twinkling starlight sparks.
   */
  public spawnImpact(x: number, y: number, z: number): void {
    const slot = this.impactPool.find((b) => !b.active) ?? this.impactPool[0];
    slot.active = true;
    slot.age = 0;
    slot.life = IMPACT_DURATION;
    slot.x = x;
    slot.y = y;
    slot.z = z;

    slot.ringSprite.position.set(x, y, z);
    slot.ringSprite.scale.setScalar(0.32);
    slot.ringMat.opacity = 0.95;
    slot.ringSprite.visible = true;

    slot.flashSprite.position.set(x, y, z);
    slot.flashSprite.scale.setScalar(0.9);
    slot.flashMat.opacity = 0.92;
    slot.flashMat.rotation = Math.random() * Math.PI * 2;
    slot.flashSprite.visible = true;

    // Soft cyan-blue mist burst cloud
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 1.6 + Math.random() * 2.1;
      this.spawnMist(
        x + Math.cos(a) * 0.14,
        y + (Math.random() - 0.5) * 0.18,
        z + Math.sin(a) * 0.14,
        Math.cos(a) * spd,
        0.2 + (Math.random() - 0.3) * 1.4,
        Math.sin(a) * spd,
        0.48 + Math.random() * 0.16,
        0.92,
        0.3 + Math.random() * 0.08,
        0.58
      );
    }

    // Crisp outward twinkling stardust sparks
    for (let i = 0; i < 11; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.8 + Math.random() * 3.8;
      this.spawnStardust(
        x,
        y,
        z,
        Math.cos(a) * spd,
        (Math.random() - 0.25) * 3.2,
        Math.sin(a) * spd,
        0.16 + Math.random() * 0.12,
        0.26 + Math.random() * 0.12
      );
    }
  }

  private spawnMist(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    startScale: number,
    endScale: number,
    life: number,
    baseOpacity: number
  ): void {
    const slot = this.mistPool.find((m) => !m.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.age = 0;
    slot.life = life;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.rot = Math.random() * Math.PI * 2;
    slot.rotSpeed = (Math.random() - 0.5) * 3.4;
    slot.baseOpacity = baseOpacity;
    slot.sprite.position.set(x, y, z);
    slot.sprite.scale.setScalar(startScale);
    slot.mat.rotation = slot.rot;
    slot.mat.opacity = baseOpacity;
    slot.sprite.visible = true;
  }

  private spawnStardust(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    baseScale: number,
    life: number
  ): void {
    const slot = this.stardustPool.find((s) => !s.active);
    if (!slot) return;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.age = 0;
    slot.life = life;
    slot.baseScale = baseScale;
    slot.twinklePhase = Math.random() * Math.PI * 2;
    slot.sprite.position.set(x, y, z);
    slot.sprite.scale.setScalar(baseScale);
    slot.mat.opacity = 1;
    slot.sprite.visible = true;
  }

  public update(dt: number): void {
    this.elapsed += dt;
    this.coreMat.uniforms.uTime.value = this.elapsed;
    this.shellMat.uniforms.uTime.value = this.elapsed;

    // Auto-hide staff charge visuals if actor stopped casting or cancelled
    this.chargeVisuals.forEach((vis) => {
      if (!vis.activeThisFrame && vis.group.visible) {
        vis.group.visible = false;
      }
      vis.activeThisFrame = false;
    });

    // Update sinuous mist trail puffs
    for (let i = 0; i < this.mistPool.length; i++) {
      const m = this.mistPool[i];
      if (!m.active) continue;
      m.age += dt;
      if (m.age >= m.life) {
        m.active = false;
        m.sprite.visible = false;
        continue;
      }
      const t = m.age / m.life;
      const drag = Math.exp(-3.4 * dt);
      m.vx *= drag;
      m.vy *= drag;
      m.vz *= drag;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.z += m.vz * dt;
      m.rot += m.rotSpeed * dt;
      m.sprite.position.set(m.x, m.y, m.z);
      m.sprite.scale.setScalar(m.startScale + (m.endScale - m.startScale) * t);
      m.mat.rotation = m.rot;
      // Smooth quick fade-in then graceful evaporation
      const fade = t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.45);
      m.mat.opacity = m.baseOpacity * fade;
    }

    // Update twinkling stardust specks
    for (let i = 0; i < this.stardustPool.length; i++) {
      const s = this.stardustPool[i];
      if (!s.active) continue;
      s.age += dt;
      if (s.age >= s.life) {
        s.active = false;
        s.sprite.visible = false;
        continue;
      }
      const t = s.age / s.life;
      const drag = Math.exp(-4.2 * dt);
      s.vx *= drag;
      s.vy *= drag;
      s.vz *= drag;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 32 + s.twinklePhase);
      s.sprite.position.set(s.x, s.y, s.z);
      s.sprite.scale.setScalar(s.baseScale * (1 - t * 0.65) * twinkle);
      s.mat.opacity = Math.pow(1 - t, 1.25) * twinkle;
    }

    // Update impact shockwave bursts
    for (let i = 0; i < this.impactPool.length; i++) {
      const b = this.impactPool[i];
      if (!b.active) continue;
      b.age += dt;
      if (b.age >= b.life) {
        b.active = false;
        b.ringSprite.visible = false;
        b.flashSprite.visible = false;
        continue;
      }
      const t = b.age / b.life;
      const easeOut = 1 - Math.pow(1 - t, 2.5);
      b.ringSprite.scale.setScalar(0.32 + easeOut * 1.95);
      b.ringMat.opacity = Math.pow(1 - t, 1.45) * 0.92;

      b.flashSprite.scale.setScalar(0.95 + easeOut * 1.15);
      b.flashMat.opacity = Math.pow(1 - t, 2.1) * 0.88;
      b.flashMat.rotation += dt * 1.6;
    }
  }

  public disposeOrbHandle(handle: ArcaneOrbHandle): void {
    handle.haloMat.dispose();
    handle.outerRingMat.dispose();
    this.scene.remove(handle.group);
  }

  public dispose(): void {
    this.chargeVisuals.forEach((vis) => {
      vis.haloMat.dispose();
      vis.ringMat.dispose();
      this.scene.remove(vis.group);
    });
    this.chargeVisuals.clear();

    for (const m of this.mistPool) {
      m.mat.dispose();
      this.scene.remove(m.sprite);
    }
    for (const s of this.stardustPool) {
      s.mat.dispose();
      this.scene.remove(s.sprite);
    }
    for (const b of this.impactPool) {
      b.ringMat.dispose();
      b.flashMat.dispose();
      this.scene.remove(b.ringSprite);
      this.scene.remove(b.flashSprite);
    }

    this.coreGeo.dispose();
    this.shellGeo.dispose();
    this.coreMat.dispose();
    this.shellMat.dispose();
    this.vortexTex.dispose();
    this.haloRaysTex.dispose();
    this.mistTex.dispose();
    this.stardustTex.dispose();
    this.ringTex.dispose();
  }
}
