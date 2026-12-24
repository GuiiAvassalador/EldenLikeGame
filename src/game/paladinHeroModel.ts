import * as THREE from 'three';
import type { RigHandles } from './models';

/**
 * Global cached procedural textures for the heroic Paladin model.
 * Kept lightweight (128x128 / 256x256) and reused across all instances
 * (Player 1, Bot Partner J2, Test Area, Inventory 3D preview & Menu).
 * ZERO dynamic PointLights.
 */
const paladinTextureCache = new Map<string, THREE.CanvasTexture>();

interface PaladinTextures {
  steelColor: THREE.CanvasTexture;
  steelBump: THREE.CanvasTexture;
  steelRough: THREE.CanvasTexture;
  goldColor: THREE.CanvasTexture;
  chainmailColor: THREE.CanvasTexture;
  chainmailBump: THREE.CanvasTexture;
  capeBlueColor: THREE.CanvasTexture;
  capeBlueBump: THREE.CanvasTexture;
  tabardBrownColor: THREE.CanvasTexture;
  leatherColor: THREE.CanvasTexture;
  faceColor: THREE.CanvasTexture;
  hairColor: THREE.CanvasTexture;
  hairBump: THREE.CanvasTexture;
}

function getOrCacheTex(key: string, build: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const existing = paladinTextureCache.get(key);
  if (existing) return existing;
  const created = build();
  created.userData.__cachedKey = `paladin:${key}`;
  paladinTextureCache.set(key, created);
  return created;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')!];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  wrap: THREE.Wrapping = THREE.RepeatWrapping
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getPaladinTextures(): PaladinTextures {
  const steelColor = getOrCacheTex('steelColor', () => {
    const size = 256;
    const [c, ctx] = makeCanvas(size);
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#cfd6df');
    g.addColorStop(0.45, '#a8b2be');
    g.addColorStop(1, '#7e8896');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Subtle brushed steel grain & light battle wear
    for (let i = 0; i < 260; i++) {
      const x = hash2(i, 1.3) * size;
      const y = hash2(i, 4.9) * size;
      const r = 3 + hash2(i, 9.2) * 14;
      ctx.fillStyle = hash2(i, 12.1) > 0.5 ? 'rgba(245,249,255,0.08)' : 'rgba(32,38,48,0.08)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 55; i++) {
      const x = hash2(i + 300, 2.7) * size;
      const y = hash2(i + 300, 6.1) * size;
      const len = 10 + hash2(i + 300, 3.3) * 28;
      const ang = -0.6 + hash2(i + 300, 8.8) * 1.2;
      ctx.strokeStyle = 'rgba(235,242,250,0.20)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    // Delicate antique gold filigree framing around plate edges
    ctx.strokeStyle = 'rgba(204,166,78,0.52)';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, size - 12, size - 12);
    ctx.strokeStyle = 'rgba(24,29,36,0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);
    return finalizeTex(c, true, 1, 1);
  });

  const steelBump = getOrCacheTex('steelBump', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      const x = hash2(i, 2.1) * size;
      const y = hash2(i, 5.7) * size;
      const r = 2 + hash2(i, 7.3) * 8;
      ctx.fillStyle = hash2(i, 10.2) > 0.5 ? 'rgba(170,170,170,0.12)' : 'rgba(90,90,90,0.12)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    return finalizeTex(c, false, 1, 1);
  });

  const steelRough = getOrCacheTex('steelRough', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#4c4c4c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 120; i++) {
      const x = hash2(i + 80, 1.9) * size;
      const y = hash2(i + 80, 6.4) * size;
      const r = 3 + hash2(i + 80, 4.2) * 10;
      ctx.fillStyle = hash2(i + 80, 9.1) > 0.5 ? 'rgba(110,110,110,0.16)' : 'rgba(42,42,42,0.18)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTex(c, false, 1, 1);
  });

  const goldColor = getOrCacheTex('goldColor', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, '#ebd07e');
    g.addColorStop(0.5, '#c99f3f');
    g.addColorStop(1, '#9c7524');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) {
      const x = hash2(i + 15, 3.1) * size;
      const y = hash2(i + 15, 7.8) * size;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,244,195,0.22)' : 'rgba(72,48,10,0.20)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 4 + hash2(i, 5.5) * 9, 0, Math.PI * 1.15);
      ctx.stroke();
    }
    return finalizeTex(c, true, 1, 1);
  });

  const chainmailColor = getOrCacheTex('chainmailColor', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#121519';
    ctx.fillRect(0, 0, size, size);
    const stepX = 10;
    const stepY = 8;
    for (let row = -1; row <= size / stepY + 1; row++) {
      const off = row % 2 === 0 ? 0 : stepX * 0.5;
      for (let col = -1; col <= size / stepX + 1; col++) {
        const cx = col * stepX + off;
        const cy = row * stepY;
        const t = Math.floor(48 + hash2(col + row * 17, 2.3) * 28);
        ctx.strokeStyle = `rgb(${t - 10},${t - 8},${t - 5})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgb(${t + 36},${t + 40},${t + 46})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(cx, cy - 0.5, 3.3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
    return finalizeTex(c, true, 2.2, 2.2);
  });

  const chainmailBump = getOrCacheTex('chainmailBump', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, size, size);
    const stepX = 10;
    const stepY = 8;
    for (let row = -1; row <= size / stepY + 1; row++) {
      const off = row % 2 === 0 ? 0 : stepX * 0.5;
      for (let col = -1; col <= size / stepX + 1; col++) {
        ctx.strokeStyle = '#d2d2d2';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(col * stepX + off, row * stepY, 3.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return finalizeTex(c, false, 2.2, 2.2);
  });

  const capeBlueColor = getOrCacheTex('capeBlueColor', () => {
    const size = 256;
    const [c, ctx] = makeCanvas(size);
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#1e4294');
    g.addColorStop(0.55, '#193578');
    g.addColorStop(0.84, '#132757');
    g.addColorStop(1, '#0c1836');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Soft vertical drape shadow folds
    for (let i = 0; i < 9; i++) {
      const fx = (i / 8) * size;
      const fg = ctx.createLinearGradient(fx - 18, 0, fx + 18, 0);
      fg.addColorStop(0, 'rgba(6,12,28,0)');
      fg.addColorStop(0.5, i % 2 === 0 ? 'rgba(64,108,205,0.18)' : 'rgba(6,12,28,0.28)');
      fg.addColorStop(1, 'rgba(6,12,28,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(fx - 20, 0, 40, size);
    }
    // Fine woven wool cross-texture
    for (let y = 0; y < size; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(90,130,220,0.045)' : 'rgba(4,8,22,0.065)';
      ctx.fillRect(0, y, size, 1.2);
    }
    // Subtle mud/ash battle weathering near the tattered hem
    for (let i = 0; i < 42; i++) {
      const x = hash2(i + 40, 1.1) * size;
      const y = size * 0.72 + hash2(i + 40, 5.2) * size * 0.28;
      const r = 6 + hash2(i + 40, 8.7) * 18;
      ctx.fillStyle = 'rgba(22,20,18,0.20)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTex(c, true, 1, 1, THREE.ClampToEdgeWrapping);
  });

  const capeBlueBump = getOrCacheTex('capeBlueBump', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(180,180,180,0.2)' : 'rgba(80,80,80,0.2)';
      ctx.fillRect(0, y, size, 1);
    }
    return finalizeTex(c, false, 1.6, 2.0);
  });

  const tabardBrownColor = getOrCacheTex('tabardBrownColor', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#725138');
    g.addColorStop(0.55, '#593c28');
    g.addColorStop(0.85, '#3d281b');
    g.addColorStop(1, '#26180f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 65; i++) {
      const x = hash2(i + 90, 2.2) * size;
      const w = 1 + hash2(i + 90, 5.1) * 4;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(155,118,86,0.12)' : 'rgba(20,12,8,0.18)';
      ctx.fillRect(x, 0, w, size);
    }
    for (let i = 0; i < 24; i++) {
      const x = hash2(i + 150, 3.1) * size;
      const y = size * 0.65 + hash2(i + 150, 6.4) * size * 0.35;
      ctx.fillStyle = 'rgba(18,12,8,0.26)';
      ctx.beginPath();
      ctx.arc(x, y, 4 + hash2(i, 9.2) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTex(c, true, 1, 1, THREE.ClampToEdgeWrapping);
  });

  const leatherColor = getOrCacheTex('leatherColor', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#4f321e';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 110; i++) {
      const x = hash2(i + 700, 1.4) * size;
      const y = hash2(i + 700, 4.9) * size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(118,78,48,0.18)' : 'rgba(24,14,8,0.22)';
      ctx.fillRect(x, y, 4 + hash2(i, 3.1) * 12, 1.5 + hash2(i, 7.2) * 3);
    }
    return finalizeTex(c, true, 1, 1);
  });

  // Painterly, clean dark-brown male face CanvasTexture (NO pixel art!)
  // Mapped onto a dedicated front face UV patch facing +Z.
  const faceColor = getOrCacheTex('faceColor', () => {
    const size = 256;
    const [c, ctx] = makeCanvas(size);

    // Rich natural dark skin tone base gradient
    const base = ctx.createRadialGradient(128, 122, 18, 128, 134, 145);
    base.addColorStop(0.0, '#72462d'); // warm lit forehead/cheek center
    base.addColorStop(0.55, '#5b3622'); // natural rich brown skin
    base.addColorStop(1.0, '#3c2214'); // soft perimeter contour
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // Subtle sculpted brow / cheekbone warm highlights
    const foreheadHL = ctx.createRadialGradient(128, 76, 6, 128, 76, 56);
    foreheadHL.addColorStop(0, 'rgba(156,102,68,0.34)');
    foreheadHL.addColorStop(1, 'rgba(156,102,68,0)');
    ctx.fillStyle = foreheadHL;
    ctx.fillRect(40, 20, 176, 100);

    for (const cx of [86, 170]) {
      const cheekHL = ctx.createRadialGradient(cx, 148, 4, cx, 148, 34);
      cheekHL.addColorStop(0, 'rgba(152,98,66,0.28)');
      cheekHL.addColorStop(1, 'rgba(152,98,66,0)');
      ctx.fillStyle = cheekHL;
      ctx.fillRect(cx - 38, 114, 76, 70);
    }

    // Soft jawline / under-cheek shadow contour
    const jawShade = ctx.createLinearGradient(0, 178, 0, 256);
    jawShade.addColorStop(0, 'rgba(30,15,8,0)');
    jawShade.addColorStop(1, 'rgba(24,12,6,0.42)');
    ctx.fillStyle = jawShade;
    ctx.fillRect(0, 178, size, 78);

    // Subtle nose bridge & nostril shading
    const noseHL = ctx.createLinearGradient(120, 110, 136, 110);
    noseHL.addColorStop(0, 'rgba(42,22,12,0.18)');
    noseHL.addColorStop(0.5, 'rgba(168,112,78,0.32)');
    noseHL.addColorStop(1, 'rgba(42,22,12,0.18)');
    ctx.fillStyle = noseHL;
    ctx.fillRect(118, 108, 20, 48);

    ctx.fillStyle = 'rgba(30,14,8,0.52)';
    ctx.beginPath();
    ctx.ellipse(119, 158, 6.5, 3.8, -0.2, 0, Math.PI * 2);
    ctx.ellipse(137, 158, 6.5, 3.8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Strong dark eyebrows (determined heroic expression)
    ctx.strokeStyle = '#18110d';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(76, 104);
    ctx.quadraticCurveTo(96, 94, 112, 102);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(180, 104);
    ctx.quadraticCurveTo(160, 94, 144, 102);
    ctx.stroke();

    // Soft eye socket contour shadows
    for (const ex of [95, 161]) {
      const sock = ctx.createRadialGradient(ex, 119, 4, ex, 119, 24);
      sock.addColorStop(0, 'rgba(28,14,8,0.44)');
      sock.addColorStop(1, 'rgba(28,14,8,0)');
      ctx.fillStyle = sock;
      ctx.fillRect(ex - 26, 98, 52, 42);
    }

    // Crisp dark eyes (smooth sclera, dark brown iris, tiny specular highlight)
    for (const ex of [95, 161]) {
      // Eye almond shape
      ctx.fillStyle = '#efe7dc';
      ctx.beginPath();
      ctx.moveTo(ex - 15, 120);
      ctx.quadraticCurveTo(ex, 109, ex + 15, 120);
      ctx.quadraticCurveTo(ex, 129, ex - 15, 120);
      ctx.closePath();
      ctx.fill();

      // Iris
      ctx.fillStyle = '#24140b';
      ctx.beginPath();
      ctx.arc(ex, 120, 7.6, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = '#0d0704';
      ctx.beginPath();
      ctx.arc(ex, 120, 4.0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle living catchlight
      ctx.fillStyle = 'rgba(255,250,242,0.88)';
      ctx.beginPath();
      ctx.arc(ex - 2.3, 117.2, 2.0, 0, Math.PI * 2);
      ctx.fill();

      // Upper eyelid line
      ctx.strokeStyle = '#170d08';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(ex - 16, 120.5);
      ctx.quadraticCurveTo(ex, 107.5, ex + 16, 120.5);
      ctx.stroke();
    }

    // Firm, natural dark lips
    ctx.fillStyle = '#3d1f14';
    ctx.beginPath();
    ctx.moveTo(106, 186);
    ctx.quadraticCurveTo(128, 179, 150, 186);
    ctx.quadraticCurveTo(128, 191, 106, 186);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#623725';
    ctx.beginPath();
    ctx.moveTo(108, 187);
    ctx.quadraticCurveTo(128, 198, 148, 187);
    ctx.quadraticCurveTo(128, 191, 108, 187);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#210f08';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(105, 186.5);
    ctx.quadraticCurveTo(128, 189.2, 151, 186.5);
    ctx.stroke();

    return finalizeTex(c, true, 1, 1, THREE.ClampToEdgeWrapping);
  });

  const hairColor = getOrCacheTex('hairColor', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#120f0d';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 1.7) * size;
      const y = hash2(i, 6.3) * size;
      const r = 1.6 + hash2(i, 3.8) * 2.4;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(54,44,38,0.45)' : 'rgba(8,6,5,0.65)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTex(c, true, 2, 2);
  });

  const hairBump = getOrCacheTex('hairBump', () => {
    const size = 128;
    const [c, ctx] = makeCanvas(size);
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 1.7) * size;
      const y = hash2(i, 6.3) * size;
      const r = 1.5 + hash2(i, 3.8) * 2.5;
      ctx.fillStyle = i % 2 === 0 ? '#dcdcdc' : '#262626';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTex(c, false, 2, 2);
  });

  return {
    steelColor,
    steelBump,
    steelRough,
    goldColor,
    chainmailColor,
    chainmailBump,
    capeBlueColor,
    capeBlueBump,
    tabardBrownColor,
    leatherColor,
    faceColor,
    hairColor,
    hairBump,
  };
}

/** Builds a sculpted heroic silver cuirass (broad chest tapering sharply to waist). */
function createCuirassGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.285, 0.215, 0.56, 16, 6, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = Math.max(0, Math.min(1, (y + 0.28) / 0.56)); // clamp against float32 negative epsilon
    const chestBulge = Math.sin(Math.pow(ny, 0.78) * Math.PI);
    const widthMul = 1.0 + chestBulge * 0.22;
    const depthMul = 0.78 + chestBulge * 0.14;
    x *= widthMul;
    z *= depthMul;
    // Slight front pectoral ridge push (+Z)
    if (z > 0 && ny > 0.35 && ny < 0.88) {
      const pec = Math.sin(((ny - 0.35) / 0.53) * Math.PI);
      const centerRidge = Math.max(0, 1 - Math.abs(x) / 0.22);
      z += pec * (0.042 + centerRidge * 0.025);
    }
    // Slight upper back shoulder blade contour (-Z)
    if (z < 0 && ny > 0.45 && ny < 0.92) {
      z -= Math.sin(((ny - 0.45) / 0.47) * Math.PI) * 0.03;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds a jagged battle-worn cloth panel with natural draping curvature (cape, tabard, flaps). */
function createTatteredDrapeGeometry(opts: {
  topWidth: number;
  bottomWidth: number;
  height: number;
  cols: number;
  rows: number;
  curveZ: number;
  archX: number;
  jaggedAmp: number;
  seed?: number;
}): THREE.BufferGeometry {
  const { topWidth, bottomWidth, height, cols, rows, curveZ, archX, jaggedAmp, seed = 1 } = opts;
  const geo = new THREE.PlaneGeometry(1, height, cols, rows);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) + 0.5; // 0..1
    const vy = (pos.getY(i) + height * 0.5) / height; // 0 bottom .. 1 top
    const t = 1 - vy; // 0 top .. 1 bottom
    const w = topWidth + (bottomWidth - topWidth) * t;
    const x = (ux - 0.5) * w;
    let y = -t * height;
    const zWave = Math.sin(ux * Math.PI * 3.0 + seed) * 0.025 * t;
    const z = curveZ * t * t + Math.sin(ux * Math.PI) * -archX * (0.3 + 0.7 * t) + zWave;
    if (t > 0.78 && jaggedAmp > 0) {
      const tear = (hash2(ux * 19.3 + seed * 7.1, seed * 3.7) - 0.35) * jaggedAmp;
      const notch = Math.sin(ux * Math.PI * 5 + seed * 2.1) * jaggedAmp * 0.55;
      y -= Math.max(-jaggedAmp * 0.4, tear + notch) * ((t - 0.78) / 0.22);
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted angular hip tasset plate curving around the outer thigh. */
function createTassetGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.14, 0.02);
  shape.lineTo(0.14, 0.02);
  shape.lineTo(0.16, -0.18);
  shape.lineTo(0.03, -0.32);
  shape.lineTo(-0.11, -0.27);
  shape.lineTo(-0.15, -0.12);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.center();
  // Slight outward curve so it hugs the leg armor cleanly
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z - x * x * 1.45 - Math.max(0, -y) * 0.06);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted knee guard (poleyn) with crisp faceted prow. */
function createPoleynGeometry(): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(0.088, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * 1.05;
    let y = pos.getY(i) * 1.24;
    let z = pos.getZ(i) * 0.72;
    if (z > 0) z += (1 - Math.min(1, Math.abs(x) / 0.09)) * 0.032;
    if (z < 0) z *= 0.25;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds a clean heroic Paladin kite shield in silver steel & gold trim. */
function createPaladinShieldMesh(
  steelMat: THREE.Material,
  goldMat: THREE.Material,
  blueMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.34);
  shape.quadraticCurveTo(0.26, 0.32, 0.27, 0.14);
  shape.quadraticCurveTo(0.24, -0.18, 0, -0.4);
  shape.quadraticCurveTo(-0.24, -0.18, -0.27, 0.14);
  shape.quadraticCurveTo(-0.26, 0.32, 0, 0.34);

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, blueMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Outer silver-steel rim frame
  const rimGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.024,
    bevelSegments: 1,
  });
  rimGeo.center();
  rimGeo.scale(1.03, 1.03, 0.7);
  const rim = new THREE.Mesh(rimGeo, steelMat);
  rim.position.z = -0.012;
  rim.castShadow = true;
  group.add(rim);

  // Central gold diamond boss + vertical & horizontal cross bars
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.54, 0.025), goldMat);
  vBar.position.set(0, -0.02, 0.036);
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.025), goldMat);
  hBar.position.set(0, 0.08, 0.036);
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), goldMat);
  boss.scale.set(0.95, 1.2, 0.55);
  boss.position.set(0, 0.08, 0.05);
  group.add(vBar, hBar, boss);

  return group;
}

/** Builds a clean default Paladin warhammer (replaced automatically when equipping any other weapon). */
function createDefaultPaladinHammer(
  steelMat: THREE.Material,
  goldMat: THREE.Material,
  leatherMat: THREE.Material,
  hitMeshes: THREE.Mesh[]
): THREE.Group {
  const hammer = new THREE.Group();
  const reg = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    hitMeshes.push(m);
    return m;
  };
  const shaft = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.22, 8), leatherMat));
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.44;
  hammer.add(shaft);

  const gripRing = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 8), goldMat));
  gripRing.rotation.x = Math.PI / 2;
  gripRing.position.z = -0.14;
  hammer.add(gripRing);

  const head = reg(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.24), steelMat));
  head.position.z = 0.96;
  hammer.add(head);

  const bandL = reg(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.27, 0.27), goldMat));
  bandL.position.set(-0.14, 0, 0.96);
  const bandR = reg(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.27, 0.27), goldMat));
  bandR.position.set(0.14, 0, 0.96);
  const finial = reg(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.19, 4), goldMat));
  finial.rotation.x = Math.PI / 2;
  finial.position.z = 1.15;
  hammer.add(bandL, bandR, finial);

  return hammer;
}

export interface CreatePaladinHeroParams {
  isPartner: boolean;
  contactShadow: THREE.Mesh;
}

export interface PaladinHeroBuildResult {
  rig: RigHandles;
  shieldObjects: THREE.Object3D[];
}

/**
 * Builds the new heroic Paladin 3D model:
 * - Unhelmeted Black male hero with natural short coiled black hair & painterly CanvasTexture face
 * - Sculpted silver steel cuirass with raised high gorget, central golden diamond & left-chest crest
 * - Layered ornate wide silver/gold pauldrons with upturned collar flanges & gold relief arabesques
 * - Dark charcoal chainmail biceps, sculpted vambraces & plated gauntlets
 * - Brown leather belt with ornate gold diamond buckle, silver/gold hip tassets & ragged brown tabard over chainmail
 * - Fleur-de-lis relief knee guards, full sculpted silver/gold greaves & tapered armored sabatons
 * - Long flowing royal-blue battle-tattered cape wired into 2-tier physics (capePivot + capeMidPivot)
 */
export function createPaladinHeroModel(params: CreatePaladinHeroParams): PaladinHeroBuildResult {
  const { isPartner, contactShadow } = params;
  const tex = getPaladinTextures();
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const reg = <T extends THREE.Mesh>(m: T, isHit = true): T => {
    m.castShadow = true;
    m.receiveShadow = true;
    if (isHit) hitMeshes.push(m);
    return m;
  };

  // Shared materials (NO dynamic PointLights; relies on clean PBR highlights & cached textures)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.022,
    roughnessMap: tex.steelRough,
    metalness: 0.84,
    roughness: 0.28,
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x7c8796,
    map: tex.steelColor,
    bumpMap: tex.steelBump,
    bumpScale: 0.02,
    metalness: 0.72,
    roughness: 0.42,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4dc92,
    map: tex.goldColor,
    metalness: 0.9,
    roughness: 0.24,
  });

  const chainmailMat = new THREE.MeshStandardMaterial({
    color: 0xaab2bd,
    map: tex.chainmailColor,
    bumpMap: tex.chainmailBump,
    bumpScale: 0.032,
    metalness: 0.72,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });

  const capeBlueMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.capeBlueColor,
    bumpMap: tex.capeBlueBump,
    bumpScale: 0.024,
    metalness: 0.06,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  const capeBlueDarkMat = new THREE.MeshStandardMaterial({
    color: 0xc8d4ee,
    map: tex.capeBlueColor,
    bumpMap: tex.capeBlueBump,
    bumpScale: 0.024,
    metalness: 0.05,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const tabardBrownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.tabardBrownColor,
    metalness: 0.05,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.leatherColor,
    metalness: 0.08,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x5c3621,
    metalness: 0.04,
    roughness: 0.62,
  });

  const skinShadowMat = new THREE.MeshStandardMaterial({
    color: 0x452717,
    metalness: 0.04,
    roughness: 0.68,
  });

  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.faceColor,
    metalness: 0.03,
    roughness: 0.58,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.hairColor,
    bumpMap: tex.hairBump,
    bumpScale: 0.035,
    metalness: 0.04,
    roughness: 0.88,
  });

  root.add(contactShadow);

  // Subtle player indicator ring on ground (matches all updated heroes)
  const ringGeo = new THREE.RingGeometry(0.68, 0.8, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: isPartner ? 0x38bdf8 : 0xfbbf24,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  const playerRing = new THREE.Mesh(ringGeo, ringMat);
  playerRing.position.y = 0.095;
  playerRing.renderOrder = 3;
  root.add(playerRing);

  // ============================================================================
  // BODY PIVOT (Matches y = 0.72 baseline in engine.ts & heroLocomotion.ts)
  // ============================================================================
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Pelvis chainmail core + leather ribbed waist gusset
  const pelvis = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.236, 0.23, 12), chainmailMat));
  pelvis.scale.set(1.12, 1, 0.82);
  pelvis.position.y = 0.04;
  bodyPivot.add(pelvis);

  const waistLeather = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.246, 0.14, 12), leatherMat));
  waistLeather.scale.set(1.06, 1, 0.79);
  waistLeather.position.set(0, 0.155, 0.015);
  bodyPivot.add(waistLeather);

  // Waist leather belt + ornate central golden diamond buckle
  const belt = reg(new THREE.Mesh(new THREE.TorusGeometry(0.256, 0.032, 8, 20), leatherMat));
  belt.rotation.x = Math.PI / 2 + 0.04;
  belt.scale.set(1.09, 0.84, 1.0);
  belt.position.set(0, 0.155, 0.01);
  bodyPivot.add(belt);

  // Belt buckle (gold diamond plaque faithful to reference image)
  const buckleBase = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), goldMat));
  buckleBase.scale.set(1.15, 0.92, 0.42);
  buckleBase.position.set(0, 0.158, 0.238);
  bodyPivot.add(buckleBase);

  const buckleCenter = reg(new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.034), darkSteelMat), false);
  buckleCenter.rotation.z = Math.PI / 4;
  buckleCenter.position.set(0, 0.158, 0.252);
  bodyPivot.add(buckleCenter);

  // Diagonal secondary strap & hanging brown leather belt tongue with gold tip
  const subBelt = reg(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.024), leatherMat), false);
  subBelt.position.set(0.08, 0.095, 0.225);
  subBelt.rotation.z = -0.22;
  bodyPivot.add(subBelt);

  const hangingStrap = reg(new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.28, 0.018), leatherMat), false);
  hangingStrap.position.set(-0.07, -0.02, 0.228);
  hangingStrap.rotation.z = -0.04;
  bodyPivot.add(hangingStrap);

  const hangingTip = reg(new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.06, 4), goldMat), false);
  hangingTip.rotation.z = Math.PI;
  hangingTip.position.set(-0.07, -0.18, 0.228);
  bodyPivot.add(hangingTip);

  // Small leather belt loops around front waist
  for (const lx of [-0.17, -0.09, 0.09, 0.17]) {
    const loop = reg(new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.08, 0.022), leatherMat), false);
    loop.position.set(lx, 0.155, 0.215 - Math.abs(lx) * 0.18);
    bodyPivot.add(loop);
  }

  // Sculpted silver-and-gold hip tassets (Left & Right)
  const tassetGeo = createTassetGeometry();
  for (const side of [-1, 1] as const) {
    const tasset = reg(new THREE.Mesh(tassetGeo, steelMat));
    tasset.position.set(side * 0.235, 0.035, 0.095);
    tasset.rotation.set(-0.14, side * 0.72, side * 0.12);
    bodyPivot.add(tasset);

    // Ornate gold filigree trim crest along bottom outer edge of each tasset
    const tassetGoldTrim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 6, 12, Math.PI * 0.85), goldMat), false);
    tassetGoldTrim.position.set(side * 0.242, -0.055, 0.118);
    tassetGoldTrim.rotation.set(0.1, side * 0.72, side * 2.2);
    bodyPivot.add(tassetGoldTrim);

    const tassetTopBand = reg(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.028, 0.04), goldMat), false);
    tassetTopBand.position.set(side * 0.225, 0.115, 0.112);
    tassetTopBand.rotation.set(-0.08, side * 0.72, side * 0.1);
    bodyPivot.add(tassetTopBand);
  }

  // Chainmail under-skirt apron peeking beneath the brown tattered tabard
  const mailApronGeo = createTatteredDrapeGeometry({
    topWidth: 0.34,
    bottomWidth: 0.28,
    height: 0.34,
    cols: 6,
    rows: 4,
    curveZ: 0.02,
    archX: 0.035,
    jaggedAmp: 0.035,
    seed: 12,
  });
  const mailApronFront = reg(new THREE.Mesh(mailApronGeo, chainmailMat));
  mailApronFront.position.set(0, 0.11, 0.195);
  mailApronFront.rotation.x = -0.06;
  bodyPivot.add(mailApronFront);

  // Distressed brown battle-torn tabard strips (front center + angled side flaps + back)
  const frontTabardGeo = createTatteredDrapeGeometry({
    topWidth: 0.28,
    bottomWidth: 0.23,
    height: 0.43,
    cols: 7,
    rows: 5,
    curveZ: 0.035,
    archX: 0.032,
    jaggedAmp: 0.072,
    seed: 5,
  });
  const frontTabard = reg(new THREE.Mesh(frontTabardGeo, tabardBrownMat));
  frontTabard.position.set(0, 0.125, 0.22);
  frontTabard.rotation.x = -0.07;
  bodyPivot.add(frontTabard);

  const sideTabardGeo = createTatteredDrapeGeometry({
    topWidth: 0.19,
    bottomWidth: 0.25,
    height: 0.38,
    cols: 5,
    rows: 4,
    curveZ: 0.02,
    archX: 0.04,
    jaggedAmp: 0.065,
    seed: 19,
  });
  for (const side of [-1, 1] as const) {
    const flap = reg(new THREE.Mesh(sideTabardGeo, tabardBrownMat));
    flap.position.set(side * 0.16, 0.09, 0.13);
    flap.rotation.set(-0.08, side * 0.48, side * 0.06);
    bodyPivot.add(flap);
  }

  const backTabard = reg(new THREE.Mesh(frontTabardGeo, tabardBrownMat));
  backTabard.position.set(0, 0.11, -0.19);
  backTabard.rotation.set(0.08, Math.PI, 0);
  bodyPivot.add(backTabard);

  // ============================================================================
  // ARTICULATED UPPER TORSO: SCULPTED SILVER CUIRASS, GORGET & GOLD FILIGREES
  // ============================================================================
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  const cuirass = reg(new THREE.Mesh(createCuirassGeometry(), steelMat));
  cuirass.position.y = 0.27;
  torsoPivot.add(cuirass);

  // Raised golden waist rim separating cuirass & leather waist
  const cuirassBottomTrim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.017, 7, 18), goldMat), false);
  cuirassBottomTrim.rotation.x = Math.PI / 2;
  cuirassBottomTrim.scale.set(1.06, 0.84, 1);
  cuirassBottomTrim.position.y = 0.025;
  torsoPivot.add(cuirassBottomTrim);

  // High armored neck gorget (silver steel + gold filigree upper collar lip)
  const gorget = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.285, 0.14, 14), steelMat));
  gorget.scale.set(1.16, 1, 0.88);
  gorget.position.y = 0.54;
  torsoPivot.add(gorget);

  const gorgetGoldRim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.019, 8, 20), goldMat), false);
  gorgetGoldRim.rotation.x = Math.PI / 2 + 0.08;
  gorgetGoldRim.scale.set(1.14, 0.88, 1);
  gorgetGoldRim.position.set(0, 0.60, 0.01);
  torsoPivot.add(gorgetGoldRim);

  // Subtle royal blue cloth collar mantle peeking beneath the gorget shoulders
  const blueCollarTrim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.036, 7, 18), capeBlueMat), false);
  blueCollarTrim.rotation.x = Math.PI / 2 + 0.12;
  blueCollarTrim.scale.set(1.22, 0.88, 1);
  blueCollarTrim.position.set(0, 0.525, -0.025);
  torsoPivot.add(blueCollarTrim);

  // Central golden diamond sternum emblem (signature centerpiece from reference!)
  const chestDiamond = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), goldMat));
  chestDiamond.scale.set(0.82, 1.38, 0.34);
  chestDiamond.position.set(0, 0.33, 0.278);
  torsoPivot.add(chestDiamond);

  const chestDiamondInner = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), steelMat), false);
  chestDiamondInner.scale.set(0.75, 1.25, 0.38);
  chestDiamondInner.position.set(0, 0.33, 0.292);
  torsoPivot.add(chestDiamondInner);

  // Curved golden filigree chest ribs fanning gracefully beneath each pectoral
  for (const side of [-1, 1] as const) {
    const ribTop = reg(new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.013, 6, 14, Math.PI * 0.72), goldMat), false);
    ribTop.position.set(side * 0.145, 0.41, 0.205);
    ribTop.rotation.set(0.25, side * 0.55, side > 0 ? 2.45 : -0.45);
    torsoPivot.add(ribTop);

    const ribLow = reg(new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.011, 6, 12, Math.PI * 0.65), goldMat), false);
    ribLow.position.set(side * 0.135, 0.225, 0.215);
    ribLow.rotation.set(-0.2, side * 0.52, side > 0 ? 0.55 : -2.6);
    torsoPivot.add(ribLow);
  }

  // Small golden heraldic shield badge mounted on the LEFT chest (+X in local facing +Z -> viewer's right, character's left)
  const crestShape = new THREE.Shape();
  crestShape.moveTo(0, 0.068);
  crestShape.quadraticCurveTo(0.054, 0.062, 0.056, 0.02);
  crestShape.quadraticCurveTo(0.048, -0.04, 0, -0.072);
  crestShape.quadraticCurveTo(-0.048, -0.04, -0.056, 0.02);
  crestShape.quadraticCurveTo(-0.054, 0.062, 0, 0.068);
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  crestGeo.center();
  const chestCrest = reg(new THREE.Mesh(crestGeo, goldMat), false);
  chestCrest.position.set(0.195, 0.425, 0.232);
  chestCrest.rotation.set(-0.22, 0.52, 0.08);
  torsoPivot.add(chestCrest);

  // ============================================================================
  // HEAD PIVOT: UNHELMETED BLACK MALE HERO + SHORT COILED BLACK HAIR
  // ============================================================================
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.62, 0);
  torsoPivot.add(headPivot);

  // Muscular dark-brown neck emerging cleanly from the high gorget
  const neck = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.104, 0.15, 12), skinShadowMat), false);
  neck.position.y = 0.055;
  headPivot.add(neck);

  // Sculpted masculine head core (slightly strong square jaw, clean dark brown skin)
  const headGeo = new THREE.SphereGeometry(0.152, 18, 16);
  const hPos = headGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);
    y *= 1.16;
    x *= 0.92;
    z *= 0.98;
    // Slight masculine jaw squareness on lower face
    if (y < -0.02 && z > 0) {
      x *= 1.0 + Math.min(0.12, (-y - 0.02) * 0.9);
      z += 0.012;
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const headCore = reg(new THREE.Mesh(headGeo, skinMat));
  headCore.position.set(0, 0.245, 0.006);
  headPivot.add(headCore);

  // Curved front face UV patch carrying crisp CanvasTexture eyes, brows, nose contour & lips (+Z)
  const facePatchGeo = new THREE.PlaneGeometry(0.24, 0.27, 10, 10);
  const fPos = facePatchGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    const nx = fx / 0.12;
    const ny = fy / 0.135;
    const bulge = Math.sqrt(Math.max(0.0, 1.0 - Math.min(1.0, nx * nx * 0.68 + ny * ny * 0.56)));
    fPos.setZ(i, bulge * 0.068 + 0.098);
  }
  facePatchGeo.computeVertexNormals();
  const facePatch = new THREE.Mesh(facePatchGeo, faceMat);
  facePatch.position.set(0, 0.232, 0.002);
  facePatch.receiveShadow = true;
  headPivot.add(facePatch);

  // Subtle sculpted 3D nose bridge so profile & 45-degree camera read clearly
  const nose = reg(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.056, 5), skinMat), false);
  nose.rotation.x = Math.PI * 0.36;
  nose.scale.set(0.95, 1.0, 0.72);
  nose.position.set(0, 0.228, 0.168);
  headPivot.add(nose);

  // Sculpted ears
  const earGeo = new THREE.SphereGeometry(0.032, 8, 6);
  for (const side of [-1, 1] as const) {
    const ear = reg(new THREE.Mesh(earGeo, skinShadowMat), false);
    ear.scale.set(0.45, 1.12, 0.72);
    ear.position.set(side * 0.142, 0.238, -0.008);
    headPivot.add(ear);
  }

  // Natural short cropped coiled black hair (tapered high-top fade matching reference!)
  const hairCrownGeo = new THREE.CylinderGeometry(0.136, 0.144, 0.095, 16);
  hairCrownGeo.scale(0.98, 1.0, 1.06);
  const hairCrown = reg(new THREE.Mesh(hairCrownGeo, hairMat));
  hairCrown.position.set(0, 0.388, -0.004);
  headPivot.add(hairCrown);

  // Softly rounded top of short coiled hair
  const hairTopCap = reg(
    new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), hairMat)
  );
  hairTopCap.scale.set(0.96, 0.44, 1.05);
  hairTopCap.position.set(0, 0.415, -0.004);
  headPivot.add(hairTopCap);

  // Back & side close-cropped fade wrapping neatly behind the ears
  const hairBackFade = reg(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.149, 14, 10, Math.PI * 0.65, Math.PI * 1.7, 0.15, Math.PI * 0.52),
      hairMat
    )
  );
  hairBackFade.scale.set(0.95, 1.05, 1.02);
  hairBackFade.position.set(0, 0.285, -0.016);
  headPivot.add(hairBackFade);

  // Crisp hairline brow band across top of forehead
  const hairline = reg(new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.042, 0.068), hairMat), false);
  hairline.position.set(0, 0.356, 0.118);
  headPivot.add(hairline);

  // Side temple fade strips
  for (const side of [-1, 1] as const) {
    const temple = reg(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.092, 0.088), hairMat), false);
    temple.position.set(side * 0.128, 0.312, 0.04);
    headPivot.add(temple);
  }

  // ============================================================================
  // SIGNATURE LONG ROYAL-BLUE BATTLE-TORN CAPE (2-TIER PHYSICS: capePivot + capeMidPivot)
  // ============================================================================
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.555, -0.175);
  torsoPivot.add(capePivot);

  // Broad upper royal-blue shoulder mantle bridging between both pauldrons
  const upperCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.62,
    bottomWidth: 0.86,
    height: 0.48,
    cols: 12,
    rows: 5,
    curveZ: -0.09,
    archX: -0.12,
    jaggedAmp: 0.018,
    seed: 11,
  });
  const capeMesh = reg(new THREE.Mesh(upperCapeGeo, capeBlueMat));
  capeMesh.rotation.x = 0.08;
  capePivot.add(capeMesh);

  // Subtle folded royal-blue side mantle wings for rich 45-degree volume
  const upperSideWingGeo = createTatteredDrapeGeometry({
    topWidth: 0.30,
    bottomWidth: 0.42,
    height: 0.48,
    cols: 6,
    rows: 4,
    curveZ: -0.07,
    archX: -0.06,
    jaggedAmp: 0.018,
    seed: 23,
  });
  for (const side of [-1, 1] as const) {
    const wing = reg(new THREE.Mesh(upperSideWingGeo, capeBlueDarkMat));
    wing.position.set(side * 0.25, -0.01, 0.025);
    wing.rotation.set(0.08, side * 0.34, side * 0.08);
    capeMesh.add(wing);
  }

  // Articulated lower royal-blue tattered cape tier (waves naturally with movement & wind!)
  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(0, -0.45, -0.08);
  capeMesh.add(capeMidPivot);

  const lowerCapeGeo = createTatteredDrapeGeometry({
    topWidth: 0.86,
    bottomWidth: 1.08,
    height: 0.72,
    cols: 14,
    rows: 7,
    curveZ: -0.18,
    archX: -0.14,
    jaggedAmp: 0.145,
    seed: 31,
  });
  const lowerCapeMesh = reg(new THREE.Mesh(lowerCapeGeo, capeBlueMat));
  capeMidPivot.add(lowerCapeMesh);

  const lowerSideWingGeo = createTatteredDrapeGeometry({
    topWidth: 0.42,
    bottomWidth: 0.56,
    height: 0.68,
    cols: 7,
    rows: 5,
    curveZ: -0.15,
    archX: -0.09,
    jaggedAmp: 0.135,
    seed: 41,
  });
  for (const side of [-1, 1] as const) {
    const lWing = reg(new THREE.Mesh(lowerSideWingGeo, capeBlueDarkMat));
    lWing.position.set(side * 0.3, 0.0, 0.04);
    lWing.rotation.set(0.06, side * 0.36, side * 0.08);
    capeMidPivot.add(lWing);
  }

  // ============================================================================
  // ARMS: LARGE ORNATE SILVER & GOLD PAULDRONS, DARK BICEPS, VAMBRACES & GAUNTLETS
  // ============================================================================
  const buildArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.38, 0.495, 0);
    torsoPivot.add(armPivot);

    // Ornate layered wide silver/gold pauldron group (replaces old spheres!)
    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.03, 0.055, 0);
    armPivot.add(pauldronGroup);

    // Main sculpted broad shoulder shell
    const mainShell = reg(
      new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), steelMat)
    );
    mainShell.scale.set(1.12, 0.94, 1.18);
    mainShell.rotation.z = -side * 0.38;
    pauldronGroup.add(mainShell);

    // Prominent raised upturned neck-guard collar flange (iconic Paladin silhouette!)
    const collarFlangeGeo = new THREE.CylinderGeometry(
      0.165,
      0.185,
      0.125,
      14,
      1,
      true,
      side > 0 ? Math.PI * 0.52 : -Math.PI * 1.48,
      Math.PI * 0.96
    );
    const collarFlange = reg(new THREE.Mesh(collarFlangeGeo, steelMat));
    collarFlange.material = steelMat.clone();
    collarFlange.material.side = THREE.DoubleSide;
    collarFlange.position.set(-side * 0.065, 0.115, 0);
    collarFlange.rotation.z = side * 0.24;
    pauldronGroup.add(collarFlange);

    const flangeGoldLip = reg(new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.019, 7, 16, Math.PI * 0.96), goldMat), false);
    flangeGoldLip.position.set(-side * 0.08, 0.172, 0);
    flangeGoldLip.rotation.set(Math.PI / 2, side * 0.24, side > 0 ? Math.PI * 0.02 : Math.PI * 1.02);
    pauldronGroup.add(flangeGoldLip);

    // Sculpted raised gold lion-mane / arabesque medallion on outer face of each pauldron
    const crestBoss = reg(new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), goldMat), false);
    crestBoss.scale.set(0.55, 1.05, 1.18);
    crestBoss.position.set(side * 0.145, 0.062, 0.01);
    crestBoss.rotation.z = -side * 0.42;
    pauldronGroup.add(crestBoss);

    // Swept golden mane ridges radiating back from the pauldron crest
    for (let m = 0; m < 4; m++) {
      const maneRidge = reg(new THREE.Mesh(new THREE.TorusGeometry(0.095 + m * 0.012, 0.014, 6, 10, Math.PI * 0.7), goldMat), false);
      maneRidge.position.set(side * (0.125 - m * 0.012), 0.055 - m * 0.012, -0.02 - m * 0.014);
      maneRidge.rotation.set(0.35 + m * 0.15, side * 1.25, side * 0.45);
      pauldronGroup.add(maneRidge);
    }

    // Two overlapping lower silver & gold shoulder lames
    for (let l = 0; l < 2; l++) {
      const lame = reg(
        new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.148 - l * 0.012,
            0.16 - l * 0.012,
            0.058,
            12,
            1,
            false,
            side > 0 ? -Math.PI * 0.28 : Math.PI * 0.28,
            Math.PI * 1.15
          ),
          l === 0 ? steelMat : darkSteelMat
        )
      );
      lame.position.set(side * (0.045 - l * 0.01), -0.055 - l * 0.054, 0);
      lame.rotation.z = -side * (0.22 - l * 0.04);
      pauldronGroup.add(lame);

      const lameGold = reg(
        new THREE.Mesh(new THREE.TorusGeometry(0.152 - l * 0.012, 0.012, 6, 14, Math.PI * 0.92), goldMat),
        false
      );
      lameGold.position.set(side * (0.046 - l * 0.01), -0.08 - l * 0.054, 0);
      lameGold.rotation.set(Math.PI / 2, -side * 0.18, side > 0 ? -Math.PI * 0.42 : Math.PI * 0.58);
      pauldronGroup.add(lameGold);
    }

    // Dark charcoal chainmail bicep sleeve (strong contrast under bright silver pauldrons!)
    const chainSleeve = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.08, 0.23, 10), chainmailMat));
    chainSleeve.position.set(0, -0.13, 0);
    armPivot.add(chainSleeve);

    const elbowCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), chainmailMat), false);
    elbowCore.position.set(0, -0.23, 0);
    armPivot.add(elbowCore);

    // Sculpted silver elbow guard (couter) + gold rim stud
    const couter = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), steelMat));
    couter.scale.set(1.16, 0.96, 1.06);
    couter.position.set(side * 0.028, -0.23, -0.014);
    couter.rotation.z = side * 0.32;
    armPivot.add(couter);

    const couterStud = reg(new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), goldMat), false);
    couterStud.position.set(side * 0.092, -0.23, -0.014);
    armPivot.add(couterStud);

    // Articulated Forearm Elbow Pivot
    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.23, 0);
    armPivot.add(elbowPivot);

    // Inner brown leather wrist sleeve under the silver vambrace
    const leatherUnder = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, 0.21, 10), leatherMat), false);
    leatherUnder.position.set(0, -0.095, 0.018);
    leatherUnder.rotation.x = -0.12;
    elbowPivot.add(leatherUnder);

    // Sculpted silver vambrace (outer forearm plate)
    const vambrace = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.205, 10), steelMat));
    vambrace.position.set(0, -0.092, 0.02);
    vambrace.rotation.x = -0.12;
    elbowPivot.add(vambrace);

    // Raised golden filigree band on top & cuff of each vambrace
    const vamTrimTop = reg(new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.012, 6, 12), goldMat), false);
    vamTrimTop.rotation.x = Math.PI / 2 - 0.12;
    vamTrimTop.position.set(0, -0.018, 0.012);
    const vamTrimBot = reg(new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.013, 6, 12), goldMat), false);
    vamTrimBot.rotation.x = Math.PI / 2 - 0.12;
    vamTrimBot.position.set(0, -0.165, 0.032);
    elbowPivot.add(vamTrimTop, vamTrimBot);

    // Articulated silver plated gauntlet & armored knuckles aligned to weaponPivot
    const gauntletCuff = reg(new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.096, 0.118), steelMat));
    gauntletCuff.position.set(0, -0.195, 0.056);
    elbowPivot.add(gauntletCuff);

    const knucklePlate = reg(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.046, 0.096), goldMat));
    knucklePlate.position.set(0, -0.226, 0.088);
    elbowPivot.add(knucklePlate);

    return { armPivot, elbowPivot };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  const armLPivot = armL.armPivot;
  const armRPivot = armR.armPivot;
  const elbowLPivot = armL.elbowPivot;
  const elbowRPivot = armR.elbowPivot;

  // Off-hand Paladin kite shield on Left Forearm (hidden smoothly while drinking potions!)
  const shieldObjects: THREE.Object3D[] = [];
  const shield = createPaladinShieldMesh(steelMat, goldMat, capeBlueMat);
  shield.position.set(-0.11, -0.13, 0.14);
  shield.rotation.y = -Math.PI / 2;
  elbowLPivot.add(shield);
  shieldObjects.push(shield);

  // Primary Weapon Pivot on Right Hand (exact same rest offset as Warrior/Mage/Ninja: -0.23 + -0.19 = -0.42!)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.19, 0.12);
  elbowRPivot.add(weaponPivot);

  const defaultWeaponGroup = new THREE.Group();
  defaultWeaponGroup.name = 'defaultClassWeapon';
  weaponPivot.add(defaultWeaponGroup);
  defaultWeaponGroup.add(createDefaultPaladinHammer(steelMat, goldMat, leatherMat, hitMeshes));

  // ============================================================================
  // LEGS: ARMORED THIGHS, FLEUR-DE-LIS KNEE GUARDS, SILVER/GOLD GREAVES & SABATONS
  // ============================================================================
  const poleynGeo = createPoleynGeometry();

  const buildLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.148, 0.0, 0);
    bodyPivot.add(legPivot);

    // Dark chainmail/steel thigh base
    const thigh = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.088, 0.34, 10), darkSteelMat));
    thigh.position.set(0, -0.17, 0);
    legPivot.add(thigh);

    // Front sculpted silver cuisse plate
    const cuissePlate = reg(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.114, 0.094, 0.25, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
        steelMat
      )
    );
    cuissePlate.position.set(0, -0.18, 0.016);
    legPivot.add(cuissePlate);

    const kneeCore = reg(new THREE.Mesh(new THREE.SphereGeometry(0.084, 8, 6), chainmailMat), false);
    kneeCore.position.set(0, -0.345, 0);
    legPivot.add(kneeCore);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);
    legPivot.add(kneePivot);

    // Sculpted silver poleyn (knee guard) + raised golden fleur-de-lis diamond emblem
    const poleyn = reg(new THREE.Mesh(poleynGeo, steelMat));
    poleyn.position.set(0, 0.0, 0.088);
    poleyn.rotation.x = 0.06;
    kneePivot.add(poleyn);

    const kneeCrest = reg(new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), goldMat), false);
    kneeCrest.scale.set(0.75, 1.45, 0.35);
    kneeCrest.position.set(0, 0.005, 0.148);
    kneePivot.add(kneeCrest);

    const kneeWing = reg(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.082, 0.062), goldMat), false);
    kneeWing.position.set(side * 0.084, 0.0, 0.025);
    kneeWing.rotation.y = side * 0.4;
    kneePivot.add(kneeWing);

    // Tapered sculpted silver shin greave with upper & lower gold trim collars
    const greave = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.07, 0.3, 12), steelMat));
    greave.position.set(0, -0.165, 0.006);
    kneePivot.add(greave);

    const greaveGoldTop = reg(new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.013, 6, 14), goldMat), false);
    greaveGoldTop.rotation.x = Math.PI / 2;
    greaveGoldTop.position.set(0, -0.055, 0.008);
    kneePivot.add(greaveGoldTop);

    const shinRidge = reg(new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.255, 0.044), goldMat), false);
    shinRidge.position.set(0, -0.165, 0.074);
    kneePivot.add(shinRidge);

    const ankleTrim = reg(new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.012, 6, 14), goldMat), false);
    ankleTrim.rotation.x = Math.PI / 2;
    ankleTrim.position.set(0, -0.285, 0.008);
    kneePivot.add(ankleTrim);

    // Sculpted silver armored sabaton boot (flush at world y = 0!)
    const sabatonGroup = new THREE.Group();
    sabatonGroup.position.set(0, -0.32, 0.02);
    kneePivot.add(sabatonGroup);

    const heel = reg(new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.078, 0.11, 10), darkSteelMat));
    heel.position.set(0, 0.0, -0.01);
    sabatonGroup.add(heel);

    const instep = reg(new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.074, 0.125), steelMat));
    instep.position.set(0, -0.015, 0.06);
    instep.rotation.x = 0.22;
    sabatonGroup.add(instep);

    const toeCone = reg(new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.15, 8), steelMat));
    toeCone.rotation.x = Math.PI / 2;
    toeCone.scale.set(1.08, 1.0, 0.68);
    toeCone.position.set(0, -0.025, 0.145);
    sabatonGroup.add(toeCone);

    const toeGoldRim = reg(new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.018, 0.026), goldMat), false);
    toeGoldRim.position.set(0, -0.02, 0.105);
    sabatonGroup.add(toeGoldRim);

    return { legPivot, kneePivot };
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // ============================================================================
  // COSMETIC SOCKETS (Compatible with all helmets, cloaks & shoulder cosmetics)
  // ============================================================================
  const headSocket = new THREE.Group();
  headPivot.add(headSocket);
  const cloakSocket = new THREE.Group();
  capePivot.add(cloakSocket);
  const shoulderLSocket = new THREE.Group();
  shoulderLSocket.position.set(-0.38, 0.535, 0);
  torsoPivot.add(shoulderLSocket);
  const shoulderRSocket = new THREE.Group();
  shoulderRSocket.position.set(0.38, 0.535, 0);
  torsoPivot.add(shoulderRSocket);

  return {
    rig: {
      root,
      bodyPivot,
      torsoPivot,
      headPivot,
      capePivot,
      capeMidPivot,
      capeMesh,
      armLPivot,
      armRPivot,
      elbowLPivot,
      elbowRPivot,
      legLPivot: legL.legPivot,
      legRPivot: legR.legPivot,
      kneeLPivot: legL.kneePivot,
      kneeRPivot: legR.kneePivot,
      weaponPivot,
      cosmeticAnchors: {
        headSocket,
        cloakSocket,
        shoulderLSocket,
        shoulderRSocket,
      },
      hitMeshes,
      contactShadow,
      baseScale: 1,
    },
    shieldObjects,
  };
}
