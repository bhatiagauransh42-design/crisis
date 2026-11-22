'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Sparkles } from 'lucide-react';

interface VenomHero3DProps {
  className?: string;
  modelUrl?: string;
}

export function VenomHero3D({ className = '', modelUrl = '/models/venom.glb' }: VenomHero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isWireframe, setIsWireframe] = useState(false);
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(4.2);
  const [showReference, setShowReference] = useState(false);
  const [polyCount, setPolyCount] = useState<number>(381512);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const wireframeSetterRef = useRef<((val: boolean) => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    let loadedModel: THREE.Group | null = null;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.04);

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 450;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.2, zoomLevel);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    container.appendChild(renderer.domElement);

    // Root groups
    const worldGroup = new THREE.Group();
    const modelGroup = new THREE.Group();
    modelGroupRef.current = modelGroup;
    worldGroup.add(modelGroup);
    scene.add(worldGroup);

    // =========================================================================
    // HIGH-DEFINITION CINEMATIC MARVEL RIVALS LIGHTING
    // =========================================================================
    // Ambient baseline
    const ambientLight = new THREE.AmbientLight(0x0d0d16, 2.0);
    scene.add(ambientLight);

    // 1. Key Light - High Specular White Key (Picks up teeth & eyes)
    const keyLight = new THREE.DirectionalLight(0xF5F5F5, 3.2);
    keyLight.position.set(2, 4, 4.5);
    scene.add(keyLight);

    // 2. Cyan-Blue Marvel Rivals Rim Light (Highlights shoulders & claws)
    const cyanRim = new THREE.PointLight(0x00F5D4, 6.5, 35);
    cyanRim.position.set(-4.5, 3.0, -2.5);
    scene.add(cyanRim);

    // 3. Electric Violet Rim Light (Highlights symbiote silhouette)
    const violetRim = new THREE.PointLight(0x8B5CF6, 8.0, 35);
    violetRim.position.set(4.5, 2.5, -2.5);
    scene.add(violetRim);

    // 4. Silhouette Edge Light (Behind model pointing directly at camera)
    const backRim = new THREE.DirectionalLight(0xFFFFFF, 3.5);
    backRim.position.set(0, 3, -5);
    scene.add(backRim);

    // 5. Low Toxic Green Uplight
    const toxicUplight = new THREE.PointLight(0x10B981, 2.8, 22);
    toxicUplight.position.set(0, -3.5, 2.0);
    scene.add(toxicUplight);

    // Materials: Ultra-Defined High Specular Obsidian
    const highDefMat = new THREE.MeshStandardMaterial({
      color: 0x07070b,
      metalness: 0.88,
      roughness: 0.22,
    });

    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x8B5CF6,
      wireframe: true,
    });

    const meshesList: THREE.Mesh[] = [];

    wireframeSetterRef.current = (active: boolean) => {
      meshesList.forEach((m) => {
        m.material = active ? wireframeMat : highDefMat;
      });
    };

    // =========================================================================
    // GLTF / GLB LOADER (Loads 763,000 Vertex High-Poly Model)
    // =========================================================================
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;
        loadedModel = model;

        // Auto-orient Z-up models to standard Three.js Y-up
        const initialBox = new THREE.Box3().setFromObject(model);
        const initialSize = initialBox.getSize(new THREE.Vector3());

        if (initialSize.z > initialSize.y * 1.3) {
          model.rotation.x = -Math.PI / 2;
        }

        // Apply high-definition shading & collect polygons
        let totalVerts = 0;
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.geometry.computeVertexNormals();
            mesh.material = highDefMat;
            meshesList.push(mesh);
            if (mesh.geometry.attributes.position) {
              totalVerts += mesh.geometry.attributes.position.count;
            }
          }
        });

        if (totalVerts > 0) {
          setPolyCount(totalVerts);
        }

        // Center and normalize scale
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const targetScale = 3.8 / (maxDim || 1);
        model.scale.set(targetScale, targetScale, targetScale);
        model.position.sub(center.clone().multiplyScalar(targetScale));
        model.position.y -= 0.15; // Ground stance

        modelGroup.add(model);
        setLoading(false);
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        console.error('[VenomHero3D] Failed loading model:', err);
        setLoading(false);
      }
    );

    // =========================================================================
    // SMOOTH 360° DRAG ORBIT & CURSOR PARALLAX
    // =========================================================================
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let currentYaw = 0;
    let currentPitch = 0;
    let targetYaw = 0;
    let targetPitch = 0;
    let cursorX = 0;
    let cursorY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      cursorX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      cursorY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        targetYaw += deltaX * 0.01;
        targetPitch += deltaY * 0.008;
        targetPitch = Math.max(-0.7, Math.min(0.7, targetPitch));
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoomLevel((prev) => {
        const next = Math.max(2.2, Math.min(6.5, prev + e.deltaY * 0.003));
        if (cameraRef.current) {
          cameraRef.current.position.z = next;
        }
        return next;
      });
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || 400;
      const newH = container.clientHeight || 450;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // =========================================================================
    // RENDER ANIMATION LOOP
    // =========================================================================
    let startTime = performance.now();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const now = performance.now();
      const elapsed = (now - startTime) / 1000;

      if (!prefersReducedMotion) {
        // Subtle Idle Breathing
        const breath = Math.sin(elapsed * 2.0) * 0.012;
        modelGroup.scale.set(1 + breath, 1 + breath * 1.5, 1 + breath);

        // Auto-rotation or Drag / Mouse Tracking
        if (isAutoRotate && !isDragging) {
          targetYaw += 0.004;
        }

        const effectiveYaw = isDragging ? targetYaw : targetYaw + cursorX * 0.35;
        const effectivePitch = isDragging ? targetPitch : targetPitch - cursorY * 0.2;

        currentYaw += (effectiveYaw - currentYaw) * 0.08;
        currentPitch += (effectivePitch - currentPitch) * 0.08;

        worldGroup.rotation.y = currentYaw;
        worldGroup.rotation.x = currentPitch;

        // Dynamic Cyan & Violet Rim Light Shimmer
        cyanRim.position.x = -4.5 + Math.sin(elapsed * 0.8) * 0.6;
        violetRim.position.x = 4.5 + Math.cos(elapsed * 0.8) * 0.6;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      resizeObserver.disconnect();
      dracoLoader.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  // Zoom controls
  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => {
      const next = Math.max(2.2, Math.min(6.5, prev + delta));
      if (cameraRef.current) {
        cameraRef.current.position.z = next;
      }
      return next;
    });
  };

  const handleResetCamera = () => {
    setZoomLevel(4.2);
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0.2, 4.2);
    }
    if (modelGroupRef.current) {
      modelGroupRef.current.parent!.rotation.set(0, 0, 0);
    }
  };

  const toggleWireframe = () => {
    const next = !isWireframe;
    setIsWireframe(next);
    if (wireframeSetterRef.current) {
      wireframeSetterRef.current(next);
    }
  };

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-[380px] cursor-grab active:cursor-grabbing"
        title="Click & Drag to rotate 3D Venom in 360°. Scroll to Zoom."
      />

      {/* Loading Skeleton */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050507]/92 z-20 backdrop-blur-md pointer-events-none">
          <div className="w-14 h-14 border-2 border-[#6D28D9] border-t-white rounded-full animate-spin mb-3 shadow-[0_0_20px_#6D28D9]" />
          <p className="text-xs font-mono text-white tracking-widest uppercase font-bold">
            Bonding 3D Mesh... {loadProgress > 0 && `${loadProgress}%`}
          </p>
          <p className="text-[10px] font-mono text-[#9E9EAE] mt-1">
            Loading 381,512 polygon geometry
          </p>
        </div>
      )}

      {/* Floating Interactive Controls HUD */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-black/70 border border-white/10 p-1 backdrop-blur-md clip-angular">
        <button
          onClick={() => handleZoom(-0.5)}
          title="Zoom In"
          className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
        >
          <ZoomIn size={14} />
        </button>
        <button
          onClick={() => handleZoom(0.5)}
          title="Zoom Out"
          className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
        >
          <ZoomOut size={14} />
        </button>
        <button
          onClick={handleResetCamera}
          title="Reset View"
          className="p-1.5 hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
        >
          <RotateCcw size={14} />
        </button>
        <button
          onClick={toggleWireframe}
          title={isWireframe ? 'Shaded Mode' : 'Inspect Mesh Topology (Wireframe)'}
          className={`p-1.5 transition-all cursor-pointer ${
            isWireframe ? 'bg-[#6D28D9] text-white shadow-[0_0_8px_#6D28D9]' : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
        >
          <Eye size={14} />
        </button>
      </div>

      {/* Bottom Telemetry & Info Pill */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1 bg-[#0b0b10]/90 border border-white/10 backdrop-blur-md clip-angular">
          <span className="w-2 h-2 rounded-full bg-[#00F5D4] animate-pulse shadow-[0_0_8px_#00F5D4]" />
          <span suppressHydrationWarning className="text-[10px] font-mono text-white uppercase tracking-wider font-bold">
            HIGH-POLY VENOM // {polyCount.toLocaleString()} VERTS
          </span>
        </div>

        <button
          onClick={() => setIsAutoRotate(!isAutoRotate)}
          className={`px-2.5 py-1 text-[10px] font-mono uppercase border clip-angular transition-all cursor-pointer ${
            isAutoRotate
              ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/40 shadow-[0_0_8px_rgba(16,185,129,0.3)]'
              : 'bg-white/5 text-white/60 border-white/10'
          }`}
        >
          {isAutoRotate ? 'Auto-Orbit: ON' : 'Auto-Orbit: OFF'}
        </button>

        <button
          onClick={() => setShowReference(!showReference)}
          className="px-2.5 py-1 text-[10px] font-mono uppercase bg-[#6D28D9]/25 hover:bg-[#6D28D9]/40 text-[#A855F7] hover:text-white border border-[#6D28D9]/40 clip-angular transition-all cursor-pointer"
        >
          {showReference ? 'Hide Image' : 'Source Reveal Image'}
        </button>
      </div>

      {/* 360 Rotation Guidance Hint */}
      <div className="absolute top-3 left-3 z-10 pointer-events-none">
        <span className="text-[9px] font-mono uppercase px-2 py-0.5 bg-black/60 border border-white/10 text-white/60 clip-angular">
          DRAG TO ORBIT 360° • SCROLL TO ZOOM
        </span>
      </div>

      {/* Reference Image Modal Popover */}
      {showReference && (
        <div className="absolute top-12 right-3 z-30 w-72 bg-[#0B0B10]/95 border border-[#6D28D9]/50 p-2.5 shadow-2xl clip-angular backdrop-blur-xl">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10">
            <span className="text-[10px] font-mono font-bold text-white uppercase flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#00F5D4]" />
              Marvel Rivals Character Reveal
            </span>
            <button
              onClick={() => setShowReference(false)}
              className="text-xs text-[#5A5A6E] hover:text-white font-mono px-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <img
            src="/images/venom-rivals.png"
            alt="Marvel Rivals Venom Reference"
            className="w-full h-auto rounded border border-white/10 object-cover shadow-lg"
          />
          <p className="text-[9px] font-mono text-[#9E9EAE] mt-1.5 text-center leading-tight">
            Venom: Lethal Protector Character Reveal
          </p>
        </div>
      )}
    </div>
  );
}
