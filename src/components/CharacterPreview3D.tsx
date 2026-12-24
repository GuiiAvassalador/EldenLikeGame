import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RigHandles,
  applyCosmeticMeshes,
  applyHeroEquippedWeaponVisual,
  createHeroModel,
} from '../game/models';
import { applyHeroPreviewIdlePose } from '../game/heroLocomotion';
import { updateTorchPoleFlameVisual } from '../game/commonSpearsModels';
import { CosmeticItem, CosmeticSlot, HeroClassId, WeaponItem } from '../game/types';

interface CharacterPreview3DProps {
  classId: HeroClassId;
  isBot: boolean;
  weapon: WeaponItem;
  cosmetics: Record<CosmeticSlot, CosmeticItem | null>;
  variant?: 'full' | 'bust';
}

const isSoftwareGlEnv = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
};

function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.geometry?.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else {
        m.material?.dispose();
      }
    }
  });
}

/**
 * Interactive rotatable full-body 3D hero showcase for the Equipment overlay.
 * Only mounted while the inventory modal is open — zero GPU cost during gameplay.
 */
export const CharacterPreview3D: React.FC<CharacterPreview3DProps> = ({
  classId,
  isBot,
  weapon,
  cosmetics,
  variant = 'full',
}) => {
  const isBust = variant === 'bust';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetYawRef = useRef<number>(isBust ? -0.18 : -0.28);
  const currentYawRef = useRef<number>(isBust ? -0.18 : -0.28);
  const draggingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const heroContainerRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<RigHandles | null>(null);
  const classIdRef = useRef<HeroClassId>(classId);
  const weaponRef = useRef<WeaponItem>(weapon);
  classIdRef.current = classId;
  weaponRef.current = weapon;
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Initialize isolated studio WebGLRenderer once on mount (destroyed on close)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const swGl = isSoftwareGlEnv();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !swGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(swGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const rect = container.getBoundingClientRect();
    const w = Math.max(120, Math.floor(rect.width));
    const h = Math.max(160, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Studio RoomEnvironment reflection for metallic armor & blades
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(isBust ? 29 : 31, w / h, 0.1, 30);
    if (isBust) {
      camera.position.set(0.14, 1.56, 2.02);
      camera.lookAt(0, 1.38, 0);
    } else {
      camera.position.set(0, 1.42, 4.15);
      camera.lookAt(0, 1.06, 0);
    }

    // 3-point Dark Fantasy warm studio lighting
    const hemi = new THREE.HemisphereLight(0xf6e4c8, 0x261a12, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffdfad, 2.15);
    keyLight.position.set(2.4, 3.6, 3.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e42, 1.85);
    rimLight.position.set(-2.2, 2.8, -2.6);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x8aa8d6, 0.65);
    fillLight.position.set(-2.8, 1.5, 2.2);
    scene.add(fillLight);

    // Subtle grounded contact shadow beneath boots
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d')!;
    const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const heroContainer = new THREE.Group();
    heroContainer.rotation.y = currentYawRef.current;
    scene.add(heroContainer);
    heroContainerRef.current = heroContainer;

    const handleResize = () => {
      const r = container.getBoundingClientRect();
      const nw = Math.max(80, Math.floor(r.width));
      const nh = Math.max(80, Math.floor(r.height));
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      currentYawRef.current = THREE.MathUtils.damp(
        currentYawRef.current,
        targetYawRef.current,
        10,
        dt
      );
      heroContainer.rotation.y = currentYawRef.current;

      // Subtle living idle/breathing pose (never interferes with turntable drag rotation)
      const rig = rigRef.current;
      if (rig) {
        applyHeroPreviewIdlePose(rig, classIdRef.current, weaponRef.current, t);
        if (weaponRef.current.id === 'wp_torch_pole') {
          updateTorchPoleFlameVisual(rig.weaponPivot, t);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      if (rigRef.current) {
        disposeObject3D(rigRef.current.root);
        rigRef.current = null;
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      heroContainerRef.current = null;
    };
  }, [isBust]);

  // Rebuild hero rig when classId or isBot changes, and sync weapon + cosmetics live
  useEffect(() => {
    const heroContainer = heroContainerRef.current;
    if (!heroContainer) return;

    if (rigRef.current) {
      heroContainer.remove(rigRef.current.root);
      disposeObject3D(rigRef.current.root);
      rigRef.current = null;
    }

    const rig = createHeroModel(classId, isBot);
    rig.contactShadow.visible = false;
    if (classId === 'mage') {
      rig.root.scale.setScalar(isBust ? 0.96 : 1.06);
      rig.root.position.set(0, isBust ? -0.14 : 0.0, 0);
    } else {
      rig.root.scale.setScalar(1.16);
      rig.root.position.set(0, 0.02, 0);
    }
    applyHeroEquippedWeaponVisual(rig, weapon);
    applyCosmeticMeshes(rig, cosmetics);

    heroContainer.add(rig.root);
    rigRef.current = rig;
  }, [classId, isBot, weapon, cosmetics, isBust]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    targetYawRef.current += dx * 0.013;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const nudgeRotate = (dir: -1 | 1) => {
    targetYawRef.current += dir * 0.65;
  };

  return (
    <div className="relative flex flex-col items-center justify-between w-full h-full min-h-0 select-none">
      {/* Interactive 3D Canvas Stage */}
      <div
        ref={mountRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Visualização 3D do personagem — arraste para girar"
        className="relative flex-1 w-full min-h-0 cursor-grab active:cursor-grabbing touch-none"
      >
        {webglUnavailable && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-[#c8a86b]/75 font-display tracking-wider">
            Preview 3D indisponível
          </div>
        )}
      </div>

      {/* Discreet Rotate Control below character feet (hidden in bust portrait mode) */}
      {!isBust && (
        <div className="shrink-0 flex items-center justify-center gap-2 pt-0.5 pb-1">
          <button
            type="button"
            aria-label="Girar personagem para a esquerda"
            onClick={() => nudgeRotate(-1)}
            className="px-1.5 py-1 text-[#c8a86b]/80 hover:text-[#f3e2b5] transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" aria-hidden="true">
              <polygon points="9,1 2,6 9,11" fill="currentColor" />
            </svg>
          </button>

          <div className="flex flex-col items-center leading-none">
            <div className="flex items-center gap-1 px-2 py-0.5 border border-[#c8a86b]/55 rounded-full bg-[#1a140f]/80">
              <svg viewBox="0 0 24 14" className="w-4 h-2.5 text-[#e6cf98]" aria-hidden="true">
                <path
                  d="M4 9 C6 12, 18 12, 20 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M17 6 L21 9 L17.5 11.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 6 L3 9 L6.5 11.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="mt-1 font-display text-[9px] sm:text-[10px] tracking-[0.22em] text-[#cbb689]">
              GIRAR
            </span>
          </div>

          <button
            type="button"
            aria-label="Girar personagem para a direita"
            onClick={() => nudgeRotate(1)}
            className="px-1.5 py-1 text-[#c8a86b]/80 hover:text-[#f3e2b5] transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" aria-hidden="true">
              <polygon points="3,1 10,6 3,11" fill="currentColor" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
