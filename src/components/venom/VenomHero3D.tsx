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
  const [usingFallback, setUsingFallback] = useState(true);
  const [showReference, setShowReference] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    let mixer: THREE.AnimationMixer | null = null;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.05);

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 450;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 4.6);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // Root groups
    const worldGroup = new THREE.Group();
    const venomBodyGroup = new THREE.Group();
    const tendrilGroup = new THREE.Group();
    worldGroup.add(venomBodyGroup);
    venomBodyGroup.add(tendrilGroup);
    scene.add(worldGroup);

    // Dynamic Tendrils Array for per-frame animation
    const tendrilMeshes: { mesh: THREE.Mesh; baseSpline: THREE.Vector3[]; speed: number; offset: number }[] = [];

    // Lighting (Cinematic Marvel Rivals Rim & Key Setup)
    const ambientLight = new THREE.AmbientLight(0x0f0f18, 1.8);
    scene.add(ambientLight);

    // Left Cyan-Blue Rim Light (From Marvel Rivals Character Reveal specular sheen)
    const leftCyanRim = new THREE.PointLight(0x00F5D4, 5.0, 30);
    leftCyanRim.position.set(-4.5, 3.0, -2.5);
    scene.add(leftCyanRim);

    // Right Electric Violet Rim Light
    const rightVioletRim = new THREE.PointLight(0x8B5CF6, 6.0, 30);
    rightVioletRim.position.set(4.5, 2.5, -2.5);
    scene.add(rightVioletRim);

    // Front Piercing Specular Key Light (Highlights White Spider & Eye Glyphs)
    const frontKey = new THREE.DirectionalLight(0xF5F5F5, 2.8);
    frontKey.position.set(0.5, 3.5, 4.5);
    scene.add(frontKey);

    // Low Toxic Under-Glow
    const bottomGlow = new THREE.PointLight(0x10B981, 2.0, 20);
    bottomGlow.position.set(0, -3.5, 2.0);
    scene.add(bottomGlow);

    // Materials
    // 1. Glossy Obsidian Symbiote Muscle Flesh
    const symbioteSkinMat = new THREE.MeshStandardMaterial({
      color: 0x07070b,
      roughness: 0.18,
      metalness: 0.88,
    });

    // 2. High-Contrast Piercing White Spider & Eye Material
    const whiteEmblemMat = new THREE.MeshBasicMaterial({
      color: 0xFFFFFF,
    });

    // 3. Predatory Bone Fangs Material
    const teethMat = new THREE.MeshStandardMaterial({
      color: 0xE8ECEF,
      roughness: 0.25,
      metalness: 0.1,
    });

    // 4. Reddish/Pink Symbiote Inner Gums
    const gumMat = new THREE.MeshStandardMaterial({
      color: 0x7A1426,
      roughness: 0.4,
      metalness: 0.2,
    });

    // =========================================================================
    // BUILD MARVEL RIVALS LETHAL PROTECTOR 3D SYMBIOTE MODEL
    // =========================================================================
    const buildMarvelRivalsVenom = () => {
      setUsingFallback(true);

      // --- A. TORSO & ABDOMEN (Massive broad V-taper) ---
      const torsoGeo = new THREE.CylinderGeometry(0.95, 0.58, 1.35, 24, 8);
      // Morph torso to match massive muscular chest and lats
      const tPos = torsoGeo.attributes.position;
      for (let i = 0; i < tPos.count; i++) {
        let x = tPos.getX(i);
        let y = tPos.getY(i);
        let z = tPos.getZ(i);

        // Flaring lats and deep chest depth
        if (y > 0) {
          x *= 1.3;
          if (z > 0) z *= 1.25; // Pecs protrusion
        } else {
          x *= 0.95;
          z *= 0.85; // Waist taper
        }
        tPos.setXYZ(i, x, y, z);
      }
      torsoGeo.computeVertexNormals();
      const torsoMesh = new THREE.Mesh(torsoGeo, symbioteSkinMat);
      torsoMesh.position.set(0, 0.15, -0.1);
      venomBodyGroup.add(torsoMesh);

      // --- B. ICONIC WHITE SPIDER CHEST EMBLEM ---
      // Spider central body
      const spiderBodyGeo = new THREE.ConeGeometry(0.28, 0.55, 6);
      spiderBodyGeo.rotateZ(Math.PI);
      const spiderBody = new THREE.Mesh(spiderBodyGeo, whiteEmblemMat);
      spiderBody.position.set(0, 0.35, 0.52);
      spiderBody.scale.set(1.2, 1, 0.2);
      venomBodyGroup.add(spiderBody);

      // Branching Spider Legs wrapping over chest & traps (8 legs)
      for (let legIdx = 0; legIdx < 4; legIdx++) {
        [-1, 1].forEach((side) => {
          const legPoints = [
            new THREE.Vector3(side * 0.12, 0.38 - legIdx * 0.08, 0.52),
            new THREE.Vector3(side * (0.35 + legIdx * 0.14), 0.45 - legIdx * 0.04, 0.48),
            new THREE.Vector3(side * (0.65 + legIdx * 0.18), 0.52 + legIdx * 0.06, 0.32),
            new THREE.Vector3(side * (0.85 + legIdx * 0.16), 0.65 + legIdx * 0.12, 0.1),
          ];
          const legCurve = new THREE.CatmullRomCurve3(legPoints);
          const legGeo = new THREE.TubeGeometry(legCurve, 16, 0.035 - legIdx * 0.004, 6, false);
          const legMesh = new THREE.Mesh(legGeo, whiteEmblemMat);
          venomBodyGroup.add(legMesh);
        });
      }

      // --- C. HUNCHED TRAPEZIUS & NECK ---
      const trapsGeo = new THREE.SphereGeometry(0.72, 16, 16);
      trapsGeo.scale(1.4, 0.9, 1.2);
      const trapsMesh = new THREE.Mesh(trapsGeo, symbioteSkinMat);
      trapsMesh.position.set(0, 0.82, -0.25);
      venomBodyGroup.add(trapsMesh);

      // --- D. VENOM HEAD & PREDATORY MAW ---
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.85, 0.25); // Forward thrust head position

      const headGeo = new THREE.SphereGeometry(0.55, 24, 24);
      // Shape alien jaw & cranium
      const hPos = headGeo.attributes.position;
      for (let i = 0; i < hPos.count; i++) {
        let x = hPos.getX(i);
        let y = hPos.getY(i);
        let z = hPos.getZ(i);

        // Elongate back cranium
        if (z < 0) {
          z *= 1.35;
          y += 0.08;
        }
        // Extended ferocious muzzle & jaw
        if (z > 0.1) {
          x *= 0.92;
          if (y < 0) {
            y *= 1.25; // Dropped lower jaw
            z *= 1.35; // Snout thrust
          }
        }
        hPos.setXYZ(i, x, y, z);
      }
      headGeo.computeVertexNormals();
      const headMesh = new THREE.Mesh(headGeo, symbioteSkinMat);
      headGroup.add(headMesh);

      // Inner Red Gums
      const mouthGeo = new THREE.TorusGeometry(0.3, 0.07, 8, 16, Math.PI);
      mouthGeo.rotateX(Math.PI / 2);
      const mouthMesh = new THREE.Mesh(mouthGeo, gumMat);
      mouthMesh.position.set(0, -0.16, 0.42);
      headGroup.add(mouthMesh);

      // Distinctive Marvel Rivals Jagged White Angular Eyes
      [-1, 1].forEach((side) => {
        const eyeShape = new THREE.BufferGeometry();
        const eyeVerts = new Float32Array([
          side * 0.12, 0.24, 0.48,
          side * 0.44, 0.12, 0.36,
          side * 0.28, -0.02, 0.46,

          side * 0.44, 0.12, 0.36,
          side * 0.52, 0.02, 0.32,
          side * 0.28, -0.02, 0.46,

          side * 0.28, -0.02, 0.46,
          side * 0.52, 0.02, 0.32,
          side * 0.22, -0.14, 0.44,
        ]);
        eyeShape.setAttribute('position', new THREE.BufferAttribute(eyeVerts, 3));
        eyeShape.computeVertexNormals();
        const eyeMesh = new THREE.Mesh(eyeShape, whiteEmblemMat);
        headGroup.add(eyeMesh);
      });

      // Rows of Razor Teeth (Upper & Lower Fangs)
      const toothGeo = new THREE.ConeGeometry(0.025, 0.14, 5);
      toothGeo.rotateX(Math.PI);
      for (let i = -7; i <= 7; i++) {
        const uTooth = new THREE.Mesh(toothGeo, teethMat);
        const a = (i / 7) * 0.95;
        uTooth.position.set(Math.sin(a) * 0.34, -0.15 - Math.abs(i) * 0.015, Math.cos(a) * 0.45);
        uTooth.rotation.z = -a * 0.35;
        headGroup.add(uTooth);

        const lTooth = new THREE.Mesh(toothGeo, teethMat);
        lTooth.rotation.x = 0;
        lTooth.position.set(Math.sin(a) * 0.3, -0.32 + Math.abs(i) * 0.015, Math.cos(a) * 0.42);
        lTooth.rotation.z = a * 0.3;
        headGroup.add(lTooth);
      }

      venomBodyGroup.add(headGroup);

      // --- E. MASSIVE MUSCULAR SHOULDERS & CLAWED ARMS ---
      [-1, 1].forEach((side) => {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 1.15, 0.65, -0.05);

        // Huge Deltoid Shoulder
        const shoulderGeo = new THREE.SphereGeometry(0.48, 16, 16);
        shoulderGeo.scale(1.1, 1.25, 1.1);
        const shoulderMesh = new THREE.Mesh(shoulderGeo, symbioteSkinMat);
        armGroup.add(shoulderMesh);

        // White spider shoulder patch
        const shoulderPatchGeo = new THREE.BufferGeometry();
        const patchVerts = new Float32Array([
          0, 0.4, 0.2,
          side * 0.3, 0.1, 0.3,
          0, -0.2, 0.35,
        ]);
        shoulderPatchGeo.setAttribute('position', new THREE.BufferAttribute(patchVerts, 3));
        shoulderPatchGeo.computeVertexNormals();
        const shoulderPatch = new THREE.Mesh(shoulderPatchGeo, whiteEmblemMat);
        armGroup.add(shoulderPatch);

        // Massive Bicep / Tricep Upper Arm (Angled forward)
        const bicepGeo = new THREE.CylinderGeometry(0.36, 0.32, 0.85, 16);
        const bicepMesh = new THREE.Mesh(bicepGeo, symbioteSkinMat);
        bicepMesh.position.set(side * 0.32, -0.45, 0.28);
        bicepMesh.rotation.z = side * -0.55;
        bicepMesh.rotation.x = 0.55;
        armGroup.add(bicepMesh);

        // Powerful Forearm (Flexing forward menacingly)
        const forearmGeo = new THREE.CylinderGeometry(0.34, 0.28, 0.95, 16);
        const forearmMesh = new THREE.Mesh(forearmGeo, symbioteSkinMat);
        forearmMesh.position.set(side * 0.65, -0.95, 0.8);
        forearmMesh.rotation.z = side * -0.75;
        forearmMesh.rotation.x = 0.95;
        armGroup.add(forearmMesh);

        // Symbiote Clawed Hand with Spreading Fingers
        const handGroup = new THREE.Group();
        handGroup.position.set(side * 0.85, -1.35, 1.15);

        const palmGeo = new THREE.SphereGeometry(0.24, 12, 12);
        palmGeo.scale(1.3, 0.6, 1.1);
        const palmMesh = new THREE.Mesh(palmGeo, symbioteSkinMat);
        handGroup.add(palmMesh);

        // 5 Lethal Claws / Fingers spread wide towards screen
        for (let f = -2; f <= 2; f++) {
          const fingerPoints = [
            new THREE.Vector3(side * f * 0.08, 0, 0.1),
            new THREE.Vector3(side * f * 0.12, -0.08, 0.28),
            new THREE.Vector3(side * f * 0.16, -0.14, 0.46),
          ];
          const fCurve = new THREE.CatmullRomCurve3(fingerPoints);
          const fGeo = new THREE.TubeGeometry(fCurve, 8, 0.045, 6, false);
          const fMesh = new THREE.Mesh(fGeo, symbioteSkinMat);
          handGroup.add(fMesh);
        }

        armGroup.add(handGroup);
        venomBodyGroup.add(armGroup);
      });

      // --- F. CROUCHED ATHLETIC LEGS (Grounded Power Stance) ---
      [-1, 1].forEach((side) => {
        const legGroup = new THREE.Group();
        legGroup.position.set(side * 0.55, -0.45, -0.15);

        // Thigh / Quadriceps (Flared wide in crouch)
        const thighGeo = new THREE.CylinderGeometry(0.44, 0.35, 1.0, 16);
        const thighMesh = new THREE.Mesh(thighGeo, symbioteSkinMat);
        thighMesh.position.set(side * 0.35, -0.35, -0.15);
        thighMesh.rotation.z = side * -0.65;
        thighMesh.rotation.x = -0.4;
        legGroup.add(thighMesh);

        // Muscular Calf
        const calfGeo = new THREE.CylinderGeometry(0.36, 0.28, 0.95, 16);
        const calfMesh = new THREE.Mesh(calfGeo, symbioteSkinMat);
        calfMesh.position.set(side * 0.55, -0.95, 0.12);
        calfMesh.rotation.z = side * 0.25;
        calfMesh.rotation.x = 0.55;
        legGroup.add(calfMesh);

        venomBodyGroup.add(legGroup);
      });

      // --- G. ERUPTING SYMBIOTE TENDRILS (Marvel Rivals signature looping tendrils) ---
      // Generating 14 thick looping tendrils curling from upper back, shoulders, and wrists
      const tendrilConfigs = [
        // Upper Back Arch Tendrils
        { start: new THREE.Vector3(-0.4, 0.9, -0.4), mid1: new THREE.Vector3(-0.9, 1.5, -0.2), mid2: new THREE.Vector3(-1.4, 1.2, 0.4), end: new THREE.Vector3(-1.8, 0.8, 0.8), speed: 2.1, offset: 0 },
        { start: new THREE.Vector3(0.4, 0.9, -0.4), mid1: new THREE.Vector3(0.9, 1.5, -0.2), mid2: new THREE.Vector3(1.4, 1.2, 0.4), end: new THREE.Vector3(1.8, 0.8, 0.8), speed: 2.4, offset: 1.5 },
        { start: new THREE.Vector3(0, 1.1, -0.5), mid1: new THREE.Vector3(0.2, 1.7, -0.2), mid2: new THREE.Vector3(-0.3, 1.8, 0.2), end: new THREE.Vector3(0.1, 1.4, 0.7), speed: 1.8, offset: 3.1 },
        { start: new THREE.Vector3(-0.6, 0.8, -0.3), mid1: new THREE.Vector3(-1.3, 1.1, -0.5), mid2: new THREE.Vector3(-1.6, 0.6, -0.1), end: new THREE.Vector3(-1.5, 0.1, 0.5), speed: 2.7, offset: 0.8 },
        { start: new THREE.Vector3(0.6, 0.8, -0.3), mid1: new THREE.Vector3(1.3, 1.1, -0.5), mid2: new THREE.Vector3(1.6, 0.6, -0.1), end: new THREE.Vector3(1.5, 0.1, 0.5), speed: 2.5, offset: 2.2 },
        // Arm Wrapping Loops
        { start: new THREE.Vector3(-1.2, 0.4, 0.2), mid1: new THREE.Vector3(-1.6, 0.7, 0.6), mid2: new THREE.Vector3(-1.4, -0.2, 0.9), end: new THREE.Vector3(-1.1, -0.6, 1.2), speed: 3.0, offset: 4.1 },
        { start: new THREE.Vector3(1.2, 0.4, 0.2), mid1: new THREE.Vector3(1.6, 0.7, 0.6), mid2: new THREE.Vector3(1.4, -0.2, 0.9), end: new THREE.Vector3(1.1, -0.6, 1.2), speed: 2.8, offset: 5.0 },
      ];

      tendrilConfigs.forEach((cfg) => {
        const splinePoints = [cfg.start, cfg.mid1, cfg.mid2, cfg.end];
        const splineCurve = new THREE.CatmullRomCurve3(splinePoints);
        const tubeGeo = new THREE.TubeGeometry(splineCurve, 32, 0.045, 8, false);
        const tendrilMesh = new THREE.Mesh(tubeGeo, symbioteSkinMat);
        tendrilGroup.add(tendrilMesh);

        tendrilMeshes.push({
          mesh: tendrilMesh,
          baseSpline: splinePoints,
          speed: cfg.speed,
          offset: cfg.offset,
        });
      });

      // Overall stance scale & grounding
      venomBodyGroup.scale.set(1.05, 1.05, 1.05);
      venomBodyGroup.position.set(0, -0.15, 0);

      setLoading(false);
    };

    // --- DRACO / GLTF LOADER (If User Supplies Custom Model) ---
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.8 / (maxDim || 1);
        model.scale.set(scale, scale, scale);
        model.position.sub(center.multiplyScalar(scale));

        venomBodyGroup.add(model);

        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const idleAction = mixer.clipAction(gltf.animations[0]);
          idleAction.play();
        }

        setUsingFallback(false);
        setLoading(false);
      },
      undefined,
      () => {
        // Automatically build the Marvel Rivals Lethal Protector model
        buildMarvelRivalsVenom();
      }
    );

    // --- INTERACTIVE MOUSE TRACKING & ORBIT ROTATION ---
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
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
        targetYaw += deltaX * 0.012;
        targetPitch += deltaY * 0.008;
        targetPitch = Math.max(-0.6, Math.min(0.6, targetPitch));
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp);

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

    // --- RENDER & SIMULATION LOOP ---
    let lastTime = performance.now();
    let startTime = performance.now();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        // 1. Idle breathing pulsation (Massive chest heave & trap expansion)
        const breathe = Math.sin(elapsed * 2.2) * 0.025;
        const chestExpand = 1 + Math.sin(elapsed * 2.2) * 0.018;
        venomBodyGroup.scale.set(1.05 * chestExpand, 1.05 + breathe * 0.4, 1.05 * chestExpand);

        // 2. Interactive Yaw / Pitch smoothing
        const reactiveMouseYaw = isDragging ? targetYaw : cursorX * 0.45;
        const reactiveMousePitch = isDragging ? targetPitch : -cursorY * 0.25;

        worldGroup.rotation.y += (reactiveMouseYaw - worldGroup.rotation.y) * 0.08;
        worldGroup.rotation.x += (reactiveMousePitch - worldGroup.rotation.x) * 0.08;

        // 3. Dynamic Symbiote Tendril Undulation
        tendrilMeshes.forEach((t) => {
          const wave = Math.sin(elapsed * t.speed + t.offset) * 0.06;
          t.mesh.rotation.z = wave * 0.8;
          t.mesh.rotation.y = Math.cos(elapsed * t.speed * 0.8 + t.offset) * 0.08;
        });

        // 4. Subtle Rim Light Orbit
        leftCyanRim.position.x = -4.5 + Math.sin(elapsed * 0.6) * 0.5;
        rightVioletRim.position.x = 4.5 + Math.cos(elapsed * 0.6) * 0.5;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      resizeObserver.disconnect();
      dracoLoader.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        className="w-full h-full min-h-[340px] cursor-grab active:cursor-grabbing"
        title="Click & Drag to rotate 3D Venom in 360°"
      />

      {/* Loading Skeleton */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050507]/90 z-20 backdrop-blur-sm pointer-events-none">
          <div className="w-12 h-12 border-2 border-[#6D28D9] border-t-white rounded-full animate-spin mb-3 shadow-[0_0_15px_#6D28D9]" />
          <p className="text-xs font-mono text-white tracking-widest uppercase">
            Sculpting Symbiote Mesh...
          </p>
        </div>
      )}

      {/* Telemetry Pill & Reference Toggle */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
        <div className="flex items-center gap-2 px-2.5 py-1 bg-[#0b0b10]/85 border border-white/10 backdrop-blur-md clip-angular">
          <span className="w-2 h-2 rounded-full bg-[#00F5D4] animate-pulse shadow-[0_0_8px_#00F5D4]" />
          <span className="text-[10px] font-mono text-white/90 uppercase tracking-wider">
            MARVEL RIVALS // LETHAL PROTECTOR 3D
          </span>
        </div>

        <button
          onClick={() => setShowReference(!showReference)}
          className="px-2.5 py-1 text-[10px] font-mono uppercase bg-[#6D28D9]/25 hover:bg-[#6D28D9]/40 text-[#A855F7] hover:text-white border border-[#6D28D9]/40 clip-angular transition-all cursor-pointer"
        >
          {showReference ? 'Hide Reference' : 'View Source Image'}
        </button>
      </div>

      {/* 360 Rotation Guidance Hint */}
      <div className="absolute top-3 right-3 z-10 pointer-events-none">
        <span className="text-[9px] font-mono uppercase px-2 py-0.5 bg-black/60 border border-white/10 text-white/60 clip-angular">
          DRAG TO ROTATE 360°
        </span>
      </div>

      {/* Reference Image Modal Popover */}
      {showReference && (
        <div className="absolute top-10 right-3 z-30 w-64 bg-[#0B0B10] border border-[#6D28D9]/50 p-2 shadow-2xl clip-angular">
          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10">
            <span className="text-[10px] font-mono font-bold text-white uppercase">Reference Character</span>
            <button
              onClick={() => setShowReference(false)}
              className="text-[10px] text-[#5A5A6E] hover:text-white font-mono"
            >
              ✕
            </button>
          </div>
          <img
            src="/images/venom-rivals.png"
            alt="Marvel Rivals Venom Reference"
            className="w-full h-auto rounded border border-white/10 object-cover"
          />
          <p className="text-[9px] font-mono text-[#9E9EAE] mt-1.5 text-center">
            Marvel Rivals: Venom Lethal Protector
          </p>
        </div>
      )}
    </div>
  );
}
