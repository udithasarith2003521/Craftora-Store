'use client';

/**
 * Hero 3D centrepiece: a floating stack of glossy black "layer" plates
 * (echoing the Craftora layers mark) with lime edges, a lime light core,
 * rim lighting, bloom and drifting particles.
 *
 * Tweak the look here:
 *   - LAYERS: number / spacing / size of plates
 *   - colours come from the --scene-rim / --scene-body CSS variables (globals.css)
 */

import { useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Edges, Environment, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';

export interface Scene3DProps {
  /** pointer position in -1..1 (window space) */
  pointer: MutableRefObject<{ x: number; y: number }>;
  /** render loop on/off (off-screen or hidden tab) */
  active: boolean;
  /** fewer particles, no bloom */
  lite?: boolean;
}

const LAYERS = [
  { y: 0.62, size: 2.0 },
  { y: 0.0, size: 2.45 },
  { y: -0.62, size: 2.9 },
];

function cssColor(name: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function LayerStack({ pointer, rim, body }: { pointer: Scene3DProps['pointer']; rim: string; body: string }) {
  const group = useRef<THREE.Group>(null);
  const plates = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);
    const p = pointer.current;
    const k = 1 - Math.pow(0.001, delta); // frame-rate independent smoothing

    // idle spin + scroll-driven rotation + mouse parallax tilt
    const targetY = t * 0.18 + scroll * Math.PI * 0.9 + p.x * 0.45;
    const targetX = 0.38 + p.y * 0.22 + scroll * 0.35;
    g.rotation.y += (targetY - g.rotation.y) * k * 0.6;
    g.rotation.x += (targetX - g.rotation.x) * k * 0.6;
    g.position.y += (Math.sin(t * 0.8) * 0.12 - scroll * 1.6 - g.position.y) * k;
    g.position.x += (p.x * 0.25 - g.position.x) * k * 0.5;

    // plates breathe apart slightly as you scroll
    plates.current.forEach((pl, i) => {
      if (!pl) return;
      const base = LAYERS[i].y * (1 + scroll * 0.55);
      pl.position.y += (base + Math.sin(t * 1.1 + i) * 0.04 - pl.position.y) * k;
      pl.rotation.y = Math.sin(t * 0.4 + i * 0.8) * 0.08;
    });
  });

  return (
    <group ref={group} rotation={[0.38, 0, 0]}>
      {LAYERS.map((l, i) => (
        <group key={i} ref={(el) => {
            plates.current[i] = el;
          }} position={[0, l.y, 0]}>
          <RoundedBox
            args={[l.size, 0.16, l.size]}
            radius={0.06}
            smoothness={4}
            rotation={[0, Math.PI / 4, 0]}
          >
            <meshPhysicalMaterial
              color={body}
              metalness={0.55}
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.08}
              reflectivity={0.9}
              envMapIntensity={1.4}
            />
            <Edges threshold={20} color={rim} />
          </RoundedBox>
          {/* thin emissive light sheet under each plate — this is what blooms */}
          <mesh position={[0, -0.12, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <planeGeometry args={[l.size * 0.92, l.size * 0.92]} />
            <meshBasicMaterial
              color={rim}
              transparent
              opacity={0.22 - i * 0.04}
              toneMapped={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Scene3D({ pointer, active, lite = false }: Scene3DProps) {
  const { rim, body } = useMemo(
    () => ({ rim: cssColor('--scene-rim', '#c6ff00'), body: cssColor('--scene-body', '#0b0b0b') }),
    []
  );

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, lite ? 1.25 : 1.75]}
      camera={{ position: [0, 0.4, 7.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden
    >
      <ambientLight intensity={0.15} />
      {/* lime rim light from behind + cool key from top-right */}
      <pointLight position={[-2.5, 1.5, -3]} intensity={40} color={rim} distance={12} />
      <pointLight position={[2.8, -1.2, -2.5]} intensity={18} color={rim} distance={10} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#ffffff" />

      {/* offline studio environment for glossy reflections (no HDR download) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -2]} scale={[10, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} color={rim} />
        <Lightformer form="ring" intensity={1.2} position={[4, 2, 3]} scale={2} color="#ffffff" />
      </Environment>

      <LayerStack pointer={pointer} rim={rim} body={body} />

      <Sparkles
        count={lite ? 40 : 90}
        scale={[9, 6, 6]}
        size={lite ? 2 : 2.6}
        speed={0.25}
        opacity={0.55}
        color={rim}
      />

      {!lite && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.55} luminanceSmoothing={0.2} intensity={0.85} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
