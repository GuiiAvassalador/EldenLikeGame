import * as THREE from 'three';
import { createBacklogModel } from './models';
import { BacklogModelKind } from './backlog';

const THUMBNAIL_CACHE = new Map<string, string>();
let sharedThumbRenderer: THREE.WebGLRenderer | null = null;
let sharedThumbScene: THREE.Scene | null = null;
let sharedThumbCamera: THREE.PerspectiveCamera | null = null;

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const r = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software|ANGLE \(.*SwiftShader/i.test(r)) return true;
    }
  } catch {
    // ignore
  }
  return false;
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material?.dispose();
      }
    }
  });
}

function computeVisibleBox3(root: THREE.Object3D): THREE.Box3 {
  const box = new THREE.Box3();
  const meshBox = new THREE.Box3();
  const visit = (node: THREE.Object3D) => {
    if (!node.visible) return;
    if ((node as THREE.Mesh).isMesh) {
      const mesh = node as THREE.Mesh;
      if (!mesh.geometry.boundingBox) {
        mesh.geometry.computeBoundingBox();
      }
      if (mesh.geometry.boundingBox) {
        meshBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        box.union(meshBox);
      }
    }
    for (const child of node.children) {
      visit(child);
    }
  };
  visit(root);
  if (box.isEmpty()) {
    box.setFromObject(root);
  }
  return box;
}

function frameModelInGroup(model: THREE.Group, targetSpan = 1.65): { wrapper: THREE.Group; radius: number } {
  const wrapper = new THREE.Group();
  wrapper.add(model);
  wrapper.updateMatrixWorld(true);

  const box = computeVisibleBox3(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(0.001, size.x, size.y, size.z);
  const scale = targetSpan / maxDim;
  model.scale.multiplyScalar(scale);
  model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  wrapper.updateMatrixWorld(true);

  return { wrapper, radius: targetSpan * 0.62 };
}

function getThumbnailBaker(): {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
} | null {
  if (sharedThumbRenderer && sharedThumbScene && sharedThumbCamera) {
    return {
      renderer: sharedThumbRenderer,
      scene: sharedThumbScene,
      camera: sharedThumbCamera,
    };
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 180;
    canvas.height = 180;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    });
    renderer.setSize(180, 180, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x334155, 1.6);
    const key = new THREE.DirectionalLight(0xfff1d6, 2.35);
    key.position.set(2.8, 4.2, 3.6);
    const rim = new THREE.DirectionalLight(0x60a5fa, 1.35);
    rim.position.set(-3.2, 1.8, -2.6);
    const frontFill = new THREE.DirectionalLight(0xcbd5e1, 0.75);
    frontFill.position.set(0.4, 0.6, 3.2);
    scene.add(hemi, key, rim, frontFill);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(1.65, 1.18, 2.75);
    camera.lookAt(0, 0, 0);

    sharedThumbRenderer = renderer;
    sharedThumbScene = scene;
    sharedThumbCamera = camera;
    return { renderer, scene, camera };
  } catch {
    return null;
  }
}

/**
 * Renders a crisp 3D snapshot thumbnail for a weapon, item, or enemy using ONE shared offscreen renderer
 * so dozens of catalog cards never exhaust browser WebGL contexts.
 */
export function renderBacklogThumbnail(kind: BacklogModelKind, id: string): string | null {
  const key = `${kind}:${id}`;
  const existing = THUMBNAIL_CACHE.get(key);
  if (existing) return existing;

  const baker = getThumbnailBaker();
  if (!baker) return null;

  const model = createBacklogModel(kind, id);
  const { wrapper } = frameModelInGroup(model, 1.55);
  wrapper.rotation.y = kind === 'enemy' ? 0.58 : kind === 'weapon' ? 0.42 : 0.48;
  wrapper.rotation.x = kind === 'ring' ? 0.2 : 0.06;

  baker.scene.add(wrapper);
  baker.renderer.render(baker.scene, baker.camera);
  const dataUrl = baker.renderer.domElement.toDataURL('image/png');
  baker.scene.remove(wrapper);
  disposeObjectTree(wrapper);

  THUMBNAIL_CACHE.set(key, dataUrl);
  return dataUrl;
}

export interface TurntableHandle {
  dispose: () => void;
}

/**
 * Mounts ONE interactive live 3D turntable viewer onto the selected Backlog Inspector canvas.
 */
export function mountBacklogTurntable(
  canvas: HTMLCanvasElement,
  kind: BacklogModelKind,
  id: string
): TurntableHandle {
  let disposed = false;
  let rafId = 0;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'default',
    });
  } catch {
    return { dispose: () => {} };
  }

  const isSoftGl = detectSoftwareWebGL(renderer.getContext());
  const w = canvas.clientWidth || 320;
  const h = canvas.clientHeight || 220;
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(isSoftGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.55);
  const key = new THREE.DirectionalLight(0xfff4dd, 2.35);
  key.position.set(3.2, 4.6, 3.8);
  const rim = new THREE.DirectionalLight(0x38bdf8, 1.35);
  rim.position.set(-3.5, 2.0, -3.0);
  const frontFill = new THREE.DirectionalLight(0xe2e8f0, 0.72);
  frontFill.position.set(0.5, 0.7, 3.4);
  scene.add(hemi, key, rim, frontFill);

  // Subtle dark-fantasy pedestal disc under floating 3D model
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.84, 0.07, 24),
    new THREE.MeshStandardMaterial({ color: 0x1b2232, roughness: 0.55, metalness: 0.35 })
  );
  pedestal.position.y = -0.84;
  const pedestalRing = new THREE.Mesh(
    new THREE.RingGeometry(0.71, 0.77, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xd99b26, transparent: true, opacity: 0.65, depthWrite: false })
  );
  pedestalRing.position.y = -0.802;
  scene.add(pedestal, pedestalRing);

  const model = createBacklogModel(kind, id);
  const { wrapper } = frameModelInGroup(model, 1.42);
  wrapper.position.y = 0.05;
  wrapper.rotation.y = kind === 'enemy' ? 0.55 : 0.38;
  scene.add(wrapper);

  const camera = new THREE.PerspectiveCamera(34, w / Math.max(1, h), 0.1, 60);
  camera.position.set(1.62, 1.04, 3.25);
  camera.lookAt(0, -0.1, 0);

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rotY = wrapper.rotation.y;
  let rotX = 0.08;
  let dirty = true;

  const renderFrame = () => {
    if (disposed || !renderer) return;
    wrapper.rotation.y = rotY;
    wrapper.rotation.x = rotX;
    renderer.render(scene, camera);
    dirty = false;
  };

  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    rotY += dx * 0.012;
    rotX = Math.max(-0.55, Math.min(0.65, rotX + dy * 0.008));
    dirty = true;
    if (isSoftGl) renderFrame();
  };
  const onPointerUp = () => {
    dragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  renderFrame();

  if (!isSoftGl) {
    let lastTime = performance.now();
    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!dragging) {
        rotY += dt * 0.65;
        dirty = true;
      }
      if (dirty) renderFrame();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  return {
    dispose: () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      scene.remove(wrapper);
      disposeObjectTree(wrapper);
      disposeObjectTree(pedestal);
      disposeObjectTree(pedestalRing);
      renderer?.dispose();
    },
  };
}
