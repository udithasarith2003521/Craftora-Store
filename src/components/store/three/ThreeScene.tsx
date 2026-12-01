'use client';

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ThreeSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}

// Deterministic Pseudo-Random Number Generator
function createPRNG(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// ----------------------------------------------------
// 1. Layer 3: Multi-Band 3D Star & Particle Field
// ----------------------------------------------------
function StarField({
  scrollProgressRef,
  pointerRef,
  isMobile,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}) {
  const pointsRefFar = useRef<THREE.Points>(null);
  const pointsRefMid = useRef<THREE.Points>(null);
  const pointsRefNear = useRef<THREE.Points>(null);

  // Scaled particle counts for high performance
  const counts = useMemo(
    () => ({
      far: isMobile ? 120 : 450,
      mid: isMobile ? 60 : 220,
      near: isMobile ? 20 : 70,
    }),
    [isMobile]
  );

  // Far Band: Tiny, dim, wide depth
  const farData = useMemo(() => {
    const prng = createPRNG(101);
    const pos = new Float32Array(counts.far * 3);
    for (let i = 0; i < counts.far; i++) {
      pos[i * 3] = (prng() - 0.5) * 50;
      pos[i * 3 + 1] = (prng() - 0.5) * 40;
      pos[i * 3 + 2] = -10 - prng() * 40;
    }
    return pos;
  }, [counts.far]);

  // Mid Band: Cyan & Faint Violet mix (85% cyan-blue, 15% violet)
  const midData = useMemo(() => {
    const prng = createPRNG(202);
    const pos = new Float32Array(counts.mid * 3);
    const colors = new Float32Array(counts.mid * 3);
    const cyan = new THREE.Color('#22D3EE');
    const blue = new THREE.Color('#3B82F6');
    const violet = new THREE.Color('#A78BFA');

    for (let i = 0; i < counts.mid; i++) {
      pos[i * 3] = (prng() - 0.5) * 40;
      pos[i * 3 + 1] = (prng() - 0.5) * 35;
      pos[i * 3 + 2] = -5 - prng() * 25;

      const rand = prng();
      const col = rand > 0.85 ? violet : rand > 0.4 ? cyan : blue;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    return { pos, colors };
  }, [counts.mid]);

  // Near Band: Larger, glowing cyan & bright blue
  const nearData = useMemo(() => {
    const prng = createPRNG(303);
    const pos = new Float32Array(counts.near * 3);
    for (let i = 0; i < counts.near; i++) {
      pos[i * 3] = (prng() - 0.5) * 30;
      pos[i * 3 + 1] = (prng() - 0.5) * 25;
      pos[i * 3 + 2] = prng() * 5 - 10;
    }
    return pos;
  }, [counts.near]);

  useFrame((state, delta) => {
    const scroll = scrollProgressRef.current;
    const px = isMobile ? 0 : pointerRef.current.x;
    const py = isMobile ? 0 : pointerRef.current.y;

    // Smooth camera drift based on scroll and pointer
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      px * 1.5,
      delta * 2.5
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      -py * 1.5,
      delta * 2.5
    );

    // Forward travel drift on scroll
    if (pointsRefFar.current) {
      pointsRefFar.current.rotation.y = state.clock.getElapsedTime() * 0.015;
      pointsRefFar.current.position.z = scroll * 8;
    }
    if (pointsRefMid.current) {
      pointsRefMid.current.rotation.y = state.clock.getElapsedTime() * 0.025;
      pointsRefMid.current.position.z = scroll * 15;
    }
    if (pointsRefNear.current) {
      pointsRefNear.current.rotation.y = state.clock.getElapsedTime() * 0.04;
      pointsRefNear.current.position.z = scroll * 22;
    }
  });

  return (
    <group>
      {/* Far Band */}
      <points ref={pointsRefFar}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={counts.far}
            array={farData}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          color="#38BDF8"
          transparent
          opacity={0.35}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Mid Band */}
      <points ref={pointsRefMid}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={counts.mid}
            array={midData.pos}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={counts.mid}
            array={midData.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          vertexColors
          transparent
          opacity={0.65}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Near Band */}
      <points ref={pointsRefNear}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={counts.near}
            array={nearData}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.16}
          color="#22D3EE"
          transparent
          opacity={0.8}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// ----------------------------------------------------
// 2. Layer 4: Floating Geometric Wireframes in Distance
// ----------------------------------------------------
function FloatingShapes({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const icoRef = useRef<THREE.Mesh>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const octaRef = useRef<THREE.Mesh>(null);
  const knotRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const scroll = scrollProgressRef.current;

    if (icoRef.current) {
      icoRef.current.rotation.x = time * 0.12;
      icoRef.current.rotation.y = time * 0.15;
      icoRef.current.position.y = 8 + Math.sin(time * 0.5) * 0.5 - scroll * 4;
    }
    if (torusRef.current) {
      torusRef.current.rotation.x = time * 0.1;
      torusRef.current.rotation.z = time * 0.08;
      torusRef.current.position.y = -6 + Math.cos(time * 0.4) * 0.5 - scroll * 5;
    }
    if (octaRef.current) {
      octaRef.current.rotation.y = time * 0.18;
      octaRef.current.rotation.z = time * 0.14;
      octaRef.current.position.y = 2 + Math.sin(time * 0.6 + 1) * 0.4 - scroll * 3;
    }
    if (knotRef.current) {
      knotRef.current.rotation.x = time * 0.09;
      knotRef.current.rotation.y = time * 0.07;
      knotRef.current.position.y = -10 + Math.sin(time * 0.3 + 2) * 0.6 - scroll * 6;
    }
  });

  return (
    <group>
      {/* 1. Wireframe Icosahedron (Top Right - Cyan/Blue) */}
      <mesh ref={icoRef} position={[16, 8, -25]}>
        <icosahedronGeometry args={[2.5, 1]} />
        <meshBasicMaterial
          wireframe
          color="#00B4FF"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 2. Wireframe Torus (Bottom Left - Faint Violet Accent) */}
      <mesh ref={torusRef} position={[-18, -6, -30]}>
        <torusGeometry args={[3, 0.8, 12, 28]} />
        <meshBasicMaterial
          wireframe
          color="#8B5CF6"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 3. Wireframe Octahedron (Mid Left - Electric Cyan) */}
      <mesh ref={octaRef} position={[-15, 3, -22]}>
        <octahedronGeometry args={[2.2, 0]} />
        <meshBasicMaterial
          wireframe
          color="#22D3EE"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 4. Wireframe Torus Knot (Deep Center Right - Deep Blue) */}
      <mesh ref={knotRef} position={[14, -10, -32]}>
        <torusKnotGeometry args={[2.2, 0.5, 48, 8]} />
        <meshBasicMaterial
          wireframe
          color="#2563EB"
          transparent
          opacity={0.13}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

// ----------------------------------------------------
// 3. Canvas Scene Wrapper with DPR Cap & Visibility Pause
// ----------------------------------------------------
export default function ThreeScene({
  scrollProgressRef,
  pointerRef,
  isMobile,
}: ThreeSceneProps) {
  const [isTabVisible, setIsTabVisible] = React.useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none">
      <Canvas
        frameloop={isTabVisible ? 'always' : 'never'}
        camera={{ position: [0, 0, 10], fov: 60, near: 0.1, far: 100 }}
        dpr={typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1}
        gl={{
          antialias: !isMobile,
          powerPreference: 'high-performance',
          alpha: true,
          depth: false,
          stencil: false,
        }}
        style={{ pointerEvents: 'none' }}
      >
        <StarField
          scrollProgressRef={scrollProgressRef}
          pointerRef={pointerRef}
          isMobile={isMobile}
        />
        <FloatingShapes scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </div>
  );
}
