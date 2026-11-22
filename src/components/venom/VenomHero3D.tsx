'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

interface VenomHero3DProps {
  className?: string;
  modelUrl?: string;
}

export function VenomHero3D({ className = '', modelUrl = '/models/venom.glb' }: VenomHero3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [modelStatus, setModelStatus] = useState<string>('Initializing Symbiote Core...');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    let mixer: THREE.AnimationMixer | null = null;
    let venomGroup = new THREE.Group();
    let tendrilGroup = new THREE.Group();
    let scrollY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.08);

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 340;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // 2. Symbiote Rim & Key Lighting
    // Ambient fill
    const ambientLight = new THREE.AmbientLight(0x0b0b10, 1.2);
    scene.add(ambientLight);

    // Left Rim Light - Deep Symbiote Purple
    const leftRimLight = new THREE.PointLight(0x6D28D9, 6, 25);
    leftRimLight.position.set(-3.5, 2.5, -2.5);
    scene.add(leftRimLight);

    // Right Rim Light - Piercing White Eye Specular
    const rightRimLight = new THREE.PointLight(0xF5F5F5, 4.5, 25);
    rightRimLight.position.set(3.5, 2, -2);
    scene.add(rightRimLight);

    // Bottom Toxic Green Energy Well
    const toxicUnderLight = new THREE.PointLight(0x10B981, 2.2, 18);
    toxicUnderLight.position.set(0, -3, 1.5);
    scene.add(toxicUnderLight);

    // Front Key Light
    const frontKeyLight = new THREE.DirectionalLight(0x3B1D6E, 2.0);
    frontKeyLight.position.set(0, 2, 4);
    scene.add(frontKeyLight);

    scene.add(venomGroup);
    venomGroup.add(tendrilGroup);

    // 3. Fallback Procedural Venom Sculpture Generator
    const buildProceduralVenom = () => {
      setUsingFallback(true);
      setModelStatus('Venom Symbiote Mesh active (Custom /public/models/venom.glb supported)');

      // Organic Glossy Black Obsidian Symbiote Material
      const symbioteMat = new THREE.MeshStandardMaterial({
        color: 0x060609,
        metalness: 0.85,
        roughness: 0.18,
      });

      // Emissive White Eye Material
      const eyeMat = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
      });

      // Bone/Fang Material
      const toothMat = new THREE.MeshStandardMaterial({
        color: 0xE8E8EE,
        roughness: 0.3,
        metalness: 0.1,
      });

      // Main Head / Cranium
      const headGeo = new THREE.SphereGeometry(1, 32, 32);
      // Deform sphere slightly into aggressive alien skull
      const pos = headGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);

        // Elongate back of cranium
        if (z < 0) {
          z *= 1.35;
          y += 0.1;
        }
        // Narrow the snout & taper lower jaw
        if (z > 0.3) {
          x *= 0.85;
          if (y < 0) {
            y *= 1.15;
            x *= 0.88;
          }
        }
        pos.setXYZ(i, x, y, z);
      }
      headGeo.computeVertexNormals();

      const headMesh = new THREE.Mesh(headGeo, symbioteMat);
      venomGroup.add(headMesh);

      // Symbiote Left Angular Eye
      const eyeGeo = new THREE.BufferGeometry();
      const leftEyeVerts = new Float32Array([
        // Upper jagged arc & lower curved boundary
        -0.2, 0.45, 0.85,
        -0.65, 0.38, 0.65,
        -0.45, 0.15, 0.85,

        -0.65, 0.38, 0.65,
        -0.78, 0.05, 0.60,
        -0.45, 0.15, 0.85,

        -0.45, 0.15, 0.85,
        -0.78, 0.05, 0.60,
        -0.35, -0.05, 0.86,
      ]);
      eyeGeo.setAttribute('position', new THREE.BufferAttribute(leftEyeVerts, 3));
      eyeGeo.computeVertexNormals();
      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.scale.set(1.05, 1.05, 1.05);
      venomGroup.add(leftEye);

      // Symbiote Right Angular Eye
      const rightEyeGeo = new THREE.BufferGeometry();
      const rightEyeVerts = new Float32Array([
        0.2, 0.45, 0.85,
        0.45, 0.15, 0.85,
        0.65, 0.38, 0.65,

        0.65, 0.38, 0.65,
        0.45, 0.15, 0.85,
        0.78, 0.05, 0.60,

        0.45, 0.15, 0.85,
        0.35, -0.05, 0.86,
        0.78, 0.05, 0.60,
      ]);
      rightEyeGeo.setAttribute('position', new THREE.BufferAttribute(rightEyeVerts, 3));
      rightEyeGeo.computeVertexNormals();
      const rightEye = new THREE.Mesh(rightEyeGeo, eyeMat);
      rightEye.scale.set(1.05, 1.05, 1.05);
      venomGroup.add(rightEye);

      // Jagged Predatory Fangs (Upper & Lower Jaw Teeth)
      const toothGeo = new THREE.ConeGeometry(0.04, 0.22, 6);
      toothGeo.rotateX(Math.PI);

      // Upper Jaw teeth curve
      for (let i = -5; i <= 5; i++) {
        const angle = (i / 5) * 0.9;
        const tooth = new THREE.Mesh(toothGeo, toothMat);
        const radius = 0.82;
        tooth.position.set(
          Math.sin(angle) * 0.45,
          -0.28 - Math.abs(i) * 0.025,
          Math.cos(angle) * radius + 0.05
        );
        tooth.rotation.z = -angle * 0.4;
        tooth.rotation.x = 0.2;
        venomGroup.add(tooth);
      }

      // Lower Jaw teeth curve
      const lowerToothGeo = new THREE.ConeGeometry(0.035, 0.2, 6);
      for (let i = -4; i <= 4; i++) {
        const angle = (i / 4) * 0.8;
        const tooth = new THREE.Mesh(lowerToothGeo, toothMat);
        tooth.position.set(
          Math.sin(angle) * 0.38,
          -0.55 + Math.abs(i) * 0.02,
          Math.cos(angle) * 0.78 + 0.05
        );
        tooth.rotation.z = angle * 0.3;
        tooth.rotation.x = -0.2;
        venomGroup.add(tooth);
      }

      // Orbiting Symbiote Ooze Splines (Tendrils)
      for (let t = 0; t < 6; t++) {
        const curvePoints: THREE.Vector3[] = [];
        const baseRadius = 1.35 + (t % 3) * 0.2;
        const baseAngle = (t / 6) * Math.PI * 2;
        for (let p = 0; p < 8; p++) {
          const a = baseAngle + (p / 7) * Math.PI * 1.5;
          curvePoints.push(
            new THREE.Vector3(
              Math.cos(a) * (baseRadius + Math.sin(p) * 0.2),
              -1.0 + (p / 7) * 2.2,
              Math.sin(a) * (baseRadius + Math.cos(p) * 0.2)
            )
          );
        }
        const spline = new THREE.CatmullRomCurve3(curvePoints);
        const tubeGeo = new THREE.TubeGeometry(spline, 24, 0.025, 6, false);
        const tendrilMesh = new THREE.Mesh(tubeGeo, symbioteMat);
        tendrilGroup.add(tendrilMesh);
      }

      setLoading(false);
    };

    // 4. Attempt to Load Custom GLTF/GLB with DRACOLoader
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;

        // Auto-scale and center loaded model
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.4 / (maxDim || 1);
        model.scale.set(scale, scale, scale);
        model.position.sub(center.multiplyScalar(scale));

        // Inject symbiote specular materials to loaded mesh
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            if (mesh.material) {
              const mat = mesh.material as THREE.MeshStandardMaterial;
              mat.roughness = Math.min(mat.roughness, 0.35);
              mat.metalness = Math.max(mat.metalness, 0.6);
            }
          }
        });

        venomGroup.add(model);

        // Handle native animations in the GLTF
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const idleAction = mixer.clipAction(gltf.animations[0]);
          idleAction.play();
        }

        setModelStatus('Venom GLB Model Mounted');
        setLoading(false);
      },
      undefined,
      (err) => {
        // Graceful fallback when GLB is not yet placed
        console.warn(`[VenomHero3D] Model at ${modelUrl} not found or failed. Activating procedural Venom bust.`, err);
        buildProceduralVenom();
      }
    );

    // 5. Mouse tracking & Scroll Parallax Listeners
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseX = x;
      mouseY = y;
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 6. Resize Observer
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || 300;
      const newH = container.clientHeight || 340;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 7. Render Animation Loop
    let lastTime = performance.now();
    let startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      if (mixer) {
        mixer.update(delta);
      }

      if (!prefersReducedMotion) {
        // Idle breathing and organic oscillation
        const breath = Math.sin(elapsed * 1.8) * 0.04;
        const breathScale = 1 + Math.sin(elapsed * 1.5) * 0.015;
        venomGroup.scale.set(breathScale, breathScale + breath * 0.2, breathScale);

        // Subtly track mouse cursor
        targetRotY = mouseX * 0.55;
        targetRotX = -mouseY * 0.35;

        venomGroup.rotation.y += (targetRotY - venomGroup.rotation.y) * 0.06;
        venomGroup.rotation.x += (targetRotX - venomGroup.rotation.x) * 0.06;

        // Scroll parallax offset
        venomGroup.position.y = breath - (scrollY * 0.0006);

        // Rotate tendrils
        tendrilGroup.rotation.y = elapsed * 0.35;
        tendrilGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.15;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      dracoLoader.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* 3D Canvas Mount Point */}
      <div ref={mountRef} className="w-full h-full min-h-[300px] cursor-grab active:cursor-grabbing" />

      {/* Loading Skeleton / Status Badge */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050507]/90 z-20 backdrop-blur-sm pointer-events-none">
          <div className="w-12 h-12 border-2 border-[#6D28D9] border-t-white rounded-full animate-spin mb-3 shadow-[0_0_15px_#6D28D9]" />
          <p className="text-xs font-mono text-white tracking-widest uppercase">
            Bonding Symbiote...
          </p>
        </div>
      )}

      {/* Subtle Model Telemetry Pill */}
      <div className="absolute bottom-2 left-3 z-10 pointer-events-none flex items-center gap-2 px-2.5 py-1 rounded bg-[#0b0b10]/80 border border-white/10 backdrop-blur-md">
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
        <span className="text-[10px] font-mono text-white/70">
          {usingFallback ? 'SYMBIOTE CORE • LIVE 3D' : 'VENOM 3D • GLB SYNCED'}
        </span>
      </div>
    </div>
  );
}
